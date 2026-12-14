// Title-screen menu behaviour: settings/guide panels over the plate, focus trap, layering.
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
const BASE='http://127.0.0.1:5302/';
const SHOTS='review/audits/shots';
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
const page=await ctx.newPage();
const out={};
await page.goto(BASE);
await page.locator('#opening').waitFor({state:'visible',timeout:180000});
await page.waitForTimeout(800);
out.activeBefore=await page.evaluate(()=>document.activeElement.tagName);
// keyboard: 8 Tabs, what do we land on?
const tabs=[];
for(let i=0;i<8;i++){await page.keyboard.press('Tab');tabs.push(await page.evaluate(()=>{const a=document.activeElement;const r=a.getBoundingClientRect();return {txt:(a.textContent||a.getAttribute('aria-label')||a.id||a.tagName).trim().slice(0,32),inOpening:!!document.querySelector('#opening').contains(a),visible:getComputedStyle(a).visibility,x:Math.round(r.left),y:Math.round(r.top)};}));}
out.tabs=tabs;
// settings from the title screen
await page.locator('[data-action="opening-settings"]').click();
await page.waitForTimeout(600);
out.settings=await page.evaluate(()=>{
  const d=document.querySelector('#dialog'),ml=document.querySelector('#modal-layer'),o=document.querySelector('#opening');
  const r=d.getBoundingClientRect();
  return {dialogVisible:r.width>0&&r.height>0, dialogRect:[r.left,r.top,r.width,r.height],
    dialogZ:getComputedStyle(d).zIndex, layerZ:getComputedStyle(ml).zIndex, openingZ:getComputedStyle(o).zIndex,
    openingHidden:o.hidden, topAtPoint:(document.elementFromPoint(800,500)||{}).id||(document.elementFromPoint(800,500)||{}).className,
    title:document.querySelector('#dialog-title')?.textContent};
});
await page.screenshot({path:`${SHOTS}/18-opening-settings.png`});
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
out.afterEscape=await page.evaluate(()=>({openingHidden:document.querySelector('#opening').hidden,modalHidden:document.querySelector('#modal-layer').hidden,active:(document.activeElement.textContent||'').trim().slice(0,30)}));
// guide
await page.locator('[data-action="opening-guide"]').click();
await page.waitForTimeout(500);
out.guide=await page.evaluate(()=>({title:document.querySelector('#dialog-title')?.textContent,visible:document.querySelector('#dialog').getBoundingClientRect().width>0}));
await page.screenshot({path:`${SHOTS}/19-opening-guide.png`});
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
// new story
await page.locator('[data-action="opening-new"]').click();
await page.waitForTimeout(600);
out.newStory=await page.evaluate(()=>({title:document.querySelector('#dialog-title')?.textContent,visible:document.querySelector('#dialog').getBoundingClientRect().width>0,openingHidden:document.querySelector('#opening').hidden}));
await page.screenshot({path:`${SHOTS}/20-opening-newstory.png`});
await writeFile('review/audits/raw-menu.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
await browser.close();
