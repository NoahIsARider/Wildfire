import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {enterHotel} from '../../scripts/review-common.mjs';
const PORT = process.env.PORT || '5301';
const SHOTS = 'review/audits/shots';
const exe = 'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser = await chromium.launch({headless: true, ...(existsSync(exe) ? {executablePath: exe} : {}), args: ['--no-proxy-server']});
const page = await browser.newPage({viewport: {width: 1600, height: 1000}, deviceScaleFactor: 3});
await page.goto(`http://127.0.0.1:${PORT}/`, {waitUntil: 'domcontentloaded'});
await page.locator('#loading').waitFor({state: 'hidden', timeout: 120000});
await enterHotel(page);
await page.waitForTimeout(400);
await page.locator('[data-action="open:town"]').click();
await page.locator('#dialog[data-panel="town"]').waitFor();
await page.waitForTimeout(700);
for (const tab of ['neighbors', 'promises', 'projects', 'calendar']) {
  await page.locator(`[data-town-tab="${tab}"]`).click();
  await page.waitForTimeout(400);
  const info = await page.evaluate(() => {
    const s = document.querySelector('.town-sheet');
    const r = s.getBoundingClientRect();
    const cs = getComputedStyle(s);
    const kids = [...s.children].map(el => { const b = el.getBoundingClientRect(); return {tag: el.tagName.toLowerCase(), cls: String(el.className), x: +b.x.toFixed(1), w: +b.width.toFixed(1), r: +b.right.toFixed(1)}; });
    const first = s.querySelector('p, li, h3');
    return {scrollLeft: s.scrollLeft, scrollTop: s.scrollTop, scrollW: s.scrollWidth, clientW: s.clientWidth, scrollbarWidth: cs.scrollbarWidth, sheet: [+r.x.toFixed(1), +r.right.toFixed(1)], contentLeftEdge: +(r.x + parseFloat(cs.paddingLeft)).toFixed(1), kids, firstText: first ? first.textContent.trim().slice(0, 30) : null, firstRect: first ? [+first.getBoundingClientRect().x.toFixed(1), +first.getBoundingClientRect().right.toFixed(1)] : null};
  });
  console.log(tab, JSON.stringify(info));
  await page.screenshot({path: `${SHOTS}/probe-tab-${tab}.png`, clip: {x: 295, y: 540, width: 1010, height: 390}});
}
// how wide is the widest descendant?
const wide = await page.evaluate(() => {
  const s = document.querySelector('.town-sheet'); const sr = s.getBoundingClientRect(); const out = [];
  for (const el of s.querySelectorAll('*')) { const b = el.getBoundingClientRect(); if (b.right > sr.right - 20) out.push({tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 30), right: +(b.right - sr.right).toFixed(1), w: +b.width.toFixed(1), text: (el.textContent || '').trim().slice(0, 30)}); }
  return out;
});
console.log('WIDE', JSON.stringify(wide));
await browser.close();
