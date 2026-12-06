<#
.SYNOPSIS
    Read-only, unelevated Windows LAN & Firewall diagnostics for BitChat RustPy.

.DESCRIPTION
    Collects evidence-based diagnostics for BitChat LAN peer discovery (UDP 41234)
    and framed TCP messaging (TCP 41235) on Windows 10/11 using standard Windows
    PowerShell 5.1 or PowerShell 7+.

    SAFETY GUARANTEES:
      - Strictly read-only.
      - Runs without Administrator privileges.
      - Never disables Windows Defender Firewall.
      - Never changes network profile categories.
      - Never adds, modifies, or deletes firewall rules or registry settings.
      - Redacts sensitive cryptographic material if log inspection is enabled.

.PARAMETER PeerIPv4
    Optional IPv4 address of a LAN peer to inspect subnet membership, route
    selection, and TCP port reachability (separate from UDP discovery).

.PARAMETER UdpPort
    BitChat LAN UDP discovery port to inspect (default: 41234).

.PARAMETER TcpPort
    BitChat LAN TCP messaging port to inspect (default: 41235).

.PARAMETER ExePath
    Optional explicit path to bitchat.exe. Auto-detected if omitted.

.PARAMETER JsonOut
    Optional file path to write the machine-readable JSON diagnostic report.

.PARAMETER Json
    Emit only machine-readable JSON to stdout instead of formatted terminal text.

.PARAMETER IncludeLogs
    Include recent redacted BitChat diagnostic log lines if present.

.EXAMPLE
    .\scripts\diagnostics\windows-lan.ps1

.EXAMPLE
    .\scripts\diagnostics\windows-lan.ps1 -PeerIPv4 192.168.1.25 -JsonOut .\lan-diag.json
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $false)]
    [string]$PeerIPv4 = "",

    [Parameter(Mandatory = $false)]
    [ValidateRange(1024, 65535)]
    [int]$UdpPort = 41234,

    [Parameter(Mandatory = $false)]
    [ValidateRange(1024, 65535)]
    [int]$TcpPort = 41235,

    [Parameter(Mandatory = $false)]
    [string]$ExePath = "",

    [Parameter(Mandatory = $false)]
    [string]$JsonOut = "",

    [Parameter(Mandatory = $false)]
    [switch]$Json,

    [Parameter(Mandatory = $false)]
    [switch]$IncludeLogs
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'SilentlyContinue'

