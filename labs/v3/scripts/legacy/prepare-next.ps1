param(
 [Parameter(Mandatory=$true)][string]$Baseline,
 [Parameter(Mandatory=$true)][string]$Candidate
)
$ErrorActionPreference='Stop'
$root=Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
if (Test-Path $Candidate) { throw 'Choose a new candidate directory. The existing Stage 10 candidate will not be overwritten.' }
$env:PYTHON=(python -c 'import sys; print(sys.executable)').Trim()
if ($LASTEXITCODE -ne 0 -or -not $env:PYTHON) { throw 'Python is unavailable.' }
$env:PYTHONUTF8='1'
& $env:PYTHON -c 'from playwright.sync_api import sync_playwright'
if ($LASTEXITCODE -ne 0) { throw 'Install Playwright in the intended Python environment before running verification.' }
node (Join-Path $root 'scripts/legacy/prepare-candidate.cjs') $Baseline $Candidate
if ($LASTEXITCODE -ne 0) { throw 'Candidate preparation failed.' }
node (Join-Path $root 'scripts/legacy/verify-candidate.cjs') $Candidate
if ($LASTEXITCODE -ne 0) { throw 'Candidate verification incomplete. Preserve the candidate and share the output.' }
