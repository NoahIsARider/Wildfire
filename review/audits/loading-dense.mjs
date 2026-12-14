// Dense, in-page recorder: correlates the displayed percentage with the real
// decode stream (every raster goes through new Image()+decode() in app.mjs).
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';

const BASE='http://127.0.0.1:5302/';
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const INIT=`(() => {
  const dec = HTMLImageElement.prototype.decode;
  const S = window.__rec = {decodes:[], pcts:[], fails:0, t0:performance.now()};
  HTMLImageElement.prototype.decode = function(){
    const url=this.src, at=performance.now()-S.t0;
    return dec.call(this).then(v=>{S.decodes.push({url,at,ok:1});return v;},
                            e=>{S.decodes.push({url,at,ok:0});S.fails++;throw e;});
  };
  const paint=()=>{
    const c=document.querySelector('#loading-count'); if(!c) return;
    const bar=document.querySelector('#loading .loading-track i');
    S.pcts.push({at:performance.now()-S.t0, text:c.textContent,
      barW: bar?parseFloat(getComputedStyle(bar).width):null,
      decoded: S.decodes.filter(d=>d.ok).length,
      failed: S.fails,
      hidden: document.querySelector('#loading').hidden});
  };
  const boot=()=>{
    const c=document.querySelector('#loading-count');
    if(!c){requestAnimationFrame(boot);return;}
    paint();
    new MutationObserver(paint).observe(c,{childList:true,characterData:true,subtree:true});
    const l=document.querySelector('#loading');
    new MutationObserver(paint).observe(l,{attributes:true,attributeFilter:['hidden']});
    // sample the bar width often enough to catch the 0.5s width transition lag
    setInterval(()=>{const bar=document.querySelector('#loading .loading-track i');
      S.pcts.push({at:performance.now()-S.t0,text:'(tick)',barW:bar?parseFloat(getComputedStyle(bar).width):null,
        decoded:S.decodes.filter(d=>d.ok).length,failed:S.fails,hidden:l.hidden});},16);
  };
  document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):boot();
})()`;

const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
await page.addInitScript(INIT);
const t0=Date.now();
await page.goto(BASE,{waitUntil:'commit'});
await page.locator('#opening').waitFor({state:'visible',timeout:120000});
const shownAt=Date.now()-t0;
await page.waitForTimeout(3000);
const rec=await page.evaluate(()=>({pcts:window.__rec.pcts,decodes:window.__rec.decodes,fails:window.__rec.fails}));
// The loader's own queue, reconstructed from the same selectors app.mjs uses.
const queue=await page.evaluate(async()=>{
  const man=await fetch('/assets/manifest.json').then(r=>r.json());
  const iface=['slot','paper','button','status','darkslot','event','notice'].map(id=>'/assets/v3/ui-kit/'+id+'.png')
    .concat(['checkbox-off','checkbox-on','range-track','range-thumb','close'].map(id=>'/assets/v3/ui-icons/'+id+'.png'));
  const ground=man.filter(m=>/^assets\/v3\/ground-(v4|details-v4|shores-v4)\//.test(m.path)||m.path==='assets/v3/outdoors/arch.png'||m.path.startsWith('assets/v3/garden-season/')).map(m=>'/'+m.path);
  const actors=hotel.actors().actors?hotel.actors().actors.map(a=>a.id):[];
  return {iface:iface.length, ground:ground.length, actorIds:actors, ifaceList:iface};
});
await writeFile('review/audits/raw-dense.json',JSON.stringify({shownAt,rec,queue},null,0));
console.log(JSON.stringify({shownAt, fails:rec.fails, pctCount:rec.pcts.length, decodeCount:rec.decodes.length, queue},null,1));
await browser.close();
