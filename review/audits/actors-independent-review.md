# Independent actor-director review

Reviewer: asset-plan agent; 2026-12-12. Reviewed `src/actors.mjs` and the actor test suite independently of its author. No actor or application source was changed by this reviewer.

## P1 findings discovered and rechecked

### Returning cached actors could overlap and deadlock

Original reproduction used an empty lobby and player at (25,16): synchronize alpha at (10,10); remove alpha and synchronize beta at (10,10); synchronize both. Both cached actors were restored to the same legal static floor point. Every attempted substep was rejected by the other actor's occupancy radius, so after 1,200 updates at 1/60 second their separation remained exactly zero. Checking only `canStand` did not detect this.

The systems author changed synchronization to retain already visible actors first and give returning cached actors a safe unoccupied entry. The exact independent reproduction now ends with separation **3.0533025153** after 20 seconds. Finding closed for the director layer; retain the regression and verify staged guest arrivals in the application.

### A legal continuous position could round into a newly blocked navigation cell

Production-API reproduction: instantiate with `random:()=>0`; synchronize an idle dog at anchor (10,10), empty lobby, player at (9,7). Update until the dog naturally reaches x=10.1866667, y=10. Add an oil lamp at x=9.3,y=10.1 and enable following. The dog's actual position remains legal, but its rounded half-grid start (10,10) is blocked. The original planner repeatedly selected a segment cutting the lamp's corner. After 20 seconds the dog had stopped approximately **2.9928845646** units from the keeper, despite an available route around the lamp.

The systems author added continuously checked connections to legal nearby lattice points, actor-aware routing and reachable following targets. The original independent reproduction now ends **1.4928868380** units from the keeper. Finding closed for this tested case. The acceptance test must assert resumed approach, not merely that the actor never enters blocked floor.

## Scope checked

- Independent positions, map caching, direction/frame selection, conversation reservations and releases.
- Static furniture collision checked on bounded movement substeps; invalid/large delta-time handling.
- Dog following, idle movement, safe map entry and changed furniture.
- Pausing freezes movement; reduced motion holds frames and stops ambient NPC wandering while retaining necessary dog navigation.
- Defensive snapshots prevent external mutation of cached paths.

## Remaining integration gates

The director is presentation simulation, not proof of integrated game behavior. The application must synchronize current entities, update their transforms and use their actual positions for interaction. Pending conversation approaches must reserve/release the correct target, including cancellation, target removal, map change and dialog close.

Player movement must intentionally account for visible actors if two-way collision is required. The earlier application movement loop consulted only static `canStand`; NPC avoidance of the player does not itself stop the player walking through an NPC. Verify the final integrated loop rather than assuming this is supplied by the director.

Test narrow-door congestion, an obstruction inserted while following, return from travel, a disappearing conditional witness, an actor with no remaining legal floor, a restored floor after that failure, and pause/unpause during a reserved approach in actual composed maps. Any supported stuck-recovery policy must be documented; newly generated animation does not repair navigation.

Commercial quality and the approved visual direction remain outside this algorithm-level pass. Real frame alignment, opaque-sheet rejection, fixed feet, interaction readability and animation playback still require visual review of the running game.
