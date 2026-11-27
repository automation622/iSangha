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
| `design/` | SPEC, BUILD_PLAN, tokens, Figma screen exports |

## Mock app (view first, iOS later)

Full **on-device mock** for design and journey testing — no Figma edits, no backend required on mobile.

See **[docs/MOCK_APP_GUIDE.md](docs/MOCK_APP_GUIDE.md)** for the default onboarding path and Settings shortcuts (`Load sample sangha data`, `Reset to splash`).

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

# Mobile — web preview on :43921
pnpm dev:mobile
```

### Expo Go

From `apps/mobile`: `pnpm start` then scan the QR code. Use **web** for fastest desktop preview (`pnpm dev` or `pnpm web`).

## EAS / stores

- `apps/mobile/eas.json` — preview APK + TestFlight production profile
- Store upload not attempted in this run

## Deviations from BUILD_PLAN

- Design tarball missing from upload volume; `design/` reconstructed + Figma MCP exports
- LiveKit replaced with in-app **mock call** screen (Phase 3)
- Auth is mock client onboarding + `POST /auth/login` against seeded users when API is up

## Product modules (v1)

Practices, courses, achievements, karma ledger, and SOS are **on** — see [docs/PRODUCT_DECISIONS.md](docs/PRODUCT_DECISIONS.md).

**No AI features** in this product (design + core flows only).

## Design & UX

- [docs/DESIGN_CHANGES.md](docs/DESIGN_CHANGES.md) — motion, dark mode, polish
- [docs/UX_AUDIT.md](docs/UX_AUDIT.md) — friction audit per flow
- [docs/DESIGN_FINAL_REPORT.md](docs/DESIGN_FINAL_REPORT.md) — verification & screenshots

## Web preview (pnpm monorepo)

Root `.npmrc` enables hoisting for Metro. If web fails, run from `apps/mobile`:

```bash
CI=1 npx expo start --web --port 43921 -c
```