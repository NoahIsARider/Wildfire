import {books} from './books.mjs';
import {allLiteraryRegions,regionById,isJourney} from './literary-world.mjs';
import {literaryStories} from './literary-stories.mjs';
import {destinations,furnitureDefs} from './content.mjs';
import {letterFor} from './engine.mjs';
import {assetPath} from './art.mjs';
import {routeEvidenceProps} from './region-voices.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image=(group,id,cls='')=>`<img class="${cls}" src="${assetPath(group,id)}" alt="">`;
const button=(text,action,disabled=false,secondary=false)=>`<button class="small-button${secondary?' secondary':''}" data-action="${action}" ${disabled?'disabled':''}>${esc(text)}</button>`;
const prose=(text,cls='literary-prose')=>String(text||'').split('\n\n').map(p=>`<p class="${cls}">${esc(p)}</p>`).join('');
export const workDrafts={};
export function getDraft(id){
 const w=literaryStories[id].work;
 return workDrafts[id]??={order:w.cards?.map((_,i)=>i)||[],fragments:[]};
}
export function alterDraft(id,action,index){
 const d=getDraft(id),w=literaryStories[id].work;
 if(action==='fragment'){
  const at=d.fragments.indexOf(index);
  if(at>=0)d.fragments.splice(at,1);else if(d.fragments.length<w.maximum)d.fragments.push(index);else return 'Remove a fragment before adding another.';
 }else{
  const to=index+(action==='up'?-1:1);if(to>=0&&to<d.order.length)[d.order[index],d.order[to]]=[d.order[to],d.order[index]];
 }
 return null;
}
export function workPayload(id,root){
 const w=literaryStories[id].work,d=getDraft(id);
 if(w.kind==='allocate')return w.buckets.map((_,i)=>Number(root.querySelector(`[data-allocation="${i}"]`)?.value));
 if(w.kind==='pair')return w.lines.map((_,i)=>Number(root.querySelector(`[data-pair="${i}"]`)?.value));
 if(w.kind==='sequence')return [...d.order];
 if(w.kind==='compose')return [...d.fragments];
 const checked=root.querySelector('input[name="literary-answer"]:checked');return checked?Number(checked.value):NaN;
}
export function literaryAtlas(s,current='main'){
 const completed=allLiteraryRegions.filter(r=>s.literary.progress[r.id]?.stage==='complete').length;
 const tabs=[['main','Main collection · 16 routes'],['further','Further reading · 18 routes'],['books','Reading register'],['home','Brought home']];
 let html=`<div class="literary-atlas-summary"><strong>${completed}<span> / 34</span></strong><div>Stories brought home<small>33 works · 34 original journeys · Fieldwork, choices and later letters</small></div></div><div class="tabs">${tabs.map(([id,label])=>`<button data-action="tab:${id}" class="${current===id?'active':''}">${label}</button>`).join('')}</div>`;
 if(current==='books'){
  html+=books.map(b=>{
   const routes=allLiteraryRegions.filter(r=>r.book===b.id);
   return `<article class="row"><div class="row-main"><h3>${esc(b.zh)} </h3><p>${esc(b.author)} · ${b.year||'Edition unresolved'} · ${esc(b.form)}</p><p>${routes.map(r=>esc(r.zh)).join(' / ')}</p></div>${button('Source, interpretation and adaptation',`lit-book:${routes[0].id}`)}</article>`;
  }).join('');
 }else if(current==='home'){
  const finished=allLiteraryRegions.filter(r=>s.literary.progress[r.id]?.stage==='complete');
  html+=finished.length?finished.map(r=>{
   const p=s.literary.progress[r.id],story=literaryStories[r.id],choice=story.choices.find(c=>c.id===p.choice),active=s.literary.policies[r.id]?.enabled,d=furnitureDefs[r.furnitureId];
   return `<article class="row">${image(d.group,d.sprite,'row-icon')}<div class="row-main"><h3>${esc(r.zh)} · ${esc(story.title)}</h3><p>${esc(choice.label)}<br>Hospitality note: ${esc(r.practice)}<br>${p.hosted?'The host has visited the hotel':'Earliest return: day '+p.returnDay+''} · ${esc(practiceEffect(r.id))}</p></div><div class="literary-row-actions">${button(active?'Pause this practice':'Adopt this practice',`lit-practice:${r.id}`)}${button('Revisit your choice',`lit-open:${r.id}`,false,true)}</div></article>`;
  }).join(''):'<p class="literary-prose">There are empty pages. Visit a place and listen to something one person cannot tell in full.</p>';
  html+=`<div class="actions">${button('Arrange a reading or music gathering','lit-evening')}${button('Open furniture storage','open:inventory',false,true)}</div><p class="note">Shared purchasing reduces actual supply costs. Privacy and quiet hours enter new guest records. Reading and music practices enable gatherings that consume food and leave memories. Other notes preserve provenance and relationships rather than claiming unimplemented upgrades.</p>`;
 }else{
  const list=allLiteraryRegions.filter(r=>r.section===current);
  html+=`<div class="atlas-grid">${list.map(r=>{
   const d=destinations.find(d=>d.id===r.id),p=s.literary.progress[r.id],unlocked=s.flags[d.unlock];
   const art=r.buildingGroup?image(r.buildingGroup,r.sprite,'destination-art'):image('outdoors',r.id==='mountains'?'lodge':'station','destination-art');
   return `<article class="destination"><div class="literary-route-art">${art}</div><span class="literary-route-status">${p?.stage==='complete'?'Brought home':p?.stage==='resolved'?'Ready to return':p?'In progress':unlocked?'Ready to travel':'Awaiting reading or a lead'}</span><h3>${esc(r.zh)}</h3><p class="literary-bookline">${esc(r.reference.zh)} · ${esc(r.reference.author)}</p><p>${esc(literaryStories[r.id].title)}</p><div class="actions">${button(unlocked?`Travel · $${d.fare} + $5 delegation`:'Read the source record',unlocked?`travel:${r.id}`:`lit-book:${r.id}`,unlocked&&(!s.travel.delegated||isJourney(s.place)))}${button(p?.stage==='complete'?'Journey record':'Source and adaptation',p?.stage==='complete'?`lit-open:${r.id}`:`lit-book:${r.id}`,false,true)}</div></article>`;
  }).join('')}</div>`;
 }
 html+=`<label class="check-row"><input type="checkbox" id="delegate" ${s.travel.delegated?'checked':''}>Ask Clara to manage the hotel; $5 per departure.</label><div class="actions">${isJourney(s.place)?button('Open current field notes',`lit-open:${s.place}`)+button('Return to the hotel','return'):button(s.flags.library?'Visit the reading shelf':'Restore the library · $60 + 4 timber',s.flags.library?'open:bookshelf':'library')}${button(s.travel.coat?'Coat packed':'Buy a warm coat · $12','coat',s.travel.coat)}</div>`;
 return html;
}
function practiceEffect(id){
 if(['west','cider','wilderness','ashenroad'].includes(id))return 'Effect: shared purchasing saves $1 per order';
 if(['motor','paris','country','wyoming','prague'].includes(id))return 'Effect: new guests receive a private-mail record';
 if(['vienna','maine','sanatorium','festival'].includes(id))return 'Effect: new guests receive quiet hours';
 if(['estate','openroad','university','lisbon'].includes(id))return 'Effect: voluntary reading or music gatherings become available';
 return 'Preserves object provenance and visitor memories';
}
function workForm(id){
 const w=literaryStories[id].work,d=getDraft(id);let form='';
 if(w.kind==='allocate')form=`<div class="allocation-grid">${w.buckets.map((name,i)=>`<label>${esc(name)}<small>At least ${w.minimum[i]} portions</small><input data-allocation="${i}" type="number" min="${w.minimum[i]}" max="${w.units}" step="1" value="${w.minimum[i]}" aria-label="${esc(name)} allocation"></label>`).join('')}</div><p class="muted">Available story resources: ${w.units}. These resources were entrusted to you in the story; hotel supplies are not silently deducted.</p>`;
 else if(w.kind==='pair')form=w.lines.map((line,i)=>`<label class="literary-pair"><span>${esc(line)}</span><select data-pair="${i}" aria-label="Source ${i+1} speaker"><option value="-1">Choose the speaker</option>${w.speakers.map((name,j)=>`<option value="${j}">${esc(name)}</option>`).join('')}</select></label>`).join('');
 else if(w.kind==='sequence')form=`<ol class="literary-order">${d.order.map((index,i)=>`<li><span>${esc(w.cards[index])}</span><div>${button('Move up',`lit-order:up:${i}`,i===0,true)}${button('Move down',`lit-order:down:${i}`,i===d.order.length-1,true)}</div></li>`).join('')}</ol>`;
 else if(w.kind==='compose')form=`<div class="fragment-list">${w.fragments.map((text,i)=>`<button data-action="lit-fragment:${i}" class="fragment${d.fragments.includes(i)?' selected':''}"><span>${d.fragments.includes(i)?d.fragments.indexOf(i)+1:'+'}</span>${esc(text)}</button>`).join('')}</div><p class="muted">Selected ${d.fragments.length}/${w.maximum} fragments; numbers preserve your reading order.</p>`;
 else form=`<div class="literary-options">${(w.options||w.windows).map((text,i)=>`<label><input type="radio" name="literary-answer" value="${i}"><span>${esc(text)}</span></label>`).join('')}</div>`;
 return `<section class="literary-work"><div class="kicker">Fieldwork · ${({allocate:'Allocation',pair:'Separate voices',sequence:w.free?'Choose connections':'Check the sequence',compose:'Your reading order',schedule:'Time and commitments',compare:'Compare testimony',repair:'Inspection and repair'})[w.kind]}</div><h3>${esc(w.prompt)}</h3>${form}<div class="actions">${button('Complete the fieldwork','lit-submit')}</div></section>`;
}
export function literaturePanel(type,s,id){
 const r=regionById[id]||allLiteraryRegions[0],story=literaryStories[r.id],p=s.literary.progress[r.id];
 if(type==='book'){
  const book=r.reference;
  return {title:`${book.zh} · Source record`,kicker:`${book.title} · ${book.author}`,sub:'Source facts, interpretation and original game content are recorded separately.',html:`<div class="literary-reference"><h3>Bibliographic record</h3><p>${esc(book.title)} · ${book.year||'Precise text and edition remain provisional'}<br>${esc(book.form)}</p>${prose(book.fact)}<h3>The interpretation used here</h3>${prose(book.lens)}<h3>Adaptation boundaries</h3>${prose(book.boundary)}<p>This region’s “${esc(story.title)}”; its host, ${esc(r.host)}, and all dialogue, fieldwork and object histories are original. The game neither reprints the source nor presents new incidents as its plot.</p><p class="note">The hotel year belongs to a family calendar. The atlas is a reading space across works; it does not claim books from different periods were all available on a shelf in 1975.</p><div class="literary-sources">${book.sources.map((url,i)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Bibliography and source ${i+1} ↗</a>`).join('')}</div><div class="actions">${button(s.literary.studied[r.book]?'Record this route’s notes':'Record reading notes · 10 minutes',`lit-study:${r.id}`)}${button('Return to the atlas','open:atlas',false,true)}</div></div>`};
 }
 const choice=story.choices.find(c=>c.id===p?.choice);let html=`<div class="literary-byline">${esc(r.zh)} · ${esc(r.host)}<span>Reading reference: ${esc(r.reference.zh)}</span></div>`;
 if(!p){
  html+=prose(story.arrival)+`<div class="actions">${button('Begin the encounter',`lit-begin:${r.id}`,s.place!==r.id)}${button('Check the source and adaptation first',`lit-book:${r.id}`,false,true)}</div><p class="note">Hear an account, then read three sources. Fieldwork has checkable conditions; the final choices leave different consequences without a goodness score deciding for you.</p>`;
 }else if(p.stage==='active'){
  html+=`<details class="arrival-recap"><summary>Read the arrival again</summary>${prose(story.arrival)}</details><div class="literary-evidence">${story.evidence.map((e,i)=>{const prop=routeEvidenceProps.find(p=>p.route===r.id&&p.index===i);return `<article><div class="evidence-heading"><small>Source ${i+1} / ${story.evidence.length}</small><h3>${esc(e.title)}</h3></div>${p.read.includes(i)?prose(e.text):`<p>${esc(prop.name)}</p>`+button('Find this source in the scene',`source-visit:${i}`,s.place!==r.id)}</article>`;}).join('')}</div>`;
  if(p.work){
   html+=`<div class="work-record"><small>Your preserved fieldwork</small><p>${esc(p.work.record).replace(/\n/g,'<br>')}</p></div>${prose(story.dilemma)}<div class="literary-endings">${story.choices.map(c=>button(c.label,`lit-choice:${c.id}`,s.place!==r.id)).join('')}</div>`;
   if(r.id==='railway'&&!s.flags.bridge)html+=`<p class="note">The bridge still needs repair. A written record cannot replace access. Repair requires 4 timber.</p>${button('Repair the bridge · 4 timber','lit-bridge')}`;
  }else if(p.read.length===3&&s.place===r.id)html+=workForm(r.id);
  else html+=`<p class="note">Sources checked: ${p.read.length}/3. ${s.place===r.id?'Read all three before starting fieldwork.':'Return to the region to continue; read sources remain recorded.'}</p>`;
 }else{
  html+=`<h3 class="chosen-heading">Your choice: ${esc(choice.label)}</h3>${prose(choice.outcome)}<div class="work-record"><small>Preserved sequence and allocations</small><p>${esc(p.work.record).replace(/\n/g,'<br>')}</p></div>`;
  if(p.stage==='resolved')html+=`<div class="actions">${button('Bring the objects and records home','return',s.place!==r.id)}</div>`;
  else{
   const d=furnitureDefs[r.furnitureId];html+=`<article class="row">${image(d.group,d.sprite,'row-icon')}<div class="row-main"><h3>${esc(d.name)}</h3><p>Brought home on day ${p.completedDay}; object, recipe and choice are preserved together.<br>${p.hosted?'The host has visited the hotel.':'The host may return from day '+p.returnDay+'. If the hotel is full, they will wait.'}</p></div>${button('Furniture storage','open:inventory')}</article>`;
   if(s.inbox.includes(`literary_letter_${r.id}`)){const letter=letterFor(s,`literary_letter_${r.id}`);html+=`<details class="literary-letter"><summary>Later letter from ${esc(r.host)}</summary>${prose(letter.text)}</details>`;}
   html+=`<div class="actions">${button(s.literary.policies[r.id]?.enabled?'Pause this practice':'Adopt this hospitality practice',`lit-practice:${r.id}`)}${button('All journeys','open:atlas',false,true)}</div><p class="note">${esc(r.practice)}. ${esc(practiceEffect(r.id))}.</p>`;
  }
 }
 return {title:story.title,kicker:type==='literary-return'?'A returning guest and later memory':'An original literary journey',sub:`${r.reference.title} · Original people, events and dialogue`,html};
}
