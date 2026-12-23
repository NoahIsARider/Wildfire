import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {tales} from '../src/bonfire.mjs';

process.env.PORT='5255';await import('./serve.mjs');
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
 await page.goto('http://127.0.0.1:5255/',{waitUntil:'domcontentloaded'});
 await page.locator('#opening').waitFor({timeout:20000});
 page.setDefaultTimeout(5000);
 const click=a=>page.locator('[data-action="'+a+'"]:visible').last().click();
 const checkColumns=async count=>{
  const columns=await page.locator('.opening-menu .menu-line').evaluateAll(nodes=>nodes.map(n=>[...n.children].filter(b=>b.offsetWidth).map(b=>b.getBoundingClientRect().toJSON())));
  assert.deepEqual(columns.map(c=>c.length),[count,3]);
  assert.ok(columns[0][0].right<columns[1][0].left);
  for(const col of columns)for(let i=1;i<col.length;i++)assert.ok(col[i].top>col[i-1].bottom&&col[i].bottom<=1000);
 };
 await checkColumns(2);await snap('opening-buttons');
 await click('opening-fire'); await snap('bonfire-poster');await click('fire-back');
 await page.locator('[data-action="opening-settings"]').click();
 await snap('settings-now');
 await page.keyboard.press('Escape');await click('opening-new');await click('newgame');
 await click('open:plates');
 for(const id of ['island','railway','venice','maine'])await playPlate(id);
 await page.keyboard.press('Escape');
 await page.locator('[data-action="open:town"]').click({timeout:4000});await snap('town');
 await page.keyboard.press('Escape');
 await page.locator('[data-action="nav:kitchen"]').click({timeout:4000});await snap('kitchen');
 await page.reload();await page.locator('#opening').waitFor({timeout:25000});await checkColumns(3);await snap('opening-return');
 await click('opening-fire');await click('fire-enter');
 await page.keyboard.press('Escape');await click('nav:lobby');await click('open:bonfire');
 await snap('bonfire-stories');
 await click('open:plates');await snap('illustrated-journeys');
 for(const id of ['solitude','odyssey','life','stoner','mountain','androids','catch22'])await playPlate(id);
 async function playPlate(id){
  await click('excursion:'+id);await snap(['solitude','odyssey'].includes(id)?'bonfire-'+id:'plate-'+id);
  await click('field:intro');await click('open:outing');
  for(const i of [0,1,2]){
   await click('field:'+i);if(i<2)await click('open:outing');
  }
  await click('field-end:0');assert.equal(await page.evaluate(id=>window.hotel.snapshot().outings[id].choice,id),0);
  if(['solitude','odyssey'].includes(id))await snap('keepsake-'+id);
  await click('open:plates');
 }
 await page.keyboard.press('Escape');await click('open:bonfire');await click('fire-book:odyssey');
 for(const i of [0,1,2])await click('fire-read:'+i);
 await click('fire-choose:0');
 assert.equal(await page.locator('text=A letter will arrive tomorrow.').count(),1);
 await page.keyboard.press('Escape');await click('nav:kitchen');await click('open:recipes');await snap('bonfire-kitchen');
 await page.keyboard.press('Escape');await click('nav:lobby');await click('open:settings');await click('open:sleep');await click('sleep');
 await page.reload();await page.locator('#opening').waitFor({timeout:25000});
 await click('opening-begin');await click('open:bonfire');await click('fire-book:odyssey');
 assert.equal(await page.locator('.first-letter').textContent(),tales[0].choices[0].letter);
 await click('fire-go:garden');
 await page.locator('#visit-room').scrollIntoViewIfNeeded();
 await click('fire-visit:0');
 await page.getByText('Return tomorrow for the morning post.').waitFor();
 await snap('bonfire-visit');
 await click('paper');
 await page.evaluate(async()=>{
  const bg=getComputedStyle(document.querySelector('#dialog')).backgroundImage;
  const paper=new Image();paper.src=bg.split('"')[1];await paper.decode();
  if(paper.naturalWidth<1200)throw Error('Low resolution paper');
 });
 await snap('bonfire-clipboard');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
process.exit(0)
