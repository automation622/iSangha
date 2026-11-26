# iSangha Build Plan

> Note: The uploaded design archive was unavailable in the cloud environment. This document was reconstructed from the attached brief and Figma file `UTRo10FZCRFar60eLXgoe3`.

## Stack

- **Mobile:** Expo (React Native) + TypeScript, EAS for iOS TestFlight / Android APK
- **API:** Fastify + TypeScript
- **Database:** Plain PostgreSQL via Prisma migrations (portable, no vendor lock-in)
- **Calls (later):** LiveKit — mocked in Phases 0–1
- **Monorepo:** `apps/mobile`, `apps/server`, `packages/design-tokens`, `packages/shared`, `packages/ui`

## Phases

| Phase | Scope | This run |
|-------|--------|----------|
| 0 | Repo layout, design tokens, Barlow, shared UI from Figma component screens | ✅ |
| 1 | Clickable MVP: onboarding, Soul Sync, rooms (+ mock call), karma, feeds, account; seed data; blockers | ✅ |
| 2 | Real sign-in against API, portable schema + seed | Partial (schema + mock auth API) |
| 3+ | LiveKit, push, store release | Out of scope |

## Feature flags (default off)

`practices`, `courses`, `achievements`, `sos`

## Folder portability

Frontend packages under `packages/*` and `apps/mobile` are self-contained and can be copied to another repo. Migrations live in `apps/server/prisma/migrations`.