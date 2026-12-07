; =============================================================================
; BitChat Windows Installer 2.0 — Inno Setup 6 Script
; Repository: https://github.com/Java-Mx/bitchat-rustpy
; Package Identifier: Java-Mx.BitChat
; =============================================================================

#ifndef MyAppVersion
#define MyAppVersion "0.4.2"
#endif

#ifndef MyOutputBaseFilename
#define MyOutputBaseFilename "BitChat-0.4.2-windows-x64"
#endif

#define MyAppName "BitChat"
#define MyAppPublisher "Java-Mx"
#define MyAppURL "https://github.com/Java-Mx/bitchat-rustpy"
#define MyTermsURL "https://github.com/Java-Mx/bitchat-rustpy/blob/main/TERMS_OF_USE.md"
#define MyPrivacyURL "https://github.com/Java-Mx/bitchat-rustpy/blob/main/PRIVACY_POLICY.md"
#define MyAppExeName "bitchat.exe"
#define MyFwHelperExeName "bitchat-fw-helper.exe"
#define MyAppId "{{B17CHA70-B1EC-4E87-99B7-4DA78D0B7001}"
#define MyAppRegKey "Software\Java-Mx\BitChat"

[Setup]
AppId={#MyAppId}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}/issues
AppUpdatesURL={#MyAppURL}/releases
AppCopyright=Copyright (c) 2026 BitChat Contributors (MIT License)
VersionInfoVersion={#MyAppVersion}.0
VersionInfoCompany={#MyAppPublisher}
VersionInfoDescription=BitChat Setup — Private Peer-to-Peer Terminal Messenger
VersionInfoProductName={#MyAppName}
VersionInfoProductVersion={#MyAppVersion}
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
DisableWelcomePage=no
DisableDirPage=no
DisableProgramGroupPage=yes
DisableReadyPage=yes
DisableFinishedPage=no
UsePreviousAppDir=yes
UsePreviousTasks=yes
SetupIconFile=assets\bitchat.ico
WizardImageFile=assets\wizard-large.bmp
WizardSmallImageFile=assets\wizard-small.bmp
OutputDir=..\..\dist
OutputBaseFilename={#MyOutputBaseFilename}
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
ChangesEnvironment=yes
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=commandline
CloseApplications=yes
CloseApplicationsFilter=*.exe,*.dll,*.pyd
RestartApplications=no
CreateUninstallRegKey=WizardIsTaskSelected('uninstallentry')
UninstallDisplayName={#MyAppName} {#MyAppVersion}
UninstallDisplayIcon={app}\assets\bitchat.ico
ExtraDiskSpaceRequired=10485760
#ifdef SignToolConfigured
SignTool=signtool
SignedUninstaller=yes
#endif

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Messages]
WelcomeLabel1=Welcome to {#MyAppName} Setup
WelcomeLabel2=Install {#MyAppName} {#MyAppVersion}, a private peer-to-peer terminal messaging application operating over Bluetooth Low Energy (BLE) and Local Area Networks (LAN).%n%nPublisher: {#MyAppPublisher}%nVersion: {#MyAppVersion}%nOfficial Repository: {#MyAppURL}%n%nThis self-contained installer bundles the complete {#MyAppName} runtime. No manual Python, Git, or dependency installation is required.%n%nClick Next to review the Terms of Use and Privacy Policy.
SelectDirDesc=Where should {#MyAppName} be installed?
SelectTasksDesc=Configure shortcuts, command-line PATH access, and Windows startup integration.
FinishedHeadingLabel=Completing the {#MyAppName} {#MyAppVersion} Setup Wizard

[Tasks]
Name: "desktopicon"; Description: "Create a &desktop shortcut"; GroupDescription: "Shortcuts:"
Name: "startmenuicon"; Description: "Create a &Start Menu shortcut"; GroupDescription: "Shortcuts:"
Name: "envPath"; Description: "Add {#MyAppName} to the current user's &PATH (run 'bitchat' from PowerShell or Command Prompt)"; GroupDescription: "Command-Line & System Integration:"
Name: "launchapp"; Description: "&Launch {#MyAppName} immediately after installation"; GroupDescription: "Post-Installation:"
Name: "startupicon"; Description: "Start {#MyAppName} automatically when &Windows starts (launches after user sign-in)"; GroupDescription: "Windows Startup Integration:"; Flags: unchecked
Name: "uninstallentry"; Description: "Create an &uninstaller entry in Windows Installed Apps"; GroupDescription: "Command-Line & System Integration:"
Name: "firewall"; Description: "Configure BitChat LAN &Firewall (UDP 41234 & TCP 41235, Local Subnet — optional; requires Administrator approval)"; GroupDescription: "Local Area Network (LAN) Firewall:"; Flags: unchecked
Name: "firewallpublic"; Description: "Also allow BitChat LAN on &Public networks (Local Subnet only; less trusted networks)"; GroupDescription: "Local Area Network (LAN) Firewall:"; Flags: unchecked

[InstallDelete]
; Clean stale internal runtime libraries during upgrades without touching user data
Type: filesandordirs; Name: "{app}\_internal"

[Files]
; Temporary legal files for custom wizard screens
Source: "legal\TERMS_OF_USE.txt"; Flags: dontcopy
Source: "legal\PRIVACY_POLICY.txt"; Flags: dontcopy
; Application runtime bundle
Source: "..\..\dist\bitchat\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
; Official BitChat branding and icon assets
Source: "assets\bitchat.ico"; DestDir: "{app}\assets"; Flags: ignoreversion
Source: "assets\Bitchat-Icon-Framed.svg"; DestDir: "{app}\assets"; Flags: ignoreversion
Source: "assets\bitchat-icon-16.png"; DestDir: "{app}\assets"; Flags: ignoreversion
Source: "assets\bitchat-icon-32.svg"; DestDir: "{app}\assets"; Flags: ignoreversion
Source: "assets\bitchat-icon-48.svg"; DestDir: "{app}\assets"; Flags: ignoreversion
Source: "assets\bitchat-symbol-dark.png"; DestDir: "{app}\assets"; Flags: ignoreversion
Source: "assets\bitchat-symbol-light.png"; DestDir: "{app}\assets"; Flags: ignoreversion
Source: "assets\bitchat-wordmark-dark.png"; DestDir: "{app}\assets"; Flags: ignoreversion
Source: "assets\bitchat-wordmark-light.png"; DestDir: "{app}\assets"; Flags: ignoreversion
; Bundled legal and license documentation in installation directory
Source: "..\..\LICENSE"; DestDir: "{app}"; DestName: "LICENSE.txt"; Flags: ignoreversion
Source: "..\..\TERMS_OF_USE.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\..\PRIVACY_POLICY.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\..\SECURITY.md"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\assets\bitchat.ico"; Comment: "BitChat Peer-to-Peer Encrypted Terminal Messenger"; Tasks: startmenuicon
Name: "{group}\{cm:UninstallProgram,{#MyAppName}}"; Filename: "{uninstallexe}"; IconFilename: "{app}\assets\bitchat.ico"; Tasks: startmenuicon
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; IconFilename: "{app}\assets\bitchat.ico"; Comment: "BitChat Peer-to-Peer Encrypted Terminal Messenger"; Tasks: desktopicon
Name: "{code:GetStartupFolder}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Parameters: "--startup-launch"; WorkingDir: "{app}"; IconFilename: "{app}\assets\bitchat.ico"; Comment: "Start BitChat after Windows user sign-in"; Tasks: startupicon

[UninstallDelete]
Type: files; Name: "{code:GetStartupFolder}\{#MyAppName}.lnk"
Type: files; Name: "{autodesktop}\{#MyAppName}.lnk"
Type: filesandordirs; Name: "{group}"
Type: filesandordirs; Name: "{app}"

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#MyAppName}}"; Flags: nowait postinstall skipifsilent

[Code]
const
  UninstallRegPath = 'Software\Microsoft\Windows\CurrentVersion\Uninstall\{B17CHA70-B1EC-4E87-99B7-4DA78D0B7001}_is1';
  MinFreeDiskSpaceMB = 80;

var
  TermsPage: TWizardPage;
  TermsMemo: TNewMemo;
  TermsLinkLabel: TNewStaticText;
  TermsCheckBox: TNewCheckBox;

  PrivacyPage: TWizardPage;
  PrivacyMemo: TNewMemo;
  PrivacyLinkLabel: TNewStaticText;
  PrivacyNoteLabel: TNewStaticText;
  PrivacyCheckBox: TNewCheckBox;

  UpgradeStatusLabel: TNewStaticText;
  ExistingInstalledVersion: string;
  ExistingInstalledLocation: string;
  HadStartupShortcutBeforeInstall: Boolean;
  FirewallTasksResetDone: Boolean;
  FirewallStatusCode: string;
  FirewallSummaryText: string;

function GetEnvironmentRootKey(): Integer;
begin
  if IsAdminInstallMode then
    Result := HKEY_LOCAL_MACHINE
  else
    Result := HKEY_CURRENT_USER;
end;

function GetEnvironmentSubKey(): string;
var
  OverrideKey: string;
begin
  OverrideKey := Trim(GetEnv('BITCHAT_TEST_ENV_SUBKEY'));
  if OverrideKey <> '' then
  begin
    Result := OverrideKey;
    exit;
  end;

  if IsAdminInstallMode then
    Result := 'SYSTEM\CurrentControlSet\Control\Session Manager\Environment'
  else
    Result := 'Environment';
end;

function NormalizeDirPath(const DirPath: string): string;
begin
  Result := Trim(DirPath);
  if (Length(Result) > 3) and (Result[Length(Result)] = '\') then
    Delete(Result, Length(Result), 1);
end;

function GetStartupFolder(Param: string): string;
var
  OverrideDir: string;
begin
  OverrideDir := Trim(GetEnv('BITCHAT_STARTUP_DIR'));
  if OverrideDir <> '' then
  begin
    Result := NormalizeDirPath(OverrideDir);
    ForceDirectories(Result);
    exit;
  end;
  Result := ExpandConstant('{userstartup}');
end;

function GetUserDataDir(): string;
var
  OverrideDir: string;
  UserProfile: string;
begin
  OverrideDir := Trim(GetEnv('BITCHAT_USER_DATA_DIR'));
  if OverrideDir <> '' then
  begin
    Result := NormalizeDirPath(OverrideDir);
    exit;
  end;

  UserProfile := Trim(GetEnv('USERPROFILE'));
  if UserProfile = '' then
    UserProfile := ExpandConstant('{%USERPROFILE}');
  if UserProfile <> '' then
    Result := NormalizeDirPath(AddBackslash(UserProfile) + '.bitchat')
  else
    Result := NormalizeDirPath(ExpandConstant('{userpf}\..\..\.bitchat'));
end;

function HasCommandLineSwitch(const SwitchName: string): Boolean;
var
  I: Integer;
  Param: string;
  Target: string;
begin
  Result := False;
  Target := UpperCase(SwitchName);
  for I := 1 to ParamCount do
  begin
    Param := UpperCase(ParamStr(I));
    if (Param = '/' + Target) or (Param = '-' + Target) or
       (Pos('/' + Target + '=', Param) = 1) or
       (Pos('-' + Target + '=', Param) = 1) then
    begin
      Result := True;
      exit;
    end;
  end;
end;

procedure DetectExistingInstallation();
begin
  ExistingInstalledVersion := '';
  ExistingInstalledLocation := '';

  if not RegQueryStringValue(HKEY_CURRENT_USER, UninstallRegPath, 'DisplayVersion', ExistingInstalledVersion) then
    RegQueryStringValue(HKEY_LOCAL_MACHINE, UninstallRegPath, 'DisplayVersion', ExistingInstalledVersion);

  if not RegQueryStringValue(HKEY_CURRENT_USER, UninstallRegPath, 'Inno Setup: App Path', ExistingInstalledLocation) then
    RegQueryStringValue(HKEY_LOCAL_MACHINE, UninstallRegPath, 'Inno Setup: App Path', ExistingInstalledLocation);
end;

function IsLaunchAppSelected(): Boolean;
begin
  Result := WizardIsTaskSelected('launchapp');
end;

procedure OnTermsLinkClick(Sender: TObject);
var
  ErrorCode: Integer;
begin
  ShellExec('open', '{#MyTermsURL}', '', '', SW_SHOWNORMAL, ewNoWait, ErrorCode);
end;

procedure OnPrivacyLinkClick(Sender: TObject);
var
  ErrorCode: Integer;
begin
  ShellExec('open', '{#MyPrivacyURL}', '', '', SW_SHOWNORMAL, ewNoWait, ErrorCode);
end;

procedure OnTermsCheckBoxClick(Sender: TObject);
begin
  WizardForm.NextButton.Enabled := TermsCheckBox.Checked;
end;

procedure OnPrivacyCheckBoxClick(Sender: TObject);
begin
  WizardForm.NextButton.Enabled := PrivacyCheckBox.Checked;
end;

procedure CreateTermsAndPrivacyPages();
var
  TermsFile: string;
  PrivacyFile: string;
  Lines: TArrayOfString;
  I: Integer;
  Content: string;
begin
  ExtractTemporaryFile('TERMS_OF_USE.txt');
  ExtractTemporaryFile('PRIVACY_POLICY.txt');
  TermsFile := ExpandConstant('{tmp}\TERMS_OF_USE.txt');
  PrivacyFile := ExpandConstant('{tmp}\PRIVACY_POLICY.txt');

  { Screen 2: Terms of Use }
  TermsPage := CreateCustomPage(
    wpWelcome,
    'Terms of Use',
    'Please review and accept the {#MyAppName} Terms of Use before continuing.'
  );

  TermsMemo := TNewMemo.Create(TermsPage);
  TermsMemo.Parent := TermsPage.Surface;
  TermsMemo.Left := 0;
  TermsMemo.Top := 0;
  TermsMemo.Width := TermsPage.SurfaceWidth;
  TermsMemo.Height := TermsPage.SurfaceHeight - ScaleY(68);
  TermsMemo.ScrollBars := ssVertical;
  TermsMemo.ReadOnly := True;
  TermsMemo.Font.Name := 'Consolas';
  TermsMemo.Font.Size := 9;
  if LoadStringsFromFile(TermsFile, Lines) then
  begin
    Content := '';
    for I := 0 to GetArrayLength(Lines) - 1 do
    begin
      if I > 0 then
        Content := Content + #13#10;
      Content := Content + Lines[I];
    end;
    TermsMemo.Text := Content;
  end;

  TermsLinkLabel := TNewStaticText.Create(TermsPage);
  TermsLinkLabel.Parent := TermsPage.Surface;
  TermsLinkLabel.Left := 0;
  TermsLinkLabel.Top := TermsMemo.Top + TermsMemo.Height + ScaleY(6);
  TermsLinkLabel.Caption := 'Read the complete Terms of Use online (' + '{#MyTermsURL}' + ')';
  TermsLinkLabel.Font.Name := 'Segoe UI';
  TermsLinkLabel.Font.Size := 9;
  TermsLinkLabel.Font.Color := clHighlight;
  TermsLinkLabel.Font.Style := [fsUnderline];
  TermsLinkLabel.Cursor := crHand;
  TermsLinkLabel.OnClick := @OnTermsLinkClick;

  TermsCheckBox := TNewCheckBox.Create(TermsPage);
  TermsCheckBox.Parent := TermsPage.Surface;
  TermsCheckBox.Left := 0;
  TermsCheckBox.Top := TermsLinkLabel.Top + TermsLinkLabel.Height + ScaleY(8);
  TermsCheckBox.Width := TermsPage.SurfaceWidth;
  TermsCheckBox.Height := ScaleY(24);
  TermsCheckBox.Font.Name := 'Segoe UI';
  TermsCheckBox.Font.Size := 9;
  TermsCheckBox.Caption := 'I have read and agree to the BitChat Terms of Use.';
  TermsCheckBox.Checked := False;
  TermsCheckBox.TabStop := True;
  TermsCheckBox.Cursor := crHand;
  TermsCheckBox.OnClick := @OnTermsCheckBoxClick;

  { Screen 3: Privacy Policy }
  PrivacyPage := CreateCustomPage(
    TermsPage.ID,
    'Privacy Policy',
    'Please review the {#MyAppName} Privacy Policy before continuing.'
  );

  PrivacyMemo := TNewMemo.Create(PrivacyPage);
  PrivacyMemo.Parent := PrivacyPage.Surface;
  PrivacyMemo.Left := 0;
  PrivacyMemo.Top := 0;
  PrivacyMemo.Width := PrivacyPage.SurfaceWidth;
  PrivacyMemo.Height := PrivacyPage.SurfaceHeight - ScaleY(92);
  PrivacyMemo.ScrollBars := ssVertical;
  PrivacyMemo.ReadOnly := True;
  PrivacyMemo.Font.Name := 'Consolas';
  PrivacyMemo.Font.Size := 9;
  if LoadStringsFromFile(PrivacyFile, Lines) then
  begin
    Content := '';
    for I := 0 to GetArrayLength(Lines) - 1 do
    begin
      if I > 0 then
        Content := Content + #13#10;
      Content := Content + Lines[I];
    end;
    PrivacyMemo.Text := Content;
  end;

  PrivacyLinkLabel := TNewStaticText.Create(PrivacyPage);
  PrivacyLinkLabel.Parent := PrivacyPage.Surface;
  PrivacyLinkLabel.Left := 0;
  PrivacyLinkLabel.Top := PrivacyMemo.Top + PrivacyMemo.Height + ScaleY(6);
  PrivacyLinkLabel.Caption := 'Read the complete Privacy Policy online (' + '{#MyPrivacyURL}' + ')';
  PrivacyLinkLabel.Font.Name := 'Segoe UI';
  PrivacyLinkLabel.Font.Size := 9;
  PrivacyLinkLabel.Font.Color := clHighlight;
  PrivacyLinkLabel.Font.Style := [fsUnderline];
  PrivacyLinkLabel.Cursor := crHand;
  PrivacyLinkLabel.OnClick := @OnPrivacyLinkClick;

  PrivacyNoteLabel := TNewStaticText.Create(PrivacyPage);
  PrivacyNoteLabel.Parent := PrivacyPage.Surface;
  PrivacyNoteLabel.Left := 0;
  PrivacyNoteLabel.Top := PrivacyLinkLabel.Top + PrivacyLinkLabel.Height + ScaleY(4);
  PrivacyNoteLabel.Width := PrivacyPage.SurfaceWidth;
  PrivacyNoteLabel.WordWrap := True;
  PrivacyNoteLabel.Caption := 'BitChat collects no analytics, telemetry, or account data. This acknowledgment is informational only and is not consent to optional tracking or marketing.';

  PrivacyCheckBox := TNewCheckBox.Create(PrivacyPage);
  PrivacyCheckBox.Parent := PrivacyPage.Surface;
  PrivacyCheckBox.Left := 0;
  PrivacyCheckBox.Top := PrivacyNoteLabel.Top + PrivacyNoteLabel.Height + ScaleY(6);
  PrivacyCheckBox.Width := PrivacyPage.SurfaceWidth;
  PrivacyCheckBox.Height := ScaleY(24);
  PrivacyCheckBox.Font.Name := 'Segoe UI';
  PrivacyCheckBox.Font.Size := 9;
  PrivacyCheckBox.Caption := 'I have read the BitChat Privacy Policy.';
  PrivacyCheckBox.Checked := False;
  PrivacyCheckBox.TabStop := True;
  PrivacyCheckBox.Cursor := crHand;
  PrivacyCheckBox.OnClick := @OnPrivacyCheckBoxClick;
end;

procedure InitializeWizard();
begin
  DetectExistingInstallation();
  HadStartupShortcutBeforeInstall := FileExists(AddBackslash(GetStartupFolder('')) + '{#MyAppName}.lnk');
  CreateTermsAndPrivacyPages();

  UpgradeStatusLabel := TNewStaticText.Create(WizardForm);
  UpgradeStatusLabel.Parent := WizardForm.SelectDirPage;
  UpgradeStatusLabel.Left := 0;
  UpgradeStatusLabel.Top := WizardForm.DirEdit.Top + WizardForm.DirEdit.Height + ScaleY(14);
  UpgradeStatusLabel.Width := WizardForm.SelectDirPage.ClientWidth;
  UpgradeStatusLabel.WordWrap := True;
  if ExistingInstalledVersion <> '' then
    UpgradeStatusLabel.Caption :=
      'Existing installation detected: BitChat ' + ExistingInstalledVersion +
      ' at ' + ExistingInstalledLocation + '.' + #13#10 +
      'Upgrading will preserve your cryptographic identity keys, configuration (~/.bitchat), and startup preferences.'
  else
    UpgradeStatusLabel.Caption :=
      'Default user-scope location requires no administrator privileges (%LOCALAPPDATA%\Programs\BitChat).';
end;

function FindNearestExistingParent(DirPath: string): string;
var
  Current: string;
  ParentDir: string;
begin
  Current := NormalizeDirPath(DirPath);
  while (Current <> '') and (not DirExists(Current)) do
  begin
    ParentDir := ExtractFileDir(Current);
    if (ParentDir = '') or (ParentDir = Current) then
      break;
    Current := ParentDir;
  end;
  Result := Current;
end;

function IsDirectoryWritable(const DirPath: string): Boolean;
var
  ProbeDir: string;
  ProbeFile: string;
begin
  Result := False;
  ProbeDir := FindNearestExistingParent(DirPath);
  if (ProbeDir = '') or (not DirExists(ProbeDir)) then
    exit;

  ProbeFile := AddBackslash(ProbeDir) + '.bitchat_setup_write_test.tmp';
  if SaveStringToFile(ProbeFile, 'probe', False) then
  begin
    DeleteFile(ProbeFile);
    Result := True;
  end;
end;

function ValidateDestinationDir(const DestDir: string; var ErrorMsg: string): Boolean;
var
  NormDest: string;
  UpperDest: string;
  UpperWin: string;
  UpperSys: string;
  UpperUserData: string;
  FreeMB, TotalMB: Cardinal;
begin
  Result := False;
  NormDest := NormalizeDirPath(DestDir);
  if (NormDest = '') or (Length(NormDest) <= 3) then
  begin
    ErrorMsg := 'Cannot install BitChat directly into a drive root directory (' + NormDest + '). Please choose a dedicated folder such as ' + ExpandConstant('{localappdata}\Programs\{#MyAppName}') + '.';
    exit;
  end;

  UpperDest := UpperCase(NormDest);
  UpperWin := UpperCase(NormalizeDirPath(ExpandConstant('{win}')));
  UpperSys := UpperCase(NormalizeDirPath(ExpandConstant('{sys}')));
  UpperUserData := UpperCase(GetUserDataDir());

  if (UpperDest = UpperWin) or (Pos(UpperWin + '\', UpperDest + '\') = 1) or
     (UpperDest = UpperSys) or (Pos(UpperSys + '\', UpperDest + '\') = 1) then
  begin
    ErrorMsg := 'Cannot install BitChat into a protected Windows system directory (' + NormDest + ').';
    exit;
  end;

  if (UpperDest = UpperUserData) or (Pos(UpperUserData + '\', UpperDest + '\') = 1) then
  begin
    ErrorMsg := 'Cannot install BitChat application binaries inside the user data and cryptographic identity directory (' + GetUserDataDir() + '). Please choose a separate program directory.';
    exit;
  end;

  if not IsDirectoryWritable(NormDest) then
  begin
    ErrorMsg := 'Setup does not have write permission for "' + NormDest + '".' + #13#10 + #13#10 +
                'Please choose a user-writable directory such as "' + ExpandConstant('{localappdata}\Programs\{#MyAppName}') + '", or run Setup as Administrator if installing to a machine-wide folder.';
    exit;
  end;

  if GetSpaceOnDisk(FindNearestExistingParent(NormDest), True, FreeMB, TotalMB) then
  begin
    if FreeMB < MinFreeDiskSpaceMB then
    begin
      ErrorMsg := 'Insufficient disk space on the selected drive. At least ' + IntToStr(MinFreeDiskSpaceMB) + ' MB of free space is required, but only ' + IntToStr(FreeMB) + ' MB is available.';
      exit;
    end;
  end;

  Result := True;
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := False;
  if WizardSilent() and ((PageID = TermsPage.ID) or (PageID = PrivacyPage.ID)) then
    Result := True;
end;

procedure CurPageChanged(CurPageID: Integer);
var
  StartupSummary: string;
  PathSummary: string;
  DataSummary: string;
  I: Integer;
  ItemText: string;
begin
  if CurPageID = TermsPage.ID then
  begin
    if not WizardSilent() then
      WizardForm.NextButton.Enabled := TermsCheckBox.Checked;
  end
  else if CurPageID = PrivacyPage.ID then
  begin
    if not WizardSilent() then
      WizardForm.NextButton.Enabled := PrivacyCheckBox.Checked;
  end
  else if CurPageID = wpSelectTasks then
  begin
    { Ensure optional firewall tasks are NEVER auto-checked on upgrade from
      v0.4.0 via UsePreviousTasks=yes unless explicitly passed via /TASKS. }
    if (not FirewallTasksResetDone) and (not HasCommandLineSwitch('TASKS')) and
       (not HasCommandLineSwitch('MERGETASKS')) then
    begin
      FirewallTasksResetDone := True;
      for I := 0 to WizardForm.TasksList.Items.Count - 1 do
      begin
        ItemText := WizardForm.TasksList.ItemCaption[I];
        if (Pos('Configure BitChat LAN', ItemText) > 0) or
           (Pos('Also allow BitChat LAN on', ItemText) > 0) then
        begin
          WizardForm.TasksList.Checked[I] := False;
        end;
      end;
    end;
  end
  else if CurPageID = wpFinished then
  begin
    if WizardForm.RunList.Items.Count > 0 then
      WizardForm.RunList.Checked[0] := WizardIsTaskSelected('launchapp');

    if FileExists(AddBackslash(GetStartupFolder('')) + '{#MyAppName}.lnk') then
      StartupSummary := 'Enabled (launches after user sign-in)'
    else
      StartupSummary := 'Disabled';

    if WizardIsTaskSelected('envPath') then
      PathSummary := 'Enabled (reopen existing terminals to run "bitchat")'
    else
      PathSummary := 'Disabled';

    if DirExists(GetUserDataDir()) then
      DataSummary := 'Preserved at ' + GetUserDataDir()
    else
      DataSummary := 'Initialized on first launch (' + GetUserDataDir() + ')';

    if FirewallSummaryText = '' then
      FirewallSummaryText := 'Not configured during setup (use Settings -> Network & Connectivity -> Repair Windows Firewall Rules)';

    WizardForm.FinishedLabel.AutoSize := False;
    WizardForm.FinishedLabel.Caption :=
      '{#MyAppName} {#MyAppVersion} has been successfully installed.' + #13#10 + #13#10 +
      'Installed Version:    {#MyAppVersion}' + #13#10 +
      'Installation Path:    ' + ExpandConstant('{app}') + #13#10 +
      'PATH Integration:     ' + PathSummary + #13#10 +
      'LAN Firewall:         ' + FirewallSummaryText + #13#10 +
      'Start with Windows:   ' + StartupSummary + #13#10 +
      'User Identity & Data: ' + DataSummary;
    if WizardForm.RunList.Top > WizardForm.FinishedLabel.Top + ScaleY(40) then
      WizardForm.FinishedLabel.Height := WizardForm.RunList.Top - WizardForm.FinishedLabel.Top - ScaleY(4);
  end;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
var
  ErrorMsg: string;
begin
  Result := True;

  if WizardSilent() then
  begin
    if CurPageID = wpSelectDir then
    begin
      if not ValidateDestinationDir(WizardDirValue, ErrorMsg) then
      begin
        Log('Destination validation failed: ' + ErrorMsg);
        Result := False;
      end;
    end;
    exit;
  end;

  if CurPageID = TermsPage.ID then
  begin
    if not TermsCheckBox.Checked then
    begin
      MsgBox('You must read and agree to the BitChat Terms of Use before proceeding.', mbError, MB_OK);
      Result := False;
      exit;
    end;
  end
  else if CurPageID = PrivacyPage.ID then
  begin
    if not PrivacyCheckBox.Checked then
    begin
      MsgBox('Please confirm that you have read the BitChat Privacy Policy before proceeding.', mbError, MB_OK);
      Result := False;
      exit;
    end;
  end
  else if CurPageID = wpSelectDir then
  begin
    if not ValidateDestinationDir(WizardDirValue, ErrorMsg) then
    begin
      MsgBox(ErrorMsg, mbError, MB_OK);
      Result := False;
      exit;
    end;
  end;
end;

function UpdateReadyMemo(Space, NewLine, MemoUserInfoInfo, MemoDirInfo, MemoTypeInfo,
  MemoComponentsInfo, MemoGroupInfo, MemoTasksInfo: string): string;
var
  S: string;
begin
  S := '';
  if ExistingInstalledVersion <> '' then
  begin
    S := S + 'Installation Mode:' + NewLine +
         Space + 'Upgrade / Maintenance from BitChat ' + ExistingInstalledVersion + NewLine +
         Space + 'User identity keys and config (~/.bitchat) will be preserved' + NewLine + NewLine;
  end
  else
  begin
    S := S + 'Installation Mode:' + NewLine +
         Space + 'Fresh Installation (BitChat {#MyAppVersion})' + NewLine + NewLine;
  end;

  if MemoDirInfo <> '' then
    S := S + MemoDirInfo + NewLine + NewLine;

  if MemoTasksInfo <> '' then
    S := S + MemoTasksInfo + NewLine + NewLine;

  S := S + 'Legal Agreements:' + NewLine +
       Space + 'BitChat Terms of Use: Accepted' + NewLine +
       Space + 'BitChat Privacy Policy: Acknowledged';

  Result := S;
end;

procedure StopRunningBitChatInDir(const AppDir: string);
var
  TargetExe: string;
  ResultCode: Integer;
  PsCmd: string;
begin
  TargetExe := AddBackslash(NormalizeDirPath(AppDir)) + '{#MyAppExeName}';
  if not FileExists(TargetExe) then
    exit;

  PsCmd :=
    '$target = [System.IO.Path]::GetFullPath(''' + TargetExe + '''); ' +
    'Get-Process -Name bitchat -ErrorAction SilentlyContinue | ForEach-Object { ' +
    '  try { ' +
    '    if ($_.Path -and ([System.IO.Path]::GetFullPath($_.Path) -ieq $target)) { ' +
    '      Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue ' +
    '    } ' +
    '  } catch {} ' +
    '}; Start-Sleep -Milliseconds 400';

  Exec('powershell.exe', '-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command "' + PsCmd + '"',
       '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
end;

function PrepareToInstall(var NeedsRestart: Boolean): string;
var
  ErrorMsg: string;
begin
  Result := '';
  if not ValidateDestinationDir(ExpandConstant('{app}'), ErrorMsg) then
  begin
    Result := ErrorMsg;
    exit;
  end;

  { Safely close any running instance of bitchat.exe in the target directory before overwriting files }
  StopRunningBitChatInDir(ExpandConstant('{app}'));
end;

function NeedsAddPath(Param: string): Boolean;
var
  OrigPath: string;
  RootKey: Integer;
  PathKey: string;
  NormParam: string;
begin
  RootKey := GetEnvironmentRootKey();
  PathKey := GetEnvironmentSubKey();

  if not RegQueryStringValue(RootKey, PathKey, 'Path', OrigPath) then
  begin
    Result := True;
    exit;
  end;

  NormParam := NormalizeDirPath(Param);
  Result := (Pos(';' + UpperCase(NormParam) + ';', ';' + UpperCase(OrigPath) + ';') = 0) and
            (Pos(';' + UpperCase(NormParam) + '\;', ';' + UpperCase(OrigPath) + ';') = 0);
end;

procedure RemoveSpecificDirFromPathValue(const RootKey: Integer; const PathKey: string; const DirToRemove: string);
var
  OrigPath, NormDir, CleanPath: string;
  P: Integer;
begin
  NormDir := NormalizeDirPath(DirToRemove);
  if NormDir = '' then
    exit;

  if RegQueryStringValue(RootKey, PathKey, 'Path', OrigPath) then
  begin
    CleanPath := ';' + OrigPath + ';';

    P := Pos(';' + UpperCase(NormDir) + '\;', UpperCase(CleanPath));
    while P > 0 do
    begin
      Delete(CleanPath, P, Length(NormDir) + 2);
      P := Pos(';' + UpperCase(NormDir) + '\;', UpperCase(CleanPath));
    end;

    P := Pos(';' + UpperCase(NormDir) + ';', UpperCase(CleanPath));
    while P > 0 do
    begin
      Delete(CleanPath, P, Length(NormDir) + 1);
      P := Pos(';' + UpperCase(NormDir) + ';', UpperCase(CleanPath));
    end;

    while Pos(';;', CleanPath) > 0 do
      StringChange(CleanPath, ';;', ';');

    if (Length(CleanPath) > 0) and (CleanPath[1] = ';') then
      Delete(CleanPath, 1, 1);
    if (Length(CleanPath) > 0) and (CleanPath[Length(CleanPath)] = ';') then
      Delete(CleanPath, Length(CleanPath), 1);

    RegWriteExpandStringValue(RootKey, PathKey, 'Path', CleanPath);
  end;
end;

procedure RemoveDirFromPathIfAddedByInstaller(const AppDir: string);
var
  RootKey: Integer;
  PathKey: string;
  RecordedDir: string;
begin
  RootKey := GetEnvironmentRootKey();
  PathKey := GetEnvironmentSubKey();

  RecordedDir := '';
  RegQueryStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'PathAddedByInstaller', RecordedDir);

  if AppDir <> '' then
    RemoveSpecificDirFromPathValue(RootKey, PathKey, AppDir);
  if (RecordedDir <> '') and (UpperCase(NormalizeDirPath(RecordedDir)) <> UpperCase(NormalizeDirPath(AppDir))) then
    RemoveSpecificDirFromPathValue(RootKey, PathKey, RecordedDir);

  RegDeleteValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'PathAddedByInstaller');
end;

procedure StopAllRunningBitChatProcesses();
var
  ResultCode: Integer;
  PsCmd: string;
begin
  PsCmd :=
    'Get-Process -Name bitchat -ErrorAction SilentlyContinue | ForEach-Object { ' +
    '  try { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue } catch {} ' +
    '}; Start-Sleep -Milliseconds 300';
  Exec('powershell.exe', '-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command "' + PsCmd + '"',
       '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
end;

procedure RemovePythonScriptLaunchersAndShims();
var
  ResultCode: Integer;
  PsCmd: string;
begin
  { Clean console-script launchers (e.g., Python314\Scripts\bitchat.exe) across Python/uv/pipx dirs }
  PsCmd :=
    '$patterns = @(' +
    '  "$env:LOCALAPPDATA\Programs\Python\Python*\Scripts",' +
    '  "$env:APPDATA\Python\Python*\Scripts",' +
    '  "$env:ProgramFiles\Python*\Scripts",' +
    '  "${env:ProgramFiles(x86)}\Python*\Scripts",' +
    '  "C:\Python*\Scripts",' +
    '  "$env:USERPROFILE\.local\bin",' +
    '  "$env:LOCALAPPDATA\uv\tools\bitchat\Scripts",' +
    '  "$env:APPDATA\uv\tools\bitchat\Scripts",' +
    '  "$env:USERPROFILE\.local\pipx\venvs\bitchat\Scripts"' +
    '); ' +
    'if ($env:BITCHAT_EXTRA_SCRIPTS_DIRS) { $patterns += ($env:BITCHAT_EXTRA_SCRIPTS_DIRS -split ";") }; ' +
    'foreach ($pat in $patterns) { ' +
    '  if (-not $pat) { continue }; ' +
    '  Get-Item -Path $pat -ErrorAction SilentlyContinue | ForEach-Object { ' +
    '    $dir = $_.FullName; ' +
    '    foreach ($fn in @("bitchat.exe","bitchat-script.py","bitchat.cmd","bitchat.bat","bitchat.ps1")) { ' +
    '      $target = Join-Path $dir $fn; ' +
    '      if (Test-Path -LiteralPath $target) { ' +
    '        Remove-Item -LiteralPath $target -Force -ErrorAction SilentlyContinue ' +
    '      } ' +
    '    } ' +
    '  } ' +
    '}';
  Exec('powershell.exe', '-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command "' + PsCmd + '"',
       '', SW_HIDE, ewWaitUntilTerminated, ResultCode);
end;

procedure AddDirToPath(const AppDir: string);
var
  RootKey: Integer;
  PathKey: string;
  OrigPath, NewPath, NormDir, PreviousDir: string;
begin
  RootKey := GetEnvironmentRootKey();
  PathKey := GetEnvironmentSubKey();
  NormDir := NormalizeDirPath(AppDir);

  { If upgrading from a different custom directory, clean up the previous installer PATH entry first }
  PreviousDir := '';
  if RegQueryStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'PathAddedByInstaller', PreviousDir) then
  begin
    if (PreviousDir <> '') and (UpperCase(NormalizeDirPath(PreviousDir)) <> UpperCase(NormDir)) then
      RemoveDirFromPathIfAddedByInstaller(PreviousDir);
  end;

  if RegQueryStringValue(RootKey, PathKey, 'Path', OrigPath) then
  begin
    if NeedsAddPath(NormDir) then
    begin
      if (OrigPath <> '') and (OrigPath[Length(OrigPath)] <> ';') then
        NewPath := OrigPath + ';' + NormDir
      else
        NewPath := OrigPath + NormDir;
      RegWriteExpandStringValue(RootKey, PathKey, 'Path', NewPath);
    end;
  end
  else
  begin
    RegWriteExpandStringValue(RootKey, PathKey, 'Path', NormDir);
  end;

  RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'PathAddedByInstaller', NormDir);
  RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'InstallScope', 'user');
  if IsAdminInstallMode then
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'InstallScope', 'admin');
end;

procedure SyncStartupShortcutOnPostInstall();
var
  StartupLnk: string;
  ExplicitTasksSwitch: Boolean;
begin
  StartupLnk := AddBackslash(GetStartupFolder('')) + '{#MyAppName}.lnk';
  ExplicitTasksSwitch := HasCommandLineSwitch('TASKS') or HasCommandLineSwitch('MERGETASKS');

  if WizardIsTaskSelected('startupicon') then
  begin
    RegWriteDWordValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'StartupEnabled', 1);
  end
  else if HadStartupShortcutBeforeInstall and WizardSilent() and (not ExplicitTasksSwitch) then
  begin
    { Preserve existing startup preference during silent upgrades when /TASKS was not overridden }
    CreateShellLink(
      StartupLnk,
      'Start BitChat after Windows user sign-in',
      ExpandConstant('{app}\{#MyAppExeName}'),
      '--startup-launch',
      ExpandConstant('{app}'),
      ExpandConstant('{app}\assets\bitchat.ico'),
      0,
      SW_SHOWNORMAL
    );
    RegWriteDWordValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'StartupEnabled', 1);
  end
  else
  begin
    if FileExists(StartupLnk) then
      DeleteFile(StartupLnk);
    RegWriteDWordValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'StartupEnabled', 0);
  end;
end;

function ExtractJsonStringValue(const JsonText, KeyName: string): string;
var
  Needle: string;
  StartPos, I: Integer;
  Ch: Char;
  Escaped: Boolean;
begin
  Result := '';
  Needle := '"' + KeyName + '":"';
  StartPos := Pos(Needle, JsonText);
  if StartPos = 0 then
    exit;
  StartPos := StartPos + Length(Needle);
  Escaped := False;
  for I := StartPos to Length(JsonText) do
  begin
    Ch := JsonText[I];
    if Escaped then
    begin
      Result := Result + Ch;
      Escaped := False;
    end
    else if Ch = '\' then
    begin
      Escaped := True;
    end
    else if Ch = '"' then
    begin
      exit;
    end
    else
    begin
      Result := Result + Ch;
    end;
  end;
end;

function InvokeFirewallHelper(const HelperPath, Params, ResultFile: string; var JsonOut: string; var UacCancelled: Boolean): Boolean;
var
  ErrorCode: Integer;
  RawAnsi: AnsiString;
begin
  Result := False;
  JsonOut := '';
  UacCancelled := False;

  if not FileExists(HelperPath) then
  begin
    Log('BitChat firewall helper not found: ' + HelperPath);
    exit;
  end;

  if (ResultFile <> '') and FileExists(ResultFile) then
    DeleteFile(ResultFile);

  if IsAdminInstallMode then
  begin
    if Exec(HelperPath, Params, ExtractFileDir(HelperPath), SW_HIDE, ewWaitUntilTerminated, ErrorCode) then
      Result := True
    else
      Log('Exec(bitchat-fw-helper) failed with error code: ' + IntToStr(ErrorCode));
  end
  else
  begin
    if ShellExec('runas', HelperPath, Params, ExtractFileDir(HelperPath), SW_HIDE, ewWaitUntilTerminated, ErrorCode) then
      Result := True
    else
    begin
      if ErrorCode = 1223 then
        UacCancelled := True;
      Log('ShellExec(runas, bitchat-fw-helper) failed with Win32 error code: ' + IntToStr(ErrorCode));
    end;
  end;

  if (ResultFile <> '') and FileExists(ResultFile) then
  begin
    if LoadStringFromFile(ResultFile, RawAnsi) then
      JsonOut := string(RawAnsi);
    DeleteFile(ResultFile);
  end;
end;

procedure ConfigureWindowsFirewallOnInstall(const AppDir: string);
var
  HelperPath: string;
  AppExePath: string;
  OldExePath: string;
  ResultFile: string;
  Params: string;
  JsonOut: string;
  StatusStr: string;
  MsgStr: string;
  PromptText: string;
  AllowPublic: Boolean;
  ShouldConfigure: Boolean;
  AutoRemediate: Boolean;
  UacCancelled: Boolean;
begin
  HelperPath := AddBackslash(AppDir) + '{#MyFwHelperExeName}';
  AppExePath := AddBackslash(AppDir) + '{#MyAppExeName}';
  ResultFile := ExpandConstant('{tmp}\bitchat_fw_install_result.json');
  FirewallStatusCode := 'not_configured';
  FirewallSummaryText := 'Not configured';

  if HasCommandLineSwitch('SKIPFIREWALL') then
  begin
    FirewallStatusCode := 'skipped';
    FirewallSummaryText := 'Skipped (/SKIPFIREWALL)';
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
    exit;
  end;

  if not FileExists(HelperPath) then
  begin
    FirewallStatusCode := 'helper_missing';
    FirewallSummaryText := 'Helper binary missing (run Repair Windows Firewall Rules after install)';
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
    exit;
  end;

  { Deterministic silent / WinGet behavior:
    - Never automatically configure firewall rules or trigger UAC elevation during
      normal interactive or silent/WinGet installation.
    - Firewall configuration is strictly opt-in via the unchecked 'firewall' task,
      explicit '/CONFIGUREFIREWALL' switch, or later via Settings -> Network &
      Connectivity -> Repair Windows Firewall Rules / 'bitchat --repair-firewall'.
    - Never silently expand Public network exposure unless /ALLOWPUBLICFIREWALL is passed. }
  if WizardSilent() then
  begin
    ShouldConfigure := HasCommandLineSwitch('CONFIGUREFIREWALL');
    AllowPublic := HasCommandLineSwitch('ALLOWPUBLICFIREWALL');
    AutoRemediate := HasCommandLineSwitch('REMEDIATEFIREWALLCONFLICTS');
    if not ShouldConfigure then
    begin
      FirewallStatusCode := 'not_configured';
      FirewallSummaryText := 'Not configured during setup (configure anytime via Settings -> Network & Connectivity -> Repair Windows Firewall Rules)';
      RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
      exit;
    end;
    if (not IsAdminInstallMode) and (not HasCommandLineSwitch('ALLOWELEVATION')) then
    begin
      FirewallStatusCode := 'not_configured';
      FirewallSummaryText := 'Not configured in non-admin silent mode (run "bitchat --repair-firewall" or use Settings -> Network & Connectivity)';
      RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
      exit;
    end;
  end
  else
  begin
    ShouldConfigure := WizardIsTaskSelected('firewall') or HasCommandLineSwitch('CONFIGUREFIREWALL');
    AllowPublic := WizardIsTaskSelected('firewallpublic') or HasCommandLineSwitch('ALLOWPUBLICFIREWALL');
    AutoRemediate := HasCommandLineSwitch('REMEDIATEFIREWALLCONFLICTS');
    if not ShouldConfigure then
    begin
      FirewallStatusCode := 'not_configured';
      FirewallSummaryText := 'Not configured during setup (can be repaired in Settings -> Network & Connectivity)';
      RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
      exit;
    end;
  end;

  Params := 'install --app-path "' + AppExePath + '" --udp-port 41234 --tcp-port 41235 --result-file "' + ResultFile + '"';
  if AllowPublic then
    Params := Params + ' --allow-public';
  if AutoRemediate then
    Params := Params + ' --remediate-conflicts';

  if (ExistingInstalledLocation <> '') and
     (UpperCase(NormalizeDirPath(ExistingInstalledLocation)) <> UpperCase(AppDir)) then
  begin
    OldExePath := AddBackslash(NormalizeDirPath(ExistingInstalledLocation)) + '{#MyAppExeName}';
    Params := Params + ' --old-app-path "' + OldExePath + '"';
  end;

  if not InvokeFirewallHelper(HelperPath, Params, ResultFile, JsonOut, UacCancelled) then
  begin
    if UacCancelled then
    begin
      FirewallStatusCode := 'pending_uac';
      FirewallSummaryText := 'Pending Administrator approval (UAC cancelled — repair anytime in Settings -> Network & Connectivity)';
    end
    else
    begin
      FirewallStatusCode := 'error';
      FirewallSummaryText := 'Unable to launch firewall helper (repair anytime in Settings -> Network & Connectivity)';
    end;
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
    exit;
  end;

  StatusStr := ExtractJsonStringValue(JsonOut, 'status');
  MsgStr := ExtractJsonStringValue(JsonOut, 'message');

  if StatusStr = 'conflicts_detected' then
  begin
    if (not WizardSilent()) and (not AutoRemediate) then
    begin
      PromptText :=
        'Windows Defender Firewall contains existing explicit inbound Block rule(s) targeting:' + #13#10 +
        '  ' + AppExePath + #13#10 + #13#10 +
        'Because explicit Block rules override Allow rules, LAN peer discovery (UDP 41234) and messaging (TCP 41235) will remain blocked until those conflicting BitChat rules are removed.' + #13#10 + #13#10 +
        'Do you want BitChat to remove ONLY the conflicting inbound Block rule(s) matching this BitChat executable?' + #13#10 +
        '(Rules for other applications will never be modified.)';
      if MsgBox(PromptText, mbConfirmation, MB_YESNO or MB_DEFBUTTON2) = IDYES then
      begin
        Params := Params + ' --remediate-conflicts';
        if InvokeFirewallHelper(HelperPath, Params, ResultFile, JsonOut, UacCancelled) then
        begin
          StatusStr := ExtractJsonStringValue(JsonOut, 'status');
          MsgStr := ExtractJsonStringValue(JsonOut, 'message');
        end
        else if UacCancelled then
        begin
          FirewallStatusCode := 'pending_uac';
          FirewallSummaryText := 'Conflict remediation cancelled at UAC prompt (repair anytime in Settings)';
          RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
          exit;
        end;
      end
      else
      begin
        FirewallStatusCode := 'blocked_by_existing_rule';
        FirewallSummaryText := 'Blocked by existing Windows Firewall Block rule (left unchanged at your request)';
        RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
        exit;
      end;
    end
    else
    begin
      FirewallStatusCode := 'blocked_by_existing_rule';
      FirewallSummaryText := 'Blocked by existing Windows Firewall Block rule (remediate in Settings -> Network & Connectivity)';
      RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
      exit;
    end;
  end;

  if StatusStr = 'configured' then
  begin
    FirewallStatusCode := 'configured';
    if AllowPublic then
      FirewallSummaryText := 'Configured (UDP 41234 & TCP 41235, LocalSubnet — Private/Domain + Public)'
    else
      FirewallSummaryText := 'Configured (UDP 41234 & TCP 41235, LocalSubnet — Private/Domain)';
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
    RegWriteDWordValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallRulesOwned', 1);
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallAppPath', AppExePath);
  end
  else if StatusStr = 'managed_by_organization' then
  begin
    FirewallStatusCode := 'managed_by_organization';
    FirewallSummaryText := 'Managed by Organization (local firewall rules overridden by Group Policy / MDM)';
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
  end
  else
  begin
    FirewallStatusCode := 'error';
    if MsgStr <> '' then
      FirewallSummaryText := 'Not configured (' + MsgStr + ')'
    else
      FirewallSummaryText := 'Not configured (repair anytime in Settings -> Network & Connectivity)';
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallStatus', FirewallStatusCode);
  end;
end;

procedure CleanupWindowsFirewallOnUninstall(const AppDir: string);
var
  HelperPath: string;
  AppExePath: string;
  ResultFile: string;
  Params: string;
  JsonOut: string;
  UacCancelled: Boolean;
  RulesOwned: Cardinal;
begin
  if HasCommandLineSwitch('SKIPFIREWALL') then
    exit;

  HelperPath := AddBackslash(AppDir) + '{#MyFwHelperExeName}';
  AppExePath := AddBackslash(AppDir) + '{#MyAppExeName}';
  if not FileExists(HelperPath) then
    exit;

  RulesOwned := 0;
  if not RegQueryDWordValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'FirewallRulesOwned', RulesOwned) then
    RulesOwned := 0;
  if (RulesOwned = 0) and (not HasCommandLineSwitch('CLEANUPFIREWALL')) then
    exit;

  { Never trigger an unexpected UAC elevation prompt during standard user-scope
    uninstallation (interactive or silent). Only invoke the elevated firewall
    helper if the uninstaller is already elevated (IsAdminInstallMode) or the
    user explicitly passed /CLEANUPFIREWALL. }
  if (not IsAdminInstallMode) and (not HasCommandLineSwitch('CLEANUPFIREWALL')) then
    exit;

  if UninstallSilent() and (not IsAdminInstallMode) then
    exit;

  ResultFile := ExpandConstant('{tmp}\bitchat_fw_uninstall_result.json');
  Params := 'uninstall --app-path "' + AppExePath + '" --udp-port 41234 --tcp-port 41235 --result-file "' + ResultFile + '"';
  InvokeFirewallHelper(HelperPath, Params, ResultFile, JsonOut, UacCancelled);
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  AppDir: string;
begin
  if CurStep = ssPostInstall then
  begin
    AppDir := NormalizeDirPath(ExpandConstant('{app}'));
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'InstalledVersion', '{#MyAppVersion}');
    RegWriteStringValue(HKEY_CURRENT_USER, '{#MyAppRegKey}', 'InstallLocation', AppDir);

    { Synchronize PATH task }
    if WizardIsTaskSelected('envPath') then
      AddDirToPath(AppDir)
    else
      RemoveDirFromPathIfAddedByInstaller(AppDir);

    { Synchronize Desktop shortcut if unchecked on reinstall }
    if not WizardIsTaskSelected('desktopicon') then
    begin
      if FileExists(ExpandConstant('{autodesktop}\{#MyAppName}.lnk')) then
        DeleteFile(ExpandConstant('{autodesktop}\{#MyAppName}.lnk'));
    end;

    { Synchronize Start Menu shortcuts if unchecked on reinstall }
    if not WizardIsTaskSelected('startmenuicon') then
    begin
      if DirExists(ExpandConstant('{group}')) then
        DelTree(ExpandConstant('{group}'), True, True, True);
    end;

    { Synchronize Windows startup registration }
    SyncStartupShortcutOnPostInstall();

    { Configure BitChat LAN Windows Defender Firewall rules BEFORE first app launch }
    ConfigureWindowsFirewallOnInstall(AppDir);
  end;
end;

function InitializeUninstall(): Boolean;
begin
  Result := True;
  StopRunningBitChatInDir(ExpandConstant('{app}'));
  StopAllRunningBitChatProcesses();
end;

function ShouldRemoveUserDataOnUninstall(): Boolean;
var
  UserDataDir: string;
  PromptText: string;
begin
  Result := False;
  UserDataDir := GetUserDataDir();
  if (UserDataDir = '') or (not DirExists(UserDataDir)) then
    exit;

  { Allow explicit CLI opt-in (/REMOVEUSERDATA) for automated tests or power users }
  if HasCommandLineSwitch('REMOVEUSERDATA') then
  begin
    Result := True;
    exit;
  end;

  { By default in silent uninstall, always preserve user data and cryptographic keys }
  if UninstallSilent() then
  begin
    Result := False;
    exit;
  end;

  PromptText :=
    'By default, BitChat preserves your personal data directory at:' + #13#10 +
    '  ' + UserDataDir + #13#10 + #13#10 +
    'This folder contains:' + #13#10 +
    '  • Your cryptographic identity and private keys (identity.json)' + #13#10 +
    '  • Your node configuration, nickname, and keybindings (config.json)' + #13#10 +
    '  • Any local peer or message history' + #13#10 + #13#10 +
    'WARNING: Permanently deleting your cryptographic identity keys cannot be undone. ' +
    'Other peers will no longer recognize your node fingerprint.' + #13#10 + #13#10 +
    'Do you want to permanently DELETE your BitChat user data and private identity keys?' + #13#10 +
    '(Click "No" to keep your identity and settings safe — Recommended)';

  if SuppressibleMsgBox(PromptText, mbConfirmation, MB_YESNO or MB_DEFBUTTON2, IDNO) = IDYES then
    Result := True;
end;

procedure SafeRemoveUserDataDir();
var
  UserDataDir: string;
  UpperDir: string;
begin
  UserDataDir := GetUserDataDir();
  UpperDir := UpperCase(UserDataDir);
  { Safety guard: only delete if path explicitly ends with \.BITCHAT }
  if (Length(UpperDir) > 10) and
     (Copy(UpperDir, Length(UpperDir) - 8, 9) = '\.BITCHAT') and
     DirExists(UserDataDir) then
  begin
    DelTree(UserDataDir, True, True, True);
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  AppDir: string;
  StartupLnk: string;
begin
  if CurUninstallStep = usUninstall then
  begin
    { Remove ONLY BitChat-owned firewall rules for this installed path before helper binary is deleted }
    CleanupWindowsFirewallOnUninstall(NormalizeDirPath(ExpandConstant('{app}')));
  end
  else if CurUninstallStep = usPostUninstall then
  begin
    AppDir := NormalizeDirPath(ExpandConstant('{app}'));

    { 1. Remove PATH entry added for BitChat }
    RemoveDirFromPathIfAddedByInstaller(AppDir);

    { 2. Remove stale Python Scripts\bitchat.exe launchers so 'bitchat' does not remain on PATH }
    RemovePythonScriptLaunchersAndShims();

    { 3. Remove per-user Windows Startup shortcut if present }
    StartupLnk := AddBackslash(GetStartupFolder('')) + '{#MyAppName}.lnk';
    if FileExists(StartupLnk) then
      DeleteFile(StartupLnk);

    { 4. Clean up BitChat installer metadata registry key }
    RegDeleteKeyIncludingSubkeys(HKEY_CURRENT_USER, '{#MyAppRegKey}');

    { 5. Preserve user data by default, or remove if explicitly requested }
    if ShouldRemoveUserDataOnUninstall() then
      SafeRemoveUserDataDir();

    { 6. Ensure installation directory is completely removed if empty or leftover }
    if DirExists(AppDir) then
      DelTree(AppDir, True, True, True);
  end;
end;
