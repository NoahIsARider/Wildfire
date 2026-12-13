import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,validateSave,renovate,safePlayer} from '../src/engine.mjs';
import {baseLayouts,objectDef,walkableTerrain,findInteractionPath} from '../src/maps.mjs';
import {furnitureDefs} from '../src/content.mjs';

const interiors=['lobby','kitchen','dining',...Array.from({length:6},(_,i)=>'room'+i),'library'];
const restored=()=>{const state=newGame();assert.equal(renovate(state).ok,true);return state;};

test('all authored indoor floor plants have grounded feet and fit inside the room',()=>{
 const state=restored();let checked=0;
 for(const place of interiors)for(const plant of state.layouts[place].filter(o=>['fern','plantstand'].includes(o.type))){
  const definition=objectDef(plant.type);assert.ok(!definition.wall,place+'/'+plant.id+' is a floor plant');
  assert.ok(plant.y>=7.4,place+'/'+plant.id+' pot is beyond the wall/floor seam');
  assert.ok(plant.x>=5.9&&plant.x+definition.w<=29.5,place+'/'+plant.id+' whole pot and foliage fit');
  assert.ok(walkableTerrain(place,plant.x+definition.w/2,plant.y,state.layouts),place+'/'+plant.id+' has real floor');checked++;
 }
 assert.ok(checked>=10,'covers the lobby, kitchen, dining and all six guest rooms');
});

test('the kitchen has a cookery bench instead of reception office furniture',()=>{
 const state=newGame(),bench=state.layouts.kitchen.find(o=>o.id==='worktable');
 assert.equal(bench.type,'prepbench');assert.equal(bench.action,'recipes');
 assert.equal(furnitureDefs[bench.type].function,'cooking');
 assert.equal(furnitureDefs[bench.type].group,'kitchen-v4');
 assert.ok(!state.layouts.kitchen.some(o=>o.type==='counter'));
 assert.ok(Math.abs(furnitureDefs.prepbench.w/furnitureDefs.prepbench.h-1462/737)<.001,'actual generated raster aspect retained');
});

test('unsupported duplicate guest lamps and flower vases are retained in storage',()=>{
 const state=newGame();assert.equal(state.furnitureStock.lamp,7);assert.equal(state.furnitureStock.flowers,2);
 for(let i=0;i<6;i++)assert.ok(!state.layouts['room'+i].some(o=>o.id==='roomlamp'),'room '+i+' has no floor-bound tabletop lamp');
 assert.ok(!state.layouts.kitchen.some(o=>o.id==='kflowers'));
 assert.ok(!state.layouts.dining.some(o=>o.id==='dflowers'));
});

test('old untouched interior mistakes migrate once without losing their furniture',()=>{
 const old=newGame();old.furnitureStock.lamp=1;old.furnitureStock.flowers=0;
 Object.assign(old.layouts.lobby.find(o=>o.id==='plant1'),{x:19.2,y:6.6});
 Object.assign(old.layouts.kitchen.find(o=>o.id==='worktable'),{type:'counter'});
 old.layouts.kitchen.push({id:'kflowers',type:'flowers',x:20.2,y:7});
 old.layouts.dining.push({id:'dflowers',type:'flowers',x:17.4,y:10.2});
 for(let i=0;i<6;i++){
  old.layouts['room'+i].push({id:'roomlamp',type:'lamp',x:11.5,y:9.5});
  Object.assign(old.layouts['room'+i].find(o=>o.id==='roomplant'),{x:26,y:7});
 }
 const changed=validateSave(old);
 assert.equal(changed.furnitureStock.lamp,7);assert.equal(changed.furnitureStock.flowers,2);
 assert.ok(changed.layouts.lobby.find(o=>o.id==='plant1').y>=7.4);
 assert.equal(changed.layouts.kitchen.find(o=>o.id==='worktable').type,'prepbench');
 for(let i=0;i<6;i++)assert.ok(changed.layouts['room'+i].find(o=>o.id==='roomplant').y>=7.4);
 assert.deepEqual(validateSave(changed),changed,'repair is idempotent');
 assert.equal(old.layouts.lobby.find(o=>o.id==='plant1').y,6.6,'caller state was not mutated');
});

test('a player-moved default or a prop with a personal memory is not reset',()=>{
 const state=newGame();
 const plant=state.layouts.lobby.find(o=>o.id==='plant1');Object.assign(plant,{x:16,y:13});
 const bench=state.layouts.kitchen.find(o=>o.id==='worktable');Object.assign(bench,{type:'counter',x:13,y:12});
 const remembered={id:'roomlamp',type:'lamp',x:11.5,y:9.5,memory:'A lamp kept from the old arrangement.'};state.layouts.room0.push(remembered);
 const result=validateSave(state);
 assert.deepEqual(result.layouts.lobby.find(o=>o.id==='plant1'),plant);
 assert.deepEqual(result.layouts.kitchen.find(o=>o.id==='worktable'),bench);
 assert.deepEqual(result.layouts.room0.find(o=>o.id==='roomlamp'),remembered);
});

for(const place of interiors)test(place+': all indoor authored actions remain reachable after repair',()=>{
 const state=restored(),start=safePlayer(place,state.layouts,{x:18,y:13});
 for(const obj of state.layouts[place].filter(o=>o.action||place==='library'&&o.type==='bookcase')){
  assert.ok(findInteractionPath(place,state.layouts,start,obj.approach||{x:obj.x+objectDef(obj.type).w/2,y:obj.y+.3}),obj.id+' interaction');
 }
});
