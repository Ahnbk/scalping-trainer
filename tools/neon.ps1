# Neon (Antigravity CLI) runner with quota fallback.
# Order: Gemini quota -> Neon medium; else Claude/GPT quota -> Claude Sonnet medium; else stop (exit 3) and Claude works alone.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File tools\neon.ps1 -Root <workspace dir> -Log <log path> -Ask "<prompt>"
param(
  [Parameter(Mandatory = $true)][string]$Root,
  [Parameter(Mandatory = $true)][string]$Log,
  [Parameter(Mandatory = $true)][string]$Ask,
  [int]$MinPercent = 10
)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8 # agy prints UTF-8; read it as UTF-8 so the log is not garbled
$agy = Join-Path $env:LOCALAPPDATA 'agy\bin\agy.exe'
$plan = @(
  @{ Bucket = 'Gemini Models'; Model = 'gemini-4-neon-medium' },
  @{ Bucket = 'Claude and GPT models'; Model = 'claude-sonnet-5-5-medium' }
)

function Get-Left([string]$bucket) {
  # lowest remaining percent of the bucket (five hour and weekly); -1 if unknown
  $lines = & $agy usage 2>$null
  $vals = @()
  foreach ($l in $lines) {
    if ($l -like "$bucket*") {
      $m = [regex]::Match($l, '(\d+)%')
      if ($m.Success) { $vals += [int]$m.Groups[1].Value }
    }
  }
  if ($vals.Count -eq 0) { return -1 }
  return ($vals | Measure-Object -Minimum).Minimum
}

Set-Location $Root
$logDir = Split-Path -Parent $Log
if ($logDir -and -not (Test-Path $logDir)) { New-Item -ItemType Directory -Force $logDir | Out-Null }
"START $(Get-Date -Format s)" | Out-File -FilePath $Log -Encoding utf8

foreach ($p in $plan) {
  $left = Get-Left $p.Bucket
  "USAGE $($p.Bucket) left=$left%" | Out-File -FilePath $Log -Append -Encoding utf8
  if ($left -ge 0 -and $left -lt $MinPercent) { continue }
  "MODEL $($p.Model)" | Out-File -FilePath $Log -Append -Encoding utf8
  $out = & $agy --model $p.Model --mode accept-edits -p $Ask 2>&1
  $code = $LASTEXITCODE
  $out | Out-File -FilePath $Log -Append -Encoding utf8
  $text = ($out | Out-String)
  if ($code -ne 0 -and $text -match '(?i)quota|rate.?limit|exhausted|resource_exhausted|429') { # only a failed run counts (a report may mention these words)
    "QUOTA_HIT $($p.Model) - trying next" | Out-File -FilePath $Log -Append -Encoding utf8
    continue
  }
  "EXIT $code" | Out-File -FilePath $Log -Append -Encoding utf8
  exit $code
}
"NO_QUOTA - stop collaboration, Claude continues alone" | Out-File -FilePath $Log -Append -Encoding utf8
"EXIT 3" | Out-File -FilePath $Log -Append -Encoding utf8
exit 3
