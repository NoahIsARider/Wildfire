import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
process.env.PORT='5195';await import('./serve.mjs');
await mkdir('review/scene',{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000},hasTouch:true});
const errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));
const check=(condition,label)=>{assert.ok(condition,label);checks.push(label);console.log('PASS '+label);};
const actors=()=>page.evaluate(()=>window.hotel.actors());
try{
 await page.goto('http://127.0.0.1:5195/',{waitUntil:'networkidle'});await page.locator('#loading').waitFor({state:'hidden'});
 const start=await actors(),bear=await page.locator('.bear img').getAttribute('src');
 await page.waitForFunction(initial=>window.hotel.actors().npcs.some(a=>initial.npcs.some(b=>b.id===a.id&&Math.hypot(a.x-b.x,a.y-b.y)>.25)),start,{timeout:15000});
 check(true,'NPCs change their own position without player input');
 check((await page.locator('.bear img').getAttribute('src'))!==bear,'Sleeping bear uses authored breathing frames');
 const dogStart=(await actors()).dog;await page.waitForFunction(old=>{const dog=window.hotel.actors().dog;return dog&&Math.hypot(dog.x-old.x,dog.y-old.y)>.25;},dogStart,{timeout:15000});check(true,'Unaccompanied dog moves independently');
 const urls=await page.locator('#player img,#dog img,.bear img,[data-person="clara"] img').evaluateAll(images=>images.map(i=>i.getAttribute('src')));check(urls.every(url=>url.startsWith('/assets/v3/actors/')),'Keeper, clerk, dog and bear use separate approved-direction actor rasters');
 await page.screenshot({path:'review/scene/01-living-lobby.png'});
 await page.keyboard.press('Space');const paused=await actors(),pausedBear=await page.locator('.bear img').getAttribute('src');await page.waitForTimeout(900);check(JSON.stringify(await actors())===JSON.stringify(paused),'Explicit pause freezes actor simulation');check(await page.locator('.bear img').getAttribute('src')===pausedBear,'Explicit pause freezes the bear animation');await page.keyboard.press('Space');
 // Force a known distant target through a validated import, not a mutable debug API.
 const fixture=await page.evaluate(async()=>{const e=await import('/src/engine.mjs');const s=e.newGame();s.player={x:18,y:15.5,direction:'north'};return e.encodeSave(s);});
 await page.locator('#import-file').setInputFiles({name:'scene-review.json',mimeType:'application/json',buffer:Buffer.from(fixture)});
 await page.locator('[data-person="clara"]').click();await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.waitForTimeout(700);
 check(await page.evaluate(()=>window.hotel.mode.panel===null),'Switching focus cancels a distant conversation instead of opening it remotely');
 check(!(await actors()).npcs.find(a=>a.id==='clara').reserved,'Switching focus releases the conversation target');
 await page.locator('[data-person="clara"]').click();
 await page.locator('#touch-controls [data-dir="south"]').tap();
 await page.waitForTimeout(700);check(await page.evaluate(()=>window.hotel.mode.panel===null),'Manual touch movement cancels the old approach callback');check(!(await actors()).npcs.find(a=>a.id==='clara').reserved,'Manual touch movement releases the old target');
 await page.keyboard.press('b');await page.locator('[data-object="stairs"]').scrollIntoViewIfNeeded();
 check(await page.evaluate(()=>{const el=document.querySelector('#game');return el.scrollLeft===0&&el.scrollTop===0;}),'Focusing a scene object cannot scroll the camera or floating HUD');await page.locator('[data-action="arrange-done"]').click();
 await page.locator('[data-action="open:settings"]').click();await page.locator('#motion-setting').uncheck();await page.locator('#dialog-header .close').click();const still=await actors(),stillBear=await page.locator('.bear img').getAttribute('src');await page.waitForTimeout(800);check(JSON.stringify(await actors())===JSON.stringify(still),'Reduced motion stops ambient wandering and frame cycling');check(await page.locator('.bear img').getAttribute('src')===stillBear,'Reduced motion keeps the sleeping bear still');
 for(const viewport of [{width:1280,height:720},{width:900,height:600}]){await page.setViewportSize(viewport);await page.screenshot({path:`review/scene/${viewport.width}x${viewport.height}.png`});await page.locator('[data-action="open:settings"]').click();check(await page.locator('#dialog').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}),'Settings remain in the viewport at '+viewport.width);await page.locator('#dialog-header .close').click();}
 check(errors.length===0,'No browser runtime errors in scene and interruption regression');
 await writeFile('review/scene/report.json',JSON.stringify({checks,errors},null,2));
}catch(error){await page.screenshot({path:'review/scene/FAILURE.png'});await writeFile('review/scene/report.json',JSON.stringify({checks,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
