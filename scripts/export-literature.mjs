import {writeFile} from 'node:fs/promises';
import {books} from '../src/books.mjs';
import {allLiteraryRegions} from '../src/literary-world.mjs';
import {literaryStories} from '../src/literary-stories.mjs';
let register='# Literary reference and implementation register\n\nThe design lists 15 main works and 18 further works. All are implemented as original destination chapters. The Hotel New Hampshire supplies two destinations and the shared hotel framework.\n\nBibliographic review used the linked authors, publishers and literary institutions, checked on 2026-12-11. This does not claim a cover-to-cover reading of every edition. Sources support bibliographic statements and reading lenses, not the game’s invented incidents.\n\nHistorical frame: the hotel uses a 1975 family calendar; the atlas is a reading space across periods. Destinations are thematic original settings, not documented reconstructions of source events or historical places.\n\nRights record: no rights to source novels, translations or films are included or claimed. The repository contains original fiction and AI-authored images with production records, not novel texts, translated passages, film stills or source-character reproductions. A private repository does not supply a public-distribution license or third-party clearance.\n\n';
let manuscript='# A Hotel for Strangers · Complete original destination manuscript\n\nThese are the actual English arrivals, sources, fieldwork, choices, consequences and letters used by the game. They are original fiction rather than source texts or translations.\n\n';
let index='# 33 works · 34 literary journeys\n\nRestore the library for $60 and 4 timber, record reading notes, and pay the fare plus delegation to travel. The mountains still require Elias’s invitation; the railway requires Theo’s platform repair. Read three sources, do the fieldwork, choose, and return home. Letters and visitors begin the next day.\n\n| Work | Destination and original chapter | Fieldwork | Object brought home |\n|---|---|---|---|\n';
for(const b of books){
 const regions=allLiteraryRegions.filter(r=>r.book===b.id);
 register+=`## ${b.title}\n\n${b.author} · ${b.year??'Precise text provisional'} · ${b.form}\n\n**Bibliographic facts:** ${b.fact}\n\n**Interpretation:** ${b.lens}\n\n**Adaptation boundary:** ${b.boundary}\n\n**Implemented chapters:** ${regions.map(r=>`${r.name}: ${literaryStories[r.id].title}`).join('; ')}.\n\n**Setting:** original thematic reading space; no claim that these people or incidents belong to the source’s historical record. Rights status is stated at the beginning of this register.\n\n${b.sources.map((u,i)=>`[Reference ${i+1}](${u})`).join(', ')}\n\n`;
}
for(const r of allLiteraryRegions){
 const s=literaryStories[r.id],w=s.work;
 index+=`| ${r.reference.title} | ${r.name}: ${s.title} | ${w.prompt} | ${r.souvenir||(r.id==='mountains'?'Mountain photograph':'Cedar rocking chair')} |\n`;
 manuscript+=`## ${r.name} · ${s.title}\n\nReading reference: ${r.reference.title}, ${r.reference.author}. Original host: ${r.host}.\n\n### Arrival\n\n${s.arrival}\n\n### Three sources\n\n${s.evidence.map((e,i)=>`**${i+1}. ${e.title}**\n\n${e.text}`).join('\n\n')}\n\n### Fieldwork\n\n${w.prompt}\n\n`;
 if(w.buckets)manuscript+=`${w.units} resources: ${w.buckets.map((v,i)=>`${v} (minimum ${w.minimum[i]})`).join('; ')}.\n\n`;
 for(const list of [w.cards,w.fragments,w.options||w.windows,w.lines])if(list)manuscript+=list.map((c,i)=>`${i+1}. ${c}`).join('\n')+'\n\n';
 if(w.speakers)manuscript+=`Speakers: ${w.speakers.join(', ')}.\n\n`;
 manuscript+=`### After the work\n\n${s.dilemma}\n\n`;
 for(const c of s.choices)manuscript+=`### Choice: ${c.label}\n\n${c.outcome}\n\n**Later letter**\n\n${c.letter}\n\n`;
 manuscript+=`### Back at the hotel\n\nObject: ${r.souvenir||(r.id==='mountains'?'Mountain photograph':'Cedar rocking chair')}. Recipe: ${r.recipe||(r.id==='mountains'?'Mountain stew':'Forest stew')}. Hospitality note: ${r.practice}. Exact implemented effects appear in the atlas.\n\n`;
}
index+='\n[Reference register](documentation/literary-register.md) · [Complete original manuscript](documentation/literary-manuscript.md) · [QA record](documentation/qa-review.md)\n';
await writeFile('LITERATURE.md',index.trimEnd()+'\n');await writeFile('documentation/literary-register.md',register.trimEnd()+'\n');await writeFile('documentation/literary-manuscript.md',manuscript.trimEnd()+'\n');
console.log(`Exported ${books.length} references and ${allLiteraryRegions.length} complete original English chapters (${manuscript.split(/\s+/).length} words including headings and task text).`);
