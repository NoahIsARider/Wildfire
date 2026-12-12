import {TILE,COLS,ROWS,characters,itemDefs,recipes,furnitureDefs,guestPool,destinations,letters,stock} from './content.mjs';
import {baseLayouts,objectDef,isOutdoor,scenery,tileAt,canStand,findPath,findInteractionPath} from './maps.mjs';
import * as engine from './engine.mjs';
import {allLiteraryRegions,regionById,isJourney} from './literary-world.mjs';
import {literaryStories} from './literary-stories.mjs';
import {literaryAtlas,literaturePanel,alterDraft,workPayload} from './literary-ui.mjs';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=(group,id,cls='',alt='')=>`<img class="${cls}" src="/assets/${group}/${esc(id)}.png" alt="${esc(alt)}" draggable="false">`;
const btn=(label,action,disabled=false,secondary=false)=>`<button class="small-button${secondary?' secondary':''}" data-action="${esc(action)}" ${disabled?'disabled':''}>${label}</button>`;
const icon=id=>img('items',id);
const portrait=(person,cls='')=>img(person.portraitGroup||'npcs',person.sprite||person.id,cls);
const terrainImage=tile=>`/assets/${tile.includes('/')?tile:tile.startsWith('edge-')?'tiles-edges/'+tile:'tiles/'+tile}.png`;
let readingRegion='mountains';
let state,saveWarning='',panel=null,tab='',selectedGuest='elias',selectedPerson='clara',letterId='welcome',conversation='',paused=false,arrange=null,ghost=null,path=[],pendingInteraction=null;
let toastTimer,lastFrame=performance.now(),clockAccumulator=0,autosaveAccumulator=0,walkFrame=0,keys=new Set(),previousFocus=null;
const storageKey='a-hotel-for-strangers.save.v1',backupKey=storageKey+'.backup';
try{const raw=localStorage.getItem(storageKey);state=raw?engine.decodeSave(raw):engine.newGame();}
catch{try{state=engine.decodeSave(localStorage.getItem(backupKey));saveWarning='Your last backup was recovered.';}catch{state=engine.newGame();saveWarning='The saved file could not be read. A new hotel is ready; the original save was left untouched.';}}
const placeNames={lobby:'The Front Desk',kitchen:'Mabel’s Kitchen',dining:'The Dining Hall',garden:'The Garden',mountains:'The White Mountains',railway:'The Forgotten Railway',library:'The Reading Library'};
const nav=[['Front Desk','key','lobby'],['Rooms','suitcase','rooms'],['Kitchen','soup','kitchen'],['Dining Hall','tea','dining'],['Garden','herbs','garden'],['Journal','journal','journal'],['People','chair','people'],['Atlas','photo','atlas']];
function save(){
 try{const prior=localStorage.getItem(storageKey);if(prior){try{engine.decodeSave(prior);localStorage.setItem(backupKey,prior);}catch{}}
  localStorage.setItem(storageKey,engine.encodeSave(state));return true;
 }catch{saveWarning='Browser storage is unavailable. Export a save in Settings to keep your progress.';return false;}
}
function toast(message,error=false){if(!message||panel&&!error)return;$('#toast').textContent=message;$('#toast').classList.toggle('error',error);$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,5500);}
function resize(){const scale=Math.min(innerWidth/1600,innerHeight/1000);$('#game').style.transform=`scale(${scale})`;$('#game').style.left=(innerWidth-1600*scale)/2+'px';$('#game').style.top=(innerHeight-1000*scale)/2+'px';}
resize();addEventListener('resize',resize);
function placeName(){return regionById[state.place]?.zh||(state.place.startsWith('room')?state.rooms[Number(state.place.slice(4))]?.name||'Guest Room':placeNames[state.place]||'The Hotel');}
function timeText(){const h=Math.floor(state.minutes/60)%24,m=Math.floor(state.minutes%60);return `${h%12||12}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`;}
function dateText(){const date=new Date(Date.UTC(1975,9,13+state.day));return date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});}
function renderTime(){
 $('#date-panel').innerHTML=`<div class="date">${dateText()}</div><div class="time">${timeText()}</div><div class="weather">${state.place==='mountains'?'WINTER · SNOWFALL':'AUTUMN · '+state.weather.toUpperCase()}${panel||arrange||paused?' · PAUSED':''}</div>`;
}
function renderHUD(){
 $('#navigation').innerHTML=nav.map(([label,ic,action])=>`<button data-action="nav:${action}" class="${(state.place===action||panel===action||action==='rooms'&&state.place.startsWith('room'))?'active':''}" ${state.place===action?'aria-current="page"':''}>${icon(ic)}<span>${label}</span></button>`).join('');
 renderTime();
 $('#money-panel').innerHTML=`<small>Hotel funds</small><span>$${state.money.toFixed(2)}</span>`;
 const occupied=state.rooms.filter(r=>r.guest).length,tonight=state.rooms.reduce((n,r)=>n+(r.guest?.rate||0),0),waiting=engine.todaysGuests(state).length,unread=state.inbox.filter(k=>!state.readLetters.includes(k)).length;
 $('#business-strip').innerHTML=`<button data-action="open:rooms"><small>GUEST ROOMS</small><strong>${occupied}<span> / 6</span></strong><span class="business-detail">${state.rooms.filter(r=>!r.guest&&!r.dirty&&!r.repair).length} ready to welcome</span></button><button data-action="open:sleep"><small>TONIGHT’S ROOMS</small><strong>$${tonight}<span>.00</span></strong><span class="business-detail">Collected in the morning</span></button><button data-action="open:serve"><small>FROM THE KITCHEN</small><strong>${state.daily.served}<span> meals</span></strong><span class="business-detail">${recipes.reduce((n,r)=>n+(state.inventory[r.id]||0),0)} portions ready</span></button>`;
 $('#location-tag').innerHTML=`<strong>${esc(placeName())}</strong><small>${isJourney(state.place)?'A LITTLE FURTHER FROM HOME':'THE MAPLEWOOD HOTEL'}</small>`;
 $('#identity').textContent=state.flags.eliasReturned?'A place to return to':state.flags.library?'A little literary retreat':state.totalMeals>=5?'A house that feeds people':'A place to begin again';
 $('#reputation').textContent='Hospitality '+state.reputation.toFixed(1)+' / 5';
 const returnQuest=state.flags.photoDisplayed&&!state.flags.eliasReturned?'Tomorrow, leave a room for Elias.':state.flags.photo&&!state.flags.photoDisplayed?'Bring the photograph home. Hang it by the desk.':state.flags.invitation?'A mountain letter is waiting in your journal.':'Every journey begins with a welcome.';
 const maintenanceRoom=state.rooms.find(r=>r.repair)||state.rooms.find(r=>r.dirty),maintenanceDone=!maintenanceRoom,maintenanceLabel=maintenanceRoom?(maintenanceRoom.repair?'Mend room ':'Fresh linen for room ')+maintenanceRoom.number:'Rooms ready for tonight';
 const event=waiting?{label:'GUEST ARRIVALS',title:`${waiting} traveler${waiting>1?'s':''} at the desk`,detail:engine.todaysGuests(state).map(g=>g.name.split(' ')[0]).join(' & '),action:'frontdesk',cta:'Find them a room',image:'key'}:unread?{label:'THE MORNING POST',title:`${unread} unread letter${unread>1?'s':''}`,detail:'Someone has been thinking of you.',action:'letters',cta:'Read the post',image:'letter'}:state.flags.photo&&!state.flags.photoDisplayed?{label:'SOMETHING BROUGHT HOME',title:'A photograph for Elias',detail:'Make a little space on the lobby wall.',action:'inventory',cta:'Open your keepsakes',image:'photo'}:{label:'A MOMENT OF POSSIBILITY',title:'Take the long way home',detail:'Your atlas has another road to follow.',action:'atlas',cta:'Plan a little journey',image:'photo'};
 $('#tasks').innerHTML=`<div class="notes-heading"><h2>Hotel notes</h2><span>DAY ${state.day}</span></div><div class="event-card"><small>${event.label}</small>${icon(event.image)}<h3>${event.title}</h3><p>${event.detail}</p><button data-action="open:${event.action}">${event.cta} <span>›</span></button></div><div class="task-heading">A LITTLE CARE, EVERY DAY <span>${[state.daily.checked>=2,state.daily.served>0,maintenanceDone,state.daily.dog].filter(Boolean).length}/4</span></div>${[
  [state.daily.checked>=2,`Welcome travelers (${Math.min(state.daily.checked,2)}/2)`,'frontdesk'],
  [state.daily.served>0,'Put supper on the table','serve'],
  [maintenanceDone,maintenanceLabel,'rooms'],
  [state.daily.dog,'Walk with Sorrow','animals']
 ].map(([done,label,dest])=>`<button data-action="open:${dest}" class="${done?'task-done':''}"><span class="task-check">${done?'☑':'☐'}</span>${label}</button>`).join('')}<p class="chapter">${esc(returnQuest)}</p>`;
 const slots=[['key','rooms',null,'Room keys'],['journal','recipes',null,'Cookbook'],['apple','inventory',state.inventory.apple||0,'Apples'],['herbs','inventory',state.inventory.herbs||0,'Garden herbs'],['timber','inventory',state.inventory.timber||0,'Cedar timber'],['soup','serve',state.inventory.soup||0,'Garden soup'],['letter','letters',unread||null,'Letters'],['chair','inventory',Object.values(state.furnitureStock).reduce((a,b)=>a+b,0),'Furniture storage']];
 $('#inventory-bar').innerHTML=`<span class="satchel-label">YOUR<br>SATCHEL</span>${slots.map(([ic,dest,n,label],i)=>`<button class="slot" data-action="open:${dest}" aria-label="${label}" title="${label} [${i+1}]"><span class="slot-key">${i+1}</span>${icon(ic)}${n!==null?`<span class="count">${n}</span>`:''}</button>`).join('')}<button class="bag-button" data-action="open:inventory" aria-label="Open inventory">${icon('suitcase')}<span>Bag <kbd>I</kbd></span></button>`;
 $('[data-action="pause"]').textContent=paused?'Resume':'Pause';
 $('[data-action="sound"]').textContent=state.settings.sound?'Sound on':'Sound off';
 $('#game').classList.toggle('motion-off',!state.settings.motion);
}
function objectHTML(obj){
 const d=objectDef(obj.type);if(!d)return '';
 const cls=`object${d.floor?' floor-object':''}${obj.scenery?' scenery':''}${obj.type==='fireplace'?' hearth':''}${arrange?.movingId===obj.id?' selected':''}`;
 const label=obj.label||d.name;
 return `<button class="${cls}" data-object="${esc(obj.id)}" data-label="${esc(label)}" aria-label="${esc(label)}${arrange?' — move furniture':''}" style="left:${obj.x*TILE}px;top:${(obj.y-d.h)*TILE}px;width:${d.w*TILE}px;height:${d.h*TILE}px;z-index:${d.floor?1:Math.round(obj.y*10)+10}">${img(d.group,d.sprite)}</button>`;
}
let actorPositions=new Map();
function currentCharacters(){
 const arriving=new Set(engine.todaysGuests(state).map(g=>g.id)),staying=new Set(state.rooms.filter(r=>r.guest).map(r=>r.guest.id));
 return characters.filter(c=>{
  if(c.route)return c.place===state.place||state.place==='lobby'&&(arriving.has(c.id)||staying.has(c.id));
  if(state.place==='lobby'&&['agnes','ben'].includes(c.id)&&(arriving.has(c.id)||staying.has(c.id)))return true;
  if(c.id==='elias'&&state.day>1&&!state.rooms.some(r=>r.guest?.id==='elias')&&!(state.flags.photoDisplayed&&state.day>=state.flags.returnDay&&!state.flags.eliasReturned))return false;
  if(['clara','arthur','elias','ruth'].includes(c.id)&&state.minutes>=1080&&c.id!=='clara')return state.place==='dining';
  if(c.id==='ruth'&&state.flags.library)return state.place==='library';
  return c.place===state.place;
 });
}
function renderWorld(){
 ghost=null;
 actorPositions.clear();
 let html='';const place=state.place;
 if(!isOutdoor(place)){
  html+=`<div class="surface" style="inset:0;background-image:url('/assets/tiles/grass.png');background-size:100px 100px"></div>`;
  html+=`<div class="surface" style="left:250px;top:100px;width:1250px;height:800px;background-image:url('/assets/tiles/${place==='kitchen'?'stonefloor':'oak'}.png');background-size:180px 180px;filter:saturate(.65) brightness(.82)"></div>`;
  html+=`<div class="surface" style="left:250px;top:100px;width:1250px;height:150px;background-image:url('/assets/tiles/${place==='kitchen'?'creamwall':'sagewall'}.png');background-size:150px 150px;z-index:60"></div>`;
  for(const x of [250,1475])html+=`<div class="surface" style="left:${x}px;top:250px;width:25px;height:675px;background-image:url('/assets/tiles/stonewall.png');background-size:100px 100px;z-index:195"></div>`;
  html+=`<div class="surface" style="left:250px;top:900px;width:1250px;height:50px;background-image:url('/assets/tiles/woodwall.png');background-size:100px 70px;z-index:196"></div>`;
 }else{
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const tile=tileAt(place,x,y);html+=`<img class="ground-tile" src="${terrainImage(tile)}" alt="" style="left:${x*TILE}px;top:${y*TILE}px">`;}
 }
 html+=[...scenery(place),...state.layouts[place]].map(objectHTML).join('');
 let migratedCount=0;
 for(const [i,c]of currentCharacters().entries()){
  const migrated=c.place!==place,migration=migrated?migratedCount++:0;const pos=migrated?engine.safePlayer(place,state.layouts,{x:19+(migration%3)*2.5,y:12.5+Math.floor(migration/3)*2}):{x:c.x,y:c.y};actorPositions.set(c.id,pos);
  const urgent=c.id==='elias'&&!state.flags.eliasHosted||c.id==='agnes'&&!state.flags.agnesGift||c.id==='ben'&&!state.flags.benGift||c.id==='theo'&&!state.flags.metTheo;
  html+=`<button class="actor" data-person="${c.id}" aria-label="Talk to ${c.name}" style="left:${pos.x*TILE}px;top:${pos.y*TILE}px;z-index:${Math.round(pos.y*10)+11}">${portrait(c)}${urgent||c.route&&!state.literary.progress[c.route]?'<span class="talk-mark">!</span>':''}<span class="actor-name">${esc(c.name)}</span></button>`;
 }
 if(place==='lobby')html+=`<button class="actor animal bear" data-action="pet:bear" aria-label="Care for Bram the bear" style="left:447px;top:634px;z-index:135"><span class="breathe">${icon('bear')}</span></button>`;
 if(place==='lobby'||state.dogFollowing)html+=`<button id="dog" class="actor animal" data-action="pet:dog" aria-label="Walk with Sorrow the dog" style="left:570px;top:665px;z-index:145">${icon('dog')}</button>`;
 html+=`<div id="player" class="actor" aria-label="You, the hotel keeper">${img('player',state.player.direction+'-0')}</div>`;
 $('#world').innerHTML=html;updatePlayer();
}
function updatePlayer(){
 const el=$('#player');if(!el)return;
 el.style.left=state.player.x*TILE+'px';el.style.top=state.player.y*TILE+'px';el.style.zIndex=Math.round(state.player.y*10)+12;
 const frame=(keys.size||path.length)?Math.floor(walkFrame/130)%4:0;
 const image=el.firstElementChild,url=`/assets/player/${state.player.direction}-${frame}.png`;
 if(!image.src.endsWith(url))image.src=url;
 if(state.dogFollowing&&$('#dog')){const dog=$('#dog');dog.style.left=(state.player.x-1.1)*TILE+'px';dog.style.top=(state.player.y+.4)*TILE+'px';dog.style.zIndex=Math.round(state.player.y*10)+17;}
}
function rerender(){renderWorld();renderHUD();if(panel)renderPanel();save();}
function apply(result,{refresh=true}={}){
 if(result.message)toast(result.message,!result.ok);
 if(result.ok){if(refresh)rerender();else{renderHUD();save();}if(result.ending)show('ending');else if(result.literaryReturn){readingRegion=result.literaryReturn;show('literary-return');}}
 return result.ok;
}
function closePanel(){panel=null;tab='';$('#modal-layer').hidden=true;keys.clear();previousFocus?.focus?.({preventScroll:true});renderHUD();}
function show(type,keepTab=false){
 if(arrange)finishArrange();
 if(!panel)previousFocus=document.activeElement;
 panel=type;if(!keepTab)tab='';path=[];pendingInteraction=null;keys.clear();
 $('#modal-layer').hidden=false;renderPanel();renderHUD();
 requestAnimationFrame(()=>$('#dialog .close')?.focus({preventScroll:true}));
}
function heading(title,kicker='THE MAPLEWOOD HOTEL',sub=''){
 $('#dialog-header').innerHTML=`<div class="kicker">${kicker}</div><h2 id="dialog-title">${title}</h2>${sub?`<p class="sub">${sub}</p>`:''}<button class="close" data-action="close" aria-label="Close dialog">×</button>`;
}
function tabButtons(list,current){return `<div class="tabs">${list.map(([id,label])=>`<button data-action="tab:${id}" class="${id===current?'active':''}">${label}</button>`).join('')}</div>`;}
function roomCard(r,assign=false){
 const props=engine.roomProperties(state,r.id),g=guestPool.find(g=>g.id===selectedGuest);
 const matching=g&&(r.trait===g.preference||g.preference==='writing'&&props.writing||g.preference==='warm'&&props.warmth>=4);
 const status=r.guest?`${esc(r.guest.name)} · ${r.guest.nights} night${r.guest.nights>1?'s':''}`:r.repair?'Window latch needs mending':r.dirty?'Waiting for fresh linen':'Ready for a stranger';
 return `<article class="card"><div class="number">ROOM ${r.number} ${matching&&assign?'· A GOOD FIT':''}</div>${img('furniture','bed','card-art')}<h3>${esc(r.name)}</h3><div class="room-status ${r.repair||r.dirty?'warn':'good'}">${status}</div><p>${({view:'Forest view',quiet:'Quiet corner',garden:'Garden view',affordable:'A simple, affordable room'})[r.trait]} · $${r.rate}/night<br>Comfort ${props.comfort} · Warmth ${props.warmth}${props.writing?' · Writing desk':''}</p>${assign?btn(`Offer room · $${Math.min(r.rate,g?.budget||r.rate)}`,`assign:${r.id}`,!!(r.guest||r.dirty||r.repair)):r.repair?btn('Mend · $12 + 2 timber',`repair:${r.id}`):r.dirty?btn('Prepare room · 20 min',`clean:${r.id}`):btn('Visit & arrange',`visitroom:${r.id}`,!!r.guest)}${!assign&&r.guest?'<p class="muted">Privacy, please. Visit after checkout.</p>':''}</article>`;
}
function renderPanel(){
 if(!$('#toast').classList.contains('error'))$('#toast').hidden=true;
 const body=$('#dialog-body');let html='';
 if(['book','literary','literary-return'].includes(panel)){
  const view=literaturePanel(panel,state,readingRegion);heading(esc(view.title),esc(view.kicker),esc(view.sub));html=view.html;
 }else if(panel==='bookshelf'){
  heading('Reading shelf','33 works · Sources and original stories recorded separately','Reading notes open routes. They are neither source texts nor translations of them.');html=literaryAtlas(state,'books');
 }else if(panel==='frontdesk'){
  heading('Welcome a stranger','THE FRONT DESK','A clean room. A warm meal. A name remembered.');
  const guests=engine.todaysGuests(state);
  html=guests.length?guests.map(g=>`<article class="row">${portrait(g,'row-icon')}<div class="row-main"><h3>${g.name}</h3><p>“${g.words}”</p><p>${g.label} · ${g.nights} night${g.nights>1?'s':''} · budget $${g.budget}/night</p></div>${btn('Find a room',`guest:${g.id}`)}</article>`).join(''):'<p>Everyone arriving today has a room. There is time for something else now.</p>';
  html+=`<div class="actions">${btn('Look after the rooms','open:rooms')}${btn('Arrange the lobby','arrange')}${btn(state.flags.library?'Visit the library':'Restore the library','library',false,true)}</div><p class="note">Room income is collected overnight. Guests leave after their final night; rooms then need fresh linen.</p>`;
  if(state.flags.library)html+=`<div class="actions">${btn('Reading shelf · 33 works','open:bookshelf')}${btn('Stories brought home','lit-home',false,true)}</div>`;
 }else if(panel==='rooms'){
  heading('A room of one’s own','GUEST ACCOMMODATION',`${state.rooms.filter(r=>r.guest).length} of 6 rooms occupied · Each room has something different to offer.`);
  html=`<div class="card-grid">${state.rooms.map(r=>roomCard(r)).join('')}</div>`;
 }else if(panel==='checkin'){
  const g=guestPool.find(g=>g.id===selectedGuest);
  heading(`A room for ${g?.name||'a traveler'}`,'MAKE A LITTLE ROOM',`${g?.label||''} · ${g?.nights||1} night(s) · We will offer an affordable rate if needed.`);
  html=`<div class="card-grid">${state.rooms.map(r=>roomCard(r,true)).join('')}</div>`;
 }else if(panel==='recipes'){
  heading('The family cookbook','FROM MABEL’S KITCHEN','Good food has a way of becoming a memory.');
  html=recipes.map(r=>{
   const unlocked=!r.unlock||state.flags[r.unlock],enough=Object.entries(r.ingredients).every(([id,n])=>(state.inventory[id]||0)>=n);
   return `<article class="row">${icon(r.id==='pie'?'apple':r.id.includes('tea')?'tea':'soup')}<div class="row-main"><h3>${r.name}${unlocked?'':' · not yet learned'}</h3><p>${r.origin}</p><p>${Object.entries(r.ingredients).map(([id,n])=>`${itemDefs[id].name} ${state.inventory[id]||0}/${n}`).join(' · ')}<br>${r.portions} portions · ${r.minutes} minutes</p></div>${btn(state.place==='kitchen'?'Cook a pot':'Go to kitchen',state.place==='kitchen'?`cook:${r.id}`:'goto:kitchen',!unlocked||state.place==='kitchen'&&!enough)}</article>`;
  }).join('');
  html+=`<div class="actions">${btn('Visit the pantry','open:shop')}${btn('Serve a meal','open:serve',false,true)}</div>`;
 }else if(panel==='serve'){
  heading('A place at the table','THE DINING HALL','Make enough for one more person.');
  html=`<p>${state.rooms.filter(r=>r.guest).length} guests staying tonight. Serve up to two meals per guest each day.</p>`;
  const meals=recipes.filter(r=>(state.inventory[r.id]||0)>0);
  html+=meals.length?meals.map(r=>`<article class="row">${img('items',r.id.includes('tea')?'tea':'soup','row-icon')}<div class="row-main"><h3>${r.name} · ${state.inventory[r.id]} portions</h3><p>Made by you, shared with someone else.</p></div>${btn(['lobby','dining'].includes(state.place)?`Serve · $${r.price}`:'Go to dining hall',['lobby','dining'].includes(state.place)?`serve:${r.id}`:'goto:dining')}</article>`).join(''):'<p class="quote">The table is ready. The kitchen is waiting.</p>';
  html+=`<div class="actions">${btn('Open the cookbook','open:recipes')}${btn('Go to dining hall','goto:dining',false,true)}</div>`;
 }else if(panel==='shop'){
  heading('The pantry & general store','MAPLEWOOD SUPPLIES','Pay fairly. Buy enough. Leave a little for tomorrow.');
  html=stock.map(d=>`<article class="row">${img('items',itemDefs[d.id].icon,'row-icon')}<div class="row-main"><h3>${d.amount} ${itemDefs[d.id].name.toLowerCase()}</h3><p>${itemDefs[d.id].description} · In pantry: ${state.inventory[d.id]||0}</p></div>${btn(`Buy · $${d.price}`,`buy:${d.id}`,state.money<d.price)}</article>`).join('');
  html+=`<div class="actions">${btn(state.travel.coat?'Warm coat packed':'Buy a warm coat · $12','coat',state.travel.coat)}${btn('Furniture catalogue','open:catalog',false,true)}</div>`;
 }else if(panel==='inventory'){
  heading('Things carried home','YOUR SATCHEL','Everything has a history. Some of it has not happened yet.');
  const current=tab||'pantry';html=tabButtons([['pantry','Pantry'],['keepsakes','Keepsakes'],['furniture','Furniture storage']],current);
  if(current==='furniture'){
   const list=Object.entries(state.furnitureStock).filter(([,n])=>n>0);
   html+=list.length?list.map(([id,n])=>{const d=furnitureDefs[id];return `<article class="row">${img(d.group,d.sprite,'row-icon')}<div class="row-main"><h3>${d.name} × ${n}</h3><p>${d.story}</p></div>${btn('Place in this room',`place:${id}`,isOutdoor(state.place))}</article>`;}).join(''):'<p>Storage is empty. The furniture catalogue and your journeys will offer new pieces.</p>';
   html+=`<div class="actions">${btn('Arrange this room','arrange',isOutdoor(state.place))}${btn('Furniture catalogue','open:catalog',false,true)}</div>`;
  }else{
   const list=Object.entries(state.inventory).filter(([id,n])=>n>0&&(current==='keepsakes'?['photo','blanket','timber'].includes(id):!['photo','blanket','timber'].includes(id)));
   html+=list.length?list.map(([id,n])=>`<article class="row">${img('items',itemDefs[id].icon,'row-icon')}<div class="row-main"><h3>${itemDefs[id].name} × ${n}</h3><p>${itemDefs[id].description}</p></div>${id==='photo'?btn('Display photograph','place:photo',(state.furnitureStock.photo||0)<1||isOutdoor(state.place)):''}</article>`).join(''):'<p>There is room here for things you have not discovered yet.</p>';
  }
 }else if(panel==='catalog'){
  heading('Furniture with a little history','THE MAPLEWOOD WORKSHOP','A room is made by the things you choose to keep.');
  html=`<div class="card-grid">${Object.entries(furnitureDefs).filter(([id,d])=>!d.unique&&!d.wall&&!['counter','fireplace'].includes(id)).map(([id,d])=>`<article class="card">${img(d.group,d.sprite,'card-art')}<h3>${d.name}</h3><p>${d.story}</p><p>Comfort ${d.comfort||0} · Warmth ${d.warmth||0}${d.function?' · '+d.function:''}</p>${btn(d.unlock&&!state.flags[d.unlock]?'Discover at the railway':`Buy · $${d.price}`,`furniturebuy:${id}`,state.money<d.price||d.unlock&&!state.flags[d.unlock])}</article>`).join('')}</div>`;
 }else if(panel==='people'){
  heading('Lives beyond the hotel','PEOPLE & MEMORIES','Knowing someone takes more than knowing their name.');
  html=`<div class="card-grid">${characters.map(c=>`<article class="card">${portrait(c,'card-art')}<h3>${c.name}</h3><p>${c.role}<br>${(state.relationships[c.id]||0)>0?'You have shared a little time.':'There is still a story to discover.'}</p>${btn('Their story',`personstory:${c.id}`)}</article>`).join('')}</div>`;
 }else if(panel==='person'||panel==='conversation'){
  const c=characters.find(c=>c.id===selectedPerson);if(!c)return closePanel();
  heading(c.name,c.role.toUpperCase());
  const present=currentCharacters().some(p=>p.id===c.id);
  html=`<div class="guest-layout">${portrait(c,'guest-portrait')}<div><p class="quote">“${esc(panel==='conversation'&&conversation?conversation:c.quote)}”</p><p>${c.story}</p><p class="muted">Appreciates: ${c.preference}</p></div></div>`;
  html+=`<div class="actions">${present?btn('Take a moment to listen',`talk:${c.id}:0`):''}${present?btn('Share a comfortable silence',`talk:${c.id}:1`,false,true):''}${c.id==='elias'&&engine.todaysGuests(state).some(g=>g.id==='elias')?btn('Offer a room','guest:elias'):''}${c.id==='theo'&&state.flags.metTheo&&!state.flags.railwayOpen?btn('Repair the platform · $12 + 2 timber','platform'):''}</div>`;
  const memories=state.memories[c.id]||[];if(memories.length)html+=`<p class="note">What stays with them: ${memories.map(esc).join(' ')}</p>`;
  const related=allLiteraryRegions.find(r=>r.characterId===c.id);if(related&&(isJourney(state.place)||state.literary.progress[related.id]?.stage==='complete'))html+=`<div class="actions">${btn(`“${literaryStories[related.id].title}”`, `lit-open:${related.id}`)}</div>`;
 }else if(panel==='letters'||panel==='journal'){
  const current=tab||(panel==='letters'?'letters':'journal');
  heading('The days we keep','JOURNAL & CORRESPONDENCE','Not everything worth remembering makes a sound.');
  html=tabButtons([['journal','A keeper’s journal'],['letters',`Letters (${state.inbox.length})`],['chapter','A letter from the mountains']],current);
  if(current==='letters')html+=state.inbox.map(id=>`<article class="row">${img('items','letter','row-icon')}<div class="row-main"><h3>${letters[id].title}${state.readLetters.includes(id)?'':' · unread'}</h3><p>From ${letters[id].from}</p></div>${btn('Read letter',`letter:${id}`)}</article>`).join('');
  else if(current==='chapter')html+=`<p class="quote">Some journeys bring you back to someone.</p>${[
   [state.flags.eliasHosted,'Welcome Elias and offer a forest-view room.'],[state.flags.invitation,'Let a night pass. Read Elias’s letter.'],[state.flags.agnesGift,'Take the mountain train and speak with Agnes.'],[state.flags.photoDisplayed,'Bring the photograph home. Display it on a hotel wall.'],[state.flags.eliasReturned,'Leave a room for Elias when he returns the next day.']
  ].map(([done,text])=>`<div class="row"><span>${done?'☑':'☐'}</span><p>${text}</p></div>`).join('')}<p class="note">A second journey begins with Theo in the garden. Ask him about the railway, repair the platform, and meet Ben beyond the trees.</p>`;
  else html+=state.journal.map(e=>`<article class="journal-entry"><time>DAY ${e.day}</time><p>${esc(e.text)}</p></article>`).join('');
 }else if(panel==='letter'){
  const l=engine.letterFor(state,letterId);heading(l.title,'A LETTER FOR YOU');html=`<div class="letter-from">From ${l.from}</div><p class="letter-content">${esc(l.text)}</p><div class="actions">${btn('Keep it safely','open:letters')}${letterId==='invitation'?btn('Open the atlas','open:atlas',false,true):''}</div>`;
 }else if(panel==='atlas'){
  heading('The Literary Atlas','THE LITERARY ATLAS','Every work has its own encounter, fieldwork, choices and later letters.');
  html=literaryAtlas(state,tab||'main');
 }else if(panel==='animals'){
  heading('The company we keep','BRAM & SORROW','They have made a home here, too.');
  html=`<article class="row">${img('items','bear','row-icon')}<div class="row-main"><h3>Bram</h3><p>A gentle retired bear. Enjoys apples and the warmest part of the rug.</p></div>${btn(state.daily.bear?'Comfortable & fed':'Offer an apple','pet:bear',state.daily.bear||state.place!=='lobby')}</article><article class="row">${img('items','dog','row-icon')}<div class="row-main"><h3>Sorrow</h3><p>A faithful companion. Finds every walk worth taking.</p></div>${btn(state.dogFollowing?'Let him rest':'Come for a walk','pet:dog')}</article>`;
 }else if(panel==='sleep'){
  heading('Let the house rest','ANOTHER DAY KEPT','Tomorrow, someone new will arrive.');
  const income=state.rooms.reduce((n,r)=>n+(r.guest?r.guest.rate:0),0);
  html=`<p class="quote">The last lamp is still on. It is all right to leave something for tomorrow.</p><div class="stats"><span>Tonight’s rooms<strong>$${income}</strong></span><span>Housekeeping & utilities<strong>$${6+(state.flags.library?2:0)}</strong></span><span>New guests welcomed<strong>${state.daily.checked}</strong></span><span>Meals shared<strong>${state.daily.served}</strong></span></div><p>Guests settle their room bills in the morning. Departing rooms will need cleaning. The dairy will leave fresh milk.</p><div class="actions">${btn('Turn in for the night','sleep')}${btn('Stay a little longer','close',false,true)}</div>`;
 }else if(panel==='morning'){
  const r=state.lastReport;heading('A new morning','THE HOUSE WAKES');
  html=`<p class="quote">Some rooms are empty again. That is how a hotel makes room for what comes next.</p>${r?`<div class="stats"><span>Room income<strong>+$${r.income}</strong></span><span>Household expenses<strong>−$${r.expenses}</strong></span></div><p>${r.departures.length?esc(r.departures.join(' and '))+' left this morning.':'Everyone staying has another day here.'}${r.assistance?' Clara arranged a $30 community advance.':''}</p>`:''}${state.inbox.some(k=>!state.readLetters.includes(k))?'<p>There is a letter waiting for you.</p>':''}<div class="actions">${btn('Open the day','close')}${btn('Read the post','open:letters',false,true)}</div>`;
 }else if(panel==='ending'){
  heading('A place to return to','A LETTER FROM THE MOUNTAINS · COMPLETE');
  html=`${img('items','photo','ending-photo')}<p class="quote">“She kept the kettle,” Elias says. “Of course she did.”</p><p>You put the photograph where the afternoon light would find it. He stands there for a moment, his suitcase at his feet. Then he asks whether there is a room.</p><p>The hotel has become a record of a journey. Its most important reward is someone coming back.</p><div class="actions">${btn('Put the kettle on','close')}${btn('There are other roads','open:atlas',false,true)}</div><p class="note">This chapter is complete. Your hotel stays open: welcome returning guests, cook, decorate, restore the library, and discover all 34 literary journeys.</p>`;
 }else if(panel==='inspect'){
  const obj=state.layouts[state.place].find(o=>o.id===selectedPerson),d=obj&&objectDef(obj.type);if(!d)return closePanel();
  heading(d.name,'AN OBJECT WITH A HISTORY');
  html=`${img(d.group,d.sprite,'ending-photo')}<p class="object-memory">${esc(obj.memory||d.story||'Some things become familiar simply by being here.').replace(/\n/g,'<br>')}</p><p>Comfort ${d.comfort||0} · Warmth ${d.warmth||0}${d.function?' · Makes room for '+d.function:''}</p><div class="actions">${btn('Move this piece',`move:${obj.id}`,obj.fixed||!furnitureDefs[obj.type])}${btn('Put in storage',`store:${obj.id}`,obj.fixed||!furnitureDefs[obj.type],true)}</div>`;
 }else if(panel==='help'){
  heading('A keeper’s guide','WELCOME TO MAPLEWOOD','Welcome to Maplewood. Take your time; there is room to begin again.');
  html=`<div class="dialog-help-grid"><div><h3>Make yourself at home</h3><p>WASD / arrow keys to walk. Click the floor to find a path. Press E beside someone to talk. Space pauses time. Esc closes a page. J opens the journal; I your satchel; M the atlas; B furniture arrangement.</p></div><div><h3>Begin with a welcome</h3><p>Open Front Desk and find a room for Elias and Ruth. Cook in the Kitchen, then serve meals in the Dining Hall. Hotel room income arrives after a night’s rest.</p></div><div><h3>Every piece can move</h3><p>Press B to arrange. Click a piece, then click a clear space to put it down. Furniture storage has more pieces; the catalogue has new ones. Rugs sit beneath people, pictures belong to walls. Esc cancels a move.</p></div><div><h3>Bring something home</h3><p>Elias’s letter opens a mountain journey the morning after his stay. Meet Agnes, bring back the photograph, hang it on the lobby wall, then welcome Elias again. Theo in the garden opens another road.</p></div></div><p>Restore the library and record reading notes to open 34 journeys across 33 works. Each has three sources, fieldwork, a choice, later letters and returning guests. Bring recipes and independently placeable objects home.</p><p class="note">The game saves automatically in this browser. Export a save from Settings for a portable backup. No account, network or AI service is needed to play. Sound starts only when you choose it.</p><div class="actions">${btn('The house is waiting','close')}${btn('Read Evelyn’s letter','letter:welcome',false,true)}</div>`;
 }else if(panel==='settings'){
  heading('A quiet moment','SAVE, REST & SETTINGS');
  html=`<p>Your progress is saved automatically. Keep a portable copy if you are moving to another browser.</p><div class="actions">${btn('Save now','save')}${btn('Export save file','export')}${btn('Import save file','import',false,true)}</div><p class="save-state">${esc(saveWarning||'Automatic save and a previous-save backup are enabled.')}</p><label class="check-row"><input id="sound-setting" type="checkbox" ${state.settings.sound?'checked':''}>Quiet original ambient sound</label><label class="check-row"><input id="motion-setting" type="checkbox" ${state.settings.motion?'checked':''}>Gentle environmental animation</label><label class="check-row">Volume <input id="volume-setting" type="range" min="0" max="1" step=".05" value="${state.settings.volume}" aria-label="Sound volume"></label><div class="actions">${btn('Turn in for the night','open:sleep')}${btn('A keeper’s guide','open:help',false,true)}${btn('Begin a different story','open:newgame',false,true)}</div><p class="note">A Hotel for Strangers · Literary Edition<br>A modular, offline hospitality adventure. All illustrated pixels are AI-authored raster assets. Every piece of furniture has its own position and footprint.</p>`;
 }else if(panel==='newgame'){
  heading('A different beginning','KEEP THE OLD KEY');html=`<p>Starting again replaces the hotel saved in this browser. Export your current story first if you want to keep it.</p><div class="actions">${btn('Export my current story','export')}${btn('Start a new hotel','newgame')}${btn('Keep this story','close',false,true)}</div>`;
 }
 body.innerHTML=html;
 // Icons inside recipe rows use the same isolated image assets as the satchel.
 $$('#dialog-body .row > img:not([class])').forEach(el=>el.className='row-icon');
}
function beginArrange(type=null,movingId=null){
 if(isOutdoor(state.place))return toast('Furniture belongs inside the hotel. Return home to arrange it.',true);
 if(panel)closePanel();arrange={type,movingId};path=[];keys.clear();$('#game').classList.add('arranging');$('#walk-hint').hidden=true;$('#tasks').hidden=true;renderArrangeBar();renderWorld();renderHUD();
}
function finishArrange(){arrange=null;ghost?.remove();ghost=null;$('#game').classList.remove('arranging');$('#arrange-bar').hidden=true;$('#walk-hint').hidden=false;$('#tasks').hidden=false;renderWorld();renderHUD();save();}
function renderArrangeBar(){
 $('#arrange-bar').hidden=false;
 const d=arrange.type?objectDef(arrange.type):null;
 $('#arrange-bar').innerHTML=`<div><strong>${d?d.name:'Make this room your own'}</strong><small>${d?'Click a clear spot to place. Furniture snaps to half-tiles. Esc cancels.':'Click any piece to move it. Every object is independent.'}</small></div><div class="actions" style="margin:0">${arrange.movingId?btn('Store piece','arrange-store',false,true):''}${btn('Storage','storage')}${btn('Done','arrange-done')}</div>`;
}
function worldPoint(event){const r=$('#game').getBoundingClientRect();return {x:(event.clientX-r.left)/r.width*32,y:(event.clientY-r.top)/r.height*20};}
function approach(x,y,callback){
 if(Math.hypot(state.player.x-x,state.player.y-y)<3.3){callback();return;}
 const route=findInteractionPath(state.place,state.layouts,state.player,{x,y});
 if(route){path=route;pendingInteraction=callback;return;}
 toast('Walk a little closer. There may be furniture in the way.');
}
function objectInteract(id){
 const obj=state.layouts[state.place].find(o=>o.id===id);if(!obj)return;
 if(arrange){if(obj.fixed||!furnitureDefs[obj.type])return toast('That belongs to the building. Other pieces can move.',true);arrange.type=obj.type;arrange.movingId=id;renderArrangeBar();renderWorld();return;}
 const d=objectDef(obj.type);
 approach(obj.x+d.w/2,obj.y+.3,()=>{
  const a=obj.action;
  if(a==='literary'||a==='literary-work'){readingRegion=state.place;show('literary');return;}
  if(a==='literary-gather'){apply(engine.gatherLiteraryIngredient(state));return;}
  if(obj.type==='bookcase'&&state.place==='library'){show('bookshelf');return;}
  if(a==='lobby'){apply(engine.setPlace(state,'lobby'));return;}
  if(a==='return'){apply(engine.returnHome(state));return;}
  if(a==='agnes'||a==='ben'){selectedPerson=a;conversation='';show('person');return;}
  if(a==='bridge'){apply(engine.repairBridge(state));return;}
  if(a==='summit'){apply(engine.summit(state));return;}
  if(a?.startsWith('gather')){const k={gatherHerbs:'herbs',gatherBerries:'berry',gatherMushrooms:'mushroom',gatherAlpine:'alpine'}[a];apply(engine.gather(state,k));return;}
  if(a){show(a);return;}
  if(obj.type==='counter'&&state.place==='lobby'){show('frontdesk');return;}
  selectedPerson=id;show('inspect');
 });
}
function nearestInteraction(){
 const p=state.player,candidates=[];
 for(const [id,pos]of actorPositions)candidates.push({dist:Math.hypot(p.x-pos.x,p.y-pos.y),name:characters.find(c=>c.id===id).name,fn:()=>openPerson(id)});
 for(const o of state.layouts[state.place])if(o.action||o.type==='counter'){
  const d=objectDef(o.type);candidates.push({dist:Math.hypot(p.x-o.x-d.w/2,p.y-o.y),name:d.name,fn:()=>objectInteract(o.id)});
 }
 if(state.place==='lobby'){candidates.push({dist:Math.hypot(p.x-9,p.y-12.5),name:'Bram',fn:()=>apply(engine.pet(state,'bear'))});}
 candidates.sort((a,b)=>a.dist-b.dist);return candidates[0]?.dist<3.4?candidates[0]:null;
}
$('#world').addEventListener('click',event=>{
 if(panel)return;
 if(arrange?.type){
  const p=worldPoint(event),result=engine.placeFurniture(state,arrange.type,p.x-objectDef(arrange.type).w/2,p.y,arrange.movingId);
  if(apply(result)){arrange={type:null,movingId:null};ghost=null;renderArrangeBar();renderWorld();}return;
 }
 const obj=event.target.closest('[data-object]'),person=event.target.closest('[data-person]');
 if(obj){objectInteract(obj.dataset.object);return;}
 if(person){const id=person.dataset.person,pos=actorPositions.get(id);approach(pos.x,pos.y,()=>openPerson(id));return;}
 if(event.target.closest('[data-action]'))return;
 const p=worldPoint(event);
 if(arrange){if(!arrange.type)return toast('Select a piece of furniture first, or open Storage.');const result=engine.placeFurniture(state,arrange.type,p.x-objectDef(arrange.type).w/2,p.y,arrange.movingId);if(apply(result)){arrange={type:null,movingId:null};ghost=null;renderArrangeBar();renderWorld();}return;}
 path=findPath(state.place,state.layouts,state.player,p);pendingInteraction=null;
 if(!path.length)toast('Choose a clear patch of floor.');
});
$('#world').addEventListener('pointermove',event=>{
 if(!arrange?.type)return;
 const p=worldPoint(event),d=objectDef(arrange.type),x=Math.round((p.x-d.w/2)*2)/2,y=Math.round(p.y*2)/2;
 if(!ghost){ghost=document.createElement('img');ghost.className='object placement-ghost';ghost.src=`/assets/${d.group}/${d.sprite}.png`;$('#world').append(ghost);}
 ghost.style.left=x*TILE+'px';ghost.style.top=(y-d.h)*TILE+'px';ghost.style.width=d.w*TILE+'px';ghost.style.height=d.h*TILE+'px';
 ghost.classList.toggle('valid',engine.canPlace(state,state.place,arrange.type,x,y,arrange.movingId).ok);ghost.classList.toggle('invalid',!engine.canPlace(state,state.place,arrange.type,x,y,arrange.movingId).ok);
});
function navigate(dest){
 if(['lobby','kitchen','dining','garden'].includes(dest)){
  if(dest==='lobby'&&state.place==='lobby'){show('frontdesk');return;}
  const r=engine.setPlace(state,dest);if(!r.ok)return toast(r.message,true);if(panel)closePanel();if(arrange)finishArrange();rerender();
  if(dest==='kitchen')toast('Mabel’s range is ready. Click the stove or open the cookbook in your satchel.');
 }else show(dest);
}
function openPerson(id){
 const c=characters.find(c=>c.id===id);
 if(c?.route&&state.place===c.route){readingRegion=c.route;show('literary');return;}
 selectedPerson=id;conversation='';show('person');
}
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-action]');if(!el||el.disabled)return;
 const [action,arg,arg2]=el.dataset.action.split(':');
 if(action==='lit-book'){readingRegion=arg;show('book');}
 else if(action==='lit-open'){readingRegion=arg;show('literary');}
 else if(action==='lit-study')apply(engine.studyLiteraryRoute(state,arg));
 else if(action==='lit-begin')apply(engine.beginLiteraryChapter(state,arg));
 else if(action==='lit-evidence')apply(engine.readLiteraryEvidence(state,readingRegion,Number(arg)));
 else if(action==='lit-submit')apply(engine.solveLiteraryWork(state,readingRegion,workPayload(readingRegion,$('#dialog-body'))));
 else if(action==='lit-choice')apply(engine.chooseLiteraryEnding(state,readingRegion,arg));
 else if(action==='lit-practice')apply(engine.activateLiteraryPractice(state,arg));
 else if(action==='lit-evening')apply(engine.hostLiteraryEvening(state));
 else if(action==='lit-home'){show('atlas');tab='home';renderPanel();}
 else if(action==='lit-fragment'){const message=alterDraft(readingRegion,'fragment',Number(arg));if(message)toast(message);renderPanel();}
 else if(action==='lit-order'){alterDraft(readingRegion,arg,Number(arg2));renderPanel();}
 else if(action==='lit-bridge')apply(engine.repairBridge(state));
 else if(action==='close')closePanel();
 else if(action==='open')show(arg);
 else if(action==='nav'||action==='goto')navigate(arg);
 else if(action==='tab'){tab=arg;renderPanel();}
 else if(action==='guest'){selectedGuest=arg;show('checkin');}
 else if(action==='assign'){const res=engine.checkIn(state,selectedGuest,Number(arg));if(apply(res)){if(!res.ending&&!res.literaryReturn)show('frontdesk');}}
 else if(action==='repair')apply(engine.repairRoom(state,Number(arg)));
 else if(action==='clean')apply(engine.cleanRoom(state,Number(arg)));
 else if(action==='visitroom'){if(state.rooms[Number(arg)].guest)return toast('Give your guest their privacy.');const r=engine.setPlace(state,'room'+arg);if(apply(r)){closePanel();toast('Every piece belongs to this room. Press B to move furniture.');}}
 else if(action==='cook')apply(engine.cook(state,arg));
 else if(action==='serve')apply(engine.serve(state,arg));
 else if(action==='buy')apply(engine.buySupply(state,arg));
 else if(action==='furniturebuy')apply(engine.buyFurniture(state,arg));
 else if(action==='personstory'){selectedPerson=arg;show('person');}
 else if(action==='talk'){
  const c=characters.find(c=>c.id===arg);if(!currentCharacters().some(p=>p.id===arg))return toast('Find them in the world to share a conversation.');
  const res=engine.talk(state,arg,Number(arg2));conversation=res.message;if(res.ok){selectedPerson=arg;panel='conversation';rerender();if(state.chapterComplete)show('ending');}
 }
 else if(action==='letter'){letterId=arg;if(!state.readLetters.includes(arg))state.readLetters.push(arg);save();show('letter');}
 else if(action==='pet'){apply(engine.pet(state,arg));}
 else if(action==='travel'){const r=engine.travel(state,arg);if(apply(r)){closePanel();renderWorld();}}
 else if(action==='return'){const r=engine.returnHome(state);if(apply(r)){if(panel)closePanel();renderWorld();}}
 else if(action==='platform')apply(engine.repairPlatform(state));
 else if(action==='coat')apply(engine.buyCoat(state));
 else if(action==='library'){
  if(state.flags.library){const r=engine.setPlace(state,'library');if(apply(r))closePanel();}
  else apply(engine.renovate(state));
 }
 else if(action==='arrange')beginArrange();
 else if(action==='place')beginArrange(arg);
 else if(action==='move'){const obj=state.layouts[state.place].find(o=>o.id===arg);if(obj)beginArrange(obj.type,obj.id);}
 else if(action==='store'){if(apply(engine.storeFurniture(state,arg)))show('inventory');}
 else if(action==='arrange-store'){if(arrange.movingId&&apply(engine.storeFurniture(state,arrange.movingId))){arrange={type:null,movingId:null};renderArrangeBar();}}
 else if(action==='storage'){finishArrange();show('inventory');tab='furniture';renderPanel();}
 else if(action==='arrange-done')finishArrange();
 else if(action==='pause'){paused=!paused;keys.clear();renderHUD();toast(paused?'A moment to breathe. Time is paused.':'The day goes on.');}
 else if(action==='sleep'){engine.nextDay(state);rerender();show('morning');}
 else if(action==='save'){const saved=save();toast(saved?'Your hotel is saved.':saveWarning,!saved);}
 else if(action==='export')exportSave();
 else if(action==='import')$('#import-file').click();
 else if(action==='sound'){toggleSound();renderHUD();}
 else if(action==='newgame'){state=engine.newGame();saveWarning='';paused=false;closePanel();rerender();toast('The key is under the flowerpot. Welcome home.');}
 else if(action==='interact')nearestInteraction()?.fn();
});
document.addEventListener('change',event=>{
 if(event.target.id==='delegate'){state.travel.delegated=event.target.checked;save();renderPanel();}
 if(event.target.id==='motion-setting'){state.settings.motion=event.target.checked;renderHUD();save();}
 if(event.target.id==='sound-setting'){if(event.target.checked!==state.settings.sound)toggleSound();renderHUD();}
 if(event.target.id==='volume-setting'){state.settings.volume=Number(event.target.value);if(audioMaster)audioMaster.gain.setTargetAtTime(state.settings.volume*.12,audioContext.currentTime,.1);save();}
});
function exportSave(){const blob=new Blob([engine.encodeSave(state)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`maplewood-day-${state.day}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);toast('A copy of your story has been exported.');}
$('#import-file').addEventListener('change',async event=>{
 const file=event.target.files[0];if(!file)return;
 try{if(file.size>3_000_000)throw new Error('File too large');const imported=engine.decodeSave(await file.text());state=imported;saveWarning='';paused=false;if(panel)closePanel();rerender();toast('Your story is safely home again.');}
 catch{toast('This file could not be read as a hotel save. Your current story is safe.',true);}finally{event.target.value='';}
});
const keyDirections={w:'north',ArrowUp:'north',s:'south',ArrowDown:'south',a:'west',ArrowLeft:'west',d:'east',ArrowRight:'east'};
document.addEventListener('keydown',event=>{
 const key=event.key.length===1?event.key.toLowerCase():event.key;
 if(event.key==='Tab'&&panel){const focusable=$$('#dialog button:not(:disabled),#dialog input,#dialog select');if(!focusable.length)return;const first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}return;}
 if(event.key==='Escape'){event.preventDefault();if(panel)closePanel();else if(arrange){if(arrange.type){arrange={type:null,movingId:null};ghost?.remove();ghost=null;renderArrangeBar();renderWorld();}else finishArrange();}else show('settings');return;}
 if(panel||event.target.matches('input,select,textarea'))return;
 if(keyDirections[key]){event.preventDefault();if(!arrange&&!paused){keys.add(keyDirections[key]);path=[];pendingInteraction=null;}return;}
 if(event.repeat)return;
 if(key==='e'){event.preventDefault();nearestInteraction()?.fn();}
 else if(key===' '){event.preventDefault();paused=!paused;keys.clear();renderHUD();}
 else if(key==='j')show('journal');else if(key==='i')show('inventory');else if(key==='m')show('atlas');else if(key==='b')arrange?finishArrange():beginArrange();else if(key==='?')show('help');
 else if(/^[1-8]$/.test(key))show(['rooms','recipes','inventory','inventory','inventory','serve','letters','inventory'][Number(key)-1]);
});
document.addEventListener('keyup',event=>keys.delete(keyDirections[event.key.length===1?event.key.toLowerCase():event.key]));
addEventListener('blur',()=>{keys.clear();path=[];save();});document.addEventListener('visibilitychange',()=>{keys.clear();if(document.hidden)save();});
for(const el of $$('#touch-controls [data-dir]')){el.addEventListener('pointerdown',e=>{e.preventDefault();if(!panel&&!paused&&!arrange)keys.add(el.dataset.dir);el.setPointerCapture(e.pointerId);});el.addEventListener('pointerup',()=>keys.delete(el.dataset.dir));el.addEventListener('pointercancel',()=>keys.clear());}
$('#modal-layer').addEventListener('click',event=>{if(event.target.id==='modal-layer')closePanel();});
let audioContext=null,audioMaster=null,audioTimer=null;
const notes=[146.83,196,220,293.66,329.63,392,440,587.33];
function tone(){
 if(!state.settings.sound||document.hidden||!audioContext)return;
 const n=notes[Math.floor(performance.now()/5500)%notes.length],now=audioContext.currentTime;
 for(const [freq,gain]of [[n,1],[n*2,.12]]){
  const osc=audioContext.createOscillator(),env=audioContext.createGain();osc.type='sine';osc.frequency.value=freq;env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(gain*.2,now+.05);env.gain.exponentialRampToValueAtTime(.0001,now+4.8);osc.connect(env);env.connect(audioMaster);osc.start(now);osc.stop(now+5);
 }
}
function toggleSound(){
 state.settings.sound=!state.settings.sound;
 if(state.settings.sound){
  try{audioContext??=new (window.AudioContext||window.webkitAudioContext)();audioMaster??=audioContext.createGain();audioMaster.connect(audioContext.destination);audioMaster.gain.setValueAtTime(state.settings.volume*.12,audioContext.currentTime);audioContext.resume();tone();clearInterval(audioTimer);audioTimer=setInterval(tone,5500);}
  catch{state.settings.sound=false;toast('Audio is unavailable in this browser.');}
 }else{clearInterval(audioTimer);audioContext?.suspend();}
 save();
}
// Browsers require a deliberate gesture to start sound, even for a restored setting.
state.settings.sound=false;
function frame(now){
 const dt=Math.min((now-lastFrame)/1000,.05);lastFrame=now;
 if(!panel&&!arrange&&!paused&&!document.hidden){
  let dx=0,dy=0;
  if(keys.has('north'))dy--;if(keys.has('south'))dy++;if(keys.has('west'))dx--;if(keys.has('east'))dx++;
  if(!dx&&!dy&&path.length){const next=path[0],vx=next.x-state.player.x,vy=next.y-state.player.y,dist=Math.hypot(vx,vy);if(dist<.08){state.player.x=next.x;state.player.y=next.y;path.shift();}else{dx=vx/dist;dy=vy/dist;}}
  if(dx||dy){
   const norm=Math.max(1,Math.hypot(dx,dy)),step=dt*3.25;
   const x=state.player.x+dx/norm*step,y=state.player.y+dy/norm*step;
   if(canStand(state.place,state.layouts,x,state.player.y))state.player.x=x;
   if(canStand(state.place,state.layouts,state.player.x,y))state.player.y=y;
   state.player.direction=Math.abs(dx)>Math.abs(dy)?dx>0?'east':'west':dy>0?'south':'north';walkFrame+=dt*1000;
  }else if(pendingInteraction&&!path.length){const callback=pendingInteraction;pendingInteraction=null;callback();}
  clockAccumulator+=dt;autosaveAccumulator+=dt;
  if(clockAccumulator>=1){const beforePlace=state.place,beforeDay=state.day,beforeDinner=state.minutes>=1080;engine.advance(state,clockAccumulator*.7);clockAccumulator=0;renderTime();if(beforePlace!==state.place){renderWorld();renderHUD();}else if(beforeDinner!==(state.minutes>=1080))renderWorld();if(state.day!==beforeDay){rerender();show('morning');}}
  if(autosaveAccumulator>15){autosaveAccumulator=0;save();}
  updatePlayer();
  const nearest=nearestInteraction();$('#context-hint').hidden=!nearest;if(nearest)$('#context-hint').innerHTML=`<span class="keycap">E</span>${esc(nearest.name)}`;
 }else $('#context-hint').hidden=true;
 requestAnimationFrame(frame);
}
renderWorld();renderHUD();requestAnimationFrame(frame);
// Preload all playable rasters. No concept images are loaded by the renderer.
async function preload(){
 try{
  const manifest=await fetch('/assets/manifest.json').then(r=>r.json());
  await Promise.all(manifest.map(({path})=>new Promise(resolve=>{const image=new Image();image.onload=resolve;image.onerror=resolve;image.src='/'+path;})));
  if('serviceWorker'in navigator){const reg=await navigator.serviceWorker.register('/sw.js');navigator.serviceWorker.ready.then(async()=>{const cache=await caches.open('hotel-strangers-v5');await cache.addAll(manifest.map(m=>'/'+m.path).concat(['/assets/ui/wood.png','/assets/ui/paper.png','/assets/manifest.json']));}).catch(()=>{});}
 }catch{toast('Some artwork could not be preloaded. Reload to try again.',true);}
 finally{$('#loading').hidden=true;if(saveWarning)toast(saveWarning,true);}
}
preload();
// Read-only diagnostic snapshot for QA and accessible inspection.
Object.defineProperty(window,'hotel',{value:Object.freeze({snapshot:()=>engine.clone(state),get mode(){return {panel,paused,arrange:arrange?{...arrange}:null};}})});
