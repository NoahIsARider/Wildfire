// Read-only audit harness for the loading plate + opening plate.
// Does not touch src/ or CSS: everything is measured from the outside.
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';

const BASE='http://127.0.0.1:5302/';
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const SHOTS='review/audits/shots';
await mkdir(SHOTS,{recursive:true});

const INIT=`(() => {
  // Ground truth: every raster the game decodes goes through new Image()+decode().
  const dec = HTMLImageElement.prototype.decode;
  window.__probe = {attempts: [], decodes: new Map(), failed: 0};
  HTMLImageElement.prototype.decode = function(){
    const url = this.src;
    const t0 = performance.now();
    const rec = {url, t0, ok:null, t1:null};
    window.__probe.attempts.push(rec);
    return dec.call(this).then(
      v => {rec.ok=true; rec.t1=performance.now(); window.__probe.decodes.set(url, rec.t1); return v;},
      e => {rec.ok=false; rec.failed++; throw e;}
    );
  };
  // Same trick for the <img> elements that use native lazy loads (document.images await).
  window.__probeSnapshot = () => {
    const el = document.querySelector('#loading .loading-track i');
    const track = document.querySelector('#loading .loading-track');
    const count = document.querySelector('#loading-count');
    const h2 = document.querySelector('#loading h2');
    const p = document.querySelector('#loading .loading-plate p');
    const r = e => { const b = e.getBoundingClientRect(); return {left:b.left, top:b.top, right:b.right, bottom:b.bottom, w:b.width, h:b.height}; };
    const decodedAll = [...window.__probe.decodes.keys()];
    return {
      t: performance.now(),
      pctText: count ? count.textContent : null,
      barW: el ? parseFloat(getComputedStyle(el).width) : null,
      trackW: track ? parseFloat(getComputedStyle(track).width) : null,
      barInline: el ? el.style.width : null,
      loadingHidden: document.querySelector('#loading').hidden,
      openingHidden: document.querySelector('#opening').hidden,
      h2: h2 ? {text:h2.textContent, ...r(h2)} : null,
      status: p ? {text:p.textContent, ...r(p)} : null,
      count: count ? {...r(count)} : null,
      decodedUnique: decodedAll.length,
      decodedBytesUrls: decodedAll,
      attempts: window.__probe.attempts.length,
      failed: window.__probe.failed,
      res: performance.getEntriesByType('resource').filter(e=>/\\.png/.test(e.name)).reduce((s,e)=>s+(e.transferSize||e.decodedBodySize||0),0),
      resCount: performance.getEntriesByType('resource').filter(e=>/\\.png/.test(e.name)).length,
      navTiming: performance.getEntriesByType('navigation')[0] ? performance.getEntriesByType('navigation')[0].responseEnd : null
    };
  };
})()`;

const log = [];
function L(o){ log.push(o); console.log(JSON.stringify(o)); }

const browser = await chromium.launch({headless:true, ...(existsSync(executable)?{executablePath:executable}:{}), args:['--no-proxy-server']});
const context = await browser.newContext({viewport:{width:1600,height:1000}});
const page = await context.newPage();
await page.addInitScript(INIT);
const netLog = [];
page.on('response', async r => { if(/\.png/.test(r.url())) netLog.push({url:r.url(), status:r.status()}); });

// Start sampling immediately so we catch the very first frame of the plate.
await page.goto(BASE, {waitUntil:'commit'});
const samples = [];
const shotAt = [];      // target pcts / labels for screenshots
const t0 = Date.now();
let shotNames = [];
async function shoot(name){ const p = `${SHOTS}/${name}.png`; await page.screenshot({path:p}); shotNames.push(p); return p; }

// The page may already be past 'commit'; poll densely from here.
let taken = {first:false,p20:false,p45:false,p70:false,last:false};
let firstShotTime = null;
while (Date.now()-t0 < 180000) {
  const s = await page.evaluate(() => window.__probeSnapshot ? window.__probeSnapshot() : null);
  if (!s) { await page.waitForTimeout(30); continue; }
  if (s.pctText !== null && s.pctText !== undefined) {
    s.elapsed = Date.now()-t0;
    s.pctNum = /^\d+%$/.test(s.pctText) ? parseInt(s.pctText) : null;
    samples.push(s);
    if (!taken.first && s.count) { taken.first = true; await shoot('01-loading-first'); }
    const n = s.pctNum;
    if (n!==null && n>=20 && !taken.p20) { taken.p20=true; await shoot('02-loading-20pct'); }
    if (n!==null && n>=45 && !taken.p45) { taken.p45=true; await shoot('03-loading-45pct'); }
    if (n!==null && n>=70 && !taken.p70) { taken.p70=true; await shoot('04-loading-70pct'); }
    if (n!==null && n>=100) { taken.last=true; await shoot('05-loading-100pct'); break; }
  }
  if (s.openingHidden === false) break;
  await page.waitForTimeout(40);
}
const totalMs = Date.now()-t0;
// Wait for the opening plate and take the static shot.
await page.locator('#opening').waitFor({state:'visible',timeout:60000});
await page.waitForTimeout(1200);
await shoot('06-opening-static');

const opening = await page.evaluate(() => {
  const g = s => { const e=document.querySelector(s); if(!e) return null; const b=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {sel:s,left:b.left,top:b.top,right:b.right,bottom:b.bottom,w:b.width,h:b.height,scrollW:e.scrollWidth,clientW:e.clientWidth,scrollH:e.scrollHeight,clientH:e.clientHeight,fs:cs.fontSize,pad:cs.padding,disp:cs.display,color:cs.color,hidden:e.hidden,fw:cs.fontFamily}; };
  const btns = [...document.querySelectorAll('#opening .opening-button')].map(e=>{ const b=e.getBoundingClientRect(); const cs=getComputedStyle(e); return {text:e.textContent.trim(), hidden:e.hidden, left:b.left,right:b.right,top:b.top,bottom:b.bottom,w:b.width,h:b.height, scrollW:e.scrollWidth, clientW:e.clientWidth, padL:cs.paddingLeft, padR:cs.paddingRight, padT:cs.paddingTop, padB:cs.paddingBottom, fs:cs.fontSize, lh:cs.lineHeight, ring:null}; });
  const all = [...document.querySelectorAll('#opening *')].map(e=>{const b=e.getBoundingClientRect(); return {tag:e.tagName, cls:e.className||'', id:e.id||'', l:b.left,r:b.right,t:b.top,b:b.bottom};});
  const out = all.filter(x=>x.l< -0.5 || x.r>1600.5 || x.t< -0.5 || x.b>1000.5);
  return {title:g('#opening .opening-title'), sub:g('#opening .opening-sub'), plate:g('#opening .opening-plate'), menu:g('#opening .opening-menu'), foot:g('#opening .opening-foot'), btns, outOfBounds: out, active: document.activeElement && document.activeElement.textContent.trim(), vw:innerWidth, vh:innerHeight, docW:document.documentElement.scrollWidth, docH:document.documentElement.scrollHeight};
});

await writeFile('review/audits/raw-samples.json', JSON.stringify({totalMs, samples, opening, shotNames, netCount:netLog.length, netBytes:null}, null, 1));
L({phase:'done', totalMs, sampleCount:samples.length, netPngResponses:netLog.length, shotNames});
await browser.close();
