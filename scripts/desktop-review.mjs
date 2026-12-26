// Real packaged-executable QA. Uses Playwright's documented experimental Electron
// API; no development server, mocked renderer bridge, or system-browser launch.
import {_electron as electron} from '@playwright/test';
import assert from 'node:assert/strict';
import {access,mkdir,mkdtemp,readFile,writeFile,rename,rmdir,stat} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {enterHotel} from './review-common.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const executable=path.resolve(process.argv[2]||path.join(root,'release','desktop','Wildfire-win32-x64','Wildfire.exe'));
if(process.platform!=='win32')throw new Error('Run this packaged Windows smoke test on Windows.');
await access(executable);
await mkdir(path.join(root,'.tmp'),{recursive:true});
await mkdir(path.join(root,'review','desktop'),{recursive:true});
const reviewRoot=await mkdtemp(path.join(root,'.tmp','desktop-review-'));
const report={executable,executableSha256:createHash('sha256').update(await readFile(executable)).digest('hex'),platform:process.platform,windows:os.release(),started:new Date().toISOString(),isolatedUserData:reviewRoot,checks:[],errors:[],limitations:['Playwright experimental Electron automation launches the actual packaged executable with debugging arguments.','External browser and native error dialogs are intercepted in the main process solely to observe requests without opening OS windows.','This is automated smoke coverage on this Windows host, not clean-machine, hardware, Steam-client, accessibility or human quality certification.']};
report.bundleSha256=createHash('sha256').update(await readFile(path.join(path.dirname(executable),'resources','app.asar'))).digest('hex');
let running=null,page=null;
const record=(condition,message)=>{assert.ok(condition,message);report.checks.push(message);console.log('PASS '+message);};
async function profile(name){const directory=path.join(reviewRoot,name);await mkdir(directory,{recursive:true});return directory;}
async function launch(directory){
 const env=Object.fromEntries(Object.entries(process.env).filter(([,v])=>typeof v==='string'));
 delete env.ELECTRON_RUN_AS_NODE;delete env.NODE_OPTIONS;delete env.ELECTRON_NO_ASAR;
 env.WILDFIRE_REVIEW_USER_DATA=directory;
 running=await electron.launch({executablePath:executable,args:[],cwd:path.dirname(executable),env,chromiumSandbox:true,timeout:60000});
 page=await running.firstWindow({timeout:60000});page.setDefaultTimeout(20000);
 page.on('pageerror',error=>report.errors.push(error.message));
 await page.waitForFunction(()=>!!globalThis.hotel,null,{timeout:60000});
 await page.locator('#loading').waitFor({state:'hidden',timeout:60000});await enterHotel(page);
 await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:60000});
 const paths=await running.evaluate(({app})=>({packaged:app.isPackaged,appPath:app.getAppPath(),userData:app.getPath('userData'),electron:process.versions.electron,chromium:process.versions.chrome}));
 assert.equal(paths.packaged,true,'Review must launch the packaged executable');
 assert.equal(path.resolve(paths.userData),path.resolve(directory),'Review override must isolate real user progress');
 report.runtime=paths;
 await running.evaluate(({dialog,shell})=>{
  globalThis.__wildfireReview={external:[],dialogs:[]};
  shell.openExternal=async url=>{globalThis.__wildfireReview.external.push(url);};
  dialog.showErrorBox=(title,content)=>{globalThis.__wildfireReview.dialogs.push({title,content});};
 });
 return page;
}
async function closeNormally(){
 if(!running)return;
 const current=running;const closed=current.waitForEvent('close',{timeout:15000});
 const invoked=current.evaluate(({BrowserWindow})=>{BrowserWindow.getAllWindows()[0]?.close();});
 // The inspector can disappear before it acknowledges a successful final close.
 // Requiring the actual app-close event still catches a hung close handler.
 const completion=invoked.catch(()=>{});await closed;await completion;running=null;page=null;
}
async function settings(){
 if(await page.locator('#modal-layer').isVisible())await page.locator('#dialog [data-action="close"]').first().click();
 await page.locator('[data-action="open:settings"]').first().click();
}
async function snapshot(){return page.evaluate(()=>hotel.snapshot());}
async function encoded(money){return page.evaluate(async money=>{const engine=await import('/src/engine.mjs');const state=hotel.snapshot();state.money=money;return engine.encodeSave(state);},money);}
async function exists(filename){try{await stat(filename);return true;}catch(error){if(error.code==='ENOENT')return false;throw error;}}
async function primary(directory){return readFile(path.join(directory,'saves','hotel.json'),'utf8');}

