import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {chromium} from '@playwright/test';
import * as engine from '../src/engine.mjs';
import {literaryStories} from '../src/literary-stories.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5211';await import('./serve.mjs');
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),checks=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
const check=(condition,label)=>{assert.ok(condition,label);checks.push(label);console.log('PASS '+label);};
const snapshot=()=>page.evaluate(()=>window.hotel.snapshot());
await mkdir('review/gatherings',{recursive:true});
function fixture(route,choice,minute){
 const state=engine.newGame();engine.checkIn(state,'ruth',0);state.money=10000;state.place=route;state.player=engine.safePlayer(route,state.layouts);engine.beginLiteraryChapter(state,route);for(let i=0;i<3;i++)engine.readLiteraryEvidence(state,route,i);
 const work=literaryStories[route].work,payload=work.kind==='allocate'?[...work.solution]:work.kind==='compose'?[0,1,2]:Array.isArray(work.answer)?[...work.answer]:work.answer;
 assert.ok(engine.solveLiteraryWork(state,route,payload).ok);assert.ok(engine.chooseLiteraryEnding(state,route,choice).ok);engine.returnHome(state);engine.activateLiteraryPractice(state,route);engine.nextDay(state);engine.advance(state,minute-state.minutes);state.place='dining';state.player=engine.safePlayer('dining',state.layouts);return state;
}
async function load(state){await page.locator('#import-file').setInputFiles({name:'gatherings-review.json',mimeType:'application/json',buffer:Buffer.from(engine.encodeSave(state))});await page.waitForFunction(expected=>window.hotel.snapshot().place===expected,state.place);}
try{
 await page.goto('http://127.0.0.1:5211/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 await load(fixture('university','hour',990));
 await page.locator('#navigation [data-action="nav:kitchen"]').click();await page.locator('#scene-actions [data-action="open:recipes"]').click();await page.locator('#dialog [data-action="cook:soup"]').click();
 check((await snapshot()).inventory.soup===3,'Actual cookbook cooks three real soup portions from the pantry');await page.locator('#dialog-header .close').click();await page.locator('#navigation [data-action="nav:dining"]').click();
 await page.locator('#scene-actions [data-action="open:gatherings"]').click();
 check(await page.locator('#dialog-title').textContent()==='House gatherings','Dining hall opens the dedicated handwritten gathering panel');
 await page.locator('[data-action="house-invite:university~hour:ruth"]').click();
 check(await page.locator('.house-answer').textContent().then(t=>t.includes('Ruth')&&t.includes('I would like that')),'The guest gives an explicit visible acceptance');
 const before=await snapshot();await page.locator('[data-action="house-start:university~hour"]').click();const begun=await snapshot();
 check(begun.inventory.soup===before.inventory.soup-1&&begun.money===before.money,'Start consumes a real prepared portion and does not collect fictitious admission income');
 check(begun.literary.house.activities.at(-1).status==='active','Starting creates an active timed session rather than instant completion');
 await page.locator('.house-current [data-action="close"]').click();await page.waitForTimeout(2400);
 check((await snapshot()).minutes>begun.minutes,'Closing the panel lets the normal game clock advance');
 check(await page.locator('#world [data-person="ruth"]:not([hidden])').count()===1,'The accepted participant is visible once in the actual dining hall');
 check(await page.locator('.house-table-setting').count()===1,'The served portion uses its actual illustrated food sprite on the gathering table');
 await page.screenshot({path:'review/gatherings/01-reading-room.png'});
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});
 check((await snapshot()).literary.house.activities.at(-1).status==='active'&&(await snapshot()).inventory.soup===begun.inventory.soup,'Reload preserves the running gathering and never charges the meal twice');
 await page.locator('#scene-actions [data-action="open:gatherings"]').click();await page.locator('[data-action="house-stay"]').click();
 check((await snapshot()).literary.house.activities.at(-1).status==='completed','Stay until the end advances the agreed remaining time and settles the session');
 await page.locator('[data-action="house-tab:diary"]').click();check(await page.locator('.house-diary').textContent().then(t=>t.includes('Agreed time kept')&&t.includes('1 prepared portion')),'The diary exposes actual completion and food accounting');
 await page.screenshot({path:'review/gatherings/02-reading-diary.png'});await page.locator('#dialog-header .close').click();
 await load(fixture('vienna','shared',900));await page.locator('#scene-actions [data-action="open:gatherings"]').click();await page.locator('[data-action="house-tab:plan"]').click();
 await page.locator('[data-action="house-invite:vienna~shared:arthur"]').click();await page.locator('[data-action="house-invite:vienna~shared:june"]').click();await page.locator('[data-action="house-start:vienna~shared"]').click();const shared=await snapshot();
 await page.locator('.house-current [data-action="close"]').click();check(await page.locator('#world [data-person="june"]:not([hidden])').count()===1,'A neighbor actually visits the gathering room after accepting');
 await page.locator('#navigation [data-action="nav:garden"]').click();check(await page.locator('#world [data-person="june"]').count()===0,'A visiting neighbor is not duplicated in the garden');await page.locator('#navigation [data-action="nav:dining"]').click();
 await page.waitForFunction(start=>window.hotel.snapshot().minutes>=start+20,shared.minutes,{timeout:40000});
 check(await page.locator('#world [data-person="june"]').count()===0,'The neighbor leaves after the twenty minutes she actually accepted');
 await page.locator('#navigation [data-action="nav:garden"]').click();check(await page.locator('#world [data-person="june"]:not([hidden])').count()===1,'A departed neighbor resumes her ordinary place');
 await page.locator('#navigation [data-action="nav:dining"]').click();await page.locator('#scene-actions [data-action="open:gatherings"]').click();await page.locator('[data-action="house-stay"]').click();
 await page.setViewportSize({width:900,height:600});check(await page.locator('#dialog').evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;}),'Gathering panel remains within a 900 by 600 viewport');await page.screenshot({path:'review/gatherings/03-common-table-900.png'});
 await page.locator('#dialog-header .close').click();await page.setViewportSize({width:1600,height:1000});
 await load(fixture('sanatorium','time',990));await page.locator('#scene-actions [data-action="open:gatherings"]').click();await page.locator('[data-action="house-tab:quiet"]').click();await page.locator('#house-quiet-guest').selectOption('ruth');await page.locator('#house-quiet-start').fill('16:45');await page.locator('#house-quiet-end').fill('17:45');await page.locator('[data-action="house-quiet"]').click();
 check((await snapshot()).rooms[0].guest.quietWindow.startMinute===1005,'The visible quiet-hours form records the guest’s accepted exact start and end');await page.locator('#dialog-header .close').click();
 await page.locator('#navigation [data-action="nav:kitchen"]').click();await page.locator('#scene-actions [data-action="open:recipes"]').click();await page.locator('#dialog [data-action="cook:soup"]').click();await page.locator('#dialog-header .close').click();await page.locator('#navigation [data-action="nav:lobby"]').click();
 check(await page.locator('#world [data-person="ruth"]').count()===0,'A resting guest actually leaves public wandering during the protected hour');
 const music=fixture('festival','earlier',970);music.inventory.soup=2;await load(music);await page.locator('#scene-actions [data-action="open:gatherings"]').click();await page.locator('[data-action="house-tab:plan"]').click();await page.locator('[data-action="house-invite:festival~earlier:leo"]').click();
 check(await page.locator('[data-action="house-start:festival~earlier"]').isDisabled(),'The music start control respects the performer’s fifteen-minute notice');await page.locator('[data-action="house-wait:festival~earlier"]').click();await page.locator('[data-action="house-start:festival~earlier"]').click();await page.locator('.house-current [data-action="close"]').click();
 await page.waitForFunction(async()=>{const s=window.hotel.snapshot(),p=s.layouts.dining.find(o=>o.type==='piano'),actor=window.hotel.actors().npcs.find(a=>a.id==='leo');const {objectDef}=await import('/src/maps.mjs');return actor&&Math.hypot(actor.x-p.x-objectDef(p.type).w/2,actor.y-p.y)<2.5;},null,{timeout:18000});
 check(await page.locator('#world [data-person="leo"]:not([hidden])').count()===1,'The accepting pianist moves near the actual piano, without a duplicated performer');await page.screenshot({path:'review/gatherings/04-music-by-the-piano.png'});
 await page.locator('#scene-actions [data-action="open:gatherings"]').click();await page.locator('[data-action="house-stay"]').click();
 check(errors.length===0,'No browser runtime errors in the full invitation, food, attendance, departure and reload flow');
 await writeFile('review/gatherings/report.json',JSON.stringify({checks,errors,fixture:'Funded completed-encounter save imported through the normal game UI; cooking and every activity action use visible controls.'},null,2));
}catch(error){await page.screenshot({path:'review/gatherings/FAILURE.png'});await writeFile('review/gatherings/report.json',JSON.stringify({checks,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
