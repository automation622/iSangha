# UI/UX audit harness

Automated phone-viewport audit of every iSangha route. No new deps:
uses `playwright-core` already in the repo and the local Chromium
headless shell.

## Run

```bash
# 1. Fresh web export (once per build)
cd apps/mobile && npx expo export --platform web --output-dir ~/workspace/isangha-web-audit

# 2. Audit all routes at 390x844 + 360x740
cd ~/workspace/isangha-review
pnpm ui:audit
```

Output: `scripts/ui-audit/report/report.md`, `report.json`, and
`screenshots/<viewport>_<route>.png`. Exit code 1 if any route fails
(error-severity issue); pass `--no-fail` to always exit 0.

## Options

```bash
node scripts/ui-audit/run.mjs \
  --export-dir ../isangha-web-audit \   # static export to serve (default)
  --base http://127.0.0.1:8081 \        # or audit a running server instead
  --routes /home,/feeds,/coach \        # subset
  --viewports 390x844 \                 # subset (default 390x844,360x740)
  --out scripts/ui-audit/report \
  --no-screenshots --no-fail
```

Routes are enumerated from `apps/mobile/app` (route groups stripped,
dynamic segments filled with seed samples: rooms/r1, feeds/f1, chat/c1,
courses/7-day-meditation, practices/breath-basics, practitioners/pr-priya).
Onboarding routes run pre-login; the harness then logs in via the Google
mock and audits the rest authenticated.

## Checks

| Check | Severity | What it catches |
|---|---|---|
| page-error / console-error | error | JS crashes, React errors |
| empty-screen / unmatched-route | error | blank or broken routes |
| horizontal-overflow | error | document wider than viewport |
| viewport-clipped | error | elements cut off left/right (h-scroll rails excluded) |
| interactive-overlap | error | tappables covering each other >25% |
| broken-image | error | `img` with naturalWidth 0 |
| touch-target | warn | interactive element < 44pt |
| text-clipping | warn | text scroll size exceeds clipped box |
| pill-spacing | warn | chip-row gap/height/pitch variance > 4px |
| under-tabbar-composer | warn | tappable trapped under bottom chrome at max scroll |
| request-failed | warn | failed asset requests |

Web audit approximates native: it catches layout/spacing/error classes,
not native feel, Skia, or haptics. Device test still decides those.
