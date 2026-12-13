# Independent handwritten menu review — hand-v3

## Final verified capture review

**Visual acceptance passed for Settings and Guide at both sampled sizes.** All four unique `settings-verified-{1600,900}.png` and `guide-verified-{1600,900}.png` files were directly inspected. The complete paper/checkbox/slider/close imagery is present. The Guide's `Keep playing` action is now visible without scrolling at 900 × 600, closing the earlier footer issue. `Save a copy`, `Load a save` and `Ambient motion` communicate purpose more clearly. Six compact key rows distinguish Pause from Esc, and the first-day prompt gives concrete room/tea actions. Button labels have clear space inside their decorative studs.

The panels meet the requested restrained hierarchy, substantial handwritten lettering and game-like material presentation. They preserve the visible hotel context and avoid an article-like sequence of headings and explanatory paragraphs. This visual conclusion does not independently certify the parent agent's nineteen reported browser behavior checks; those are separate systems evidence. Regional composition/proportion acceptance remains a different review.

## Superseding hand-v4 retest

All four uniquely named `settings-hand-v4-{1600,900}.png` and `guide-hand-v4-{1600,900}.png` captures were independently viewed. **The missing-paper/control P1 is closed in this version.** Both Settings images display the paper, close icon, checkbox states and illustrated volume control. The larger button inset separates text from the end studs. The concise, bold handwritten hierarchy and visible hotel backdrop meet the requested menu direction in these samples.

One minor issue remains: the Guide's second-row `Back to the hotel` action is visible at 1600 but below the visible body in the 900 capture. The close X remains accessible, so this does not block leaving the guide; compact its footer or make scrolling apparent. Runtime focus, save behavior and input persistence still require systems verification. The historical v3 findings below are retained as evidence and are superseded by this v4 result, not silently rewritten.

Verdict: **Guide visual pass for the two sampled sizes; Settings remains blocked at 1600.** This is screenshot acceptance, not a functional or commercial release certification.

I opened the four newly named files directly: `review/interface/settings-hand-v3-1600.png`, `settings-hand-v3-900.png`, `guide-hand-v3-1600.png`, and `guide-hand-v3-900.png`. Their recorded capture times are 21:41:39–21:41:41 on 12 December 2026. They are different paths from the prior review; the finding below is not based on the obsolete `settings-1600.png` filename.

## Blocking evidence

`settings-hand-v3-1600.png` still omits the paper panel, checkbox artwork and volume slider artwork. The Settings title, Sound, Volume and Living world labels are barely visible against the dimmed hotel. Only some paper buttons appear. The supplied 900 Settings capture and both Guide captures contain the paper and proper controls where applicable.

The preload implementation now explicitly requests both font weights and decodes the relevant rasters, which addresses a plausible cause. That code change does **not** establish that the visual defect is fixed: the fresh large capture still fails. Inspect first-open computed styles, actual asset URLs, response failures and the first painted frames. The capture script clicks Settings and screenshots immediately; compare the immediate result with a subsequent-frame result. Distinguish a capture-readiness problem from an actual visible loading flash, and ensure the player sees a coherent menu while essential imagery is preparing. No runtime changes were made by this reviewer.

## Assessment against the user's request

- **Not article-like:** the loaded menus use short action labels, three setting rows and five control rows. No introductory essay, stacked explanatory sections or production notes dominate the panel. This aspect meets the requested direction.
- **Few levels:** one title size and one main handwritten label size establish a clear hierarchy. The first-day prompt remains a small, useful action hint rather than another explanatory article. The visible hierarchy is restrained.
- **Bold handwritten type:** the sampled letterforms are substantial, informal and readable. The Guide remains legible at 900 × 600 without shrinking into thin conventional interface text. Font loading in code is supporting evidence; the screenshot itself establishes the observed appearance.
- **Immersion:** paper grain, loose ink borders, small illustrated key and brass-decorated controls belong to the same material world as the hotel. The visible hotel behind the dim overlay preserves place. The successful panels feel like a game guide/options sheet; the broken 1600 Settings capture disrupts that immersion completely.

The shorter `End the day` and `Meet the guests` labels reduce the former button-width pressure. Both remain close to the decorative end studs, but there is no obvious letter truncation in these captures. A little more inner safe padding would improve finish; it is a minor visual correction, not the principal blocker. `Living world` is evocative but less explicit than `Animate the world`; confirm players understand that it controls motion, preferably through a short focus/hover hint rather than another paragraph.

## Scope and retest

Do not mark the old missing-paper problem closed until a fresh 1600 first-open result visibly contains the complete panel and controls. Preserve these versioned captures as evidence and use another new suffix for the corrected set. Recheck 900 after the fix as well. Visual inspection does not verify slider input, checkbox persistence, keyboard/controller focus, screen-reader names, New story confirmation or save/import behavior.

This menu review does not close the separate regional composition and proportions findings. `visual-scale.mjs` and `scene-composition.mjs` are authored integration data; they require runtime application, terrain/actor tests and fresh scene captures before their results can be accepted visually.
