// Choice-specific operations for the original game. This module is pure planning data.
// An available descriptor is NOT proof that its engine/UI action is implemented.
export const practiceOperations = [
  {
    "id": "mountains:charter",
    "route": "mountains",
    "choice": "charter",
    "type": "public_admissions",
    "description": "Show the revised admission notice at the desk; remove any membership test from new reservation interactions.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "mountains:archive",
    "route": "mountains",
    "choice": "archive",
    "type": "restricted_archive",
    "description": "Keep the historical rule inspectable through an archive request; never include Nicholas’s private letters in the public object view.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "railway:layered",
    "route": "railway",
    "choice": "layered",
    "type": "map_overlays",
    "description": "Provide separate company/family/present map overlays with source labels.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "railway:walk",
    "route": "railway",
    "choice": "walk",
    "type": "private_detour",
    "description": "Make a small private memorial area unavailable as a public stop and route the walk around it.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "vienna:shared",
    "route": "vienna",
    "choice": "shared",
    "type": "open_rota",
    "description": "Schedule two neighborhood visitors during a shared-table session; Elisabeth is not assigned a shift.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "vienna:quiet",
    "route": "vienna",
    "choice": "quiet",
    "type": "appointment_hours",
    "description": "Open the neighborhood room only at a displayed appointment window with one visitor at a time.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "maine:room",
    "route": "maine",
    "choice": "room",
    "type": "ordinary_room",
    "description": "Make one ordinary rest booking available without a memorial event or additional questionnaire.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "maine:cabinet",
    "route": "maine",
    "choice": "cabinet",
    "type": "optional_exhibit",
    "description": "Enable a voluntary cabinet reading with dated sources; keep it separate from room allocation.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "writers:rewrite",
    "route": "writers",
    "choice": "rewrite",
    "type": "publicity_hold",
    "description": "Withdraw the poster object until a new permission interaction is completed.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "writers:separate",
    "route": "writers",
    "choice": "separate",
    "type": "separate_publications",
    "description": "Expose fiction and the approved work interview as two separately attributed inspectable objects.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "cider:council",
    "route": "cider",
    "choice": "council",
    "type": "shared_pickup",
    "description": "Enable one scheduled shared-supply collection window with a visible rota.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "cider:privacy",
    "route": "cider",
    "choice": "privacy",
    "type": "private_reservations",
    "description": "Enable individual time reservations without a public reasons field; expose only aggregate review totals.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "bells:voices",
    "route": "bells",
    "choice": "voices",
    "type": "parallel_accounts",
    "description": "Add a memorial-book viewer that preserves each witness and date separately.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "bells:letter",
    "route": "bells",
    "choice": "letter",
    "type": "witness_reading",
    "description": "Schedule a voluntary witnessed letter-reading event; an absent witness’s letter stays unread without permission.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "west:cooperative",
    "route": "west",
    "choice": "cooperative",
    "type": "pooled_purchasing",
    "description": "Apply the existing $1 purchasing reduction when a shared order is placed.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "west:table",
    "route": "west",
    "choice": "table",
    "type": "shared_meal",
    "description": "Offer one optional no-registration meal per day that consumes a real prepared portion and produces no sale income.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "eden:ledger",
    "route": "eden",
    "choice": "ledger",
    "type": "water_account",
    "description": "Persist the measured allocation and let participants enter one dated correction per day.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "eden:garden",
    "route": "eden",
    "choice": "garden",
    "type": "common_plot",
    "description": "Enable a small jointly tended gathering patch with its own visit/care cooldown.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "ranch:trial",
    "route": "ranch",
    "choice": "trial",
    "type": "separate_room_requests",
    "description": "Queue Caleb and Amos as separate trial-stay requests; each can accept a separate room while sharing a kitchen.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "ranch:savings",
    "route": "ranch",
    "choice": "savings",
    "type": "independent_savings",
    "description": "Record two separately withdrawable contributions; do not automatically queue a move-in until both participants elect it.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "harbor:ask",
    "route": "harbor",
    "choice": "ask",
    "type": "agreed_dinner_date",
    "description": "Schedule Ada’s visit at her chosen dinner window rather than immediately.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "harbor:shift",
    "route": "harbor",
    "choice": "shift",
    "type": "work_then_meal",
    "description": "Require a timed local sampling interaction before the simple shared meal becomes available.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "estate:credits",
    "route": "estate",
    "choice": "credits",
    "type": "public_work_credits",
    "description": "Show an ordinary publicly readable production-credit page with approved names.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "estate:agreement",
    "route": "estate",
    "choice": "agreement",
    "type": "per_worker_credit",
    "description": "Provide per-worker publicity choices; a declined credit remains paid in the work record and absent from the public page.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "motor:private",
    "route": "motor",
    "choice": "private",
    "type": "no_confirmation",
    "description": "Do not confirm the guest’s stay in a caller interaction; offer help privately to the guest.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "motor:consent",
    "route": "motor",
    "choice": "consent",
    "type": "recipient_controlled_reply",
    "description": "Give the guest an optional location-free reply/decline action; send nothing without that choice.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "desert:forward",
    "route": "desert",
    "choice": "forward",
    "type": "private_forwarding_queue",
    "description": "Keep one explicit undelivered correspondence item in a private forwarding queue without inventing a response.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "desert:edition",
    "route": "desert",
    "choice": "edition",
    "type": "authorized_reading_copy",
    "description": "Enable the authorized reading copy and source note, without creating a search or a resolved-disappearance event.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "concrete:access",
    "route": "concrete",
    "choice": "access",
    "type": "access_check",
    "description": "Require a stationary clearance check and preserve measured access limitations on the handover card.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "concrete:handover",
    "route": "concrete",
    "choice": "handover",
    "type": "separate_handover",
    "description": "Collect driver and passenger confirmations independently; one does not complete the other.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "openroad:part",
    "route": "openroad",
    "choice": "part",
    "type": "different_arrival_days",
    "description": "Schedule Mina’s return before Owen’s; show two separate itineraries.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "openroad:return",
    "route": "openroad",
    "choice": "return",
    "type": "shared_return_window",
    "description": "Schedule a joint return window while allowing either person to cancel independently.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "university:hour",
    "route": "university",
    "choice": "hour",
    "type": "unranked_reading",
    "description": "Enable the existing voluntary reading gathering with no score or publication requirement.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "university:archive",
    "route": "university",
    "choice": "archive",
    "type": "draft_comparison",
    "description": "Enable a draft/annotation comparison viewer; do not automatically unlock a hosted reading event.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "wilderness:limits",
    "route": "wilderness",
    "choice": "limits",
    "type": "withdrawn_order",
    "description": "Cancel the unverified bulk order and remove it from the supplier list; retain the actual counted stores.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "wilderness:survey",
    "route": "wilderness",
    "choice": "survey",
    "type": "capped_survey",
    "description": "Enable a capped survey visit with a weekly collection limit and explicit stop interaction.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "milltown:learn",
    "route": "milltown",
    "choice": "learn",
    "type": "paid_communication_session",
    "description": "Offer a scheduled paid communication workshop; Jonah may accept or decline independently.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "milltown:decenter",
    "route": "milltown",
    "choice": "decenter",
    "type": "rotating_host",
    "description": "Rotate the gathering’s host and allow the meeting to continue without Jonah being present.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "paris:return",
    "route": "paris",
    "choice": "return",
    "type": "direct_property_return",
    "description": "Complete return of the key and confirmed deposit before unlocking an optional letter offer.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "paris:witness",
    "route": "paris",
    "choice": "witness",
    "type": "witness_appointment",
    "description": "Schedule an agreed witness and require a counted receipt; the emotional explanation remains a separate optional object.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "country:ordinary",
    "route": "country",
    "choice": "ordinary",
    "type": "ordinary_named_tenancy",
    "description": "Enable two named tenants and mail recipients without any publicity prompt.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "country:chosen",
    "route": "country",
    "choice": "chosen",
    "type": "optional_publication",
    "description": "Keep ordinary tenancy active while adding a separate two-person opt-in publication interaction.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "manor:record",
    "route": "manor",
    "choice": "record",
    "type": "refusal_archive",
    "description": "Keep gloves, the refusal and the room ledger together in a read-only sourced archive.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "manor:account",
    "route": "manor",
    "choice": "account",
    "type": "questioned_instructions",
    "description": "Enable a staff question-and-review interaction before an unusual guest instruction is carried out; keep the old archive unchanged.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "sanatorium:time",
    "route": "sanatorium",
    "choice": "time",
    "type": "guest_quiet_window",
    "description": "Let the guest set a real no-visit window; NPC visitors wait or leave during it.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "sanatorium:invitation",
    "route": "sanatorium",
    "choice": "invitation",
    "type": "per_visit_invitation",
    "description": "Ask accept/decline before each proposed visit without removing the next invitation after a decline.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "venice:visible",
    "route": "venice",
    "choice": "visible",
    "type": "dated_service_board",
    "description": "Show dated suspended services beside booking options; disabled services remain unavailable until the board changes.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "venice:choice",
    "route": "venice",
    "choice": "choice",
    "type": "booked_guest_contact",
    "description": "Queue already-booked guests for a keep/postpone/cancel confirmation before arrival.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "island:crossing",
    "route": "island",
    "choice": "crossing",
    "type": "scheduled_crossing",
    "description": "Enable a timed boat crossing to a lighthouse viewpoint without changing or deleting the family’s conflicting accounts.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "island:perspectives",
    "route": "island",
    "choice": "perspectives",
    "type": "parallel_memories",
    "description": "Keep three separately attributed accounts inspectable and allow a later boat appointment; crossing is not required to complete the archive.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "caribbean:purchase",
    "route": "caribbean",
    "choice": "purchase",
    "type": "bounded_fish_orders",
    "description": "Offer fish orders with a displayed available quantity and the option of no supply on a later day.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "caribbean:work",
    "route": "caribbean",
    "choice": "work",
    "type": "paid_line_work",
    "description": "Enable a bounded timed rope-repair job that pays for work and grants no invented fish haul.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "festival:exit",
    "route": "festival",
    "choice": "exit",
    "type": "unquestioned_exit",
    "description": "Maintain a usable route to the upstairs door; leaving the music does not trigger a participation question.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "festival:earlier",
    "route": "festival",
    "choice": "earlier",
    "type": "early_music_window",
    "description": "Move one optional music event to an earlier time so guests with early departures can attend.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "manhattan:map",
    "route": "manhattan",
    "choice": "map",
    "type": "optional_directions",
    "description": "Show the verified location and optional company; do not schedule or follow Kit automatically.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "manhattan:meeting",
    "route": "manhattan",
    "choice": "meeting",
    "type": "changeable_appointment",
    "description": "Create a player-visible meeting time with a cancel/change option and an independent Kit arrival.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "newfoundland:correction",
    "route": "newfoundland",
    "choice": "correction",
    "type": "visible_correction",
    "description": "Publish the corrected page with a link to the retained earlier page and evidence dates.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "newfoundland:account",
    "route": "newfoundland",
    "choice": "account",
    "type": "checking_workflow",
    "description": "Add a practical source-check step to the next local report, with advertising recorded separately.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "wyoming:mailbox",
    "route": "wyoming",
    "choice": "mailbox",
    "type": "recipient_keyed_box",
    "description": "Enable correspondence collection from the placed box by its recipient or an explicitly authorized person.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "wyoming:handover",
    "route": "wyoming",
    "choice": "handover",
    "type": "named_desk_collection",
    "description": "Enable named collection and forwarding at the desk without requiring a physical box or employer field.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "ashenroad:supplies",
    "route": "ashenroad",
    "choice": "supplies",
    "type": "visible_aid_allocation",
    "description": "Allocate actual available meal portions through a visible daily supply ledger that recipients can question.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "ashenroad:meal",
    "route": "ashenroad",
    "choice": "meal",
    "type": "bounded_hot_meal",
    "description": "Enable one limited no-hardship-test hot portion per day, consumed from prepared food with no sale income.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "prague:redact",
    "route": "prague",
    "choice": "redact",
    "type": "public_redacted_photo",
    "description": "Display a distinct AI-authored redacted photograph variant and label its alteration; retain the original under restricted access.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "prague:sealed",
    "route": "prague",
    "choice": "sealed",
    "type": "public_empty_street",
    "description": "Display an authorized empty-street detail and explanation; the full original never appears in the public room view.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "lisbon:fragments",
    "route": "lisbon",
    "choice": "fragments",
    "type": "preserved_fragment_order",
    "description": "Expose the player’s exact chosen reading order at the desk, with other readings acknowledged.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "lisbon:reading",
    "route": "lisbon",
    "choice": "reading",
    "type": "no_summary_gathering",
    "description": "Enable a voluntary reading event without a concluding speech requirement; attendance can end early.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "suffolk:traces",
    "route": "suffolk",
    "choice": "traces",
    "type": "sourced_walk_markers",
    "description": "Expose three source-labeled physical trail stops in the player’s preserved order and credit current maintenance.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  },
  {
    "id": "suffolk:open",
    "route": "suffolk",
    "choice": "open",
    "type": "revisable_archive",
    "description": "Enable dated corrections in the local archive and keep uncertain links explicitly unresolved.",
    "status": "requires-engine-integration",
    "acceptance": "The branch must change the available interaction, schedule, access rule or real inventory transaction described here; a changed letter or hidden flag alone does not pass."
  }
];

// These timings, caps and transaction sizes are proposed game balancing values,
// not facts from a novel. Operations that need UI, actors or persistence remain
// explicitly unimplemented until the engine performs their stated transaction.
const mechanisms = {
 public_admissions:{kind:'booking',admissions:'ordinary',membershipTest:false,publicNotice:true},
 restricted_archive:{kind:'archive',publicLetters:false,access:'request',materials:['institutional-rule'],restricted:['private-letters']},
 map_overlays:{kind:'comparison',layers:['company','family','present'],separateAttribution:true},
 private_detour:{kind:'walk',excludedStops:['private-memorial'],requires:['honor-private-detour'],minutes:25},
 open_rota:{kind:'shared-table',capacity:2,minutes:30,requiredHost:false,places:['dining','library'],freeSeat:true},
 appointment_hours:{kind:'appointment',capacity:1,minutes:20,window:[900,1020],requires:['accepted-appointment'],places:['library']},
 ordinary_room:{kind:'booking',bookingMode:'ordinary-rest',memorialAttendanceRequired:false},
 optional_exhibit:{kind:'archive',access:'optional',materials:['letter','dated-brochure','uncertainty-label'],linkedToBooking:false},
 publicity_hold:{kind:'publication',posterVisible:false,requires:['new-detail-permission'],publishAfterPermission:true},
 separate_publications:{kind:'comparison',materials:['fiction','approved-work-interview'],separatePermissions:true,separateAttribution:true},
 shared_pickup:{kind:'collection',window:[780,900],capacity:2,requires:['published-rota','counted-stock'],minutes:15},
 private_reservations:{kind:'appointment',capacity:1,requires:['accepted-appointment'],privateReasons:true,publicReview:'aggregate-only',minutes:15},
 parallel_accounts:{kind:'comparison',materials:['witness-accounts','dated-maintenance-record'],separateAttribution:true},
 witness_reading:{kind:'reading',window:[1020,1110],minutes:30,requires:['permission-for-each-letter'],places:['library'],attendanceOptional:true},
 pooled_purchasing:{kind:'purchase',supplyDiscount:1,stackDiscount:false,requires:['actual-purchase']},
 shared_meal:{kind:'walk-in-meal',preparedPortions:1,capacity:1,perDay:1,revenue:0,minutes:15,places:['dining'],requires:['prepared-portion'],registrationRequired:false},
 water_account:{kind:'ledger',datedCorrection:true,correctionsPerDay:1,requires:['retain-original-reading']},
 common_plot:{kind:'gather',perDay:1,careMinutes:15,item:'litfood_eden',quantity:1,requires:['care-before-gather'],scope:'eden'},
 separate_room_requests:{kind:'booking',requests:['Caleb','Amos'],independentAcceptance:true,sharedKitchen:true,automaticMoveIn:false},
 independent_savings:{kind:'accounts',accountHolders:['Caleb','Amos'],separateWithdrawals:true,automaticMoveIn:false,requires:['explicit-owner-withdrawal']},
 agreed_dinner_date:{kind:'appointment-meal',window:[1080,1140],minutes:30,requires:['Ada-accepted-date','prepared-portion'],preparedPortions:1,revenue:0,places:['dining']},
 work_then_meal:{kind:'work-meal',workMinutes:20,minutes:15,requires:['sampling-completed','prepared-portion'],preparedPortions:1,revenue:0,scope:'harbor'},
 public_work_credits:{kind:'archive',access:'public',materials:['approved-production-credits'],gratitudeBiography:false},
 per_worker_credit:{kind:'permissions',requires:['each-worker-publicity-choice'],payIndependentOfPublicity:true,retain:['private-pay-record'],withheldNameReasonPublic:false},
 no_confirmation:{kind:'correspondence',confirmStay:false,discloseAddress:false,optionalHelp:'private'},
 recipient_controlled_reply:{kind:'correspondence',confirmStay:false,discloseAddress:false,reply:'recipient-opt-in',allowDecline:true,returnAddressRequired:false},
 private_forwarding_queue:{kind:'correspondence',queue:'private-pending',automaticReply:false,requires:['explicit-recipient-routing']},
 authorized_reading_copy:{kind:'archive',access:'authorized-copy',materials:['authorized-pages','limits-of-introduction'],resolvedDisappearance:false},
 access_check:{kind:'inspection',minutes:15,requires:['stationary-clearance-check'],retain:['checked','untested'],scope:'concrete'},
 separate_handover:{kind:'handover',requires:['driver-confirmation','passenger-confirmation'],independentConfirmations:true,scope:'concrete'},
 different_arrival_days:{kind:'itinerary',arrivals:'separate',MinaBeforeOwen:true,independentCancellation:true},
 shared_return_window:{kind:'itinerary',arrivals:'joint-window',independentCancellation:true,attendanceGuaranteed:false},
 unranked_reading:{kind:'reading',window:[990,1110],minutes:45,places:['library','dining'],attendanceOptional:true,publicationRequired:false,ranked:false,preparedPortions:1,requires:['prepared-portion'],revenue:0},
 draft_comparison:{kind:'comparison',materials:['draft','annotation'],requires:['both-writers-permission'],withheldPrivateNote:true,unlocksReading:false},
 withdrawn_order:{kind:'supply-control',unverifiedOrderAvailable:false,grantStock:0,retainCountedStock:true},
 capped_survey:{kind:'survey',weeklyVisitLimit:1,minutes:30,requires:['survey-permission'],canStop:true,grantStock:0,scope:'wilderness'},
 paid_communication_session:{kind:'workshop',minutes:30,places:['library'],requires:['agreed-tutor-fee','optional-participant-invitations'],costRequiresAgreement:true,JonahAttendanceRequired:false},
 rotating_host:{kind:'discussion',minutes:30,places:['library'],hostMode:'rotate',JonahAttendanceRequired:false,requires:['chosen-host'],attendanceOptional:true},
 direct_property_return:{kind:'handover',order:['count-key-and-deposit','return-property','offer-letter-separately'],scope:'paris'},
 witness_appointment:{kind:'handover',requires:['both-parties-accept-witness','counted-receipt'],scope:'paris',witnessSignsFor:'property-only'},
 ordinary_named_tenancy:{kind:'booking',tenants:2,namedRecipients:2,publicityPrompt:false,relationshipExplanation:false},
 optional_publication:{kind:'permissions',tenants:2,publicityPrompt:'separate-opt-in',requires:['both-persons-publicity-permission'],tenancyIndependentOfPermission:true},
 refusal_archive:{kind:'archive',materials:['gloves','refusal','room-ledger'],access:'read-only',inventedGuestAfterlife:false},
 questioned_instructions:{kind:'staff-review',requires:['named-contact','recorded-question','review-before-action'],retainArchive:true},
 guest_quiet_window:{kind:'quiet',mode:'guest-selected-window',requires:['guest-selected-start-and-end'],visitorsWait:true},
 per_visit_invitation:{kind:'appointment',mode:'per-visit-consent',requires:['this-visit-accepted'],allowDecline:true,declineCancelsFuture:false},
 dated_service_board:{kind:'service-notice',dated:true,requires:['service-status-matches-board'],disabledServiceBookable:false},
 booked_guest_contact:{kind:'arrival-confirmation',options:['keep','postpone','cancel'],requires:['contact-before-arrival'],cancelIsBetrayal:false},
 scheduled_crossing:{kind:'crossing',minutes:30,scope:'island',requires:['accepted-boat-time'],reconcileMemories:false},
 parallel_memories:{kind:'comparison',separateAttribution:true,materials:['three-accounts'],crossingRequired:false,laterAppointment:true},
 bounded_fish_orders:{kind:'supply-order',item:'litfood_caribbean',maximumQuantity:2,requires:['displayed-available-stock'],allowNoSupply:true,priceRequiresQuote:true},
 paid_line_work:{kind:'paid-job',minutes:25,requires:['agreed-line-work-fee'],moneyRequiresRecordedFee:true,fishGranted:0,scope:'caribbean'},
 unquestioned_exit:{kind:'late-music',window:[1140,1260],minutes:30,places:['dining'],exit:'unquestioned',requires:['clear-exit','prepared-portion'],preparedPortions:1,revenue:0,quietUseProtected:true},
 early_music_window:{kind:'early-music',window:[960,1080],minutes:30,places:['dining'],requires:['advance-musician-notice','prepared-portion'],preparedPortions:1,revenue:0,lateSetRemainsAvailable:true,exit:'unquestioned',quietUseProtected:true},
 optional_directions:{kind:'directions',followGuest:false,automaticAppointment:false,requires:['verified-current-location']},
 changeable_appointment:{kind:'appointment',minutes:20,requires:['agreed-meeting-time'],allowCancellation:true,allowChange:true,automaticFollowing:false},
 visible_correction:{kind:'publication',requires:['retain-old-page','dated-correction','source-index'],silentReplacement:false},
 checking_workflow:{kind:'report-workflow',requires:['source-check','separate-advertising-record'],publishWithoutCheck:false},
 recipient_keyed_box:{kind:'correspondence',method:'recipient-key',requires:['placed-letterbox','recipient-key-or-authorization'],discloseAddress:false},
 named_desk_collection:{kind:'correspondence',method:'named-desk-collection',requires:['recipient-name-and-method'],requiresBox:false,employerField:false,discloseAddress:false},
 visible_aid_allocation:{kind:'meal-allocation',preparedPortions:1,capacity:1,perDay:1,minutes:15,places:['dining'],requires:['prepared-portion','visible-count','objection-route'],revenue:0,hardshipPerformance:false},
 bounded_hot_meal:{kind:'walk-in-meal',preparedPortions:1,capacity:1,perDay:1,minutes:15,places:['dining'],requires:['prepared-portion','published-cap'],revenue:0,hardshipPerformance:false},
 public_redacted_photo:{kind:'image-display',variant:'authorized-redacted',requires:['AI-generated-authorized-variant','alteration-label'],publicOriginal:false,restrictedNegative:true},
 public_empty_street:{kind:'image-display',variant:'authorized-empty-street',requires:['AI-generated-authorized-detail','withholding-explanation'],publicOriginal:false,restrictedNegative:true},
 preserved_fragment_order:{kind:'comparison',orderFrom:'saved-work-answer',requires:['preserve-click-order'],materials:['chosen-pages'],upliftingEndingRequired:false},
 no_summary_gathering:{kind:'reading',window:[990,1140],minutes:30,places:['library','dining'],preparedPortions:1,requires:['prepared-portion'],revenue:0,attendanceOptional:true,closingSpeech:false},
 sourced_walk_markers:{kind:'walk',minutes:30,scope:'suffolk',orderFrom:'saved-work-answer',stops:3,requires:['source-labels','maintenance-credit']},
 revisable_archive:{kind:'archive',datedCorrection:true,retainEarlierVersions:true,uncertainLinks:'explicit',access:'revisable'}
};

const eventKinds=new Set(['shared-table','appointment-meal','work-meal','reading','workshop','discussion','late-music','early-music']);
const homePlaces=new Set(['lobby','dining','library','kitchen']);

function contextFor(state, operation, mechanism){
 const conditions=[];
 if(mechanism.scope)conditions.push({id:'place',met:state.place===mechanism.scope,description:`Travel to ${mechanism.scope}.`});
 if(mechanism.places)conditions.push({id:'place',met:mechanism.places.includes(state.place),description:`Use ${mechanism.places.join(' or ')}.`});
 if(mechanism.window)conditions.push({id:'window',met:Number.isFinite(state.minutes)&&state.minutes>=mechanism.window[0]&&state.minutes+(mechanism.minutes||0)<=mechanism.window[1],description:'Begin and finish inside the displayed time window.'});
 // Only recipe output ids are food portions. Flour, fish and ingredients never
 // satisfy this check. The caller supplies the actual prepared recipe ids.
 if(mechanism.preparedPortions)conditions.push({id:'prepared-portion',met:null,description:`The engine must select and consume ${mechanism.preparedPortions} prepared recipe portion; ingredients do not qualify.`});
 if(mechanism.perDay)conditions.push({id:'daily-limit',met:!(state.daily?.practiceOperations||[]).includes(operation.id),description:`At most ${mechanism.perDay} transaction for this operation today.`});
 if(operation.type==='recipient_keyed_box')conditions.push({id:'placed-letterbox',met:Object.entries(state.layouts||{}).some(([place,objects])=>(homePlaces.has(place)||/^room\d+$/.test(place))&&(objects||[]).some(o=>o.type==='lit_wyoming')),description:'The actual home letterbox must be placed; a regional sample or a stored box does not count.'});
 // Unknown permissions are not silently considered met. These requirements
 // need actual event records, actors or dedicated UI rather than a narrative flag.
 for(const requirement of mechanism.requires||[])if(!conditions.some(c=>c.id===requirement))conditions.push({id:requirement,met:null,description:`Engine must verify: ${requirement}.`});
 return conditions;
}

/**
 * Pure interpretation of enabled, completed, choice-consistent practices.
 * Numeric/boolean outputs are intended rules for engine integration. Nothing
 * here spends money, creates inventory, grants consent or asserts implementation.
 * `operations[].ready` remains false while any real prerequisite is unverified.
 */
export function practiceEffects(state){
 const result={status:'rules-only',supplyDiscount:0,privacy:false,quietHours:[],eventRoutes:[],eventOptions:[],sharedTableRoutes:[],walkInMealRoutes:[],archiveRoutes:[],correspondence:[],bookingRules:[],supplyRules:[],operations:[],unimplementedOperations:[]};
 for(const operation of practiceOperations){
  const progress=state?.literary?.progress?.[operation.route],policy=state?.literary?.policies?.[operation.route];
  if(progress?.stage!=='complete'||progress.choice!==operation.choice||policy?.enabled!==true)continue;
  // Missing choice is accepted for older valid saves; a contradictory policy
  // choice never grants a benefit from an ending the player did not select.
  if(policy.choice!==undefined&&policy.choice!==operation.choice)continue;
  const mechanism=structuredClone(mechanisms[operation.type]);
  const conditions=contextFor(state,operation,mechanism);
  const proposed={...operation,mechanism,conditions,implemented:false,ready:false,prerequisitesMet:conditions.every(c=>c.met===true)};
  result.operations.push(proposed);result.unimplementedOperations.push(operation.id);
  if(mechanism.supplyDiscount)result.supplyDiscount=Math.max(result.supplyDiscount,mechanism.supplyDiscount);
  if(mechanism.kind==='correspondence'){
   result.privacy=true;result.correspondence.push(proposed);
  }
  if(mechanism.kind==='booking'||operation.route==='country')result.bookingRules.push(proposed);
  if(mechanism.kind==='quiet'||operation.type==='per_visit_invitation')result.quietHours.push(proposed);
  if(eventKinds.has(mechanism.kind)){
   result.eventRoutes.push(operation.route);result.eventOptions.push(proposed);
  }
  if(mechanism.kind==='shared-table')result.sharedTableRoutes.push(operation.route);
  if(['walk-in-meal','meal-allocation'].includes(mechanism.kind))result.walkInMealRoutes.push(operation.route);
  if(['archive','comparison','image-display','publication'].includes(mechanism.kind))result.archiveRoutes.push(operation.route);
  if(['purchase','supply-control','survey','supply-order','gather'].includes(mechanism.kind))result.supplyRules.push(proposed);
 }
 return result;
}
