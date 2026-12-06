# Live-route evidence (EXT-7, EXT-11)

Status: **no live evidence has been collected.** This milestone ran in an isolated environment and did not contact
`hobbymatch.fit` or Netlify. Everything below is `EXTERNAL_VERIFICATION_PENDING`.
Technical release **NO-GO**; legal readiness **UNASSESSED**; HM-GC-0001 **ON HOLD**.

## What exists

- `check-live-routes.mjs`: read-only GETs against a host; `node check-live-routes.mjs https://hobbymatch.fit` prints
  ok/FAIL per check and a JSON line to paste below. `--self-test` runs it against a good and a bad local server (19
  checks; the bad server fails 9 of them) and runs in the publication gate, so the checker itself cannot rot.
- Pre-live checks that already run in CI: `validate-turnstile.mjs` (page, CSP in `_headers`, AASA and assetlinks files),
  `validate-app-links.mjs` (AASA paths = app's paths), `check-actions-pinned.mjs` (supply chain).

## Checks the live run covers

| ID | Check | Why |
|---|---|---|
| turnstile-200, -csp-present, -csp-frames-cloudflare, -no-store, -nosniff | `/turnstile` served with CSP allowing Cloudflare, not cached | EXT-7: authentication rollout |
| turnstile-no-secret-word | no "secret" text on the page | a human must still confirm the key shown is the public **site** key |
| aasa-200-no-redirect, aasa-json-type, aasa-parses | AASA at `/.well-known/apple-app-site-association` | EXT-11: iOS links |
| aasa-app-id-shape | `TEAMID.bundle.id` shape | the **real** team id and bundle id must be compared by a human with the App Store record |
| aasa-paths-exact | `/l/* /s/* /e/* /v/* /reset-password /reset-password/*` | B9 |
| assetlinks-200, assetlinks-package | Android association | B9 |
| route-home, -privacy, -terms, -community-guidelines, -reset-password | status 200 or redirect | B2: `terms` is absent from `main` today |
| privacy-no-placeholders | no `[[PLACEHOLDER]]` or DRAFT in `/privacy` | EXT-21: 22 placeholders exist on the feature branch |

**Order matters:** per the roadmap, site #14 (AASA with `/e/*`, `/v/*`) must not reach `main` until an app build that
handles `/e/` and `/v/` is in users' hands (see M3 notes), or iPhones open an older app and drop the link.

## Run record (owner fills in; paste the script's output)

| Date (UTC) | Host | Commit deployed | Run by | Passed | Failed IDs | Notes |
|---|---|---|---|---|---|---|
|  |  |  |  |  |  |  |

Also record by hand: the Netlify deploy id and commit; `curl -sI https://hobbymatch.fit/turnstile` headers; the
AASA body; a physical-device link test (EXT-4).
