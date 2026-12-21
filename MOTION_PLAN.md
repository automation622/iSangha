# iSangha Motion Plan

Calm Glass motion system. This file is the contract: every number a builder needs,
who owns which file, and what must be true before a phase ships.

Pinned for Expo Go: **Reanimated 4.7.1 + Worklets 0.13.3**. Do not upgrade either.

---

## 1. Principles

- Motion explains hierarchy. It is never decoration.
- Calm and premium: short distances, soft overshoot, no confetti, no bouncing logos.
- 60fps minimum on iPhone 12 and low-end Android. Animate `transform` and `opacity`.
- Reduce Motion is a first-class mode, not an afterthought.
- If an effect cannot run in Expo Go, say so and propose an EAS development build.
  Never ship motion that is invisible on device.

---

## 2. Motion tokens (single source of truth)

Canonical values live in `design/design-tokens.json` under `motion`.
`@isangha/ui` re-exports them; `apps/mobile/lib/motion.ts` is a thin re-export.
No component may declare its own spring numbers.

### Springs

| Name | Damping | Stiffness | Mass | Use |
|---|---|---|---|---|
| `snappy` | 18 | 300 | 1 | default UI: fields, chips, indicators, digits, focus |
| `gentle` | 22 | 140 | 1 | heroes, orbs, ambient layers, large surfaces |
| `bouncy` | 14 | 260 | 1 | success, rating selection, badge pop, check draw |
| `sheet` | 24 | 220 | 1 | sheets, pills, morphs, detents |
| `press` | 18 | 300 | 1 | alias of `snappy`; press settle only |

`celebrate` is an alias of `bouncy` so existing call sites keep working.

### Durations

| Token | ms | Use |
|---|---|---|
| `instant` | 90 | opacity micro-swaps, label exit |
| `fast` / `micro` | 160 | fades, color crossfades, icon swaps |
| `base` / `standard` | 260 | default timed motion, label enter |
| `slow` | 300 | sheet exit, larger crossfades |
| `slower` / `hero` | 480 | splash/hero moments |

### Stagger

40ms per item, capped at 6 items. Item 7+ starts with item 6.

### Press

| Target | Scale | Haptic |
|---|---|---|
| Button | 0.97 | light |
| Card | 0.985 | light |
| Chip | 0.96 | selection |
| Icon | 0.92 | light |

### Easing

- standard `[0.2, 0, 0, 1]`
- enter `[0, 0, 0.2, 1]`
- exit `[0.4, 0, 1, 1]`
- breathe `[0.45, 0.05, 0.55, 0.95]`

No linear timing except opacity fades and clock/progress meters.

### Haptics

- `light` on pressable press
- `selection` on choosing a value, chip, tab, rating
- `success` on verified / completed
- `warning` on error
Haptics never replace visible feedback; they accompany it.

### Reduce Motion

When `useTheme().reduceMotion` is true:

- every transform becomes a 90-160ms opacity fade, or an instant state
- loops (breath, pulse, typing, waveform, shimmer) freeze at a representative
  static value and do not schedule repeats
- haptics stay
- scroll-linked parallax becomes a static layout

This applies everywhere, including `PostCard`, `GlassTabBar`, chips and loops
that skip the check today.

---

## 3. Ownership map

One owner per file per phase. Parallel builders never touch the same file.

