import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
import {enterHotel} from '../../scripts/review-common.mjs';
const PORT = process.env.PORT || '5301';
const SHOTS = 'review/audits/shots';
const exe = 'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser = await chromium.launch({headless: true, ...(existsSync(exe) ? {executablePath: exe} : {}), args: ['--no-proxy-server']});
const page = await browser.newPage({viewport: {width: 1600, height: 1000}, deviceScaleFactor: 4});
await page.goto(`http://127.0.0.1:${PORT}/`, {waitUntil: 'domcontentloaded'});
await page.locator('#loading').waitFor({state: 'hidden', timeout: 120000});
await enterHotel(page);
await page.waitForTimeout(400);
await page.locator('[data-action="open:town"]').click();
await page.locator('#dialog[data-panel="town"]').waitFor();
await page.waitForTimeout(700);
const clip = {x: 1258, y: 58, width: 60, height: 50};
const shot = async name => { const b = await page.screenshot({clip}); await writeFile(`${SHOTS}/cmp-${name}.png`, b); return b; };

async function inkStats(buf) {
  const b64 = buf.toString('base64');
  return page.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const cx = cv.getContext('2d', {willReadFrequently: true}); cx.drawImage(img, 0, 0);
    const d = cx.getImageData(0, 0, cv.width, cv.height).data;
    let minX = 1e9, minY = 1e9, maxX = -1, maxY = -1, n = 0;
    for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) {
      const i = (y * cv.width + x) * 4; const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
      // the X is dark brown ~ (60,45,32); the map is light beige
      if (r < 110 && g < 95 && b < 85) { n++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
    return {imgW: cv.width, imgH: cv.height, inkPixels: n, inkBox: [minX, minY, maxX, maxY]};
  }, b64);
}
const a = await shot('asis');
await page.addStyleTag({content: '#dialog[data-panel=town]{overflow:visible!important}'});
await page.waitForTimeout(400);
const b = await shot('overflow-visible');
await page.addStyleTag({content: '#dialog[data-panel=town]{border-radius:0!important}'});
await page.waitForTimeout(400);
const c = await shot('radius0');
console.log('AS IS        ', JSON.stringify(await inkStats(a)));
console.log('OVERFLOW VIS ', JSON.stringify(await inkStats(b)));
console.log('RADIUS 0     ', JSON.stringify(await inkStats(c)));
await browser.close();
