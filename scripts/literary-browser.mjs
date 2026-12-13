import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as e from '../src/engine.mjs';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {literaryStories} from '../src/literary-stories.mjs';
process.env.PORT='5193';await import('./serve.mjs');
await mkdir('review/literary',{recursive:true});
const executable=process.env.PLAYWRIGHT_EXECUTABLE||'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:1});
const errors=[],report=[];
page.on('pageerror',err=>errors.push(err.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const snapshot=()=>page.evaluate(()=>window.hotel.snapshot());
async function action(id){
 const selector=`[data-action="${id}"]`;
 if(await page.locator('#modal-layer').isVisible()){
  const inside=page.locator('#dialog '+selector).filter({visible:true});
  if(await inside.count())return inside.first().click();
  if(id.startsWith('open:')||id.startsWith('nav:'))await page.locator('#dialog-header .close').click();
 }
 const target=page.locator(selector).filter({visible:true});
 if(!await target.count()&&id.startsWith('open:'))return page.locator(`[data-action="nav:${id.slice(5)}"]`).first().click();
 await target.first().click({timeout:10000});
}
async function close(){if(await page.locator('#modal-layer').isVisible())await action('close');}
async function atlas(r){await action('open:atlas');if(r.section==='further')await action('tab:further');}
async function shot(name){await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));await page.screenshot({path:`review/literary/${name}.png`});}
try{
 await page.goto('http://127.0.0.1:5193/',{waitUntil:'networkidle'});await page.locator('#loading').waitFor({state:'hidden'});
 // Funded fixture isolates content testing from a many-hour economy campaign.
 // All unlocks are still earned with production rules, then imported through the actual UI.
 const fixture=e.newGame();fixture.money=10000;fixture.inventory.timber=100;
 e.checkIn(fixture,'elias',0);e.nextDay(fixture);e.renovate(fixture);e.setPlace(fixture,'garden');e.talk(fixture,'theo');e.repairPlatform(fixture);e.setPlace(fixture,'lobby');e.buyCoat(fixture);
 await page.locator('#import-file').setInputFiles({name:'funded-review-save.json',mimeType:'application/json',buffer:Buffer.from(e.encodeSave(fixture))});
 await action('open:atlas');await action('tab:books');assert.equal(await page.locator('#dialog-body [data-action^="lit-book:"]').count(),33);await shot('00-reading-register');await close();
 for(const [index,r]of allLiteraryRegions.entries()){
  // Start each trip in the morning via real sleep controls, avoiding automatic midnight return during fieldwork.
  if((await snapshot()).minutes>1050){await action('open:settings');await action('open:sleep');await action('sleep');await close();}
  await atlas(r);await action('lit-book:'+r.id);await action('lit-study:'+r.id);await atlas(r);await action('travel:'+r.id);
  assert.equal((await snapshot()).place,r.id,r.id+' travel');await shot(`${String(index+1).padStart(2,'0')}-${r.id}-world`);
  await atlas(r);await action('lit-open:'+r.id);await action('lit-begin:'+r.id);
  for(let i=0;i<3;i++){
   await action('source-visit:'+i);
   await page.getByRole('heading',{name:literaryStories[r.id].evidence[i].title,exact:true}).waitFor({state:'visible',timeout:30000});
   await action('lit-evidence:'+i);await close();
   await atlas(r);await action('lit-open:'+r.id);
  }
  const w=literaryStories[r.id].work;
  if(w.kind==='allocate')for(let i=0;i<w.solution.length;i++)await page.locator(`[data-allocation="${i}"]`).fill(String(w.solution[i]));
  else if(w.kind==='pair')for(let i=0;i<w.answer.length;i++)await page.locator(`[data-pair="${i}"]`).selectOption(String(w.answer[i]));
  else if(w.kind==='compose')for(const i of [2,0,1])await action('lit-fragment:'+i);
  else if(w.kind==='sequence'){
   const order=w.cards.map((_,i)=>i),target=w.free?[...order].reverse():w.answer;
   for(let i=0;i<target.length;i++){let at=order.indexOf(target[i]);while(at>i){await action(`lit-order:up:${at}`);[order[at-1],order[at]]=[order[at],order[at-1]];at--;}}
  }else await page.locator(`input[name="literary-answer"][value="${w.answer}"]`).check();
  await shot(`${String(index+1).padStart(2,'0')}-${r.id}-fieldwork`);await action('lit-submit');
  assert.ok((await snapshot()).literary.progress[r.id].work,r.id+' task form');
  if(r.id==='railway')await action('lit-bridge');
  const choice=literaryStories[r.id].choices[index%2];await action('lit-choice:'+choice.id);await shot(`${String(index+1).padStart(2,'0')}-${r.id}-outcome`);await action('return');
  const p=(await snapshot()).literary.progress[r.id];assert.equal(p.stage,'complete');assert.equal(p.choice,choice.id);
  await page.reload({waitUntil:'networkidle'});await page.locator('#loading').waitFor({state:'hidden'});assert.equal((await snapshot()).literary.progress[r.id].choice,choice.id);
  report.push({id:r.id,book:r.book,choice:choice.id,task:w.kind,travel:true,completed:true,persisted:true});console.log(`PASS ${index+1}/34 ${r.id} ${w.kind}`);
 }
 await action('open:settings');await action('open:sleep');await action('sleep');await close();
 assert.equal(Object.values((await snapshot()).literary.progress).filter(p=>p.stage==='complete').length,34);
 for(const r of allLiteraryRegions){
  await action('open:letters');await action('letter:literary_letter_'+r.id);
  const p=(await snapshot()).literary.progress[r.id],choice=literaryStories[r.id].choices.find(c=>c.id===p.choice);
  assert.ok((await page.locator('#dialog-body').textContent()).includes(choice.letter),r.id+' exact letter');await close();
 }
 await action('open:atlas');await action('tab:home');await shot('35-home-archive');
 await action('lit-practice:vienna');assert.ok((await snapshot()).literary.policies.vienna.enabled);
 await page.setViewportSize({width:900,height:600});await action('lit-open:lisbon');await shot('36-small-screen-prose');
 assert.ok(await page.evaluate(()=>{const el=document.querySelector('#dialog');return el.getBoundingClientRect().width<=innerWidth;}));
 assert.equal(errors.length,0,errors.join('\n'));
 await writeFile('review/literary-browser-report.json',JSON.stringify({routes:report.length,letters:34,fixture:'Funded production-rule save imported through UI; all fieldwork and choices use visible controls.',checks:report,errors},null,2));
 console.log('PASS 34 routes, 34 branch-specific letters, persistence and small-screen prose');
}catch(err){await page.screenshot({path:'review/literary/FAILURE.png'});await writeFile('review/literary-browser-report.json',JSON.stringify({routes:report.length,checks:report,error:String(err),state:await snapshot(),errors},null,2));throw err;}
finally{await browser.close();}
process.exit(0);
