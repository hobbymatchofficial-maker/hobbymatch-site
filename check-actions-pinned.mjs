// Supply-chain policy: every GitHub Action is pinned to a full commit SHA (with the version in a
// comment), and Dependabot keeps actions current with a 7-day cooldown. Plain Node, no packages.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(root, '.github/workflows');
let uses = 0;
for (const f of readdirSync(dir).filter(n => /\.ya?ml$/.test(n))) {
  readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((line, i) => {
    const m = line.match(/^\s*-?\s*uses:\s*(\S+)/);
    if (!m || m[1].startsWith('./')) return;
    uses++;
    assert.match(m[1], /@[0-9a-f]{40}$/, `${f}:${i + 1} ${m[1]} must be pinned to a full commit SHA`);
    assert.match(line, /#\s*v?\d/, `${f}:${i + 1} should record the version in a comment`);
  });
}
assert.ok(uses > 0, 'found no actions to check');
const dep = path.join(root, '.github/dependabot.yml');
assert.ok(existsSync(dep), '.github/dependabot.yml is missing');
const d = readFileSync(dep, 'utf8');
assert.match(d, /package-ecosystem:\s*github-actions/);
assert.match(d, /cooldown:\s*\n\s*default-days:\s*7\b/, 'Dependabot cooldown must be 7 days');
console.log(`actions pinned: ${uses} action reference(s) pinned to SHAs; dependabot cooldown 7 days`);
