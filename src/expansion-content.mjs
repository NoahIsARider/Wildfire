/** Production content contract. Definitions do not execute purchases or services.
 * Coordinates use the existing 32 × 20 logical grid and bottom-edge prop anchors.
 * No scene is flattened into a background: every listed object remains editable.
 */
const prop=(id,type,x,y,extra={})=>({id,type,x,y,...extra});
const portal=(id,targetMap,x=18,y=19.2,label='Return')=>prop(id,'door',x,y,{fixed:true,action:'local-travel',targetMap,label});
const station=(id,type,x,y,serviceId,label)=>prop(id,type,x,y,{fixed:true,action:'local-service',serviceId,label});
const gate=(summary,...all)=>({summary,all});
const flag=key=>({type:'flag',key});
const completed=id=>flag(`completed_${id}`);
const exp=id=>({type:'expansion',id});
const count=(key,minimum)=>({type:'count',key,minimum});
const relation=(id,minimum)=>({type:'relationship',id,minimum});
const shell=(id,objects,exit='lobby')=>[
 prop(`${id}-window`,'window',12,5.8),prop(`${id}-sconce`,'sconce',23,5.8),
 prop(`${id}-rug`,'rug',13.7,15.9),...objects,portal(`${id}-exit`,exit)
];
const operation=(type,description,fields={})=>({type,description,...fields});
export const expansionGrid={columns:32,rows:20,entry:{x:18,y:16.8},coordinateSystem:'bottom-edge anchors',integrationStatus:'content-defined; runtime integration required'};

export const additionalGuestRoomPlans=[
 {id:'room6',index:6,number:107,name:'The Orchard Room',rate:26,trait:'garden',expansionId:'guest_wing',layout:[prop('bed','bed',8,10),prop('desk','desk',24,10),prop('chair','armchair',24,15),prop('window','window',13,5.8),prop('rug','rug',12,14),prop('plant','fern',27,7),prop('lamp','lamp',11,9.5),portal('exit','exp_guest_wing')]},
 {id:'room7',index:7,number:108,name:'The North Room',rate:24,trait:'quiet',expansionId:'guest_wing',layout:[prop('bed','bed',24,10),prop('desk','desk',8,10),prop('chair','armchair',9,15),prop('window','window',18,5.8),prop('rug','braidedrug',14,14),prop('lamp','lamp',21,9.5),prop('books','bookcase',6,7),portal('exit','exp_guest_wing')]},
 {id:'room8',index:8,number:109,name:'The Garden Room',rate:30,trait:'garden',expansionId:'guest_wing',layout:[prop('bed','bed',8,10),prop('sofa','sofa',23,10),prop('table','coffeetable',24,14),prop('window','window',16,5.8),prop('rug','rug',12,14),prop('plant','fern',27,7),prop('lamp','lamp',11,9.5),portal('exit','exp_guest_wing')]},
 {id:'room9',index:9,number:110,name:'The Eaves Room',rate:22,trait:'affordable',expansionId:'guest_wing',layout:[prop('bed','bed',9,10),prop('desk','desk',23,9),prop('chair','chair',24,14),prop('window','window',15,5.8),prop('rug','braidedrug',13,14),prop('lamp','lamp',12,9),prop('painting','painting',22,5),portal('exit','exp_guest_wing')]}
];

