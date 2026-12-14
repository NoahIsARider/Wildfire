import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {newGame,safePlayer,encodeSave} from '../src/engine.mjs';
import {baseLayouts} from '../src/maps.mjs';
import {winterScenery,snowyVegetationPlaces} from '../src/scene-composition.mjs';
import {regionById} from '../src/literary-world.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5210';await import('./serve.mjs');
const directory='review/winter-clusters';await mkdir(directory,{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),scenes=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:5210/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 for(const place of snowyVegetationPlaces){
  const state=newGame();state.place=place;state.player=safePlayer(place,state.layouts);state.minutes=950;state.settings.motion=false;
  await page.locator('#import-file').setInputFiles({name:'snow-cluster-review.json',mimeType:'application/json',buffer:Buffer.from(encodeSave(state))});
  await page.waitForFunction(p=>hotel.snapshot().place===p,place);
  await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));document.querySelector('#toast').hidden=true;});
  assert.equal(await page.locator('#world .scenery[data-object^="winter-"]').count(),winterScenery(place).length);
  for(const viewport of [{width:1600,height:1000},{width:900,height:600}]){
   await page.setViewportSize(viewport);
   await page.screenshot({path:`${directory}/${place}-${viewport.width}.png`});
   await page.locator(`[data-person="${regionById[place].characterId}"]`).click({trial:true});
   assert.ok(await page.locator('[data-action="open:settings"]').isVisible());
  }
  await page.setViewportSize({width:1600,height:1000});
  const source=baseLayouts[place].find(obj=>obj.action==='literary-evidence');
  await page.locator(`[data-object="${source.id}"]`).click();await page.waitForFunction(()=>hotel.mode.panel==='evidence',null,{timeout:15000});
  await page.locator('[data-action="lit-evidence:0"]').click();
  assert.ok(await page.evaluate(p=>hotel.snapshot().literary.progress[p].read.includes(0),place),'A real approach and source action succeeds through the new tree composition');
  await page.locator('#dialog-header .close').click();
  scenes.push({place,trees:winterScenery(place).length,clumps:new Set(winterScenery(place).map(t=>t.clump)).size,actualSourceApproach:true,viewports:[1600,900]});
  console.log('PASS winter tree composition, visible host and real evidence approach: '+place);
 }
 assert.deepEqual(errors,[]);await writeFile(`${directory}/report.json`,JSON.stringify({scenes,errors,method:'Real game images, actual source approach/action and unmodified raster tree sprites at proportional scales.'},null,2));
}catch(error){await page.screenshot({path:`${directory}/FAILURE.png`});await writeFile(`${directory}/report.json`,JSON.stringify({scenes,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
