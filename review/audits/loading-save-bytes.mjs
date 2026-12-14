// (A) save -> "Continue the season" round-trip, (B) what actually keeps downloading
// after the plate reaches 100%, (C) how long the 400 kbps gate really is.
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile,mkdir} from 'node:fs/promises';

const BASE='http://127.0.0.1:5302/';
const SHOTS='review/audits/shots';
await mkdir(SHOTS,{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const KEY='a-hotel-for-strangers.save.v1';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const out={};

// ---------- A. save round-trip ----------
{
  const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
  const page=await ctx.newPage();
  await page.goto(BASE);
  await page.evaluate(async k=>{
    const m=await import('/src/engine.mjs');
    const s=m.newGame(); s.money=7777; s.day=9;
    localStorage.setItem(k, m.encodeSave(s));
    return s.day;
  },KEY);
  await page.reload();
  await page.locator('#opening').waitFor({state:'visible',timeout:180000});
  await page.waitForTimeout(900);
  out.A=await page.evaluate(()=>{
    const c=document.querySelector('#opening-continue'), r=c.getBoundingClientRect();
    const rg=document.createRange();rg.selectNodeContents(c);const t=rg.getBoundingClientRect();
    return {visible:!c.hidden, display:getComputedStyle(c).display, w:r.width, h:r.height,
      scrollW:c.scrollWidth, clientW:c.clientWidth, textW:+t.width.toFixed(1),
      textL:+(t.left-r.left).toFixed(1), textR:+(r.right-t.right).toFixed(1), padL:42,padR:42,
      focused:(document.activeElement.textContent||'').trim(), isFocused:document.activeElement===c,
      menuTop:document.querySelector('#opening .opening-menu').getBoundingClientRect().top,
      menuBottom:document.querySelector('#opening .opening-menu').getBoundingClientRect().bottom,
      day:hotel.snapshot().day, money:hotel.snapshot().money};
  });
  await page.screenshot({path:`${SHOTS}/17-opening-with-save.png`});
  await page.locator('#opening-continue').click();
  await page.locator('#opening').waitFor({state:'hidden',timeout:5000});
  out.A.afterClick={day:await page.evaluate(()=>hotel.snapshot().day), money:await page.evaluate(()=>hotel.snapshot().money)};
  await ctx.close();
}

// ---------- B. bytes before/after 100% ----------
{
  const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
  const page=await ctx.newPage();
  await page.goto(BASE,{waitUntil:'commit'});
  const stat=()=>page.evaluate(()=>{
    const e=performance.getEntriesByType('resource').filter(x=>/\.png$/.test(x.name));
    return {count:e.length, mb:+(e.reduce((s,x)=>s+(x.transferSize||x.encodedBodySize||0),0)/1048576).toFixed(1)};
  });
  await page.waitForFunction(()=>{const c=document.querySelector('#loading-count');return c&&c.textContent==='100%';},{timeout:180000}).catch(()=>{});
  out.B={at100:await stat()};
  await page.locator('#opening').waitFor({state:'visible',timeout:60000});
  out.B.atOpening=await stat();
  await page.waitForTimeout(20000);
  out.B.after20s=await stat();
  out.B.swController=await page.evaluate(()=>!!navigator.serviceWorker&&!!navigator.serviceWorker.controller);
  await ctx.close();
}

// ---------- C. 400 kbps gate, up to 4 min ----------
{
  const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
  const page=await ctx.newPage();
  const cdp=await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:400*1024/8,uploadThroughput:400*1024/8});
  const t0=Date.now();
  await page.goto(BASE,{waitUntil:'commit'});
  const marks=[];let last=null;
  while(Date.now()-t0<230000){
    const s=await page.evaluate(()=>{const c=document.querySelector('#loading-count'),b=document.querySelector('#loading .loading-track i'),p=document.querySelector('#loading .loading-plate p');
      return c?{pct:c.textContent,barW:b?parseFloat(getComputedStyle(b).width):null,status:p?p.textContent:null,hidden:document.querySelector('#loading').hidden}:null;});
    if(s&&s.pct!==last){marks.push({t:Date.now()-t0,...s});last=s.pct;}
    if(s&&s.hidden)break;
    await page.waitForTimeout(700);
  }
  out.C={marks,ranMs:Date.now()-t0};
  await ctx.close();
}
await writeFile('review/audits/raw-save-bytes.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1).slice(0,4000));
await browser.close();
