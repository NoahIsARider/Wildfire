# Independent proportions and interface review

Status: **changes required; no commercial visual acceptance**.

Evidence inspected directly: `documentation/art-reference/approved-ink-pixel.png`; `review/proportions/{lobby,vienna,railway,university,caribbean,sanatorium}.png`; all four `review/interface/{settings,guide}-{1600,900}.png`; numeric bounds in `review/proportions/report.json`. This is a six-scene visual sample, not an independent inspection of all thirty-five scenes or live controller testing. No production source was changed during this review.

## Blocking findings

1. **P1 — Settings is unreadable in the supplied 1600 capture.** `settings-1600.png` has no paper panel, sound checkbox or volume track. Dark labels such as Settings, Sound, Volume and Living world are drawn over the darkened lobby. Some image-backed buttons load while the panel and control images do not. `settings-900.png` and both guide captures have the correct paper. Investigate first-open image decoding, capture readiness and any viewport-specific state. This evidence does not prove a CSS breakpoint bug; it does prove the supplied large-screen result fails. Reproduce with a fresh cache and open Settings immediately. Render a coherent loading state or preload/decode essential UI imagery before revealing the menu; capture again only after actual image decode. The user must never encounter invisible controls during loading.

2. **P1 — Facades need door-based scale calibration.** Enlarging facades makes the university and sanatorium read as buildings, but the Caribbean single-storey hut is now almost as tall as the multi-storey university. Both are approximately five player-heights overall: Caribbean 621.16px, university 644px, hero 122.37px. The Caribbean painted doorway and veranda rail are visibly enormous relative to the nearby adults. This cannot be resolved by a universal camera change because it changes people and props together. Record doorway sill/lintel anchors for each facade, calibrate the adult/door relationship, then position its footprint and entrance. The lobby's door height is 202.01px against a 170.26px hero, a useful reference relationship of 1.19. This is an art anchor guideline, not a requirement that every historic doorway be identical.

3. **P1 — Regional layout composition remains a reusable staging arena.** Vienna, university, Caribbean and sanatorium share essentially the same large left facade, upper-right reward, right-hand interaction station, bottom-left bench, herbbed and tiny return cottage. This exposes the content template and leaves indoor furniture and papers scattered on bare outdoor ground. Independent AI sprites and readable interactions are useful progress, but the user requested a deliberately designed literary world. Give each place a specific path hierarchy, threshold, working area and plausible context for its reward/evidence props. Use separate props and collision; do not flatten the entire composition into an image. Verify the actual exploration mechanic in the environment, rather than presenting a desk and three object buttons in an empty court.

## Additional corrections

- Vienna's Bentwood chair has a measured visible height of 128.80px against a 122.37px adult, ratio 1.053. The chair looks larger than a person. University's plain reading desk measures 109.96px, ratio 0.899; its apparent height also deserves a local check. Author object-specific scale against a seated/standing actor and the approved lobby furniture. Do not assume a keepsake's original shared width/height is suitable for every silhouette.
- In `railway.png` a supporting actor appears directly above the station roof. Confirm roof occlusion and the navigable footprint in motion. A static screenshot cannot establish whether the actor is physically standing on the roof or correctly behind the building, but the present silhouette reads as roof access. Reproduce walking behind and around all large facades and ensure sorting follows the intended building volumes.
- All six scene screenshots show a persistent centered green notification covering the bottom walking area, even though the scene is otherwise idle. Confirm the capture was not taken during a transient toast. Long-lived notifications should not compete with the floating action prompt and inventory.
- Place labels in the top-left have low contrast over the woodland border, particularly Railway and Sanatorium. Use a small existing illustrated label substrate or a reliably clear area; no need for an additional large HUD frame.
- The tiny return cottage is approximately one adult high and resembles a dollhouse or loose prop. Use a clearly signposted exit/transport threshold appropriate to the scene and retain an explicit interaction label.

## Interface findings

The successfully loaded Settings and Guide captures are a substantial improvement over article-style menus. Five short control rows, one first-day prompt and direct return actions suit a game. The rounded handwritten type remains legible at both sampled viewport sizes. Prose density in these particular menus is acceptable; long literary writing belongs in deliberate reading views, not the pause menu.

The small paper buttons need more safe inset around their decorative studs. `Rest until morning` and `Welcome the guests` run into the studs at their left/right ends. Increase button width or shorten labels while preserving the handwritten face. The large close symbol is easy to locate. Secondary green text has adequate contrast on the loaded paper, but the contrast collapses when that paper is missing, as the 1600 Settings evidence demonstrates.

These screenshots do not prove focus order, keyboard navigation, accessible labels, confirmation behavior for New story, slider operation, audio state persistence or image-loading resilience. Those remain systems acceptance tasks. The reference study document provides research provenance; this review evaluates the supplied implementation images rather than certifying the external references.

## Retest requirements

Re-capture first-open Settings and Guide at 1600 and 900 after validating asset decode and again under a cold cache. Recheck the six sampled scenes after per-facade doorway calibration and per-keepsake sizing. Capture a short route around the Railway station to verify occlusion. Review each literary destination for a distinctive spatial purpose, rather than treating a thirty-five-scene numeric pass as artistic approval. The new expansion module remains data-only and is not counted as integrated gameplay here.
