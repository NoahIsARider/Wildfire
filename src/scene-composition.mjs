/** Hand-authored staging metadata. No game artwork is drawn here.
 * Runtime integration must validate actual terrain, entrances and actor occupancy.
 */
import {facadeScaleHints,furnitureScaleHints} from './visual-scale.mjs';
const p=(id,type,x,y,purpose)=>({id,type,x,y,fixed:true,purpose});
// Each row is a particular working place, not a randomized furniture arrangement.
const authored={
 vienna:{host:[22.2,14.7],work:[7,16.9,'coffeetable'],evidence:[[10.5,15.1],[24,16.4],[16,17.2]],support:[[25.8,14.6],[19.4,16.4]],extras:[p('cafe-seat','diningchair',6,15.2,'A pavement seat beside the coffee service'),p('cafe-second-seat','diningchair',10.5,16.9,'A second place for a neighbor'),p('cafe-flowers','fern',27,16.8,'A planted edge to the cafe terrace')],purpose:'A street cafe with a small table at its left threshold and room for two neighbors to arrive.'},
 maine:{host:[24.9,14.6],work:[7,16.5,'counter'],evidence:[[11.7,16.3],[18.3,14.7],[25,17.3]],support:[[15.2,16.7],[22.4,16.2]],extras:[p('shore-seat','bench',21,15,'A sea-facing rest at the edge of the landing'),p('shore-rock','boulder',27,16.9,'An exposed coastal rock beside the path')],purpose:'A working coastal landing: a packing surface inland, a seat facing the shore and a clear return lane.'},
 writers:{host:[21.5,14.5],work:[7,15.8,'desk'],evidence:[[10.8,15],[23.5,16.6],[16.4,17.3]],support:[[26.2,14.8],[18.5,16.5]],extras:[p('writer-seat','armchair',25.4,16.2,'A sheltered reading chair outside the house'),p('writer-side-table','sidetable',23.2,15.8,'A place to put a returned manuscript'),p('writer-plant','fern',6,17.5,'A planted boundary of the small writing terrace')],purpose:'A quiet writing terrace with one occupied desk and a separate reading corner.'},
 cider:{host:[23,14.7],work:[7,16.1,'counter'],evidence:[[11.8,15.1],[19.3,16.7],[25.4,17.3]],support:[[15,16.6],[26.1,14.6]],extras:[p('orchard-fruit','berries',24.8,15.9,'Harvest collection beside the tasting counter'),p('orchard-seat','stool',12.7,15.4,'A worker can stop beside the press'),p('orchard-tree','maple',6,17.5,'An orchard-edge tree, leaving the entrance lane open')],purpose:'A harvest yard organized around a tasting counter, fruit collection and a place for the orchard worker.'},
 bells:{host:[20.6,14.6],work:[23.8,16.8,'sidetable'],evidence:[[25.6,15.2],[11.7,16.3],[17,17.3]],support:[[8.5,15.3],[22,17]],extras:[p('chapel-seat','windowbench',7,16.8,'A modest outdoor gathering bench'),p('chapel-flowers','flowers',12,14.7,'Flowers set aside after the gathering'),p('chapel-lamp','oillamp',27,15.2,'A small light at the gathering table')],purpose:'A chapel forecourt whose center remains empty for arrivals; notes belong to the side table, not an altar of rewards.'},
 west:{host:[24.5,14.7],work:[7,16.4,'diningtable'],evidence:[[11.5,15.2],[18.5,16.8],[25.8,17.3]],support:[[14,15],[22.1,16.9]],extras:[p('road-water-stop','windowbench',24.5,16.6,'A waiting place for a tired traveler'),p('road-stool','stool',12.8,16,'An extra place at the common meal'),p('road-shade','cedar',6,14.6,'A small shade edge, separate from the open table')],purpose:'A roadside shared meal yard with an extra seat, not a commercial service desk.'},
 eden:{host:[20,14.6],work:[8,16.8,'plantstand'],evidence:[[11.3,15.3],[23.2,16.6],[16,17.4]],support:[[25.4,14.7],[18.2,16.5]],extras:[p('garden-bed','herbbed',24,16.1,'A tended bed for the gardening task'),p('garden-rest','bench',7,14.8,'A place beside the greenhouse entrance'),p('garden-second-bed','herbbed',13,16.9,'A second planted patch with a clear path between beds')],purpose:'A greenhouse forecourt with two actual planting beds and an offset potting surface.'},
 ranch:{host:[22,14.5],work:[24.5,16.5,'counter'],evidence:[[26,15],[11,16.1],[18,17.3]],support:[[7.6,15],[20.2,16.2]],extras:[p('ranch-rest','bench',8.5,17,'A place outside the animal stall to observe quietly'),p('ranch-supply','luggage',6.3,14.8,'Packed care supplies, not a fictional trough'),p('ranch-shade','birch',27,14.7,'Shade at the edge of the care yard')],purpose:'A care yard outside a visible stall gate; people remain outside the painted animal shelter.'},
 harbor:{host:[23,14.6],work:[7,16.4,'counter'],evidence:[[11.7,15.1],[19.2,16.7],[25,17.2]],support:[[15.6,15],[25.5,14.5]],extras:[p('harbor-repair-stool','stool',12.4,16.4,'A low place beside a net-mending surface'),p('harbor-rock','boulder',26,16.6,'A shore-edge rock; no invented fishing boat'),p('harbor-lamp','oillamp',7.3,14.6,'A light set beside the working landing')],purpose:'A net-mending landing with a low work area and an uninterrupted passage toward the water.'},
 estate:{host:[23.7,14.6],work:[7,16.8,'coffeetable'],evidence:[[10.7,15.2],[19.1,16.6],[26.4,17.2]],support:[[15.1,14.7],[21.7,17]],extras:[p('estate-lounge','sofa',24,16.7,'An outdoor reception set sheltered by the estate'),p('estate-greenery','fern',6,14.8,'A potted boundary to the reception terrace'),p('estate-light','lamp',12,16.7,'A small portable reception lamp')],purpose:'A formal reception terrace with a clearly separate sitting group and an open central approach.'},
 motor:{host:[24.8,14.7],work:[7,16.6,'coffeetable'],evidence:[[11,15.1],[19,16.7],[25.8,17.2]],support:[[15.3,15.1],[22.1,16.5]],extras:[p('diner-stool','stool',6.2,15,'A roadside coffee seat'),p('diner-second-stool','stool',11.1,16.7,'A place opposite the first traveler'),p('diner-case','luggage',26,15.5,'A traveler has set down luggage, not a substitute vehicle')],purpose:'A diner pavement stop with two modest seats and luggage beside the onward path.'},
 desert:{host:[20.8,14.6],work:[24,16.5,'coffeetable'],evidence:[[26,15],[11.8,16.4],[17,17.4]],support:[[8.2,14.8],[22,17]],extras:[p('desert-seat','stool',23,15,'A low seat within the cafe shade'),p('desert-shade-edge','plantstand',7,16.9,'A hardy pot marking the cafe edge'),p('desert-lantern','oillamp',27,16.5,'A restrained light for the evening stop')],purpose:'A sparse last-town cafe with a shaded side table and a deliberately empty dusty approach.'},
 concrete:{host:[22,14.6],work:[7,16.6,'counter'],evidence:[[11.8,15.2],[18.2,16.8],[25.4,17.1]],support:[[14.1,14.7],[25.8,14.7]],extras:[p('garage-repair-seat','stool',12.7,16.2,'A repair stool beside the real garage bay'),p('garage-parts','luggage',25,16.1,'A closed tool case'),p('garage-coastal-rock','boulder',26,15,'A rough coastal edge beyond the working apron')],purpose:'A repair apron aligned with the actual garage opening; no cupboard pretending to be a vehicle.'},
 openroad:{host:[24.1,14.6],work:[7,16.7,'coffeetable'],evidence:[[11.5,15.2],[18.8,16.4],[25.5,17.3]],support:[[15,14.7],[22.2,16.8]],extras:[p('roadside-music-seat','windowbench',24.2,16.8,'A waiting seat for the roadside conversation'),p('roadside-guitar-seat','stool',12.7,16.5,'A small place for a musician to sit'),p('roadside-case','luggage',6.2,14.8,'Luggage beside a shared departure')],purpose:'An informal roadside listening stop with a low table and a musician’s stool.'},
 university:{host:[23,14.7],work:[7,16.7,'lit_university'],evidence:[[10.6,15.1],[18.8,16.7],[25.7,17.3]],support:[[14.5,14.7],[26.7,15.6]],extras:[p('campus-reading-seat','windowbench',21.3,16.4,'A seat at the edge of the college forecourt'),p('campus-plant','fern',6,14.8,'A single planted corner; keep the institution entrance clear')],purpose:'A large institutional facade with a shallow reading forecourt; all actors and reading work are below its roof footprint.'},
 wilderness:{host:[24.5,14.6],work:[7,16.5,'stool'],evidence:[[10.2,15.1],[18.5,16.8],[25.5,17.3]],support:[[14,14.7],[22.2,16.5]],extras:[p('camp-rest','boulder',24,16.3,'A rock used as a short rest, not a collecting station'),p('camp-tree','cedar',6,14.7,'A cabin-edge tree'),p('camp-supplies','luggage',12,17.1,'Packed equipment beside a clear walking lane')],purpose:'A restrained cabin clearing with equipment and a rock rest rather than a formal office desk.'},
 milltown:{host:[23.4,14.7],work:[7,16.7,'lit_milltown'],evidence:[[12.2,15.2],[19.2,16.5],[26,17.3]],support:[[15,14.6],[26.6,15.1]],extras:[p('mill-worker-seat','stool',13.8,16.8,'An additional worker’s place near the shared writing table'),p('mill-supplies','luggage',25,16.5,'A closed delivery case outside the mill')],purpose:'A mill yard with a communal writing table below the wheel building, leaving the entrance and water machinery unobstructed.'},
 paris:{host:[20.7,14.5],work:[24,16.7,'coffeetable'],evidence:[[26.1,15.2],[12,16.5],[17.4,17.3]],support:[[8.1,15],[22,17]],extras:[p('paris-cafe-chair','diningchair',23,15.2,'A single cafe chair facing the pavement table'),p('paris-second-chair','diningchair',27.5,16.7,'A second place at the terrace edge'),p('paris-reading-seat','chair',7,16.8,'A reading seat beside the bookshop frontage')],purpose:'A compact cafe and secondhand bookstall frontage, with an open path between their two activities.'},
 country:{host:[25.2,14.6],work:[7,16.7,'sidetable'],evidence:[[10.2,15.1],[18.4,16.7],[25.4,17.3]],support:[[14,14.7],[22.4,16.3]],extras:[p('country-garden-pair','lit_country',23.2,16.4,'Two chairs left beside the cottage garden'),p('country-bed','herbbed',11.5,17.1,'A small tended patch'),p('country-birch','birch',6,14.8,'A tree at the boundary of the cottage path')],purpose:'A cottage garden whose paired chairs carry the social encounter; the path remains broader than the planted borders.'},
 manor:{host:[24,14.6],work:[7,16.6,'sidetable'],evidence:[[10.5,15.1],[18.8,16.7],[26.2,17.3]],support:[[14,14.8],[26.8,15.3]],extras:[p('manor-garden-seat','windowbench',21,16.5,'A reserved seat in the servants’ courtyard'),p('manor-plant','fern',6,14.7,'One carefully kept pot rather than a display of rewards'),p('manor-light','oillamp',12,16.7,'A practical light at the side table')],purpose:'A restrained service courtyard with a small correspondence table and a seat away from the formal entrance.'},
 sanatorium:{host:[23.5,14.6],work:[7,16.8,'sidetable'],evidence:[[10.3,15.2],[18.7,16.6],[26,17.2]],support:[[14,14.7],[26.7,15.2]],extras:[p('terrace-recliner','lit_sanatorium',22,16.9,'A real reclining rest on the terrace'),p('terrace-second-seat','windowbench',11.8,16.8,'A second resting place with an open lane between seats')],purpose:'A broad alpine rest terrace with recliner and side table; the institution remains behind all visible actors.'},
 venice:{host:[24.7,14.6],work:[7,16.7,'sidetable'],evidence:[[10.5,15.2],[19,16.5],[25.4,17.2]],support:[[14.3,14.7],[22.5,16.8]],extras:[p('venice-bank-seat','bench',21.2,16.5,'A seat safely inland of the canal bank'),p('venice-lantern','oillamp',12,16.7,'An evening light beside the correspondence surface')],purpose:'A narrow waterside frontage whose usable furniture stays inland; no desk is placed in canal water.'},
 island:{host:[24.2,14.6],work:[7,16.8,'lit_island'],evidence:[[10.4,15.1],[18.8,16.6],[25.5,17.3]],support:[[14.2,14.7],[22.4,16.8]],extras:[p('island-rock','boulder',24.1,16.4,'A shoreline rock beside the painter’s view'),p('island-painter-seat','stool',12,16.9,'A low seat alongside the easel'),p('island-birch','birch',6,14.7,'A wind-shaped edge tree')],purpose:'A painter’s island landing with a full easel and low stool rather than an office desk.'},
 caribbean:{host:[24.4,14.6],work:[7,16.7,'stool'],evidence:[[10.2,15.1],[18.7,16.7],[25.2,17.3]],support:[[14.1,14.7],[22.4,16.4]],extras:[p('fishing-rope','lit_caribbean',10.8,17,'A small rope bundle near a net-mending seat'),p('fishing-bank-rock','boulder',24,16.5,'A shoreline rock, inside the dry bank'),p('fishing-waiting-seat','bench',6.5,14.8,'A shore-facing seat beside the village landing')],purpose:'A dry fishing landing with a low net-mending place; preserve the water strip at x >= 27.'},
 festival:{host:[24.8,14.6],work:[7,16.8,'coffeetable'],evidence:[[11,15.2],[18.7,16.6],[25.4,17.3]],support:[[14.3,14.7],[22.4,16.8]],extras:[p('festival-musician-seat','stool',12,16.7,'A place for an optional public performance'),p('festival-second-seat','diningchair',24.3,16.4,'A listening seat facing the small table'),p('festival-flowers','flowers',6.3,15.1,'Flowers for the public gathering')],purpose:'A civic cafe gathering with an optional musician and an uncluttered central arrival space.'},
 manhattan:{host:[23,14.5],work:[7,16.8,'windowbench'],evidence:[[11.2,15.2],[18.3,16.6],[25.5,17.3]],support:[[14,14.8],[26,15.1]],extras:[p('city-parcel','luggage',24.6,16.3,'A real parcel case waiting by the stoop'),p('city-second-seat','stool',12.8,16.6,'An improvised listening place on the pavement')],purpose:'A compact city stoop with a parcel and a bench; the large tenement stays behind the pavement conversation.'},
 newfoundland:{host:[24.6,14.5],work:[7,16.8,'counter'],evidence:[[11.7,15.1],[18.7,16.6],[25.4,17.3]],support:[[14,14.7],[22.2,16.7]],extras:[p('printing-work','lit_newfoundland',23.6,16.8,'A small working press brought to the covered landing'),p('printing-seat','stool',12.7,16.5,'A place for checking a proof')],purpose:'A fish-shed landing temporarily used for proof checking and a small press, with a route clear of the loading doors.'},
 wyoming:{host:[25,14.6],work:[7,16.8,'counter'],evidence:[[11.7,15.2],[18.8,16.6],[25.5,17.3]],support:[[14.4,14.7],[22.4,16.7]],extras:[p('ranch-yard-seat','bench',23.5,16.7,'A quiet seat outside the wide barn door'),p('ranch-yard-case','luggage',12.7,16.2,'A traveler’s belongings set down for the conversation'),p('ranch-yard-shade','birch',6,14.7,'A small yard-edge tree')],purpose:'An open ranch yard below a broad loading gate, with a separate quiet waiting place.'},
 ashenroad:{host:[23,14.6],work:[7,16.7,'lit_ashenroad'],evidence:[[10.4,15.1],[18.7,16.6],[25.5,17.2]],support:[[14.1,14.7],[26,15.1]],extras:[p('shelter-second-seat','stool',12,16.8,'A second place near the portable warmth'),p('shelter-case','luggage',24.4,16.5,'A packed case beside an open departure lane')],purpose:'A sparse shelter forecourt organized around a small source of warmth, without a decorative office.'},
 prague:{host:[24.2,14.6],work:[7,16.8,'sidetable'],evidence:[[10.4,15.1],[18.7,16.6],[25.4,17.2]],support:[[14.1,14.7],[26.4,15.1]],extras:[p('office-waiting-seat','windowbench',22.1,16.6,'An outside waiting bench below the municipal facade'),p('office-file-case','luggage',12,16.8,'A closed case for correspondence, not a reward chest')],purpose:'A municipal waiting forecourt where papers can be examined at one small side table.'},
 lisbon:{host:[22,14.6],work:[7,16.8,'lit_lisbon'],evidence:[[11.2,15.1],[19,16.6],[25.5,17.2]],support:[[14.1,14.7],[26,15]],extras:[p('lisbon-reading-seat','diningchair',24,16.4,'A second reader at the edge of the writing terrace'),p('lisbon-pot','fern',6,14.7,'A single plant beside the tiled facade'),p('lisbon-small-light','oillamp',12.6,16.7,'A writing light, kept subordinate to the people')],purpose:'A tiled-house writing terrace with loose pages, one other reader and a clear route to the street.'},
 suffolk:{host:[24,14.6],work:[7,16.8,'sidetable'],evidence:[[10.4,15.1],[18.7,16.6],[25.5,17.3]],support:[[14.1,14.7],[26.1,15.2]],extras:[p('coast-collection-rest','boulder',23.8,16.5,'A resting rock beside the coastal walk'),p('coast-sample-seat','stool',12,16.8,'A low seat for inspecting flint and thread')],purpose:'A keeper’s coastal path with a modest inspection surface; the lighthouse tower remains a landmark behind it.'},
 mountains:{host:[9,15],work:[6.2,17,'sidetable'],evidence:[[9.5,16.5],[15.2,15.1],[18.2,17.1]],support:[[12.3,15.2],[18.1,14.8]],extras:[p('alpine-forecourt-herbs','alpineherbs',17,15.7,'A reachable herb patch below the lodge'),p('alpine-rest','bench',12,17.2,'A rest clear of the existing bridge and river')],purpose:'An alpine lodge forecourt west of the existing water crossing. Keep the bridge and summit path unchanged.'},
 railway:{host:[8,15],work:[6.1,17,'counter'],evidence:[[10.6,15.4],[15.5,16.2],[18,17.3]],support:[[12.2,14.7],[18,15]],extras:[p('station-forecourt-seat','windowbench',12,17.3,'A waiting seat below the full station footprint'),p('station-lamp','oillamp',19,16.7,'A small light west of the river')],purpose:'A station forecourt entirely west of the river; no visible actor stands behind the station roof.'}
};

