import test from 'node:test';
import assert from 'node:assert/strict';
import {facadeScaleHints,furnitureScaleHints} from '../src/visual-scale.mjs';
import {regionComposition,regionCompositionIds} from '../src/scene-composition.mjs';
import {furnitureDefs,characters} from '../src/content.mjs';
import {baseLayouts,objectDef,canStand,findInteractionPath} from '../src/maps.mjs';
import {newGame,validateSave} from '../src/engine.mjs';

test('all furniture uses the inspected raster aspect and independent bounded depth',()=>{
 assert.equal(Object.keys(furnitureScaleHints).length,66);
 for(const [type,hint]of Object.entries(furnitureScaleHints)){
  const d=furnitureDefs[type];assert.equal(d.w,hint.targetW,type);assert.equal(d.h,hint.targetH,type);
  assert.ok(Math.abs(d.w/d.h-hint.sourceSize.w/hint.sourceSize.h)<.001,type+' aspect');
  assert.ok(Number.isFinite(d.depth)&&d.depth>=0&&d.depth<d.h,type+' physical depth');
 }
 assert.ok(furnitureDefs.lit_vienna.h*50<140*.85,'sitting chair stays smaller than an adult');
 assert.ok(furnitureDefs.lit_university.h*50<140*.6,'plain desk is tabletop scale');
 assert.ok(furnitureDefs.lit_bells.h*50<30,'counter bell is not furniture-sized');
});

for(const id of regionCompositionIds)test(`${id}: calibrated roof is blocked; work, sources and exit are reachable`,()=>{
 const c=regionComposition(id),hint=facadeScaleHints[id];
 const building=baseLayouts[id].find(o=>objectDef(o.type)?.architecture),d=objectDef(building.type);
 const expected=hint.targetOpeningWorldHeight/hint.door.h/50;
 assert.ok(Math.abs(d.w-hint.sourceSize.w*expected)<1e-9,'door-derived width');
 assert.ok(Math.abs(d.h-hint.sourceSize.h*expected)<1e-9,'door-derived height');
 assert.ok(d.depth>=building.y,'roof collision covers entire painted building');
 const roof={x:Math.max(6.5,building.x+d.w/2),y:Math.min(12,building.y-1)};
 assert.equal(canStand(id,baseLayouts,roof.x,roof.y),false,'no rooftop walking');
 const start={x:18,y:15.5};assert.ok(canStand(id,baseLayouts,start.x,start.y),'entry clear');
 assert.ok(canStand(id,baseLayouts,building.approach.x,building.approach.y),'painted doorway approach clear');
 for(const actor of characters.filter(c=>c.place===id)){
  assert.ok(actor.y>building.y,actor.id+' below facade');
  assert.ok(canStand(id,baseLayouts,actor.x,actor.y),actor.id+' legal foot anchor');
 }
 const sources=baseLayouts[id].filter(o=>o.action==='literary-evidence');
 assert.equal(sources.length,3,'all three real sources exist');
 assert.equal(baseLayouts[id].find(o=>o.action==='literary-work').type,c.workType,'authored local work fixture');
 for(const object of baseLayouts[id].filter(o=>o.action)){
  const def=objectDef(object.type);
  assert.ok(findInteractionPath(id,baseLayouts,start,object.approach||{x:object.x+def.w/2,y:object.y+.3}),object.id+' approachable');
 }
});

test('legacy station and lodge stay west of their existing rivers',()=>{
 const station=regionComposition('railway').facade,lodge=regionComposition('mountains').facade;
 assert.ok(station.x<0);assert.ok(Math.abs(station.x+station.w-20)<1e-9);
 assert.ok(Math.abs(lodge.x+lodge.w-20.6)<1e-9);
});

test('save migration accepts the canonical negative station but rejects movable negative furniture',()=>{
 const saved=newGame();assert.doesNotThrow(()=>validateSave(saved));
 saved.layouts.lobby.push({id:'placed-negative',type:'chair',x:-1,y:15});
 assert.throws(()=>validateSave(saved),/Invalid furniture/);
});

test('fixed marker alone cannot authorize negative coordinates',()=>{
 const saved=newGame();saved.layouts.railway.push({id:'forged-station',type:'station',x:-2,y:14.3,fixed:true});
 assert.throws(()=>validateSave(saved),/Invalid furniture/);
 const another=newGame();another.layouts.railway.find(o=>o.id==='station').x=-30;
 assert.throws(()=>validateSave(another),/Invalid furniture/);
 const invalidApproach=newGame();invalidApproach.layouts.railway.find(o=>o.id==='station').approach.x=100;
 assert.throws(()=>validateSave(invalidApproach),/Invalid building approach/);
});

test('old fixed scene geometry migrates without altering moved furniture or bridge progress',()=>{
 const saved=newGame(),station=saved.layouts.railway.find(o=>o.id==='station');
 station.x=6;station.y=8.5;
 saved.layouts.railway.find(o=>o.id==='railbridge').passable=true;
 saved.layouts.vienna.find(o=>o.id==='regional-work').type='desk';
 saved.layouts.vienna.find(o=>o.id==='regional-building').y=15.4;
 const personal={id:'placed-personal',type:'lit_vienna',x:22.5,y:14.8,memory:'A deliberate place by the window.'};
 saved.layouts.lobby.push(personal);
 const movableDefault=saved.layouts.lobby.find(o=>o.id==='sofa1');movableDefault.x=13;movableDefault.y=13.8;
 const migrated=validateSave(saved);
 assert.equal(migrated.layouts.railway.find(o=>o.id==='station').x,baseLayouts.railway.find(o=>o.id==='station').x);
 assert.equal(migrated.layouts.railway.find(o=>o.id==='railbridge').passable,true);
 assert.equal(migrated.layouts.vienna.find(o=>o.id==='regional-work').type,regionComposition('vienna').workType);
 assert.equal(migrated.layouts.vienna.find(o=>o.id==='regional-building').y,13.4);
 assert.deepEqual(migrated.layouts.lobby.find(o=>o.id===personal.id),personal);
 assert.equal(migrated.layouts.lobby.find(o=>o.id==='sofa1').x,13);
 assert.equal(migrated.layouts.lobby.find(o=>o.id==='sofa1').y,13.8);
 assert.equal(saved.layouts.railway.find(o=>o.id==='station').x,6,'input save is not mutated');
 const again=validateSave(migrated);assert.deepEqual(again.layouts,migrated.layouts,'migration is idempotent');
});
