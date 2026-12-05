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
if (problems) {
  console.log(`\nOUT OF SCOPE: ${problems} line(s) describe features that are off in the restricted launch.`);
  process.exit(1);
}
console.log('Launch scope OK: public pages describe only the restricted-launch features.');
