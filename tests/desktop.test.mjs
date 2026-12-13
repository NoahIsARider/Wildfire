import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,readdir,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {SaveStore,MAX_SAVE_BYTES,DESKTOP_ENTRY,isTrustedRendererURL,isAllowedExternalURL,resolveAssetPath} from '../electron/save-store.mjs';
import {newGame,encodeSave,decodeSave} from '../src/engine.mjs';

const sample=day=>JSON.stringify({format:'test',day});
const validate=raw=>{const v=JSON.parse(raw);if(v.format!=='test'||!Number.isInteger(v.day))throw new Error('Invalid test save');};
async function withStore(task,validator=validate){
 const directory=await mkdtemp(path.join(os.tmpdir(),'wildfire-save-'));
 try{await task(new SaveStore({directory,validate:validator}),directory);}finally{
  const resolved=path.resolve(directory);
  assert.equal(path.dirname(resolved),path.resolve(os.tmpdir()));assert.ok(path.basename(resolved).startsWith('wildfire-save-'));
  await rm(resolved,{recursive:true,force:true});
 }
}
test('Desktop save store starts empty without inventing saved progress',async()=>withStore(async store=>{assert.deepEqual(await store.read(),{ok:true,raw:null,source:'none',recovered:false});}));
test('Desktop writes a validated primary and preserves the previous valid save as backup',async()=>withStore(async(store,directory)=>{
 await store.write(sample(1));await store.write(sample(2));assert.equal(await readFile(store.primary,'utf8'),sample(2));assert.equal(await readFile(store.backup,'utf8'),sample(1));assert.deepEqual((await readdir(directory)).sort(),['hotel.backup.json','hotel.json']);
}));
test('Malformed and oversized saves cannot replace existing progress',async()=>withStore(async store=>{
 await store.write(sample(2));for(const raw of ['broken','{}',null,{day:3},'x'.repeat(MAX_SAVE_BYTES+1)])await assert.rejects(store.write(raw));assert.equal((await store.read()).raw,sample(2));
}));
test('Size limit counts UTF-8 bytes rather than JavaScript characters',async()=>withStore(async store=>{
 const raw=JSON.stringify({format:'test',day:1,note:'\u00e9'.repeat(1_600_000)});assert.ok(raw.length<MAX_SAVE_BYTES);await assert.rejects(store.write(raw));assert.equal((await store.read()).source,'none');
}));
test('A damaged primary recovers the backup without silently deleting either file',async()=>withStore(async store=>{
 await store.write(sample(1));await store.write(sample(2));await writeFile(store.primary,'damaged');const recovered=await store.read();assert.equal(recovered.raw,sample(1));assert.equal(recovered.recovered,true);assert.equal(await readFile(store.primary,'utf8'),'damaged');
 await store.write(sample(3));assert.equal(await readFile(store.backup,'utf8'),sample(1));assert.equal((await store.read()).raw,sample(3));
}));
test('Unreadable save content reports failure rather than claiming a new game',async()=>withStore(async store=>{
 await writeFile(store.primary,'bad');await writeFile(store.backup,'also bad');const result=await store.read();assert.equal(result.ok,false);assert.equal(result.source,'unreadable');assert.ok(result.error);assert.equal(await readFile(store.primary,'utf8'),'bad');
}));
test('Concurrent saves are serialized and flushing completes the final write',async()=>withStore(async store=>{
 await Promise.all(Array.from({length:12},(_,i)=>store.write(sample(i))));await store.flush();assert.equal((await store.read()).raw,sample(11));assert.equal(await readFile(store.backup,'utf8'),sample(10));
}));
test('A failed validation does not poison later saves in the write queue',async()=>withStore(async store=>{
 const bad=store.write('invalid'),good=store.write(sample(9));await assert.rejects(bad);await good;assert.equal((await store.read()).raw,sample(9));
}));
test('Production engine validation round-trips a real hotel save through desktop persistence',async()=>withStore(async store=>{
 const state=newGame();state.money=321;await store.write(encodeSave(state));const restored=decodeSave((await store.read()).raw);assert.equal(restored.money,321);assert.deepEqual(restored.layouts,state.layouts);
 await assert.rejects(store.write(JSON.stringify({format:'a-hotel-for-strangers',state:{version:1}})));assert.equal(decodeSave((await store.read()).raw).money,321);
},decodeSave));
test('Save operations cannot choose arbitrary paths through their payload',async()=>withStore(async(store,directory)=>{
 await store.write(JSON.stringify({format:'test',day:1,path:'../../outside.json'}));assert.deepEqual(await readdir(directory),['hotel.json']);
}));
test('Renderer trust requires the exact custom host and entry document',()=>{
 assert.ok(isTrustedRendererURL(DESKTOP_ENTRY));assert.ok(isTrustedRendererURL(DESKTOP_ENTRY+'#journal'));assert.ok(isTrustedRendererURL('hotel://app/'));
 for(const url of ['https://app/index.html','hotel://app.evil/index.html','hotel://app:80/index.html','hotel://user:pass@app/index.html','hotel://app/other.html','file:///index.html','javascript:alert(1)','invalid'])assert.equal(isTrustedRendererURL(url),false,url);
});
test('Only well-formed HTTPS URLs can leave the app in an external browser',()=>{
 assert.ok(isAllowedExternalURL('https://www.penguinrandomhouse.com/books/'));
 for(const url of ['http://example.com','file:///C:/secret','javascript:alert(1)','hotel://app/','https://user:password@example.com','bad',null])assert.equal(isAllowedExternalURL(url),false);
});
test('Bundled resource resolution rejects traversal, wrong hosts and arbitrary executable files',()=>{
 const root=path.resolve('dist');assert.equal(resolveAssetPath('hotel://app/assets/items/tea.png',root),path.join(root,'assets','items','tea.png'));assert.equal(resolveAssetPath('hotel://app/',root),path.join(root,'index.html'));
 for(const url of ['hotel://app/../secret.json','hotel://app/%2e%2e/secret.json','hotel://app/%5c..%5csecret.json','hotel://app/%00.png','hotel://app/evil.exe','hotel://app:9/index.html','hotel://else/index.html','https://app/index.html','hotel://app/%zz'])assert.throws(()=>resolveAssetPath(url,root),undefined,url);
});

test('Local handwriting fonts resolve inside the same fixed desktop resource root',()=>{
 const root=path.resolve('dist');
 assert.equal(resolveAssetPath('hotel://app/assets/fonts/Kalam-Regular.ttf',root),path.join(root,'assets','fonts','Kalam-Regular.ttf'));
 assert.throws(()=>resolveAssetPath('hotel://app/assets/fonts/%2e%2e/%2e%2e/%2e%2e/private.ttf',root));
});
