// Drive the logged-in ChatGPT web UI to produce art rasters.
// Usage: node scripts/generate-art-web.mjs <jobs.json>
// jobs.json: [{ "id": "name", "prompt": "…", "out": "art-source/v3/name.png" }]
// The browser must already be running with remote debugging on 9333.
import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const JOBS = process.argv[2];
if (!JOBS) { console.error('usage: node scripts/generate-art-web.mjs <jobs.json>'); process.exit(1); }
const jobs = JSON.parse(await readFile(JOBS, 'utf8'));
const CDP = process.env.CDP || 'http://[::1]:9333';

const browser = await chromium.connectOverCDP(CDP);
const ctx = browser.contexts()[0];
const page = ctx.pages().find(p => p.url().includes('chatgpt.com')) || ctx.pages()[0];
page.setDefaultTimeout(180000);

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

async function newChat() {
  await page.goto('https://chatgpt.com/?model=auto', { waitUntil: 'domcontentloaded' });
  await page.locator('div.ProseMirror[contenteditable="true"]').first().waitFor({ state: 'visible', timeout: 60000 });
  await page.waitForTimeout(1200);
}

async function ask(job) {
  const prompt = job.reference
    ? `Same art direction, palette, line weight, level of detail and viewpoint as the attached reference image. Only the season changes.\n\n${job.prompt}`
    : job.prompt;
  if (job.reference) {
    const input = page.locator('input[type="file"]').first();
    await input.setInputFiles(job.reference);
    await page.waitForTimeout(2500);
    log('reference attached', job.reference);
  }
  const box = page.locator('div.ProseMirror[contenteditable="true"]').first();
  await box.click();
  // Type as one paste so the composer keeps the whole prompt.
  await page.evaluate(text => {
    const el = document.querySelector('div.ProseMirror[contenteditable="true"]');
    el.focus();
    const dt = new DataTransfer(); dt.setData('text/plain', text);
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }, prompt);
  await page.waitForTimeout(400);
  const send = page.getByRole('button', { name: /发送|Send|发送消息/i }).last();
  if (await send.count()) await send.click({ timeout: 20000 }).catch(async () => { await page.keyboard.press('Enter'); });
  else await page.keyboard.press('Enter');
  log('prompt sent');
}

// Wait until the newest assistant image is present and generation has stopped.
async function waitForImage(required) {
  const started = Date.now();
  let last = '';
  while (Date.now() - started < 300000) {
    await page.waitForTimeout(3000);
    const state = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('main img')].filter(i => /blob:|files\.oaiusercontent/.test(i.currentSrc || i.src));
      const ready = imgs.filter(i => i.naturalWidth > 0);
      const busy = [...document.querySelectorAll('button')].some(b => /停止|Stop/.test(b.getAttribute('aria-label') || ''));
      const still = [...document.querySelectorAll('button')].some(b => /正在|生成中|Creating/i.test(b.textContent || ''));
      const lastImg = ready[ready.length - 1];
      return { count: ready.length, total: imgs.length, busy: busy || still, last: lastImg ? (lastImg.currentSrc || lastImg.src) : '' };
    });
    if (state.last !== last) { log('images', state.count, 'of', state.total, state.busy ? 'busy' : 'idle'); last = state.last; }
    if (state.count >= required && !state.busy) return state.last;
  }
  throw new Error('no image produced in 5 minutes');
}

async function saveImage(url, out) {
  // 1) blob/https fetch inside the page -> data URL (full resolution).
  const dataUrl = await page.evaluate(async src => {
    const res = await fetch(src, { credentials: 'include' });
    if (!res.ok) throw new Error('fetch ' + res.status);
    const buf = new Uint8Array(await res.arrayBuffer());
    let s = ''; const CH = 0x8000;
    for (let i = 0; i < buf.length; i += CH) s += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
    return 'data:image/png;base64,' + btoa(s);
  }, url);
  const b64 = dataUrl.split(',')[1];
  await mkdir(path.dirname(out), { recursive: true });
  await writeFile(out, Buffer.from(b64, 'base64'));
  return b64.length;
}

const results = [];
try {
  for (const job of jobs) {
    log('job', job.id);
    await newChat();
    const before = await page.evaluate(() => [...document.querySelectorAll('main img')].filter(i => /blob:|files\.oaiusercontent/.test(i.currentSrc || i.src)).length);
    await ask(job);
    const url = await waitForImage(job.reference ? 2 : 1);
    const bytes = await saveImage(url, job.out);
    log('saved', job.out, (bytes / 1365).toFixed(0), 'KiB');
    results.push({ id: job.id, out: job.out, ok: true });
  }
} catch (error) {
  log('FAILED', error.message);
  results.push({ ok: false, error: error.message });
} finally {
  await writeFile('.tmp/art-generation-results.json', JSON.stringify(results, null, 1));
  process.exit(0);
}
