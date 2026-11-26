# AI improvements plan (Phase 2)

## Principles

- **Provider-agnostic** `@isangha/ai` package: `AiService` interface + adapters.
- **Default:** `MockAdapter` (deterministic, offline). **Production:** `OpenAICompatibleAdapter` via env.
- **Privacy:** Send only fields required per feature; anonymous users omit `displayName` / contact info.
- **Safety:** Moderation on user-generated text; crisis-language → SOS (never block helplines); no medical/therapy claims in prompts and output post-processing.
- **SOS / human paths:** AI never replaces crisis helplines or mandatory karma blockers.

## Configuration

| Env | Purpose |
|-----|---------|
| `AI_ADAPTER` | `mock` (default) or `openai` |
| `AI_BASE_URL` | OpenAI-compatible base (e.g. `https://api.openai.com/v1`) |
| `AI_API_KEY` | Bearer token |
| `AI_MODEL` | Chat/embed model id |
| `AI_EMBED_MODEL` | Optional separate embed model |

## Architecture

```
packages/ai/
  adapters/mock.ts       # Deterministic hashes → embeddings, canned responses
  adapters/openai.ts     # fetch chat + embeddings
  guardrails.ts          # moderate(), detectCrisis(), stripMedicalClaims()
  service.ts             # Soul match, guide, reflection, feed, practice, course, room helpers
  types.ts
apps/server/src/ai/
  routes.ts              # HTTP mapping + audit metadata (no raw PII in logs)
```

## Feature map

| # | Feature | API | Mobile surface |
|---|---------|-----|----------------|
| 1 | Soul Sync smart match | `POST /ai/match/rooms` | Soul Sync + room cards show explained % (60% gate unchanged) |
| 2 | Personal AI guide | `POST /ai/guide` | Home card → `/guide` chat |
| 3 | Post-call reflection | `POST /ai/karma/reflection`, `GET /ai/karma/digest` | After feedback + karma analysis |
| 4 | Feedback quality coach | `POST /ai/feedback/coach` | Inline on karma form |
| 5 | Feed AI | `POST /ai/feed/*` | Compose + hold harmful posts |
| 6 | Practice script | `POST /ai/practices/script` | Session screen “Personalize” |
| 7 | Course assist | `POST /ai/courses/*` | Lesson screen tabs |
| 8 | Room create assist | `POST /ai/rooms/suggest` | Create room form |
| 9 | Crisis routing | `POST /ai/guardrails` | Any text field → SOS sheet |
| 10 | Mood check-in | `POST /ai/mood` | Home 1-tap mood |

## Testing

- Unit: mock adapter determinism, guardrails (moderation hold, crisis flag, medical claim strip).
- Integration: server routes with `AI_ADAPTER=mock`.
- Mobile: typecheck; optional E2E against local API.

## Rollout

1. Ship mock adapter + UI wired to API.
2. Set `AI_ADAPTER=openai` + keys in staging.
3. Monitor `AiAuditLog` volume; tune prompts.

## Out of scope (this phase)

- LiveKit live captions (stub endpoint only).
- TTS audio generation (returns `audioUrl: null`; client uses text).