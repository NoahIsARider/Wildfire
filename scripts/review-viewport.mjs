import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('.tmp',{recursive:true});

process.env.PORT='5265';await import('./serve.mjs');
const exe=process.env.PLAYWRIGHT_EXECUTABLE||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(exe)?{executablePath:exe}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(console.error(e)||e.message));
try{
 await page.goto('http://127.0.0.1:5265/');
 await page.locator('#opening').waitFor();
 const sizes=[[1600,1000],[1280,720],[1280,800],[1280,960],[1680,720]];
 for(const mode of ['menu','hotel']){
  if(mode==='hotel'){await page.keyboard.press('Enter');await page.locator('[data-action="nav:lobby"]').waitFor()}
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.offsetWidth).map(async i=>{const src=i.src;try{await i.decode()}catch(e){if(i.isConnected&&i.src===src)throw e}}))});
   const art=await page.locator(mode==='menu'?'.opening-art':'#world').boundingBox();
   assert.ok(mode==='menu'?await page.locator('.opening-art').evaluate(i=>getComputedStyle(i).objectFit==='cover'):Math.abs(art.width/art.height-1.6)<.001);
   const box=await page.locator('#game').boundingBox();
   console.log(mode,width,height,box);
   const fit=Math.min(width/1600,height/1000);
   for(const selector of ['#game',mode==='menu'?'#opening':'#game']){
    const b=await page.locator(selector).boundingBox();
    assert.ok(Math.abs(b.width-1600*fit)<1&&Math.abs(b.height-1000*fit)<1);
    assert.ok(Math.abs(b.x*2+b.width-width)<1&&Math.abs(b.y*2+b.height-height)<1);
   }
   await page.screenshot({path:'.tmp/'+mode+width+'x'+height+'.png'});
  }
 }
 await page.setViewportSize({width:1280,height:720});
 const world=await page.locator('#world').boundingBox();
 for(const x of [6,28]){
  await page.mouse.click(world.x+x*world.width/32,world.y+14*world.height/20);
  await page.waitForFunction(x=>Math.abs(hotel.snapshot().player.x-x)<.1,x,{timeout:18000});
 }
 await page.locator('[data-object=stairs]').click();
 await page.waitForFunction(()=>hotel.mode.panel==='rooms',null,{timeout:6000});
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
process.exit(0)
