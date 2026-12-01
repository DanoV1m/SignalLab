# SignalLab V3 — Advanced DSP laboratory (release candidate)

This extension preserves the original five workspaces. Open the **V3 DSP laboratory** link in the original interface to reveal the self-contained sandboxed laboratory. The portable and modular parent applications embed the same generated HTML. No remote runtime dependencies, account, or deployment are required.

## What is new

| Laboratory | Capabilities | Scope |
| --- | --- | --- |
| Spectral analysis | FFT amplitude, Welch PSD, STFT, THD, SNR, SINAD | Coherent synthetic signals; PSD in sample-unit²/Hz |
| Filter design | FIR low/high/band/stop, Butterworth orders 1–16, biquads, Bode phase and group delay | Causal filters, numerical pole checks, startup transients |
| Comparison | Predicted steady-state response of five filter families | Not a measured transient response |
| Streaming | Stateful FIR/IIR and bounded sample history | Synthetic sample clock; no hard real-time guarantee |
| Adaptive | LMS/NLMS, signed cross-correlation, convergence and recovery | Known synthetic target/reference; not blind denoising |
| Intelligence | Resolved spectral peaks, harmonics, candidate filter ranking and JSON export | User-specified coherent target; not a general classifier |

## Architecture

```mermaid
flowchart TD
  A[Original five workspaces] --> B[Sandboxed V3 iframe]
  B --> C[Workbench and controls]
  C --> D[Original FFT snapshot]
  C --> E[V3 spectral and filter modules]
  C --> F[Streaming and adaptive modules]
  C --> G[Engineering intelligence]
  G --> D
  G --> E
  C --> H[Local JSON and CSV exports]
```

The `labs/v3` directory contains independent numerical modules, UI, tests, deterministic preview builder and original FFT snapshot. The outer `web/index.html` and `web/portable/SignalLab.html` embed the generated preview. The iframe retains `sandbox="allow-scripts allow-downloads"`; form buttons run validated calculations directly instead of submitting forms. No same-origin grant or form-submission grant is added.

## Run and verify

From the repository root (Node 22, Python 3.12, Playwright 1.51.0):

```sh
npm test
npm run build
python -m playwright install chromium
python -X utf8 tests/e2e/browser_smoke.py --hosted
python -X utf8 tests/e2e/browser_smoke.py --hosted --modular
python -X utf8 labs/v3/tests/e2e/preview_smoke.py
python -X utf8 labs/v3/tests/e2e/integrated_smoke.py .
```

Install Playwright in an isolated virtual environment: `python -m venv .venv`, activate it using the shell-specific command, then `python -m pip install playwright==1.51.0`. Python UTF-8 mode avoids locale-dependent Windows decoding. No browser security policy changes are required. See [intelligence methodology](reference/V3_INTELLIGENCE.md) and [acceptance criteria](quality/V3_ACCEPTANCE.md).

Physical microphone and non-Chromium browser validation, arbitrary real-signal classification, long-duration workloads and formal accessibility/security audits are not certified. The original microphone test uses a synthetic device. This is an educational instrument, not calibrated hardware.
