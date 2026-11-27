# iSangha UI/UX Redesign Plan — "Calm Glass"

| | |
|---|---|
| **Status** | Approved for implementation — single source of truth |
| **Version** | 1.0 · 27 Nov 2026 |
| **Scope** | `apps/mobile` (Expo SDK 58, expo-router, RN 0.88 + react-native-web 0.21), `packages/ui`, `packages/design-tokens`, `design/design-tokens.json` |
| **Audience** | Composer coding agents implementing WP1–WP5 (§7), reviewers, QA |
| **Review target** | Web at `http://127.0.0.1:43921` (phone viewport 402×874 and desktop 1280×800). iOS build follows; every decision here must also hold on iOS. |

**How to read this document**

- **MUST** = required for acceptance. **SHOULD** = strongly recommended; skip only with a written reason in the PR. **MAY** = optional polish.
- Token names are written `like.this` (JSON path) or `colors.like` (TypeScript theme). Component names are `PascalCase` and live at the file paths given in §3.
- All copy in quotes is final UI copy. Use it verbatim unless a screen spec says otherwise.
- If this plan conflicts with `design/SPEC.md`, `docs/DESIGN_CHANGES.md` or `docs/VISUAL_POLISH_REPORT.md`, **this plan wins** for UI. Product rules (karma gating, Soul Sync minimum, etc.) still come from SPEC and `packages/shared`.

## Contents

