//! Pure cross-platform Windows Firewall policy rules, path validation,
//! conflict detection, and JSON reporting for `bitchat-fw-helper`.

use std::path::Path;

pub const DEFAULT_UDP_DISCOVERY_PORT: u16 = 41234;
pub const DEFAULT_TCP_MESSAGING_PORT: u16 = 41235;

pub const BITCHAT_RULE_GROUP: &str = "BitChat LAN";
pub const BITCHAT_DESCRIPTION_PREFIX: &str = "BitChat-Owned Rule [Java-Mx.BitChat]:";
pub const BITCHAT_REMOTE_ADDRESSES: &str = "LocalSubnet";
pub const BITCHAT_INTERFACE_TYPES: &str = "Lan,Wireless";

// Windows NET_FW_PROFILE2_* bitmasks
pub const PROFILE_DOMAIN: i32 = 0x1;
pub const PROFILE_PRIVATE: i32 = 0x2;
pub const PROFILE_PUBLIC: i32 = 0x4;
pub const PROFILE_ALL: i32 = 0x7FFF_FFFF;

// Windows NET_FW_IP_PROTOCOL_* values
pub const PROTO_TCP: i32 = 6;
pub const PROTO_UDP: i32 = 17;
pub const PROTO_ANY: i32 = 256;

// Deterministic helper exit codes
pub const EXIT_OK: i32 = 0;
pub const EXIT_INVALID_ARGS: i32 = 2;
pub const EXIT_CONFLICTS_REQUIRE_CONSENT: i32 = 3;
pub const EXIT_ADMIN_REQUIRED: i32 = 4;
pub const EXIT_POLICY_BLOCKED: i32 = 5;
pub const EXIT_FIREWALL_API_ERROR: i32 = 6;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RuleDirection {
    Inbound,
    Outbound,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RuleAction {
    Allow,
    Block,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum LocalPolicyState {
    Ok,
    GpOverride,
    InboundBlocked,
    Unknown,
}

impl LocalPolicyState {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Ok => "ok",
            Self::GpOverride => "gp_override",
            Self::InboundBlocked => "inbound_blocked",
            Self::Unknown => "unknown",
        }
    }
}

/// Snapshot of a single Windows Firewall rule read from `INetFwPolicy2`.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct FirewallRuleSnapshot {
    pub name: String,
    pub description: String,
    pub grouping: String,
    pub application_name: String,
    pub direction: RuleDirection,
    pub action: RuleAction,
    pub protocol: i32,
    pub local_ports: String,
    pub remote_addresses: String,
    pub interface_types: String,
    pub profiles: i32,
    pub enabled: bool,
    pub edge_traversal: bool,
}

/// Desired BitChat-owned inbound Allow rule specification.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DesiredRuleSpec {
    pub name: String,
    pub description: String,
    pub grouping: String,
    pub application_name: String,
    pub protocol: i32,
    pub local_port: u16,
    pub remote_addresses: String,
    pub interface_types: String,
    pub profiles: i32,
    pub edge_traversal: bool,
}

/// Verified conflicting explicit Block rule targeting BitChat.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ConflictingBlockRule {
    pub name: String,
    pub application_name: String,
    pub protocol: i32,
    pub local_ports: String,
    pub profiles: i32,
    pub reason: String,
    pub is_query_user_rule: bool,
}

/// Structured helper report written to `--result-file` and stdout.
#[derive(Debug, Clone)]
pub struct HelperReport {
    pub operation: String,
    pub status: String,
    pub exit_code: i32,
    pub message: String,
    pub app_path: String,
    pub udp_port: u16,
    pub tcp_port: u16,
    pub allow_public: bool,
    pub active_profiles: i32,
    pub local_policy_state: LocalPolicyState,
    pub udp_rule_present: bool,
    pub tcp_rule_present: bool,
    pub rules_created: Vec<String>,
    pub rules_removed: Vec<String>,
    pub conflicts: Vec<ConflictingBlockRule>,
    pub remediated_conflicts: Vec<String>,
}

