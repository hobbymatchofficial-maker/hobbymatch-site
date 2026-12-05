# Compliance changes: 18+ only and legal pages (December 2026)

The website work is split into two PRs:

- **PR 1, `compliance/18-plus-urgent-copy`** (small, urgent, safe to publish now). Changes 13+ to 18+ in the FAQ and FAQ structured data on `index.html` and `home.html`, and in privacy policy §9 ("only for adults aged 18 and over; we do not knowingly collect personal information from anyone under 18"). The last-updated date moves to 5 December 2026. Nothing else changes.
- **PR 2, `compliance/18-plus-legal-pages`** (this branch, stacked on PR 1). **DRAFT: do not merge or deploy until a solicitor has reviewed it and every placeholder is filled in.** Once merged, the placeholders show on the live site, including in every page footer.

## PR 2 changes

| File | Change |
|---|---|
| `terms.html` (new, `/terms`) | Terms of Service, based on the app's real features: 18+ and date-of-birth check; account rules; conduct; content licence; meeting in person (we don't organise or vet; call 999); reporting, moderation, appeals and complaints; third-party venues and events; ending accounts. Liability, governing law, paid features and the complaints procedure are left for the solicitor. |
| `community-guidelines.html` (new, `/community-guidelines`) | Covers: adults only; be real; be respectful; nothing illegal (CSAM, threats, self-harm, drugs and weapons, fraud, intimate image abuse, IP); no spam or selling; meeting safely (999 / 101); how to report each kind of content and how to block; what we do; appeals; Samaritans and Childline. |
| `privacy.html` | Full rewrite: who we are and ICO registration; adults only; what we collect, including the **date of birth** (stored server-only, why, who can see it — nobody but the server — and deleted with the account); a lawful basis for each purpose; **1:1 meet-up messages and group session chats** (who sees them, not end-to-end encrypted, staff review only on reports or safety/legal need, deleted with the account); location; error reports and usage statistics (unchanged facts); every service provider and what it receives. That includes exactly what goes to Anthropic for recommendations (name, age or age range, area and postcode, interests, preferences) and an accurate description of **Ticketmaster/OpenActive** (we send only a ~50 km area centre, never user data), **Netlify** (site hosting and logs) and **Cloudflare** (Turnstile and EU backups). Also covers international transfers; retention (30-day deletion, 14-day backups, 90-day error reports, ~13-month usage statistics); rights; complaints to us and to the **ICO** (ico.org.uk, 0303 123 1113); cookies; security; changes. |
| Footers on `index.html`, `home.html`, `business.html`, `privacy.html`, `support.html` and the two new pages | Links to Terms and Community guidelines, plus "Hobbymatch Ltd. Registered in England and Wales, company number 17224925. Registered office: 6 Red Lodge, Theobald Street, Borehamwood, WD6 4SJ, UK." support@hobbymatch.fit is shown. |
| `support.html` | The "Report someone" section now explains reporting messages (press and hold), other content and meet-up incidents, mentions 999, and links the guidelines and terms. |
| `_redirects`, `_headers`, `sitemap.xml` | Adds `/terms` and `/community-guidelines` rewrites, the same CSP as the other pages, and sitemap entries. |
| `assets/site.css` | Adds `.footer-company` so the company line wraps under the simple footer. |
| `validate-legal-pages.mjs` (new) | Structural checks: rewrites, CSP and sitemap for the legal pages; every footer has the links and company details; 18+ and 999 wording; the privacy policy covers the required topics; no page mentions 13+. Passes. `validate-turnstile.mjs` still passes. |
| `check-legal-ready.mjs` (new) | Run before publishing. It fails, listing file and line, while any DRAFT marker or double-bracket placeholder remains. |

Every legal page starts with the comment `DRAFT — requires solicitor review before publishing`.

## Restricted 18+ launch amendment (6 December 2026)

Following the revised strategy (HM-GC-0009), the app launches with its social
features switched off. The pages now say so:
- **Privacy policy §5** states that meet-ups, messages, group sessions and chats, follows, other people's profiles, Tonight, leagues and the community feed are currently off, and that sessions are private. It says how earlier meet-ups and messages are kept (for safety reports and legal requests) and deleted (with the sender's account), and that the policy will be updated before any of these features return. §3 points to §5.
- **Terms §2** lists what is currently available and what is switched off.
- **Community guidelines** add a short "Right now…" note.

## General Counsel review of PR #17 (5 December 2026)

- **Marketing and metadata now match the restricted launch.** `index.html`/`home.html`: new title, description, Open Graph and Twitter tags, hero and tagline ("Find a hobby near you, and keep it going"); the "Meet people" and "Start your own league" sections are removed (they are in git history, before commit abefe11, for when those features return); the progress section describes private logging; the FAQ and its structured data no longer mention joining sessions, following or leagues. `business.html` no longer promises "who's going" or followers. `support.html` explains that only events and venues have a Report link while the social features are off. The social card is now `assets/img/og-2026-12.jpg` (the hero photo), because `og.jpg` has the old tagline in the image. `invite.html` (the league invite landing page) is kept but not linked.
- **Privacy §9 transfers** now says that information sent to providers leaves the UK; that the EEA-hosted services (Supabase and Upstash in Ireland, Railway in the Netherlands, Cloudflare backups in the EU) are covered by the UK's adequacy regulations for the EEA; and that a provider or its subcontractors may access or keep information outside its hosting region. Railway and Upstash stay listed in §8. The safeguards placeholder remains until the supplier assessment (in the private app repo, `docs/legal/`) is done.
- **Privacy §8** says other users can't see your profile or logged sessions while the social features are off.
- **Proposed operational values** (GC recommendations) are written *inside* the placeholders, marked "pending founder approval", so the pages still fail the readiness check until they are approved and the matching processes exist. Privacy §10 adds the exceptions for legal claims, active investigations, safeguarding and statutory preservation.
- **Publication gate**: see below.

