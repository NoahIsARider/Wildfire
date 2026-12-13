# Independent systems baseline audit

Audit date: 2026-12-12. Scope: the existing browser implementation before integration of the approved full-scene art and dynamic actors. The user explicitly requested independent agent review. This reviewer read the runtime, collision rules, save validation, browser checks and release scripts, ran the rule suite, and executed the concrete diagnostics below. No game source was changed during the baseline review. The subsequently authorized actor module is described separately at the end.

## Verdict

The current 142 rule tests pass. They establish substantial economy, narrative, furniture and import behavior. They do **not** establish the requested moving NPCs, collision-aware dog, sleeping-bear art or a standalone Steam desktop release. The current release must not be described as Steam-ready.

## Blockers against the newly approved requirements

### B1 — NPCs have fixed poses and locations, not a locomotion system

Evidence: `src/app.mjs:67–103`. `actorPositions` is cleared by `renderWorld()`. Each present character receives either content coordinates or a generated arrival position. `currentCharacters()` changes membership at dinner or after library restoration, but the renderer jumps characters to the new map. `frame()` advances only the keeper. No NPC destination, path, speed, facing or animation phase exists in saved state or the previous runtime.

Required correction: independent per-character runtime state and animation frames, preserved across redraws; explicit location transitions; bounded wandering for staff rather than identical motion for everyone. Being drawn as a separate image is not sufficient evidence of being alive.

### B2 — The dog follows by direct offset through furniture and map boundaries

Evidence: `src/app.mjs:100,104–110`. Dog art is one static PNG. While following, its position is set directly to `(player.x - 1.1, player.y + 0.4)` with no terrain or object check.

Reproduced using production rules: a keeper at `(6,12)` is on legal lobby floor, but the calculated dog position `(4.9,12.4)` is not. The existing animal unit test only checks `dogFollowing`, daily state and apple consumption. The browser animal assertion likewise checks flags, not spatial behavior.

Required correction: independent dog position and collision-aware navigation, idle and walk frames, stopping at a reasonable distance, and clearing a trail when changing maps. Following must never be implemented as a permanent offset or repeated teleport.

### B3 — The current bear image is standing, despite a breathing effect

Evidence: actual visual inspection of `assets/items/bear.png`: the source is a standing brown bear. `src/app.mjs:99` renders that image; `styles.css:6` animates the wrapper with `scaleY(1.016)` every four seconds. This is a subtle transform on standing art, not sleeping-bear behavior matching the approved concept.

Required correction: an independent sleeping-bear image or sleep frames. Breathing can be an ambient loop, with an explicit reduced-motion policy. It must not distort the floor/rug as part of a baked scene. The dog and bear currently also have no world collision footprints; decide whether this is intentional rather than assuming furniture collision covers them.

### B4 — The build is a Node-assisted website, not a standalone desktop release

Evidence: `scripts/build.mjs` copies static files, a local server and startup scripts. `Start-Hotel.cmd` runs PowerShell; `scripts/start-hotel.ps1` requires `Get-Command node`, starts a hidden background server on fixed port 5196 and opens an external browser. `package.json` has no desktop main entry, native runtime or Windows packaging target. No Steam launch executable, clean-machine package smoke test or Steamworks integration is present.

Required correction: a standalone, tested Windows build with a bundled runtime, managed application window, reliable shutdown and a stable writable save location. Steam-specific launch/depot and any optional cloud/achievement work need their own acceptance checks. No claim is made here that a particular wrapper, engine or Steam feature is mandatory; the observable issue is dependence on the player's separately installed developer tools and browser.

## High-priority correctness risks

### H1 — Furniture can be placed directly onto a named NPC

Evidence: `src/engine.mjs:225–251`. Placement protects furniture overlap, map boundaries and several keeper entry positions. It does not consider visible NPCs or animals.

Reproduced with an unmodified `newGame()`: `canPlace(s,'lobby','armchair',22.5,7.5)` returns success. After giving one owned armchair and placing it there, `canStand('lobby',s.layouts,23,7.3)` is false at Clara's content position. Existing tests protect the player spawn, not NPC occupancy. New moving actors must either prevent the placement or recover/replan onto valid floor immediately; they must not remain embedded or walk through the object.

