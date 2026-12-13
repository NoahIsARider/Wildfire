# Independent asset baseline audit

2026-12-12; baseline before implementation of the newly approved hand-inked/pixel-grain, floating-UI visual direction. This document records observed deficiencies, not a rejection of later changes that have not yet been reviewed. Reviewer: asset-plan agent. No game code was changed for this audit.

## P0 / release blockers

1. **The approved full-screen art direction is not implemented in the inspected baseline.** The accepted image is a concept. src/app.mjs renderWorld uses an inset indoor floor at left250/top100 with 1250×800 bounds; index.html/styles.css define a permanent sidebar, top strips and task card. There is no evidence that current runtime composition matches the newly accepted reference. Required: an actual full-screen composed and reviewed scene; do not paste the concept as a background.
2. **No verified Steam desktop release pipeline was present.** package.json exposes a Node HTTP server/build and browser tests. It has no platform package target, Steam configuration or clean-machine launch evidence. A zip and a price objective do not establish store readiness.

## P1 / core production deficiencies

3. **NPCs are frozen poses in the baseline.** content declares 44 character records and four further named guest identities, but npcs contains16 single poses and literary-npcs32 single poses. app.mjs renders one portrait per actor. Only the keeper has16 direction/walk files. Required core appearance library:49 core human identities with16 initial authored walking frames each; secondary narrative people remain an additional task.
4. **Dog following bypasses physical navigation.** app.mjs updatePlayer sets dog position to player.x−1.1/player.y+0.4 and uses one dog icon. It neither selects a gait/direction nor consults collision. Walking around a sofa can put the dog inside it. Required: independent dog entity, actual path, frame state and obstruction test.
5. **Bear breathing is a scaled single icon.** styles.css breath scales Y by1.016; it is subtle motion but is not an authored sleep/feeding/settling sheet. The new reference and animal behavior contract need a stable breathing loop reviewed in the actual scene. A CSS scale must not be called generated bear animation frames.
6. **83 inventory entries reuse eight unrelated icon IDs.** content.mjs maps flour to suitcase, blanket to chair, potatoes and many regional dishes to soup, many seasonings to herbs. Dedicated content illustrations are absent. Need83 identifiable item icons and visual tests by actual item ID, not simply a successful image load.
7. **The 32 new region layouts use one repeated seven-object template.** maps.mjs assigns facade, work object, bench, herb bed, keepsake, return arch and fern. A single host/facade/keepsake does not realize all local architecture, second speakers or three evidence sources. All34 routes need a reviewed scene package and102 evidence illustration slots.
8. **Supporting cast is omitted from the character registry.** Named participants such as Jonah, Mina, Lucia, May Liang and Nicholas appear in the manuscript but not in src.characters. Ranch Amos/Ruth need separate identity decisions rather than reusing same-first-name home actors. Complete an onsite-versus-document-only register before generating a final cast.
9. **Legacy assets are not approvals for the new direction.** manifest contains256 entries; its metadata records paths/sources/crops/sizes, not quality status, intended logical scale, animation state, integration evidence or reviewer. All new catalog states start planned.
10. **Full-game quantitative requirements are not met.** GDD section21 proposes350 furnishings/120 recipes/100 ingredients/70–90 named characters/6 festivals/20 species/12 expansions/30–50h. Current baseline is66 furnishings,40 recipes,40 ingredient IDs,48 named human identities excluding keeper,0 annual festivals,2 species and1 visible restoration expansion. Source documentation must retain these gaps rather than market the chapter as full commercial completion.

## P2 / pipeline and presentation risks

11. **Animation cells cannot use the static sprite crop rule.** prepare_art.py and prepare_literary_art.py crop many sprite cells to each cell’s nontransparent bounding box. That is useful for isolated static objects but will cause foot/belly jitter if repeated unchanged for animation frames. New animation extraction needs fixed cells/shared origins.
12. **Generated sheets need frame-by-frame visual rejection rules.** Current existence/count checks cannot detect distorted faces, inconsistent proportions, alpha noise or changing clothes. Gate mass generation on an approved sample sheet and real motion.
13. **Regional and commercial content counts have incompatible units.** Forty guest entries are not forty archetypes;68 endings/letters are not250 events; recipe definitions do not imply unique food art; multi-room scenery does not count as multiple maps. Use separate declared, generated, integrated and reviewed counts.

## Checkpoint outputs

- documentation/production-plan.md: exact core inventory, all34 region references,49 core human identities,83 item names,66 furnishings, missing home/expansion locations, stage dependencies and review gates.
- documentation/asset-production-catalog.json: 401 planned core asset families, 90 generation batches;784 core human walking frames,36 initial animal frames and55 ambiance/transit frames before supporting-cast additions;45 current maps to recompose plus22 proposed missing map requirements.

The secondary-cast/evidence register is an explicit dependency, not a closed zero-item list. Update the catalog with the literary reviewer’s register before calling the cast or scene-art production complete.

## Reconciled production checkpoint

The initial generation contract has been corrected to16 walk frames per person,20 dog frames and16 bear breathing frames. Dedicated human idle frames and additional animal states are not counted as produced. The literary register adds40 required/conditional supporting identities and102 evidence props;39 optional sprite suggestions and15 documentary/offstage participants remain clearly separated. The updated required catalog is583 asset families/140 batches with89 human identities and1,424 initial human walk frames, before the explicitly optional expansion cast. All new-generation states remain planned until evidence is recorded.
