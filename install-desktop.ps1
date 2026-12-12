$ErrorActionPreference = 'Stop'
$iconPath = Join-Path $PSScriptRoot 'codex-meter.ico'
if (-not (Test-Path -LiteralPath $iconPath -PathType Leaf)) {
    throw "Missing Codex Meter icon: $iconPath"
}

$desktopPath = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktopPath 'Codex Meter.lnk'
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($shortcutPath)
$shortcut.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
$shortcut.Arguments = '"' + (Join-Path $PSScriptRoot 'launch-hidden.vbs') + '"'
$shortcut.WorkingDirectory = $PSScriptRoot
$shortcut.IconLocation = "$iconPath,0"
$shortcut.Description = 'Codex Meter: local token usage and estimated cost. Closes after the last dashboard tab closes.'
$shortcut.WindowStyle = 7
$shortcut.Save()

# Ask Explorer to refresh these two entries even when the icon path is unchanged.
if (-not ('CodexMeter.Shell' -as [type])) {
    Add-Type -Namespace CodexMeter -Name Shell -MemberDefinition @'
[System.Runtime.InteropServices.DllImport("shell32.dll", CharSet = System.Runtime.InteropServices.CharSet.Unicode, ExactSpelling = true)]
public static extern void SHChangeNotify(int change, uint flags, string path, System.IntPtr unused);
'@
}
foreach ($path in @($iconPath, $shortcutPath)) {
    [CodexMeter.Shell]::SHChangeNotify(0x2000, 0x0005, $path, [IntPtr]::Zero)
}
Write-Output $shortcutPath
