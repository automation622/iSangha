# E2E testing (Maestro)

Critical user journeys as [Maestro](https://maestro.mobile.dev) YAML flows in
`.maestro/`. Principles (mobile-e2e-testing skill): stable `testID` selectors —
never visible copy, indexes or coordinates; deterministic state via
`launchApp: clearState: true`; waits on elements (`extendedWaitUntil`,
`scrollUntilVisible`) — never fixed sleeps. Text assertions are used only to
verify user-visible outcomes (a posted reflection, the waiting-room ready
state), not to find elements to tap.

## Flows

| Flow | Journey |
| --- | --- |
| `01-onboarding-login.yaml` | Fresh install → signup → OTP verify → guidelines → Soul Sync → Rooms; then fresh install → login → OTP verify → Rooms |
| `02-rooms-join.yaml` | Sign in → Rooms → open live room `r1` → join → waiting room ready → leave |
| `03-reflection-create.yaml` | Sign in → Feeds → compose reflection → post → visible in feed |
| `04-coach.yaml` | Sign in → Coach → send message → user bubble appears |
| `05-donate-sos.yaml` | Sign in → Today → donate join-free (no payment) → Trust Centre → SOS consent + need → ask helpers (preview) → I'm safe |
| `subflows/sign-in.yaml` | Preview Google sign-in → guidelines → Soul Sync → Rooms (shared) |
| `subflows/soul-sync.yaml` | Soul Sync: first option on required questions, skip optional ones |

App id (both platforms, from `apps/mobile/app.json`): `com.isangha.app`.

## testID convention

`<screen>-<element>` (`login-continue`, `reflection-body-input`,
`donate-confirm`), per-item ids from stable data ids (`room-card-r1`,
`donate-choice-free`, `sos-need-talk_now`, `tab-coach`). Segmented controls
derive option ids from the control id (`feeds-filter-for_you`,
`reflection-type-poll`). Rules:

- A `testID` must land on the element that receives the tap/keystrokes.
  `GlassCard` forwards it to its pressable, `OTPInput` to its hidden editable
  input — keep it that way when adding primitives.
- Never derive an id from translated copy, list index or seed title.
- Renaming a testID is a breaking change: update the flows in the same commit.
- Every interactive element also needs an accessibility label; `pnpm ui:audit`
  now warns (`a11y-label`) on interactive elements with no accessible name.

## Running locally

Maestro is **not** a project dependency — install the CLI once, separately:

```sh
# macOS / Linux
curl -Ls "https://get.maestro.mobile.dev" | bash
maestro --version
```

You need a running **development build or release build** of iSangha on a
device/emulator/simulator (see limits below), then from the repo root:

```sh
maestro test .maestro/01-onboarding-login.yaml   # one flow
maestro test .maestro/                            # all flows
maestro studio                                    # inspect the view hierarchy / ids
```

Building the app to test (once the EAS project is real — see
`docs/IPHONE_QA_AND_DEV_BUILD.md` for current blockers):

```sh
cd apps/mobile
npx eas build --profile development --platform ios      # or android
# install the build on the simulator/device, then run maestro from repo root
```

Android emulator alternative without EAS: `npx expo run:android` with a local
Android SDK. iOS simulator builds need a Mac with Xcode.

## Deterministic state & test data

- Every flow starts `clearState: true`: no persisted session, onboarding,
  Soul Sync answers, posts or pledges leak between flows. Flows are
  independent and can run in any order, repeatedly.
- Sign-in uses the preview Google button / demo OTP (any 6 digits except
  `000000`) because no real auth backend is wired yet. Against a build with
  `EXPO_PUBLIC_API_URL` set, OTP is real: seed a dedicated test account and
  inject its code instead of `123456` — do not point flows at production.
- Seed rooms/feeds (`r1`, …) are the fixtures. If seed data changes, update
  flow 02's room id in the same commit.

## CI notes

- Maestro needs a device: GitHub Actions macOS runners (iOS simulator) or
  Android emulator actions (`reactivecircus/android-emulator-runner`).
  Budget for it — macOS minutes are the expensive part; run the smoke set on
  PRs to `main`, full set nightly if it grows.
- CI must build the app first (EAS build + download, or local
  `expo run:android` / Xcode build) and install it before `maestro test`.
  Cache the build keyed on native deps (`app.json`, `package.json` native
  modules) — JS-only changes still need a rebuild for a standalone binary,
  or use a dev client + Metro in CI (flakier; prefer standalone).
- Upload Maestro's debug output/screenshots as CI artifacts on failure:
  `maestro test --debug-output maestro-debug .maestro/`.
- Gate: a flow that fails twice from a clean state is a bug or a broken
  selector — fix it, don't add sleeps/retries to hide it. Renaming a tapped
  element's testID should produce a clear failure with a screenshot; that's
  the system working.

## Honest limits

- **Expo Go cannot run these flows.** Maestro drives an installed app by
  bundle id (`com.isangha.app`); Expo Go is a different app
  (`host.exp.Exponent`) hosting JS, with its own navigation shell and native
  module set (e.g. the Skia version mismatch). The flows become runnable
  with a development build (`expo-dev-client`, not yet installed; EAS
  projectId is still a placeholder) or a release build. Until then they are
  reviewed, selector-checked against the code, but **not executed**.
- Web is covered separately by `pnpm ui:audit` (layout/overlap/pill-spacing/
  touch-target/a11y-label checks over the web export). It does not prove
  native behaviour, and Maestro does not replace it.
- Not covered yet: real OTP/SMS, real payments, LiveKit call media, push
  notifications, deep links, offline/reconnect, permissions dialogs
  (camera/mic/location), large-text/RTL rendering. Add flows when those
  seams become real; permission dialogs in particular need
  `clearState` + platform-specific handling.
- One device size per run. Layout across sizes is the ui:audit's job
  (390×844 + 360×740); run Maestro on the smallest supported phone to catch
  scroll/visibility issues in journeys.
