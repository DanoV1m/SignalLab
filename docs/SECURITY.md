# Security and privacy

SignalLab is client-side educational software licensed under the [MIT License](../LICENSE). There is no backend, account system, analytics, or network API. Local audio is decoded in the browser; microphone access requires explicit user permission. Do not upload private audio or personal data in issues or fixtures.

## Security controls

- **Content Security Policy & Isolation:** `scripts/serve.cjs` enforces strict HTTP `Content-Security-Policy` (`default-src 'none'`, `connect-src 'none'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`) alongside `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`, while the embedded V3 laboratory iframe runs under `sandbox="allow-scripts allow-downloads"` and `referrerpolicy="no-referrer"`.
- **Audio & DSP input bounds:** `mixDecodedAudio` bounds channels (`1–8`), sample rate (`3–384 kHz`), duration (`≤ 600 s`), and total decoded samples (`≤ 30,000,000`). `DSP.filter` and V3 filter modules reject non-finite samples and cutoffs outside `(0, fs/2)`.
- **Escaping:** V3 embedding checks verify HTML escaping and fail-closed anchor replacement.

Report suspected vulnerabilities privately to the repository owner with commit, reproduction steps, and impact without private audio or credentials.
