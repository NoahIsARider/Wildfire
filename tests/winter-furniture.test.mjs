import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import * as engine from '../src/engine.mjs';
import {furnitureDefs} from '../src/content.mjs';
import {assetPath,artFiles} from '../src/art.mjs';
import {canStand} from '../src/maps.mjs';
const ids=['clockcase','typecase','skyscope','ferryseat','lemonpot','readingdesk'];
test('Each winter piece needs Travelers activation and actual funds, then buys, places, saves and stores',()=>{
 for(const id of ids){
  const s=engine.newGame(),d=furnitureDefs[id];s.money=1000;
  const locked=engine.clone(s);assert.equal(engine.buyFurniture(s,id).ok,false);assert.deepEqual(s,locked);
  s.flags.travelers=true;const funds=s.money;assert.ok(engine.buyFurniture(s,id).ok,id);assert.equal(s.money,funds-d.price);assert.equal(s.furnitureStock[id],1);
  s.place='room0';const before=engine.roomProperties(s,0);let point;
  for(let y=7;y<17&&!point;y+=.5)for(let x=7;x<28;x+=.5)if(engine.canPlace(s,s.place,id,x,y).ok){point={x,y};break;}
  assert.ok(point,id+' fits a real bedroom');assert.ok(engine.placeFurniture(s,id,point.x,point.y).ok);assert.equal(s.furnitureStock[id],0);
  const placed=s.layouts.room0.find(o=>o.type===id);assert.ok(placed);
  const after=engine.roomProperties(s,0);assert.equal(after.comfort,before.comfort+d.comfort);assert.equal(after.warmth,before.warmth+d.warmth);
  if(id==='readingdesk')assert.equal(after.writing,true);
  assert.equal(canStand(s.place,s.layouts,point.x+d.w/2,point.y-d.depth/2),false,id+' has a real collision footprint');
  const loaded=engine.decodeSave(engine.encodeSave(s));assert.deepEqual(loaded.layouts.room0.find(o=>o.id===placed.id),placed);
  assert.ok(engine.storeFurniture(loaded,placed.id).ok);assert.equal(loaded.furnitureStock[id],1);assert.ok(!loaded.layouts.room0.some(o=>o.id===placed.id));
  const poor=engine.newGame();poor.flags.travelers=true;poor.money=d.price-1;const unchanged=engine.clone(poor);assert.equal(engine.buyFurniture(poor,id).ok,false);assert.deepEqual(poor,unchanged);
 }
});
test('All six winter furniture pieces have independent registered art and restrained physical scale',async()=>{
 for(const id of ids){const d=furnitureDefs[id],path=`assets/v3/winter-furniture/${id}.png`;assert.equal(assetPath(d.group,d.sprite),'/'+path);assert.ok(artFiles.has(path));await access(new URL('../'+path,import.meta.url));assert.ok(d.w>0&&d.w<=3&&d.h>=1.5&&d.h<=3.5&&d.depth>0&&d.depth<1);assert.equal(d.unlock,'travelers');}
});
test('An earlier Travelers save gains the winter collection on load',()=>{
 const s=engine.newGame();s.winter={chapters:[]};
 assert.equal(engine.decodeSave(engine.encodeSave(s)).flags.travelers,true);
 assert.ok(!engine.decodeSave(engine.encodeSave(engine.newGame())).flags.travelers);
});
