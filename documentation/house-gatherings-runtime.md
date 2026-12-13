# House gatherings: executable first delivery

This is an implemented post-journey activity system, not a declaration that all sixty-eight practice proposals are complete. Its purpose is to turn a useful first group of choices into inventory, schedule, attendance and persistence changes that can be played and inspected.

## Current scope

Eight source-choice entries use four activity families:

| Selected ending | Playable house activity | Time and attendance |
|---|---|---|
| Vienna `shared` | A common-table rota for two actual local neighbors | 30-minute slot, at most two sessions a day; Arthur, June and Nora answer individually. Elisabeth is not assigned a hosting shift. |
| West `table` | A meal offered to one actual waiting traveler without checking them into a room | 15 minutes, one transaction a day, one prepared portion, no sale income. |
| Ashen Road `meal` / `supplies` | A bounded hot meal / a counted meal entry | 15 minutes, one transaction a day, one prepared portion, no sale income. The supplies entry has an inspectable activity ledger; its full recipient-objection workflow remains further work. |
| University `hour` | An unranked reading period | 45 minutes, 16:30–18:30; guests may accept or decline. The `archive` ending does not unlock this gathering. |
| Lisbon `reading` | A reading without a required final speech | 30 minutes, 16:30–19:00; the separate `fragments` ending retains its own record and does not unlock this event. |
| Festival `earlier` / `exit` | Leo’s earlier set / a later set with an unquestioned exit | 30 minutes, respectively 16:00–18:00 or 19:00–21:00. Leo must actually accept and receive fifteen minutes of notice. Other guests can decline or accept only the first fifteen minutes. |

Every food activity consumes **one prepared recipe portion per accepted person**, including a performer. A solitary reading consumes one portion for the keeper. Raw ingredients do not count, insufficient stock cannot mutate the state, and no activity generates admission income. The common-table rota is conversation rather than a dinner and consumes no food.

Starting reserves the room until an actual end time; it does not instantly skip time and award attendance. The normal game clock and time-costing actions advance the session. Agreed early departures remove people from active attendance. Completion records individual memories only after at least ten minutes of attendance. An early close keeps already served food spent. A daily cap prevents starting and immediately closing repeated sessions for rewards.

The cooperative purchasing reduction now belongs only to the completed, enabled West `cooperative` choice and does not stack. The other West ending and unrelated cider/wilderness/road practices do not get a fictitious discount. Motor-road choices store different no-confirmation / recipient-controlled-reply booking modes, but a full caller-and-recipient reply scene is not claimed as implemented by those fields alone.

The Sanatorium `time` choice enables an actual guest-selected quiet window: a current quiet/writing guest may accept a future 30–120-minute period between 09:00 and 21:00. It blocks a conflicting invitation and direct conversation, exposes a resting predicate to the renderer, and survives saving. The Vienna common-table choice no longer grants every booking a made-up quiet-hours bonus.

## Renderer contract

All functions are exported from `src/engine.mjs`:

| Function | Result or transaction |
|---|---|
| `practiceOptions(state)` | Active supported options. Each has `operationId`, `label`, `kind`, `places`, `window`, `minutes`, `capacity`, `minimum`, `limit`, `sessionsUsed`, `ready`, `reasons`, `canInvite`, `earliestMinute`, `portionsRequired`, `invitations`, and `prepared` recipes. Each prepared entry includes `id`, `name`, `portions`, `requiredPortions`, `enough`. |
| `practiceInvitees(state, operationId)` | Current candidates and their current-day answer, if any. A meal candidate is a real waiting traveler. Reading candidates are current guests. Music includes the actual pianist. |
| `invitePracticeGuest(state, operationId, guestId)` | Five minutes; produces a recorded authored acceptance or refusal. Returns the normal `{ok,message}` and `accepted`, `invitationId` when answered. A refusal cannot be repeatedly solicited that day. |
| `waitForPracticeWindow(state, operationId)` | Waits in the activity room for the announced start/performer-notice time; does not bypass food, capacity, acceptance or the closing window. |
| `startPracticeActivity(state, operationId, {recipeId})` | Validates all prerequisites, spends the exact portions, starts a real active session and returns `activityId`. |
| `practiceActivityStatus(state)` | A defensive clone of the active event, or `null`. Event fields include `place`, `day`, `startMinute`, `endMinute`, `participants`, `departures`, `portionsConsumed`, `recipeId` and `status`. |
| `practiceActivityHistory(state)` | The twelve most recent records, newest first. This is the inspectable inventory/time/attendance ledger. |
| `practiceParticipants(state)` | Only people currently attending, as `{id,place,activityId,operationId,kind,x,y}` records. Coordinates are suggested anchors; the actor director still resolves safe floor. |
| `finishPracticeActivity(state)` | Closes the current venue’s active session early without refunding served food or fabricating full attendance. |
| `stayUntilPracticeEnds(state)` | Spends the actual remaining game minutes in the activity venue and settles the accepted attendance without inventing admission revenue. |
| `setGuestQuietHours(state, guestId, startMinute, endMinute)` | Records an accepted future quiet window in a common space. A guest who does not want one declines. An agreed current-day window is not moved for a later event. |
| `isGuestResting(state, guestId)` | True only inside the guest’s actual agreed current-day window. |

The renderer must give `practiceParticipants` placement priority over a character’s ordinary home-map placement, so a visiting neighbor is not duplicated in both the garden and dining hall. Outside the activity venue, suppress that person’s ordinary placement until their stated departure. During an agreed quiet window, remove the guest from common-space wandering; do not call a hidden NPC a visible participant. Invitation refusals are dialogue results, not a failure to be “fixed” by forcing attendance.

The normal `advance` function and `nextDay` settle completed sessions. Closing the activity panel lets the existing simulation continue. Do not add a second frame clock. The old `hostLiteraryEvening` function is only a compatibility entry into this real start operation and no longer awards instant money or memories. The legacy `daily.literaryEvening` flag is informational; use each option’s actual session count rather than disabling all kinds globally.

`state.literary.house` persists invitations and activities. Older saves acquire an empty ledger. Validation checks selected-branch provenance, recorded acceptance, performer notice, daily caps, duplicate IDs, real recipe IDs, exact per-attendee portions, time windows, departure promises and the consistency of active/completed states. It never treats a descriptor’s `ready` flag as evidence that the physical transaction happened.

## Verification and limits

Seventeen new rule/UI-contract tests cover these transactions, refusal, early departure, per-person food accounting, insufficient selected dishes, privacy-choice gating, exact active-session reload, malformed imports, protected quiet time, overnight completion and legacy migration. The older literature test now verifies a real timed reading instead of assuming every branch unlocks the same profitable instant event.

`scripts/review-gatherings.mjs` also passed twenty-one actual browser checks: cooking through the visible cookbook, an explicit invitation answer, exact portion removal, no admission income, visible single attendance, ordinary clock progression, active-session reload, an inspectable completion diary, a visiting neighbor absent from her original map, actual twenty-minute departure and source-map return, the 900 × 600 panel, the quiet-hours form and public-space rest, and a confirmed pianist moving near the actual piano after his notice period. The real served dish appears as its existing AI-authored food sprite on a physical dining table. These are implementation checks and screenshots, not an independent commercial art certification.

This batch does not implement all practices, all requested expansions, a full community correspondence system, every comparative archive, seasonal festivals, or the original design’s target playtime. The full regional late-set coexistence, recipient-objection workflow and other proposal-specific requirements remain separate work. `src/practice-rules.mjs` intentionally retains its proposal/acceptance records; this runtime does not flip all sixty-eight proposals to implemented.