### H2 — Imported player facing is not validated

Evidence: `validateSave()` checks finite `player.x/y` but has no direction enumeration. Direct tests accepted `player.direction = 'garbage'` and `player.direction = null`. `updatePlayer()` constructs `/assets/player/<direction>-<frame>.png`, so such an accepted import leads to missing player artwork.

Required correction: reject or deliberately migrate values outside `north/south/east/west`. Add import tests and a browser assertion that the visible player image remains valid after import. Future NPC/dog serialized state needs equivalent validation for direction, action, frame, map, coordinates and bounded path data.

### H3 — Renderer redraws will erase motion unless actor state is separated

Evidence: `rerender()` rebuilds the world after successful actions. `renderWorld()` clears all actor positions. New animations cannot use DOM nodes alone as authoritative state. A save, pet interaction, letter action, furniture placement or purchase must not return every character to its content anchor or reset the breathing cycle.

Required correction: keep actor state outside reconstructed DOM, update actor elements by identity, and resynchronize safely after layout mutations. When the player approaches a moving conversation target, reserve that actor or continuously track its actual destination; do not run toward a coordinate captured before the target moved.

### H4 — A live asset refresh is not an atomic content upgrade

Evidence: `sw.js` fetches network-first and updates individual cache entries; `app.mjs:450–459` preloads all manifest images, resolves image errors rather than failing the loading stage, and fills an explicit cache name separately. Missing-image preload does not prevent the game opening. Simultaneous script, atlas, footprint and save migrations could produce a mixed-version session.

Required correction: define a content revision and compatibility policy for large art/runtime updates. Validate required sprite/action/frame coverage, surface image failures, and test both online upgrade and already-cached offline startup. Passing a cache-item-count threshold does not establish that every required new animation frame is present.

## Medium-priority risks and limitations

- **Pause policy needs to be explicit.** `frame()` freezes simulation while a panel, arrangement, explicit pause or hidden document is active. CSS breathing/fire animation continues independently. That can be appropriate for ambient breathing, but should be intentional and tested. Reduced motion currently disables only those CSS effects. New NPC/dog locomotion must share the simulation gate while ambient sleep uses an agreed policy.
- **Unfocused visible windows still simulate.** `blur` clears keys and path and saves, but does not pause the clock; only hidden documents are gated. A managed desktop release needs a deliberate focus-loss policy and tests for alt-tab, minimize and a suspend/resume interval.
- **Read-only snapshots do not expose animal positions or animation.** `window.hotel.snapshot()` returns economy state and the keeper, not the previous DOM-only dog position or bear phase. Existing browser assertions cannot prove the requested animation without an actor diagnostic view or inspecting actual image source and rendered positions.
- **Saved layouts survive content changes.** `validateSave()` overlays saved layouts on fresh defaults. If new art changes object dimensions, previously legal placements may intersect; only the keeper's current floor is repaired. Define migration for changed footprints before treating asset replacement as harmless.
- **Not all entry paths use safe placement.** `nextDay()` sets `(18,13)` directly while other transitions use `safePlayer()`. Existing placement guards protect that point in normal play, but importing otherwise valid layouts can change the premise. Validate all transitions using a single entry policy.
- **Paths and NPC schedules are not durable save data.** The old save format has no actor runtime. Decide which parts of motion are transient and which must persist; do not call rerender persistence a full save/reload guarantee.
- **Release server lifecycle is detached.** The previous launcher leaves a background server and does not own the browser window or resolve a port collision with another process. Closing the browser is not equivalent to terminating the application.
- **No observed desktop/Steam-specific verification.** There are no clean-machine install, launch/quit/relaunch, controller, Steam overlay, cloud conflict, depot integrity or offline-client tests. Some may be outside the initial release design, but they cannot be implied by browser checks.

## What the 142 tests actually cover

The 27 baseline rules and 115 literary tests passed on this audit run. Coverage includes transactions, room assignment, kitchen consumption, furniture stock and collision, map entry, A*, bridge walkability, narrative branches, specific letters, recipes, provenance, language checks and several malformed imports.

