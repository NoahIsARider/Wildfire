# Full-game delivery and playable-depth audit

**Checkpoint update.** The analysis below predates the Room Zero build. That build adds a three-day dog walk, [playable gatherings](../../documentation/house-gatherings-runtime.md), revised kitchen defaults and 71 calibrated furniture entries. The recipe register has also been corrected. The longer-term gaps below remain open.

Date: 13 December 2026. Scope: the original GDD, production plan, actual runtime and the two unintegrated content registries. This review asks what a player can actually do, not how many tests, PNGs or proposed features exist.

**Verdict: the current build is a functioning illustrated literary-hotel prototype / extended preview, not the complete game described by the GDD.** Its literary coverage and modular art are substantial; the repeatable hotel-development, local-world, seasonal and social simulation layers remain incomplete. A proposed RMB 60 price neither proves sufficient value nor determines a defensible asset or hour count. No price verdict is inferred without timed independent playtesting and the intended complete scope.

## Evidence and source authority

- `documentation/game-design-source.txt`, particularly §§3.1, 5–11, 14–18, 21–23 and 25.
- `documentation/production-plan.md`, which preserves the proposed commercial backlog.
- `documentation/expansion-integration-acceptance.md` and `src/expansion-content.mjs`, which explicitly describe data-only plans and their observable acceptance conditions.
- `src/practice-rules.mjs`, which explicitly returns `status: 'rules-only'` and marks every operation unimplemented.
- Actual `src/engine.mjs`, `src/maps.mjs`, `src/content.mjs`, `src/app.mjs`, `src/actors.mjs` and literary scene data.
- Read-only GitHub API verification of the current README and main commit.

The GDD is design source content, not an instruction that overrides the user's later approved ink/pixel art, full-scene composition or all-33-work requirement. Its §21 quantities are expressly proposed targets. They are useful inventory denominators, not a universal completion percentage or automatic obligation to add filler.

## Current playable inventory

These counts were obtained by importing the actual runtime modules:

| Item | Current executable behavior / data |
|---|---|
| Hotel capacity | Six separately assigned, occupied, cleaned and settled rooms, 101–106. |
| Registered maps | 44 base layouts; library restoration adds the 45th. No Maplewood maps or other expansion rooms are registered. |
| Literary coverage | 33 source works, 34 original compact destination chapters, 102 source objects, 68 choice texts and 68 corresponding later-letter texts. |
| Fieldwork variation | Seven reusable rule families: compare 9, allocate 7, schedule 4, sequence 3, pair 4, compose 6, repair 1. This is not 34 unrelated mechanical systems. |
| Human actors | 88 NPC definitions with separate moving appearances. Movement is not equivalent to complete independent schedules or 88 long character arcs. |
| Guests | 40 guest entries; six preference values. Ordinary recurring arrivals choose from the first six entries; regional hosts use one-time completed-route return logic. |
| Food | 40 cookable outputs and 40 distinct recipe-input item IDs. 83 inventory definitions include food, ingredients and other items. |
| Furnishings | 66 functional/provenance definitions. Furniture can be independently moved and saved; individual wear/repair conditions are absent. |
| Animals | One independently moving/following dog and one sleeping/breathing bear. No other animal species operate in the simulation. |
| Real building restoration | One library map. Existing kitchen and dining room availability is not a purchased Restaurant or Café expansion. |
| Planned expansion registry | 12 definitions; 11 new annex interiors + four extra bedrooms, plus reuse of the existing library. These definitions are not runtime purchases or services. |
| Planned Maplewood registry | 11 locations with layout/service/facade briefs. None is currently connected into the playable local world. |
| Choice-specific practice plans | 68 descriptors. Neither `practice-rules.mjs` nor `expansion-content.mjs` has a runtime importer; none of the descriptor-specific operation dispatches is integrated. |

## Delivery matrix

Legend: **implemented** means a current visible or executable behavior exists; **partial** means only a reduced subset exists; **data-only** means a plan/descriptor exists with no working runtime path; **missing** means the required playable layer is absent. These labels are not art-quality certification.

