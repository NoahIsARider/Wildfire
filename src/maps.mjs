const quayEdge=27;
import {COLS,ROWS,furnitureDefs} from './content.mjs';
import {literaryRegions,regionById,isJourney} from './literary-world.mjs';
import {routeEvidenceProps} from './region-voices.mjs';
import {regionComposition,winterScenery} from './scene-composition.mjs';
import {facadeScaleHints} from './visual-scale.mjs';
const o=(id,type,x,y,extra={})=>({id,type,x,y,...extra});
const facadeApproach=(id,c)=>({x:c.facade.x+(facadeScaleHints[id].door.x+facadeScaleHints[id].door.w/2)*c.facade.w/facadeScaleHints[id].sourceSize.w,y:c.facade.y+.8});
export const baseLayouts = {
 lounge:[o('lounge-piano','piano',7,9.5),o('lounge-window','window',16,5.8),o('lounge-painting','painting',23,4.9),o('lounge-hearth','fireplace',24,8.7),o('lounge-rug','rug',7,15),o('lounge-sofa','sofa',7.5,12),o('lounge-chair','armchair',12,14.8),o('lounge-tea','coffeetable',8,14.7),o('lounge-lamp','lamp',12,11),o('lounge-plant','fern',26,15.5),o('lounge-exit','door',18,19.5,{fixed:true,action:'lobby',label:'Return to the hotel'})],
 conservatory:[o('glass-left','window',8,5.8),o('glass-middle','window',16,5.8),o('glass-right','window',24,5.8),o('green-pot1','fern',7,9),o('green-pot2','fern',11,8),o('green-pot3','plantstand',24,9),o('green-pot4','fern',27,12),o('green-pot5','fern',7,16),o('green-bench','windowbench',10,13),o('green-table','sidetable',24,14),o('green-chair','armchair',24,16.7),o('green-flowers','flowers',24.3,13.8),o('green-exit','door',18,19.5,{fixed:true,action:'lobby',label:'Return to the hotel'})],
 bookshop:[o('shop-books1','bookcase',7,7.5),o('shop-books2','bookcase',11,7.5),o('shop-books3','bookcase',23,7.5),o('shop-books4','bookcase',27,7.5),o('shop-desk','desk',23,11),o('shop-lamp','lamp',26,11),o('shop-rug','braidedrug',8,15.5),o('shop-chair','armchair',8,12.5),o('shop-table','sidetable',11,13.5),o('shop-seat','windowbench',23,16.5),o('shop-window','window',17,5.8),o('shop-exit','door',18,19.5,{fixed:true,action:'lobby',label:'Return to the hotel'})],
 quay:[o('quay-bench','bench',9,10),o('quay-bench2','bench',22,15),o('quay-signal','signal',24,8,{fixed:true,action:'atlas',label:'Village timetable'}),o('quay-bags','luggage',10,15),o('quay-plant','fern',7,16),o('quay-return','arch',17,19.2,{fixed:true,action:'lobby',label:'Return to the hotel'})],
 lobby:[o('hearth','fireplace',5.8,9),o('rug1','rug',7,13),o('reader','armchair',9.4,10.7),o('sofa1','sofa',12,8),o('window1','window',8.5,5.7),o('window2','window',13,5.7),o('window3','window',19,5.7),o('books1','bookcase',16.2,6.3),o('books2','bookcase',25,6.3),o('desk','counter',21.1,9.1),o('plant1','fern',20,7.1),o('plant2','fern',28,10.3),o('table1','diningtable',7,16.9),o('table2','diningtable',12,17.2),o('readinglamp','lamp',11.7,10.7),o('frontdoor','door',17,19.5,{fixed:true,action:'atlas'}),o('roomdoor','door',28.2,6.7,{fixed:true,action:'rooms'}),o('stairs','stairs',27.6,15,{fixed:true,action:'rooms'}),o('plant3','fern',5.3,17.5)],
 kitchen:[o('range','stove',6.6,8.5,{action:'recipes'}),o('pantry1','pantry',11.2,6.9,{action:'shop'}),o('pantry2','pantry',24,6.9,{action:'inventory'}),o('kwindow','window',17,5.8),o('worktable','counter',15,11.4,{action:'recipes'}),o('mat','braidedrug',15,14.6),o('dining','diningtable',24,15.3,{action:'serve'}),o('kdoor','door',18,19.5,{action:'lobby',fixed:true}),o('kfern','fern',27.5,7)],
 dining:[o('dwindow1','window',9,5.8),o('dwindow2','window',16,5.8),o('dwindow3','window',23,5.8),o('dhearth','fireplace',6,9),o('dtable1','diningtable',11,11,{action:'serve'}),o('dtable2','diningtable',17,11,{action:'serve'}),o('dtable3','diningtable',11,16,{action:'serve'}),o('dtable4','diningtable',17,16,{action:'serve'}),o('musicdesk','desk',24,11),o('dplant','fern',27,16),o('ddoor','door',20,19.5,{fixed:true,action:'lobby'})],
 garden:[o('bench','bench',9,9),o('herb1','herbbed',22,10,{action:'garden'}),o('herb2','herbbed',25,10,{action:'garden'}),o('herb3','herbbed',22,14,{action:'garden'}),o('bush1','berries',8,13,{action:'garden'}),o('gdoor','arch',17,5,{fixed:true,action:'lobby'}),o('bench2','bench',16,16)],
 mountains:[o('lodge','lodge',7,8.5,{fixed:true,action:'agnes'}),o('mountbench','bench',24.5,13,{action:'summit'}),o('mountrock','boulder',26,9),o('mountplant','alpineherbs',18.5,10.8,{action:'gatherAlpine'}),o('mountbridge','bridge',20.6,16,{fixed:true,action:'summit'}),o('mountsign','signal',28,7,{fixed:true,action:'return'}),o('mountrock2','boulder',7,14),o('mountpine1','snowpine',14,10.6),o('mountpine2','snowpine',17,7.3),o('mountpine3','snowpine',8.3,17),o('mountpine4','snowpine',24,18.8)],
 railway:[o('station','station',6,8.5,{fixed:true,action:'ben'}),o('railbridge','bridge',22,13,{fixed:true,action:'bridge'}),o('railsignal','signal',15.8,8),o('mushrooms','mushrooms',11,15,{action:'gatherMushrooms'}),o('railberries','berries',25,9,{action:'gatherBerries'}),o('railbench','bench',8,12),o('railrock','boulder',26,16),o('railreturn','arch',17,19.2,{fixed:true,action:'return'})]
};
baseLayouts.lobby.push(o('lounge-rug','rug',12.2,12.8),o('tea-table','coffeetable',14.2,10.8),o('painting1','painting',11.1,4.7),o('keys','keyrack',22.2,6.4),o('clock','clock',27.1,8.2),o('sconce1','sconce',7,5.9),o('sconce2','sconce',20,5.5),o('luggage','luggage',25.4,10.5),o('umbrellas','umbrellas',27.5,17),o('side-table','sidetable',11.6,11.5),o('flowers','flowers',16.8,10.7),o('windowbench','windowbench',19.2,7.5));
baseLayouts.dining.push(o('parlorpiano','piano',23,14.6),o('dclock','clock',27,8),o('dpainting','painting',19.5,4.7),o('dflowers','flowers',17.4,10.2));
// The room is assembled from independent props. Existing saves retain their own layouts.
baseLayouts.lobby=[
 o('hearth','fireplace',8.2,8.2),o('books1','bookcase',5.9,8.3),o('books2','bookcase',11.4,8.3),
 o('rug1','rug',6.7,13),o('reader','armchair',7.1,10.2),o('reader2','armchair',10.2,10.2),
 o('reader3','armchair',7.1,12.9),o('reader4','armchair',10.2,12.9),o('tea-table','coffeetable',8.7,11.9),
 o('sofa1','sofa',15.4,10.7),o('desk','counter',22,9.1),o('plant1','fern',19.2,6.6),
 o('roomdoor','door',16.1,6.8,{fixed:true,action:'rooms',room:0,label:'Room 101'}),o('roomdoor2','door',20.4,6.8,{fixed:true,action:'rooms',room:1,label:'Room 102'}),
 o('lounge-rug','rug',21.1,17.5),o('table1','diningtable',21.5,16.5),o('table2','diningtable',25,16.5),
 o('frontdoor','door',15.8,19.5,{fixed:true,action:'atlas'}),o('stairs','stairs',28,12.4,{fixed:true,action:'rooms'}),
 o('plant2','fern',28.2,7.3),o('plant3','fern',6,18),o('painting1','painting',6.4,4.9),
 o('keys','keyrack',24.3,6.1),o('clock','clock',28,7.1),o('sconce1','sconce',14.2,5.8),
 o('sconce2','sconce',23,5.8),o('luggage','luggage',20,10.5),o('umbrellas','umbrellas',27.6,17.5),
 o('bram-rest','sleepingbear',7.1,15.1,{fixed:true,action:'sleeping-bear'})
];
baseLayouts.kitchen.push(o('kstool1','stool',14.5,13.5),o('kstool2','stool',18,13.5),o('kclock','clock',27,8),o('kflowers','flowers',20.2,7));
for(let i=0;i<6;i++){
 baseLayouts['room'+i]=[o('bed','bed',7.5,10),o('rrug','rug',12,14),o('roomdesk','desk',23,9.7),o('roomwindow','window',14,5.8),o('roomchair','armchair',23,15),o('roomlamp','lamp',11.5,9.5),o('roomplant','fern',26,7),o('roomdoor','door',18,19.5,{fixed:true,action:'rooms'})];
 baseLayouts['room'+i].push(o('roompainting','painting',20,4.7),o('roomtable','sidetable',25,15),o('roomsconce','sconce',7,5.7));
 if(i%2===1){baseLayouts['room'+i].find(o=>o.id==='rrug').type='braidedrug';baseLayouts['room'+i].find(o=>o.id==='bed').x=9;}
}
// Only untouched old default props are eligible for these repairs. Coordinates
// act as a conservative migration signature; personal arrangements stay put.
export const interiorLayoutRepairs={
 lobby:[
  {id:'stairs',from:{type:'stairs',x:28,y:12.4},to:{x:26.8}},
  {id:'plant1',from:{type:'fern',x:19.2,y:6.6},to:{x:18.35,y:8.2}},
  {id:'plant2',from:{type:'fern',x:28.2,y:7.3},to:{x:25.6,y:11.2}},
  {id:'plant3',from:{type:'fern',x:6,y:18},to:{x:13.4,y:15.8}},
  {id:'clock',from:{type:'clock',x:28,y:7.1},to:{x:27.2,y:8}},
  {id:'painting1',from:{type:'painting',x:6.4,y:4.9},to:{x:12.5,y:4.5}},
  {id:'roomdoor',from:{type:'door',x:16.1,y:6.8},to:{y:7.1}},
  {id:'roomdoor2',from:{type:'door',x:20.4,y:6.8},to:{y:7.1}},
  {id:'umbrellas',from:{type:'umbrellas',x:27.6,y:17.5},to:{x:19.5,y:17.1}}
 ],
 kitchen:[
  {id:'worktable',from:{type:'counter',x:15,y:11.4},to:{type:'prepbench',x:14.1,y:11.8}},
  {id:'worktable',from:{type:'prepbench',x:15,y:11.4},to:{x:14.1,y:11.8}},
  {id:'worktable',from:{type:'counter',x:14.1,y:11.8},to:{type:'prepbench'}},
  {id:'pantry1',from:{type:'pantry',x:11.2,y:6.9},to:{y:7.7}},
  {id:'pantry2',from:{type:'pantry',x:24,y:6.9},to:{y:7.7}},
  {id:'kfern',from:{type:'fern',x:27.5,y:7},to:{x:26.7,y:10.5}},
  {id:'kclock',from:{type:'clock',x:27,y:8},to:{x:27.2,y:8.2}},
  {id:'kflowers',from:{type:'flowers',x:20.2,y:7},store:true}
 ],
 dining:[{id:'dflowers',from:{type:'flowers',x:17.4,y:10.2},store:true}],
 library:[...['lbooks1','lbooks2','lbooks3'].map((id,i)=>({id,from:{type:'bookcase',x:[7,11,23][i],y:7},to:{y:7.5}}))]
};
for(let i=0;i<6;i++)interiorLayoutRepairs['room'+i]=[
 {id:'roomplant',from:{type:'fern',x:26,y:7},to:{x:26.2,y:8.1}},
 {id:'roomlamp',from:{type:'lamp',x:11.5,y:9.5},store:true}
];
export function repairUntouchedInteriorDefaults(layouts,stock={}){
 const applied=[];
 for(const [place,rules]of Object.entries(interiorLayoutRepairs)){
  const layout=layouts[place];if(!layout)continue;
  for(const rule of rules){
   const index=layout.findIndex(obj=>obj.id===rule.id&&!obj.memory&&Object.entries(rule.from).every(([key,value])=>obj[key]===value));if(index<0)continue;
   const obj=layout[index];
   if(rule.store){stock[obj.type]=(stock[obj.type]||0)+1;layout.splice(index,1);}else Object.assign(obj,rule.to);
   applied.push({place,id:rule.id,stored:!!rule.store});
  }
 }
 return applied;
}
repairUntouchedInteriorDefaults(baseLayouts);
baseLayouts.kitchen.push(o('k-panrail','panrail',8.81,5.52),o('k-sink','sink',17.15,8.1),o('k-produce','produce',7.35,13.4),o('k-trolley','trolley',22,11));
// This room is instantiated only by an actual restoration. Keeping its authored
// layout here makes the same floor/mount contract available to save migration.
export const libraryLayout=[
 o('lwindow','window',14,5.8),o('lbooks1','bookcase',7,7.5),o('lbooks2','bookcase',11,7.5),
 o('lbooks3','bookcase',23,7.5),o('ldesk','desk',16,10),o('lsofa','sofa',9,14),
 o('lrug','rug',15,15),o('lchair','armchair',23,14),o('lexit','door',18,19.5,{fixed:true,action:'lobby'})
];
export const outdoorDefs = {
 blossom:{group:'orchard',sprite:'apple',name:'Apple blossom',w:7*600/580,h:7,depth:0},
 linden:{group:'orchard',sprite:'linden',name:'Spring linden',w:6*587/585,h:6,depth:0},
 oak:{group:'orchard',sprite:'oak',name:'Oak',w:7*616/580,h:7,depth:0},
 pear:{group:'orchard',sprite:'pear',name:'Pear tree',w:6*590/582,h:6,depth:0},
 sleepingbear:{group:'actors/bear',sprite:'sleep-0',w:3.7,h:2.16,depth:1.6,name:'Bram, sleeping'},
 alpineherbs:{group:'items',sprite:'herbs',w:1.1,h:.85,depth:0,name:'Alpine thyme'},
 maple:{group:'outdoors',sprite:'maple',w:8,h:10,depth:.6,name:'Autumn maple'},
 palm:{group:'strand',sprite:'palm',w:9*407/582,h:9,depth:0,name:'Coconut palm'},
 twins:{group:'strand',sprite:'twins',w:7*469/457,h:7,depth:0,name:'Windward palms'},
 skiff:{group:'strand',sprite:'skiff',w:4.8,h:4.8*257/564,depth:0,name:'Beached skiff'},
 drift:{group:'strand',sprite:'drift',w:2.8,h:2.8*319/569,depth:0,name:'Driftwood'},
 cedar:{group:'outdoors',sprite:'cedar',w:7,h:11,depth:.6,name:'Cedar'},
 snowpine:{group:'outdoors',sprite:'snowpine',w:7,h:11,depth:.6,name:'Snow pine'},
 snowpine_young:{group:'outdoors',sprite:'snowpine',w:4.9,h:7.7,depth:.42,name:'Young snow pine'},
 snowpine_sapling:{group:'outdoors',sprite:'snowpine',w:3.5,h:5.5,depth:.3,name:'Snow pine sapling'},
 snowpine_old:{group:'outdoors',sprite:'snowpine',w:7.7,h:12.1,depth:.66,name:'Old snow pine'},
 birch:{group:'outdoors',sprite:'birch',w:7,h:10,depth:.5,name:'Silver birch'},
 berries:{group:'outdoors',sprite:'berries',w:2.2,h:1.9,depth:.7,name:'Wild berries'},
 mushrooms:{group:'outdoors',sprite:'mushrooms',w:1.3,h:1,depth:0,name:'Forest mushrooms'},
 herbbed:{group:'outdoors',sprite:'herbbed',w:2.5,h:1.6,depth:.8,name:'Herb garden'},
 bench:{group:'outdoors',sprite:'bench',w:3,h:1.9,depth:.8,name:'Old garden bench'},
 signal:{group:'outdoors',sprite:'signal',w:1.2,h:3,depth:.3,name:'Railway signal'},
 bridge:{group:'outdoors',sprite:'bridge',w:3.5,h:2,depth:0,name:'Timber bridge'},
 boulder:{group:'outdoors',sprite:'boulder',w:2.5,h:2.2,depth:1,name:'Granite boulder'},
 arch:{group:'outdoors',sprite:'arch',w:2.5,h:3.1,depth:0,name:'Path home'},
 station:{group:'outdoors',sprite:'station',w:13,h:12,depth:14,name:'Old railway station'},
 lodge:{group:'outdoors',sprite:'lodge',w:13,h:12,depth:14,name:'Agnes’s winter lodge'},
 stairs:{group:'furniture',sprite:'stairs',w:2.5,h:3.5,depth:3.5,name:'Guest wing'}
};
export const objectDef=type=>furnitureDefs[type]||outdoorDefs[type];
// Scale architecture from the painted doorway; collision covers its entire roof.
for(const id of ['mountains','railway']){
 const c=regionComposition(id),type=id==='mountains'?'lodge':'station';
 Object.assign(outdoorDefs[type],{w:c.facade.w,h:c.facade.h,depth:c.facade.depth,architecture:true});
 const building=baseLayouts[id].find(obj=>obj.type===type);
 Object.assign(building,{x:c.facade.x,y:c.facade.y,architecture:true,approach:facadeApproach(id,c)});
 // Retain actual bridge and water mechanics, with people and supplies in front.
 const keep=id==='mountains'?['lodge','mountbridge','mountbench','mountrock','mountsign']:['station','railbridge','railrock','railreturn'];
 baseLayouts[id]=baseLayouts[id].filter(obj=>keep.includes(obj.id));
 baseLayouts[id].push(o('composed-work',c.workType,c.work.x,c.work.y,{fixed:true,action:'literary-work',label:'Local work'}),...c.extras.map(obj=>({...obj})));
 baseLayouts[id].push(id==='mountains'?o('composed-gather','alpineherbs',18.5,16.5,{fixed:true,action:'gatherAlpine'}):o('composed-gather','mushrooms',10,15.2,{fixed:true,action:'gatherMushrooms'}));
 if(id==='railway')baseLayouts[id].push(o('composed-berries','berries',18.8,17.2,{fixed:true,action:'gatherBerries'}));
}
for(const r of literaryRegions){
 const c=regionComposition(r.id);
 outdoorDefs[`facade_${r.id}`]={name:r.name,group:r.buildingGroup,sprite:r.sprite,w:c.facade.w,h:c.facade.h,depth:c.facade.depth,architecture:true};
 baseLayouts[r.id]=[
  o('regional-building',`facade_${r.id}`,c.facade.x,c.facade.y,{fixed:true,architecture:true,approach:facadeApproach(r.id,c),action:'literary',label:r.zh}),
  o('regional-work',c.workType,c.work.x,c.work.y,{fixed:true,action:'literary-work',label:'Local work'}),
  o('regional-ingredient','herbbed',r.id==='estate'?14.7:19.5,17.4,{fixed:true,action:'literary-gather',label:r.ingredient}),
  o('regional-return','arch',18,19.2,{fixed:true,action:'return',label:'Return to the hotel'}),
  ...c.extras.map(obj=>({...obj,...(r.id==='country'&&obj.id==='country-birch'?{type:'fern'}:{})}))
 ];
}
export const isOutdoor=place=>place==='garden'||place==='quay'||isJourney(place);
import {shoreX} from './tide.mjs';
export const tileAt=(place,x,y)=>{
 const outdoor=isOutdoor(place);
 if(!outdoor){
  if(x<5||x>=30||y<2||y>=19)return 'grass';
  if(y<5)return ['kitchen','conservatory'].includes(place)?'creamwall':'sagewall';
  if(x===5||x===29||y===18)return 'woodwall';
  return ['kitchen','conservatory'].includes(place)?'stonefloor':'oak';
 }
 if(place==='quay')return x>=27?'water':x===26?'edge-grassleft':'literary-terrain/cobble';
 const region=regionById[place];
 if(region?.ground){
  if(region.coast){
   const edge=region.urban?quayEdge:Math.round(shoreX(y+.5));
   if(x>=edge)return 'water';
   if(x===edge-1)return 'edge-grassleft';
  }
  if((x===17&&y>7)||(y===12&&x>8&&x<26))return region.urban?'literary-terrain/cobble':'gravel';
  return 'literary-terrain/'+region.ground;
 }
 if(place==='mountains'){
  if(x>=21&&x<=23)return 'water';
  if(x===20)return 'edge-snowleft';
  if(x===24)return 'edge-snowright';
  if(x===17&&y>7)return 'edge-snowpathv';
  if(y===10&&x>=11&&x<20)return 'edge-snowpathh';
  return 'snow';
 }
 if(place==='railway'){
  if(x>=17&&x<=18)return 'rail';
  if(x>=22&&x<=24)return 'water';
  if(x===21)return 'edge-forestleft';
  if(x===25)return 'edge-forestright';
  if(x>=10&&x<=26&&y>7)return 'gravel';
  return 'forest';
 }
 if(x>=7&&x<=9&&y>=14&&y<=16)return 'water';
 if(x===6&&y>=13&&y<=17)return 'edge-grassleft';
 if(x===10&&y>=13&&y<=17)return 'edge-grassright';
 if(y===13&&x>=7&&x<=9)return 'edge-grasstop';
 if(y===17&&x>=7&&x<=9)return 'edge-grassbottom';
 if(x===17&&y!==11)return 'edge-grasspathv';
 if(y===11&&x>8&&x<27)return x===17?'gravel':'edge-grasspathh';
 return 'grass';
};
export function scenery(place,season='Autumn'){
 if(place==='quay')return []; // An open working waterfront, with no trees over the sea.
 if(!isOutdoor(place))return [];
 if(place==='garden'&&season!=='Autumn'){
  const kinds={Winter:['snowpine','snowpine_young'],Spring:['blossom','linden'],Summer:['oak','pear']}[season];
  if(kinds)return [[-2,5],[1,4],[4,5],[7,3.4],[11,4.2],[17.8,3.3],[21,5],[25,4],[27.5,6],[-3.6,10],[-2.8,13],[-4.2,16],[-2.6,20],[28.8,11],[29.6,14],[28.7,18],[30,21]].map(([x,y],i)=>o('garden-tree-'+i,kinds[i%2],x,y,{fixed:true,scenery:true}));
 }
 const trees=[];
 const region=regionById[place];
 const winter=place==='mountains'||region?.ground==='lavendersnow';
 if(winter)return winterScenery(place);
 const dry=['desert','wilderness','ashenroad'].includes(place),tropical=place==='caribbean';
 const type=winter?'snowpine':dry?'boulder':tropical?'berries':place==='railway'||region?.coast?'cedar':'maple';
 for(let x=0;x<32;x+=3){if(isOutdoor(place)&&tileAt(place,Math.floor(x+1.6),3)==='water')continue;trees.push(o(`top${x}`,winter||dry||tropical?type:x%2?'birch':type,x,4.8,{fixed:true,scenery:true}));}
 for(let y=6;y<22;y+=3.3){trees.push(o(`left${y}`,type,-2.2,y,{fixed:true,scenery:true}));trees.push(o(`right${y}`,type,29.5,y,{fixed:true,scenery:true}));}
 if(isOutdoor(place)){
  for(const [x,y] of [[-2.2,8],[-2.2,14],[29.5,7],[29.5,13],[-3.5,21],[31,21]])trees.push(o(`tree${x}${y}`,type,x,y,{fixed:true,scenery:true}));
 }
 if(tropical)return [['twins',-.9,9.5],['palm',2.8,11.3],['drift',2,11.8],
  ['palm',16.3,6.5],['twins',18.6,5.7],['drift',21,5.7],
  ['skiff',.7,15.7],['drift',.2,16.6]].map(([sprite,x,y],i)=>o('strand'+i,sprite,x,y,{fixed:true,scenery:true}));
 // Scenery is regenerated on load. Check the whole sprite against the same
 // quay boundary used for walking, including trees beyond the viewport edge.
 return region?.coast?trees.filter(tree=>tree.x+objectDef(tree.type).w<(region.urban?quayEdge:shoreX(tree.y))):trees;
}
export function walkableTerrain(place,x,y,layouts){
 if(x<5.9||x>28.8||y<5.9||y>17.8)return false;
 if(!isOutdoor(place)&&layouts?.[place]?.some(d=>d.type==='door'&&x>=d.x-.22&&x<=d.x+2.32&&(d.y>18?y>=d.y-3.84:y<d.y+.18)))return false;
 if(!isOutdoor(place))return y>=7;
 if(regionById[place]?.coast&&!regionById[place].urban)return x<shoreX(y)-.12;
 const tile=tileAt(place,Math.floor(x),Math.floor(y));
 if(tile==='water'){
  if(place==='mountains'&&y>=14.4&&y<=16.1)return true;
  if(place==='railway'&&layouts?.railway.some(o=>o.type==='bridge'&&o.passable&&x>=o.x-.2&&x<=o.x+3.6&&y>=o.y-1.4&&y<=o.y+.2))return true;
  return false;
 }
 return true;
}
export function blockedByObject(obj,x,y,radius=.22){
 const def=objectDef(obj.type);
 if(!def?.depth)return false;
 return x+radius>obj.x+.12 && x-radius<obj.x+def.w-.12 && y+radius>obj.y-def.depth && y-radius<obj.y;
}
export function canStand(place,layouts,x,y,ignoreId){
 return walkableTerrain(place,x,y,layouts)&&!(layouts[place]||[]).some(o=>o.id!==ignoreId&&blockedByObject(o,x,y));
}
export function findPath(place,layouts,start,end){
 // A* on a half-tile grid. Objects and terrain use the same authoritative collision data.
 const scale=2,key=(x,y)=>x+','+y;
 const sx=Math.round(start.x*scale),sy=Math.round(start.y*scale),ex=Math.round(end.x*scale),ey=Math.round(end.y*scale);
 if(!canStand(place,layouts,ex/scale,ey/scale))return [];
 const open=[{x:sx,y:sy,g:0,f:0}],seen=new Map([[key(sx,sy),0]]),prev=new Map();
 for(let count=0;open.length&&count<5000;count++){
  open.sort((a,b)=>a.f-b.f);const n=open.shift();
  if(n.x===ex&&n.y===ey){const result=[];let k=key(ex,ey);while(prev.has(k)){const [x,y]=k.split(',').map(Number);result.unshift({x:x/scale,y:y/scale});k=prev.get(k);}return result;}
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=n.x+dx,y=n.y+dy,k=key(x,y),g=n.g+1;
   if(!canStand(place,layouts,x/scale,y/scale)||g>=(seen.get(k)??Infinity))continue;
   seen.set(k,g);prev.set(k,key(n.x,n.y));open.push({x,y,g,f:g+Math.abs(ex-x)+Math.abs(ey-y)});
  }
 }
 return [];
}
export function findInteractionPath(place,layouts,start,target,range=3.3){
 const candidates=[];
 // Candidates must use the same half-tile lattice as A*. Rounding arbitrary object
 // centers after collision checks can otherwise turn a valid riverbank into water.
 for(let x=Math.ceil((target.x-range)*2)/2;x<=target.x+range;x+=.5){
  for(let y=Math.ceil((target.y-range)*2)/2;y<=target.y+range;y+=.5){
   if(Math.hypot(x-target.x,y-target.y)<=range&&canStand(place,layouts,x,y))candidates.push({x,y});
  }
 }
 candidates.sort((a,b)=>Math.hypot(a.x-start.x,a.y-start.y)-Math.hypot(b.x-start.x,b.y-start.y));
 for(const point of candidates){const route=findPath(place,layouts,start,point);if(route.length)return route;}
 return null;
}
// Sources are independent scene objects. Prefer uncluttered legal floor rather
// than stamping the same desk over every region's existing furniture.
for(const prop of routeEvidenceProps){
 const type='evidence_'+prop.route+'_'+prop.index;
 outdoorDefs[type]={...prop,depth:0};
 const [x,y]=regionComposition(prop.route).evidence[prop.index];
 baseLayouts[prop.route].push(o(prop.id,type,x,y,{fixed:true,action:'literary-evidence',label:prop.name}));
}
outdoorDefs.quayhouse={...outdoorDefs.facade_harbor,name:'Ferry house',w:9,h:8,depth:5.5};
baseLayouts.quay.push(o('ferry-house','quayhouse',6,9,{fixed:true}),o('quay-maple','maple',13,8,{fixed:true}),o('quay-cedar','cedar',3,11,{fixed:true}),o('moor','skiff',26.9,12,{fixed:true}),o('quay-crate','luggage',12,11),o('quay-berries','berries',14,9));
baseLayouts.conservatory.push(o('glass-lemon','lemonpot',13,9),o('glass-lemon2','lemonpot',20,8),o('glass-fern','fern',22,9),o('glass-rug','carpet2',13,16),o('glass-chair2','armchair',20.5,15),o('glass-shelf','bookcase',6,7),o('glass-rug2','braidedrug',21,16));
baseLayouts.lounge.push(o('hall-desk','readingdesk',19.5,8.4),o('hall-case','bookcase',12,7),o('hall-seat','armchair',24,13),o('hall-lamp','lamp',22,12),o('hall-rug','carpet4',20,14),o('hall-clock','clock',26.5,8));
baseLayouts.bookshop.push(o('shop-sofa','sofa',12,13),o('shop-rug2','carpet1',12,15),o('shop-fern','fern',20,8),o('shop-clock','clock',6,12),o('shop-stack','bookcase',19.5,7.5));
