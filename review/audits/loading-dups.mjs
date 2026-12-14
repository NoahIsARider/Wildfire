// Duplicate fetches of the ui-kit rasters + "Keep this story" behaviour.
import {chromium} from '@playwright/test';
import {existsSync,statSync} from 'node:fs';
const BASE='http://127.0.0.1:5302/';
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
const page=await ctx.newPage();
const hits={};
page.on('request',r=>{const u=r.url().replace(BASE,'/');if(/\.png$/.test(u)){hits[u]=(hits[u]||0)+1;}});
await page.goto(BASE);
await page.locator('#opening').waitFor({state:'visible',timeout:180000});
await page.waitForTimeout(2500);
const dup=Object.entries(hits).filter(([k,v])=>v>1).sort((a,b)=>b[1]-a[1]);
let bytes=0;
for(const [k,v] of dup){try{bytes+=statSync('.'+k).size*(v-1);}catch{}}
console.log('dup requests:',dup.length);
for(const [k,v] of dup.slice(0,20)){let s=0;try{s=statSync('.'+k).size;}catch{};console.log(' ',v+'x',k,s);}
console.log('extra bytes from duplicates:',(bytes/1024).toFixed(0)+' KB');
// Keep this story
await page.locator('[data-action="opening-new"]').click();
await page.waitForTimeout(400);
await page.locator('#dialog-body button', {hasText:'Keep this story'}).first().click().catch(async()=>{
  await page.getByRole('button',{name:/Keep this story/}).click();
});
await page.waitForTimeout(600);
console.log('after Keep this story:',JSON.stringify(await page.evaluate(()=>({openingHidden:document.querySelector('#opening').hidden,modalHidden:document.querySelector('#modal-layer').hidden}))));
await browser.close();
