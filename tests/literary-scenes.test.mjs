import test from 'node:test';
import assert from 'node:assert/strict';
import {supportingCast,supportingPresent,routeEvidenceProps} from '../src/region-voices.mjs';
import {baseLayouts,objectDef,findInteractionPath} from '../src/maps.mjs';
import * as engine from '../src/engine.mjs';
import {literaryStories} from '../src/literary-stories.mjs';
test('All 102 physical sources retain exact chapter indices and reachable independent map entities',()=>{
 assert.equal(routeEvidenceProps.length,102);const state=engine.newGame();
 for(const prop of routeEvidenceProps){const object=state.layouts[prop.route].find(o=>o.id===prop.id);assert.ok(object,prop.id);const def=objectDef(object.type);assert.equal(def.index,prop.index);assert.equal(def.route,prop.route);assert.ok(literaryStories[prop.route].evidence[prop.index]);
  const start=engine.safePlayer(prop.route,baseLayouts);assert.ok(Math.hypot(start.x-object.x-def.w/2,start.y-object.y-.3)<3.3||findInteractionPath(prop.route,baseLayouts,start,{x:object.x+def.w/2,y:object.y+.3}),prop.id+' reachable');
 }
});
test('A physical source cannot record a different source or be collected from across the map',()=>{
 const s=engine.newGame();s.place='vienna';engine.beginLiteraryChapter(s,'vienna');const prop=routeEvidenceProps.find(p=>p.route==='vienna'),o=s.layouts.vienna.find(o=>o.id===prop.id),d=objectDef(o.type);
 s.player={x:29,y:17,direction:'west'};assert.equal(engine.readLiteraryEvidence(s,'vienna',0,prop.id).ok,false);
 s.player=engine.safePlayer('vienna',s.layouts,{x:o.x+d.w/2,y:o.y+.5});assert.equal(engine.readLiteraryEvidence(s,'vienna',1,prop.id).ok,false);assert.ok(engine.readLiteraryEvidence(s,'vienna',0,prop.id).ok);assert.deepEqual(s.literary.progress.vienna.read,[0]);
});
test('Current-story speakers have separate stable identities, individual dialogue and explicit conditional presence',()=>{
 assert.equal(supportingCast.length,40);assert.equal(new Set(supportingCast.map(p=>p.id)).size,40);assert.equal(new Set(supportingCast.map(p=>p.quote)).size,40);
 const s=engine.newGame(),witness=supportingCast.find(p=>p.id==='lit_paris_witness');s.place='paris';assert.equal(supportingPresent(s,witness),false);assert.equal(engine.talk(s,witness.id).ok,false);s.literary.progress.paris={choice:'return'};assert.equal(supportingPresent(s,witness),false);s.literary.progress.paris.choice='witness';assert.equal(supportingPresent(s,witness),true);
 assert.notEqual(supportingCast.find(p=>p.id==='lit_ranch_amos').id,'amos');assert.notEqual(supportingCast.find(p=>p.id==='lit_ranch_ruth').id,'ruth');
 const visitor=supportingCast.find(p=>p.id==='lit_sanatorium_visitor');s.place='sanatorium';s.literary.progress.sanatorium={work:{},workCompleted:{day:s.day,minute:1030}};s.minutes=1100;assert.equal(supportingPresent(s,visitor),false,'A free diary slot is not an accepted invitation');s.literary.progress.sanatorium.visit={accepted:true,day:s.day,startMinute:1090,endMinute:1110};assert.equal(supportingPresent(s,visitor),true);s.minutes=1110;assert.equal(supportingPresent(s,visitor),false);
});
function completedWork(id,minutes=1000){const s=engine.newGame();s.place=id;s.minutes=minutes;engine.beginLiteraryChapter(s,id);for(let i=0;i<3;i++)engine.readLiteraryEvidence(s,id,i);const w=literaryStories[id].work;assert.ok(engine.solveLiteraryWork(s,id,w.answer).ok);return s;}
test('Elise’s accepted visit preserves a full quiet hour and ends at the agreed time',()=>{
 const s=completedWork('sanatorium'),visitor=supportingCast.find(p=>p.id==='lit_sanatorium_visitor');assert.equal(supportingPresent(s,visitor),false);assert.ok(engine.arrangeQuietVisit(s).ok);const visit={...s.literary.progress.sanatorium.visit};assert.equal(engine.arrangeQuietVisit(s).ok,false);assert.equal(supportingPresent(s,visitor),false);assert.ok(engine.waitForQuietVisit(s).ok);assert.ok(supportingPresent(s,visitor));assert.equal(s.minutes,visit.startMinute);engine.advance(s,visit.endMinute-s.minutes);assert.equal(supportingPresent(s,visitor),false);assert.ok(engine.decodeSave(engine.encodeSave(s)));
});
test('Receiving a letter does not grant a private meeting; accepted short contact expires',()=>{
 const s=completedWork('motor'),guest=supportingCast.find(p=>p.id==='lit_motor_guest');assert.equal(engine.requestPrivateConversation(s).ok,false);assert.ok(engine.chooseLiteraryEnding(s,'motor','consent').ok);assert.equal(supportingPresent(s,guest),false);assert.ok(engine.requestPrivateConversation(s).ok);assert.ok(supportingPresent(s,guest));assert.equal(engine.requestPrivateConversation(s).ok,false);assert.ok(engine.decodeSave(engine.encodeSave(s)));engine.advance(s,31);assert.equal(supportingPresent(s,guest),false);
});
test('Earlier saves gain scene sources while keeping previously moved hotel furniture',()=>{
 const s=engine.newGame();s.layouts.lobby.find(o=>o.id==='sofa1').x=14;
 for(const place of Object.keys(s.layouts))s.layouts[place]=s.layouts[place].filter(o=>o.action!=='literary-evidence');
 const restored=engine.decodeSave(engine.encodeSave(s));assert.equal(restored.layouts.lobby.find(o=>o.id==='sofa1').x,14);assert.equal(Object.values(restored.layouts).flat().filter(o=>o.action==='literary-evidence').length,102);
});
