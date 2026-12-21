# SOS nearest-helper matching — plan + build

North star: nobody alone in a hard moment; nearest kind person first; privacy and consent before speed theatre. No rituals.

## Built now
- Need choice: talk now / stay on phone / someone nearby; language preference.
- Consent: per-alert coarse-area share; separate helper availability, step-in, quiet-hours bypass. All default off.
- Privacy: exact coordinates never leave device / never accepted by server; coarse area or ~1km cell; presence expires 15 min; helpers see need+language+distance band; anonymized matches; name/contact only after accept + requester confirmation.
- Ranking: distance, capability fit, language, trained listener, freshness, one active alert per helper, stale presence excluded.
- Escalation waves: 1) nearest ≤5 min, 3 helpers, 45s → 2) ≤15 min, 7 helpers, 90s → 3) ≤30 min/community+hosts, 12 helpers, 5 min. Manual widen anytime. First accept locks; others thanked/released. Crisis lines always visible.
- Server: presence heartbeat/off, alert create with ranked anonymized matches, status polling with time-based wave advance, escalate, respond accept/decline, resolve/cancel. Prisma schema for presence/alert waves.
- Honest preview: without API URL/live presence, UI labels preview candidates and points to real crisis lines. No fake “help is coming”.

## Production next
1. expo-location foreground-only coarse cell + background presence only with explicit helper consent; dev build.
2. PostGIS/H3 geo index, Redis wave timers, push (APNs/FCM) with quiet-hours consent, SMS fallback for hosts.
3. Verified/trained helper programme, block/report, safety review, audit log, auto-delete alert location at resolve+24h.
4. In-app voice call bridge (LiveKit) so numbers never exchange; exact meeting point only mutual confirm.
5. Load/fairness caps, anti-spam rate limits, abuse detection, regional crisis-line routing.
6. Device QA: permission denial, stale presence, no helpers, decline cascade, first-accept race, cancel/resolve, offline.
