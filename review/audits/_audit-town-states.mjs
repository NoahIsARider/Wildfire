import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import {writeFile} from 'node:fs/promises';
import {enterHotel} from '../../scripts/review-common.mjs';
import {newGame, encodeSave} from '../../src/engine.mjs';

const PORT = process.env.PORT || '5301';
const OUT = 'review/audits';
const SHOTS = `${OUT}/shots`;
const exe = 'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser = await chromium.launch({headless: true, ...(existsSync(exe) ? {executablePath: exe} : {}), args: ['--no-proxy-server']});
const page = await browser.newPage({viewport: {width: 1600, height: 1000}, deviceScaleFactor: 1});
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
const S = {states: {}, errors: [], consoleWire: []};

const snap = async () => page.evaluate(() => {
  const d = document.querySelector('#dialog');
  if (!d) return null;
  const r = d.getBoundingClientRect();
  const sheet = d.querySelector('.town-sheet');
  const t = d.querySelector('.tabs');
  const pins = [...d.querySelectorAll('.town-pin')].map(el => { const b = el.getBoundingClientRect(); return {label: el.textContent.trim(), pressed: el.getAttribute('aria-pressed'), x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1)}; });
  const buttons = [...d.querySelectorAll('.town-sheet button, .town-sheet [data-town-id]')].map(el => { const b = el.getBoundingClientRect(); return {text: el.textContent.trim().slice(0, 44), disabled: el.disabled === true, x: +b.x.toFixed(1), y: +b.y.toFixed(1), h: +b.height.toFixed(1), b: +b.bottom.toFixed(1), bottomOverflow: +(b.bottom - r.bottom).toFixed(1)}; });
  return {
    panel: d.dataset.panel,
    dialog: {x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), r: +r.right.toFixed(1), b: +r.bottom.toFixed(1)},
    sheet: sheet ? {y: +sheet.getBoundingClientRect().y.toFixed(1), h: +sheet.getBoundingClientRect().height.toFixed(1), scrollH: sheet.scrollHeight, clientH: sheet.clientHeight, offsetW: sheet.offsetWidth, clientW: sheet.clientWidth, hiddenBelow: +(sheet.scrollHeight - sheet.clientHeight).toFixed(1)} : null,
    activeTab: d.querySelector('.tabs button.active')?.textContent.trim(),
    tabCount: d.querySelectorAll('.tabs button').length,
    pins, buttons,
    sheetText: sheet ? sheet.innerText.replace(/\s+/g, ' ').trim().slice(0, 300) : null,
    emptyStateVisible: !!d.querySelector('.town-sheet > p'),
    toast: (() => { const t2 = document.querySelector('#toast'); if (!t2) return null; const b = t2.getBoundingClientRect(); return {hidden: t2.hidden, text: t2.textContent.trim().slice(0, 60), x: +b.x.toFixed(1), y: +b.y.toFixed(1), w: +b.width.toFixed(1), h: +b.height.toFixed(1), zIndex: getComputedStyle(t2).zIndex}; })(),
  };
});

