<#
.SYNOPSIS
  One command, whole pipeline for a fast demo: profiles -> .jmx (lint) -> smoke -> Load -> analysis summary.
  Input is a finished spec (+ its data). For the full, reviewed workflow use the steps in SKILL.md instead.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .claude/skills/jmeter-perf-testing/scripts/quick_run.ps1 `
    -Spec hw05/demo-skill-quick/design/quick.spec.json
#>
param(
  [Parameter(Mandatory = $true)][string]$Spec,
  [string]$Mssv = "23120354",
  [int]$Vu = 10, [int]$RampS = 10, [int]$HoldS = 30, [int]$DownS = 5,
  [string]$OutDir = "",          # default: the folder that contains design/
  [switch]$SkipSmoke
)
$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$specFull = (Resolve-Path $Spec).Path
if (-not $OutDir) { $OutDir = Split-Path -Parent (Split-Path -Parent $specFull) }
$design = Join-Path $OutDir "design\profiles"; $plans = Join-Path $OutDir "test-plans"; $res = Join-Path $OutDir "results"
New-Item -ItemType Directory -Force $design, $plans | Out-Null
$date = Get-Date -Format "yyyyMMdd"
function Banner($t) { Write-Host ""; Write-Host "=== $t ===" -ForegroundColor Cyan }

Banner "1/5 Profiles (smoke 1 VU, Load $Vu VU: ramp ${RampS}s, hold ${HoldS}s, down ${DownS}s)"
$smoke = @{ type = "smoke"; threads = 1; loops = 1; ramp_s = 0; listener = "tree"; think_time_ms = @{ min = 0; max = 0 }; rationale = "1 VU x 1 loop, no think-time: checks script and data, not performance." }
$load = @{ type = "load"; listener = "aggregate"; stages = @(@{ duration = "${RampS}s"; target = $Vu }, @{ duration = "${HoldS}s"; target = $Vu }, @{ duration = "${DownS}s"; target = 0 });
          rationale = "Quick demo Load: $Vu VU, ${HoldS}s hold. Short on purpose; a real Load run uses the expected peak and 5+ minutes." }
$smoke | ConvertTo-Json -Depth 5 | Set-Content (Join-Path $design "quick_smoke.json") -Encoding utf8
$load | ConvertTo-Json -Depth 5 | Set-Content (Join-Path $design "quick_load.json") -Encoding utf8

Banner "2/5 Build test plans (and lint)"
foreach ($k in @(@("Smoke", "quick_smoke.json"), @("Load", "quick_load.json"))) {
  $out = Join-Path $plans "${Mssv}_$($k[0])_$date.jmx"
  python -I (Join-Path $here "build_jmx.py") --spec $specFull --profile (Join-Path $design $k[1]) --out $out | Select-Object -Last 1
  if ($LASTEXITCODE -ne 0) { throw "build_jmx failed for $($k[0])" }
}

function Run($type, $profile) {
  $plan = Join-Path $plans "${Mssv}_${type}_$date.jmx"
  & (Join-Path $here "run_scenario.ps1") -Plan $plan -Profile (Join-Path $design $profile) -Spec $specFull -ResultsDir $res -Force 2>&1 |
    Where-Object { $_ -notmatch "WARN StatusConsoleListener" } | ForEach-Object { Write-Host $_ }
  if ($LASTEXITCODE -ne 0) { throw "run_scenario failed for $type" }
}
if (-not $SkipSmoke) {
  Banner "3/5 Smoke (every request must pass)"
  Run "Smoke" "quick_smoke.json"
  $jtl = Join-Path $res "jtl\${Mssv}_Smoke_$date.jtl"
  $bad = Import-Csv $jtl | Where-Object { $_.label -notlike "SETUP*" -and $_.success -ne "true" }
  if ($bad) { $bad | Select-Object label, responseCode, failureMessage | Format-Table | Out-String | Write-Host; throw "Smoke failed: fix spec/data, do not loosen assertions" }
  Write-Host "Smoke: all requests passed" -ForegroundColor Green
}
Banner "4/5 Load"
Run "Load" "quick_load.json"

Banner "5/5 Summary (numbers come from jtl_stats.py, not from the AI)"
$md = Join-Path $res "analysis\${Mssv}_Load_$date.md"
Get-Content $md -Encoding utf8 | Select-String -Pattern "^\| (0|\*\*TOTAL|hold|p95 latency|error rate)|^\| Label|^\|---" -Context 0 | ForEach-Object { $_.Line } | Select-Object -First 24
Write-Host ""; Write-Host "Evidence: $res (jtl, html, monitor, analysis)" -ForegroundColor Green
