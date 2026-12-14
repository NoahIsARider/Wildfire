// Can the player back out of "Begin a new story" and return to the title screen?
import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
const BASE='http://127.0.0.1:5302/';
const executable='C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(executable)?{executablePath:executable}:{}),args:['--no-proxy-server']});
const ctx=await browser.newContext({viewport:{width:1600,height:1000}});
const page=await ctx.newPage();
await page.goto(BASE);
await page.locator('#opening').waitFor({state:'visible',timeout:180000});
await page.waitForTimeout(600);
await page.locator('[data-action="opening-new"]').click();
await page.waitForTimeout(500);
const before=await page.evaluate(()=>({openingHidden:document.querySelector('#opening').hidden,title:document.querySelector('#dialog-title').textContent,closed:document.querySelector('#dialog-header .close')?1:0}));
// find the cancel/close control
const buttons=await page.evaluate(()=>[...document.querySelectorAll('#dialog-body button, #dialog-header button')].map(e=>e.textContent.trim()).slice(0,10));
await page.keyboard.press('Escape');
await page.waitForTimeout(500);
const after=await page.evaluate(()=>({openingHidden:document.querySelector('#opening').hidden,modalHidden:document.querySelector('#modal-layer').hidden,minutes:hotel.snapshot().minutes,day:hotel.snapshot().day}));
await page.waitForTimeout(2500);
const later=await page.evaluate(()=>({minutes:hotel.snapshot().minutes}));
console.log(JSON.stringify({before,buttons,after,later,clockRuns:later.minutes!==after.minutes},null,1));
await page.screenshot({path:'review/audits/shots/21-after-backing-out-of-newgame.png'});
await browser.close();
