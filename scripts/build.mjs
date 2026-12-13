import { cp, mkdir, readFile, rm } from 'node:fs/promises';
await mkdir('dist',{recursive:true});
// This obsolete localized module is no longer part of the English release.
await rm('dist/src/books-zh.mjs',{force:true});
for(const name of ['index.html','styles.css','ui-refresh.css','literary.css','scene-ui.css','game-type.css','house-ui.css','src','assets','sw.js','manifest.webmanifest']) await cp(name,`dist/${name}`,{recursive:true});
await mkdir('dist/scripts',{recursive:true});
for(const name of ['serve.mjs','start-hotel.ps1'])await cp(`scripts/${name}`,`dist/scripts/${name}`);
await cp('Start-Hotel.cmd','dist/Start-Hotel.cmd');
await cp('README.md','dist/README.md');
await cp('LITERATURE.md','dist/LITERATURE.md');
await mkdir('dist/documentation',{recursive:true});
for(const name of ['literary-register.md','literary-manuscript.md','qa-review.md'])await cp(`documentation/${name}`,`dist/documentation/${name}`);
const manifest=JSON.parse(await readFile('assets/manifest.json','utf8'));
console.log(`Built offline game with ${manifest.length} independent sprites/tiles. No runtime dependencies.`);
