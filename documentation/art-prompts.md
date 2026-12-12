# Production prompt set

Tool: built-in `image_gen.imagegen`, not the API/CLI fallback. All final game artwork was copied into the workspace. Transparent sheets preserve their alpha. Extraction is crop-only. The following records retain the production specifications for reproducible replacement; raw outputs are also kept.

## tiles.png

Production texture atlas, exactly 4 × 4 cells, no gaps, no text. Warm top-down New England pixel art. Row 1 honey oak floorboards, walnut floorboards, kitchen stone tiles, burgundy carpet. Row 2 sage wallpaper and wainscot, cream wallpaper and wainscot, fieldstone wall, mahogany panels. Row 3 autumn grass, ochre gravel, pale blue snow, teal water. Row 4 moss forest floor, red brick, cedar deck, vertical railway track. Filled square cells, no props.

## furniture.png

True transparent background, exactly 4 × 4 separated full objects, equal cells, generous padding. Same straight top-down three-quarter RPG view, no diamond isometric perspective, warm muted autumn hotel pixel art. Row 1 reception counter, stone fireplace, autumn window with green curtains, bookcase. Row 2 green sofa, burgundy armchair, wooden bed, wooden door. Row 3 dining table, cast iron range, green pantry, potted fern. Row 4 Persian rug, braided rug, writing desk, stairs. No scenery, floors, labels or grids.

## outdoors.png

Transparent 4 × 4 atlas of isolated modular environment objects, matching detailed overhead pixel art. Row 1 orange maple, cedar, snowy fir, golden birch. Row 2 hedge, berry bush, mushrooms, herb bed. Row 3 bench, railway signal, horizontal timber bridge, boulder. Row 4 stone arch, old station facade, snowy lodge facade, fence. No ground, typography or cell borders.

## items.png

True-alpha 4 × 4 item sheet, warm detailed autumn hotel pixels, sixteen centered isolated objects. Row 1 teacup, leather journal, brass key, sealed letter. Row 2 apple, soup pot, rocking chair, brass lamp. Row 3 framed mountain photograph, green herbs, cedar timber, tan dog. Row 4 gentle brown bear, maple leaf, vintage suitcase, vinyl record. No background, grid or labels.

## details.png

Transparent 4 × 4 production modular prop sheet, generous padding, matching warm top-down 2D pixel art. Row 1 coffee table and tea set, stool, framed pastoral painting, grandfather clock. Row 2 flowers, luggage, wooden key rack, oil lamp. Row 3 breakfast setting, wall sconce, plant stand, umbrella stand. Row 4 dining chair, upright piano, book on side table, upholstered window bench. No floor, scene or typography.

## npcs.png · revised after user feedback

Replacement production character sprites for an original western cozy farming and hotel simulation, like the small understated 16-bit pixel people in Stardew Valley; absolutely not anime portraits or large-eyed chibi. Strict low-resolution pixel-art look, each sprite looks authored at 24 × 40 logical pixels and enlarged with nearest neighbor. Each eye is one dark pixel, no eye whites, lashes, shine or sparkle. Modest adult head and body proportions. Exact 4 × 4 transparent atlas with full-body adults. Receptionist, older reader, cook, quiet traveler, Black woman writer, Asian carpenter, botanist, conductor, older lodgekeeper, Latino musician, South Asian postmistress, Black orchard keeper, and four distinct adult travelers. Earthy desaturated clothes, hard pixel edges, readable silhouettes, no text, ground, grids or 3D shading.

## player.png · revised after user feedback

Replacement western 16-bit hotelkeeper walking sheet. Small understated pixel person, single dark pixel eyes, no white highlights, no anime, no chibi or portrait detail. Dark brown hair, mustard work shirt, olive waistcoat, blue trousers, brown boots. 4 × 4 transparent regular atlas: south, west, east, north rows, four walking frames in each row. Identical scale, centered body and foot baseline, clear padding. Simplified adult body, muted palette and sharp pixel clusters. No text, ground or scenery.

## ui-kit.png · revised after user feedback

Production raster kit for a refined cozy hotel management game, modern information clarity with warm tactile pixels. Transparent regular 4 × 4 panel atlas. Blank panels only, no text or icons. Sharp pixel edges, restrained frames, very subtle texture. No ornate carving, Victorian decoration, baroque gold, distressed parchment, stains or scrolls. Sage/forest green, warm ivory, honey oak and walnut. Row 1 green panel, ivory panel, gold selection, ivory inventory slot. Row 2 green button, sage button, walnut toolbar, cream notification. Row 3 dark slot, selected slot, cream tab, green tab. Row 4 cream event card with sage side stripe, cream status panel, green header, sage card. Independently extractable image frames, not a screenshot. Actual generated row bounds are explicitly retained in the extraction script.

## tiles-edges.png

Modular terrain edge atlas, exactly 4 × 4 filled square cells with no padding or text. Direct overhead detailed pixel textures. Row 1 snowy river left, right, top and bottom banks. Row 2 autumn grass river left, right, top and bottom banks. Row 3 vertical and horizontal snow footprints, vertical and horizontal gravel footpaths in grass. Row 4 moss forest left and right riverbanks, winding gravel path, moss forest floor with golden leaves and small rocks. Irregular natural boundaries, deep teal water, pale snow, moss grass, coherent pixel scale. No buildings, trees or full scenes.

## Literary expansion atlases

Built-in imagegen produced six additional atlases. These are independently cropped art assets, not final scene images. The specifications below record production requirements; raw output and cell order are retained in art-source and scripts/prepare_literary_art.py.

- literary-buildings-a.png: transparent 4×4 overhead western pixel buildings for Austria, Maine, a writer’s town, cider orchard, bell town, western road, garden valley, ranch, harbor, estate, motor motel, desert bookshop, concrete garage, road diner, university and wilderness station.
- literary-buildings-b.png: transparent 4×4 buildings for a mill town, Paris, English country cottage, manor, Alpine sanatorium, Venice, Scottish island, Caribbean harbor, Spanish café, Manhattan, Newfoundland, Wyoming, abandoned service station, Central Europe, Lisbon and Suffolk.
- literary-terrain.png: 4×4 filled textures including sand, asphalt, wet stone, terracotta, meadow, lavender snow, flint, prairie, cobble, dusk lawn, shell sand, frost grass, slate, café floor, wildflowers and clay. No objects or labels.
- literary-keepsakes-a.png and literary-keepsakes-b.png: transparent 4×4 independent domestic objects, matching the building order. Bentwood chair, rocker, typewriter, cider barrel, bell, quilt, garden bench, carved rabbit, aquarium, green lamp, radio, lantern, clock, jukebox, desk, flask; shared writing table, Paris desk, matching chairs, gloves, recliner, notice case, lighthouse painting, rope, guitar, mittens, press, letterbox, stove, photograph and letter, loose-page desk, flint-and-thread case.
- literary-npcs.png: 4 columns × 8 rows of full-body adults with restrained western 16-bit proportions, small dark pixel eyes, no anime highlights, no scenery or typography. Different occupations, ages, clothes and postures; person-00 through person-31 follow region order.

Retain true alpha, generous padding, sharp clusters, consistent overhead perspective and muted colors. Extraction is crop-only; no production artwork is drawn in code.
