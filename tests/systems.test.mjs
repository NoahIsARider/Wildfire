import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import * as e from '../src/engine.mjs';
import {baseLayouts,canStand,findPath,findInteractionPath,objectDef} from '../src/maps.mjs';
import {recipes,furnitureDefs} from '../src/content.mjs';
import {assetPath,artFiles} from '../src/art.mjs';

test('Every map object references independent generated sprites, not concept images',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../assets/manifest.json',import.meta.url)));
 assert.ok(manifest.length>=256,'Legacy production assets remain available for saved games');
 assert.equal(new Set(manifest.map(m=>m.path)).size,manifest.length,'No duplicate production paths');
 for(const path of artFiles)assert.ok(manifest.some(m=>m.path===path&&m.operation==='crop-only'),'Every new asset retains crop-only provenance: '+path);
 await Promise.all(manifest.map(m=>access(new URL('../'+m.path,import.meta.url))));
 for(const objects of Object.values(baseLayouts))for(const o of objects){const d=objectDef(o.type);assert.ok(d,o.type);await access(new URL('..'+assetPath(d.group,d.sprite),import.meta.url));}
 const css=await readFile(new URL('../styles.css',import.meta.url),'utf8'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(app,/<canvas|<svg|createElement\(['"]canvas|documentation\/concepts/);
 assert.doesNotMatch(css,/linear-gradient|radial-gradient|clip-path/);
});
test('Check-in reserves the room without creating money, and cannot be repeated',()=>{
 const s=e.newGame(),funds=s.money;assert.ok(e.checkIn(s,'elias',0).ok);assert.equal(s.money,funds);assert.equal(s.rooms[0].guest.id,'elias');assert.ok(!e.checkIn(s,'elias',1).ok);assert.ok(!e.checkIn(s,'ruth',0).ok);assert.equal(s.totalGuests,1);
});
test('Preferences affect satisfaction and an affordable rate is offered',()=>{
 const a=e.newGame(),b=e.newGame();e.checkIn(a,'elias',0);e.checkIn(b,'elias',2);assert.ok(a.rooms[0].guest.satisfaction>b.rooms[2].guest.satisfaction);
 const s=e.newGame();s.day=4; // day 4 selects iris and sam
 assert.ok(e.checkIn(s,'sam',0).ok);assert.equal(s.rooms[0].guest.rate,12);
});
test('Night settles room income once and a departure unlocks the mountain letter',()=>{
 const s=e.newGame();e.checkIn(s,'elias',0);e.checkIn(s,'ruth',2);e.nextDay(s);
 assert.equal(s.money,250+22+18-6);assert.equal(s.rooms[0].guest,null);assert.equal(s.rooms[0].dirty,true);assert.equal(s.rooms[2].guest.nights,1);assert.ok(s.inbox.includes('invitation'));
 e.nextDay(s);assert.equal(s.money,250+22+18-6+18-6);assert.equal(s.inbox.filter(x=>x==='invitation').length,1);
});
test('Rooms require repair, then cleaning after a departure; occupied rooms stay private',()=>{
 const s=e.newGame();assert.ok(!e.checkIn(s,'elias',3).ok);assert.ok(e.repairRoom(s,3).ok);assert.equal(s.money,238);assert.equal(s.inventory.timber,4);assert.ok(!e.repairRoom(s,3).ok);
 e.checkIn(s,'elias',0);assert.ok(!e.cleanRoom(s,0).ok);e.nextDay(s);assert.ok(!e.checkIn(s,'ruth',0).ok);assert.ok(e.cleanRoom(s,0).ok);
});
test('Cooking validates location, unlock and ingredients atomically',()=>{
 const s=e.newGame(),inv=e.clone(s.inventory);assert.ok(!e.cook(s,'soup').ok);assert.deepEqual(s.inventory,inv);e.setPlace(s,'kitchen');assert.ok(!e.cook(s,'stew').ok);assert.ok(e.cook(s,'soup').ok);assert.equal(s.inventory.potato,6);assert.equal(s.inventory.soup,3);
 s.inventory.potato=0;const before=e.clone(s.inventory);assert.ok(!e.cook(s,'soup').ok);assert.deepEqual(s.inventory,before);
});
test('Meal service consumes a portion, pays exactly once, and is bounded by guests',()=>{
 const s=e.newGame();e.checkIn(s,'elias',0);e.setPlace(s,'kitchen');e.cook(s,'soup');e.setPlace(s,'dining');const funds=s.money;assert.ok(e.serve(s,'soup').ok);assert.equal(s.inventory.soup,2);assert.equal(s.money,funds+5);assert.ok(e.serve(s,'soup').ok);assert.ok(!e.serve(s,'soup').ok);assert.equal(s.inventory.soup,1);
});
test('Supplier transactions cannot drive money negative',()=>{
 const s=e.newGame();s.money=2;const before=e.clone(s.inventory);assert.ok(!e.buySupply(s,'apple').ok);assert.equal(s.money,2);assert.deepEqual(s.inventory,before);s.money=3;assert.ok(e.buySupply(s,'apple').ok);assert.equal(s.money,0);assert.equal(s.inventory.apple,10);
});
test('Sorrow accompanies the keeper, bear care consumes an apple once per day',()=>{
 const s=e.newGame();e.pet(s,'dog');assert.ok(s.dogFollowing&&s.daily.dog);e.pet(s,'bear');e.pet(s,'bear');assert.equal(s.inventory.apple,4);e.nextDay(s);assert.equal(s.daily.bear,false);assert.equal(s.daily.dog,false);
});
test('Travel requires invitation, delegation and fare; local navigation cannot teleport out',()=>{
 const s=e.newGame();assert.ok(!e.travel(s,'mountains').ok);s.flags.invitation=true;s.travel.delegated=false;assert.ok(!e.travel(s,'mountains').ok);s.travel.delegated=true;s.money=24;assert.ok(!e.travel(s,'mountains').ok);s.money=25;assert.ok(e.travel(s,'mountains').ok);assert.equal(s.money,0);assert.equal(s.place,'mountains');assert.ok(!e.setPlace(s,'kitchen').ok);assert.ok(e.returnHome(s).ok);assert.equal(s.place,'lobby');
});
test('Gathering is local, daily limited and resets after a night',()=>{
 const s=e.newGame();assert.ok(!e.gather(s,'herbs').ok);e.setPlace(s,'garden');assert.ok(e.gather(s,'herbs').ok);assert.equal(s.inventory.herbs,7);assert.ok(!e.gather(s,'herbs').ok);e.nextDay(s);e.setPlace(s,'garden');assert.ok(e.gather(s,'herbs').ok);
});
test('Listening creates character memory once per day; quiet is a valid choice',()=>{
 const s=e.newGame();e.talk(s,'arthur',1);e.talk(s,'arthur',0);assert.equal(s.relationships.arthur,1);assert.ok(s.memories.arthur[0].includes('quiet'));e.nextDay(s);e.talk(s,'arthur');assert.equal(s.relationships.arthur,2);
});
test('Independent furniture can move, retains its identity, and creates real collision',()=>{
 const s=e.newGame(),piece=s.layouts.lobby.find(o=>o.id==='sofa1'),id=piece.id;
 assert.ok(e.placeFurniture(s,'sofa',19,15,id).ok);assert.equal(piece.x,19);assert.equal(s.layouts.lobby.filter(o=>o.id===id).length,1);assert.ok(!canStand('lobby',s.layouts,20,14.5));
 assert.ok(e.storeFurniture(s,id).ok);assert.ok(canStand('lobby',s.layouts,20,14.5));assert.equal(s.furnitureStock.sofa,1);assert.ok(e.placeFurniture(s,'sofa',19,15).ok);assert.equal(s.furnitureStock.sofa,0);assert.ok(!e.placeFurniture(s,'sofa',19,15).ok);
});
test('Furniture placement rejects overlaps, bounds, player spawn and misplaced wall art',()=>{
 const s=e.newGame();assert.ok(!e.placeFurniture(s,'fern',-2,10).ok);assert.ok(!e.placeFurniture(s,'fern',18,13).ok);assert.ok(!e.placeFurniture(s,'fern',21.5,9).ok);s.flags.photo=true;s.furnitureStock.photo=1;assert.ok(!e.placeFurniture(s,'photo',20,14).ok);assert.ok(e.placeFurniture(s,'photo',21,6).ok);
});
test('Rugs stay passable, fixed exits cannot be moved or collected',()=>{
 const s=e.newGame();assert.ok(e.placeFurniture(s,'braidedrug',18,12).ok);assert.ok(canStand('lobby',s.layouts,19,11));assert.ok(!e.storeFurniture(s,'frontdoor').ok);assert.ok(!e.placeFurniture(s,'door',14,6,'frontdoor').ok);
});
test('Room functionality follows the furniture rather than a single room quality score',()=>{
 const s=e.newGame(),props=e.roomProperties(s,0);assert.equal(props.writing,true);s.place='room0';e.storeFurniture(s,'roomdesk');assert.equal(e.roomProperties(s,0).writing,false);assert.ok(props.comfort>e.roomProperties(s,0).comfort);
});
test('A* routes around independently positioned furniture and respects boundaries',()=>{
 const s=e.newGame(),route=findPath('lobby',s.layouts,{x:18,y:13},{x:24,y:12});assert.ok(route.length>0);for(const p of route)assert.ok(canStand('lobby',s.layouts,p.x,p.y));assert.ok(!canStand('lobby',s.layouts,0,0));assert.equal(findPath('lobby',s.layouts,{x:18,y:13},{x:22,y:8.5}).length,0);
});
test('Every map transition finds a safe spawn even after a new furnishing blocks the preferred entry',()=>{
 const s=e.newGame();
 for(const place of ['lobby','dining','kitchen','garden','room0','room1','room2','room3','room4','room5']){assert.ok(e.setPlace(s,place).ok);assert.ok(canStand(place,s.layouts,s.player.x,s.player.y),place);}
 e.renovate(s);e.setPlace(s,'library');assert.ok(canStand('library',s.layouts,s.player.x,s.player.y));
});
test('Railway restoration changes bridge collision and survives persistence',()=>{
 const s=e.newGame();s.place='railway';assert.ok(!canStand('railway',s.layouts,23,12.4));e.repairBridge(s);assert.ok(canStand('railway',s.layouts,23,12.4));const restored=e.decodeSave(e.encodeSave(s));assert.ok(canStand('railway',restored.layouts,23,12.4));
});
test('Unrepaired bridge interaction can be reached from the riverbank without crossing water',()=>{
 const s=e.newGame(),target={x:23.75,y:13.3};
 const start=e.safePlayer('railway',s.layouts),route=findInteractionPath('railway',s.layouts,start,target);assert.ok(canStand('railway',s.layouts,start.x,start.y));assert.ok(route?.length);for(const point of route)assert.ok(canStand('railway',s.layouts,point.x,point.y));assert.ok(Math.hypot(route.at(-1).x-target.x,route.at(-1).y-target.y)<=3.3);
});
test('Complete mountain chapter: care, letter, journey, recipe, furniture display, return',()=>{
 const s=e.newGame();assert.ok(e.checkIn(s,'elias',0).ok);e.nextDay(s);assert.ok(s.flags.invitation);assert.ok(e.travel(s,'mountains').ok);assert.ok(e.talk(s,'agnes').ok);assert.ok(s.flags.mountainRecipe);assert.equal(s.inventory.photo,1);assert.equal(s.furnitureStock.photo,1);
 e.talk(s,'agnes');assert.equal(s.inventory.photo,1);e.summit(s);e.returnHome(s);assert.ok(e.placeFurniture(s,'photo',22,6).ok);e.nextDay(s);assert.ok(e.todaysGuests(s).some(g=>g.id==='elias'));e.cleanRoom(s,0);const r=e.checkIn(s,'elias',0);assert.ok(r.ok&&r.ending);assert.ok(s.chapterComplete);e.nextDay(s);assert.ok(s.inbox.includes('ending'));
});
test('Complete railway chapter brings both a recipe and placeable cedar chair home',()=>{
 const s=e.newGame();e.setPlace(s,'garden');e.talk(s,'theo');assert.ok(e.repairPlatform(s).ok);assert.ok(e.travel(s,'railway').ok);e.talk(s,'ben');assert.ok(s.flags.forestRecipe);assert.ok(e.repairBridge(s).ok);assert.equal(s.furnitureStock.chair,1);assert.ok(!e.repairBridge(s).ok);e.returnHome(s);assert.ok(e.placeFurniture(s,'chair',25,15).ok);e.nextDay(s);assert.ok(s.inbox.includes('railway'));
});
test('Restoration visibly adds a furnished library map, and does not overwrite existing layouts',()=>{
 const s=e.newGame(),lobby=e.clone(s.layouts.lobby);assert.ok(e.renovate(s).ok);assert.ok(s.layouts.library.length>=8);assert.deepEqual(s.layouts.lobby,lobby);assert.ok(e.setPlace(s,'library').ok);assert.ok(!e.renovate(s).ok);
});
test('Long-term economy offers assistance rather than irreversible bankruptcy',()=>{
 const s=e.newGame();s.money=0;for(let i=0;i<100;i++){e.nextDay(s);assert.ok(s.money>=0);}assert.ok(s.journal.some(j=>j.text.includes('community')));
});
test('Save round-trip preserves moved furniture, inventory, letters and NPC memories',()=>{
 const s=e.newGame();e.placeFurniture(s,'sofa',19,15,'sofa1');e.checkIn(s,'elias',0);e.talk(s,'clara');e.nextDay(s);const restored=e.decodeSave(e.encodeSave(s));assert.deepEqual(restored.layouts,s.layouts);assert.deepEqual(restored.inventory,s.inventory);assert.deepEqual(restored.memories,s.memories);assert.deepEqual(restored.inbox,s.inbox);assert.equal(restored.money,s.money);
});
test('Import rejects malformed, foreign, invalid version, invalid furniture and duplicate guests',()=>{
 assert.throws(()=>e.decodeSave('{'));assert.throws(()=>e.decodeSave('{}'));
 for(const change of [s=>s.version=999,s=>s.money=-1,s=>s.inventory.apple=-2,s=>s.layouts.lobby[0].type='invalid',s=>s.rooms[0].guest={id:'elias',nights:1,rate:12},s=>s.place='nowhere']){
  const s=e.newGame();if(change.toString().includes('guest'))s.rooms[1].guest={id:'elias',nights:1,rate:12};change(s);assert.throws(()=>e.decodeSave(e.encodeSave(s)));
 }
});
test('Save imports reject nested corruption before replacing the active game',()=>{
 for(const change of [s=>s.memories.clara={},s=>s.settings.volume='loud',s=>s.travel.cold=-1,s=>s.daily.served=null,s=>s.journal=[{day:1,text:null}],s=>s.readLetters=['nonexistent']]){const s=e.newGame();change(s);assert.throws(()=>e.decodeSave(e.encodeSave(s)));}
});
