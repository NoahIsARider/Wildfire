# Maplewood and hotel expansion integration contract

The content in `src/expansion-content.mjs` defines twelve GDD expansions, eleven missing Maplewood locations, four additional guest rooms, twenty-six new layouts and twenty-three facade/environment art briefs. It does **not** implement purchase transactions, services, travel, new art or save migration. These features must remain labelled unavailable until their runtime behavior passes acceptance.

The existing library is the twelfth expansion interior. Reuse `library`, preserve its placed objects, and recognize `flags.library` as already owned. The new catalogue price is 300; the existing 60-coin renovation must neither charge an existing owner again nor leave two independent ownership systems. Eleven new annex interiors, eleven home maps and four bedroom maps add twenty-six maps to the previous forty-five-map baseline: seventy-one total, subject to reconciliation with current runtime registrations.

## Data and integration

- Exported registries are `expansionDefs`, `expansionById`, `expansionLayouts`, `additionalGuestRoomPlans`, `maplewoodLocations`, `maplewoodById`, `maplewoodLayouts` and `facadeArtBriefs`. The module has no runtime imports or side effects outside constructing these data registries.
- All twelve prices lie between 300 and 1,500 coins. Timber quantities and prices are proposed balance values, not GDD quotations. Unlock descriptors encode count, flag, relationship and expansion dependencies. The GDD says stable income, writer storyline, kitchen renovation and musician relationships without numeric thresholds; the twelve-guest/two-heart/four-heart thresholds are explicit implementation proposals.
- Implement `kitchenRenovated` with an actual repair and persisted ownership. Do not make Restaurant unlock silently succeed because the flag was absent in old saves. Route gates reuse `completed_<route>`; confirm these represent the intended exploration milestone.
- Purchases must revalidate gates, charge money/materials atomically, install every owned map once and persist ownership. Insufficient supplies, repeated clicks, save/reload and imported old saves must not duplicate charges, rooms or objects.
- Guest Wing creates indexes 6–9, numbers 107–110. Extend all room, booking, pricing, repair, cleaning, checkout and UI arrays from six to ten. Mountain Annex and Garden Suites are physical dayrooms supporting these registered bedrooms, not additional undocumented capacity. Route their room doors only after the Guest Wing prerequisite passes.
- Add stable `local-travel` and `local-service` dispatch, map labels, environment classification, arrival positions, back navigation and actor schedules. All eleven Maplewood maps form one walking graph connected through Town to the existing lobby. Do not substitute Atlas teleportation for walking between home maps.
- Existing Arthur, Nora and Theo must have one identity and one physical appearance at any instant when their home services open. Schedule movement or substitute an honest unattended service; never clone their lobby/garden and shop actors.

## A real service in every room

| Facility | Required observable behavior |
| --- | --- |
| Additional Guest Wing | Four individually furnished bedrooms accept distinct bookings and have separate cleaning and checkout state. |
| Library | A reading has a selected discovered text, willing attendees, a duration and authored responses. |
| Restaurant | A finite service consumes actual recipe ingredients/servings and settles payment for guests actually served. |
| Ballroom | Invited actors take seats, refreshments are consumed, a timed performance occurs and invitations can be declined. |
| European Café | Real drink/pastry pairs are produced, consumed and served. Coffee requires its own item/recipe/icon and cannot be renamed tea. |
| Animal Shelter | Dog and bear have separate, persisted care needs, optional enrichment and appropriate protected space. Veterinary suitability is a production dependency; no guessed feed cost is encoded. |
| Workshop | Crafting consumes materials and inserts the selected movable furniture into stock once; repair targets a damaged object. |
| Mountain Annex | Preparation changes real room warmth/linen readiness and winter accommodation eligibility. Heating supplies need defined resources. |
| Community Kitchen | Meals leave inventory, willing residents attend and a shared memory persists; no automatic income or mandatory hardship confession. |
| Recording Room | An original/licensed session is performed, archived and replayed as audio. A text toast is insufficient. |
| Garden Suites | Existing garden rooms support overlapping-date checks, multi-night reservations, cleaning access and correct final settlement. |
| Vehicle Garage | A physical shuttle has an eligible unlocked road route, fare, delegation, departure and return; travel cannot duplicate route rewards. |

Home services also need working behavior: canonical store transactions, authored book discoveries, bounded seasonal forage, actual correspondence/parcels, railway and coach restrictions, repairs, optional family history and six once-per-year playable festivals. Riverside fishing remains explicitly blocked on tackle/tools, fish items/art, species rules, water collision and a timing interaction. The GDD's six named festivals are listed in the content; their mere presence in a calendar does not satisfy delivery.

## Art and spatial acceptance

All layouts use existing independently movable furniture/outdoor groups on a 32 × 20 grid. They are authored placement plans using current props, not finished facades or finished new equipment. Facade briefs follow the approved hand-inked outlines and irregular pixel grain, with transparent independent layers and no baked-in people. A vehicle, coffee equipment, recording equipment, care fixtures, riverbanks/water and cemetery markers remain visible production dependencies. Existing desks, signals or rocks designate interaction anchors until those objects exist; they cannot pass the final visual review as the finished equipment.

At authoring time all twenty-six layouts import successfully, use known object types, have unique object IDs per map and lie inside grid bounds. All seventy-one portal/service anchors are reachable from (18, 16.5) using the current half-tile pathfinder and current generic indoor terrain. This verifies prop placement only. Register outdoor terrain and riverbank masks, then repeat reachability with the real environment classification; visual dimensions, door swing, actor occupancy and newly placed furniture must also be tested. Keep portal arrivals clear or find a nearby safe position.

The protected bear enclosure needs physical boundaries and safe access, rather than treating an indoor rug as its full habitat. Do not place a second bear or dog on these layouts: the director owns their single animated identities. Verify live actors can enter, idle, interact, follow, leave and recover from newly placed furniture without collisions or duplicates.

## Release gate

Before claiming completion, independently review every purchase and service in a fresh save and a migrated save; test interrupted actions, insufficient money/materials, full room capacity, invalid dates, repeated clicks, save/reload and once-per-day/year resets. Capture every exterior and interior, test mouse/keyboard/controller navigation and make the AI visual reviewer reject placeholder equipment or obstructed doors. The literary reviewer must verify new readings, family history and festival scenes are authored and accurately attributed. The systems reviewer must test actual transactions, schedule reservations and actor movement rather than only data counts.

The GDD's 350 furniture designs, 120 recipes, 100 ingredients, twenty animal species and 30–50 hours are proposed production targets. This content module does not fulfil them, does not turn the existing 66 furniture designs or 40 recipes into those totals, and does not establish Steam release readiness or justify a 60-yuan commercial claim by itself.
