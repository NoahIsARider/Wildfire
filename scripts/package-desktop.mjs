import {cp,mkdir,mkdtemp,readFile,writeFile,stat,rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {packager} from '@electron/packager';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const require=createRequire(import.meta.url);
const metadata=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
const electronVersion=require('electron/package.json').version;
const output=path.join(root,'release','desktop');
if(path.relative(root,output)!==path.join('release','desktop'))throw new Error('Invalid desktop output directory');
const temporaryRoot=path.join(root,'.tmp');
await stat(path.join(root,'dist','index.html'));
await stat(path.join(root,'dist','src','engine.mjs'));
const applicationIcon=path.join(root,'assets','app','wildfire.ico');
await stat(applicationIcon);
await mkdir(temporaryRoot,{recursive:true});
const staging=await mkdtemp(path.join(temporaryRoot,'desktop-'));
try{
 await cp(path.join(root,'dist'),path.join(staging,'dist'),{recursive:true});
 await cp(path.join(root,'electron'),path.join(staging,'electron'),{recursive:true});
 // Only the built game and the native shell enter the package. The repository,
 // credentials, review screenshots and development dependencies stay outside it.
 await writeFile(path.join(staging,'package.json'),JSON.stringify({name:'wildfire',productName:'A Hotel for Strangers',version:metadata.version,private:true,type:'module',main:'electron/main.mjs',description:metadata.description},null,2));
 const packages=await packager({electronZipDir:process.env.WILDFIRE_ELECTRON_ZIP_DIR,dir:staging,out:output,name:'Wildfire',executableName:'Wildfire',appVersion:metadata.version,electronVersion,platform:'win32',arch:'x64',icon:applicationIcon,asar:true,prune:true,overwrite:true,win32metadata:{CompanyName:'Wildfire',FileDescription:'A Hotel for Strangers',ProductName:'A Hotel for Strangers'}});
 await writeFile(path.join(output,'build-report.json'),JSON.stringify({version:metadata.version,electronVersion,platform:'win32',arch:'x64',packages,executables:packages.map(p=>path.join(p,'Wildfire.exe')),humanTested:false,steamReady:false},null,2));
 console.log(`Portable Windows game: ${packages.map(p=>path.join(p,'Wildfire.exe')).join(', ')}`);
 console.log('Run the executable on Windows and complete documentation/steam-release.md before any Steam submission.');
}finally{
 const resolved=path.resolve(staging);
 if(path.dirname(resolved)!==temporaryRoot||!path.basename(resolved).startsWith('desktop-'))throw new Error('Refusing to remove an unexpected staging directory');
 await rm(resolved,{recursive:true,force:true});
}
