//! Windows Defender Firewall COM API (`INetFwPolicy2` / `INetFwRule`) backend.

#[cfg(windows)]
mod imp {
    use crate::policy::{
        build_desired_rules, desired_profile_mask, find_conflicting_block_rules,
        is_bitchat_owned_rule, normalize_windows_path, rule_matches_desired, DesiredRuleSpec,
        FirewallRuleSnapshot, HelperReport, LocalPolicyState, RuleAction, RuleDirection,
        EXIT_ADMIN_REQUIRED, EXIT_CONFLICTS_REQUIRE_CONSENT, EXIT_FIREWALL_API_ERROR, EXIT_OK,
        EXIT_POLICY_BLOCKED, PROFILE_DOMAIN, PROFILE_PRIVATE, PROFILE_PUBLIC,
    };
    use windows::core::{Interface, BSTR, VARIANT};
    use windows::Win32::Foundation::{
        CloseHandle, HANDLE, VARIANT_BOOL, VARIANT_FALSE, VARIANT_TRUE,
    };
    use windows::Win32::NetworkManagement::WindowsFirewall::{
        INetFwPolicy2, INetFwRule, NetFwPolicy2, NetFwRule, NET_FW_ACTION_ALLOW,
        NET_FW_ACTION_BLOCK, NET_FW_MODIFY_STATE_GP_OVERRIDE, NET_FW_MODIFY_STATE_INBOUND_BLOCKED,
        NET_FW_MODIFY_STATE_OK, NET_FW_RULE_DIR_IN, NET_FW_RULE_DIR_OUT,
    };
    use windows::Win32::Security::{
        GetTokenInformation, TokenElevation, TOKEN_ELEVATION, TOKEN_QUERY,
    };
    use windows::Win32::System::Com::{
        CoCreateInstance, CoInitializeEx, CoUninitialize, IDispatch, CLSCTX_ALL,
        COINIT_APARTMENTTHREADED,
    };
    use windows::Win32::System::Ole::IEnumVARIANT;
    use windows::Win32::System::Threading::{GetCurrentProcess, OpenProcessToken};

    struct ComGuard;

    impl ComGuard {
        fn init() -> Result<Self, String> {
            unsafe {
                let hr = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
                if hr.is_err() {
                    return Err(format!("CoInitializeEx failed: {:?}", hr));
                }
            }
            Ok(Self)
        }
    }

    impl Drop for ComGuard {
        fn drop(&mut self) {
            unsafe {
                CoUninitialize();
            }
        }
    }

    pub fn is_process_elevated() -> bool {
        unsafe {
            let mut token = HANDLE::default();
            if OpenProcessToken(GetCurrentProcess(), TOKEN_QUERY, &mut token).is_err() {
                return false;
            }
            let mut elevation = TOKEN_ELEVATION::default();
            let mut ret_len = 0u32;
            let ok = GetTokenInformation(
                token,
                TokenElevation,
                Some((&mut elevation as *mut TOKEN_ELEVATION).cast()),
                std::mem::size_of::<TOKEN_ELEVATION>() as u32,
                &mut ret_len,
            )
            .is_ok();
            let _ = CloseHandle(token);
            ok && elevation.TokenIsElevated != 0
        }
    }

    fn open_policy() -> Result<INetFwPolicy2, String> {
        unsafe {
            CoCreateInstance(&NetFwPolicy2, None, CLSCTX_ALL)
                .map_err(|e| format!("Failed creating NetFwPolicy2 COM object: {}", e))
        }
    }

    fn read_local_policy_state(policy: &INetFwPolicy2) -> LocalPolicyState {
        unsafe {
            match policy.LocalPolicyModifyState() {
                Ok(state) if state == NET_FW_MODIFY_STATE_OK => LocalPolicyState::Ok,
                Ok(state) if state == NET_FW_MODIFY_STATE_GP_OVERRIDE => {
                    LocalPolicyState::GpOverride
                }
                Ok(state) if state == NET_FW_MODIFY_STATE_INBOUND_BLOCKED => {
                    LocalPolicyState::InboundBlocked
                }
                _ => LocalPolicyState::Unknown,
            }
        }
    }

    fn read_active_profiles(policy: &INetFwPolicy2) -> i32 {
        unsafe { policy.CurrentProfileTypes().unwrap_or(0) }
    }

