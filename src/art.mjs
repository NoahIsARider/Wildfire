import {artFiles,actorSheets} from './art-catalog.mjs';
import * as catalog from './art-catalog.mjs';
export {artFiles,actorSheets};
export function assetPath(group,id){
 const v3=`assets/v3/${group}/${id}.png`;
 if(group==='evidence'&&!artFiles.has(v3))return assetPath('items','journal');
 return '/'+(artFiles.has(v3)?v3:`assets/${group}/${id}.png`);
}
export function inventoryPath(id,fallback){
 const path=`assets/v3/icons/${id}.png`;
 return artFiles.has(path)?'/'+path:assetPath('items',fallback||id);
}
export function actorPath(id,direction='south',frame=0,fallbackGroup='npcs',fallbackSprite=id){
 const index=Number.isFinite(frame)?((Math.floor(frame)%4)+4)%4:0;
 return actorSheets.has(id)?assetPath('actors/'+id,`${direction}-${index}`):assetPath(fallbackGroup,fallbackSprite);
}
export function bearPath(frame=0){const index=Number.isFinite(frame)?((Math.floor(frame)%16)+16)%16:0;return actorSheets.has('bear')?assetPath('actors/bear','sleep-'+index):assetPath('items','bear');}
export function dogIdlePath(direction='south'){const path=`assets/v3/actors/dog/idle-${direction}.png`;return artFiles.has(path)?'/'+path:actorPath('dog',direction,0,'items','dog');}
export function frameLayout(url){return catalog.artFrameLayout?.[url.replace(/^\//,'')];}
