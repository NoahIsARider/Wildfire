import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../src/engine.mjs';
import {gardenBeds,gardenCrops,gardenStatus} from '../src/engine.mjs';

const inGarden=()=>{const s=e.newGame();e.setPlace(s,'garden');return s;};

test('the four beds start empty and only the garden can be worked',()=>{
 const s=e.newGame();
 const status=gardenStatus(s);
 assert.deepEqual(status.map(b=>b.id),gardenBeds);
 assert.ok(status.every(b=>b.empty),'nothing is planted on the first morning');
 assert.match(e.plantCrop(s,'herb1','herbs').message,/garden/i);
 assert.equal(e.plantCrop(s,'nowhere','herbs').ok,false);
});

test('sowing costs a seed, refuses unknown crops, and will not double-plant a bed',()=>{
 const s=inGarden();
 const herbs=s.inventory.herbs;
 assert.equal(e.plantCrop(s,'herb1','tulips').ok,false);
 assert.ok(e.plantCrop(s,'herb1','herbs').ok);
 assert.equal(s.inventory.herbs,herbs-1,'one seed left the pantry');
 assert.match(e.plantCrop(s,'herb1','potato').message,/already growing/i);
 assert.equal(e.plantCrop(s,'herb1','potato').ok,false);
});

test('a crop only advances on days it was watered, and only once per day',()=>{
 const s=inGarden();
 assert.ok(e.plantCrop(s,'herb2','potato').ok);
 assert.equal(s.garden.herb2.days,4);
 assert.match(e.harvestBed(s,'herb2').message,/4 more watered days/i);
 // Day one: watered, so one day of growth is taken by the night.
 assert.ok(e.waterBed(s,'herb2').ok);
 assert.match(e.waterBed(s,'herb2').message,/already had its water|had its water/i);
 e.nextDay(s);
 assert.equal(s.garden.herb2.days,3,'one watered night, one day of growth');
 // Day two: neglected, so nothing happens and the bed remembers it.
 e.nextDay(s);
 assert.equal(s.garden.herb2.days,3,'an unwatered night grows nothing');
 assert.equal(s.garden.herb2.kept,false,'the bed remembers the gap');
});

test('a watered crop ripens on its last day and the harvest feeds the pantry',()=>{
 const s=inGarden();
 assert.ok(e.plantCrop(s,'bush1','herbs').ok);
 for(let i=0;i<gardenCrops.herbs.days;i++){
  assert.ok(e.waterBed(s,'bush1').ok,`watering on day ${i+1}`);
  e.nextDay(s);
  e.setPlace(s,'garden');
 }
 const bed=gardenStatus(s).find(b=>b.id==='bush1');
 assert.ok(bed.ripe,'three watered nights ripen the herbs');
 const before=s.inventory.herbs||0;
 assert.ok(e.harvestBed(s,'bush1').ok);
 assert.ok((s.inventory.herbs||0)>=before+3,'the pantry actually gains the crop');
 assert.equal(s.garden.bush1,undefined,'the bed is cleared for the next sowing');
 assert.ok(s.journal.some(entry=>/Harvested/.test(entry.text)));
});

test('the frozen ground refuses seed and the save throws away invented beds',()=>{
 const s=e.newGame();e.setPlace(s,'garden');s.season='Winter';
 assert.match(e.plantCrop(s,'herb1','herbs').message,/frozen ground/i);
 const dirty=e.newGame();
 dirty.garden={herb1:{crop:'herbs',days:2,planted:1},madeup:{crop:'herbs',days:2},herb2:{crop:'tulips',days:2},herb3:{crop:'herbs',days:99}};
 const clean=e.validateSave(dirty);
 assert.deepEqual(Object.keys(clean.garden),['herb1']);
});
