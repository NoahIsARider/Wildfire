# Modular production architecture

The reference and first concept images establish color and atmosphere. They are not playable maps. Following the user's correction, all gameplay environments are assembled from independently addressable raster assets. The user's later request for modest western pixel people and a cleaner management interface superseded the first large-eyed character sheets and ornate UI.

The renderer uses ordinary image elements and repeating image textures as a bitmap compositor. It never draws game artwork using Canvas, SVG, gradients, geometric CSS illustrations, vector libraries or frontend icon components. Nine-sliced UI frames are sourced from AI-authored images; code positions their original frame pixels. Text, control semantics and placement outlines are interface behavior.

Maps use 50 display pixels per logical tile and a 32 × 20 layout. This is a display coordinate system, not a claim that every raw AI sprite is native 32 × 32 pixel art. AI output has variable pixel density. A future art pass can replace each cropped PNG with a manually authored sprite without changing its gameplay definition. Current raw atlases and extraction rectangles are retained.

Furniture definitions separate width, visual height, occupied floor depth, comfort, warmth, functionality, provenance and price. Instance position and identity live in the saved map. Rugs are floor-layer sprites. Pictures use the wall band. Other objects and actors are ordered by their floor baseline, so moving an object changes its depth ordering as well as collision. Architectural exits are fixed. Storage does not delete furniture: it transfers an instance back into owned stock.

Movement uses continuous frame updates; click navigation uses half-tile A*. Both consult the same terrain and object footprints. Object interaction chooses reachable candidates on the same half-tile lattice, which avoids rounding an otherwise valid bank position into water. Map entry searches for a clear position, so tables and garden benches cannot trap a newly arrived player.

The simulation is separate from the renderer and uses explicit transactions. Check-in reserves accommodation; overnight settlement earns the room fee. Food preparation consumes ingredients atomically; meal service consumes portions and pays once. Guest count limits daily meal sales. Travel validates route, delegation, fare and departure time. Community advances prevent one economic mistake from ending a save.

Content is original and deterministic. No runtime LLM or image generation service is needed. New recipes, characters and pieces of furniture are content entries; new maps use the same existing placement and interaction systems.

Saves include a format identifier, version, timestamp and world state. Import validates inventory, layouts, guest uniqueness, costs, memories, journal, progression, travel and settings before changing the current state. Local persistence retains the previous valid save as a backup. Exports are portable JSON. Static resources are cached for offline play after an initial complete load.

The literary expansion contains 33 bibliographic records and 34 authored routes. Facts, interpretation and original material are separate. Region metadata supplies explicit layouts, sprites, food and keepsakes. Stories supply three evidence records, seven task forms, two choices and two letters. Work validation is shared between live submission and imported saves. Reading, composition, allocations, consequences and object provenance persist; return-home settlement schedules correspondence and returning guests. No runtime LLM is involved.

This is a browser implementation, not a Godot export. The 34 routes are compact authored scenes. It does not claim native tilemap-editor support, full NPC walk cycles, full seasonal progression or a Steam release pipeline.
