# Visual polish pass (Calm / Headspace bar)

## What changed

### Demo data (`lib/demoSeed.ts`)
- Onboarding + Soul Sync pre-complete for instant Home preview.
- Achievement **4.2** (peer ratings on u1), karma ledger **340**, practice **3/7**, **5-day** streak, badges from activity counts.

### Brand & layout
- **Navy / rainbow gradients** via `expo-linear-gradient` (`BrandGradient`, `CardArtHeader` with mini SVG illustrations).
- **Logo** from `assets/icon.png` on Home and Account heroes.
- **Room / feed / practice** cards use category gradient headers.
- **SOS** — navy gradient ring, heart icon, soft error surface (not a flat red blob).
- **Tab bar** — Ionicons + spring marker + elevation.

### Home
- Full-width navy hero: score, karma ring (340), practice **3/7**, streak flame.
- Practice and room cards with gradient art headers.
- Primary / secondary CTAs.

### Screens polished
- Rooms, Feeds, Account heroes and card chrome aligned with Home.

### Fixes
- Karma feedback celebration fires on first final submit (`submitKarma` returns `sessionComplete`).
- Progress ring center labels on hero use white text (`centerOnPrimary`).

## Artifacts (v2)

| File | Notes |
|------|--------|
| `*-light-v2.png` / `*-dark-v2.png` | All main tabs + karma insights + settings |
| `compare-rooms.png` | Figma reference vs app Rooms |
| `recording-breathing-orb.mp4` | ~14s, practice session |
| `recording-karma-celebration.mp4` | ~17s, mock call → feedback → overlay |

Reference frame: `design/screens/figma-rooms-reference.png`

## Known gaps
- Additional Figma frames for Karma / Feeds / Account were not in repo; only Rooms reference PNG.
- Web Reanimated dev toast may still appear (`transform-origin`).
- SOS FAB can overlap bottom CTAs on small viewports — consider higher tab bar inset.