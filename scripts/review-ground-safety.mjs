// Independent consumer-side audit of the actual DOM image rectangles. Geometry
// comes from the browser, not groundPlan's own clearance helper or chosen sizes.
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
import {newGame,encodeSave,safePlayer} from '../src/engine.mjs';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {tileAt} from '../src/maps.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5204';await import('./serve.mjs');
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}}),scenes=[],failures=[],errors=[];
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:5204/',{waitUntil:'domcontentloaded'});await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 for(const place of ['garden',...allLiteraryRegions.map(r=>r.id)]){
  const state=newGame();state.place=place;state.settings.motion=false;state.player=safePlayer(place,state.layouts,{x:19,y:16});
  await page.locator('#import-file').setInputFiles({name:'ground-safety.json',mimeType:'application/json',buffer:Buffer.from(encodeSave(state))});
  await page.waitForFunction(p=>hotel.snapshot().place===p,place);
  for(const viewport of [{width:1600,height:1000},{width:900,height:600}]){
   await page.setViewportSize(viewport);
   const data=await page.evaluate(()=>{
    const game=document.querySelector('#game').getBoundingClientRect(),camera=hotel.camera,gameScale=game.width/1600,scale=gameScale*camera.scale,originX=game.left+camera.x*gameScale,originY=game.top+camera.y*gameScale;
    const patches=[...document.querySelectorAll('#world .ground-decal')].map(el=>{const r=el.getBoundingClientRect();return {role:el.dataset.groundRole,src:el.src,decoded:el.complete&&el.naturalWidth>0,left:(r.left-originX)/scale,right:(r.right-originX)/scale,top:(r.top-originY)/scale,bottom:(r.bottom-originY)/scale};});
    const surfaces=[...document.querySelectorAll('#world .ground-base,#world .ground-courtyard,#world .ground-water,#world .ground-bank,#world .ground-rail')].map(el=>getComputedStyle(el).backgroundImage);
    return {patches,surfaces};
   });
   const water=[];for(let y=0;y<20;y++)for(let x=0;x<32;x++)if(tileAt(place,x,y)==='water')water.push({x:x*50,y:y*50});
   for(const patch of data.patches){
    if(!patch.src.startsWith('blob:')||!patch.decoded)failures.push({place,width:viewport.width,type:'ground-image-not-ready',patch});
    for(const cell of water){const dx=Math.min(patch.right,cell.x+50)-Math.max(patch.left,cell.x),dy=Math.min(patch.bottom,cell.y+50)-Math.max(patch.top,cell.y);if(dx>.05&&dy>.05)failures.push({place,width:viewport.width,type:'painted-ground-over-water',cell,patch});}
   }
   if(data.surfaces.some(value=>!value.includes('blob:')))failures.push({place,width:viewport.width,type:'first-visit-surface-not-session-raster',surfaces:data.surfaces});
   scenes.push({place,width:viewport.width,patches:data.patches.length,waterCells:water.length});
  }
  console.log('PASS actual DOM ground bounds and decoded assets: '+place);
 }
 assert.deepEqual(failures,[],'Actual transformed image rectangles must stay off logical water');assert.deepEqual(errors,[]);
 await writeFile('review/audits/ground-dom-safety.json',JSON.stringify({scenes,failures,errors,method:'Actual browser getBoundingClientRect, inverse viewport/camera transform, logical water grid; complete image rectangle rather than alpha-only silhouette.'},null,2));
}catch(error){await writeFile('review/audits/ground-dom-safety.json',JSON.stringify({scenes,failures,errors,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
process.exit(0);
