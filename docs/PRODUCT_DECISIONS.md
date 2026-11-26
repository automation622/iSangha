# Product decisions (v1 defaults)

These defaults are seeded in app/API and can be changed later without code structure changes.

## Practices

- **Type:** Multi-day guided programs with daily sessions.
- **Seed programs:** 7-Day Meditation, Startup Practice (founders), Breath Basics (5 days), Evening Wind-Down (3 days).
- **Session player:** Timer + text guidance (audio URL optional in seed); user marks day complete.
- **Streaks:** Consecutive calendar days with at least one practice day completed (timezone: device local).
- **Reminders:** Stored preference only in v1 (mock toggle); no push delivery until Phase 3.
- **Progress:** Per-program percent = completed days / total days.

## Courses

- **Type:** LMS modules + lessons (video/audio/text via `contentType` + `contentUrl` or `body`).
- **Seed:** 3 courses (Mindful Communication, Founder's Calm, Community Facilitation).
- **Progress:** Lesson completions tracked; course complete when all lessons done.
- **Admin:** `POST /admin/seed-content` re-runs content seed (no CMS).

## Karma points (ledger)

- **Earned for:** complete post-call feedback set (+25), attending room to end (+15), completing a practice day (+10), completing a lesson (+12), receiving peer average ≥ 4.0 on a session (+8).
- **Not spent in v1:** ledger is earn-only; balance = sum(entries).
- **UI:** History on Account → Karma ledger.

## Achievements

- **Badges (seed):** `first_room`, `streak_7`, `course_complete`, `feedbacks_10`, `practice_complete`.
- **Achievement score:** Mean of **ratings received from peers** (not self-ratings) across 5 dimensions for selected period (7d / 30d / 1y), scale 0–5. Shown on Home profile card (legacy screen 90 inspiration).

## SOS

- **Placement:** Floating “SOS” control on main tab screens and in-call.
- **Sheet:** (1) 4-7-8 breathing timer, (2) helplines IN / US / UK / CA + emergency disclaimer, (3) “Alert host” when `roomSessionId` present → `POST /sos` creates `SosEvent` and flags host notification (logged; push later).
- **Moderation:** All SOS events stored with type, userId, sessionId, country.

## Feedback gate

- Unchanged: on call end → feedback flow immediately; cannot join another room until all participants + self rated for that session.

## Navigation

- **Tabs:** Home (explore + achievement card), Rooms, Feeds, Account (karma insights, ledger, achievements, settings entry).
- **Entry points:** Practices/Courses from Home, Rooms home chips, and Account rows.