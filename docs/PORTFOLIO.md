# SignalLab — Scientific software case study

**Electrical engineering · Digital signal processing · Browser-native scientific software**

## Problem and approach

Signal-processing exercises often separate mathematical derivation from interactive numerical investigation. SignalLab joins signal synthesis, spectral analysis, filter design and controlled experiments in a local browser workbench. It is educational software, not calibrated instrumentation.

<img src="assets/screenshots/analyzer-dark.png" alt="Actual analyzer interface with synthetic signal and filter controls" width="960">

## Measured example — low-pass filter

The analyzer’s **Filter demo** combines a 125 Hz signal with a 1,000 Hz interferer and reproducible noise. It samples at 4,000 Hz for 1,024 samples and applies a second-order digital Butterworth low-pass with a 250 Hz cutoff: between the signal and interferer. The amplitudes below are Hann-windowed FFT peaks at the two exact bins (32 and 256), not broadband RMS.

<img src="assets/diagrams/filter-demo-evidence.svg" alt="Input and filtered peak amplitudes: 125 Hz changes slightly, while 1,000 Hz drops from 0.800 to 0.032" width="720">

| Tone | Input peak | Filtered peak | Measured change | Predicted steady-state gain |
| --- | ---: | ---: | ---: | ---: |
| 125 Hz | 0.999 | 0.970 | −0.25 dB | −0.25 dB |
| 1,000 Hz | 0.800 | 0.032 | −28.06 dB | −28.06 dB |

The higher tone falls to about 4% of its input amplitude while the lower tone retains about 97%. The lower tone is not perfectly flat, and a low-pass will not separate an interferer inside the passband. These are simulated amplitudes from this preset, not measurements from a physical device.

Reproduce from the repository root with `node scripts/filter-demo-evidence.cjs`. The script uses the same synthesis, filter design and spectrum code as the analyzer. The predicted column evaluates the filter coefficients directly. To regenerate the checked-in chart, append `--write-chart`.

## Engineering contributions

| Problem | Implementation and trade-off |
| --- | --- |
| Spectral correctness | Radix-2 FFT, coherent gain, DC/AC separation and Nyquist edge cases; finite records remain resolution-limited |
| Digital filtering | Prewarped bilinear Butterworth sections, FIR/IIR designs, Bode and stability evaluation; not a substitute for hardware characterization |
| Spectral computation | Shared FFT work for Welch and STFT; bounded workloads, not a hard real-time guarantee |
| Reproducibility | Versioned, validated JSON configurations and source-matched RMS comparisons; references are session-only |
| Scientific usability | Keyboard-operable responsive workspaces, distinguishable traces, local PNG/CSV/JSON exports and six guided experiments |
| Isolation | Client-side audio handling and sandboxed advanced DSP; physical microphone remains unverified |

## Architecture

<img src="assets/diagrams/architecture-v31.svg" alt="Main workbench, isolated advanced DSP and verification paths" width="960">

Independent numerical modules, UI state controllers and deterministic packaging permit testing without external runtime dependencies. See [architecture](architecture/README.md), [mathematical foundation](ENGINEERING.md) and [design validation](quality/V31_DESIGN.md).

## Evidence and limitations

- [Current public demo](https://danov1m.github.io/SignalLab/) is a static V3.1 preview, not a tagged release.
- [V3.1 review-branch CI](https://github.com/DanoV1m/SignalLab/actions/runs/47121551564) passed build and browser tests in Chromium, Firefox and WebKit on `ba58c3c`.
- [Historical V3.0 main CI](https://github.com/DanoV1m/SignalLab/actions/runs/46646885500) is separate evidence, not proof of V3.1.

The project has not undergone formal security or accessibility certification, physical microphone verification or calibrated hardware testing. No license is implied.

## Explore

[Live demo](https://danov1m.github.io/SignalLab/) · [Repository](https://github.com/DanoV1m/SignalLab) · [Self-contained HTML](../web/portable/SignalLab.html) · [Advanced preview](../labs/v3/web/SignalLab-V3-Preview.html) · [Release checklist](RELEASE.md)

This case study is prepared for portfolio review; no external portfolio or deployment is modified.

## Sampling experiment

[Filtering before versus after decimation](experiments/ANTI_ALIAS_DECIMATION.md) isolates a 128 Hz wanted tone and a 896 Hz interferer that becomes indistinguishable after downsampling. The experiment reports how much folding the prefilter prevents, using synthetic inputs and the shipped DSP kernels.
