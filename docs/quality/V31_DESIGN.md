# SignalLab V3.1 Professional — design candidate

## Baseline and scope

The owner supplied the verified RC1 source ZIP after a Windows acceptance run (803 checks and 34 gates). The three distribution SHA-256 digests matched the supplied acceptance report. This candidate changes presentation and navigation, not numerical algorithms. It preserves the original modules, controls, storage keys, exports and sandbox permissions.

## Design system

| Role | Dark | Light (main workspace) |
| --- | --- | --- |
| Background | `#080e19` | `#f0f4f9` |
| Surface | `#121e2e` | `#ffffff` |
| Main text | `#edf4fc` | `#13243a` |
| Input / accent | `#54e3d0` | `#00766a` (graph) |
| Output | `#8fb9ff` | `#2859a9` |

System typography, 14px panel radii, tabular measurements, visible focus and reduced-motion support. No external font, icon or runtime dependencies. Main input/output traces use solid/dashed strokes. V3 retains its isolated dark instrument palette, including canvas rendering. The new advanced lab link opens the existing sandbox and transfers focus to its summary. Six destinations appear in a persistent desktop sidebar (1200px and wider); on smaller displays navigation wraps horizontally. At 900px and below, a keyboard-operable signal-control disclosure preserves the selected collapse preference across workspaces and viewport changes. Desktop always restores the controls. The sidebar reports the advanced laboratory disclosure state.

## Scientific visualization — Revision 3

Nine main-workbench canvases now have labelled Expand/Restore and PNG controls. The inline expansion retains the workspace and redraws the selected chart at device-pixel resolution. PNG export composites the current plot on the active theme field color; no numerical data, network request or external service is involved. Export is a visual snapshot, not a raw measurement file; CSV remains the numerical export. The isolated advanced laboratory is unchanged by this toolbar.

## Engineering Academy — Revision 4

The six original numerical experiments and report format are unchanged. The new catalog, per-experiment session drafts, fixed configuration disclosure, separate mastery and measurement indicators, previous/next navigation, and four-step laboratory workflow preserve experiment identity. Student notes and checked answers are retained only in the open tab; the existing mastery key remains persistent when browser storage is available. Clearing a draft does not revoke previous mastery. Editing a checked prediction invalidates its report value until checked again. Changing instruments, resetting or starting/importing audio invalidates the graph shortcut without invalidating the fixed numerical result. Run the experiment again before inspecting its graphs. All data stays local.

33 offline Chromium checks passed, including actual Markdown downloads, isolation of drafts, fixed numerical results, stale graph protection and both themes at 390/768/1440px. The hosted modular variant adds a real storage/reload check and is still pending on all engines.

## Local verification of the design candidate

- 446/446 Node regression checks (111 original-workspace and 335 V3).
- 7 browser-launcher unit tests.
- Chromium: 13 chart fixture checks, 11 native audio fixture checks, 10 original offline smoke checks, 45 V3 offline preview checks, 47 design checks, 23 instrument checks and 33 academy checks (including actual PNG downloads in both themes).
- Deterministic generated HTML verified by the Node suite and build.
- Actual Chromium screenshots are in `docs/assets/screenshots/`. They show synthetic inputs and are not calibrated measurements.

The environment blocks localhost navigation, so hosted original/preview/integration runs could not complete here. The offline checks load the real self-contained HTML with Playwright `set_content`. The hosted modular design run remains pending; a virtual origin was also blocked by the browser policy and is not part of the delivered test. Firefox/WebKit were not available in this environment; the preceding RC1 owner run is not evidence of redesigned browser parity. Physical microphone, full WCAG conformance, long-running performance and formal security auditing are not certified. CI now includes the portable and hosted modular design gate on all three engines; remote execution and deployment safety remain pending.

## Reproduce

Run from the repository root in an isolated checkout with Node 22+ and Python with Playwright installed:

```sh
npm test
npm run build
python -m pip install -r requirements-browser.txt
python -m playwright install chromium firefox webkit
python labs/v3/tests/e2e/design_smoke.py
python labs/v3/tests/e2e/design_smoke.py --modular
python labs/v3/tests/e2e/instrument_smoke.py
python labs/v3/tests/e2e/instrument_smoke.py --modular
python labs/v3/tests/e2e/academy_smoke.py
python labs/v3/tests/e2e/academy_smoke.py --modular
```

Set `SIGNALLAB_BROWSER` to `firefox` or `webkit` to repeat the design suite in those engines. Optional `--screenshots dist/design-screenshots` writes viewport captures into a disposable output directory. Re-run all RC1 acceptance checks as well, including hosted and integrated tests, before approval. The candidate is not a release and nothing is published by these commands.

## Advanced DSP — Revision 5

