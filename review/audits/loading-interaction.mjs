// Interaction + DOM-lifecycle probes for the loading layer and the title screen.
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile,mkdir} from 'node:fs/promises';

const BASE='http://127.0.0.1:5302/';
const SHOTS='review/audits/shots';
await mkdir(SHOTS,{recursive:true});
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const out={};
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const ctx=await browser.newContext({viewport:{width:1600,height:1000}});

// ---- A. no save: focus, tab order, layout
{
  const page=await ctx.newPage();
  await page.goto(BASE);
  await page.locator('#opening').waitFor({state:'visible',timeout:120000});
  await page.waitForTimeout(800);
  out.A={
    activeTag: await page.evaluate(()=>document.activeElement.tagName+'|'+(document.activeElement.className||document.activeElement.id)),
    continueHidden: await page.evaluate(()=>document.querySelector('#opening-continue').hidden),
    continueDisplay: await page.evaluate(()=>getComputedStyle(document.querySelector('#opening-continue')).display),
    focusableOrder: await page.evaluate(()=>[...document.querySelectorAll('button,[href],input,select,textarea,[tabindex]')]
      .filter(e=>!e.hidden && !e.disabled && getComputedStyle(e).display!=='none' && e.getClientRects().length)
      .map(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return {txt:(e.textContent||'').trim().slice(0,28)||e.getAttribute('aria-label')||e.id, top:Math.round(r.top), left:Math.round(r.left), covered: !document.querySelector('#opening').contains(e) && !document.querySelector('#opening').hidden};}).slice(0,14))
  };
  // where does the first Tab land?
  await page.keyboard.press('Tab');
  out.A.afterFirstTab = await page.evaluate(()=>{const a=document.activeElement;const r=a.getBoundingClientRect();return {txt:(a.textContent||'').trim().slice(0,40), inOpening: !!document.querySelector('#opening')?.contains(a), top:Math.round(r.top), left:Math.round(r.left), outline:getComputedStyle(a).outlineColor};});
  await page.screenshot({path:`${SHOTS}/07-opening-first-tab.png`});
  // minimum-width check on the longest visible button label
  out.A.btns = await page.evaluate(()=>[...document.querySelectorAll('#opening .opening-button')].map(e=>{
    const r=e.getBoundingClientRect();
    const range=document.createRange();range.selectNodeContents(e);
    const t=range.getBoundingClientRect();
    return {text:e.textContent.trim(),hidden:e.hidden,w:r.width,h:r.height,scrollW:e.scrollWidth,clientW:e.clientWidth,
      textW:+t.width.toFixed(1), textLeftGap:+(t.left-r.left).toFixed(1), textRightGap:+(r.right-t.right).toFixed(1),
      padL:parseFloat(getComputedStyle(e).paddingLeft),padR:parseFloat(getComputedStyle(e).paddingRight)};
  }));
  out.A.enterWorks = await (async()=>{ await page.keyboard.press('Enter'); await page.locator('#opening').waitFor({state:'hidden',timeout:5000}); return true; })();
  await page.waitForTimeout(600);
  out.A.afterEntry = await page.evaluate(()=>{
    const l=document.querySelector('#loading'), o=document.querySelector('#opening');
    const cs=getComputedStyle(l), co=getComputedStyle(o);
    const r=l.getBoundingClientRect();
    return {loading:{inDom:!!l, hidden:l.hidden, display:cs.display, visibility:cs.visibility, opacity:cs.opacity, zIndex:cs.zIndex, rect:[r.width,r.height], imgInDom:!!l.querySelector('img'), pct:document.querySelector('#loading-count').textContent},
      opening:{inDom:!!o, hidden:o.hidden, display:co.display, visibility:co.visibility, rect:o.getBoundingClientRect().width},
      elementAtCenter: document.elementFromPoint(800,500)?.id||document.elementFromPoint(800,500)?.className,
      minutes: hotel.snapshot().minutes};
  });
  await page.screenshot({path:`${SHOTS}/08-after-enter.png`});
  await page.close();
}

// ---- B. with a save: "Continue the season"
{
  const page=await ctx.newPage();
  await page.goto(BASE);
  await page.waitForTimeout(300);
  await page.evaluate(async()=>{const m=await import('/src/engine.mjs');const s=m.newGame();s.money=7777;localStorage.setItem('hotel-strangers-v9',m.encodeSave(s));});
  await page.reload();
  await page.locator('#opening').waitFor({state:'visible',timeout:120000});
  await page.waitForTimeout(900);
  out.B = await page.evaluate(()=>{
    const c=document.querySelector('#opening-continue');
    const r=c.getBoundingClientRect();
    const range=document.createRange();range.selectNodeContents(c);const t=range.getBoundingClientRect();
    return {hidden:c.hidden, w:r.width, h:r.height, scrollW:c.scrollWidth, clientW:c.clientWidth, textW:+t.width.toFixed(1),
      textLeftGap:+(t.left-r.left).toFixed(1), textRightGap:+(r.right-t.right).toFixed(1),
      active:(document.activeElement.textContent||'').trim().slice(0,30),
      activeIsContinue: document.activeElement===c,
      menuCount: document.querySelectorAll('#opening .opening-button').length,
      menuBottom: document.querySelector('#opening .opening-menu').getBoundingClientRect().bottom,
      money: hotel.snapshot().money};
  });
  await page.screenshot({path:`${SHOTS}/09-opening-with-save.png`});
  // click path
  await page.locator('#opening-continue').click();
  await page.locator('#opening').waitFor({state:'hidden',timeout:5000});
  out.B.clickEnters = await page.evaluate(()=>document.querySelector('#opening').hidden);
  out.B.moneyAfterContinue = await page.evaluate(()=>hotel.snapshot().money);
  await page.close();
}

// ---- C. layout at 1600x1000: overflow + clip of every plate child, plus the track line colour
{
  const page=await ctx.newPage();
  await page.goto(BASE);
  await page.waitForTimeout(150);
  // measure the loading plate while it is still up
  await page.waitForFunction(()=>{const c=document.querySelector('#loading-count');return c&&/\d+%/.test(c.textContent);},{timeout:30000}).catch(()=>{});
  out.C = await page.evaluate(()=>{
    const box=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return {sel:s,left:+r.left.toFixed(2),top:+r.top.toFixed(2),right:+r.right.toFixed(2),bottom:+r.bottom.toFixed(2),w:+r.width.toFixed(2),h:+r.height.toFixed(2),textAlign:cs.textAlign,display:cs.display,overflow:cs.overflow,scrollW:e.scrollWidth,clientW:e.clientWidth};};
    const track=document.querySelector('#loading .loading-track');
    const tc=track?getComputedStyle(track):null;
    return {h2:box('#loading .loading-plate h2'), status:box('#loading .loading-plate p'), track:box('#loading .loading-track'), count:box('#loading-count'),
      trackBorder: tc?tc.borderBottom:'', trackBg: tc?tc.backgroundColor:'', fillBgFilter: getComputedStyle(document.querySelector('#loading .loading-track i')).filter,
      viewport:[innerWidth,innerHeight]};
  });
  await page.close();
}
await writeFile('review/audits/raw-interaction.json',JSON.stringify(out,null,1));
console.log(JSON.stringify(out,null,1));
await browser.close();
