# Release checklist

## V2.0 baseline
- [x] Dedicated repository and numerical engine.
- [x] 40 numerical tests and 12 hosted Chromium checks in [run #4](https://github.com/DanoV1m/SignalLab/actions/runs/46005046497).
- [x] Owner-approved [PR #1](https://github.com/DanoV1m/SignalLab/pull/1) merged as c5cd3e8.

## Repository engineering revision
- [x] Review restructuring [PR #2](https://github.com/DanoV1m/SignalLab/pull/2) and [CI run #11](https://github.com/DanoV1m/SignalLab/actions/runs/46008040139).
- [x] Verify both browser modes (24 checks) and all 43 numerical/structural tests before merge.
- [x] Owner-approved merge of PR #2 as 09d5b39.
- [ ] Verify documentation organization revision and merge with owner approval.
- [ ] Decide license with owner.
- [ ] Obtain approval before activating public hosting. Suggested Pages source: GitHub Actions publishing the generated dist/ directory. All tracked HTML lives in web/; the build creates dist/index.html at the site root. No deploy workflow is enabled. Verify live URL and HTTPS microphone permissions; integrate into portfolio with separate approval.
- [ ] Physical microphone, cross-browser and prolonged UI validation.

CI builds a static artifact and screenshots, not a deployment.

## Professional candidate — V3.1

The engineering RC1 passed the owner-supplied Windows acceptance before the redesign. Do not reuse that PASS for a changed candidate.

- [x] Preserve the approved base and engineering RC1 evidence.
- [x] Prepare professional design, experiment management and portfolio documentation.
- [ ] Run 47 local gates (1,770 expected checks) for this exact source.
- [ ] Review the full acceptance JSON and logs, including source hashes and all browser counts.
- [ ] Verify external hosting safety (Pages, Netlify, Vercel or other linked services) before any remote write. A test-only workflow alone does not prove external deployment safety.
- [ ] With owner authorization, stage only the reviewed changes on `upgrade/signallab-v3.1`; review the exact diff and commit.
- [ ] Run GitHub CI on that exact head; verify all expected jobs and artifact contents.
- [ ] Obtain separate approval for merge, release, license and/or hosting changes.

### Local acceptance (Windows PowerShell)

Extract the complete source archive into a new directory. Run from its root using the existing virtual environment from engineering RC1, or a fresh Python 3.12 environment with the pinned browser toolchain and Chromium, Firefox and WebKit installed.

```powershell
python -m pip install -r requirements-browser.txt
python -m playwright install chromium firefox webkit
python scripts/accept-professional.py --list
python scripts/accept-professional.py --report "$HOME/SignalLab-Professional-Acceptance-New"
```

Choose a new report path outside the source tree. The runner performs no installation, Git writes or publishing. It fails on missing or skipped checks, engine mismatch, count mismatch or source mutation. Keep the JSON and all logs. A PASS is local acceptance only.

The browser gate uses the Playwright version pinned in requirements-browser.txt. For counted acceptance, the runner checks the version and uses Playwright-managed browsers, not a system Chromium installation. Browser matrix results are specific to the tested source and toolchain. Physical microphone and formal audits remain separate.
