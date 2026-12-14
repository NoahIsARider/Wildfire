import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarFor,seasonFor,townOptions,townAct,settleTown,validateTown} from '../src/town.mjs';
const dayFor=(y,m,d)=>1+(Date.UTC(y,m-1,d)-Date.UTC(1975,9,14))/86400000;
function state(){return {day:1,minutes:600,place:'lobby',money:500,inventory:{timber:20},relationships:{},memories:{},journal:[],reputation:3,totalGuests:0,rooms:[{number:101,repair:true,dirty:true,guest:null},{number:102,repair:true,dirty:true,guest:{id:'ruth'}}]};}
function act(s,id,choice){const result=townAct(s,id,choice);assert.ok(result.ok,result.message);s.minutes+=result.minutes;return result;}
function next(s,days=1){s.day+=days;s.minutes=600;settleTown(s);}
function keep(s,local='arthur'){const season=seasonFor(s.day);act(s,`local:${local}:${season}`,'promise');return act(s,`promise:${local}:${season}`,'keep');}

test('The calendar begins Tuesday October 14 1975 and follows real leap-year seasons',()=>{
 assert.deepEqual(calendarFor(1),{year:1975,month:10,date:14,weekday:'Tue',season:'Autumn'});
 for(const [date,season]of [[[1975,11,30],'Autumn'],[[1975,12,1],'Winter'],[[1976,2,29],'Winter'],[[1976,3,1],'Spring'],[[1976,6,1],'Summer'],[[1976,9,1],'Autumn']])assert.equal(seasonFor(dayFor(...date)),season);
 assert.equal(calendarFor(dayFor(1976,3,1)-1).date,29);assert.throws(()=>seasonFor(0));assert.throws(()=>seasonFor(1.5));
});
test('Four original autumn conversations are available immediately and selectors do not mutate old saves',()=>{
 const s=state(),before=structuredClone(s),options=townOptions(s);assert.equal(options.filter(o=>o.id.startsWith('local:')).length,4);assert.deepEqual(s,before);assert.doesNotThrow(()=>validateTown(s));
 s.place='kitchen';assert.ok(townOptions(s).every(o=>o.choices.every(c=>c.disabled)));assert.equal(townAct(s,'local:arthur:Autumn','promise').ok,false);assert.equal(s.town,undefined);
 s.place='garden';assert.ok(townAct(s,'local:arthur:Autumn','promise').ok);
});
test('A promise is not completion: real work costs time and material and may only happen once',()=>{
 const s=state();act(s,'local:theo:Autumn','promise');assert.equal(s.relationships.theo,undefined);assert.equal(s.town.stories[0].dueDay,4);
 const timber=s.inventory.timber,start=s.minutes;act(s,'promise:theo:Autumn','keep');assert.equal(s.inventory.timber,timber-2);assert.equal(s.minutes,start+60);assert.equal(s.relationships.theo,2);assert.equal(s.town.stories[0].status,'kept');
 const saved=structuredClone(s);assert.equal(townAct(s,'promise:theo:Autumn','keep').ok,false);assert.deepEqual(s,saved);validateTown(s);
});
test('Insufficient money, timber and remaining time cannot partly consume a promise',()=>{
 const s=state();act(s,'local:theo:Autumn','promise');s.inventory.timber=1;let before=structuredClone(s);assert.equal(townAct(s,'promise:theo:Autumn','keep').ok,false);assert.deepEqual(s,before);
 s.inventory.timber=2;s.minutes=1430;before=structuredClone(s);assert.equal(townAct(s,'promise:theo:Autumn','keep').ok,false);assert.deepEqual(s,before);
 s.minutes=600;s.day=dayFor(1976,3,1);settleTown(s);act(s,'local:nora:Spring','promise');s.money=0;before=structuredClone(s);assert.equal(townAct(s,'promise:nora:Spring','keep').ok,false);assert.deepEqual(s,before);
});
test('A missed deadline has a persistent consequence and daily settlement cannot punish twice',()=>{
 const s=state();s.relationships.nora=4;act(s,'local:nora:Autumn','promise');next(s,3);assert.equal(s.town.stories[0].status,'promised');next(s);assert.equal(s.town.stories[0].status,'broken');assert.equal(s.relationships.nora,2);const once=structuredClone(s);settleTown(s);assert.deepEqual(s,once);
 const money=s.money;act(s,'promise:nora:Autumn','repair');assert.equal(s.money,money-10);assert.equal(s.relationships.nora,3);assert.equal(s.town.stories[0].status,'broken');assert.equal(s.town.stories[0].resolution,'repaired');validateTown(s);
 s.day=dayFor(1975,12,1);assert.match(townOptions(s).find(o=>o.id==='local:nora:Winter').text,/Nora hands you a smaller bundle/);
});
test('Withdrawing before the date and acknowledging after it have distinct records',()=>{
 const s=state();s.relationships.arthur=3;act(s,'local:arthur:Autumn','promise');act(s,'promise:arthur:Autumn','withdraw');assert.equal(s.relationships.arthur,2);next(s,5);assert.equal(s.town.stories[0].status,'withdrawn');
 act(s,'local:june:Autumn','promise');next(s,4);const rel=s.relationships.june||0;act(s,'promise:june:Autumn','acknowledge');assert.equal(s.relationships.june||0,rel);assert.equal(s.town.stories[1].resolution,'acknowledged');assert.equal(townOptions(s).some(o=>o.id==='promise:june:Autumn'),false);validateTown(s);
});
test('Refusing work allows a relationship without a fabricated completed project; a later visit remembers privacy',()=>{
 const s=state();act(s,'local:arthur:Autumn','listen');assert.equal(s.relationships.arthur,1);assert.equal(s.town.stories[0].status,'declined');assert.ok(townOptions(s).find(o=>o.id==='hotel:housekeeping').choices[0].disabled);
 next(s);assert.equal(townOptions(s).some(o=>o.id==='followup:arthur:Autumn'),false);next(s);act(s,'followup:arthur:Autumn','private');assert.equal(s.town.stories[0].followup,'private');assert.equal(s.relationships.arthur,2);assert.equal(townAct(s,'followup:arthur:Autumn','working-note').ok,false);validateTown(s);
});
test('All sixteen authored seasonal chapters run, save and retain separate consequences',()=>{
 const s=state(),dates=[[1975,10,14],[1975,12,1],[1976,3,1],[1976,6,1]];
 for(const date of dates){s.day=dayFor(...date);s.minutes=300;settleTown(s);for(const id of ['arthur','nora','theo','june'])keep(s,id);validateTown(s);}
 assert.equal(s.town.stories.length,16);assert.ok(s.town.stories.every(r=>r.status==='kept'));assert.equal(s.relationships.arthur,8);const clone=JSON.parse(JSON.stringify(s));validateTown(clone);assert.deepEqual(townOptions(s),townOptions(clone));
});
test('Maintenance and housekeeping are real, bounded daily services, never enter occupied rooms and can be paused',()=>{
 const s=state();keep(s);s.totalGuests=2;act(s,'hotel:repair-contract','fund');act(s,'hotel:housekeeping','fund');const money=s.money,timber=s.inventory.timber;settleTown(s);assert.equal(s.rooms[0].repair,true);
 next(s);assert.equal(s.rooms[0].repair,false);assert.equal(s.rooms[0].dirty,false);assert.equal(s.rooms[1].repair,true);assert.equal(s.rooms[1].dirty,true);assert.equal(s.inventory.timber,timber-1);assert.equal(s.money,money-1);
 const once=structuredClone(s);settleTown(s);assert.deepEqual(s,once);act(s,'hotel:housekeeping','pause');s.rooms[0].dirty=true;next(s);assert.equal(s.rooms[0].dirty,true);act(s,'hotel:housekeeping','resume');next(s);assert.equal(s.rooms[0].dirty,false);validateTown(s);
});
test('Empty funds never make automatic housekeeping or maintenance create debt or materials',()=>{
 const s=state();keep(s);s.totalGuests=2;act(s,'hotel:repair-contract','fund');act(s,'hotel:housekeeping','fund');s.money=0;s.inventory.timber=0;next(s);assert.equal(s.money,0);assert.equal(s.inventory.timber,0);assert.equal(s.rooms[0].repair,true);assert.equal(s.rooms[0].dirty,true);
});
test('The bookshop stipend requires actual additional paying arrivals, has a weekly cap and no skipped-day back pay',()=>{
 const s=state();keep(s);s.totalGuests=4;act(s,'hotel:book-exchange','fund');let before=s.money;next(s,7);assert.equal(s.money,before);s.totalGuests=6;next(s);assert.equal(s.money,before+8);settleTown(s);assert.equal(s.money,before+8);s.totalGuests=100;next(s,50);assert.equal(s.money,before+16);validateTown(s);
});
test('The first-year grant needs actual four-season, four-neighbor work and cannot be claimed twice',()=>{
 const s=state();s.totalGuests=20;assert.equal(townAct(s,'hotel:yearbook','fund').ok,false);
 for(const date of [[1975,10,14],[1975,12,1],[1976,3,1],[1976,6,1]]){s.day=dayFor(...date);s.minutes=300;settleTown(s);for(const id of ['arthur','nora','theo','june'])keep(s,id);}
 const funds=s.money;act(s,'hotel:yearbook','fund');assert.equal(s.money,funds+70);assert.equal(townAct(s,'hotel:yearbook','fund').ok,false);validateTown(s);
});
test('Malformed saves reject fabricated seasons, dates, duplicate stories, unknown projects and impossible followups',()=>{
 const s=state();keep(s);next(s,2);act(s,'followup:arthur:Autumn','working-note');act(s,'hotel:housekeeping','fund');validateTown(s);
 for(const edit of [x=>x.town.version=2,x=>x.town.stories.push({...x.town.stories[0]}),x=>x.town.stories[0].season='Winter',x=>x.town.stories[0].dueDay=999,x=>x.town.stories[0].resolvedDay=8,x=>x.town.stories[0].followupDay=2,x=>x.town.projects.fake={},x=>x.town.projects.housekeeping.guestBaseline=99,x=>x.town.lastSettledDay=99]){const clone=structuredClone(s);edit(clone);assert.throws(()=>validateTown(clone),/Invalid town/);}
});
test('Weekly lending work persists after the seasonal stories, charges real stationery and cannot be repeated early',()=>{
 const s=state();keep(s);next(s,2);act(s,'followup:arthur:Autumn','private');const money=s.money,rel=s.relationships.arthur,minute=s.minutes;
 act(s,'round:arthur','work');assert.equal(s.money,money-1);assert.equal(s.relationships.arthur,rel+1);assert.equal(s.minutes,minute+45);const before=structuredClone(s);assert.equal(townAct(s,'round:arthur','listen').ok,false);assert.deepEqual(s,before);
 next(s,6);assert.ok(townOptions(s).find(o=>o.id==='round:arthur').choices[0].disabled);next(s);act(s,'round:arthur','listen');assert.equal(s.town.rounds.arthur.count,2);assert.equal(s.money,money-1);validateTown(s);
 const clone=JSON.parse(JSON.stringify(s));validateTown(clone);assert.deepEqual(townOptions(s),townOptions(clone));clone.town.rounds.arthur.count=100;assert.throws(()=>validateTown(clone));
});
test('Each neighbor has a distinct callback and later conversations remember the agreed privacy boundary',()=>{
 const s=state();for(const local of ['arthur','nora','theo','june'])keep(s,local);next(s,2);act(s,'followup:arthur:Autumn','private');s.day=dayFor(1975,12,1);
 const text=townOptions(s).filter(o=>o.id.startsWith('local:')).map(o=>o.text);assert.equal(new Set(text).size,4);assert.match(text[0],/lending arrangement/);assert.match(text[0],/has not been copied/);assert.match(text[1],/sealed letters stay sealed/);assert.match(text[2],/dated repair notes/);assert.match(text[3],/garden record/);
});
import {newGame,visitTown,decodeSave,encodeSave,nextDay,neighborVoice} from '../src/engine.mjs';
import {scenery,objectDef} from '../src/maps.mjs';
import {groundHTML} from '../src/ground.mjs';
test('Reject a stale promise before it can become an unloadable kept record',()=>{
 const s=newGame();visitTown(s,'local:arthur:Autumn','promise');s.day=6;
 assert.equal(visitTown(s,'promise:arthur:Autumn','keep').ok,false);
 assert.throws(()=>decodeSave(encodeSave(s)),/town history/);
});
test('Hotel conversations preserve each seasonal result across save and restore, with one journal entry per decision',()=>{
 const replies=new Set();
 for(const day of [1,60,165,245])for(const id of ['arthur','nora','theo','june']){
  let s=newGame();s.day=day;s.season=seasonFor(day);const before=s.journal.length;
  assert.ok(visitTown(s,'local:'+id+':'+s.season,'promise').ok);
  assert.equal(s.journal.length,before+1);
  assert.match(neighborVoice(s,id),/day/);
  assert.ok(visitTown(s,'promise:'+id+':'+s.season,'keep').ok);
  s=decodeSave(encodeSave(s));replies.add(neighborVoice(s,id));
 }
 assert.equal(replies.size,16);
});
test('Season changes reach the garden without rewriting the saved layout',()=>{
 const s=newGame();s.day=48;nextDay(s);
 assert.equal(s.season,'Winter');
 const saved=JSON.stringify(s.layouts.garden);
 for(const season of ['Spring','Summer','Winter','Autumn']){
  const html=groundHTML('garden',s.layouts,new Map(),season);
  assert.ok(html.includes(season==='Winter'?'ice.png':'pool.png'));
  const def=objectDef(scenery('garden',season)[0].type);
  assert.ok(def.h>0&&def.w>0);
 }
 assert.equal(saved,JSON.stringify(s.layouts.garden));
});
test('Working pages omit private conversations and show only the agreed practical text',()=>{
 const s=state();keep(s,'arthur');keep(s,'nora');next(s,2);
 const book=()=>townOptions(s).find(o=>o.id==='hotel:yearbook').text;
 act(s,'followup:arthur:Autumn','private');
 assert.match(book(),/pages are blank/);
 act(s,'followup:nora:Autumn','working-note');
 assert.match(book(),/Keep the seal intact/);assert.doesNotMatch(book(),/loan slip|flyleaf/);
});