    fn enumerate_rules_with_handles(
        policy: &INetFwPolicy2,
    ) -> Result<Vec<(FirewallRuleSnapshot, INetFwRule)>, String> {
        let rules_col = unsafe {
            policy
                .Rules()
                .map_err(|e| format!("INetFwPolicy2::Rules failed: {}", e))?
        };
        let enum_unk = unsafe {
            rules_col
                ._NewEnum()
                .map_err(|e| format!("INetFwRules::_NewEnum failed: {}", e))?
        };
        let enum_var: IEnumVARIANT = enum_unk
            .cast()
            .map_err(|e| format!("QueryInterface(IEnumVARIANT) failed: {}", e))?;

        let mut results = Vec::new();
        loop {
            let mut buf = [VARIANT::default()];
            let mut fetched = 0u32;
            let hr = unsafe { enum_var.Next(&mut buf, &mut fetched) };
            if hr.is_err() || fetched == 0 {
                break;
            }
            if let Ok(dispatch) = IDispatch::try_from(&buf[0]) {
                if let Ok(rule) = dispatch.cast::<INetFwRule>() {
                    if let Some(snap) = snapshot_rule(&rule) {
                        results.push((snap, rule));
                    }
                }
            }
        }
        Ok(results)
    }

    fn enumerate_rules(policy: &INetFwPolicy2) -> Result<Vec<FirewallRuleSnapshot>, String> {
        Ok(enumerate_rules_with_handles(policy)?
            .into_iter()
            .map(|(snap, _)| snap)
            .collect())
    }

    /// Safely disable and remove an exact COM `INetFwRule` instance without risking
    /// deletion of another rule that happens to share the same `Name` (for example,
    /// Windows-generated `Query User` Block and Allow rules both named `bitchat.exe`).
    fn remove_exact_rule(
        policy: &INetFwPolicy2,
        rule: &INetFwRule,
        unique_idx: usize,
    ) -> Result<(), String> {
        let sentinel = format!("BitChat-Remediate-{}-{}", std::process::id(), unique_idx);
        unsafe {
            rule.SetEnabled(VARIANT_FALSE)
                .map_err(|e| format!("INetFwRule::SetEnabled(false) failed: {}", e))?;
            if rule.SetName(&BSTR::from(sentinel.as_str())).is_ok() {
                let rules_col = policy
                    .Rules()
                    .map_err(|e| format!("INetFwPolicy2::Rules failed: {}", e))?;
                let _ = rules_col.Remove(&BSTR::from(sentinel.as_str()));
            }
        }
        Ok(())
    }

    fn snapshot_rule(rule: &INetFwRule) -> Option<FirewallRuleSnapshot> {
        unsafe {
            let name = rule.Name().ok()?.to_string();
            let description = rule
                .Description()
                .map(|s| s.to_string())
                .unwrap_or_default();
            let grouping = rule.Grouping().map(|s| s.to_string()).unwrap_or_default();
            let application_name = rule
                .ApplicationName()
                .map(|s| s.to_string())
                .unwrap_or_default();
            let dir = match rule.Direction().ok()? {
                d if d == NET_FW_RULE_DIR_IN => RuleDirection::Inbound,
                d if d == NET_FW_RULE_DIR_OUT => RuleDirection::Outbound,
                _ => return None,
            };
            let action = match rule.Action().ok()? {
                a if a == NET_FW_ACTION_ALLOW => RuleAction::Allow,
                a if a == NET_FW_ACTION_BLOCK => RuleAction::Block,
                _ => return None,
            };
            let protocol = rule.Protocol().unwrap_or(256);
            let local_ports = rule.LocalPorts().map(|s| s.to_string()).unwrap_or_default();
            let remote_addresses = rule
                .RemoteAddresses()
                .map(|s| s.to_string())
                .unwrap_or_default();
            let interface_types = rule
                .InterfaceTypes()
                .map(|s| s.to_string())
                .unwrap_or_default();
            let profiles = rule.Profiles().unwrap_or(0);
            let enabled = rule.Enabled().unwrap_or(VARIANT_FALSE) != VARIANT_FALSE;
            let edge_traversal = rule.EdgeTraversal().unwrap_or(VARIANT_FALSE) != VARIANT_FALSE;

            Some(FirewallRuleSnapshot {
                name,
                description,
                grouping,
                application_name,
                direction: dir,
                action,
                protocol,
                local_ports,
                remote_addresses,
                interface_types,
                profiles,
                enabled,
                edge_traversal,
            })
        }
    }

