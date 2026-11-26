# Design phase — final report

## AI removal verified

Phase 2 AI code was fully removed per product direction:

- Deleted `packages/ai`, server `/ai/*`, mobile guide/mood/AI clients, and AI docs.
- Prisma migration `20251126230000_remove_ai_models` drops `MoodCheckIn`, `AiAuditLog`, and `FeedPost.moderationStatus`.
- Repository grep for `@isangha/ai`, `aiService`, `/ai/`, `guardrails`, `openai` in source: **no matches** (README notes “no AI” only).

Soul Sync keeps the **non-AI** questionnaire gate (≥3 answers, 60% profile completion). SOS remains **manual** FAB + sheet only.

## Run locally

```bash
cd /agent/repos/tmp-707844aa41ced8c7
pnpm install
pnpm --filter @isangha/design-tokens build && pnpm --filter @isangha/shared build
pnpm dev:mobile   # web on http://127.0.0.1:43921
pnpm dev:server    # API on :43121 (Postgres required)
```

### Expo Go

`cd apps/mobile && pnpm start` → scan QR. Same JS bundle as web; native is best for haptics and shared transitions.

### Web preview fix

- Root `.npmrc` uses `node-linker=hoisted` for Metro + pnpm.
- `apps/mobile/metro.config.js` watches monorepo + `extraNodeModules` for fragile deps.
- `app.json` web `output: "single"` (avoids broken static render path in monorepo).

If port stuck: `fuser -k 43921/tcp` then `CI=1 npx expo start --web --port 43921 -c`.

## Quality gates

| Check | Status |
|-------|--------|
| `@isangha/mobile` typecheck | Pass |
| `@isangha/shared` tests (13) | Pass |
| `@isangha/server` tests (2) | Pass |

## Artifacts

Screenshots and recordings are listed in [DESIGN_CHANGES.md](./DESIGN_CHANGES.md). Baseline Figma reference: `/opt/cursor/artifacts/figma-rooms-reference-before.png`.

## Known gaps

- Shared-element transitions need a native dev build for full polish (web gets layout animations).
- Feed publish is demo-only (no POST persistence).
- Web lacks haptics; tab springs visible on web, strongest on device.
- Server `typecheck` may report pre-existing implicit-any warnings outside mobile scope; runtime tests pass.