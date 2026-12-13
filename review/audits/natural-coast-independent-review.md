# Independent natural-coast integration review

Scope: Maine, Cannery Harbor, the Scottish island, Caribbean fishing village, Newfoundland and Suffolk. The Venetian urban quay is a separate control case and deliberately retains its straight built edge.

## Finding and correction

The first curved implementation preserved interaction reachability but had a small art/collision boundary mismatch. A read-only comparison against the original tide PNG found seven source rows where the last legal keeper position fell on tide alpha ≥128. The sparse shore table could deviate toward the sea by up to 18.23 world pixels, exceeding its six-pixel foot inset. This was a narrow foam/tide-edge defect, not a claim that the player could traverse the open sea.

The parent corrected the collision sampling to use the per-source-row alpha boundary and a conservative three-row minimum. The independent pixel check was then repeated across **653 source rows** covering the playable vertical interval: **zero** last-legal-foot positions fall on tide alpha ≥128. The six-pixel foot inset remains. Three fixed probes independently sampled from the actual PNG now reject standing in all six places. The source-image SHA is recorded in the regression, so replacing the art requires deliberate resampling rather than silently keeping stale test coordinates.

Evidence: `tide-alpha-comparison.json`; the PNG was read only. No image was drawn, recolored, masked, resampled or edited by the verification script.

## Automated acceptance

`node --test tests/coast.test.mjs`: **4 / 4 pass**.

- Six natural coasts use the curved original raster, while Venice remains a separately blocked urban quay.
- Actual sampled tide pixels cannot be stood on; the sea side and foot clearance remain blocked.
- Every authored host/supporting actor is on legal floor. All source objects, working stations, door approaches and returns are reachable through production pathfinding. Old saves whose player was on newly classified water recover to legal floor. Coast vegetation roots remain inland.
- Entire directional path/threshold/footprint image bounds stay inland of the curved boundary; a pale path does not advertise a route through water.

`node scripts/review-coasts.mjs`: **all six places pass**.

Each place was loaded from a fresh fixture in the actual renderer. The shoreline uses decoded session-local blob assets whose SHA-256 exactly matches the original PNG. A held right-movement input was sampled twelve times while the keeper approached the sea; it advanced normally and stopped at the actual coast, with no sampled crossing. The keeper then completed an actual click, inland approach and source-recording transaction. Each map was captured at **1600 × 1000** and **900 × 600**, with visible host interaction and zero browser runtime errors.

Evidence and twelve captures: `review/natural-coasts/report.json` and `review/natural-coasts/<place>-<width>.png`.

## Visual sample

The reviewer directly opened `documentation/screenshots/caribbean.png`, `maine.png` and `island.png`. The curving surf, visible open sea and removal of the right-side tree wall make their coast legible as landscape rather than a rectangular water strip. The hut/inn, actors, furnishings and source objects retain readable scale and clear foreground lanes. The Caribbean's sparse shrubs distinguish it from the two wooded shores.

This is a targeted visual sample, not a claim that every pixel of all six compositions was artistically certified. Functional rendering coverage spans all six maps; the separate visual reviewer owns final scene beauty acceptance. The new curves intentionally change the six old coastline masks, so the former all-35-map unchanged-terrain baseline must not be quoted as current evidence for these six maps.
