# Phase 2 AI — delivery report

## Built

- **`@isangha/ai`**: provider-agnostic service with `MockAdapter` (default) and `OpenAICompatibleAdapter`.
- **Guardrails**: moderation hold, crisis-language (SOS routing, never blocks helplines), medical-claim disclaimer append.
- **Server** (`/ai/*`): match, guide, karma reflection/digest, feedback coach, feed moderate/compose/rank, practice script, course summary/QA/quiz, room suggest, mood check-in, transcript stub.
- **Mobile**: Home mood + guide card, Soul Sync matches, karma coach/tips/digest, feed AI, practice script, course tabs, room suggest, global SOS from crisis text.
- **Tests**: `packages/ai` guardrails + mock determinism; `apps/server/test/ai.test.ts`.

## Enable real AI

```bash
export AI_ADAPTER=openai
export AI_BASE_URL=https://api.openai.com/v1
export AI_API_KEY=sk-...
export AI_MODEL=gpt-4o-mini
export AI_EMBED_MODEL=text-embedding-3-small
```

Mobile optional API passthrough: `EXPO_PUBLIC_API_URL=http://127.0.0.1:43121` (otherwise on-device mock).

## Artifacts

Screenshots: capture via Expo Go / web once bundler is stable. Prior artifacts remain under `/opt/cursor/artifacts/` (Figma reference, web 500).

## Known gaps

- LiveKit captions: stub endpoint only.
- TTS: `audioUrl` always `null` until TTS provider wired.
- Feed “held” posts are client-only until server `moderationStatus` wired on POST `/feeds`.
- Expo web preview may still 500 in monorepo; native dev recommended.
- Course quiz returns plain text, not structured JSON.