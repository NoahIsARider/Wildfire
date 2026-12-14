import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {enterHotel} from './review-common.mjs';
const previewOnly=process.argv.includes('--preview-only');
if(!previewOnly){process.env.PORT='5192';await import('./serve.mjs');}
await mkdir('review',{recursive:true});
const executable=process.env.PLAYWRIGHT_EXECUTABLE || 'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+JSON.stringify(m.location()));});
page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push('Request failed: '+r.url()+' '+r.failure()?.errorText);});
await page.goto(previewOnly?'http://127.0.0.1:5196/':'http://127.0.0.1:5192/',{waitUntil:'networkidle'});
await page.locator('#loading').waitFor({state:'hidden',timeout:30000});await enterHotel(page);
await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
await page.screenshot({path:'review/01-lobby.png'});
if(previewOnly){await page.screenshot({path:'review/final-preview.png'});console.log(JSON.stringify({previewReady:true,title:await page.title(),place:await page.evaluate(()=>window.hotel.snapshot().place),errors}));await browser.close();process.exit(errors.length?1:0);}
const report=[];
const snap=()=>page.evaluate(()=>window.hotel.snapshot());
const action=async value=>{
 const selector=`[data-action="${value}"]`;
 if(await page.locator('#modal-layer').isVisible()){
  const inside=page.locator('#dialog '+selector).filter({visible:true});
  if(await inside.count()){await inside.first().click({timeout:8000});return;}
  if(value.startsWith('open:')||value.startsWith('nav:')||value.startsWith('goto:'))await page.locator('#dialog-header .close').click();
 }
 if(!await page.locator(selector).filter({visible:true}).count()&&value==='open:catalog'){await action('open:inventory');await action('tab:furniture');await action('open:catalog');return;}
 if(!await page.locator(selector).filter({visible:true}).count()&&value==='open:help'){await action('open:settings');await action('open:help');return;}
 if(!await page.locator(selector).filter({visible:true}).count()&&value.startsWith('open:')){await page.locator(`[data-action="nav:${value.slice(5)}"]`).first().click({timeout:8000});return;}
 await page.locator(selector).filter({visible:true}).first().click({timeout:8000});
};
const shot=async name=>{await page.screenshot({path:`review/${name}.png`});};
const close=async()=>{if(await page.locator('#modal-layer').isVisible())await action('close');};
const check=(value,message)=>{assert.ok(value,message);report.push(message);console.log('PASS '+message);};
const waitPanel=title=>page.getByRole('heading',{name:title,exact:true}).waitFor({state:'visible',timeout:12000});
const worldClick=async(x,y)=>{const r=await page.locator('#game').boundingBox(),camera=await page.evaluate(()=>window.hotel.camera);return page.mouse.click(r.x+(x*50*camera.scale+camera.x)*r.width/1600,r.y+(y*50*camera.scale+camera.y)*r.height/1000);};
try{
 const hotbarElement=await page.locator('#inventory-bar .slot').first().elementHandle();await page.waitForTimeout(1300);check(await hotbarElement.evaluate(el=>el.isConnected),'Clock ticks preserve item nodes instead of flashing icons');
 const initial=await snap();await page.keyboard.down('d');await page.waitForTimeout(420);await page.keyboard.up('d');
 check((await snap()).player.x>initial.player.x+.7,'Keyboard movement changes the independent player position');
 await page.keyboard.press('Space');const paused=(await snap()).minutes;await page.waitForTimeout(1300);check((await snap()).minutes===paused,'Explicit pause stops simulation time');await page.keyboard.press('Space');
 await action('nav:lobby');const duringMenu=(await snap()).minutes;await page.waitForTimeout(1200);check((await snap()).minutes===duringMenu,'Reading and management interfaces pause the day');
 await action('guest:elias');await action('assign:0');await action('guest:ruth');await action('assign:2');check((await snap()).totalGuests===2,'Two travelers assigned different rooms through the real interface');
 await action('open:rooms');await action('repair:3');await action('clean:5');await shot('02-rooms');check(!(await snap()).rooms[3].repair,'Room repair spends resources and opens accommodation');
 await close();await action('nav:kitchen');await shot('03-kitchen');await action('open:recipes');await action('cook:soup');await action('cook:pie');check((await snap()).inventory.soup===3,'Cooking from real UI consumes ingredients and creates portions');await shot('04-cookbook');
 await close();await action('nav:dining');await action('open:serve');await action('serve:soup');await close();await shot('05-dining');check((await snap()).daily.served===1,'Meal service records a guest meal and income');
 await page.keyboard.press('b');await page.locator('[data-object="dtable1"]').click();await page.mouse.move(1075,625);await shot('06-furniture-preview');await worldClick(21.5,12.5);let moved=(await snap()).layouts.dining.find(o=>o.id==='dtable1');check(moved.x===20&&moved.y===12.5,'A table moves independently on the tile map');
 await action('arrange-done');await page.reload({waitUntil:'networkidle'});await page.locator('#loading').waitFor({state:'hidden'});moved=(await snap()).layouts.dining.find(o=>o.id==='dtable1');check(moved.x===20&&moved.y===12.5,'Furniture coordinates survive a real browser reload');
 await action('nav:lobby');await action('open:animals');await action('pet:bear');await action('pet:dog');await close();check((await snap()).daily.bear&&(await snap()).dogFollowing,'Bear care and following dog function independently');
 await action('nav:garden');await page.locator('[data-person="theo"]').click();await waitPanel('Theo Chen');await action('talk:theo:0');await action('platform');await close();await shot('07-garden');check((await snap()).flags.railwayOpen,'Theo conversation and resource repair open the railway route');
 await action('open:settings');await action('open:sleep');await action('sleep');check((await snap()).day===2&&(await snap()).flags.invitation,'An overnight guest departure delivers the mountain invitation');
 await action('open:letters');await action('letter:invitation');await shot('08-letter');await action('open:atlas');await action('coat');await shot('09-atlas');await action('travel:mountains');check((await snap()).place==='mountains','Atlas travel pays fare and transfers to a modular winter map');await shot('10-mountains');
 await page.locator('[data-person="agnes"]').click();await waitPanel('Agnes Vale');await action('talk:agnes:0');check((await snap()).flags.mountainRecipe&&(await snap()).inventory.photo===1,'Agnes gives an original recipe, ingredients and a furniture photograph');await shot('11-agnes');await close();
 await page.locator('[data-object="mountplant"]').click();await page.waitForFunction(()=>window.hotel.snapshot().daily.gathered.includes('mountains:alpine'),{timeout:12000});
 await action('open:atlas');await action('return');check((await snap()).place==='lobby','Returning home preserves discoveries');
 await action('open:inventory');await action('tab:keepsakes');await action('place:photo');await page.mouse.move(1115,290);await worldClick(22.3,5.8);check((await snap()).flags.photoDisplayed,'The journey photograph becomes an independently placed hotel object');await action('arrange-done');await shot('12-photo-home');
 await action('open:settings');await action('open:sleep');await action('sleep');await close();await action('nav:rooms');await action('clean:0');await close();await action('nav:lobby');await action('guest:elias');await action('assign:0');check((await snap()).chapterComplete,'Returning Elias completes the full hospitality–journey–memory chapter');await shot('13-returning-guest');await close();
 await action('open:atlas');await action('travel:railway');await shot('14-railway');await page.locator('[data-person="ben"]').click();await waitPanel('Ben Holloway');await action('talk:ben:0');await close();
 await page.locator('[data-object="railbridge"]').click();await page.waitForFunction(()=>window.hotel.snapshot().flags.bridge,{timeout:15000});check((await snap()).flags.forestRecipe&&(await snap()).furnitureStock.chair===1,'Repairing the railway bridge unlocks regional cooking and real cedar furniture');
 check(await page.evaluate(async()=>{const {canStand}=await import('/src/maps.mjs');const s=window.hotel.snapshot();return canStand('railway',s.layouts,23,12.4);}), 'Repaired bridge actually changes world walkability');
 await action('open:atlas');await action('return');await action('open:inventory');await action('tab:furniture');await action('place:chair');await worldClick(25.9,14.5);await action('arrange-done');check((await snap()).layouts.lobby.some(o=>o.type==='chair'),'A railway reward can be brought home and furnished');
 await action('open:settings');await action('export');await shot('15-settings');await close();
 // Inspect all collection, guidance and character views for runtime or content errors.
 for(const dest of ['journal','people','catalog','help']){await action('open:'+dest);await shot('16-'+dest);await close();}
 const beforeImport=await snap();await page.locator('#import-file').setInputFiles({name:'bad-save.json',mimeType:'application/json',buffer:Buffer.from('{"format":"a-hotel-for-strangers","state":{"version":1}}')});await page.waitForTimeout(200);check((await snap()).totalGuests===beforeImport.totalGuests,'Malformed save import preserves current progress');
 const exported=await page.evaluate(async()=>{const {encodeSave}=await import('/src/engine.mjs');return encodeSave(window.hotel.snapshot());});
 await page.locator('#import-file').setInputFiles({name:'valid-save.json',mimeType:'application/json',buffer:Buffer.from(exported)});await page.waitForTimeout(200);check((await snap()).chapterComplete,'Validated save import preserves completed narrative progress');
 await page.setViewportSize({width:1280,height:720});await shot('17-1280x720');check(await page.evaluate(()=>document.querySelector('#game').getBoundingClientRect().width<=innerWidth),'Game fits a 1280×720 desktop without page scrolling');
 await page.setViewportSize({width:900,height:600});await action('open:help');await shot('18-900x600-guide');await close();
 await page.setViewportSize({width:1600,height:1000});
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>window.hotel.artCacheReady,{timeout:60000});
 await page.context().setOffline(true);await page.reload({waitUntil:'networkidle'});await page.locator('#loading').waitFor({state:'hidden'});check((await snap()).chapterComplete,'After caching, the complete game reloads offline with progress intact');await page.context().setOffline(false);
 const missing=await page.evaluate(()=>[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src));check(!missing.length,'No missing image assets after full playthrough');
 check(!errors.length,'Full browser playthrough produced no runtime or console errors');
 await writeFile('review/browser-report.json',JSON.stringify({passed:report.length,checks:report,state:await snap(),errors},null,2));
}catch(error){await shot('FAILURE');await writeFile('review/browser-report.json',JSON.stringify({passed:report.length,checks:report,error:String(error),state:await snap(),errors},null,2));throw error;}
console.log(JSON.stringify({title:await page.title(),checks:report.length,errors}));
await writeFile('review/browser-errors.json',JSON.stringify(errors,null,2));
await browser.close();process.exit(errors.length?1:0);
