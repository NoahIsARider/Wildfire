import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {chromium} from '@playwright/test';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5201';await import('./serve.mjs');
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const checks=[],errors=[];
const check=(value,label)=>{assert.ok(value,label);checks.push(label);console.log('PASS '+label);};
await mkdir('review/interface',{recursive:true});
try{
 for(const viewport of [{width:1600,height:1000},{width:900,height:600}]){
  const context=await browser.newContext({viewport}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5201/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
  check(await page.evaluate(()=>['400','700'].every(weight=>[...document.fonts].some(f=>f.family==='WildfireHand'&&f.weight===weight&&f.status==='loaded'))),'Both handwritten weights are loaded before play at '+viewport.width);
  // After startup, these controls must remain usable without another art request.
  let requestedAgain=0;
  await page.route(/\/assets\/v3\/(ui-kit\/slot|ui-icons\/(checkbox-off|checkbox-on|range-track|range-thumb|close))\.png$/,route=>{requestedAgain++;return route.abort();});
  await page.locator('[data-action="open:settings"]').click();
  check(await page.locator('#dialog').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;}),'Settings fits '+viewport.width);
  check(await page.evaluate(async()=>{
   const root=getComputedStyle(document.documentElement);
   const urls=[getComputedStyle(document.querySelector('#dialog')).borderImageSource,getComputedStyle(document.querySelector('#sound-setting')).backgroundImage,getComputedStyle(document.querySelector('#motion-setting')).backgroundImage,root.getPropertyValue('--art-ui-icons-range-track'),root.getPropertyValue('--art-ui-icons-range-thumb')];
   return (await Promise.all(urls.map(async value=>{const url=value.match(/url\("?([^"\)]+)/)?.[1];if(!url?.startsWith('blob:'))return false;const image=new Image();image.src=url;await image.decode();return image.naturalWidth>0;}))).every(Boolean);
  }),'First-open paper, checkboxes and slider use decoded session rasters at '+viewport.width);
  check(await page.locator('#dialog-header .close img').evaluate(image=>image.src.startsWith('blob:')&&image.complete&&image.naturalWidth>0),'Close art is already decoded at '+viewport.width);
  await page.screenshot({path:`review/interface/settings-verified-${viewport.width}.png`});
  await page.locator('#sound-setting').check();await page.locator('#motion-setting').uncheck();await page.locator('#volume-setting').fill('0.65');
  await page.locator('#dialog-header .close').click();await page.locator('[data-action="open:settings"]').click();
  check(await page.locator('#sound-setting').isChecked()&&!await page.locator('#motion-setting').isChecked()&&await page.locator('#volume-setting').inputValue()==='0.65','Settings persist when the menu reopens at '+viewport.width);
  await page.locator('#dialog [data-action="open:help"]').click();
  check(await page.locator('.guide-control').count()===6,'Guide separates pause and close/settings controls at '+viewport.width);
  check(await page.locator('#dialog').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;}),'Guide fits '+viewport.width);
  await page.screenshot({path:`review/interface/guide-verified-${viewport.width}.png`});
  const returnBounds=await page.locator('.keeper-guide [data-action="close"]').evaluate(el=>({button:el.getBoundingClientRect().toJSON(),body:el.closest('#dialog-body').getBoundingClientRect().toJSON(),rows:[...document.querySelectorAll('.guide-control')].map(r=>r.getBoundingClientRect().height)}));
  check(returnBounds.button.top>=returnBounds.body.top&&returnBounds.button.bottom<=returnBounds.body.bottom,'Guide return button is visible without scrolling at '+viewport.width+' '+JSON.stringify(returnBounds));
  check(requestedAgain===0,'First-open and reopened menus need no further critical art fetch at '+viewport.width);
  await context.close();
 }
 check(errors.length===0,'No browser runtime errors');
 await writeFile('review/interface/report.json',JSON.stringify({checks,errors},null,2));
}catch(error){await writeFile('review/interface/report.json',JSON.stringify({checks,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