| GDD area | Status | Actual behavior and material gap |
|---|---|---|
| Direct hotel walking, modular decoration, collision, saves | Implemented | Actual room layouts, inventory stock, A*, placement and native persistence exist. Interior visual defects still require their own review. |
| Six-room accommodation | Implemented / partial depth | Assignment, budgets, traits, satisfaction, nights, departures and cleaning work. Future-date reservations, conflicts, adjustable room prices, accessible/pet-friendly/bathroom requirements and extended-stay planning are absent. |
| Guest wing / rooms 107–110 | Data-only | Four bedroom plans exist. `newGame` and save validation still require six rooms; HUD hardcodes `/ 6`. No purchase or physical entry exists. |
| Library | Partial | Restoration consumes $60 + four timber, adds an actual map and opens reading records. No selected-text reading with timed willing attendees and authored responses occurs. The proposed $300 library catalogue must be reconciled without charging existing owners twice. |
| Restaurant | Data-only | Existing `serve` sells one portion per click and raises every guest's satisfaction. There is no finite dinner service, individual diner settlement, booked menu or Restaurant room ownership. |
| European Café | Data-only | Current library/cookbook can expose named food. No Café room, paired drink/pastry transaction or seated service exists. Coffee is already an actual regional ingredient and output, but its current recipe is inappropriate. |
| Community Kitchen / shared table | Data-only / partial generic event | `hostLiteraryEvening` consumes one arbitrary meal, grants up to $12, advances 45 minutes and gives all occupants the same memory. It has no actual accepted attendee list, seating, selected text, timed actor performance or free communal-service distinction. |
| Ballroom | Data-only | Piano/bench layout and service contract exist. Invitations, decline, seats, refreshments and live event timeline do not. |
| Workshop | Data-only | Craft recipes are proposed, but no material-to-furniture transaction is dispatched. Furniture damage/condition has no runtime state, so the repair desk cannot yet repair a real damaged object. |
| Shelter / woodland enclosure | Data-only / partial companion care | Dog follow and daily bear apple work. No protected outdoor enclosure, individual care needs, bedding, enrichment or seasonal bear routines. |
| Mountain Annex | Data-only | No owned dayroom, fuel resource, linen/warmth preparation or winter accommodation eligibility. |
| Recording Room | Data-only | A piano and archive-desk plan do not perform, record or replay an original/licensed session. |
| Garden Suites | Data-only | No dates/conflict checking, separate family dayroom or additional registered garden bedroom. |
| Garage / shuttle | Data-only | No vehicle, dispatch/return schedule or booked road shuttle. Current atlas travel is not a garage service. |
| Maplewood walking graph | Data-only | Town, store, bookshop, station, post, forest, riverside, cemetery, bus, workshop and hall are defined but absent from `baseLayouts` and navigation. Hotel interior shortcuts do not satisfy walking between the town locations. |
| Literary destination breadth | Implemented / partial depth | All 34 compact chapters operate. Each has one main exterior layout, three sources and a seven-family fieldwork form. This does not fulfil the richer neighbourhood/café/workshop/submap exploration described for many destinations. |
| Meaningful destination unlocks | Partial | The first mountain invitation and railway repair are genuine progression. Most other destinations open by recording a library reading note; writer seven-night hosting, fishing history, formal dinners and other GDD-specific gates are not implemented. |
| Lasting literary consequences | Partial | Letters, object provenance, returning dialogue and some local consent/appointment gates are real. Supply discount, quiet hours, privacy and a generic evening are coarse groups, often applied to either ending. The 68 planned distinct later operations are not executed. |
| Travel and delegated management | Partial | Unlocks, fare, $5 delegation fee, last-departure time and mountain cold are real. Staffing assignments, spending limits, expected return dates, multi-day journeys, animated transport and delegated check-in simulation are absent. |
| Cooking | Partial | Real ingredients are consumed; known recipes produce portions. There is no preparation sequence, station/equipment diversity, delegated familiar recipes, experimentation or meal-request chain. |
| Regional food authenticity and resupply | Changes required | The 32 added regional recipes repeat a regional-item + flour/milk/potato cycle and all yield three portions. Cherry pie + potato, gingerbread + potato and cinnamon coffee + flour expose the template. Regional roasted coffee exists, but no coffee stock entry exists; travelling to gather is not a functioning local supplier network. |
| Gardening / fishing / photography / natural history | Partial / missing | Daily herb/berry/mushroom collection works. Crop planting/care/harvest seasons, fishing tools/timing/species, photo-taking and a natural-history collection do not. |
| Character simulation | Partial | Wandering, conversations, relationships, remembered meals/stays, limited dining/library movement and conditional regional participants work. Most people retain a fixed base place; a full work/rest/leisure schedule, occupations, interpersonal simulation and multi-year returns are absent. |
| Adult romance and long relationship arcs | Missing | Increasing relationship integers and two conversation options are not character-driven optional romance or a multi-stage family/mentorship arc. |
| Letters and archives | Implemented / partial | Actual inbox/branch letters, invitations, journal and memories exist. Sending replies, parcels, a family album, record collection and publicly inspectable permissions-aware archives remain incomplete. |
| Four seasons / 28-day calendar | Missing | `season` starts as `Autumn`; `nextDay` never changes it. A four-entry weather-name cycle and a permanently snowy destination do not implement seasonal demand, ingredients, clothing or visual states. |
| Six annual festivals | Data-only names / missing runtime | Names appear in the Community Hall contract. No calendar dates, once-per-year state, activities, participants or decorations operate. |
| Environmental animation / day-night | Partial | Human/dog movement and bear breathing exist. Static fireplace art, ground/water art and fixed lighting do not fulfil fire/candle/water/weather/leaves/curtain/smoke/transport/cooking/day-night animation requirements. |
| Audio identity | Partial / missing authored score | The current browser synthesises sparse sine tones. Regional arrangements, original/licensed performances and environmental sounds are absent. |
| Hotel identity and long-term economy | Partial | Funds, nightly bills, meals and community assistance are real. Identity is a small conditional label, not the eight interacting reputation/service identities; wages, room closing, preservation, crafted-goods trade and vehicle economy are not complete. |
| Main menu, ledger, family album, controller | Partial / missing | Settings and management panels exist. No animated hotel exterior main menu, full ledger/staff screen, family scrapbook or working controller navigation. |
| Desktop / release | Implemented preview / incomplete release | Actual packaged native saves and offline assets work. Executable icon, clean-machine/manual acceptance, target-hardware performance, Steam installation, source/rights review and independent sustained playtesting are separate remaining gates. |

