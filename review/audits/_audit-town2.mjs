import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
import {enterHotel} from '../../scripts/review-common.mjs';

const PORT = process.env.PORT || '5301';
const OUT = 'review/audits';
const SHOTS = `${OUT}/shots`;
const exe = 'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser = await chromium.launch({headless: true, ...(existsSync(exe) ? {executablePath: exe} : {}), args: ['--no-proxy-server']});
const page = await browser.newPage({viewport: {width: 1600, height: 1000}, deviceScaleFactor: 2});
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const R = {errorsByState: {}};
const rectOf = sel => page.evaluate(s => {
  const el = document.querySelector(s);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return {x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2), r: +r.right.toFixed(2), b: +r.bottom.toFixed(2)};
}, sel);
const cs = (sel, props) => page.evaluate(([s, p]) => {
  const el = document.querySelector(s);
  if (!el) return null;
  const c = getComputedStyle(el); const o = {};
  for (const k of p) o[k] = c.getPropertyValue(k);
  return o;
}, [sel, props]);

async function stats(buf, boxes, cssScale) {
  const b64 = buf.toString('base64');
  return page.evaluate(async ({b64, boxes, cssScale}) => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const cx = cv.getContext('2d', {willReadFrequently: true}); cx.drawImage(img, 0, 0);
    const out = {imgW: cv.width, imgH: cv.height, boxes: {}};
    const lum = (r, g, b) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    for (const [name, bx] of Object.entries(boxes)) {
      const x = Math.max(0, Math.round(bx.x * cssScale)), y = Math.max(0, Math.round(bx.y * cssScale));
      const w = Math.min(cv.width - x, Math.round(bx.w * cssScale)), h = Math.min(cv.height - y, Math.round(bx.h * cssScale));
      if (w <= 0 || h <= 0) { out.boxes[name] = null; continue; }
      const d = cx.getImageData(x, y, w, h).data;
      const px = []; let sr = 0, sg = 0, sb = 0;
      for (let i = 0; i < d.length; i += 4) {
        const L = lum(d[i], d[i + 1], d[i + 2]);
        px.push([L, d[i], d[i + 1], d[i + 2]]);
        sr += d[i]; sg += d[i + 1]; sb += d[i + 2];
      }
      px.sort((a, b) => a[0] - b[0]);
      const at = q => px[Math.min(px.length - 1, Math.floor(q * px.length))];
      const avg = [Math.round(sr / px.length), Math.round(sg / px.length), Math.round(sb / px.length)];
      out.boxes[name] = {n: px.length, avg, avgLum: +lum(...avg).toFixed(4), p02: at(0.02).slice(1), p02Lum: +at(0.02)[0].toFixed(4), p10: at(0.10).slice(1), p10Lum: +at(0.10)[0].toFixed(4), p50: at(0.5).slice(1), p50Lum: +at(0.5)[0].toFixed(4), p90: at(0.9).slice(1), p90Lum: +at(0.9)[0].toFixed(4), p98: at(0.98).slice(1), p98Lum: +at(0.98)[0].toFixed(4), minLum: +px[0][0].toFixed(4), maxLum: +px[px.length - 1][0].toFixed(4)};
    }
    return out;
  }, {b64, boxes, cssScale});
}
const contrast = (a, b) => { const hi = Math.max(a, b), lo = Math.min(a, b); return +((hi + 0.05) / (lo + 0.05)).toFixed(2); };

async function openTown() {
  await page.locator('[data-action="open:town"]').click();
  await page.locator('#dialog[data-panel="town"]').waitFor();
  await page.waitForTimeout(700);
}

