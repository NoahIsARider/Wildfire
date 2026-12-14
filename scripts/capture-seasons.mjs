import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as engine from '../src/engine.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5248';await import('./serve.mjs');
const exe=process.env.PLAYWRIGHT_EXECUTABLE||'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(exe)?{executablePath:exe}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 let resume;
 const paused=new Promise(r=>resume=r);
 await page.route('**/assets/manifest.json',async r=>{await paused;await r.continue()});
 await page.goto('http://127.0.0.1:5248/',{waitUntil:'domcontentloaded'});
 await page.evaluate(async()=>{await document.querySelector('#loading img').decode();await document.fonts.ready;});
 const capture=async name=>{
  await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode()));document.querySelector('#toast').hidden=true});
  await page.screenshot({path:'documentation/screenshots/'+name+'.png'});
 };
 await capture('arrival');resume();
 await page.locator('#loading').waitFor({state:'hidden',timeout:15000});await enterHotel(page);
 await page.locator('[data-action="open:town"]').click({timeout:3000});
 await capture('town');
 await page.keyboard.press('Escape');
 for(const day of [1,60,165,245]){
  const s=engine.newGame();s.day=day;s.settings.motion=false;engine.setPlace(s,'garden');s.player=engine.safePlayer('garden',s.layouts,{x:19.5,y:16});
  await page.locator('#import-file').setInputFiles({name:'season.json',mimeType:'application/json',buffer:Buffer.from(engine.encodeSave(s))});
  await page.waitForFunction(d=>window.hotel.snapshot().day===d&&window.hotel.snapshot().place==='garden',day,{timeout:5000});
  const season=await page.evaluate(()=>window.hotel.snapshot().season);
  console.log(day,season);await page.evaluate(()=>document.activeElement.blur());await capture(day===1?'garden':'garden-'+season.toLowerCase());
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
process.exit(0);