export const expansionLayouts={
 exp_guest_wing:shell('wing',[
  portal('room107','room6',8,6.8,'Room 107'),portal('room108','room7',14,6.8,'Room 108'),
  portal('room109','room8',21,6.8,'Room 109'),portal('room110','room9',27,6.8,'Room 110'),
  prop('wing-bench','windowbench',9,13),prop('wing-flowers','flowers',25,12),
  station('wing-register','desk',25,15,'guest_wing_register','Guest wing register')]),
 exp_restaurant:shell('restaurant',[
  station('pass','counter',23,8,'restaurant_service','Dinner service'),
  prop('range','stove',6.5,8.5),prop('pantry','pantry',12,7),
  prop('table-one','diningtable',9,12),prop('table-two','diningtable',24,13),
  prop('table-three','diningtable',10,17),prop('chair-one','diningchair',11,12),prop('chair-two','diningchair',26,13)]),
 exp_ballroom:shell('ballroom',[
  station('piano','piano',7,8.6,'formal_evening','Arrange an evening'),
  prop('refreshments','counter',24,8),prop('seats-left','windowbench',7,15),
  prop('seats-right','windowbench',25,15),prop('flowers','flowers',25,7),prop('clock','clock',28,8)]),
 exp_cafe:shell('cafe',[
  station('coffee-service','counter',23,8.5,'cafe_service','Coffee and pastry service'),
  prop('pastry-pantry','pantry',27,8),prop('table-one','coffeetable',9,11),
  prop('table-two','coffeetable',24,15),prop('chair-one','chair',7,11),prop('chair-two','chair',26,15),
  prop('books','bookcase',7,7)]),
 exp_shelter:shell('shelter',[
  station('care-station','counter',23,8,'animal_care','Prepare food and enrichment'),
  prop('supply','pantry',27,8),prop('rest-mat','braidedrug',9,12),prop('quiet-bench','windowbench',9,16),
  prop('plant','fern',6,7),portal('enclosure-door','garden',27,15,'Protected garden enclosure')]),
 exp_workshop:shell('workshop',[
  station('workbench','counter',10,10,'advanced_crafting','Furniture workbench'),
  station('repair-bench','desk',24,14,'furniture_repair','Repair a piece'),
  prop('storage','pantry',25,7),prop('stool','stool',12,13),prop('clock','clock',6.5,8)]),
 exp_mountain_annex:shell('mountain-annex',[
  station('hearth','fireplace',7.5,8.5,'winter_preparation','Prepare winter accommodation'),
  prop('blanket-cupboard','pantry',25,7.5),prop('seat','armchair',10,12),prop('table','coffeetable',12,13),
  prop('windowseat','windowbench',24,12),portal('north-room','room7',27,16,'North Room; guest wing required')]),
 exp_community_kitchen:shell('community-kitchen',[
  station('shared-table','diningtable',10,12,'shared_meal','Set a shared table'),
  prop('second-table','diningtable',24,14),prop('range','stove',7,8),prop('pantry','pantry',24,7),
  prop('prep','counter',14,8),prop('stool-one','stool',8,14),prop('stool-two','stool',26,16)]),
 exp_recording_room:shell('recording-room',[
  station('instrument','piano',9,9,'record_performance','Arrange an original performance'),
  station('recording-desk','desk',24,10,'listen_recording','Session archive'),
  prop('listeners','sofa',9,15),prop('lamp','lamp',27,10),prop('notes','bookcase',25,7)]),
 exp_garden_suites:shell('garden-suites',[
  station('stay-register','desk',24,9,'extended_stay','Arrange a longer stay'),
  prop('sofa','sofa',8,10),prop('table','coffeetable',9,14),prop('reading-chair','armchair',24,15),
  prop('plant','fern',27,7),portal('garden-door','garden',7,17,'Shared garden'),
  portal('family-room','room8',27,16,'Garden Room; guest wing required')]),
 exp_garage:shell('garage',[
  station('dispatch','desk',24,9,'shuttle_dispatch','Plan a road shuttle'),
  prop('tools','counter',8,9),prop('supply','pantry',7,14),prop('waiting','windowbench',24,15),
  prop('clock','clock',27,7),prop('luggage','luggage',25,12)])
};
for(const room of additionalGuestRoomPlans) expansionLayouts[room.id]=room.layout;

