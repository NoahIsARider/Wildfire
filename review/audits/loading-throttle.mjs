// Throttled runs: (1) five real progress frames, (2) 400 kbps stall probe.
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile,mkdir} from 'node:fs/promises';

const BASE='http://127.0.0.1:5302/';
const SHOTS='review/audits/shots';
await mkdir(SHOTS,{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const INIT=`window.__st=()=>{const c=document.querySelector('#loading-count'),bar=document.querySelector('#loading .loading-track i'),l=document.querySelector('#loading');
 return c?{pct:c.textContent,barW:bar?parseFloat(getComputedStyle(bar).width):null,status:document.querySelector('#loading .loading-plate p').textContent,hidden:l.hidden,shown:!l.hidden}:null;};`;
const out={frames:[]};

const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});

// ---------- 1. five progress frames under 12 Mbps ----------
{
  const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
  const page=await ctx.newPage();
  await page.addInitScript(INIT);
  const cdp=await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:60,downloadThroughput:12*1024*1024/8,uploadThroughput:1024*1024/8});
  const t0=Date.now();
  await page.goto(BASE,{waitUntil:'commit'});
  const targets=[0,25,50,75,100];let ti=0;
  const names=['10-loading-throttled-early','11-loading-throttled-quart','12-loading-throttled-half','13-loading-throttled-late','14-loading-throttled-final'];
  while(ti<targets.length && Date.now()-t0<240000){
    const s=await page.evaluate(()=>window.__st?window.__st():null);
    if(!s){await page.waitForTimeout(50);continue;}
    const m=/^(\d+)%$/.exec(s.pct||'');
    const n=m?parseInt(m[1]):null;
    const hit = (ti===0 && s.shown) || (n!==null && n>=targets[ti] && ti>0);
    if(hit){
      const p=`${SHOTS}/${names[ti]}.png`;
      await page.screenshot({path:p});
      const after=await page.evaluate(()=>window.__st());
      out.frames.push({shot:p,target:targets[ti],atShot:s,afterShot:after,elapsed:Date.now()-t0});
      console.log('FRAME',p,JSON.stringify(s));
      ti++;
      continue;
    }
    await page.waitForTimeout(60);
  }
  await page.locator('#opening').waitFor({state:'visible',timeout:60000});
  await page.waitForTimeout(1000);
  await page.screenshot({path:`${SHOTS}/15-opening-static-throttled.png`});
  out.throttledTotalMs=Date.now()-t0;
  await ctx.close();
}

// ---------- 2. 400 kbps: does the bar stall? ----------
{
  const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
  const page=await ctx.newPage();
  await page.addInitScript(INIT);
  const cdp=await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:400*1024/8,uploadThroughput:400*1024/8});
  const t0=Date.now();
  await page.goto(BASE,{waitUntil:'commit'});
  const samples=[];
  let shotTaken=false;
  while(Date.now()-t0<75000){
    const s=await page.evaluate(()=>window.__st?window.__st():null);
    if(s) samples.push({t:Date.now()-t0,...s});
    if(!shotTaken && Date.now()-t0>30000){shotTaken=true;await page.screenshot({path:`${SHOTS}/16-loading-400kbps-30s.png`});}
    await page.waitForTimeout(1000);
  }
  out.slow=samples;
  await ctx.close();
}
await writeFile('review/audits/raw-throttle.json',JSON.stringify(out,null,1));
console.log('frames',out.frames.length,'slowSamples',out.slow.length);
await browser.close();
