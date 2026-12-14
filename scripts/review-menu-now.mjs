import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as engine from '../src/engine.mjs';
import {enterHotel} from './review-common.mjs';
process.env.PORT='5255';await import('./serve.mjs');
const exe=process.env.PLAYWRIGHT_EXECUTABLE||'C:/Users/Lenovo/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(exe)?{executablePath:exe}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const dir='documentation/screenshots/';
const snap=async n=>{await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.offsetWidth).map(i=>i.decode()))});await page.screenshot({path:dir+n+'.png'})};
try{
 await page.goto('http://127.0.0.1:5255/',{waitUntil:'domcontentloaded'});
 await page.locator('#opening').waitFor({timeout:20000});
 await snap('opening-buttons');
 await page.locator('[data-action="opening-settings"]').click();
 await snap('settings-now');
 await page.keyboard.press('Escape');await enterHotel(page);
 await page.locator('[data-action="open:town"]').click({timeout:4000});await snap('town');
 await page.keyboard.press('Escape');
 await page.locator('[data-action="nav:kitchen"]').click({timeout:4000});await snap('kitchen');
 await page.reload();await page.locator('#opening').waitFor({timeout:15000});await snap('opening-return');
 console.log(errors);
}finally{await browser.close()}
process.exit(0)
