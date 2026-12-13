# Independent ground source review

Current status: **v4e is accepted for this bounded ground-art iteration**. See the final revision review below. Earlier sections preserve rejected states and source concerns; they are not the current verdict. This is not a whole-game commercial art approval.

The nine source textures listed in `.tmp/ground-v4-jobs.json` were viewed individually at their original raster resolution. The four-strip shoreline source was also viewed directly. This review does not certify seamless repetition, final displayed scale, path composition, water collision or a paid release. No runtime or source artwork was changed by this reviewer.

## Source findings

- Olive grass has recognizable blade clusters, bare patches and broad mossy variation. Forest loam has legible leaves, twigs and irregular moss islands. Both address the previous failure of undifferentiated paper-like grain.
- Old cobble shows approximately eight to ten stones across the image. A 256-world-pixel repeat gives roughly 25–32-pixel stones against a 140-pixel adult, a plausible courtyard scale. Its diagonal row rhythm must still be checked in the hotel's projection.
- Terracotta shows about five bricks across, despite the generation brief asking for twelve. A 350-pixel repeat would make bricks about 70 world pixels wide. Use a repeat around 128–160 pixels for ordinary bricks, or deliberately treat these as large clay paving slabs. Do not accept an implausible scale because the prompt requested something different.
- Weathered clay, coastal sand, asphalt and quiet water are recognizable. Snow has quiet lavender drifts rather than black tile joints. These are improvements in material semantics, not proof of successful scene composition.
- Forest loam's distinctive diagonal moss islands, the clay's diagonal wear and the sand's wave bands may expose repetition. Inspect at least two adjacent repeats at actual game size; a good isolated square can still tile conspicuously.
- The four-strip shore atlas has conspicuous red/yellow speckles and colored edge contamination around all four strips in the original image. Its alpha minimum being zero does not establish clean edges. It is **not approved** until the actual 15–18 by 320-world-pixel display is inspected over both land and water. If bright artifacts remain visible, regenerate the art rather than erase pixels with an alpha threshold.
- The original `ground-details-v4` decal atlas is **not reviewed or approved**. The root agent has already identified its translucent matte and requested an AI-generated replacement.

## Scene acceptance still required

Review actual university, coast, railway, mountain and garden screenshots, including a 900-pixel viewport. Ground must distinguish a quiet traversable route from busier edge vegetation. Paths must connect real entrances, bridge landings and exits; repeated decorative crosses do not establish purposeful layout. Shoreline silhouettes must remain consistent with authoritative water collision. Reject black tile grids, uniform wallpaper-like detail density, visible rectangular decal mattes, repeated identical footprint stamps and off-palette edge pixels.

## Professional visual references inspected

These are research evidence only, not production artwork:

- [Eastward official forest screenshot](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/977880/ss_b3512f7576dbdd1e35dd3fb27a04f29174efb00d.1920x1080.jpg): broad quiet ground colors with grass at boundaries, localized patches and an understandable central route.
- [Travellers Rest official courtyard screenshot](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1139980/ss_bc89e86af82c659884c0b1e85a2760c8a334724d.1920x1080.jpg): purposeful grass, dirt road and irregular stone courtyard areas, paths connected to doors, and broken vegetation edges.
- [A Guidebook of Babel official machinery-room screenshot](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1467920/ss_3f1d7b20597e608191747fd976d7087a8d791a11.1920x1080.jpg): restrained large floor joints and limited scratches leave characters and interactions readable. This is an interior reference and does not establish an outdoor terrain solution.

The earlier `review/proportions` screenshots dated 2026-12-12 show the old ground. They cannot be reused as acceptance evidence for this new source batch. There was no garden image in that older proportions directory.

## Actual first integration review

All ten new files in `review/ground-v4`, comprising university, Caribbean, mountains, railway and garden at 1600 and 900 pixels, were viewed individually. **Changes are required; the five scenes do not collectively pass visual acceptance.** The functional report is separate evidence.

Resolved findings:

- Materials are now identifiable, and the former black 50-pixel terrain grid is absent from the inspected scenes.
- Water has coherent wave structure rather than repeated square panels.
- No red/yellow shore speckles are visible at the actual displayed scale. A further RGBA inspection found that the source shore atlas's conspicuous red/yellow RGB samples have alpha no higher than 4/255. The earlier raw-preview suspicion is therefore closed for these displayed scenes; it does not justify unnecessary image regeneration.
- The tiny cottage exit has been replaced by a legible human-scale signpost.

Outstanding scene findings:

1. **University: changes required.** Strong cobble pattern covers the entire background, including the area behind the building and trees, so the scene reads as stone wallpaper. At 900 pixels it competes with people. Restrict courtyard paving to a purposeful forecourt/route and use quieter surrounding ground. The bright green moss of the narrow worn-stone route also competes with the building and characters.
2. **Caribbean: changes required.** The sand and water are materially better, but the continuous pale footprint patches resemble a snow strip or pale stepping stones. Identical footprint blocks repeat through a sharp turn. Use a lower-contrast warm compacted-sand route and a sparse, directionally coherent foot trail rather than making every path segment a large footmark patch.
3. **Mountains: changes required.** Quiet snow and legible riverbanks are substantial improvements. The broad repeated footprint patches make the route resemble embossed pavement, however. A quieter compacted route with fewer paired impressions would communicate actual walking better. Short isolated footprint stamps beside the right bench also expose the atlas.
4. **Railway: acceptable progress for this ground iteration, with remaining polish.** Forest earth, track and water remain distinguishable at both viewports. Repeated bright dirt patches are still evident, and the place label is difficult to read over the dark textured ground. This is not a commercial scene approval.
5. **Garden: changes required.** The pond is a rectangular blue cutout with untreated hard upper and lower edges. Add a complete coherent bank or a deliberate stone-lined formal pond on all four sides, including corners; runtime rotation of existing AI rasters is sufficient if their shapes join cleanly. The home sign and main route do not visually connect. Several large round dead ends expose repeated path stamps; make the entrance, seating and herb beds explain the route hierarchy.

The cleaned decal atlas was also viewed. Its snow and sand patches include conspicuous pale solid material under their impressions; the snowy appearance of the sandy route is therefore a real palette/repetition issue, not merely a missing-image or loading artifact. No source art or runtime was modified in this review.

## Revised integration review: v4d

All ten uniquely named files in `review/ground-v4d` were viewed individually. **The ground improvement is acceptable for this iteration.** This is a bounded visual review of five sampled scenes at two viewport sizes, not approval of all destinations, gameplay correctness or Steam commercial art quality.

The former blocking findings are substantially resolved:

- University paving now belongs to its forecourt; quieter grass surrounds the building. The full-screen cobble wallpaper and continuous bright moss path are gone.
- Caribbean paths remain warm and subdued against recognizable sand; repeated white footmark blocks no longer resemble snow.
- Mountains retain quiet snow variation without the embossed footprint road. The v4c pale path strip overlapping the right riverbank's water is absent from both v4d images; the blue channel reads consistently as water again.
- Railway soil, sleepers, rail and water remain distinct; quieter dirt routes no longer read as bright repeated gravel stamps.
- Garden has illustrated edges on all four sides of its pool. The rectangular layout can read as a small formal garden pool rather than an untreated missing tile. Path contrast is reduced, and the route still identifies seating and herb beds.
- Place labels now have their illustrated paper substrate and remain readable at both viewports.

One nonblocking local polish issue remains: the garden HOME sign's foot is separated from the upper route by about 40–50 screenshot pixels at 1600, or roughly 25 at 900. Do not claim literal visual connection is complete. The source condition draws an entry threshold only when its distance exceeds 45 world pixels, while this sign's nearest usable floor is closer than that. A shorter, land-validated threshold segment could close the visual gap without moving the sign or changing collision.

Paving-to-grass boundaries, the straight constrained river layout and recognizable large-scale texture repetition remain possible future art polish. They do not recreate the rejected black grids, missing material structure, white stamped sand roads or misleading snow-over-water strip in these v4d samples. No runtime or artwork was changed by this reviewer.

## Final local revision: v4e

The current evidence is `review/ground-v4e`; v4d is historical. The reviewer directly viewed `garden-1600.png` and `garden-900.png` from v4e, both captured on 2026-12-13 at 10:04:09 local time. A short subdued threshold now visibly continues from the upper route toward the HOME sign. The last garden continuity item is **closed** at both viewports. The source now uses `distance > 5` and applies the same whole-patch land check to threshold decals. This check does not replace the independent systems audit of land/water coverage.

The root agent reports that the remaining v4e scenes differ only through the same short-threshold rule; this reviewer did not re-open their other eight files. Their preceding complete ten-image visual review is the v4d review above. The accepted scope remains the new ground treatment and the specific corrections in the five sampled environments, not every scene or the whole game.

Source checkpoint inspected: `src/ground.mjs`, 10,543 bytes, last modified 2026-12-13 at 10:03:55 local time, SHA-256 `B36C6880BE182C65312F065BA43A25329AC84802C5C5114F5A24B403D287408D`.

**Final verdict for this iteration: no remaining visual blocker in the inspected ground changes.** The noted possible future polish remains nonblocking. The reviewer changed this report only, and did not modify runtime or art files.
