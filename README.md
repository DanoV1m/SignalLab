# SignalLab: Digital Signal Processing Workbench

Generate a signal, see its frequency spectrum, and test how a digital filter changes it. SignalLab is an electrical engineering portfolio project that connects DSP theory with repeatable, visual experiments.

**[Open the live demo](https://danov1m.github.io/SignalLab/)** · [Offline setup](#quick-start) · [Portfolio case study](docs/PORTFOLIO.md)

The workbench runs entirely in your browser. You do not need an account, a backend or a runtime install. The sample experiment below uses a synthetic signal, so you can try it without a microphone or any files.

## Try it in 60 seconds

1. Open the demo and select **Signal analyzer**.
2. In the signal controls, select **Filter demo**. On a small screen, open **Show signal controls** if needed.
3. Compare the **Input** and **Filtered** traces in the spectrum. The **1,000 Hz** peak should be much smaller after filtering, while the **125 Hz** peak should remain visible. Open **Filter design** to see why.

In this software-only run, the filter changed the **1,000 Hz** peak by **−28.06 dB** and the **125 Hz** peak by **−0.25 dB**. [See the measured results, graph and reproduction command](docs/PORTFOLIO.md#measured-example--low-pass-filter).

[Instruments](#instruments) · [Repository map](#repository-map) · [Verification](#verification) · [Local setup](#quick-start)

## Product preview

<img src="docs/assets/screenshots/analyzer-dark.png" alt="Actual SignalLab analyzer screenshot, dark theme, synthetic input and filter controls" width="960">

*Actual Chromium capture of the local design candidate using the self-contained distribution and synthetic input, not a hardware measurement.*

| Overview | Advanced DSP laboratory |
| --- | --- |
| <img src="docs/assets/screenshots/dashboard-dark.png" alt="Actual SignalLab overview in dark theme" width="460"> | <img src="docs/assets/screenshots/advanced-dsp.png" alt="Actual advanced DSP laboratory" width="460"> |

[Light analyzer](docs/assets/screenshots/analyzer-light.png) · [Mobile overview](docs/assets/screenshots/dashboard-mobile.png) · [Design system and validation](docs/quality/V31_DESIGN.md)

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
npm run serve
```

The clone uses the default branch. To preview a different branch locally, first switch to that branch from the repository folder. Open [the local workbench](http://127.0.0.1:8000/). This command needs Node.js 22 or newer, listens only on this computer and serves the generated workbench HTML, not the repository directory. Stop it with **Ctrl+C** when finished. If you previously started a Python file server from the repository root, stop that server before starting this preview. For offline use without a local server, open [the standalone file on GitHub](web/portable/SignalLab.html), use **Download raw file**, and open the downloaded HTML in your browser. The [advanced DSP preview](labs/v3/web/SignalLab-V3-Preview.html) also works locally. Microphone access requires a supported browser and a secure origin such as localhost or HTTPS.

```sh
npm test          # Node 22+: numerical and structural regression
npm run build     # deterministic standalone distribution at dist/index.html
npm run benchmark # repeated numerical workloads
```

For full browser validation, install the development-only Playwright dependency and browsers per the [test strategy](docs/quality/TEST_MATRIX.md). Run the [local acceptance procedure](docs/RELEASE.md#professional-candidate--v31).

## Engineering architecture

<img src="docs/assets/diagrams/architecture-v31.svg" alt="Architecture of main workbench, isolated advanced lab, packaging and verification" width="960">

Independent numerical modules are reusable in Node; the UI coordinates state, input and visible plots. The advanced sandbox adds specialized spectral, filter, measurement and adaptive modules. The V3.1 diagram distinguishes the two runtime paths; see the [V3 architecture and capabilities](docs/SIGNALLAB_V3.md) for the advanced lab.

## Repository map

You only need the live demo to use SignalLab. If you’re exploring the code, start here:

| Folder | What you’ll find |
| --- | --- |
| [`web/`](web/) | Main browser entry point and single-file offline version |
| [`src/`](src/) | DSP algorithms, interface, styles and guided lessons |
| [`labs/v3/`](labs/v3/) | Advanced DSP lab, its standalone preview and its tests |
| [`docs/`](docs/) | Engineering notes, diagrams and product screenshots |
| [`tests/`](tests/) | Main workbench regression, browser and performance checks |
| [`scripts/`](scripts/) | Build and local acceptance commands |
| [`.github/`](.github/) | GitHub’s automated build and test workflow |

[Contributor guide and historical tools](docs/CONTRIBUTING.md#repository-layout)

## Mathematical foundation

<img src="docs/assets/diagrams/butterworth-reference.svg" alt="Calculated digital Butterworth low-pass curves, orders one, two, four and eight" width="960">

*Analytic reference, not hardware measurement: 4096 Hz sampling, 300 Hz cutoff.*

- Radix-2 FFT with O(N log N) complexity and coherent-gain normalization.
- Prewarped bilinear Butterworth design, cascaded sections, and Bode response from the same coefficients.
- Complex inverse FFT and conjugate-group selection, linear convolution and RMSE.
- Welch/STFT with bounded workloads and shared FFT computations; coherent signal quality, adaptive filters and correlation-based delay estimation.

[Mathematical theory](docs/ENGINEERING.md) · [DSP API](docs/reference/DSP_API.md) · [Experiments](docs/experiments/README.md) · [Intelligence methodology](docs/reference/V3_INTELLIGENCE.md)

## Verification

| Evidence | What it verifies |
| --- | --- |
| [GitHub Actions: V3.1 README review](https://github.com/DanoV1m/SignalLab/actions/runs/47121551564) | Build and browser CI passed on commit `ba58c3c` |
| [GitHub Actions: V3.1 layout review](https://github.com/DanoV1m/SignalLab/actions/runs/47119304238) | Passed on commit `0bafe74` after the folder reorganization |
| [GitHub Actions: V3.1 reviewed application](https://github.com/DanoV1m/SignalLab/actions/runs/47115443492) | Passed on commit `fdaf700` before the folder reorganization |
| Historical local V3.1 application acceptance | 1,770 checks across 47 gates on Linux with Chromium, Firefox and WebKit; the two targeted Windows WebKit design suites also passed 102 checks |
| [GitHub Actions: V3.0 main baseline](https://github.com/DanoV1m/SignalLab/actions/runs/46646885500) | Historical baseline, not evidence for V3.1 |

These results cover software and synthetic signals, not a calibrated instrument or a physical microphone test. See the [verification report](docs/VERIFICATION.md), [V3 acceptance history](docs/quality/V3_ACCEPTANCE.md) and [V3.1 candidate notes](docs/quality/V31_CANDIDATE.md).

## Project information

[Portfolio case study](docs/PORTFOLIO.md) · [Contributing](docs/CONTRIBUTING.md) · [Security](docs/SECURITY.md) · [Changelog](docs/CHANGELOG.md) · [Release checklist](docs/RELEASE.md)

Educational software, not a calibrated measurement instrument. Physical microphone testing and formal accessibility and security reviews remain open. No license has been selected. The live demo is a static preview, not a tagged release.
