import {app,BrowserWindow,ipcMain,protocol,shell,session,dialog,screen} from 'electron';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {SaveStore,DESKTOP_SCHEME,DESKTOP_ENTRY,isTrustedRendererURL,isAllowedExternalURL,resolveAssetPath} from './save-store.mjs';

// This origin is independent of installation path and cannot collide with a web server.
protocol.registerSchemesAsPrivileged([{scheme:DESKTOP_SCHEME,privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setName('Wildfire');
// Explicit opt-in for isolated executable QA; ordinary players use userData.
if(process.env.WILDFIRE_REVIEW_USER_DATA){
 if(!path.isAbsolute(process.env.WILDFIRE_REVIEW_USER_DATA))throw new Error('Review userData must be an absolute directory');
 app.setPath('userData',process.env.WILDFIRE_REVIEW_USER_DATA);
}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const bundle=path.join(root,'dist');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.wav':'audio/wav','.ogg':'audio/ogg','.mp3':'audio/mpeg','.woff2':'font/woff2','.ttf':'font/ttf','.webmanifest':'application/manifest+json'};
const csp="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; media-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'none'; form-action 'none'";
let window,store,engine,closing=false,nativeCloseAllowed=false;
function trusted(event){
 const frame=event.senderFrame;
 return !!window&&!window.isDestroyed()&&event.sender===window.webContents&&frame&&!frame.detached&&frame===window.webContents.mainFrame&&isTrustedRendererURL(frame.url);
}
function failure(){return {ok:false,error:'Progress could not be saved. Please export a copy from Settings and try again.'};}
function openExternal(url){if(isAllowedExternalURL(url))void shell.openExternal(url).catch(()=>{});}

async function createWindow(){
 // Size the client area in whole 8:5 units, leaving space for window chrome.
 const area=screen.getPrimaryDisplay().workAreaSize;
 const unit=Math.max(1,Math.floor(Math.min(200,(area.width-80)/8,(area.height-80)/5)));
 const windowWidth=8*unit,windowHeight=5*unit;
 window=new BrowserWindow({title:'A Hotel for Strangers',icon:path.join(bundle,'assets','app','wildfire.ico'),width:windowWidth,height:windowHeight,useContentSize:true,minWidth:Math.min(960,windowWidth),minHeight:Math.min(600,windowHeight),backgroundColor:'#222722',show:false,autoHideMenuBar:true,webPreferences:{preload:path.join(root,'electron','preload.cjs'),contextIsolation:true,sandbox:true,nodeIntegration:false,webviewTag:false,allowRunningInsecureContent:false}});
 window.setMenu(null);

 window.webContents.setWindowOpenHandler(({url})=>{if(isTrustedRendererURL(window.webContents.getURL()))openExternal(url);return {action:'deny'};});
 window.webContents.on('will-navigate',(event,url)=>{event.preventDefault();if(isTrustedRendererURL(window.webContents.getURL()))openExternal(url);});
 window.webContents.on('will-attach-webview',event=>event.preventDefault());
 window.once('ready-to-show',()=>{
  // Windows may constrain the outer frame. Measure the actual title bar
  // and borders at the current DPI before showing the first frame.
  for(let pass=0;pass<3;pass++){
   const [w,h]=window.getContentSize();
   if(Math.abs(w-h*1.6)<2)break;
   const [outerW,outerH]=window.getSize();
   window.setSize(outerW+windowWidth-w,outerH+windowHeight-h);
  }
  window.center();
  window.show();
 });
 // The renderer saves after actions and periodically. Capture the final diagnostic
 // snapshot as well, so closing during a walk does not discard the last seconds.
 window.on('close',event=>{
  if(closing)return;event.preventDefault();closing=true;
  const finish=async()=>{
   try{
    const snapshot=nativeCloseAllowed?await Promise.race([window.webContents.executeJavaScript('globalThis.hotel?.snapshot?.() ?? null'),new Promise(resolve=>setTimeout(()=>resolve(null),2000))]):null;
    if(snapshot)await store.write(engine.encodeSave(snapshot));
    await store.flush();
   }catch{dialog.showErrorBox('Save could not be completed','Your previous valid save is preserved. Keep a portable export from Settings if disk access is unavailable.');}
   if(!window.isDestroyed())window.destroy();
  };void finish();
 });
 await window.loadURL(DESKTOP_ENTRY);
}

if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(window&&!window.isDestroyed()){if(window.isMinimized())window.restore();window.focus();}});
 app.whenReady().then(async()=>{
  app.setAppUserModelId('org.wildfire.hotel');
  engine=await import(pathToFileURL(path.join(bundle,'src','engine.mjs')).href);
  store=new SaveStore({directory:path.join(app.getPath('userData'),'saves'),validate:engine.decodeSave});
  session.defaultSession.setPermissionRequestHandler((_webContents,_permission,callback)=>callback(false));
  session.defaultSession.setPermissionCheckHandler(()=>false);
  protocol.handle(DESKTOP_SCHEME,async request=>{
   try{
    if(request.method!=='GET')return new Response('Method not allowed',{status:405});
    const filename=resolveAssetPath(request.url,bundle),data=await readFile(filename);
    return new Response(data,{headers:{'Content-Type':mime[path.extname(filename).toLowerCase()]||'application/octet-stream','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff'}});
   }catch{return new Response('Resource not available',{status:404});}
  });
  ipcMain.handle('hotel:read-save',async event=>{if(!trusted(event))return {ok:false,error:'Untrusted save request'};try{const result=await store.read();nativeCloseAllowed=result.ok;return result;}catch{nativeCloseAllowed=false;return {ok:false,error:'Saved progress could not be read. Existing files were preserved.'};}});
  ipcMain.handle('hotel:write-save',async(event,raw)=>{if(!trusted(event))return {ok:false,error:'Untrusted save request'};try{const result=await store.write(raw);nativeCloseAllowed=true;return result;}catch{return failure();}});
  await createWindow();
 }).catch(error=>{dialog.showErrorBox('Wildfire could not start','The installed game bundle is incomplete. Please reinstall the complete game folder.');console.error(error);app.quit();});
 app.on('window-all-closed',()=>app.quit());
}