const mapSpace = () => page.evaluate(async () => {
  const d = document.querySelector('#dialog'); const dr = d.getBoundingClientRect();
  const img = new Image(); img.src = '/assets/v3/arrival/town-map.png'; await img.decode();
  const scale = Math.max(dr.width / img.naturalWidth, dr.height / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  const ox = (dr.width - dw) / 2, oy = (dr.height - dh) / 2;
  const pins = [...document.querySelectorAll('.town-pin')].map(el => {
    const b = el.getBoundingClientRect();
    const cx = b.x + b.width / 2 - dr.x, cy = b.y + b.height / 2 - dr.y;
    return {label: el.textContent.trim(), imgX: +((cx - ox) / scale).toFixed(1), imgY: +((cy - oy) / scale).toFixed(1), imgPctX: +(((cx - ox) / dw) * 100).toFixed(2), imgPctY: +(((cy - oy) / dh) * 100).toFixed(2)};
  });
  return {natural: [img.naturalWidth, img.naturalHeight], dialog: [dr.width, dr.height], aspectDialog: +(dr.width / dr.height).toFixed(3), aspectImage: +(img.naturalWidth / img.naturalHeight).toFixed(3), drawn: [+dw.toFixed(1), +dh.toFixed(1)], offsets: [+ox.toFixed(1), +oy.toFixed(1)], croppedPx: [+Math.abs(Math.min(0, ox)).toFixed(1), +Math.abs(Math.min(0, oy)).toFixed(1)], pins};
});

try {
  await page.goto(`http://127.0.0.1:${PORT}/`, {waitUntil: 'domcontentloaded'});
  await page.locator('#loading').waitFor({state: 'hidden', timeout: 120000});
  await enterHotel(page);
  await page.waitForTimeout(500);
  const openTown = async () => { await page.locator('[data-action="open:town"]').click(); await page.locator('#dialog[data-panel="town"]').waitFor(); await page.waitForTimeout(700); };
  const mark = name => { if (S.states[name]) S.states[name].newErrors = [...errors]; else S.states[name] = {newErrors: [...errors]}; };

  // 1 default
  await openTown();
  S.states.default = await snap();
  S.mapSpace1600 = await mapSpace();
  await page.screenshot({path: `${SHOTS}/state-1-default.png`});
  mark('default');

  // 2 click a neighbor (June Alder pin)
  await page.locator('.town-pin', {hasText: 'June Alder'}).click();
  await page.waitForTimeout(600);
  S.states['neighbor-click'] = await snap();
  await page.screenshot({path: `${SHOTS}/state-2-neighbor-clicked.png`});
  mark('neighbor-click');

  // 3 promises tab (empty)
  await page.locator('[data-town-tab="promises"]').click();
  await page.waitForTimeout(500);
  S.states['promises-empty'] = await snap();
  await page.screenshot({path: `${SHOTS}/state-3-promises.png`});
  mark('promises-empty');

  // 4 hotel projects
  await page.locator('[data-town-tab="projects"]').click();
  await page.waitForTimeout(500);
  S.states.projects = await snap();
  await page.screenshot({path: `${SHOTS}/state-4-projects.png`});
  mark('projects');

  // 5 calendar
  await page.locator('[data-town-tab="calendar"]').click();
  await page.waitForTimeout(500);
  S.states.calendar = await snap();
  await page.screenshot({path: `${SHOTS}/state-5-calendar.png`});
  mark('calendar');

  // 6 toast while the panel is open: real handler path (bad save file), which is the
  // only path that survives app.mjs:59 `if(!message||panel&&!error)return`.
  await page.locator('#import-file').setInputFiles({name: 'not-a-save.json', mimeType: 'application/json', buffer: Buffer.from('{"nope":true}')});
  await page.waitForTimeout(700);
  S.states['toast-during-panel'] = await snap();
  await page.screenshot({path: `${SHOTS}/state-6-toast.png`});
  mark('toast');

  // 7 Escape closes
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  S.escape = {dialogStillOpen: await page.locator('#dialog').isVisible().catch(() => false), dialogCount: await page.locator('#dialog[data-panel="town"]').count(), modalVisible: await page.locator('#modal-layer').isVisible().catch(() => false), panelState: await page.evaluate(() => window.hotel.mode.panel)};
  await page.screenshot({path: `${SHOTS}/state-7-after-escape.png`});
  mark('escape');

  // 8 winter: import a day-49 save
  const winter = newGame(); winter.day = 49; winter.minutes = 700; winter.season = 'Winter';
  await page.locator('#import-file').setInputFiles({name: 'winter.json', mimeType: 'application/json', buffer: Buffer.from(encodeSave(winter))});
  await page.waitForFunction(() => window.hotel.snapshot().day === 49, null, {timeout: 15000});
  await openTown();
  S.states['winter'] = await snap();
  S.winterSeason = await page.evaluate(() => ({season: window.hotel.snapshot().season, sub: document.querySelector('#dialog-header .sub')?.textContent.trim()}));
  await page.screenshot({path: `${SHOTS}/state-8-winter.png`});
  mark('winter');

  // 9 aspect-ratio drift of the hand-placed labels
  await page.setViewportSize({width: 1280, height: 800});
  await page.waitForTimeout(500);
  S.mapSpace1280 = await mapSpace();
  S.states['1280x800'] = await snap();
  await page.screenshot({path: `${SHOTS}/state-9-1280x800.png`});
  await page.setViewportSize({width: 1024, height: 700});
  await page.waitForTimeout(500);
  S.mapSpace1024 = await mapSpace();
  S.states['1024x700'] = await snap();
  await page.screenshot({path: `${SHOTS}/state-10-1024x700.png`});
  await page.setViewportSize({width: 1600, height: 1000});
  await page.waitForTimeout(400);

  S.errors = errors;
  await writeFile(`${OUT}/_probe-states.json`, JSON.stringify(S, null, 2));
  console.log(JSON.stringify(S, null, 2).slice(0, 12000));
} catch (e) {
  console.error('FAILED', String(e));
  await page.screenshot({path: `${SHOTS}/state-FAILURE.png`}).catch(() => {});
  await writeFile(`${OUT}/_probe-states.json`, JSON.stringify({...S, failure: String(e), errors}, null, 2));
} finally {
  await browser.close();
}
