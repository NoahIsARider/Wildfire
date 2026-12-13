import {readFile,writeFile} from 'node:fs/promises';
import {furnitureDefs} from '../src/content.mjs';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {baseLayouts,objectDef,isOutdoor} from '../src/maps.mjs';
import {assetPath,actorPath,inventoryPath,bearPath,dogIdlePath} from '../src/art.mjs';
import {groundPlan,groundProfile} from '../src/ground.mjs';
const file='documentation/asset-production-catalog.json',catalog=JSON.parse(await readFile(file,'utf8'));
const manifest=JSON.parse(await readFile('assets/manifest.json','utf8')),byPath=new Map(manifest.map(m=>[m.path,m]));
const strip=p=>p.replace(/^\//,''),groundUse=new Set();
for(const place of Object.keys(baseLayouts).filter(isOutdoor)){
 const plan=groundPlan(place,baseLayouts),profile=groundProfile(place);
 groundUse.add(strip(profile.art));groundUse.add(strip(assetPath('ground-shores-v4',profile.shore)));
 for(const p of plan.patches)groundUse.add(strip(p.art));
}
for(const id of ['quiet-water','rail-track','olive-grass'])groundUse.add(strip(assetPath('ground-v4',id)));
for(const m of manifest.filter(m=>/^assets\/v3\/ground-/.test(m.path)))if(!catalog.assets.some(a=>a.id==='raster:'+m.path))catalog.assets.push({id:'raster:'+m.path,group:'dedicated-ground',name:m.path.split('/').at(-1).replace('.png',''),targetPath:m.path,status:'planned',stages:{planned:true,generated:false,extracted:false,integrated:false,verified:false},requirement:'Independent AI raster ground art; scene review and physics agreement are separate requirements.'});
for(const a of catalog.assets){
 let paths=[a.targetPath],integrated=false;
 if(a.group==='inventory-icons'){paths=[strip(inventoryPath(a.contentId))];integrated=true;}
 if(a.group==='furniture'){const d=furnitureDefs[a.contentId];if(d){paths=[strip(assetPath(d.group,d.sprite))];a.footprint={width:d.w,visualHeight:d.h,occupiedDepth:d.depth};integrated=true;}}
 if(a.group==='human-animation'){paths=['south','west','east','north'].flatMap(d=>[0,1,2,3].map(i=>strip(actorPath(a.identity,d,i))));integrated=true;}
 if(a.group==='animal-animation'){const id=a.id.split(':')[1];paths=id==='bear'?Array.from({length:16},(_,i)=>strip(bearPath(i))):['south','west','east','north'].flatMap(d=>[...Array.from({length:4},(_,i)=>strip(actorPath('dog',d,i))),strip(dogIdlePath(d))]);integrated=true;}
 if(a.group==='regional-architecture'){const o=baseLayouts[a.routeId].find(o=>o.architecture),d=objectDef(o.type);paths=[strip(assetPath(d.group,d.sprite))];integrated=true;}
 if(a.group==='outdoor-props'){const id=a.id.split(':')[1];paths=[strip(assetPath('outdoors',id))];integrated=Object.values(baseLayouts).flat().some(o=>objectDef(o.type)?.group==='outdoors'&&objectDef(o.type)?.sprite===id)||['maple','birch','cedar','snowpine','bush'].includes(id);}
 if(a.group==='evidence-props'){paths=[strip(assetPath('evidence',a.id.slice('evidence:'.length)))];integrated=true;a.narrativeStatus='implemented-local-source-interaction';}
 if(a.group==='ui-surfaces'){paths=[strip(assetPath('ui-kit',a.name))];integrated=['slot','paper','button','status','darkslot'].includes(a.name);}
 if(a.group==='ui-icons'){paths=[strip(assetPath('ui-icons',a.name))];integrated=['calendar','coin','bed','close','checkbox-off','checkbox-on','range-track','range-thumb'].includes(a.name);}
 if(a.group==='terrain')integrated=['stonefloor','stonewall','sagewall','creamwall','woodwall'].includes(a.name);
 if(a.group==='dedicated-ground')integrated=groundUse.has(a.targetPath);
 const extracted=paths.length>0&&paths.every(p=>byPath.get(p)?.operation==='crop-only'&&p.startsWith('assets/v3/'));
 if(extracted){a.targetPath=paths[0];a.targetPaths=paths;a.sources=[...new Set(paths.map(p=>byPath.get(p).source))];}
 a.stages={planned:true,generated:extracted,extracted,integrated:extracted&&integrated,verified:false};
 a.status=a.stages.integrated?'integrated':extracted?'extracted':'planned';
 a.reviewNote='Inventory reconciliation is not an individual artistic or commercial sign-off. Independent reports cover their stated sampled scenes only.';
}
catalog.approvedDirection.reference='documentation/art-reference/approved-ink-pixel.png';
catalog.currentCheckpoint={date:'2026-12-13',manifestEntries:manifest.length,approvedDirectionCrops:manifest.filter(m=>m.path.startsWith('assets/v3/')).length,routes:allLiteraryRegions.length,assetFamilies:catalog.assets.length,stageCounts:Object.fromEntries(['planned','extracted','integrated','verified'].map(s=>[s,catalog.assets.filter(a=>a.status===s).length])),commercialAcceptance:false,additionalPlan:'documentation/production-plan.md'};
await writeFile(file,JSON.stringify(catalog,null,2)+'\n');console.log(JSON.stringify(catalog.currentCheckpoint));
