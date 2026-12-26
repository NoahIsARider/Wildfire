import test from 'node:test';
import assert from 'node:assert/strict';
import {finishes,applyFinish,validateDecor} from '../src/decor.mjs';

test('Old saves retain original artwork until a purchase',()=>{
 const s={place:'lobby',money:250};
 validateDecor(s);
 assert.ok(applyFinish(s,'painting','original').ok);
 assert.equal(s.decor,undefined);
});

test('All twenty designs are purchased once, reusable for free, and independently reset',()=>{
 const s={place:'lobby',money:1000};
 const ids=[];
 for(const [kind,list] of Object.entries(finishes)){
  assert.equal(list.length,kind==='painting'?12:4);
  assert.deepEqual(list.map(f=>f.id).sort(),Array.from({length:list.length},(_,i)=>kind+(i+1)).sort());
  for(const f of list){
   ids.push(f.id);
   const before=s.money;
   assert.ok(applyFinish(s,kind,f.id).ok);
   assert.ok(applyFinish(s,kind,f.id).ok);
   assert.equal(s.money,before-f.price);
  }
 }
 assert.deepEqual(s.decor.owned,ids);
 s.money=0;
 for(const place of ['kitchen','dining','lounge','conservatory','library','room0','room1','room2','room3','room4','room5']){
  s.place=place;
  for(const [kind,list] of Object.entries(finishes))for(const f of list)assert.ok(applyFinish(s,kind,f.id).ok);
  assert.ok(applyFinish(s,'wall','original').ok);
  assert.deepEqual(s.decor.rooms[place],{floor:'floor4',painting:'painting4'});
 }
 assert.equal(s.money,0);
 assert.equal(s.decor.rooms.lobby.wall,'wall4');
 assert.deepEqual(s.decor.owned,ids);
 validateDecor(JSON.parse(JSON.stringify(s)));
});

test('Insufficient funds and invalid requests leave the wallet and room untouched',()=>{
 for(const [place,kind,id,money] of [['garden','wall','wall1',60],['room6','wall','wall1',60],['room0','floor','wall1',60],['lobby','wall','wall1',0],['lobby','__proto__','original',60]]){
  const s={place,money};
  assert.equal(applyFinish(s,kind,id).ok,false);
  assert.deepEqual(s,{place,money});
 }
});

test('Reject forged ownership, unknown rooms and mismatched designs',()=>{
 for(const decor of [null,{},[],{owned:['wall1','wall1'],rooms:{}},{owned:['floor5'],rooms:{}},{owned:[],rooms:{garden:{}}},{owned:[],rooms:{room1:{wall:'wall1'}}},{owned:['floor1'],rooms:{room1:{wall:'floor1'}}},{owned:[],rooms:{lobby:null}},{owned:[],rooms:{},balance:1}]){
  assert.throws(()=>validateDecor({decor}),/Invalid/);
 }
});
