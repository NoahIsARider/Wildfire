import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame} from '../src/engine.mjs';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {groundPlan} from '../src/ground.mjs';
import {canStand,tileAt,objectDef,findInteractionPath} from '../src/maps.mjs';

const places=['garden',...allLiteraryRegions.map(region=>region.id)];
const targetPoint=obj=>obj.approach||{x:obj.x+objectDef(obj.type).w/2,y:obj.y+.3};
function navigationSnapshot(place,layouts){
 let mask='';const water=[];
 for(let y=0;y<=40;y++)for(let x=0;x<=64;x++)mask+=canStand(place,layouts,x/2,y/2)?'1':'0';
 for(let y=0;y<20;y++)for(let x=0;x<32;x++)if(tileAt(place,x,y)==='water')water.push([x,y]);
 return {mask,water};
}
test('Ground planning leaves all 35 layouts, logical water cells and dense navigation samples unchanged',()=>{
 const state=newGame(),saved=JSON.stringify(state.layouts);
 for(const place of places){
  const before=navigationSnapshot(place,state.layouts);groundPlan(place,state.layouts);
  assert.deepEqual(navigationSnapshot(place,state.layouts),before,place);
 }
 assert.equal(JSON.stringify(state.layouts),saved,'Rendering metadata cannot modify save layouts');
});
test('Every outdoor ground route follows legal contiguous floor and reaches its actual interaction target',()=>{
 const state=newGame();
 for(const place of places){
  const plan=groundPlan(place,state.layouts);assert.ok(plan&&plan.paths.length>0,place);
  for(const path of plan.paths){
   const obj=path.id==='entrance'?state.layouts[place].find(o=>o.architecture||['station','lodge'].includes(o.type)):state.layouts[place].find(o=>o.id===path.id);
   assert.ok(obj,place+'/'+path.id+' actual target');
   assert.ok(Math.hypot(path.to.x-targetPoint(obj).x,path.to.y-targetPoint(obj).y)<3.4,place+'/'+path.id+' reachable interaction range');
   assert.deepEqual(path.route[0],path.from);assert.deepEqual(path.route.at(-1),path.to);
   for(let i=0;i<path.route.length;i++){
    const p=path.route[i];assert.ok(canStand(place,state.layouts,p.x,p.y),place+'/'+path.id+' legal floor');
    if(i)assert.ok(Math.hypot(p.x-path.route[i-1].x,p.y-path.route[i-1].y)<=.50001,place+'/'+path.id+' continuous half-tile steps');
   }
  }
 }
});
test('Ground paths identify each garden or regional destination once',()=>{
 const state=newGame();
 for(const place of places){const paths=groundPlan(place,state.layouts).paths,ids=paths.map(p=>p.id);assert.equal(new Set(ids).size,ids.length,place+' duplicate destinations');}
});
test('An unrepaired railway bridge is guided from the reachable riverbank without granting a crossing',()=>{
 const state=newGame(),plan=groundPlan('railway',state.layouts),bridge=state.layouts.railway.find(o=>o.action==='bridge');
 assert.equal(!!bridge.passable,false);
 const entry=plan.paths[0].from,point=targetPoint(bridge);
 assert.ok(findInteractionPath('railway',state.layouts,entry,point),'The real bridge interaction is reachable before repair');
 const painted=plan.paths.find(p=>p.id===bridge.id);assert.ok(painted,'The bridge approach must not disappear because a closer point lies across the river');
 assert.ok(painted.to.x<22,'The guide ends on the original reachable bank');
 assert.ok(Math.hypot(painted.to.x-point.x,painted.to.y-point.y)<3.4);
 assert.equal(!!bridge.passable,false,'Planning a route does not repair the bridge');
});
test('Outdoor trail and footprint image bounds do not paint over logical water',()=>{
 const state=newGame();
 for(const place of places){
  const water=[];for(let y=0;y<20;y++)for(let x=0;x<32;x++)if(tileAt(place,x,y)==='water')water.push({x:x*50,y:y*50});
  for(const patch of groundPlan(place,state.layouts).patches){
   const angle=patch.angle*Math.PI/180,halfW=(Math.abs(Math.cos(angle))*patch.w+Math.abs(Math.sin(angle))*patch.h)/2,halfH=(Math.abs(Math.sin(angle))*patch.w+Math.abs(Math.cos(angle))*patch.h)/2;
   for(const cell of water){
    const overlapX=Math.min(patch.x+halfW,cell.x+50)-Math.max(patch.x-halfW,cell.x),overlapY=Math.min(patch.y+halfH,cell.y+50)-Math.max(patch.y-halfH,cell.y);
    assert.ok(overlapX<=.01||overlapY<=.01,`${place}/${patch.id}/${patch.role}: image bounds overlap water at ${cell.x/50},${cell.y/50}`);
   }
  }
 }
});