## Cookies

The site sets no cookies of its own and has no analytics or advertising
scripts. The only third-party script is Cloudflare Turnstile on `/turnstile`
(used by the app's sign-up and sign-in bot check), which may store strictly
necessary data. No cookie banner is needed for strictly necessary storage
under PECR, but have the solicitor confirm. The privacy policy has a short
Cookies section saying this.

## Placeholders (fill in before publishing)

| Placeholder | Where | What |
|---|---|---|
| ~~`[[COMPANY_NUMBER]]`~~ | footers, privacy, terms | **Filled: 17224925** |
| ~~`[[REGISTERED_OFFICE]]`~~ | footers, privacy, terms | **Filled: 6 Red Lodge, Theobald Street, Borehamwood, WD6 4SJ, UK** |
| ~~`[[COMPANY_JURISDICTION]]`~~ | footers, privacy, terms | **Filled: England and Wales** |
| ~~`[[ICO_REG_NUMBER]]`~~ | privacy | **Filled: ZC233076** |
| `[[PUBLISH_DATE]]` | privacy, terms, guidelines | Date the reviewed versions go live |
| `[[PUBLISH_DATE_ISO]]` | sitemap.xml | Same date as YYYY-MM-DD |
| ~~`[[RAILWAY_REGION]]`~~ | privacy | **Filled: EU, europe-west4-drams3a (Netherlands)**. Railway is therefore no longer listed as a possible non-UK transfer |
| ~~`[[UPSTASH_REGION]]`~~ | privacy | **Filled: EU, eu-west-1 (Ireland)**. Upstash is no longer listed as a possible non-UK transfer |
| `[[TRANSFER_SAFEGUARDS: …]]` | privacy §9 | The legal mechanism for each provider outside the UK/EEA, and onward transfers by EEA-hosted providers. Needs the supplier assessment |
| `[[MODERATION_RETENTION_PERIOD: …]]` | privacy §10 | Proposed: 12 months after the case is closed. Pending founder approval and a deletion control |
| `[[UNDER_18_RETENTION_PERIOD: …]]` | privacy §10 | Proposed: deleted after a 30-day correction or appeal period. Pending founder approval and a deletion job (none exists yet) |
| `[[SUPPORT_EMAIL_RETENTION_PERIOD: …]]` | privacy §10 | Proposed: 12 months after resolution. Pending founder approval and a mailbox deletion process |
| `[[REPORT_REVIEW_TARGET: …]]` | terms §8, guidelines | Proposed: 48 hours for routine reports; urgent safeguarding on discovery. Pending founder approval and a staffed review process |
| `[[APPEAL_WINDOW: …]]` | terms §8, guidelines | Proposed: 30 calendar days from notification, with reasonable exceptions. Pending founder approval |
| `[[SOLICITOR: …]]` | privacy §4, terms §8, §10, §12, §14 | Lawful basis for the age check; complaints procedure (Online Safety Act); paid features; limitation of liability; governing law |

`[[CONTACT_EMAIL]]` isn't used: support@hobbymatch.fit is used everywhere, as agreed.

## Publication gate

- `netlify.toml` makes every Netlify build (production, branch deploys and deploy previews) run `check-legal-ready.mjs`, `check-launch-scope.mjs`, `validate-legal-pages.mjs` and `validate-turnstile.mjs`. If one fails, nothing is published. It sets the publish directory to the repository root: confirm that matches the Netlify site before merging.
- `check-launch-scope.mjs` (new) fails if the homepage, business or support page mentions a switched-off feature (leagues, meeting people, following, cheers or comments, joining sessions, Tonight, messaging), unless the line says it is switched off. Update its list when a feature returns.
- `.github/workflows/publication-gate.yml` runs the same checks on every pull request and on pushes to `main` (checkout pinned to a commit SHA).
- The gate only protects what it is attached to. The owner still needs to: make "Publication gate / checks" a required status check on `main`; check in Netlify which branch is production and whether branch deploys and deploy previews are on (until this file is merged, a preview of PR #17 could be public); and decide about GitHub Pages, which also publishes `main` and ignores `netlify.toml` (turn it off if Netlify is the real host).
- This branch fails the gate on purpose (22 items) until a solicitor has reviewed it and the placeholders are filled.

## Owner checklist

- [ ] Merge and deploy PR 1 now.
- [ ] Have a solicitor review `terms.html`, `community-guidelines.html` and `privacy.html`.
- [ ] Fill in every placeholder, remove the DRAFT comments, and run:
  ```bash
  node check-legal-ready.mjs
  ```
  It must print "Ready".
- [ ] Then merge and deploy PR 2, **before** releasing the app build that links to `/terms` and `/community-guidelines`.
