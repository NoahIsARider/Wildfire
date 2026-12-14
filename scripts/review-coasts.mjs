import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {newGame,encodeSave,safePlayer} from '../src/engine.mjs';
import {baseLayouts,canStand} from '../src/maps.mjs';
import {shoreX} from '../src/tide.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5211';await import('./serve.mjs');
const directory='review/natural-coasts';await mkdir(directory,{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),scenes=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
const originalHash=createHash('sha256').update(await readFile('assets/v3/ground-shores-v4/tide.png')).digest('hex');
try{
 await page.goto('http://127.0.0.1:5211/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 for(const region of allLiteraryRegions.filter(r=>r.coast&&!r.urban)){
  const state=newGame();state.place=region.id;state.settings.motion=false;state.minutes=970;
  const entry={x:shoreX(14.5)-.9,y:14.5};assert.ok(canStand(region.id,state.layouts,entry.x,entry.y));state.player={...entry,direction:'east'};
  await page.locator('#import-file').setInputFiles({name:'natural-coast.json',mimeType:'application/json',buffer:Buffer.from(encodeSave(state))});
  await page.waitForFunction(id=>hotel.snapshot().place===id,region.id);
  await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));document.querySelector('#toast').hidden=true;});
  const surface=await page.locator('.ground-water-field').evaluate(async el=>{
   const background=getComputedStyle(el).backgroundImage,urls=[...background.matchAll(/url\("?([^"\)]+)/g)].map(m=>m[1]);
   const bytes=await fetch(urls[0]).then(r=>r.arrayBuffer()),hash=await crypto.subtle.digest('SHA-256',bytes);
   return {urls,hash:[...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,'0')).join('')};
  });
  assert.ok(surface.urls.every(url=>url.startsWith('blob:')));assert.equal(surface.hash,originalHash,'The first-visit shoreline uses the real unchanged tide raster');
  const samples=[];await page.keyboard.down('d');
  for(let i=0;i<12;i++){await page.waitForTimeout(80);samples.push(await page.evaluate(()=>hotel.snapshot().player));}
  await page.keyboard.up('d');
  for(const position of samples)assert.ok(position.x<shoreX(position.y)-.12+1e-6,'Actual held movement never crosses the illustrated sea boundary');
  const end=samples.at(-1);assert.ok(end.x-entry.x>.4);assert.ok(shoreX(end.y)-end.x<.31,'The sea, rather than an unrelated inland obstacle, stops the keeper');
  for(const viewport of [{width:1600,height:1000},{width:900,height:600}]){
   await page.setViewportSize(viewport);await page.screenshot({path:`${directory}/${region.id}-${viewport.width}.png`});
   await page.locator(`[data-person="${region.characterId}"]`).click({trial:true});
  }
  await page.setViewportSize({width:1600,height:1000});
  const source=baseLayouts[region.id].find(obj=>obj.action==='literary-evidence');
  await page.locator(`[data-object="${source.id}"]`).click();await page.waitForFunction(()=>hotel.mode.panel==='evidence',null,{timeout:15000});
  await page.locator('[data-action="lit-evidence:0"]').click();
  assert.ok(await page.evaluate(id=>hotel.snapshot().literary.progress[id].read.includes(0),region.id));await page.locator('#dialog-header .close').click();
  const current=await page.evaluate(()=>hotel.snapshot());assert.ok(canStand(region.id,current.layouts,current.player.x,current.player.y));
  scenes.push({place:region.id,samples,shoreClearance:shoreX(end.y)-end.x,originalTideSha256:surface.hash,actualSourceApproach:true,viewports:[1600,900]});
  console.log('PASS curved coast rendering, held movement stop and actual source approach: '+region.id);
 }
 assert.deepEqual(errors,[]);await writeFile(`${directory}/report.json`,JSON.stringify({scenes,errors},null,2));
}catch(error){await page.screenshot({path:`${directory}/FAILURE.png`});await writeFile(`${directory}/report.json`,JSON.stringify({scenes,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
