import {mkdir,open,readFile,rename,stat,unlink} from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';

export const MAX_SAVE_BYTES=3_000_000;
export const DESKTOP_SCHEME='hotel';
export const DESKTOP_ORIGIN='hotel://app';
export const DESKTOP_ENTRY=DESKTOP_ORIGIN+'/index.html';

export function isTrustedRendererURL(value){
 try{const url=new URL(value);return url.protocol===DESKTOP_SCHEME+':'&&url.hostname==='app'&&!url.port&&!url.username&&!url.password&&['/','/index.html'].includes(url.pathname);}catch{return false;}
}
export function isAllowedExternalURL(value){
 try{const url=new URL(value);return typeof value==='string'&&value.length<=4096&&url.protocol==='https:'&&!!url.hostname&&!url.username&&!url.password;}catch{return false;}
}
export function resolveAssetPath(value,root){
 if(typeof value!=='string'||!path.isAbsolute(root))throw new Error('Invalid asset request');
 let decoded;
 try{decoded=decodeURIComponent(value);}catch{throw new Error('Malformed asset URL');}
 if(decoded.includes('\0')||decoded.includes('\\')||/(?:^|\/)\.\.(?:\/|$)/.test(decoded))throw new Error('Unsafe asset path');
 const url=new URL(value);
 if(url.protocol!==DESKTOP_SCHEME+':'||url.hostname!=='app'||url.port||url.username||url.password)throw new Error('Untrusted asset origin');
 const pathname=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
 const absolute=path.resolve(root,'.'+pathname),relative=path.relative(root,absolute);
 if(!relative||relative.startsWith('..')||path.isAbsolute(relative))throw new Error('Asset escapes application bundle');
 const allowed=new Set(['.html','.css','.mjs','.js','.json','.png','.jpg','.jpeg','.webp','.gif','.wav','.ogg','.mp3','.woff2','.ttf','.webmanifest']);
 if(!allowed.has(path.extname(absolute).toLowerCase()))throw new Error('Unsupported asset type');
 return absolute;
}

export class SaveStore{
 constructor({directory,validate,maxBytes=MAX_SAVE_BYTES}){
  if(!path.isAbsolute(directory)||typeof validate!=='function')throw new Error('SaveStore needs a fixed directory and validator');
  this.directory=directory;this.validate=validate;this.maxBytes=maxBytes;
  this.primary=path.join(directory,'hotel.json');this.backup=path.join(directory,'hotel.backup.json');this.pending=Promise.resolve();
 }
 _check(raw){
  if(typeof raw!=='string'||Buffer.byteLength(raw,'utf8')>this.maxBytes)throw new Error('Save exceeds the permitted size');
  this.validate(raw);return raw;
 }
 _enqueue(operation){const task=this.pending.then(operation);this.pending=task.catch(()=>{});return task;}
 async _readValid(filename){
  try{const info=await stat(filename);if(!info.isFile()||info.size>this.maxBytes)throw new Error('Invalid save file');const raw=await readFile(filename,'utf8');return {kind:'valid',raw:this._check(raw)};}
  catch(error){return {kind:error.code==='ENOENT'?'missing':'invalid'};}
 }
 async _atomicWrite(filename,raw){
  const temporary=path.join(this.directory,`.hotel-${randomUUID()}.tmp`);let handle;
  try{
   handle=await open(temporary,'wx',0o600);await handle.writeFile(raw,'utf8');await handle.sync();await handle.close();handle=null;
   await rename(temporary,filename);
  }finally{if(handle)await handle.close().catch(()=>{});await unlink(temporary).catch(error=>{if(error.code!=='ENOENT')throw error;});}
 }
 read(){return this._enqueue(async()=>{
  const primary=await this._readValid(this.primary);
  if(primary.kind==='valid')return {ok:true,raw:primary.raw,source:'primary',recovered:false};
  const backup=await this._readValid(this.backup);
  if(backup.kind==='valid')return {ok:true,raw:backup.raw,source:'backup',recovered:true};
  if(primary.kind==='missing'&&backup.kind==='missing')return {ok:true,raw:null,source:'none',recovered:false};
  return {ok:false,raw:null,source:'unreadable',recovered:false,error:'Saved progress could not be read. Existing files were preserved.'};
 });}
 write(raw){return this._enqueue(async()=>{
  this._check(raw);await mkdir(this.directory,{recursive:true});
  const old=await this._readValid(this.primary);
  if(old.kind==='valid')await this._atomicWrite(this.backup,old.raw);
  await this._atomicWrite(this.primary,raw);return {ok:true,bytes:Buffer.byteLength(raw,'utf8')};
 });}
 flush(){return this.pending;}
}
