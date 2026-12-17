import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {characters} from '../src/content.mjs';
import {newGame,safePlayer,encodeSave,decodeSave} from '../src/engine.mjs';
import {baseLayouts,objectDef,canStand,walkableTerrain,findInteractionPath,tileAt,scenery} from '../src/maps.mjs';
import {groundPlan,groundHTML} from '../src/ground.mjs';
import {tide,shoreX} from '../src/tide.mjs';

const coasts=allLiteraryRegions.filter(region=>region.coast&&!region.urban);
test('Six natural coasts retain a curved raster shore while the Venetian urban quay stays distinct',()=>{
 assert.equal(coasts.length,6);
 const edges=Array.from({length:120},(_,i)=>shoreX(5.9+i*.1));
 assert.ok(edges.every(Number.isFinite));assert.ok(Math.max(...edges)-Math.min(...edges)>2,'The sea does not remain a straight vertical panel');
 for(const region of coasts){
  const html=groundHTML(region.id,baseLayouts);assert.match(html,/ground-water-field/);assert.match(html,/ground-shores-v4\/tide\.png/);assert.doesNotMatch(html,/class="ground-tile ground-water"/,'The natural shore is not drawn as a staircase of square tiles');
 }
 assert.equal(tileAt('venice',27,15),'water');assert.equal(walkableTerrain('venice',27.5,15,baseLayouts),false,'Natural shore relaxation never opens the separate urban quay');
});

test('Opaque tide pixels independently sampled from the real source image cannot be stood on',async()=>{
 const source=await readFile(new URL('../assets/v3/ground-shores-v4/tide.png',import.meta.url));
 assert.equal(createHash('sha256').update(source).digest('hex'),'d6423a3f501d83651a56c12550ea79cf7e088ecf5902d805cdc03ce0ff48d3ec','If the art changes, resample the collision probes from its alpha rather than silently reusing old coordinates');
 // Read-only PNG alpha audit found these samples at alpha 128, 178 and 183.
 // They exposed standable water with the former sparse 385-row shore table.
 for(const [sourceX,sourceY]of [[276,1074],[289,1094],[198,1014]]){
  const x=(tide.left+sourceX/905*tide.width)/50,y=(tide.top+sourceY/1536*tide.height)/50;
  for(const region of coasts)assert.equal(canStand(region.id,baseLayouts,x,y),false,region.id+' blocks the actual painted tide at '+sourceX+','+sourceY);
 }
 for(const region of coasts)for(let y=6;y<=17.8;y+=.1){
  assert.equal(walkableTerrain(region.id,shoreX(y)+.05,y,baseLayouts),false,region.id+' sea side');
  assert.equal(walkableTerrain(region.id,shoreX(y)-.05,y,baseLayouts),false,region.id+' leaves a real foot clearance at the tide');
 }
});

test('Every natural-coast host, source, working station and return remains reachable on land',()=>{
 const state=newGame();
 for(const region of coasts){
  const start=safePlayer(region.id,state.layouts);assert.ok(canStand(region.id,state.layouts,start.x,start.y));
  for(const actor of characters.filter(c=>c.place===region.id))assert.ok(canStand(region.id,state.layouts,actor.x,actor.y),region.id+'/'+actor.id);
  for(const obj of state.layouts[region.id].filter(o=>o.action)){
   const def=objectDef(obj.type),target=obj.approach||{x:obj.x+def.w/2,y:obj.y+.3};
   const route=findInteractionPath(region.id,state.layouts,start,target);assert.ok(route,region.id+'/'+obj.id);
   for(const point of route)assert.ok(canStand(region.id,state.layouts,point.x,point.y),'Every actual approach stays on the new legal floor');
  }
  for(const tree of scenery(region.id)){
   const def=objectDef(tree.type);assert.ok(tree.x+def.w/2<shoreX(tree.y),'A coast tree or shrub does not float in open water');
  }
  const saved=structuredClone(state);saved.place=region.id;saved.player={x:shoreX(14.5)+.5,y:14.5,direction:'west'};
  const migrated=decodeSave(encodeSave(saved));assert.ok(canStand(region.id,migrated.layouts,migrated.player.x,migrated.player.y),'An older saved water position recovers to actual legal shore');
 }
});

test('Directional paths and footprints do not extend into the curved tide',()=>{
 for(const region of coasts)for(const patch of groundPlan(region.id,baseLayouts).patches.filter(p=>p.role==='path'||p.role==='threshold'||p.id==='sand-steps')){
  const angle=patch.angle*Math.PI/180,halfW=(Math.abs(Math.cos(angle))*patch.w+Math.abs(Math.sin(angle))*patch.h)/2,halfH=(Math.abs(Math.sin(angle))*patch.w+Math.abs(Math.cos(angle))*patch.h)/2;
  for(let y=patch.y-halfH;y<=patch.y+halfH;y+=1)assert.ok((patch.x+halfW)/50<shoreX(y/50),region.id+'/'+patch.id+' stays completely inland');
 }
});

test('Canal scenery stays on the quay for fresh and restored games',()=>{
 const state=newGame();
 state.place='venice';
 state.player={x:27.5,y:15,direction:'west'};
 const loaded=decodeSave(encodeSave(state));
 assert.ok(canStand('venice',loaded.layouts,loaded.player.x,loaded.player.y));
 assert.ok(!loaded.layouts.venice.some(obj=>obj.scenery));
 for(const season of ['Spring','Summer','Autumn','Winter']){
  const trees=scenery(loaded.place,season);
  assert.ok(trees.length>0);
  for(const tree of trees)assert.ok(tree.x+objectDef(tree.type).w<=27,tree.id+' crosses the canal');
 }
});

test('No shoreline, river or pond has a tree rooted in water',()=>{
 for(const place of Object.keys(baseLayouts))for(const season of ['Spring','Summer','Autumn','Winter']){
  for(const tree of scenery(place,season)){
   const x=tree.x+objectDef(tree.type).w/2;
   assert.notEqual(tileAt(place,Math.floor(x),Math.floor(tree.y)),'water',place+'/'+tree.id);
  }
 }
});