    fn add_rule(policy: &INetFwPolicy2, spec: &DesiredRuleSpec) -> Result<(), String> {
        unsafe {
            let rule: INetFwRule = CoCreateInstance(&NetFwRule, None, CLSCTX_ALL)
                .map_err(|e| format!("Failed creating NetFwRule COM object: {}", e))?;
            rule.SetName(&BSTR::from(spec.name.as_str()))
                .map_err(|e| format!("SetName failed: {}", e))?;
            rule.SetDescription(&BSTR::from(spec.description.as_str()))
                .map_err(|e| format!("SetDescription failed: {}", e))?;
            rule.SetGrouping(&BSTR::from(spec.grouping.as_str()))
                .map_err(|e| format!("SetGrouping failed: {}", e))?;
            rule.SetApplicationName(&BSTR::from(spec.application_name.as_str()))
                .map_err(|e| format!("SetApplicationName failed: {}", e))?;
            rule.SetProtocol(spec.protocol)
                .map_err(|e| format!("SetProtocol failed: {}", e))?;
            rule.SetLocalPorts(&BSTR::from(spec.local_port.to_string()))
                .map_err(|e| format!("SetLocalPorts failed: {}", e))?;
            rule.SetRemoteAddresses(&BSTR::from(spec.remote_addresses.as_str()))
                .map_err(|e| format!("SetRemoteAddresses failed: {}", e))?;
            rule.SetInterfaceTypes(&BSTR::from(spec.interface_types.as_str()))
                .map_err(|e| format!("SetInterfaceTypes failed: {}", e))?;
            rule.SetDirection(NET_FW_RULE_DIR_IN)
                .map_err(|e| format!("SetDirection failed: {}", e))?;
            rule.SetAction(NET_FW_ACTION_ALLOW)
                .map_err(|e| format!("SetAction failed: {}", e))?;
            rule.SetProfiles(spec.profiles)
                .map_err(|e| format!("SetProfiles failed: {}", e))?;
            let edge: VARIANT_BOOL = if spec.edge_traversal {
                VARIANT_TRUE
            } else {
                VARIANT_FALSE
            };
            rule.SetEdgeTraversal(edge)
                .map_err(|e| format!("SetEdgeTraversal failed: {}", e))?;
            rule.SetEnabled(VARIANT_TRUE)
                .map_err(|e| format!("SetEnabled failed: {}", e))?;

            let rules_col = policy
                .Rules()
                .map_err(|e| format!("INetFwPolicy2::Rules failed: {}", e))?;
            rules_col
                .Add(&rule)
                .map_err(|e| format!("INetFwRules::Add('{}') failed: {}", spec.name, e))?;
        }
        Ok(())
    }

    pub fn run_status(
        app_path: &str,
        udp_port: u16,
        tcp_port: u16,
        allow_public: bool,
    ) -> HelperReport {
        let _com = match ComGuard::init() {
            Ok(g) => g,
            Err(e) => {
                return error_report(
                    "status",
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    allow_public,
                )
            }
        };
        let policy = match open_policy() {
            Ok(p) => p,
            Err(e) => {
                return error_report(
                    "status",
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    allow_public,
                )
            }
        };
        let active_profiles = read_active_profiles(&policy);
        let local_state = read_local_policy_state(&policy);
        let rules = match enumerate_rules(&policy) {
            Ok(r) => r,
            Err(e) => {
                return error_report(
                    "status",
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    allow_public,
                )
            }
        };

        let check_profiles = if active_profiles != 0 {
            active_profiles & (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC)
        } else {
            desired_profile_mask(allow_public)
        };
        let desired = build_desired_rules(app_path, udp_port, tcp_port, allow_public);
        let udp_ok = rules.iter().any(|r| rule_matches_desired(r, &desired[0]));
        let tcp_ok = rules.iter().any(|r| rule_matches_desired(r, &desired[1]));
        let conflicts =
            find_conflicting_block_rules(&rules, app_path, udp_port, tcp_port, check_profiles);

        let status = if local_state == LocalPolicyState::GpOverride {
            "managed_by_organization"
        } else if !conflicts.is_empty() {
            "blocked_by_existing_rule"
        } else if udp_ok && tcp_ok {
            "configured"
        } else {
            "not_configured"
        };

        HelperReport {
            operation: "status".to_string(),
            status: status.to_string(),
            exit_code: EXIT_OK,
            message: format!("Evaluated Windows Defender Firewall policy ({}).", status),
            app_path: app_path.to_string(),
            udp_port,
            tcp_port,
            allow_public,
            active_profiles,
            local_policy_state: local_state,
            udp_rule_present: udp_ok,
            tcp_rule_present: tcp_ok,
            rules_created: Vec::new(),
            rules_removed: Vec::new(),
            conflicts,
            remediated_conflicts: Vec::new(),
        }
    }

