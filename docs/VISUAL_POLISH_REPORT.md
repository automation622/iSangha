# Visual polish pass (Calm / Headspace bar)

## What changed

### Demo data (`lib/demoSeed.ts`)
- Onboarding + Soul Sync pre-complete for instant Home preview.
- Achievement **4.2**, karma **340**, practice **3/7**, **5-day** streak.

### Brand & layout
- Navy / rainbow gradients (`BrandGradient`, `CardArtHeader`).
- SOS in the **header row** on tab screens (no overlap with hero or bottom CTAs).
- Tab bar Ionicons + spring marker.

### Home (v3 fixes)
- `ProgressRing` **`onDark`**: white strokes and labels on navy (incl. RN Web `WebkitTextFillColor`).
- Hero streak count uses white text on navy.
- Balanced **Start practice** / **Browse courses** row (`flex: 1`, `minHeight: 52`).

### Figma alignment
- Rooms title/subtitle match board framing.
- Feeds subtitle + balanced bottom CTAs.
- Account hero ring uses `onDark`.
- Reference exports in `design/screens/` (MCP; tarball not on VM — see `design/screens/README.md`).

### Reanimated (web)
- `transformOrigin: 'center center'` on scale animations; LogBox ignore for remaining dev-only transform-origin warnings.

## Artifacts (v3, ≤10 images)

| File | Notes |
|------|--------|
| `/opt/cursor/artifacts/home-light-v3.png` | Hero rings, header SOS, CTAs |
| `/opt/cursor/artifacts/home-dark-v3.png` | Dark theme home |
| `/opt/cursor/artifacts/tabs-light-v3-grid.png` | Home · Rooms · Feeds · Account |
| `/opt/cursor/artifacts/tabs-dark-v3-grid.png` | Same, dark |
| `/opt/cursor/artifacts/figma-vs-app-v3-grid.png` | Figma vs app (Rooms, Feeds, Account) |

Capture: `node scripts/capture-web-screens.mjs` (needs `playwright` + Expo on **43921**).

## Known gaps
- Full `uploads/isangha-design.tar.gz` (78 frames) was not on this VM; export more phone frames from Figma when the archive is available.
- `figma-feeds-final.png` / `figma-account-final.png` are full artboards — comparison grid scales them for overview only.