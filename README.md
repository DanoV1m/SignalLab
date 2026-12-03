<p align="center"><img src="docs/assets/diagrams/banner.svg" alt="SignalLab — Digital signal processing workbench" width="960"></p>

# SignalLab — Engineering Workbench

**An electrical engineering portfolio project that turns DSP theory into repeatable experiments.** Generate a signal, inspect its spectrum, design a filter and check the result against its theoretical response. SignalLab runs locally in a browser without a backend, account or runtime package installation.

[![Main branch CI — historical baseline](https://github.com/DanoV1m/SignalLab/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/DanoV1m/SignalLab/actions/workflows/test.yml)

[Quick start](#quick-start) · [Instruments](#instruments) · [Architecture](#engineering-architecture) · [Verification](#verification) · [Portfolio case study](docs/PORTFOLIO.md)

**Try SignalLab:** [Download the offline workbench](web/portable/SignalLab.html) · [Hosted demo status and deployment plan](docs/DEPLOYMENT.md).

> **V3.1 Professional — design candidate.** Local visual and numerical evidence is documented separately from the historical main-branch CI badge. This is not a published release or a verified live deployment.

## Product preview

<img src="docs/assets/screenshots/analyzer-dark.png" alt="Actual SignalLab analyzer screenshot, dark theme, synthetic input and filter controls" width="960">

*Actual Chromium capture of the local design candidate using the self-contained distribution and synthetic input, not a hardware measurement.*

| Overview | Advanced DSP laboratory |
| --- | --- |
| <img src="docs/assets/screenshots/dashboard-dark.png" alt="Actual SignalLab overview in dark theme" width="460"> | <img src="docs/assets/screenshots/advanced-dsp.png" alt="Actual advanced DSP laboratory" width="460"> |

[Light analyzer](docs/assets/screenshots/analyzer-light.png) · [Mobile overview](docs/assets/screenshots/dashboard-mobile.png) · [Design system and validation](docs/quality/V31_DESIGN.md)

**Try a two-minute experiment:** In the signal analyzer, choose **Filter demo** and compare the input and output traces on the same spectrum. Then open **Filter design** to inspect the Bode response and pole locations for that filter. Export the spectrum as PNG or the signal samples as CSV to preserve the result.

## Engineering highlights

| Design challenge | Engineering response |
| --- | --- |
| Correct spectral amplitudes and DC/Nyquist handling | Window-aware normalization and analytical regression fixtures |
| Stable numerical filters | Cascaded second-order sections, pole checks and analytic response evaluation |
| Repeatable experiments | Strict versioned settings, source-matched comparisons and stale-result invalidation |
| Scientific usability | Responsive workspace, labeled graph controls, PNG/CSV/JSON export and guided lab reports |
| Reproducible packaging | Modular source, deterministic standalone build, exact-count acceptance and cross-engine CI gates |

## Instruments

Nine main-workbench charts include keyboard-operable inline enlargement and local PNG export. Exports preserve the active theme, axes and plotted traces; use CSV for numerical analysis. [Expanded instrument capture](docs/assets/screenshots/instrument-expanded.png) · [Four-frame product demonstration](docs/assets/screenshots/instrument-demo.gif).

<img src="docs/assets/screenshots/instrument-demo.gif" alt="Actual browser captures: normal chart, expanded chart, restored chart and light theme" width="800">

*Four discrete screenshots of a synthetic filter experiment; the animation demonstrates presentation controls, not live acquisition.*

| Workspace | Engineering scope |
| --- | --- |
| Overview | Source, dominant input bin, Nyquist frequency, RMS and learning progress |
| Signal analyzer | Signal synthesis, noise, FFT magnitude/phase, STFT, cursors and aliasing |
| Filter design | Butterworth design, Bode response, pole/zero stability |
| Signal mathematics | Complex IFFT, spectral reconstruction, linear convolution and RMSE |
| Engineering academy | Six guided experiments, per-experiment session drafts, prediction mastery, fixed measurements and exportable reports |
| Advanced DSP | FIR/IIR, Welch PSD, STFT, quality metrics, streaming, LMS/NLMS, delay estimation and coherent-tone filter assessment |

The V3 laboratory is isolated in a sandbox. Advanced streaming uses synthetic sample-clock signals, not physical acquisition. The main workbench supports local audio files and microphone input when browser permission and origin requirements are met.

## Advanced DSP experiments

Four reproducible starting points cover coherent reference analysis, harmonic suppression, narrowband interference and spectral resolution. Loading a preset invalidates analysis, comparison, intelligence and streaming results; run analysis again before exporting. Draft readouts distinguish record spacing from zero-padded FFT grid spacing, and display duration and STFT hop. [Advanced design verification](docs/quality/V31_DESIGN.md#advanced-dsp--revision-5).

### Reproduce and compare

<img src="docs/assets/screenshots/experiment-notebook.png" alt="Experiment notebook with configuration import and export and reference RMS comparison controls" width="960">

Save versioned JSON settings, load validated configurations locally, and capture a measured reference. Output RMS differences are displayed only for identical synthetic source settings; changing a draft clears current results. References are session-only; settings files do not contain measurement data. [Experiment management verification](docs/quality/V31_DESIGN.md#experiment-management--revision-6).

## Engineering Academy

<img src="docs/assets/screenshots/academy-dark.png" alt="Actual Engineering Academy catalog, prediction, numerical results and report controls" width="960">

Six fixed experiments separate theoretical predictions from numerical measurements. Each experiment retains its draft and observations during the current tab session; mastery is saved locally where browser storage is available. Export Markdown reports to preserve your work. [Academy verification](docs/quality/V31_DESIGN.md#engineering-academy--revision-4).

## Quick start

```sh
git clone https://github.com/DanoV1m/SignalLab.git
cd SignalLab
python -m http.server 8000
```

Open http://localhost:8000/web/. For offline use, download and open [the self-contained HTML](web/portable/SignalLab.html). The [advanced DSP preview](labs/v3/web/SignalLab-V3-Preview.html) also works locally. Microphone access requires a supported browser and a secure origin such as localhost or HTTPS.

```sh
npm test          # Node 22+: numerical and structural regression
npm run build     # deterministic standalone distribution at dist/index.html
npm run benchmark # repeated numerical workloads
```

For full browser validation, install the development-only Playwright dependency and browsers per the [test strategy](docs/quality/TEST_MATRIX.md). Run the [local acceptance procedure](docs/RELEASE.md#professional-candidate--v31). There is no verified public demo URL.

## Engineering architecture

<img src="docs/assets/diagrams/architecture-v31.svg" alt="Architecture of main workbench, isolated advanced lab, packaging and verification" width="960">

Independent numerical modules are reusable in Node; the UI coordinates state, input and visible plots. The advanced sandbox adds specialized spectral, filter, measurement and adaptive modules. The V3.1 diagram distinguishes the two runtime paths; see the [V3 architecture and capabilities](docs/SIGNALLAB_V3.md) for the advanced lab.

```text
SignalLab/
├── docs/              Engineering documentation, diagrams and product screenshots
├── labs/v3/           Advanced DSP lab, fixtures, tests and maintenance tools
├── scripts/           Deterministic packaging
├── src/               Numerical core, UI, styles and academy
├── tests/             Regression, browser and performance checks
└── web/               Modular entry point and self-contained HTML
```

Documentation media lives together under [docs/assets/](docs/assets/). The V3.0 baseline-rehearsal utilities are separate from current build and verification entry points: see the [repository guide](docs/CONTRIBUTING.md#repository-layout).

## Mathematical foundation

<img src="docs/assets/diagrams/butterworth-reference.svg" alt="Calculated digital Butterworth low-pass curves, orders one, two, four and eight" width="960">

*Analytic reference, not hardware measurement: 4096 Hz sampling, 300 Hz cutoff.*

- Radix-2 FFT with O(N log N) complexity and coherent-gain normalization.
- Prewarped bilinear Butterworth design, cascaded sections, and Bode response from the same coefficients.
- Complex inverse FFT and conjugate-group selection, linear convolution and RMSE.
- Welch/STFT with bounded workloads and shared FFT computations; coherent signal quality, adaptive filters and correlation-based delay estimation.

[Mathematical theory](docs/ENGINEERING.md) · [DSP API](docs/reference/DSP_API.md) · [Experiments](docs/experiments/README.md) · [Intelligence methodology](docs/reference/V3_INTELLIGENCE.md)

## Verification

| Evidence | Scope |
| --- | --- |
| [V3.0 main CI](https://github.com/DanoV1m/SignalLab/actions/runs/46646885500) | Historical baseline: 357 Node tests, 102 Chromium checks, 2 integrated scenarios |
| V3.1 RC1, before redesign | Owner-supplied Windows acceptance: 803 checks, 34 gates, 0 failures across Node and three browser engines |
| V3.1 Professional, Rev 6 | 700 focused local checks and 6 separate acceptance-parser checks; hosted and cross-engine review still pending |
| V3.1 Professional, Rev 7 | 712 focused local checks (700 product + 12 acceptance-contract); hosted and cross-engine review pending |
| Rev 7 engineering and UX follow-up | 47 gates, 1,770 expected checks; target, not a completed full run |

The earlier RC1 Windows results do not certify the design changes. Re-run the full product checks and exact-candidate remote CI before merge. Historical evidence and limitations: [verification report](docs/VERIFICATION.md), [V3 acceptance](docs/quality/V3_ACCEPTANCE.md), [V3.1 candidate](docs/quality/V31_CANDIDATE.md).

## Project information

[Portfolio case study](docs/PORTFOLIO.md) · [Contributing](docs/CONTRIBUTING.md) · [Security](docs/SECURITY.md) · [Changelog](docs/CHANGELOG.md) · [Release checklist](docs/RELEASE.md)

Educational software, not a calibrated measurement instrument. Physical microphone testing, complete browser parity, formal accessibility and security reviews remain open. No license has been selected. CI does not publish a site; external hosting safety requires separate verification and owner approval.
