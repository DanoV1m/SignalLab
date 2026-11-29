# Engineering Agent Standard v1.0

## Scope and change control
- These instructions apply throughout this repository; read any more-specific AGENTS.md before editing its subtree. Follow explicit owner authorization and higher-priority instructions.
- Read README, relevant engineering docs, existing tests and CI before changing code. Identify the base commit, affected files, assumptions and risks; make the smallest justified change.
- Work only on an explicitly approved development branch. Never change the default or production branch, merge, enable auto-merge, release, deploy, publish, change access, connect services, or edit another repository without separate explicit owner approval.
- Before creating a branch, pushing or opening a PR, inspect workflow triggers, deployment configuration and known hosting integrations. If a connected host's branch/preview policy is unknown or an unintended deployment is possible, stop and report the blocker; do not alter deployment settings.
- Never commit credentials, private data, local configuration, or generated secrets. Use synthetic fixtures and least privilege. Do not run unreviewed scripts or weaken security or tests to obtain a passing result.
- Preserve existing licenses, attribution, documented limitations, and verified historical results. Do not invent performance measurements, hardware validation, academic credentials, or test outcomes.

## Quality gate
- Validate equations, units, assumptions, ranges, boundary conditions and numerical tolerances wherever applicable. Add focused regression tests for changed behavior; preserve backward compatibility unless approved.
- Run the relevant commands below and the repository's CI-equivalent checks. Distinguish passed, failed, skipped and not run; record actual commands and environment. Never claim success from inspection alone.
- Inspect the final diff for scope, secrets, unintended generated files, documentation accuracy and deployment risk. Use a draft PR for owner review, with base/head SHA, summary, validation evidence, known limitations and rollback instructions. Do not merge it.
- Do not treat this file as a security enforcement mechanism: branch rules, CI and deployment controls remain independent.

## SignalLab DSP guidance
- Browser-native educational DSP laboratory; not a calibrated measurement instrument. Read docs/ENGINEERING.md, docs/VERIFICATION.md, docs/architecture/README.md and relevant experiment/reference docs.
- Keep pure DSP in src/dsp/, UI in src/ui/, experiments in src/academy/, tracked HTML in web/, and reproducible packaging in scripts/. Preserve dependency-free browser runtime and modular/portable parity.
- Validate sampling/Nyquist limits, frequency units, FFT normalization/bin mapping, inverse reconstruction, convolution padding, filter order and pole stability. Use deterministic synthetic signals, analytic references, explicit numerical tolerances and edge cases (zero/constant input, short length, non-finite values). Distinguish ideal theory from finite numerical results.
- Node 22: `npm test`, `npm run build`; use `npm run benchmark` for performance changes, reporting actual environment and results. Browser: follow .github/workflows/test.yml for Playwright 1.51.0 and `python tests/e2e/browser_smoke.py --hosted` plus `python tests/e2e/browser_smoke.py --hosted --modular`.
- Do not overwrite parallel upgrade branches or open PRs; coordinate conflicts with the owner. Build artifacts and CI screenshots are review evidence, not a deployed site. Maintain accessible keyboard controls, canvas labels, and readable plots.
