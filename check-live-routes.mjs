// Live-route evidence (EXT-7 deployed /turnstile + headers, EXT-11 live AASA). Read-only GETs.
//   node check-live-routes.mjs https://hobbymatch.fit     (the owner runs this against the live site)
//   node check-live-routes.mjs --self-test                (local server, proves the checker itself)
// Prints one line per check and a JSON record to keep with the release record.
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const EXPECTED_AASA_PATHS = ['/reset-password', '/reset-password/*']; // FD-01, FD-02: no /e/*, /v/*, /s/* or /l/*
const APP_ID_RE = /^[A-Z0-9]{10}\.[A-Za-z0-9.-]+$/;

export async function checkLive(base, fetchImpl = fetch) {
  const results = [];
  const rec = (id, ok, detail) => results.push({ id, ok: !!ok, detail });
  const get = async (p) => { const r = await fetchImpl(base + p, { redirect: 'manual', headers: { 'user-agent': 'hm-route-check' } }); return { r, text: await r.text() }; };

  const t = await get('/turnstile');
  rec('turnstile-200', t.r.status === 200, `status ${t.r.status}`);
  const csp = t.r.headers.get('content-security-policy') || '';
  rec('turnstile-csp-present', csp.length > 0, csp ? 'present' : 'missing');
  rec('turnstile-csp-frames-cloudflare', /challenges\.cloudflare\.com/.test(csp), 'script/frame source for Turnstile');
  rec('turnstile-no-store', /no-store|no-cache|max-age=0/i.test(t.r.headers.get('cache-control') || ''), t.r.headers.get('cache-control') || 'no cache-control');
  rec('turnstile-nosniff', /nosniff/i.test(t.r.headers.get('x-content-type-options') || ''), t.r.headers.get('x-content-type-options') || 'missing');
  rec('turnstile-no-secret-word', !/secret|\bsk_/i.test(t.text), 'no "secret" text in the page (a 0x4... site key is public and expected; a Turnstile secret key has the same shape, so a human must confirm the key on the page is the SITE key)');

  const a = await get('/.well-known/apple-app-site-association');
  rec('aasa-200-no-redirect', a.r.status === 200, `status ${a.r.status}`);
  rec('aasa-json-type', /application\/(json|pkc7-mime)/i.test(a.r.headers.get('content-type') || ''), a.r.headers.get('content-type') || 'missing');
  let aasa = null; try { aasa = JSON.parse(a.text); } catch { /* reported below */ }
  rec('aasa-parses', !!aasa, aasa ? 'valid JSON' : 'not JSON');
  const details = aasa?.applinks?.details || [];
  const ids = details.flatMap(d => d.appIDs || (d.appID ? [d.appID] : []));
  rec('aasa-app-id-shape', ids.length > 0 && ids.every(i => APP_ID_RE.test(i)), ids.join(', ') || 'no appIDs');
  const paths = details.flatMap(d => d.paths || []);
  rec('aasa-paths-exact', JSON.stringify([...paths].sort()) === JSON.stringify([...EXPECTED_AASA_PATHS].sort()), paths.join(' '));

  const l = await get('/.well-known/assetlinks.json');
  rec('assetlinks-200', l.r.status === 200, `status ${l.r.status}`);
  let al = null; try { al = JSON.parse(l.text); } catch { /* reported below */ }
  rec('assetlinks-package', Array.isArray(al) && al.some(e => e?.target?.package_name), al ? 'has package_name' : 'not JSON');

  for (const p of ['/', '/privacy', '/terms', '/community-guidelines', '/reset-password']) {
    const x = await get(p);
    rec(`route-${p === '/' ? 'home' : p.slice(1)}`, x.r.status === 200 || (x.r.status >= 300 && x.r.status < 400), `status ${x.r.status}`);
  }
  // FD-01, FD-02: event, venue, session and league invite pages are disabled; they must be a plain 404, not a page or a redirect.
  for (const p of ['/e/0f8fad5b-d9cb-469f-a165-70867728950e', '/v/0f8fad5b-d9cb-469f-a165-70867728950e', '/s/0f8fad5b-d9cb-469f-a165-70867728950e', '/l/AB2CD3EF']) {
    const x = await get(p);
    rec(`disabled-${p.slice(1, 2)}`, x.r.status === 404, `status ${x.r.status} (want 404)`);
  }
  const placeholder = (await get('/privacy')).text;
  rec('privacy-no-placeholders', !/\[\[[A-Z_]+\]\]|DRAFT/.test(placeholder), 'no [[PLACEHOLDER]] or DRAFT marker in /privacy');
  return results;
}

