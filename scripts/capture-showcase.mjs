import {regionById} from '../src/literary-world.mjs';
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import * as engine from '../src/engine.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5203';await import('./serve.mjs');
const destination='documentation/screenshots';await mkdir(destination,{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[],screens=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:5203/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 for(const place of ['lobby','kitchen','dining','garden','university','caribbean','mountains','railway','maine','island']){
  const state=engine.newGame();state.place=place;state.player=engine.safePlayer(place,state.layouts,place==='lobby'?{x:18,y:13.5}:{x:20,y:15.5});state.settings.motion=false;state.minutes=970;
  if(['caribbean','maine','island'].includes(place))state.player=engine.safePlayer(place,state.layouts,{x:23,y:15.5});
  await page.locator('#import-file').setInputFiles({name:'showcase-development-save.json',mimeType:'application/json',buffer:Buffer.from(engine.encodeSave(state))});
  await page.waitForFunction(p=>window.hotel.snapshot().place===p,place);
  const label=await page.locator('#location-tag strong').innerText();
  const expected=regionById[place]?.zh||{garden:'The Garden',kitchen:'Mabel’s Kitchen',lobby:'The Front Desk',dining:'The Dining Hall'}[place];
  if(label!==expected)throw Error(place+' rendered as '+label);
  await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));document.querySelector('#toast').hidden=true;});
  await page.screenshot({path:`${destination}/${place}.png`});screens.push({place,path:`${destination}/${place}.png`,capture:'Actual renderer; development save, no mockup or image editing.'});
 }
 const walk=engine.newGame();walk.settings.motion=false;
 engine.pet(walk,'dog');engine.setPlace(walk,'garden');
 await page.locator('#import-file').setInputFiles({name:'walk.json',mimeType:'application/json',buffer:Buffer.from(engine.encodeSave(walk))});
 await page.locator('#scene-actions [data-action="open:animals"]').click({timeout:5000});
 await page.locator('[data-action="walk-story:0"]').waitFor({timeout:5000});
 await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));document.querySelector('#toast').hidden=true;});
 await page.screenshot({path:destination+'/room-zero.png'});
 screens.push({place:'garden',path:destination+'/room-zero.png',capture:'First walk with Sorrow, opened through the scene action.'});
 await page.locator('[data-action="walk-story:0"]').click();
 await page.waitForFunction(()=>window.hotel.snapshot().sorrowWalk?.length===1,null,{timeout:3000});
 if(errors.length)throw new Error(errors.join('\n'));
 await writeFile(`${destination}/capture-record.json`,JSON.stringify({date:'2026-12-13',viewport:{width:1600,height:1000},screens,errors},null,2));
}finally{await browser.close();}
process.exit(0);
