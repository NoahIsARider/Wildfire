# Actor integration review

Independent source review by the systems agent, 12 December 2026. Reviewed `src/app.mjs`, `src/actors.mjs`, the field-source handler in `src/engine.mjs`, and scene prop integration. This is a code review, not a substitute for a human visual or Windows executable test. Other agents exhausted their usage limits; their reviews are not recorded as passed.

## High priority findings

1. **Interrupted approaches still execute their callback.** The window `blur` handler clears `path` but leaves `pendingInteraction` and the reserved person intact. On return, `frame()` executes the callback when it sees an empty path. A long approach to an NPC therefore becomes a remote conversation after an ordinary window switch. An evidence panel can similarly open at a distance, although the engine correctly rejects recording that source while outside 3.4 units. Touch movement also leaves the old path, callback and reservation intact. Reproduce by clicking a distant person, switching windows before arrival, then returning. Use a single cancellation helper that clears the path, callback and reservation; call it on blur, manual touch movement, new navigation and arrangement. Recheck target presence/proximity before opening a person or source.

2. **Removed runtime actors can retain interactive DOM.** `ActorDirector.update()` can remove an actor when a layout edit leaves no legal floor, but `updateActors()` only updates actors present in its snapshot. It does not hide missing elements or remove their previous `actorPositions`. The renderer also creates the dog button whenever the map/following flag permits, regardless of whether `director.get('dog')` exists. Hide or remove nodes not present in the current snapshot, and rebuild the position lookup from that snapshot. This is primarily a fully obstructed-layout recovery case; normal furniture edits already resync and NPC rendering skips missing positions.

## Medium priority findings

- Bear breathing continues while a modal or arrangement is open, whereas NPCs, dog and game time freeze. This may be an intentional ambient animation policy, but the acceptance plan currently says reading and arrangement freeze simulation. Document that breathing is ambient, or use the same frozen condition.
- Runtime NPC/dog positions survive same-session map revisits but are not in exported saves. Reloading restores their anchors. This is an explicit module limitation, not a claim of full position persistence.
- The keeper checks static collision only. NPCs and the dog avoid the keeper, but the keeper can walk directly through them. Decide whether this is intentional soft collision; do not claim symmetric character collision.

## Confirmed integration behavior

- Each frame reads independent actor coordinates, direction and four-frame index. Redraw calls `sync()` instead of recreating the director. New game and import explicitly reset it.
- Clicking a person reserves it before pathfinding, avoiding a moving conversation target. Keyboard movement and panel close release that reservation.
- NPC and dog navigation stop for modal, arrangement, explicit pause and hidden document. Reduced motion is passed through; the following dog remains functional with still frames.
- The renderer uses independent image paths for keeper, NPC, dog and sleeping bear; actual animation quality still requires raster and browser inspection.
- Evidence buttons resolve authored props and use the corresponding entry. The recording action checks the selected route and index; the engine checks physical source identity, route, index and proximity when a source ID is supplied.

## Verification status

This reviewer independently ran the complete suite outside the Windows sandbox: 185 tests passed, including 13 native save tests and 23 actor tests. A subsequent self-review found a related cached-dog overlap when a new resident arrives at the dog's saved location; the same safe reentry rule now applies to the dog. A new meaningful regression verifies separation and resumed movement, bringing the actor suite to 24 passing tests. These results do not certify Steam readiness. Findings above were sent to the parent before this report was written.

## Source follow-up

The parent subsequently added `cancelInteraction()` on blur, hidden-document transition, manual touch movement, arrangement and map change. `approach()` now checks the original place and final distance before calling back. `updateActors()` now hides missing person/dog nodes and deletes stale person positions. Independent rereading confirms both high-priority code defects above are addressed in the revised source. An actual focus-switch/touch browser regression run remains outstanding for this reviewer. The medium-priority policy points remain as stated. A scheduled person can still disappear during an approach and leave a story-only panel; rechecking `currentCharacters()` inside `openPerson()` would avoid that minor mismatch, while current panel actions already suppress conversation buttons for absent people.

The separate asset-plan reviewer later independently reran both original director counterexamples against the fixes: cached reentry separation reached 3.0533025153 units, and the dog following after the off-grid lamp edit reached a 1.4928868380-unit keeper gap. Those two independent regression checks passed. This does not imply independent approval of every integration path or symmetric keeper/NPC collision.
