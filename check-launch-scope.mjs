// Restricted 18+ launch: the public pages must describe only what the app does
// now (discovery, venues and venue onboarding, private sessions, progress,
// goals and challenges). Fails if a marketing page or its metadata promises a
// feature that is switched off. Update DEFERRED when a feature comes back.
//   node check-launch-scope.mjs
import { readFileSync } from 'node:fs';

const root = new URL('.', import.meta.url);
// invite.html is the deferred league invite landing page, kept for when
// leagues return; it is not linked from any page.
const pages = ['index.html', 'home.html', 'business.html', 'support.html'];
const DEFERRED = [
  [/\bleagues?\b/i, 'leagues'],
  [/\bmeet (people|new people|up)\b|\bmeet-ups?\b(?![^<]*switched off)/i, 'meeting people / meet-ups'],
  [/people to do it with|people to enjoy/i, 'finding people (old tagline)'],
  [/\bfollow(ers?|ing)?\b(?! the link)/i, 'following'],
  [/\bcheer(ed|s)?\b/i, 'community feed (cheers)'],
  [/\bcomments?\b/i, 'community feed (comments)'],
  [/\bI'm going\b|\bwho's going\b|\d+ going\b/i, 'joining sessions'],
  [/\btonight\b/i, 'Tonight'],
  [/\b(direct )?messages?\b|\bchat\b/i, 'messaging'],
];
// Text that says a feature is switched off is allowed.
const OFF = /switched off|currently off|are on, you can/i;

let problems = 0;
for (const f of pages) {
  readFileSync(new URL(f, root), 'utf8').split('\n').forEach((line, i) => {
    if (OFF.test(line)) return;
    for (const [re, what] of DEFERRED) {
      if (re.test(line)) { problems++; console.log(`${f}:${i + 1}  mentions ${what}: ${line.trim().slice(0, 120)}`); }
    }
  });
}
// FD-03: the founder-approved onboarding sentence, EXACTLY, and nothing paraphrased.
//  - on the two consumer pages it must appear in the meta description, og:description,
//    twitter:description and the hero text (all four, so none drifts);
//  - on EVERY html page, the superseded "four questions" / "90 seconds" claims and the withdrawn
//    "A quick start." wording must be gone, and any line that talks about telling us about your
//    interests must carry the approved sentence verbatim (no self-authored variants).
// New wording belongs with the founder (FOUNDER_DECISION_REQUIRED), not in this check.
import { readdirSync } from 'node:fs';
const FD03 = "Tell us a little about your interests and discover hobbies you'll love.";
const STALE = /four (quick )?questions|4 quick questions|about 90 seconds|a quick start\./i;
const VARIANT = /tell us (a little )?about your interests/i;
const html = readdirSync(root).filter(f => f.endsWith('.html')).sort();
for (const f of ['index.html', 'home.html']) {
  const lines = readFileSync(new URL(f, root), 'utf8').split('\n');
  for (const [label, re] of [['meta description', /name="description"/], ['og:description', /property="og:description"/], ['twitter:description', /name="twitter:description"/], ['hero text', /class="hero-sub"/]]) {
    const line = lines.find(l => re.test(l));
    if (!line || !line.includes(FD03)) { problems++; console.log(`${f}  FD-03 sentence missing from ${label} (exact text required)`); }
  }
}
for (const f of html) {
  readFileSync(new URL(f, root), 'utf8').split('\n').forEach((line, i) => {
    if (STALE.test(line)) { problems++; console.log(`${f}:${i + 1}  superseded or unapproved onboarding claim: ${line.trim().slice(0, 120)}`); }
    if (VARIANT.test(line) && !line.includes(FD03)) { problems++; console.log(`${f}:${i + 1}  onboarding sentence is not the approved FD-03 text: ${line.trim().slice(0, 120)}`); }
  });
}
if (problems) {
  console.log(`\nOUT OF SCOPE: ${problems} line(s) describe features that are off in the restricted launch.`);
  process.exit(1);
}
console.log('Launch scope OK: public pages describe only the restricted-launch features.');
