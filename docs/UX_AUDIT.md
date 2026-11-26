# UX audit (every flow)

## Onboarding

| Step | Friction | Mitigation |
|------|----------|------------|
| Splash → intro | Unclear skip path | Intro dots + primary CTA to login |
| Login (mock) | No real auth | Single form; continues offline in demo |
| Soul Sync | Can't join rooms early | Blocker card; **≥3 answers** (60% profile gate) before rooms |
| Post-onboarding | Landing confusion | `index` redirects to Soul Sync or tabs |

## Home

| Step | Friction | Mitigation |
|------|----------|------------|
| Scan priorities | Too many entry points | Single hero (achievement + karma + streak), practice card, upcoming rooms |
| Refresh | Stale feel | Pull-to-refresh skeleton on Home |
| Deep link practice | Extra taps | Today’s practice card opens program |

## Rooms

| Step | Friction | Mitigation |
|------|----------|------------|
| Join without feedback | Gaming karma | Pending-feedback blocker + redirect to `/karma/feedback` after call |
| Soul Sync incomplete | Wrong matches | Soul Sync blocker banner on Rooms |
| Live vs scheduled | Scan cost | Live chips on list; upcoming on Home |
| Create room | Empty form anxiety | Simple title/schedule fields; My Rooms CTA |
| Mock call | Unclear end state | Explicit “Leave & rate” ends call and opens feedback |
| Waiting room | Anxiety | Waiting screen + SOS FAB |

## Karma

| Step | Friction | Mitigation |
|------|----------|------------|
| Same ratings | Low-signal data | Server + client `same_rating_blocked` with inline error |
| Self vs peers | Hard to interpret | Insights screen with 7d/30d/1y chips and delta colors |
| Ledger | Opaque points | Ledger screen from Account |
| Celebration | Missed reward | Overlay + haptic on feedback complete |

## Practices

| Step | Friction | Mitigation |
|------|----------|------------|
| Discovery | Buried | Home card + Account row |
| Progress | Unknown completion | Rings on list and Home |
| Session | Static timer | Breathing orb + demo timer ring |
| Complete | No feedback | Karma points + streak flame bump |

## Courses

| Step | Friction | Mitigation |
|------|----------|------------|
| Module depth | Wall of text | Module list → lesson player |
| Progress | Hidden | Per-course ring on index |
| Lesson complete | Easy to skip | Explicit complete CTA |

## Feeds

| Step | Friction | Mitigation |
|------|----------|------------|
| Compose | Blank page fear | Simple text field + publish |
| Engagement | Flat list | Like/save/comment actions; staggered list mount |
| My posts | No aggregation | `/feeds/my` route |

## Account / Achievements / SOS

| Step | Friction | Mitigation |
|------|----------|------------|
| Karma entry | Hidden in old IA | Karma insights + ledger under Account |
| Badges | No visibility | Achievements screen |
| Crisis | Hard to find | **Manual** SOS FAB on tab screens and in-call sheet (breathing + helplines) |
| Theme | Light-only fatigue | Settings: system/light/dark |
| Reduce motion | Vestibular issues | OS flag disables stagger/springs |

## Accessibility checklist

- WCAG AA contrast via light/dark token pairs
- `accessibilityRole` / labels on SOS, tabs, and primary CTAs
- `maxFontSizeMultiplier` on headlines and body in `Screen` / `ContentCard`
- 48pt minimum touch targets on tabs and SOS

## Open items (non-blocking)

- Offline cache layer for feeds/rooms
- Native shared-element polish requires dev build (web uses layout animations only)
- Identity verification row remains placeholder