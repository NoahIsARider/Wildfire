# Independent literary baseline review

Date: 2026-12-12. Reviewer: a separate reviewing agent, not the implementing agent. Status: **not approved as a finished commercial literary experience**. This is a development review, not a legal opinion or an external human editorial sign-off.

## What was reviewed

The review inspected all 34 route definitions in `src/literary-stories.mjs`, their links to the 33 records in `src/books.mjs`, region metadata, the actual content/guest definitions, the exported manuscript, the GDD, and the live rules that resolve work, choices, return visits, provenance and hospitality practices. Particular source checks were made for the provisional Black Ball reference, the English collection identity of Last Evenings on Earth, and Steam's published content-rights criterion.

This does not claim a cover-to-cover rereading of every edition of all 33 works. Publisher and author summaries are useful bibliographic evidence, but are not substitutes for a close-reading record. No word-count threshold, asset count, branch count or automated test is used here as proof of literary quality. A target price near RMB 60 is a production intention; no audience playtest or market evidence currently validates perceived value at that price.

## Release gates

### R1. The Black Ball still has no confirmed intended literary text

`books.mjs` explicitly leaves its year and exact text provisional. That is an appropriate caveat, but means the project cannot honestly advertise 33 *confirmed* literary-source adaptations. The original mountain encounter itself can remain in development.

