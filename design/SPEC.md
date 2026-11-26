# iSangha Product Spec (summary)

## Product

Meditation / practice **community** app — not social media; no following graph.

## Core flows (final designs)

1. **Onboarding** — splash, intro carousel, sign-up/login (social + email/phone mock)
2. **Soul Sync** — matching preference questionnaire; blocker until minimum completion
3. **Rooms** — home, search, join, waiting room, live call (host/guest mock), create/schedule, my rooms, reminders, blockers
4. **Karma feedback** — after every call, rate each participant and yourself 0–5 on: Understanding, Expressive, Participation, Effort, Awareness. Mandatory before joining another room. Same-rating blocker. Analysis: self vs others over 7d / 30d / 1y
5. **Feeds** — text, image, video, poll, room-share posts; comments, likes, saves; my feeds
6. **Account & settings** — profile, Soul Sync summary, identity verification stub, notifications, help, logout

## Stubbed (not in final Figma)

Practices, courses, achievements, SOS — behind feature flags.

## Open product questions (block later phases)

1. **Auth provider mix:** Which social providers ship in v1 vs email-only?
2. **Soul Sync scoring:** Exact algorithm for match % and “high/low level” cards?
3. **Karma same-rating rule:** Block if all five dimensions identical to a prior submission for the same session, or any duplicate pair across users?
4. **Room capacity & roles:** Max participants, co-host, mute rules for LiveKit phase?
5. **Feeds moderation:** Report flow scope and admin tools?
6. **Identity verification:** Third-party vendor and gating rules?
7. **Gender / matching constraints:** Legal and policy enforcement model?
8. **Data retention:** Karma and feed history TTL for compliance?
9. **Anonymous posting:** Degree of anonymity in rooms vs feeds?
10. **Monetization:** Payments screen present in settings — subscription model TBD?