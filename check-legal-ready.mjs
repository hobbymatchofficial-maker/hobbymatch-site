// Run before publishing the legal pages. Fails while any page still has a
// DRAFT marker or a [[PLACEHOLDER]], and lists them.
//   node check-legal-ready.mjs
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('.', import.meta.url);
const files = [...readdirSync(root).filter((f) => f.endsWith('.html')), 'sitemap.xml'];
let problems = 0;
for (const f of files) {
  const s = readFileSync(new URL(f, root), 'utf8');
  const lines = s.split('\n');
  lines.forEach((line, i) => {
    if (/DRAFT — requires solicitor review/.test(line)) { problems++; console.log(`${f}:${i + 1}  DRAFT marker (remove after solicitor review)`); }
    for (const m of line.matchAll(/\[\[[^\]]+\]\]/g)) { problems++; console.log(`${f}:${i + 1}  ${m[0]}`); }
  });
}
if (problems) {
  console.log(`\nNOT READY: ${problems} item(s) to resolve before publishing.`);
  process.exit(1);
}
console.log('Ready: no DRAFT markers or placeholders left.');
