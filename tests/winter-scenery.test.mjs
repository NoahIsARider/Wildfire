import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {winterScenery,snowyVegetationPlaces} from '../src/scene-composition.mjs';
import {scenery,objectDef,canStand,tileAt,baseLayouts,findInteractionPath} from '../src/maps.mjs';
import {assetPath} from '../src/art.mjs';

test('Snowy forest and city trees form separate irregular clumps with proportional raster sizes',async()=>{
 assert.deepEqual([...snowyVegetationPlaces].sort(),['manhattan','mountains','sanatorium']);
 for(const place of snowyVegetationPlaces){
  const trees=scenery(place);assert.deepEqual(trees,winterScenery(place));
  assert.equal(new Set(trees.map(t=>t.id)).size,trees.length);
  assert.ok(new Set(trees.map(t=>t.clump)).size>=3,'Separate groups leave meaningful open gaps');
  assert.ok(new Set(trees.map(t=>t.y)).size>trees.length*.8,'The backdrop is not a repeated single row');
  const heights=trees.map(t=>objectDef(t.type).h);assert.ok(Math.max(...heights)/Math.min(...heights)>1.5,'Young and mature trees read at different ages');
  for(const tree of trees){
   const def=objectDef(tree.type);assert.ok(def&&def.h*50>140,'A tree does not become an adult-sized plant');
   assert.ok(Math.abs(def.w/def.h-7/11)<1e-10,'Tree age scaling preserves the existing raster aspect');
   await access(new URL('..'+assetPath(def.group,def.sprite),import.meta.url));
  }
 }
 assert.ok(winterScenery('manhattan').length<winterScenery('mountains').length/2,'The city street does not reuse the mountain forest enclosure');
});

test('Snow tree roots stay on land outside navigable floor and canopies leave the forecourt and bridge approaches clear',()=>{
 for(const place of snowyVegetationPlaces){
  for(const tree of scenery(place)){
   const def=objectDef(tree.type),root={x:tree.x+def.w/2,y:tree.y};
   assert.notEqual(tileAt(place,Math.floor(root.x),Math.floor(root.y)),'water',place+'/'+tree.id+' rooted on shore, never in the river');
   assert.equal(canStand(place,baseLayouts,root.x,root.y),false,place+'/'+tree.id+' cannot be walked through as decoration');
   const overlapsFloor=tree.x<28.8&&tree.x+def.w>5.9&&tree.y>5.9&&tree.y-def.h<17.8;
   assert.equal(overlapsFloor,false,place+'/'+tree.id+' does not cover the usable forecourt');
  }
  const start={x:18,y:15.5};assert.ok(canStand(place,baseLayouts,start.x,start.y));
  for(const obj of baseLayouts[place].filter(o=>o.action)){
   const def=objectDef(obj.type),point=obj.approach||{x:obj.x+def.w/2,y:obj.y+.3};
   assert.ok(findInteractionPath(place,baseLayouts,start,point),place+'/'+obj.id+' still has a legal interaction route');
  }
 }
});

test('Winter vegetation preserves all prior snow-map collision samples and logical water cells',async()=>{
 const baseline=JSON.parse(await readFile(new URL('../review/audits/ground-collision-before.json',import.meta.url),'utf8'));
 for(const place of snowyVegetationPlaces){
  const old=baseline.records.find(r=>r.place===place);let mask='';const water=[];
  for(let y=0;y<baseline.height;y++)for(let x=0;x<baseline.width;x++)mask+=canStand(place,baseLayouts,x*baseline.step,y*baseline.step)?'1':'0';
  for(let y=0;y<20;y++)for(let x=0;x<32;x++)if(tileAt(place,x,y)==='water')water.push([x,y]);
  assert.equal(createHash('sha256').update(mask).digest('hex'),old.maskSha256,place+' collision unchanged');
  assert.deepEqual(water,old.water,place+' river cells unchanged');
 }
});