    pub fn run_install_or_repair(
        operation: &str,
        app_path: &str,
        old_app_path: Option<&str>,
        udp_port: u16,
        tcp_port: u16,
        allow_public: bool,
        remediate_conflicts: bool,
    ) -> HelperReport {
        if !is_process_elevated() {
            return error_report(
                operation,
                EXIT_ADMIN_REQUIRED,
                "Administrator privileges are required to modify Windows Defender Firewall rules."
                    .to_string(),
                app_path,
                udp_port,
                tcp_port,
                allow_public,
            );
        }

        let _com = match ComGuard::init() {
            Ok(g) => g,
            Err(e) => {
                return error_report(
                    operation,
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    allow_public,
                )
            }
        };
        let policy = match open_policy() {
            Ok(p) => p,
            Err(e) => {
                return error_report(
                    operation,
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    allow_public,
                )
            }
        };
        let active_profiles = read_active_profiles(&policy);
        let local_state = read_local_policy_state(&policy);
        if local_state == LocalPolicyState::GpOverride {
            return HelperReport {
                operation: operation.to_string(),
                status: "managed_by_organization".to_string(),
                exit_code: EXIT_POLICY_BLOCKED,
                message: "Local Windows Defender Firewall policy merging is disabled by Group Policy / MDM. Contact your network administrator to permit BitChat LAN rules.".to_string(),
                app_path: app_path.to_string(),
                udp_port,
                tcp_port,
                allow_public,
                active_profiles,
                local_policy_state: local_state,
                udp_rule_present: false,
                tcp_rule_present: false,
                rules_created: Vec::new(),
                rules_removed: Vec::new(),
                conflicts: Vec::new(),
                remediated_conflicts: Vec::new(),
            };
        }

        let initial_handles = match enumerate_rules_with_handles(&policy) {
            Ok(r) => r,
            Err(e) => {
                return error_report(
                    operation,
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    allow_public,
                )
            }
        };
        let initial_rules: Vec<FirewallRuleSnapshot> =
            initial_handles.iter().map(|(s, _)| s.clone()).collect();

        let target_profiles = desired_profile_mask(allow_public);
        let check_profiles = target_profiles
            | (active_profiles & (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC));
        let conflicts = find_conflicting_block_rules(
            &initial_rules,
            app_path,
            udp_port,
            tcp_port,
            check_profiles,
        );

        if !conflicts.is_empty() && !remediate_conflicts {
            return HelperReport {
                operation: operation.to_string(),
                status: "conflicts_detected".to_string(),
                exit_code: EXIT_CONFLICTS_REQUIRE_CONSENT,
                message: format!(
                    "Detected {} conflicting explicit inbound Block rule(s) for bitchat.exe. Explicit confirmation (--remediate-conflicts) is required before removing them.",
                    conflicts.len()
                ),
                app_path: app_path.to_string(),
                udp_port,
                tcp_port,
                allow_public,
                active_profiles,
                local_policy_state: local_state,
                udp_rule_present: false,
                tcp_rule_present: false,
                rules_created: Vec::new(),
                rules_removed: Vec::new(),
                conflicts,
                remediated_conflicts: Vec::new(),
            };
        }

        let mut remediated_conflicts = Vec::new();
        let mut unique_counter = 0usize;
        if remediate_conflicts {
            for (snap, handle) in &initial_handles {
                let single_conflict = find_conflicting_block_rules(
                    std::slice::from_ref(snap),
                    app_path,
                    udp_port,
                    tcp_port,
                    check_profiles,
                );
                if single_conflict.is_empty() {
                    continue;
                }
                unique_counter += 1;
                if let Err(e) = remove_exact_rule(&policy, handle, unique_counter) {
                    return error_report(
                        operation,
                        EXIT_POLICY_BLOCKED,
                        format!(
                            "Failed removing conflicting Block rule '{}': {}",
                            snap.name, e
                        ),
                        app_path,
                        udp_port,
                        tcp_port,
                        allow_public,
                    );
                }
                remediated_conflicts.push(snap.name.clone());
            }
        }

        // Idempotently remove stale or existing BitChat-owned rules for current or previous install path.
        let target_norm = normalize_windows_path(app_path);
        let old_norm = old_app_path.map(normalize_windows_path);
        let desired = build_desired_rules(app_path, udp_port, tcp_port, allow_public);
        let mut rules_removed = Vec::new();

        for (rule, handle) in &initial_handles {
            if !is_bitchat_owned_rule(rule) {
                continue;
            }
            let r_app = normalize_windows_path(&rule.application_name);
            let same_name = rule.name == desired[0].name || rule.name == desired[1].name;
            let same_app = r_app == target_norm;
            let matches_old = old_norm.as_deref() == Some(r_app.as_str());
            if same_name || same_app || matches_old {
                unique_counter += 1;
                if remove_exact_rule(&policy, handle, unique_counter).is_ok() {
                    rules_removed.push(rule.name.clone());
                }
            }
        }

        // Create both tightly scoped BitChat-owned Allow rules.
        let mut rules_created = Vec::new();
        for spec in &desired {
            if let Err(e) = add_rule(&policy, spec) {
                return error_report(
                    operation,
                    EXIT_FIREWALL_API_ERROR,
                    format!("Failed creating rule '{}': {}", spec.name, e),
                    app_path,
                    udp_port,
                    tcp_port,
                    allow_public,
                );
            }
            rules_created.push(spec.name.clone());
        }

        // Re-inspect effective firewall state after modification to confirm success truthfully.
        let verified_rules = match enumerate_rules(&policy) {
            Ok(r) => r,
            Err(e) => {
                return error_report(
                    operation,
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    allow_public,
                )
            }
        };
        let udp_ok = verified_rules
            .iter()
            .any(|r| rule_matches_desired(r, &desired[0]));
        let tcp_ok = verified_rules
            .iter()
            .any(|r| rule_matches_desired(r, &desired[1]));
        let remaining_conflicts = find_conflicting_block_rules(
            &verified_rules,
            app_path,
            udp_port,
            tcp_port,
            check_profiles,
        );

        if !remaining_conflicts.is_empty() {
            return HelperReport {
                operation: operation.to_string(),
                status: "blocked_by_existing_rule".to_string(),
                exit_code: EXIT_POLICY_BLOCKED,
                message: "Conflicting Block rule(s) remain active after remediation (likely managed by Group Policy or endpoint security).".to_string(),
                app_path: app_path.to_string(),
                udp_port,
                tcp_port,
                allow_public,
                active_profiles,
                local_policy_state: local_state,
                udp_rule_present: udp_ok,
                tcp_rule_present: tcp_ok,
                rules_created,
                rules_removed,
                conflicts: remaining_conflicts,
                remediated_conflicts,
            };
        }

        if !udp_ok || !tcp_ok {
            return HelperReport {
                operation: operation.to_string(),
                status: "verification_failed".to_string(),
                exit_code: EXIT_FIREWALL_API_ERROR,
                message: "Created rules could not be verified in Windows Defender Firewall."
                    .to_string(),
                app_path: app_path.to_string(),
                udp_port,
                tcp_port,
                allow_public,
                active_profiles,
                local_policy_state: local_state,
                udp_rule_present: udp_ok,
                tcp_rule_present: tcp_ok,
                rules_created,
                rules_removed,
                conflicts: Vec::new(),
                remediated_conflicts,
            };
        }

        HelperReport {
            operation: operation.to_string(),
            status: "configured".to_string(),
            exit_code: EXIT_OK,
            message: format!(
                "Configured and verified BitChat LAN Firewall rules (UDP {}, TCP {}, LocalSubnet, {}).",
                udp_port,
                tcp_port,
                if allow_public {
                    "Domain + Private + Public"
                } else {
                    "Domain + Private"
                }
            ),
            app_path: app_path.to_string(),
            udp_port,
            tcp_port,
            allow_public,
            active_profiles,
            local_policy_state: local_state,
            udp_rule_present: true,
            tcp_rule_present: true,
            rules_created,
            rules_removed,
            conflicts: Vec::new(),
            remediated_conflicts,
        }
    }