Seven in-page navigation targets connect configuration, measurements, plots, comparison, streaming, adaptive filtering and intelligence. Four presets replace the draft settings with explicit, reproducible starting points. Presets do not run analysis automatically; existing input invalidation clears analysis, comparison, streaming and intelligence state. The independent adaptive form is not reset. Draft frequency is k fs/N, record duration N/fs, record spacing fs/N, FFT grid spacing fs/(N × padding factor), and STFT hop segment length × (1 − overlap/100). These are derived configuration values, not measured performance. The numerical DSP modules are unchanged. The isolated advanced laboratory retains its dark palette.

Local Chromium preview tests cover all presets, actual JSON download, stale state invalidation, invalid draft recovery and no horizontal overflow at 390, 768 and 1440 pixels. Repeat with `python labs/v3/tests/e2e/advanced_design_smoke.py` and `python labs/v3/tests/e2e/advanced_design_smoke.py --modular` for each engine. Hosted modular and cross-engine runs remain pending in this environment.

## Experiment management — Revision 6

The versioned `signallab-experiment/1` JSON format saves all 16 analysis settings, not measured data. Imports are limited to 8 KiB, strictly validate field names, types, choices, form ranges and cross-field constraints before any mutation, and trigger existing draft invalidation. A later edit, import or analysis cancels a pending asynchronous load. Invalid imports leave the previous valid state untouched. No network or persistent browser storage is needed. The session retains one measured reference; the RMS difference (current minus reference) is withheld unless sample rate, record length, fundamental bin, harmonic and interference match. Filter startup transients are included; this is not a calibrated measurement or an improvement score.

Node tests cover schema rejection and deterministic numerical replay. Browser checks exercise actual download and file input, invalid import recovery, reference invalidation and responsive layout. Run `python labs/v3/tests/e2e/experiment_smoke.py` and `python labs/v3/tests/e2e/experiment_smoke.py --modular` on each browser engine. Full hosted and cross-engine acceptance remains outstanding.

### Full local acceptance runner

For the original Rev 7 evidence, the prescribed setup was Node 22+, Python and Playwright 1.51.0 with all three browsers installed, run `python scripts/accept-professional.py --report /path/outside/source/new-report`. The Rev 7 runner expects 47 gates and 1,711 counted checks, verifies engine identities, TAP counts, source stability and rejects skipped browser checks. Use `--list` to inspect the gates without running them. The runner does not install dependencies, push, deploy or publish. The full hosted run of this revision has not yet been performed; this is the required next acceptance step, not evidence of a pass.

## Portfolio and acceptance contract — Revision 7

The hosted academy suite contains one additional persistence/reload check (34 versus 33 offline checks). The acceptance plan now accounts for that check on all three engines and includes 12 dedicated runner-contract tests. Engine markers are required exactly once, including the legacy Chromium suite. The resulting 1,711-check target is not a full acceptance result. The application runtime and tracked HTML are unchanged from Revision 6.

Local Rev 7 evidence: all 700 focused product checks were re-run successfully, plus 12 acceptance-contract checks (712 total). Node 22.16.0, Python 3.13.5, Playwright 1.57.0 and system Chromium 144.0.7559.96 were used in the local sandbox. This differs from the pinned CI dependency; the full Windows runner should use the previously installed Playwright 1.51.0. A fresh hosted modular attempt failed with ERR_BLOCKED_BY_ADMINISTRATOR before any product assertion. No hosted or cross-engine PASS is claimed.

### DSP-01 comparison follow-up

Analysis with a non-FIR filter does not require the dormant FIR second cutoff. The steady-state comparison now shows the four unaffected results if the configured FIR band-pass/band-stop range is invalid, and the status and JSON export identify why FIR is omitted. Active FIR analysis still rejects invalid second cutoffs. Correcting the cutoff and rerunning analysis restores all five comparison rows. The updated acceptance runner counted 1,768 checks across the same 47 gates; the count is a target, not a pass.

### Instrument-console design follow-up

The overview leads with the analyzer and guided labs, followed by live session metrics rather than placing telemetry above the introduction. Desktop navigation preserves one destination per module; compact screens collapse secondary header actions behind a keyboard-operable disclosure. The monochrome slate surfaces, teal actions, non-color line patterns and chart readouts are shared across the dashboard and DSP lab. Legacy plots reference their text alternatives and values; the comparison table has a labeled, focusable scroll area. The decorative overview trace is not a measured signal. Screen-reader testing and formal accessibility certification are still separate.

Comparison omits only the unavailable designs, reports each reason in the interface and export, and keeps unaffected measurements. Unavailable narrow FIR designs and IIR cutoff bounds are covered by regression tests. The local package and both preview entry points remain standalone and do not add external assets or services.

### Browser reproducibility follow-up

The local acceptance runner and both CI jobs now use the pin in requirements-browser.txt. Counted acceptance rejects a missing or mismatched Playwright version and no longer implicitly substitutes system Chromium. The plan has 47 gates and 1,770 checks, including 21 Python contract and launcher checks. Remote CI and manual verification are not implied.
