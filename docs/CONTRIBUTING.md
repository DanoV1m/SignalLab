# Development guide

Use Node 22+ for dependency-free numerical tests and Python 3.12 for optional browser tests. No npm install is necessary. Run `npm test`, `npm run build` and both browser modes described in [verification](quality/TEST_MATRIX.md). When runtime code changes, regenerate the portable example with `node scripts/build.cjs web/portable/SignalLab.html`.

Keep numerical functions independent of DOM and browser APIs. Document mathematical assumptions, add regression fixtures and state limitations. Never add unverified performance claims. Submit a PR against main; require current CI success and owner approval. Do not enable hosting or change license as part of unrelated work.

Place supplementary Markdown under `docs/` and use relative links. The documentation checks in `npm test` validate local link targets and the root README exception.

## Repository layout

| Where | What belongs there |
| --- | --- |
| `web/` and `src/` | Main workbench entry points and source |
| `labs/v3/{src,web,tests}/` | Advanced lab, standalone preview, fixtures and regression tests |
| `docs/assets/` | Documentation-only diagrams and screenshots, not runtime assets |
| `scripts/` | Current build and professional acceptance commands |
| `labs/v3/scripts/` | Current lab preview generation, regeneration and checks |
| `labs/v3/scripts/legacy/` | Historical V3.0 baseline candidate and Windows rehearsal helpers; not daily setup |
