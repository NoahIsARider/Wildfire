# A Hotel for Strangers

A hotel gradually becomes a record of the lives that pass through it. Run six guest rooms, cook, care for a bear and a dog, move the furniture, and bring home recipes, objects and unfinished conversations.

This English edition covers **33 literary works and 34 original destination stories**, including every work in the design document’s appendix. Every route has an encounter, three sources, practical fieldwork, two consequential choices, two corresponding letters and a returning visitor. Source facts, interpretation and original fiction are kept separate.

[Journey index](LITERATURE.md) · [Complete original manuscript](documentation/literary-manuscript.md) · [References](documentation/literary-register.md) · [QA record](documentation/qa-review.md)

## Run

Use Node.js 22 or newer. On Windows, double-click `Start-Hotel.cmd`, or run:

```sh
node scripts/serve.mjs
```

Open [the local hotel](http://127.0.0.1:5196/). Playing needs no package installation, account or online AI service. Use the local HTTP server rather than opening HTML directly. Progress belongs to the current browser; Settings provides portable JSON export and validated import. Once all resources have cached, the game can reload offline.

## Begin with a welcome

1. Find rooms for Elias and Ruth at the Front Desk. Cook in the kitchen and serve actual portions in the dining hall. Turn in for the night through Settings to settle room income.
2. Elias’s departure brings a mountain invitation. Pack a coat, meet Agnes, bring back the photograph, hang it in the lobby and welcome Elias again. Theo in the garden opens the railway.
3. Restore the library for $60 and 4 timber. Record reading notes in the atlas to open the other routes. Main collection: 16 routes. Further reading: 18 routes.
4. Read three sources locally, complete the fieldwork and choose an arrangement with the people involved. Return home to schedule letters and returning guests.
5. Place the object with its history, cook the recipe and choose whether to adopt a hospitality practice.

For example, Newfoundland asks for a traceable newspaper correction; the Scottish island preserves incompatible memories of one afternoon; Lisbon lets readers arrange fragments without imposing a victorious conclusion. Evidence has checkable conditions. Final choices are not ranked by a goodness score.

## Controls

| Input | Action |
|---|---|
| WASD / arrows | Walk |
| Click ground | Find a route around real furniture collision |
| E / click a person | Approach and interact |
| B | Arrange furniture: select an object, then a position |
| I / J / M | Inventory / journal / atlas |
| 1–8 | Satchel shortcuts |
| Space | Pause |
| Escape | Close, cancel or open Settings |

Reading, management and arrangement pause the clock. Reading panels retain normal text size independently of the scaled map.

## Implemented scope

- Ten basic hotel maps, a restorable library and 34 compact travel maps; 88 independently animated NPC identities, including additional local participants, and 40 guest entries.
- 40 cookable recipes, 66 furniture definitions, room preferences, cleaning, repairs, gathering, purchasing, meals, delegated management, nightly settlement and community assistance.
- 68 literary branches and 68 later letters, visitors, object provenance and hospitality notes. Shared purchasing reduces costs; quiet hours affect new guests; privacy is recorded; gatherings consume food and create memories. Other notes preserve narrative provenance rather than claiming unimplemented upgrades.
- 2,137 registered raster files, including 1,881 current crop-only AI assets and 256 retained legacy files. Furniture positions, footprints and functions persist. No Canvas, SVG, CSS illustration or frontend icon library creates game artwork; UI frames also come from images.
- Four-direction keeper, NPC and dog animation; independent wandering and pathfinding; sixteen bear breathing frames; optional ambient music, automatic save and backup, deep import validation, older-save migration and offline caching.
- Bold locally bundled handwritten menus, compact in-world controls, individually door-calibrated architecture and furniture, and independently replaceable outdoor materials, tracks, banks and ground details. [Ground study](documentation/ground-study.md) and [interface study](documentation/interface-study.md) distinguish research, implementation and review.

Routes are compact original chapters, not full reconstructions of the referenced books. The project does not claim the commercial design’s 30–50 hours, complete seasons, free construction of the building, full NPC animation, a finished soundtrack album or native-platform packaging. AI sprites still need pixel-density and edge cleanup before a commercial art standard.

The precise intended text of *The Black Ball* remains provisional. Its snowy lodge story is explicitly original and is not attributed to Lorca’s surviving manuscript.

## Develop and verify

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run build
node scripts/browser-review.mjs
node scripts/literary-browser.mjs
node scripts/final-review.mjs
```

Rule tests need only Node.js. Browser tests use Playwright; set `PLAYWRIGHT_EXECUTABLE` to an installed Chromium or run `pnpm exec playwright install chromium`. Review browsers use isolated saves. The complete literary campaign uses a disclosed funded test fixture, then exercises every fieldwork form and choice through actual controls.

`src/engine.mjs` contains rules, `src/maps.mjs` layouts and navigation, and `src/app.mjs` image composition and interaction. The books, literary-world and literary-stories modules contain references, metadata and original prose. Run `node scripts/export-literature.mjs` after text edits.

Raw image atlases are in `art-source/`, cropped assets in `assets/`, and provenance in `assets/manifest.json`. Optional extraction scripts use Python and Pillow to crop existing pixels, never draw them. Playing and building do not require Python.
