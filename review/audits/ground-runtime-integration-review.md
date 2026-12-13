# Independent ground integration systems review

## Final v4e threshold-only follow-up

The final garden HOME threshold continuity adjustment was retested without widening the review scope. The full suite remains **235 / 235 pass**. All **70** actual DOM ground-boundary cases pass with zero water overlaps or runtime errors, and all **93,275** navigation samples plus water cells remain unchanged.

The rebuilt v4e executable again passed **21 / 21** native checks, including **2137 / 2137** decoded rasters, both local handwriting weights, real save/restart/backup and error-preservation behavior. The refreshed `review/desktop-review.json` supersedes the v4d package hashes below:

```text
Wildfire.exe  625cf4312bac5cef067895539581737fc41d5adce55cdd111b7b5323cd3b4c48
app.asar      a4a65a39abcbdd6df8d42f08cd0ee7dcbe2a51759e6f76e3c349eafeceb199e3
```

## Final v4d systems retest

**The two reproduced path-planning failures are closed.** The railway approach now selects reachable floor on the original bank, and garden targets are unique. The five targeted ground tests pass, including a new check that the complete rotated image bounds of every trail/detail patch remain outside logical water cells across all 35 outdoor maps. The full suite is now **235 / 235 pass**.

The final collision comparison remains unchanged: **35 maps × 2665 half-tile samples**, plus all water cells, match the pre-revision baseline.

An additional browser audit, `scripts/review-ground-safety.mjs`, independently reads actual `getBoundingClientRect()` values, reverses the viewport/camera transforms, then compares each complete ground-image rectangle with the authoritative water grid. All **35 maps at both 1600 × 1000 and 900 × 600** pass: 70 scenes, no overlaps, no runtime errors. Every inspected ground surface and decal already uses a decoded session-local raster on first visit. This check consumes actual DOM geometry rather than calling the implementation's own land-clearance helper. Evidence: `ground-dom-safety.json`.

The interface behavior checks remain **19 / 19 pass**. Startup failure/retry regression remains **12 / 12 pass** for a missing UI paper. The same regression was separately run with the first request for `assets/v3/ground-v4/winter-snow.png` blocked: **12 / 12 pass**. Game input, complete state, actors and clock remain frozen; keyboard retry recovers and no waiting-time simulation burst is applied. Evidence: `startup-ground-gate-regression.json`.

The top/bottom pond lip has now been implemented. Its artistic finish is left to the separate visual reviewer; these systems checks do not establish beauty or commercial-release quality.

The final rebuilt Windows candidate independently passed **21 / 21** actual-executable checks, including **2137 / 2137** decoded manifest rasters and both locally served handwritten font weights. There were zero renderer runtime errors. Native saves, normal close/restart, backup recovery, unreadable-save preservation, failure reporting and protocol isolation all passed again. `review/desktop-review.json` identifies this exact candidate:

```text
Wildfire.exe  a0347c4d3946d43b978615eaa5225510a19eac631fa7932a344012e40efa7fd6
app.asar      7695984f8bde3a185557e134e4d9435d13cfbf9b7aa3759e793fd43609b15a4e
```

## Historical initial-integration findings

The initial `ground-v4` checkpoint below required changes. Its two path counterexamples are preserved as history and superseded by the v4d results above.

Executed results:

- `node scripts/review-ground-collision.mjs`: all **35 outdoor maps × 2665 half-tile samples** and all logical water cells exactly match the pre-revision baseline. The raster ground has not changed collision or granted water crossings.
- `pnpm test`: **230 / 230 pass** before the targeted ground tests were added.
- `node scripts/review-ground.mjs`: all five places — university, Caribbean, mountains, railway and garden — rendered at 1600 × 1000 and 900 × 600 without resource/runtime errors. They use larger AI raster materials rather than the old microtile image grid. This is loading/render evidence, not visual acceptance.
- New `tests/ground.test.mjs`: two invariant checks pass across all 35 maps; two counterexamples fail honestly and require the fixes below. The invariant checks verify that planning does not mutate layouts or navigation, every emitted route follows contiguous legal half-tile floor, and its endpoint remains within interaction distance of its actual target.

## P2: a reachable bridge approach is omitted

In a fresh railway state, `groundPlan` emits only `entrance` and `composed-work`. It does not emit `railbridge`, although the bridge is included in the target candidates and the actual production `findInteractionPath` can reach the bridge interaction from the original bank.

The unrestricted `nearestFloor` chooses a closer legal point across the river. `findPath` then cannot reach that point before bridge repair, so the target is silently skipped. Choose an approach in the entry's reachable component and within the target's interaction range. Do not repair the bridge, alter water collision or omit the regression to make the check pass.

## P2: repeated garden destinations

The garden lists `herb1`, `herb2` and `herb3` in both the general gather-target pass and the garden-specific pass. Its plan contains eight path records for five distinct targets. Decal stamping currently deduplicates some visual output, so this is not a claim that three duplicate paths are visibly painted; it is duplicate planning and obscures coverage. Each actual target should have one path record.

## Visual shoreline observation

Direct inspection of the new garden screenshot shows a rectangular blue pond cutout with no top/bottom illustrated lip. The initial renderer enumerates only left/right terrain transitions. Logical water cells are correct, but the complete visible pond perimeter needs visual review and suitable raster transitions. This observation is separate from the passing collision comparison.

The parent agent owns ground implementation fixes and further visual refinement. This reviewer did not change `ground.mjs`, the renderer or physics during this checkpoint. Re-run the targeted tests and capture the final version before closing these findings.
