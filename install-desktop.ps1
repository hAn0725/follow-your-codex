$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'codex-meter.ico'
if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
    throw "Missing TokenSlip icon: $source"
}

# Explorer may keep the previous artwork if the icon path and index are reused.
$hash = (Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash
$iconDir = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'TokenSlip\icons'
[void][System.IO.Directory]::CreateDirectory($iconDir)
$iconPath = Join-Path $iconDir "codex-meter-$($hash.Substring(0, 12)).ico"
if (-not (Test-Path -LiteralPath $iconPath -PathType Leaf) -or
    (Get-FileHash -LiteralPath $iconPath -Algorithm SHA256).Hash -ne $hash) {
    Copy-Item -LiteralPath $source -Destination $iconPath -Force
}

$desktopPath = [Environment]::GetFolderPath('DesktopDirectory')
$shortcutPath = Join-Path $desktopPath 'TokenSlip.lnk'
$previous = Join-Path $desktopPath 'Codex Meter.lnk'
if ((Test-Path -LiteralPath $previous) -and !(Test-Path -LiteralPath $shortcutPath)) {
    $old = (New-Object -ComObject WScript.Shell).CreateShortcut($previous)
    if ($old.Arguments.Trim('"') -eq (Join-Path $PSScriptRoot 'launch-hidden.vbs')) {
        Rename-Item -LiteralPath $previous -NewName 'TokenSlip.lnk'
    }
}
$exists = Test-Path -LiteralPath $shortcutPath -PathType Leaf
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($shortcutPath)
$launcher = Join-Path $env:WINDIR 'System32\wscript.exe'
$launchArgs = '"' + (Join-Path $PSScriptRoot 'launch-hidden.vbs') + '"'
if ($shortcut.Description -notlike "TokenSlip*" -or -not $exists -or $shortcut.TargetPath -ne $launcher -or $shortcut.Arguments -ne $launchArgs) {
    $shortcut.TargetPath = $launcher
    $shortcut.Arguments = $launchArgs
    $shortcut.WorkingDirectory = $PSScriptRoot
    $shortcut.Description = 'TokenSlip: local token usage and estimated cost. Closes after the last dashboard tab closes.'
    $shortcut.WindowStyle = 7
}
$shortcut.IconLocation = "$iconPath,0"
$shortcut.Save()

# Notify Explorer only about this desktop item.
if (-not ('CodexMeter.Shell' -as [type])) {
    Add-Type -Namespace CodexMeter -Name Shell -MemberDefinition @'
[System.Runtime.InteropServices.DllImport("shell32.dll", CharSet = System.Runtime.InteropServices.CharSet.Unicode, ExactSpelling = true)]
public static extern void SHChangeNotify(int change, uint flags, string path, System.IntPtr unused);
'@
}
$change = if ($exists) { 0x2000 } else { 0x0002 } # SHCNE_UPDATEITEM / SHCNE_CREATE
[CodexMeter.Shell]::SHChangeNotify($change, 0x1005, $shortcutPath, [IntPtr]::Zero)
Write-Output $shortcutPath