export const expansionDefs=[
 {id:'guest_wing',name:'Additional Guest Wing',mapId:'exp_guest_wing',price:900,materials:{timber:24},
  unlock:gate('Welcome twelve paying guests and establish regular accommodation income.',count('totalGuests',12)),
  function:operation('extend_room_registry','Add four separately furnished and bookable rooms, not a multiplier.',{roomIds:['room6','room7','room8','room9'],capacityBefore:6,capacityAfter:10,serviceId:'guest_wing_register',requires:'Room arrays, checkout, cleaning, guest assignment and room navigation must all support ten rooms.'})},
 {id:'library',name:'Library',mapId:'library',price:300,materials:{timber:8},
  unlock:gate('Earn the resident writer’s trust.',relation('ruth',2)),
  legacyOwnership:{flag:'library',preserveExistingLayout:true,chargeAgain:false,existingRenovationPrice:60},
  function:operation('literary_evening','Schedule a reading, choose a discovered text and hear attendees respond.',{serviceId:'library_reading',durationMinutes:60,maximumPerDay:1,requires:'Reuse the existing library layout and its current renovation save flag. Do not create a second library or erase placed furniture.'})},
 {id:'restaurant',name:'Restaurant',mapId:'exp_restaurant',price:500,materials:{timber:12},
  unlock:gate('Renovate the kitchen and serve ten meals.',flag('kitchenRenovated'),count('totalMeals',10)),
  function:operation('meal_service','Prepare a finite dinner service using known recipes and actual ingredients.',{serviceId:'restaurant_service',maximumPerDay:1,portionLimit:6,durationMinutes:90,consume:'Ingredient quantities for selected recipe multiplied by portions.',output:'Prepared meals are served to actual present guests; settlement uses only consumed servings.',requires:'Persist kitchenRenovated through an explicit kitchen repair; do not silently treat this new flag as already true.'})},
 {id:'ballroom',name:'Ballroom',mapId:'exp_ballroom',price:1100,materials:{timber:28},
  unlock:gate('Return from the Green Light Estate.',completed('estate')),
  function:operation('host_formal_event','Seat invited guests, serve refreshments and stage a live musical evening.',{serviceId:'formal_evening',minimumAttendees:2,preparedMealCost:3,durationMinutes:120,maximumPerDay:1,requires:'Attendee reservations, an event timeline and an original performance cue; guests may decline.'})},
 {id:'cafe',name:'European Café',mapId:'exp_cafe',price:450,materials:{timber:10},
  unlock:gate('Return from the Austrian Quarter.',completed('vienna')),
  function:operation('cafe_tray','Serve paired drinks and pastries to seated customers.',{serviceId:'cafe_service',drinkRecipeIds:['tea','berrytea'],pastryRecipeIds:['pie','litmeal_vienna'],maximumTraysPerDay:6,durationMinutes:30,requires:'Coffee is a separate ingredient/recipe/icon dependency, not tea relabelled as coffee. Known-recipe gates and actual serving stock apply.'})},
 {id:'shelter',name:'Animal Shelter',mapId:'exp_shelter',price:600,materials:{timber:18},
  unlock:gate('Return from River Ranch.',completed('ranch')),
  function:operation('animal_care','Prepare species-appropriate food, inspect bedding and offer optional enrichment.',{serviceId:'animal_care',animals:['dog','bear'],maximumPerAnimalPerDay:1,durationMinutes:30,requires:'Individual care state and veterinary-approved fictional care requirements. The bear retains a protected outdoor enclosure; no purchased animal production, forced affection or new species claimed.'})},
 {id:'workshop',name:'Workshop',mapId:'exp_workshop',price:550,materials:{timber:16},
  unlock:gate('Restore the Forgotten Railway connection.',completed('railway')),
  function:operation('craft_furniture','Convert measured supplies into a real movable furniture-stock item.',{serviceId:'advanced_crafting',durationMinutes:60,crafts:[{type:'stool',materials:{timber:2},fee:3},{type:'chair',materials:{timber:4},fee:6},{type:'desk',materials:{timber:7},fee:12}],repairServiceId:'furniture_repair',requires:'Atomic consumption and stock insertion; repair must target an actually damaged object.'})},
 {id:'mountain_annex',name:'Mountain Annex',mapId:'exp_mountain_annex',price:950,materials:{timber:22},
  unlock:gate('Return from the White Mountains and build the guest wing.',completed('mountains'),exp('guest_wing')),
  function:operation('winter_accommodation','Prepare existing North and Eaves rooms for cold-weather stays.',{serviceId:'winter_preparation',roomIds:['room7','room9'],season:'winter',durationMinutes:60,maximumPerDay:1,requires:'Persistent room warmth and linen readiness, winter guest needs and actual heating supply definitions. This dayroom adds no unlisted bedrooms.'})},
 {id:'community_kitchen',name:'Community Kitchen',mapId:'exp_community_kitchen',price:400,materials:{timber:10},
  unlock:gate('Return from the Long Road West.',completed('west')),
  function:operation('shared_meal','Offer prepared food to residents at a common table without a cover charge.',{serviceId:'shared_meal',minimumPortions:2,maximumPortions:6,durationMinutes:90,maximumPerDay:1,requires:'Consume real meal inventory, seat willing attendees and persist a shared-meal memory. Participation never requires disclosing hardship.'})},
 {id:'recording_room',name:'Recording Room',mapId:'exp_recording_room',price:800,materials:{timber:18},
  unlock:gate('Build a sustained relationship with Leo.',relation('leo',4)),
  function:operation('record_original_session','Perform, save a session record and replay its original or licensed audio.',{serviceId:'record_performance',archiveServiceId:'listen_recording',durationMinutes:120,maximumPerDay:1,requires:'Original recording assets, performer consent and a persistent session archive. A text notification is not an audio recording.'})},
 {id:'garden_suites',name:'Garden Suites',mapId:'exp_garden_suites',price:1200,materials:{timber:26},
  unlock:gate('Return from Garden Valley and build the guest wing.',completed('eden'),exp('guest_wing')),
  function:operation('extended_stay_booking','Reserve the existing garden-facing rooms across several nights with a shared family dayroom.',{serviceId:'extended_stay',roomIds:['room4','room8'],minimumNights:3,maximumNights:7,requires:'Multi-night reservation conflicts, meals, cleaning access, optional family guests and checkout settlement. Room count remains ten.'})},
 {id:'garage',name:'Vehicle Garage',mapId:'exp_garage',price:1300,materials:{timber:24},
  unlock:gate('Return from the Concrete Coast.',completed('concrete')),
  function:operation('road_shuttle','Dispatch a booked shuttle with luggage, a return time and a delegated hotel manager.',{serviceId:'shuttle_dispatch',eligibleRouteIds:['motor','concrete','openroad','west','wilderness','ashenroad'],dispatchFare:8,delegationFee:5,durationMinutes:45,maximumPerDay:2,requires:'Travel safety, unlock and delegation checks plus a vehicle art asset. No overseas destinations, undefined fuel items or freely duplicated travel rewards.'})}
];
export const expansionById=Object.fromEntries(expansionDefs.map(e=>[e.id,e]));

