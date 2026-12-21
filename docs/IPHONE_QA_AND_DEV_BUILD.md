# iSangha — iPhone QA Pack + Dev Build Readiness

Device: iPhone 12, Expo Go first, dev build second. Branch: `wow20-real-polish`.
Windows clone: `C:\Users\Lenovo\Desktop\ISangha\isangha-core-2` (do not re-clone).

## 1. Pull + run (Expo Go)

```powershell
cd C:\Users\Lenovo\Desktop\ISangha\isangha-core-2
git fetch origin
git checkout wow20-real-polish
git pull
pnpm install
cd apps\mobile
pnpm start --clear
```

Force-close Expo Go first (native pins changed historically), same Wi-Fi, scan QR.
Pins that must match Expo Go: Reanimated 4.7.1, Worklets 0.13.3, AsyncStorage 2.2.0,
Skia 2.4.18 (now in pnpm-lock.yaml — clean `pnpm install --frozen-lockfile` reproduces it).

## 2. FPS / performance checks

- Enable FPS overlay: shake device → Expo dev menu → performance monitor (JS + UI fps), or Xcode Instruments if dev build.
- Targets (iPhone 12, 60Hz): UI thread 58–60fps during scroll/tab morph; JS thread never blocks >16ms during typing; cold start splash→interactive <2.5s; tab switch first frame <100ms.
- Stress paths: scroll Rooms/Home/Feeds fast fling ×3; open/close bottom sheet ×5; swipe feed rows; video-call screen 60s (demo tiles); coach orb 60s; breathing session full cycle.
- Watch for: dropped frames on image-heavy cards (18-image library), aurora/Skia screens (splash, coach, home hero), blur chrome over imagery.
- Record: screen-record each stress path, note fps lows + screen name. Any sustained <50fps UI = P0.

## 3. Screen-by-screen pass/fail (tap → expect)

| # | Screen | Check |
|---|--------|-------|
| 1 | Splash | Lotus bloom + aurora, no black flash, exit crossfade, tap skips cleanly |
| 2 | Intro | Parallax, dots, Continue→Get started crossfade, no layout shift |
| 3 | Login | Stagger in, floating label, keyboard lift (CTA 16pt above keyboard), Google mock signs in |
| 4 | Signup→OTP | Step bar, OTP roll digits, paste 6-digit cascade, gold caret/ring, wrong 000000 shake, correct auto-submit, breathing verifying, lotus success |
| 5 | Rooms | Cards stagger, container transform into room + shrink back, filter chips no width jump, live pill morph |
| 6 | Home | Dawn/dusk hero, mood garden grows, Soul Sync tilt card, tab capsule shrinks on scroll |
| 7 | Feeds | No like/comment counts, swipe appreciate/save, reflection composer mood/topic, share card |
| 8 | Coach | Orb states idle/listening/thinking/speaking, waveform, text reveal, composer glass lift, voice button honestly disabled |
| 9 | Explore/Practitioners | Category imagery no adjacent repeats, donation badges, share-history consent switches |
| 10 | Video call | Spotlight + grid, pin tile, gold speaking ring, captions toggle, dock labels, NO beauty filter, leave clean |
| 11 | SOS | Gold heart (not red alarm), nearby helpers labelled preview, one clear CTA |
| 12 | Donate/Trust | Free $0 = $1 dignity, select never charges, confirm pledge honest, upkeep/allocation/receipts |
| 13 | Settings | Theme preview cards Dawn Glass/Cinematic, light + dark both readable, haptics toggle, language picker |
| 14 | Light theme | Force Dawn Glass: warm ivory, no washed lavender, text AA, gold readable |
| 15 | Dark theme | Cinematic navy, gold sheen, no black-on-navy text |
| 16 | Reduce Motion | iOS Settings → Accessibility → Reduce Motion ON: entrances calm/instant, no loops, still usable |
| 17 | Dynamic Type | Largest text size: no clipped CTAs, tab labels survive |
| 18 | Persistence | Force-close + reopen: session + theme remembered, no AsyncStorage crash |

Fail = screenshot/screen-record + screen name + what you tapped. That is the fix list.

## 4. Dev build readiness

Current state (checked 21 Dec 2026):
- `apps/mobile/eas.json` exists: development (internal, simulator), preview, production profiles.
- BLOCKER: `extra.eas.projectId` in app.json is placeholder `00000000-…-0001`; submit appleId/ascAppId `REPLACE_ME`.
- BLOCKER: `expo-dev-client` not installed — required for a development build.
- Bundle ID `com.isangha.app` set iOS+Android. Icon/splash/adaptive/favicon present.
- Skia native module: Expo Go may or may not match 2.4.18 — dev build removes the question.
- Rive + LiveKit adapters register only in dev build (by design seams).

Steps (needs Aman's Expo + Apple accounts — Muse cannot do these):
```powershell
cd apps\mobile
npx expo install expo-dev-client
npx eas login
npx eas init            # replaces placeholder projectId
npx eas build --profile development --platform ios
```
- iPhone 12 physical device: development profile currently `simulator: true` → set false / use preview profile for device install; needs Apple Developer account for ad-hoc/TestFlight.
- After dev build installs: `pnpm start --dev-client`, scan QR with dev build app instead of Expo Go.
- Then re-run §2–3; Skia aurora/orb/ring + Rive/LiveKit seams become testable for real.

## 5. Known honest gaps at QA time

Real AI/audio/LiveKit video/donation payment/SOS geo are seams/demo-labelled.
QA judges feel, motion, layout, honesty of labels — not backend realness.
