import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as engine from '../src/engine.mjs';
import {objectDef,canStand,findInteractionPath} from '../src/maps.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5224';await import('./serve.mjs');
const stage=process.argv.includes('--baseline')?'baseline':process.argv.includes('--final')?'final':'repaired';
const output=`review/interiors-${stage}`;await mkdir(output,{recursive:true});
const executable=process.env.PLAYWRIGHT_EXECUTABLE||'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),scenes=[],errors=[];
page.on('pageerror',error=>errors.push(error.message));
const places=['lobby','kitchen','dining',...Array.from({length:6},(_,i)=>'room'+i),'library'];
try{
 await page.goto('http://127.0.0.1:5224/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 for(const place of places){
  const state=engine.newGame();state.money=1000;state.inventory.timber=20;
  assert.equal(engine.renovate(state).ok,true,'Library is actually restored through its rule');
  state.place=place;state.minutes=950;state.settings.motion=false;state.player=engine.safePlayer(place,state.layouts,{x:18,y:13});
  await page.locator('#import-file').setInputFiles({name:'interior-review.json',mimeType:'application/json',buffer:Buffer.from(engine.encodeSave(state))});
  await page.waitForFunction(expected=>window.hotel.snapshot().place===expected,place);
  await page.waitForFunction(()=>[...document.images].every(image=>image.complete&&image.naturalWidth>0),{timeout:60000});
  await page.evaluate(()=>{document.querySelector('#toast').hidden=true;});
  const measurements=await page.evaluate(()=>({camera:window.hotel.camera,objects:[...document.querySelectorAll('#world [data-object]')].map(el=>({id:el.dataset.object,label:el.dataset.label,box:el.getBoundingClientRect().toJSON(),source:el.querySelector('img')?.getAttribute('src')})),player:document.querySelector('#player').getBoundingClientRect().toJSON(),scroll:[document.querySelector('#game').scrollLeft,document.querySelector('#game').scrollTop]}));
  assert.deepEqual(measurements.scroll,[0,0],place+' does not scroll the HUD');
  const interactions=state.layouts[place].filter(obj=>obj.action).map(obj=>({id:obj.id,reachable:!!findInteractionPath(place,state.layouts,state.player,obj.approach||{x:obj.x+objectDef(obj.type).w/2,y:obj.y+.3})}));
  assert.ok(interactions.every(obj=>obj.reachable),place+' authored interactions reachable');
  await page.screenshot({path:`${output}/${place}-1600.png`});
  await page.setViewportSize({width:900,height:600});await page.screenshot({path:`${output}/${place}-900.png`});await page.setViewportSize({width:1600,height:1000});
  scenes.push({place,...measurements,interactions,objects:state.layouts[place].map(obj=>({...obj,definition:objectDef(obj.type)}))});console.log('CAPTURE '+place);
 }
 assert.equal(errors.length,0,errors.join('\n'));await writeFile(`${output}/report.json`,JSON.stringify({stage,places,scenes,errors,scope:'All ten indoor maps (six guest rooms, lobby, kitchen, dining and actually restored library). The garden is the eleventh hotel-area map and was separately reviewed.'},null,2));
}catch(error){await page.screenshot({path:`${output}/FAILURE.png`});await writeFile(`${output}/report.json`,JSON.stringify({stage,scenes,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
