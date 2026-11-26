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
| Cards | Plain rows | `sharedTransitionTag` on Home / list → detail navigation (native) |
| Call | Instant | Join/leave feedback via mock call screen + route transition |

## Visual

- **Cards:** `ContentCard` with elevation, 20px radius, hairline borders (Figma-aligned navy palette).
- **Header:** Blur/glass header on native; flat on web fallback.
- **Dark mode:** `colorDark` tokens; toggle in Settings (system/light/dark).
- **Typography:** Barlow rhythm via tokenized sizes + dynamic type multiplier ≤1.35 on titles.
- **Touch targets:** Minimum 48pt on tabs, SOS FAB, list rows.
- **Empty states:** `EmptyState` on My Rooms and related flows.

## Home tab

- Achievement score card (peer average, 7d).
- Today’s practice with ring progress.
- Upcoming rooms with shared-transition tags.
- Karma balance + streak flame.
- Shortcuts to Practices and Courses.

## Brand

Primary `#305DC7`, surfaces `#F7FBFF` / dark `#0D1218`, unchanged from Figma Components frame.

## Screenshots & recordings

Captured after AI removal + Metro fix (light and dark):

| Artifact | Screen |
|----------|--------|
| `/opt/cursor/artifacts/home-light.png` | Home (light) |
| `/opt/cursor/artifacts/home-dark.png` | Home (dark) |
| `/opt/cursor/artifacts/rooms-light.png` | Rooms tab (light) |
| `/opt/cursor/artifacts/rooms-dark.png` | Rooms tab (dark) |
| `/opt/cursor/artifacts/feeds-light.png` | Feeds (light) |
| `/opt/cursor/artifacts/feeds-dark.png` | Feeds (dark) |
| `/opt/cursor/artifacts/account-light.png` | Account (light) |
| `/opt/cursor/artifacts/account-dark.png` | Account (dark) |
| `/opt/cursor/artifacts/settings-dark.png` | Settings theme (dark) |
| `/opt/cursor/artifacts/practices-light.png` | Practices list |
| `/opt/cursor/artifacts/soul-sync-light.png` | Soul Sync |
| `/opt/cursor/artifacts/recording-tab-spring.mp4` | Tab bar spring (web recording) |
| `/opt/cursor/artifacts/figma-rooms-reference-before.png` | Figma reference (baseline) |

**Before baseline:** Flat lists, static buttons, no Home tab, light-only colors (initial MVP).

**After:** Motion, Home hub, dark mode, SOS sheet, practices/courses flows — verify on web `:43921` or Expo Go.