# iSangha — Performance & Motion Baseline (Phase 0 guardrails)

Date: 21 Dec 2026 · Branch: `wow20-real-polish` · Device target: iPhone 12 (60Hz)
Companion: `docs/IPHONE_QA_AND_DEV_BUILD.md` (pull/run steps, screen pass/fail).

**Honest state:** no on-device FPS numbers exist yet. Web/headless numbers do
not prove native fluidity, so this doc records the static audit, the targets,
and the exact table to fill on Aman's iPhone 12. Until that table is filled,
"fluid" is a claim, not a measurement.

## 1. Guardrail: motion lint

```bash
pnpm motion          # check vs scripts/motion-baseline.json (ratchet)
pnpm motion:strict   # zero-tolerance end state
node scripts/check-motion.mjs --write-baseline   # lock in improvements
node scripts/check-motion.mjs --json             # machine-readable
```

Hard errors (always fail): hardcoded `damping:`/`stiffness:` outside token
files · `Easing` imported from `react-native` (not a worklet; navigation
`transitionSpec` excepted via `motion-lint-allow: rn-easing`) · `Easing.linear`
outside a `withRepeat` loop phase driver · `withRepeat` with no
`cancelAnimation` in the same file.

Ratchet rules (fail only if worse than baseline): hardcoded animation
durations (`duration: <n>` / `.duration(<n>)`, toast display time excluded) ·
raw `<Pressable>` bypassing `PressableScale`. Legacy counts live per file in
`scripts/motion-baseline.json`; fixing sites lowers them, then regenerate the
baseline to lock the win in. New sites in new files fail immediately.

## 2. Static audit snapshot (21 Dec 2026, at guardrail landing)

Counted by `scripts/check-motion.mjs` over `apps/mobile` + `packages/ui/src`
(271 ts/tsx files). Parallel Phase 1/2 work was landing during the audit, so
treat these as a floor that was already improving — rerun `pnpm motion` for
live numbers.

| Signal | Count | Reading |
|---|---|---|
| `withSpring` / `withTiming` | 94 / 98 | Spring share 49% (target ≥60%) |
| `entering=` / `exiting=` / `layout=` | 60 / 14 / 23 | Exits still the gap (Phase 1) |
| `GestureDetector` files | 4 | Gesture vocabulary still thin (Phase 2) |
| `withRepeat` / `cancelAnimation` | 24 / 54 | Loop cleanup healthy |
| Hardcoded animation durations | 51 | Ratcheted in baseline; burn down to 0 |
| Raw `<Pressable>` | 12 | Down from 18 (see §4); ratcheted |

Note: the earlier plan audit's "60 raw Pressable" counted `PressableScale`
substring matches too; true raw JSX sites were 18. The lint counts only real
`<Pressable` JSX.

## 3. FPS baseline — fill on iPhone 12

Method: Expo Go (same Wi-Fi) or dev build → shake → dev menu → performance
monitor (JS + UI fps). Screen-record each path; note the lowest sustained UI
fps, not the average. Targets: UI 58–60fps scroll/morph · tab switch first
frame <100ms perceived · cold start splash→interactive <2.5s · sustained
<50fps UI = P0 · JS never blocks >16ms while typing.

| # | Path | Target | UI fps low | JS fps low | Notes / date |
|---|---|---|---|---|---|
| 1 | Cold start → splash → login | <2.5s interactive | | | |
| 2 | Tab switch ×5 (Rooms/Today/Feeds/Coach/Me) | <100ms first frame | | | |
| 3 | Feeds fast fling ×3 (FlashList) | 58–60 | | | |
| 4 | Rooms scroll + filter change | 58–60, no jump | | | |
| 5 | Bottom sheet open/close ×5 (drag + flick) | 58–60, velocity-continuous | | | |
| 6 | Coach orb 60s (idle→speaking) | 58–60 | | | |
| 7 | Breathing full cycle | 58–60, phase haptics on time | | | |
| 8 | Video call screen 60s (demo tiles + captions) | 58–60 | | | |
| 9 | Theme switch Dawn Glass ↔ Cinematic | 160ms crossfade, no dim flash | | | |
| 10 | OTP type/paste 6 digits + auto-submit | no dropped digit, roll smooth | | | |
| 11 | Container transform card→detail→back ×3 | 58–60, interruptible mid-morph | | | |
| 12 | Airplane mode: navigate + queue + reconnect | no lie about success | | | |

Regression rule: any path dropping below target after a change blocks merge
until explained or fixed. Record build/commit + Expo Go vs dev build with
each row.

## 4. Raw Pressable audit

Migrated to `PressableScale` in Phase 0 (press scale + haptic, Reduce-Motion
opacity fallback): LegalFooterText Terms/Privacy links (×2), karma
"Hide detail", LiveCaptions language chips, LogoMark long-press, LiveRoomPill
expand/collapse header. 18 → 12 raw sites.

Remaining 12, classified:

| Site | Why still raw | Verdict |
|---|---|---|
| `app/onboarding/splash.tsx` full-screen tap | Whole-screen skip target; scaling it would move the hero | Keep raw, documented |
| `packages/ui` BottomSheet scrim + handle | Scrim must not scale; handle is a gesture surface | Keep raw, documented |
| `packages/ui` Switch | Own thumb spring + selection haptic already | Keep raw, documented |
| `AnimatedChatComposer` voice + send | Send has its own morph; voice honestly disabled | Migrate voice; send keep |
| `CallDock` controls, `rooms/call.tsx` reactions | Have haptics, no press scale | Migrate (Phase 2 gesture pass) |
| `CallChatPanel` close + send | Plain icon buttons | Migrate |
| `ParticipantTile` menu + tile | Tile has long-press; menu plain | Migrate menu; tile with care (nested) |

## 5. Burn-down order

1. Hardcoded durations: biggest files first (VerificationSteps, TextField,
   BreathingOrb, SoulSyncQuestion) → `duration.*` tokens; regenerate baseline
   after each file.
2. Raw Pressable migrations above → baseline to the 4 documented keeps.
3. Spring share 49% → ≥60%: convert timing-on-transform to springs; timing
   stays for opacity fades, progress, M3 curves.
4. Fill §3 on device; only then claim fluidity numbers anywhere.
