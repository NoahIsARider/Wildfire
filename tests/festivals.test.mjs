import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../src/engine.mjs';
import {FESTIVALS,festivalOn,festivalDayNumber,upcomingFestivals,ranThisYear,validateFestivalRecord} from '../src/festivals.mjs';
import {calendarFor} from '../src/town.mjs';

const at=festivalDayNumber;

test('six annual gatherings sit on real calendar days and each has authored text',()=>{
 assert.equal(FESTIVALS.length,6);
 assert.deepEqual(FESTIVALS.map(f=>f.name),['First Blossoms','Open House','Longest Evening','Harvest Table','Maplewood Book Fair','Night of Snow']);
 for(const f of FESTIVALS){
  assert.ok(f.month>=1&&f.month<=12,f.id+' month');
  assert.ok(f.date>=1&&f.date<=31,f.id+' date');
  assert.ok(f.text.length>120,f.id+' has a scene rather than a label');
  assert.ok(f.work.label.length>10,rest(f.id));
  assert.ok(f.effects.log.length>40,f.id+' records what happened');
  assert.ok(['lobby','garden','dining','library'].includes(f.place));
  const day=at(f);
  assert.equal(festivalOn(day).id,f.id,f.id+' is found by its own date');
  const calendar=calendarFor(day);
  assert.equal(calendar.month,f.month);assert.equal(calendar.date,f.date);
 }
 function rest(id){return id+' has a work label';}
});

test('the next gatherings are listed with the days remaining and no duplicates',()=>{
 const rows=upcomingFestivals(1,3);
 assert.equal(rows.length,3);
 assert.ok(rows.every(row=>row.inDays>=0));
 assert.deepEqual(rows.map(r=>r.day),[...rows.map(r=>r.day)].sort((a,b)=>a-b));
 assert.equal(new Set(rows.map(r=>r.id)).size,3);
 assert.equal(rows[0].name,'Maplewood Book Fair','the nearest gathering comes first');
 const all=upcomingFestivals(1,6);
 assert.equal(new Set(all.map(r=>r.id)).size,6,'every gathering appears once in a full year of dates');
 // Half a year later the same six are still ahead of the player, in calendar order.
 const later=upcomingFestivals(180,6);
 assert.equal(new Set(later.map(r=>r.id)).size,6);
 assert.deepEqual(later.map(r=>r.day),[...later.map(r=>r.day)].sort((a,b)=>a-b));
});

test('a gathering is played on its day, paid for once, and recorded for that year only',()=>{
 const snow=FESTIVALS.find(f=>f.id==='snow'),day=at(snow);
 const s=e.newGame();s.day=day;s.season='Winter';s.weather='Clear';
 e.setPlace(s,'lobby');s.inventory.timber=8;
 assert.equal(e.festivalStatus(s).today.id,'snow');
 assert.equal(e.festivalStatus(s).today.ran,false);
 const funds=s.money;
 const first=e.runFestival(s,'snow');
 assert.ok(first.ok,first.message);
 assert.equal(s.inventory.timber,4,'four lengths of cedar went on the fire');
 assert.equal(s.money,funds,'the evening does not quietly charge the guests');
 assert.ok(ranThisYear(s.festivals,'snow',day));
 assert.equal(s.history.at(-1).type,'festival');
 assert.ok(s.journal.some(entry=>/Night of Snow/.test(entry.text)));
 const again=e.runFestival(s,'snow');
 assert.equal(again.ok,false);
 assert.match(again.message,/already been kept/i);
 const nextYear=e.runFestival(s,'snow');
 assert.equal(nextYear.ok,false);
});

test('a gathering refuses a wrong day, a wrong room and an unfinished hotel',()=>{
 const snow=FESTIVALS.find(f=>f.id==='snow'),day=at(snow);
 const wrongDay=e.newGame();
 e.setPlace(wrongDay,'lobby');
 const refused=e.runFestival(wrongDay,'snow');
 assert.equal(refused.ok,false);
 assert.match(refused.message,/falls on December 21/i);

 const elsewhere=e.newGame();elsewhere.day=day;elsewhere.season='Winter';e.setPlace(elsewhere,'kitchen');
 assert.match(e.runFestival(elsewhere,'snow').message,/lobby/i);

 const poorHouse=e.newGame();poorHouse.day=day;poorHouse.season='Winter';e.setPlace(poorHouse,'lobby');poorHouse.inventory.timber=0;
 assert.match(e.runFestival(poorHouse,'snow').message,/timber/i);

 const fair=e.newGame();fair.day=at(FESTIVALS.find(f=>f.id==='bookfair'));fair.season='Winter';fair.money=500;fair.inventory.timber=20;
 assert.match(e.runFestival(fair,'bookfair').message,/library|walk there/i);
 assert.ok(e.renovate(fair).ok);
 e.setPlace(fair,'library');
 assert.ok(e.runFestival(fair,'bookfair').ok,'the fair runs once the library is actually restored');

 const open=e.newGame();open.day=at(FESTIVALS.find(f=>f.id==='openhouse'));open.season='Spring';e.setPlace(open,'lobby');
 assert.match(e.runFestival(open,'openhouse').message,/clean and repair/i);
 for(const room of open.rooms){room.dirty=false;room.repair=false;}
 assert.ok(e.runFestival(open,'openhouse').ok,'an honest tour is possible once the rooms are honest');
});

test('a table gathering eats real cooked portions from the pantry',()=>{
 const harvest=FESTIVALS.find(f=>f.id==='harvest'),day=at(harvest);
 const s=e.newGame();s.day=day;s.season='Autumn';s.weather='Clear';e.setPlace(s,'dining');
 assert.match(e.runFestival(s,'harvest').message,/needs 3 cooked portions/i);
 e.setPlace(s,'kitchen');
 assert.ok(e.cook(s,'soup').ok);
 e.setPlace(s,'dining');
 const soups=s.inventory.soup;
 assert.ok(soups>=3);
 const funds=s.money;
 const result=e.runFestival(s,'harvest');
 assert.ok(result.ok,result.message);
 assert.equal(s.inventory.soup||0,soups-3,'three portions actually left the pantry');
 assert.equal(s.money,funds-4+20,'the dinner cost four and the drink trade brought twenty');
 assert.equal(s.inventory.apple,5+4,'the orchard sent apples home with the hotel');
});

test('an imported save can only claim gatherings that exist, once each',()=>{
 const s=e.newGame();
 s.festivals={1975:['snow','snow','invented'],'oops':['snow'],2030:['blossoms']};
 const clean=e.validateSave(s);
 assert.deepEqual(clean.festivals,{'1975':['snow']});
 assert.deepEqual(validateFestivalRecord(null,1),{});
 assert.deepEqual(validateFestivalRecord({1975:'snow'},1),{});
});

test('a festival day still settles a night and advances the calendar honestly',()=>{
 const snow=FESTIVALS.find(f=>f.id==='snow'),day=at(snow);
 const s=e.newGame();s.day=day;s.season='Winter';s.weather='Snow';e.setPlace(s,'lobby');s.inventory.timber=6;
 s.minutes=1200;
 assert.ok(e.runFestival(s,'snow').ok);
 assert.ok(s.minutes>1200,'the evening takes real time');
 e.nextDay(s);
 assert.equal(s.day,day+1);
 assert.equal(ranThisYear(s.festivals,'snow',s.day),true,'the year keeps the record of the evening');
 assert.equal(ranThisYear(s.festivals,'snow',day+400),false,'next winter the gathering is available again');
});
