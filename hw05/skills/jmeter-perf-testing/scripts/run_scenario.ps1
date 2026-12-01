<#
.SYNOPSIS
  Run ONE performance scenario end to end and keep every piece of evidence:
  fresh backend -> SUT state before -> resource monitor -> JMeter non-GUI -> raw .jtl + HTML
  dashboard -> SUT state after -> metrics report (jtl_stats.py) with charts.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/run_scenario.ps1 `
    -Plan hw05/test-plans/23120354_Load_20261202.jmx -Profile hw05/design/profiles/load.json `
    -Spec hw05/design/wf3.spec.json -ResultsDir hw05/results

.NOTES
  * Results: <ResultsDir>/jtl/<name>.jtl, <ResultsDir>/html/<name>/, <ResultsDir>/analysis/<name>.md|.json|*.png,
    <ResultsDir>/monitor/<name>_resources.csv, <ResultsDir>/logs/<name>_{jmeter,backend,state}.log
  * JMeter 5.6.x ships Groovy 3, which cannot compile on Java 22+; the script picks a Java 8-21
    runtime for JMeter automatically (override with -JavaHome).
  * The backend re-seeds its database on start, so -RestartBackend (default) gives every run a clean SUT.
#>
param(
  [Parameter(Mandatory = $true)][string]$Plan,
  [string]$Profile = "",
  [string]$Spec = "",
  [string]$Name = "",
  [string]$ResultsDir = "results",
  [string]$BackendDir = "backend",
  [int]$Port = 3000,
  [string]$JMeterHome = "$env:USERPROFILE\tools\apache-jmeter-5.6.3",
  [string]$JavaHome = "",
  [string]$PropsFile = "",
  [string]$StateScript = "",
  [switch]$NoRestart,
  [switch]$Force
)

$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $Name) { $Name = [IO.Path]::GetFileNameWithoutExtension($Plan) }
if (-not $StateScript) { $StateScript = Join-Path $here "sut_state.js" }
# compact CSV .jtl settings (no URL / bodies) unless the caller passes its own properties file
if (-not $PropsFile) { $PropsFile = Join-Path (Split-Path -Parent $here) "templates\jmeter-user.properties" }

function Step($msg) { Write-Host ("[{0}] {1}" -f (Get-Date -Format "HH:mm:ss"), $msg) -ForegroundColor Cyan }

# ---------- Java for JMeter (8..21)
if (-not $JavaHome) {
  $candidates = @()
  foreach ($root in @("C:\Program Files\Java", "C:\Program Files\Eclipse Adoptium", "C:\Program Files\Microsoft", "C:\Program Files\Zulu", "$env:USERPROFILE\.jdks")) {
    if (Test-Path $root) { $candidates += Get-ChildItem $root -Directory }
  }
  foreach ($c in $candidates) {
    if ($c.Name -match '(?:jdk|jre)-?(1\.8|8|11|17|21)(?:[._-]|$)' -and (Test-Path (Join-Path $c.FullName "bin\java.exe"))) { $JavaHome = $c.FullName; break }
  }
}
if (-not $JavaHome) { throw "No Java 8-21 runtime found for JMeter (Groovy 3 fails on Java 22+). Pass -JavaHome." }
$env:PATH = (Join-Path $JavaHome "bin") + ";" + $env:PATH
$env:JAVA_HOME = $JavaHome
$jmeter = Join-Path $JMeterHome "bin\jmeter.bat"
if (-not (Test-Path $jmeter)) { throw "JMeter not found at $jmeter" }

# ---------- output layout
$jtlDir = Join-Path $ResultsDir "jtl"; $htmlDir = Join-Path $ResultsDir "html"; $anaDir = Join-Path $ResultsDir "analysis"
$monDir = Join-Path $ResultsDir "monitor"; $logDir = Join-Path $ResultsDir "logs"
foreach ($d in @($jtlDir, $htmlDir, $anaDir, $monDir, $logDir)) { New-Item -ItemType Directory -Force -Path $d | Out-Null }
$jtl = Join-Path $jtlDir "$Name.jtl"; $html = Join-Path $htmlDir $Name
$mon = Join-Path $monDir "$($Name)_resources.csv"; $stateLog = Join-Path $logDir "$($Name)_state.log"
if ((Test-Path $jtl) -or (Test-Path $html)) {
  if (-not $Force) { throw "Results for $Name already exist. Use -Force to overwrite or pick another -Name." }
  Remove-Item -Recurse -Force $jtl, $html -ErrorAction SilentlyContinue
}

