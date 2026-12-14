# Plan v2 assumptions vs `main` (Phase 1 run 1)

Checked 15 Dec 2026 against the live repo.

| Plan assumption | Actual on `main` | Use this |
|---|---|---|
| OTP `000000` (BUILD_PLAN) vs `123456` (brief) | Any **6-digit** code works except **`000000`** (rejected). Scripts/docs use `123456`. | Keep `123456` for demos; do not special-case it. |
| `app/soul-sync/` folder | Single file `apps/mobile/app/soul-sync.tsx` | Keep flat file; add Core Sync UI there / components. |
| `src/features/` | Does not exist | Put feature code under `apps/mobile/{components,lib}/` and `packages/shared/`. |
| `app/call/[sessionId].tsx` | `apps/mobile/app/rooms/call.tsx` | Extend existing call route. |
| `app/(tabs)/me/` | `(tabs)/account.tsx` + `account/*` | Nav label **Me**; keep `account` route id for less churn, or alias. |
| `packages/shared/matching/` | Missing | Create under `packages/shared/src/matching/`. |
| Feature flags | `packages/shared/src/feature-flags.ts` exists, unused, not exported | Expand + export; gate Feeds/legacy. |
| Dark tokens | App already has light/dark theme via ThemeProvider | Keep working; full dark token pass is 1.9. |
| Room capacity | Seed mostly 6; helpers default 6 | Cap **5 default / 6 max** (D2) in shared + seed. |
| Match % | Static `matchPercent` on seed rooms | Replace with shared scorer (D3). |
| Reflection | 5-slider form per person | One-tap + optional detail (D12); still blocks next join. |

**Nav target (1.4):** Rooms / Coach / Me (drop Home + Feeds as tabs; Home content folds into Rooms home; Feeds flagged off).

### Implementation notes (run 1)
- Matching/capacity/reflection/connections live as flat modules under `packages/shared/src/` (not nested folders) — same exports via package index.
- Call route remains `apps/mobile/app/rooms/call.tsx` (not `app/call/[sessionId]`).
- Me tab keeps route id `account`; user-facing label is Me.
- Demo OTP: any 6-digit except `000000`; docs use `123456`.
