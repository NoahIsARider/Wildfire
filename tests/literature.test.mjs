import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import * as e from '../src/engine.mjs';
import {books} from '../src/books.mjs';
import {allLiteraryRegions,regionById} from '../src/literary-world.mjs';
import {literaryStories} from '../src/literary-stories.mjs';
import {characters,recipes,itemDefs,furnitureDefs,guestPool} from '../src/content.mjs';
import {baseLayouts,canStand,findInteractionPath,tileAt} from '../src/maps.mjs';

function prepare(id){
 const s=e.newGame();
 if(id==='mountains'){
  assert.ok(e.checkIn(s,'elias',0).ok);e.nextDay(s);assert.ok(e.studyLiteraryRoute(s,id).ok);assert.ok(e.travel(s,id).ok);assert.ok(e.talk(s,'agnes').ok);
 }else if(id==='railway'){
  e.setPlace(s,'garden');e.talk(s,'theo');assert.ok(e.repairPlatform(s).ok);assert.ok(e.travel(s,id).ok);e.talk(s,'ben');assert.ok(e.repairBridge(s).ok);
 }else{
  assert.ok(e.renovate(s).ok);assert.ok(e.studyLiteraryRoute(s,id).ok);assert.ok(e.travel(s,id).ok);
 }
 return s;
}
function correctPayload(id){
 const w=literaryStories[id].work;
 return w.kind==='allocate'?[...w.solution]:w.kind==='compose'?[0,1,2]:Array.isArray(w.answer)?[...w.answer]:w.answer;
}
function resolve(s,id,choice){
 assert.ok(e.beginLiteraryChapter(s,id).ok);
 for(let i=0;i<3;i++)assert.ok(e.readLiteraryEvidence(s,id,i).ok);
 assert.ok(e.solveLiteraryWork(s,id,correctPayload(id)).ok);
 assert.ok(e.chooseLiteraryEnding(s,id,choice).ok);
 assert.equal(s.literary.progress[id].stage,'resolved');
 assert.ok(e.returnHome(s).ok);assert.equal(s.literary.progress[id].stage,'complete');
}
test('Weather-assisted return completes a resolved mountain record at a safe spawn',()=>{
 const s=prepare('mountains');e.beginLiteraryChapter(s,'mountains');for(let i=0;i<3;i++)e.readLiteraryEvidence(s,'mountains',i);
 e.solveLiteraryWork(s,'mountains',correctPayload('mountains'));e.chooseLiteraryEnding(s,'mountains','charter');
 s.travel.cold=.01;e.advance(s,1);assert.equal(s.place,'lobby');assert.equal(s.literary.progress.mountains.stage,'complete');assert.ok(canStand(s.place,s.layouts,s.player.x,s.player.y));
});
test('Imported literary work retains valid answers and exact resulting records',()=>{
 const s=prepare('vienna');resolve(s,'vienna','shared');
 for(const mutate of [p=>p.work.answer=[999,0,0],p=>p.work.record='A forged resolution',p=>p.visitedDay=-1,p=>p.read=[]]){
  const bad=e.clone(s);mutate(bad.literary.progress.vienna);assert.throws(()=>e.validateSave(bad));
 }
 for(const mutate of [v=>v.studied=[],v=>v.studied.unknown=true,v=>v.studied.hotel='yes']){const bad=e.clone(s);mutate(bad.literary);assert.throws(()=>e.validateSave(bad));}
});
test('All 33 works in the design and appendix have 34 authored playable routes',()=>{
 assert.equal(books.length,33);assert.equal(allLiteraryRegions.length,34);assert.equal(Object.keys(literaryStories).length,34);
 assert.equal(allLiteraryRegions.filter(r=>r.section==='main').length,16);assert.equal(allLiteraryRegions.filter(r=>r.section==='further').length,18);
 assert.deepEqual(new Set(allLiteraryRegions.map(r=>r.book)),new Set(books.map(b=>b.id)));
 assert.equal(new Set(allLiteraryRegions.map(r=>r.id)).size,34);
 for(const r of allLiteraryRegions){
  const st=literaryStories[r.id];assert.ok(st.arrival.length>150,r.id);assert.equal(st.evidence.length,3);
  assert.equal(st.choices.length,2);assert.notEqual(st.choices[0].letter,st.choices[1].letter);assert.notEqual(st.choices[0].outcome,st.choices[1].outcome);
  for(const clue of st.evidence){assert.ok(clue.title&&clue.text.length>40,r.id);}
  for(const c of st.choices){assert.ok(c.label&&c.outcome.length>60&&c.letter.length>60,r.id);}
  assert.ok(baseLayouts[r.id]);assert.ok(guestPool.some(g=>g.id===r.characterId));assert.ok(characters.some(c=>c.id===r.characterId));
  assert.ok(recipes.some(rec=>rec.id===r.recipeId));assert.ok(itemDefs[r.ingredientId]);assert.ok(furnitureDefs[r.furnitureId]);
 }
});
test('Runtime source, literature and generated UI contain no Han-language text',async()=>{
 const {readdir}=await import('node:fs/promises');
 for(const file of await readdir(new URL('../src/',import.meta.url))){if(!file.endsWith('.mjs'))continue;const text=await readFile(new URL('../src/'+file,import.meta.url),'utf8');assert.doesNotMatch(text,/\p{Script=Han}/u,file);}
 assert.doesNotMatch(JSON.stringify({books,allLiteraryRegions,literaryStories,characters,recipes,itemDefs,furnitureDefs,guestPool}),/\p{Script=Han}/u);
});
test('Earlier localized records migrate to English without changing choices or furniture positions',()=>{
 const s=prepare('vienna');resolve(s,'vienna','shared');delete s.literary.language;
 s.literary.progress.vienna.work.record='\u65e7\u8bb0\u5f55';
 const migrated=e.validateSave(s);assert.equal(migrated.literary.language,'en');assert.equal(migrated.literary.progress.vienna.choice,'shared');assert.doesNotMatch(migrated.literary.progress.vienna.work.record,/\p{Script=Han}/u);assert.deepEqual(migrated.layouts.lobby,s.layouts.lobby);
});
test('Primary references, critical interpretations and original boundaries stay distinct',()=>{
 for(const book of books){assert.ok(book.fact&&book.lens&&book.boundary);assert.ok(book.sources.every(url=>url.startsWith('https://')&&!url.includes('/search?')));}
 assert.equal(books.find(b=>b.id==='brokeback').form.startsWith('short story'),true);
 assert.equal(books.find(b=>b.id==='blackball').year,null);
 assert.match(books.find(b=>b.id==='blackball').boundary,/No mountain sequence/);
 assert.match(books.find(b=>b.id==='lolita').boundary,/does not recreate, romanticize or reward/);
});
test('All new region and character sprites exist as independent raster assets',async()=>{
 for(const r of allLiteraryRegions.filter(r=>r.ground)){
  for(const [group,id]of [[r.buildingGroup,r.sprite],[r.keepsakeGroup,r.sprite],['literary-npcs',r.portrait],['literary-terrain',r.ground]])await access(new URL(`../assets/${group}/${id}.png`,import.meta.url));
  assert.ok(canStand(r.id,baseLayouts,18,16),r.id);
  const host=characters.find(c=>c.id===r.characterId);
  assert.ok(findInteractionPath(r.id,baseLayouts,{x:18,y:16},{x:host.x,y:host.y})?.length,r.id+' host');
  const desk=baseLayouts[r.id].find(o=>o.id==='regional-work');assert.ok(findInteractionPath(r.id,baseLayouts,{x:18,y:16},{x:desk.x+1.5,y:desk.y})?.length,r.id+' work');
  const tile=tileAt(r.id,15,15);assert.ok(tile.includes('literary-terrain'),r.id);
 }
});
for(const region of allLiteraryRegions){
 for(const choice of literaryStories[region.id].choices){
  test(`${region.zh}: branch ${choice.id} completes, preserves consequence and produces its own later letter`,()=>{
   const s=prepare(region.id);resolve(s,region.id,choice.id);
   assert.equal(s.literary.progress[region.id].choice,choice.id);assert.ok(s.flags[`completed_${region.id}`]);
   const stock=s.furnitureStock[region.furnitureId]||0;
   assert.ok(!e.chooseLiteraryEnding(s,region.id,choice.id).ok);assert.equal(s.furnitureStock[region.furnitureId]||0,stock);
   assert.ok(e.activateLiteraryPractice(s,region.id).ok);
   const restored=e.decodeSave(e.encodeSave(s));assert.equal(restored.literary.progress[region.id].choice,choice.id);
   e.nextDay(restored);const key=`literary_letter_${region.id}`;assert.ok(restored.inbox.includes(key));
   assert.match(e.letterFor(restored,key).text,new RegExp(choice.letter.slice(0,12).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
   assert.ok(e.todaysGuests(restored).some(g=>g.id===region.characterId));
   if(restored.rooms[0].dirty)e.cleanRoom(restored,0);
   const result=e.checkIn(restored,region.characterId,0);assert.ok(result.ok);assert.equal(result.literaryReturn,region.id);assert.ok(restored.literary.progress[region.id].hosted);
  });
 }
 test(`${region.zh}: recipe can actually be cooked and reward furnished with its history`,()=>{
  const s=prepare(region.id),choice=literaryStories[region.id].choices[0];resolve(s,region.id,choice.id);
  e.setPlace(s,'kitchen');
  // The returned contact supplies actual missing ingredients. A recipe using a
  // prepared loaf first makes that loaf; no all-food fixture or free stock is
  // injected to conceal a broken regional supply chain.
  function prepareIngredients(recipe){
   for(const [id,amount]of Object.entries(recipe.ingredients))while((s.inventory[id]||0)<amount){
    const component=recipes.find(r=>r.id===id);
    if(component){prepareIngredients(component);const batch=e.cook(s,id);assert.ok(batch.ok,batch.message);}
    else{const order=e.buySupply(s,id);assert.ok(order.ok,region.id+'/'+id+': '+order.message);}
   }
  }
  prepareIngredients(recipes.find(r=>r.id===region.recipeId));
  const cooked=e.cook(s,region.recipeId);assert.ok(cooked.ok,cooked.message);assert.ok(s.inventory[region.recipeId]>0);
  e.setPlace(s,'lobby');const before=s.furnitureStock[region.furnitureId]||0;
  assert.ok(before>=1,region.id+' reward');
  const placed=e.placeFurniture(s,region.furnitureId,region.furnitureId==='photo'?21.5:22,region.furnitureId==='photo'?5.8:15);assert.ok(placed.ok,placed.message);
  const obj=s.layouts.lobby.find(o=>o.type===region.furnitureId&&o.memory);assert.ok(obj);assert.ok(obj.memory.includes(choice.label));
  const restored=e.decodeSave(e.encodeSave(s));assert.ok(restored.layouts.lobby.some(o=>o.memory===obj.memory));
 });
}
test('Fieldwork rejects remote completion, missing evidence, invalid allocations and repeated rewards',()=>{
 const s=prepare('west');assert.ok(!e.solveLiteraryWork(s,'west',[3,2,2]).ok);e.beginLiteraryChapter(s,'west');
 assert.ok(!e.chooseLiteraryEnding(s,'west','cooperative').ok);assert.ok(!e.solveLiteraryWork(s,'west',[3,2,2]).ok);
 for(let i=0;i<3;i++)e.readLiteraryEvidence(s,'west',i);
 const before=e.clone(s.inventory);assert.ok(!e.solveLiteraryWork(s,'west',[99,0,0]).ok);assert.deepEqual(s.inventory,before);
 assert.ok(!e.solveLiteraryWork(s,'west',[3.5,2,1.5]).ok);assert.ok(e.solveLiteraryWork(s,'west',[3,2,2]).ok);assert.ok(!e.solveLiteraryWork(s,'west',[3,2,2]).ok);
 e.returnHome(s);assert.ok(!e.chooseLiteraryEnding(s,'west','cooperative').ok);
});
test('Composition and free associative order retain the player’s exact sequence',()=>{
 const a=prepare('lisbon');e.beginLiteraryChapter(a,'lisbon');for(let i=0;i<3;i++)e.readLiteraryEvidence(a,'lisbon',i);
 assert.ok(!e.solveLiteraryWork(a,'lisbon',[1,1,2]).ok);assert.ok(e.solveLiteraryWork(a,'lisbon',[4,1,3]).ok);assert.deepEqual(a.literary.progress.lisbon.work.answer,[4,1,3]);
 const b=prepare('suffolk');e.beginLiteraryChapter(b,'suffolk');for(let i=0;i<3;i++)e.readLiteraryEvidence(b,'suffolk',i);assert.ok(e.solveLiteraryWork(b,'suffolk',[2,0,1]).ok);assert.deepEqual(b.literary.progress.suffolk.work.answer,[2,0,1]);
});
test('A full literary journey never auto-unlocks an unrelated route or duplicates a source book',()=>{
 const s=e.newGame();assert.ok(!e.studyLiteraryRoute(s,'vienna').ok);e.renovate(s);e.studyLiteraryRoute(s,'vienna');e.studyLiteraryRoute(s,'maine');
 assert.equal(Object.keys(s.literary.studied).length,1);assert.ok(s.flags.route_vienna&&s.flags.route_maine);assert.ok(!s.flags.route_motor);
});
test('Pre-expansion saves migrate without discarding the player’s furniture arrangement',()=>{
 const s=e.newGame();e.placeFurniture(s,'sofa',19,15,'sofa1');delete s.literary;
 for(const r of allLiteraryRegions.filter(r=>r.ground))delete s.layouts[r.id];
 const restored=e.decodeSave(e.encodeSave(s));assert.ok(restored.layouts.vienna);assert.equal(restored.layouts.lobby.find(o=>o.id==='sofa1').x,19);assert.deepEqual(restored.literary.progress,{});
});
test('Malformed literary choices, records and active policies are rejected before save replacement',()=>{
 const s=prepare('vienna');resolve(s,'vienna','shared');
 for(const change of [v=>v.literary.progress.vienna.choice='unknown',v=>v.literary.progress.vienna.read=[0,0,1],v=>v.literary.progress.vienna.work.record=null,v=>v.literary.progress.vienna.stage='invented',v=>v.literary.policies.vienna={enabled:'yes'}]){const copy=e.clone(s);change(copy);assert.throws(()=>e.decodeSave(e.encodeSave(copy)));}
});
test('Literature has choice-aware purchasing, private correspondence and an actual timed reading',()=>{
 const coop=prepare('west');resolve(coop,'west','cooperative');e.activateLiteraryPractice(coop,'west');const funds=coop.money;e.buySupply(coop,'apple');assert.equal(coop.money,funds-2);
 const privateState=prepare('motor');resolve(privateState,'motor','private');e.activateLiteraryPractice(privateState,'motor');assert.ok(e.checkIn(privateState,'elias',0).ok);assert.equal(privateState.rooms[0].guest.private,true);
 const shared=prepare('vienna');resolve(shared,'vienna','shared');e.activateLiteraryPractice(shared,'vienna');assert.ok(e.checkIn(shared,'ruth',0).ok);assert.notEqual(shared.rooms[0].guest.quietHours,true,'An open common-table rota is not a guest-selected quiet window.');
 const evening=prepare('university');resolve(evening,'university','hour');e.activateLiteraryPractice(evening,'university');e.checkIn(evening,'ruth',0);e.nextDay(evening);e.advance(evening,570);e.setPlace(evening,'kitchen');assert.ok(e.cook(evening,'soup').ok);e.setPlace(evening,'dining');assert.ok(e.invitePracticeGuest(evening,'university:hour','ruth').accepted);const portions=evening.inventory.soup;assert.ok(e.hostLiteraryEvening(evening).ok);assert.equal(evening.inventory.soup,portions-1);assert.equal(e.practiceActivityStatus(evening).status,'active');assert.ok(!e.hostLiteraryEvening(evening).ok);e.advance(evening,45);assert.equal(e.practiceActivityStatus(evening),null);assert.equal(e.practiceActivityHistory(evening)[0].status,'completed');
});
