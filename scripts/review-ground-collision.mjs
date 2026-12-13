// A visual ground revision must not silently change existing navigation rules.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {newGame} from '../src/engine.mjs';
import {canStand,tileAt} from '../src/maps.mjs';
const baseline=JSON.parse(await readFile('review/audits/ground-collision-before.json','utf8'));
const state=newGame(),checks=[],failures=[];
for(const old of baseline.records){
 let mask='';const water=[];
 for(let y=0;y<baseline.height;y++)for(let x=0;x<baseline.width;x++)mask+=canStand(old.place,state.layouts,x*baseline.step,y*baseline.step)?'1':'0';
 for(let y=0;y<20;y++)for(let x=0;x<32;x++)if(tileAt(old.place,x,y)==='water')water.push([x,y]);
 const hash=createHash('sha256').update(mask).digest('hex');
 if(hash!==old.maskSha256||JSON.stringify(water)!==JSON.stringify(old.water))failures.push({place:old.place,beforeHash:old.maskSha256,afterHash:hash,waterChanged:JSON.stringify(water)!==JSON.stringify(old.water)});
 else{checks.push(old.place);console.log('PASS unchanged navigation and logical water: '+old.place);}
}
await writeFile('review/audits/ground-collision-comparison.json',JSON.stringify({sampledPositionsPerMap:baseline.width*baseline.height,maps:baseline.records.length,checks,failures},null,2));
assert.deepEqual(failures,[],'Outdoor painting must preserve collision and logical water cells');
console.log(`Verified ${checks.length} outdoor maps × ${baseline.width*baseline.height} half-tile positions`);
