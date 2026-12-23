import test from 'node:test';
import assert from 'node:assert/strict';
import {validateWinter,winterAction,pairLeaves} from '../src/winter-engine.mjs';
const fresh=()=>({day:1,place:'lobby',rooms:Array.from({length:6},(_,id)=>({id,dirty:false,repair:false,guest:null}))});
const reject=(s,kind,i)=>{const before=structuredClone(s);assert.equal(winterAction(s,kind,i),false);assert.deepEqual(s,before);};
const resolve=(s,choice=0)=>{for(const i of [2,0,1])assert.ok(winterAction(s,'inspect',i));assert.ok(winterAction(s,'choose',choice));};
test('Winter is optional for old saves and starts once from any location',()=>{
 const s=fresh();s.place='mountains';assert.doesNotThrow(()=>validateWinter(s));assert.equal(s.winter,undefined);assert.ok(winterAction(s,'start'));assert.deepEqual(s.winter,{chapters:[]});reject(s,'start');
});
test('A day-use visit reserves only a clean vacant sound room and never collects rent',()=>{
 const s=fresh();winterAction(s,'start');s.money=250;
 for(const key of ['dirty','repair','guest']){s.rooms[0][key]=true;reject(s,'host',0);s.rooms[0][key]=false;}
 s.place='kitchen';reject(s,'host',0);s.place='garden';reject(s,'host',-1);reject(s,'host','0');
 assert.ok(winterAction(s,'host',0));assert.equal(s.money,250);assert.equal(s.rooms[0].dirty,true);assert.equal(s.rooms[0].guest,false);reject(s,'host',1);
});
test('Three unique traces are required and both choices and reply dates survive serialization',()=>{
 const s=fresh();winterAction(s,'start');reject(s,'inspect',0);winterAction(s,'host',0);reject(s,'choose',0);reject(s,'inspect',3);
 winterAction(s,'inspect',2);reject(s,'inspect',2);winterAction(s,'inspect',0);reject(s,'choose',1);winterAction(s,'inspect',1);reject(s,'choose',2);
 assert.ok(winterAction(s,'choose',1));assert.equal(s.winter.chapters[0].replyDay,2);reject(s,'choose',0);reject(s,'inspect',1);reject(s,'host',1);
 const loaded=JSON.parse(JSON.stringify(s));assert.doesNotThrow(()=>validateWinter(loaded));assert.equal(loaded.winter.chapters[0].choice,1);
});
test('An interrupted chapter can be resolved later without stranding the story',()=>{
 const s=fresh();winterAction(s,'start');winterAction(s,'host',0);s.day=5;reject(s,'host',1);resolve(s);assert.equal(s.winter.chapters[0].replyDay,6);assert.doesNotThrow(()=>validateWinter(s));reject(s,'host',1);s.day=6;assert.ok(winterAction(s,'host',1));
});
test('Ten real next-day replies unlock each of three endings, then progress is immutable',()=>{
 for(const ending of [0,1,2]){
  const s=fresh();winterAction(s,'start');
  for(let day=1;day<=10;day++){s.day=day;s.rooms[0].dirty=false;assert.ok(winterAction(s,'host',0));resolve(s,day%2);reject(s,'end',ending);assert.doesNotThrow(()=>validateWinter(s));}
  s.day=11;reject(s,'host',1);reject(s,'end',3);assert.ok(winterAction(s,'end',ending));assert.equal(s.winter.day,11);assert.equal(s.winter.ending,ending);assert.doesNotThrow(()=>validateWinter(JSON.parse(JSON.stringify(s))));
  for(const [kind,i]of [['start'],['host',1],['inspect',0],['choose',1],['end',ending]])reject(s,kind,i);
 }
});
test('Malformed and forged chapter histories are rejected before any action mutates them',()=>{
 const s=fresh();winterAction(s,'start');winterAction(s,'host',0);resolve(s);
 const edits=[w=>w.chapters[0].seen.push(0),w=>w.chapters[0].seen=[0,1],w=>w.chapters[0].choice=2,w=>w.chapters[0].replyDay=1,w=>w.chapters[0].day=2,w=>w.chapters[0].room=8,w=>w.chapters.push(structuredClone(w.chapters[0])),w=>w.ending=0,w=>w.day=1,w=>w.chapters[0].unknown=true,w=>w.chapters={length:0}];
 for(const edit of edits){const t=structuredClone(s);edit(t.winter);assert.throws(()=>validateWinter(t),/Invalid winter/);reject(t,'start');reject(t,'host',1);}
 for(const winter of [null,[],{},'winter']){const t=fresh();t.winter=winter;assert.throws(()=>validateWinter(t));reject(t,'start');}
});
test('Matching pages requires the second reply and survives a round trip',()=>{
 const s=fresh();winterAction(s,'start');
 for(let i=0;i<10;i++){
  s.rooms[0].dirty=false;
  assert.ok(winterAction(s,'host',0));resolve(s);
  if(i>=5){
   assert.equal(pairLeaves(s,i-5,i),false);s.day++;
   assert.equal(pairLeaves(s,i-5,(i+1)%10),false);
   assert.ok(pairLeaves(s,i-5,i));assert.equal(pairLeaves(s,i-5,i),false);
  }else s.day++;
 }
 validateWinter(JSON.parse(JSON.stringify(s)));
 s.winter.pairs.push(0);assert.throws(()=>validateWinter(s));
});
