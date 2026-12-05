<div align="center">

# SignalLab: Digital Signal Processing Workbench

**Real-time FFT/STFT spectrum analysis, prewarped Butterworth & FIR/IIR filters, adaptive LMS/NLMS, and interactive DSP labs — zero runtime dependencies.**

[![DSP tests and build](https://github.com/DanoV1m/SignalLab/actions/workflows/test.yml/badge.svg)](https://github.com/DanoV1m/SignalLab/actions/workflows/test.yml)
![Node](https://img.shields.io/badge/Node.js-%3E%3D22-339933?logo=nodedotjs&logoColor=white)
![Zero Deps](https://img.shields.io/badge/Runtime_Dependencies-0-00D2FF)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981.svg)](LICENSE)

**[Open Live Demo](https://danov1m.github.io/SignalLab/)** · [Quick Start](#quick-start) · [Case Study](docs/PORTFOLIO.md) · [Verification](docs/VERIFICATION.md) · [Security](docs/SECURITY.md)

</div>

---

## Try it in 60 seconds

1. Open the demo and select **Signal analyzer**.
2. In the signal controls, select **Filter demo** (or **Show signal controls** on mobile).
3. Compare **Input** and **Filtered** in the spectrum: the **1,000 Hz** peak drops by **−28.06 dB** while the **125 Hz** peak changes by **−0.25 dB**. Open **Filter design** to inspect the pole-zero map and Bode plot. ([Measured results](docs/PORTFOLIO.md#measured-example--low-pass-filter))

---

## Product Preview

<div align="center">

<img src="docs/assets/screenshots/analyzer-dark.png" alt="Actual SignalLab analyzer screenshot, dark theme, synthetic input and filter controls" width="960">

*Actual Chromium capture of the local design candidate using synthetic input.*

| Overview | Advanced DSP Laboratory |
| :---: | :---: |
| <img src="docs/assets/screenshots/dashboard-dark.png" alt="Actual SignalLab overview in dark theme" width="460"> | <img src="docs/assets/screenshots/advanced-dsp.png" alt="Actual advanced DSP laboratory" width="460"> |

[Light analyzer](docs/assets/screenshots/analyzer-light.png) · [Mobile overview](docs/assets/screenshots/dashboard-mobile.png) · [Design system & validation](docs/quality/V31_DESIGN.md)

</div>

---

## Engineering Highlights & Workspaces

| Workspace | Engineering Scope |
| :--- | :--- |
| **Overview** | Dominant input bin (Kahan-summed DC vs AC peak), Nyquist frequency, FFT spacing, RMS and progress |
| **Signal Analyzer** | Signal synthesis, noise, FFT magnitude/phase, 75%-overlap STFT, measurement cursors & aliasing |
| **Filter Design** | Prewarped bilinear Butterworth (orders 1–8), Bode magnitude/unwrapped phase, $z$-plane pole-zero map |
| **Signal Mathematics** | Complex IFFT, energy-ranked spectral reconstruction, linear convolution & RMSE |
| **Engineering Academy** | 6 guided experiments separating theoretical predictions from numerical measurements + Markdown reports |
| **Advanced DSP (V3.1)** | Windowed-sinc FIR, biquad IIR, Welch PSD, quality metrics, synthetic streaming, LMS/NLMS & lag estimation |

<details>
<summary><strong>Interactive Instrument Demo & Experiment Notebook Captures</strong></summary>

<div align="center">

<img src="docs/assets/screenshots/instrument-demo.gif" alt="Actual browser captures: normal chart, expanded chart, restored chart and light theme" width="800">

<br>

<img src="docs/assets/screenshots/experiment-notebook.png" alt="Experiment notebook with configuration import and export and reference RMS comparison controls" width="920">

<br>

<img src="docs/assets/screenshots/academy-dark.png" alt="Actual Engineering Academy catalog, prediction, numerical results and report controls" width="920">

</div>

</details>

---

## Quick Start

```sh
git clone https://github.com/DanoV1m/SignalLab.git
cd SignalLab
npm run serve   # Serves hardened local preview at http://127.0.0.1:8000/
```

```sh
npm test        # Numerical & structural regression suite (480+ tests)
npm run build   # Deterministic standalone build at dist/index.html
npm run benchmark
```

For offline use without Node, download [`web/portable/SignalLab.html`](web/portable/SignalLab.html) or [`labs/v3/web/SignalLab-V3-Preview.html`](labs/v3/web/SignalLab-V3-Preview.html) directly.

---

## Architecture & Mathematical Foundation

<div align="center">

<img src="docs/assets/diagrams/architecture-v31.svg" alt="Architecture of main workbench, isolated advanced lab, packaging and verification" width="940">

<br>

<img src="docs/assets/diagrams/butterworth-reference.svg" alt="Calculated digital Butterworth low-pass curves, orders one, two, four and eight" width="940">

</div>

<details>
<summary><strong>Repository Map & Verification Matrix</strong></summary>

| Folder | Contents |
| :--- | :--- |
| [`web/`](web/) | Main browser entry point & single-file offline distribution |
| [`src/`](src/) | Core DSP algorithms, UI, styles & guided academy |
| [`labs/v3/`](labs/v3/) | Isolated Advanced DSP lab, standalone preview & tests |
| [`docs/`](docs/) | Engineering theory, diagrams, screenshots & verification reports |
| [`tests/`](tests/) | Regression, Playwright E2E (Chromium/Firefox/WebKit) & benchmarks |
| [`scripts/`](scripts/) | Deterministic single-file build & CSP-hardened loopback preview |

See [Verification Report](docs/VERIFICATION.md), [V3 Acceptance](docs/quality/V3_ACCEPTANCE.md), [Contributing](docs/CONTRIBUTING.md), [Changelog](docs/CHANGELOG.md), and [Release Checklist](docs/RELEASE.md).

</details>

---

<div align="center">
<sub>Educational DSP software licensed under <a href="LICENSE">MIT</a> · Built by <strong>Idan Vimenetz</strong></sub>
</div>
