# iSangha

Meditation / practice community app (Expo + Fastify + portable Postgres).

## Layout

| Path | Purpose |
|------|---------|
| `apps/mobile` | Expo Router app (`com.isangha.app`) |
| `apps/server` | Fastify API + Prisma |
| `packages/design-tokens` | Colors, type scale from Figma |
| `packages/ui` | Shared RN UI primitives |
| `packages/shared` | Karma rules, achievements |
| `packages/ai` | Provider-agnostic AI + guardrails |
| `design/` | SPEC, BUILD_PLAN, tokens, Figma screen exports |

## Run locally

```bash
pnpm install
pnpm --filter @isangha/shared test
pnpm --filter @isangha/server test

# API (requires Postgres)
cp apps/server/.env.example apps/server/.env
pnpm --filter @isangha/server db:push
pnpm --filter @isangha/server db:seed
pnpm dev:server

# Mobile (web preview on :43921)
pnpm dev:mobile
```

## EAS / stores

- `apps/mobile/eas.json` — preview APK + TestFlight production profile
- Store upload not attempted in this run

## Deviations from BUILD_PLAN

- Design tarball missing from upload volume; `design/` reconstructed + Figma MCP exports
- LiveKit replaced with in-app **mock call** screen (Phase 3)
- Auth is mock client onboarding + `POST /auth/login` against seeded users when API is up

## Product modules (v1)

Practices, courses, achievements, karma ledger, and SOS are **on** — see [docs/PRODUCT_DECISIONS.md](docs/PRODUCT_DECISIONS.md).

## Design & UX

- [docs/DESIGN_CHANGES.md](docs/DESIGN_CHANGES.md) — motion, dark mode, polish
- [docs/UX_AUDIT.md](docs/UX_AUDIT.md) — friction audit

**Phase 2 AI** — see [docs/AI_IMPROVEMENTS_PLAN.md](docs/AI_IMPROVEMENTS_PLAN.md) and [docs/PHASE2_AI_REPORT.md](docs/PHASE2_AI_REPORT.md). Defaults to mock adapter (no API key).

```bash
export AI_ADAPTER=mock   # or openai + AI_BASE_URL + AI_API_KEY + AI_MODEL
pnpm --filter @isangha/ai test
```

## Web preview note

Expo SDK 58 web in a pnpm monorepo may need extra hoisted deps (`debug`, `@expo/log-box-utils`, `@react-native/normalize-colors`). Use `pnpm dev:mobile` or `npx expo start` from `apps/mobile`; iOS/Android simulators are the primary preview target.