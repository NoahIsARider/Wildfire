import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {newGame,encodeSave} from '../src/engine.mjs';
import {calendarFor} from '../src/town.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT=process.env.PORT||'5212';await import('./serve.mjs');
const directory='review/town';await mkdir(directory,{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),checks=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
const snapshot=()=>page.evaluate(()=>hotel.snapshot());
const pass=name=>{checks.push(name);console.log('PASS '+name);};
const openTown=async()=>{await page.locator('[data-action="open:town"]').click();await page.locator('#dialog[data-panel="town"]').waitFor();};
const focus=async id=>{await page.locator(`[data-focus="${id}"]`).click();};
const choice=async(id,value)=>{await page.locator(`[data-town-id="${id}"][data-choice="${value}"]`).click();};
const importState=async state=>{await page.locator('#import-file').setInputFiles({name:'town-review.json',mimeType:'application/json',buffer:Buffer.from(encodeSave(state))});await page.waitForFunction(day=>hotel.snapshot().day===day,state.day);};
try{
 await page.goto(`http://127.0.0.1:${process.env.PORT}/`,{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 await openTown();
 assert.deepEqual(await page.locator('[data-town-tab]').evaluateAll(els=>els.map(el=>el.dataset.townTab)),['neighbors','promises','projects']);pass('All three actual Town tabs exist');
 const before=await snapshot();await page.waitForTimeout(1200);assert.equal((await snapshot()).minutes,before.minutes);pass('Town reading pauses the simulation clock');
 await focus('local:arthur:Autumn');await choice('local:arthur:Autumn','promise');
 let state=await snapshot();assert.equal(state.town.stories[0].status,'promised');assert.equal(state.minutes,before.minutes+15);assert.equal(state.town.stories[0].dueDay,state.day+3);pass('Actual promise spends 15 minutes and stores a three-day deadline');
 await choice('promise:arthur:Autumn','keep');state=await snapshot();assert.equal(state.town.stories[0].status,'kept');assert.equal(state.minutes,before.minutes+60);pass('Actual work spends its stated time and resolves the promise');
 await page.locator('[data-town-tab="projects"]').click();await focus('hotel:housekeeping');
 const funds=state.money;await choice('hotel:housekeeping','fund');state=await snapshot();assert.equal(state.money,funds-25);assert.equal(state.town.projects.housekeeping.enabled,true);pass('An earned agreement charges the actual joining fee');
 await choice('hotel:housekeeping','pause');assert.equal((await snapshot()).town.projects.housekeeping.enabled,false);
 await choice('hotel:housekeeping','resume');assert.equal((await snapshot()).town.projects.housekeeping.enabled,true);pass('Pause and resume change the real agreement');
 await focus('hotel:yearbook');assert.equal(await page.locator('[data-town-id="hotel:yearbook"]').isDisabled(),true);pass('The unearned first-year grant is locked');
 const savedTown=(await snapshot()).town;
 await page.locator('#dialog-header .close').click();await page.locator('[data-action="open:settings"]').click();await page.locator('[data-action="save"]').click();
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await openTown();assert.deepEqual((await snapshot()).town,savedTown);pass('Settings Save and real browser reload preserve exact Town decisions');
 await page.locator('#dialog-header .close').click();await page.locator('[data-action="open:settings"]').click();await page.locator('#dialog [data-action="open:sleep"]').click();await page.locator('[data-action="sleep"]').click();
 state=await snapshot();assert.equal(state.day,2);assert.equal(state.town.projects.housekeeping.services,1);assert.equal(state.rooms[5].dirty,false);pass('Sleeping settles the purchased housekeeping contract on an actual dirty room');
 await page.locator('#dialog-header .close').click();await openTown();await page.setViewportSize({width:900,height:600});
 await page.screenshot({path:`${directory}/town-900.png`});
 const bounds=await page.locator('#dialog').boundingBox();assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=901&&bounds.y+bounds.height<=601);pass('Town dialog fits a 900 by 600 viewport');
 await focus('local:nora:Autumn');await choice('local:nora:Autumn','listen');assert.equal((await snapshot()).town.stories.find(r=>r.local==='nora').status,'declined');pass('A choice below the fold scrolls into view and is playable at 900 by 600');
 await page.setViewportSize({width:1600,height:1000});
 await page.screenshot({path:`${directory}/town-1600.png`});
 const seasons=[];
 for(const [day,season] of [[49,'Winter'],[140,'Spring'],[232,'Summer']]){
  assert.equal(calendarFor(day).season,season);const fixture=newGame();fixture.day=day;fixture.minutes=700;fixture.season=season;
  await importState(fixture);await openTown();assert.equal((await snapshot()).season,season);await focus(`local:june:${season}`);await choice(`local:june:${season}`,'listen');
  const after=await snapshot();assert.equal(after.town.stories[0].season,season);assert.equal(after.town.stories[0].status,'declined');seasons.push(season);
  await page.locator('#dialog-header .close').click();
 }
 pass('Valid imported Winter, Spring and Summer saves expose and execute their own seasonal conversation');
 assert.deepEqual(errors,[]);await writeFile(`${directory}/report.json`,JSON.stringify({checks,seasons,errors,fixtures:'Season dates use valid imported saves; initial promise/agreement/save/sleep use actual fresh UI play.'},null,2));
}catch(error){await page.screenshot({path:`${directory}/FAILURE.png`});await writeFile(`${directory}/report.json`,JSON.stringify({checks,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
