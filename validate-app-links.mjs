import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Keeps the iOS association file and the redirects in step with the paths the
// app opens. Mirrors APP_LINK_IOS_PATHS in the app repo's lib/deepLink.js
// (the app's scripts/test-android-links.mjs checks that list against app.json):
// change one, change both.
const root = path.dirname(fileURLToPath(import.meta.url));
const read = (file) => readFileSync(path.join(root, file), 'utf8');

// FD-01: /e/* and /v/* are deliberately absent (disabled for the restricted launch).
const expected = ['/l/*', '/s/*', '/reset-password', '/reset-password/*'];
const aasa = JSON.parse(read('.well-known/apple-app-site-association'));
const paths = aasa.applinks.details.flatMap((d) => d.paths);
assert.deepEqual([...paths].sort(), [...expected].sort(), 'apple-app-site-association paths match the app');

const redirects = read('_redirects');
const rules = redirects.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#')).map((l) => l.trim().split(/\s+/));
for (const route of ['/l/*', '/s/*', '/reset-password']) {
  assert.ok(rules.some((r) => r[0] === route), `${route} is served`);
}
// FD-01: the two disabled routes answer with a forced 404 and never reach the API.
for (const route of ['/e/*', '/v/*']) {
  const hits = rules.filter((r) => r[0] === route);
  assert.equal(hits.length, 1, `${route} has exactly one rule`);
  assert.equal(hits[0][2], '404!', `${route} is a forced 404 (FD-01)`);
  assert.ok(!/^https?:/.test(hits[0][1]), `${route} does not proxy to the API (FD-01)`);
}
assert.ok(!/androidAppLinks|\/e\/\*|\/v\/\*/.test(JSON.stringify(aasa)), 'AASA claims neither /e/* nor /v/* (FD-01)');
console.log('app links: ok');
