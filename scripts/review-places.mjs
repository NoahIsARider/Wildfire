import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {tales} from '../src/bonfire.mjs';

process.env.PORT='5265';await import('./serve.mjs');
const exe=process.env.PLAYWRIGHT_EXECUTABLE||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(exe)?{executablePath:exe}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(console.error(e)||e.message));
const dir='documentation/screenshots/';
const snap=async n=>{await page.evaluate(async()=>{await document.fonts.ready;
 const dialog=document.querySelector('#dialog');
 if(dialog.offsetWidth){
  const url=getComputedStyle(dialog).backgroundImage.match(/url\("([^"]+)"\)/);
  if(url){const bg=new Image();bg.src=url[1];await bg.decode();}
 }
 await Promise.all([...document.images].filter(i=>i.offsetWidth).map(async i=>{const src=i.src;try{await i.decode()}catch(e){if(i.isConnected&&i.src===src)throw Error(src)}}))});await page.screenshot({path:dir+n+'.png'})};
try{
 await page.goto('http://127.0.0.1:5265/',{waitUntil:'domcontentloaded'});
 await page.locator('#opening').waitFor({timeout:20000});
 page.setDefaultTimeout(5000);
 const click=a=>page.locator('[data-action="'+a+'"]:visible').last().click();
 await page.keyboard.press('Enter');
 const esc=()=>page.keyboard.press('Escape');
 await page.locator('[data-action="nav:lobby"]').hover();await snap('desk-tip');
 for(const id of ['lounge','conservatory','bookshop','quay']){
  await click('open:venues');
  if(['lounge','conservatory'].includes(id))await click('wing:'+id);
  await click('goto:'+id);
  assert.equal(await page.evaluate(()=>hotel.snapshot().place),id);
  await page.waitForTimeout(650);await snap('venue-'+id);
 }
 await click('open:venues');await click('visitroom:0');await click('open:decor');
 assert.equal(await page.locator('[data-action^="finish:wall:"],[data-action^="finish:painting:"]').count(),0);
 await click('finish:floor:floor1');
 await snap('designs');await esc();await snap('guest-suite');
 await page.reload();await page.locator('#opening').waitFor({timeout:25000});await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>hotel.snapshot().decor.rooms.room0.floor),'floor1');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
process.exit(0)
