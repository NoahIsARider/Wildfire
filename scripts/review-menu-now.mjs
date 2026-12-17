import {chromium} from '@playwright/test';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {tales} from '../src/bonfire.mjs';

process.env.PORT='5255';await import('./serve.mjs');
const exe=process.env.PLAYWRIGHT_EXECUTABLE||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await chromium.launch({headless:true,...(existsSync(exe)?{executablePath:exe}:{}),args:['--no-proxy-server']});
const page=await browser.newPage({viewport:{width:1600,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(console.error(e)||e.message));
const dir='documentation/screenshots/';
const snap=async n=>{await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.offsetWidth).map(async i=>{const src=i.src;try{await i.decode()}catch(e){if(i.isConnected&&i.src===src)throw Error(src)}}))});await page.screenshot({path:dir+n+'.png'})};
try{
 await page.goto('http://127.0.0.1:5255/',{waitUntil:'domcontentloaded'});
 await page.locator('#opening').waitFor({timeout:20000});
 page.setDefaultTimeout(5000);
 const click=a=>page.locator('[data-action="'+a+'"]:visible').first().click();
 await snap('opening-buttons');
 await click('opening-fire'); await snap('bonfire-poster');await click('fire-back');
 await page.locator('[data-action="opening-settings"]').click();
 await snap('settings-now');
 await page.keyboard.press('Escape');await click('opening-new');await click('newgame');
 await page.locator('[data-action="open:town"]').click({timeout:4000});await snap('town');
 await page.keyboard.press('Escape');
 await page.locator('[data-action="nav:kitchen"]').click({timeout:4000});await snap('kitchen');
 await page.reload();await page.locator('#opening').waitFor({timeout:25000});await snap('opening-return');
 await click('opening-fire');await click('fire-enter');
 await page.keyboard.press('Escape');await click('nav:lobby');await click('open:bonfire');
 await snap('bonfire-stories');await click('fire-book:odyssey');
 for(const i of [0,1,2])await click('fire-read:'+i);
 await click('fire-choose:0');
 assert.equal(await page.locator('text=A letter will arrive tomorrow.').count(),1);
 await page.keyboard.press('Escape');await click('nav:kitchen');await click('open:recipes');await snap('bonfire-kitchen');
 await page.keyboard.press('Escape');await click('nav:lobby');await click('open:settings');await click('open:sleep');await click('sleep');
 await page.reload();await page.locator('#opening').waitFor({timeout:25000});
 await click('opening-begin');await click('open:bonfire');await click('fire-book:odyssey');
 assert.equal(await page.locator('.first-letter').textContent(),tales[0].choices[0].letter);
 await click('fire-go:garden');
 await page.locator('#visit-room').scrollIntoViewIfNeeded();
 await click('fire-visit:0');
 await page.getByText('Return tomorrow for the morning post.').waitFor();
 await snap('bonfire-visit');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
process.exit(0)