## Quantities against proposed §21 targets

| Category | Current fact | Proposed full-game target | Interpretation |
|---|---:|---:|---|
| Playable maps | 45 | 60–80 | Adding 26 planned maps would yield 71, but a proxy-filled room is not automatically a complete place. |
| Named NPCs | 88 | 70–90 | Nominal quantity is within range; schedules and story depth are a different measure. |
| Guest archetypes | Six preference classes | 25 | Forty names are not forty simulated archetypes. |
| Recipes | 40 | 120 | About one third of the proposed count, with ingredient plausibility and cooking depth also unresolved. |
| Distinct recipe inputs | 40 | 100 ingredients | The 83-item inventory cannot be reported as 83 ingredients. |
| Furniture | 66 | 350 | About one fifth of the proposed count; adding decorative duplicates would not resolve the gameplay gap. |
| Expansions with a real space | 1 | 12 | The library is real but its event function remains partial. Other eleven are plans. |
| Annual festivals | 0 | 6 | No annual event is currently playable. |
| Simulated animal species | 2 | 20 | Ambient bird icons or a bear costume would not create additional species behavior. |
| Progression hours | No validated timing evidence | 30–50 | No justified hour claim or price-value conclusion can be made from routes, word count or automated campaign duration. |

There is no responsible single percentage for this project. Destination quantity exceeds the original base-set target while major recurring systems remain unimplemented. A numerical average would hide that asymmetry.

## Recommended first implementation bundle

Build one coherent, repeatable hospitality/service system before multiplying the catalogue. The highest-yield order is:

1. **Foundations and an actual Library reading.** Add validated development/service state, backwards-compatible ownership and an event timeline. Preserve `flags.library` and the existing player-arranged library; do not create another map or charge an existing owner. A reading selects a discovered text, receives explicit attendee responses, reserves actual actors/seats, runs for a duration and stores individual reactions. This reuses existing art and addresses both literature and social depth.
2. **Kitchen repair + Restaurant.** Persist an explicit kitchen repair rather than silently granting `kitchenRenovated`. Add the real restaurant room and physical doors from an existing hotel common area. A finite service selects an actually known recipe, portions and diners, consumes the correct stock and settles only served guests. The current kitchen/dining room are retained, not renamed as an expansion.
3. **Community Kitchen.** Reuse the event/seat/participant engine, but consume actual prepared meals, invite local residents and produce shared memories with zero cover charge. It must not award generic evening revenue or require people to explain hardship. Actual people appear in the space at the agreed time.
4. **Café and regional supply.** First repair plausible coffee/pastry inputs and make the actual ingredient supply available through a bounded, unlocked order. Then add paired drink + pastry trays with inventory consumption and seated customers. Existing roasted coffee/cinnamon/icon assets can be reused honestly; tea cannot be relabelled coffee. New equipment still needs real art.
5. **Guest Wing / Garden Suites.** Remove six-room assumptions, add four actual bedrooms and all booking/checkout/cleaning/save support, then multi-night date conflicts. A capacity multiplier is insufficient.
6. **Workshop, Ballroom and the remaining facilities.** Workshop needs actual furniture damage/repair state; Ballroom reuses timed invitation/performance infrastructure. Recording Room additionally needs actual original/licensed replayable audio; Shelter requires a real enclosure and care state; Mountain Annex requires winter/heat/linen systems; Garage requires a vehicle/timetable and validated road dispatch.
7. **Connected Maplewood, seasonal calendar and festivals.** Register real outdoor/indoor classifications and physical portal walking. Restore the services where they actually live; schedule existing Nora/Arthur/Theo once rather than cloning identities. Fishing and the six festivals remain separate implementations, not success toasts attached to a rock or calendar list.

This order prioritises distinct repeated decisions — who attends, what is cooked, how much is used, when service occurs, and what the hotel becomes — rather than filling more reading forms.

### Narrow integration boundaries for the first bundle

Before code changes, coordinate ownership with the interior-layout agent:

- A new pure service/development module can define atomic transactions and event reducers without touching the interior agent's `content.mjs` / `maps.mjs` edits.
- Engine wrappers must use one authoritative ownership state, validate unlocks, known recipes, money and materials, prevent repeated charges, and migrate old saves idempotently. Unsupported facilities remain unavailable and must not report success.
- The maps owner adds actual room layouts and portals. `setPlace`, `canPlace`, `validateSave`, `cook` and serving place checks must recognise only owned/registered facilities. Unknown map injection remains rejected.
- App integration adds short in-world service controls and supplies the current accepted event participants to the ActorDirector. A text-only completed event is not accepted as seated attendance.
- Event state should distinguish planned/invited/running/completed/cancelled; include facility, text/menu, start/end, individual invitation/response, seats, consumed/served portions and a completion record. An imported flag cannot grant attendance or unearned revenue.
- Acceptance must cover fresh saves and owned-library saves, insufficient stock, repeated purchase/action, decline/cancellation, midnight, leaving during a session, save/reload, occupied seating and real actor movement. The new rooms also need visual review against the approved concept.

This review does **not** modify engine/maps/content or count the proposed first bundle as delivered. Root approval of the shared file/interface boundary is required before implementation begins, because another agent owns the interior correction work.

## README commit and push verification

The clean worktree is explained by an actual committed and pushed README update. Read-only verification returned:

```text
Local HEAD:            528369a249662c2d918cc76ecd25ed2645b79c14
Local origin/main:     528369a249662c2d918cc76ecd25ed2645b79c14
GitHub main API:       528369a249662c2d918cc76ecd25ed2645b79c14
Commit title:          Document the ink world with real gameplay screenshots
Local README blob:     b7f840086483296bbe79e89f68d999e1f9bd8c94
GitHub README API blob:b7f840086483296bbe79e89f68d999e1f9bd8c94
```

No new commit, push, release or external message was performed by this reviewer. The README already labels the build's compact routes and unfinished production scope; its headline breadth should not be read as proof of full simulation depth.