# ---------- fresh backend
if (-not $NoRestart) {
  Step "Restarting backend on port $Port (database is re-seeded on start)"
  $c = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($c) { Stop-Process -Id $c.OwningProcess -Force -Confirm:$false; Start-Sleep -Milliseconds 800 }
  $blog = Join-Path (Resolve-Path $logDir) "$($Name)_backend.log"
  # Start fully detached (WMI) so the backend does not inherit this console's handles and keeps
  # running after the script ends -- a child started with Start-Process would keep the caller's pipe open.
  Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{
    CommandLine      = "cmd.exe /c node server.js > `"$blog`" 2>&1"
    CurrentDirectory = (Resolve-Path $BackendDir).Path
  } | Out-Null
}
$up = $false
for ($i = 0; $i -lt 40; $i++) {
  try { Invoke-WebRequest "http://localhost:$Port/api/products" -UseBasicParsing -TimeoutSec 2 | Out-Null; $up = $true; break } catch { Start-Sleep -Milliseconds 500 }
}
if (-not $up) { throw "Backend did not answer on port $Port" }
$backendPid = (Get-NetTCPConnection -LocalPort $Port -State Listen | Select-Object -First 1).OwningProcess
Step "Backend up (PID $backendPid)"

"# SUT state BEFORE $Name  $(Get-Date -Format o)" | Out-File -Encoding utf8 $stateLog
if (Test-Path $StateScript) { node $StateScript status --plain 2>&1 | Out-File -Append -Encoding utf8 $stateLog }

# ---------- resource monitor
$stopFlag = Join-Path $logDir "$($Name).stop"
Remove-Item $stopFlag -ErrorAction SilentlyContinue
$monProc = Start-Process -FilePath "powershell" -PassThru -WindowStyle Hidden -ArgumentList @(
  "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", (Join-Path $here "monitor_process.ps1"),
  "-Port", $Port, "-Out", $mon, "-StopFile", $stopFlag)
Step "Resource monitor started -> $mon"

# ---------- JMeter
$extraProps = Join-Path $logDir "$($Name)_report.properties"
@(
  "# Exclude setUp (data preparation) samples from the HTML dashboard; they stay in the raw .jtl",
  "jmeter.reportgenerator.sample_filter=^(?!SETUP).*",
  "jmeter.reportgenerator.report_title=$Name"
) | Out-File -Encoding ascii $extraProps
$jmArgs = @("-n", "-t", $Plan, "-l", $jtl, "-e", "-o", $html, "-j", (Join-Path $logDir "$($Name)_jmeter.log"), "-q", $extraProps)
if ($PropsFile) { $jmArgs += @("-q", $PropsFile) }
# Native tools write to stderr (java -version, JMeter warnings); in Windows PowerShell 5.1 that
# must not be treated as a terminating error.
$ErrorActionPreference = "Continue"
$code = 1
try {
  Step "JMeter with Java at $JavaHome : $Plan"
  $t0 = Get-Date
  & $jmeter @jmArgs
  $code = $LASTEXITCODE
  Step ("JMeter finished in {0:n0} s (exit {1})" -f ((Get-Date) - $t0).TotalSeconds, $code)
  $lines = if (Test-Path $jtl) { (Get-Content $jtl -ReadCount 1000 | Measure-Object -Sum -Property Count).Sum } else { 0 }
  if ($lines -le 1) {
    Write-Host "ERROR: the .jtl has no samples. JMeter exit code 0 does not mean the test ran: check $logDir\$($Name)_jmeter.log (typical causes: CSV path not found because the .jmx was moved after build_jmx.py, wrong host/port)." -ForegroundColor Red
    $code = 2
  }
}
finally {
  # always stop the monitor, even if JMeter failed or the script was interrupted
  New-Item -ItemType File -Force -Path $stopFlag | Out-Null
  $monProc | Wait-Process -Timeout 15 -ErrorAction SilentlyContinue
  if (-not $monProc.HasExited) { Stop-Process -Id $monProc.Id -Force -ErrorAction SilentlyContinue }
  Remove-Item $stopFlag -ErrorAction SilentlyContinue
}
"`n# SUT state AFTER $Name  $(Get-Date -Format o)" | Out-File -Append -Encoding utf8 $stateLog
if (Test-Path $StateScript) { node $StateScript status --plain 2>&1 | Out-File -Append -Encoding utf8 $stateLog }

# ---------- metrics
$statsArgs = @((Join-Path $here "jtl_stats.py"), $jtl, "--monitor", $mon, "--out", (Join-Path $anaDir "$Name.md"),
  "--json", (Join-Path $anaDir "$Name.json"), "--charts", $anaDir)
if ($Profile) { $statsArgs += @("--profile", $Profile) }
if ($Spec) { $statsArgs += @("--spec", $Spec) }
$env:PYTHONIOENCODING = "utf-8"
python @statsArgs
Step "Done. jtl: $jtl | html: $html\index.html | analysis: $(Join-Path $anaDir "$Name.md")"
exit $code