// One connected, walkable home-region graph. Portals are explicit integration contracts.
export const maplewoodLayouts={
 maplewood_town:[
  prop('town-maple','maple',7,8),prop('town-bench','bench',9,14),prop('town-flowers','herbbed',24,13),
  portal('hotel','lobby',18,19.2,'The Hotel'),portal('station','maplewood_station',8,6.8,'Railway Station'),
  portal('store','maplewood_store',14,6.8,'General Store'),portal('books','maplewood_bookshop',21,6.8,'Bookshop'),
  portal('post','maplewood_post',27,6.8,'Post Office'),portal('hall','maplewood_hall',27,16,'Community Hall'),
  portal('workshop','maplewood_workshop',6.5,16,'Workshop'),portal('forest','maplewood_forest',6.5,11,'Forest Trail'),
  portal('bus','maplewood_bus',28,11,'Country Bus Stop')],
 maplewood_station:shell('station',[
  station('ticket-desk','counter',24,9,'railway_tickets','Railway tickets'),prop('waiting','windowbench',9,12),
  prop('clock','clock',7,8),prop('baggage','luggage',25,14)],'maplewood_town'),
 maplewood_store:shell('store',[
  station('checkout','counter',23,10,'general_store','Buy supplies'),prop('shelf-one','pantry',7,8),
  prop('shelf-two','pantry',12,8),prop('shelf-three','pantry',27,7),prop('barrel-seat','stool',8,14)],'maplewood_town'),
 maplewood_bookshop:shell('bookshop',[
  station('reading-desk','desk',23,11,'bookshop_discovery','Browse the bookshop'),
  prop('books-one','bookcase',7,7),prop('books-two','bookcase',12,7),prop('books-three','bookcase',26,7),
  prop('reading-chair','armchair',8,14),prop('lamp','lamp',11,14)],'maplewood_town'),
 maplewood_forest:[
  prop('cedar-one','cedar',7,8),prop('birch-one','birch',25,8),prop('cedar-two','cedar',7,17),
  station('berries','berries',11,11,'forest_forage','Identify wild berries'),
  station('mushrooms','mushrooms',23,13,'forest_identify','Identify forest mushrooms'),
  prop('rest','bench',10,16),portal('town','maplewood_town',18,19.2,'Maplewood Town'),
  portal('river','maplewood_riverside',27,16,'Riverside'),portal('cemetery','maplewood_cemetery',17,6.8,'Family Cemetery')],
 maplewood_riverside:[
  prop('bridge','bridge',24,10),prop('birch','birch',7,8),
  station('river-seat','bench',10,14,'river_watch','Watch the river'),
  station('fishing-place','boulder',25,15,'river_fishing','Fishing place'),
  portal('forest','maplewood_forest',18,19.2,'Forest Trail'),portal('bus','maplewood_bus',27,7,'Country Bus Stop')],
 maplewood_cemetery:[
  prop('birch-one','birch',7,8),prop('birch-two','birch',26,8),prop('flowers','flowers',12,10),
  station('remembrance-seat','bench',11,14,'family_remembrance','Sit for a while'),
  portal('forest','maplewood_forest',18,19.2,'Forest Trail')],
 maplewood_post:shell('post',[
  station('postal-counter','counter',23,9,'postal_correspondence','Letters and parcels'),
  prop('sorting-one','desk',8,9),prop('sorting-two','pantry',26,7),prop('waiting','windowbench',9,15)],'maplewood_town'),
 maplewood_bus:[
  station('timetable','signal',24,9,'coach_tickets','Country bus timetable'),prop('waiting','bench',10,12),
  prop('tree','maple',7,7),prop('luggage','luggage',25,13),
  portal('town','maplewood_town',18,19.2,'Maplewood Town'),portal('river','maplewood_riverside',27,16,'Riverside')],
 maplewood_workshop:shell('town-workshop',[
  station('repair-desk','counter',10,10,'town_repairs','Repair and salvage'),
  prop('stock','pantry',24,7),prop('desk','desk',24,14),prop('seat','stool',12,13)],'maplewood_town'),
 maplewood_hall:shell('hall',[
  station('calendar','desk',24,9,'community_calendar','Festival calendar'),
  prop('table-one','diningtable',9,11),prop('table-two','diningtable',24,15),
  prop('piano','piano',7,8),prop('seat','windowbench',8,16)],'maplewood_town')
};
export const maplewoodLocations=[
 {id:'maplewood_town',name:'Maplewood Town',environment:'outdoor',function:'A pedestrian hub connecting the hotel and eight local paths.',service:null,art:'A modest New England square: brick shopfronts, damp pavement, a communal noticeboard; no baked-in people or furniture.'},
 {id:'maplewood_station',name:'Railway Station',environment:'indoor',service:operation('railway_tickets','Use the existing Literary Atlas travel checks and railway fares.',{id:'railway_tickets',requires:'Do not open locked destinations or duplicate Ben, the Forgotten Railway stationmaster, as a local resident.'}),art:'A small brick passenger station, shallow gable, clock and separate platform; distinct from the abandoned literary railway.'},
 {id:'maplewood_store',name:'General Store',environment:'indoor',service:operation('shared_shop_stock','Buy existing supplies through the shared shop inventory.',{id:'general_store',requires:'Use canonical prices, finite transaction validation and the same save inventory as the hotel shop.'}),art:'Weathered clapboard shop with broad display windows and a plain recessed doorway.'},
 {id:'maplewood_bookshop',name:'Bookshop',environment:'indoor',service:operation('literary_discovery','Browse original reading notes and receive travel clues.',{id:'bookshop_discovery',residentId:'arthur',requires:'Schedule the existing Arthur actor here without a simultaneous lobby duplicate. Notes do not grant route completion or repeat rewards.'}),art:'Narrow bookshop with green mullions and a single upper window; independent door and sign layers.'},
 {id:'maplewood_forest',name:'Forest Trail',environment:'outdoor',service:operation('bounded_foraging','Gather identified seasonal berries and observe forest animals.',{id:'forest_forage',secondaryServiceId:'forest_identify',itemId:'berry',maximumPerNodePerDay:1,requires:'Persist harvest timestamps, season conditions and species identification; no procedural animal collection claims.'}),art:'Separate woodland edge modules and leaf-strewn trail surfaces; preserve clear walking lanes.'},
 {id:'maplewood_riverside',name:'Riverside',environment:'outdoor',service:operation('river_activity','Walk, watch the river, fish and attend seasonal gatherings.',{id:'river_watch',secondaryServiceId:'river_fishing',requires:'Fishing requires an implemented timing interaction, tackle/tool definitions, fish items, species limits and new art. Water banks need terrain collision; a boulder button alone is not fishing.'}),art:'Separate riverbank, water tiles, reeds and bridge banks; no impassable water painted onto navigable ground.'},
 {id:'maplewood_cemetery',name:'Family Cemetery',environment:'outdoor',service:operation('optional_remembrance','Read family history or sit quietly without a reward requirement.',{id:'family_remembrance',requires:'Authored family-history entries and separate headstone assets. No combat, score, mandatory grief disclosure or fabricated literary attribution.'}),art:'Small family burial ground under birches, low stone boundary, uncarved marker assets with text supplied separately.'},
 {id:'maplewood_post',name:'Post Office',environment:'indoor',service:operation('correspondence','Read, send and archive actual correspondence and track parcels.',{id:'postal_correspondence',residentId:'nora',requires:'Move the existing Nora actor by schedule; preserve invitation triggers, parcel claim IDs and existing letter archives.'}),art:'Simple red-brick postal office, sheltered entrance and independent postbox asset.'},
 {id:'maplewood_bus',name:'Country Bus Stop',environment:'outdoor',service:operation('coach_tickets','Select unlocked regional journeys using actual fares and departure times.',{id:'coach_tickets',requires:'Respect delegation, food, coat and route unlock rules. Separate bus art and a persistent timetable are required.'}),art:'Timber roadside shelter, timetable board and separate parked country bus with no passengers baked in.'},
 {id:'maplewood_workshop',name:'Workshop',environment:'indoor',service:operation('basic_repairs','Repair existing damaged objects and salvage materials through the town carpenter.',{id:'town_repairs',residentId:'theo',requires:'Schedule Theo without a garden duplicate. Advanced craft recipes remain gated behind the hotel Workshop expansion.'}),art:'Low timber carpenter’s shop with broad workshop doors, separate lumber stack and tool rack.'},
 {id:'maplewood_hall',name:'Community Hall',environment:'indoor',service:operation('annual_festivals','Run the six annual gatherings through a persistent calendar.',{id:'community_calendar',festivalNames:['First Blossoms','Longest Evening','Harvest Table','Maplewood Book Fair','Night of Snow','Open House'],requires:'Implement calendar dates, once-per-year event state, attendees, activities and authored scenes. A calendar list does not constitute six playable festivals.'}),art:'Restrained civic hall with a shallow porch, broad windows and independent festival banners.'}
].map(location=>({...location,layoutId:location.id,entry:{x:18,y:16.8},unlock:{type:'always'},integrationStatus:'content-defined; runtime integration required'}));
export const maplewoodById=Object.fromEntries(maplewoodLocations.map(l=>[l.id,l]));

