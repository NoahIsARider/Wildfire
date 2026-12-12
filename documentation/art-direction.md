# Approved direction after user feedback

Warm New England autumn, sage green and warm ivory interface, restrained brass and walnut, domestic objects with a history. The user's attached reference is the atmosphere anchor, not an asset to trace or import wholesale.

Characters: small western 16-bit farm-simulation sprites, single dark pixel eyes, no white eye highlights or anime facial features. Distinguish adults through posture, clothes, hats and color. The second-generation player uses four directions with four frames each. Named characters use individually replaceable static poses and schedule changes; they do not yet have full walking cycles.

Interface: thin image-authored frames instead of heavy carved leather and aged parchment. Show current occupancy, expected room receipts and prepared portions together. Present the next actionable guest arrival or letter in an event card. The hotbar uses numbered item slots with actual stack counts. Serif type is retained for narrative titles; operational text uses a readable sans serif.

Scenery: separately authored ground, wallpaper, walls, furniture, trees, terrain edges, buildings and props. No complete concept image is referenced by the playable renderer. Room layouts are player-editable. The mountain and forest regions use the same tile/instance architecture, not new static backgrounds.

The extraction script only crops artist-authored bitmap output. It does not draw, paint, generate textures, recolor pixels or assemble a final scene screenshot. The map renderer positions these cropped images at runtime. UI frames use nine-slicing to avoid distorting their corner and border thickness.

Built-in imagegen was used. Raw sheets are in `art-source/`, extracted files in `assets/`, and source/cell metadata in `assets/manifest.json`. Early whole-scene concepts remain in `documentation/concepts/` as production history and visual reference only.

Remaining art work before a commercial release: native-resolution manual cleanup of AI-generated clusters and alpha noise, additional animation poses, more distinct room themes, a deeper environmental lighting pass and complete seasonal variants.

The literary expansion adds 32 independent buildings, 32 objects, 32 adult sprites and 16 terrain textures. Original English text appears in a viewport-sized reading panel so small windows do not shrink the prose with the map. Dry and tropical regions use restrained rocks or shrubs; snowy regions use winter firs.
