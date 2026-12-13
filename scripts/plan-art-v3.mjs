import {readFile,writeFile} from 'node:fs/promises';
import {characters,itemDefs,guestPool} from '../src/content.mjs';
import {outdoorDefs} from '../src/maps.mjs';
import {literaryRegions} from '../src/literary-world.mjs';
const audit=JSON.parse(await readFile('review/audits/literary-cast-and-props.json','utf8'));
const existing=JSON.parse(await readFile('art-source/v3/jobs.json','utf8'));
const style='Actual raster game assets, not a concept or presentation. Match attached approved hotel STYLE ONLY: irregular hand ink, subtly jagged pixel clusters, muted olive ochre ivory rust petrol, mature human faces with tiny eyes and long noses, no anime or chibi, no gloss or vector. Fixed elevated frontal RPG projection, not diamond isometric. No words, labels, grid lines, watermark, scenery or baked floors. ';
const jobs=[];
function sheet(id,group,entries,{filled=false}={}){
 for(let i=0;i<entries.length;i+=16){const batch=entries.slice(i,i+16);jobs.push({id:`${id}-${i/16}`,group,names:batch.map(e=>e.id),cols:4,rows:4,filled,transparent:!filled,status:'planned',prompt:style+`Exactly4columns x4rows equal square cells. ${filled?'Each texture fills its cell edge to edge, seamless.':'TRUE transparent background, one complete isolated object per cell, at least18% transparent margin inside every cell, never bleed into another cell.'} Objects in strict row-major order: `+batch.map((e,j)=>`Cell${j+1}: ${e.name}${e.description?'; '+e.description:''}`).join('. ')+'. Any unused cells empty. NO objects cropped by cell edges.'});}
}
sheet('inventory','icons',Object.entries(itemDefs).map(([id,d])=>({id,...d})));
sheet('outdoors','outdoors',Object.entries(outdoorDefs).filter(([id,d])=>d.group==='outdoors').map(([id,d])=>({id,name:d.name})));
for(const group of ['literary-buildings-a','literary-buildings-b'])sheet(group,group,literaryRegions.filter(r=>r.buildingGroup===group).map(r=>({id:r.sprite,name:r.name+'; original-game location inspired by '+r.ingredient+', '+r.role,description:'Isolated complete building facade or location landmark, visible top and front, with no attached landscape'})));
for(const group of ['literary-keepsakes-a','literary-keepsakes-b'])sheet(group,group,literaryRegions.filter(r=>r.keepsakeGroup===group).map(r=>({id:r.sprite,name:r.souvenir,description:'Distinct complete placeable keepsake; original-game souvenir, no source-book text or cover reproduction'})));
sheet('evidence','evidence',audit.routes.flatMap(r=>r.evidenceProps.map(p=>({id:r.id+'-'+p.evidenceIndex,name:p.name,description:p.evidenceTitle+'; tangible original-game evidence, no readable text'}))));
const extraGuests=guestPool.filter(g=>!characters.some(c=>c.id===g.id)&&!g.route).map(g=>({...g,role:g.label}));
const people=[...new Map([...characters,...extraGuests,...audit.routes.flatMap(r=>r.participants.filter(p=>p.requiredForCurrentStory).map(p=>({id:p.id,name:p.displayName,role:p.role,wardrobe:p.wardrobe})))].map(p=>[p.id,p])).values()];
const done=new Set(existing.filter(j=>j.group?.startsWith('actors/')).map(j=>j.group.slice(7)));
const pending=people.filter(p=>!done.has(p.id));
for(let i=0;i<pending.length;i+=4){const batch=pending.slice(i,i+4),outputs=[];for(let row=0;row<8;row++)for(let col=0;col<8;col++){const person=batch[Math.floor(row/4)*2+Math.floor(col/4)];outputs.push(person?`actors/${person.id}/${['south','west','east','north'][row%4]}-${col%4}`:`unused/people-${i}-${row}-${col}`);}
 jobs.push({id:'people-'+i/4,outputs,cols:8,rows:8,transparent:true,status:'planned',prompt:style+'TRUE TRANSPARENT square atlas precisely8columns x8rows,64equal cells, 4people in 2x2quadrants. Each quadrant is a4x4animation sheet of ONE person: row1front/south, row2left/west,row3right/east,row4back/north; columns are4successive WALKING phases with alternating feet and arms. Same full body centered scale/baseline in all16cells. Generous12% transparent margin in EVERYcell. '+batch.map((p,j)=>`${['TOP LEFT','TOP RIGHT','BOTTOM LEFT','BOTTOM RIGHT'][j]} quadrant: ${p.name}, ${p.role}; ${p.wardrobe||p.story||p.quote||'practical muted period traveling clothes'}, distinguish this identity and attire from the other3people.`).join(' ')+' No weapons, no huge eyes, no picture framing, no foot shadows. Preserve exact8x8matrix. Unused quadrants transparent.'});
}
const seen=new Set(existing.map(j=>j.id));for(const job of jobs)if(!seen.has(job.id))existing.push(job);
await writeFile('art-source/v3/jobs.json',JSON.stringify(existing,null,2));
console.log(JSON.stringify({plannedJobs:jobs.length,humans:people.length,pendingHumans:pending.length,inventory:Object.keys(itemDefs).length,evidence:audit.routes.reduce((n,r)=>n+r.evidenceProps.length,0)}));
