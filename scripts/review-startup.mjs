// Fault-injected browser regression: startup is a real gameplay boundary.
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {newGame,encodeSave} from '../src/engine.mjs';
process.env.PORT='5203';await import('./serve.mjs');
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000},hasTouch:true});
const failureAsset=process.env.STARTUP_FAILURE_ASSET||'assets/v3/ui-kit/slot.png';
const groundFailure=failureAsset.includes('/ground-');
const reportPath=groundFailure?'review/audits/startup-ground-gate-regression.json':'review/audits/startup-gate-regression.json';
const checks=[],errors=[];let allowPaper=false,blockedRequests=0;
const check=(value,label)=>{assert.ok(value,label);checks.push(label);console.log('PASS '+label);};
page.on('pageerror',e=>errors.push(e.message));
await mkdir('review/interface',{recursive:true});
await page.route('**/'+failureAsset,route=>{if(!allowPaper){blockedRequests++;return route.abort('failed');}return route.continue();});
try{
 await page.goto('http://127.0.0.1:5203/',{waitUntil:'domcontentloaded'});
 await page.locator('#startup-retry').waitFor({state:'visible',timeout:60000});
 const initial=await page.evaluate(()=>({state:hotel.snapshot(),actors:hotel.actors(),bear:document.querySelector('.bear img').src}));
 check(blockedRequests>0&&await page.locator('#loading').isVisible(),'A failed critical raster retains the visible retry screen');
 for(const key of ['Escape','j','i','m','b','e','Space','1'])await page.keyboard.press(key);
 check(await page.evaluate(()=>hotel.mode.panel===null&&!hotel.mode.paused&&!hotel.mode.arrange),'Keyboard shortcuts cannot open menus, pause or arrange while startup is incomplete');
 // These deliberately bypass the visual overlay to exercise the input handlers,
 // rather than merely proving that the overlay intercepts ordinary mouse clicks.
 for(const selector of ['[data-action="open:settings"]','[data-action="nav:kitchen"]','[data-action="pause"]','[data-action="sound"]','[data-person="clara"]'])await page.locator(selector).dispatchEvent('click');
 await page.locator('#world').dispatchEvent('click',{clientX:800,clientY:700});
 await page.locator('#touch-controls [data-dir="east"]').dispatchEvent('pointerdown',{pointerId:7,pointerType:'touch',isPrimary:true});
 const imported=newGame();imported.money=98765;
 await page.locator('#import-file').setInputFiles({name:'startup-must-ignore.json',mimeType:'application/json',buffer:Buffer.from(encodeSave(imported))});
 await page.keyboard.down('d');await page.waitForTimeout(2500);await page.keyboard.up('d');
 const stopped=await page.evaluate(()=>({state:hotel.snapshot(),actors:hotel.actors(),bear:document.querySelector('.bear img').src,mode:hotel.mode}));
 check(stopped.mode.panel===null&&!stopped.mode.paused&&!stopped.mode.arrange,'Underlying click and touch handlers cannot bypass the startup boundary');
 check(JSON.stringify(stopped.state)===JSON.stringify(initial.state),'Time, keeper position, funds, settings and imports remain unchanged while artwork is unavailable');
 check(JSON.stringify(stopped.actors)===JSON.stringify(initial.actors)&&stopped.bear===initial.bear,'NPCs, dog and sleeping bear remain frozen while waiting to retry');
 await page.keyboard.press('Tab');
 check(await page.locator('#startup-retry').evaluate(el=>document.activeElement===el),'Keyboard focus reaches the actual retry action rather than hidden game controls');
 allowPaper=true;await page.keyboard.press('Enter');
 await page.locator('#loading').waitFor({state:'hidden',timeout:60000});
 check(true,'Keyboard activation of Try again successfully completes startup');
 check(await page.locator('#opening').isVisible(),'A completed restart raises the title screen instead of dropping into play');
 const behindMenu=await page.evaluate(()=>hotel.snapshot().minutes);
 await page.waitForTimeout(1200);
 check(await page.evaluate(m=>hotel.snapshot().minutes===m,behindMenu),'The clock does not run while the title screen is up');
 await page.keyboard.press('Enter');
 await page.locator('#opening').waitFor({state:'hidden',timeout:5000});
 check(true,'Enter on the title screen enters the hotel');
 await page.keyboard.press('Escape');
 check(await page.locator('#dialog-title').textContent()==='Settings','Settings shortcuts resume after successful startup');
 await page.locator('#dialog-header .close').click();
 const playing=await page.evaluate(()=>hotel.snapshot());
 await page.keyboard.down('a');await page.waitForTimeout(450);await page.keyboard.up('a');
 check(await page.evaluate(old=>Math.hypot(hotel.snapshot().player.x-old.x,hotel.snapshot().player.y-old.y)>.2,playing.player),'Keeper movement resumes after successful startup');
 await page.waitForFunction(old=>hotel.snapshot().minutes>old,playing.minutes,{timeout:5000});
 check(true,'Hotel time resumes without catching up the failed-loading interval');
 check((await page.evaluate(()=>hotel.snapshot().minutes))-playing.minutes<5,'No deferred simulation burst is applied after retry');
 check(errors.length===0,'No runtime errors during failed startup, blocked inputs or recovery');
 await page.screenshot({path:`review/interface/startup-${groundFailure?'ground-':''}recovery-verified.png`});
 await writeFile(reportPath,JSON.stringify({failureAsset,checks,errors,blockedRequests},null,2));
}catch(error){await writeFile(reportPath,JSON.stringify({failureAsset,checks,errors,blockedRequests,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
