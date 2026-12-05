'use strict';
const { once } = require('node:events');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { scripts } = require('../../package.json');
const { build } = require('../../scripts/build.cjs');
const { startPreview } = require('../../scripts/serve.cjs');

test('npm run serve uses the tested preview without lifecycle hooks', () => {
  assert.equal(scripts.serve, 'node scripts/serve.cjs');
  assert.equal(Object.hasOwn(scripts, 'preserve'), false, 'Unexpected pre-serve hook');
  assert.equal(Object.hasOwn(scripts, 'postserve'), false, 'Unexpected post-serve hook');
});

test('preview listens on IPv4 loopback and serves only the generated workbench', async (t) => {
  const server = startPreview(0);
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const { address, port } = server.address();
  assert.equal(address, '127.0.0.1');

  const request = (path, method = 'GET', headers = {}) => new Promise((resolve, reject) => {
    const client = http.request({ hostname: address, port, path, method, headers }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
      res.on('error', reject);
    });
    client.setTimeout(3000, () => client.destroy(new Error('Preview request timed out')));
    client.on('error', reject).end();
  });

  const expected = Buffer.from(build(), 'utf8');
  for (const path of ['/', '/index.html']) {
    const result = await request(path);
    assert.equal(result.status, 200);
    assert.equal(result.headers['content-type'], 'text/html; charset=utf-8');
    assert.equal(result.headers['cache-control'], 'no-store');
    assert.equal(result.headers['referrer-policy'], 'no-referrer');
    assert.ok(result.headers['content-security-policy'].includes("default-src 'none'"));
    assert.deepEqual(result.body, expected);
  }
  const head = await request('/', 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(Number(head.headers['content-length']), expected.length);
  assert.equal(head.body.length, 0);
  for (const path of ['/README.md', '/src/', '/dist/', '/unlisted.html']) {
    const result = await request(path);
    assert.equal(result.status, 404);
    assert.equal(result.body.length, 0);
  }
  const write = await request('/', 'POST');
  assert.equal(write.status, 405);
  assert.equal(write.headers.allow, 'GET, HEAD');
  assert.equal((await request('/', 'GET', { Host: 'example.invalid' })).status, 400);
});
