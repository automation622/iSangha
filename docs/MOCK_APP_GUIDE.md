# Mock app guide (view in browser first)

This build is **fully client-mocked** for design and journey testing. **No Figma edits** — the runnable app is the source of truth for now. iOS builds come after sign-off on this experience.

## Open the app

```bash
pnpm install
pnpm dev:mobile
```

Open the URL printed in the terminal (default **http://127.0.0.1:43921**).

## First-run journey (default)

1. **Splash** → **Intro** carousel (3 slides)
2. **Login** or **Sign up** → optional **Verify** (mock OTP `123456`)
3. **Soul Sync** — 5 questions; answer **≥3** to unlock rooms
4. **Home** tab hub + **Rooms · Feeds · Account**

Progress is saved in **AsyncStorage** (refresh-safe on web).

## Tester shortcuts (Settings)

| Control | Effect |
|---------|--------|
| **Load sample sangha data** | Fills karma, practice streak, ledger (polished Home/Account) |
| **Reset to splash** | Clears mock session → full onboarding again |
| **Appearance** | Light / dark / system |

## What is mocked

| Area | Behavior |
|------|----------|
| Auth | No API; social buttons advance instantly |
| Soul Sync | Local chip answers; room gate at 3/5 |
| Rooms / call | Mock LiveKit UI; end call → karma feedback |
| Karma | Local rules (pending feedback, same-rating block) |
| Feeds | Seed posts; create/comment are local stubs |
| Notifications | Switches are UI-only |

## Screen map

See `design/SPEC.md` for product intent. Implemented routes live under `apps/mobile/app/`.

## Next step (after your review)

When UX is approved, wire **EAS iOS preview** builds — still against mock data until API phase.