const annexSilhouettes={
 guest_wing:'Two-storey clapboard guest wing with four separate upper windows and a covered connector.',
 library:'A compact reading-room bay with tall mullioned windows and a low pitched roof; reuse the existing library interior.',
 restaurant:'A broad dining extension with three warm windows and a separate service entrance.',
 ballroom:'A restrained high-ceilinged brick hall with arched windows and double entrance doors.',
 cafe:'A corner café bay with cream awning, dark green frames and a narrow terrace.',
 shelter:'A quiet timber care room connected to a protected woodland enclosure; separate fence and gate assets.',
 workshop:'A practical timber workshop with wide loading doors and a separate covered lumber rack.',
 mountain_annex:'A steep-roofed insulated dayroom with stone chimney, separate snow-cap overlay and sheltered entrance.',
 community_kitchen:'A welcoming kitchen annex with broad serving windows and an accessible side entrance.',
 recording_room:'A modest sound-treated upper room with rooflights; no modern studio equipment baked into the facade.',
 garden_suites:'A low garden-facing family dayroom with veranda; two bedroom access doors lead to existing room inventory.',
 garage:'A detached two-bay brick-and-timber garage with separate door leaves and one independent shuttle vehicle.'
};
const artContract={style:'Hand-inked dark contours, irregular pixel grain, muted olive, warm cream, faded blue and brick red; adult proportions, no large anime eyes.',view:'Match the approved top-down hotel projection and existing bottom-edge prop anchors.',delivery:'Independent transparent PNG layers, fixed origin, documented footprint, door clearance and occlusion bounds. No UI, baked-in actors, furniture, labels or shadows crossing unrelated layers.',status:'brief-only; generation, import and visual acceptance required'};
export const facadeArtBriefs=[
 ...expansionDefs.map(e=>({id:`annex_${e.id}`,mapId:e.mapId,name:e.name,description:annexSilhouettes[e.id],...artContract})),
 ...maplewoodLocations.map(l=>({id:`home_${l.id}`,mapId:l.id,name:l.name,description:l.art,...artContract}))
];

export const expansionIntegrationContract={
 version:1,status:'data-only; no runtime feature claimed',
 expectedCounts:{expansions:12,homeLocations:11,additionalGuestRooms:4,newExpansionInteriorMaps:11,newHomeMaps:11,newGuestRoomMaps:4,totalNewMaps:26,facadeOrEnvironmentBriefs:23},
 libraryReuse:'Existing library map and owned flag are authoritative. Never duplicate or reset it.',
 purchase:'Recheck every gate and material balance; charge exactly once; add rooms/layouts atomically; preserve all existing player furniture.',
 services:'Dispatch explicit operation types with persistent state and real world changes; unsupported operations must not report success.',
 art:'Existing props are editable layout proxies. New facades, equipment, headstones, water collision and vehicle art remain independent production dependencies.',
 scope:'This module does not claim the proposed 350 furniture designs, 120 recipes, twenty animal species or commercial release readiness.'
};
