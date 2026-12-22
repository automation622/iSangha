# Design Quality Gates

Iterate-until-verified, applied to iSangha: ambition ("ultra premium",
"20/10") is not a gate. Each gate below is binary — pass, fail, or
blocked — with the method that proves it and the evidence that counts.
No self-scores. The implementer of a round is never its only judge:
Aman's iPhone 12 test and the checks below decide.

Loop: produce → run every applicable gate → record pass/fail/blocked
with evidence → fix the smallest thing the evidence indicts → re-run
the failed gate plus regressions → integrate only verified work.
A gate that cannot run is **blocked**, named with its minimum next
action — never quietly weakened to declare success.

## Acceptance matrix

| Gate | Method | Pass condition | Evidence |
| --- | --- | --- | --- |
| Visual identity | Screenshot every route in all 4 theme identities (Dawn Glass, Cinematic, Dawn/Dusk, System) at 390×844 | No two identities look the same on the same screen; no hardcoded navy/white leaking into light identities | Dated screenshot set in `workspace/proactivity/isangha-screens/`; theme verified in-frame before sending |
| Visual defects | Inspect captures at 100%: overlap, clipping, dead space, baseline alignment, eyebrow contrast over imagery | Zero overlaps/clips; text over photos readable in every identity | Capture filenames + defect list, each defect closed by a re-capture |
| Contrast | `node scripts/check-contrast.mjs` | All pairs AA (currently 48/48) | Script output pasted in round report |
| Motion tokens | `node scripts/check-motion.mjs` | Lint passes; spring share trending to ≥60%; no hardcoded damping/stiffness outside token files; no `Easing` from `react-native` | Lint summary line (files, spring share, entering/exiting/layout, raw Pressable) |
| Motion feel | Aman tests on iPhone 12 via Expo Go: splash, OTP, tab switch, sheet drag, swipe rows, shared-element forward + reverse, liquid-glass shrink | Aman confirms felt premium; no jank he can see | Aman's verdict, quoted — never a Muse self-score |
| Offscreen work stops | Source audit: every `withRepeat`/interval site gated by `useAnimationActive` (screen) or `useAppActive` (UI primitives, shell chrome) and cancelled on unmount | Zero ungated loops; tab screens left mounted run no looping animation; backgrounding pauses all loops | Grep inventory of loop sites with gate status per site |
| Cleanup releases | Audit effect cleanups: `cancelAnimation`, `clearInterval`, `clearTimeout`, subscription `.remove()` | Every loop/timer/listener created in an effect is released in its cleanup | Audit list; exceptions named with reason |
| Performance | `docs/PERF_BASELINE.md` 12-path table on iPhone 12 (FPS, tab switch, cold start) | UI 58–60fps on signature paths; tab switch <100ms; cold start <2.5s; sustained <50fps is P0 | Filled PERF_BASELINE table from device, not web |
| Accessibility | Manual pass: 44pt targets, labels on icon buttons, Reduce Motion calm fallback on every loop, Dynamic Type / large text spot-check | No sub-44 targets without hitSlop; every looping animation has a static Reduce Motion frame | Checklist per round; VoiceOver spot-check on device when available |
| Honesty | Read every claim the UI makes: demo/preview/pledge labels, no fabricated counts, no success state without a real result | Nothing presented as live that is a seam; donations never gate access; no clout metrics | Copy audit against `docs/VOICE_AND_SENTIMENT.md` |
| Product vision | Check against Atin vision: not-for-profit, free complete, rooms first, consent-gated 1-on-1, no following/swiping, SOS nearest, donation = gratitude | No paywall framing, no follower counts, no ritual/streak guilt mechanics | Vision checklist in round report |
| Type safety | Mobile + UI typecheck (`tsc --noEmit`) | Zero errors | Command output |
| Tests | Shared package test suite | All pass (42/42 at last full run) | Test output |
| Reproducibility | Clean `pnpm install` from lockfile on Aman's Windows clone | Install completes; Expo Go launches without version-mismatch errors | Aman's run result |

## Standing rules

- Screenshots alone are not performance proof; web captures are not
  native-feel proof. Label which surface produced each piece of evidence.
- A mislabelled capture (e.g. dark theme sent as light) is corrected
  proactively the same day with a verified re-capture.
- Blocked gates stay visible in every round report until unblocked:
  currently device FPS, Skia native proof, Rive art, real
  AI/audio/LiveKit/payments, and clean-install proof.
- Removing motion to pass a perf gate is not allowed; gate it,
  cap its frame work, or make it cheaper — visible motion stays.