0. [Why we are redesigning (audit)](#0-why-we-are-redesigning-audit)
1. [Design principles and style definition](#1-design-principles-and-style-definition)
2. [Design tokens](#2-design-tokens)
3. [Component library](#3-component-library)
4. [App shell](#4-app-shell)
5. [Screen-by-screen specification](#5-screen-by-screen-specification)
6. [Copy and tone guide](#6-copy-and-tone-guide)
7. [Implementation work packages](#7-implementation-work-packages)
8. [QA checklist](#8-qa-checklist)
- [Appendix A — Route map](#appendix-a--route-map)
- [Appendix B — Data contract](#appendix-b--data-contract-wp1)
- [Appendix C — Contrast verification](#appendix-c--contrast-verification)
- [Appendix D — Open product questions and chosen defaults](#appendix-d--open-product-questions-and-chosen-defaults)

---

## 0. Why we are redesigning (audit)

Findings come from reading every route and component and from light/dark screenshots at 390×844 and 1280×800.

| # | Problem | Evidence | Fixed by |
|---|---|---|---|
| A1 | **Dark mode is broken on primitives.** `packages/ui/src/theme.ts` reads only `designTokens.color` (light), and every primitive (`PrimaryButton`, `SecondaryButton`, `Chip`, `TextField`, `RatingSlider`, `BlockerCard`) imports those static colors. | Dark screenshots: white secondary buttons, white chips and inputs on near-black, white rating pills. | Themed primitives (§3), WP1 |
| A2 | **Screens import static light colors.** `rooms/[id]`, `rooms/waiting`, `rooms/call`, `karma/feedback` and `feeds/my` use `colors` from `@isangha/ui`. `rooms.tsx` imports static `fontSize`/`spacing`. | Karma feedback labels are nearly invisible in dark mode. | WP3/WP4 rewrites, plus a lint grep in §8 |
| A3 | **System dark mode never activates on device.** `app.json` sets `"userInterfaceStyle": "light"`. | — | §4.10, WP1 |
| A4 | **Stacked full-width primary buttons.** Rooms has three in a row (Create, Search, My rooms), Room detail has three (including "Back"), and Settings and Insights have two each. | The Rooms "My rooms" button is hidden under the tab bar. | One primary per region (P1), header actions |
| A5 | **The tab bar covers content and grows history.** `BottomTabBar` is rendered inside each `Screen`, uses `router.push` (each tab tap adds a history entry), and has only 72px of scroll clearance. | CTAs sit under the bar. | Real `Tabs` navigator plus floating glass bar and clearance formula (§4) |
| A6 | **Web stretches full width on desktop.** | At 1280px, cards are 1200px wide. | Centered phone frame (§4.2) |
| A7 | **Emoji and text glyphs used as art and icons.** Intro uses 🪷🤝✨, EmptyState 🌊, StreakFlame 🔥; Feeds uses "♥ Liked", "•" bullets and "Rate →". | — | SVG illustration system (§2.8, §3.12), Ionicons |
| A8 | **Home is a metrics dashboard.** The hero shows four numbers (score, karma ring, practice ring, streak) and no single next step. | — | "Today" focal hero (§5.3) |
| A9 | **Developer copy is visible in the UI.** "All data is mocked on-device", "Enter 123456 for the mock OTP", "LiveKit mock", "Stub for Atin review", "+1 min (demo)", "(earn-only v1)" and more. | 30+ strings; full list in §6.5. | Copy guide (§6) |
| A10 | **Empty, loading and error states are thin.** Most lists have no loading state, "Room not found" is plain text, and there is no `+not-found` route (Expo's black "Unmatched Route" page shows instead). | The contact sheet shows "Unmatched Route" for the practice session. | §3.12, §3.13, §5 per screen |
| A11 | **Type is too small and spacing is inconsistent.** Captions are 10px, body 14px and tab labels 10px; padding values are a mix of 4/6/8/12/16 with no rhythm. | — | Type scale (§2.2), spacing (§2.3) |
| A12 | **Soul Sync contradicts itself.** It shows "100% profile complete" next to "Step 1 of 5". The blocker's "Keep going" action calls `setStep(0)` and does nothing. Questions that allow several answers are single-select. | — | §5.2.6 |
| A13 | **Karma feedback defaults every dimension to 0**, so a user can submit all zeros by accident. Insights compares your self-rating with *how you rated others*, but labels the result as how peers see you. | `compareSelfVsOthers` in `packages/shared/src/karma.ts` | Null-default `RatingScale`, plus `peerComparison` in Appendix B |
| A14 | **Destructive actions have no confirmation.** "Log out" wipes the whole journey in one tap, and "Reset to splash" is unguarded. | — | `ConfirmSheet` (§3.15) |
| A15 | **The call screen has no SOS** and uses text buttons as call controls. | — | Immersive call (§5.4.5) |

---

## 1. Design principles and style definition

### 1.1 Principles

1. **One calm focal point per screen.** Every screen has exactly one hero element and at most one primary button per visible region. Secondary information recedes in size, weight and contrast. If two things compete, one becomes a row, chip or link.
2. **Glass is light, not decoration.** Translucency only communicates layering: background → content → chrome → overlays. Text always sits on a surface at least 56% opaque (dark) or 64% opaque (light), never directly on a busy gradient. Real blur is reserved for chrome (§2.6, the "blur budget").
3. **Gentle guidance, never pressure.** Gates explain *why* and offer the next step in the same place ("Finish Soul Sync to join rooms" with "Continue"). No guilt, no streak-loss alarms, no red except for safety and destructive actions.
4. **Safety is always one tap away.** The SOS chip sits in the same top-right position on every screen, including immersive call and practice screens. Crisis copy is short, direct and calm.
5. **People before metrics.** Avatars, names and hosts lead; numbers support. Stats appear as small tiles, never as the hero.
6. **Consistent rhythm.** One type scale, a 4pt grid, 20pt screen gutters, concentric radii and one card style. The app should feel crafted, not assembled.
7. **Accessible by default.** WCAG AA contrast, 44×44pt targets, Dynamic Type up to the caps in §2.2, Reduce Motion and Reduce Transparency honored, screen-reader labels on every control, visible keyboard focus on web.

### 1.2 Style definition — "Calm Glass"

The direction is the recommended **calm glass**, with four adjustments that keep it accessible and fast:

| Layer | What it is | Treatment |
|---|---|---|
| **L0 — Aurora field** | The full-screen background | Soft, low-saturation radial blobs on a pale periwinkle base (light) or deep ink base (dark). Static by default; a slow drift only on immersive screens. No imagery, no high-frequency detail. |
| **L1 — Content glass** | Cards, list groups, tiles, inputs | Translucent fill (`glassFill`, 64% white in light / 56% ink in dark), a 1px luminous rim (`glassBorder`), a 1px inner top highlight, a soft diffuse shadow (`e1`), and radius 24. **No live blur.** Over a low-frequency aurora, blur is visually identical to a fill and costs GPU time. |
| **L2 — Chrome glass** | Header (after scroll), floating tab bar, toasts, call control dock | Real backdrop blur (`blur.chrome`), `glassChrome` fill, `e2` shadow. |
| **L3 — Sheets and overlays** | Bottom sheets, SOS, confirmations | Heavier glass (`glassSheet`, `blur.sheet`) over a scrim (`scrim`). |
| **Immersive mode** | Live call, practice session, splash | Always-dark "night aurora" with a central brand-blue glow and white glass controls, independent of the light/dark setting. |

**Adjustments to pure glassmorphism, and why:**

1. **Blur budget.** At most 3 live blur surfaces per screen (header, tab bar, plus one overlay). Many `BlurView`s in a scrolling list are expensive on Android and web and add nothing over a gradient.
2. **Opacity floors.** Text-bearing surfaces never drop below 0.56–0.64 alpha, and every text token is verified against the *worst-case* raw aurora (Appendix C).
3. **Color comes from the aurora, not the UI.** Brand blue `#305DC7` is the only saturated interactive color. Status colors are used sparingly. Navy `#1A2B4A` appears in immersive and cover art.
4. **Solid fallbacks.** On Android, with Reduce Transparency, and in browsers without `backdrop-filter`, every glass level has a solid equivalent (§2.6).

**Supporting style decisions**

- **Type:** Barlow throughout. Large, airy titles; Light (300) weight for big numerals; sentence case everywhere. Uppercase only for overlines and the "LIVE" and "SOS" labels.
- **Icons:** Ionicons, outline by default and filled when active or selected.
- **Illustration:** abstract geometric SVG (orbs, rings, waves, petals, lines) in the brand palette. **Never emoji.**
- **Motion:** slow and breath-like for ambient elements, springy and fast for touch feedback. Everything has a Reduce Motion equivalent.

**iOS 26 Liquid Glass seam.** `GlassSurface` (§3.3) is the only component that knows how glass is rendered. In the iOS phase it can swap its iOS branch to `expo-glass-effect` (`GlassView`, `isLiquidGlassAvailable()`) without touching any screen. That requires `npx expo install expo-glass-effect`; do **not** add it in this redesign.

---

## 2. Design tokens

### 2.0 Token architecture

| File | Role | Change (WP1) |
|---|---|---|
| `design/design-tokens.json` | **Source of truth** for every value below | Rewrite to the structure in §2.0.1. Keep the legacy keys (`color`, `colorDark`, `font`, `fontSize`, `lineHeight`, `radius`, `spacing`, `shadow`) with the **remapped** values in §2.1.6 so untouched code keeps working until it is migrated. |
| `packages/design-tokens/src/index.ts` | Typed access to the JSON | Keep every existing export (`designTokens`, `darkColorTokens`, `DesignTokens`, `karmaDimensions`, `KarmaDimension`, `karmaDimensionLabels`). Add `karmaDimensionDescriptions` (§5.5.1). |
| `packages/ui/src/theme/*` | Builds the runtime `Theme` from the JSON | New folder (§3.1). Delete `packages/ui/src/theme.ts`; the folder's `index.ts` replaces it, so existing `../theme` imports keep resolving. |
| `apps/mobile/lib/theme.tsx` | App wrapper: persisted mode, re-exports `useTheme` | Rewrite (§3.1). Same storage key `isangha-theme-mode`. |

> **Resolution note.** The app resolves `@isangha/design-tokens`, `@isangha/shared` and `@isangha/ui` to their `src/` folders through the `paths` in `apps/mobile/tsconfig.json`; Expo Metro honors them (verified in the web bundle). **Do not remove those mappings.** The `dist/` builds are only used by `apps/server`.

#### 2.0.1 JSON shape (top-level keys)

```jsonc
{
  "meta": { "name": "iSangha Calm Glass", "version": "2.0.0" },
  "semantic":   { "light": { /* §2.1.1 */ }, "dark": { /* §2.1.1 */ } },
  "immersive":  { /* §2.1.3 */ },
  "aurora":     { "light": { "default": Aurora, "onboarding": Aurora },
                  "dark":  { "default": Aurora, "onboarding": Aurora },
                  "immersive": Aurora },                       // §2.1.2
  "avatar":     [["#5B84E6","#2A4FB0"], ...],                  // §2.1.4
  "cover":      { "dawn": ["#FFD9C2","#F5B8C9","#B9A8F0"], ... },// §2.1.5
  "categoryCover": { "Anxiety": "lavender", ..., "default": "night" },
  "typography": { "families": { "300": "Barlow_300Light", ... }, "variants": { ... } }, // §2.2
  "space": { "0": 0, "1": 4, ... }, "layout": { ... },         // §2.3
  "radius": { "xs": 6, ... },                                   // §2.4
  "elevation": { "light": { "e1": "..." }, "dark": { ... } },   // §2.5
  "blur": { "chrome": { "intensity": 50, "css": "...", "fallback": "glassChromeSolid" }, ... }, // §2.6
  "motion": { "duration": {}, "easing": {}, "spring": {}, "press": {}, "stagger": {}, "loop": {}, "breath": {} }, // §2.7
  // legacy (remapped values, §2.1.6):
  "color": {}, "colorDark": {}, "font": {}, "fontSize": {}, "lineHeight": {}, "spacing": {}, "shadow": {}
}
// Aurora = { "base": [top, bottom], "blobs": [{ "color": "#hex", "opacity": 0.7, "cx": 8, "cy": 0, "r": 70 }] }
```

Easings are stored as cubic-bezier arrays (`[0.2, 0, 0, 1]`) and converted to `Easing.bezier(...)` in `packages/ui/src/theme/tokens.ts`.

### 2.1 Color

#### 2.1.1 Semantic colors (`semantic.light` / `semantic.dark` → `theme.colors.*`)

All text tokens were contrast-checked against every surface they can sit on, **including raw aurora** (worst case). "Min contrast" below is the lowest ratio across those surfaces. Method and full results are in Appendix C.

**Backgrounds and glass**

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#F3F5FD` | `#0A0F1E` | Solid base: navigator background, web body, behind the aurora |
| `bgElevated` | `#FFFFFF` | `#141C32` | Solid surface where translucency is impossible |
| `glassFill` | `rgba(255,255,255,0.64)` | `rgba(30,40,68,0.56)` | Default card |
| `glassFillStrong` | `rgba(255,255,255,0.80)` | `rgba(34,45,76,0.78)` | Inputs, chips, emphasized cards, Android/no-blur card |
| `glassFillSubtle` | `rgba(255,255,255,0.42)` | `rgba(255,255,255,0.06)` | Nested surfaces, empty-state cards. Text on it: `text`, `textSecondary` or `textAccent` only, never `textTertiary` (either scheme) |
| `glassChrome` | `rgba(247,249,255,0.72)` | `rgba(14,20,38,0.70)` | Header and tab bar over blur |
| `glassChromeSolid` | `rgba(247,249,255,0.96)` | `rgba(14,20,38,0.96)` | Chrome fallback (no blur) |
| `glassSheet` | `rgba(250,251,255,0.84)` | `rgba(20,28,50,0.84)` | Bottom sheets over blur |
| `glassSheetSolid` | `#FAFBFF` | `#141C32` | Sheet fallback |
| `glassOverlayTint` | `rgba(247,249,255,0.45)` | `rgba(14,20,38,0.45)` | Tint layered on iOS `BlurView` so native blur matches the palette |
| `glassBorder` | `rgba(255,255,255,0.75)` | `rgba(255,255,255,0.10)` | 1px rim on every glass surface |
| `glassHighlight` | `rgba(255,255,255,0.90)` | `rgba(255,255,255,0.08)` | 1px inner top highlight (`inset 0 1px 0`) |
| `separator` | `rgba(18,26,44,0.08)` | `rgba(255,255,255,0.08)` | Hairlines inside groups |
| `controlTrack` | `rgba(18,26,44,0.10)` | `rgba(255,255,255,0.12)` | Segmented-control track, progress track, skeleton base, pressed row |
| `controlBorder` | `#6C768E` | `#6E7BA0` | Input, checkbox, radio and off-switch boundaries (≥3:1, WCAG 1.4.11) |
| `scrim` | `rgba(10,15,30,0.36)` | `rgba(0,0,0,0.56)` | Behind sheets and dialogs |

**Text**

| Token | Light | Dark | Min contrast (light/dark) | Use |
|---|---|---|---|---|
| `text` | `#121A2C` | `#EEF2FF` | 12.04 / 8.19 | Titles, body |
| `textSecondary` | `#434E66` | `#B7C1DA` | 5.78 / 5.08 | Supporting text, inactive tabs |
| `textTertiary` | `#535D76` | `#9CA7C4` | 4.56 / 4.52 | Meta, timestamps, placeholders, captions. Not on `glassFillSubtle` (3.81 in dark) |
| `textDisabled` | `#9AA3B8` | `#5D6884` | exempt | Disabled labels only |
| `textAccent` | `#2550B8` | `#9DB8FF` | 4.99 / 4.68 | Links, ghost buttons, selected labels |
| `textOnAccent` | `#FFFFFF` | `#FFFFFF` | 5.97 / 4.80 on `accent` | Labels on accent fills |
| `textInverse` | `#FFFFFF` | `#0A0F1E` | — | Rare inverted chips |

**Accent and interaction**

| Token | Light | Dark | Notes |
|---|---|---|---|
| `accent` | `#305DC7` | `#3D6BE0` | Brand blue. White text: 5.97 / 4.80 |
| `accentGradientTop` → `accentGradientBottom` | `#3B67D6` → `#2C56BE` | `#3D6BE0` → `#2F5BCB` | Primary button fill (vertical). White text ≥5.13 / ≥4.80 (the top stop is the worst case) |
| `accentPressedOverlay` | `rgba(0,0,0,0.10)` | `rgba(0,0,0,0.14)` | Overlay on pressed primary |
| `accentSoft` | `rgba(48,93,199,0.12)` | `rgba(125,160,255,0.16)` | Selected-chip fill, tab lens, icon tiles |
| `accentBorder` | `rgba(48,93,199,0.40)` | `rgba(157,184,255,0.40)` | Secondary-button border, lens rim |
| `accentDisabled` | `rgba(48,93,199,0.35)` | `rgba(61,107,224,0.35)` | Disabled primary fill |
| `focusRing` | `#305DC7` | `#8FB0FF` | 2px keyboard/input focus (≥4.14:1 light, ≥5.08:1 dark against any surface) |
| `live` / `liveText` | `#305DC7` / `#FFFFFF` | `#3D6BE0` / `#FFFFFF` | LIVE pill. **Red is not used for live.** |

**Status, safety and karma**

| Token | Light | Dark |
|---|---|---|
| `success` / `successSoft` | `#126B43` / `rgba(18,107,67,0.12)` | `#5BE0A2` / `rgba(91,224,162,0.14)` |
| `warning` / `warningSoft` | `#7F4E06` / `rgba(217,140,20,0.16)` | `#FFC56B` / `rgba(255,197,107,0.14)` |
| `danger` / `dangerSoft` | `#A61E30` / `rgba(200,40,63,0.10)` | `#FF9AA6` / `rgba(255,154,166,0.14)` |
| `dangerSolid` (+ gradient `#D23A50`→`#B8243A`) | `#C8283F` (white text 5.48) | `#C8283F` |
| `sos` (text/icon) | `#9F1C2E` (darker than `danger` so the 13px chip label clears 4.5:1 over raw aurora) | `#FFB3BD` |
| `sosFill` / `sosBorder` | `rgba(200,40,63,0.10)` / `rgba(200,40,63,0.32)` | `rgba(255,110,130,0.16)` / `rgba(255,154,166,0.40)` |
| `karmaPoints` / `karmaPointsSoft` | `#7A4F00` / `rgba(201,138,27,0.14)` | `#FFD27A` / `rgba(255,210,122,0.14)` |
| `karmaTrack` | `rgba(18,26,44,0.08)` | `rgba(255,255,255,0.10)` |
| `karmaSelf` (= expressive) | `#7B4FD6` | `#B79CFF` |
| `karmaPeers` (= understanding) | `#2F62D9` | `#7FA6FF` |
| `karmaUnderstanding` | `#2F62D9` | `#7FA6FF` |
| `karmaExpressive` | `#7B4FD6` | `#B79CFF` |
| `karmaParticipation` | `#0E8577` | `#4FD8C4` |
| `karmaEffort` | `#B0610A` | `#FFB466` |
| `karmaAwareness` | `#C23C7E` | `#FF8CC6` |

Dimension colors are for charts, rating fills and legends. They measure ≥3.99:1 against `glassFill` (non-text minimum is 3:1). Never use them for body text; labels next to them use `text`.

**Illustration palette** (used by §3.12 SVG art)

| Token | Light | Dark |
|---|---|---|
| `illustrationStroke` | `#2550B8` | `#9DB8FF` |
| `illustrationFillA` (accent) | `#305DC7` | `#3D6BE0` |
| `illustrationFillB` (lavender) | `#9B87F5` | `#B79CFF` |
| `illustrationFillC` (mist) | `#C9D8FF` | `#2B4BA8` |
| `illustrationGlow` | `#FFFFFF` | `#7FA6FF` |

#### 2.1.2 Aurora backgrounds (`aurora.*`)

Each background is rendered with `react-native-svg` at `viewBox="0 0 100 100"` and `preserveAspectRatio="none"`:

1. A full-size `<Rect>` filled with a vertical `<LinearGradient>` from `base[0]` (top) to `base[1]` (bottom).
2. One `<Circle cx cy r>` per blob, filled with a `<RadialGradient>` whose stops are `color` at `opacity` (offset 0), `color` at `opacity × 0.45` (offset 0.45) and `color` at 0 (offset 1).

Coordinates are in viewBox units (0–100). The non-uniform scale turns circles into soft ellipses, which is intended. Every gradient `id` MUST come from `React.useId()`: duplicate SVG ids across mounted screens break rendering on web.

| Variant | Base (top → bottom) | Blobs (`color` · `opacity` · `cx,cy` · `r`) |
|---|---|---|
| `light.default` | `#F6F7FE` → `#EEF1FC` | periwinkle `#BDCEFF` · 0.70 · 8,0 · 70 / lavender `#DED2FF` · 0.70 · 98,22 · 60 / sky `#C8E8FA` · 0.60 · 2,78 · 62 / rose `#FADCEE` · 0.50 · 92,98 · 55 |
| `light.onboarding` | `#F6F7FE` → `#EDEFFC` | periwinkle `#BDCEFF` · 0.75 · 85,5 · 70 / lavender `#DED2FF` · 0.75 · 10,30 · 65 / sky `#C8E8FA` · 0.60 · 95,70 · 55 / rose `#FADCEE` · 0.55 · 15,100 · 60 |
| `dark.default` | `#0B1122` → `#080C18` | blue `#2B4EB0` · 0.42 · 8,0 · 70 / violet `#543EA0` · 0.36 · 98,22 · 60 / teal `#105878` · 0.32 · 2,78 · 62 / navy `#1A2B4A` · 0.70 · 92,98 · 55 |
| `dark.onboarding` | `#0B1122` → `#080C18` | blue `#2B4EB0` · 0.48 · 85,5 · 70 / violet `#543EA0` · 0.40 · 10,30 · 65 / teal `#105878` · 0.32 · 95,70 · 55 / navy `#1A2B4A` · 0.70 · 15,100 · 60 |
| `immersive` (both schemes) | `#070B16` → `#0B1226` | glow `#305DC7` · 0.45 · 50,42 · 45 / violet `#6246BE` · 0.30 · 10,8 · 60 / teal `#146E8C` · 0.22 · 92,92 · 60 |

- **Desktop backdrop** (outside the phone frame, §4.2): the `default` variant of the current scheme with every `r × 1.25`.
- **Drift** (immersive only): animate the blob layer with `translateX` ±4% and `translateY` ±3% of the box on a 32s sine loop. Scale the layer to 1.08 so edges never show. It is disabled under Reduce Motion.

#### 2.1.3 Immersive palette (`immersive.*` → `theme.immersive.*`, scheme-independent)

| Token | Value | Notes |
|---|---|---|
| `bgTop` / `bgBottom` | `#070B16` / `#0B1226` | Matches the aurora base |
| `glass` | `rgba(255,255,255,0.10)` | Participant tiles, cards |
| `glassStrong` | `rgba(255,255,255,0.16)` | Control dock, sheets |
| `border` | `rgba(255,255,255,0.14)` | Rims |
| `text` | `#FFFFFF` | ≥6.47:1 on every immersive surface, including over the glow |
| `textSecondary` | `#D2DAEF` | ≥4.63:1 on every immersive surface |
| `textTertiary` | `#B6C0DA` | 5.59:1, **directly on the immersive background only**. Never on `glass` / `glassStrong` (4.22 / 3.56); use `textSecondary` there |
| `control` | `rgba(255,255,255,0.14)` | Round control buttons |
| `controlActive` / `controlActiveIcon` | `#FFFFFF` / `#0A0F1E` | Toggled-on control |
| `danger` | `#C8283F` | Leave button (white icon, 5.48:1) |
| `sosFill` / `sosBorder` / `sosText` | `rgba(255,110,130,0.18)` / `rgba(255,154,166,0.45)` / `#FFB3BD` | Immersive SOS chip (label 4.91:1 on its fill) |
| `speaking` | `#5BE0A2` | Active-speaker ring |
| `scrim` | `rgba(0,0,0,0.60)` | Behind immersive sheets |

#### 2.1.4 Avatar gradients (`avatar`)

Six gradients, assigned deterministically: `index = hash(name) % 6`, where `hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)`. Each runs top-left → bottom-right. Initials are white Barlow 600. White on the lighter stop measures ≥3.38:1 and on the darker stop ≥5.8:1. Initials are treated as decorative because the name is always rendered alongside.

`["#5B84E6","#2A4FB0"]`, `["#8C6DDF","#5A3DB8"]`, `["#2A9284","#156E64"]`, `["#C9782F","#9A5314"]`, `["#C9558A","#9C2F63"]`, `["#6A7FA6","#41557A"]`

#### 2.1.5 Cover art palettes (`cover`) and assignments

Each palette has three stops: a 135° `LinearGradient` (`start {0,0}` → `end {1,1}`). Motifs are drawn on top in white (§3.19).

| Variant | Stops | Default motif |
|---|---|---|
| `dawn` | `#FFD9C2` `#F5B8C9` `#B9A8F0` | petals |
| `dusk` | `#4C3E9E` `#7B5CC9` `#E39AC0` | rings |
| `ocean` | `#1F4FB8` `#3E82D9` `#8CD3E8` | waves |
| `forest` | `#0F6B5E` `#2E9E8F` `#A6DDB8` | waves |
| `lavender` | `#7F72E0` `#A99BF0` `#E3DBFF` | rings |
| `night` | `#0D1430` `#1A2B4A` `#305DC7` | orb |
| `ember` | `#B8562E` `#E08A4A` `#F7C88F` | lines |

| Content | Cover / motif |
|---|---|
| Practice `7-day-meditation` (p1) | ocean / waves |
| Practice `startup-practice` (p2) | ember / lines |
| Practice `breath-basics` (p3) | lavender / rings |
| Practice `evening-wind-down` (p4) | night / orb |
| Course `mindful-communication` (c1) | dawn / petals |
| Course `founders-calm` (c2) | forest / waves |
| Course `community-facilitation` (c3) | dusk / rings |
| Room category (`categoryCover`) | Anxiety → lavender · Stress → ocean · Grief → dusk · Loneliness → dawn · Burnout → ember · default → night |
| Feed image post | the `coverVariant` field on the post (Appendix B) |

Cover art never carries text. Text and badges sit below it or in overlay chips that have their own glass fill.

#### 2.1.6 Legacy key remap (`color` / `colorDark` in JSON)

Keep these keys so un-migrated code compiles and looks coherent. They are **deprecated** and must not be used in new code.

| Legacy key | Light | Dark |
|---|---|---|
| `actionPrimary` | `#305DC7` | `#3D6BE0` |
| `actionPrimaryDisabled` | `rgba(48,93,199,0.35)` | `rgba(61,107,224,0.35)` |
| `baseBlue1` / `background` | `#F3F5FD` | `#0A0F1E` |
| `baseBlue2` | `rgba(48,93,199,0.10)` | `rgba(125,160,255,0.12)` |
| `baseBlue3` | `rgba(48,93,199,0.18)` | `rgba(125,160,255,0.22)` |
| `surface` / `chipDefault` | `rgba(255,255,255,0.80)` | `rgba(34,45,76,0.78)` |
| `textPrimary` / `chipTextDefault` | `#121A2C` | `#EEF2FF` |
| `textSecondary` / `karmaNeutral` | `#434E66` | `#B7C1DA` |
| `textOnPrimary` / `chipTextSelected` | `#FFFFFF` | `#FFFFFF` |
| `textInverse` | `#FFFFFF` | `#0A0F1E` |
| `border` | `rgba(18,26,44,0.10)` | `rgba(255,255,255,0.10)` |
| `borderStrong` | `#6C768E` | `#6E7BA0` |
| `error` / `karmaNegative` | `#A61E30` | `#FF9AA6` |
| `errorSurface` | `rgba(200,40,63,0.10)` | `rgba(255,154,166,0.14)` |
| `success` / `karmaPositive` | `#126B43` | `#5BE0A2` |
| `successSurface` | `rgba(18,107,67,0.12)` | `rgba(91,224,162,0.14)` |
| `warning` | `#7F4E06` | `#FFC56B` |
| `warningSurface` | `rgba(217,140,20,0.16)` | `rgba(255,197,107,0.14)` |
| `chipSelected` / `liveBadge` | `#305DC7` | `#3D6BE0` |
| `navBar` | `rgba(247,249,255,0.96)` | `rgba(14,20,38,0.96)` |
| `navShadow` | `rgba(18,26,44,0.10)` | `rgba(0,0,0,0.45)` |
| `overlay` | `rgba(10,15,30,0.36)` | `rgba(0,0,0,0.56)` |
| `callBackground` | `#070B16` | `#070B16` |
| `gradientNavy` (add to both) | `["#0D1430","#1A2B4A","#305DC7"]` | same |
| `gradientRainbow` (add to both) | `["#305DC7","#7B8FE8","#C9B8F5"]` | same |

The remaining legacy groups change as follows:

- `fontSize`: `caption 12`, `bodySmall 13`, `body 15`, `bodyLarge 17`, `heading4 19`, `heading3 22`, `heading2 26`, `heading1 32`.
- `radius`: `sm 10`, `md 16`, `lg 20`, `pill 999`, `chip 999`, with new keys added (§2.4).
- `spacing`: unchanged except `touchMin 44`.
- `font.weights`: add `"light": "300"`.
- `lineHeight` and `shadow`: unchanged.

### 2.2 Typography

Barlow is loaded via `@expo-google-fonts/barlow`. WP1 adds **`Barlow_300Light`** to `useFonts` alongside 400/500/600/700. Weight is applied **only** through `fontFamily`; never set `fontWeight` together with a custom family, because Android falls back to the system font.

Family map (`typography.families`): `300 → Barlow_300Light`, `400 → Barlow_400Regular`, `500 → Barlow_500Medium`, `600 → Barlow_600SemiBold`, `700 → Barlow_700Bold`.

| Variant | Size / line height | Weight | Letter-spacing | Max font scale | Use |
|---|---|---|---|---|---|
| `display` | 40 / 46 | 600 | −0.6 | 1.2 | Splash and onboarding hero titles |
| `largeTitle` | 32 / 38 | 700 | −0.4 | 1.25 | Screen large titles |
| `title1` | 26 / 32 | 700 | −0.3 | 1.3 | Home greeting, sheet hero titles |
| `title2` | 22 / 28 | 600 | −0.2 | 1.35 | Card hero titles, sheet titles |
| `title3` | 19 / 24 | 600 | −0.1 | 1.4 | Section headers, card titles |
| `headline` | 17 / 22 | 600 | 0 | 1.5 | Compact nav title, list emphasis, banner titles |
| `body` | 16 / 24 | 400 | 0 | 1.6 | Default text, inputs (≥16 prevents iOS Safari zoom) |
| `bodyStrong` | 16 / 24 | 500 | 0 | 1.6 | Row titles, emphasized body |
| `reading` | 18 / 30 | 400 | 0.1 | 1.6 | Lesson body, post detail body |
| `callout` | 15 / 22 | 400 | 0 | 1.6 | Card descriptions, empty-state body |
| `subhead` | 14 / 20 | 500 | 0.1 | 1.6 | Chips, segmented labels |
| `label` | 14 / 20 | 600 | 0.2 | 1.5 | Field labels, small buttons |
| `footnote` | 13 / 18 | 400 | 0.1 | 1.6 | Meta lines, helper text |
| `caption` | 12 / 16 | 500 | 0.2 | 1.5 | Tab labels, tags, timestamps |
| `overline` | 11 / 14 | 600 | 1.2, uppercase | 1.4 | Eyebrows ("TODAY'S PRACTICE"), LIVE |
| `numeralXL` | 56 / 60 | 300 | −1.0 | 1.15 | Timer, karma balance hero |
| `numeralL` | 32 / 36 | 600 | −0.5 | 1.2 | Ring centers, insight scores |
| `numeralM` | 22 / 26 | 700 | −0.2 | 1.3 | Stat tiles, OTP digits |

Rules:

- Minimum rendered size is 12, except `overline` at 11 (uppercase and letter-spaced).
- Numerals use `fontVariant: ['tabular-nums']` (`Text tabular` prop).
- Headings (`display` through `title3`) automatically get `accessibilityRole="header"`.
- Line length: body text max width 560 (web) via `maxWidth` on reading containers. At the 430px frame this is naturally met.
- `maxFontSizeMultiplier` comes from the "Max font scale" column. The legacy `fontScale` value in the theme stays `1` (deprecated); the OS scales text through `allowFontScaling`.

### 2.3 Spacing and layout

**Scale (`space`)** on a 4pt grid: `0:0, 1:4, 2:8, 3:12, 4:16, 5:20, 6:24, 7:28, 8:32, 10:40, 12:48, 16:64`. Legacy `spacing.{xs,sm,md,lg,xl,xxl}` stay (4/8/16/24/32/48).

**Layout constants (`layout`)**

| Token | Value | Rule |
|---|---|---|
| `gutter` | 20 | Horizontal screen padding on every screen |
| `contentGap` | 16 | Vertical gap between direct children of a screen |
| `sectionGap` | 28 | Gap between sections. Achieved as `contentGap` 16 + `SectionHeader` `marginTop` 12 |
| `stackGap` | 12 | Gap between cards in a list |
| `cardPadding` | 20 | Default `GlassCard` padding (`compact`: 16) |
| `heroPadding` | 24 | Hero cards |
| `navBarHeight` | 52 | Header row, excluding the top inset |
| `tabBarHeight` | 64 | Floating tab bar |
| `tabBarSideInset` | 16 | Distance from the frame edges |
| `tabBarBottom` | `max(insets.bottom − 6, 14)` | 28 on notched iPhone, 14 on web |
| `tabBarClearance` | `tabBarHeight + tabBarBottom + 24` | Scroll bottom padding on tab roots (102 on web) |
| `actionBarHeight` | 76 + `insets.bottom` | Sticky footer (48 button + 16 top + 12 bottom) |
| `actionBarClearance` | `actionBarHeight + 24` | Scroll bottom padding when a footer exists |
| `touchMin` | 44 | Minimum hit area. When the visual is smaller, the pressable box itself is 44 with the visual centered inside it (react-native-web ignores `hitSlop`) |
| `frameMaxWidth` | 430 | Web phone column |
| `frameFloatingMinViewport` | 1024 × 760 | Above this, the frame floats with rounded corners |
| `frameFloatingMaxHeight` | 932 | Floating frame height = `min(viewportH − 48, 932)` |
| `frameRadius` | 36 | Floating frame corner radius |
| `readingMaxWidth` | 560 | Long-form text |

### 2.4 Radii (`radius`)

| Token | Value | Use |
|---|---|---|
| `xs` | 6 | Progress bars, tiny indicators |
| `sm` | 10 | Icon tiles (32px), checkboxes (7 visual within 24 box), small thumbnails |
| `md` | 16 | Inputs, OTP cells, segmented thumb inside 44 control, inline media |
| `lg` | 20 | Stat tiles, banners, toasts |
| `xl` | 24 | **Default card**, list groups, room/post cards |
| `xxl` | 32 | Hero cards (Home Today), bottom sheet top corners, waiting-room preview |
| `pill` | 999 | Buttons, chips, badges, tab bar, segmented track, SOS chip |

**Concentric rule:** inner radius = outer radius − inset (minimum 6). For example, an image inset 8px inside a 24 card gets radius 16. Cover art that is **flush** to a card's top edge inherits the card radius by clipping (`overflow: 'hidden'` on the card's inner view).

### 2.5 Elevation (`elevation.{light|dark}`)

React Native 0.88 supports the CSS `boxShadow` string on iOS, Android and web, so elevation is a single cross-platform token. **The outer view carries the shadow; an inner view carries the radius and `overflow: 'hidden'`.** A shadow on a clipped view is cut off.

| Level | Light | Dark | Use |
|---|---|---|---|
| `e0` | `none` | `none` | Flat |
| `e1` | `0 1px 2px rgba(18,26,44,0.05), 0 6px 20px -4px rgba(18,26,44,0.10)` | `0 1px 2px rgba(0,0,0,0.40), 0 8px 24px -6px rgba(0,0,0,0.50)` | Cards, tiles, chips (selected) |
| `e2` | `0 2px 6px rgba(18,26,44,0.06), 0 14px 36px -8px rgba(18,26,44,0.18)` | `0 2px 8px rgba(0,0,0,0.45), 0 16px 40px -8px rgba(0,0,0,0.60)` | Tab bar, toasts, hero card, floating frame |
| `e3` | `0 -12px 40px -8px rgba(18,26,44,0.22)` | `0 -12px 48px -8px rgba(0,0,0,0.70)` | Bottom sheets, action bar |
| `glow` | `0 6px 18px -6px rgba(48,93,199,0.55)` | `0 6px 22px -6px rgba(61,107,224,0.65)` | Primary buttons, active orb |
| `glowDanger` | `0 6px 18px -6px rgba(200,40,63,0.50)` | `0 6px 22px -6px rgba(200,40,63,0.60)` | Danger buttons |
| `highlight` | `inset 0 1px 0 rgba(255,255,255,0.90)` | `inset 0 1px 0 rgba(255,255,255,0.08)` | Combined with e1/e2 on glass (comma-joined) |

### 2.6 Blur and translucency (`blur`)

| Level | iOS `BlurView` | Web CSS (`backdropFilter` + `WebkitBackdropFilter`) | Fill on top of blur | Fallback (no blur) |
|---|---|---|---|---|
| `chrome` | `intensity 50`, `tint` `light`/`dark` | `saturate(180%) blur(20px)` | `glassChrome` (web) / `glassOverlayTint` (iOS) | `glassChromeSolid` |
| `sheet` | `intensity 70` | `saturate(160%) blur(28px)` | `glassSheet` / `glassOverlayTint` | `glassSheetSolid` |
| `overlay` | `intensity 40` | `saturate(150%) blur(16px)` | `glassFillStrong` | `glassFillStrong` |
| `immersive` | `intensity 30`, `tint dark` | `saturate(140%) blur(14px)` | `immersive.glassStrong` | `immersive.glassStrong` |

**Platform rules (implemented once, in `GlassSurface`):**

- **iOS:** `expo-blur` `BlurView` absolutely filling the inner (clipped) view, plus a tint `View` (`glassOverlayTint`) on top. Content goes above both.
- **Web:** do **not** use `BlurView`; it renders a fixed tint and a different blur strength. Use a plain `View` with `{ backdropFilter: css, WebkitBackdropFilter: css } as ViewStyle` and the web fill color. react-native-web passes and prefixes the property.
- **Android:** never mount `BlurView` (its default method renders an unblurred view anyway). Use the solid fallback.
- **Fallback triggers** → `theme.glassMode`:
  - `'solid'` when Reduce Transparency is on (iOS `AccessibilityInfo.isReduceTransparencyEnabled()` plus the `reduceTransparencyChanged` event; web `matchMedia('(prefers-reduced-transparency: reduce)')` or `(prefers-contrast: more)`).
  - `'solid'` on Android.
  - `'solid'` on web when `CSS.supports('backdrop-filter','blur(1px)') || CSS.supports('-webkit-backdrop-filter','blur(1px)')` is false.
  - Otherwise `'blur'`.
- **In `'solid'` mode, cards also switch** `glassFill` → `glassFillStrong` and `glassFillSubtle` → `glassFillStrong`, so the aurora never reduces legibility.
- **Backdrop-root gotcha (web):** if any ancestor of a blurred view has `opacity < 1`, `filter`, `mask`, `clip-path`, `backdrop-filter` or `mix-blend-mode`, the blur samples nothing. **Animate opacity on the glass element itself, never on a wrapper.** (This is why the header fades its own glass background, §3.17.)
- **Budget:** ≤3 live blur surfaces visible at once. In-flow cards never blur.

### 2.7 Motion and haptics (`motion`)

**Durations (ms):** `instant 90`, `fast 160`, `base 240`, `slow 360`, `slower 520`.

**Easings:** `standard [0.2,0,0,1]` (moves), `enter [0,0,0.2,1]` (appear), `exit [0.4,0,1,1]` (disappear), `breathe = Easing.inOut(Easing.sin)` (orbs).

**Springs** (Reanimated `withSpring` `{ damping, stiffness, mass }`):

| Name | damping | stiffness | mass | Use |
|---|---|---|---|---|
| `press` | 18 | 320 | 0.6 | Press-in/out scale |
| `snappy` | 20 | 260 | 0.8 | Tab lens, segmented thumb, toggles |
| `gentle` | 24 | 160 | 1 | Cards entering, layout changes |
| `sheet` | 30 | 260 | 1 | Bottom sheet open |
| `celebrate` | 12 | 140 | 0.9 | Celebration pop |

**Press scale:** buttons 0.97, cards 0.985, icon buttons and chips 0.92 (icon only) / 0.96 (chip). Pressed opacity is never below 0.9.

**Stagger:** 40ms per item, max 6 items (items after the 6th appear with the 6th), `translateY 8 → 0` plus opacity 0 → 1 over `base`, `enter` easing. Runs only on first mount of a list, not on refresh.

**Loops:**

| Loop | Timing |
|---|---|
| Aurora drift | 32s, immersive only |
| LIVE dot pulse | 1600ms (ring scale 1 → 2.2, opacity 0.6 → 0) |
| Skeleton | 1200ms (opacity 0.55 ↔ 1) |
| Toast | auto-hide at 3200ms |
| Celebration | auto-dismiss at 2400ms |
| GlowOrb idle | 4000ms (scale 0.96 ↔ 1.04) |

**Breathing (`motion.breath`, seconds in/hold/out):** default `4/2/6`. Per program: p1 `4/2/6`, p2 `4/0/4`, p3 `4/0/6`, p4 `4/7/8`. The SOS sheet uses `4/2/6`.

**Screen transitions** (set in the root `Stack`, §4.4): push `slide_from_right` (native default), modal forms `modal` / slide-up, immersive screens `fade`, tab switches `fade` (bottom tabs `animation: 'fade'`).

**Reduce Motion mapping (`theme.reduceMotion`):**

| Normal | Reduced |
|---|---|
| Springs | `withTiming(target, { duration: 0 })` |
| Fades | Keep fades ≤ `fast` (opacity changes are acceptable) |
| Drift, orb idle, LIVE pulse, skeleton pulse | Off (static, shimmer opacity 0.7) |
| Stagger | Off |
| Breathing orb | Static; phase text and progress bar still update |
| Celebration | Fade only, no scale pop and no particles |
| Shake | None |

**Haptics (`expo-haptics`, native only; no-op on web):**

| Interaction | Haptic |
|---|---|
| Tab change, chip/segment/rating selection | `selectionAsync()` |
| Primary button press | `impactAsync(Light)` |
| SOS open, call leave | `impactAsync(Medium)` |
| Success (feedback complete, day complete, post published) | `notificationAsync(Success)` |
| Validation error, OTP wrong | `notificationAsync(Warning)` |

### 2.8 Iconography and illustration

**Icons:** `@expo/vector-icons` `Ionicons`. Sizes are 16 (inline/meta), 20 (buttons, rows), 24 (tab bar, nav bar), 28 (immersive controls). Use outline glyphs by default and the filled glyph when active, selected or toggled on. Icon color is `text` / `textSecondary` / `textAccent` / a tone color; never raw hex. Export `type IconName = keyof typeof Ionicons.glyphMap` from `@isangha/ui`.

| Concept | Glyph (outline / active) |
|---|---|
| Home / Rooms / Feeds / Account tabs | `home-outline`/`home` · `people-outline`/`people` · `chatbubbles-outline`/`chatbubbles` · `person-circle-outline`/`person-circle` |
| Back / close / more | `chevron-back` · `close` · `ellipsis-horizontal` |
| Search / add / notifications | `search` · `add` · `notifications-outline`/`notifications` |
| SOS | `heart` |
| Mic / camera / hand / leave | `mic`/`mic-off` · `videocam`/`videocam-off` · `hand-left-outline`/`hand-left` · `call` rotated 135° |
| Like / comment / save / share | `heart-outline`/`heart` · `chatbubble-outline` · `bookmark-outline`/`bookmark` · `share-outline` |
| Karma / streak / peer score / match | `sparkles` · `flame-outline` · `ribbon-outline` · `sparkles-outline` |
| Practice / course / lesson | `leaf-outline` · `book-outline` · `document-text-outline` |
| Time / calendar / language / repeat | `time-outline` · `calendar-outline` · `language-outline` · `repeat` |
| Lock / verified / host | `lock-closed-outline` · `shield-checkmark` · `mic-outline` |
| Settings / help / logout / edit | `settings-outline` · `help-circle-outline` · `log-out-outline` · `create-outline` |
| Play / pause / check | `play` · `pause` · `checkmark` / `checkmark-circle` |
| Info / alert | `information-circle-outline` · `alert-circle-outline` |
| Poll / room share / video | `stats-chart-outline` · `people-circle-outline` · `play-circle-outline` |
| Insights / ledger / achievements | `analytics-outline` · `receipt-outline` · `trophy-outline` |
| Appearance / light / dark | `contrast-outline` · `sunny-outline` · `moon-outline` |
| Call helpline / email / send | `call-outline` · `mail-outline` · `arrow-up` |
| Apple / Google | `logo-apple` · `logo-google` |
| Reminder | `alarm-outline` / `alarm` |

**Illustration language** (empty states, onboarding, badges):

- 120×120 viewBox, built from simple geometry: one soft glow (`illustrationGlow`, radial to 0) behind 2–3 rounded glass shapes (`illustrationFillC` at 0.6 opacity with a 1.5–2px `illustrationStroke` at 0.9).
- One accent element (`illustrationFillA`) and one lavender element (`illustrationFillB`).
- Round caps and joins. No faces, no text, no emoji.
- The full catalogue is in §3.12.

---

## 3. Component library

### 3.0 Conventions (apply to every component)

- **Where things live:**
  - Generic, router-agnostic primitives go in `packages/ui/src/components/*` and are exported from `@isangha/ui`.
  - Anything that depends on expo-router, `AppContext`, safe-area layout of the shell, or app content (illustrations, cover art) goes in `apps/mobile/components/*`.
- **Theming:** every component reads `useTheme()` from `@isangha/ui`. Never import static `colors` / `spacing` / `radius` / `fontSize`, and never hard-code hex or rgba values outside `design/design-tokens.json`. The single exception is the white motif strokes inside `CoverArt`, defined there as `MOTIF_STROKE = 'rgba(255,255,255,0.55)'`.
- **Tone mapping:** wherever this plan writes `${tone}Soft` or "tone color", resolve it with `toneColors(colors, tone)` (`packages/ui/src/theme/tone.ts`, exported from `@isangha/ui`). Never build token names from strings.

| Tone | `fg` (icon/text) | `soft` (tile/fill) |
|---|---|---|
| `accent` / `info` | `textAccent` | `accentSoft` |
| `success` | `success` | `successSoft` |
| `warning` | `warning` | `warningSoft` |
| `danger` | `danger` | `dangerSoft` |
| `karma` | `karmaPoints` | `karmaPointsSoft` |
| `sos` | `sos` | `sosFill` |
| `neutral` | `textSecondary` | `controlTrack` |

```ts
export function toneColors(colors: Theme['colors'], tone: Tone | 'info'): { fg: string; soft: string };
```

- **Props:**
  - `style` targets the outer container.
  - Every interactive component accepts `testID`, `accessibilityLabel` and `accessibilityHint`.
  - Text inputs `forwardRef` to the underlying `TextInput`.
- **Accessibility baseline:**
  - Interactive elements have `accessibilityRole` and `accessibilityState` (`selected`, `checked`, `disabled`, `busy`, `expanded`).
  - Hit area ≥44×44. When the visual is smaller, make the `Pressable` itself 44×44 (or 44 tall) and center the visual inside it. Do not rely on `hitSlop`: react-native-web's `Pressable` ignores it (verified in `react-native-web` 0.21, where only the legacy `Touchable` reads it).
  - Decorative art uses `accessible={false}` and `importantForAccessibility="no-hide-descendants"`.
- **Web:**
  - Pressables show a focus ring on keyboard focus: 2px `focusRing` outline offset 2. Implement it in `PressableScale` via `onFocus`/`onBlur` state, web only.
  - Pointer devices get a hover state: +4% white overlay in light, +6% in dark.
- **Press feedback:** all pressables go through `PressableScale` (§3.19), which provides the scale spring, haptics and the focus ring.

### 3.0.1 Inventory

| Component | File | Replaces / edits | Exported from |
|---|---|---|---|
| `ThemeProvider`, `useTheme`, `createTheme`, `toneColors`, tokens, types | `packages/ui/src/theme/{index,types,tokens,createTheme,tone,ThemeContext,legacy}.ts(x)` | **Replaces** `packages/ui/src/theme.ts`; absorbs logic from `apps/mobile/lib/theme.tsx` | `@isangha/ui` |
| `FrameProvider`, `useFrame` | `packages/ui/src/theme/FrameContext.tsx` | New | `@isangha/ui` |
| App theme wrapper | `apps/mobile/lib/theme.tsx` | **Rewritten**: persistence plus re-export | app |
| `Text` | `packages/ui/src/components/Text.tsx` | New. Replaces ad-hoc `<Text style={{ fontFamily… }}>` everywhere | `@isangha/ui` |
| `AppBackground` | `packages/ui/src/components/AppBackground.tsx` | New. Replaces `BrandGradient` backgrounds and per-screen `backgroundColor` | `@isangha/ui` |
| `GlassSurface`, `GlassCard` | `packages/ui/src/components/Glass.tsx` | New. Replaces surface cards, `ContentCard` container, `BlurView` in `Screen` | `@isangha/ui` |
| `PrimaryButton`, `SecondaryButton`, `GhostButton` | `packages/ui/src/components/{PrimaryButton,SecondaryButton,GhostButton,ButtonBase}.tsx` | **Rewrites** existing Primary/Secondary; Ghost is new | `@isangha/ui` |
| `IconButton` | `packages/ui/src/components/IconButton.tsx` | New | `@isangha/ui` |
| `Chip` | `packages/ui/src/components/Chip.tsx` | **Rewrite** (adds variants) | `@isangha/ui` |
| `SegmentedControl` | `packages/ui/src/components/SegmentedControl.tsx` | New. Replaces chip-based period/tab toggles | `@isangha/ui` |
| `TextField` | `packages/ui/src/components/TextField.tsx` | **Rewrite** | `@isangha/ui` |
| `OTPInput` | `packages/ui/src/components/OTPInput.tsx` | New. Replaces the plain OTP `TextField` in `verify.tsx` | `@isangha/ui` |
| `Checkbox`, `Switch` | `packages/ui/src/components/{Checkbox,Switch}.tsx` | New. Replaces uncontrolled RN `Switch` in Settings | `@isangha/ui` |
| `ListRow`, `ListGroup` (SettingsRow) | `packages/ui/src/components/ListRow.tsx` | New. Replaces Account/Settings/Help rows | `@isangha/ui` |
| `Avatar`, `AvatarStack` | `packages/ui/src/components/Avatar.tsx` | New | `@isangha/ui` |
| `Badge`, `LivePill` | `packages/ui/src/components/Badge.tsx` | New. Replaces inline "LIVE" texts and badges | `@isangha/ui` |
| `ProgressRing`, `ProgressBar`, `SegmentedProgress` | `packages/ui/src/components/Progress.tsx` | New. Supersedes `components/motion/ProgressRing.tsx` (kept as shim) | `@isangha/ui` |
| `StatTile` | `packages/ui/src/components/StatTile.tsx` | New. Replaces Home hero rings | `@isangha/ui` |
| `SectionHeader`, `Divider` | `packages/ui/src/components/{SectionHeader,Divider}.tsx` | New | `@isangha/ui` |
| `Skeleton`, `SkeletonText`, `SkeletonCard` | `packages/ui/src/components/Skeleton.tsx` | New. `apps/mobile/components/ui/Skeleton.tsx` becomes a re-export shim | `@isangha/ui` |
| `Banner` | `packages/ui/src/components/Banner.tsx` | New. `BlockerCard` becomes a shim over it | `@isangha/ui` |
| `BottomSheet` | `packages/ui/src/components/BottomSheet.tsx` | New. Replaces the hand-made `Modal` in `SosSheet` | `@isangha/ui` |
| `RatingScale` | `packages/ui/src/components/RatingScale.tsx` | New. `RatingSlider` becomes a shim | `@isangha/ui` |
| `GlowOrb` | `packages/ui/src/components/GlowOrb.tsx` | New. Used by Home hero, waiting room, SOS; `BreathingOrb` (WP5) builds on it | `@isangha/ui` |
| `PressableScale` | `packages/ui/src/components/PressableScale.tsx` | New. `components/motion/AnimatedPressable.tsx` becomes a shim | `@isangha/ui` |
| `BlockerCard`, `RatingSlider` | existing files | **Shims** (deprecated, removed in finalization) | `@isangha/ui` |
| `Screen` | `apps/mobile/components/Screen.tsx` | **Rewrite** | app |
| `ScreenHeader` | `apps/mobile/components/shell/ScreenHeader.tsx` | New | app |
| `GlassTabBar` | `apps/mobile/components/shell/GlassTabBar.tsx` | New. **Deletes** `components/BottomTabBar.tsx` | app |
| `WebFrame` | `apps/mobile/components/shell/WebFrame.tsx` | New | app |
| `ActionBar` | `apps/mobile/components/shell/ActionBar.tsx` | New. Replaces stacked bottom buttons | app |
| `ToastProvider`, `useToast` | `apps/mobile/components/shell/Toast.tsx` | New | app |
| `ConfirmSheet` | `apps/mobile/components/shell/ConfirmSheet.tsx` | New | app |
| `CelebrationHost` | `apps/mobile/components/shell/CelebrationHost.tsx` | New. Moves celebration rendering out of `Screen` | app |
| Layout helpers | `apps/mobile/components/shell/layout.ts` | New | app |
| `SosButton` (SOS chip) | `apps/mobile/components/SosButton.tsx` | **Rewrite** | app |
| `EmptyState`, `ErrorState` | `apps/mobile/components/ui/EmptyState.tsx` | **Rewrite** (keeps old props) | app |
| `Illustration` + 15 SVGs | `apps/mobile/components/ui/Illustration.tsx`, `components/ui/illustrations/*.tsx` | New. Replaces emoji art | app |
| `CoverArt`, `coverFor` | `apps/mobile/components/ui/CoverArt.tsx` | New. Replaces `CardArtHeader` (kept as shim) | app |
| `LogoMark` | `apps/mobile/components/brand/LogoMark.tsx` | **Edit** (variants) | app |
| `BrandGradient`, `CardArtHeader` | existing files | **Shims** over tokens and `CoverArt` (deprecated) | app |
| `AnimatedPressable`, `motion/ProgressRing`, `StaggeredFadeIn` | `apps/mobile/components/motion/*` | Shims / token update | app |
| `SosSheet` | `apps/mobile/components/SosSheet.tsx` | **Rewrite** (§5.10). Owned by WP1 because `SosButton` renders it; uses `GlowOrb` + `useBreathCycle`, not `BreathingOrb` | app |
| `useBreathCycle` | `packages/ui/src/components/useBreathCycle.ts` | New. Drives `GlowOrb mode="breathe"` for the SOS sheet and the practice session | `@isangha/ui` |
| `haptic` | `packages/ui/src/haptics.ts` | New. Wraps `expo-haptics` per §2.7; no-op on web | `@isangha/ui` |
| `BreathingOrb` | `apps/mobile/components/motion/BreathingOrb.tsx` | Rebuilt by **WP5** on `GlowOrb` + `useBreathCycle` (props may change; the session is its only importer after WP1) | app |
| `CelebrationOverlay` | `apps/mobile/components/motion/CelebrationOverlay.tsx` | Restyled by **WP5**. Props `{ visible, title, subtitle?, onDismiss }` MUST stay unchanged because WP1's `CelebrationHost` renders it | app |

### 3.1 Theme runtime and `Text`

```ts
// packages/ui/src/theme/types.ts — exported from '@isangha/ui'
export type ColorScheme = 'light' | 'dark';
export type ThemeMode = 'system' | 'light' | 'dark';
export type GlassMode = 'blur' | 'solid';
export type TypeVariant =
  | 'display' | 'largeTitle' | 'title1' | 'title2' | 'title3' | 'headline'
  | 'body' | 'bodyStrong' | 'reading' | 'callout' | 'subhead' | 'label'
  | 'footnote' | 'caption' | 'overline' | 'numeralXL' | 'numeralL' | 'numeralM';
export type TextTone =
  | 'primary' | 'secondary' | 'tertiary' | 'disabled' | 'accent' | 'onAccent' | 'inverse'
  | 'success' | 'warning' | 'danger' | 'sos' | 'karma'
  | 'immersive' | 'immersiveSecondary' | 'immersiveTertiary';
export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'karma' | 'sos';
export type ElevationLevel = 'e0' | 'e1' | 'e2' | 'e3' | 'glow' | 'glowDanger';
export type BlurLevel = 'chrome' | 'sheet' | 'overlay' | 'immersive';
export type AuroraVariant = 'default' | 'onboarding' | 'immersive' | 'none';
export type RadiusToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'pill';
export type SpaceToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10 | 12 | 16;
export type CoverVariant = 'dawn' | 'dusk' | 'ocean' | 'forest' | 'lavender' | 'night' | 'ember';
export type CoverMotif = 'waves' | 'orb' | 'rings' | 'petals' | 'lines';
export type IconName = keyof typeof Ionicons.glyphMap; // import { Ionicons } from '@expo/vector-icons'

export interface TypeStyle {
  fontFamily: string; fontSize: number; lineHeight: number; letterSpacing: number;
  textTransform?: 'uppercase'; maxFontSizeMultiplier: number;
}
export interface AuroraSpec {
  base: readonly [string, string];
  blobs: readonly { color: string; opacity: number; cx: number; cy: number; r: number }[];
}
export interface Theme {
  scheme: ColorScheme;
  colors: SemanticColors & LegacyColors;      // §2.1.1 keys (camelCase) + §2.1.6 legacy keys
  immersive: ImmersiveColors;                  // §2.1.3
  aurora: Record<'default' | 'onboarding' | 'immersive', AuroraSpec>; // resolved for scheme
  type: Record<TypeVariant, TypeStyle>;
  space: Record<SpaceToken, number>;
  layout: LayoutTokens;                        // §2.3 (static numbers only)
  radius: Record<RadiusToken, number> & { chip: number };
  elevation: Record<ElevationLevel, string> & { highlight: string };
  blur: Record<BlurLevel, { intensity: number; css: string }>;
  motion: MotionTokens;                        // §2.7, easings already converted to Easing fns
  avatarGradients: readonly (readonly [string, string])[];
  cover: Record<CoverVariant, readonly [string, string, string]>;
  categoryCover: Record<string, CoverVariant>;
  /** @deprecated legacy aliases kept for un-migrated screens */
  spacing: LegacySpacing; fontSize: LegacyFontSize;
}
export interface ThemeContextValue extends Theme {
  mode: ThemeMode;
  resolved: ColorScheme;                       // === scheme
  setMode: (mode: ThemeMode) => void;
  reduceMotion: boolean;
  reduceTransparency: boolean;
  glassMode: GlassMode;                        // §2.6 fallback triggers
  /** @deprecated always 1 — the OS scales text via allowFontScaling */
  fontScale: number;
}
```

```ts
// packages/ui/src/theme/createTheme.ts
export function createTheme(scheme: ColorScheme, opts?: { glassMode?: GlassMode }): Theme; // pure; memoize per (scheme, glassMode)

// packages/ui/src/theme/ThemeContext.tsx
export interface ThemeProviderProps {
  mode: ThemeMode;                          // controlled by the app (persisted there)
  onModeChange: (mode: ThemeMode) => void;
  forceGlassMode?: GlassMode;               // dev gallery / tests only
  children: React.ReactNode;
}
export function ThemeProvider(props: ThemeProviderProps): JSX.Element;
export function useTheme(): ThemeContextValue;  // throws outside provider (same as today)
```

- The provider resolves `system` via `useColorScheme()`. It reads Reduce Motion (`AccessibilityInfo.isReduceMotionEnabled` plus `reduceMotionChanged`, exactly as `lib/theme.tsx` does today) and Reduce Transparency and blur support (§2.6).
- When `glassMode === 'solid'`, `createTheme` swaps `glassFill` and `glassFillSubtle` → `glassFillStrong`, and `glassChrome` / `glassSheet` → their `Solid` values.

```tsx
// apps/mobile/lib/theme.tsx (rewritten, same public names as today)
export { useTheme } from '@isangha/ui';
export type { ThemeMode, ColorScheme, ThemeContextValue } from '@isangha/ui';
export function ThemeProvider({ children }: { children: React.ReactNode }): JSX.Element;
//  - owns `mode` state, loads/saves AsyncStorage key 'isangha-theme-mode' (unchanged key)
//  - renders <UIThemeProvider mode={mode} onModeChange={persist}>{children}</UIThemeProvider>
/** @deprecated no-op kept for compatibility */ export function useDynamicType(): void;
```

**`Text`** (`packages/ui/src/components/Text.tsx`)

```ts
export interface TextProps extends RNTextProps {
  variant?: TypeVariant;     // default 'body'
  tone?: TextTone;           // default 'primary'
  align?: 'left' | 'center' | 'right';
  tabular?: boolean;         // fontVariant ['tabular-nums']; default true for numeral* variants
  uppercase?: boolean;       // default true for 'overline'
}
```

- Applies `theme.type[variant]`, `maxFontSizeMultiplier` and the tone color.
- Sets `accessibilityRole="header"` for `display`/`largeTitle`/`title1`/`title2`/`title3` unless the caller overrides it.
- `style` is merged last, but callers MUST NOT override `fontFamily`, `fontSize` or `color` with literals.

### 3.2 `AppBackground`

```ts
export interface AppBackgroundProps {
  variant?: AuroraVariant;           // default 'default'; 'none' renders solid colors.bg
  scale?: number;                    // blob radius multiplier, default 1 (desktop backdrop: 1.25)
  drift?: boolean;                   // default variant === 'immersive' && !reduceMotion
  style?: StyleProp<ViewStyle>;
}
```

- `StyleSheet.absoluteFill`, `pointerEvents="none"`, decorative.
- SVG per §2.1.2, with gradient ids from `useId()`. Wrap it in `React.memo`.
- Rendered **inside each `Screen`**, not once globally, so screen transitions never show another screen's background through a translucent card. A second instance is rendered behind the frame by `WebFrame` (§4.2).

### 3.3 `GlassSurface` and `GlassCard`

```ts
export type GlassLevel = 'card' | 'strong' | 'subtle' | 'chrome' | 'sheet' | 'immersive';
export interface GlassSurfaceProps extends ViewProps {
  level?: GlassLevel;                       // default 'card'
  blur?: BlurLevel | false;                 // default: 'chrome' for chrome, 'sheet' for sheet, false otherwise
  radius?: RadiusToken | number;            // default 'xl' (24); chrome bars pass 0 or 'pill'
  elevation?: ElevationLevel;               // default card/strong 'e1', subtle 'e0', chrome 'e2', sheet 'e3', immersive 'e0'
  border?: boolean;                         // default true
  highlight?: boolean;                      // default true except 'subtle' and 'immersive'
  padding?: SpaceToken | number;            // default 0
  tint?: 'none' | Exclude<Tone, 'neutral'> | CoverVariant; // faint diagonal wash, default 'none'
  style?: StyleProp<ViewStyle>;             // OUTER view (shadow, margins, size)
  contentStyle?: StyleProp<ViewStyle>;      // INNER view (padding, layout)
}
export interface GlassCardProps extends Omit<GlassSurfaceProps, 'level'> {
  level?: 'card' | 'strong' | 'subtle';
  compact?: boolean;                        // padding 16 instead of 20
  onPress?: () => void;                     // wraps in PressableScale (scale 0.985), role 'button'
  accessibilityLabel?: string;              // required when onPress is set
}
```

**Recipe:**

- The outer `View` has `{ borderRadius, boxShadow: elevation }`.
- The inner `View` has `{ borderRadius, overflow: 'hidden', backgroundColor: fill, borderWidth: 1, borderColor: border ? glassBorder : 'transparent', boxShadow: highlight ? elevation.highlight : undefined }`.
- When `blur` is set and `glassMode === 'blur'`, the blur layer goes inside the inner view under the content (platform rules in §2.6).
- Tint wash: an absolutely positioned `LinearGradient`, from the tint color at alpha 0.18 (light) / 0.22 (dark) at `{0,0}` to transparent at `{0.7,0.7}`. For a `CoverVariant` tint, use its middle stop.

**Fills by level:**

| Level | Fill |
|---|---|
| `card` | `glassFill` |
| `strong` | `glassFillStrong` |
| `subtle` | `glassFillSubtle` |
| `chrome` | `glassChrome` |
| `sheet` | `glassSheet` |
| `immersive` | `immersive.glass`, border `immersive.border` |

`GlassCard` defaults: `padding 20`, `radius 'xl'`. Pressed: scale 0.985, plus a `controlTrack` overlay at 50% opacity.

### 3.4 Buttons — `PrimaryButton`, `SecondaryButton`, `GhostButton`, `IconButton`

```ts
export type ButtonSize = 'sm' | 'md' | 'lg';
// Extends PressableProps exactly like today's buttons so every existing call site still type-checks.
export interface ButtonProps extends Omit<PressableProps, 'style' | 'children' | 'onPress' | 'disabled'> {
  title: string;                          // kept from today's API
  onPress?: () => void;
  size?: ButtonSize;                      // default 'md'
  icon?: IconName;                        // leading
  iconRight?: IconName;                   // trailing (e.g. 'arrow-forward')
  fullWidth?: boolean;                    // default FALSE (today's buttons are full width)
  disabled?: boolean;
  loading?: boolean;                      // spinner replaces icon, keeps width, accessibilityState.busy
  tone?: 'accent' | 'danger';             // Primary/Secondary; Ghost also accepts 'neutral'
  haptic?: 'light' | 'medium' | 'none';   // default 'light' (native only)
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}
export function PrimaryButton(p: ButtonProps): JSX.Element;
export function SecondaryButton(p: ButtonProps): JSX.Element;
export function GhostButton(p: ButtonProps & { tone?: 'accent' | 'danger' | 'neutral' }): JSX.Element;
```

| Size | Height | Horizontal padding | Label | Icon | Min width | Hit area |
|---|---|---|---|---|---|---|
| `sm` | 36 | 14 | `label` (14/20 600) | 16 | 64 | 44 (pressable box 44 tall, 36 visual centered) |
| `md` | 48 | 20 | 16/20 Barlow 600 | 20 | 96 | 48 |
| `lg` | 56 | 24 | 17/22 Barlow 600 | 20 | 120 | 56 |

Radius is `pill` for all sizes. The icon-to-label gap is 8.

**Width:** with `fullWidth`, the button sets `alignSelf: 'stretch'`. Otherwise it sets `alignSelf: 'flex-start'` and sizes to its content, because React Native stretches column children by default. Callers override this through `style`, e.g. `{ alignSelf: 'center' }` in centered layouts or `{ flex: 1 }` inside a two-button row.

| Variant | Rest | Pressed | Disabled |
|---|---|---|---|
| **Primary** (accent) | Vertical `LinearGradient` `accentGradientTop → accentGradientBottom`, label `textOnAccent`, `boxShadow: glow, inset 0 1px 0 rgba(255,255,255,0.22)` | Scale 0.97 + `accentPressedOverlay` | Fill `accentDisabled`, label white at 0.85 opacity, no glow |
| **Primary** (danger) | Gradient `#D23A50 → #B8243A`, `glowDanger` | same | `dangerSoft` fill, label `danger` at 0.6 opacity |
| **Secondary** | Fill `glassFillStrong`, 1px `accentBorder`, label `textAccent` (danger tone: 1px `sosBorder`, label `danger`) | Fill `accentSoft` (danger: `dangerSoft`) | Label `textDisabled`, border `separator` |
| **Ghost** | Transparent, label `textAccent` (neutral: `text`; danger: `danger`). Horizontal padding 12 (sm 8) | Fill `accentSoft` | Label `textDisabled` |

**Layout rules (MUST):**

- At most **one Primary per visible region**.
- When two actions belong together, put them **side by side** in one row (`flex: 1` each, gap 12, Secondary left and Primary right) or use Primary plus Ghost.
- Never stack two full-width buttons.
- `fullWidth` is allowed only inside `ActionBar`, sheets and onboarding footers, and only for a single button.

**`IconButton`**

```ts
export interface IconButtonProps {
  icon: IconName;
  accessibilityLabel: string;             // REQUIRED
  onPress?: () => void;
  size?: 32 | 40 | 56 | 72;               // default 40; icon 16/20/24/28
  variant?: 'glass' | 'solid' | 'ghost' | 'danger' | 'immersive'; // default 'glass'
  active?: boolean;                       // toggled state → accessibilityState.selected
  activeIcon?: IconName;                  // glyph when active (e.g. 'mic-off')
  badge?: boolean | number;               // dot or count
  label?: string;                         // optional caption under the button (immersive dock)
  disabled?: boolean;
  haptic?: 'light' | 'medium' | 'none';
  testID?: string;
  style?: StyleProp<ViewStyle>;
}
```

| Variant | Visual |
|---|---|
| `glass` | Circle, `glassFillStrong` + 1px `glassBorder` + `e1`, icon `text` |
| `solid` | Accent gradient, icon white, `glow` |
| `ghost` | Transparent, icon `text`; pressed `controlTrack` |
| `danger` | `dangerSolid`, icon white |
| `immersive` | `immersive.control` + 1px `immersive.border`, icon white; **active** → `immersive.controlActive` fill + `controlActiveIcon` |

- Sizes below 44 render a 44×44 pressable box with the 32 or 40 visual centered inside it (no `hitSlop`). Press scale is 0.92.
- **Badge:** a dot is 8px `accent` with a 2px ring in `glassChromeSolid`, at the top-right offset (−2, −2). A count is a min-18 pill, `caption` 11/14 600, white on `accent`.
- **Caption:** `label` renders `caption` text below, at 6 gap (immersive tone in immersive variant).

### 3.5 `Chip` and `SegmentedControl`

```ts
export interface ChipProps {
  label: string;
  onPress?: () => void;                    // omit for 'tag'
  selected?: boolean;
  variant?: 'filter' | 'choice' | 'tag';   // default 'filter'
  tone?: 'accent' | 'neutral';             // tag only, default 'neutral'
  icon?: IconName;
  count?: number;                          // filter: shown as "Anxiety 3"
  role?: 'button' | 'radio' | 'checkbox';  // default 'button'; Soul Sync uses radio/checkbox
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}
```

| Variant | Size | Unselected | Selected |
|---|---|---|---|
| `filter` (horizontal rows) | h36, px14, `subhead` | `glassFillStrong`, 1px `separator`, label `text` | Fill `accent`, label `textOnAccent`, leading `checkmark` 16, `e1` |
| `choice` (forms, Soul Sync) | h44, px16, 15/20 Barlow 500 | `glassFillStrong`, 1px `controlBorder`, label `text` | Fill `accentSoft`, 1.5px `accent`, label `textAccent`, leading `checkmark-circle` 18 |
| `tag` (metadata) | h26, px10, `caption` | Neutral `controlTrack` / `textSecondary`; accent `accentSoft` / `textAccent` | — |

- Radius is `pill`. Selected chips always show a check glyph (a non-color cue).
- Filter rows are a horizontal `ScrollView`: `contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}`, bleeding to the screen edges with negative margin −20, `showsHorizontalScrollIndicator={false}`.

```ts
export interface SegmentOption<T extends string> { value: T; label: string; icon?: IconName; badge?: number }
export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];   // 2–4 options
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  size?: 'sm' | 'md';                     // 36 / 44, default 'md'
  fullWidth?: boolean;                    // default true
  variant?: 'glass' | 'immersive';
  testID?: string;
  style?: StyleProp<ViewStyle>;
}
```

- **Track:** `controlTrack`, radius `pill`, padding 4.
- **Thumb:** `glassFillStrong` (light: `#FFFFFF` at 0.95) + `e1`, radius `pill`. It slides with `spring.snappy`; positions are measured via `onLayout`.
- **Labels:** `subhead` 600. Selected uses `text`, unselected `textSecondary`.
- **Roles:** container `tablist`, segments `tab` with `selected`. On web, arrow keys move selection.

### 3.6 `TextField`, `OTPInput`, `Checkbox`, `Switch`

```ts
export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;                          // visible by default (no placeholder-as-label)
  hideLabel?: boolean;                    // search fields only: label becomes accessibilityLabel
  helperText?: string;
  error?: string;                         // replaces helper, sets accessibilityInvalid
  optional?: boolean;                     // renders "Optional" (footnote, tertiary) after label
  leadingIcon?: IconName;
  trailing?: React.ReactNode;             // e.g. clear IconButton, send button
  showCount?: boolean;                    // needs maxLength → "12/160"
  multiline?: boolean;
  minRows?: number;                       // multiline min height = 24*minRows + 28 (default 4 → 124)
  variant?: 'glass' | 'immersive';
  containerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<TextStyle>;           // applies to the TextInput (backward compatible)
}
export const TextField: React.ForwardRefExoticComponent<TextFieldProps & React.RefAttributes<TextInput>>;
```

- **Layout:** label (`label`, `text`) → 8 → field → 6 → helper/error/count row.
- **Field:** min height 52, radius `md` (16), `glassFillStrong`, 1px `controlBorder`, px16. Input text `body` (16/24) in `text`; placeholder `textTertiary`; leading icon 20 `textSecondary` at 12 gap.
- **Focus:** 2px `focusRing` border + `boxShadow: 0 0 0 4px accentSoft`. On web, also set `outlineStyle: 'none'` on the input so only the container ring shows.
- **Error:** 2px `danger` border; helper replaced by `alert-circle-outline` 16 + error text (`footnote`, `danger`); haptic warning on submit.
- **Disabled:** fill `controlTrack`, text `textDisabled`.
- **Counter:** `caption` `textTertiary`, right-aligned; it turns `warning` above 90% of `maxLength`.

```ts
export interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;      // digits only
  length?: number;                        // default 6
  onComplete?: (code: string) => void;    // fired once when value.length === length
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;                    // default true
  accessibilityLabel?: string;            // default "Verification code"
  testID?: string;
}
```

- **Mechanics:** one real `TextInput` laid over the cells (`opacity: 0.01`, absolute fill) so taps focus it and paste works. Props: `keyboardType="number-pad"`, `inputMode="numeric"`, `textContentType="oneTimeCode"`, `autoComplete="one-time-code"` (web) / `"sms-otp"` (Android), `maxLength={length}`. Non-digits are stripped.
- **Cells:** 6 cells, width `min(48, (frameWidth − 40 − 5×8) / 6)`, height 56, gap 8, radius `md`, `glassFillStrong`, 1px `controlBorder`. Digits use `numeralM`.
- **Active cell:** 2px `accent` border + a 2×24 caret blinking at 1s (static under Reduce Motion).
- **Error:** all borders `danger`, a horizontal shake (±6px, 3 cycles, 300ms; none under Reduce Motion) and a warning haptic.

```ts
export interface CheckboxProps { checked: boolean; onChange: (checked: boolean) => void; label: string; description?: string; disabled?: boolean; testID?: string }
export interface SwitchProps { value: boolean; onValueChange: (v: boolean) => void; accessibilityLabel: string; disabled?: boolean; testID?: string }
```

- **Checkbox:** the whole row is pressable (min height 44, role `checkbox`). The box is 24×24, radius 7, 1.5px `controlBorder`. Checked: `accent` fill + white `checkmark` 16. The label is `callout` `text` and wraps; the description is `footnote` `textSecondary`.
- **Switch:** wraps RN `Switch` with `trackColor={{ false: controlBorder, true: accent }}`, `thumbColor="#FFFFFF"`, `ios_backgroundColor={controlBorder}`, and on web `activeThumbColor="#FFFFFF"` / `activeTrackColor={accent}`. The off track uses `controlBorder` so it meets 3:1.

### 3.7 `ListRow` and `ListGroup` (SettingsRow)

```ts
export interface ListRowProps {
  title: string;
  subtitle?: string;
  leading?: IconName | React.ReactNode;   // IconName renders a 32×32 tile
  leadingTone?: Tone;                     // tile: `${tone}Soft` bg + tone icon; default 'accent'
  value?: string;                         // right-aligned secondary text (e.g. "Dark", "1.0.0")
  trailing?: 'chevron' | 'none' | React.ReactNode; // default 'chevron' when onPress
  badge?: number | string;                // small accent count/label pill before chevron
  switchValue?: boolean;                  // renders Switch; row press toggles; role 'switch'
  onSwitchChange?: (v: boolean) => void;
  destructive?: boolean;                  // title + icon in `danger`, no chevron
  disabled?: boolean;
  onPress?: () => void;
  accessibilityHint?: string;
  testID?: string;
}
export interface ListGroupProps {
  title?: string;                         // overline above the group
  titleAccessory?: React.ReactNode;       // e.g. <Badge label="Demo" />
  footer?: string;                        // footnote below the group
  children: React.ReactNode;              // ListRow[]
  style?: StyleProp<ViewStyle>;
}
```

- **Row:** min height 56 (64 with subtitle), px16, py12, gap 12.
  - Leading tile: 32×32, radius `sm`, icon 18.
  - Title `bodyStrong`; subtitle `footnote` `textSecondary`; value `callout` `textSecondary`.
  - Chevron: `chevron-forward` 18 `textTertiary`. Pressed: `controlTrack` background.
- **Group:** a `GlassSurface level="card" radius="xl"`. Hairline separators (`StyleSheet.hairlineWidth`, `separator`) are inset 60 from the left with a leading tile, otherwise 16; no separator after the last row.
  - Title: `overline` `textTertiary`, 8 above the card, inset 16.
  - Footer: `footnote` `textSecondary`, 8 below, inset 16.

### 3.8 `Avatar` and `AvatarStack`

```ts
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'; // 24 / 32 / 40 / 56 / 88
export interface AvatarProps {
  name: string;
  size?: AvatarSize;                      // default 'md'
  ring?: 'none' | 'host' | 'speaking';    // host: 2px accent ring (offset 2); speaking: 3px immersive.speaking, pulsing
  status?: 'none' | 'muted' | 'hand';     // 16px badge bottom-right
  variant?: 'glass' | 'immersive';
  decorative?: boolean;                   // default true when a name label is adjacent
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}
export interface AvatarStackProps {
  names: string[];
  max?: number;                           // default 3, then "+N" bubble
  size?: 'xs' | 'sm' | 'md';              // default 'sm'
  accessibilityLabel?: string;            // default "Wade, Ava and 2 others"
  style?: StyleProp<ViewStyle>;
}
```

- **Avatar:** a circle with a gradient from §2.1.4 and initials (first letter of the first and last word, uppercase) in Barlow 600 at `size × 0.4`, white. It has a 2px border in `glassChromeSolid` (immersive: `#0B1226`) so stacked avatars separate.
- **Status badges:** muted is `mic-off` 10 on a `#0A0F1E` circle; hand is `hand-left` 10 on `warning` (light) / `#FFC56B` (dark).
- **Stack:** overlap −6 (xs) / −8 (sm) / −10 (md); the first avatar is on top. The "+N" bubble is the same size, `controlTrack` fill, `caption` 600 `textSecondary`.

### 3.9 `Badge` and `LivePill`

```ts
export interface BadgeProps {
  label: string;                           // sentence case: "Verified", "Weekly", "Poll"
  tone?: Tone | 'immersive';               // default 'neutral'
  icon?: IconName;
  size?: 'sm' | 'md';                      // 22 / 26
  solid?: boolean;                         // opaque chip for overlays on CoverArt
  style?: StyleProp<ViewStyle>;
}
export interface LivePillProps {
  label?: string;                          // default "LIVE"
  elapsed?: string;                        // e.g. "12:04" → "LIVE · 12:04"
  size?: 'sm' | 'md';
  pulse?: boolean;                         // default true (off under Reduce Motion)
}
```

- **Badge:** radius `pill`, px 8/10. Label is `caption` 600 in `toneColors(colors, tone).fg`. The background is that tone's `soft` color layered over a `glassFillStrong` base (outer View `glassFillStrong`, inner absolute-fill View with the `soft` color). The base keeps the label ≥4.96:1 on cards and on raw aurora alike; without it, soft badges drop to 3.89:1 on aurora (Appendix C). Icon 12/14. Immersive tone: `immersive.glassStrong` fill, `immersive.text` label.
- **Badge `solid`:** only for overlays on `CoverArt`. Opaque `bgElevated` fill, 1px `glassBorder`, `shadow.sm`, label `caption` 600 in `text`, icon in the tone `fg`. Its contrast never depends on the cover (17.36 / 15.12).
- **LivePill:** `live` fill, label `overline` white. A leading 6px white dot with a pulse ring (§2.7). The accessibility label is "Live" or "Live for 12 minutes".

### 3.10 `ProgressRing`, `ProgressBar`, `SegmentedProgress`

```ts
export interface ProgressRingProps {
  value: number;                           // 0–1
  size?: 32 | 48 | 72 | 120;               // stroke 3 / 4 / 6 / 8
  tone?: 'accent' | 'success' | 'karma' | 'immersive';
  children?: React.ReactNode;              // center content
  label: string;                           // a11y, e.g. "Soul Sync 60 percent complete"
  animate?: boolean;                       // default true
}
export interface ProgressBarProps { value: number; height?: 4 | 6 | 8; tone?: ProgressRingProps['tone']; label: string }
export interface SegmentedProgressProps { total: number; completed: number; current?: number; size?: 'sm' | 'md'; label: string; tone?: 'accent' | 'immersive' }
```

- **Ring:** SVG track in `controlTrack` (immersive: `rgba(255,255,255,0.16)`); the progress stroke has round caps and a gradient (accent: light `#5B84E6 → #305DC7`, dark `#7FA6FF → #3D6BE0`; success: `success`; karma: `karmaPoints`). It starts at 12 o'clock and animates `strokeDashoffset` over `slower` with `enter` easing. Role `progressbar` with `accessibilityValue { min: 0, max: 100, now }`.
- **Bar:** radius `xs`, track `controlTrack`, same fill colors.
- **SegmentedProgress:** `total` segments (`flex: 1`, gap 4, height 6 / sm 4, radius `pill`). Completed segments are `accent`; current is `accent` at 0.35; upcoming is `controlTrack`. Its label reads, e.g., "3 of 7 days complete".

### 3.11 `StatTile`, `SectionHeader`, `Divider`

```ts
export interface StatTileProps {
  label: string;                           // "Day streak"
  value: string;                           // "5"
  unit?: string;                           // "days"
  icon?: IconName;
  tone?: 'accent' | 'karma' | 'success' | 'warning';
  caption?: string;                        // "Keep it gentle"
  onPress?: () => void;
  accessibilityLabel?: string;             // default `${value} ${unit ?? ''} ${label}`
}
export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  count?: number;                          // neutral Badge after the title
  actionLabel?: string;                    // GhostButton sm, right-aligned ("See all")
  onAction?: () => void;
  first?: boolean;                         // suppresses the 12 top margin
  style?: StyleProp<ViewStyle>;
}
export interface DividerProps { inset?: number; style?: StyleProp<ViewStyle> }
```

- **StatTile:** `GlassSurface card`, radius `lg`, padding 16, min height 104, used in a 3-up row (`flex: 1`, gap 12).
  - Top: a 28×28 tone tile with a 16 icon.
  - Then `value` in `numeralM`, followed inline by `unit` in `footnote` `textSecondary`.
  - `label` in `footnote` `textSecondary`; `caption` in `caption` `textTertiary`.
  - Pressable tiles scale 0.985 and carry no chevron.
- **SectionHeader:** `title3` (role header) + optional count badge, then `subtitle` in `footnote` `textSecondary`. The action sits right-aligned on the title baseline. `marginTop` is 12 unless `first`.
- **Divider:** hairline `separator`.

### 3.12 `EmptyState`, `ErrorState`, `Illustration`

```ts
export type IllustrationName =
  | 'rooms' | 'feed' | 'saved' | 'caughtUp' | 'search' | 'error' | 'notFound' | 'verify'
  | 'achievements' | 'insights' | 'ledger' | 'comments' | 'practice' | 'course' | 'offline';
export interface IllustrationProps { name: IllustrationName; size?: number /* 120 */; tone?: 'default' | 'immersive' }
export interface EmptyStateProps {
  illustration?: IllustrationName;         // default 'rooms' (back-compat)
  title: string;
  body: string;
  actionLabel?: string;                    // PrimaryButton md (not full width)
  onAction?: () => void;
  secondaryLabel?: string;                 // GhostButton
  onSecondary?: () => void;
  compact?: boolean;                       // 72px art, tighter spacing (inline in lists)
  inCard?: boolean;                        // default true → GlassSurface subtle, radius xl, padding 24
}
export interface ErrorStateProps {
  title?: string;                          // default "Something went wrong"
  body?: string;                           // default "Please try again in a moment."
  onRetry?: () => void;                    // renders PrimaryButton (retryLabel)
  retryLabel?: string;                     // default "Try again"
  actionLabel?: string;                    // alternative CTA (e.g. "Back to rooms")
  onAction?: () => void;
  illustration?: IllustrationName;         // default 'error'
}
```

- **Layout:** a centered column — art → 16 → title (`title3`, centered) → 8 → body (`callout` `textSecondary`, centered, max width 300) → 20 → actions (in a row when there are two).
- The props `title`, `body`, `actionLabel` and `onAction` are identical to today's `EmptyState`, so existing calls keep working.

**Illustrations** live in `apps/mobile/components/ui/illustrations/<Name>.tsx`. Each takes `{ size, palette }`, uses the §2.1.1 illustration palette and `useId()` gradient ids. The immersive tone uses `immersive.text` for strokes (`strokeOpacity 0.85`) and fills (`fillOpacity 0.18`), so the files contain no color literals.

| Name | Motif |
|---|---|
| `rooms` | Three overlapping circles in a ring around a small glowing center |
| `feed` | Two stacked rounded cards with text lines and a small heart |
| `saved` | A bookmark with a four-point sparkle |
| `caughtUp` | A check inside a circle with three short rays (calm sun) |
| `search` | A magnifier over two soft wave lines |
| `error` | A soft cloud with a small wavy line (gentle, not alarming) |
| `notFound` | A dotted path curving off to a small compass ring |
| `verify` | A rounded shield with a check |
| `achievements` | A ribbon medal with a star cut-out |
| `insights` | Two overlapping orbit ellipses with dots |
| `ledger` | Three stacked rounded coins with a leaf |
| `comments` | Two speech bubbles, one lavender |
| `practice` | A glowing orb with two concentric rings (lotus-like, abstract) |
| `course` | An open book with a small leaf |
| `offline` | A cloud with a small dot and a slash |

### 3.13 `Skeleton`, `SkeletonText`, `SkeletonCard`

```ts
export interface SkeletonProps { width?: DimensionValue; height?: number; radius?: RadiusToken | number; style?: StyleProp<ViewStyle> }
export interface SkeletonTextProps { lines?: number /* 3 */; variant?: TypeVariant /* line height source, 'body' */; lastLineWidth?: DimensionValue /* '60%' */ }
export interface SkeletonCardProps { height?: number /* 160 */; withAvatar?: boolean; lines?: number /* 2 */ }
```

- **Fill:** `controlTrack`. Opacity pulses 0.55 ↔ 1 at 1200ms (static 0.7 under Reduce Motion). No moving shimmer gradient: cheaper and calmer.
- **Accessibility:** the screen-level loading container gets `accessibilityLabel="Loading"` and `accessibilityState={{ busy: true }}`; skeleton pieces are hidden from accessibility.
- **Shape:** skeletons mirror the real layout (same radius, height and gaps) to avoid layout shift.
- **When:** show skeletons while `!hydrated` or `loading` (first load only). Pull-to-refresh keeps the content and shows the native spinner.

### 3.14 `Banner` and Toast

```ts
export interface BannerProps {
  tone?: 'info' | 'success' | 'warning' | 'danger' | 'sos'; // default 'info'
  title: string;
  message?: string;
  icon?: IconName;                         // defaults per tone (below)
  actionLabel?: string;                    // GhostButton sm in tone color, bottom-right
  onAction?: () => void;
  onDismiss?: () => void;                  // shows close IconButton ghost 32
  live?: boolean;                          // role 'alert' + announce (dynamic errors only)
  style?: StyleProp<ViewStyle>;
}
```

- **Visual:** `GlassSurface strong`, radius `lg`, padding 16, row gap 12.
  - Leading: a 32×32 tile (`${tone}Soft`) with an 18 icon in the tone color.
  - Title `headline`; message `callout` `textSecondary`; the action sits below the message, aligned right.
- **Default icons:**

| Tone | Icon |
|---|---|
| info | `information-circle-outline` |
| success | `checkmark-circle-outline` |
| warning | `time-outline` |
| danger | `alert-circle-outline` |
| sos | `heart-outline` |

`BlockerCard` (compat shim) maps `{ title, body, actionLabel, onAction }` to `<Banner tone="warning" title message actionLabel onAction />`.

```ts
// apps/mobile/components/shell/Toast.tsx
export type ToastOptions = {
  title: string;
  message?: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'karma';
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;                      // default 3200
};
export function ToastProvider({ children }: { children: React.ReactNode }): JSX.Element;
export function useToast(): { show: (o: ToastOptions) => void; hide: () => void };
```

- **Position and visual:**
  - The toast is rendered inside the frame at the top: `top = insets.top + 8`, horizontal inset 16, max width 398.
  - `GlassSurface chrome` with `blur="overlay"`, radius `lg`, padding 12/16, `e2`.
  - Icon 20 in the tone color; title `label`; message `footnote` `textSecondary`; action `GhostButton sm`.
- **Behavior:**
  - One toast at a time; a new toast replaces the current one.
  - Enter: `translateY −12 → 0` plus fade over `base`. Exit: fade over `fast`.
  - Tapping dismisses it. A success or warning toast triggers the matching haptic.
- **Accessibility:** `accessibilityLiveRegion="polite"` and `AccessibilityInfo.announceForAccessibility(title)`.

### 3.15 `BottomSheet` and `ConfirmSheet`

```ts
export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;                          // title2, role header; focus target on open
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;                // pinned under content (buttons)
  variant?: 'glass' | 'immersive';         // immersive: dark glass regardless of scheme
  dismissible?: boolean;                   // default true (backdrop tap, Escape, drag)
  showHandle?: boolean;                    // default true
  maxHeightRatio?: number;                 // default 0.9 of frame height
  accessibilityLabel?: string;
  testID?: string;
}
```

- **Mechanics:**
  - RN `Modal` with `transparent`, `animationType="none"` and `statusBarTranslucent`; `onRequestClose` → `onClose` when dismissible.
  - Keep the Modal mounted during the exit animation (internal `mounted` state, unmounted after `slow` ms via `setTimeout`).
  - Backdrop `scrim` (immersive: `immersive.scrim`) fades over `base`. The sheet slides up with `spring.sheet` (Reduce Motion: fade only).
  - On web, the Escape key closes it (add a `keydown` listener while visible).
- **Visual:**
  - `GlassSurface sheet` with `blur="sheet"` and top radius `xxl` (32). On the floating desktop frame, all corners are 32 and the sheet floats 12 above the frame bottom.
  - Handle: 36×5, `controlTrack`, 8 from the top.
  - Padding: 24 sides, 12 top below the handle, bottom `insets.bottom + 20`. Scrolls internally beyond `maxHeightRatio`.
- **Frame-aware:** width = `useFrame().width`, centered horizontally, bottom aligned to the frame bottom (`useFrame().offsetBottom`), because a web `Modal` portals to `<body>`.
- **Drag to dismiss** (SHOULD): pan down over 80px or with velocity > 800 closes the sheet. Use the gesture-handler v3 hook API (`usePanGesture` + `GestureDetector`); the legacy `Gesture.Pan()` builder is acceptable.

```ts
// apps/mobile/components/shell/ConfirmSheet.tsx
export interface ConfirmSheetProps {
  visible: boolean;
  title: string;                           // "Log out?"
  message?: string;
  confirmLabel: string;                    // "Log out"
  cancelLabel?: string;                    // default "Cancel"
  tone?: 'accent' | 'danger';              // default 'accent'
  icon?: IconName;                         // optional 48px tone tile above title
  variant?: 'glass' | 'immersive';
  onConfirm: () => void;
  onCancel: () => void;
}
```

Layout: the optional icon tile, then the title (`title2`) and message (`body` `textSecondary`), then one row of `SecondaryButton` (cancel) and `PrimaryButton` (confirm, tone), each `flex: 1` with gap 12.

### 3.16 `GlassTabBar`

```ts
// apps/mobile/components/shell/GlassTabBar.tsx
import type { BottomTabBarProps } from 'expo-router/js-tabs';
export const TAB_ITEMS: readonly {
  name: 'home' | 'rooms' | 'feeds' | 'account';
  label: string; icon: IconName; iconActive: IconName;
}[] = [
  { name: 'home',    label: 'Home',    icon: 'home-outline',          iconActive: 'home' },
  { name: 'rooms',   label: 'Rooms',   icon: 'people-outline',        iconActive: 'people' },
  { name: 'feeds',   label: 'Feeds',   icon: 'chatbubbles-outline',   iconActive: 'chatbubbles' },
  { name: 'account', label: 'Account', icon: 'person-circle-outline', iconActive: 'person-circle' },
];
export function GlassTabBar(props: BottomTabBarProps): JSX.Element;
```

- **Position:**
  - The root is **absolutely positioned**, so scenes extend underneath and content scrolls under the glass: `left: 16`, `right: 16`, `bottom: max(insets.bottom − 6, 14)`, `height: 64`.
  - The wrapper uses `pointerEvents="box-none"`.
  - Only routes listed in `TAB_ITEMS` render (the hidden `karma` route is skipped).
- **Visual:** `GlassSurface chrome` with `blur="chrome"`, radius `pill`, `e2` + highlight.
  - Items are `flex: 1`: a 24 icon, then 2, then the label in `caption` (active 600 `textAccent`, inactive 500 `textSecondary`).
  - **Lens:** behind the active item, a pill inset 6 from the bar (height 52, width = item width − 8) in `accentSoft` with a 1px `accentBorder`. It slides with `spring.snappy` (jumps under Reduce Motion).
- **Behavior:**
  - On press, emit `tabPress` (`canPreventDefault: true`). If the tab is not focused and the event is not prevented, call `navigation.navigate(route.name, route.params)`.
  - If the tab is already focused, `Screen` scrolls to top via `useScrollToTop`.
  - Long press emits `tabLongPress`. Haptic is `selectionAsync`; the icon scales to 0.92 while pressed.
- **Badge:** Rooms shows the 8px accent dot while `pendingFeedbackSession != null`, and its accessibility label becomes "Rooms, feedback pending".
- **Accessibility:** container `tablist`; items `tab` with `selected`, labelled with the visible label. The tour script selects `getByRole('tab', { name: 'Rooms' })`.
- **Keyboard:** the bar hides while the software keyboard is shown (Android), using `Keyboard` listeners.

### 3.17 `Screen`, `ScreenHeader`, `ActionBar`

```ts
// apps/mobile/components/Screen.tsx
export interface ScreenProps {
  children: React.ReactNode;
  title?: string;                         // compact-bar title; also the large title unless `largeTitle`
  subtitle?: string;                      // under the large title (large) / first content line (compact)
  eyebrow?: string;                       // overline above the large title
  largeTitle?: React.ReactNode;           // custom large-title block (Home greeting)
  header?: 'large' | 'compact' | 'none';  // default: showTabs ? 'large' : 'compact'
  back?: boolean | (() => void);          // default: !showTabs; true → router.back() or replace('/(tabs)/home')
  headerLeft?: React.ReactNode;           // shown when no back button (e.g. LogoMark on Home)
  headerRight?: React.ReactNode;          // icon buttons, placed LEFT of the SOS chip
  showSos?: boolean;                      // default true
  sessionId?: string;                     // forwarded to SosButton/SosSheet
  showTabs?: boolean;                     // default false; true on the 4 tab roots → tab-bar clearance
  scroll?: boolean;                       // default true
  refreshable?: boolean;                  // default false (tab roots: true)
  onRefresh?: () => Promise<void> | void; // default AppContext.refresh
  footer?: React.ReactNode;               // sticky ActionBar content
  background?: AuroraVariant;             // default 'default'
  keyboardAware?: boolean;                // KeyboardAvoidingView (iOS 'padding'); forms only
  contentStyle?: StyleProp<ViewStyle>;
  scrollRef?: React.RefObject<ScrollView | null>;
  testID?: string;
  /** @deprecated ignored — SOS is always in the header */ sosPlacement?: 'top' | 'bottom';
}
```

- **Structure:** `View(flex 1)` → `AppBackground` → `Animated.ScrollView` (or `View` when `scroll={false}`) → `NavBar` (absolute, top) → `ActionBar` (absolute, bottom, if `footer`).
- **Scroll content padding:**
  - Top: `insets.top + navBarHeight` (52).
  - Sides: 20.
  - Bottom: `showTabs ? tabBarClearance : footer ? actionBarClearance : insets.bottom + 32`.
  - Children are separated by `gap: 16`.
- **Scroll wiring:** `useScrollToTop(scrollRef)` from `expo-router/react-navigation`. `RefreshControl` is included only when `refreshable`, with `tintColor = textSecondary`.
- **Celebration:** no longer rendered here; `CelebrationHost` lives in the root layout.

**`ScreenHeader` (NavBar plus large title)**

- **NavBar:** absolute, `height insets.top + 52`, horizontal padding 12.
  - Left slot: back `IconButton` (`chevron-back`, glass 40, label "Back") or `headerLeft`.
  - Center: the compact title (`headline`, one line, max width = bar − 2×(slot widths)).
  - Right slot: `headerRight` items (gap 8), then the SOS chip, always rightmost.
- **NavBar background:** a `GlassSurface chrome` with `blur="chrome"`, radius 0 and a bottom hairline. **Its own opacity** animates: `large` uses `interpolate(scrollY, [8, 40], [0, 1])`; `compact` uses `[0, 8]`.
- **Compact title:** `large` uses opacity `interpolate(scrollY, [28, 52], [0, 1])`; `compact` keeps it at 1.
- **Large title block** (first scroll child, `large` mode only): `eyebrow` (`overline` `textTertiary`), then 4, then `title` (`largeTitle`), then 4, then `subtitle` (`callout` `textSecondary`). Padding top 4, bottom 4. `largeTitle` replaces the default block.
- **`header="none"`:** no NavBar. The screen still gets the top inset, and the SOS chip is placed by the screen itself (immersive screens use `SosButton variant="immersive"` in their own top bar).

**`ActionBar`**

```ts
export interface ActionBarProps { children: React.ReactNode; variant?: 'glass' | 'immersive' | 'plain' }
```

- **Position and visual:** absolute bottom, full width. `GlassSurface chrome` with `blur="chrome"` and a top hairline, `e3`. Padding: top 16, sides 20, bottom `max(insets.bottom, 16) + 12`. `Screen` measures its height via `onLayout` and uses it for the clearance.
- **Children:** laid out in a row, gap 12. A single primary may be `fullWidth`. With two actions, the secondary or ghost goes left and the primary right, both `flex: 1`.

**Layout helpers** (`components/shell/layout.ts`)

```ts
export const NAV_BAR_HEIGHT = 52;
export const TAB_BAR_HEIGHT = 64;
export function useTabBarClearance(): number;      // 64 + max(insets.bottom - 6, 14) + 24
export function useActionBarClearance(measured?: number): number;
export function useTabBarBottom(): number;         // max(insets.bottom - 6, 14)
```

### 3.18 `SosButton` (SOS chip)

```ts
// apps/mobile/components/SosButton.tsx
export interface SosButtonProps {
  sessionId?: string;                      // enables "Quietly alert the host" in the sheet
  variant?: 'glass' | 'immersive';         // default 'glass'
  compact?: boolean;                       // icon-only 36×36 circle (very narrow bars)
  testID?: string;
}
```

- **Visual:** height 36, px12, radius `pill`, fill `sosFill`, 1px `sosBorder`. Content: `heart` 16 + "SOS" (Barlow 700, 13/16, letter-spacing 0.6) in `sos`. The pressable box is 44 tall with the 36 chip centered inside it. The immersive variant uses the `immersive.sos*` colors. The rainbow ring is removed.
- **Behavior:** press scales to 0.96 with a medium haptic and opens `SosSheet` (local `visible` state, `sessionId` forwarded). There is **no floating variant**.
- **Accessibility:** label "SOS, get support now"; hint "Opens a breathing exercise and helplines".

### 3.19 `PressableScale`, `GlowOrb`, `RatingScale`, `CoverArt`, `LogoMark`, `StaggeredFadeIn`

```ts
export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  scaleTo?: number;                        // default 0.97
  haptic?: 'light' | 'medium' | 'selection' | 'none'; // default 'none'
  style?: StyleProp<ViewStyle>;
  focusRadius?: number;                    // web focus ring radius
}
```

`Animated` scale uses `spring.press`. The component adds the web focus ring and hover overlay, honors Reduce Motion (no scale) and passes all accessibility props through.

```ts
export interface GlowOrbProps {
  size?: number;                           // default 160
  mode?: 'static' | 'idle' | 'breathe';    // idle: 0.96↔1.04 / 4s; breathe: driven by `progress`
  progress?: SharedValue<number>;          // 0 (exhaled) → 1 (inhaled); from useBreathCycle
  tone?: 'accent' | 'immersive';
  children?: React.ReactNode;              // centered (e.g. phase label)
}
```

SVG layers:

1. A halo circle at 1.6× size: radial `accent` 0.35 → 0.
2. A core at 1×: radial `#FFFFFF` 0.95 at the center → `#BFD0FF` (light) / `#7FA6FF` (immersive) at 0.7 → `accent` 0.9 at the edge.
3. An inner ring stroke `rgba(255,255,255,0.5)` at 1.5px.

In breathe mode the scale is `0.82 + 0.18 × progress`. Decorative.

```ts
// packages/ui/src/components/useBreathCycle.ts
export type BreathPhase = 'inhale' | 'hold' | 'exhale';
export interface BreathPattern { inhale: number; hold: number; exhale: number } // seconds; hold may be 0
export function useBreathCycle(pattern: BreathPattern, running: boolean): {
  progress: SharedValue<number>;   // 0 exhaled → 1 inhaled; pass to <GlowOrb mode="breathe" progress>
  phase: BreathPhase;              // React state; changes only at phase boundaries
  secondsLeft: number;             // seconds left in the current phase; updates at 1 Hz
};
```

- Inhale animates `progress` 0 → 1 over `inhale` seconds with `motion.easing.breathe`, hold keeps it at 1, and exhale animates 1 → 0. It loops while `running`.
- When `running` turns false, the cycle freezes at its current value. When it turns true again, it restarts at inhale.
- **Reduce Motion:** `progress` jumps to its target at each phase boundary, while `phase` and `secondsLeft` still update.
- **Timing:** use one `setTimeout` per phase boundary plus a 1 Hz interval for `secondsLeft`, never a per-frame `setState`.

```ts
// packages/ui/src/haptics.ts
export type HapticKind = 'selection' | 'light' | 'medium' | 'success' | 'warning';
export function haptic(kind: HapticKind): void; // §2.7 mapping; Platform.OS === 'web' → no-op; never throws
```

```ts
export interface RatingScaleProps {
  label: string;                           // "Understanding"
  description?: string;
  value: number | null;                    // null = unrated (NO default 0)
  onChange: (value: number) => void;
  min?: number; max?: number;              // 0–5
  lowLabel?: string;                       // default "Not yet"
  highLabel?: string;                      // default "Fully"
  color?: string;                          // dimension color (theme.colors.karma*)
  disabled?: boolean;
  testID?: string;
}
```

- **Layout:** the label in `headline`, then the description in `footnote` `textSecondary`, then 12, then a row of 6 circles (0–5, `space-between`, each 44×44), then the low/high labels in `caption` `textTertiary` under the ends.
- **States:**
  - Unrated: `glassFillStrong`, 1px `controlBorder`, number `textSecondary`.
  - Values ≤ selected (trail): `color` at 0.18 fill with a `color` border.
  - Selected: solid `color` fill and a scale pop. The number is `#FFFFFF` in light and `#0A0F1E` in dark (dark dimension colors are light tints).
- **Accessibility:** container `radiogroup` with the label; each circle is a `radio` with `checked` and label "3 of 5". Selection haptic.
- **Compat:** `RatingSlider` maps `{ label, value, onChange }` to `RatingScale`, treating value 0 as `null`.

```ts
// apps/mobile/components/ui/CoverArt.tsx
export interface CoverArtProps {
  variant: CoverVariant;
  motif?: CoverMotif;                      // default per §2.1.5
  height?: number;                         // default 120
  radius?: number;                         // default 0 (flush inside a clipped card); standalone 20
  children?: React.ReactNode;              // overlay content (badges) — positioned by caller
  style?: StyleProp<ViewStyle>;
}
export function coverFor(kind: 'program' | 'course' | 'room' | 'post', key: string): { variant: CoverVariant; motif: CoverMotif };
```

The gradient follows §2.1.5. Motifs are drawn as an SVG overlay with `MOTIF_STROKE` at 1.5–2px and round caps:

| Motif | Drawing |
|---|---|
| `waves` | Three sine paths across the width at 55/68/80% height, opacity 0.55/0.4/0.28 |
| `orb` | A circle (r = 28% of height) at (72%, 40%) with a radial white 0.5 → 0, plus a ring |
| `rings` | Three concentric circles centered at (80%, 30%) with radii 18/30/44% of height |
| `petals` | Five stroked ellipses rotated around (75%, 45%) |
| `lines` | Four diagonal parallel lines rising left to right from the bottom-left |

Decorative.

```ts
// apps/mobile/components/brand/LogoMark.tsx
export interface LogoMarkProps { size?: number /* 40 */; variant?: 'plain' | 'glass' | 'onDark'; accessibilityLabel?: string /* "iSangha" */ }
```

- `plain` is today's image (`assets/icon.png`).
- `glass` wraps it in a circular `GlassSurface strong` of `size + 16` with `e1`.
- `onDark` adds a soft white radial halo behind it.

`StaggeredFadeIn` keeps its API. It moves to the §2.7 stagger tokens (40ms, max 6) and does nothing under Reduce Motion.

### 3.20 Compatibility shims (WP1) — removed in finalization (§7.6)

| Shim | Behavior |
|---|---|
| `BlockerCard` (`@isangha/ui`) | Renders `Banner tone="warning"` |
| `RatingSlider` (`@isangha/ui`) | Renders `RatingScale` (0 → null) |
| Static `colors`, `spacing`, `radius`, `fontSize` (`@isangha/ui`) | Light legacy values with `/** @deprecated */` JSDoc |
| `components/motion/AnimatedPressable.tsx` | Re-exports `PressableScale` with `scaleTo 0.97` and `haptic 'light'` (today's behavior) |
| `components/motion/ProgressRing.tsx` | Old props `{ progress, label, centerText, onDark, size = 56 }` mapped to `ProgressRing` (`size` snapped to 48/72, `tone = onDark ? 'immersive' : 'accent'`) |
| `components/ui/Skeleton.tsx` | Re-exports `Skeleton` from `@isangha/ui` |
| `components/brand/BrandGradient.tsx` | Same props. `ART_GRADIENTS` variants mapped to cover palettes: `navy`→`night`, `rainbow`→`lavender`, `calm`→`lavender`, `stress`→`ocean`, `grief`→`dusk`, `practice`→`ocean`, `course`→`dawn`, `feed`→`ocean` |
| `components/brand/CardArtHeader.tsx` | Renders `CoverArt` with the mapped variant and `height` (label text dropped) |

---

## 4. App shell

### 4.1 Provider tree (`app/_layout.tsx`, WP1)

```tsx
<GestureHandlerRootView style={{ flex: 1 }}>
  <ThemeProvider>                         {/* lib/theme.tsx → @isangha/ui ThemeProvider */}
    <AppProvider>
      <NavThemeBridge>                    {/* expo-router ThemeProvider; background = colors.bg */}
        <WebFrame>                        {/* centered column on web/tablet + FrameProvider */}
          <ToastProvider>
            <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />   {/* expo-status-bar */}
            <Stack screenOptions={rootScreenOptions}>{/* §4.4 */}</Stack>
            <CelebrationHost />           {/* reads AppContext.celebration → <CelebrationOverlay/> */}
          </ToastProvider>
        </WebFrame>
      </NavThemeBridge>
    </AppProvider>
  </ThemeProvider>
</GestureHandlerRootView>
```

- **Fonts:** `useFonts({ Barlow_300Light, Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold, Barlow_700Bold })`. Keep `SplashScreen.preventAutoHideAsync()` and hide the splash once the fonts load. Keep the existing web LogBox ignore for the transform-origin warning.
- **`NavThemeBridge`:** `import { ThemeProvider as NavThemeProvider, DarkTheme, DefaultTheme } from 'expo-router'`. Pass `{ ...base, colors: { ...base.colors, background: colors.bg, card: colors.bg, text: colors.text, border: colors.separator, primary: colors.accent } }` so navigator scenes never flash white or grey.
- **`StatusBar`:** immersive screens render their own `<StatusBar style="light" />`, which takes precedence while mounted.
- **Safe area:** expo-router already mounts `SafeAreaProvider` at the root. Do not add another.

### 4.2 Phone frame on web and tablets (`components/shell/WebFrame.tsx`)

`WebFrame` measures the window (`useWindowDimensions`) and renders one of three modes. It applies on **web and on native windows ≥600pt wide** (iPad, because `ios.supportsTablet` is true).

| Mode | Condition | Frame |
|---|---|---|
| `full` | width < 500 (phones, narrow browser) | Fills the window, no border. `FrameProvider` gets the window size. |
| `column` | width ≥ 500 and (width < 1024 or height < 760) | `width: 430`, full height, centered horizontally, 1px `glassBorder` left/right, `e2` |
| `floating` | width ≥ 1024 and height ≥ 760 | `width: 430`, `height: min(vh − 48, 932)`, radius 36, centered on both axes, 1px `glassBorder`, `e2` + `highlight`, `overflow: 'hidden'` |

- **Outside the frame:** `<AppBackground variant="default" scale={1.25} />` fills the window behind everything. In `floating` mode, a quiet lockup MAY sit 24px from the bottom-left: `LogoMark` 24 + "iSangha" (`footnote`, `textSecondary`).
- **Inside the frame:** `position: 'relative'` (the RN-web default), so absolutely positioned shell parts (tab bar, toasts, action bars) anchor to the frame, not the window.
- **`FrameProvider` value:**

```ts
export interface FrameInfo { width: number; height: number; mode: 'full' | 'column' | 'floating'; offsetTop: number; offsetBottom: number }
export function useFrame(): FrameInfo;   // falls back to window size when no provider
```

- **Layout widths:** screens MUST use `useFrame().width` (carousels, OTP cells, grids), never `useWindowDimensions().width`.
- **Overlays:** `BottomSheet` and `CelebrationOverlay` portal to `<body>` on web, so they position themselves from `useFrame()`. They use frame width, are centered, and in `floating` mode sit `offsetBottom` above the window bottom.
- **Web global CSS** (`apps/mobile/lib/web/globalStyles.ts`, injected once from the root layout via a `<style>` tag, web only):

```css
html, body, #root { height: 100%; }
body { margin: 0; background: var(--isg-bg); overscroll-behavior: none;
       -webkit-font-smoothing: antialiased; -webkit-tap-highlight-color: transparent; }
::selection { background: rgba(48, 93, 199, 0.24); }
[data-isg-frame] * { scrollbar-width: none; }
[data-isg-frame] *::-webkit-scrollbar { display: none; }
input, textarea { caret-color: var(--isg-accent); }
```

On every scheme change, set `--isg-bg` / `--isg-accent` on `document.documentElement`, set `document.documentElement.style.colorScheme` to `light`/`dark`, and update (or create) `<meta name="theme-color">` to `colors.bg`.

### 4.3 Safe areas

- Only shell components read `useSafeAreaInsets()`: `Screen`, `ScreenHeader`, `ActionBar`, `GlassTabBar`, `Toast`, `BottomSheet`, and the immersive top bars and docks in `rooms/call` and `practices/session`. **Screens never add their own inset padding.**
- **Top:** the NavBar owns `insets.top`. Content starts at `insets.top + 52`.
- **Bottom:** the tab bar, ActionBar or the default bottom padding owns `insets.bottom` (§4.7).
- **Orientation:** portrait only (`app.json` `"orientation": "portrait"`, unchanged).

### 4.4 Navigation and presentation

**Root `Stack`** (`rootScreenOptions = { headerShown: false, animation: 'slide_from_right', gestureEnabled: true, contentStyle: { backgroundColor: colors.bg } }`). Per-route overrides:

| Route | Options |
|---|---|
| `index` | `animation: 'none'` |
| `onboarding/splash`, `onboarding/intro` | `animation: 'fade'`, `gestureEnabled: false` |
| `(tabs)` | `animation: 'fade'` |
| `rooms/waiting` | `animation: 'fade'` |
| `rooms/call` | `animation: 'fade'`, `gestureEnabled: false` |
| `karma/feedback` | `gestureEnabled: false` |
| `practices/session` | `animation: 'fade'`, `gestureEnabled: false` |
| `rooms/create`, `feeds/create` | `presentation: 'modal'`, `animation: 'slide_from_bottom'` |
| `dev/ui-gallery`, `+not-found` | default |

**Tabs** (`app/(tabs)/_layout.tsx`) replace the current `Stack`:

```tsx
import { Tabs } from 'expo-router/js-tabs';   // the root `Tabs` export from 'expo-router' is deprecated in SDK 58
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false, animation: 'fade', lazy: true, freezeOnBlur: true,
                       sceneStyle: { backgroundColor: colors.bg } }}>
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="rooms" options={{ title: 'Rooms' }} />
      <Tabs.Screen name="feeds" options={{ title: 'Feeds' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
      <Tabs.Screen name="karma" options={{ href: null }} />
    </Tabs>
  );
}
```

**Navigation rules**

- **Tab roots** have no back button. Switching tabs never adds history (the navigator handles it).
- **Pushed screens** have a back button. If `router.canGoBack()` is false (deep link or web refresh), back calls `router.replace('/(tabs)/home')`.
- **Finished flows replace, never push**, so Back never re-enters a completed step:
  - splash → intro
  - verify → soul-sync / home
  - waiting → call
  - call → feedback
  - feedback complete → home
  - room created → `/rooms/my`
  - post published → back to the previous screen
- **Gated actions route to the unblock step:**
  - Soul Sync gate → `/soul-sync`
  - Karma gate → `/karma/feedback` (or `/karma/pending` when the user has more than one pending session)
- **Invalid params** (unknown room, post, program or course id, or a missing `roomId`) render `ErrorState` with a way back. They never crash and never fall through to the Expo "Unmatched Route" page.
- **`app/+not-found.tsx`** (new) handles unknown paths (§5.1.2).

### 4.5 Floating tab bar

The spec is in §3.16. Rules at shell level:

- It is visible **only** on the four tab roots. Pushed screens live in the root `Stack` above the tab navigator, so the bar is hidden there automatically. Remove all `showTabs` usage from non-tab screens.
- Width = frame width − 32. It never touches the frame edges and is never wider than 398.
- Content scrolls underneath it. Glass blur and a minimum 0.72-opacity fill keep labels legible (Appendix C: inactive label 7.27:1 light, 8.98:1 dark).

### 4.6 Header behavior by screen type

| Screen type | `header` | Back | Title behavior | Examples |
|---|---|---|---|---|
| Tab root | `large` | none | Large title in content; compact title fades in from scroll 28 → 52; glass fades in from 8 → 40 | Rooms, Feeds, Account |
| Home | `large` + `largeTitle` | none (`headerLeft` = `LogoMark glass` 32) | Greeting block is the large title; compact "Today" fades in | Home |
| Detail with hero | `large` + `largeTitle` | yes | Hero shows the big title; compact title (entity name) fades in | Room, Post, Practice, Course detail |
| Utility / list | `compact` | yes | Title always visible; glass appears after 8px scroll | Settings, Help, Pending feedback, Ledger |
| Form / modal | `compact` | `headerLeft` = `GhostButton` "Cancel" | Title always visible; submit in `headerRight` (`PrimaryButton sm`) or `ActionBar` | Create post, Create room, Edit profile |
| Onboarding | `none` (custom layout, §5.2) | top-left back `IconButton` where applicable | — | Login, Signup, Verify, Soul Sync |
| Immersive | `none` | custom | Custom top bar with title, LIVE/elapsed and immersive SOS | Call, Practice session, Waiting room |

### 4.7 Scroll padding and clearance (nothing hides under the tab bar, action bar or SOS)

| Region | Formula | Phone with home indicator (inset 34) | Web (inset 0) |
|---|---|---|---|
| Content top | `insets.top + 52` | 59 + 52 = 111 (Dynamic Island inset) | 52 |
| Tab root bottom | `64 + max(insets.bottom − 6, 14) + 24` | 116 | 102 |
| Footer screen bottom | `measured ActionBar height + 24` | ≈ 76 + 34 + 24 = 134 | ≈ 100 |
| Other screens bottom | `insets.bottom + 32` | 66 | 32 |

- **SOS** lives in the NavBar's right slot, so it never overlaps content. The NavBar gains its glass background as soon as content scrolls beneath it.
- **Keyboard:** form screens set `keyboardAware`. Every `ScrollView` uses `keyboardShouldPersistTaps="handled"` and `keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}`. A focused input must stay visible above the keyboard and the action bar.
- **Acceptance check:** on every tab root, scroll to the end. The last element's bottom edge must sit ≥16px above the tab bar's top edge, in both themes and both viewports.

### 4.8 SOS placement rules

- The SOS chip appears on **every screen** except `index` (the loader), `onboarding/splash` and the dev gallery. It is always the right-most item of the top bar.
- Today's `showSos={false}` on Settings, Profile and Verify identity is removed (safety-first consistency).
- On immersive screens (waiting, call, practice session), the chip uses `variant="immersive"`. In the call, it receives `sessionId` so the sheet offers "Quietly alert the host".
- There is never a floating or bottom SOS. `sosPlacement` is ignored.

### 4.9 Layering (bottom → top)

1. `AppBackground`
2. Scroll content
3. NavBar
4. ActionBar
5. GlassTabBar
6. Toast (inside the frame)
7. `BottomSheet` / `ConfirmSheet` / `SosSheet` (Modal)
8. `CelebrationOverlay` (Modal)

Only one sheet is open at a time. Opening SOS from inside another sheet first closes that sheet.

### 4.10 `app.json`, splash and status bar (WP1)

- `"userInterfaceStyle": "automatic"` (was `"light"`).
- `"splash": { "image": "./assets/splash-icon.png", "resizeMode": "contain", "backgroundColor": "#070B16" }`, matching the immersive JS splash so the hand-off is seamless. `android.adaptiveIcon.backgroundColor` stays as is.
- Android needs `expo-system-ui` for `userInterfaceStyle`. Install it in the native-build phase (`npx expo install expo-system-ui`); it is **not** part of this redesign and is not needed for web or iOS review.
- No other `app.json` changes. Never edit `ios/` or `android/` (per `apps/mobile/AGENTS.md`).

### 4.11 Web interaction details

- Pointer hover states on pressables (§3.0), with `cursor: 'pointer'` on web through `PressableScale`.
- A visible keyboard focus ring on every pressable and input. Tab order follows visual order (top bar → content → action bar → tab bar).
- `Enter` submits single-field forms (login, OTP, comment). `Escape` closes sheets.
- Horizontal carousels (intro) also advance with their Primary button, so mouse users never need to drag.

### 4.12 Performance budget

- ≤3 live blur surfaces on screen at once. In-flow cards never blur.
- `AppBackground` uses ≤6 SVG gradients and is memoized; it must not re-render on scroll.
- All animation runs on the UI thread (Reanimated shared values). No `setState` per frame; timers tick at ≤1 Hz.
- Lists in this app are small (under 30 items) and render inside `Screen`'s `ScrollView`. Do not nest `FlatList` inside it.
- Immersive drift and LIVE pulses pause when the screen is unfocused (`useIsFocused`) or under Reduce Motion.

---

## 5. Screen-by-screen specification

**Template:** each screen lists route · file · owner · shell settings, then layout (top → bottom), copy, states, primary action and navigation.

- **Shell shorthand:** `H:large|compact|none` (header), `T` (tab-bar clearance), `SOS` (SOS chip), `BG:` (aurora variant), `F` (ActionBar footer).
- **Global rules:**
  - All screens use `Screen` (immersive screens use `header="none"` and their own top bar).
  - All text uses `Text`.
  - All lists show skeletons while `!hydrated || loading` on first load.
  - Unknown ids render `ErrorState`.

### 5.1 Global routes

#### 5.1.1 Hydration loader — `/` · `app/index.tsx` · WP1

- **Layout:** `AppBackground variant="immersive"`, with a centered `LogoMark onDark` 64 breathing (scale 1 ↔ 1.04, 2.4s; static under Reduce Motion). If hydration takes longer than 3s, show "Getting things ready…" (`footnote`, `immersive.textSecondary`) 16 below the logo.
- **Logic (unchanged):** not onboarded → `/onboarding/splash`; Soul Sync blocked → `/soul-sync`; otherwise → `/(tabs)/home`, all via `<Redirect>`.

#### 5.1.2 Not found — `+not-found` · `app/+not-found.tsx` (new) · WP1

- **Shell:** `H:compact` titled "Not found", back, SOS.
- **Layout:** a vertically centered `EmptyState illustration="notFound"` with title "We couldn't find that page", body "The link may be old, or the page has moved." and action "Go to Home" (`router.replace('/(tabs)/home')`).

#### 5.1.3 Karma tab redirect — `/(tabs)/karma` · unchanged

Keep the redirect to `/account/karma`. It stays hidden (`href: null`).

### 5.2 Onboarding (WP2)

Shared onboarding layout: `components/onboarding/OnboardingLayout.tsx`, rewritten (the name is kept so existing imports compile).

```ts
export interface OnboardingLayoutProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: React.ReactNode;               // form content
  footer?: React.ReactNode;                // primary action area (pinned bottom, not glass)
  back?: boolean;                          // top-left back IconButton
  topRight?: React.ReactNode;              // defaults to <SosButton/>
  art?: React.ReactNode;                   // optional illustration above title (≤120 tall)
  variant?: 'light' | 'navy';              // kept for compatibility; 'navy' → immersive background
}
```

- **Structure:**
  - `Screen` with `header="none"`, `background="onboarding"` and `keyboardAware`.
  - Top row (height 52 + inset): back on the left, `topRight` on the right.
  - Content: 24 top, then art, then 24, then `eyebrow` (`overline` `textAccent`), title (`title1`) and subtitle (`body` `textSecondary`, 8 gap), then 28, then `children` (gap 16).
  - The footer is pinned to the bottom, with padding `20` sides and `max(insets.bottom, 16) + 8` bottom, on a transparent background (the onboarding aurora shows through).
- **Card:** forms sit in **one** `GlassCard` (padding 20) so fields read as a group.

#### 5.2.1 Splash — `/onboarding/splash` · `app/onboarding/splash.tsx`

- **Shell:** no header, no SOS, `BG:immersive` with drift.
- **Layout:** centered column.
  - `GlowOrb` (220, `idle`, immersive tone) with `LogoMark` 72 (`onDark`) centered on it.
  - Then 28, then "iSangha" in `display`, `immersive.text`.
  - Then 8, then the tagline "Unity in diversity, harmony in connection" in `callout`, `immersive.textSecondary`, centered, max width 280.
- **Motion:** the logo scales 0.92 → 1 and fades over `slower`; the tagline fades in 200ms later. Reduce Motion: all of this appears at once.
- **Behavior:** `router.replace('/onboarding/intro')` after 1800ms. Tapping anywhere skips immediately. Accessibility label: "iSangha. Unity in diversity, harmony in connection."

#### 5.2.2 Intro carousel — `/onboarding/intro` · `app/onboarding/intro.tsx` + `components/onboarding/IntroArt.tsx`

- **Shell:** `BG:onboarding`, no header row except a top bar with "Skip" (`GhostButton sm`, left) and `SosButton` (right).
- **Layout:**
  - A horizontal paged `ScrollView` (`pagingEnabled`, page width = `useFrame().width`, `onMomentumScrollEnd` plus `onScroll` on web to track the index).
  - Each page: `IntroArt` (240×240, centered, 40 from the top bar), then 32, then the title (`title1`, centered), then 12, then the body (`body` `textSecondary`, centered, max width 320).
  - Footer: page dots (8px; active 24×8 pill in `accent`, inactive `controlTrack`; `accessibilityLabel` "Page 2 of 3"), then 20, then the Primary (`lg`, `fullWidth`), then 8, then Ghost "I already have an account" → `/onboarding/login`.
- **`IntroArt`** (SVG, no emoji), one per slide:

| Slide | Art |
|---|---|
| 1 | A large `GlowOrb`-style circle with two soft rings (calm) |
| 2 | Four small avatar-like gradient circles arranged in a circle, joined by a faint ring line (community) |
| 3 | Two overlapping orbit ellipses meeting at a bright point (matching) |

  Each slide's art fades and scales from 0.96 when it becomes active.

| Slide | Title | Body | Primary |
|---|---|---|---|
| 1 | "A calm place for hard days" | "iSangha is a caring community for emotional support and everyday meditation." | "Continue" |
| 2 | "Small circles, real connection" | "Join live rooms with a few people who understand. Gentle feedback after each room keeps every circle safe." | "Continue" |
| 3 | "Matched with care" | "Soul Sync learns what you need, so we can suggest rooms that fit your energy and your schedule." | "Get started" → `/onboarding/signup` |

- **Skip** → `/onboarding/signup`. The labels "Continue" and "Get started" match the tour script's regex.

#### 5.2.3 Login — `/onboarding/login` · `app/onboarding/login.tsx`

- **Shell:** `OnboardingLayout` with `back` and `art={<LogoMark variant="glass" size={48} />}`.
- **Copy:**
  - Title "Welcome back"; subtitle "Sign in to continue your practice."
  - Field: `TextField` label "Email or phone", placeholder "you@example.com", `autoComplete="username"`, `keyboardType="email-address"`, `autoCapitalize="none"`, `returnKeyType="go"`.
- **Card content:**
  - The field, then Primary "Continue" (`lg`, `fullWidth`, disabled until valid).
  - Then a divider row: hairlines with "or" (`footnote` `textTertiary`) between them.
  - Then `SocialButtons`: "Continue with Apple" (`logo-apple`) and "Continue with Google" (`logo-google`). These are `SecondaryButton` `md` in **one row** (`flex: 1` each, gap 12, labels shortened to "Apple" / "Google" with accessibility labels "Continue with Apple" / "Continue with Google"). Apple comes first.
- **Footer:**
  - "New to iSangha? **Create an account**" (Ghost inline) → `/onboarding/signup`.
  - Then the legal line "By continuing, you agree to our Terms and Privacy Policy." (`caption` `textTertiary`, centered, plain text until URLs exist).
- **Validation:** valid email `/^\S+@\S+\.\S+$/` or phone (≥8 digits after stripping spaces, `+`, `-`). Error: "Enter a valid email or phone number."
- **Behavior:**
  - Continue → `router.push({ pathname: '/onboarding/verify', params: { contact, mode: 'login' } })`.
  - Apple/Google → `loading` on that button for 600ms, then the same path as a successful verify (`completeOnboarding()`; Soul Sync blocked ? `/soul-sync` : `/(tabs)/home`, via `router.replace`).
- **`SocialButtons`** lives at `components/onboarding/SocialButtons.tsx` (WP2).

#### 5.2.4 Sign up — `/onboarding/signup` · `app/onboarding/signup.tsx`

- **Copy:**
  - Title "Create your account"; subtitle "It takes less than a minute."
  - `TextField` "Your name": placeholder "First and last name", helper "This is how you'll appear in rooms.", `autoComplete="name"`, `textContentType="name"`.
  - `TextField` "Email or phone": as in login, `autoComplete="email"`.
  - `Checkbox`: "I'll be kind and keep what's shared in rooms confidential."
- **Primary:** "Continue" (`lg`, `fullWidth`), disabled until the name is ≥2 characters, the contact is valid and the box is checked.
- **Below the card:** the same `SocialButtons` row under an "or sign up with" divider.
- **Footer:** "Already have an account? **Sign in**" → `/onboarding/login`, plus the legal line.
- **Behavior:** `setDisplayName(name.trim())`, then push `/onboarding/verify` with `{ contact, mode: 'signup' }`.

#### 5.2.5 Verify code (OTP) — `/onboarding/verify` · `app/onboarding/verify.tsx`

- **Copy:**
  - Title: "Check your messages" (phone) or "Check your inbox" (email).
  - Subtitle: "Enter the 6-digit code we sent to {contact}." The contact is masked: email `ro•••@mail.com`, phone `+91 ••••• 43210`. With no contact param, the subtitle is "Enter the 6-digit code we sent you."
- **Card:**
  - `OTPInput` (autoFocus).
  - Then 16, then a row: "Resend code in 0:30" (`footnote` `textTertiary`, counting down). At 0 it becomes `GhostButton sm` "Resend code" → toast "We sent a new code" and the 30s countdown restarts.
  - Then `GhostButton sm` "Change email or phone" → `router.back()`.
- **Behavior:**
  - **Any 6 digits are accepted.** Do not display a hint in the UI.
  - On complete: Primary "Verify" (`lg`, `fullWidth`) shows `loading` for 600ms, then `completeOnboarding()` and `router.replace(soulSyncBlocked ? '/soul-sync' : '/(tabs)/home')`. Login mode also keeps the existing name or "Robert Fox".
  - QA hook: the code `000000` shows the error state, "That code didn't work. Check it and try again." (`danger`, below the cells), with shake and haptic. Do not document this in the UI.
  - Primary "Verify" stays disabled until 6 digits are entered.

#### 5.2.6 Soul Sync stepper — `/soul-sync` · `app/soul-sync.tsx` + `components/onboarding/SoulSync*.tsx`

The question config comes from `lib/soulSyncOptions.ts` (WP1, Appendix B): `soulSyncQuestionConfig`, `parseSoulSyncAnswer` and `serializeSoulSyncAnswer`. Multi-select answers are stored as `", "`-joined strings in the existing `soulSyncAnswers: Record<string, string>`.

**Modes:**

- **Onboarding mode** (opened when the user is blocked, i.e. fewer than 3 answers): Intro → Q1–Q5 → Done.
- **Edit mode** (opened from Account when 3 or more answers exist): starts at Q1 with answers pre-filled, has a compact header "Soul Sync" with back, and the last button reads "Save changes" → toast "Preferences saved" → `router.back()`.

**Intro step** (onboarding mode only):

- `OnboardingLayout` with eyebrow "SOUL SYNC", title "Let's find your circle" and body "Five short questions help us suggest rooms where you'll feel at home. Only you can see your answers."
- Art: the `practice` illustration at 120.
- Two neutral `Badge md` tags: "5 questions" (`list-outline`) and "About 1 minute" (`time-outline`).
- Primary "Begin" (`lg`, `fullWidth`).

**Question step layout:**

- Top row: back (`IconButton`, goes to the previous step; on Q1 → intro) · `SegmentedProgress total=5 completed={answeredCount} current={step}` (`flex: 1`, mx 12) · `SosButton`.
- Then 24, then "Question {n} of 5" (`overline` `textAccent`), then the title (`title1`), then the helper (`callout` `textSecondary`).
- Then 24, then the options:
  - **chips:** a wrapping row of `Chip variant="choice"` (gap 10). Role `checkbox` for multi-select, `radio` for single.
  - **cards:** a stack of `GlassCard` rows (min height 64, padding 16, gap 10). Each has a leading 22px radio circle (1.5px `controlBorder`; selected: `accent` fill with a white inner dot), the label (`bodyStrong`) and the description (`footnote` `textSecondary`). Selected cards get a 1.5px `accent` border and `accentSoft` fill.
  - **scale:** a `SegmentedControl`-styled 4-segment row (size md), with the selected segment's description shown below.
- **Footer:** a progress note on the left, then `GhostButton` "Skip" (optional questions only), then Primary "Next" (`lg`; "Save & continue" on Q5 in onboarding mode, "Save changes" in edit mode). The labels "Next" and "Save & continue" are matched by the tour script.
  - Progress note while fewer than 3 are answered: "Answer {3 − answered} more to unlock rooms" (`footnote` `textSecondary`, `lock-closed-outline` 14).
  - Once 3 are answered: "Rooms unlocked" (`footnote` `success`, `lock-open-outline` 14), shown with a one-time success haptic.
- **Primary state:** disabled until the current question has at least one selection, unless the question is optional.

| Q | Title | Helper | Display / select | Options (label — description) | Required |
|---|---|---|---|---|---|
| q1 | "What would you like support with?" | "Choose any that feel true right now." | chips · multi | Anxiety, Stress, Grief, Loneliness, Burnout | yes |
| q2 | "How do you like to take part?" | "There's no wrong way to be in a room." | cards · single | Listen more — "I'd mostly like to listen" · Share openly — "I'm ready to talk things through" · A bit of both — "Listen first, share when it feels right" · Guide others — "I like helping conversations flow" | yes |
| q3 | "When are you usually free?" | "Pick all that work for you." | chips · multi (with icons) | Mornings (`sunny-outline`), Afternoons (`partly-sunny-outline`), Evenings (`moon-outline`), Weekends (`calendar-outline`) | yes |
| q4 | "How important is same-gender matching?" | "We'll respect this whenever we can." | scale · single | Not important · Somewhat · Important · Essential | optional |
| q5 | "Which topics feel comfortable to share?" | "We'll suggest rooms that feel safe for you." | chips · multi | Relationships, Work, Health, Family, Spirituality | optional |

The labels "Anxiety", "Listen more", "Evenings", "Important" and "Spirituality" must stay exact; the tour script selects them.

**Done step** (onboarding mode):

- Centered `GlowOrb` 140 (idle) with a `checkmark` 40 in `accent` on top.
- Title: "You're all set, {firstName}" (`title1`). Body: "We'll use your answers to suggest rooms. You can update them anytime from Account."
- Primary "Explore rooms" → `router.replace('/(tabs)/rooms')`. Ghost "Go to Home" → `router.replace('/(tabs)/home')`. Success haptic.

**Fixes:**

- Remove the "X% profile complete" card and the dead "Rooms are locked" blocker.
- The progress shown is the `SegmentedProgress` only, so "100%" can never sit beside "Step 1 of 5".

### 5.3 Home — `/(tabs)/home` · `app/(tabs)/home.tsx` + `components/home/*` · WP3

- **Shell:** `H:large` with `largeTitle`, `headerLeft = <LogoMark variant="glass" size={32}/>`, compact title "Today", `T`, SOS, `refreshable`, `BG:default`.
- **Purpose:** one calm focal point ("what should I do today?") with secondary context below.

**Layout (top → bottom):**

1. **Greeting** (`largeTitle` slot):
   - Eyebrow: today's date, e.g. "FRIDAY, 27 NOVEMBER", from `formatTodayLabel()`.
   - Title (`title1`): "Good morning, Robert" (before 12:00), "Good afternoon, Robert" (12:00–17:00) or "Good evening, Robert" (after 17:00), via `formatGreeting()` + `firstName()`.
2. **Gate banner** (only one, in priority order):
   - Pending feedback: `Banner tone="warning"`, title "Reflect on your last room", message "Share quick feedback to join your next room.", action "Start" → `/karma/feedback`.
   - Otherwise, Soul Sync blocked: `Banner tone="info"`, title "Finish Soul Sync to join rooms", message "A few answers help us match you safely.", action "Continue" → `/soul-sync`.
3. **`TodayHero`** (`components/home/TodayHero.tsx`): `GlassSurface level="card" tint="accent" radius="xxl" padding={24}`, min height 248, `e2`.
   - **Layout:** top-right `GlowOrb` 112 (`idle`, absolute, `right: -12`, `top: -8`, decorative). Eyebrow "TODAY'S PRACTICE" (`overline` `textAccent`); title = program title (`title2`, max width 70% so it never sits under the orb); meta "Day 4 of 7 · 10 min" (`callout` `textSecondary`).
   - Then 16, then `SegmentedProgress total={days} completed={done} current={next}`.
   - Then 20, then a row: Primary "Begin" (`md`, icon `play`) and Ghost "View program".
   - **State A** — a next day exists and nothing was practiced today (`todaysPractice` set, `practicedToday === false`): as above. Begin → `/practices/session?programId={p}&dayId={d}`; View program → `/practices/{slug}`.
   - **State B** — practiced today (`practicedToday`): eyebrow "TODAY", title "You showed up today", meta "Day 3 complete · see you tomorrow", the `GlowOrb` with a `checkmark` overlay; Secondary "Explore courses" → `/courses` and Ghost "Practice again" → the session.
   - **State C** — program complete (no next day): title "Path complete", meta "You finished {program}. Choose what's next.", Primary "Choose a practice" → `/practices`.
   - **Loading:** `Skeleton` height 248, radius 32.
4. **"Your rhythm"** (`SectionHeader`): three `StatTile`s in one row.
   - **Streak:** label "Day streak", value `practiceStreak`, unit "days", icon `flame-outline`, tone `warning` → `/practices`.
   - **Karma:** label "Karma", value `karmaBalance`, icon `sparkles`, tone `karma` → `/account/ledger`.
   - **Peer score:** label "Peer score", value `achievementScore?.toFixed(1) ?? '—'`, icon `ribbon-outline`, tone `accent` → `/account/karma`.
   - **Zero data:** values "0" / "0" / "—" with caption "Builds as you go" on the first tile only.
5. **"Coming up"** (`SectionHeader` with action "See all" → `/(tabs)/rooms`): a `ListGroup` with up to 2 rows. Rooms with reminders come first, then live rooms, then the next upcoming.
   - Each row uses `RoomCard variant="row"` (§5.4.1): a leading 40×40 `CoverArt` thumb with radius `sm` (the room's category cover), title, meta "Live now · 3 of 6" or "Tomorrow, 8:00 AM", and a trailing `LivePill sm` or chevron.
   - **Empty:** `EmptyState compact illustration="rooms"`, title "Nothing on your calendar", body "Find a room that fits your week.", action "Find a room".
6. **"Keep learning"** (`SectionHeader`): one `GlassCard` (padding 0, overflow hidden) with a `CoverArt` strip (height 88, the course cover) on top, then padding 16: title (`headline`), meta "Lesson 2 of 3 · 3 min read" or "3 lessons · 9 min" (from `lesson.minutes`), and a `ProgressBar` (6).
   - It shows the first course in progress, otherwise the first course. Press → `/courses/{slug}`.
7. **Daily intention** (SHOULD): a `GlassSurface subtle` card, padding 20. Overline "A THOUGHT FOR TODAY", then the quote (`title3`, `textSecondary`) chosen by weekday from this list (Sun → Sat):
   - "Rest is part of the practice."
   - "Breathe in calm. Breathe out what you don't need."
   - "You don't have to carry it all today."
   - "Small steps still move you forward."
   - "Listen to understand, not to fix."
   - "Be as kind to yourself as you are to others."
   - "You belong here, exactly as you are."

**Removed:**

- The navy "sangha snapshot" metric hero and duplicate rings.
- `StreakFlame` (delete `components/motion/StreakFlame.tsx`).
- The "Start practice" / "Browse courses" bottom buttons.
- `CardArtHeader` usage.

**States:**

- First-load skeletons: hero, a three-tile row, two rows.
- Pull to refresh calls `refresh()`.
- There is no error state, since data is local.

**Primary action:** "Begin" in the hero.

### 5.4 Rooms (WP3)

#### 5.4.1 Rooms list — `/(tabs)/rooms` · `app/(tabs)/rooms.tsx` + `components/rooms/*`

- **Shell:** `H:large`, title "Rooms", subtitle "Small circles, live and upcoming", `T`, SOS, `refreshable`. `headerRight` holds `IconButton` `search` ("Search rooms") → `/rooms/search` and `IconButton` `add` ("Create a room") → `/rooms/create`.
- **Layout:**
  1. **Gate banner** (same priority and copy as Home, §5.3 item 2).
  2. **Filter chips** (`Chip variant="filter"`, horizontal scroll, edge-bleed): "For you" (`sparkles-outline`), "All" (default), "Anxiety", "Stress", "Grief", "Loneliness", "Burnout".
     - Topic filters match `room.category` **or** `room.tags`.
     - "For you" keeps rooms with `matchPercent ≥ 70`, sorted by `matchPercent` descending.
     - The selected chip uses role `radio` + `checked` inside a `radiogroup` labelled "Filter rooms".
  3. **"Live now"** (`SectionHeader` with `count`): `RoomCard variant="live"` list (gap 12).
     - Empty, for "All": title "No live rooms right now", body "Check what's coming up, or start one yourself.", action "Create a room".
     - Empty, for a topic: title "No live {topic} rooms right now", same body and action.
     - Empty states here are `compact`.
  4. **"Coming up"** (`SectionHeader` with `count`): `RoomCard variant="upcoming"` list.
     - Empty: compact `EmptyState`, title "Nothing scheduled yet", body "New rooms appear here as hosts plan them."
  5. **"Your rooms"** `ListGroup`:
     - "Rooms you host" (leading `mic-outline`, value = count) → `/rooms/my?tab=hosting`.
     - "Joined and reminders" (leading `alarm-outline`, value = count) → `/rooms/my?tab=joined`.
- **Loading:** two `SkeletonCard` (height 196) and two skeleton rows.
- **Behavior:** tapping a card **opens the room detail** (no join-on-tap). Joining always passes through detail and the waiting room. Remove the three stacked full-width buttons.

**`RoomCard`** (`components/rooms/RoomCard.tsx`)

```ts
export interface RoomCardProps {
  room: Room;                               // Appendix B
  variant: 'live' | 'upcoming' | 'row';
  onPress: () => void;
  reminderOn?: boolean;                     // upcoming
  onToggleReminder?: () => void;            // upcoming
  hostLabel?: string;                       // "you" when hosted by the current user
  action?: React.ReactNode;                 // optional footer action (My rooms "Start")
}
```

**`live` variant:** `GlassCard` (padding 20, radius `xl`, `tint={categoryCover(room.category)}`).

- **Row 1:** `LivePill sm` + "Started {n} min ago" (`footnote` `textTertiary`), a spacer, then `Badge tone="accent" sm icon="sparkles-outline"` "{86}% match".
- **Title:** `title3`, 2 lines. **Description:** `callout` `textSecondary`, 2 lines.
- **Tags:** up to 3 `Chip variant="tag" tone="accent"`, plus a neutral "+N" tag. Locked rooms add `Badge` (`lock-closed-outline`) "Host approval".
- **Meta row:** `language-outline` 14 + "English · Hindi" and `time-outline` 14 + "60 min" (`footnote` `textSecondary`).
- **Divider** (16 vertical margin).
- **Footer:**
  - Left: `Avatar xs ring="host"` + "Hosted by Wade Warren" (or "Hosted by you").
  - Right: `AvatarStack xs` + "3 of 6" (`footnote` 600). Two or fewer free seats → "· 2 seats left" in `warning`. No free seats → `Badge` "Full".
- **Accessibility label:** "{title}. Live now, started 12 minutes ago. Hosted by Wade Warren. 3 of 6 seats taken. 86 percent match."

**`upcoming` variant:** `GlassCard` (padding 16).

- **Row:** a 56×56 `CoverArt` thumb (radius `md`, category cover), then a column:
  - Title (`headline`, 2 lines).
  - `calendar-outline` 14 + "Tomorrow, 8:00 AM · 30 min" (`footnote` `textSecondary`).
  - A recurrence `Badge sm icon="repeat"` "Weekdays" when the room repeats.
- **Footer row:** host `Avatar xs` + first name, then `AvatarStack xs` + "{n} going", then a trailing reminder `IconButton` (40, `ghost`, `alarm-outline` / active `alarm`, `active={reminderOn}`, label "Remind me" / "Reminder on").
- **Reminder toggle:** toast "We'll remind you before it starts" (on) or "Reminder removed" (off).

**`row` variant** (Home, search results): 40×40 cover thumb (radius `sm`), title (`bodyStrong`, 1 line), meta (`footnote`: "Live now · 3 of 6" or "Tomorrow, 8:00 AM"), and a trailing `LivePill sm` (live) or chevron. Rendered as a pressable row inside a `ListGroup`.

#### 5.4.2 Search rooms — `/rooms/search` · `app/rooms/search.tsx`

- **Shell:** `H:compact`, title "Search", back, SOS.
- **Layout:**
  - `TextField` with `hideLabel` (label "Search rooms"), `leadingIcon="search"`, placeholder "Rooms, topics or hosts", `autoFocus`, `returnKeyType="search"`, and a trailing clear `IconButton` (`close`, 32, `ghost`, "Clear search") when non-empty.
  - **No query:** "Popular topics" (`SectionHeader first`) with filter chips Anxiety, Stress, Grief, Loneliness, Burnout, Sleep, Work stress (a tap sets the query), then "Live now" with a `ListGroup` of `RoomCard row` items.
  - **With query** (debounced 150ms, case-insensitive match on title, description, category, tags, languages and host name): a "{n} rooms" result count (`footnote` `textSecondary`), then a `ListGroup` of `RoomCard row` items.
  - **No results:** `EmptyState illustration="search"`, title `No rooms match "{query}"`, body "Try another word, or start a room on this topic.", action "Create a room" → `/rooms/create?title={query}`.
- **Removed:** the "View results" button.

#### 5.4.3 Room detail — `/rooms/[id]` · `app/rooms/[id].tsx`

- **Shell:** `H:large` with `largeTitle` (hero), back, compact title = room title, SOS, `F`.
- **Hero:**
  - `CoverArt` (category cover, height 148, radius `xl`). Overlay at top-left 12: `LivePill` (live) or a solid `Badge` with `calendar-outline` "Tomorrow, 8:00 AM" (upcoming).
  - Then 16, the title (`title1`), 8, then tag chips (`tag`, accent).
- **Sections:**
  1. **Gate `Banner`** (see the action table below).
  2. **"About this room"** `GlassCard`: description (`body`), then 16, then "Circle agreements" (`overline` `textTertiary`) and three rows (icon 18 `textAccent` + `callout`):
     - `lock-closed-outline` "What's shared here stays here"
     - `ear-outline` "Listen without fixing"
     - `videocam-off-outline` "Camera is always optional"
  3. **"Host"** `ListGroup`: one row with `Avatar md ring="host"`, the name and subtitle "Host". A `Badge tone="success" icon="shield-checkmark"` "Verified" appears when the host is verified (seed hosts u2–u8 are verified; u1 follows `verificationStatus`).
  4. **"Who's here"** (live) or **"Who's going"** (upcoming): `AvatarStack md` + "3 of 6 seats taken" (`bodyStrong`) + names "Wade, Ava and Maya" (`footnote` `textSecondary`).
  5. **"Details"** `ListGroup` (non-pressable rows, `value` on the right):

| Row | Icon | Value |
|---|---|---|
| "When" | `time-outline` | "Live now · started 12 min ago" or "Tomorrow, 8:00 AM" |
| "Length" | `hourglass-outline` | "60 min" |
| "Repeats" | `repeat` | "Weekdays" (only if set) |
| "Languages" | `language-outline` | "English, Hindi" |
| "Joining" | `lock-closed-outline` / `lock-open-outline` | "Host approval needed" / "Open to everyone" |

**Primary action** (exactly one, in the `ActionBar`; evaluate top to bottom):

| Condition | Banner (in content) | ActionBar |
|---|---|---|
| Room not found | — (whole screen is `ErrorState`: title "This room isn't available", body "It may have ended or been removed.", action "Back to rooms") | none |
| Current user is host | — | Primary "Start room" (`mic-outline`) → `startCall(id, true)` → `router.replace('/rooms/call?roomId={id}&role=host')` |
| Soul Sync blocked | `info`: "Finish Soul Sync to join" / "A few answers help us match you safely." | Primary "Finish Soul Sync" → `/soul-sync` |
| Karma feedback pending | `warning`: "Reflect on your last room first" / "It only takes a minute, and it keeps rooms caring." | Primary "Reflect now" → `/karma/feedback` |
| Live, full | — | Secondary "Room is full" (disabled) + Ghost "Find another room" → `/(tabs)/rooms` |
| Live, locked | — | Primary "Ask to join" → `/rooms/waiting?roomId={id}&request=1` |
| Live, open | — | Primary "Join room" → `/rooms/waiting?roomId={id}` |
| Upcoming | — | Primary "Remind me" (`alarm-outline`). When on, it becomes Secondary "Reminder on" (`alarm`); toggling shows a toast |

Gate checks use `checkJoinGate(roomId)` (Appendix B; a pure function, safe in render). Remove "Join as host (mock)" and "Back".

#### 5.4.4 Waiting room — `/rooms/waiting?roomId=&request=` · `app/rooms/waiting.tsx`

- **Shell:** `header="none"`, `BG:immersive`, `<StatusBar style="light"/>`.
- **Top bar** (`insets.top + 8`, px 16):
  - Left: `IconButton immersive` `close` "Leave waiting room".
  - Center: the room title (`headline`, `immersive.text`, 1 line).
  - Right: `SosButton variant="immersive"`.
- **Layout:**
  1. **Self preview:** `GlassSurface level="immersive"`, radius `xxl`, width = frame − 40, aspect 3:4, max height 46% of frame height.
     - Camera off: `Avatar xl` + name (`headline` white) + "Camera off" (`footnote` `immersive.textSecondary`).
     - Camera on: a `CoverArt night` fill behind the avatar plus a "Camera preview" caption.
  2. **Device toggles** (centered row, gap 20): `IconButton immersive` 56 `mic` (`activeIcon="mic-off"`, label "Mic on" / "Muted") and `videocam-off` / `videocam` (label "Camera off" / "Camera on"). The camera defaults to **off**.
  3. **Status card** (`GlassSurface immersive`, radius `lg`, padding 16, row): `GlowOrb` 40 (idle, immersive) + status text (`bodyStrong` white + `footnote` secondary).

| Time | Normal | `request=1` |
|---|---|---|
| 0–2.5s (request: 0–4s) | "Getting your seat ready…" | "Asking {host first name} to let you in…" |
| Ready | "You're in. Join when you're ready." with `checkmark-circle` in `immersive.speaking` | same |

  4. **Tip:** "While you wait" (`overline`) + "Take three slow breaths. Let your shoulders drop." (`callout`, `immersive.textSecondary`).
- **Footer** (`ActionBar variant="immersive"`): Ghost "Leave" (→ `router.back()`) + Primary "Join now" (`lg`). Before ready it is disabled with `loading` and the label "Waiting for host".
- **Join now** → `startCall(roomId, false)` → `router.replace('/rooms/call?roomId={id}&role=guest&mic={on|off}&cam={on|off}')`.
- **Invalid `roomId`:** `ErrorState` (immersive tone), title "This room isn't available", action "Back to rooms".

#### 5.4.5 Live room (call) — `/rooms/call?roomId=&role=&mic=&cam=` · `app/rooms/call.tsx` + `components/rooms/{ParticipantTile,CallDock}.tsx`

- **Shell:** `header="none"`, `BG:immersive` with drift, `<StatusBar style="light"/>`, gestures off, no tabs.
- **Top bar** (`insets.top + 8`, px 16):
  - Left column: room title (`headline` white, 1 line), then a row: `LivePill sm elapsed="12:04"` + `people-outline` 14 + "4" (`caption`, `immersive.textSecondary`).
  - Elapsed ticks every second from `startedMinutesAgo × 60` (0 for a newly started room).
  - Right: `SosButton variant="immersive" sessionId={activeCallSessionId}`.
- **Participant grid:** 2 columns, gap 12, px 16, top 16. Tiles are 3:4, `GlassSurface immersive`, radius `xl`.
  - Tiles: host first, then `sessionParticipants`, then self ("You"), max 4. An odd last tile is centered.
  - Tile content (centered): `Avatar lg` (with `ring="speaking"` on the active speaker), then the name (`label` white), then a `Badge tone="immersive"` "Host" for the host.
  - Bottom-left status icons: `mic-off` when muted, `hand-left` when the hand is raised.
  - Self tile with camera on: `CoverArt night` background behind the avatar.
  - **Active speaker:** rotates among the other participants every 4s (a simulation), animating the ring. Under Reduce Motion the ring stays static on the host.
- **Control dock** (`CallDock`): absolute, bottom `insets.bottom + 16`, centered, `GlassSurface immersive` with `blur="immersive"`, radius `pill`, padding 12/20, gap 20. Four `IconButton immersive` 56 with captions:

| Control | Icon / active icon | Caption |
|---|---|---|
| Mic | `mic` / `mic-off` | "Mute" / "Unmute" |
| Camera | `videocam` / `videocam-off` | "Camera" |
| Hand | `hand-left-outline` / `hand-left` | "Raise hand" / "Lower hand" (toast "Your hand is raised") |
| Leave | `call` rotated 135°, variant `danger` | "Leave" |

- **Leave flow:** a `ConfirmSheet variant="immersive" tone="danger"`.
  - Guest: title "Leave this room?", message "You'll take a moment to reflect on the people you met.", confirm "Leave and reflect", cancel "Stay".
  - Host: title "End the room for everyone?", message "Everyone will be asked to share feedback.", confirm "End room", cancel "Stay".
  - Confirm → `endCall()` → `router.replace('/karma/feedback')` (medium haptic).
- **Missing or invalid params:** use the room of `activeCallSessionId` if there is one. Otherwise show an immersive `ErrorState`: title "This room has ended", action "Back to rooms".
- **Accessibility:**
  - Each tile is labelled, e.g. "Wade Warren, host, speaking" or "You, muted".
  - The dock is a toolbar; each control has a label and selected state.
- **Copy removed:** "HOST · LiveKit mock" and the text buttons.

#### 5.4.6 Create room — `/rooms/create?title=` · `app/rooms/create.tsx` (modal)

- **Shell:** `H:compact`, title "New room", `headerLeft` Ghost "Cancel", SOS, `keyboardAware`, `F`.
  - Cancel when dirty → `ConfirmSheet`: "Discard this room?" / confirm "Discard" (danger) / cancel "Keep editing".
- **Verification gate:** if `verificationStatus !== 'verified'`, show a top `Banner tone="warning"`: "Verify your identity to host" / "Hosts are verified to keep rooms safe. It takes about a minute." / action "Verify now" → `/account/verify-identity`. The Primary stays disabled.
- **Form** (each group is a `GlassCard`, gap 16 inside):
  1. **Name and description:**
     - `TextField` "Room name": required, `maxLength 60`, `showCount`, placeholder "e.g. Evening calm circle", prefilled from `title`.
     - `TextField` "What's it about?": `optional`, multiline, `maxLength 200`, `showCount`, placeholder "A sentence to help people decide if it's for them".
  2. **"Topic":** single-select `Chip choice` (role `radio`): Anxiety, Stress, Grief, Loneliness, Burnout.
  3. **"When":** `SegmentedControl` "Now" | "Later". For Later:
     - "Day" chips: Today, Tomorrow, This weekend.
     - "Time" chips: "Morning · 8:00 AM", "Afternoon · 1:00 PM", "Evening · 8:00 PM".
     - "Repeats" chips: "Doesn't repeat" (default), "Weekly", "Weekdays".
     - This produces `scheduledAt` such as "Tomorrow, 8:00 PM" (This weekend → "Sat, 8:00 PM").
  4. **Length and seats:**
     - "Length" chips: 30 min, 45 min, 60 min (default), 90 min.
     - "Seats" chips: 4, 6 (default), 8, 12.
  5. **"Languages":** multi-select chips — English (default), Hindi, Spanish, French.
  6. **Approval:** `ListRow` with a switch, "Require host approval", subtitle "You'll let each person in yourself."
- **ActionBar Primary:** "Create room" (`lg`, `fullWidth`); it reads "Start now" when When = Now. Disabled until the name is ≥3 characters, a topic is chosen, and (for Later) day and time are chosen.
- **Submit:** `const id = addRoom({...})` → toast (success) "Room created".
  - Now → `startCall(id, true)` → `router.replace('/rooms/call?roomId={id}&role=host')`.
  - Later → `router.replace('/rooms/my?tab=hosting')`.

#### 5.4.7 My rooms — `/rooms/my?tab=hosting|joined` · `app/rooms/my.tsx`

- **Shell:** `H:compact`, title "My rooms", back, `headerRight` `IconButton` `add` → `/rooms/create`, SOS.
- **Tabs:** `SegmentedControl` "Hosting" | "Joined" (badges = counts). It defaults from the `tab` param, otherwise "Hosting".
- **Hosting:** `RoomCard` (live or upcoming) with `hostLabel="you"`. Rooms that are live or scheduled for today (`scheduledAt` starts with "Today") get `action={<SecondaryButton size="sm" title="Start" icon="mic-outline" />}` (starts as host). Each card opens its detail.
- **Joined:** rooms whose `participantIds` include the user (not as host), plus rooms with reminders.
- **Empty, Hosting:** `EmptyState rooms`, "You're not hosting yet" / "Create a room to gather people around a topic that matters to you." / "Create a room".
- **Empty, Joined:** "No joined rooms yet" / "Rooms you join or set reminders for will show up here." / "Browse rooms" → `/(tabs)/rooms`.
- **Removed:** the hard-coded `#6b7280` hint text.

### 5.5 Karma

#### 5.5.1 Feedback — `/karma/feedback` · `app/karma/feedback.tsx` + `components/karma/*` · WP3

- **Shell:** `H:compact`, title "Reflect", `back={false}`, SOS (`sessionId`), `F`.
  - `headerLeft` is Ghost "Finish later" → `ConfirmSheet`: "Finish later?" / "You'll need to finish before joining your next room." / confirm "Finish later" / cancel "Keep going" → `router.replace('/(tabs)/home')`.
- **Subjects:** `sessionParticipants` first (in order), **self last**.
- **Layout:**
  1. `SegmentedProgress total={n} completed={i} current={i}` + "{i + 1} of {n}" (`caption` `textTertiary`, right).
  2. **Person card** (`GlassCard tint="accent"`, row): `Avatar lg` + column.
     - Others: name (`title2`), role (`Badge` "Host" or `footnote` "Participant"), then "How did {first} show up today?" (`callout` `textSecondary`).
     - Self: "Now, reflect on yourself" (`title2`) and "How present were you in this room?"
  3. **Ratings:** one `GlassCard` with five `RatingScale`s separated by `Divider` (20 vertical spacing). Each uses label = `karmaDimensionLabels[d]`, description = `karmaDimensionDescriptions[d]`, `color` = the dimension color, and **`value` starting at `null`**.

| Dimension | Description (`karmaDimensionDescriptions`) |
|---|---|
| understanding | "Listened closely and understood what others shared." |
| expressive | "Shared thoughts and feelings openly and clearly." |
| participation | "Was present and engaged throughout the room." |
| effort | "Put genuine care and energy into the session." |
| awareness | "Was mindful of others' space, time and feelings." |

  4. **Error banner** (`live`, `warning`), shown when `submitKarma` returns the same-rating error: "These match ratings you already gave {first}" / "Change at least one rating to update them." Any other error: "We couldn't save that" / "Please try again."
- **ActionBar:**
  - Primary (`lg`, `fullWidth`): "Next: {next first name}", "Next: You", or "Finish" on the last subject.
  - Disabled until all five are rated, with the helper "Rate all five to continue" (`caption` `textTertiary`) above it.
  - Next → `submitKarma(subjectId, scores)`. If ok, scroll to top and cross-fade to the next subject. On the last subject, when `sessionComplete`, call `finishFeedbackIfComplete()` (celebration "+25 karma" / "Thank you for caring for your circle.") → `router.replace('/(tabs)/home')`.
- **Empty** (no pending session): `EmptyState caughtUp`, "Nothing to reflect on" / "You'll be asked for feedback after your next room." / "Browse rooms".

#### 5.5.2 Pending feedback — `/karma/pending` · `app/karma/pending.tsx` · WP3

- **Shell:** `H:compact`, title "Pending feedback", back, SOS, `F` when pending.
- **Pending:**
  - Intro (`callout` `textSecondary`): "Your reflections help keep rooms caring. Finish them to join your next room."
  - A pressable `GlassCard` → `/karma/feedback`: a 48×48 cover thumb + room title (`headline`) + "Today · {n} people to reflect on" (`footnote`) + `AvatarStack sm` + chevron.
  - ActionBar Primary "Start reflecting".
- **Empty:** `EmptyState caughtUp`, "You're all caught up" / "After each room, you'll reflect on it here." / "Browse rooms".
- **Removed copy:** "Session {id}" and "Rate →".

#### 5.5.3 Karma insights — `/account/karma` · `app/account/karma.tsx` + `components/progress/ComparisonBars.tsx` · WP5

- **Shell:** `H:large`, title "Karma insights", subtitle "How you see yourself, and how others see you", back, SOS.
- **Layout:**
  1. `SegmentedControl` "Week" | "Month" | "Year" (maps to `7d`/`30d`/`1y`; label "Time period").
  2. **Summary** `GlassCard tint="accent"`: two columns.
     - Left: `peers` (`numeralL`) with a `karmaPeers` 8px dot and "Peers rate you".
     - Right: `self` (`numeralL`) with a `karmaSelf` dot and "You rate yourself".
     - Then an insight sentence (`callout`), where "higher" means more than 0.2 above:

| Condition | Sentence |
|---|---|
| Peers higher in ≥3 dimensions | "Others see more in you than you do, in {n} of 5 areas." |
| Self higher in ≥3 dimensions | "You see strengths others haven't noticed yet." |
| Otherwise | "You and your circle see you in much the same way." |

  3. **By dimension** (`SectionHeader`): `GlassCard` with five `ComparisonBars`.
     - Each shows the label (`bodyStrong`) and "You 3.0 · Peers 4.0" (`footnote`, tabular, right), then two 6px `ProgressBar`s (self in `karmaSelf`, peers in `karmaPeers`, value/5), gap 4.
     - The legend sits at the top of the card.
  4. "You rated others {given} on average" (`footnote` `textTertiary`), when available.
- **Data:** `peerComparison(period)` (Appendix B). This fixes A13: "peers" means ratings *received*.
- **Empty** (no ratings in period): `EmptyState insights`, "Insights appear after your first room" / "Reflect after a room, then come back to see patterns." / "Find a room".

#### 5.5.4 Karma ledger — `/account/ledger` · `app/account/ledger.tsx` + `components/progress/LedgerRow.tsx` · WP5

- **Shell:** `H:compact`, title "Karma", back, SOS.
- **Layout:**
  1. **Hero** `GlassCard tint="karma"`, centered: `karmaBalance` in `numeralXL` (`karma` tone) + "karma earned" (`footnote` `textSecondary`) + "Karma grows each time you show up for yourself or others." (`caption` `textTertiary`).
  2. **"Ways to earn"** (`SectionHeader`): wrapping `Chip tag` row: "+25 Reflection", "+15 Room", "+10 Practice day", "+12 Lesson", "+8 Peer appreciation". Values come from `KARMA_POINT_VALUES`.
  3. **Entries grouped by day** (`formatDateHeading`: "TODAY", "YESTERDAY", "MON, 23 NOV" as `overline` `textTertiary`), each day a `ListGroup` of `LedgerRow`s.
     - A row has a leading icon tile, the title = reason label, the subtitle = time "8:14 PM", and a trailing "+25" (`bodyStrong`, `karma` tone).

| Reason | Label | Icon / tone |
|---|---|---|
| `feedback_complete` | "Reflection shared" | `chatbubbles-outline` / accent |
| `room_attended` | "Room attended" | `people-outline` / accent |
| `practice_day` | "Practice day completed" | `leaf-outline` / success |
| `lesson_complete` | "Lesson completed" | `book-outline` / accent |
| `high_peer_rating` | "Appreciated by peers" | `ribbon-outline` / karma |

- **Empty:** `EmptyState ledger`, "No karma yet" / "Join a room, finish a practice day or complete a lesson to start earning." / "Find a room".
- **Removed copy:** "(earn-only v1)" and `reason.replace(/_/g,' ')`.

#### 5.5.5 Achievements — `/account/achievements` · `app/account/achievements.tsx` + `components/progress/{BadgeTile,BadgeArt}.tsx` · WP5

- **Shell:** `H:large`, title "Achievements", back, SOS.
- **Layout:**
  1. **Summary** `GlassCard` (row): `ProgressRing 72` (`earned / 5`, center "2/5" in `numeralM`) + "2 of 5 earned" (`title3`) + "Peer score this week: 4.2" (`footnote` `textSecondary`, when available).
  2. **2-column grid** (gap 12) of `BadgeTile`s: `GlassCard` (padding 16), containing `BadgeArt` 64, then the title (`headline`, from `ACHIEVEMENT_DEFINITIONS`), then the description (`footnote` `textSecondary`), then the status.
     - **`BadgeArt`** is an SVG medallion. Earned: a circle with an `accent` → `illustrationFillB` gradient, a white rim (`immersive.text`) and a white Ionicon 28 (`textOnAccent`). Locked: a `controlTrack` circle with a dashed `controlBorder` rim and a `textTertiary` icon.
     - **Status:** earned → `Badge tone="success" icon="checkmark"` "Earned". Locked → `ProgressBar` 4 + progress caption.

| Id | Icon | Description (UI) | Locked progress caption |
|---|---|---|---|
| `first_room` | `people-outline` | "Join a room and stay until the end." | "{0} of 1 room" |
| `streak_7` | `flame-outline` | "Practice seven days in a row." | "{5} of 7 days" |
| `course_complete` | `book-outline` | "Finish any course." | "{0} of 1 course" |
| `feedbacks_10` | `chatbubbles-outline` | "Share complete feedback ten times." | "{6} of 10 reflections" |
| `practice_complete` | `leaf-outline` | "Finish a multi-day practice program." | "{0} of 1 program" |

- **Locked tiles** stay at full text contrast (never `opacity` on text). Only the art is muted.

### 5.6 Feeds (WP4)

#### 5.6.1 Feeds list — `/(tabs)/feeds` · `app/(tabs)/feeds.tsx` + `components/feeds/*`

- **Shell:** `H:large`, title "Feeds", subtitle "Stories and support from the sangha", `T`, SOS, `refreshable`. `headerRight` holds `IconButton` `add` ("Write a post") → `/feeds/create`.
- **Layout:**
  1. `SegmentedControl` "For you" | "Saved" | "My posts" (label "Feed filter").
  2. **`ComposerPrompt`** ("For you" only): a pressable `GlassCard compact` row with `Avatar sm` (self) + "Share a reflection…" (`callout` `textTertiary`) → `/feeds/create`.
  3. **Post list:** `PostCard` items, gap 12, newest first.
- **`PostCard`** (`components/feeds/PostCard.tsx`):

```ts
export interface PostCardProps {
  post: FeedPost;                          // Appendix B
  variant?: 'list' | 'detail';             // list: pressable, body clamps to 6 lines
  liked: boolean; saved: boolean;
  onLike: () => void; onSave: () => void;
  onComment?: () => void;                  // list: opens detail and focuses the composer
  onPress?: () => void;                    // list: → /feeds/{id}
  votedIndex?: number | null; onVote?: (index: number) => void;
}
```

  - **Container:** `GlassCard` (padding 16; detail 20, not pressable).
  - **Header row:** `Avatar md` + column (author `bodyStrong`; meta `footnote` `textTertiary`: "{postedAgo}" plus a type `Badge sm` — "Poll" (`stats-chart-outline`), "Shared a room" (`people-circle-outline`) or "Video" (`play-circle-outline`)). Right: `IconButton ghost 32 ellipsis-horizontal` "More options" → `BottomSheet` with rows "Save post" / "Remove from saved" and "Report post" (→ toast "Thanks for letting us know. We'll take a look.").
  - **Body:** `body` (list, `numberOfLines={6}`; tapping opens detail) or `reading` (detail).
  - **Media by type:**

| Type | Rendering |
|---|---|
| `text` | Body only |
| `image` | `CoverArt variant={post.coverVariant}` height 180, radius `sm`, 12 above. `accessibilityLabel={post.mediaAlt}` |
| `video` | The same cover + a centered `IconButton glass 56 play` "Play video" + a bottom-right `Badge` "1:24". In detail, play runs a simulated progress bar for the duration (pause/resume); in the list it opens detail |
| `poll` | `PollBlock` (below) |
| `room-share` | `RoomShareEmbed`: `GlassSurface strong`, radius `md`, padding 12, row: 48 cover thumb + title (`bodyStrong`) + meta "Today, 6:00 PM · 1 of 6 going" + `SecondaryButton sm` "View" → `/rooms/{roomId}`. Missing room: "This room is no longer available" (`footnote` `textTertiary`) |

  - **`PollBlock`:** option rows (`GlassSurface strong`, radius `md`, min height 48, px14, gap 8, role `radio`).
    - Before voting: a radio circle + label.
    - After voting (or when the poll is the user's own): a fill bar (`accentSoft`, width = %), the label, the % on the right (`footnote` 600, tabular) and `checkmark-circle` on the chosen option.
    - Footer (`footnote` `textTertiary`): "{total} votes · {pollEndsIn}". After voting: "You voted · {total} votes · {pollEndsIn}".
    - Votes: `votePoll(postId, index)` (Appendix B).
  - **Action row** (marginTop 12): pill pressables (min height 44, px10, `PressableScale`).
    - Like: `heart-outline` / `heart` in `karmaAwareness` (pink, deliberately not SOS red) + count.
    - Comment: `chatbubble-outline` + count.
    - Spacer.
    - Save: `bookmark-outline` / `bookmark` in `textAccent`.
    - Accessibility labels: "Like, 24 likes" / "Liked, 25 likes" (`selected`), "Comments, 6", "Save post" / "Saved".
- **States:**
  - **Loading:** three `SkeletonCard withAvatar`.
  - **Empty, "For you":** `EmptyState feed`, "It's quiet here" / "Be the first to share something kind." / "Write a post".
  - **Empty, "Saved":** `EmptyState saved`, "Nothing saved yet" / "Tap the bookmark on a post to keep it here."
  - **Empty, "My posts":** `EmptyState feed`, "You haven't posted yet" / "Share a reflection. Someone may need to hear it." / "Write a post".
- **Removed:** the "Create post" / "My feeds" buttons, `CardArtHeader` type labels, "♥ Liked", and "•" bullets.

#### 5.6.2 Post detail — `/feeds/[id]` · `app/feeds/[id].tsx`

- **Shell:** `H:compact`, title "Post", back, SOS, `keyboardAware`, `F` = comment composer.
- **Layout:**
  - `PostCard variant="detail"`.
  - `SectionHeader` "Comments" with `count`.
  - A `GlassCard` list of `CommentRow`s (`Avatar sm` + name `label` + time `caption` `textTertiary` + body `callout`; hairline separators).
  - No comments: `EmptyState compact illustration="comments"`, "No comments yet" / "Offer a few kind words."
- **Composer** (`ActionBar` content):
  - `TextField hideLabel` (label "Add a comment"), multiline, grows to 3 lines, `maxLength 300`, placeholder "Add a supportive comment…".
  - Trailing `IconButton solid 32 arrow-up` "Post comment", disabled while empty.
  - Submit (button or Enter on web): `addComment(post.id, text)` → clear → toast "Comment posted" → scroll to the new comment.
- **Invalid id:** `ErrorState`, "This post isn't available" / "It may have been removed." / "Back to feeds".

#### 5.6.3 Create post — `/feeds/create` · `app/feeds/create.tsx` (modal)

- **Shell:** `H:compact`, title "New post", `headerLeft` Ghost "Cancel", `headerRight` `PrimaryButton sm` "Post" (left of SOS), `keyboardAware`.
  - Cancel when dirty → `ConfirmSheet`: "Discard this post?" / confirm "Discard" (danger) / cancel "Keep writing".
- **Layout:**
  1. `SegmentedControl` "Reflection" | "Poll".
  2. **Author row:** `Avatar sm` + display name (`bodyStrong`) + `people-outline` 14 "Visible to the community" (`footnote` `textTertiary`).
  3. **Reflection:** `TextField hideLabel` (label "Your post"), multiline, `minRows 6`, `maxLength 500`, `showCount`, `autoFocus`, placeholder "What's on your heart today?".
     - Below it, prompt chips (`filter`): "Today I'm grateful for…", "Something that helped me…", "I'm finding it hard to…". A tap inserts the prompt when the field is empty, otherwise appends it on a new line.
  4. **Poll:**
     - `TextField` "Question" (`maxLength 120`).
     - Option fields "Option 1" and "Option 2", with Ghost "Add option" (`add`) up to 4 and remove `IconButton ghost close` on options 3–4.
     - Helper: "Polls stay open for 3 days."
  5. **Note** (`footnote` `textTertiary`, `heart-outline` 14): "Be gentle. Posts are visible to everyone in iSangha."
- **Validation:** a reflection needs ≥3 characters; a poll needs a question of ≥3 characters and ≥2 non-empty options.
- **Submit:** `addFeedPost(body, poll ? { type: 'poll', pollOptions } : undefined)` → toast "Shared with the community" → `router.back()`. The post appears first in "For you" and "My posts".

#### 5.6.4 My posts — `/feeds/my` · `app/feeds/my.tsx`

- **Shell:** `H:compact`, title "Your posts", back, SOS.
- **Layout:** `SegmentedControl` "Posts" | "Saved", then `PostCard` lists. Empty states as in §5.6.1. Remove the static colors and bullets.

### 5.7 Account (WP4)

#### 5.7.1 Account hub — `/(tabs)/account` · `app/(tabs)/account.tsx` + `components/account/*`

- **Shell:** `H:large`, title "Account", `T`, SOS. `headerRight` holds `IconButton` `settings-outline` ("Settings") → `/settings`.
- **Layout:**
  1. **`ProfileCard`:** `GlassCard tint="accent"` (padding 20), row: `Avatar xl` + column.
     - Name (`title2`).
     - Verification badge: "Verified" (`success`, `shield-checkmark`) / "Verifying" (`warning`) / "Not verified" (neutral; pressing it → `/account/verify-identity`).
     - "Member since {memberSince}" (`footnote` `textTertiary`).
     - Bio (`callout` `textSecondary`, 2 lines) if set.
     - Top-right: `IconButton glass 40 create-outline` "Edit profile" → `/account/profile`.
  2. **Stats row:** three `StatTile`s.
     - "Karma" (`karmaBalance`, `sparkles`, karma) → `/account/ledger`.
     - "Peer score" (`achievementScore` or "—", `ribbon-outline`) → `/account/karma`.
     - "Badges" ("{earned}/5", `trophy-outline`) → `/account/achievements`.
  3. **`ListGroup` "Your journey":**
     - "Soul Sync" (leading `ProgressRing 32`, subtitle "{percent}% · Matching preferences") → `/soul-sync`.
     - "Karma insights" (`analytics-outline`) → `/account/karma`.
     - "Karma ledger" (`receipt-outline`) → `/account/ledger`.
     - "Achievements" (`trophy-outline`, value "2 of 5") → `/account/achievements`.
     - "Pending feedback" (`chatbubbles-outline`, `badge` 1; only while pending) → `/karma/pending`.
  4. **`ListGroup` "Practice and community":**
     - "Practices" (`leaf-outline`) → `/practices`.
     - "Courses" (`book-outline`) → `/courses`.
     - "My rooms" (`people-outline`) → `/rooms/my`.
     - "My posts" (`document-text-outline`) → `/feeds/my`.
  5. **`ListGroup` "Safety and support":**
     - "Identity verification" (`shield-checkmark-outline`, value "Verified" / "In review" / "Not verified") → `/account/verify-identity`.
     - "Help & support" (`help-circle-outline`) → `/help`.
     - "Crisis resources" (`heart-circle-outline`, `leadingTone="sos"`) → opens `SosSheet`.
  6. **`ListGroup`** (untitled): "Log out" (`destructive`, `log-out-outline`) → `ConfirmSheet tone="danger"`: "Log out?" / "You'll return to the welcome screen. Progress saved on this device will be cleared." / confirm "Log out" / cancel "Stay" → `await logout()` → `router.replace('/onboarding/splash')`.
  7. **Footer:** "iSangha 1.0.0" (`caption` `textTertiary`, centered).
- **Removed:** the rainbow hero, the separate Soul Sync card and `PrimaryButton` "Log out".

#### 5.7.2 Edit profile — `/account/profile` · `app/account/profile.tsx`

- **Shell:** `H:compact`, title "Edit profile", back, SOS, `keyboardAware`, `F` Primary "Save changes" (`fullWidth`).
- **Layout:**
  - A centered `Avatar xl` + "Your avatar uses your initials." (`footnote` `textTertiary`).
  - A `GlassCard` with:
    - `TextField` "Display name": required, `maxLength 40`, helper "Shown in rooms and posts.", error "Please enter at least 2 characters."
    - `TextField` "About you": `optional`, multiline, `maxLength 160`, `showCount`, placeholder "What brings you to iSangha?"
- **Save:** disabled until something changed and the form is valid. `setDisplayName` + `setBio` → toast "Profile updated" → `router.back()`.

#### 5.7.3 Identity verification — `/account/verify-identity` · `app/account/verify-identity.tsx` + `components/account/VerificationSteps.tsx`

- **Shell:** `H:compact`, title "Identity verification", back, SOS, `F` (where noted).
- **States** (`verificationStatus`):

| Status | Content | ActionBar |
|---|---|---|
| `not_started` | Hero `GlassCard`: `Illustration verify` 120, then "Keep the community safe" (`title2`), then "Verified members can host rooms. Your ID is checked once and never shown to other members." Then `VerificationSteps`: 1 "Add a photo of your ID" (`id-card-outline`), 2 "Take a quick selfie" (`camera-outline`), 3 "We confirm it's you" (`shield-checkmark-outline`). Then a privacy row (`lock-closed-outline`): "Your ID is encrypted and only used for verification." | Primary "Start verification" → `BottomSheet` "Add your ID" with rows "Take a photo" (`camera-outline`) and "Choose from library" (`image-outline`). Either → `startVerification()` → close → toast "ID received" |
| `pending` | `Banner tone="info"`: "We're reviewing your ID" / "This usually takes a few minutes. We'll let you know." Steps 1–2 checked, step 3 with a small spinner | none |
| `verified` | `Illustration verify`, "You're verified" (`title2`), "Thanks for helping keep iSangha safe. You can now host rooms.", `Badge tone="success"` "Verified" | Ghost "Done" (back) + Primary "Create a room" → `/rooms/create` |

#### 5.7.4 Settings — `/settings` · `app/settings.tsx`

- **Shell:** `H:compact`, title "Settings", back, SOS.
- **Groups:**
  1. **"Appearance":** a `GlassCard` with `SegmentedControl` "System" (`contrast-outline`) | "Light" (`sunny-outline`) | "Dark" (`moon-outline`) bound to `mode` / `setMode`, then a `footnote` "Using dark appearance to match your device." (system) or "Using light appearance." / "Using dark appearance."
  2. **"Notifications"** (`ListGroup`, switch rows bound to `notificationPrefs`):
     - "Room reminders" (subtitle "Before rooms you've saved")
     - "Practice reminders" ("A gentle nudge each day")
     - "Community activity" ("Replies and likes on your posts")
     - Footer: "You can change these anytime."
  3. **"Support":** "Help & support" → `/help`; "Crisis resources" (sos tone) → `SosSheet`.
  4. **"About":** "Version" with value "1.0.0" (no chevron).
  5. **"Sample data"** with `titleAccessory={<Badge label="Demo" size="sm" />}`. This is **the only place in the UI where "Demo" appears**. Rows:
     - "Load sample data" (subtitle "Fills Home and Account with example progress"; trailing `Badge success` "Loaded" when `useDemoDataset`) → `loadDemoDataset()` → toast "Sample data loaded".
     - "Component gallery" (`color-palette-outline`) → `/dev/ui-gallery`.
     - "Reset onboarding" (`destructive`, `refresh-outline`) → `ConfirmSheet danger`: "Reset onboarding?" / "This clears progress on this device and returns to the welcome screen." / confirm "Reset" → `resetJourney()` → `router.replace('/onboarding/splash')`.

#### 5.7.5 Help and support — `/help` · `app/help.tsx` + `components/account/FaqItem.tsx`

- **Shell:** `H:large`, title "Help & support", back, SOS.
- **FAQ** (`ListGroup` "Questions"): `FaqItem` accordion rows. The question is `bodyStrong` with a `chevron-down` that rotates 180° when open; the answer is `callout` `textSecondary`, revealed with a `LinearTransition` layout animation (instant under Reduce Motion). Role `button` with `expanded`.

| Question | Answer |
|---|---|
| "What is Soul Sync?" | "Five short questions about what you'd like support with and how you like to take part. We use your answers to suggest rooms that fit. You can change them anytime in Account." |
| "Why do I reflect after a room?" | "Feedback keeps rooms caring and safe. After each room you reflect on everyone, including yourself, across five gentle areas. You'll need to finish before joining your next room." |
| "How do I host a room?" | "Verify your identity, then tap + on the Rooms tab. Choose a topic, a time and how many people can join." |
| "Who can see my posts?" | "Posts and comments are visible to members of the iSangha community. Please be gentle with each other." |
| "What happens when I tap SOS?" | "You'll see a short breathing exercise and helplines for your country. In a live room, you can also quietly alert the host." |
| "Is iSangha a replacement for therapy?" | "No. iSangha offers peer support and meditation practice. If you're in crisis, tap SOS for helplines or call your local emergency number." |
| "Where is my data stored?" | "In this version, your progress is saved on this device." |

- **"Still need help?"** (`ListGroup`):
  - "Email us" (`mail-outline`, value "support@isangha.app") → `Linking.openURL('mailto:support@isangha.app')`.
  - "Crisis resources" (`heart-circle-outline`, sos) → `SosSheet`.

### 5.8 Practices (WP5)

Program metadata (breathing pattern, minutes label) lives in `components/practice/practiceMeta.ts` (WP5-owned). Covers come from `coverFor('program', slug)` (WP1).

| Program | Minutes label | Breathing (in / hold / out) | Meta line |
|---|---|---|---|
| `7-day-meditation` | "10–12 min a day" | 4 / 2 / 6 | "7 days" |
| `startup-practice` | "8 min a day" | 4 / 0 / 4 | "5 days" |
| `breath-basics` | "8 min a day" | 4 / 0 / 6 | "5 days" |
| `evening-wind-down` | "12 min a night" | 4 / 7 / 8 | "3 nights" |

#### 5.8.1 Practices list — `/practices` · `app/practices/index.tsx` + `components/practice/ProgramCard.tsx`

- **Shell:** `H:large`, title "Practices", subtitle "Guided programs, one day at a time", back, SOS.
- **Layout:**
  1. **Continue card** (first program with 0 < progress < 1): `GlassCard tint={cover}` row.
     - A 64×64 `CoverArt` (radius `md`), then a column: "CONTINUE" (`overline` `textAccent`) + title (`headline`) + "Day 4 of 7 · 10 min" (`footnote`) + `ProgressBar` 4.
     - Trailing `IconButton solid 40 play` "Begin Day 4" → session.
  2. **"All practices"** `SectionHeader`, then `ProgramCard` list (gap 12).
     - Each is a `GlassCard` (padding 0, clipped): `CoverArt` 112 flush, then padding 16 with title (`title3`), subtitle (`callout` `textSecondary`), meta (`time-outline` "7 days · 10–12 min a day") and status.
     - Status: `Badge success` "Completed", or `ProgressBar` + "3 of 7 days", or nothing.
     - Press → `/practices/{slug}`.
- **Loading:** `SkeletonCard` ×3.

#### 5.8.2 Practice detail — `/practices/[slug]` · `app/practices/[slug].tsx` + `components/practice/DayRow.tsx`

- **Shell:** `H:large` + `largeTitle`, back, SOS, `F`.
- **Hero:** `CoverArt` (height 168, radius `xl`), then the title (`title1`), the subtitle (`callout` `textSecondary`), and neutral `Badge`s "7 days" (`calendar-outline`) and "10–12 min a day" (`time-outline`).
- **Progress card:** `ProgressRing 48` + "3 of 7 days complete" (`bodyStrong`) + "Next: Day 4" (`footnote` `textSecondary`).
- **"Days"** (`ListGroup` of `DayRow`s):
  - Leading 32 status circle: done → `successSoft` + `checkmark`; next → solid `accent` + white `play` 14; later → `controlTrack` + the day number (`caption`).
  - Title "Day 4" (`bodyStrong`); subtitle "10 min · {guidance}" (`footnote`, 1 line). The next day shows `Badge accent sm` "Up next".
  - Press: done and next days open the session; later days show the toast "Finish Day 4 first".
- **ActionBar:** Primary "Begin Day 4" (`play`). When the program is complete: Ghost "More practices" + Primary "Practice again" (opens Day 1).
- **Invalid slug:** `ErrorState`, "We couldn't find this practice" / "Back to practices".

#### 5.8.3 Practice session — `/practices/session?programId=&dayId=` · `app/practices/session.tsx` + `components/practice/{SessionTimer,SessionDock}.tsx` + `components/motion/BreathingOrb.tsx`

- **Shell:** `header="none"`, `BG:immersive` with drift, `<StatusBar style="light"/>`, gestures off.
- **Top bar:**
  - Left: `IconButton immersive close` "End session".
  - Center: "DAY 4 · 7-DAY MEDITATION" (`overline`, `immersive.textSecondary`).
  - Right: `SosButton variant="immersive"`.
- **Center:**
  - `BreathingOrb` (WP5 rebuild on `GlowOrb`, size 240, timings from `practiceMeta`).
  - Phase label under the orb: "Breathe in" / "Hold" / "Breathe out" (`title2` white) + seconds left in the phase (`footnote`, `immersive.textSecondary`).
  - Guidance (`callout`, `immersive.textSecondary`, centered, max width 300) = `day.guidanceText`.
- **Timer:** `numeralXL` white, tabular, counting down "08:42", with a `ProgressBar tone="immersive"` (elapsed / total) at px40.
- **Dock** (`GlassSurface immersive`, pill):
  - `IconButton immersive 56 timer-outline` "Add a minute" (+60s).
  - `IconButton immersive 72 pause/play` "Pause" / "Resume".
  - `IconButton immersive 56 checkmark-done` "Finish now".
- **States:**

| State | Rendering |
|---|---|
| Ready (initial) | Orb static; "Find a comfortable seat" (`title2`) + "{10} minutes · {4}-{2}-{6} breathing"; the dock is replaced by Primary "Begin" (`lg`) |
| Running | As above; the orb animates (Reduce Motion: static orb, phase text + phase `ProgressBar`) |
| Paused | Phase label "Paused"; orb static; play icon |
| Complete (timer ends or Finish now) | Orb with a `checkmark` overlay; "Day 4 complete" (`title1` white); "+10 karma · {6}-day streak" (`callout`); Primary "Done" → `router.back()`; Ghost "Share a reflection" → `/feeds/create`. `completePracticeDay(dayId, programId)` is called exactly once on entering this state; success haptic |

- **End early** (close while running): `BottomSheet variant="immersive"`, title "End early?", body "You can still mark today as done.", Primary "Mark day complete" (→ Complete), Secondary "Keep going", Ghost "Leave without saving" (→ `router.back()`).
- **Invalid params:** immersive `ErrorState`, "We couldn't find this session" / "Back to practices".
- **Removed:** "+1 min (demo)" and the bottom SOS placement.

### 5.9 Courses (WP5)

Lesson reading content lives in `components/courses/lessonContent.ts` (WP5-owned):

```ts
export const LESSON_CONTENT: Record<string, { paragraphs: string[] }>;
```

It holds 2–3 short paragraphs per lesson (7 lessons, ids `c1l1`…`c3l2`), written in the voice of §6, practical and second-person. The existing one-line `lesson.body` becomes the "Try this" prompt. Reading time comes from `lesson.minutes` in `lib/content.ts` (WP1, Appendix B), because Home (WP3) also shows it. Unknown ids fall back to `[lesson.body]`.

#### 5.9.1 Courses list — `/courses` · `app/courses/index.tsx` + `components/courses/CourseCard.tsx`

- **Shell:** `H:large`, title "Courses", subtitle "Short lessons for steadier days", back, SOS.
- **Layout:** the same pattern as Practices (§5.8.1).
  - Continue card: "CONTINUE" · "Lesson 2 of 3".
  - `CourseCard`: `CoverArt` 112, then title (`title3`), summary (`callout` `textSecondary`), meta "3 lessons · 9 min" (sum of `lesson.minutes`), and status (`ProgressBar` + "2 of 3 done" or `Badge success` "Completed").

#### 5.9.2 Course detail — `/courses/[slug]` · `app/courses/[slug].tsx` + `components/courses/LessonRow.tsx`

- **Shell:** `H:large` + `largeTitle`, back, SOS, `F`.
- **Hero:** `CoverArt` 168, then the title (`title1`), the summary (`callout`), and `Badge`s "3 lessons" (`document-text-outline`) and "9 min" (`time-outline`).
- **Progress card:** `ProgressRing 48` + "2 of 3 lessons complete".
- **Lessons** grouped by `module` (`SectionHeader` per module, e.g. "Foundations"), each a `ListGroup` of `LessonRow`s:
  - Leading circle: done `checkmark` / next `accent` with its number / others in `controlTrack` with their number.
  - Title; subtitle "Reading · 3 min"; chevron.
  - All lessons are pressable (courses are not sequential).
- **ActionBar:** Primary "Start course" / "Continue: {next lesson title}". When complete: Secondary "Review course" (opens lesson 1).
- **Invalid slug:** `ErrorState`, "We couldn't find this course" / "Back to courses".

#### 5.9.3 Lesson — `/courses/lesson?slug=&lessonId=` · `app/courses/lesson.tsx`

- **Shell:** `H:large` + `largeTitle`, back, SOS, `F`.
- **Large title block:** eyebrow "FOUNDATIONS · LESSON 2 OF 3", then the title (`title1`), then `time-outline` "3 min read" (`footnote` `textSecondary`).
- **Body:** paragraphs in `reading` (18/30), gap 16, `maxWidth: readingMaxWidth`.
- **"Try this" callout:** `GlassSurface tint="accent"`, radius `lg`, padding 16. "TRY THIS" (`overline` `textAccent`) + `lesson.body` (`title3`).
- **ActionBar:**
  - Not complete: Primary "Mark complete" → `completeLesson(id)` → toast (karma) "+12 karma · Lesson complete".
    - If there is a next lesson, the Primary becomes "Next: {title}" → `router.replace` to it.
    - If that completes the course, `completeLesson` raises the global celebration "Course complete" / "You finished {course title}." (Appendix B, rendered by `CelebrationHost`). The screen then calls `router.replace('/courses/{slug}')`. Do not render a second, local overlay.
  - Already complete: Ghost "Back to course" + Primary "Next: {title}" (or only "Back to course" on the last lesson).
- **Invalid ids:** `ErrorState`, "We couldn't find this lesson" / "Back to courses".

### 5.10 SOS sheet — `components/SosSheet.tsx` · WP1

- **Props:** `{ visible: boolean; onClose: () => void; sessionId?: string; variant?: 'glass' | 'immersive' }`. `variant` is new and optional; everything else is unchanged. `SosButton` passes its own `variant` through.
- **Container:** `BottomSheet` (`maxHeightRatio 0.92`).
- **Content:**
  1. **Header:** a 48 tile (`sosFill`, `heart` 24 in `sos`), then 12, then "You're not alone" (`title2`), then 8, then "If you're in immediate danger, call your local emergency number now." (`body` `textSecondary`).
  2. **"Breathe with me"** (`GlassSurface strong`, radius `xl`, padding 20, centered): `GlowOrb` 120 in `breathe` mode, driven by `useBreathCycle({ inhale: 4, hold: 2, exhale: 6 }, running)` and static until started, + Secondary "Start 1-minute breathing" (`play`).
     - While running: phase labels under the orb, and the button becomes Ghost "Stop". It ends after 60s with "Well done. Take your time." (`footnote`).
  3. **"Talk to someone now"** (`SectionHeader`) + `ListGroup` of `HELPLINES`. The user's region comes first, from `Intl.DateTimeFormat().resolvedOptions().locale` (region `IN` / `US` / `GB` → `UK` / `CA`, otherwise the list order).
     - Row: title = `label`, subtitle "{country} · {number}", trailing `IconButton solid 40 call` "Call {label}" → `Linking.openURL('tel:' + number.replace(/\s/g, ''))`.
  4. **With `sessionId`:** `SecondaryButton` (`fullWidth`, `notifications-outline`) "Quietly alert the host" → `recordSos('alert_host', sessionId)` → toast "The host has been notified". The button then shows "Host notified" (disabled). The sheet stays open.
  5. **Footnote** (`footnote` `textTertiary`, centered): "iSangha offers peer support. It isn't a replacement for emergency care."
  6. **Footer:** Ghost "Close".
- **Accessibility:** the sheet title is focused on open. Every helpline call button has a label.
- **Analytics:** call `recordSos('open', sessionId)` once per open (the existing no-op).

### 5.11 Component gallery — `/dev/ui-gallery` · `app/dev/ui-gallery.tsx` · WP1

- **Shell:** `H:compact`, title "Component gallery", back, no SOS.
- **Controls:** `SegmentedControl` System/Light/Dark (`setMode`) and a `Switch` "Solid glass" (renders the gallery body inside a nested `ThemeProvider` with `forceGlassMode="solid"`).
- **Sections** (each a `SectionHeader`):
  - Type specimen (every variant) and color swatches (every semantic token with its hex/rgba).
  - Buttons: every variant × size × disabled/loading.
  - Icon buttons (every variant, active, badge).
  - Chips (every variant, selected), segmented control, text fields (rest, focus, error, disabled, multiline, count), OTP (normal, error), checkbox, switch.
  - List rows (every trailing type, destructive, switch).
  - Avatars (sizes, rings, statuses) and stacks.
  - Badges (all tones, soft and `solid`, shown both inside a card and directly on the aurora), LivePill, progress (ring, bar, segmented), stat tiles, section header.
  - EmptyState with every illustration, ErrorState, skeletons, banners (all tones).
  - Buttons that trigger a toast (each tone), a bottom sheet and a confirm sheet.
  - RatingScale, GlowOrb (each mode), CoverArt (every variant × motif) and LogoMark variants.
  - Formats: every `lib/format` function (Appendix B.5) called with its documented example inputs, each row showing the actual output next to the expected string.
- **Purpose:** the gallery is the QA surface for WP1 acceptance and is reachable from Settings → Sample data → Component gallery.

---

## 6. Copy and tone guide

### 6.1 Voice

iSangha sounds like **a calm friend who has done the work**: warm, steady, plain and brief. We are a community, not a feed. We never perform, hype or pressure.

| Do | Don't |
|---|---|
| Invite: "Begin", "Join room", "Reflect now" | Command or hype: "Start NOW!", "Don't miss out" |
| Explain gates with a way forward: "Finish Soul Sync to join rooms" + "Continue" | Block without reason: "Locked", "Access denied" |
| Normalize: "There's no wrong way to be in a room." | Judge: "You haven't participated enough" |
| Be specific about safety: "If you're in immediate danger, call your local emergency number now." | Soften or obscure crisis guidance |
| Celebrate gently: "Day 4 complete" | Over-celebrate: "AMAZING!!! 🔥🔥" |
| Name feelings plainly: "Anxiety", "Grief" | Diagnose or label people: "anxious users", "patients" |
| Encourage without guilt: "Builds as you go" | Streak guilt: "You'll lose your streak!" |

### 6.2 Rules (MUST)

1. **No developer wording in the UI:** no "mock", "mocked", "stub", "demo" (the single exception is the Settings "Demo" badge), "test", "LiveKit", "API", "v1", "(future)", "TODO", raw ids ("session-r1") or enum codes ("feedback_complete").
2. **Sentence case** for titles, buttons, tabs, chips and labels. Uppercase only for `overline` eyebrows, "LIVE" and "SOS".
3. **Buttons** are verb-first and 1–3 words, with no trailing period. Confirm buttons repeat the verb of the title ("Log out?" → "Log out"). Cancel buttons are "Cancel", "Stay", "Keep going", "Keep writing" or "Keep editing".
4. **No exclamation marks**, except at most one in a celebration subtitle (today: none).
5. **No emoji** anywhere in UI copy or art.
6. **Second person**, present tense: "You're all caught up."
7. **Errors** say what happened and how to fix it, without blame: "That code didn't work. Check it and try again."
8. **Empty states** say what the space is for and how to start, with one action.
9. **Anonymity:** do not promise anonymity or confidentiality beyond the circle agreements until product decides (Appendix D).
10. Use the single-character ellipsis "…" for placeholders and in-progress states.

### 6.3 Glossary

| Term | Use for | Avoid |
|---|---|---|
| room | A live or scheduled small-group support session | call, meeting, session (in UI) |
| circle | A warm synonym in sentences ("caring for your circle") | group chat |
| host | The person running a room | moderator, admin, owner |
| member | A person in iSangha | user, customer |
| reflection / feedback | The post-room ratings ("Reflect", "Pending feedback") | review, rating form, survey |
| karma | Points earned for showing up; lowercase in sentences ("+25 karma") | coins, XP |
| Peer score | The average rating received from others (0–5, one decimal) | achievement score |
| Soul Sync | Matching preferences | profile completion |
| practice · day | A guided multi-day meditation program and its days | course (for practices) |
| course · lesson | Short learning content | class, module (except module names) |
| post · comment | Feed items | feed (for a single item) |
| SOS · Crisis resources | Immediate support access | panic button |

### 6.4 Formats

| Thing | Format | Example |
|---|---|---|
| Clock time | `h:mm AM/PM` | "8:00 AM" |
| Scheduled | `{Today\|Tomorrow\|Weekday}, h:mm AM/PM` | "Tomorrow, 8:00 AM", "Sat, 6:00 PM" |
| Duration | `{n} min` | "60 min" |
| Elapsed (live) | `m:ss` / `h:mm:ss` | "12:04" |
| Relative past | `{n}m`, `{n}h`, "Yesterday", `{d MMM}` | "2h" |
| Day headings | "TODAY", "YESTERDAY", `EEE, d MMM` (uppercase overline) | "MON, 23 NOV" |
| Counts | numerals plus noun | "3 of 6", "24 likes", "5 days" |
| Scores | one decimal | "4.2" |
| Karma deltas | sign plus number | "+25" |
| Percent | integer plus "%" | "86% match" |

All formatting goes through `lib/format.ts` (WP1, Appendix B).

### 6.5 Replacement table (every current developer-facing string)

| File (owner) | Current | New |
|---|---|---|
| `onboarding/login.tsx` (WP2) | "Sign in to continue your practice. All data is mocked on-device." | "Sign in to continue your practice." |
| `onboarding/login.tsx` (WP2) | "By continuing you agree to iSangha Terms and Privacy Policy (mock links)." | "By continuing, you agree to our Terms and Privacy Policy." |
| `onboarding/signup.tsx` (WP2) | "We'll send a one-time code to verify your phone (mocked)." | "It takes less than a minute." |
| `onboarding/verify.tsx` (WP2) | "Enter 123456 for the mock OTP." / placeholder "123456" | "Enter the 6-digit code we sent to {contact}." / OTP cells |
| `onboarding/verify.tsx` (WP2) | "Resend code (mock) · Valid for 10 minutes" | "Resend code in 0:30" → "Resend code" |
| `onboarding/intro.tsx` (WP2) | emoji 🪷 🤝 ✨ | `IntroArt` SVGs |
| `soul-sync.tsx` (WP2) | "X% profile complete" + "Step N of 5" | "Question N of 5" + `SegmentedProgress` |
| `(tabs)/home.tsx` (WP3) | "Your sangha snapshot" | Greeting + "TODAY'S PRACTICE" hero |
| `rooms/[id].tsx` (WP3) | "Join as host (mock)" | removed; hosts see "Start room" |
| `rooms/waiting.tsx` (WP3) | "Host will admit you shortly. Mic/camera checks are mocked." | "Getting your seat ready…" |
| `rooms/waiting.tsx` (WP3) | "Enter mock call (guest)" | "Join now" |
| `rooms/call.tsx` (WP3) | "HOST · LiveKit mock" / "GUEST · LiveKit mock" | `LivePill` + elapsed |
| `rooms/my.tsx` (WP3) | "Joined rooms (mock) appear under Rooms tab." | removed ("Joined" segment) |
| `karma/pending.tsx` (WP3) | "Session {sessionId}" / "Rate →" | Room title / chevron and "Start reflecting" |
| `(tabs)/feeds.tsx` (WP4) | "♥ Liked" / "Like" / "• {option}" | Heart icon + count / `PollBlock` |
| `feeds/my.tsx` (WP4) | "• {body}" | `PostCard` |
| `account/profile.tsx` (WP4) | "Bio (mock)" | "About you" |
| `account/verify-identity.tsx` (WP4) | "Stub for Atin review" | "Keep the community safe" |
| `account/verify-identity.tsx` (WP4) | "Production will integrate a third-party verifier. For the mock app, tap simulate approval." | "Verified members can host rooms. Your ID is checked once and never shown to other members." |
| `account/verify-identity.tsx` (WP4) | "Status: Not started · Required before hosting paid rooms (future)." | `Badge` "Not verified" |
| `account/verify-identity.tsx` (WP4) | "Simulate approved" / "Upload ID (mock)" | "Start verification" |
| `settings.tsx` (WP4) | "Mock tester controls included" | removed |
| `settings.tsx` (WP4) | "Demo data" / "Load sample sangha data" | Group "Sample data" + `Badge` "Demo" / "Load sample data" |
| `settings.tsx` (WP4) | "Push notifications (mock)" / "Practice reminders (mock)" | "Room reminders" / "Practice reminders" / "Community activity" |
| `settings.tsx` (WP4) | "Reset to splash" | "Reset onboarding" |
| `help.tsx` (WP4) | "Is my data real?" / "This build is fully mocked on your device for design testing." | "Where is my data stored?" / "In this version, your progress is saved on this device." |
| `help.tsx` (WP4) | "Contact support (mock) → settings" | "Email us" · "support@isangha.app" |
| `account/ledger.tsx` (WP5) | "Balance: {n} (earn-only v1)" | Hero "{n}" + "karma earned" |
| `practices/session.tsx` (WP5) | "+1 min (demo)" | `IconButton` "Add a minute" |
| `components/ui/EmptyState.tsx` (WP1) | 🌊 | `Illustration` |
| `components/motion/StreakFlame.tsx` (WP3) | 🔥 | deleted; `StatTile` `flame-outline` |
| `lib/AppContext.tsx` (WP1) | Celebration "+25 Karma" (and similar) | "+25 karma" / "Thank you for caring for your circle." |

**Code identifiers:** WP1 adds aliases without "Mock" (`addRoom`, `addFeedPost`, `startCall`; Appendix B). Screens use the new names, so `rg -i mock apps/mobile/app apps/mobile/components` returns nothing by the end.

### 6.6 Microcopy library

**Toasts**

| Toast | Tone |
|---|---|
| "Room created" | success |
| "We'll remind you before it starts" | neutral |
| "Reminder removed" | neutral |
| "Comment posted" | success |
| "Shared with the community" | success |
| "Saved" | neutral |
| "Removed from saved" | neutral |
| "Profile updated" | success |
| "Preferences saved" | success |
| "Sample data loaded" | success |
| "We sent a new code" | neutral |
| "ID received" | success |
| "The host has been notified" | success |
| "Your hand is raised" | neutral |
| "+12 karma · Lesson complete" | karma |
| "Finish Day 4 first" | neutral |
| "Thanks for letting us know. We'll take a look." | neutral |

**Confirmations** (`ConfirmSheet`)

| Trigger | Title | Message | Confirm | Cancel |
|---|---|---|---|---|
| Log out | "Log out?" | "You'll return to the welcome screen. Progress saved on this device will be cleared." | "Log out" (danger) | "Stay" |
| Reset onboarding | "Reset onboarding?" | "This clears progress on this device and returns to the welcome screen." | "Reset" (danger) | "Cancel" |
| Leave room (guest) | "Leave this room?" | "You'll take a moment to reflect on the people you met." | "Leave and reflect" (danger) | "Stay" |
| End room (host) | "End the room for everyone?" | "Everyone will be asked to share feedback." | "End room" (danger) | "Stay" |
| Finish feedback later | "Finish later?" | "You'll need to finish before joining your next room." | "Finish later" | "Keep going" |
| Discard post | "Discard this post?" | — | "Discard" (danger) | "Keep writing" |
| Discard room | "Discard this room?" | — | "Discard" (danger) | "Keep editing" |

**Generic states**

- Error: "Something went wrong" / "Please try again in a moment." / "Try again".
- Loading (accessibility): "Loading".
- Slow load: "Getting things ready…".
- Offline (reserved for the API phase): "You're offline" / "We'll catch up when you're back online."

---

## 7. Implementation work packages

### 7.0 Sequencing and rules for every package

```
WP1 Foundation ──merge──┬── WP2 Onboarding & Soul Sync ─────────┐
                        ├── WP3 Home, Rooms, Live room, Feedback ├──► 7.6 Finalization (integrator)
                        ├── WP4 Feeds & Account ─────────────────┤
                        └── WP5 Practices, Courses, Progress ────┘
```

- **WP1 merges first.** WP2–WP5 branch from the commit where WP1 merged and run in parallel. Finalization runs after all four have merged.
- **Ownership is exclusive.** Every file in the repo belongs to at most one package (matrix in §7.7). A package may create new files only inside the folders it owns. No two packages ever edit the same file.

**Rules (MUST, for WP2–WP5):**

1. **Edit only files you own.** If a WP1 API is missing or wrong, do not edit WP1 files. Write a private helper inside your own folder, keep going, and list it under "WP1 follow-ups" in your PR description. Finalization moves it into WP1's modules.
2. **Import only through public entry points:** `@isangha/ui`, `@isangha/shared`, `@isangha/design-tokens`, and the WP1 app modules listed in §7.1.5. Never import from another package's component folder (for example, WP4 must not import `components/rooms/RoomCard`).
3. **No deprecated APIs in files you touch:** the static `colors` / `spacing` / `radius` / `fontSize` from `@isangha/ui`, `BlockerCard`, `RatingSlider`, `BrandGradient`, `CardArtHeader`, `AnimatedPressable`, `components/motion/ProgressRing`, `components/ui/Skeleton`, `lib/categoryArt`, and the AppContext names `addMockRoom`, `addMockFeedPost` and `startMockCall`. These shims exist only so un-migrated screens keep compiling.
4. **Use only theme values in your files:**
   - No hex or `rgba(` color literals.
   - No `fontFamily` and no raw `fontSize` (use `Text` variants).
   - Spacing uses `theme.space` / `theme.layout` values, or literal numbers that appear in this plan's specs.
   - Never import `Text` from `react-native`; use `Text` from `@isangha/ui`.
5. **Use `useFrame()` for widths**, never `useWindowDimensions()`. Never read safe-area insets in screens (§4.3).
6. **Copy is verbatim** from §5 and §6.
7. **No installs and no new dependencies.** Do not edit `package.json`, `pnpm-lock.yaml`, `app.json`, `ios/` or `android/`.
8. **Typecheck stays green.** Every commit keeps `pnpm --filter @isangha/mobile typecheck` passing.
9. **Self-review against the spec.** Each screen PR includes light and dark screenshots at 402×874 and 1280×800 for every screen it owns, plus the empty, loading and error states (use the QA script, §8.2).

**Common verification (every package):**

```bash
pnpm --filter @isangha/mobile typecheck                       # MUST exit 0
pnpm --filter @isangha/ui typecheck                           # MUST exit 0
pnpm --filter @isangha/design-tokens typecheck                # MUST exit 0
pnpm --filter @isangha/shared test                            # MUST pass (unchanged logic)
curl -s -o /dev/null -w '%{http_code}\n' \
  "http://127.0.0.1:43921/node_modules/expo-router/entry.bundle?platform=web&dev=true&hot=false&lazy=true&transform.engine=hermes&transform.routerRoot=app&unstable_transformProfile=hermes-stable"
                                                              # MUST print 200 (a Metro error prints 500)
node scripts/qa-screens.mjs --only <your routes>              # MUST report 0 failures (§8.2)
```

Run the curl and the QA script with the dev server up (`pnpm --filter @isangha/mobile dev`, port 43921). Mobile lint always exits 0 by design (`eslint … || echo 'lint ok'`), so it is not a gate; the greps in §8.3 are.

### 7.1 WP1 — Foundation: tokens, theme, primitives, shell, data contract

**Goal:** after WP1 merges, every later package can build its screens from the components in §3, inside the shell in §4, against the data in Appendix B, without editing any WP1 file. WP1 also makes the un-migrated app look coherent: dark mode works everywhere, the desktop frame and floating tab bar are in place, and no emoji or developer copy remains in WP1-owned files.

**Depends on:** nothing.

#### 7.1.1 Owned files

| Path | Action |
|---|---|
| `design/design-tokens.json` | Rewrite (§2) |
| `packages/design-tokens/src/index.ts` | Edit: keep all exports, add `karmaDimensionDescriptions` |
| `packages/ui/package.json` | Add peer dependencies (task 3) |
| `packages/ui/tsconfig.json` | Add `paths` and `resolveJsonModule` (task 3) |
| `packages/ui/src/index.ts` | Rewrite (§7.1.4) |
| `packages/ui/src/theme.ts` | **Delete** (replaced by `src/theme/index.ts`) |
| `packages/ui/src/theme/{index,types,tokens,createTheme,tone,legacy}.ts`, `packages/ui/src/theme/{ThemeContext,FrameContext}.tsx` | New |
| `packages/ui/src/haptics.ts` | New |
| `packages/ui/src/components/*` | Rewrite the 6 existing files; create every component in §3.0.1 marked `@isangha/ui` |
| `pnpm-lock.yaml` | Only if `pnpm install` changes it |
| `apps/mobile/app.json` | Edit (§4.10) |
| `apps/mobile/app/_layout.tsx` | Rewrite (§4.1, §4.4) |
| `apps/mobile/app/index.tsx` | Rewrite (§5.1.1) |
| `apps/mobile/app/+not-found.tsx` | New (§5.1.2) |
| `apps/mobile/app/(tabs)/_layout.tsx` | Rewrite (§4.4) |
| `apps/mobile/app/(tabs)/karma.tsx` | Keep (redirect); no change expected |
| `apps/mobile/app/dev/ui-gallery.tsx` | New (§5.11) |
| `apps/mobile/lib/**` | Every existing file, plus new `format.ts` and `web/globalStyles.ts` (Appendix B) |
| `apps/mobile/components/Screen.tsx`, `SosButton.tsx`, `SosSheet.tsx` | Rewrite |
| `apps/mobile/components/BottomTabBar.tsx` | **Delete** |
| `apps/mobile/components/shell/*` | New: `ScreenHeader`, `ActionBar`, `GlassTabBar`, `WebFrame`, `Toast`, `ConfirmSheet`, `CelebrationHost`, `NavThemeBridge`, `layout.ts` |
| `apps/mobile/components/ui/*` | Rewrite `EmptyState.tsx` and `Skeleton.tsx` (shim); new `Illustration.tsx`, `illustrations/*.tsx` (15), `CoverArt.tsx` |
| `apps/mobile/components/brand/*` | `LogoMark.tsx` (variants); `BrandGradient.tsx` and `CardArtHeader.tsx` (shims) |
| `apps/mobile/components/motion/{AnimatedPressable,ProgressRing,StaggeredFadeIn}.tsx` | Shims and token update |
| `scripts/qa-screens.mjs` | New (§8.2) |

**Must not touch:** every file owned by WP2–WP5 (§7.7), and `design/SPEC.md`, `docs/*` and the other `scripts/*` (finalization).

#### 7.1.2 Ordered tasks

1. **Tokens.** Rewrite `design/design-tokens.json` to the §2.0.1 shape with every value from §2.1–§2.7. Keep the legacy keys with the §2.1.6 remapped values. In `packages/design-tokens/src/index.ts`, keep `designTokens`, `darkColorTokens`, `DesignTokens`, `karmaDimensions`, `KarmaDimension` and `karmaDimensionLabels` with unchanged types for the legacy parts, and add `karmaDimensionDescriptions: Record<KarmaDimension, string>` (§5.5.1).
2. **Theme runtime** (`packages/ui/src/theme/*`), per §3.1:
   - `types.ts`: every type in §3.1.
   - `tokens.ts`: reads the JSON and converts easings to `Easing.bezier`.
   - `createTheme.ts`: pure and memoized per `(scheme, glassMode)`.
   - `ThemeContext.tsx`: the provider and `useTheme`, including Reduce Motion, Reduce Transparency and blur detection (§2.6).
   - `FrameContext.tsx`: `FrameProvider` and `useFrame`, with a window-size fallback.
   - `legacy.ts`: the static light `colors`, `spacing`, `radius` and `fontSize`, with `/** @deprecated */`.
   - `index.ts`: re-exports all of the above, so any existing `'../theme'` import keeps resolving.
3. **Package plumbing:**
   - In `packages/ui/package.json`, add peer dependencies (`"*"`, like the existing ones): `@expo/vector-icons`, `expo-blur`, `expo-haptics`, `expo-linear-gradient`, `react-native-gesture-handler`, `react-native-reanimated`, `react-native-safe-area-context` and `react-native-svg`.
   - In `packages/ui/tsconfig.json`, add `"resolveJsonModule": true` and `"paths": { "@isangha/design-tokens": ["../design-tokens/src/index.ts"] }`. Without this, `@isangha/ui` typechecks against the stale, gitignored `packages/design-tokens/dist` (verified: that is how it resolves today) and cannot see new token exports.
   - Run `pnpm install`, and commit `pnpm-lock.yaml` only if it changed. Also run `pnpm --filter @isangha/design-tokens build` so the local `dist/` used by `@isangha/shared` is current; `dist/` is gitignored, so there is nothing to commit.
4. **Primitives** (`packages/ui/src/components/*`), in dependency order, exactly per §3.1–§3.19:
   - `Text`, `PressableScale`, `Glass` (`GlassSurface`, `GlassCard`), `AppBackground`.
   - `ButtonBase` + `PrimaryButton` / `SecondaryButton` / `GhostButton`, `IconButton`.
   - `Chip`, `SegmentedControl`, `TextField`, `OTPInput`, `Checkbox`, `Switch`, `ListRow` / `ListGroup`, `Avatar` / `AvatarStack`, `Badge` / `LivePill`.
   - `Progress` (`ProgressRing`, `ProgressBar`, `SegmentedProgress`), `StatTile`, `SectionHeader`, `Divider`, `Skeleton` (`Skeleton`, `SkeletonText`, `SkeletonCard`), `Banner`, `BottomSheet`, `RatingScale`, `GlowOrb`, `useBreathCycle`, plus `haptics.ts`.
   - Rewrite `BlockerCard` and `RatingSlider` as shims (§3.20).
5. **App theme wrapper.** Rewrite `apps/mobile/lib/theme.tsx` (§3.1): persisted `mode` under key `isangha-theme-mode`, rendering the `@isangha/ui` `ThemeProvider`, and re-exporting `useTheme` and the types.
6. **Shell** (§3.14–§3.18, §4):
   - `WebFrame` (renders `data-isg-frame` on web via `dataSet={{ isgFrame: '' }}`), `lib/web/globalStyles.ts`, `NavThemeBridge`.
   - `ToastProvider` / `useToast`, `ConfirmSheet`, `CelebrationHost` (renders the existing `CelebrationOverlay` with its unchanged props).
   - `ScreenHeader`, `ActionBar`, `layout.ts`, `GlassTabBar`, the `Screen` rewrite, `SosButton`, and `SosSheet` (§5.10).
7. **Routing:**
   - Root `_layout.tsx`: the provider tree and per-route options (§4.1, §4.4).
   - `(tabs)/_layout.tsx` uses `Tabs` from `expo-router/js-tabs` with `GlassTabBar`.
   - `app.json` (§4.10), `index.tsx` (§5.1.1) and `+not-found.tsx` (§5.1.2).
8. **App-level visuals:**
   - `EmptyState` and `ErrorState` (props are a superset of today's), `Illustration` plus the 15 SVGs (§3.12).
   - `CoverArt` and `coverFor` (§2.1.5, §3.19), and the `LogoMark` variants.
   - Shims: `BrandGradient`, `CardArtHeader`, `AnimatedPressable`, `motion/ProgressRing`, `ui/Skeleton` (§3.20).
   - Move `StaggeredFadeIn` to the stagger tokens. Re-point `lib/motion.ts` values to `theme.motion`, keeping its export names.
9. **Data contract** (Appendix B), in `lib/seed.ts`, `lib/content.ts`, `lib/demoSeed.ts`, `lib/soulSyncOptions.ts`, `lib/mockSession.ts`, `lib/format.ts` and `lib/AppContext.tsx`. Keep every existing field and function of `AppContextValue` with its current signature, and export the `AppContextValue` type.
10. **Copy in WP1 files:** the celebration strings (Appendix B.6) and no emoji in `EmptyState`.
11. **Gallery** `app/dev/ui-gallery.tsx` (§5.11).
12. **QA script** `scripts/qa-screens.mjs` (§8.2).
13. Run §7.0's verification, the §8 checks for WP1-owned routes (`/`, `+not-found`, `/dev/ui-gallery`) and the gallery in both themes. Then capture every existing route in both themes to confirm nothing crashed.

#### 7.1.3 Compatibility guarantees (MUST hold when WP1 merges)

Un-migrated screens must compile unchanged and render without crashing.

| API | Guarantee |
|---|---|
| `@isangha/ui` static `colors`, `spacing`, `radius`, `fontSize` | Still exported (light legacy values, deprecated) |
| `PrimaryButton`, `SecondaryButton` | Accept `title` plus every `PressableProps` field that call sites use today (`onPress`, `disabled`, `style`, `accessibilityLabel`, `testID`). Default `fullWidth` is false (content width, §3.4) |
| `TextField` | `label: string` stays required and `error?: string` keeps working. Every other `TextInputProps` field is passed through |
| `Chip` | `{ label, selected?, onPress? }` works unchanged (`variant` defaults to `filter`) |
| `BlockerCard` | `{ title, body, actionLabel, onAction }` renders a warning `Banner` |
| `RatingSlider` | `{ label, value, onChange }` renders `RatingScale` (0 → unrated) |
| `useTheme()` (from `lib/theme` and `@isangha/ui`) | Still returns `colors` (semantic plus every legacy key), `spacing`, `radius` (including `chip`), `fontSize`, `fontScale`, `reduceMotion`, `mode`, `resolved`, `setMode` |
| `Screen` | Accepts today's props (`title`, `subtitle`, `children`, `showTabs`, `scroll`, `showSos`, `sosPlacement`). `refreshable` defaults to `showTabs`, `back` defaults to `!showTabs`, `sosPlacement` is ignored. `Screen` picks `ActionBar variant="immersive"` when `background === 'immersive'`. It renders a zero-height `View testID="screen-scroll-end"` as the last scroll child (used by QA) |
| `EmptyState` | `{ title, body, actionLabel?, onAction? }` works unchanged |
| `SosSheet` | `{ visible, onClose, sessionId? }` works unchanged (`variant` is optional) |
| `CelebrationOverlay` | Not edited by WP1; rendered by `CelebrationHost` with `{ visible, title, subtitle, onDismiss }` |
| `OnboardingLayout` (WP2-owned) | Keeps compiling because `BrandGradient` and `LogoMark` keep their current props |
| `AppContext` | Every current field and function keeps its name and signature. New fields are additive (Appendix B) |
| `lib/seed.ts`, `lib/content.ts`, `lib/soulSyncOptions.ts` | Keep current exports (`seedUsers`, `seedRooms`, `seedFeeds`, `soulSyncQuestions`, `emptyKarma`, `initialRatings`, `seedPracticePrograms`, `seedCourses`, `HELPLINES`, `soulSyncOptionsByQuestion`). Types only gain optional fields |
| Shell `testID`s | `GlassTabBar` root `glass-tab-bar`, `ActionBar` root `action-bar`, NavBar root `nav-bar`, SOS chip `sos-button`, `WebFrame` root `web-frame`, `Screen`'s scroll view `screen-scroll`, its last child `screen-scroll-end`. react-native-web renders these as `data-testid` |

#### 7.1.4 `@isangha/ui` export contract (`packages/ui/src/index.ts`, exact)

```ts
// Theme
export { ThemeProvider, useTheme, type ThemeProviderProps } from './theme/ThemeContext';
export { FrameProvider, useFrame, type FrameInfo } from './theme/FrameContext';
export { createTheme } from './theme/createTheme';
export { tokens } from './theme/tokens';
export { toneColors } from './theme/tone';
export type {
  ColorScheme, ThemeMode, GlassMode, TypeVariant, TextTone, Tone, ElevationLevel, BlurLevel,
  AuroraVariant, RadiusToken, SpaceToken, CoverVariant, CoverMotif, IconName, TypeStyle,
  AuroraSpec, Theme, ThemeContextValue, SemanticColors, ImmersiveColors, LayoutTokens, MotionTokens,
} from './theme/types';
export { haptic, type HapticKind } from './haptics';

// Primitives
export { Text, type TextProps } from './components/Text';
export { AppBackground, type AppBackgroundProps } from './components/AppBackground';
export { GlassSurface, GlassCard, type GlassLevel, type GlassSurfaceProps, type GlassCardProps } from './components/Glass';
export { PressableScale, type PressableScaleProps } from './components/PressableScale';
export { PrimaryButton } from './components/PrimaryButton';
export { SecondaryButton } from './components/SecondaryButton';
export { GhostButton } from './components/GhostButton';
export type { ButtonProps, ButtonSize } from './components/ButtonBase';
export { IconButton, type IconButtonProps } from './components/IconButton';
export { Chip, type ChipProps } from './components/Chip';
export { SegmentedControl, type SegmentedControlProps, type SegmentOption } from './components/SegmentedControl';
export { TextField, type TextFieldProps } from './components/TextField';
export { OTPInput, type OTPInputProps } from './components/OTPInput';
export { Checkbox, type CheckboxProps } from './components/Checkbox';
export { Switch, type SwitchProps } from './components/Switch';
export { ListRow, ListGroup, type ListRowProps, type ListGroupProps } from './components/ListRow';
export { Avatar, AvatarStack, type AvatarProps, type AvatarSize, type AvatarStackProps } from './components/Avatar';
export { Badge, LivePill, type BadgeProps, type LivePillProps } from './components/Badge';
export {
  ProgressRing, ProgressBar, SegmentedProgress,
  type ProgressRingProps, type ProgressBarProps, type SegmentedProgressProps,
} from './components/Progress';
export { StatTile, type StatTileProps } from './components/StatTile';
export { SectionHeader, type SectionHeaderProps } from './components/SectionHeader';
export { Divider, type DividerProps } from './components/Divider';
export {
  Skeleton, SkeletonText, SkeletonCard,
  type SkeletonProps, type SkeletonTextProps, type SkeletonCardProps,
} from './components/Skeleton';
export { Banner, type BannerProps } from './components/Banner';
export { BottomSheet, type BottomSheetProps } from './components/BottomSheet';
export { RatingScale, type RatingScaleProps } from './components/RatingScale';
export { GlowOrb, type GlowOrbProps } from './components/GlowOrb';
export { useBreathCycle, type BreathPhase, type BreathPattern } from './components/useBreathCycle';

// Deprecated — removed in finalization (§7.6)
export { colors, spacing, radius, fontSize } from './theme/legacy';
export { BlockerCard } from './components/BlockerCard';
export { RatingSlider } from './components/RatingSlider';
```

`@isangha/ui` must not import `expo-router`, `AsyncStorage` or anything under `apps/`. Platform-specific code uses `Platform.OS` checks; do not add `.web.tsx` files, so that typecheck covers every branch.

#### 7.1.5 App module contract (exact named exports WP2–WP5 may import)

| Module | Exports |
|---|---|
| `lib/theme.tsx` | `ThemeProvider`, `useTheme`, `useDynamicType` (deprecated), types `ThemeMode`, `ColorScheme`, `ThemeContextValue` |
| `lib/AppContext.tsx` | `AppProvider`, `useApp`, type `AppContextValue` (fields in Appendix B.3) |
| `lib/seed.ts` | `CURRENT_USER_ID`, `seedUsers`, `seedRooms`, `seedFeeds`, `seedComments`, `soulSyncQuestions`, `emptyKarma`, `initialRatings`, types `User`, `Room`, `RoomRecurrence`, `FeedPost`, `FeedComment` |
| `lib/content.ts` | `seedPracticePrograms`, `seedCourses`, `HELPLINES`, types `PracticeProgram`, `Course` |
| `lib/soulSyncOptions.ts` | `soulSyncQuestionConfig`, `parseSoulSyncAnswer`, `serializeSoulSyncAnswer`, types `SoulSyncQuestionConfig`, `SoulSyncOption`; `soulSyncOptionsByQuestion` (deprecated) |
| `lib/format.ts` | The functions in Appendix B.5 |
| `components/Screen.tsx` | `Screen`, type `ScreenProps` |
| `components/shell/Toast.tsx` | `useToast`, type `ToastOptions` (`ToastProvider` is used only by the root layout) |
| `components/shell/ConfirmSheet.tsx` | `ConfirmSheet`, type `ConfirmSheetProps` |
| `components/shell/layout.ts` | `NAV_BAR_HEIGHT`, `TAB_BAR_HEIGHT`, `useTabBarClearance`, `useActionBarClearance`, `useTabBarBottom` |
| `components/SosButton.tsx` | `SosButton`, type `SosButtonProps` |
| `components/SosSheet.tsx` | `SosSheet` (Account and Help open it from a row) |
| `components/ui/EmptyState.tsx` | `EmptyState`, `ErrorState`, types `EmptyStateProps`, `ErrorStateProps` |
| `components/ui/Illustration.tsx` | `Illustration`, types `IllustrationName`, `IllustrationProps` |
| `components/ui/CoverArt.tsx` | `CoverArt`, `coverFor`, type `CoverArtProps` |
| `components/brand/LogoMark.tsx` | `LogoMark`, type `LogoMarkProps` |
| `components/motion/StaggeredFadeIn.tsx` | `StaggeredFadeIn` (API unchanged) |

`components/shell/{ScreenHeader,ActionBar,GlassTabBar,WebFrame,CelebrationHost,NavThemeBridge}` are internal to the shell. Screens get them through `Screen` props (`footer`, `header`, `headerRight`…), never by importing them.

#### 7.1.6 Acceptance criteria

- [ ] **Themes:** switching System/Light/Dark in the gallery re-themes every component instantly, with no reload. Dark mode has no white primitive surfaces (fixes A1).
- [ ] **Frame:** on web at 1280×800 the app renders in the floating 430-wide frame; at 900×800, in the column frame; at 402×874, full bleed. No element is wider than the frame.
- [ ] **Tab bar:** the floating glass tab bar shows only on the four tab roots, switching tabs adds no browser history entry, and re-tapping the active tab scrolls it to the top. The tour selector `getByRole('tab', { name: 'Rooms' })` works.
- [ ] **SOS:** the chip is in the header right slot on every screen except `/`, splash and the gallery. The sheet opens with breathing and helplines, the user's region comes first, and "Quietly alert the host" appears only with `sessionId`.
- [ ] **Toasts and sheets:** toast, `BottomSheet` and `ConfirmSheet` open within the frame on desktop (not across the full window), Escape closes sheets on web, and focus moves to the sheet title.
- [ ] **Not found:** `/does-not-exist` shows the branded not-found screen, never Expo's "Unmatched Route".
- [ ] **Gallery:** `/dev/ui-gallery` renders every §5.11 section in both themes and in Solid glass mode with no console errors.
- [ ] **Un-migrated screens:** every un-migrated route still renders (smoke via `qa-screens.mjs`, page errors = 0), even though it looks only partly migrated.
- [ ] **Data:** Appendix B is implemented. Reloading the browser keeps onboarding, Soul Sync answers, theme, likes, saves, reminders, comments, poll votes, bio, verification and notification preferences.
- [ ] **WP1 files are clean:** no emoji, "mock" copy, hex literals (except `design-tokens.json` and the exact values §3 specifies inside `CoverArt`, `GlowOrb`, `RatingScale`, `Avatar`, `Progress` and `Switch`), or `useWindowDimensions` outside `WebFrame`.
- [ ] All §7.0 verification commands pass.

### 7.2 WP2 — Onboarding and Soul Sync

**Goal:** a calm, branded first-run experience that reaches Home or Rooms in under a minute, with no developer copy.

**Depends on:** WP1. **Screens:** §5.2.1–§5.2.6.

**Owned files:**

- `apps/mobile/app/onboarding/{splash,intro,login,signup,verify}.tsx`
- `apps/mobile/app/soul-sync.tsx`
- `apps/mobile/components/onboarding/*`: `OnboardingLayout.tsx` (rewrite, name kept) plus new `IntroArt.tsx`, `SocialButtons.tsx`, `SoulSyncIntro.tsx`, `SoulSyncQuestion.tsx`, `SoulSyncOptionCard.tsx`, `SoulSyncDone.tsx`

**Tasks:**

1. Rewrite `OnboardingLayout` per §5.2 on `Screen header="none" background="onboarding" keyboardAware`.
2. Build splash (§5.2.1), the intro carousel with `IntroArt` (§5.2.2), login and `SocialButtons` (§5.2.3), signup (§5.2.4) and verify with `OTPInput`, countdown and masked contact via `maskContact` (§5.2.5).
3. Build the Soul Sync stepper (§5.2.6):
   - Intro, Q1–Q5 and Done steps. Edit mode applies when 3 or more answers exist.
   - Question config comes from `soulSyncQuestionConfig`; answers are stored with `serializeSoulSyncAnswer` and read with `parseSoulSyncAnswer`.
   - Show the progress note and the one-time unlock haptic.
4. Route only with `router.replace` at finished-flow boundaries (§4.4).

**Acceptance criteria:**

- [ ] **Sign-up path:** splash (1.8s or tap) → intro "Continue", "Continue", "Get started" → signup (Continue enabled only when valid) → verify (any 6 digits; `000000` shows the error) → Soul Sync intro "Begin" → Q1–Q5 ("Next", then "Save & continue") → Done → "Explore rooms" lands on Rooms. Back never re-enters a finished step.
- [ ] **Sign-in path:** login → verify → Home when 3 or more answers exist (otherwise Soul Sync). "Apple" or "Google" goes straight to Home or Soul Sync after the 600ms loading state.
- [ ] **Edit mode:** opening Soul Sync from Account pre-fills answers, the header has a back button, and "Save changes" shows the toast "Preferences saved".
- [ ] **Answers:** multi-select questions store comma-joined values; legacy single values from older sessions display as selected; "Rooms unlocked" appears exactly when the third answer is given.
- [ ] **Pages and cells:** intro pages are exactly one frame wide at 402 and 1280 (no partial next page visible); OTP cells fit at 320 wide.
- [ ] **Copy:** none of the §6.5 rows for onboarding or `soul-sync` remain; there is no emoji and no "X% profile complete".
- [ ] **Themes and focus:** light and dark pass §8 on every onboarding screen, and the keyboard never covers the focused field or the primary button.

**Verification:** §7.0, then `node scripts/qa-screens.mjs --only /onboarding/splash,/onboarding/intro,/onboarding/login,/onboarding/signup,/onboarding/verify,/soul-sync`, then walk both paths manually in both themes.

### 7.3 WP3 — Home, Rooms, Live room and Feedback

**Goal:** Home becomes a calm "Today" screen. Rooms becomes a people-first browse-and-join flow with an immersive live room and a gentle feedback ritual.

**Depends on:** WP1. **Screens:** §5.3, §5.4.1–§5.4.7, §5.5.1–§5.5.2.

**Owned files:**

- `apps/mobile/app/(tabs)/home.tsx`, `apps/mobile/app/(tabs)/rooms.tsx`
- `apps/mobile/app/rooms/{[id],search,waiting,call,create,my}.tsx`
- `apps/mobile/app/karma/{feedback,pending}.tsx`
- `apps/mobile/components/home/*`: `TodayHero.tsx`, `DailyIntention.tsx` (new)
- `apps/mobile/components/rooms/*`: `RoomCard.tsx`, `RoomFilters.tsx`, `ParticipantTile.tsx`, `CallDock.tsx`, `CallTopBar.tsx`, `WaitingPreview.tsx`, `CircleAgreements.tsx` (new)
- `apps/mobile/components/karma/*`: `PersonCard.tsx`, `FeedbackRatings.tsx` (new)
- `apps/mobile/components/motion/StreakFlame.tsx`: **delete** (only `home.tsx` imports it)

**Tasks:**

1. Build Home (§5.3):
   - Greeting via `formatTodayLabel`, `formatGreeting` and `firstName`.
   - The gate banner.
   - `TodayHero` states A, B and C, driven by `todaysPractice`, `activeProgram` and `practicedToday`.
   - "Your rhythm" tiles, "Coming up" with `RoomCard row` (order: rooms with reminders, then live, then next upcoming), "Keep learning" with `CoverArt` and `coverFor('course', slug)`, and `DailyIntention`.
2. Build `RoomCard` with the `live`, `upcoming` and `row` variants (§5.4.1).
3. Build the Rooms tab (§5.4.1): filter chips (including "For you" by `matchPercent`), the live and upcoming sections and the "Your rooms" group. Then search (§5.4.2).
4. Build room detail (§5.4.3) with the primary-action table driven by `checkJoinGate(roomId)`, plus reminder toggles via `toggleRoomReminder`.
5. Build the waiting room (§5.4.4) and the live room (§5.4.5): grid, active-speaker simulation, dock, leave/end `ConfirmSheet`, `startCall` and `endCall`, and the immersive SOS with `sessionId`.
6. Build create room (§5.4.6) with the verification gate and `addRoom`, which returns the new id, and My rooms (§5.4.7).
7. Build feedback (§5.5.1): subjects from `sessionParticipants` with self last, `RatingScale` starting at `null`, the same-rating error banner, `finishFeedbackIfComplete` and the "Finish later" confirm. Then pending feedback (§5.5.2), using `pendingFeedbackRoom`.
8. Delete `StreakFlame.tsx`. Remove every `CardArtHeader` and `categoryArt` use in owned files.

**Acceptance criteria:**

- [ ] **Home:** shows exactly one hero with one Primary ("Begin"). The tiles show "0 / 0 / —" on a fresh journey and the demo values after "Load sample data". State B appears after completing a practice day; state C appears when the active program is complete.
- [ ] **Join flow:** a room card opens detail, then "Join room", then the waiting room ("Getting your seat ready…", then "Join now"), then the call, then Leave → "Leave and reflect" → feedback → "Finish" → the celebration "+25 karma" → Home. After that, every join gate is open again.
- [ ] **Gates:** with Soul Sync blocked, detail shows the info banner and "Finish Soul Sync". With feedback pending, it shows "Reflect now", and the Rooms tab shows the badge dot.
- [ ] **Locked rooms:** "Ask to join" shows "Asking {host} to let you in…" for 4s, then "You're in…".
- [ ] **Host flow:** hosting r6 (Appendix B) from My rooms → "Start" opens the call as host with "End room" in the confirm.
- [ ] **Create room:** with the user unverified, the banner shows and the Primary is disabled. After verification (WP4 screen, or `startVerification` in the gallery), "Now" starts a call as host and "Later" lands on My rooms → Hosting with the new room first and the toast "Room created".
- [ ] **Search:** "breath" finds "Morning Breath Room". A nonsense query shows the empty state, whose action pre-fills the create form.
- [ ] **Feedback:** the Primary stays disabled until all five ratings are set; ratings never default to 0. Identical re-ratings show the warning banner.
- [ ] **No overlap:** nothing sits under the tab bar or the call dock on any screen at 402×874, and no element ever overlaps the SOS chip.
- [ ] **Copy:** no §6.5 rows for these files remain. There is no "mock", "LiveKit", "Session session-r1" or "Rate →" anywhere in WP3 screens.

**Verification:** §7.0, then `node scripts/qa-screens.mjs --only /home,/rooms,/rooms/search,/rooms/r1,/rooms/r3,/rooms/waiting?roomId=r1,/rooms/call?roomId=r1&role=guest,/rooms/create,/rooms/my,/karma/feedback,/karma/pending`, then walk the full join → feedback flow in both themes.

### 7.4 WP4 — Feeds and Account

**Goal:** a gentle community feed with real interactions, and an Account area that feels personal and safe.

**Depends on:** WP1. **Screens:** §5.6.1–§5.6.4, §5.7.1–§5.7.5.

**Owned files:**

- `apps/mobile/app/(tabs)/feeds.tsx`, `apps/mobile/app/(tabs)/account.tsx`
- `apps/mobile/app/feeds/{[id],create,my}.tsx`
- `apps/mobile/app/account/{profile,verify-identity}.tsx`
- `apps/mobile/app/settings.tsx`, `apps/mobile/app/help.tsx`
- `apps/mobile/components/feeds/*`: `PostCard.tsx`, `PollBlock.tsx`, `RoomShareEmbed.tsx`, `CommentRow.tsx`, `ComposerPrompt.tsx`, `PostOptionsSheet.tsx` (new)
- `apps/mobile/components/account/*`: `ProfileCard.tsx`, `VerificationSteps.tsx`, `FaqItem.tsx` (new)

**Tasks:**

1. Build `PostCard` with media by type, `PollBlock` (using `pollVotes` and `votePoll`), `RoomShareEmbed` (using `getRoom` and `formatScheduled`) and the options sheet (§5.6.1).
2. Build the Feeds tab with the "For you" / "Saved" / "My posts" segments, the composer prompt and the empty states (§5.6.1).
3. Build post detail with comments and a composer (`comments`, `addComment`) (§5.6.2), create post with the reflection and poll modes, prompt chips, discard confirm and `addFeedPost` (§5.6.3), and My posts (§5.6.4).
4. Build the Account hub (§5.7.1): `ProfileCard`, the stat tiles, groups, the Crisis resources row opening `SosSheet`, and the log-out `ConfirmSheet`.
5. Build edit profile with `setDisplayName` and `setBio` (§5.7.2), and identity verification with `verificationStatus` and `startVerification` (§5.7.3).
6. Build Settings (§5.7.4): appearance bound to `mode` / `setMode`, notification switches (`notificationPrefs`, `setNotificationPref`), Support and About, and the "Sample data" group with the single `Badge` "Demo" (load sample data, component gallery, reset onboarding with confirm).
7. Build Help (§5.7.5): the `FaqItem` accordion with the exact Q&A, plus "Email us" and "Crisis resources".

**Acceptance criteria:**

- [ ] **Likes and saves:** liking or saving updates the icon and count instantly, and the state persists across reloads. "Saved" lists exactly the saved posts.
- [ ] **Polls:** voting shows percentages and "You voted · …". Your own poll shows results without voting.
- [ ] **Comments:** posting a comment clears the field, shows the toast "Comment posted", appends the comment and increments the count on the card.
- [ ] **Create post:** the Post button stays disabled until the form is valid. A reflection appears first in "For you" and "My posts". Cancel with text asks to discard.
- [ ] **Verification:** Not verified → "Start verification" → choose source → pending (Banner) → Verified within 2.5s (Appendix B). Create room (WP3) unlocks after that.
- [ ] **Settings:** theme changes apply immediately and persist across reloads. "Demo" appears only in Settings, in one small badge. "Reset onboarding" and "Log out" both confirm before acting.
- [ ] **SOS:** the chip is present on Settings, Profile and Verify (previously hidden there).
- [ ] **Copy:** none of the §6.5 rows for these files remain, and there is no "♥", "•" or "(mock)".

**Verification:** §7.0, then `node scripts/qa-screens.mjs --only /feeds,/feeds/f1,/feeds/f2,/feeds/create,/feeds/my,/account,/account/profile,/account/verify-identity,/settings,/help`, then exercise every interaction above in both themes.

### 7.5 WP5 — Practices, Courses and Progress

**Goal:** practice and learning content that feels like a premium meditation app, plus honest, kind progress screens.

**Depends on:** WP1. **Screens:** §5.5.3–§5.5.5, §5.8, §5.9.

**Owned files:**

- `apps/mobile/app/practices/{index,[slug],session}.tsx`
- `apps/mobile/app/courses/{index,[slug],lesson}.tsx`
- `apps/mobile/app/account/{karma,ledger,achievements}.tsx`
- `apps/mobile/components/practice/*`: `practiceMeta.ts`, `ProgramCard.tsx`, `ContinueCard.tsx`, `DayRow.tsx`, `SessionTimer.tsx`, `SessionDock.tsx` (new)
- `apps/mobile/components/courses/*`: `lessonContent.ts`, `CourseCard.tsx`, `LessonRow.tsx` (new)
- `apps/mobile/components/progress/*`: `ComparisonBars.tsx`, `LedgerRow.tsx`, `BadgeTile.tsx`, `BadgeArt.tsx` (new)
- `apps/mobile/components/motion/BreathingOrb.tsx` (rebuild), `apps/mobile/components/motion/CelebrationOverlay.tsx` (restyle; props frozen)
- `apps/mobile/components/ContentCard.tsx`: **delete** (only practices and courses import it)

**Tasks:**

1. Write `practiceMeta.ts` (the §5.8 table) and `lessonContent.ts` (2–3 paragraphs per lesson, §6 voice).
2. Build the practices list, detail and session (§5.8.1–§5.8.3). In the session:
   - `BreathingOrb` is built on `GlowOrb` + `useBreathCycle`, using `practiceMeta` timings.
   - The timer ticks at 1 Hz; ready, running, paused and complete states.
   - `completePracticeDay` is called exactly once.
   - "End early?" sheet, immersive SOS.
3. Build the courses list, detail and lesson (§5.9.1–§5.9.3). Completing the last lesson relies on the global celebration (Appendix B.6).
4. Build karma insights with `peerComparison(period)` and the insight sentences (§5.5.3), the ledger grouped by `formatDateHeading` with the reason table (§5.5.4), and achievements with `BadgeArt`, using `achievementProgress` for the locked captions (§5.5.5).
5. Restyle `CelebrationOverlay` to the Calm Glass celebration:
   - Glass card with a `GlowOrb`, the title in `title1` and the subtitle in `callout`.
   - Six soft accent particles; Reduce Motion fades only.
   - Auto-dismiss at 2400ms; positioned with `useFrame()`.
   - Keep the props `{ visible, title, subtitle?, onDismiss }`.
6. Delete `ContentCard.tsx`.

**Acceptance criteria:**

- [ ] **Practice session:**
  - Practices → "7-Day Meditation" → "Begin Day 4" → the session shows the ready state → "Begin" → the orb breathes 4-2-6 and the phase label follows it.
  - Pause freezes both; "Finish now" → "Day 4 complete · +10 karma".
  - "Done" returns to detail with Day 4 checked and Day 5 "Up next". Home hero state B shows afterwards (WP3 reads `practicedToday`).
- [ ] **Ending a session:** closing a running session shows "End early?" with all three choices working. Completing the final day of a program shows the "Path complete" celebration once.
- [ ] **Courses:** a lesson renders the paragraphs and the "Try this" callout. "Mark complete" shows the toast "+12 karma · Lesson complete" and turns the Primary into "Next: {title}". The last lesson triggers "Course complete" and returns to the course.
- [ ] **Insights:** "Peers rate you" equals the average rating others gave the user in the period, and "You rate yourself" equals the self-ratings. With the demo dataset, peers are 4.2 and self is 3.4 for Week.
- [ ] **Ledger and achievements:** after "Load sample data", the ledger shows the demo total of 349 grouped by day with readable reason labels and no negative rows (Appendix B.7). Achievements shows "2 of 5 earned" (`first_room` and `course_complete`), and locked tiles show captions such as "5 of 7 days" and "6 of 10 reflections" at full text contrast.
- [ ] **Invalid ids:** unknown slugs and ids show `ErrorState`, never "Unmatched Route" (including `/practices/meditation-7-day`).
- [ ] **Copy:** none of the §6.5 rows for these files remain, there is no "+1 min (demo)", and no emoji.

**Verification:** §7.0, then `node scripts/qa-screens.mjs --only /practices,/practices/7-day-meditation,/practices/session?programId=p1&dayId=p1d4,/courses,/courses/mindful-communication,/courses/lesson?slug=mindful-communication&lessonId=c1l2,/account/karma,/account/ledger,/account/achievements`, then complete one practice day and one course in both themes.

### 7.6 Finalization (integrator, after WP2–WP5 merge)

1. **Move WP1 follow-ups.** Move any "WP1 follow-up" helpers reported in PRs into WP1's modules and update their imports.
2. **Remove shims** once `rg` shows no remaining imports:
   - In `@isangha/ui`: `BlockerCard`, `RatingSlider`, the static `colors` / `spacing` / `radius` / `fontSize` exports, and `theme/legacy.ts`.
   - In the app: `components/brand/BrandGradient.tsx`, `components/brand/CardArtHeader.tsx`, `components/motion/AnimatedPressable.tsx`, `components/motion/ProgressRing.tsx`, `components/ui/Skeleton.tsx` and `lib/categoryArt.ts`.
   - The deprecated AppContext names `addMockRoom`, `addMockFeedPost` and `startMockCall`.
   - Keep the AsyncStorage key `isangha-mock-session-v1`. Users never see it, and renaming it would wipe local progress.
3. **Remove legacy tokens:** the legacy JSON keys (`color`, `colorDark`, `font`, `fontSize`, `lineHeight`, `spacing`, `shadow`), the legacy `Theme` fields (`spacing`, `fontSize`, `LegacyColors`) and `darkColorTokens`, once nothing references them. `pnpm -r typecheck` must stay green.
4. **Update `scripts/record-iphone-full-tour.mjs`:**
   - Intro: tap the Ghost "I already have an account" on the first slide; it goes straight to login. This replaces tapping `/Continue|Get started/` three times, which now ends on signup.
   - Login: fill "Email or phone" with `robert@example.com`, tap "Continue".
   - Verify: type `123456`, tap "Verify".
   - Soul Sync: tap "Begin", then the existing picks with "Next" / "Save & continue", then tap "Go to Home".
   - Settings: change the tap label to 'Load sample data'.
   - Fix the routes: `/practices/7-day-meditation`, `/practices/session?programId=p1&dayId=p1d4`, `/rooms/waiting?roomId=r1`, `/rooms/call?roomId=r1&role=guest`.
5. **Docs:**
   - In `design/SPEC.md` § UI, point to this plan.
   - In `apps/mobile/AGENTS.md`, add the §7.0 rules 2–5 and "use `@isangha/ui` primitives; never hard-code colors".
   - Mark `docs/DESIGN_CHANGES.md` and `docs/VISUAL_POLISH_REPORT.md` as superseded by this plan.
6. **Final QA:** run the full §8 checklist and `node scripts/qa-screens.mjs` (all routes, both themes, both viewports), and attach the report and contact sheet to the PR.

### 7.7 Ownership matrix

| Path | WP1 | WP2 | WP3 | WP4 | WP5 | Final |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| `design/design-tokens.json`, `packages/design-tokens/**`, `packages/ui/**`, `pnpm-lock.yaml` | ● | | | | | legacy cleanup |
| `apps/mobile/app.json`, `app/_layout.tsx`, `app/index.tsx`, `app/+not-found.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/karma.tsx`, `app/dev/**` | ● | | | | | |
| `apps/mobile/lib/**` | ● | | | | | shim cleanup |
| `components/{Screen,SosButton,SosSheet}.tsx`, `components/shell/**`, `components/ui/**`, `components/brand/**`, `components/BottomTabBar.tsx` (delete) | ● | | | | | shim cleanup |
| `components/motion/{AnimatedPressable,ProgressRing,StaggeredFadeIn}.tsx` | ● | | | | | shim cleanup |
| `scripts/qa-screens.mjs` | ● | | | | | |
| `app/onboarding/**`, `app/soul-sync.tsx`, `components/onboarding/**` | | ● | | | | |
| `app/(tabs)/{home,rooms}.tsx`, `app/rooms/**`, `app/karma/**`, `components/{home,rooms,karma}/**`, `components/motion/StreakFlame.tsx` (delete) | | | ● | | | |
| `app/(tabs)/{feeds,account}.tsx`, `app/feeds/**`, `app/account/{profile,verify-identity}.tsx`, `app/settings.tsx`, `app/help.tsx`, `components/{feeds,account}/**` | | | | ● | | |
| `app/practices/**`, `app/courses/**`, `app/account/{karma,ledger,achievements}.tsx`, `components/{practice,courses,progress}/**`, `components/motion/{BreathingOrb,CelebrationOverlay}.tsx`, `components/ContentCard.tsx` (delete) | | | | | ● | |
| `scripts/{record-iphone-full-tour,capture-web-screens,build-compare-grid,check-ring-color}.mjs`, `design/SPEC.md`, `apps/mobile/AGENTS.md`, `docs/**` (except this plan) | | | | | | ● |

Not touched by anyone: `apps/server/**`, `packages/shared/**` (logic unchanged; WP1 may *read* its exports), `apps/mobile/{babel.config.js,metro.config.js,eas.json,tsconfig.json}`, `apps/mobile/assets/**`, `ios/`, `android/`.

---

## 8. QA checklist

Every package runs §8.2 and §8.3 for its routes and files, and walks §8.4 for its screens. Finalization runs all of it for the whole app.

### 8.1 Test matrix

| Dimension | Values |
|---|---|
| Viewports | **Phone 402×874** (touch, DPR 3), **Desktop 1280×800** (floating frame); spot-checks at 900×800 (column frame) and 320×640 (smallest phone) |
| Themes | **Light**, **Dark** (Settings, or `localStorage['isangha-theme-mode']`), and **System** (Playwright `colorScheme` emulation) |
| Accessibility modes | Reduce Motion (Playwright `reducedMotion: 'reduce'`), Solid glass (gallery switch, or a browser without `backdrop-filter`), 200% browser zoom |
| Data states | Fresh journey (after "Reset onboarding"), sample data ("Load sample data"), feedback pending (finish a call), Soul Sync blocked (fewer than 3 answers) |
| Native (iOS phase) | iPhone with Dynamic Island, iPhone SE, VoiceOver, Larger Text, Reduce Transparency |

### 8.2 Automated screen QA — `scripts/qa-screens.mjs` (built by WP1)

```bash
# From the repo root, with the dev server running on 43921:
node scripts/qa-screens.mjs [--base http://127.0.0.1:43921] [--out /opt/cursor/artifacts/qa] \
  [--only /rooms,/rooms/r1] [--themes light,dark] [--viewports phone,desktop]
```

- **Imports:** `import { chromium } from 'playwright'` (the root devDependency). Run it from the repo root so Node resolves it.
- **Routes:** every route in Appendix A, using its "QA URL" column. `--only` takes a comma list.
- **Fixtures:** before the app boots, `context.addInitScript` writes:
  - `isangha-theme-mode` = the theme.
  - `isangha-mock-session-v1`:
    - **App routes:** `{ "onboardingDone": true, "soulSyncAnswers": { "q1": "Anxiety", "q2": "Listen more", "q3": "Evenings" }, "useDemoDataset": true }`.
    - **`/onboarding/*`:** `{ "onboardingDone": false, "soulSyncAnswers": {}, "useDemoDataset": false }`.
    - **`/karma/feedback` and `/karma/pending`:** the app fixture plus `"pendingFeedbackRoomId": "r1"` (Appendix B.4).
  - Contexts use `reducedMotion: 'reduce'` so screenshots are deterministic.
- **Per route:**
  1. `goto`, then wait for `networkidle` plus 800ms.
  2. Take a screenshot (viewport only) to `{out}/{theme}-{viewport}/{route-slug}.png`.
  3. Run the checks below.
  4. Record each failure as `{ route, theme, viewport, check, detail }`.
- **Output:** `{out}/qa-report.json` plus a summary table on stdout. Exit code 1 if any MUST check fails. Optionally (MAY), also write `{out}/contact-sheet-{theme}-{viewport}.png` using `sharp`, the root devDependency.

| Check | Level | Rule |
|---|---|---|
| `crash` | MUST | No `pageerror` events, and the page text never contains "Unmatched Route" |
| `devcopy` | MUST | `document.body.innerText` and all `aria-label`s never match `/\b(mock(ed)?|stub|livekit|lorem|todo)\b|\(demo\)|session-r\d/i`. `/\bdemo\b/i` may match only on `/settings` and `/dev/ui-gallery` |
| `emoji` | MUST | Text and `aria-label`s never match `/\p{Extended_Pictographic}/u`, `•`, `♥` or `→` |
| `frame` | MUST | Desktop: the `[data-testid="web-frame"]` width is ≤ 430, `document.documentElement.scrollWidth ≤ innerWidth`, and no visible element's bounding box extends outside the frame (0.5px tolerance) |
| `targets` | MUST | Every visible `[role=button]`, `[role=tab]`, `[role=link]`, `[role=switch]`, `[role=checkbox]`, `[role=radio]`, `a[href]`, `input` and `textarea` (excluding `aria-hidden` subtrees) has a bounding box ≥ 44×44 |
| `tabbar` | MUST | On the 4 tab roots: scroll `[data-testid="screen-scroll"]` to the end. `[data-testid="screen-scroll-end"]` must be ≥ 16px above the top of `[data-testid="glass-tab-bar"]` |
| `actionbar` | MUST | When `[data-testid="action-bar"]` exists: after scrolling to the end, `screen-scroll-end` is ≥ 16px above its top |
| `sos` | MUST | `[data-testid="sos-button"]` exists on every route except `/`, `/onboarding/splash` and `/dev/ui-gallery`. Its box intersects no other interactive element's box and lies fully inside the frame |
| `console` | SHOULD | `console.error` count = 0. Report the messages; this check does not fail the run |

### 8.3 Static checks (run in `apps/mobile`; each command must print nothing)

```bash
cd apps/mobile
SCREENS="app components/home components/rooms components/karma components/feeds components/account components/practice components/courses components/progress components/onboarding"

# 1. No static light-theme imports (the dark-mode bug, A1/A2)
rg -n "import \{[^}]*\b(colors|spacing|radius|fontSize)\b[^}]*\} from '@isangha/ui'" app components
# 2. No color literals outside tokens (CoverArt's MOTIF_STROKE is the documented exception)
rg -n "#[0-9A-Fa-f]{3,8}\b|rgba?\(" app components --glob '!components/ui/CoverArt.tsx'
# 3. No emoji or glyph art (lib/format.ts writes its mask dot as '\u2022')
rg -nP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2190}-\x{21FF}\x{2B00}-\x{2BFF}\x{2022}]" app components lib
# 4. No developer copy
rg -n -i "mock|stub|livekit|\(demo\)|lorem" app components
# 5. No raw React Native Text or font literals in screens
rg -n "import \{[^}]*\bText\b[^}]*\} from 'react-native'|fontFamily|fontSize:" $SCREENS
# 6. No window-width layout
rg -n "useWindowDimensions" app components --glob '!components/shell/WebFrame.tsx'
# 7. No tab bar on pushed screens
rg -n "showTabs" app --glob '!app/(tabs)/**'
# 8. No deprecated shims in migrated code
rg -n "BrandGradient|CardArtHeader|AnimatedPressable|motion/ProgressRing|ui/Skeleton|BlockerCard|RatingSlider|categoryArt|addMockRoom|addMockFeedPost|startMockCall" $SCREENS
# 9. Radii only from tokens
rg -n "borderRadius: ?[0-9]" $SCREENS
```

Check 4 will match `startMockCall` and similar until finalization only if a screen still uses them, which rule 3 of §7.0 forbids. Also review each hit of `rg -n "fullWidth" $SCREENS`: it must sit inside a `footer`, a `BottomSheet` or an onboarding footer, and appear once per region.

### 8.4 Manual checklist (every screen × light/dark × phone/desktop)

**Contrast and color**

- [ ] Body text is ≥ 4.5:1 and large text (≥ 24px, or ≥ 19px at 600+) is ≥ 3:1 against its real surface. Token pairs are verified in Appendix C; check any other combination with a contrast tool.
- [ ] Non-text UI is ≥ 3:1: input borders, the switch off-track, the focus ring, selected-state borders and meaningful icons.
- [ ] Color is never the only signal: selected chips show a check, errors show an icon and text, LIVE has a label, and ratings show the number.
- [ ] Red appears only for SOS, destructive actions and errors.

**Touch targets and input**

- [ ] Every interactive element is ≥ 44×44, including icon buttons, chips, the SOS chip, tab items, rating circles, list rows and small Ghost buttons (§8.2 `targets`).
- [ ] Inputs use 16px text, visible labels, the right keyboard type and return-key action. On web, Enter submits single-field forms.
- [ ] The keyboard never hides the focused input or the primary action.

**Dark mode**

- [ ] On every route, there are no white or light-grey slabs, no invisible text or icons, illustrations and covers stay readable, the status bar is light and the web `theme-color` is dark.
- [ ] Switching theme in Settings re-themes every visible surface instantly: tab bar, header glass, sheets, toasts and the desktop backdrop.
- [ ] Immersive screens (waiting, call, session, splash) look the same in both themes.

**Shell**

- [ ] The tab bar shows only on the 4 tab roots, never covers content, and stays legible while content scrolls beneath it.
- [ ] The SOS chip is on every screen except `/`, splash and the gallery. It never overlaps the title or other buttons, and the sheet opens in one tap everywhere, including the call and the practice session.
- [ ] Desktop: the app sits in the 430px frame (floating at ≥ 1024×760, column at 500–1023 wide). Sheets, toasts and celebrations stay inside the frame, and there is no horizontal scroll.
- [ ] Back always works, including after a browser refresh on a pushed route (it falls back to Home).
- [ ] No route ever shows Expo's "Unmatched Route".

**Consistency**

- [ ] Radii come only from §2.4 (6 / 10 / 16 / 20 / 24 / 32 / pill). Cards are 24 unless specified, and inset elements follow the concentric rule.
- [ ] Gutters are 20. Blocks are 16 apart, cards in a list 12, label to control 8, and section headers have 12 above them.
- [ ] Type uses only §2.2 variants, nothing renders below 12px (except the 11px overline), and no card uses more than 3 text sizes.
- [ ] Each visible region has one primary button at most, full-width buttons never stack, and paired actions sit side by side.
- [ ] Icons are Ionicons, outline by default and filled when active, at sizes 16 / 20 / 24 / 28.
- [ ] No emoji or text glyphs are used as art or icons.

**States**

- [ ] Every list has first-load skeletons that match the real layout, a designed empty state with one action, and an `ErrorState` with a way back wherever an id can be invalid.
- [ ] Every button shows disabled, loading and pressed states, and the width never jumps while loading.
- [ ] Every create, save or toggle in §6.6 shows its toast, and every destructive action asks for confirmation.

**Copy**

- [ ] No developer copy appears, and "Demo" appears once, as the badge in Settings.
- [ ] Strings match §5 and §6 exactly: sentence case, no exclamation marks, dates and numbers per §6.4.

**Motion, accessibility settings and screen readers**

- [ ] **Reduce Motion:** no drift, pulses, staggers, scale pops or shakes. Breathing shows phase text and progress only.
- [ ] **Solid glass** (no `backdrop-filter`, Android, Reduce Transparency): every surface is opaque enough to read.
- [ ] **Screen readers** (VoiceOver on iOS; the Chrome accessibility tree on web):
  - Every control has a label, role and state.
  - Headings are marked, and decorative art is hidden.
  - Sheets move focus to their title.
  - Tabs expose `tab` with `selected`.
- [ ] **200% zoom / Larger Text:** primary actions are never truncated, nothing overlaps, and the §2.2 scale caps are respected.

**Performance**

- [ ] No screen has more than 3 live blurs. Scrolling Rooms and Feeds stays smooth; on web, the Performance panel shows no long tasks over 50ms while scrolling.
- [ ] Timers tick at most once per second, and ambient animation stops when a screen loses focus.

---

## Appendix A — Route map

| Route | File | Owner | Header | Tabs | SOS | QA URL |
|---|---|---|---|---|---|---|
| `/` | `app/index.tsx` | WP1 | none | — | — | `/` |
| `+not-found` | `app/+not-found.tsx` | WP1 | compact | — | ● | `/does-not-exist` |
| `/dev/ui-gallery` | `app/dev/ui-gallery.tsx` | WP1 | compact | — | — | `/dev/ui-gallery` |
| `/onboarding/splash` | `app/onboarding/splash.tsx` | WP2 | none | — | — | `/onboarding/splash` |
| `/onboarding/intro` | `app/onboarding/intro.tsx` | WP2 | custom | — | ● | `/onboarding/intro` |
| `/onboarding/login` | `app/onboarding/login.tsx` | WP2 | custom | — | ● | `/onboarding/login` |
| `/onboarding/signup` | `app/onboarding/signup.tsx` | WP2 | custom | — | ● | `/onboarding/signup` |
| `/onboarding/verify` | `app/onboarding/verify.tsx` | WP2 | custom | — | ● | `/onboarding/verify?contact=robert%40example.com&mode=login` |
| `/soul-sync` | `app/soul-sync.tsx` | WP2 | custom | — | ● | `/soul-sync` |
| `/(tabs)/home` | `app/(tabs)/home.tsx` | WP3 | large | ● | ● | `/home` |
| `/(tabs)/rooms` | `app/(tabs)/rooms.tsx` | WP3 | large | ● | ● | `/rooms` |
| `/(tabs)/feeds` | `app/(tabs)/feeds.tsx` | WP4 | large | ● | ● | `/feeds` |
| `/(tabs)/account` | `app/(tabs)/account.tsx` | WP4 | large | ● | ● | `/account` |
| `/(tabs)/karma` | `app/(tabs)/karma.tsx` (redirect) | WP1 | — | hidden | — | — |
| `/rooms/[id]` | `app/rooms/[id].tsx` | WP3 | large + hero | — | ● | `/rooms/r1`, `/rooms/r3`, `/rooms/r2` |
| `/rooms/search` | `app/rooms/search.tsx` | WP3 | compact | — | ● | `/rooms/search` |
| `/rooms/waiting` | `app/rooms/waiting.tsx` | WP3 | immersive | — | ● (immersive) | `/rooms/waiting?roomId=r1` |
| `/rooms/call` | `app/rooms/call.tsx` | WP3 | immersive | — | ● (immersive) | `/rooms/call?roomId=r1&role=guest` |
| `/rooms/create` | `app/rooms/create.tsx` | WP3 | compact (modal) | — | ● | `/rooms/create` |
| `/rooms/my` | `app/rooms/my.tsx` | WP3 | compact | — | ● | `/rooms/my?tab=hosting` |
| `/karma/feedback` | `app/karma/feedback.tsx` | WP3 | compact | — | ● | `/karma/feedback` |
| `/karma/pending` | `app/karma/pending.tsx` | WP3 | compact | — | ● | `/karma/pending` |
| `/feeds/[id]` | `app/feeds/[id].tsx` | WP4 | compact | — | ● | `/feeds/f1`, `/feeds/f2` |
| `/feeds/create` | `app/feeds/create.tsx` | WP4 | compact (modal) | — | ● | `/feeds/create` |
| `/feeds/my` | `app/feeds/my.tsx` | WP4 | compact | — | ● | `/feeds/my` |
| `/account/profile` | `app/account/profile.tsx` | WP4 | compact | — | ● | `/account/profile` |
| `/account/verify-identity` | `app/account/verify-identity.tsx` | WP4 | compact | — | ● | `/account/verify-identity` |
| `/settings` | `app/settings.tsx` | WP4 | compact | — | ● | `/settings` |
| `/help` | `app/help.tsx` | WP4 | large | — | ● | `/help` |
| `/account/karma` | `app/account/karma.tsx` | WP5 | large | — | ● | `/account/karma` |
| `/account/ledger` | `app/account/ledger.tsx` | WP5 | compact | — | ● | `/account/ledger` |
| `/account/achievements` | `app/account/achievements.tsx` | WP5 | large | — | ● | `/account/achievements` |
| `/practices` | `app/practices/index.tsx` | WP5 | large | — | ● | `/practices` |
| `/practices/[slug]` | `app/practices/[slug].tsx` | WP5 | large + hero | — | ● | `/practices/7-day-meditation` |
| `/practices/session` | `app/practices/session.tsx` | WP5 | immersive | — | ● (immersive) | `/practices/session?programId=p1&dayId=p1d4` |
| `/courses` | `app/courses/index.tsx` | WP5 | large | — | ● | `/courses` |
| `/courses/[slug]` | `app/courses/[slug].tsx` | WP5 | large + hero | — | ● | `/courses/mindful-communication` |
| `/courses/lesson` | `app/courses/lesson.tsx` | WP5 | large | — | ● | `/courses/lesson?slug=mindful-communication&lessonId=c1l2` |

The QA script also visits these invalid URLs and expects `ErrorState` (no crash, no "Unmatched Route"): `/rooms/nope`, `/feeds/nope`, `/practices/meditation-7-day`, `/courses/nope`, `/rooms/call` (no params, no active call), and `/practices/session` (no params).

## Appendix B — Data contract (WP1)

All changes are **additive**: existing names and signatures stay (§7.1.3). The current user is `CURRENT_USER_ID = 'u1'`, exported from `lib/seed.ts`. AppContext replaces every hard-coded `'u1'` with it.

### B.1 Types (`lib/seed.ts`)

```ts
export type User = {
  id: string;
  name: string;
  verified?: boolean;                 // hosts u2–u8 true; u1 follows verificationStatus
};
export type RoomRecurrence = 'none' | 'weekly' | 'weekdays';
export type Room = {
  id: string; title: string; category: string; isLive: boolean; isLocked: boolean; hostId: string;
  scheduledAt?: string;               // display string, e.g. "Tomorrow, 8:00 AM" (kept as-is for now)
  // new, all optional so addMockRoom() callers still compile:
  description?: string;
  tags?: string[];                    // up to 4, sentence case
  languages?: string[];               // default ['English']
  durationMinutes?: number;           // default 60
  capacity?: number;                  // default 6
  participantIds?: string[];          // people already in / going (excluding host)
  startedMinutesAgo?: number;         // live rooms only
  recurrence?: RoomRecurrence;        // default 'none'
  matchPercent?: number;              // 0–100, "For you" sort; computed if absent (B.2)
  coverVariant?: CoverVariant;        // default categoryCover[category]
};
export type FeedPost = {
  id: string; type: 'text' | 'image' | 'video' | 'poll' | 'room-share';
  author: string; body: string; likes: number; saves: number; comments: number;
  pollOptions?: string[];
  // new, optional:
  authorId?: string;
  postedAt?: string;                  // ISO; displayed with formatRelative
  roomId?: string;                    // room-share
  coverVariant?: CoverVariant;        // image/video
  mediaAlt?: string;                  // image/video accessibility label
  durationLabel?: string;             // video, e.g. "1:24"
  pollVotes?: number[];               // seed counts per option
  pollEndsAt?: string;                // ISO
};
export type FeedComment = { id: string; postId: string; authorId: string; body: string; createdAt: string };
```

`CoverVariant` is imported from `@isangha/ui`.

### B.2 Seed data

**Users** (keep u1–u4, add u5–u8; all hosts except u1 are `verified: true`):

| id | name |
|---|---|
| u1 | Robert Fox (current user) |
| u2 | Wade Warren |
| u3 | Ava Chen |
| u4 | Sam Rivera |
| u5 | Maya Patel |
| u6 | Leo Okafor |
| u7 | Priya Nair |
| u8 | Jonah Kim |

**Rooms.** The ids r1–r3 are kept, but r1's host changes from u1 to u2, so the main guest join flow (§7.3) works on r1 and the tour's `/rooms/r1` shows a joinable room. r6 is the user's own hosted room.

| id | title | category | live | locked | host | scheduledAt | tags | languages | min | cap | participants | started | recurrence | match |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| r1 | Sangha Live: Anxiety Circle | Anxiety | ✔ | — | u2 | — | Anxiety, Breathwork, Beginners | English, Hindi | 60 | 6 | u3, u5 | 12 | none | 86 |
| r2 | Morning Breath Room | Stress | — | — | u5 | Tomorrow, 8:00 AM | Stress, Breathwork | English | 30 | 8 | u4, u6, u7 | — | weekdays | 74 |
| r3 | Grief Sharing Circle | Grief | ✔ | ✔ | u3 | — | Grief, Loss | English | 60 | 6 | u6, u7, u8, u4 | 25 | none | 68 |
| r4 | Loneliness Evening Check-in | Loneliness | — | — | u6 | Today, 8:30 PM | Loneliness, Connection | English, Spanish | 45 | 6 | u8 | — | weekly | 81 |
| r5 | Burnout Recovery for Founders | Burnout | ✔ | — | u7 | — | Burnout, Work stress, Founders | English | 60 | 6 | u2, u3, u4, u5, u8 | 5 | none | 72 |
| r6 | After-Work Calm Circle | Stress | — | — | **u1** | Today, 6:00 PM | Stress, Rest | English | 45 | 6 | u5 | — | weekly | 90 |

r3 was "Locked Practice Circle". Its new title fits its Grief category; the id is unchanged. r6 is scheduled "Today" on purpose: hosts get "Start" only on rooms that are live or scheduled for today (§5.4.7), and the WP3 host-flow check starts r6. Descriptions (one sentence each):

- **r1:** "A gentle space to name what's weighing on you and breathe through it together."
- **r2:** "Start the day with ten minutes of guided breathing and a short check-in."
- **r3:** "For anyone carrying loss. Share as much or as little as you like."
- **r4:** "A warm hello at the end of the day. Come as you are."
- **r5:** "Honest talk about pressure, rest and finding your pace again."
- **r6:** "A slow end to the workday: a short sit, then an open circle."

When `matchPercent` is absent (user-created rooms), compute it as `60 + 10 × (number of the room's tags that appear in Soul Sync q1/q5 answers)`, capped at 95.

**Feeds** (keep f1–f3 with their current text, normalized as below; add f4–f6):

| id | type | author | body | likes / saves / comments | extras |
|---|---|---|---|---|---|
| f1 | text | Wade Warren (u2) | "iSangha helped me cope with anxiety. Grateful for this sangha." (em dash removed) | 24 / 3 / 2 | postedAt −2h |
| f2 | poll | Ava Chen (u3) | "What grounds you before a room?" | 11 / 1 / 1 | options Breath, Journal, Walk, Silence; votes [14, 6, 9, 11]; ends in 2 days |
| f3 | room-share | Robert Fox (u1) | "Join our after-work calm circle tonight. A few seats are open." | 8 / 4 / 0 | `roomId: 'r6'` |
| f4 | image | Maya Patel (u5) | "Ten quiet minutes by the window this morning. Small things help." | 31 / 7 / 1 | `coverVariant: 'dawn'`, `mediaAlt: "Soft morning light through a window"` |
| f5 | text | Leo Okafor (u6) | "First time sharing in a room yesterday. Thank you all for listening without fixing." | 42 / 5 / 2 | postedAt −1 day |
| f6 | video | Priya Nair (u7) | "A two-minute body scan for when your shoulders are up by your ears." | 19 / 12 / 0 | `coverVariant: 'ocean'`, `durationLabel: "2:00"`, `mediaAlt: "Body scan practice video"` |

`seedComments`: f1 gets 2 (u3: "So glad you found us.", u5: "Same here. This place is gentle."), f2 gets 1 (u6: "Silence, then breath."), f4 gets 1 (u2: "Love this."), and f5 gets 2 (u3: "Proud of you for sharing.", u8: "Thank you for being there."). Each post's `comments` count must equal its seed comment count.

**Content** (`lib/content.ts`): add `minutes: number` to every lesson:

| Lesson | Minutes |
|---|---|
| c1l1, c1l2, c1l3 | 3, 3, 3 |
| c2l1, c2l2 | 4, 3 |
| c3l1, c3l2 | 4, 4 |

Programs and helplines are unchanged.

**Soul Sync** (`lib/soulSyncOptions.ts`):

```ts
export type SoulSyncOption = { label: string; description?: string; icon?: IconName };
export type SoulSyncQuestionConfig = {
  id: 'q1' | 'q2' | 'q3' | 'q4' | 'q5';
  title: string; helper: string;
  display: 'chips' | 'cards' | 'scale';
  multi: boolean; required: boolean;
  options: SoulSyncOption[];
};
export const soulSyncQuestionConfig: SoulSyncQuestionConfig[];   // exactly the §5.2.6 table
export function parseSoulSyncAnswer(questionId: string, raw: string | undefined): string[];
export function serializeSoulSyncAnswer(values: string[]): string; // values.join(', ')
/** @deprecated derived from soulSyncQuestionConfig */
export const soulSyncOptionsByQuestion: Record<string, string[]>;
```

`parseSoulSyncAnswer` splits on `", "` and maps legacy values: "Balanced" → "A bit of both", "Facilitate" → "Guide others", "Mostly quiet" → "Listen more", "Sometimes" → "Somewhat". It drops values that are not options of that question (for example "Flexible", or "Stress" on q5).

### B.3 `AppContextValue` additions (exported type)

```ts
// Rooms
roomReminders: Set<string>;
toggleRoomReminder: (roomId: string) => boolean;          // returns the new state (true = on)
getRoom: (roomId: string | undefined) => Room | undefined;
getUser: (userId: string) => User;                        // unknown id → { id, name: 'Member' }
checkJoinGate: (roomId: string) =>
  | { ok: true }
  | { ok: false; reason: 'not_found' | 'soul_sync' | 'karma' | 'full' | 'host' };  // pure, render-safe
addRoom: (room: Omit<Room, 'id' | 'hostId'> & { id?: string }) => string;          // returns new id; host = current user
startCall: (roomId: string, asHost: boolean) => void;     // alias of startMockCall
pendingFeedbackRoom: Room | null;                         // room of pendingFeedbackSession
activeCallRoom: Room | null;

// Feeds
comments: Record<string, FeedComment[]>;                  // by postId, oldest first
addComment: (postId: string, body: string) => void;       // also increments that post's `comments`
pollVotes: Record<string, number>;                        // postId → option index chosen by the user
votePoll: (postId: string, optionIndex: number) => void;  // one vote per poll; re-voting moves the vote
addFeedPost: (body: string, opts?: { type?: 'text' | 'poll'; pollOptions?: string[] }) => string; // returns id

// Profile and safety
bio: string;
setBio: (bio: string) => void;
memberSince: string;                                      // display, e.g. "November 2026" (first hydration month)
verificationStatus: 'not_started' | 'pending' | 'verified';
startVerification: () => void;                            // → 'pending', then 'verified' after 2500 ms
notificationPrefs: { roomReminders: boolean; practiceReminders: boolean; communityActivity: boolean };
setNotificationPref: (key: keyof AppContextValue['notificationPrefs'], value: boolean) => void;

// Practice and progress
activeProgram: PracticeProgram;                           // program of the last completed day, else p1
lastPracticeAt: string | null;                            // ISO
practicedToday: boolean;
peerComparison: (period: '7d' | '30d' | '1y') => {
  self: number | null;                                    // avg of the user's self-ratings
  peers: number | null;                                   // avg of ratings others gave the user
  given: number | null;                                   // avg of ratings the user gave others
  byDimension: Record<KarmaDimension, { self: number | null; peers: number | null }>;
};
achievementProgress: Record<AchievementId, { current: number; target: number }>;
```

**Changed semantics** (signatures unchanged):

| Field | New behavior |
|---|---|
| `todaysPractice` | `{ program: activeProgram, day: first incomplete day }`, or `null` when `activeProgram` is complete. It was never null before; the type already allowed it |
| `completePracticeDay` | Sets `lastPracticeAt`. Increments `practiceStreak` only when the previous practice was on an earlier calendar day (never twice in one day). Awards karma once per day id. On the final day of a program, raises the celebration (B.6) |
| `completeLesson` | Awards karma once per lesson id. Raises the course celebration when it completes the course |
| `submitKarma` | Unchanged. Screens map `error === 'same_rating_blocked'` to the §5.5.1 copy |
| `endCall` | Also adds the room to "joined" (`participantIds` gains `CURRENT_USER_ID` when the user is not the host) |
| `recordSos` | Type narrowed to `(type: 'open' \| 'alert_host', sessionId?: string) => void`; still a no-op |
| `logout`, `resetJourney` | Also clear every new persisted field (B.4) |
| `addMockRoom`, `addMockFeedPost`, `startMockCall` | Deprecated aliases of `addRoom`, `addFeedPost`, `startCall` (return values ignored) |

### B.4 Persistence (`lib/mockSession.ts`, same key `isangha-mock-session-v1`)

`MockSessionSnapshot` gains optional fields:

- **Theme and profile:** `displayName`, `bio`, `memberSince`, `verificationStatus` (a persisted `'pending'` resolves to `'verified'` on load), `notificationPrefs`.
- **Rooms and calls:** `roomReminders: string[]`, `createdRooms: Room[]`, `pendingFeedbackRoomId: string | null`.
- **Feeds:** `likedPosts: string[]`, `savedPosts: string[]`, `createdPosts: FeedPost[]`, `comments: Record<string, FeedComment[]>` (user-added only), `pollVotes`.
- **Progress:** `completedPracticeDays: string[]`, `completedLessons: string[]`, `practiceStreak`, `lastPracticeAt`, `karmaLedger` (dates as ISO), `ratings` (dates as ISO), `roomsCompleted`, `feedbackSessionsCompleted`.

On load, missing fields fall back to defaults, so old snapshots keep working. When `useDemoDataset` is true, the demo values are applied first and then the persisted user actions on top. A persisted `pendingFeedbackRoomId` restores `pendingFeedbackSession = 'session-' + id` with `sessionParticipants` = that room's host and participants other than the user, in that order.

### B.5 Formatting helpers (`lib/format.ts`)

```ts
export function firstName(fullName: string): string;                       // "Robert Fox" → "Robert"
export function formatGreeting(name: string, now?: Date): string;          // "Good morning, Robert"
export function formatTodayLabel(now?: Date): string;                      // "FRIDAY, 27 NOVEMBER"
export function formatClock(date: Date): string;                           // "8:00 AM"
export function formatDuration(minutes: number): string;                   // "60 min"
export function formatElapsed(totalSeconds: number): string;               // "12:04" / "1:02:09"
export function formatRelative(iso: string, now?: Date): string;           // "2m", "2h", "Yesterday", "23 Nov"
export function formatDateHeading(iso: string, now?: Date): string;        // "TODAY", "YESTERDAY", "MON, 23 NOV"
export function formatScheduled(room: Room): string;                       // room.scheduledAt ?? "Live now"
export function formatScore(value: number | null): string;                 // 4.2 → "4.2", null → "—"
export function formatKarmaDelta(delta: number): string;                   // "+25"
export function formatPercent(value01: number): string;                    // 0.86 → "86%"
export function maskContact(contact: string): string;                      // "ro\u2022\u2022\u2022@mail.com", "+91 \u2022\u2022\u2022\u2022\u2022 43210"
export function joinNames(names: string[], max?: number): string;          // "Wade, Ava and Maya" / "Wade, Ava and 2 others"
export function pluralize(n: number, one: string, many: string): string;   // "1 room", "3 rooms"
```

Output is fixed English exactly as in §6.4. Do not use `Intl` or any locale-dependent formatting in this phase. The examples in the comments above are the acceptance cases. The mobile app has no test runner (its `test` script only echoes), so WP1 adds no test files. Instead it renders every example in the gallery's "Formats" section (§5.11) and checks each output matches.

### B.6 Celebration copy (set inside AppContext)

| Trigger | `title` | `subtitle` |
|---|---|---|
| `finishFeedbackIfComplete` succeeds | "+25 karma" | "Thank you for caring for your circle." |
| `completePracticeDay` finishes a program | "Path complete" | "You finished {program title}." |
| `completeLesson` finishes a course | "Course complete" | "You finished {course title}." |

### B.7 Demo dataset (`lib/demoSeed.ts`)

- `DEMO_SOUL_SYNC_ANSWERS` must use valid labels: `{ q1: 'Anxiety', q2: 'Listen more', q3: 'Evenings', q4: 'Important', q5: 'Spirituality' }`. It was `q4: 'Sometimes'` and `q5: 'Stress'`, which are not options.
- `DEMO_COMPLETED_LESSONS` = `c1l1`, `c1l2`, `c3l1`, `c3l2`. Course c3 is complete, so the demo earns 2 of 5 badges (`first_room`, `course_complete`); c1 is in progress for Home's "Keep learning".
- **Ledger:** remove the balancing `demo-adjust` entry, which today adds a −9 "practice_day" row. Lesson references become the real ids above. `DEMO_KARMA_BALANCE` becomes 349, the true sum: 6×25 + 7×15 + 3×10 + 4×12 + 2×8.
- `activeProgram` for the demo is p1 (days 1–3 done), so Home shows "Day 4 of 7".
- Loading the demo also sets `verificationStatus: 'verified'`, `bio: 'Learning to slow down, one breath at a time.'`, likes on f1 and f4, a save on f5, and a reminder on r2.

## Appendix C — Contrast verification

**Method.** Ratios use WCAG 2.x relative luminance. Every translucent layer is alpha-composited (sRGB, straight alpha) over a set of candidate aurora pixels:

- both base-gradient stops;
- each stop under each blob center at the blob's full opacity;
- each stop under every pair of blob centers stacked, which is conservative because real overlaps are fainter.

Candidates come from both the `default` and `onboarding` variants of the scheme; immersive rows use the `immersive` variant. Each value is the **minimum** across all candidates. Radial falloff only weakens blobs, so real pixels always measure at or above these numbers. Values were computed from the exact tokens in §2.1.1–§2.1.3. Requirement: 4.5:1 for all text tokens, including titles; the token set does not rely on the 3:1 large-text allowance. Non-text boundaries and icons need 3:1.

**Text tokens on every surface** (light / dark). ✘ marks a forbidden pairing.

| Token | Raw aurora | `glassFill` | `glassFillStrong` | `glassFillSubtle` | `glassChrome` | `glassSheet` |
|---|---|---|---|---|---|---|
| `text` | 12.04 / 9.72 | 15.29 / 11.54 | 16.19 / 11.60 | 14.11 / 8.19 | 15.14 / 14.47 | 15.95 / 14.27 |
| `textSecondary` | 5.78 / 6.03 | 7.34 / 7.16 | 7.77 / 7.20 | 6.77 / 5.08 | 7.27 / 8.98 | 7.66 / 8.85 |
| `textTertiary` | 4.56 / 4.52 | 5.79 / 5.37 | 6.13 / 5.40 | 5.34 / **3.81 ✘** | 5.73 / 6.73 | 6.04 / 6.64 |
| `textAccent` | 4.99 / 5.56 | 6.34 / 6.60 | 6.71 / 6.63 | 5.85 / 4.68 | 6.28 / 8.27 | 6.61 / 8.16 |

Solid fallbacks (`glassChromeSolid`, `glassSheetSolid`, `bgElevated`) are all more opaque, so they measure higher. For example, `textSecondary` on `glassSheetSolid` is 8.06 / 9.38, and `textTertiary` on `bgElevated` is 6.57 / 7.04.

**Fills, status and chrome**

| Pair | Light | Dark | Req. |
|---|---|---|---|
| `textOnAccent` on `accent` (also the `live` pill) | 5.97 | 4.80 | 4.5 ✔ |
| `textOnAccent` on primary gradient, top stop (worst) / bottom stop | 5.13 / 6.60 | 4.80 / 6.04 | 4.5 ✔ |
| White on `dangerSolid` / danger gradient top / bottom | 5.48 / 4.71 / 6.27 | same | 4.5 ✔ |
| Tab label, inactive (`textSecondary` on `glassChrome`) | 7.27 | 8.98 | 4.5 ✔ |
| Tab label, active (`textAccent` on the `accentSoft` lens over `glassChrome`) | 5.33 | 6.23 | 4.5 ✔ |
| Selected chip (`textAccent` on `accentSoft` over `glassFillStrong`) | 5.67 | 5.02 | 4.5 ✔ |
| `success` on `successSoft` over `glassFillStrong` / on `glassFill` | 5.12 / 5.76 | 5.74 / 7.76 | 4.5 ✔ |
| `warning` on `warningSoft` over `glassFillStrong` / on `glassFill` | 5.68 / 6.18 | 6.08 / 8.27 | 4.5 ✔ |
| `danger` on `dangerSoft` over `glassFillStrong` / on `glassFill` | 5.90 / 6.49 | 4.96 / 6.41 | 4.5 ✔ |
| `karmaPoints` on `karmaPointsSoft` over `glassFillStrong` / on `glassFill` | 5.84 / 6.28 | 6.52 / 9.07 | 4.5 ✔ |
| `Badge`, any tone, soft fill over its `glassFillStrong` base (§3.9), lowest tone | ≥ 5.12 (success) | ≥ 4.96 (neutral, danger) | 4.5 ✔ |
| `Badge` soft fill **without** the base, on raw aurora | 3.89 ✘ | 4.25 ✘ | why the base exists |
| `Badge solid` (`text` on `bgElevated`) | 17.36 | 15.12 | 4.5 ✔ |
| `sos` chip label on `sosFill` over raw aurora / over `glassChrome` | 4.72 / 5.88 | 5.30 / 7.57 | 4.5 ✔ |

**Immersive** (scheme-independent; worst case is text over the central glow)

| Token | Bare background | `immersive.glass` | `immersive.glassStrong` | Req. |
|---|---|---|---|---|
| `immersive.text` | 10.17 | 7.68 | 6.47 | 4.5 ✔ |
| `immersive.textSecondary` | 7.27 | 5.49 | 4.63 | 4.5 ✔ |
| `immersive.textTertiary` | 5.59 | **4.22 ✘** | **3.56 ✘** | bare background only |
| `immersive.sosText` on `immersive.sosFill` | 4.91 | — | — | 4.5 ✔ |
| White icon on `immersive.danger` | 5.48 | — | — | 4.5 ✔ |
| `immersive.speaking` ring (non-text) | 6.12 | 4.62 | 3.89 | 3.0 ✔ |

**Non-text (WCAG 1.4.11)**

| Pair | Light | Dark | Req. |
|---|---|---|---|
| `controlBorder` on `glassFillStrong` | 4.24 | 3.09 | 3.0 ✔ |
| `focusRing` on raw aurora / on `glassFillStrong` | 4.14 / 5.57 | 5.08 / 6.07 | 3.0 ✔ |
| Karma dimension colors on `glassFill` (lowest: `karmaParticipation` light) | ≥ 3.99 | ≥ 5.41 | 3.0 ✔ |
| White avatar initials on the lighter / darker gradient stop | ≥ 3.38 / ≥ 5.80 | same | decorative (the name is always shown) |

**Token changes made by this verification** (already applied in §2.1):

- Light `sos` is `#9F1C2E`, not the `danger` hex. At `#A61E30` the chip label measured 4.44 over raw aurora.
- `immersive.textSecondary` is `#D2DAEF`. The earlier `#C9D2EA` measured 4.28 on `glassStrong`.
- `immersive.textTertiary` is `#B6C0DA` and restricted to the bare background. The earlier `#9AA6C4` measured 4.18 even there.
- `Badge` gained the `glassFillStrong` base, and `solid` became an opaque `bgElevated` chip.

**Rules for implementers:**

- Never put `textTertiary` on `glassFillSubtle`, in either scheme; use `textSecondary`.
- On immersive glass (participant tiles, the dock, immersive sheets), the quietest allowed text is `immersive.textSecondary`.
- Never reduce text `opacity`; use the tone tokens. Locked badge tiles mute only their art.
- Cover art never carries bare text (§2.1.5). Overlays on a cover are a `LivePill` or a `solid` `Badge` only.
- `sos` and `danger` are different tokens. Never substitute one for the other.
- Any new color pair must be measured with the method above and added to these tables in the same PR.

## Appendix D — Open product questions and chosen defaults

Implement the default now. Each item is isolated so product can change it later without redesign.

| # | Question | Default in this plan | Where it lives |
|---|---|---|---|
| D1 | Are posts anonymous or named? | Named (display name + initials avatar); no anonymity promises in copy | §5.6, §6.2 rule 9 |
| D2 | Do rooms record or transcribe? | No; circle agreement says "What's shared here stays here" | §5.4.3 |
| D3 | Real OTP and social sign-in providers | UI only; any 6 digits are accepted; Apple and Google shortcut to success | §5.2.3–§5.2.5 |
| D4 | Identity verification vendor | Simulated: pending for 2.5s, then verified | §5.7.3, B.3 |
| D5 | Can unverified members host? | No. Create room is gated on verification | §5.4.6 |
| D6 | Is Soul Sync's 3-answer minimum final? | Yes (current product rule `isSoulSyncBlocker(…, 3)`) | §5.2.6 |
| D7 | Crisis lines beyond IN/US/UK/CA | Existing `HELPLINES` only, user's region first; always show the emergency-number line | §5.10 |
| D8 | Push notifications | Preferences are stored only; no delivery in this phase | §5.7.4 |
| D9 | Support email address | `support@isangha.app` (placeholder until confirmed) | §5.7.5 |
| D10 | Liquid Glass on iOS 26 | Not in this redesign; the `GlassSurface` seam is ready for `expo-glass-effect` | §1.2 |
| D11 | Android system UI (`userInterfaceStyle`) | Install `expo-system-ui` in the native-build phase | §4.10 |
| D12 | Terms and Privacy URLs | Plain text until URLs exist; becomes links later | §5.2.3 |
| D13 | Should streaks ever reset visibly? | Never show streak-loss warnings; the tile simply shows the current streak | §5.3, §6.1 |
