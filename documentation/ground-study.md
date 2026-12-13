# Outdoor ground production study

This revision responds to the player's rejection of featureless outdoor floors. The previous 50-world-pixel repeats compressed the source artwork into fine noise and repeated dark tile edges. Successful decoding did not constitute visual acceptance.

The independent visual reviewer actually inspected these official Steam screenshots:

- [Eastward forest](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/977880/ss_b3512f7576dbdd1e35dd3fb27a04f29174efb00d.1920x1080.jpg): quiet broad ground tones, readable passages, denser vegetation at the margins.
- [Travellers Rest courtyard](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1139980/ss_bc89e86af82c659884c0b1e85a2760c8a334724d.1920x1080.jpg): distinct grass, worn tracks and paving with different spatial purposes.
- [A Guidebook of Babel machinery room](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1467920/ss_3f1d7b20597e608191747fd976d7087a8d791a11.1920x1080.jpg): legible large joints and selective scuffs, leaving people clear against the floor.

These images are research references only. No artwork from those games is included in Wildfire.

The production assets are nine separate AI-generated opaque ground materials, one railway track texture, four transparent bank lips and sixteen transparent path/detail crops. A separately generated HOME sign replaces the misleading miniature cottage used for returning home. Sources and exact crop rectangles remain in the asset manifest and art-source directory. Rendering positions, rotates and repeats the original rasters; it does not paint textures, generate noise, draw a coastline or replace illustration with SVG/canvas/CSS art.

Material repeats use world coordinates across multiple logical cells, so a water ripple or paving stone is not restarted every 50 pixels. Paths connect actual entrance approaches, work areas, bridges and garden features using the same reachable floor graph as the keeper. They are visual wear, not a new collision system. Shore lips remain within 7.5 world pixels of the authoritative cell boundary. Furniture, buildings, people and animals remain independent of the ground.

The first decal atlas retained a translucent white haze and was sent back to AI editing rather than being cleaned with code. The discarded version is not the runtime decal source. Source inspections and actual scene reviews remain separate stages; repeat seams, scale, distracting accents and identical path stamps must be judged in the running game at both large and smaller windows.

Review evidence lives under `review/ground-v4/` and `review/audits/`. Passing automated loading or collision checks is not a claim of commercial artistic quality or Steam readiness.