| Stream | Owns |
|---|---|
| **Foundation** | `design/design-tokens.json`, `packages/ui/src/theme/*`, `packages/ui/src/components/*` (all shared primitives), `apps/mobile/lib/motion.ts`, `apps/mobile/components/motion/*` |
| **Storage / legal** | `apps/mobile/lib/safeStorage.ts` (new), `mockSession.ts`, `theme.tsx`, `AppContext.tsx` hydration, `LegalFooterText.tsx`, `app/legal/*` (new) |
| **Onboarding** | `app/onboarding/{splash,intro,login,signup,verify,guidelines}.tsx`, `components/onboarding/*`, `components/brand/*` |
| **Shell / transitions** | `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `components/Screen.tsx`, `components/shell/*` except `LiveRoomPill.tsx` |
| **Rooms / coach / chat** | `app/(tabs)/{rooms,coach}.tsx`, `app/chat/[connectionId].tsx`, `components/rooms/*`, `components/chat/*`, `components/shell/LiveRoomPill.tsx` |
| **Practice / karma / profile** | `app/practices/session.tsx`, `app/karma/feedback.tsx`, `app/(tabs)/account.tsx`, `app/settings.tsx`, `app/account/*`, `components/karma/*`, `components/account/VerificationSteps.tsx`, `components/rooms/RoomFilters.tsx` |

The foundation stream lands before any screen stream. Shared primitives are
changed only by the foundation owner.

---

## 4. Transition contract

- The **native stack owns route transitions**. Route screens must not add
  `entering=` to their root view. This is the double-animation fix.
- In-screen shared axis (`components/motion/SharedAxis.tsx`, new):
  forward `translateX 16 -> 0`, `opacity 0 -> 1`, 260ms standard easing;
  backward `translateX -16 -> 0`. Used for soul-sync steps, intro slides,
  verification steps and other state changes inside one route.
- Tabs: shared axis fade, 160ms, direction follows tab index.
- Modals and sheets: `sheet` spring from the bottom edge.
- Every stack underlay stays themed (`#F3F5FD` / `#0A0F1E`). Zero blank frames.
- Never animate a screen root and its stack transition at the same time.

---

## 5. Performance rules

- Transform and opacity only. Width/height may animate only in a measured,
  one-shot sheet or pill morph, never per frame in a list.
- Never start an animation inside `useAnimatedStyle`
  (the `withTiming` in `FaqItem` is the anti-pattern to remove).
- Every loop is cancelled on unmount and frozen under Reduce Motion.
- One `BlurView` per screen where possible; the theme already falls back to
  solid glass on Android and when Reduce Transparency is on.
- Long lists use mount-only entering animations, never layout animations on
  every token or message update.

---

## 6. Expo Go limits (state plainly)

- Worklets is frozen at 0.13.3. Anything requiring a newer Worklets API will not
  run in Expo Go.
- `react-native-reanimated/plugin` re-exports `react-native-worklets/plugin`
  in 4.7.1 (verified in node_modules), so the current babel config is correct.
  No change needed.
- Layout animations can be janky on low-end Android in Expo Go. Fall back to
  fade where measured jank appears.
- `expo-blur` is reliable on iOS Expo Go; Android uses solid glass already.
- Shared-element transitions need a new dependency or experimental native
  support. Not used. Card-to-detail is a measured overlay instead.
- If a reel effect needs a development build, report it instead of shipping it
  invisible.

---

## 7. Gates

Run from `C:\Users\Lenovo\Desktop\ISangha\isangha-core-2`:

```powershell
pnpm --filter @isangha/design-tokens build   # internal package dist
pnpm typecheck                              # all workspaces incl. mobile
pnpm test                                   # shared invariants
pnpm --filter @isangha/mobile typecheck      # explicit mobile gate
```

All must pass before a phase is reported. Device checklist follows the
`screen -> exact tap -> what I see and feel` format.

---

## 8. Per-screen specs

### Phase 1 - first impression

#### Splash (`app/onboarding/splash.tsx`)
- Orb container: scale `0.92 -> 1`, spring `gentle`; opacity `0 -> 1` 160ms.
- Logo mark inside orb: scale `0.6 -> 1`, spring `bouncy`, delay 80ms.
- Expanding rings (2): scale `0.7 -> 1.5`, opacity `0.45 -> 0`, 900ms and
  1100ms, second delayed 300ms, enter easing, once.
- Gradient sweep: `translateX -180 -> 180`, 600ms enter easing, once, delay 120ms.
- Wordmark: `FadeInUp` spring `snappy`, delay 120ms.
- Tagline: `FadeInUp` spring `snappy`, delay 160ms (40ms stagger).
- Auto-advance at 1400ms; exit opacity `1 -> 0` 240ms; crossfade into intro.
- Reduce Motion: no rings/sweep, 120ms fade, advance at 600ms.
- Zero black frames: immersive background stays mounted through the transition.

#### Intro (`app/onboarding/intro.tsx`)
- Horizontal pager stays native, `decelerationRate="fast"`, `snapToInterval`.
- Art parallax on the UI thread: `translateY [24, 0, -24]`,
  `scale [0.94, 1, 0.94]`, `opacity [0.5, 1, 0.5]` from `scrollX`.
- Copy: title `FadeInDown` spring `snappy` delay 0; body delay 40ms.
- Progress dots: width `8 <-> 24` spring `snappy`; color crossfade 160ms.
- Copy block has a reserved `minHeight` on every slide. No layout shift.
- Skip / SOS / Continue chrome is fixed outside the pager.

#### Login (`app/onboarding/login.tsx`)
- Stagger: art 0, title 40, subtitle 80, field 120, button 160,
  divider/social 200/240ms. Cap 6.
- Floating label: `translateY 0 -> -26`, `scale 1 -> 0.82` spring `snappy`
  on focus or filled; color crossfade 160ms.
- Focus glow: `shadowOpacity 0 -> 0.35`, `shadowRadius 0 -> 12`, spring
  `snappy`; border color crossfade 160ms.
- Keyboard lift: animated translate driven by keyboard height so the CTA sits
  16px above the keyboard, 260ms standard; drag dismisses.
- Button morph (fixed pill width): label `opacity 1 -> 0`, `translateY 0 -> -6`
  160ms; spinner `0 -> 1` 160ms; on success spinner -> check
  `scale 0.5 -> 1` spring `bouncy`, check path draw 240ms, halo
  `scale 0.8 -> 1.4`, `opacity 0.35 -> 0` 420ms; success haptic.
- Error shake: `translateX 0, -8, 7, -5, 3, 0` over 320ms; danger border
  600ms; warning haptic.
- Dead space: spacer between card and footer, scroll when height < 700 or
  keyboard open, responsive gutter, safe area on iPhone 12 and small Android.

#### Signup (`app/onboarding/signup.tsx`)
- Step bar spanning signup -> verify: two segments (Details, Verify).
  Fill `scaleX 0 -> 1` spring `snappy`; active dot spring `bouncy`.
- Fields stagger 40ms, cap 4.
- Live validation tick: `scale 0 -> 1` spring `bouncy`, opacity 120ms,
  success color; error crossfade 160ms.
- Checkbox check draw 160ms.
- CTA enable: background crossfade 160ms; scale `0.98 -> 1` spring `bouncy`.

#### OTP (`packages/ui/src/components/OTPInput.tsx`, `app/onboarding/verify.tsx`)
- Single sliding focus ring: `translateX = activeIndex * (cellW + 8)`,
  spring `snappy`; opacity `0 -> 1` 160ms.
- Digit pop: `scale 0.7 -> 1.08 -> 1` spring `bouncy`; opacity 90ms.
- Error: cells shake 320ms, danger border, warning haptic.
- Verified: check path draw 240ms; halo `scale 0.8 -> 1.4`,
  `opacity 0.5 -> 0` 420ms spring `gentle`; success haptic.
- Countdown: UI-thread clock (`useFrameCallback`), label updates once per
  second via `runOnJS`, ring progress on the UI thread. No JS `setInterval`.

#### Legal (`app/legal/terms.tsx`, `app/legal/privacy.tsx`)
- In-app pages; the native stack owns the 260ms route transition.
- `LegalFooterText` navigates in-app; no `isangha.app` URLs remain.
- Placeholder copy is clearly marked for review.

---

### Phase 2 - daily surface

#### Home / feed
- Category pill: `translateX` spring `snappy`; text color crossfade 160ms.
- Cards: `FadeInUp` spring `snappy`, 40ms stagger, cap 6.
- Press lift: scale `0.985`, elevation crossfade 160ms.
- Like: heart `scale 1 -> 1.25 -> 1` spring `bouncy`, selection haptic.
- Save: bookmark `translateY 0 -> -3 -> 0` spring `bouncy`.
- Card-to-detail: measured overlay from the card frame to full screen,
  spring `sheet`, radius `20 -> 0`, content fade 160ms. Web fallback:
  fade + scale `0.98 -> 1` 240ms.

#### Rooms / live pill
- Filter indicator: pill `translateX` and width spring `snappy`.
- Live pill: compact 168 wide <-> expanded 280, layout spring `sheet`;
  content crossfade 160ms; chevron rotate `0 -> 180` spring `sheet`;
  live pulse dot 1600ms loop.
- Room cards press scale 0.985.

#### Coach
- Orb layers: core breath `1 -> 1.03` 4s `breathe` loop; ring 1 `1 -> 1.12`
  4s; ring 2 delayed 600ms; state scale spring `gentle`
  (listening 1.06, speaking 1.04, thinking 0.98).
- Waveform: 5 bars, height `4 -> 18`, 80ms stagger, 600ms loop when speaking;
  listening `4 -> 8` slow 1200ms; thinking ring opacity 0.25 at 800ms.
- Message bubbles spring `snappy`.

#### Chat
- Bubble `FadeInUp` spring `snappy`, `translateY 8`, mount-only. Never
  re-animate on token updates.
- Typing dots: `translateY 0 -> -3 -> 0`, 420ms, 120ms stagger.
- Composer height: layout spring `sheet`.
- Send: plane -> check crossfade 160ms, scale spring `bouncy`.

---

### Phase 3 - depth

#### Practice
- One UI-thread clock (`useFrameCallback`) drives the countdown ring, the
  breath scale and the numeral. Pause freezes; resume continues.
- Numeral crossfade 120ms.
- Haptic at phase boundaries via `runOnJS`, not a JS timer.
- Delete the duplicate plain `SessionTimer` if unused.

#### Karma
- Dot: scale `1 -> 1.08` spring `bouncy`.
- Label crossfade on the UI thread: out 120ms, in 120ms. No `setTimeout`.
- Chip stagger 40ms on selection; selection haptic.

#### Profile / settings
- Collapsing glass header: scroll interpolation (existing) + title
  crossfade 160ms + header opacity 160ms.
- Rows stagger 40ms, cap 6, on mount.
- Switch: thumb spring `snappy`; track color interpolated from progress
  (no 50% snap).
- Theme toggle: sun/moon SVG morph 260ms; **remove the global root 0.92
  dim**. Crossfade the background layer and main surfaces 160ms instead.

#### Verification
- Connector fill `scaleY 0 -> 1` per step, spring `sheet`.
- Active dot pulse `1 -> 1.25`, 1600ms loop.
- Final check path draw 240ms + halo 420ms + success haptic.

#### Filter sheet
- Detents: rubber band beyond bounds (`dragY * 0.35`), velocity projection
  (`translateY + velocityY * 0.12`), settle spring `sheet`.
- Chips layout spring `sheet`.
- Result badge pop spring `bouncy`; count crossfade 120ms; selection haptic
  on detent.
- Rooms tab filter row gets the animated indicator too.

---

## 9. Device checklist format

Each phase report uses:

```
Screen: /onboarding/login
Tap: focus "Email or phone", type a valid email, tap Continue
See/feel: label floats up with a soft overshoot, field border glows,
button label fades out and a spinner fades in, then a check draws with
a success haptic; the CTA stays 16px above the keyboard.
```
