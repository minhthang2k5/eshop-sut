<#
.SYNOPSIS
  Sample CPU and memory of the SUT backend (and of JMeter) once per interval into a CSV.
  Evidence for "correlate response times with resource metrics" (course slides 11, 16).

.EXAMPLE
  powershell -File monitor_process.ps1 -Port 3000 -Out resources.csv -StopFile stop.flag
  # runs until stop.flag exists (run_scenario.ps1 creates it), or until -DurationSec elapses

.NOTES
  Columns: time, epoch_ms, role, name, pid, cpu_pct (share of the whole machine),
  cpu_pct_core (share of ONE logical core; Node.js runs JavaScript on one thread),
  ws_mb (working set), private_mb, threads, handles, sys_cpu_pct (whole machine).
#>
param(
  [int]$Port = 3000,
  [string]$Out = "resources.csv",
  [int]$IntervalMs = 1000,
  [int]$DurationSec = 0,
  [string]$StopFile = "",
  [switch]$NoJMeter
)

$ErrorActionPreference = "SilentlyContinue"
$cores = [Environment]::ProcessorCount
$sysCounter = $null
try { $sysCounter = New-Object System.Diagnostics.PerformanceCounter("Processor", "% Processor Time", "_Total"); [void]$sysCounter.NextValue() } catch { $sysCounter = $null }

function Get-Targets {
  $list = @()
  $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($conn) { $list += [pscustomobject]@{ Role = "backend"; Pid = [int]$conn.OwningProcess } }
  if (-not $NoJMeter) {
    Get-CimInstance Win32_Process -Filter "Name='java.exe'" |
      Where-Object { $_.CommandLine -like "*ApacheJMeter*" } |
      ForEach-Object { $list += [pscustomobject]@{ Role = "jmeter"; Pid = [int]$_.ProcessId } }
  }
  return $list
}

"time,epoch_ms,role,name,pid,cpu_pct,cpu_pct_core,ws_mb,private_mb,threads,handles,sys_cpu_pct" | Out-File -Encoding utf8 $Out
$prev = @{}
$start = Get-Date
while ($true) {
  if ($StopFile -and (Test-Path $StopFile)) { break }
  if ($DurationSec -gt 0 -and ((Get-Date) - $start).TotalSeconds -ge $DurationSec) { break }
  $now = Get-Date
  $epoch = [DateTimeOffset]::new($now).ToUnixTimeMilliseconds()
  $sys = if ($sysCounter) { [math]::Round($sysCounter.NextValue(), 1) } else { "" }
  foreach ($t in Get-Targets) {
    $p = Get-Process -Id $t.Pid -ErrorAction SilentlyContinue
    if (-not $p) { continue }
    $cpuMs = $p.TotalProcessorTime.TotalMilliseconds
    $key = "$($t.Role):$($t.Pid)"
    if ($prev.ContainsKey($key)) {
      $dCpu = $cpuMs - $prev[$key].Cpu
      $dWall = ($now - $prev[$key].At).TotalMilliseconds
      if ($dWall -gt 0) {
        $core = [math]::Round(100 * $dCpu / $dWall, 1)
        $machine = [math]::Round($core / $cores, 2)
        $line = "{0},{1},{2},{3},{4},{5},{6},{7},{8},{9},{10},{11}" -f `
          $now.ToString("o"), $epoch, $t.Role, $p.ProcessName, $t.Pid, $machine, $core,
          [math]::Round($p.WorkingSet64 / 1MB, 1), [math]::Round($p.PrivateMemorySize64 / 1MB, 1),
          $p.Threads.Count, $p.HandleCount, $sys
        $line | Out-File -Append -Encoding utf8 $Out
      }
    }
    $prev[$key] = @{ Cpu = $cpuMs; At = $now }
  }
  $elapsed = ((Get-Date) - $now).TotalMilliseconds
  $sleep = [math]::Max(50, $IntervalMs - $elapsed)
  Start-Sleep -Milliseconds $sleep
}
