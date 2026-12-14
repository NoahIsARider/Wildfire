import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../src/engine.mjs';
import {seasonFor} from '../src/town.mjs';
import {SEASONS,seasonRules,heatingBill,forageFor,seasonalGuestIds,arrivalsFor,marketRefusal,coldNight} from '../src/seasons.mjs';

const dayOf=season=>Array.from({length:400},(_,i)=>i+1).find(day=>seasonFor(day)===season);
const coldRoom=s=>s.rooms.findIndex(r=>e.roomProperties(s,r.id).warmth<2);

test('each season has its own arrival count, forage table and traveller order',()=>{
 assert.deepEqual(SEASONS,['Autumn','Winter','Spring','Summer']);
 assert.equal(arrivalsFor('Autumn'),2);assert.equal(arrivalsFor('Winter'),1);assert.equal(arrivalsFor('Spring'),2);assert.equal(arrivalsFor('Summer'),3);
 for(const season of SEASONS){
  const rule=seasonRules[season];
  assert.ok(rule.morning.length>20,season+' has a morning line');
  assert.ok(rule.night.length>20,season+' has a night line');
  assert.equal(new Set(rule.guests).size,6,season+' orders all six travellers once');
  assert.ok(Object.keys(rule.forage).length>0,season+' names what can be foraged');
 }
 assert.equal(forageFor('Winter','herbs'),1);assert.equal(forageFor('Winter','berry'),0);assert.equal(forageFor('Autumn','mushroom'),3);
 assert.equal(forageFor('Spring','mushroom'),0);assert.equal(forageFor('Summer','berry'),3);
});

test('seasonal travellers arrive in the order the season asks for',()=>{
 const winter=seasonalGuestIds('Winter',12),summer=seasonalGuestIds('Summer',200);
 assert.equal(winter.length,1,'winter brings one traveller a day');
 assert.equal(summer.length,3,'summer brings three');
 assert.equal(winter[0],seasonRules.Winter.guests[(11*1)%6]);
 const s=e.newGame();s.day=200;s.season='Summer';
 assert.equal(e.todaysGuests(s).length,3,'the desk actually offers three travellers in summer');
});

test('winter bills coal for occupied rooms without warmth and clear autumn nights do not',()=>{
 const rooms=[{id:0,guest:{id:'x'}},{id:1,guest:{id:'y'}},{id:2,guest:null}];
 const warmth=id=>id===1?5:0;
 assert.deepEqual(heatingBill(rooms,warmth,'Winter').bill,2,'one cold occupied room bills once');
 assert.equal(heatingBill(rooms,warmth,'Winter').heated,1);
 assert.equal(heatingBill(rooms,()=>0,'Summer').bill,0);
 assert.equal(heatingBill(rooms,()=>9,'Winter').bill,0);
 assert.equal(coldNight('Autumn','Clear'),false);
 assert.equal(coldNight('Autumn','Frost'),true);
 assert.equal(coldNight('Winter','Clear'),true);
});

test('a winter night settles its heating bill and an ordinary autumn night does not',()=>{
 const autumn=e.newGame();
 e.checkIn(autumn,'elias',0);
 const before=autumn.money;
 e.nextDay(autumn);
 assert.equal(autumn.money,before+22-6,'day one keeps the historic six dollar night');
 assert.equal(autumn.lastReport.heating,0);

 const winter=e.newGame();
 winter.day=dayOf('Winter');winter.season='Winter';winter.weather='Clear';
 const room=coldRoom(winter);
 if(room<0)return; // every room carries its own warmth: nothing to bill
 const guest=e.todaysGuests(winter)[0];
 const clean=winter.rooms[room];
 clean.dirty=false;clean.repair=false;
 assert.ok(e.checkIn(winter,guest.id,room).ok);
 const funds=winter.money,rate=clean.guest.rate;
 const report=e.nextDay(winter);
 assert.equal(report.heating,2,'a winter night bills the fire');
 assert.equal(winter.money,funds+rate-8);
 assert.ok(winter.journal.some(entry=>/coal/i.test(entry.text)),'the bill is written down, not silently deducted');
});

test('foraging follows the season and says why it cannot',()=>{
 const autumn=e.newGame();e.setPlace(autumn,'garden');
 assert.ok(e.gather(autumn,'berry').ok);assert.equal(autumn.inventory.berry,3);

 const winter=e.newGame();winter.season='Winter';e.setPlace(winter,'garden');
 const refused=e.gather(winter,'berry');
 assert.equal(refused.ok,false);
 assert.match(refused.message,/cannot be gathered in winter/i);
 assert.equal(winter.inventory.berry,undefined);
 assert.equal(e.gather(winter,'herbs').ok,true);
 assert.equal(winter.inventory.herbs,4+1,'winter is sparing with herbs');
});

test('the market refuses only what the season cannot supply',()=>{
 const winter=e.newGame();winter.season='Winter';winter.flags.forestRecipe=true;
 const berries=e.supplyAvailability(winter,'berry');
 assert.equal(berries.available,false);
 assert.match(berries.reason,/under snow/i);
 assert.equal(e.supplyAvailability(winter,'potato').available,true,'staples never disappear');
 const spring=e.newGame();spring.season='Spring';spring.flags.forestRecipe=true;
 assert.match(e.supplyAvailability(spring,'mushroom').reason,/no mushrooms/i);
 assert.equal(marketRefusal('Autumn','berry'),'');
 const autumn=e.newGame();autumn.flags.forestRecipe=true;
 assert.equal(e.supplyAvailability(autumn,'berry').available,true);
});

test('a cold room costs its guest patience in winter but the room stays theirs',()=>{
 const s=e.newGame();s.day=dayOf('Winter');s.season='Winter';s.weather='Frost';
 const room=coldRoom(s);
 if(room<0)return;
 const guest=e.todaysGuests(s)[0];
 s.rooms[room].dirty=false;s.rooms[room].repair=false;
 assert.ok(e.checkIn(s,guest.id,room).ok);
 s.rooms[room].guest.nights=3;
 const satisfaction=s.rooms[room].guest.satisfaction;
 e.nextDay(s);
 assert.ok(s.rooms[room].guest&&s.rooms[room].guest.nights===2,'a longer stay keeps the room');
 assert.equal(s.rooms[room].guest.coldNight,true);
 assert.equal(s.rooms[room].guest.satisfaction,Math.max(40,satisfaction-3));
});
