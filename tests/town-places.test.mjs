import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import * as engine from '../src/engine.mjs';
import {baseLayouts,canStand,isOutdoor,findPath,findInteractionPath,objectDef,tileAt} from '../src/maps.mjs';
import {assetPath} from '../src/art.mjs';
const places=['lounge','conservatory','bookshop','quay'];
test('Four distinct furnished destinations have real assets, safe entries and walkable central aisles',async()=>{
 const s=engine.newGame();
 for(const place of places){
  assert.ok(engine.setPlace(s,place).ok);assert.deepEqual(s.player,{x:18,y:15.5,direction:'north'});assert.ok(canStand(place,s.layouts,18,15.5));
  assert.ok(findPath(place,s.layouts,s.player,{x:18,y:11.5}).length>0,place+' reaches its visitor');
  for(const obj of s.layouts[place]){const d=objectDef(obj.type);assert.ok(d,obj.type);await access(new URL('..'+assetPath(d.group,d.sprite),import.meta.url));}
  assert.equal(new Set(s.layouts[place].map(o=>o.id)).size,s.layouts[place].length);
  for(const obj of s.layouts[place].filter(o=>o.action))assert.ok(findInteractionPath(place,s.layouts,s.player,obj)?.length>0,place+'/'+obj.id+' reachable return or timetable');
 }
 assert.equal(tileAt('conservatory',16,10),'stonefloor');assert.equal(tileAt('lounge',16,10),'oak');
});
test('The quay has continuous cobblestones and a hard sea boundary without the garden pond',()=>{
 const s=engine.newGame();assert.equal(isOutdoor('quay'),true);
 for(const place of places.filter(p=>p!=='quay'))assert.equal(isOutdoor(place),false);
 assert.equal(tileAt('quay',8,15),'literary-terrain/cobble');
 for(let y=6;y<18;y+=.5){assert.equal(canStand('quay',s.layouts,27.5,y),false);assert.equal(tileAt('quay',27,Math.floor(y)),'water');}
 assert.ok(findPath('quay',s.layouts,{x:18,y:15.5},{x:25,y:11}).length>0);
});
test('Old saves receive all four places while custom furniture and current place survive migration',()=>{
 const old=engine.newGame();for(const place of places)delete old.layouts[place];old.layouts.lobby.find(o=>o.id==='reader').x+=.5;
 const loaded=engine.decodeSave(engine.encodeSave(old));assert.equal(loaded.layouts.lobby.find(o=>o.id==='reader').x,old.layouts.lobby.find(o=>o.id==='reader').x);
 for(const place of places){assert.deepEqual(loaded.layouts[place],baseLayouts[place]);assert.ok(engine.setPlace(loaded,place).ok);const again=engine.decodeSave(engine.encodeSave(loaded));assert.equal(again.place,place);assert.ok(canStand(place,again.layouts,again.player.x,again.player.y));}
});
test('All three indoor destinations permit real decoration and storage; the quay refuses it atomically',()=>{
 for(const place of places){
  const s=engine.newGame();engine.setPlace(s,place);s.furnitureStock.stool=1;let point;
  for(let y=10;y<17&&!point;y+=.5)for(let x=14;x<23;x+=.5)if(engine.canPlace(s,place,'stool',x,y).ok){point={x,y};break;}
  assert.ok(point);const before=engine.clone(s),result=engine.placeFurniture(s,'stool',point.x,point.y);
  if(place==='quay'){assert.equal(result.ok,false);assert.deepEqual(s,before);continue;}
  assert.ok(result.ok);assert.equal(s.furnitureStock.stool,0);const placed=s.layouts[place].find(o=>o.type==='stool');assert.ok(placed);assert.ok(engine.storeFurniture(s,placed.id).ok);assert.equal(s.furnitureStock.stool,1);
 }
});
test('Lobby doors keep the walkable area clear of the door panels',()=>{
 const {layouts}=engine.newGame();
 for(const door of layouts.lobby.filter(o=>o.type==='door')){
  assert.equal(canStand('lobby',layouts,door.x+1,door.y>18?17:6.5),false);
 }
});
test('Interior wall line, doorways and stair footprint stay clear on foot and after loading',()=>{
 const s=engine.newGame();
 for(const [place,layout] of Object.entries(s.layouts)){
  if(isOutdoor(place))continue;
  for(let x=6;x<=28.5;x+=.5)assert.equal(canStand(place,s.layouts,x,6.99),false,place);
  for(const door of layout.filter(o=>o.type==='door'&&o.y>18))assert.equal(canStand(place,s.layouts,door.x+1,17),false);
 }
 const stair=s.layouts.lobby.find(o=>o.id==='stairs');
 stair.x=28;
 const loaded=engine.validateSave(JSON.parse(JSON.stringify(s)));
 const fixed=loaded.layouts.lobby.find(o=>o.id==='stairs');
 assert.ok(fixed.x+objectDef(fixed.type).w<=29.5);
 for(let y=9;y<=12;y+=.5)assert.equal(canStand('lobby',loaded.layouts,28,y),false);
 for(const target of [fixed,{x:6,y:14},{x:28,y:14}]){
  const route=findInteractionPath('lobby',loaded.layouts,loaded.player,target,1.6);
  assert.ok(route?.length);
  for(const p of route)assert.ok(canStand('lobby',loaded.layouts,p.x,p.y));
 }
});
