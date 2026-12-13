const {contextBridge,ipcRenderer}=require('electron');

// Expose operations, never ipcRenderer itself, arbitrary paths, channels or code.
contextBridge.exposeInMainWorld('desktopHotel',Object.freeze({
 readSave:()=>ipcRenderer.invoke('hotel:read-save'),
 writeSave:raw=>{
  if(typeof raw!=='string'||raw.length>3_000_000)return Promise.resolve({ok:false,error:'Save exceeds the permitted size.'});
  return ipcRenderer.invoke('hotel:write-save',raw);
 }
}));
