# Web entry points

- [`web/index.html`](../../web/index.html): modular browser application, with local scripts and styles in `src/`.
- [`web/portable/SignalLab.html`](../../web/portable/SignalLab.html): standalone HTML snapshot, without external runtime assets.

From the repository root with Node.js 22 or newer, run `npm run serve` and open http://127.0.0.1:8000/. This previews the same single HTML document as `npm run build`, binds only to IPv4 loopback, and does not expose a directory listing or repository files. Use the exact URL shown in the terminal; stop the preview with Ctrl+C. It is not a production or LAN server.

Alternatively, open the portable HTML directly. To regenerate it, run `node scripts/build.cjs web/portable/SignalLab.html`. The default `npm run build` emits `dist/index.html` (ignored by Git). No hosting is activated by this build.