The animal test at `tests/systems.test.mjs:44` checks toggling and consumption. The browser checks movement of the **keeper**, reading pause and furniture reload. They do not verify NPC motion, dog obstacle avoidance, actual animal pose sequences, synchronized four-direction assets, motion pause semantics, actor reservation or no-reset behavior. Do not increase the displayed check count by relabeling those tests as animation coverage.

## Executable acceptance matrix for the next revision

| Area | Required observation | Failure condition |
|---|---|---|
| NPC independence | In a normal operating minute, named visitors take legal local paths and show direction-appropriate walk frames | Fixed points only, synchronized identical oscillation, or sliding a single static pose |
| Staff limits | Reception/cooking staff stay within a plausible work radius and can be spoken to | Staff wander through the service counter or abandon their work point indiscriminately |
| Reservation | Click a moving NPC, approach, open the right conversation, close it, and observe movement resume | Chasing an obsolete point, dialogue with the wrong person, or permanent frozen target |
| Furniture mutation | Move an obstacle into a pending route; inspect every substep and destination | Actor penetrates the obstacle, remains permanently embedded, or jumps without a recovery policy |
| Dog following | Walk around a sofa, along a boundary, and across the bridge; dog uses valid floor and stops near the keeper | Constant coordinate offset, water crossing without a path, or teleporting each frame |
| Dog idle | Stop following in the lobby and observe idle/sniff/walk behavior separately from the keeper | Merely toggling a flag while leaving a frozen image |
| Bear | Verify sleeping art and several breathing phases over time, including redraw and reduced-motion behavior | Standing art stretched vertically, resetting every HUD action, or distortion of baked surroundings |
| Pauses | Compare positions, frame phase, path and idle timers through reading, building, explicit pause and hidden document | World locomotion advances behind paused interfaces |
| Large delta | Simulate or resume after a long delay and inspect all path samples | Tunneling through furniture or a long catch-up teleport |
| Rerender | Purchase, feed, save and redraw while actors are mid-route | All actors return to authored anchors |
| Map transition | Leave and return to a region; verify defined position policy and no cross-map trail | Connecting a route through unrelated maps or illegal entry floor |
| Persistence | Import old and new saves, including invalid facing/path data, then relaunch | Accepted corruption produces missing images, inaccessible actors or lost narrative progress |
| Desktop package | On a clean supported Windows machine, launch, play, save, quit and relaunch without system Node/browser setup | Requiring developer tools, leaked helper processes or inaccessible saves |

## Authorized actor-module checkpoint

After the baseline, the parent authorized this reviewer to add only `src/actors.mjs` and `tests/actors.test.mjs`. The module is runtime navigation state, not artwork or a replacement for the economy. **24 new actor tests pass.** These include cached NPC and dog reentry overlap, continuous off-grid navigation after furniture changes, and routing around a reserved person. App integration is reviewed separately in `actors-integration-review.md`; visual frame review remains pending.

API:

```js
const director = new ActorDirector({random: seededRandom});
director.sync({place, layouts, characters, player, dogFollowing});
const view = director.update(dt, {paused, motionOff, player});
// view: {place, actors, npcs, dog}; each actor has x/y/direction/frame/moving.
director.reserve(characterId); // before approaching a conversation target
director.release(characterId); // when that interaction finishes
director.cancelPath(characterId);
director.get(characterId);     // defensive view
director.reset();              // new game/import reset, when desired
```

`sync()` preserves per-place, per-id NPC positions across rerenders. Changing maps cancels old paths. A following dog enters the new map near the keeper on valid floor and starts a fresh trail. Layout edits that make an existing position invalid recover it to nearby valid floor. Movement is checked in 1/60-second substeps; a single large update is capped at 0.25 seconds. `paused` freezes movement, idle timers and animation phase. `motionOff` stops NPC/idle-dog wandering and all frame cycling; an explicitly following dog still navigates so the gameplay instruction remains usable.

The module exposes only a runtime four-direction, four-frame index. The caller must supply actual matching animation artwork, apply stable element identities and decide full-save persistence. This module does not serialize actor positions or make a Steam package. Those limitations are intentional and must not be described as completed features.