pub fn discovery_rule_name(udp_port: u16) -> String {
    format!("BitChat LAN Discovery (UDP {})", udp_port)
}

pub fn messaging_rule_name(tcp_port: u16) -> String {
    format!("BitChat LAN Messaging (TCP {})", tcp_port)
}

pub fn desired_profile_mask(allow_public: bool) -> i32 {
    if allow_public {
        PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC
    } else {
        PROFILE_DOMAIN | PROFILE_PRIVATE
    }
}

pub fn build_desired_rules(
    app_path: &str,
    udp_port: u16,
    tcp_port: u16,
    allow_public: bool,
) -> [DesiredRuleSpec; 2] {
    let profiles = desired_profile_mask(allow_public);
    [
        DesiredRuleSpec {
            name: discovery_rule_name(udp_port),
            description: format!(
                "{} Allows inbound LAN peer discovery beacons on UDP {} (local subnet only).",
                BITCHAT_DESCRIPTION_PREFIX, udp_port
            ),
            grouping: BITCHAT_RULE_GROUP.to_string(),
            application_name: app_path.to_string(),
            protocol: PROTO_UDP,
            local_port: udp_port,
            remote_addresses: BITCHAT_REMOTE_ADDRESSES.to_string(),
            interface_types: BITCHAT_INTERFACE_TYPES.to_string(),
            profiles,
            edge_traversal: false,
        },
        DesiredRuleSpec {
            name: messaging_rule_name(tcp_port),
            description: format!(
                "{} Allows inbound LAN peer messaging on TCP {} (local subnet only).",
                BITCHAT_DESCRIPTION_PREFIX, tcp_port
            ),
            grouping: BITCHAT_RULE_GROUP.to_string(),
            application_name: app_path.to_string(),
            protocol: PROTO_TCP,
            local_port: tcp_port,
            remote_addresses: BITCHAT_REMOTE_ADDRESSES.to_string(),
            interface_types: BITCHAT_INTERFACE_TYPES.to_string(),
            profiles,
            edge_traversal: false,
        },
    ]
}

/// Expand common `%VAR%` environment placeholders in a Windows firewall rule path.
pub fn expand_windows_env_vars(raw: &str) -> String {
    let mut out = String::with_capacity(raw.len());
    let bytes = raw.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' {
            if let Some(rel_end) = raw[i + 1..].find('%') {
                let var_name = &raw[i + 1..i + 1 + rel_end];
                if !var_name.is_empty()
                    && var_name
                        .chars()
                        .all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '(' || c == ')')
                {
                    if let Ok(val) = std::env::var(var_name) {
                        out.push_str(&val);
                        i += rel_end + 2;
                        continue;
                    }
                }
            }
        }
        let ch = raw[i..].chars().next().unwrap_or('\0');
        out.push(ch);
        i += ch.len_utf8();
    }
    out
}