    pub fn run_uninstall(app_path: &str, udp_port: u16, tcp_port: u16) -> HelperReport {
        if !is_process_elevated() {
            return error_report(
                "uninstall",
                EXIT_ADMIN_REQUIRED,
                "Administrator privileges are required to remove BitChat Windows Firewall rules."
                    .to_string(),
                app_path,
                udp_port,
                tcp_port,
                false,
            );
        }

        let _com = match ComGuard::init() {
            Ok(g) => g,
            Err(e) => {
                return error_report(
                    "uninstall",
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    false,
                )
            }
        };
        let policy = match open_policy() {
            Ok(p) => p,
            Err(e) => {
                return error_report(
                    "uninstall",
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    false,
                )
            }
        };
        let active_profiles = read_active_profiles(&policy);
        let local_state = read_local_policy_state(&policy);
        let rules = match enumerate_rules_with_handles(&policy) {
            Ok(r) => r,
            Err(e) => {
                return error_report(
                    "uninstall",
                    EXIT_FIREWALL_API_ERROR,
                    e,
                    app_path,
                    udp_port,
                    tcp_port,
                    false,
                )
            }
        };

        let target_norm = normalize_windows_path(app_path);
        let mut rules_removed = Vec::new();
        for (idx, (rule, handle)) in rules.iter().enumerate() {
            // Safety: ONLY remove BitChat-owned rules associated with THIS exact installation path.
            if !is_bitchat_owned_rule(rule) {
                continue;
            }
            if normalize_windows_path(&rule.application_name) != target_norm {
                continue;
            }
            if remove_exact_rule(&policy, handle, idx + 1).is_ok() {
                rules_removed.push(rule.name.clone());
            }
        }

        HelperReport {
            operation: "uninstall".to_string(),
            status: "removed".to_string(),
            exit_code: EXIT_OK,
            message: format!(
                "Removed {} BitChat-owned firewall rule(s) for '{}'.",
                rules_removed.len(),
                app_path
            ),
            app_path: app_path.to_string(),
            udp_port,
            tcp_port,
            allow_public: false,
            active_profiles,
            local_policy_state: local_state,
            udp_rule_present: false,
            tcp_rule_present: false,
            rules_created: Vec::new(),
            rules_removed,
            conflicts: Vec::new(),
            remediated_conflicts: Vec::new(),
        }
    }

