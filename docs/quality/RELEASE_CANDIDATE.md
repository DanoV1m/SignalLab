# Release candidate preparation — final engineering sprint

Status: development candidate, NOT a release or tag. Reference baseline [9c35790](https://github.com/DanoV1m/SignalLab/commit/9c35790cdddfca79b4757a032eb4c1ee315b2ba0) passed [run #44](https://github.com/DanoV1m/SignalLab/actions/runs/46246358255) with eight jobs. All new changes must pass their own CI. Package version remains unchanged pending owner approval.

## Evidence-weighted review

Same 100-point rubric as [baseline review](EXCELLENCE_REVIEW.md); simulated professional review, not independent certification. Ratings apply to the verified baseline, not an untested candidate.

| Dimension | Score | Evidence and remaining gaps |
| --- | ---: | --- |
| Mathematical correctness | 14/15 | 80 reference cases, 264 comparisons; controlled experiments, not all signals or filter specifications |
| Architecture | 11/12 | independent DSP, session and plot modules; broad app controller remains |
| Testing and reliability | 11/12 | 79 Node, 48 smoke, 300 numeric workloads, 600 visits; long-hour soak missing |
| Maintainability | 8/10 | explicit contracts, deterministic build, modules; compressed controller remains |
| UI/usability | 8/10 | dual themes, mobile reflow, measurements; manual UX review outstanding |
| Documentation | 9/10 | theory, reproducible labs, API, evidence, limits |
| Portfolio | 7/8 | verified case study and captures; external integration and live site not verified |
| Performance | 5/6 | paired render timings, bounded caches; heap growth unresolved |
| Security | 4/5 | single-flight decoding, post-decode resource limits, no observed external requests; no formal audit |
| DevOps | 5/5 | read-only eight-job CI, deterministic artifact; deployment is intentionally not authorized |
| Accessibility/compatibility | 3/4 | targeted 32 groups, contrast and reflow, three engines; physical screen-reader testing missing |
| Utility/originality | 3/3 | six guided labs and independent research instruments |
| **Total** | **88/100** | provisional evidence-weighted baseline, no 95+ claim |

## Candidate acceptance gates

- [ ] All nine CI jobs on the final candidate commit, including visual/memory comparison.
- [ ] Review the 15 actual screenshots for layout and trace readability; visual artifacts are not proof of pixel-perfect quality.
- [ ] Interpret driver-vs-batched synthetic memory report; identify unresolved issues, do not assert leak-free operation.
- [ ] Verify external portfolio/profile evidence updates and their own CI, if accessible.
- [ ] Manual physical microphone, screen reader, zoom and longer-duration use on real devices.
- [ ] Decide license and release version with owner.
- [ ] Explicit owner approval before merge, tag, release or deployment. No change of permissions.
- [ ] If later approved, verify deployment and rollback separately; do not activate live hosting now.

## Algorithm boundary map

```mermaid
flowchart TD
 A[Immutable sample record] --> B[Windowed FFT and spectrum]
 A --> C[Butterworth SOS]
 C --> B
 A --> D[Unwindowed DFT and retained conjugate bins]
 D --> E[IFFT and RMSE]
 A --> F[Sliding-sum moving average]
 G[Fixed synthetic experiment] --> H[Symmetric FIR and IIR response]
 H --> I[Impulse / step and known-component SNR]
 G --> J[Periodic-window leakage]
```

FIR group delay (M-1)/2 samples holds for symmetric odd-length linear-phase filters away from response zeros. Spectral leakage uses a fixed ±4-bin exclusion; it is not a universal window ranking. SNR is a ratio of separately known components, not blind estimation. See [research protocol](../experiments/RESEARCH_LAB.md) and [engineering theory](../ENGINEERING.md).
