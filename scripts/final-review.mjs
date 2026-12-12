import {chromium} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as e from '../src/engine.mjs';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {literaryStories} from '../src/literary-stories.mjs';
process.env.PORT='5194';await import('./serve.mjs');
const s=e.newGame();s.money=10000;s.inventory.timber=100;
const rule=result=>assert.ok(result.ok,result.message);
rule(e.checkIn(s,'elias',0));e.nextDay(s);rule(e.renovate(s));rule(e.setPlace(s,'garden'));rule(e.talk(s,'theo'));rule(e.repairPlatform(s));rule(e.setPlace(s,'lobby'));rule(e.buyCoat(s));
for(const [i,r]of allLiteraryRegions.entries()){
 if(s.minutes>1050)e.nextDay(s);rule(e.studyLiteraryRoute(s,r.id));rule(e.travel(s,r.id));
 if(r.id==='mountains')rule(e.talk(s,'agnes'));if(r.id==='railway'){rule(e.talk(s,'ben'));rule(e.repairBridge(s));}
 rule(e.beginLiteraryChapter(s,r.id));for(let j=0;j<3;j++)rule(e.readLiteraryEvidence(s,r.id,j));
 const w=literaryStories[r.id].work,payload=w.kind==='allocate'?w.solution:w.kind==='compose'?[2,0,1]:w.answer;
 rule(e.solveLiteraryWork(s,r.id,payload));rule(e.chooseLiteraryEnding(s,r.id,literaryStories[r.id].choices[i%2].id));rule(e.returnHome(s));
}
e.nextDay(s);await mkdir('review/literary',{recursive:true});
const executable=process.env.PLAYWRIGHT_EXECUTABLE||'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[],checks=[];
page.on('pageerror',err=>errors.push(err.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const snap=()=>page.evaluate(()=>window.hotel.snapshot());
async function action(id){
 const selector=`[data-action="${id}"]`;
 if(await page.locator('#modal-layer').isVisible()){
  const target=page.locator('#dialog '+selector).filter({visible:true});if(await target.count())return target.first().click();
  if(id.startsWith('open:')||id.startsWith('nav:'))await page.locator('#dialog [data-action="close"]').click();
 }
 const target=page.locator(selector).filter({visible:true});if(!await target.count()&&id.startsWith('open:'))return page.locator(`[data-action="nav:${id.slice(5)}"]`).click();
 await target.first().click();
}
async function shot(name){await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));await page.screenshot({path:`review/literary/${name}.png`});}
function check(value,message){assert.ok(value,message);checks.push(message);console.log('PASS '+message);}
try{
 await page.goto('http://127.0.0.1:5194/',{waitUntil:'networkidle'});await page.locator('#loading').waitFor({state:'hidden'});
 await page.locator('#import-file').setInputFiles({name:'completed-review.json',mimeType:'application/json',buffer:Buffer.from(e.encodeSave(s))});
 check(Object.values((await snap()).literary.progress).filter(p=>p.stage==='complete').length===34,'Latest save validator accepts a complete 34-route campaign');
 await action('open:atlas');await action('tab:home');await shot('40-final-home-archive');
 await action('lit-practice:vienna');check((await snap()).literary.policies.vienna.enabled,'Hospitality practice activates through archive controls');
 await action('open:atlas');await action('tab:books');await action('lit-book:vienna');
 check((await page.locator('#dialog-body').textContent()).includes('A family saga'),'Bibliographic facts and critical reading notes display in English');await shot('41-final-english-source');
 await action('nav:lobby');await action('guest:agnes');await action('assign:1');
 check((await snap()).literary.progress.mountains.hosted,'A literary returning guest can check in through the actual front desk');
 check((await page.locator('#dialog-title').textContent()).includes(literaryStories.mountains.title),'Returning guest opens the correct persisted story instead of the old ending');await shot('42-final-returning-guest');
 await action('open:inventory');await action('tab:furniture');await action('place:lit_lisbon');
 await page.mouse.click(24*50,15*50);await action('arrange-done');
 const lisbonChoice=literaryStories.lisbon.choices.find(c=>c.id===(s.literary.progress.lisbon.choice));
 check((await snap()).layouts.lobby.some(o=>o.type==='lit_lisbon'&&o.memory?.includes(lisbonChoice.label)&&o.memory.includes(lisbonChoice.outcome)),'Regional furniture can be placed through UI with persistent literary provenance');await shot('43-final-literary-furniture');
 await action('open:atlas');await action('tab:home');await action('lit-open:lisbon');await page.setViewportSize({width:900,height:600});await shot('44-final-small-screen');
 const metrics=await page.locator('.literary-prose').first().evaluate(el=>({font:parseFloat(getComputedStyle(el).fontSize),scale:el.getBoundingClientRect().width/el.offsetWidth,dialog:document.querySelector('#dialog').getBoundingClientRect().width}));
 check(metrics.font*metrics.scale>=15&&metrics.dialog<=900,'900×600 narrative retains at least 15px effective text without horizontal overflow');
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(async()=>{const c=await caches.open('hotel-strangers-v5');return(await c.keys()).length>=270;});
 await page.context().setOffline(true);await page.reload({waitUntil:'networkidle'});await page.locator('#loading').waitFor({state:'hidden'});
 await action('open:atlas');await action('tab:books');await action('lit-book:vienna');
 check((await page.locator('#dialog-body').textContent()).includes('A family saga'),'English book module, all story progress and artwork reload offline');
 check(Object.keys((await snap()).literary.progress).length===34,'Offline reload preserves all 34 completed records');
 check(!errors.length,'Final review has no browser runtime or console errors');
 await writeFile('review/final-review-report.json',JSON.stringify({passed:checks.length,checks,metrics,fixture:'Complete funded campaign assembled with production rules; final UI controls and offline checks are exercised in browser.',errors},null,2));
}catch(error){await page.screenshot({path:'review/literary/FINAL-FAILURE.png'});throw error;}
finally{await browser.close();}
process.exit(0);