try{
 const normal=await profile('normal');await launch(normal);
 record(page.url()==='hotel://app/index.html','Packaged app loads from its fixed secure local origin');
 const security=await running.evaluate(({BrowserWindow})=>{const p=BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences();return {contextIsolation:p.contextIsolation,sandbox:p.sandbox,nodeIntegration:p.nodeIntegration,webviewTag:p.webviewTag};});
 record(security.contextIsolation&&security.sandbox&&!security.nodeIntegration&&!security.webviewTag,'Native renderer keeps sandbox, context isolation and Node/webview denial enabled');
 const bridge=await page.evaluate(()=>({require:typeof globalThis.require,process:typeof globalThis.process,keys:Object.keys(desktopHotel).sort(),lang:document.documentElement.lang,text:document.body.innerText,styles:[...document.styleSheets].map(s=>s.href)}));
 record(bridge.require==='undefined'&&bridge.process==='undefined'&&JSON.stringify(bridge.keys)===JSON.stringify(['readSave','writeSave']),'Renderer exposes exactly the two save methods and no Node globals');
 record(bridge.lang==='en'&&!/[\u3400-\u9fff]/.test(bridge.text)&&bridge.styles.length>=4,'Packaged initial interface and stylesheet load are English');
 const fonts=await page.evaluate(async()=>{
  const faces=[...document.fonts].filter(face=>face.family==='WildfireHand').map(face=>({weight:face.weight,status:face.status}));
  const response=await fetch('/assets/fonts/Kalam-Regular.ttf');
  return {faces,mime:response.headers.get('content-type'),bytes:(await response.arrayBuffer()).byteLength,ok:response.ok};
 });
 report.fonts=fonts;
 const client=await page.evaluate(()=>[innerWidth,innerHeight]);
 console.log(client,await running.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].getContentBounds())); record(Math.abs(client[0]-1.6*client[1])<2,'Native client opens at the authored 16:10 ratio');
 record(['400','700'].every(weight=>fonts.faces.some(face=>face.weight===weight&&face.status==='loaded'))&&fonts.ok&&fonts.bytes>0&&fonts.mime?.includes('font/ttf'),'Native protocol serves the real local font and both handwriting weights are loaded before the opening scene is ready');
 const rasters=await page.evaluate(async()=>{
  const manifest=await fetch('/assets/manifest.json').then(r=>r.json()),failures=[];let next=0,decoded=0;
  async function worker(){while(next<manifest.length){const entry=manifest[next++];try{const image=new Image();image.src='/'+entry.path;await image.decode();if(!image.naturalWidth)throw new Error('Empty image');decoded++;}catch{failures.push(entry.path);}}}
  await Promise.all(Array.from({length:8},worker));return {total:manifest.length,decoded,failures};
 });
 report.rasters=rasters;record(rasters.total>0&&!rasters.failures.length&&rasters.decoded===rasters.total,'Every manifest raster decodes from the actual executable bundle');
 const start=await page.evaluate(()=>hotel.actors());
 await page.waitForFunction(before=>hotel.actors().actors.some(a=>before.actors.some(b=>a.id===b.id&&Math.hypot(a.x-b.x,a.y-b.y)>.15)),start,{timeout:15000});
 record(true,'Actual scene actors independently move in the packaged renderer');
 await page.keyboard.down('d');await page.waitForTimeout(500);await page.keyboard.up('d');
 await page.locator('[data-action="nav:rooms"]').click();await page.locator('[data-action="repair:3"]').click();
 await settings();await page.locator('[data-action="save"]').click();
 const saved=await snapshot();record(saved.money<250,'A real management action changes money before the native save');
 const native=await page.evaluate(()=>desktopHotel.readSave());record(native.ok&&!!native.raw,'Real IPC write is readable from the native store');
 const recoveryRaw=await encoded(123),primaryRaw=await encoded(321);
 await page.screenshot({path:path.join(root,'review','desktop','01-packaged-settings.png')});
 await closeNormally();record(await exists(path.join(normal,'saves','hotel.json')),'Normal window close leaves a durable native primary save');
 await launch(normal);const resumed=await snapshot();
 record(resumed.money===saved.money&&Math.hypot(resumed.player.x-saved.player.x,resumed.player.y-saved.player.y)<.001,'Normal executable restart preserves real management funds and player position');
 await closeNormally();

 const recovery=await profile('backup-recovery');await mkdir(path.join(recovery,'saves'));
 await writeFile(path.join(recovery,'saves','hotel.json'),'damaged primary');await writeFile(path.join(recovery,'saves','hotel.backup.json'),recoveryRaw);
 await launch(recovery);record((await snapshot()).money===123,'A damaged native primary restores the validated previous backup');
 record(/backup was recovered/i.test(await page.locator('#toast').innerText()),'Backup recovery is visibly identified to the player');
 await closeNormally();

 const damaged=await profile('unreadable-progress');await mkdir(path.join(damaged,'saves'));
 await writeFile(path.join(damaged,'saves','hotel.json'),'unreadable original');await writeFile(path.join(damaged,'saves','hotel.backup.json'),'unreadable backup');
 await launch(damaged);await settings();await page.locator('[data-action="save"]').click();
 record(/could not be read|preserv|saved progress/i.test(await page.locator('#toast').innerText()),'Unreadable native progress produces a visible preservation warning');
 await closeNormally();
 record(await primary(damaged)==='unreadable original'&&await readFile(path.join(damaged,'saves','hotel.backup.json'),'utf8')==='unreadable backup','Failed native startup read and normal close do not overwrite either unreadable save');
 await launch(damaged);await settings();await page.locator('[data-action="open:newgame"]').click();await page.locator('[data-action="newgame"]').click();
 await page.waitForFunction(async()=>{const saved=await desktopHotel.readSave();return saved.ok&&!!saved.raw;});
 record((await snapshot()).money===250,'An explicit new-story confirmation can recover native saving after unreadable progress');
 await closeNormally();

 const blocked=await profile('blocked-write');await mkdir(path.join(blocked,'saves'));
 await writeFile(path.join(blocked,'saves','hotel.json'),primaryRaw);await writeFile(path.join(blocked,'saves','hotel.backup.json'),recoveryRaw);
 await launch(blocked);await settings();
 const blockedPrimary=path.join(blocked,'saves','hotel.json');await rename(blockedPrimary,path.join(blocked,'saves','hotel.preserved.json'));await mkdir(blockedPrimary);
 await page.locator('[data-action="save"]').click();
 await page.waitForFunction(()=>document.querySelector('#toast').classList.contains('error')&&/could not be saved|could not be written|export/i.test(document.querySelector('#toast').textContent));
 record(true,'A real filesystem write obstruction produces a visible native save failure');
 await page.screenshot({path:path.join(root,'review','desktop','02-native-write-failure.png')});
 // Restore the exact reviewed obstruction before normal close; no permission
 // changes or recursive deletion are applied to any user-owned directory.
 await rmdir(blockedPrimary);await rename(path.join(blocked,'saves','hotel.preserved.json'),blockedPrimary);

 await page.evaluate(()=>{for(const url of ['https://example.com/wildfire-review','file:///C:/Windows/win.ini','http://example.com','javascript:void(0)'])window.open(url);});
 await page.waitForTimeout(400);
 const external=await running.evaluate(({BrowserWindow})=>({requests:globalThis.__wildfireReview.external,windows:BrowserWindow.getAllWindows().length}));
 record(external.windows===1&&external.requests.length===1&&external.requests[0]==='https://example.com/wildfire-review','External-window policy dispatches HTTPS only, denies other schemes and creates no extra app window');
 await page.evaluate(()=>{location.href='https://example.com/wildfire-navigation-review';});await page.waitForTimeout(300);
 const navigation=await running.evaluate(()=>globalThis.__wildfireReview.external);
 record(page.url()==='hotel://app/index.html'&&navigation.includes('https://example.com/wildfire-navigation-review'),'HTTPS navigation stays outside the game origin without opening an actual browser during QA');
 const badSave=await page.evaluate(()=>desktopHotel.writeSave('not a save'));record(!badSave.ok,'Native IPC rejects an invalid engine save without accepting a file path');
 await closeNormally();
 record(!report.errors.length,'Packaged review completes without renderer runtime errors');
 report.passed=report.checks.length;report.completed=new Date().toISOString();report.success=true;
}catch(error){
 report.success=false;report.failure=String(error);process.exitCode=1;
 if(page)await page.screenshot({path:path.join(root,'review','desktop','FAILURE.png')}).catch(()=>{});
 console.error(error);
}finally{
 if(running)await running.close().catch(()=>{});
 await writeFile(path.join(root,'review','desktop-review.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({success:report.success,passed:report.checks.length,report:'review/desktop-review.json',isolatedUserData:reviewRoot}));
}
