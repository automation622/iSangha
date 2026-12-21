# Calm Glass animation visibility (layout polish pass)

Do **not** edit Reanimated paths in animation-agent-owned files unless layout clips them.
Reduce Motion (`useTheme().reduceMotion`) skips or short-circuits motion in owned components.

## Where to see each interaction

| # | What | Where to trigger | Blocked when |
|---|------|------------------|--------------|
| 1 | Splash logo bloom | `/onboarding/splash` (auto) | `reduceMotion` → instant scale/opacity |
| 2 | Splash tagline fade | Same | `reduceMotion` → no `FadeIn` |
| 3 | Intro slide copy | `/onboarding/intro` swipe pages | `reduceMotion` → `FadeIn` only |
| 4 | Intro progress dots | Intro footer dots | `reduceMotion` → instant width |
| 5 | `IntroArt` | Intro carousel art | Check `IntroArt` for `reduceMotion` |
| 6 | TextField focus/shake | Login invalid Continue | shake uses Reanimated in UI package |
| 7 | OTP cell focus | `/onboarding/verify` | native/web Reanimated in `OTPInput` |
| 8 | Primary button press | Any `PrimaryButton` | `PressableScale` respects reduce motion |
| 9 | Onboarding progress | Soul-sync / verify steps | `VerificationSteps` |
| 10 | Soul-sync steps | `/soul-sync` when blocked | step transitions |
| 11 | Rating scale | `/karma/feedback` after session | `RatingScale` |
| 12 | Coach / voice pill | `/(tabs)/coach` send message | chat + voice pill components |
| 13 | Live room pill / breathing | `/rooms/call`, practices session | immersive routes |

## Web / layout caveats (this polish pass)

- **Stack underlay** now uses semantic `colors.bg` (`#F3F5FD` / `#0A0F1E`) so transitions do not flash `#070B16`.
- **Onboarding** uses `contentInsets={false}` + `OnboardingScreenInset` so top chrome is not pushed down by `navBarHeight` (was hiding vertical space for animations).
- **Splash** `GlowOrb` sits in a fixed 220×220 box with `LogoMark variant="splash"` centered; no extra glass disc clipping the orb.
- **Reanimated on web**: if an animation is missing, check DevTools for Reanimated web plugin warnings and system “Reduce motion” — not a layout regression.