async function selfTest() {
  const aasa = readFileSync(path.join(root, '.well-known/apple-app-site-association'), 'utf8');
  const assetlinks = readFileSync(path.join(root, '.well-known/assetlinks.json'), 'utf8');
  const turnstile = existsSync(path.join(root, 'turnstile.html')) ? readFileSync(path.join(root, 'turnstile.html'), 'utf8') : '<html></html>';
  const make = (good) => http.createServer((req, res) => {
    const h = { 'content-type': 'text/html' };
    if (req.url === '/turnstile') Object.assign(h, good ? { 'content-security-policy': "default-src 'self'; script-src https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com", 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } : {});
    if (req.url.startsWith('/.well-known/apple')) { res.writeHead(200, { 'content-type': good ? 'application/json' : 'text/plain' }); return res.end(good ? aasa : '{"applinks":{"details":[{"appIDs":["BAD"],"paths":["/x"]}]}}'); }
    if (req.url === '/.well-known/assetlinks.json') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(assetlinks); }
    if (/^\/[evsl]\//.test(req.url)) { res.writeHead(good ? 404 : 200, h); return res.end('x'); }
    res.writeHead(req.url === '/terms' && !good ? 404 : 200, h); res.end(req.url === '/turnstile' ? turnstile : req.url === '/privacy' && !good ? '<p>[[PUBLISH_DATE]]</p>' : '<p>ok</p>');
  });
  const run = async (good) => { const s = make(good); await new Promise(r => s.listen(0, '127.0.0.1', r)); const out = await checkLive(`http://127.0.0.1:${s.address().port}`); s.close(); return out; };
  const good = await run(true); const bad = await run(false);
  const failedGood = good.filter(r => !r.ok).map(r => r.id);
  assert.deepEqual(failedGood.filter(id => id !== 'privacy-no-placeholders' && id !== 'aasa-app-id-shape'), [], `good server should pass: ${failedGood}`);
  const failedBad = new Set(bad.filter(r => !r.ok).map(r => r.id));
  for (const id of ['turnstile-csp-present', 'turnstile-no-store', 'aasa-json-type', 'aasa-paths-exact', 'aasa-app-id-shape', 'route-terms', 'privacy-no-placeholders', 'disabled-e', 'disabled-v', 'disabled-s', 'disabled-l']) assert.ok(failedBad.has(id), `bad server must fail ${id}`);
  console.log(`live-route checker self-test: ${good.length} checks run against a good and a bad local server; the bad one failed ${failedBad.size}`);
}

const arg = process.argv[2];
if (arg === '--self-test') await selfTest();
else if (arg && /^https:\/\//.test(arg)) {
  const results = await checkLive(arg.replace(/\/$/, ''));
  for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.id}: ${r.detail}`);
  console.log(JSON.stringify({ host: arg, checked_at: new Date().toISOString(), passed: results.filter(r => r.ok).length, failed: results.filter(r => !r.ok).map(r => r.id) }));
  process.exitCode = results.every(r => r.ok) ? 0 : 1;
} else if (import.meta.url === `file://${process.argv[1]}`) { console.error('usage: node check-live-routes.mjs https://hobbymatch.fit | --self-test'); process.exitCode = 2; }
