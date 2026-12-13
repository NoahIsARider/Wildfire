import test from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../src/engine.mjs';
test('Room zero: all eight itineraries survive nightly saves and enforce the destination',()=>{
 const endings=new Set();
 for(let i=0;i<8;i++){
  let s=game.newGame();
  assert.equal(game.chooseWalk(s,0).ok,false);
  game.pet(s,'dog');
  for(const [n,place] of ['garden','lobby',i&2?'garden':'dining'].entries()){
   game.setPlace(s,'kitchen');
   assert.equal(game.chooseWalk(s,0).ok,false);
   game.setPlace(s,place);
   assert.equal(game.chooseWalk(s,2).ok,false);
   assert.ok(game.chooseWalk(s,i>>n&1).ok);
   assert.equal(game.chooseWalk(s,0).ok,false);
   game.nextDay(s);
   s=game.decodeSave(game.encodeSave(s));
  }
  const end=game.walkScene(s);
  endings.add(end.text+end.echo);
  s.sorrowWalk[1].day=1;
  assert.throws(()=>game.validateSave(s),/walk history/);
 }
 assert.equal(endings.size,8);
});
test('Older kitchens respect custom layouts and grant each new fixture once',()=>{
 const s=game.newGame();
 delete s.flags.kitchenFitted;
 s.layouts.kitchen=s.layouts.kitchen.filter(o=>!o.id.startsWith('k-'));
 s.layouts.kitchen.push({id:'my-chair',type:'chair',x:22,y:11});
 const next=game.decodeSave(game.encodeSave(s));
 assert.equal(next.furnitureStock.trolley,1);
 assert.equal(next.layouts.kitchen.filter(o=>o.id.startsWith('k-')).length,3);
 const again=game.decodeSave(game.encodeSave(next));
 assert.equal(again.furnitureStock.trolley,1);
 assert.deepEqual(again.layouts.kitchen,next.layouts.kitchen);
});
