// Structural checks for the legal pages and footers. Safe to run any time:
//   node validate-legal-pages.mjs
// (Whether the pages are ready to publish is a separate check:
//  node check-legal-ready.mjs)
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`./${f}`, import.meta.url), 'utf8');
const redirects = read('_redirects');
const headers = read('_headers');
const sitemap = read('sitemap.xml');

for (const [route, file] of [['/terms', '/terms.html'], ['/community-guidelines', '/community-guidelines.html'], ['/privacy', '/privacy.html']]) {
  assert.match(redirects, new RegExp(`^${route}\\s+${file.replace('.', '\\.')}\\s+200$`, 'm'), `${route} must rewrite to ${file}`);
  for (const r of [route, file]) {
    assert.match(headers, new RegExp(`^${r.replace('.', '\\.')}\\n  Content-Security-Policy: default-src 'self'`, 'm'), `${r} needs its CSP`);
  }
  assert.ok(sitemap.includes(`https://hobbymatch.fit${route}</loc>`), `${route} in sitemap`);
}
console.log('PASS /terms, /community-guidelines and /privacy have rewrites, CSP and sitemap entries');

const pages = readdirSync(new URL('.', import.meta.url)).filter((f) => f.endsWith('.html'));
const withFooter = pages.filter((f) => read(f).includes('<footer'));
assert.ok(withFooter.length >= 7, 'expected footers on the public pages');
for (const f of withFooter) {
  const footer = read(f).split('<footer')[1];
  for (const needle of ['href="/terms"', 'href="/community-guidelines"', 'href="/privacy"', 'href="/support"', 'mailto:support@hobbymatch.fit', 'Hobbymatch Ltd', 'company number', 'Registered office']) {
    assert.ok(footer.includes(needle), `${f} footer is missing ${needle}`);
  }
}
console.log(`PASS every footer (${withFooter.length} pages) links terms, guidelines, privacy, support and shows company details`);

for (const f of ['terms.html', 'community-guidelines.html', 'privacy.html']) {
  const s = read(f);
  assert.match(s, /18 (?:or|and) over/, `${f} says 18+`);
  if (f !== 'privacy.html') assert.match(s, /999/, `${f} mentions 999`);
}
const priv = read('privacy.html');
for (const needle of ['ico.org.uk', 'date of birth', 'International transfers', 'lawful basis', 'Ticketmaster', 'Netlify', 'Cloudflare', 'group session', 'not end-to-end encrypted', 'Cookies']) {
  assert.ok(priv.toLowerCase().includes(needle.toLowerCase()), `privacy policy covers ${needle}`);
}
console.log('PASS legal pages say 18+ and 999; privacy policy covers the required topics');

for (const f of pages) assert.doesNotMatch(read(f), /\b13\+|aged 13|13 and over|13 or over/i, `${f} still mentions 13+`);
console.log('PASS no page mentions 13+');
