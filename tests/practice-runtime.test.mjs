import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../src/engine.mjs';
import {literaryStories} from '../src/literary-stories.mjs';
import {recipes,guestPool} from '../src/content.mjs';
import {houseGatheringsPanel} from '../src/house-ui.mjs';

// Funded, completed-encounter fixtures isolate the post-journey house systems.
// Sources, work and choice still go through the production chapter rules.
function complete(state,route,choice){
 state.place=route;state.player=e.safePlayer(route,state.layouts);assert.ok(e.beginLiteraryChapter(state,route).ok);
 for(let index=0;index<3;index++)assert.ok(e.readLiteraryEvidence(state,route,index).ok);
 const work=literaryStories[route].work,payload=work.kind==='allocate'?[...work.solution]:work.kind==='compose'?[0,1,2]:Array.isArray(work.answer)?[...work.answer]:work.answer;
 assert.ok(e.solveLiteraryWork(state,route,payload).ok);assert.ok(e.chooseLiteraryEnding(state,route,choice).ok);assert.ok(e.returnHome(state).ok);assert.ok(e.activateLiteraryPractice(state,route).ok);
 return state;
}
function house(route,choice,minute=990){
 const state=e.newGame();assert.ok(e.checkIn(state,'ruth',0).ok);state.money=10000;complete(state,route,choice);e.nextDay(state);e.advance(state,minute-state.minutes);state.place='dining';state.player=e.safePlayer('dining',state.layouts);state.inventory.soup=8;return state;
}
test('Only the completed cooperative purchasing branch changes an actual supplier price',()=>{
 for(const [route,choice,discount]of [['west','cooperative',1],['west','table',0],['cider','privacy',0],['wilderness','survey',0],['ashenroad','supplies',0]]){
  const state=house(route,choice),before=state.money;assert.ok(e.buySupply(state,'apple').ok);assert.equal(before-state.money,3-discount,route+':'+choice);
 }
 const unearned=e.newGame();unearned.literary.policies.west={enabled:true,choice:'cooperative'};const before=unearned.money;e.buySupply(unearned,'apple');assert.equal(before-unearned.money,3);
});
test('The other university and Lisbon endings do not silently unlock a hosted reading',()=>{
 assert.equal(e.practiceOptions(house('university','archive')).length,0);assert.equal(e.practiceOptions(house('lisbon','fragments')).length,0);
 const wrong=house('university','hour');wrong.literary.policies.university.choice='archive';assert.equal(e.practiceOptions(wrong).length,0);assert.throws(()=>e.decodeSave(e.encodeSave(wrong)),/hotel practice/);
});
test('Accepted reading invitation consumes one real portion per diner and runs over real game time',()=>{
 const state=house('university','hour'),funds=state.money;assert.ok(e.invitePracticeGuest(state,'university:hour','ruth').accepted);
 const food=state.inventory.soup,start=state.minutes,relationship=state.relationships.ruth;assert.ok(e.startPracticeActivity(state,'university:hour',{recipeId:'soup'}).ok);
 assert.equal(state.inventory.soup,food-1);assert.equal(state.minutes,start,'Starting does not skip the gathering.');assert.equal(state.money,funds);assert.equal(e.practiceParticipants(state)[0].id,'ruth');
 e.advance(state,44);assert.ok(e.practiceActivityStatus(state));assert.equal(state.relationships.ruth,relationship);e.advance(state,1);assert.equal(e.practiceActivityStatus(state),null);assert.equal(state.relationships.ruth,relationship+1);assert.match(state.memories.ruth.at(-1),/without a score/);assert.equal(e.practiceActivityHistory(state)[0].status,'completed');
 const after=state.inventory.soup;assert.ok(!e.startPracticeActivity(state,'university:hour',{recipeId:'soup'}).ok);assert.equal(state.inventory.soup,after);
});
test('No-registration meal reaches a real waiting traveler without checking them into a room or collecting income',()=>{
 const state=house('west','table',900),candidate=e.practiceInvitees(state,'west:table')[0];assert.ok(candidate);assert.ok(!state.rooms.some(r=>r.guest?.id===candidate.id));
 assert.ok(e.invitePracticeGuest(state,'west:table',candidate.id).accepted);const funds=state.money,food=state.inventory.soup,guests=state.totalGuests;
 assert.ok(e.startPracticeActivity(state,'west:table',{recipeId:'soup'}).ok);assert.equal(e.practiceParticipants(state)[0].id,candidate.id);assert.equal(state.money,funds);assert.equal(state.inventory.soup,food-1);assert.equal(state.totalGuests,guests);assert.ok(!state.rooms.some(r=>r.guest?.id===candidate.id));e.advance(state,15);assert.match(state.memories[candidate.id].at(-1),/without requiring a room booking/);
});
test('A declined invitation does not create attendance or permit repeated pressure on the same day',()=>{
 const state=house('festival','earlier',970);const reply=e.invitePracticeGuest(state,'festival:earlier','ruth');assert.ok(reply.ok);assert.equal(reply.accepted,false);assert.match(reply.message,/miss the music/);assert.ok(!e.invitePracticeGuest(state,'festival:earlier','ruth').ok);assert.equal(e.practiceParticipants(state).length,0);
});
test('Music requires the actual pianist’s answer and his promised advance notice',()=>{
 const state=house('festival','earlier',970);assert.ok(!e.startPracticeActivity(state,'festival:earlier',{recipeId:'soup'}).ok);assert.ok(e.invitePracticeGuest(state,'festival:earlier','leo').accepted);assert.ok(!e.startPracticeActivity(state,'festival:earlier',{recipeId:'soup'}).ok);assert.ok(e.waitForPracticeWindow(state,'festival:earlier').ok);assert.ok(e.startPracticeActivity(state,'festival:earlier',{recipeId:'soup'}).ok);assert.ok(e.practiceParticipants(state).some(p=>p.id==='leo'));assert.equal(e.practiceActivityStatus(state).kind,'early-music');e.advance(state,30);assert.equal(e.practiceActivityHistory(state)[0].status,'completed');
 const late=house('festival','exit',970);assert.ok(!e.invitePracticeGuest(late,'festival:exit','leo').ok);assert.equal(e.practiceActivityStatus(late),null);
});
test('The common-table rota needs two accepted neighbors, never assigns Elisabeth as host, and preserves early departures',()=>{
 const state=house('vienna','shared',900);assert.deepEqual(e.practiceInvitees(state,'vienna:shared').map(p=>p.id),['arthur','june','nora']);
 assert.ok(e.invitePracticeGuest(state,'vienna:shared','arthur').accepted);assert.ok(!e.startPracticeActivity(state,'vienna:shared').ok);assert.ok(e.invitePracticeGuest(state,'vienna:shared','june').accepted);
 const food=e.clone(state.inventory);assert.ok(e.startPracticeActivity(state,'vienna:shared').ok);assert.deepEqual(state.inventory,food);assert.equal(e.practiceParticipants(state).length,2);e.advance(state,20);assert.equal(e.practiceParticipants(state).length,0,'Accepted neighbors leave at the time they stated.');assert.ok(e.practiceActivityStatus(state),'The rota slot remains reserved for its agreed thirty minutes.');e.advance(state,10);assert.match(state.memories.june.at(-1),/accepted an early departure/);
});
test('Inventory validation is atomic and a group is never fed from one meal portion',()=>{
 const state=house('festival','earlier',970);assert.ok(e.invitePracticeGuest(state,'festival:earlier','leo').accepted);
 // A currently staying guest with a matching preference is a controlled fixture.
 const guest=guestPool.find(g=>['warm','garden','affordable'].includes(g.preference));assert.ok(guest);state.rooms[1].guest={id:guest.id,name:guest.name,nights:2,rate:10,satisfaction:70};assert.ok(e.invitePracticeGuest(state,'festival:earlier',guest.id).accepted);e.waitForPracticeWindow(state,'festival:earlier');
 state.inventory.soup=1;const before=e.clone(state);assert.ok(!e.startPracticeActivity(state,'festival:earlier',{recipeId:'soup'}).ok);assert.deepEqual(state,before);
 state.inventory.soup=2;assert.equal(e.practiceOptions(state)[0].portionsRequired,2);assert.ok(e.startPracticeActivity(state,'festival:earlier',{recipeId:'soup'}).ok);assert.equal(state.inventory.soup,undefined);assert.equal(e.practiceActivityStatus(state).portionsConsumed,2);
});
test('Raw ingredients cannot substitute for a prepared meal',()=>{
 const state=house('university','hour');delete state.inventory.soup;state.inventory.potato=90;const before=e.clone(state);assert.ok(!e.startPracticeActivity(state,'university:hour',{recipeId:'potato'}).ok);assert.deepEqual(state,before);
});
test('The gathering panel disables start when the selected dish lacks a portion even though another dish is sufficient',()=>{
 const state=house('festival','earlier',970);e.invitePracticeGuest(state,'festival:earlier','leo');
 const guest=guestPool.find(g=>['warm','garden','affordable'].includes(g.preference));state.rooms[1].guest={id:guest.id,name:guest.name,nights:2,rate:10,satisfaction:70};e.invitePracticeGuest(state,'festival:earlier',guest.id);e.waitForPracticeWindow(state,'festival:earlier');
 state.inventory.soup=1;state.inventory.tea=3;
 const view=houseGatheringsPanel(state,{operationId:'festival:earlier',recipeId:'soup'});
 assert.match(view.html,/data-action="house-start:festival~earlier" disabled/);assert.match(view.html,/Choose a dish with enough portions/);
 const sufficient=houseGatheringsPanel(state,{operationId:'festival:earlier',recipeId:'tea'});assert.doesNotMatch(sufficient.html,/data-action="house-start:festival~earlier" disabled/);
});
test('The guest-selected quiet window actually protects invitations, conversation and visible presence',()=>{
 const state=house('sanatorium','time',900);complete(state,'university','hour');state.place='dining';state.minutes=900;
 assert.ok(e.setGuestQuietHours(state,'ruth',990,1050).ok);assert.equal(state.rooms[0].guest.quietHours,true);assert.equal(e.invitePracticeGuest(state,'university:hour','ruth').accepted,false);assert.ok(!e.setGuestQuietHours(state,'ruth',1080,1140).ok);
 e.advance(state,990-state.minutes);assert.equal(e.isGuestResting(state,'ruth'),true);assert.ok(!e.talk(state,'ruth').ok);e.advance(state,60);assert.equal(e.isGuestResting(state,'ruth'),false);
});
test('Pausing a practice does not revoke an already accepted and running gathering',()=>{
 const state=house('lisbon','reading',1000);assert.ok(e.invitePracticeGuest(state,'lisbon:reading','ruth').accepted);assert.ok(e.startPracticeActivity(state,'lisbon:reading',{recipeId:'soup'}).ok);assert.ok(e.activateLiteraryPractice(state,'lisbon').ok);assert.equal(e.practiceOptions(state).length,0);assert.ok(e.practiceActivityStatus(state));e.advance(state,30);assert.equal(e.practiceActivityHistory(state)[0].status,'completed');
});
test('Active attendance, promised departures and exact inventory costs survive save and reload',()=>{
 const state=house('vienna','shared',900);e.invitePracticeGuest(state,'vienna:shared','arthur');e.invitePracticeGuest(state,'vienna:shared','june');e.startPracticeActivity(state,'vienna:shared');e.advance(state,12);
 const restored=e.decodeSave(e.encodeSave(state));assert.deepEqual(e.practiceActivityStatus(restored),e.practiceActivityStatus(state));assert.equal(e.practiceParticipants(restored).length,2);e.advance(restored,8);assert.equal(e.practiceParticipants(restored).length,0);e.advance(restored,10);assert.equal(e.practiceActivityHistory(restored)[0].status,'completed');
});
test('Import rejects forged attendance, impossible times, duplicate events and mismatched meal counts',()=>{
 const state=house('university','hour');e.invitePracticeGuest(state,'university:hour','ruth');e.startPracticeActivity(state,'university:hour',{recipeId:'soup'});
 for(const mutate of [s=>s.literary.house.activities[0].participants=['elias'],s=>s.literary.house.activities[0].endMinute=1439,s=>s.literary.house.activities[0].portionsConsumed=0,s=>s.literary.house.activities.push(e.clone(s.literary.house.activities[0])),s=>s.literary.house.invitations[0].response='declined']){const copy=e.clone(state);mutate(copy);assert.throws(()=>e.decodeSave(e.encodeSave(copy)));}
});
test('An early close keeps served food spent and does not award attendance memories before ten minutes',()=>{
 const state=house('university','hour');e.invitePracticeGuest(state,'university:hour','ruth');const relationship=state.relationships.ruth;e.startPracticeActivity(state,'university:hour',{recipeId:'soup'});const food=state.inventory.soup;assert.ok(e.finishPracticeActivity(state).ok);assert.equal(state.inventory.soup,food);assert.equal(state.relationships.ruth,relationship);assert.equal(e.practiceActivityHistory(state)[0].status,'ended-early');assert.ok(!e.startPracticeActivity(state,'university:hour',{recipeId:'soup'}).ok);
});
test('The next morning closes the prior evening once and cannot duplicate its food or memories',()=>{
 const state=house('university','hour');e.invitePracticeGuest(state,'university:hour','ruth');e.startPracticeActivity(state,'university:hour',{recipeId:'soup'});const food=state.inventory.soup,relationship=state.relationships.ruth;e.nextDay(state);assert.equal(e.practiceActivityHistory(state)[0].status,'completed');assert.equal(state.inventory.soup,food);assert.equal(state.relationships.ruth,relationship+1);e.nextDay(state);assert.equal(state.relationships.ruth,relationship+1);assert.ok(e.decodeSave(e.encodeSave(state)));
});
test('Older valid saves acquire an empty house ledger; omitting it cannot bypass quiet-window validation',()=>{
 const state=e.newGame();delete state.literary.house;assert.deepEqual(e.decodeSave(e.encodeSave(state)).literary.house,{invitations:[],activities:[]});
 state.rooms[0].guest={id:'ruth',name:'Ruth Bennett',nights:1,rate:12,satisfaction:80,quietWindow:{day:1,startMinute:0,endMinute:900}};assert.throws(()=>e.decodeSave(e.encodeSave(state)),/quiet window/);
});
