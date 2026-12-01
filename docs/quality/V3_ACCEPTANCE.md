# V3 release-candidate acceptance gates

All six local gates must pass on the actual pinned repository candidate before remote delivery. Local preview results alone are not sufficient. After upload, verify GitHub Actions against the exact branch head SHA and inspect both jobs and their logs before preparing the PR for review.

| Gate | Evidence required |
| --- | --- |
| Node regression | Original and V3 suites; no failures or skips |
| Build | Deterministic generated HTML and matching embedded preview |
| Original portable | Hosted browser regression |
| Original modular | Hosted browser regression |
| V3 previews | Modular and standalone browser checks |
| V3 embedded | Both parent distributions, adaptive signed lag and intelligence exports |

## Historical evidence

Stage 10 passed all six gates in the owner's Windows rehearsal on 1 December 2026: 45 original Node tests, 291 V3 Node tests, 24 original browser checks, 68 V3 preview checks and two embedded scenarios. That evidence applies to Stage 10, not to the modified release candidate. Re-run the complete gate for the release candidate.

## Delivery safety

Preserve the existing baseline, create only `upgrade/signallab-v3`, review the exact staged diff and confirm no generated caches, personal data, credentials or deployment settings enter the commit. CI is test/build/artifact only. Never merge, publish, change permissions, or change deployment configuration. No force push. Use the known baseline SHA and verify the destination before any write. Reverting a development commit or abandoning the branch leaves main unaffected.
