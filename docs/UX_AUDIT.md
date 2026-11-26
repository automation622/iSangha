# UX audit (design-improvements pass)

## Findings & fixes

| Flow | Friction found | Fix applied |
|------|----------------|-------------|
| Post-call join | Users could browse rooms before feedback | Pending-feedback blocker on Rooms + auto-route to `/karma/feedback` on leave |
| Tab density | 4 equal tabs crowded on small phones | Home added; karma moved under Account; 48pt tab targets |
| Practice discovery | Practices buried | Home hero + Account row + progress rings on lists |
| Course progress | No visibility | Module list + lesson player + ring on course cards |
| SOS access | Crisis support hard to find | Persistent SOS FAB (main tabs + in-call sheet) |
| Loading perception | Instant jumps felt abrupt | Skeleton on Home refresh; pull-to-refresh all tab screens |
| Empty My Rooms | Bare text | `EmptyState` pattern with CTA to create (Rooms) |
| Destructive actions | No undo | Log out confirms via single mock action only; room leave uses explicit “Leave & rate” |
| Onboarding | Unclear progress | Intro dot indicators retained; Soul Sync % chip |
| Theme / a11y | Light-only, small tap areas | Light/dark/system theme; `maxFontSizeMultiplier`; reduce-motion gates animation |
| Button feedback | Flat presses | `AnimatedPressable` + haptics on tabs and primary CTAs |
| Navigation back | Inconsistent stacks | Stack `slide_from_right`; sheets use slide up/down |

## Open items (non-blocking)

- Offline mode: refresh shows transient loading only (no cache layer yet).
- Shared-element transitions: tags on room/practice/course cards; polish further on native builds.
- Lottie: celebration uses Reanimated modal (no external Lottie asset) for bundle size.
- Identity verification: still placeholder row in Account (no vendor).