/// Normalize a Windows executable path for safe case-insensitive comparison.
pub fn normalize_windows_path(raw: &str) -> String {
    let expanded = expand_windows_env_vars(raw.trim().trim_matches('"'));
    let stripped = expanded
        .strip_prefix(r"\\?\")
        .unwrap_or(&expanded)
        .replace('/', r"\");
    let mut collapsed = String::with_capacity(stripped.len());
    let mut prev_slash = false;
    for ch in stripped.chars() {
        if ch == '\\' {
            if !prev_slash || collapsed.is_empty() {
                collapsed.push('\\');
            }
            prev_slash = true;
        } else {
            collapsed.push(ch);
            prev_slash = false;
        }
    }
    collapsed.trim_end_matches('\\').to_lowercase()
}

/// Validate a target BitChat executable path before creating firewall rules.
pub fn validate_app_path(raw: &str, require_exists: bool) -> Result<String, String> {
    let trimmed = raw.trim().trim_matches('"');
    if trimmed.is_empty() {
        return Err("Executable path must not be empty.".to_string());
    }
    if trimmed.contains('*')
        || trimmed.contains('?')
        || trimmed.contains('\n')
        || trimmed.contains('\r')
        || trimmed.contains('\0')
    {
        return Err(
            "Executable path contains forbidden wildcard or control characters.".to_string(),
        );
    }
    let clean = trimmed
        .strip_prefix(r"\\?\")
        .unwrap_or(trimmed)
        .replace('/', r"\");

    // Require an absolute drive path (e.g. C:\...) to reject relative or UNC paths.
    let bytes = clean.as_bytes();
    if bytes.len() < 4 || !bytes[0].is_ascii_alphabetic() || bytes[1] != b':' || bytes[2] != b'\\' {
        return Err(format!(
            "Executable path must be an absolute local Windows path (got '{}').",
            clean
        ));
    }
    if clean.split('\\').any(|seg| seg == ".." || seg == ".") {
        return Err("Executable path must not contain relative '..' or '.' segments.".to_string());
    }

    let lower = clean.to_lowercase();
    if !lower.ends_with(r"\bitchat.exe") {
        return Err(format!(
            "Firewall helper only manages 'bitchat.exe' executables (got '{}').",
            clean
        ));
    }
    if lower.starts_with(r"c:\windows\")
        || lower.starts_with(r"c:\windows") && lower.get(10..11) == Some(r"\")
    {
        return Err(
            "Refusing to configure firewall rules inside Windows system directory.".to_string(),
        );
    }

    if require_exists && !Path::new(&clean).is_file() {
        return Err(format!("BitChat executable does not exist at '{}'.", clean));
    }

    Ok(clean)
}

pub fn validate_port(port: u16, label: &str) -> Result<u16, String> {
    if port < 1024 {
        return Err(format!(
            "{} port {} must be between 1024 and 65535.",
            label, port
        ));
    }
    Ok(port)
}

/// Return true if a Windows Firewall `LocalPorts` string matches `port`.
pub fn local_ports_match(local_ports: &str, port: u16) -> bool {
    let trimmed = local_ports.trim();
    if trimmed.is_empty() || trimmed == "*" || trimmed.eq_ignore_ascii_case("any") {
        return true;
    }
    for token in trimmed.split(',') {
        let part = token.trim();
        if part.is_empty() {
            continue;
        }
        if part == "*" || part.eq_ignore_ascii_case("any") {
            return true;
        }
        if let Some((start_s, end_s)) = part.split_once('-') {
            if let (Ok(start), Ok(end)) =
                (start_s.trim().parse::<u16>(), end_s.trim().parse::<u16>())
            {
                if port >= start && port <= end {
                    return true;
                }
            }
        } else if let Ok(single) = part.parse::<u16>() {
            if single == port {
                return true;
            }
        }
    }
    false
}

/// Return true if two Windows Firewall profile bitmasks overlap.
pub fn profiles_overlap(rule_profiles: i32, target_profiles: i32) -> bool {
    let norm_rule = if rule_profiles == PROFILE_ALL || rule_profiles < 0 {
        PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC
    } else {
        rule_profiles & (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC)
    };
    let norm_target = if target_profiles == PROFILE_ALL || target_profiles < 0 {
        PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC
    } else {
        target_profiles & (PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC)
    };
    (norm_rule & norm_target) != 0
}

/// Return true if a rule was created and is owned by BitChat.
pub fn is_bitchat_owned_rule(rule: &FirewallRuleSnapshot) -> bool {
    if rule.grouping.eq_ignore_ascii_case(BITCHAT_RULE_GROUP) {
        return true;
    }
    if rule.description.starts_with(BITCHAT_DESCRIPTION_PREFIX) {
        return true;
    }
    let name_lower = rule.name.to_ascii_lowercase();
    name_lower.starts_with("bitchat lan discovery (udp ")
        || name_lower.starts_with("bitchat lan messaging (tcp ")
}

/// Return true if an Allow rule fully satisfies the desired BitChat rule spec.
pub fn rule_matches_desired(rule: &FirewallRuleSnapshot, desired: &DesiredRuleSpec) -> bool {
    if !rule.enabled || rule.direction != RuleDirection::Inbound || rule.action != RuleAction::Allow
    {
        return false;
    }
    if normalize_windows_path(&rule.application_name)
        != normalize_windows_path(&desired.application_name)
    {
        return false;
    }
    if rule.protocol != desired.protocol {
        return false;
    }
    if !local_ports_match(&rule.local_ports, desired.local_port) {
        return false;
    }
    let rule_prof = if rule.profiles == PROFILE_ALL || rule.profiles < 0 {
        PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC
    } else {
        rule.profiles
    };
    (rule_prof & desired.profiles) == desired.profiles
}

/// Detect enabled inbound Block rules that conflict with the exact BitChat executable.
///
/// Matches by normalized executable path (NOT display name), catching Windows-generated
/// `Query User` TCP/UDP rules and whole-application Block rules even when their display
/// name does not mention "BitChat".
pub fn find_conflicting_block_rules(
    rules: &[FirewallRuleSnapshot],
    app_path: &str,
    udp_port: u16,
    tcp_port: u16,
    target_profiles: i32,
) -> Vec<ConflictingBlockRule> {
    let target_norm = normalize_windows_path(app_path);
    let mut conflicts = Vec::new();

    for rule in rules {
        if !rule.enabled
            || rule.direction != RuleDirection::Inbound
            || rule.action != RuleAction::Block
        {
            continue;
        }
        if rule.application_name.trim().is_empty() {
            // Never classify global / non-application Block rules as BitChat-owned conflicts.
            continue;
        }
        let rule_app_norm = normalize_windows_path(&rule.application_name);
        if rule_app_norm != target_norm {
            continue;
        }
        if !profiles_overlap(rule.profiles, target_profiles) {
            continue;
        }

        let blocks_udp = (rule.protocol == PROTO_ANY || rule.protocol == PROTO_UDP)
            && local_ports_match(&rule.local_ports, udp_port);
        let blocks_tcp = (rule.protocol == PROTO_ANY || rule.protocol == PROTO_TCP)
            && local_ports_match(&rule.local_ports, tcp_port);
        if !blocks_udp && !blocks_tcp {
            continue;
        }

        let is_query_user = rule.name.to_ascii_lowercase().contains("query user")
            || rule.description.to_ascii_lowercase().contains("query user")
            || (rule.name.trim().eq_ignore_ascii_case("bitchat.exe")
                && rule.grouping.trim().is_empty()
                && (rule.protocol == PROTO_TCP || rule.protocol == PROTO_UDP)
                && matches!(rule.local_ports.trim(), "" | "*"));

        let reason = match (blocks_udp, blocks_tcp) {
            (true, true) => format!(
                "Blocks all inbound UDP {} and TCP {} traffic for bitchat.exe",
                udp_port, tcp_port
            ),
            (true, false) => format!(
                "Blocks inbound UDP {} discovery traffic for bitchat.exe",
                udp_port
            ),
            (false, true) => format!(
                "Blocks inbound TCP {} messaging traffic for bitchat.exe",
                tcp_port
            ),
            (false, false) => continue,
        };

        conflicts.push(ConflictingBlockRule {
            name: rule.name.clone(),
            application_name: rule.application_name.clone(),
            protocol: rule.protocol,
            local_ports: if rule.local_ports.trim().is_empty() {
                "*".to_string()
            } else {
                rule.local_ports.clone()
            },
            profiles: rule.profiles,
            reason,
            is_query_user_rule: is_query_user,
        });
    }

    conflicts
}

/// Minimal dependency-free JSON string escaper so `bitchat-fw-helper` needs zero extra crates.
fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 2);
    out.push('"');
    for ch in s.chars() {
        match ch {
            '"' => out.push_str(r#"\""#),
            '\\' => out.push_str(r"\\"),
            '\n' => out.push_str(r"\n"),
            '\r' => out.push_str(r"\r"),
            '\t' => out.push_str(r"\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!(r"\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn json_str_list(items: &[String]) -> String {
    let parts: Vec<String> = items.iter().map(|s| json_escape(s)).collect();
    format!("[{}]", parts.join(","))
}

impl HelperReport {
    pub fn to_json(&self) -> String {
        let conflicts_json: Vec<String> = self
            .conflicts
            .iter()
            .map(|c| {
                format!(
                    "{{\"name\":{},\"application_name\":{},\"protocol\":{},\"local_ports\":{},\"profiles\":{},\"reason\":{},\"is_query_user_rule\":{}}}",
                    json_escape(&c.name),
                    json_escape(&c.application_name),
                    c.protocol,
                    json_escape(&c.local_ports),
                    c.profiles,
                    json_escape(&c.reason),
                    c.is_query_user_rule
                )
            })
            .collect();

        format!(
            "{{\n  \"operation\": {},\n  \"status\": {},\n  \"exit_code\": {},\n  \"message\": {},\n  \"app_path\": {},\n  \"udp_port\": {},\n  \"tcp_port\": {},\n  \"allow_public\": {},\n  \"active_profiles\": {},\n  \"local_policy_state\": {},\n  \"udp_rule_present\": {},\n  \"tcp_rule_present\": {},\n  \"rules_created\": {},\n  \"rules_removed\": {},\n  \"conflicts\": [{}],\n  \"remediated_conflicts\": {}\n}}\n",
            json_escape(&self.operation),
            json_escape(&self.status),
            self.exit_code,
            json_escape(&self.message),
            json_escape(&self.app_path),
            self.udp_port,
            self.tcp_port,
            self.allow_public,
            self.active_profiles,
            json_escape(self.local_policy_state.as_str()),
            self.udp_rule_present,
            self.tcp_rule_present,
            json_str_list(&self.rules_created),
            json_str_list(&self.rules_removed),
            conflicts_json.join(","),
            json_str_list(&self.remediated_conflicts),
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_rule(
        name: &str,
        app: &str,
        action: RuleAction,
        protocol: i32,
        local_ports: &str,
        profiles: i32,
    ) -> FirewallRuleSnapshot {
        FirewallRuleSnapshot {
            name: name.to_string(),
            description: String::new(),
            grouping: String::new(),
            application_name: app.to_string(),
            direction: RuleDirection::Inbound,
            action,
            protocol,
            local_ports: local_ports.to_string(),
            remote_addresses: "*".to_string(),
            interface_types: "All".to_string(),
            profiles,
            enabled: true,
            edge_traversal: false,
        }
    }

    #[test]
    fn test_desired_rules_strictly_scoped_local_subnet_and_profiles() {
        let app = r"C:\Users\Alice\AppData\Local\Programs\BitChat\bitchat.exe";
        let private_only = build_desired_rules(app, 41234, 41235, false);
        assert_eq!(private_only[0].name, "BitChat LAN Discovery (UDP 41234)");
        assert_eq!(private_only[0].protocol, PROTO_UDP);
        assert_eq!(private_only[0].local_port, 41234);
        assert_eq!(private_only[0].remote_addresses, "LocalSubnet");
        assert!(!private_only[0].edge_traversal);
        assert_eq!(private_only[0].profiles, PROFILE_DOMAIN | PROFILE_PRIVATE);

        assert_eq!(private_only[1].name, "BitChat LAN Messaging (TCP 41235)");
        assert_eq!(private_only[1].protocol, PROTO_TCP);
        assert_eq!(private_only[1].local_port, 41235);
        assert_eq!(private_only[1].profiles, PROFILE_DOMAIN | PROFILE_PRIVATE);

        let with_public = build_desired_rules(app, 41234, 41235, true);
        assert_eq!(
            with_public[0].profiles,
            PROFILE_DOMAIN | PROFILE_PRIVATE | PROFILE_PUBLIC
        );
        assert_eq!(with_public[0].remote_addresses, "LocalSubnet");
    }

    #[test]
    fn test_conflict_detection_catches_query_user_and_whole_app_blocks_ignoring_unrelated() {
        let app = r"C:\Users\Urmila Mahor\AppData\Local\Programs\BitChat\bitchat.exe";
        let rules = vec![
            // Windows Query User TCP/UDP block rules (display name doesn't contain "BitChat"!)
            sample_rule(
                "TCP Query User{BE312D1B-31CB-4CB6-80D0-35316DED2694}",
                r"c:\users\urmila mahor\appdata\local\programs\bitchat\bitchat.exe",
                RuleAction::Block,
                PROTO_TCP,
                "*",
                PROFILE_PUBLIC,
            ),
            sample_rule(
                "UDP Query User{21E639ED-0679-4876-9ABB-A315B910DA39}",
                r"C:/Users/Urmila Mahor/AppData/Local/Programs/BitChat/bitchat.exe",
                RuleAction::Block,
                PROTO_UDP,
                "*",
                PROFILE_PUBLIC,
            ),
            // Whole-application block rule on Private
            sample_rule(
                "Block Everything Custom",
                app,
                RuleAction::Block,
                PROTO_ANY,
                "",
                PROFILE_PRIVATE,
            ),
            // Unrelated app block rule — MUST NEVER be flagged
            sample_rule(
                "Block Other App",
                r"C:\Program Files\OtherApp\other.exe",
                RuleAction::Block,
                PROTO_ANY,
                "*",
                PROFILE_ALL,
            ),
            // Global non-app block rule — MUST NEVER be flagged
            sample_rule(
                "Enterprise Block Port 41235",
                "",
                RuleAction::Block,
                PROTO_TCP,
                "41235",
                PROFILE_ALL,
            ),
            // Unrelated port block on bitchat.exe — MUST NOT be flagged
            sample_rule(
                "Block Port 8080",
                app,
                RuleAction::Block,
                PROTO_TCP,
                "8080",
                PROFILE_ALL,
            ),
        ];

        let conflicts_all = find_conflicting_block_rules(
            &rules,
            app,
            41234,
            41235,
            PROFILE_PRIVATE | PROFILE_PUBLIC,
        );
        assert_eq!(conflicts_all.len(), 3);
        assert!(conflicts_all[0].is_query_user_rule);
        assert!(conflicts_all[1].is_query_user_rule);
        assert!(!conflicts_all[2].is_query_user_rule);

        // Private-only check should only catch the Private whole-app block
        let conflicts_private =
            find_conflicting_block_rules(&rules, app, 41234, 41235, PROFILE_PRIVATE);
        assert_eq!(conflicts_private.len(), 1);
        assert_eq!(conflicts_private[0].name, "Block Everything Custom");
    }

    #[test]
    fn test_validate_app_path_accepts_spaces_and_unicode_and_rejects_unsafe() {
        assert!(validate_app_path(
            r"C:\Users\Jürgen Mahor\AppData\Local\Programs\BitChat\bitchat.exe",
            false
        )
        .is_ok());
        assert!(validate_app_path(r"C:\Windows\System32\bitchat.exe", false).is_err());
        assert!(validate_app_path(r"C:\Users\Alice\other.exe", false).is_err());
        assert!(validate_app_path(r"C:\Users\Alice\..\BitChat\bitchat.exe", false).is_err());
        assert!(validate_app_path(r"\\server\share\bitchat.exe", false).is_err());
        assert!(validate_app_path(r"C:\Users\*\bitchat.exe", false).is_err());
    }

    #[test]
    fn test_local_ports_matching() {
        assert!(local_ports_match("*", 41234));
        assert!(local_ports_match("", 41234));
        assert!(local_ports_match("41234", 41234));
        assert!(local_ports_match("41230-41240", 41235));
        assert!(local_ports_match("80,443,41235", 41235));
        assert!(!local_ports_match("80,443", 41235));
    }
}