The [Cannes article](https://www.festival-cannes.com/en/2026/la-bola-negra-by-javier-calvo-and-javier-ambrossi-the-impossibility-of-communicating/), checked for this review, describes a 2026 Calvo/Ambrossi film in relation to Lorca and Alberto Conejero's La Piedra Oscura. It does not establish the GDD's particular snowy-lodge sequence as a documented Lorca incident. The GDD sentence claiming that the mountain sequence is documented in a later screen adaptation has not been substantiated by that article. Keep that sentence quarantined as an unverified design-source assertion, not game canon or marketing evidence.

Acceptance: identify the exact intended text/edition and record a traceable adaptation decision, or present the mountain chapter as original and unattributed. Do not conflate Lorca's unfinished project, Conejero's play and the later film into one author/plot credit. This does not require abandoning an original story of exclusion or freezing unrelated artwork production.

### R2. Distribution-rights disposition is not recorded per work

The existing register correctly says it includes no rights clearance. That honest statement is not a completed distribution decision. [Steam's onboarding rules](https://partner.steamgames.com/doc/gettingstarted/onboarding?l=english) exclude content the publisher does not own or have adequate rights to. The [U.S. Copyright Office's general explanation](https://www.copyright.gov/circs/circ14.pdf) distinguishes new authorship from rights in underlying material. These references do not decide the legal status of this particular original thematic game, especially across countries.

Acceptance: a practical release ledger must identify the exact proposed use of each work, including titles/author references, any quotations, translations, likenesses, music and source-specific visual borrowing, and record the basis for use or the decision to remove/replace it. Record qualified review where needed. Do not assume every thematic influence requires a license, and do not assume original names or a private GitHub repository settle all distribution questions. Keep original prose/art production moving while this release gate is resolved.

## High-priority editorial and interaction findings

### H1. Distinct books have been flattened into one procedural-ethics voice

Across the collection, the repeated movement is: someone offers an attractive account; another person's needs are being overwritten; inspect records; preserve permission, uncertainty and an ordinary life. This is compassionate and often perceptive. It becomes predictable across 34 chapters. The source works' different formal methods and emotional hazards are not equivalently present.

Concrete examples: the motor-road, Paris, country-house and Wyoming routes converge on forms, privacy, signatures and forwarding. The bells, Maine and railway routes converge on dating and separating accounts. Much narration closes with an explicit corrective about what an object or encounter must not mean. These may work as individual sentences but make otherwise different speakers sound like the same careful editor.

Acceptance: give each route a short close-reading brief containing a distinctive formal method, material problem and emotional contradiction. Let that method alter play. Examples include a persuasive original letter the player actually reads, a perception changing after a second viewpoint, a rhythm of return and absence, or a finite expedition whose losses remain real. Let characters interrupt, evade, joke, misunderstand and want more than the correct procedure. Do not add cruelty, graphic reenactment or punishment merely to make the work seem mature.

### H2. Most branch consequences are prose substitutions, not different arrangements in play

In `engine.mjs`, `chooseLiteraryEnding` stores the chosen ID and grants the same regional ingredients, recipe and object for both choices. `settleLiteraryHome` schedules the same next-day letter and visitor timing. `activateLiteraryPractice` stores the choice, but the active effects in `buySupply`, `checkIn` and `hostLiteraryEvening` mostly select by region ID, not choice. Different letters and provenance are real implemented differences; they are not the complete arrangement implied by many endings.

Examples: the Ashen Road meal ending describes a limited food-help arrangement, but the regional practice currently participates in purchasing reduction. The university's reading-hour and archive choices both allow the same regional reading practice. An appointment-based quiet room and a neighborhood rota do not create different NPC schedules. Privacy is a guest-record flag, rather than a correspondence-access interaction. These limitations should remain explicit until implemented.

Acceptance: one visible, testable difference per pair is sufficient initially: a different schedule, an actual portion consumed, recipient-controlled mail collection, a distinct public image, independent tenant requests or a source-comparison viewer. Neither choice needs a moral score or a bigger cash reward. Proposed small differences for every existing choice ID are in `literary-cast-and-props.json`; they are marked unimplemented.

### H3. People and evidence usually exist inside one narrator's panel

The 32 newer maps are assembled in the same `maps.mjs` loop: facade, work point, bench, gathering point, keepsake and return arch. The three sources are read in a single panel through `lit-evidence` actions. `characters` contains hosts, but important people with independent requests often have no scene entity: May, Iris, Amos, Ruth, Lucia, Mina and Jonah are examples. A story about refusing to speak for another person is weakened when that person is accessible only through the host's summary.

The added JSON separates current participants from optional staging, private roles and deliberately absent/historical people. It identifies 102 physical source objects, not three abstract values repeated at different desks. A letter is a legitimate medium; not every absent person should appear on a map. In particular, do not invent a portrait or an arrival for a missing correspondent, unidentified historical worker, or private family member solely to increase content totals.

Acceptance: make source acquisition occur through a reachable object or an attributed person's actual interaction. Keep evidence-index mapping exact and prevent one generic desk from silently revealing all sources. Respect invitation, privacy and future-event conditions in `presentWhen`.

### H4. Returned hosts lack individualized present-tense responses

Every added returning guest receives the same `words` line in `content.mjs`. `checkIn` marks the return and opens the saved literary panel, while general `talk` commonly returns `c.quote`; regional quotes are often the final *narrator paragraph* of an arrival. Reopening a conclusion is useful as an archive, but does not itself create a new conversation with a returning person.

Acceptance: each returned host needs a short choice-aware response to the hotel now: where the object stands, whether the player adopted its practice, and something occurring in that person's life beyond the completed quest. Do not force recognition of an object still in storage. Preserve a brief response when someone does not wish to talk.

## Medium-priority findings

1. **Historical specificity is thin.** The UI honestly explains that the atlas spans publication periods and is not a literal 1975 shelf. Retain that. Add material and regional specificity to original characters' lives without claiming to recreate the source's plot or period exactly. A single generic desk, garden bed and recipe does not establish a place.
2. **Bibliographic support is uneven.** Some records point to broad author/library pages instead of a particular work or edition. Record edition/translator where relevant, a supported bibliographic claim, and a short paraphrased close-reading note with a location reference. Never paste passages to make a reference appear serious. The [publisher record for Last Evenings on Earth](https://us.macmillan.com/books/9781250352262/lasteveningsonearth/) supports its collection/translator framing; it does not make the original desert shop a source scene.
3. **The work forms often announce their own answer.** A supported statement sits beside obviously irresponsible alternatives. This checks a minimum understanding, but rarely sustains investigation. Show incomplete but credible records and make comparison matter; do not disguise an unsupported conclusion as equal evidence for difficulty's sake.
4. **Instructional caveats intrude into fiction.** The Venice arrival and several task prompts announce that they are fictional and not practical guidance. Keep adaptation boundaries readily available in source records. During the story, use ordinary character language and precise fictional constraints rather than repeatedly addressing an external review process.
5. **Object descriptions need line editing.** Generated strings include constructions such as "In [place] recipe" and "From [host]'s [object]". Produce a grammatical provenance sentence and retain specific wear, ownership and use. The arrival/letter object details are generally stronger than these synthesized descriptions.
6. **Duplicate first names need stable identity.** Current hotel definitions are **Amos Reed**, **Ruth Bennett**, **Nora Das** and **Dr Ada Lin**/**Ada Freeman** in their respective contexts. Ranch Amos and the ranch bookkeeper Ruth must not silently become the hotel orchard keeper or resident writer. The JSON uses route-qualified IDs and retains role labels for unnamed people instead of making newly proposed art aliases canonical.
7. **Reader agency needs acknowledgement.** Free fragment ordering in Lisbon and the Suffolk trail is a sound direction. Let the chosen sequence visibly change the reading path/view, not simply be printed once under the same ending. A different reading need not be graded.

## Route-by-route editorial assessment

These are judgments about this original draft's relationship to its declared reading lens, not verdicts on the referenced books.

| Route / reference | What is working | Revision required before literary acceptance |
|---|---|---|
| Mountains / provisional Black Ball | Box, private letters and ordinary booking create a concrete exclusion problem. | Resolve attribution; make Nicholas available through his own chosen medium, and differentiate public charter from restricted archive. |
| Railway / Train Dreams | Company and family maps plus the physical bridge give memory and labor material form. | Let May's contribution and the detour change the walk; keep uncertainty visible rather than treating one map as a final answer. |
| Vienna / The Hotel New Hampshire | Retirement, curtains and a table offer a warm hospitality conflict. | Strengthen family attachment and loss beyond a generic café rota; preserve the mother's independent future after the scene. |
| Maine / The Hotel New Hampshire | An inn selling an uncertain grief is a distinctive setting and problem. | Let the physical room's ordinary use compete with the exhibit rather than immediately explaining the moral in narration. |
| Writer's town / Garp | Iris's recognizable home turns appropriation into a specific public act. | Iris needs her own voice; Lena's imagination and protectiveness need friction beyond the obvious permission test. |
| Cider valley / The Cider House Rules | Rules written by people who do not live under them carry a clear source connection. | Keep the cost of wages, access and private care concrete; a transport arithmetic puzzle should not stand in for the whole moral pressure. |
| Bells / Owen Meany | Repair dates and witnesses separate event order from later belief. | Allow sustained spiritual uncertainty and personal attachment; do not reduce faith to a record-correction exercise. |
| West / The Grapes of Wrath | Mutual organization, labor and the kitchen's own purchase resist picturesque charity. | Put workers and limited food into actual play; give shared purchasing and a shared meal different material effects. |
| Garden valley / East of Eden | Inherited labels and a water account make family interpretation tangible. | The siblings need individual contradictions and consequences; the ledger must not resolve a family by explanatory aphorism. |
| Ranch / Of Mice and Men | Separate doors and a shared kitchen distinguish companionship from control. | Give Amos and Ruth separate identities and direct requests; tenancy and savings cannot remain interchangeable conclusion paragraphs. |
| Harbor / Cannery Row | The well-meant surprise dinner and mislabeled samples give reciprocal care a recognizable local comedy. | Keep humor and community imperfection, not just consent instruction; let the dinner schedule and lab work visibly differ. |
| Estate / Gatsby | The green lamp, production credit and host's self-invention connect class and longing. | Develop the owner's desire and the observer's involvement; ordinary credit paperwork alone is too narrow a substitute for the declared lens. |
| Motor road / Lolita | The adult-only original cast and refusal to disclose location avoid reenacting abuse. | Show the persuasive original letter, its omissions and the guest's own counter-evidence; merely calling it persuasive removes the experience of unreliable eloquence. |
| Desert / Last Evenings on Earth | Unsettled correspondence, labor and imperfect affection preserve uncertainty without inventing a disappearance's cause. | A collection deserves a note explaining this composite lens; retain social texture and failure, not only another private-mail procedure. |
| Concrete coast / Crash | A binding door and a passenger's access requirements provide safe, concrete repair work. | This is one of the weakest source-specific links. Explore technological estrangement through form, sound and the machine's descriptions without glamorizing injury; a generic hinge repair is insufficient alone. |
| Open road / On the Road | An amplifier promise, return ticket and missed concert give freedom a cost borne by others. | Make itinerary and return timing playable; allow desire and ambivalence to remain after a kept promise. |
| University / Stoner | Repeated attention to an unpublished page offers an unshowy literary commitment. | Let players see actual revision or host a distinct reading hour; avoid treating obscurity itself as a certificate of seriousness. |
| Wilderness / Butcher's Crossing | Uncounted water and a promised order put imagined abundance beside finite work. | The expedition needs environmental resistance and a real stopping rule; a symbolic six-unit allocation should not be its only limit. |
| Mill town / The Heart Is a Lonely Hunter | Jonah's own appointment directly challenges a room's projection onto a listener. | Jonah must communicate for himself; distinguishing speakers in a form is not yet reciprocal communication. |
| Paris / Giovanni's Room | A key, deposit and explanatory letter distinguish material responsibility from self-exoneration. | Let the withheld other life retain specificity; direct return and witnessed return need different encounters without forcing a confession. |
| Country / Maurice | Keys, names and housing conditions make a shared future material. | The partner needs an independent choice and ordinary life; publicity should remain separate from the right to live together. |
| Manor / The Remains of the Day | Empty rooms, obedience and a later annotation resist retroactive innocence. | Preserve the discomfort and professional voice; a modern policy addendum must not imply that correct paperwork settles complicity. |
| Sanatorium / The Magic Mountain | Trolley sounds and different durations of an afternoon are promising formal details. | Allow duration to be experienced through pace and visits; a single correct appointment should not exhaust lived-time ambiguity. |
| Venice / Death in Venice | Beauty, income and a dated notice create a concrete public-truth conflict. | Restore aesthetic self-deception and atmosphere beyond a service notice; move external safety/disclaimer wording out of the arrival. |
| Island / To the Lighthouse | Domestic labor and three perceptions of one afternoon connect strongly to the declared lens. | Let viewpoints change the visible/readable scene and allow the crossing to remain inconclusive; a matching form is a beginning, not the complete formal adaptation. |
| Caribbean / The Old Man and the Sea | Ordinary line work questions a demand for heroic explanation without humiliating the fisherman. | Give the rope labor actual duration and skill; avoid replacing the source's sustained struggle with a single anti-heroic lesson. |
| Festival / The Sun Also Rises | The guest's unchallenged exit distinguishes celebration from compulsory recovery. | Let movement, performance and things unsaid persist; time slots should alter who attends and who can leave. |
| Manhattan / The Catcher in the Rye | A changed museum offers a clear conflict between memory and present reality. | Keep the original adult's distinctive perception and humor; repeated narration telling the player not to control them becomes another form of instruction. |
| Newfoundland / The Shipping News | Labor, a printed name and a visible correction give place and reinvention a material practice. | The worker, editor and advertiser need separate usable voices; traceable correction should be an interaction with an actual page. |
| Wyoming / Brokeback Mountain | A key and dependable address give private love an ordinary future. | Do not make the distant partner automatically present; a recipient-controlled box and desk collection should be different workable arrangements. |
| Ashen road / The Road | Finite food and the inability to narrate distress give care an immediate material limit. | Implement real portions and scarcity; the text's meal arrangement cannot be represented only by cheaper ingredient purchasing. |
| Central Europe / The Unbearable Lightness of Being | One apparently light photograph creates a continuing personal cost. | Let political/history pressures and the photographer's desire remain particular; do not collapse the book's philosophical method into another release form. |
| Lisbon / The Book of Disquiet | Nonfinal fragments, ledger work and a mundane dinner resist an imposed success arc. | Make the reader's sequence and the unhosted archive/hosted hour differ in use. This is a stronger starting point for a form-specific route. |
| Suffolk / The Rings of Saturn | Thread, trade, missing names and present maintenance connect walking to material history. | Stage the walk and its sourced associations; a source-order list should lead out into the environment rather than remain a narrated warning about melancholy. |

## Cast and physical-source checkpoint

`review/audits/literary-cast-and-props.json` covers every route and its three evidence indices. Baseline metadata records 44 defined characters. The draft and staging analysis identifies 94 secondary participant entities, of which 15 are deliberately documentary/offstage. Of 79 possible sprite roles, **40 are marked for current described exchanges or explicit conditional live participation, and 39 are optional expansion**. Only eight secondary people are explicitly named in the existing prose: Nicholas, May Liang, Iris, Amos, Ruth, Lucia, Mina and Jonah.

These figures are a production inventory, not a literary score or a mandate to put every mentioned person on a map. In particular:

- Unnamed people retain relationship/occupation labels. `productionAlias` is internal art organization, not a new canonical name.
- `requiredForCurrentStory`, `presenceEvidence` and `presentWhen` distinguish current exchanges from a later invitation, a conditional witness or a documentary identity.
- Ranch Amos is `lit_ranch_amos`, separate from `amos` / Amos Reed. The ranch bookkeeper is `lit_ranch_ruth`, separate from `ruth` / Ruth Bennett.
- Objects such as a spoken-testimony card are explicitly proposed original framing devices, not invented authentic artifacts from a book.
- The 68 proposed branch behaviors are unimplemented acceptance proposals. Each must change a visible interaction, schedule, access condition or real transaction; a hidden flag or different letter alone does not satisfy that behavior.

## Acceptance sequence for the next review

1. Review actor IDs, names, consent/presence conditions and evidence-index mapping before generating secondary-actor art.
2. Verify the new scene actors in actual play: independent interaction, movement, pause behavior, no testimony collected from an absent actor, no dead/historical people accidentally spawning as hotel guests.
3. Verify each selected branch against its proposed actual effect. Retain narrative differences even where rewards remain equal.
4. Line-edit the in-game voices and source record separately. Test a source-blind reading: if a chapter's label is hidden, can a reader still recognize a distinctive problem and formal approach?
5. Use external human literary readers and representative players for pre-release editorial/value assessment. Automated coverage and this separate AI review remain useful development evidence, not substitutes for that assessment.

No game source files were changed by this audit. The data file is a review/production proposal awaiting implementation and subsequent independent re-review.
