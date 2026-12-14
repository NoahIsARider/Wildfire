import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import * as engine from '../src/engine.mjs';
import {groundPlan} from '../src/ground.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5202';await import('./serve.mjs');
const output=process.env.GROUND_REVIEW_DIR||'review/ground-v4';
await mkdir(output,{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),scenes=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
try{
 await page.goto('http://127.0.0.1:5202/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 for(const place of ['university','caribbean','mountains','railway','garden']){
  const state=engine.newGame();state.place=place;state.player=engine.safePlayer(place,state.layouts,{x:19,y:16});state.settings.motion=false;state.minutes=950;
  await page.locator('#import-file').setInputFiles({name:'ground-review.json',mimeType:'application/json',buffer:Buffer.from(engine.encodeSave(state))});
  await page.waitForFunction(p=>window.hotel.snapshot().place===p,place);
  await page.evaluate(async()=>{
   await Promise.all([...document.images].map(i=>i.decode()));
   const urls=new Set([...document.querySelectorAll('#world .surface,#world .ground-water,#world .ground-bank')].map(el=>getComputedStyle(el).backgroundImage.match(/url\("?([^"\)]+)/)?.[1]).filter(Boolean));
   await Promise.all([...urls].map(async src=>{const image=new Image();image.src=src;await image.decode();}));
   document.querySelector('#toast').hidden=true;
  });
  const plan=groundPlan(place,state.layouts),checks=await page.evaluate(()=>({material:document.querySelector('[data-ground-material]')?.dataset.groundMaterial,patches:document.querySelectorAll('.ground-decal').length,water:document.querySelectorAll('.ground-water').length,oldMicroTiles:document.querySelectorAll('img.ground-tile').length,scroll:[document.querySelector('#game').scrollLeft,document.querySelector('#game').scrollTop],camera:window.hotel.camera}));
  assert.equal(checks.material,plan.profile.material);assert.equal(checks.oldMicroTiles,0);assert.ok(checks.patches>0);assert.deepEqual(checks.scroll,[0,0]);
  await page.setViewportSize({width:1600,height:1000});await page.screenshot({path:`${output}/${place}-1600.png`});
  await page.setViewportSize({width:900,height:600});await page.screenshot({path:`${output}/${place}-900.png`});
  assert.ok(await page.locator('[data-action="open:settings"]').isVisible());
  scenes.push({place,...checks,pathTargets:plan.paths.map(p=>p.id),source:'Actual game renderer, original AI rasters, no screenshot mockup.'});console.log('PASS new ground '+place);
 }
 assert.deepEqual(errors,[]);
 await writeFile(`${output}/report.json`,JSON.stringify({scenes,errors,limitation:'Functional/render checks; independent visual judgement remains required.'},null,2));
}catch(e){await page.screenshot({path:`${output}/FAILURE.png`});await writeFile(`${output}/report.json`,JSON.stringify({scenes,errors,failure:String(e)},null,2));throw e;}
finally{await browser.close();}
process.exit(0);
