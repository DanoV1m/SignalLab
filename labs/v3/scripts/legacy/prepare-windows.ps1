param([Parameter(Mandatory=$true)][string]$Workspace)
$ErrorActionPreference='Stop'
if (-not $env:PYTHON) { $env:PYTHON = (python -c 'import sys; print(sys.executable)').Trim(); if ($LASTEXITCODE -ne 0) { throw 'Python unavailable' } }
$env:PYTHONUTF8='1'
$base='ee560bf865aab43750b49946f81a63e5fca79d39'
$root=Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$workspacePath=[System.IO.Path]::GetFullPath($Workspace)
if (Test-Path $workspacePath) { throw 'Choose a NEW workspace directory; nothing will be overwritten.' }
New-Item -ItemType Directory -Path $workspacePath | Out-Null
$baseline=Join-Path $workspacePath 'baseline'
$candidate=Join-Path $workspacePath 'candidate'
function Check-Exit { if ($LASTEXITCODE -ne 0) { throw "Command failed: $LASTEXITCODE" } }
git clone --no-checkout https://github.com/DanoV1m/SignalLab.git $baseline; Check-Exit
git -C $baseline config core.autocrlf false; Check-Exit
git -C $baseline checkout --detach $base; Check-Exit
node (Join-Path $root 'scripts/legacy/prepare-candidate.cjs') $baseline $candidate; Check-Exit
node (Join-Path $root 'scripts/legacy/verify-candidate.cjs') $candidate; Check-Exit