const point=([x,y])=>({x,y});
// Winter trees are authored clumps with gaps and changing depth, rather than a
// repeated hedge along every edge. They reuse independent raster trees at
// uniform scales; no pixels, terrain or collision are generated here.
const winterTreeGroups={
 mountains:[
  ['west-ridge',[[-6.7,4.7,'snowpine_old'],[-2.8,3.2,'snowpine'],[1.4,5.4,'snowpine_young']]],
  ['upper-slope',[[8.1,2.1,'snowpine_old'],[12.2,4.4,'snowpine'],[15.9,2.8,'snowpine_young']]],
  ['east-slope',[[25.1,3.4,'snowpine_young'],[29.8,5.1,'snowpine_old']]],
  ['west-thicket',[[-6.1,11.3,'snowpine_old'],[-2.9,13.8,'snowpine_young'],[-5.3,16.1,'snowpine_sapling']]],
  ['lower-west',[[-6.4,23.1,'snowpine'],[-3.2,20.2,'snowpine_young']]],
  ['east-bank',[[30.2,10.1,'snowpine'],[33.1,13.7,'snowpine_young']]],
  ['lower-east',[[31.4,22.7,'snowpine_old'],[29.7,19.3,'snowpine_sapling']]]
 ],
 sanatorium:[
  ['distant-ridge',[[-5.9,4.6,'snowpine_old'],[-1.6,2.4,'snowpine_young'],[8.8,3.1,'snowpine'],[13.1,5.2,'snowpine_young'],[23.6,2.6,'snowpine_old']]],
  ['western-grove',[[-5.8,10.7,'snowpine'],[-3.5,14.1,'snowpine_young'],[-6.6,17.6,'snowpine_old']]],
  ['lower-west',[[-4.8,23.2,'snowpine_young'],[-7.6,20.4,'snowpine_sapling']]],
  ['eastern-grove',[[30.1,8.9,'snowpine_old'],[33.8,12.2,'snowpine_young']]],
  ['lower-east',[[30.6,20.8,'snowpine'],[34.3,23.7,'snowpine_sapling']]]
 ],
 // A winter street has planted pockets, not the same alpine forest enclosure.
 manhattan:[
  ['street-west',[[-5.5,9.7,'snowpine_young'],[-2.6,6.8,'snowpine_sapling']]],
  ['street-east',[[30.5,8.1,'snowpine_young'],[33.3,11.9,'snowpine_sapling']]],
  ['lower-corner',[[-5.4,21.4,'snowpine'],[30.9,22.8,'snowpine_young']]]
 ]
};
export const snowyVegetationPlaces=Object.freeze(Object.keys(winterTreeGroups));
export function winterScenery(place){
 return (winterTreeGroups[place]||[]).flatMap(([clump,trees])=>trees.map(([x,y,type],index)=>({id:`winter-${clump}-${index}`,type,x,y,fixed:true,scenery:true,clump})));
}
export const regionCompositionIds=Object.freeze(Object.keys(authored));
export function regionComposition(id){
 const layout=authored[id],hint=facadeScaleHints[id];
 if(!layout||!hint)return null;
 const ratio=hint.targetOpeningWorldHeight/hint.door.h/50;
 const w=hint.sourceSize.w*ratio,h=hint.sourceSize.h*ratio;
 const y=['railway','mountains'].includes(id)?14.3:13.4;
 // The large legacy station and lodge extend beyond the board's left edge;
 // their eastern walls must not expand over the existing bridge or river.
 const x=id==='railway'?20-w:id==='mountains'?20.6-w:5.9;
 const facade={x,y,w,h,depth:Math.max(y,h),fixed:true};
 const minContentWorldX=Math.min(5.9*50,x*50);
 const maxContentWorldX=Math.max(28.8*50,(x+w)*50);
 const roofTopWorld=(y-h)*50;
 const scale=Math.min(.92,1500/(maxContentWorldX-minContentWorldX),940/(890-roofTopWorld));
 const [workX,workY,workType]=layout.work;
 const workSize=furnitureScaleHints[workType];
 return {
  facade,host:point(layout.host),work:{x:workX,y:workY},workType,
  workSize:workSize?{w:workSize.targetW,h:workSize.targetH}:null,
  evidence:layout.evidence.map(([ex,ey])=>[ex,ey]),
  supportingAnchors:layout.support.map(point),extras:layout.extras.map(extra=>({...extra})),
  camera:{scale,x:800-(minContentWorldX+maxContentWorldX)/2*scale,y:940-890*scale},
  confidence:hint.confidence,purpose:layout.purpose,
  evidenceContext:'Place the three small independent source objects at these authored forecourt anchors. Respect each source scale and give reading a deliberate interaction; do not turn a source into a giant outdoor placard.',
  integrationNotes:'Facade depth blocks the complete painted roof rectangle. Host/support coordinates are foot anchors below it. Validate terrain, actors, prop collisions and source interactions after applying calibrated furniture geometry; preserve moved player furniture during migration.',
  sourcePath:hint.sourcePath
 };
}
