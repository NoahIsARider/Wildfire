import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';


process.env.PORT='5260';await import('./serve.mjs');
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
 await page.goto('http://127.0.0.1:5260/',{waitUntil:'domcontentloaded'});
 await page.locator('#opening').waitFor({timeout:20000});
 page.setDefaultTimeout(5000);
 const click=a=>page.locator('[data-action="'+a+'"]:visible').last().click();
 await click('opening-winter');await snap('winter-poster');await click('winter-enter');
 const escape=()=>page.keyboard.press('Escape');
 const sleep=async()=>{await escape();await click('open:settings');await click('open:sleep');await click('sleep');await escape();await click('open:winter')};
 await click('open:catalog');await snap('winter-furniture');
 await escape();await click('open:winter');await click('open:recipes');await snap('winter-recipes');
 await escape();await click('open:winter');
 for(let i=0;i<10;i++){
  console.log('Chapter',i+1);
  const host=page.locator('[data-action^="winter:host:"]').first();
  const id=(await host.getAttribute('data-action')).split(':')[2];await host.click();
  await click('winter:scene');
  await snap('winter-'+(i+1));
  for(const j of [0,1,2]){
   await click('winter:inspect:'+j);
   if(j<2)await click('winter:scene');
  }
  await click('winter:choose:'+(i%2));
  await escape();await click('nav:rooms');await click('clean:'+id);
  await sleep();
  if(i===0){
   await page.reload();await page.locator('#opening').waitFor({timeout:25000});
   await click('opening-begin');await click('open:winter');
   assert.equal(await page.evaluate(()=>window.hotel.snapshot().winter.chapters.length),1);
  }
  await click('winter:read:'+i);
  assert.ok((await page.locator('#dialog-body').innerText()).includes('Night mail'));
  await click('winter:desk');
 }
 await click('winter:pairs');
 for(let i=0;i<5;i++){await click('winter:pair:'+i);await click('winter:match:'+(5+i));}
 assert.ok((await page.locator('#dialog-body').innerText()).includes('The eleventh beginning'));
 await snap('winter-pairs');await click('winter:desk');
 await click('winter:bind');await click('winter:end:2');await sleep();
 await click('winter:bind');assert.ok((await page.locator('#dialog-body').innerText()).includes('Morning post'));
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
process.exit(0)