    fn error_report(
        operation: &str,
        exit_code: i32,
        message: String,
        app_path: &str,
        udp_port: u16,
        tcp_port: u16,
        allow_public: bool,
    ) -> HelperReport {
        HelperReport {
            operation: operation.to_string(),
            status: "error".to_string(),
            exit_code,
            message,
            app_path: app_path.to_string(),
            udp_port,
            tcp_port,
            allow_public,
            active_profiles: 0,
            local_policy_state: LocalPolicyState::Unknown,
            udp_rule_present: false,
            tcp_rule_present: false,
            rules_created: Vec::new(),
            rules_removed: Vec::new(),
            conflicts: Vec::new(),
            remediated_conflicts: Vec::new(),
        }
    }
}

#[cfg(not(windows))]
mod imp {
    use crate::policy::{HelperReport, LocalPolicyState, EXIT_FIREWALL_API_ERROR};

    fn unsupported(op: &str, app_path: &str, udp_port: u16, tcp_port: u16) -> HelperReport {
        HelperReport {
            operation: op.to_string(),
            status: "unsupported_platform".to_string(),
            exit_code: EXIT_FIREWALL_API_ERROR,
            message: "bitchat-fw-helper only operates on Windows.".to_string(),
            app_path: app_path.to_string(),
            udp_port,
            tcp_port,
            allow_public: false,
            active_profiles: 0,
            local_policy_state: LocalPolicyState::Unknown,
            udp_rule_present: false,
            tcp_rule_present: false,
            rules_created: Vec::new(),
            rules_removed: Vec::new(),
            conflicts: Vec::new(),
            remediated_conflicts: Vec::new(),
        }
    }

    pub fn run_status(
        app_path: &str,
        udp_port: u16,
        tcp_port: u16,
        _allow_public: bool,
    ) -> HelperReport {
        unsupported("status", app_path, udp_port, tcp_port)
    }

    pub fn run_install_or_repair(
        operation: &str,
        app_path: &str,
        _old_app_path: Option<&str>,
        udp_port: u16,
        tcp_port: u16,
        _allow_public: bool,
        _remediate_conflicts: bool,
    ) -> HelperReport {
        unsupported(operation, app_path, udp_port, tcp_port)
    }

    pub fn run_uninstall(app_path: &str, udp_port: u16, tcp_port: u16) -> HelperReport {
        unsupported("uninstall", app_path, udp_port, tcp_port)
    }
}

pub use imp::{run_install_or_repair, run_status, run_uninstall};
