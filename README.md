<div align="center">

<img src="docs/assets/diagrams/banner.svg" alt="SignalLab — Digital Signal Processing Workbench" width="960">

# SignalLab: Digital Signal Processing Workbench

**Real-time FFT/STFT spectrum analysis, prewarped Butterworth & FIR/IIR filters, adaptive LMS/NLMS cancellation, and interactive DSP labs — zero runtime dependencies.**

[![DSP tests and build](https://github.com/DanoV1m/SignalLab/actions/workflows/test.yml/badge.svg)](https://github.com/DanoV1m/SignalLab/actions/workflows/test.yml)
![Node](https://img.shields.io/badge/Node.js-%3E%3D22-339933?logo=nodedotjs&logoColor=white)
![Zero Deps](https://img.shields.io/badge/Runtime_Dependencies-0-00D2FF)
![Tests](https://img.shields.io/badge/Unit_&_Integration-483_Passing-10B981)
![Browsers](https://img.shields.io/badge/Playwright_E2E-Chromium%20%7C%20Firefox%20%7C%20WebKit-3B82F6)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981.svg)](LICENSE)

**[Open Live Demo](https://danov1m.github.io/SignalLab/)** · [Try in 60s](#try-it-in-60-seconds) · [Product Preview](#product-preview) · [Architecture](#engineering-architecture) · [Quick Start](#quick-start) · [Verification](#verification--benchmarks)

</div>

---

## Try It in 60 Seconds

SignalLab runs **100% client-side** in your browser with no account, backend, or runtime installation required:

1. Open the **[Live Demo](https://danov1m.github.io/SignalLab/)** and select **Signal analyzer**.
2. In **Signal controls**, click **Filter demo** (on mobile, tap **Show signal controls** first).
3. Compare **Input** vs. **Filtered** in the spectrum: the **1,000 Hz** harmonic drops by **−28.06 dB** while the **125 Hz** fundamental changes by only **−0.25 dB**. Switch to **Filter design** to inspect the $z$-plane poles/zeros and Bode response. ([Measured evidence](docs/PORTFOLIO.md#measured-example--low-pass-filter))

---

## Product Preview

<div align="center">

<img src="docs/assets/screenshots/analyzer-dark.png" alt="Actual SignalLab analyzer screenshot, dark theme, synthetic input and filter controls" width="960">

*Actual Chromium capture of the SignalLab analyzer running a synthetic signal with live time, spectrum, and filter controls.*

| Overview Workspace | Sandboxed Advanced DSP Lab (V3.1) |
| :---: | :---: |
| <img src="docs/assets/screenshots/dashboard-dark.png" alt="Actual SignalLab overview in dark theme" width="460"> | <img src="docs/assets/screenshots/advanced-dsp.png" alt="Actual advanced DSP laboratory" width="460"> |

[Light Analyzer](docs/assets/screenshots/analyzer-light.png) · [Mobile Overview](docs/assets/screenshots/dashboard-mobile.png) · [Design System & Validation](docs/quality/V31_DESIGN.md)

</div>

---

## Engineering Highlights

| Engineering Challenge | Solution & Implementation |
| :--- | :--- |
| **Spectral & DC/Nyquist Accuracy** | Window-coherent-gain normalization, exact single-sided scaling (un-doubled DC/Nyquist bins), and Kahan summation for DC-vs-AC dominant bin detection. |
| **Numerical Filter Stability** | Prewarped bilinear Butterworth designs (orders 1–8) using cascaded second-order sections (SOS), strict pole-radius checks, and bounded cutoff validation `0 < fc < fs/2`. |
| **Isolated Advanced Workbench** | Embedded V3.1 laboratory runs inside `<iframe sandbox="allow-scripts allow-downloads" referrerpolicy="no-referrer">` with zero external network requests. |
| **Reproducible Experiments** | Versioned JSON settings import/export, same-source RMS reference comparison, and automatic stale-result invalidation on parameter changes. |
| **Deterministic Packaging** | Single-command standalone HTML builds (`dist/index.html`, `web/portable/SignalLab.html`) verified byte-for-byte in CI with zero external runtime assets. |

---

## Workspaces & Capabilities

| Workspace | Engineering Scope |
| :--- | :--- |
| **01 · Overview** | Signal source status, dominant input bin, Nyquist frequency, FFT bin spacing, output RMS, and academy progress. |
| **02 · Signal Analyzer** | Multi-waveform synthesis (sine, square, triangle, saw, linear chirp, Fourier series), seeded noise, FFT magnitude/phase, 75%-overlap STFT spectrogram, interactive cursors, and local WAV/microphone import. |
| **03 · Filter Design** | Prewarped bilinear Butterworth low/high/band-pass (orders 1–8), Bode magnitude & unwrapped phase plots, and $z$-plane pole-zero stability map. |
| **04 · Signal Mathematics** | Complex IFFT, energy-ranked spectral reconstruction with RMSE tracking, and causal linear convolution with moving-average kernels. |
| **05 · Engineering Academy** | Six guided DSP labs separating theoretical predictions from numerical measurements, with hints, mastery tracking, and Markdown report export. |
| **06 · Advanced DSP (V3.1)** | Windowed-sinc FIR & biquad IIR (notch, allpass, band, high/low), Welch PSD, THD/SNR/SINAD quality metrics, synthetic block streaming, LMS/NLMS adaptive filtering, and signed lag estimation. |

---

## Interactive Instruments, Experiment Notebook & Academy

<div align="center">

<img src="docs/assets/screenshots/instrument-demo.gif" alt="Actual browser captures: normal chart, expanded chart, restored chart and light theme" width="840">

*Inline chart expansion, keyboard-accessible instrument controls, theme switching, and crisp PNG/CSV export.*

| Experiment Notebook (Reproduce & Compare) | Engineering Academy (Guided Labs) |
| :---: | :---: |
| <img src="docs/assets/screenshots/experiment-notebook.png" alt="Experiment notebook with configuration import and export and reference RMS comparison controls" width="460"> | <img src="docs/assets/screenshots/academy-dark.png" alt="Actual Engineering Academy catalog, prediction, numerical results and report controls" width="460"> |

</div>

---

## Engineering Architecture

<div align="center">

<img src="docs/assets/diagrams/architecture-v31.svg" alt="Architecture of main workbench, isolated advanced lab, packaging and verification" width="940">

</div>

- **Modular Core (`src/dsp/`)**: Pure, dependency-free JavaScript modules reusable directly in Node.js and the browser (`fft`, `spectrum`, `stft`, `filter`, `biquad`, `reconstruct`, `convolve`).
- **UI & State Coordination (`src/ui/`, `src/academy/`)**: Reactive canvas rendering, keyboard-accessible instrument toolbars, and isolated session drafts.
- **Sandboxed V3.1 Laboratory (`labs/v3/`)**: Self-contained advanced DSP modules (`filters-v3.js`, `iir-v3.js`, `spectral-v3.js`, `adaptive-v3.js`, `measurements-v3.js`, `intelligence-v3.js`) verified against SciPy reference fixtures.

---

## Mathematical Foundation

<div align="center">

<img src="docs/assets/diagrams/butterworth-reference.svg" alt="Calculated digital Butterworth low-pass curves, orders one, two, four and eight" width="940">

</div>

- **Radix-2 FFT**: $O(N \log N)$ decimation-in-time transform with Hann/Rectangular/Hamming/Blackman coherent-gain normalization.
- **Prewarped Bilinear Butterworth**: $\omega_a = 2 f_s \tan(\pi f_c / f_s)$ mapped to cascaded biquad/first-order sections, verified within $-3.0103\text{ dB}$ at $f_c$.
- **Spectral & Adaptive Analysis**: Welch averaged periodograms, STFT time-frequency frames, exact coherent THD/SNR/SINAD power balance, and LMS/NLMS adaptive interference cancellation.
- **References**: [DSP API](docs/reference/DSP_API.md) · [V3 Intelligence Methodology](docs/reference/V3_INTELLIGENCE.md) · [Anti-Alias Experiment](docs/experiments/ANTI_ALIAS_DECIMATION.md)

---

## Quick Start

```sh
git clone https://github.com/DanoV1m/SignalLab.git
cd SignalLab
npm run serve   # Serves CSP-hardened local preview at http://127.0.0.1:8000/
```

```sh
npm test        # 483 numerical, structural, and V3 integration tests (Node >= 22)
npm run build   # Deterministic standalone bundle at dist/index.html
npm run benchmark
```

For zero-install offline use, download [`web/portable/SignalLab.html`](web/portable/SignalLab.html) or [`labs/v3/web/SignalLab-V3-Preview.html`](labs/v3/web/SignalLab-V3-Preview.html) and open directly in any modern browser.

---

## Repository Map & Verification

| Directory | Contents |
| :--- | :--- |
| [`web/`](web/) | Main browser entry point & deterministic single-file offline distribution |
| [`src/`](src/) | Core DSP engine, responsive dark/light UI, styles & Engineering Academy |
| [`labs/v3/`](labs/v3/) | Isolated Advanced DSP V3.1 lab, SciPy reference fixtures & test suite |
| [`docs/`](docs/) | Architecture notes, diagrams, screenshots, security policy & verification reports |
| [`tests/`](tests/) | Unit/integration suites, Playwright cross-browser E2E & performance benchmarks |
| [`scripts/`](scripts/) | Deterministic single-file bundler & hardened loopback preview server |

### Verification & Benchmarks

- **Unit & Integration (`npm test`)**: **483/483 passing** (`116` core DSP/layout/docs/server tests + `367` V3.1 numerical/SciPy/streaming/adaptive tests).
- **Cross-Browser E2E (GitHub Actions CI)**: Full Playwright verification across **Chromium**, **Firefox**, and **WebKit** (modular & standalone builds).
- **Numerical Benchmark (`npm run benchmark`)**: `200` iterations × `4096` samples @ `16 kHz` — **12.88 ms median**, **17.24 ms p95** (`Node v18.20.4`).
- **Security & Governance**: [Security Policy](docs/SECURITY.md) · [Verification Report](docs/VERIFICATION.md) · [V3 Acceptance](docs/quality/V3_ACCEPTANCE.md) · [Contributing](docs/CONTRIBUTING.md) · [Changelog](docs/CHANGELOG.md)

---

<div align="center">
<sub>Educational DSP workbench licensed under <a href="LICENSE">MIT</a> · Built by <strong>Idan Vimenetz</strong> — B.Sc. Student in Electrical &amp; Electronics Engineering</sub>
</div>
