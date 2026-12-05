'use strict';
const http = require('node:http');
const { build } = require('./build.cjs');

const host = '127.0.0.1';
const CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'"
].join('; ');

function startPreview(port = 8000) {
  // Use the same artifact as npm run build, but don't expose a filesystem.
  const html = Buffer.from(build(), 'utf8');
  const server = http.createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', CSP);
    if (req.headers.host !== `${host}:${server.address().port}`) {
      res.writeHead(400).end();
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    if (req.url !== '/' && req.url !== '/index.html') {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': html.length
    }).end(req.method === 'HEAD' ? undefined : html);
  });
  return server.listen(port, host);
}

if (require.main === module) {
  const server = startPreview();
  server.on('listening', () => console.log('SignalLab: http://127.0.0.1:8000/ (local only; Ctrl+C to stop)'));
  server.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? 'Port 8000 is in use. Stop the other server before starting SignalLab.' : err.message);
    process.exitCode = 1;
  });
}
module.exports = { startPreview };
