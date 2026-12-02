<#
.SYNOPSIS
  Runs bug_repro.js for each bug in a REAL visible terminal window and saves a screenshot of that window.
  Needs the backend running on port 3000 (cd backend; node server.js).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File hw05/scripts/capture_bug_screens.ps1 -Ids B01,B02
#>
param([string[]]$Ids = (1..14 | ForEach-Object { "B{0:00}" -f $_ }), [string]$OutDir = "hw05/bug-evidence/screens", [string]$Base = "http://localhost:3000")
Add-Type -AssemblyName System.Drawing
Add-Type @"
using System; using System.Runtime.InteropServices;
public class Win { [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint f);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern IntPtr FindWindow(string c, string t);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; } }
"@
$root = (Get-Location).Path; New-Item -ItemType Directory -Force $OutDir | Out-Null
foreach ($id in $Ids) {
  $done = Join-Path $env:TEMP "bugshot_$id.done"; Remove-Item $done -ErrorAction SilentlyContinue
  $cmd = "node hw05/scripts/bug_repro.js $Base $id"
  $inner = "`$Host.UI.RawUI.WindowTitle='HW05 bug $id'; try { `$Host.UI.RawUI.BufferSize=New-Object Management.Automation.Host.Size(190,60); `$Host.UI.RawUI.WindowSize=New-Object Management.Automation.Host.Size(190,36) } catch {}; " +
           "Set-Location '$root'; Clear-Host; Write-Host ('Host: ' + `$env:COMPUTERNAME + '   ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')); Write-Host ('PS ' + (Get-Location) + '> $cmd'); $cmd; New-Item '$done' -ItemType File | Out-Null; Start-Sleep -Seconds 60"
  # conhost.exe forces a classic console window (Windows Terminal hides the window handle from the parent process)
  $enc = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($inner))
  $p = Start-Process conhost.exe -ArgumentList "powershell.exe -NoProfile -NoExit -EncodedCommand $enc" -PassThru
  $t = 0; while (-not (Test-Path $done) -and $t -lt 60) { Start-Sleep -Milliseconds 500; $t += 0.5 }
  Start-Sleep -Seconds 1
  $win = Get-Process powershell -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -eq "HW05 bug $id" } | Select-Object -First 1
  $h = if ($win) { $win.MainWindowHandle } else { [IntPtr]::Zero }
  if ($h -eq [IntPtr]::Zero) { Write-Host "${id}: window not found"; & taskkill.exe /PID $p.Id /T /F | Out-Null; continue }
  $r = New-Object Win+RECT; [void][Win]::GetWindowRect($h, [ref]$r)
  $w = $r.R - $r.L; $hh = $r.B - $r.T
  $bmp = New-Object Drawing.Bitmap $w, $hh; $g = [Drawing.Graphics]::FromImage($bmp); $hdc = $g.GetHdc()
  [void][Win]::PrintWindow($h, $hdc, 2); $g.ReleaseHdc($hdc); $g.Dispose()
  $file = Join-Path $OutDir "$id.png"; $bmp.Save($file, [Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
  & taskkill.exe /PID $p.Id /T /F | Out-Null
  if ($win) { Stop-Process -Id $win.Id -Force -ErrorAction SilentlyContinue }
  Write-Host "$id -> $file (${w}x$hh)"
}
