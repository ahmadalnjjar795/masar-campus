// Phase 9 deployment hardening: health check, security headers,
// production origin guard, graceful shutdown.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {
  CONTENT_SECURITY_POLICY, MASAR_VERSION, makeMasarServer, productionOriginProblem,
} from '../server.mjs';

test('healthz is public, minimal, and version matches package.json', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-deploy-'));
  const server = makeMasarServer({dataDir: dir});
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const res = await fetch(`${base}/healthz`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, {ok: true, service: 'masar-campus', version: MASAR_VERSION});
    const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
    assert.equal(MASAR_VERSION, pkg.version);
    const head = await fetch(`${base}/healthz`, {method: 'HEAD'});
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
  } finally {
    await server.masarShutdown();
    await rm(dir, {recursive: true, force: true});
  }
});

test('security headers on pages and API; HSTS only behind https origin', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-deploy-'));
  const plain = makeMasarServer({dataDir: dir});
  await new Promise((ok) => plain.listen(0, '127.0.0.1', ok));
  const secure = makeMasarServer({dataDir: dir, origin: 'https://learn.example.edu'});
  await new Promise((ok) => secure.listen(0, '127.0.0.1', ok));
  try {
    const page = await fetch(`http://127.0.0.1:${plain.address().port}/login`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /<html/u);
    assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(page.headers.get('x-frame-options'), 'DENY');
    assert.equal(page.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(page.headers.get('content-security-policy'), CONTENT_SECURITY_POLICY);
    assert.match(CONTENT_SECURITY_POLICY, /default-src 'self'/u);
    assert.match(CONTENT_SECURITY_POLICY, /frame-ancestors 'none'/u);
    assert.match(page.headers.get('permissions-policy'), /camera=\(\)/u);
    assert.equal(page.headers.get('strict-transport-security'), null);
    const api = await fetch(`http://127.0.0.1:${plain.address().port}/api/auth/status`);
    assert.equal(api.headers.get('content-security-policy'), CONTENT_SECURITY_POLICY);
    const tls = await fetch(`http://127.0.0.1:${secure.address().port}/login`);
    assert.match(tls.headers.get('strict-transport-security'), /max-age=31536000/u);
  } finally {
    await plain.masarShutdown();
    await secure.masarShutdown();
    await rm(dir, {recursive: true, force: true});
  }
});

test('production origin guard refuses http/missing, allows https and localhost', () => {
  assert.equal(productionOriginProblem({origin: 'https://learn.example.edu', nodeEnv: 'production'}), null);
  assert.equal(productionOriginProblem({origin: 'http://localhost:4173', nodeEnv: 'production'}), null);
  assert.equal(productionOriginProblem({origin: 'http://127.0.0.1:4173', nodeEnv: 'production'}), null);
  assert.match(productionOriginProblem({origin: 'http://learn.example.edu', nodeEnv: 'production'}), /must be https/u);
  assert.match(productionOriginProblem({origin: undefined, nodeEnv: 'production'}), /not set/u);
  assert.match(productionOriginProblem({origin: 'not a url', nodeEnv: 'production'}), /not a valid URL/u);
  assert.equal(productionOriginProblem({origin: 'http://learn.example.edu', nodeEnv: 'development'}), null);
  assert.equal(productionOriginProblem({}), null);
});

test('graceful shutdown flushes state and closes the listener', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'masar-deploy-'));
  const server = makeMasarServer({dataDir: dir});
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(`${base}/healthz`)).status, 200);
  await server.masarShutdown();
  assert.equal(server.listening, false);
  await assert.rejects(fetch(`${base}/healthz`));
  // State files were flushed to the data dir.
  const users = JSON.parse(await readFile(join(dir, 'users.json'), 'utf8'));
  assert.ok(Array.isArray(users.users));
  const lms = JSON.parse(await readFile(join(dir, 'lms.json'), 'utf8'));
  assert.ok(Array.isArray(lms.courses));
  await rm(dir, {recursive: true, force: true});
});
