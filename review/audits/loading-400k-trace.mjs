// What is the 400 kbps gate actually waiting on? Trace every resource.
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
const BASE='http://127.0.0.1:5302/';
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
const page=await ctx.newPage();
await page.addInitScript(`performance.setResourceTimingBufferSize?performance.setResourceTimingBufferSize(6000):0;`);
const cdp=await ctx.newCDPSession(page);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:400,downloadThroughput:400*1024/8,uploadThroughput:400*1024/8});
const t0=Date.now();
await page.goto(BASE,{waitUntil:'commit'});
const marks=[];
let last='';
for(let i=0;i<40;i++){
  await page.waitForTimeout(3000);
  const r=await page.evaluate(()=>{
    const c=document.querySelector('#loading-count');
    const res=performance.getEntriesByType('resource');
    return {pct:c?c.textContent:null, hidden:document.querySelector('#loading')?.hidden,
      res:res.map(x=>({n:x.name.replace('http://127.0.0.1:5302',''),d:Math.round(x.duration),end:Math.round(x.responseEnd),sz:x.transferSize,enc:x.encodedBodySize,it:x.initiatorType})).sort((a,b)=>b.end-a.end).slice(0,8),
      total:res.length};
  });
  marks.push({t:Date.now()-t0,...r});
  console.log((Date.now()-t0)+'ms pct='+r.pct+' entries='+r.total);
  if(r.hidden)break;
}
await writeFile('review/audits/raw-400kbps-trace.json',JSON.stringify(marks,null,1));
// print the slowest / newest resources from the last sample
const lastM=marks[marks.length-1];
console.log('--- newest resources ---');
for(const x of lastM.res) console.log(x);
console.log('--- first sample ---');
for(const x of marks[0].res.slice(0,5)) console.log(x);
await browser.close();
