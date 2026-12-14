import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import * as engine from '../src/engine.mjs';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {facadeScaleHints,furnitureScaleHints} from '../src/visual-scale.mjs';
import {objectDef} from '../src/maps.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5197';await import('./serve.mjs');
await mkdir('review/proportions',{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),report=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:5197/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 for(const place of ['lobby',...allLiteraryRegions.map(r=>r.id)]){
  const state=engine.newGame();state.place=place;state.player=engine.safePlayer(place,state.layouts,place==='lobby'?{x:18,y:13}:{x:24,y:16.5});state.settings.motion=false;state.minutes=950;
  await page.locator('#import-file').setInputFiles({name:'proportion-review.json',mimeType:'application/json',buffer:Buffer.from(engine.encodeSave(state))});
  await page.waitForFunction(expected=>window.hotel.snapshot().place===expected,place);
  await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
  const measurements=await page.evaluate(()=>{
   const spriteHeight=el=>{const image=el.querySelector('img'),box=el.getBoundingClientRect();if(!image)return 0;return Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight)*image.naturalHeight;};
   const hero=document.querySelector('#player img').getBoundingClientRect(),objects=[...document.querySelectorAll('#world [data-object]')].map(el=>({id:el.dataset.object,name:el.dataset.label,height:spriteHeight(el),box:el.getBoundingClientRect().toJSON()}));
   const actors=[...document.querySelectorAll('#world [data-person]:not([hidden])')].map(el=>({id:el.dataset.person,height:el.querySelector('img').getBoundingClientRect().height,box:el.getBoundingClientRect().toJSON()}));
   return {heroHeight:hero.height,objects,actors,camera:window.hotel.camera,viewportScroll:[document.querySelector('#game').scrollLeft,document.querySelector('#game').scrollTop]};
  });
  assert.deepEqual(measurements.viewportScroll,[0,0],place+' must not scroll the floating controls');
  assert.ok(measurements.heroHeight>85&&measurements.heroHeight<195,place+' readable adult height');
  if(place==='lobby'){
   for(const [id,min,max]of [['roomdoor',1.05,1.7],['reader',.55,1.0],['sofa1',.45,.95],['tea-table',.3,.8]]){const item=measurements.objects.find(o=>o.id===id),ratio=item.height/measurements.heroHeight;assert.ok(ratio>=min&&ratio<=max,`${place}/${id}: ${ratio}`);item.ratioToAdult=ratio;}
  }else{
   const building=measurements.objects.find(o=>['regional-building','lodge','station'].includes(o.id)),hint=facadeScaleHints[place];assert.ok(building&&hint,place+' calibrated building');
   building.ratioToAdult=building.height/measurements.heroHeight;
   building.door={height:building.height*hint.door.h/hint.sourceSize.h,kind:hint.openingKind,confidence:hint.confidence,targetWorldHeight:hint.targetOpeningWorldHeight};
   building.door.ratioToAdult=building.door.height/measurements.heroHeight;
   assert.ok(Math.abs(building.door.height-hint.targetOpeningWorldHeight*measurements.camera.scale)<1,place+' painted doorway follows its individual calibration');
   if(hint.openingKind==='human')assert.ok(building.door.ratioToAdult>=1.1&&building.door.ratioToAdult<=1.5,place+' human doorway proportion');
   const host=allLiteraryRegions.find(r=>r.id===place).characterId;assert.ok(measurements.actors.some(a=>a.id===host),place+' host appears');
   const button=page.locator(`[data-person="${host}"]`);await button.click({trial:true,timeout:5000});
  }
  for(const object of state.layouts[place])if(furnitureScaleHints[object.type]){
   const measured=measurements.objects.find(o=>o.id===object.id);if(!measured)continue;
   assert.ok(Math.abs(measured.height-objectDef(object.type).h*50*measurements.camera.scale)<1,place+'/'+object.id+' keeps calibrated raster aspect ratio');
   measured.ratioToAdult=measured.height/measurements.heroHeight;
  }
  await page.evaluate(()=>{document.querySelector('#toast').hidden=true;});
  await page.screenshot({path:`review/proportions/${place}.png`});report.push({place,...measurements});console.log('PASS calibrated doorway, furnishings and visible host: '+place);
 }
 assert.equal(errors.length,0,errors.join('\n'));
 await writeFile('review/proportions/report.json',JSON.stringify({reference:'documentation/art-reference/approved-ink-pixel.png',method:'Actual browser image dimensions and real hit-testing. No pixels are drawn or modified. Numeric bounds supplement independent visual review; they do not certify artistic quality.',scenes:report,errors},null,2));
}catch(error){await page.screenshot({path:'review/proportions/FAILURE.png'});await writeFile('review/proportions/report.json',JSON.stringify({scenes:report,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
