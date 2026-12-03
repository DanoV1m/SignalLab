# SignalLab — Scientific software case study

**Electrical engineering · Digital signal processing · Browser-native scientific software**

## Problem and approach

Signal-processing exercises often separate mathematical derivation from interactive numerical investigation. SignalLab joins signal synthesis, spectral analysis, filter design and controlled experiments in a local browser workbench. It is educational software, not calibrated instrumentation.

<img src="../assets/screenshots/analyzer-dark.png" alt="Actual analyzer interface with synthetic signal and filter controls" width="960">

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

<img src="../assets/diagrams/architecture-v31.svg" alt="Main workbench, isolated advanced DSP and verification paths" width="960">

Independent numerical modules, UI state controllers and deterministic packaging permit testing without external runtime dependencies. See [architecture](architecture/README.md), [mathematical foundation](ENGINEERING.md) and [design validation](quality/V31_DESIGN.md).

## Evidence and limitations

- V3.0 historical main CI: [run 46646885500](https://github.com/DanoV1m/SignalLab/actions/runs/46646885500).
- V3.1 engineering RC1 before redesign: owner-supplied Windows acceptance reported 803 checks and 34 gates passed.
- Professional Rev 6: 700 focused local checks passed (plus six separate runner-parser checks). Full hosted and cross-engine acceptance for the redesigned product is pending.
- Rev 7: 712 focused local checks passed, including 12 acceptance-contract tests. The full acceptance target is 1,711 counted checks, not an achieved total.

The project has not undergone formal security or WCAG certification, physical microphone verification or calibrated hardware testing. The professional candidate is not published; no verified live-demo URL exists. No license is implied.

## Explore

[Repository](https://github.com/DanoV1m/SignalLab) · [Self-contained HTML](../web/portable/SignalLab.html) · [Advanced preview](../labs/v3/web/SignalLab-V3-Preview.html) · [Release checklist](RELEASE.md)

This case study is prepared for portfolio review; no external portfolio or deployment is modified.
