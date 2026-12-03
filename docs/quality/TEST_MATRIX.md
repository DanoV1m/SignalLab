# Verification strategy

[GitHub Actions run #4](https://github.com/DanoV1m/SignalLab/actions/runs/46005046497) verified the pre-refactor V2.0: 40 numerical tests, 12 hosted Chromium checks, two jobs passed. See [benchmark](../VERIFICATION.md) for the separate local 200-workload test. The restructuring revision adds three layout/build tests and a second browser mode; [Run #11](https://github.com/DanoV1m/SignalLab/actions/runs/46008040139) verified all 43 tests and 24 hosted Chromium checks before merging PR #2. The documentation revision adds two checks for Markdown organization and relative link targets; its CI must be verified independently.

| Risk | Automated check | Scope |
| --- | --- | --- |
| Incorrect FFT sign or scale | Impulse, DFT comparison, coherent amplitude, DC/Nyquist, phase | Numerical |
| Sampling and spectral errors | Aliasing, chirp STFT, invalid window, dB floor | Numerical |
| Incorrect or unstable filter | Cutoff, analytic gain, pole radius, cascade, steady-state response | Numerical |
| Incorrect inverse or convolution | Direct inverse DFT, full-bin reconstruction, convolution fixtures | Numerical |
| Incorrect learning result | Six fixed experiments, invalid prediction, report contents | Numerical |
| Directory relocation | Local asset resolution/order, portable build parity, no external runtime assets | Three structural tests |
| Documentation organization | Root README exception and local Markdown / HTML image link targets | Two documentation tests |
| Web behavior | Dashboard, isolation, theme, reports, WAV/CSV, mobile, uncaught JS errors | Hosted Chromium |
| Permissions/persistence | Reload and synthetic microphone start/stop | Hosted Chromium, not physical hardware |

## Run

```sh
npm test
npm run build
npm run benchmark
python -m pip install playwright==1.51.0
python -m playwright install chromium
python tests/e2e/browser_smoke.py --hosted
python tests/e2e/browser_smoke.py --hosted --modular
```

All expected jobs (numerical verification, Chromium, Firefox and WebKit) must succeed for the current PR head. Do not merge on stale status. CI collects real screenshots as the browser-screenshots artifact. Manual follow-up: physical microphone, Firefox/Safari, prolonged rendering, keyboard/screen-reader audit, and live HTTPS after owner-approved deployment.

## Professional candidate matrix

| Gate family | Browser coverage | Expected checks |
| --- | --- | ---: |
| Numerical and structural regression | Node.js | 478 |
| Launcher and acceptance contract | Python | 21 |
| Responsive UI, instruments, academy, advanced DSP and experiment management | 3 engines × 2 distributions | 897 |
| Chart accessibility, preview and integrated smoke | 3 engines | 339 |
| Legacy hosted and native audio | Chromium only | 35 |
| **Total planned** | **47 gates including build and generation** | **1,770** |

The academy hosted run includes an additional storage reload check. See the [release checklist](../RELEASE.md) for the complete local runner. Physical microphone, formal accessibility and security audits, and external deployment are outside this acceptance claim.
