# Reliability and stress verification

## Verified baseline
Research snapshot 81dfd1e passed [CI run #34](https://github.com/DanoV1m/SignalLab/actions/runs/46014783105): 72 Node tests, 80 scientific cases and 264 independent numerical comparisons, 42 Chromium smoke checks across modular and portable distributions, and synthetic Chromium/Firefox/WebKit compatibility. These results belong to that commit.

## New stress protocol

| Test | Workload | Correctness gates | Diagnostic observations |
| --- | --- | --- | --- |
| Node | 300 workloads, 4096 samples, changing frequency, filter, FFT window, seed, FIR length | Finite outputs, reconstruction RMSE below 1e-10, stable poles, FIR DC gain and cache reuse | elapsed time, median/p95 workload time, post-GC heap/ArrayBuffer/RSS snapshots every 50 workloads |
| Chromium | 30 cycles after warmup, 150 workspace visits, 4096 samples, changing signal, filters, windows and lab controls | visible workspaces, updated metrics, finite records, no uncaught JS exceptions | elapsed time, post-GC JS heap and DOM counters every 10 cycles |

```sh
npm run stress
python -m pip install playwright==1.51.0
python -m playwright install chromium
python tests/e2e/stress.py
```

The reliability job uploads JSON reports and an actual dashboard capture. The current revision must pass on its exact commit. Heap snapshots are diagnostics: RSS includes allocator behavior; CDP JS heap excludes native/Canvas/GPU memory. No universal threshold, no claim of zero memory leaks, no physical microphone stress or all-day soak test. Explicit GC is a measurement tool, not production behavior.

## Cache contract
Session keys compare scalar values without JSON coercion; omitted parameters must not collide with null or NaN. One entry per cache; identity-based arrays are immutable by contract. The new regressions verify invalid inputs cannot hit a cached valid result and a superseded source is not reused as the current record. See [architecture](../architecture/README.md).

## Verified results — run #36

All seven jobs passed on 41abb0f. The 300 Node workloads and 30 Chromium cycles completed; 150 visits, zero uncaught JS errors. Node heap increased 0.78%, RSS 57.9%, and browser JS heap 17.7% with stable DOM/listener/document counts. These diagnostics warrant a longer soak and retained-object profiling, not a declaration of a leak or absence of leaks. See the [evidence register](EVIDENCE.md) for raw bytes, chart and artifact links.

## Extended diagnostic protocol

The follow-up increases to 120 cycles / 600 visits (plus warmup and diagnostic reset navigations). Every 20 cycles the test returns to dashboard and resets the signal before forcing GC, to reduce state-dependent retention differences. It also asserts zero external HTTP(S)/WS(S) requests observed in this synthetic path. This protocol differs from run #36, so compare trends and counters with caution. No long-hour soak or heap-retainer diagnosis is claimed.

## Verified extended stress — run #40

[Run #40](https://github.com/DanoV1m/SignalLab/actions/runs/46140971847) on 62acc63 passed all seven jobs, 79 Node tests, 264 reference comparisons and 48 smoke checks. 120 cycles / 600 visits completed with zero observed external requests. Normalized post-GC JS heap bytes at cycles 0, 20, 40, 60, 80, 100, 120: 2074000, 2393672, 2539428, 2602444, 2658704, 2672260, 2756896. DOM nodes remained 1069 and listeners 89. Growth slowed overall but remains unresolved; retained-object profiling is still needed. Different protocol from run #36, not a controlled before/after improvement.

## Heap census investigation

Run #42 passed the 600-visit stress job, but normalized JS heap still rose from 2085544 to 2782384 bytes with constant 1133 DOM nodes and 90 listeners. The new protocol captures two V8 heap snapshots after normalized reset/GC, aggregates node counts and shallow self bytes by type and selected structural names, and exports only the summary. Raw snapshots and string contents are not uploaded. The census helps prioritize investigation but is not a retained-size or retaining-path analysis and does not establish a leak. Snapshot overhead and browser engine internals can affect measurements. Two small fixture tests verify aggregation and deltas.

## Run #44 and controlled follow-up

The census showed code +465184, object +102100, closure +100800, native +91464 and array +316 shallow bytes. Normalized JS heap 2087636 to 2781584 bytes; no uncaught errors or external requests. These categories suggest possible engine warmup and automation overhead but do not identify ownership. The new release-review job runs identical synthetic DOM actions in separate fresh pages (60 cycles, 300 visits per mode after 10 warmup cycles), comparing separate evaluate calls against one batched call. It reports heap and shallow category deltas, not retaining paths. One run per mode, order not randomized, so attribution remains provisional.

## Run #46 controlled comparison

Separate evaluations: 1517552 to 1623312 bytes (+105760); batched: 1497860 to 1602224 bytes (+104364), each 60 cycles / 300 visits after warmup. Similar growth does not establish the driver as the sole cause. Full stress: 2088212 to 2785136 bytes, zero uncaught errors and observed external requests. Further replicated longer-duration tests and retaining paths remain outstanding. [Evidence](https://github.com/DanoV1m/SignalLab/actions/runs/46254709929/artifacts/15307243506).
