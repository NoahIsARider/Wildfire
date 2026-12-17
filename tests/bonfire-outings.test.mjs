import test from 'node:test';
import assert from 'node:assert/strict';
import {outings, outingAction, validateOutings} from '../src/bonfire-outings.mjs';

const fresh = () => ({flags:{bonfire:true},place:'garden',inventory:{}});
for (const [id,out] of Object.entries(outings)) for (const branch of [0,1]) {
 test(out.title + ' branch ' + branch + ' saves progress and resolves exactly once', () => {
  let s=fresh();
  if(out.base) s.flags={};
  assert.ok(!outingAction(s,id,'choose',branch));
  assert.ok(!s.outings);
  for (const i of [2,0,1]) {
   assert.ok(outingAction(s,id,'inspect',i));
   assert.ok(!outingAction(s,id,'inspect',i));
   s=JSON.parse(JSON.stringify(s));
   validateOutings(s);
   s.place='lobby';
  }
  assert.ok(!outingAction(s,id,'choose',2));
  assert.ok(outingAction(s,id,'choose',branch));
  s=JSON.parse(JSON.stringify(s));
  validateOutings(s);
  assert.equal(s.outings[id].choice,branch);
  assert.ok(!outingAction(s,id,'choose',1-branch));
  assert.ok(!outingAction(s,id,'inspect',0));
  assert.deepEqual(s.inventory,out.item?{[out.item]:1}:{});
 });
}
test('Outings reject invalid actions without creating progress',()=>{
 const s=fresh();
 validateOutings({});
 for (const args of [['unknown','inspect',0],['__proto__','inspect',0],['solitude','read',0],['solitude','inspect','1'],['solitude','inspect',3]])
  assert.equal(outingAction(s,...args),false);
 s.place='kitchen';
 assert.ok(!outingAction(s,'odyssey','inspect',1));
 s.place='garden';s.flags.bonfire=false;
 assert.ok(!outingAction(s,'odyssey','inspect',1));
 assert.ok(!s.outings);
});
test('Corrupt outing saves are refused',()=>{
 for (const outings of [null,[],{wrong:{seen:[0]}},{solitude:null},...[[],[3],[0,0],['1']].map(seen=>({solitude:{seen}})),{odyssey:{seen:[2],choice:1}},{odyssey:{seen:[0,1,2],choice:2}}])
  assert.throws(()=>validateOutings({...fresh(),outings}),/Bonfire/);
 assert.throws(()=>validateOutings({flags:{},outings:{solitude:{seen:[1]}}}),/Bonfire/);
});

test('Base outings remain accessible without Bonfire; all nine new outings keep a written record only',()=>{
 const s=fresh();s.flags={};
 assert.deepEqual(Object.keys(outings).filter(id=>outings[id].base).sort(),['island','maine','railway','venice']);
 assert.deepEqual(Object.keys(outings).filter(id=>id!=='odyssey'&&id!=='solitude').sort(),['androids','catch22','island','life','maine','mountain','railway','stoner','venice']);
 for(const [id,o] of Object.entries(outings)){
  assert.equal(o.stops.length,3);
  assert.equal(o.choices.length,2);
  if(!o.base){
   s.place='lobby';
   assert.equal(outingAction(s,id,'inspect',0),false);
   assert.throws(()=>validateOutings({...s,outings:{[id]:{seen:[0]}}}),/Bonfire/);
  }else{
   s.place=id;
   assert.ok(outingAction(s,id,'inspect',0));
  }
 }
 validateOutings(s);
 s.flags.bonfire=true;s.place='garden';
 for(const [id,o] of Object.entries(outings)){
  if(id==='solitude'||id==='odyssey')continue;
  if(!o.base)assert.ok(outingAction(s,id,'inspect',0));
  for(const n of [1,2])assert.ok(outingAction(s,id,'inspect',n));
  assert.ok(outingAction(s,id,'choose',0));
 }
 validateOutings(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(s.inventory,{});
 assert.equal(Object.keys(s.outings).length,9);
});