function Expand-AndNormalizePath {
    param([string]$RawPath)
    if ([string]::IsNullOrWhiteSpace($RawPath)) { return "" }
    $clean = $RawPath.Trim().Trim('"')
    $expanded = [Environment]::ExpandEnvironmentVariables($clean)
    if ($expanded.StartsWith('\\?\')) { $expanded = $expanded.Substring(4) }
    $expanded = $expanded.Replace('/', '\')
    while ($expanded.Contains('\\')) { $expanded = $expanded.Replace('\\', '\') }
    return $expanded.TrimEnd('\').ToLowerInvariant()
}

function Test-IsVirtualAdapter {
    param([string]$Name, [string]$Description, [string]$NetType)
    $combined = ("$Name $Description $NetType").ToLowerInvariant()
    $keywords = @(
        'loopback', 'vethernet', 'wsl', 'docker', 'virbr', 'veth', 'br-',
        'tailscale', 'wireguard', 'zerotier', 'utun', 'vboxnet', 'virtualbox',
        'host-only', 'vmnet', 'vmware', 'hyper-v', 'hamachi', 'nordlynx',
        'proton', 'openvpn', 'teredo', 'isatap', 'wi-fi direct', 'wintun',
        'npcap', 'virtual', 'tunnel', 'wan miniport', 'kernel debug', 'bluetooth'
    )
    foreach ($kw in $keywords) {
        if ($combined.Contains($kw)) { return $true }
    }
    if ($combined -match '(^|[\s\-_])(wg|zt|tun|tap)([0-9]|[\s\-_]|$)') { return $true }
    return $false
}

function Convert-IPv4ToUInt32 {
    param([string]$IpStr)
    $parsed = $null
    if (-not [System.Net.IPAddress]::TryParse($IpStr, [ref]$parsed)) { return $null }
    if ($parsed.AddressFamily -ne [System.Net.Sockets.AddressFamily]::InterNetwork) { return $null }
    $bytes = $parsed.GetAddressBytes()
    [Array]::Reverse($bytes)
    return [BitConverter]::ToUInt32($bytes, 0)
}

function Convert-UInt32ToIPv4 {
    param([uint32]$Val)
    $bytes = [BitConverter]::GetBytes($Val)
    [Array]::Reverse($bytes)
    return ([System.Net.IPAddress]::new($bytes)).ToString()
}

function Get-SubnetBroadcastIPv4 {
    param([string]$IpStr, [int]$PrefixLength)
    if ($PrefixLength -le 0 -or $PrefixLength -ge 31) { return $null }
    $ipVal = Convert-IPv4ToUInt32 $IpStr
    if ($null -eq $ipVal) { return $null }
    if ($IpStr.StartsWith('127.') -or $IpStr.StartsWith('169.254.')) { return $null }
    $hostBits = 32 - $PrefixLength
    $hostMask = [uint32]([math]::Pow(2, $hostBits) - 1)
    $bcastVal = [uint32]($ipVal -bor $hostMask)
    $bcastStr = Convert-UInt32ToIPv4 $bcastVal
    if ($bcastStr -eq $IpStr -or $bcastStr -eq '255.255.255.255') { return $null }
    return $bcastStr
}

function Test-IPv4InSubnet {
    param([string]$TargetIp, [string]$LocalIp, [int]$PrefixLength)
    if ($PrefixLength -le 0 -or $PrefixLength -gt 32) { return $false }
    $tVal = Convert-IPv4ToUInt32 $TargetIp
    $lVal = Convert-IPv4ToUInt32 $LocalIp
    if ($null -eq $tVal -or $null -eq $lVal) { return $false }
    if ($PrefixLength -eq 32) { return ($tVal -eq $lVal) }
    $hostBits = 32 - $PrefixLength
    $hostMask = [uint32]([math]::Pow(2, $hostBits) - 1)
    $netMask = [uint32]((-bnot $hostMask) -band 0xFFFFFFFF)
    return (($tVal -band $netMask) -eq ($lVal -band $netMask))
}

function Get-ProfileNamesFromMask {
    param([int]$Mask)
    if ($Mask -eq 2147483647 -or $Mask -lt 0) { return @('Domain', 'Private', 'Public') }
    $names = @()
    if (($Mask -band 1) -ne 0) { $names += 'Domain' }
    if (($Mask -band 2) -ne 0) { $names += 'Private' }
    if (($Mask -band 4) -ne 0) { $names += 'Public' }
    return $names
}

function Test-PortSpecMatches {
    param([string]$PortSpec, [int]$Port)
    $trimmed = if ($null -eq $PortSpec) { "" } else { $PortSpec.Trim() }
    if ($trimmed -eq "" -or $trimmed -eq "*" -or $trimmed.ToLowerInvariant() -eq "any") { return $true }
    foreach ($token in ($trimmed -split ',')) {
        $p = $token.Trim()
        if ($p -eq "" ) { continue }
        if ($p -eq "*" -or $p.ToLowerInvariant() -eq "any") { return $true }
        if ($p.Contains('-')) {
            $bounds = $p -split '-', 2
            $lo = 0; $hi = 0
            if ([int]::TryParse($bounds[0].Trim(), [ref]$lo) -and [int]::TryParse($bounds[1].Trim(), [ref]$hi)) {
                if ($Port -ge $lo -and $Port -le $hi) { return $true }
            }
        } else {
            $single = 0
            if ([int]::TryParse($p, [ref]$single) -and $single -eq $Port) { return $true }
        }
    }
    return $false
}

function Resolve-ExpectedBitChatExe {
    param([string]$ExplicitPath)
    if (-not [string]::IsNullOrWhiteSpace($ExplicitPath)) { return $ExplicitPath }
    try {
        $regKey = Get-ItemProperty -Path 'HKCU:\Software\Java-Mx\BitChat' -ErrorAction SilentlyContinue
        if ($regKey -and $regKey.InstallLocation) {
            $cand = Join-Path ([string]$regKey.InstallLocation) 'bitchat.exe'
            if (Test-Path -LiteralPath $cand) { return (Resolve-Path -LiteralPath $cand).Path }
        }
    } catch {}
    $candidates = @()
    if ($env:LOCALAPPDATA) {
        $candidates += Join-Path $env:LOCALAPPDATA 'Programs\BitChat\bitchat.exe'
    }
    $scriptRoot = Split-Path -Parent $PSCommandPath
    if ($scriptRoot) {
        $repoRoot = Split-Path -Parent (Split-Path -Parent $scriptRoot)
        if ($repoRoot) {
            $candidates += Join-Path $repoRoot 'dist\bitchat\bitchat.exe'
        }
    }
    foreach ($c in $candidates) {
        if (Test-Path -LiteralPath $c) { return (Resolve-Path -LiteralPath $c).Path }
    }
    if ($env:LOCALAPPDATA) {
        return Join-Path $env:LOCALAPPDATA 'Programs\BitChat\bitchat.exe'
    }
    return "bitchat.exe"
}

function Redact-SensitiveLine {
    param([string]$Line)
    $redacted = $Line -replace '(?i)(private[_\s-]*key|secret|passphrase|token|nonce|ciphertext)\s*[:=]\s*\S+', '$1=[REDACTED]'
    $redacted = $redacted -replace '\b[0-9a-fA-F]{64,}\b', '[HEX_REDACTED]'
    return $redacted
}

# =============================================================================
# 1. System Information
# =============================================================================
$osVersion = [System.Environment]::OSVersion.Version
$edition = ""
$displayVersion = ""
$currentBuild = ""
try {
    $cv = Get-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion' -ErrorAction SilentlyContinue
    if ($cv) {
        $edition = [string]$cv.ProductName
        $displayVersion = [string]$cv.DisplayVersion
        $currentBuild = [string]$cv.CurrentBuild
        $buildNum = 0
        if ([int]::TryParse($currentBuild, [ref]$buildNum) -and $buildNum -ge 22000 -and $edition -like 'Windows 10*') {
            $edition = $edition -replace '^Windows 10', 'Windows 11'
        }
    }
} catch {}

$systemInfo = [ordered]@{
    timestamp_utc     = (Get-Date).ToUniversalTime().ToString('o')
    hostname          = $env:COMPUTERNAME
    windows_edition   = if ($edition) { $edition } else { "Windows" }
    display_version   = $displayVersion
    build             = if ($currentBuild) { "$currentBuild ($($osVersion.ToString()))" } else { $osVersion.ToString() }
    architecture      = $env:PROCESSOR_ARCHITECTURE
    powershell_ver    = $PSVersionTable.PSVersion.ToString()
    is_elevated       = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
    read_only_mode    = $true
}

# =============================================================================
# 2. Network Profiles, Routes & Interfaces
# =============================================================================
$connectionProfiles = @()
$cimNetworkAvailable = $true
try {
    $rawProfiles = @(Get-NetConnectionProfile -ErrorAction Stop)
    foreach ($p in $rawProfiles) {
        $connectionProfiles += [ordered]@{
            name              = [string]$p.Name
            interface_alias   = [string]$p.InterfaceAlias
            interface_index   = [int]$p.InterfaceIndex
            network_category  = [string]$p.NetworkCategory
            ipv4_connectivity = [string]$p.IPv4Connectivity
        }
    }
} catch {
    $cimNetworkAvailable = $false
}

$defaultRoutes = @()
if ($cimNetworkAvailable) {
    try {
        $ipIfaces = @(Get-NetIPInterface -AddressFamily IPv4 -ErrorAction Stop)
        $routes = @(Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction Stop)
        foreach ($rt in $routes) {
            $matchIf = $ipIfaces | Where-Object { $_.InterfaceIndex -eq $rt.InterfaceIndex } | Select-Object -First 1
            $ifMetric = if ($matchIf) { [int]$matchIf.InterfaceMetric } else { 0 }
            $defaultRoutes += [ordered]@{
                interface_index  = [int]$rt.InterfaceIndex
                interface_alias  = [string]$rt.InterfaceAlias
                next_hop         = [string]$rt.NextHop
                route_metric     = [int]$rt.RouteMetric
                interface_metric = $ifMetric
                total_metric     = [int]$rt.RouteMetric + $ifMetric
            }
        }
        $defaultRoutes = @($defaultRoutes | Sort-Object { $_.total_metric })
    } catch {
        $defaultRoutes = @()
    }
}

$bestRouteIndex = if ($defaultRoutes.Count -gt 0) { $defaultRoutes[0].interface_index } else { -1 }

$allAdapters = @()
$physicalAdapters = @()
$virtualAdapters = @()

foreach ($nic in [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
    if ($nic.NetworkInterfaceType -eq [System.Net.NetworkInformation.NetworkInterfaceType]::Loopback) {
        continue
    }
    $props = $nic.GetIPProperties()
    $ipv4Props = $null
    try { $ipv4Props = $props.GetIPv4Properties() } catch {}
    $ifIndex = if ($ipv4Props) { [int]$ipv4Props.Index } else { -1 }

    $v4List = @()
    foreach ($ua in $props.UnicastAddresses) {
        if ($ua.Address.AddressFamily -ne [System.Net.Sockets.AddressFamily]::InterNetwork) { continue }
        $ipStr = $ua.Address.ToString()
        if ([System.Net.IPAddress]::IsLoopback($ua.Address)) { continue }
        $prefix = [int]$ua.PrefixLength
        $bcast = Get-SubnetBroadcastIPv4 -IpStr $ipStr -PrefixLength $prefix
        $v4List += [ordered]@{
            ip                 = $ipStr
            prefix_length      = $prefix
            directed_broadcast = $bcast
        }
    }

    # Skip filter drivers / non-present virtual entries without IPv4 addresses
    if ($v4List.Count -eq 0 -and $nic.OperationalStatus -ne [System.Net.NetworkInformation.OperationalStatus]::Up) {
        continue
    }
    if ($v4List.Count -eq 0 -and $nic.Description -match '(LightWeight Filter|Packet Scheduler|Npcap|Filter Driver)') {
        continue
    }

    $gateways = @()
    foreach ($gw in $props.GatewayAddresses) {
        if ($gw.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork) {
            $gStr = $gw.Address.ToString()
            if ($gStr -ne '0.0.0.0') { $gateways += $gStr }
        }
    }

    $isVirtual = Test-IsVirtualAdapter -Name $nic.Name -Description $nic.Description -NetType ([string]$nic.NetworkInterfaceType)
    $isUp = ($nic.OperationalStatus -eq [System.Net.NetworkInformation.OperationalStatus]::Up)
    $isDefaultRoute = ($ifIndex -ge 0 -and $ifIndex -eq $bestRouteIndex) -or ($gateways.Count -gt 0 -and $bestRouteIndex -lt 0 -and $isUp)
    $routeEntry = $defaultRoutes | Where-Object { $_.interface_index -eq $ifIndex } | Select-Object -First 1
    $profileEntry = $connectionProfiles | Where-Object { $_.interface_index -eq $ifIndex } | Select-Object -First 1

    # Deterministic selection score matching BitChat Rust core logic
    $score = -1000
    $reasons = @()
    $usableV4 = @($v4List | Where-Object { -not $_.ip.StartsWith('169.254.') })
    if ($isUp -and $usableV4.Count -gt 0) {
        $score = 0
        if ($isVirtual) { $score -= 250; $reasons += 'virtual_or_vpn' } else { $score += 120; $reasons += 'physical_adapter' }
        if ($isDefaultRoute) { $score += 150; $reasons += 'default_route' }
        if ($gateways.Count -gt 0) { $score += 80; $reasons += 'has_gateway' }
        if (-not $isVirtual -and ($nic.NetworkInterfaceType -in @('Wireless80211', 'Ethernet'))) {
            $score += 50; $reasons += 'lan_media'
        }
        $primaryIp = $usableV4[0].ip
        if ($primaryIp.StartsWith('192.168.')) { $score += 40; $reasons += 'rfc1918_192_168' }
        elseif ($primaryIp -match '^172\.(1[6-9]|2[0-9]|3[0-1])\.') { $score += 25; $reasons += 'rfc1918_172_16' }
        elseif ($primaryIp.StartsWith('10.')) { $score += 20; $reasons += 'rfc1918_10' }
        else { $score += 10; $reasons += 'other_unicast' }
    } else {
        $reasons += 'inactive_or_no_usable_ipv4'
    }

    $adapterObj = [ordered]@{
        name              = $nic.Name
        description       = $nic.Description
        interface_index   = $ifIndex
        interface_type    = [string]$nic.NetworkInterfaceType
        operational_state = [string]$nic.OperationalStatus
        is_virtual_or_vpn = $isVirtual
        ipv4_addresses    = $v4List
        default_gateways  = $gateways
        route_metric      = if ($routeEntry) { $routeEntry.total_metric } else { $null }
        is_default_route  = $isDefaultRoute
        profile_name      = if ($profileEntry) { $profileEntry.name } else { $null }
        profile_category  = if ($profileEntry) { $profileEntry.network_category } else { $null }
        selection_score   = $score
        selection_reason  = ($reasons -join '+')
    }
    $allAdapters += $adapterObj
    if ($isVirtual) {
        $virtualAdapters += $adapterObj
    } elseif ($nic.NetworkInterfaceType -in @('Wireless80211', 'Ethernet')) {
        $physicalAdapters += $adapterObj
    }
}

$selectedAdapter = $allAdapters | Where-Object { $_.selection_score -gt -500 } | Sort-Object { -$_.selection_score } | Select-Object -First 1

# =============================================================================
# 3. BitChat Runtime Processes & Bound Sockets (UDP 41234 / TCP 41235)
# =============================================================================
$expectedExe = Resolve-ExpectedBitChatExe -ExplicitPath $ExePath
$expectedExeNorm = Expand-AndNormalizePath $expectedExe

$runningProcesses = @()
try {
    foreach ($proc in @(Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -match '(?i)bitchat' })) {
        $pPath = ""
        try { $pPath = $proc.Path } catch {}
        $runningProcesses += [ordered]@{
            pid                     = [int]$proc.Id
            name                    = [string]$proc.ProcessName
            executable_path         = $pPath
            matches_expected_binary = ($pPath -and (Expand-AndNormalizePath $pPath) -eq $expectedExeNorm)
        }
    }
} catch {}

function Get-ProcessPathByPid {
    param([int]$ProcessId)
    try {
        $p = Get-Process -Id $ProcessId -ErrorAction Stop
        $path = ""
        try { $path = $p.Path } catch {}
        return [ordered]@{ pid = $ProcessId; name = $p.ProcessName; path = $path }
    } catch {
        return [ordered]@{ pid = $ProcessId; name = "Unknown"; path = "" }
    }
}

$udpListeners = @()
$tcpListeners = @()
$socketCheckMethod = "Get-NetUDPEndpoint/Get-NetTCPConnection"
try {
    foreach ($ep in @(Get-NetUDPEndpoint -LocalPort $UdpPort -ErrorAction Stop)) {
        $owner = Get-ProcessPathByPid ([int]$ep.OwningProcess)
        $udpListeners += [ordered]@{
            local_address           = [string]$ep.LocalAddress
            local_port              = [int]$ep.LocalPort
            owning_pid              = $owner.pid
            owning_process          = $owner.name
            owning_path             = $owner.path
            matches_expected_binary = ($owner.path -and (Expand-AndNormalizePath $owner.path) -eq $expectedExeNorm)
        }
    }
    foreach ($conn in @(Get-NetTCPConnection -LocalPort $TcpPort -State Listen -ErrorAction Stop)) {
        $owner = Get-ProcessPathByPid ([int]$conn.OwningProcess)
        $tcpListeners += [ordered]@{
            local_address           = [string]$conn.LocalAddress
            local_port              = [int]$conn.LocalPort
            owning_pid              = $owner.pid
            owning_process          = $owner.name
            owning_path             = $owner.path
            matches_expected_binary = ($owner.path -and (Expand-AndNormalizePath $owner.path) -eq $expectedExeNorm)
        }
    }
} catch {
    # Fallback to netstat -ano (read-only, works even when CIM is restricted)
    $socketCheckMethod = "netstat -ano"
    $netstatOut = & netstat.exe -ano 2>$null
    foreach ($line in $netstatOut) {
        if ($line -match "^\s*UDP\s+(\S+):$UdpPort\s+\*:\*\s+(\d+)") {
            $owner = Get-ProcessPathByPid ([int]$matches[2])
            $udpListeners += [ordered]@{
                local_address           = $matches[1]
                local_port              = $UdpPort
                owning_pid              = $owner.pid
                owning_process          = $owner.name
                owning_path             = $owner.path
                matches_expected_binary = ($owner.path -and (Expand-AndNormalizePath $owner.path) -eq $expectedExeNorm)
            }
        }
        if ($line -match "^\s*TCP\s+(\S+):$TcpPort\s+\S+\s+LISTENING\s+(\d+)") {
            $owner = Get-ProcessPathByPid ([int]$matches[2])
            $tcpListeners += [ordered]@{
                local_address           = $matches[1]
                local_port              = $TcpPort
                owning_pid              = $owner.pid
                owning_process          = $owner.name
                owning_path             = $owner.path
                matches_expected_binary = ($owner.path -and (Expand-AndNormalizePath $owner.path) -eq $expectedExeNorm)
            }
        }
    }
}

$logExcerpt = @()
if ($IncludeLogs) {
    $logDir = Join-Path $env:USERPROFILE '.bitchat\logs'
    if (Test-Path -LiteralPath $logDir) {
        $latestLog = Get-ChildItem -LiteralPath $logDir -File -ErrorAction SilentlyContinue |
            Sort-Object LastWriteTime -Descending | Select-Object -First 1
        if ($latestLog) {
            $lines = @(Get-Content -LiteralPath $latestLog.FullName -Tail 40 -ErrorAction SilentlyContinue |
                Where-Object { $_ -match '(?i)(lan|udp|tcp|discovery|firewall|error|warn)' } |
                Select-Object -Last 20)
            foreach ($l in $lines) { $logExcerpt += (Redact-SensitiveLine $l) }
        }
    }
}

# =============================================================================
# 4. Windows Defender Firewall Effective Policy (COM HNetCfg.FwPolicy2, Read-Only)
# =============================================================================
$firewallInfo = [ordered]@{
    inspection_status         = "inconclusive"
    inspection_error          = $null
    active_profile_mask       = 0
    active_profiles           = @()
    profiles_enabled          = [ordered]@{ Domain = $null; Private = $null; Public = $null }
    default_inbound_action    = [ordered]@{ Domain = $null; Private = $null; Public = $null }
    default_outbound_action   = [ordered]@{ Domain = $null; Private = $null; Public = $null }
    local_policy_modify_state = "unknown"
    gpo_allow_local_merge     = $null
    managed_by_gpo_or_mdm     = $false
    third_party_firewalls     = @()
    target_exe_path           = $expectedExe
    matching_allow_rules      = @()
    matching_block_rules      = @()
    other_bitchat_rules       = @()
    udp_allowed_active_prof   = $false
    tcp_allowed_active_prof   = $false
    active_profile_covered    = $false
    explicit_block_detected   = $false
}

# Read GPO AllowLocalPolicyMerge from HKLM registry (read-only)
$gpoMergeEnabled = $true
$gpoBase = 'HKLM:\SOFTWARE\Policies\Microsoft\WindowsFirewall'
foreach ($sub in @('DomainProfile', 'StandardProfile', 'PublicProfile')) {
    try {
        $val = Get-ItemPropertyValue -Path "$gpoBase\$sub" -Name 'AllowLocalPolicyMerge' -ErrorAction Stop
        if ([int]$val -eq 0) { $gpoMergeEnabled = $false }
    } catch {}
}
$firewallInfo.gpo_allow_local_merge = $gpoMergeEnabled

# Read registered 3rd-party firewalls from Security Center registry (read-only)
try {
    $fwProvPath = 'HKLM:\SOFTWARE\Microsoft\Security Center\Provider\Fw'
    if (Test-Path -LiteralPath $fwProvPath) {
        foreach ($subKey in @(Get-ChildItem -LiteralPath $fwProvPath -ErrorAction SilentlyContinue)) {
            $dn = (Get-ItemProperty -LiteralPath $subKey.PSPath -ErrorAction SilentlyContinue).DISPLAYNAME
            if ($dn -and $dn -notmatch '(?i)(windows defender|microsoft defender)') {
                $firewallInfo.third_party_firewalls += [string]$dn
            }
        }
    }
} catch {}

try {
    $fw = New-Object -ComObject HNetCfg.FwPolicy2
    $activeMask = [int]$fw.CurrentProfileTypes
    $modStateInt = [int]$fw.LocalPolicyModifyState
    $modState = switch ($modStateInt) {
        0 { 'ok' }
        1 { 'gp_override' }
        2 { 'inbound_blocked' }
        default { "unknown($modStateInt)" }
    }

    $firewallInfo.inspection_status = "confirmed"
    $firewallInfo.active_profile_mask = $activeMask
    $firewallInfo.active_profiles = @(Get-ProfileNamesFromMask $activeMask)
    $firewallInfo.local_policy_modify_state = $modState
    $firewallInfo.managed_by_gpo_or_mdm = ($modState -eq 'gp_override' -or -not $gpoMergeEnabled)

    $profMap = @{ Domain = 1; Private = 2; Public = 4 }
    foreach ($pName in @('Domain', 'Private', 'Public')) {
        $bit = $profMap[$pName]
        $firewallInfo.profiles_enabled[$pName] = [bool]$fw.FirewallEnabled($bit)
        $defIn = [int]$fw.DefaultInboundAction($bit)
        $defOut = [int]$fw.DefaultOutboundAction($bit)
        $firewallInfo.default_inbound_action[$pName] = if ($defIn -eq 0) { 'Block' } elseif ($defIn -eq 1) { 'Allow' } else { "$defIn" }
        $firewallInfo.default_outbound_action[$pName] = if ($defOut -eq 0) { 'Block' } elseif ($defOut -eq 1) { 'Allow' } else { "$defOut" }
    }

    $evalMask = if (($activeMask -band 7) -ne 0) { $activeMask -band 7 } else { 3 }
    $udpAllowed = $false
    $tcpAllowed = $false

    foreach ($r in $fw.Rules) {
        $appRaw = [string]$r.ApplicationName
        $appNorm = Expand-AndNormalizePath $appRaw
        $nameStr = [string]$r.Name
        $grpStr = [string]$r.Grouping

        $matchesExactExe = ($appNorm -ne "" -and $appNorm -eq $expectedExeNorm)
        $mentionsBitChat = ($appNorm.EndsWith('\bitchat.exe') -or $grpStr -ieq 'BitChat LAN' -or $nameStr -match '(?i)bitchat')
        if (-not $matchesExactExe -and -not $mentionsBitChat) { continue }

        $dir = if ([int]$r.Direction -eq 1) { 'Inbound' } else { 'Outbound' }
        $act = if ([int]$r.Action -eq 1) { 'Allow' } else { 'Block' }
        $protoInt = [int]$r.Protocol
        $protoName = switch ($protoInt) {
            6 { 'TCP' }
            17 { 'UDP' }
            256 { 'Any' }
            default { "Proto($protoInt)" }
        }
        $portsStr = if ([string]::IsNullOrWhiteSpace([string]$r.LocalPorts)) { '*' } else { [string]$r.LocalPorts }
        $profInt = [int]$r.Profiles
        $profNorm = if ($profInt -eq 2147483647 -or $profInt -lt 0) { 7 } else { $profInt -band 7 }
        $enabled = [bool]$r.Enabled

        $ruleObj = [ordered]@{
            name             = $nameStr
            grouping         = $grpStr
            application_path = $appRaw
            direction        = $dir
            action           = $act
            protocol         = $protoName
            local_ports      = $portsStr
            remote_addresses = [string]$r.RemoteAddresses
            interface_types  = [string]$r.InterfaceTypes
            profiles         = @(Get-ProfileNamesFromMask $profInt)
            enabled          = $enabled
            matches_exe      = $matchesExactExe
        }

        if ($matchesExactExe -and $dir -eq 'Inbound' -and $enabled) {
            $coversUdp = ($protoInt -in @(17, 256)) -and (Test-PortSpecMatches -PortSpec $portsStr -Port $UdpPort)
            $coversTcp = ($protoInt -in @(6, 256)) -and (Test-PortSpecMatches -PortSpec $portsStr -Port $TcpPort)
            $overlapsActive = (($profNorm -band $evalMask) -ne 0)
            $coversAllActive = (($profNorm -band $evalMask) -eq $evalMask)

            if ($act -eq 'Block' -and $overlapsActive -and ($coversUdp -or $coversTcp)) {
                $firewallInfo.matching_block_rules += $ruleObj
            } elseif ($act -eq 'Allow') {
                $firewallInfo.matching_allow_rules += $ruleObj
                if ($coversAllActive -and $coversUdp) { $udpAllowed = $true }
                if ($coversAllActive -and $coversTcp) { $tcpAllowed = $true }
            } else {
                $firewallInfo.other_bitchat_rules += $ruleObj
            }
        } else {
            $firewallInfo.other_bitchat_rules += $ruleObj
        }
    }

    $firewallInfo.udp_allowed_active_prof = $udpAllowed
    $firewallInfo.tcp_allowed_active_prof = $tcpAllowed
    $firewallInfo.explicit_block_detected = ($firewallInfo.matching_block_rules.Count -gt 0)
    $firewallInfo.active_profile_covered = ($udpAllowed -and $tcpAllowed -and -not $firewallInfo.explicit_block_detected -and $modState -ne 'inbound_blocked')
} catch {
    $firewallInfo.inspection_status = "inconclusive"
    $firewallInfo.inspection_error = $_.Exception.Message
}

# =============================================================================
# 5. Optional Peer Connectivity Check (-PeerIPv4)
# =============================================================================
$peerCheck = $null
if (-not [string]::IsNullOrWhiteSpace($PeerIPv4)) {
    $peerClean = $PeerIPv4.Trim()
    $onLocalSubnet = $false
    $matchingLocalIface = $null
    foreach ($ad in $allAdapters) {
        if ($ad.operational_state -ne 'Up') { continue }
        foreach ($v4 in $ad.ipv4_addresses) {
            if (Test-IPv4InSubnet -TargetIp $peerClean -LocalIp $v4.ip -PrefixLength $v4.prefix_length) {
                $onLocalSubnet = $true
                $matchingLocalIface = "$($ad.name) ($($v4.ip)/$($v4.prefix_length))"
                break
            }
        }
        if ($onLocalSubnet) { break }
    }

    $routeInterface = $null
    $routeNextHop = $null
    try {
        $rtResult = @(Find-NetRoute -RemoteIPAddress $peerClean -ErrorAction Stop)
        if ($rtResult.Count -gt 0) {
            $rtRoute = $rtResult | Where-Object { $null -ne $_.PSObject.Properties['NextHop'] } | Select-Object -First 1
            if ($rtRoute) {
                $routeInterface = [string]$rtRoute.InterfaceAlias
                $routeNextHop = [string]$rtRoute.NextHop
            } else {
                $routeInterface = [string]$rtResult[0].InterfaceAlias
            }
        }
    } catch {}
    if (-not $routeInterface) {
        if ($onLocalSubnet -and $matchingLocalIface) {
            $routeInterface = ($matchingLocalIface -split '\s+\(', 2)[0]
            $routeNextHop = "0.0.0.0 (on-link)"
        } elseif ($selectedAdapter) {
            $routeInterface = $selectedAdapter.name
            if ($selectedAdapter.default_gateways.Count -gt 0) {
                $routeNextHop = $selectedAdapter.default_gateways[0]
            }
        }
    }

    # Separate TCP reachability check to PeerIPv4:TcpPort (1.5s timeout)
    $tcpReachable = $false
    $tcpError = $null
    $tcpClient = $null
    try {
        $tcpClient = New-Object System.Net.Sockets.TcpClient
        $async = $tcpClient.BeginConnect($peerClean, $TcpPort, $null, $null)
        if ($async.AsyncWaitHandle.WaitOne(1500, $false)) {
            $tcpClient.EndConnect($async)
            $tcpReachable = $true
        } else {
            $tcpError = "TCP connect timed out after 1500ms"
        }
    } catch {
        $tcpError = $_.Exception.Message
    } finally {
        if ($tcpClient) { $tcpClient.Dispose() }
    }

    $peerCheck = [ordered]@{
        peer_ipv4             = $peerClean
        on_local_subnet       = $onLocalSubnet
        matching_local_iface  = $matchingLocalIface
        route_interface       = $routeInterface
        route_next_hop        = $routeNextHop
        tcp_port              = $TcpPort
        tcp_reachable         = $tcpReachable
        tcp_error             = $tcpError
        udp_discovery_tested  = $false
        udp_disclaimer        = "A TCP reachability test does NOT prove UDP broadcast discovery (port $UdpPort) works. Verify UDP beacons using BitChat telemetry or packet capture (Wireshark filter: udp.port == $UdpPort)."
    }
}

# =============================================================================
# 6. Evidence-Based Findings Classification (CONFIRMED / LIKELY_CAUSE / INCONCLUSIVE)
# =============================================================================
$findings = @()
$nextActions = @()

if ($null -eq $selectedAdapter) {
    $findings += [ordered]@{
        classification = "CONFIRMED"
        area           = "network_interface"
        summary        = "No active usable IPv4 LAN interface was found."
    }
    $nextActions += "Connect this computer to Wi-Fi or Ethernet with a valid IPv4 address."
} else {
    $v4Primary = $selectedAdapter.ipv4_addresses[0]
    $findings += [ordered]@{
        classification = "CONFIRMED"
        area           = "network_interface"
        summary        = "Selected primary LAN interface '$($selectedAdapter.name)' ($($selectedAdapter.description)): $($v4Primary.ip)/$($v4Primary.prefix_length), directed broadcast $($v4Primary.directed_broadcast) [$($selectedAdapter.selection_reason)]."
    }
    if ($virtualAdapters | Where-Object { $_.operational_state -eq 'Up' -and $_.ipv4_addresses.Count -gt 0 }) {
        $vNames = @($virtualAdapters | Where-Object { $_.operational_state -eq 'Up' -and $_.ipv4_addresses.Count -gt 0 } | ForEach-Object { "$($_.name) ($($_.description))" }) -join '; '
        $findings += [ordered]@{
            classification = "LIKELY_CAUSE"
            area           = "multi_homed_virtual_adapters"
            summary        = "Active virtual/VPN adapter(s) detected alongside physical LAN: $vNames. Older BitChat v0.4.0 builds with unbound UDP sockets or name-only scoring can misroute discovery beacons onto these virtual interfaces."
        }
    }
}

if ($runningProcesses.Count -eq 0) {
    $findings += [ordered]@{
        classification = "CONFIRMED"
        area           = "runtime"
        summary        = "No BitChat process is currently running."
    }
} else {
    $findings += [ordered]@{
        classification = "CONFIRMED"
        area           = "runtime"
        summary        = "Found $($runningProcesses.Count) running BitChat process(es); UDP $UdpPort listeners=$($udpListeners.Count), TCP $TcpPort listeners=$($tcpListeners.Count)."
    }
    if ($udpListeners.Count -eq 0) {
        $findings += [ordered]@{
            classification = "CONFIRMED"
            area           = "udp_listener"
            summary        = "BitChat is running, but no UDP listener is bound on port $UdpPort (check whether LAN transport is active)."
        }
    }
}

if ($firewallInfo.inspection_status -eq "inconclusive") {
    $findings += [ordered]@{
        classification = "INCONCLUSIVE"
        area           = "windows_firewall"
        summary        = "Could not query Windows Defender Firewall COM policy: $($firewallInfo.inspection_error)"
    }
    $nextActions += "Windows Defender Firewall inspection was inconclusive ($($firewallInfo.inspection_error)). Run this script from a normal user PowerShell session outside any restricted sandbox, or check Windows Security -> Firewall & network protection -> Allow an app through firewall for '$expectedExe' (UDP $UdpPort and TCP $TcpPort)."
} else {
    if ($firewallInfo.managed_by_gpo_or_mdm) {
        $findings += [ordered]@{
            classification = "CONFIRMED"
            area           = "windows_firewall"
            summary        = "Windows Firewall local policy merging is restricted by Group Policy / MDM ($($firewallInfo.local_policy_modify_state))."
        }
        $nextActions += "Ask your network administrator to permit inbound LocalSubnet UDP $UdpPort and TCP $TcpPort for $expectedExe."
    }
    if ($firewallInfo.local_policy_modify_state -eq "inbound_blocked") {
        $findings += [ordered]@{
            classification = "CONFIRMED"
            area           = "windows_firewall"
            summary        = "Windows Defender Firewall has 'Block all incoming connections, including those in the list of allowed apps' enabled on the active profile, overriding all Allow rules."
        }
        $nextActions += "In Windows Security -> Firewall & network protection, disable 'Blocks all incoming connections' for your trusted network profile if you want BitChat LAN discovery."
    } elseif ($firewallInfo.explicit_block_detected) {
        $blockNames = ($firewallInfo.matching_block_rules | ForEach-Object { "$($_.name) ($($_.protocol) $($_.local_ports) [$($_.profiles -join ',')])" }) -join '; '
        $findings += [ordered]@{
            classification = "CONFIRMED"
            area           = "windows_firewall"
            summary        = "Explicit inbound Block rule(s) override Allow rules for '$expectedExe': $blockNames."
        }
        $nextActions += "Run 'bitchat --repair-firewall --remediate-conflicts' (add '--allow-public' if on a trusted Public network) or use Settings -> Network & Connectivity -> Repair Windows Firewall Rules."
    } elseif (-not $firewallInfo.active_profile_covered) {
        $activeProfList = ($firewallInfo.active_profiles -join ', ')
        $findings += [ordered]@{
            classification = "CONFIRMED"
            area           = "windows_firewall"
            summary        = "Active Windows Firewall profile(s) [$activeProfList] do NOT have inbound Allow rules covering both UDP $UdpPort and TCP $TcpPort for '$expectedExe'."
        }
        if ($firewallInfo.active_profiles -contains 'Public') {
            $nextActions += "Active network profile is Public. Either switch this trusted network to Private in Windows Network Settings, or explicitly opt in via 'bitchat --repair-firewall --allow-public'."
        } else {
            $nextActions += "Configure inbound LAN firewall rules via Settings -> Network & Connectivity -> Repair Windows Firewall Rules or run 'bitchat --repair-firewall'."
        }
    } else {
        $findings += [ordered]@{
            classification = "CONFIRMED"
            area           = "windows_firewall"
            summary        = "Windows Defender Firewall allows inbound UDP $UdpPort and TCP $TcpPort for '$expectedExe' on active profile(s) [$($firewallInfo.active_profiles -join ', ')] with no conflicting Block rules."
        }
    }
    if ($firewallInfo.third_party_firewalls.Count -gt 0) {
        $findings += [ordered]@{
            classification = "INCONCLUSIVE"
            area           = "third_party_firewall"
            summary        = "Third-party firewall product(s) registered: $($firewallInfo.third_party_firewalls -join ', '). Their rules cannot be verified by this script."
        }
    }
}

$findings += [ordered]@{
    classification = "INCONCLUSIVE"
    area           = "udp_end_to_end"
    summary        = "End-to-end UDP broadcast delivery across the physical network was NOT tested by this read-only host script. Use Wireshark ('udp.port == $UdpPort') on both hosts to distinguish host filtering from router/AP client isolation."
}

if ($nextActions.Count -eq 0) {
    $nextActions += "Host interface and Windows Firewall look consistent. If peers remain invisible, capture 'udp.port == $UdpPort' on both computers to verify whether the router/AP isolates wireless clients."
}

$report = [ordered]@{
    schema_version      = "1.0"
    tool                = "bitchat-windows-lan-diagnostics"
    system              = $systemInfo
    connection_profiles = $connectionProfiles
    default_routes      = $defaultRoutes
    selected_interface  = $selectedAdapter
    physical_adapters   = $physicalAdapters
    virtual_adapters    = $virtualAdapters
    runtime             = [ordered]@{
        expected_executable = $expectedExe
        running_processes   = $runningProcesses
        socket_check_method = $socketCheckMethod
        udp_port            = $UdpPort
        udp_listeners       = $udpListeners
        tcp_port            = $TcpPort
        tcp_listeners       = $tcpListeners
        redacted_logs       = $logExcerpt
    }
    windows_firewall    = $firewallInfo
    peer_check          = $peerCheck
    findings            = $findings
    next_actions        = $nextActions
}

$jsonText = $report | ConvertTo-Json -Depth 8

if (-not [string]::IsNullOrWhiteSpace($JsonOut)) {
    $parent = Split-Path -Parent $JsonOut
    if ($parent -and -not (Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    $jsonText | Out-File -LiteralPath $JsonOut -Encoding utf8
}

if ($Json) {
    Write-Output $jsonText
    exit 0
}

Write-Host "======================================================================"
Write-Host " BitChat Windows LAN Diagnostics (Read-Only, Unelevated)"
Write-Host "======================================================================"
Write-Host "Host:         $($systemInfo.hostname) | $($systemInfo.windows_edition) ($($systemInfo.build)) | $($systemInfo.architecture)"
Write-Host "Expected EXE: $expectedExe"
Write-Host ""
Write-Host "--- Selected LAN Interface ---"
if ($selectedAdapter) {
    $v4p = $selectedAdapter.ipv4_addresses[0]
    Write-Host "  Name:        $($selectedAdapter.name) (Index $($selectedAdapter.interface_index))"
    Write-Host "  Description: $($selectedAdapter.description)"
    Write-Host "  IPv4/Prefix: $($v4p.ip)/$($v4p.prefix_length) -> Broadcast: $($v4p.directed_broadcast)"
    Write-Host "  Gateway(s):  $(if ($selectedAdapter.default_gateways.Count -gt 0) { $selectedAdapter.default_gateways -join ', ' } else { 'None' })"
    Write-Host "  Profile:     $(if ($selectedAdapter.profile_category) { "$($selectedAdapter.profile_name) [$($selectedAdapter.profile_category)]" } else { 'Unavailable' })"
    Write-Host "  Reason:      $($selectedAdapter.selection_reason) (score=$($selectedAdapter.selection_score))"
} else {
    Write-Host "  NONE (No active usable IPv4 interface detected)"
}

Write-Host ""
Write-Host "--- BitChat Runtime & Sockets ($socketCheckMethod) ---"
Write-Host "  Running Processes: $($runningProcesses.Count)"
foreach ($rp in $runningProcesses) {
    Write-Host "    PID $($rp.pid): $($rp.name) [$($rp.executable_path)] matches_expected=$($rp.matches_expected_binary)"
}
Write-Host "  UDP $UdpPort Listeners: $($udpListeners.Count)"
foreach ($ul in $udpListeners) {
    Write-Host "    $($ul.local_address):$($ul.local_port) -> PID $($ul.owning_pid) ($($ul.owning_process)) matches_expected=$($ul.matches_expected_binary)"
}
Write-Host "  TCP $TcpPort Listeners: $($tcpListeners.Count)"
foreach ($tl in $tcpListeners) {
    Write-Host "    $($tl.local_address):$($tl.local_port) -> PID $($tl.owning_pid) ($($tl.owning_process)) matches_expected=$($tl.matches_expected_binary)"
}

Write-Host ""
Write-Host "--- Windows Defender Firewall ($($firewallInfo.inspection_status.ToUpperInvariant())) ---"
if ($firewallInfo.inspection_status -eq "confirmed") {
    Write-Host "  Active Profiles:     $($firewallInfo.active_profiles -join ', ')"
    Write-Host "  Profiles Enabled:    Domain=$($firewallInfo.profiles_enabled.Domain), Private=$($firewallInfo.profiles_enabled.Private), Public=$($firewallInfo.profiles_enabled.Public)"
    Write-Host "  Default Inbound:     Domain=$($firewallInfo.default_inbound_action.Domain), Private=$($firewallInfo.default_inbound_action.Private), Public=$($firewallInfo.default_inbound_action.Public)"
    Write-Host "  GPO/MDM Restricted:  $($firewallInfo.managed_by_gpo_or_mdm) (ModifyState=$($firewallInfo.local_policy_modify_state), AllowLocalMerge=$($firewallInfo.gpo_allow_local_merge))"
    Write-Host "  Active Prof Covered: $($firewallInfo.active_profile_covered) (UDP=$UdpPort allowed=$($firewallInfo.udp_allowed_active_prof), TCP=$TcpPort allowed=$($firewallInfo.tcp_allowed_active_prof))"
    Write-Host "  Explicit Block Rule: $($firewallInfo.explicit_block_detected) ($($firewallInfo.matching_block_rules.Count) rule(s))"
    foreach ($br in $firewallInfo.matching_block_rules) {
        Write-Host "    [BLOCK] $($br.name) | Proto=$($br.protocol) | Ports=$($br.local_ports) | Profiles=$($br.profiles -join ',') | App=$($br.application_path)"
    }
    Write-Host "  Matching Allow Rules: $($firewallInfo.matching_allow_rules.Count)"
    foreach ($ar in $firewallInfo.matching_allow_rules) {
        Write-Host "    [ALLOW] $($ar.name) | Proto=$($ar.protocol) | Ports=$($ar.local_ports) | Remote=$($ar.remote_addresses) | Ifaces=$($ar.interface_types) | Profiles=$($ar.profiles -join ',')"
    }
} else {
    Write-Host "  Inspection error: $($firewallInfo.inspection_error)"
}

if ($peerCheck) {
    Write-Host ""
    Write-Host "--- Peer Connectivity Check ($($peerCheck.peer_ipv4)) ---"
    Write-Host "  On Local Subnet:     $($peerCheck.on_local_subnet) ($($peerCheck.matching_local_iface))"
    Write-Host "  Route Interface:     $($peerCheck.route_interface) (NextHop=$($peerCheck.route_next_hop))"
    Write-Host "  TCP $($peerCheck.tcp_port) Reachable: $($peerCheck.tcp_reachable)$(if ($peerCheck.tcp_error) { " ($($peerCheck.tcp_error))" })"
    Write-Host "  NOTE: $($peerCheck.udp_disclaimer)"
}

Write-Host ""
Write-Host "--- Findings ---"
foreach ($f in $findings) {
    Write-Host "  [$($f.classification)] ($($f.area)) $($f.summary)"
}
Write-Host ""
Write-Host "--- Recommended Next Action(s) ---"
foreach ($na in $nextActions) {
    Write-Host "  * $na"
}
if (-not [string]::IsNullOrWhiteSpace($JsonOut)) {
    Write-Host ""
    Write-Host "JSON report saved to: $JsonOut"
}