try {
  await page.goto(`http://127.0.0.1:${PORT}/`, {waitUntil: 'domcontentloaded'});
  await page.locator('#loading').waitFor({state: 'hidden', timeout: 120000});
  await enterHotel(page);
  await page.waitForTimeout(600);
  await openTown();

  R.viewport = await page.evaluate(() => ({w: innerWidth, h: innerHeight, dpr: devicePixelRatio}));

  R.geom = {
    modalLayer: await rectOf('#modal-layer'),
    dialog: await rectOf('#dialog'),
    header: await rectOf('#dialog[data-panel="town"] #dialog-header'),
    title: await rectOf('#dialog-title'),
    kicker: await rectOf('#dialog-header .kicker'),
    sub: await rectOf('#dialog-header .sub'),
    close: await rectOf('#dialog-header .close'),
    body: await rectOf('#dialog[data-panel="town"] #dialog-body'),
    mapLayer: await rectOf('#dialog[data-panel="town"] .town-map-layer'),
    sheet: await rectOf('#dialog[data-panel="town"] .town-sheet'),
    pinsBox: await rectOf('#dialog[data-panel="town"] .town-pins'),
    tabs: await rectOf('#dialog[data-panel="town"] .tabs'),
  };
  R.dialogCS = await cs('#dialog', ['border-radius', 'border-top-width', 'border-image-source', 'border-image-slice', 'border-image-width', 'overflow', 'padding', 'height', 'max-height', 'width', 'background-image', 'background-size', 'background-position', 'background-clip', 'background-origin', 'position', 'box-sizing']);
  R.mapLayerCS = await cs('.town-map-layer', ['display', 'border-radius']);
  R.bodyCS = await cs('#dialog[data-panel="town"] #dialog-body', ['padding', 'overflow', 'position', 'max-height', 'height']);
  R.sheetCS = await cs('.town-sheet', ['position', 'bottom', 'left', 'right', 'max-height', 'overflow', 'overflow-y', 'background-color', 'background-image', 'padding', 'z-index']);
  R.titleCS = await cs('#dialog-title', ['font-size', 'color', 'font-family', 'text-shadow', 'line-height']);
  R.kickerCS = await cs('#dialog-header .kicker', ['font-size', 'color', 'text-shadow', 'letter-spacing']);
  R.subCS = await cs('#dialog-header .sub', ['font-size', 'color', 'text-shadow']);
  R.closeCS = await cs('#dialog-header .close', ['color', 'font-size', 'background-color', 'text-shadow', 'right', 'top', 'position']);

  R.paintedLayers = await page.evaluate(() => {
    const d = document.querySelector('#dialog'); const dr = d.getBoundingClientRect();
    return [...d.querySelectorAll('*')].map(el => {
      const c = getComputedStyle(el); const r = el.getBoundingClientRect();
      const paints = (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none');
      return paints ? {tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 40), bg: c.backgroundColor, img: c.backgroundImage.slice(0, 60), radius: c.borderRadius, box: [+r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)], coversDialogWidth: Math.abs(r.width - dr.width) < 1.5} : null;
    }).filter(Boolean);
  });

  R.pins = await page.evaluate(() => [...document.querySelectorAll('.town-pin')].map(el => {
    const r = el.getBoundingClientRect(); const c = getComputedStyle(el);
    return {label: el.textContent.trim(), focus: el.dataset.focus, css: el.style.left + '/' + el.style.top, x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), cx: +(r.x + r.width / 2).toFixed(1), cy: +(r.y + r.height / 2).toFixed(1), color: c.color, fontSize: c.fontSize, letterSpacing: c.letterSpacing, textShadow: c.textShadow, pressed: el.getAttribute('aria-pressed'), fontFamily: c.fontFamily};
  }));
  R.pinPct = R.pins.map(p => ({label: p.label, pctX: +(((p.cx - R.geom.dialog.x) / R.geom.dialog.w) * 100).toFixed(1), pctY: +(((p.cy - R.geom.dialog.y) / R.geom.dialog.h) * 100).toFixed(1)}));
  R.tabs = await page.evaluate(() => [...document.querySelectorAll('#dialog[data-panel="town"] .tabs button')].map(el => {
    const r = el.getBoundingClientRect(); const c = getComputedStyle(el);
    return {text: el.textContent.trim(), x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), r: +r.right.toFixed(1), color: c.color, fontSize: c.fontSize, active: el.classList.contains('active'), bgImg: c.backgroundImage.slice(0, 40), textShadow: c.textShadow};
  }));
  R.detail = await page.evaluate(() => {
    const s = document.querySelector('#dialog[data-panel="town"] .town-layout section');
    if (!s) return null;
    const out = {};
    const r = s.getBoundingClientRect(); out.sectionRect = [+r.x.toFixed(1), +r.y.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)];
    for (const [k, el] of [['h3', s.querySelector('h3')], ['p', s.querySelector('p')]]) {
      if (!el) continue;
      const rr = el.getBoundingClientRect(); const c = getComputedStyle(el);
      out[k] = {text: el.textContent.trim().slice(0, 60), rect: [+rr.x.toFixed(1), +rr.y.toFixed(1), +rr.width.toFixed(1), +rr.height.toFixed(1)], color: c.color, fontSize: c.fontSize, lineHeight: c.lineHeight, textShadow: c.textShadow};
    }
    return out;
  });

  R.overflow = await page.evaluate(() => {
    const d = document.querySelector('#dialog'); const dr = d.getBoundingClientRect(); const out = [];
    for (const el of d.querySelectorAll('*')) {
      const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue;
      const o = {right: +(r.right - dr.right).toFixed(1), left: +(dr.left - r.left).toFixed(1), bottom: +(r.bottom - dr.bottom).toFixed(1), top: +(dr.top - r.top).toFixed(1)};
      if (o.right > 0.5 || o.left > 0.5 || o.bottom > 0.5 || o.top > 0.5) out.push({tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 50), text: (el.textContent || '').trim().slice(0, 30), ...o});
    }
    return out;
  });
  R.sheetScroll = await page.evaluate(() => {
    const s = document.querySelector('.town-sheet'); if (!s) return null;
    const c = getComputedStyle(s);
    return {scrollH: s.scrollHeight, clientH: s.clientHeight, scrollW: s.scrollWidth, clientW: s.clientWidth, overflowY: c.overflowY, clipped: s.scrollHeight > s.clientHeight + 1};
  });

  const d = R.geom.dialog;
  await page.screenshot({path: `${SHOTS}/town-panel-whole.png`});
  await page.screenshot({path: `${SHOTS}/town-zoom-topright.png`, clip: {x: d.r - 480, y: d.y, width: 480, height: 320}});
  await page.screenshot({path: `${SHOTS}/town-zoom-bottomleft.png`, clip: {x: d.x, y: d.b - 380, width: 560, height: 380}});
  await page.screenshot({path: `${SHOTS}/town-corner-tl.png`, clip: {x: d.x - 8, y: d.y - 8, width: 96, height: 96}});
  await page.screenshot({path: `${SHOTS}/town-corner-tr.png`, clip: {x: d.r - 88, y: d.y - 8, width: 96, height: 96}});
  await page.screenshot({path: `${SHOTS}/town-corner-bl.png`, clip: {x: d.x - 8, y: d.b - 88, width: 96, height: 96}});
  await page.screenshot({path: `${SHOTS}/town-corner-br.png`, clip: {x: d.r - 88, y: d.b - 88, width: 96, height: 96}});

  const clip = {x: d.x, y: d.y, width: d.w, height: d.h};
  const conv = (r, dx, dy) => ({x: r[0] - dx, y: r[1] - dy, w: r[2], h: r[3]});
  const boxes = {};
  for (const p of R.pins) boxes['pin:' + p.label] = conv([p.x, p.y, p.w, p.h], clip.x, clip.y);
  for (const t of R.tabs) boxes['tab:' + t.text.slice(0, 14)] = conv([t.x, t.y, t.w, t.h], clip.x, clip.y);
  if (R.detail?.h3) boxes['detail-h3'] = conv(R.detail.h3.rect, clip.x, clip.y);
  if (R.detail?.p) boxes['detail-p'] = conv(R.detail.p.rect, clip.x, clip.y);
  if (R.geom.kicker) boxes['kicker'] = conv([R.geom.kicker.x, R.geom.kicker.y, R.geom.kicker.w, R.geom.kicker.h], clip.x, clip.y);
  if (R.geom.sub) boxes['sub'] = conv([R.geom.sub.x, R.geom.sub.y, R.geom.sub.w, R.geom.sub.h], clip.x, clip.y);
  if (R.geom.title) boxes['title'] = conv([R.geom.title.x, R.geom.title.y, R.geom.title.w, R.geom.title.h], clip.x, clip.y);
  if (R.geom.close) boxes['close'] = conv([R.geom.close.x, R.geom.close.y, R.geom.close.w, R.geom.close.h], clip.x, clip.y);

  const full = await page.screenshot({clip});
  await page.addStyleTag({content: '#dialog[data-panel=town] .town-pin,#dialog[data-panel=town] .town-sheet,#dialog[data-panel=town] #dialog-header{visibility:hidden!important}'});
  await page.waitForTimeout(150);
  const bare = await page.screenshot({clip});
  await writeFile(`${OUT}/_contrast-full.png`, full);
  await writeFile(`${OUT}/_contrast-bare.png`, bare);
  const scale = 2;
  const fullS = await stats(full, boxes, scale);
  const bareS = await stats(bare, boxes, scale);
  R.contrastImg = {imgW: fullS.imgW, imgH: fullS.imgH, scale};
  R.contrast = {};
  for (const k of Object.keys(boxes)) {
    const f = fullS.boxes[k], b = bareS.boxes[k];
    if (!f || !b) continue;
    R.contrast[k] = {ink_p02: f.p02, ink_p02Lum: f.p02Lum, ink_p50Lum: f.p50Lum, backdrop_avg: b.avg, backdrop_p50: b.p50, backdropP50Lum: b.p50Lum, backdropP90: b.p90, backdropP90Lum: b.p90Lum, ratio_ink_vs_backdropP90: contrast(f.p02Lum, b.p90Lum), ratio_ink_vs_backdropP50: contrast(f.p02Lum, b.p50Lum)};
  }

  R.errorsByState.default = [...errors];
  await writeFile(`${OUT}/_probe-default.json`, JSON.stringify(R, null, 2));
  console.log(JSON.stringify(R, null, 2));
} catch (e) {
  console.error('FAILED', String(e));
  await page.screenshot({path: `${SHOTS}/town-panel-FAILURE.png`}).catch(() => {});
  console.log(JSON.stringify({errors, partial: R}, null, 2));
} finally {
  await browser.close();
}
