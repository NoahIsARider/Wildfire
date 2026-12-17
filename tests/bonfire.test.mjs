import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,validateSave,nextDay} from '../src/engine.mjs';
import {fireAction,tales} from '../src/bonfire.mjs';
test('Bonfire is optional and old saves work',()=>{
 const s=newGame();validateSave(s);
 assert.equal(fireAction(s,'life','read',0),false);
 assert.equal(new Set(tales.map(t=>t.book)).size,7);
 s.flags.bonfire=true;s.fire={life:{seen:[1,1]}};
 assert.throws(()=>validateSave(s),/Bonfire/);
});
for(const t of tales)for(const choice of [0,1])test(t.book+' ending '+choice,()=>{
 const s=newGame();s.flags.bonfire=true;
 assert.equal(fireAction(s,t.id,'choose',choice),false);
 for(const i of [2,0,1]){
  assert.ok(fireAction(s,t.id,'read',i));
  assert.equal(fireAction(s,t.id,'read',i),false);
 }
 assert.ok(fireAction(s,t.id,'choose',choice));
 const saved=JSON.parse(JSON.stringify(s));validateSave(saved);nextDay(saved);
 assert.ok(saved.day>saved.fire[t.id].day);
 assert.equal(saved.fire[t.id].choice,choice);
 assert.ok(t.choices[choice].letter.length>60);
 assert.equal(fireAction(saved,t.id,'choose',1-choice),false);
});
