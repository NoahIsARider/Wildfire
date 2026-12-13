import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {artFiles,actorSheets,assetPath,actorPath,bearPath} from '../src/art.mjs';
test('Every registered animation has its complete independent direction and frame set',async()=>{
 for(const id of actorSheets){
  const names=id==='bear'?Array.from({length:16},(_,i)=>'sleep-'+i):['south','west','east','north'].flatMap(d=>[0,1,2,3].map(f=>`${d}-${f}`));
  for(const name of names){const path=`assets/v3/actors/${id}/${name}.png`;assert.ok(artFiles.has(path),path);await access(new URL('../'+path,import.meta.url));}
 }
 assert.match(actorPath('keeper','west',2),/v3\/actors\/keeper\/west-2/);
 assert.match(bearPath(17),/sleep-1/);
 assert.match(bearPath(-1),/sleep-15/);
 assert.match(bearPath(Number.NaN),/sleep-0/);
 assert.match(actorPath('keeper','south',-1),/south-3/);
 assert.equal(assetPath('missing','preserved-save'),'/assets/missing/preserved-save.png');
});
test('New visual assets retain original AI source files and crop-only provenance',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../assets/manifest.json',import.meta.url),'utf8'));
 const sources=new Set();for(const entry of manifest.filter(e=>e.path.startsWith('assets/v3/'))){assert.equal(entry.operation,'crop-only');assert.ok(entry.cell>=0);assert.ok(entry.size.every(n=>n>0));sources.add(entry.source);}
 for(const source of sources)await access(new URL('../'+source,import.meta.url));
});
test('A save cannot inject an invalid player animation direction',async()=>{
 const {newGame,encodeSave,decodeSave}=await import('../src/engine.mjs');
 for(const direction of [null,'diagonal','../../elsewhere']){const state=newGame();state.player.direction=direction;assert.throws(()=>decodeSave(encodeSave(state)),/direction/);}
});
