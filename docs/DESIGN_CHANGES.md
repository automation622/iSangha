# Design changes (before → after)

## Motion

| Area | Before | After |
|------|--------|--------|
| Lists | Static mount | Staggered `FadeInDown` entries (disabled when Reduce Motion on) |
| Tabs | Instant swap | Spring-width selection marker + haptics |
| Buttons | Opacity only | Scale spring press + haptic light/medium |
| Practice focus | Static copy | Breathing orb animation (4-7-8 timing) |
| Karma complete | Silent | Celebration overlay + success haptic |
| Streak | Text only | Animated flame badge |
| Progress | Bars absent | SVG progress rings (practice, course, karma) |
| Sheets | Basic modal | Spring slide-up SOS sheet |
| Pull | None | Native refresh on tab `Screen` scroll views |

## Visual

- **Cards:** `ContentCard` with elevation, 20px radius, hairline borders (Figma-aligned navy palette).
- **Header:** Blur/glass header on native; flat on web fallback.
- **Dark mode:** `colorDark` tokens; toggle in Settings (system/light/dark).
- **Typography:** Barlow rhythm via tokenized sizes + dynamic type multiplier ≤1.35 on titles.
- **Touch targets:** Minimum 48pt on tabs, SOS FAB, list rows.

## Home tab (new)

- Achievement score card (peer average, 7d).
- **Daily mood check-in** (1-tap + optional note; crisis text opens SOS).
- **AI guide card** → `/guide` chat.
- Today’s practice with ring progress.
- Upcoming rooms with shared-transition tags.
- Karma balance + streak flame.

## Phase 2 AI surfaces (no Figma frame — documented here)

| Surface | Change |
|---------|--------|
| Soul Sync | Room match % + explanation when profile ≥60% |
| Karma | Coach nudge + growth tips; weekly digest card |
| Feeds | AI compose + moderation hold state |
| Practice session | Personalized script block |
| Course lesson | Summary / Q&A / quiz tabs |
| Create room | AI title + schedule hint |
| Guide | New full-screen chat (`/guide`) |

## Brand

Primary `#305DC7`, surfaces `#F7FBFF` / dark `#0D1218`, unchanged from Figma Components frame.

## Screenshots & recordings

| Artifact | Role |
|----------|------|
| `/opt/cursor/artifacts/figma-rooms-reference-before.png` | Figma reference (Rooms main) |
| `/opt/cursor/artifacts/error-500.png` | Web preview blocked (Metro/pnpm hoist; see README) |

**Before baseline:** Flat lists, static buttons, no Home tab, light-only colors (initial MVP).

**After (implemented in code):** Motion, Home hub, dark mode toggle, SOS sheet, practices/courses flows — verify on iOS Simulator / Android via `pnpm dev:mobile`.

App screenshots (`home-light.png`, `home-dark.png`, etc.) pending once web/native preview runs clean in CI; typecheck and unit tests pass in repo.