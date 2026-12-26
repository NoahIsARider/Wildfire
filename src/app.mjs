import {TILE,characters,itemDefs,recipes,furnitureDefs,guestPool,destinations,letters,stock} from './content.mjs';
import {baseLayouts,objectDef,isOutdoor,scenery,canStand,findPath,findInteractionPath} from './maps.mjs';
import * as engine from './engine.mjs';
import {allLiteraryRegions,regionById,isJourney} from './literary-world.mjs';
import {literaryStories} from './literary-stories.mjs';
import {literaryAtlas,literaturePanel,alterDraft,workPayload} from './literary-ui.mjs';
import {applyFinish,finishes} from './decor.mjs';
import {ActorDirector,venuePeople,venueLine} from './actors.mjs';
import {assetPath,inventoryPath,actorPath,bearPath,frameLayout,dogIdlePath} from './art.mjs';
import {supportingPresent,supportingQuote,routeEvidenceProps} from './region-voices.mjs';
import {returningVoice} from './returning-voices.mjs';
import {regionComposition} from './scene-composition.mjs';
import {groundHTML} from './ground.mjs';
import {houseGatheringsPanel} from './house-ui.mjs';

const director=new ActorDirector();
const cameras=Object.freeze({indoor:Object.freeze({scale:1.28,x:-320,y:-140}),outdoor:Object.freeze({scale:.92,x:64,y:-20})});
let camera=cameras.indoor;
let reservedPerson=null;
function releasePerson(){if(reservedPerson)director.release(reservedPerson);reservedPerson=null;}

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const interfaceRasters=new Map();
const img=(group,id,cls='',alt='')=>`<img class="${cls}" src="${interfaceRasters.get(assetPath(group,id))||assetPath(group,esc(id))}" alt="${esc(alt)}" draggable="false">`;
const btn=(label,action,disabled=false,secondary=false)=>`<button class="small-button${secondary?' secondary':''}" data-action="${esc(action)}" ${disabled?'disabled':''}>${label}</button>`;
const icon=(id,cls='')=>`<img class="${cls}" src="${inventoryPath(id,itemDefs[id]?.icon||id)}" alt="" draggable="false">`;
const portrait=(person,cls='')=>`<img class="${cls}" src="${actorPath(person.id,'south',0,person.portraitGroup||'npcs',person.sprite||person.id)}" alt="" draggable="false">`;
let readingRegion='mountains';
let inspectedEvidence=null;
let houseSection='plan',houseOperation='',houseRecipe='',houseAnswer='',houseAnswerError=false;
let renderedGathering='';
let opened=false,savedStory=false;
let state,saveWarning='',panel=null,tab='',selectedGuest='elias',selectedPerson='clara',letterId='welcome',conversation='',paused=false,arrange=null,ghost=null,path=[],pendingInteraction=null;
let toastTimer,lastFrame=performance.now(),clockAccumulator=0,autosaveAccumulator=0,walkFrame=0,keys=new Set(),previousFocus=null;
let startupReady=false;
function cancelInteraction(){releasePerson();path=[];pendingInteraction=null;keys.clear();}
const storageKey='a-hotel-for-strangers.save.v1',backupKey=storageKey+'.backup';
let nativeSaveBlocked=false,nativeSavePending=Promise.resolve({ok:true});
try{const raw=localStorage.getItem(storageKey);savedStory=!!raw;state=raw?engine.decodeSave(raw):engine.newGame();}
catch{try{state=engine.decodeSave(localStorage.getItem(backupKey));saveWarning='Your last backup was recovered.';}catch{state=engine.newGame();saveWarning='The saved file could not be read. A new hotel is ready; the original save was left untouched.';}}
if(window.desktopHotel){
 try{const stored=await window.desktopHotel.readSave();if(!stored.ok){nativeSaveBlocked=true;saveWarning=stored.error+' Import a saved copy or explicitly begin a new story in Settings.';}else{savedStory=!!stored.raw;state=stored.raw?engine.decodeSave(stored.raw):engine.newGame();saveWarning=stored.recovered?'Your previous valid backup was recovered.':'';}}
 catch{nativeSaveBlocked=true;saveWarning='Saved progress could not be read. Existing files are preserved. Import a saved copy or explicitly begin a new story in Settings.';}
}
const placeNames={lounge:'Music Hall',conservatory:'The Conservatory',bookshop:'The Bookshop',quay:'Maplewood Quay',lobby:'The Front Desk',kitchen:'Mabel’s Kitchen',dining:'The Dining Hall',garden:'The Garden',mountains:'The White Mountains',railway:'The Forgotten Railway',library:'The Reading Library'};
const nav=[['Front Desk','key','lobby'],['Rooms','suitcase','rooms'],['Kitchen','soup','kitchen'],['Dining Hall','tea','dining'],['Garden','herbs','garden'],['Journal','journal','journal'],['People','chair','people'],['Atlas','photo','atlas']];
function save(){
 const raw=engine.encodeSave(state);let browserSaved=false;
 try{const prior=localStorage.getItem(storageKey);if(prior){try{engine.decodeSave(prior);localStorage.setItem(backupKey,prior);}catch{}}
  localStorage.setItem(storageKey,raw);browserSaved=true;
 }catch{saveWarning='Browser storage is unavailable. Export a save in Settings to keep your progress.';}
 if(window.desktopHotel){
  if(nativeSaveBlocked)return false;
  nativeSavePending=nativeSavePending.catch(()=>{}).then(()=>window.desktopHotel.writeSave(raw)).then(result=>{if(!result?.ok){saveWarning=result?.error||'Progress could not be written to disk. Export a copy from Settings.';toast(saveWarning,true);}return result;}).catch(()=>{saveWarning='Progress could not be written to disk. Export a copy from Settings.';toast(saveWarning,true);return {ok:false};});
  return true;
 }
 return browserSaved;
}
function toast(message,error=false){if(!message||panel&&!error)return;$('#toast').textContent=message;$('#toast').classList.toggle('error',error);$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,5500);}

function placeName(){return regionById[state.place]?.zh||(state.place.startsWith('room')?state.rooms[Number(state.place.slice(4))]?.name||'Guest Room':placeNames[state.place]||'The Hotel');}
function timeText(){const h=Math.floor(state.minutes/60)%24,m=Math.floor(state.minutes%60);return `${h%12||12}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`;}
function dateText(){const date=new Date(Date.UTC(1975,9,13+state.day));return date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});}
function renderTime(){
 $('#date-panel').innerHTML=`${img('ui-icons','calendar','hud-symbol')}<div class="date">${dateText()}</div><div class="time">${timeText()}</div><div class="weather">${state.place==='mountains'?'WINTER · SNOWFALL':state.season.toUpperCase()+' · '+state.weather.toUpperCase()}${panel||arrange||paused?' · PAUSED':''}</div>`;
}
function renderHUD(){
 const gathering=engine.practiceActivityStatus(state),gatherLabel=gathering?`Gathering · until ${Math.floor(gathering.endMinute/60)%12||12}:${String(Math.floor(gathering.endMinute%60)).padStart(2,'0')}`:'House gatherings';
 const townButton=$('[data-action="open:town"]');
 $('[data-action="open:winter"]').hidden=!state.winter;
 const localPlate=outings[state.place]?.base;
 $('[data-action="open:plates"]').hidden=!(localPlate||(!state.flags.bonfire&&['garden','lobby'].includes(state.place)));
 $('[data-action="open:bonfire"]').hidden=!state.flags.bonfire||!!localPlate;
 townButton.hidden=!['lobby','garden'].includes(state.place);
 townButton.textContent='Town · '+state.season;
 renderedGathering=gathering?.id||'';
 const actions={lobby:[['Arrivals','frontdesk'],['Post','letters'],['Sorrow & Bram','animals'],[gatherLabel,'gatherings']],kitchen:[['Cookbook','recipes'],['Pantry supplies','shop']],dining:[['Serve a meal','serve'],[gatherLabel,'gatherings']],library:[[gatherLabel,'gatherings']]};
 if(['garden','dining'].includes(state.place)&&state.dogFollowing)(actions[state.place]??=[]).push([engine.walkScene(state).title,'animals']);
 if(!isJourney(state.place)){
  const list=actions[state.place]??=[];
  list.push(['Places','venues']);
  if(!isOutdoor(state.place)&&state.place!=='bookshop')list.push(['Decorate','decor']);
 }
 $('#scene-actions').innerHTML=(actions[state.place]||[]).map(([name,dest])=>`<button data-action="open:${dest}">${name}</button>`).join('');
 $('#navigation').innerHTML=nav.map(([label,ic,action])=>`<button data-action="nav:${action}" aria-label="${label}" title="${label}" class="${(state.place===action||panel===action||action==='rooms'&&state.place.startsWith('room'))?'active':''}" ${state.place===action?'aria-current="page"':''}>${icon(ic)}<span>${label}</span></button>`).join('');
 renderTime();
 $('#money-panel').innerHTML=`${img('ui-icons','coin','hud-symbol')}<small>Hotel funds</small><span>$${state.money.toFixed(2)}</span>`;
 const occupied=state.rooms.filter(r=>r.guest).length,tonight=state.rooms.reduce((n,r)=>n+(r.guest?.rate||0),0),waiting=engine.todaysGuests(state).length,unread=state.inbox.filter(k=>!state.readLetters.includes(k)).length;
 $('#business-strip').innerHTML=`<button data-action="open:rooms"><small>GUEST ROOMS</small><strong>${occupied}<span> / 6</span></strong><span class="business-detail">${state.rooms.filter(r=>!r.guest&&!r.dirty&&!r.repair).length} ready to welcome</span></button><button data-action="open:sleep"><small>TONIGHT’S ROOMS</small><strong>$${tonight}<span>.00</span></strong><span class="business-detail">Collected in the morning</span></button><button data-action="open:serve"><small>FROM THE KITCHEN</small><strong>${state.daily.served}<span> meals</span></strong><span class="business-detail">${recipes.reduce((n,r)=>n+(state.inventory[r.id]||0),0)} portions ready</span></button>`;
 $('#business-strip button').insertAdjacentHTML('afterbegin',img('ui-icons','bed','hud-symbol'));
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
 const furnishing=['armchair','sofa','stool','lamp'];
 $('#inventory-bar').innerHTML=`<button class="furnish-label" data-action="arrange">Furnish <kbd>B</kbd></button>${furnishing.map(id=>{const d=objectDef(id);return `<button class="slot" data-action="quickfurnish:${id}" aria-label="Furnish with ${d.name}" title="${d.name}">${img(d.group,d.sprite)}${state.furnitureStock[id]?`<span class="count">${state.furnitureStock[id]}</span>`:''}</button>`;}).join('')}<button class="bag-button" data-action="open:inventory" aria-label="Open inventory">${icon('suitcase')}<span>Bag <kbd>I</kbd></span></button>`;
 $('[data-action="pause"]').textContent=paused?'Resume':'Pause';
 $('[data-action="sound"]').textContent=state.settings.sound?'Sound on':'Sound off';
 $('#game').classList.toggle('motion-off',!state.settings.motion);
}
function objectHTML(obj){
 if(obj.type==='sleepingbear'||obj.type==='painting'&&state.decor?.rooms[state.place]?.painting)return '';
 let d=objectDef(obj.type);if(!d)return '';
 if(state.place==='garden'&&state.season==='Winter'){
  const ratio={bench:460/565,berries:543/558,herbbed:532/583}[obj.type];
  if(ratio)d={...d,group:'garden-season',h:d.w*ratio};
 }
 const cls=`object${d.floor?' floor-object':''}${obj.scenery?' scenery':''}${obj.type==='fireplace'?' hearth':''}${arrange?.movingId===obj.id?' selected':''}`;
 const label=obj.label||d.name;
 const layer=d.floor?1:d.wall&&obj.y<=7.5?65:Math.round(obj.y*10)+10;
 return `<button class="${cls}" data-object="${esc(obj.id)}" data-label="${esc(label)}" aria-label="${esc(label)}${arrange?' — move furniture':''}" style="left:${obj.x*TILE}px;top:${(obj.y-d.h)*TILE}px;width:${d.w*TILE}px;height:${d.h*TILE}px;z-index:${layer}">${img(d.group,d.sprite)}${Number.isInteger(obj.room)?`<span class="room-label">${state.rooms[obj.room]?.number||101+obj.room}</span>`:''}</button>`;
}
let actorPositions=new Map();
let renderedPeople='';
function characterSignature(people=currentCharacters()){
 const attending=new Map(engine.practiceParticipants(state).map(person=>[person.id,person.activityId]));
 return people.map(c=>c.id+'@'+(attending.get(c.id)||'home')).sort().join('|');
}
function currentCharacters(){
 const arriving=new Set(engine.todaysGuests(state).map(g=>g.id)),staying=new Set(state.rooms.filter(r=>r.guest).map(r=>r.guest.id));
 const attending=new Map(engine.practiceParticipants(state).map(person=>[person.id,person]));
 const locals=venuePeople(state,characters,attending,engine.isGuestResting);if(locals)return locals;
 return characters.filter(c=>{
  if(attending.has(c.id))return attending.get(c.id).place===state.place;
  if(engine.isGuestResting(state,c.id))return false;
  if(c.supporting)return supportingPresent(state,c);
  if(c.hotelGuest)return state.place==='lobby'&&(arriving.has(c.id)||staying.has(c.id));
  if(c.route)return c.place===state.place||state.place==='lobby'&&(arriving.has(c.id)||staying.has(c.id));
  if(state.place==='lobby'&&['agnes','ben'].includes(c.id)&&(arriving.has(c.id)||staying.has(c.id)))return true;
  if(c.id==='elias'&&state.day>1&&!state.rooms.some(r=>r.guest?.id==='elias')&&!(state.flags.photoDisplayed&&state.day>=state.flags.returnDay&&!state.flags.eliasReturned))return false;
  if(['clara','arthur','elias','ruth'].includes(c.id)&&state.minutes>=1080&&c.id!=='clara')return state.place==='dining';
  if(c.id==='ruth'&&state.flags.library)return state.place==='library';
  return c.place===state.place;
 });
}
function renderWorld(){
 if(director.place&&director.place!==state.place)cancelInteraction();
 ghost=null;
 actorPositions.clear();
 let html='';const place=state.place;
 camera=isOutdoor(place)?regionComposition(place)?.camera||cameras.outdoor:cameras.indoor;
 $('#world').style.transform=`translate(${camera.x}px,${camera.y}px) scale(${camera.scale})`;
 if(!isOutdoor(place)){
  const design=state.decor?.rooms[place]||{};
  const floor=design.floor?assetPath('decor',design.floor):assetPath('tiles',['lounge','bookshop'].includes(place)?'oak':'stonefloor');
  const wall=design.wall?assetPath('decor',design.wall):assetPath('tiles',['kitchen','conservatory'].includes(place)?'creamwall':'sagewall');
  html+=`<div class="surface" style="left:-1950px;top:100px;width:5650px;height:2800px;background-image:url('${floor}');background-size:220px 220px"></div>`;
  html+=`<div class="surface" style="left:-2000px;top:-900px;width:5750px;height:1250px;background-image:url('${wall}');background-size:250px 250px;z-index:60"></div>`;
  if(design.painting){
   const x={lobby:550,kitchen:660,dining:790,lounge:1140,conservatory:600,library:830}[place]??1000;
   html+='<img alt="" src="'+assetPath('decor',design.painting)+'" style="position:absolute;pointer-events:none;left:'+x+'px;top:132px;width:154px;height:105px;object-fit:contain;z-index:68">';
  }
 }else{
  html+=groundHTML(place,state.layouts,interfaceRasters,state.season);
 }
 html+=[...scenery(place,state.season),...state.layouts[place]].map(objectHTML).join('');
 const houseEvent=engine.practiceActivityStatus(state);
 if(houseEvent?.place===place&&houseEvent.recipeId){
  const table=state.layouts[place].filter(obj=>objectDef(obj.type)?.function==='dining').sort((a,b)=>Math.hypot(a.x-14.5,a.y-12.3)-Math.hypot(b.x-14.5,b.y-12.3))[0];
  if(table){const def=objectDef(table.type);for(let portion=0;portion<houseEvent.portionsConsumed;portion++)html+=`<img class="house-table-setting" src="${inventoryPath(houseEvent.recipeId)}" alt="A prepared portion for the gathering" style="left:${(table.x+def.w*.38)*TILE+(portion%2)*24}px;top:${(table.y-def.h*.62)*TILE+Math.floor(portion/2)*19}px;z-index:${Math.round(table.y*10)+10}">`;}
 }
 let migratedCount=0;
 const activityPlacements=new Map(engine.practiceParticipants(state).map(person=>[person.id,person]));
 const present=currentCharacters().map(c=>{const visiting=activityPlacements.get(c.id),migrated=c.place!==place,migration=migrated?migratedCount++:0;return {...c,anchor:visiting?{x:visiting.x,y:visiting.y}:migrated?{x:19+(migration%3)*2.5,y:12.5+Math.floor(migration/3)*2}:{x:c.x,y:c.y}};});
 renderedPeople=characterSignature(present);
 director.sync({place,layouts:state.layouts,characters:present,player:state.player,dogFollowing:state.dogFollowing});
 for(const c of present){
  const pos=director.get(c.id);if(!pos)continue;actorPositions.set(c.id,pos);
  const urgent=c.id==='elias'&&!state.flags.eliasHosted||c.id==='agnes'&&!state.flags.agnesGift||c.id==='ben'&&!state.flags.benGift||c.id==='theo'&&!state.flags.metTheo;
  html+=`<button class="actor" data-person="${c.id}" aria-label="Talk to ${c.name}" style="left:${pos.x*TILE}px;top:${pos.y*TILE}px;z-index:${Math.round(pos.y*10)+11}">${portrait(c)}${urgent||c.route&&!state.literary.progress[c.route]?'<span class="talk-mark">!</span>':''}<span class="actor-name">${esc(c.name)}</span></button>`;
 }
 if(place==='lobby')html+=`<button class="actor animal bear" data-action="pet:bear" aria-label="Care for Bram the bear" style="left:447px;top:755px;z-index:151"><img src="${bearPath(0)}" alt="Sleeping Bram"></button>`;
 if(place==='lobby'||state.dogFollowing)html+=`<button id="dog" class="actor animal" data-action="${engine.walkScene(state).choices?'open:animals':'pet:dog'}" aria-label="Walk with Sorrow the dog" style="left:570px;top:665px;z-index:145">${icon('dog')}</button>`;
 html+=`<div id="player" class="actor" aria-label="You, the hotel keeper"><img src="${actorPath('keeper',state.player.direction,0,'player',state.player.direction+'-0')}" alt=""></div>`;
 $('#world').innerHTML=html;updatePlayer();updateActors(0);
}
function updatePlayer(){
 const el=$('#player');if(!el)return;
 el.style.left=state.player.x*TILE+'px';el.style.top=state.player.y*TILE+'px';el.style.zIndex=Math.round(state.player.y*10)+12;
 const frame=(keys.size||path.length)?Math.floor(walkFrame/130)%4:0;
 const url=actorPath('keeper',state.player.direction,frame,'player',state.player.direction+'-'+frame);
 setActorFrame(el,url);
}
function setActorFrame(el,url){
 const image=el.querySelector('img');if(!image||image.dataset.frame===url)return;
 if(!(image.getAttribute('src')===url&&image.complete&&image.naturalWidth>0)){
  const prepared=prepareRaster(url);if(!decodedFrames.has(prepared))return;
 }
 image.dataset.frame=url;image.src=url;
 const layout=frameLayout(url);
 if(layout){const scale=Math.min(el.clientWidth/layout.registration[0],el.clientHeight/layout.registration[1]);Object.assign(image.style,{position:'absolute',width:layout.width*scale+'px',height:layout.height*scale+'px',left:(el.clientWidth/2-layout.pivot[0]*scale)+'px',top:(el.clientHeight-2*scale-layout.pivot[1]*scale)+'px'});}
 else{image.removeAttribute('style');}
}
const preparedFrames=new Map();
const preparedTasks=new Map(),decodedFrames=new WeakSet(),failedRasters=new Map();
function prepareRaster(url){
 let image=preparedFrames.get(url);const failed=failedRasters.get(url);
 if(image&&(!failed||failed.attempts>=4||performance.now()<failed.retryAt))return image;
 const attempt=(failed?.attempts||0)+1;failedRasters.delete(url);
 image=new Image();preparedFrames.set(url,image);image.src=url;
 preparedTasks.set(url,image.decode().then(()=>{decodedFrames.add(image);failedRasters.delete(url);return true;}).catch(()=>{
  if(preparedFrames.get(url)===image)failedRasters.set(url,{attempts:attempt,retryAt:performance.now()+Math.min(8000,500*2**(attempt-1))});
  return false;
 }));
 return image;
}
function retryPreparedRasters(url){
 const pending=url?[url]:[...failedRasters.keys()];let cleared=0;
 for(const key of pending)if(failedRasters.has(key)){preparedFrames.delete(key);preparedTasks.delete(key);failedRasters.delete(key);cleared++;}
 return cleared;
}
addEventListener('online',()=>retryPreparedRasters());
let sleepTime=0;
function updateActors(dt){
 const frozen=!!(panel||arrange||paused||document.hidden);
 const view=director.update(dt,{paused:frozen,motionOff:!state.settings.motion,player:state.player,dogFollowing:state.dogFollowing});
 const visible=new Set(view.actors.map(actor=>actor.id));
 for(const el of $$('#world [data-person]'))if(!visible.has(el.dataset.person)){el.hidden=true;actorPositions.delete(el.dataset.person);}
 if($('#dog'))$('#dog').hidden=!view.dog;
 for(const actor of view.actors){
  const el=actor.kind==='dog'?$('#dog'):$(`[data-person="${actor.id}"]`);if(!el)continue;
  el.hidden=false;
  if(actor.kind==='npc')actorPositions.set(actor.id,actor);
  el.style.left=actor.x*TILE+'px';el.style.top=actor.y*TILE+'px';el.style.zIndex=Math.round(actor.y*10)+11;
  const person=characters.find(c=>c.id===actor.id),image=el.querySelector('img');
  const url=actor.kind==='dog'?(actor.moving?actorPath('dog',actor.direction,actor.frame,'items','dog'):dogIdlePath(actor.direction)):actorPath(actor.id,actor.direction,actor.frame,person?.portraitGroup||'npcs',person?.sprite||actor.id);
  if(!paused&&!document.hidden||dt===0)setActorFrame(el,url);
 }
 if(state.settings.motion&&!paused&&!document.hidden)sleepTime+=dt;
 const bear=$('.bear'),url=bearPath(Math.floor(sleepTime/.25)%16);if(bear&&(dt===0||state.settings.motion&&!paused&&!document.hidden))setActorFrame(bear,url);
}
function rerender(){renderWorld();renderHUD();if(panel)renderPanel();save();}
function apply(result,{refresh=true}={}){
 if(result.message)toast(result.message,!result.ok);
 if(result.ok){if(refresh)rerender();else{renderHUD();save();}if(result.ending)show('ending');else if(result.literaryReturn){readingRegion=result.literaryReturn;show('literary-return');}}
 return result.ok;
}
function closePanel(){releasePerson();panel=null;tab='';$('#modal-layer').hidden=true;keys.clear();previousFocus?.focus?.({preventScroll:true});renderHUD();}
let townMessage='',townSection='neighbors';
function show(type,keepTab=false){
 if(type==='town'){townMessage='';townSection='neighbors';}
 if(type==='gatherings'&&panel!=='gatherings'){houseAnswer='';houseAnswerError=false;}
 if(arrange)finishArrange();
 if(!panel)previousFocus=document.activeElement;
 panel=type;if(!keepTab)tab='';path=[];pendingInteraction=null;keys.clear();
 $('#modal-layer').hidden=false;renderPanel();$('#dialog-body').scrollTop=0;renderHUD();
 requestAnimationFrame(()=>$('#dialog .close')?.focus({preventScroll:true}));
}
function heading(title,kicker='THE MAPLEWOOD HOTEL',sub=''){
 $('#dialog').dataset.panel=panel||'';
 $('#dialog-header').innerHTML=`<div class="kicker">${kicker}</div><h2 id="dialog-title">${title}</h2>${sub?`<p class="sub">${sub}</p>`:''}<button class="close" data-action="close" aria-label="Close dialog">${img('ui-icons','close')}</button>`;
}
function tabButtons(list,current){return `<div class="tabs">${list.map(([id,label])=>`<button data-action="tab:${id}" class="${id===current?'active':''}">${label}</button>`).join('')}</div>`;}
function roomCard(r,assign=false){
 const props=engine.roomProperties(state,r.id),g=guestPool.find(g=>g.id===selectedGuest);
 const matching=g&&(r.trait===g.preference||g.preference==='writing'&&props.writing||g.preference==='warm'&&props.warmth>=4);
 const status=r.guest?`${esc(r.guest.name)} · ${r.guest.nights} night${r.guest.nights>1?'s':''}`:r.repair?'Window latch needs mending':r.dirty?'Waiting for fresh linen':'Ready for a stranger';
 return `<article class="card"><div class="number">ROOM ${r.number} ${matching&&assign?'· A GOOD FIT':''}</div>${img('furniture','bed','card-art')}<h3>${esc(r.name)}</h3><div class="room-status ${r.repair||r.dirty?'warn':'good'}">${status}</div><p>${({view:'Forest view',quiet:'Quiet corner',garden:'Garden view',affordable:'A simple, affordable room'})[r.trait]} · $${r.rate}/night<br>Comfort ${props.comfort} · Warmth ${props.warmth}${props.writing?' · Writing desk':''}</p>${assign?btn(`Offer room · $${Math.min(r.rate,g?.budget||r.rate)}`,`assign:${r.id}`,!!(r.guest||r.dirty||r.repair)):r.repair?btn('Mend · $12 + 2 timber',`repair:${r.id}`):r.dirty?btn('Prepare room · 20 min',`clean:${r.id}`):btn('Visit & arrange',`visitroom:${r.id}`,!!r.guest)}${!assign&&r.guest?'<p class="muted">Privacy, please. Visit after checkout.</p>':''}</article>`;
}
function editionOrder(d){
 return d.unlock==='travelers'&&state.flags.travelers?2:d.unlock==='bonfire'&&state.flags.bonfire?1:0;
}
function renderPanel(){
 if(!$('#toast').classList.contains('error'))$('#toast').hidden=true;
 const body=$('#dialog-body');let html='';
 if(panel==='venues'){
  heading('Around Maplewood','MAPLEWOOD','Choose a destination or open a new wing.');
  html=venueMenu();
 }else if(panel==='decor'){
  heading('Decorate · '+placeName(),'THE WORKSHOP','Buy a finish once and use it in any hotel room.');
  html=decorMenu();
 }else if(panel==='winter'){
  heading('The Travelers','WINTER',winterTitle);
  html=winterPage();
 }else if(panel==='plates'){
  heading('Illustrated journeys','THE HOTEL REGISTER','Follow three details. Leave a decision in the register.');
  html=Object.entries(outings).filter(([id,o])=>canVisit(id)).map(([id,o])=>{
   const record=state.outings?.[id];
   return '<article class="row"><img class="plate-thumb" src="'+plateArt(id)+'" alt=""><div class="row-main"><h3>'+esc(o.title)+'</h3><p>'+esc(plateBook(id))+'</p></div>'+btn(record?.choice!==undefined?'Revisit':record?'Resume':'Explore','excursion:'+id)+'</article>';
  }).join('');
 }else if(panel==='outing'||panel==='fieldnote'){
  heading(outings[trip].title,'BONFIRE',plateBook(trip));
  html=outingPage();
 }else if(panel==='bonfire'){
  heading('Bonfire','BY THE GARDEN WALL',dateText());
  html=['lobby','garden','dining','kitchen'].includes(state.place)?firePage():'<p>Return to the front desk or the garden to join the fire.</p>';
 }else if(panel==='town'){
  heading('Maplewood',state.season,'Day '+state.day+' · '+dateText()+' · '+state.season+' · '+state.weather+' · $'+state.money.toFixed(2)+' · '+(state.inventory.timber||0)+' timber');
  html=townPage();
 }else if(['book','literary','literary-return'].includes(panel)){
  const view=literaturePanel(panel,state,readingRegion);heading(esc(view.title),esc(view.kicker),esc(view.sub));html=view.html;
  const p=state.literary.progress[readingRegion];
  if(panel!=='book'&&state.place===readingRegion&&p?.work){
   if(readingRegion==='motor'&&p.choice==='consent')html+=`<div class="actions">${btn('Offer a short private conversation','scene-private',p.sceneConsent?.guestConversation===true&&p.sceneConsent.day===state.day&&p.sceneConsent.untilMinute>state.minutes||state.minutes>1400)}</div>`;
   if(readingRegion==='sanatorium')html+=`<div class="actions">${btn('Ask Elise about a short dusk visit','scene-invite')}${p.visit?.accepted?btn('Wait for the accepted visit','scene-wait',p.visit.day!==state.day||state.minutes>=p.visit.endMinute,true):''}</div>${p.visit?.accepted?`<p class="note">Agreed visit: day ${p.visit.day}, ${Math.floor(p.visit.startMinute/60)}:${String(p.visit.startMinute%60).padStart(2,'0')}–${Math.floor(p.visit.endMinute/60)}:${String(p.visit.endMinute%60).padStart(2,'0')}. Her protected hour stays empty.</p>`:''}`;
  }
 }else if(panel==='evidence'){
  const prop=routeEvidenceProps.find(p=>p.id===inspectedEvidence?.id),entry=prop&&literaryStories[prop.route].evidence[prop.index];
  if(!entry||state.place!==prop.route)return closePanel();
  heading(esc(entry.title),'A source found in the scene',esc(prop.name));
  html=`${img(prop.group,prop.sprite,'evidence-art')}<p>${esc(entry.text)}</p><div class="actions">${btn(state.literary.progress[prop.route]?.read.includes(prop.index)?'Source already noted':'Note this source',`lit-evidence:${prop.index}`,!!state.literary.progress[prop.route]?.read.includes(prop.index))}${btn('Close and keep looking','close',false,true)}</div>`;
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
  html=recipes.filter(r=>!['bonfire','travelers'].includes(r.unlock)||state.flags[r.unlock]).sort((a,b)=>editionOrder(b)-editionOrder(a)).map(r=>{
   const unlocked=!r.unlock||state.flags[r.unlock],enough=Object.entries(r.ingredients).every(([id,n])=>(state.inventory[id]||0)>=n);
   return `<article class="row">${icon(r.id)}<div class="row-main"><h3>${r.name}${unlocked?'':' · not yet learned'}</h3><p>${r.origin}</p><p>${Object.entries(r.ingredients).map(([id,n])=>`${itemDefs[id].name} ${state.inventory[id]||0}/${n}`).join(' · ')}<br>${r.portions} portions · ${r.minutes} minutes</p></div>${btn(state.place==='kitchen'?'Cook':'Go to kitchen',state.place==='kitchen'?`cook:${r.id}`:'goto:kitchen',!unlocked||state.place==='kitchen'&&!enough)}</article>`;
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
  html=stock.map(d=>`<article class="row">${icon(d.id,'row-icon')}<div class="row-main"><h3>${d.amount} ${itemDefs[d.id].name.toLowerCase()}</h3><p>${itemDefs[d.id].description} · In pantry: ${state.inventory[d.id]||0}</p></div>${btn(`Buy · $${d.price}`,`buy:${d.id}`,state.money<d.price)}</article>`).join('');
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
   html+=list.length?list.map(([id,n])=>`<article class="row">${icon(id,'row-icon')}<div class="row-main"><h3>${itemDefs[id].name} × ${n}</h3><p>${itemDefs[id].description}</p></div>${id==='photo'?btn('Display photograph','place:photo',(state.furnitureStock.photo||0)<1||isOutdoor(state.place)):''}</article>`).join(''):'<p>There is room here for things you have not discovered yet.</p>';
  }
 }else if(panel==='catalog'){
  heading('Furniture with a little history','THE MAPLEWOOD WORKSHOP','A room is made by the things you choose to keep.');
  html=`<div class="card-grid">${Object.entries(furnitureDefs).filter(([id,d])=>!d.unique&&!d.wall&&!['counter','fireplace'].includes(id)).sort((a,b)=>editionOrder(b[1])-editionOrder(a[1])).map(([id,d])=>`<article class="card">${img(d.group,d.sprite,'card-art')}<h3>${d.name}</h3><p>${d.story}</p><p>Comfort ${d.comfort||0} · Warmth ${d.warmth||0}${d.function?' · '+d.function:''}</p>${btn(d.unlock&&!state.flags[d.unlock]?(d.unlock==='travelers'?'Open Travelers':d.unlock==='bonfire'?'Join Bonfire':'Discover at the railway'):`Buy · $${d.price}`,`furniturebuy:${id}`,state.money<d.price||d.unlock&&!state.flags[d.unlock])}</article>`).join('')}</div>`;
 }else if(panel==='people'){
  heading('Lives beyond the hotel','PEOPLE & MEMORIES','Knowing someone takes more than knowing their name.');
  html=`<div class="card-grid">${characters.map(c=>`<article class="card">${portrait(c,'card-art')}<h3>${c.name}</h3><p>${c.role}<br>${(state.relationships[c.id]||0)>0?'You have shared a little time.':'There is still a story to discover.'}</p>${btn('Their story',`personstory:${c.id}`)}</article>`).join('')}</div>`;
 }else if(panel==='person'||panel==='conversation'){
  const c=characters.find(c=>c.id===selectedPerson);if(!c)return closePanel();
  heading(c.name,c.role.toUpperCase());
  const present=currentCharacters().some(p=>p.id===c.id);
  const region=allLiteraryRegions.find(r=>r.characterId===c.id),spoken=c.supporting?supportingQuote(state,c):region&&!isJourney(state.place)?returningVoice(state,region.id)||c.quote:venueLine(state,c.id)||engine.neighborVoice(state,c.id)||c.quote;
  html=`<div class="guest-layout">${portrait(c,'guest-portrait')}<div><p class="quote">${String(panel==='conversation'&&conversation?conversation:spoken).split('\n\n').map(p=>`“${esc(p)}”`).join('<br><br>')}</p><p>${c.story}</p><p class="muted">Appreciates: ${c.preference}</p></div></div>`;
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
 }else if(panel==='garden'){
  const beds=engine.gardenStatus(state);
  const wild=[['herbs','Kitchen herbs'],['berry','Wild berries']];
  heading('The kitchen garden','BEDS AND CANES','A bed only grows on a day it was watered. Miss a day and it remembers.');
  html=`<div class="garden-rows">${beds.map(bed=>{
   const name={'herb1':'Bed one','herb2':'Bed two','herb3':'Bed three',bush1:'The berry canes'}[bed.id];
   if(bed.empty){
    const crops=Object.entries(engine.gardenCrops).map(([id,def])=>btn(`${def.label} · ${def.days} days · seed ${state.inventory[def.seed]||0}`,'plant:'+bed.id+':'+id,!(state.inventory[def.seed]>0)));
    return `<article class="garden-bed"><h3>${esc(name)}</h3><p class="muted">Empty ground, turned and waiting.</p><div class="garden-actions">${crops.join('')}</div></article>`;
   }
   const def=engine.gardenCrops[bed.crop];
   const state_line=bed.ripe?'Ripe. Cut it today.':`${bed.remaining} watered day${bed.remaining===1?'':'s'} to go.${bed.kept?' Kept watered throughout.':' It has missed water, so the yield will be smaller.'}`;
   return `<article class="garden-bed"><h3>${esc(name)} · ${esc(def.label)}</h3><p>${esc(state_line)}</p><div class="garden-actions">${btn(bed.thirsty?'Water the bed · 10 min':'Watered today','water:'+bed.id,!bed.thirsty)}${btn('Harvest','harvest:'+bed.id,!bed.ripe)}</div></article>`;
  }).join('')}</div><div class="actions"><p class="note">What already grows wild here can still be picked once a day.</p>${wild.map(([id,label])=>btn(label,'pick:'+id,state.daily.gathered.includes(state.place+':'+id))).join('')}</div>`;
 }else if(panel==='animals'){
  heading('The company we keep','BRAM & SORROW','They have made a home here, too.');
  html=`<article class="row">${img('items','bear','row-icon')}<div class="row-main"><h3>Bram</h3><p>A gentle retired bear. Enjoys apples and the warmest part of the rug.</p></div>${btn(state.daily.bear?'Comfortable & fed':'Offer an apple','pet:bear',state.daily.bear||state.place!=='lobby')}</article><article class="row">${img('items','dog','row-icon')}<div class="row-main"><h3>Sorrow</h3><p>A faithful companion. Finds every walk worth taking.</p></div>${btn(state.dogFollowing?'Let him rest':'Come for a walk','pet:dog')}</article>`;
  const walk=engine.walkScene(state);
  html+=`<article class="row"><div class="row-main"><h3>${walk.title}${walk.choices?' · 15 min':' '}</h3><p>${walk.text}</p>${walk.echo?'<p>'+walk.echo+'</p>':''}${walk.choices?.map((c,i)=>btn(c,'walk-story:'+i)).join(' ')||''}</div></article>`;
 }else if(panel==='sleep'){
  heading('Let the house rest','ANOTHER DAY KEPT','Tomorrow, someone new will arrive.');
  const income=state.rooms.reduce((n,r)=>n+(r.guest?r.guest.rate:0),0);
  html=`<p class="quote">The last lamp is still on. It is all right to leave something for tomorrow.</p><div class="stats"><span>Tonight’s rooms<strong>$${income}</strong></span><span>Housekeeping & utilities<strong>$${6+(state.flags.library?2:0)}</strong></span><span>New guests welcomed<strong>${state.daily.checked}</strong></span><span>Meals shared<strong>${state.daily.served}</strong></span></div><p>Guests settle their room bills in the morning. Departing rooms will need cleaning. The dairy will leave fresh milk.</p><div class="actions">${btn('Turn in for the night','sleep')}${btn('Stay a little longer','close',false,true)}</div>`;
 }else if(panel==='morning'){
  const r=state.lastReport;heading('A new morning','THE HOUSE WAKES');
  html=`${r?.townNet?`<p>Town agreements · ${r.townNet>0?'+':'−'}$${Math.abs(r.townNet).toFixed(2)}</p>`:''}<p class="quote">Some rooms are empty again. That is how a hotel makes room for what comes next.</p>${r?`<div class="stats"><span>Room income<strong>+$${r.income}</strong></span><span>Household expenses<strong>−$${r.expenses}</strong></span></div><p>${r.departures.length?esc(r.departures.join(' and '))+' left this morning.':'Everyone staying has another day here.'}${r.assistance?' Clara arranged a $30 community advance.':''}</p>`:''}${state.inbox.some(k=>!state.readLetters.includes(k))?'<p>There is a letter waiting for you.</p>':''}<div class="actions">${btn('Open the day','close')}${btn('Read the post','open:letters',false,true)}</div>`;
 }else if(panel==='ending'){
  heading('A place to return to','A LETTER FROM THE MOUNTAINS · COMPLETE');
  html=`${img('items','photo','ending-photo')}<p class="quote">“She kept the kettle,” Elias says. “Of course she did.”</p><p>You put the photograph where the afternoon light would find it. He stands there for a moment, his suitcase at his feet. Then he asks whether there is a room.</p><p>The hotel has become a record of a journey. Its most important reward is someone coming back.</p><div class="actions">${btn('Put the kettle on','close')}${btn('There are other roads','open:atlas',false,true)}</div><p class="note">This chapter is complete. Your hotel stays open: welcome returning guests, cook, decorate, restore the library, and discover all 34 literary journeys.</p>`;
 }else if(panel==='inspect'){
  const obj=state.layouts[state.place].find(o=>o.id===selectedPerson),d=obj&&objectDef(obj.type);if(!d)return closePanel();
  heading(d.name,'AN OBJECT WITH A HISTORY');
  html=`${img(d.group,d.sprite,'ending-photo')}<p class="object-memory">${esc(obj.memory||d.story||'Some things become familiar simply by being here.').replace(/\n/g,'<br>')}</p><p>Comfort ${d.comfort||0} · Warmth ${d.warmth||0}${d.function?' · Makes room for '+d.function:''}</p><div class="actions">${btn('Move this piece',`move:${obj.id}`,obj.fixed||!furnitureDefs[obj.type])}${btn('Put in storage',`store:${obj.id}`,obj.fixed||!furnitureDefs[obj.type],true)}</div>`;
 }else if(panel==='gatherings'){
  const view=houseGatheringsPanel(state,{section:houseSection,operationId:houseOperation,recipeId:houseRecipe,answer:houseAnswer,answerError:houseAnswerError});
  houseOperation=view.operationId;houseRecipe=view.recipeId;heading(view.title,'');html=view.html;
 }else if(panel==='help'){
  heading('Keeper’s guide','');
  html=`<div class="keeper-guide"><div class="guide-motto">Make a little room for everyone.</div><div class="guide-control"><kbd>W A S D</kbd><span>Walk — or click the floor</span></div><div class="guide-control"><kbd>E</kbd><span>Talk · inspect · use</span></div><div class="guide-control"><kbd>B</kbd><span>Move furniture · make it yours</span></div><div class="guide-control"><kbd>J · I · M</kbd><span>Journal · bag · atlas</span></div><div class="guide-control"><kbd>Space</kbd><span>Pause</span></div><div class="guide-control"><kbd>Esc</kbd><span>Close · settings</span></div><div class="guide-start">${icon('key')}<span>Your first day?<br>Give Elias and Ruth a room. Make some tea.</span></div><div class="actions">${btn('Meet the guests','open:frontdesk')}${btn('Keep playing','close',false,true)}</div></div>`;
 }else if(panel==='settings'){
  heading('Settings','');
  html=`<div class="game-settings"><label class="setting-line"><span>Sound</span><input id="sound-setting" type="checkbox" ${state.settings.sound?'checked':''}></label><label class="setting-line"><span>Volume</span><input id="volume-setting" type="range" min="0" max="1" step=".05" value="${state.settings.volume}" aria-label="Sound volume"></label><label class="setting-line"><span>Ambient motion</span><input id="motion-setting" type="checkbox" ${state.settings.motion?'checked':''}></label><div class="save-actions">${btn('Save','save')}${btn('Save a copy','export')}${btn('Load a save','import',false,true)}</div><div class="save-state" role="status">${esc(saveWarning||'Your story saves automatically.')}</div><div class="settings-extras">${btn('End the day','open:sleep')}${btn('Keeper’s guide','open:help',false,true)}${btn('New story','open:newgame',false,true)}</div><div class="actions settings-back">${btn('Keep playing','close')}</div></div>`;
 }else if(panel==='newgame'){
  heading('A different beginning','KEEP THE OLD KEY');html=`<p>Starting again replaces your current hotel. Save a copy if you’d like to keep it.</p><div class="actions">${btn('Save a copy','export')}${btn('Start a new hotel','newgame')}${btn('Keep this story','close',false,true)}</div>`;
 }
 if(['bonfire','fieldnote','recipes','help','settings'].includes(panel)){
  const d=$('#dialog');
  $('#dialog-header').insertAdjacentHTML('beforeend','<button class="pad-swap" data-action="paper">'+(d.dataset.pad==='board'?'Daybook':'Clipboard')+'</button>');
 }
 body.innerHTML=html;
 // Icons inside recipe rows use the same isolated image assets as the satchel.
 $$('#dialog-body .row > img:not([class])').forEach(el=>el.className='row-icon');
}
function beginArrange(type=null,movingId=null){
 cancelInteraction();
 if(isOutdoor(state.place))return toast('Furniture belongs inside the hotel. Return home to arrange it.',true);
 if(panel)closePanel();arrange={type,movingId};path=[];keys.clear();$('#game').classList.add('arranging');$('#walk-hint').hidden=true;$('#tasks').hidden=true;renderArrangeBar();renderWorld();renderHUD();
}
function finishArrange(){arrange=null;ghost?.remove();ghost=null;$('#game').classList.remove('arranging');$('#arrange-bar').hidden=true;$('#walk-hint').hidden=false;$('#tasks').hidden=false;renderWorld();renderHUD();save();}
function renderArrangeBar(){
 $('#arrange-bar').hidden=false;
 const d=arrange.type?objectDef(arrange.type):null;
 $('#arrange-bar').innerHTML=`<div><strong>${d?d.name:'Make this room your own'}</strong><small>${d?'Click a clear spot to place. Furniture snaps to half-tiles. Esc cancels.':'Click any piece to move it. Every object is independent.'}</small></div><div class="actions" style="margin:0">${arrange.movingId?btn('Store piece','arrange-store',false,true):''}${btn('Storage','storage')}${btn('Done','arrange-done')}</div>`;
}
function worldPoint(event){
 const r=$('#world').getBoundingClientRect();
 return {x:(event.clientX-r.left)*1600/r.width/TILE,y:(event.clientY-r.top)*1000/r.height/TILE};
}
function approach(x,y,callback){
 const place=state.place,complete=()=>{if(state.place!==place||Math.hypot(state.player.x-x,state.player.y-y)>=3.4){releasePerson();return;}callback();};
 if(Math.hypot(state.player.x-x,state.player.y-y)<3.3){complete();return;}
 const route=findInteractionPath(state.place,state.layouts,state.player,{x,y});
 if(route){path=route;pendingInteraction=complete;return;}
 releasePerson();toast('Walk a little closer. There may be furniture in the way.');
}
function objectInteract(id){
 releasePerson();
 const obj=state.layouts[state.place].find(o=>o.id===id);if(!obj)return;
 if(arrange){if(obj.fixed||!furnitureDefs[obj.type])return toast('That belongs to the building. Other pieces can move.',true);arrange.type=obj.type;arrange.movingId=id;renderArrangeBar();renderWorld();return;}
 const d=objectDef(obj.type);
 const point=obj.approach||{x:obj.x+d.w/2,y:obj.y+.3};
 approach(point.x,point.y,()=>{
  const a=obj.action;
  if(a==='rooms'&&Number.isInteger(obj.room)){const room=state.rooms[obj.room];if(room?.guest){show('rooms');toast('Please give the guest their privacy.');}else apply(engine.setPlace(state,'room'+obj.room));return;}
  if(a==='sleeping-bear'){apply(engine.pet(state,'bear'));return;}
  if(a==='literary'||a==='literary-work'){readingRegion=state.place;show('literary');return;}
  if(a==='literary-evidence'){const prop=routeEvidenceProps.find(p=>p.id===obj.id);if(!prop)return;readingRegion=prop.route;if(!state.literary.progress[prop.route])engine.beginLiteraryChapter(state,prop.route);inspectedEvidence=prop;show('evidence');return;}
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
  const d=objectDef(o.type),point=o.approach||{x:o.x+d.w/2,y:o.y+.3};candidates.push({dist:Math.hypot(p.x-point.x,p.y-point.y),name:d.name,fn:()=>objectInteract(o.id)});
 }
 if(state.place==='lobby'){candidates.push({dist:Math.hypot(p.x-9,p.y-15.1),name:'Bram',fn:()=>apply(engine.pet(state,'bear'))});}
 candidates.sort((a,b)=>a.dist-b.dist);return candidates[0]?.dist<3.4?candidates[0]:null;
}
$('#world').addEventListener('click',event=>{
 if(!startupReady||panel)return;
 if(arrange?.type){
  const p=worldPoint(event),result=engine.placeFurniture(state,arrange.type,p.x-objectDef(arrange.type).w/2,p.y,arrange.movingId);
  if(apply(result)){arrange={type:null,movingId:null};ghost=null;renderArrangeBar();renderWorld();}return;
 }
 const obj=event.target.closest('[data-object]'),person=event.target.closest('[data-person]');
 if(obj){objectInteract(obj.dataset.object);return;}
 if(person){releasePerson();const id=person.dataset.person,pos=actorPositions.get(id);if(!pos)return;director.reserve(id);reservedPerson=id;approach(pos.x,pos.y,()=>openPerson(id));return;}
 if(event.target.closest('[data-action]'))return;
 const p=worldPoint(event);
 if(arrange){if(!arrange.type)return toast('Select a piece of furniture first, or open Storage.');const result=engine.placeFurniture(state,arrange.type,p.x-objectDef(arrange.type).w/2,p.y,arrange.movingId);if(apply(result)){arrange={type:null,movingId:null};ghost=null;renderArrangeBar();renderWorld();}return;}
 releasePerson();path=findPath(state.place,state.layouts,state.player,p);pendingInteraction=null;
 if(!path.length)toast('Choose a clear patch of floor.');
});
$('#world').addEventListener('pointermove',event=>{
 if(!startupReady||!arrange?.type)return;
 const p=worldPoint(event),d=objectDef(arrange.type),x=Math.round((p.x-d.w/2)*2)/2,y=Math.round(p.y*2)/2;
 if(!ghost){ghost=document.createElement('img');ghost.className='object placement-ghost';ghost.src=assetPath(d.group,d.sprite);$('#world').append(ghost);}
 ghost.style.left=x*TILE+'px';ghost.style.top=(y-d.h)*TILE+'px';ghost.style.width=d.w*TILE+'px';ghost.style.height=d.h*TILE+'px';
 ghost.classList.toggle('valid',engine.canPlace(state,state.place,arrange.type,x,y,arrange.movingId).ok);ghost.classList.toggle('invalid',!engine.canPlace(state,state.place,arrange.type,x,y,arrange.movingId).ok);
});
function navigate(dest){
 if(['lobby','kitchen','dining','garden','lounge','conservatory','quay','bookshop'].includes(dest)){
  if(dest==='lobby'&&state.place==='lobby'){show('frontdesk');return;}
  const r=engine.setPlace(state,dest);if(!r.ok)return toast(r.message,true);if(panel)closePanel();if(arrange)finishArrange();rerender();
  if(dest==='kitchen')toast('Mabel’s range is ready. Click the stove or open the cookbook in your satchel.');
 }else show(dest);
}
function openPerson(id){
 if(!currentCharacters().some(c=>c.id===id)||!director.get(id)){releasePerson();toast('They have gone on with their day.');return;}
 releasePerson();director.reserve(id);reservedPerson=id;
 const c=characters.find(c=>c.id===id);
 if(c?.route&&!c.supporting&&state.place===c.route){readingRegion=c.route;show('literary');return;}
 selectedPerson=id;conversation='';show('person');
}
document.addEventListener('click',async event=>{
 if(!startupReady)return;
 const el=event.target.closest('[data-action]');if(!el||el.disabled)return;
 if(!opened&&!panel){
  if(el.dataset.action==='opening-winter'){firePoster(true,true);return;}
  if(el.dataset.action==='winter-enter'){winterAction(state,'start');state.flags.travelers=true;beginStory();winterView='desk';show('winter');return;}
  if(el.dataset.action==='opening-fire'){firePoster(true);return;}
  if(el.dataset.action==='fire-back'){firePoster(false);return;}
  if(el.dataset.action==='fire-enter'){state.flags.bonfire=true;beginStory();fireBook='';show('bonfire');return;}
  const idle=el.dataset.action;
  if(idle==='opening-begin'){beginStory();return;}
  if(idle==='opening-new'){show('newgame');return;}
  if(idle==='opening-settings'){show('settings');return;}
  if(idle==='opening-guide'){show('help');return;}
  return;
 }
 const [action,arg,arg2]=el.dataset.action.split(':');
 if(action==='finish'){apply(applyFinish(state,arg,arg2));}
 else if(action==='wing'){apply(openWing(state,arg));}
 else if(action==='winter'){
  const i=Number(arg2),w=state.winter;
  if(arg==='match'){
   wrongPair=!pairLeaves(state,leaf,i);
   if(!wrongPair){winterView='pairs';save();}
  }else if(['host','inspect','choose','end'].includes(arg)){
   const changed=arg==='inspect'&&leaf!==w.chapters.length-1?false:winterAction(state,arg,i);
   if(!changed&&!(arg==='inspect'&&w.chapters[leaf]?.seen.includes(i)))return;
   if(arg==='host')leaf=w.chapters.length-1;
   if(changed)engine.advance(state,{host:20,inspect:5,choose:15,end:45}[arg]);
   winterView=arg==='end'?'bind':arg==='inspect'?'note':'read';
   clue=i;rerender();
  }else{
   if(arg2!==undefined)leaf=i;
   winterView=arg;wrongPair=false;
  }
  show('winter');
 }else if(action==='paper'){
  const d=$('#dialog');d.dataset.pad=d.dataset.pad==='board'?'book':'board';
  el.textContent=d.dataset.pad==='board'?'Daybook':'Clipboard';
 }else if(action==='excursion'){
  if(canVisit(arg)){trip=arg;show('outing');}
 }else if(action==='field'){
  note=arg;
  if(arg!=='intro'&&arg!=='decision'&&outingAction(state,trip,'inspect',Number(arg)))engine.advance(state,5);
  show('fieldnote');save();
 }else if(action==='field-end'){
  if(outingAction(state,trip,'choose',Number(arg))){engine.advance(state,15);rerender();}
 }else if(action==='fire-go'){
   navigate(arg);show('bonfire');
 }else if(action==='fire-visit'||action==='fire-end'){
   const visit=action==='fire-visit';
   if(visit?holdVisit(state,fireBook,Number(arg),Number($('#visit-room')?.value)):finishFire(state,Number(arg))){
    engine.advance(state,visit?45:60);rerender();$('#dialog-body').scrollTop=0;
   }
 }else if(action==='fire-book'){fireBook=arg;show('bonfire');$('#dialog-body').scrollTop=0;}
 else if(action==='fire-read'||action==='fire-choose'){
  if(fireAction(state,fireBook,action.slice(5),Number(arg))){
   engine.advance(state,action==='fire-read'?5:15);rerender();$('#dialog-body').scrollTop=$('#dialog-body').scrollHeight;
  }
 }else if(action==='town-focus'){
  townFocus=el.dataset.focus;townMessage='';if(el.dataset.focus.startsWith('local:'))townSection='neighbors';renderPanel();
 }else if(action==='town-tab'){
  townSection=el.dataset.townTab;townFocus='';townMessage='';renderPanel();
 }else if(action==='town-choice'){
  const result=engine.visitTown(state,el.dataset.townId,el.dataset.choice);
  townMessage=result.message;
  if(result.ok){
   const next=engine.townOptions(state).find(c=>c.id.slice(c.id.indexOf(':'))===el.dataset.townId.slice(el.dataset.townId.indexOf(':')));
   if(next){
    townFocus=next.id;
    if(/^(promise|followup):/.test(next.id))townSection='promises';
   }
   rerender();
  }else renderPanel();
 }else if(action==='plant')apply(engine.plantCrop(state,arg,arg2));
 else if(action==='water')apply(engine.waterBed(state,arg));
 else if(action==='harvest')apply(engine.harvestBed(state,arg));
 else if(action==='pick')apply(engine.gather(state,arg));
 else if(action==='festival'){
  const result=engine.runFestival(state,el.dataset.festival);
  townMessage=result.message;
  if(result.ok)rerender();else renderPanel();
 }else if(action==='lit-book'){readingRegion=arg;show('book');}
 else if(action==='scene-private')apply(engine.requestPrivateConversation(state));
 else if(action==='scene-invite')apply(engine.arrangeQuietVisit(state));
 else if(action==='scene-wait')apply(engine.waitForQuietVisit(state));
 else if(action==='lit-open'){readingRegion=arg;show('literary');}
 else if(action==='lit-study')apply(engine.studyLiteraryRoute(state,arg));
 else if(action==='lit-begin')apply(engine.beginLiteraryChapter(state,arg));
 else if(action==='lit-evidence'){if(panel!=='evidence'||!inspectedEvidence||inspectedEvidence.route!==readingRegion||inspectedEvidence.index!==Number(arg))return;apply(engine.readLiteraryEvidence(state,readingRegion,Number(arg),inspectedEvidence.id));}
 else if(action==='source-visit'){const prop=routeEvidenceProps.find(p=>p.route===readingRegion&&p.index===Number(arg));if(prop){closePanel();objectInteract(prop.id);}}
 else if(action==='lit-submit')apply(engine.solveLiteraryWork(state,readingRegion,workPayload(readingRegion,$('#dialog-body'))));
 else if(action==='lit-choice')apply(engine.chooseLiteraryEnding(state,readingRegion,arg));
 else if(action==='lit-practice')apply(engine.activateLiteraryPractice(state,arg));
 else if(action==='lit-evening'){houseSection='plan';show('gatherings');}
 else if(action==='house-tab'){houseSection=arg;houseAnswer='';renderPanel();}
 else if(action==='house-go'){const result=engine.setPlace(state,arg);houseAnswer=result.message;houseAnswerError=!result.ok;apply(result);}
 else if(action==='house-invite'){const result=engine.invitePracticeGuest(state,arg.replace('~',':'),arg2);houseAnswer=result.message;houseAnswerError=!result.ok;if(!apply(result))renderPanel();}
 else if(action==='house-wait'){const result=engine.waitForPracticeWindow(state,arg.replace('~',':'));houseAnswer=result.message;houseAnswerError=!result.ok;if(!apply(result))renderPanel();}
 else if(action==='house-start'){const result=engine.startPracticeActivity(state,arg.replace('~',':'),{recipeId:$('#house-recipe')?.value||houseRecipe});houseAnswer=result.message;houseAnswerError=!result.ok;if(!apply(result))renderPanel();}
 else if(action==='house-stay'){const result=engine.stayUntilPracticeEnds(state);houseAnswer=result.message;houseAnswerError=!result.ok;if(!apply(result))renderPanel();}
 else if(action==='house-finish'){const result=engine.finishPracticeActivity(state);houseAnswer=result.message;houseAnswerError=!result.ok;if(!apply(result))renderPanel();}
 else if(action==='house-quiet'){
  const minutes=value=>{const [hours,minutes]=String(value||'').split(':').map(Number);return hours*60+minutes;};
  const result=engine.setGuestQuietHours(state,$('#house-quiet-guest')?.value,minutes($('#house-quiet-start')?.value),minutes($('#house-quiet-end')?.value));houseAnswer=result.message;houseAnswerError=!result.ok;if(!apply(result))renderPanel();
 }
 else if(action==='lit-home'){show('atlas');tab='home';renderPanel();}
 else if(action==='lit-fragment'){const message=alterDraft(readingRegion,'fragment',Number(arg));if(message)toast(message);renderPanel();}
 else if(action==='lit-order'){alterDraft(readingRegion,arg,Number(arg2));renderPanel();}
 else if(action==='lit-bridge')apply(engine.repairBridge(state));
 else if(action==='close')closePanel();
 else if(action==='open'){if(arg==='winter')winterView='desk';show(arg);}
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
  const local=venueLine(state,arg,Number(arg2));const res=engine.talk(state,arg,Number(arg2));conversation=res.ok&&local?local:res.message;if(res.ok){selectedPerson=arg;panel='conversation';rerender();if(state.chapterComplete)show('ending');}
 }
 else if(action==='letter'){letterId=arg;if(!state.readLetters.includes(arg))state.readLetters.push(arg);save();show('letter');}
 else if(action==='walk-story')apply(engine.chooseWalk(state,Number(arg)));
 else if(action==='pet'){apply(engine.pet(state,arg));if(arg==='dog'&&state.dogFollowing&&engine.walkScene(state).choices)show('animals');}
 else if(action==='travel'){const r=engine.travel(state,arg);if(apply(r)){closePanel();renderWorld();}}
 else if(action==='return'){const r=engine.returnHome(state);if(apply(r)){if(panel)closePanel();renderWorld();}}
 else if(action==='platform')apply(engine.repairPlatform(state));
 else if(action==='coat')apply(engine.buyCoat(state));
 else if(action==='library'){
  if(state.flags.library){const r=engine.setPlace(state,'library');if(apply(r))closePanel();}
  else apply(engine.renovate(state));
 }
 else if(action==='arrange')beginArrange();
 else if(action==='quickfurnish'){if(state.furnitureStock[arg]>0)beginArrange(arg);else{show('catalog');toast('Choose a piece for your hotel.');}}
 else if(action==='place')beginArrange(arg);
 else if(action==='move'){const obj=state.layouts[state.place].find(o=>o.id===arg);if(obj)beginArrange(obj.type,obj.id);}
 else if(action==='store'){if(apply(engine.storeFurniture(state,arg)))show('inventory');}
 else if(action==='arrange-store'){if(arrange.movingId&&apply(engine.storeFurniture(state,arrange.movingId))){arrange={type:null,movingId:null};renderArrangeBar();}}
 else if(action==='storage'){finishArrange();show('inventory');tab='furniture';renderPanel();}
 else if(action==='arrange-done')finishArrange();
 else if(action==='pause'){paused=!paused;keys.clear();renderHUD();toast(paused?'A moment to breathe. Time is paused.':'The day goes on.');}
 else if(action==='sleep'){engine.nextDay(state);rerender();show('morning');}
 else if(action==='save'){let saved=save();if(saved&&window.desktopHotel)saved=(await nativeSavePending)?.ok===true;toast(saved?'Your hotel is saved.':saveWarning,!saved);}
 else if(action==='export')exportSave();
 else if(action==='import')$('#import-file').click();
 else if(action==='sound'){toggleSound();renderHUD();}
 else if(action==='newgame'){nativeSaveBlocked=false;director.reset();state=engine.newGame();saveWarning='';paused=false;closePanel();if(!opened)beginStory();rerender();toast('The key is under the flowerpot. Welcome home.');}
 else if(action==='interact')nearestInteraction()?.fn();
});
document.addEventListener('change',event=>{
 if(!startupReady)return;
 if(event.target.id==='house-operation'){houseOperation=event.target.value;houseRecipe='';houseAnswer='';renderPanel();}
 if(event.target.id==='house-recipe'){houseRecipe=event.target.value;renderPanel();}
 if(event.target.id==='delegate'){state.travel.delegated=event.target.checked;save();renderPanel();}
 if(event.target.id==='motion-setting'){state.settings.motion=event.target.checked;renderHUD();save();}
 if(event.target.id==='sound-setting'){if(event.target.checked!==state.settings.sound)toggleSound();renderHUD();}
 if(event.target.id==='volume-setting'){state.settings.volume=Number(event.target.value);if(audioMaster)audioMaster.gain.setTargetAtTime(state.settings.volume*.12,audioContext.currentTime,.1);save();}
});
function exportSave(){const blob=new Blob([engine.encodeSave(state)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`maplewood-day-${state.day}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);toast('A copy of your story has been exported.');}
$('#import-file').addEventListener('change',async event=>{
 if(!startupReady){event.target.value='';return;}
 const file=event.target.files[0];if(!file)return;
 try{if(file.size>3_000_000)throw new Error('File too large');const imported=engine.decodeSave(await file.text());nativeSaveBlocked=false;director.reset();state=imported;saveWarning='';paused=false;if(panel)closePanel();rerender();toast('Your story is safely home again.');}
 catch{toast('This file could not be read as a hotel save. Your current story is safe.',true);}finally{event.target.value='';}
});
const keyDirections={w:'north',ArrowUp:'north',s:'south',ArrowDown:'south',a:'west',ArrowLeft:'west',d:'east',ArrowRight:'east'};
document.addEventListener('keydown',event=>{
 if(startupReady&&!opened&&!panel){
  if(event.key==='Escape'){firePoster(false);return;}
  if(event.key==='Enter'&&!event.target.closest('#winter-menu,[data-action="opening-winter"],#fire-menu,[data-action="opening-fire"],[data-action="opening-guide"],[data-action="opening-settings"]')){event.preventDefault();beginStory();}
  return;
 }
 if(!startupReady){
  if(event.target.id==='startup-retry'&&['Enter',' '].includes(event.key))return;
  event.preventDefault();if(event.key==='Tab')$('#startup-retry')?.focus({preventScroll:true});return;
 }
 const key=event.key.length===1?event.key.toLowerCase():event.key;
 if(event.key==='Tab'&&panel){const focusable=$$('#dialog button:not(:disabled),#dialog input,#dialog select');if(!focusable.length)return;const first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}return;}
 if(event.key==='Escape'){event.preventDefault();if(panel)closePanel();else if(arrange){if(arrange.type){arrange={type:null,movingId:null};ghost?.remove();ghost=null;renderArrangeBar();renderWorld();}else finishArrange();}else show('settings');return;}
 if(panel||event.target.matches('input,select,textarea'))return;
 if(keyDirections[key]){event.preventDefault();if(!arrange&&!paused){releasePerson();keys.add(keyDirections[key]);path=[];pendingInteraction=null;}return;}
 if(event.repeat)return;
 if(key==='e'){event.preventDefault();nearestInteraction()?.fn();}
 else if(key===' '){event.preventDefault();paused=!paused;keys.clear();renderHUD();}
 else if(key==='j')show('journal');else if(key==='i')show('inventory');else if(key==='m')show('atlas');else if(key==='b')arrange?finishArrange():beginArrange();else if(key==='?')show('help');
 else if(/^[1-8]$/.test(key))show(['rooms','recipes','inventory','inventory','inventory','serve','letters','inventory'][Number(key)-1]);
});
document.addEventListener('keyup',event=>keys.delete(keyDirections[event.key.length===1?event.key.toLowerCase():event.key]));
addEventListener('blur',()=>{if(!startupReady)return;cancelInteraction();save();});document.addEventListener('visibilitychange',()=>{if(startupReady&&document.hidden){cancelInteraction();save();}});
for(const el of $$('#touch-controls [data-dir]')){el.addEventListener('pointerdown',e=>{e.preventDefault();if(!startupReady)return;if(!panel&&!paused&&!arrange){cancelInteraction();keys.add(el.dataset.dir);}el.setPointerCapture(e.pointerId);});el.addEventListener('pointerup',()=>keys.delete(el.dataset.dir));el.addEventListener('pointercancel',cancelInteraction);}
$('#modal-layer').addEventListener('click',event=>{if(startupReady&&event.target.id==='modal-layer')closePanel();});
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
 const dt=Math.max(0,Math.min((now-lastFrame)/1000,.05));lastFrame=now;
 if(!startupReady||!opened){$('#context-hint').hidden=true;requestAnimationFrame(frame);return;}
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
  if(clockAccumulator>=1){const beforePlace=state.place,beforeDay=state.day;engine.advance(state,clockAccumulator*.7);clockAccumulator=0;renderTime();if(beforePlace!==state.place){renderWorld();renderHUD();}else if(characterSignature()!==renderedPeople)renderWorld();if((engine.practiceActivityStatus(state)?.id||'')!==renderedGathering){renderWorld();renderHUD();save();}if(state.day!==beforeDay){rerender();show('morning');}}
  if(autosaveAccumulator>15){autosaveAccumulator=0;save();}
  updatePlayer();
  const nearest=nearestInteraction();$('#context-hint').hidden=!nearest;if(nearest)$('#context-hint').innerHTML=`<span class="keycap">E</span>${esc(nearest.name)}`;
 }else $('#context-hint').hidden=true;
 updateActors(dt);requestAnimationFrame(frame);
}
const manifestPromise=fetch('/assets/manifest.json').then(r=>r.json());// started before the scene rasters, or a slow link decodes 100 images first
renderWorld();renderHUD();requestAnimationFrame(frame);
// The title screen. The house is already built behind it; the player walks in
// when they say so, not when the last raster decodes.
function showOpening(){
 if(opened)return;
 const screen=$('#opening');if(!screen)return;
 screen.hidden=false;
 // While the title is up the hotel underneath is not a place yet. Hiding it keeps
 // Tab from wandering into hearth and furniture buttons behind the plate.
 document.body.classList.add('opening-open');
 if(!screen.dataset.trap){
  screen.dataset.trap='1';
  screen.addEventListener('keydown',event=>{
   if(event.key!=='Tab')return;
   const list=[...screen.querySelectorAll('button')].filter(b=>!b.hidden&&b.offsetParent!==null);
   if(!list.length)return;
   const at=list.indexOf(document.activeElement);
   if(event.shiftKey&&at<=0){event.preventDefault();list[list.length-1].focus({preventScroll:true});}
   else if(!event.shiftKey&&(at===-1||at===list.length-1)){event.preventDefault();list[0].focus({preventScroll:true});}
  });
 }
 const again=$('#opening-continue');if(again)again.hidden=!savedStory;
 requestAnimationFrame(()=>{
  const buttons=[...screen.querySelectorAll('button')].filter(b=>!b.hidden&&b.offsetParent!==null);
  const first=buttons.find(b=>b.id==='opening-continue')||buttons.find(b=>b.dataset.action==='opening-begin')||buttons[0];
  if(first)first.focus({preventScroll:true});
 });
}
function beginStory(){
 const screen=$('#opening');if(screen)screen.hidden=true;
 document.body.classList.remove('opening-open');
 opened=true;path=[];pendingInteraction=null;keys.clear();
 rerender();
}
// Preload all playable rasters. No concept images are loaded by the renderer.
let artCacheReady=false;
let preloadRunning=false;
async function preload(){
 if(preloadRunning)return;preloadRunning=true;let ready=false;
 const retry=$('#startup-retry');if(retry)retry.disabled=true;
 $('#loading h2').textContent='A Hotel for Strangers';
 $('#loading p').textContent='Opening the guest book…';
 let loadTotal=0,loadDone=0;
 const paintLoad=()=>{
  const pct=loadTotal?Math.min(100,Math.round(loadDone/loadTotal*100)):0;
  const bar=$('#loading .loading-track i');if(bar)bar.style.width=pct+'%';
  const count=$('#loading-count');if(count)count.textContent=loadTotal?`${pct}%`:'Warming the house';
 };
 const tick=()=>{loadDone++;paintLoad();};
 paintLoad();
 try{
  const manifest=await manifestPromise;
  await Promise.all([document.fonts.load('400 21px WildfireHand'),document.fonts.load('700 22px WildfireHand')]);await document.fonts.ready;
  // Keep unchanged raster bytes in session-local URLs. Hidden CSS backgrounds
  // otherwise revalidate when first shown, leaving a transient invisible menu.
  const interfaceList=[['arrival','town-map'],['arrival','daybook'],['arrival','clipboard'],...['slot','paper','button','status','darkslot','event','notice'].map(id=>['ui-kit',id]),...['checkbox-off','checkbox-on','range-track','range-thumb','close'].map(id=>['ui-icons',id])];
  const groundList=manifest.filter(m=>/^assets\/v3\/ground-(v4|details-v4|shores-v4)\//.test(m.path)||m.path==='assets/v3/outdoors/arch.png'||m.path.startsWith('assets/v3/garden-season/'));
  const visibleIds=new Set(['keeper','bear',...director.snapshot().actors.map(a=>a.id)]);
  const criticalList=[assetPath('arrival','daybook'),assetPath('arrival','clipboard'),...['slot','paper','button','status','darkslot','event','notice'].map(id=>assetPath('ui-kit',id)),...['checkbox-off','checkbox-on','range-track','range-thumb','close'].map(id=>assetPath('ui-icons',id)),...manifest.filter(m=>m.path.startsWith('assets/v3/actors/')&&visibleIds.has(m.path.split('/')[3])).map(m=>'/'+m.path)];
  loadTotal=interfaceList.length+groundList.length+criticalList.length;loadDone=0;paintLoad();
  await Promise.all(interfaceList.map(async([group,id])=>{
   try{
    const source=assetPath(group,id);if(interfaceRasters.has(source))return;
    const response=await fetch(source);if(!response.ok)throw new Error('Missing interface art');
    const url=URL.createObjectURL(await response.blob());prepareRaster(url);
    if(!await preparedTasks.get(url)){retryPreparedRasters(url);URL.revokeObjectURL(url);throw new Error('Invalid interface art');}
    interfaceRasters.set(source,url);document.documentElement.style.setProperty(`--art-${group}-${id}`,`url("${url}")`);
   }finally{tick();}
  }));
  $('#loading p').textContent='Finding the road home…';
  const terrainResults=await Promise.allSettled(groundList.map(async m=>{
   try{
    const source='/'+m.path;if(interfaceRasters.has(source))return;
    const response=await fetch(source);if(!response.ok)throw new Error('Missing ground art');
    const url=URL.createObjectURL(await response.blob());prepareRaster(url);
    if(!await preparedTasks.get(url)){retryPreparedRasters(url);URL.revokeObjectURL(url);throw new Error('Invalid ground art');}
    interfaceRasters.set(source,url);
   }finally{tick();}
  }));
  if(terrainResults.some(r=>r.status==='rejected'))throw new Error('Ground art is not ready');
  renderWorld();
  $('#loading p').textContent='Lighting the windows…';
  for(const url of criticalList)prepareRaster(url);
  await Promise.all(criticalList.map(async url=>{await preparedTasks.get(url);tick();}));
  await Promise.all([...new Set([...document.images].map(image=>image.src))].map(src=>new Promise(resolve=>{const image=new Image();image.onload=resolve;image.onerror=resolve;image.src=src;})));
  ready=true;
  if('serviceWorker'in navigator&&!window.desktopHotel){
   if(!navigator.onLine){const cache=await caches.open('hotel-strangers-v9');artCacheReady=(await Promise.all(manifest.map(m=>cache.match('/'+m.path)))).every(Boolean);}
   else{await navigator.serviceWorker.register('/sw.js');navigator.serviceWorker.ready.then(async()=>{const cache=await caches.open('hotel-strangers-v9');for(let i=0;i<manifest.length;i+=16)await Promise.all(manifest.slice(i,i+16).map(m=>cache.add('/'+m.path)));await cache.addAll(['/assets/ui/wood.png','/assets/ui/paper.png','/assets/manifest.json']);artCacheReady=true;}).catch(()=>{});}
  }else if(window.desktopHotel)artCacheReady=true;
 }catch{
  if(!ready){
   $('#loading h2').textContent='The ink needs a moment.';
   $('#loading p').textContent='Some artwork could not load. Shall we try again?';
   const count=$('#loading-count');if(count)count.textContent='';
   let button=$('#startup-retry');if(!button){button=document.createElement('button');button.id='startup-retry';button.textContent='Try again';button.addEventListener('click',()=>preload());($('#loading .loading-plate')||$('#loading')).append(button);}button.disabled=false;
  }
 }
 finally{preloadRunning=false;startupReady=ready;$('#loading').hidden=ready;if(ready)showOpening();if(ready&&saveWarning)toast(saveWarning,true);}
}
preload();
// Read-only diagnostic snapshot for QA and accessible inspection.
Object.defineProperty(window,'hotel',{value:Object.freeze({snapshot:()=>engine.clone(state),actors:()=>director.snapshot(),get camera(){return {...camera};},get artCacheReady(){return artCacheReady;},get mode(){return {panel,paused,arrange:arrange?{...arrange}:null};}})});
let townFocus='';
function townPage(){
 const all=engine.townOptions(state);
 const calendar=engine.festivalStatus(state);
 const groups=[['neighbors','Neighbors'],['promises','Promises'],['projects','Hotel projects'],['calendar','Calendar']];
 const group=id=>id.startsWith('hotel:')?'projects':/^(local|round):/.test(id)?'neighbors':'promises';
 const cards=all.filter(c=>group(c.id)===townSection);
 const current=cards.find(c=>c.id===townFocus)||cards[0];
 const tabs=groups.map(([key,title])=>`<button data-action="town-tab" data-town-tab="${key}" class="${townSection===key?'active':''}">${title} · ${key==='calendar'?calendar.upcoming.length:all.filter(c=>group(c.id)===key).length}</button>`).join('');
 const shortTitle=c=>{
  const [type,who,season]=c.id.split(':');
  if(type==='round')return 'Bookshop round';
  if(type==='hotel')return {'repair-contract':'Maintenance',housekeeping:'Housekeeping','book-exchange':'Book exchange',yearbook:'Yearbook'}[who]||c.title;
  return type==='local'?c.title.split(' · ')[0]:c.title.split(' ')[0]+' · '+season;
 };
 const places=cards.map(c=>`<button class="small-button" data-action="town-focus" data-focus="${esc(c.id)}" aria-pressed="${c===current}">${esc(shortTitle(c))}</button>`).join('');
 const detail=current?`<h3>${esc(current.title)}</h3><p>${esc(current.text)}</p>${current.choices.map(c=>`<button class="small-button" data-action="town-choice" data-town-id="${esc(current.id)}" data-choice="${esc(c.id)}" ${c.disabled?'disabled':''}>${esc(c.label)}</button>${c.disabled&&c.reason?`<p>${esc(c.reason)}</p>`:''}`).join('')}`:'';
 // The map is the panel itself, painted underneath the lettering. Nothing is
 // placed inside a frame: the four neighbours are written on the buildings they
 // work in and those words are the controls.
 const localCard=id=>all.find(c=>c.id.startsWith('local:'+id+':'));
 const pins=[['arthur','Arthur Bell',15,36],['june','June Alder',84,19],['theo','Theo Chen',46,36],['nora','Nora Das',73,34]]
  .map(([id,label,x,y])=>{const card=localCard(id);
   if(!card)return '';
   return `<button class="town-pin" data-action="town-focus" data-focus="${esc(card.id)}" style="left:${x}%;top:${y}%" aria-pressed="${townSection==='neighbors'&&card===current}">${esc(label)}</button>`;
  }).join('');
 const banner=`<div class="town-pins">${pins}</div>`;
 if(townSection==='calendar'){
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const today=calendar.today?festivalCard(calendar.today):`<article class="festival-card"><p class="muted">No gathering falls today. The town keeps six in the year, and none of them are on a clock.</p></article>`;
  const soon=calendar.upcoming.map(row=>`<li><strong>${esc(row.name)}</strong> · ${months[row.month-1]} ${row.date} · ${row.inDays===0?'today':`in ${row.inDays} day${row.inDays===1?'':'s'}`} · ${esc(row.place)}${row.ran?' · already kept this year':''}</li>`).join('');
  return banner+`<div class="town-sheet"><div class="tabs">${tabs}</div>${townMessage?`<p role="status" class="town-reply">${esc(townMessage)}</p>`:''}${today}<h3 class="calendar-heading">The year ahead</h3><ul class="festival-list">${soon}</ul></div>`;
 }
 return banner+`<div class="town-sheet"><div class="tabs">${tabs}</div>${townMessage?`<p role="status" class="town-reply">${esc(townMessage)}</p>`:''}`+(current?`<div class="town-layout"><nav>${places}</nav><section>${detail}</section></div>`:`<p>${townSection==='neighbors'?'You have made the rounds this season. Check your promises for return visits.':'No promises waiting. Visit a neighbor on Main Street.'}</p>`)+`</div>`;
}
function festivalCard(today){
 const f=engine.festivalInfo?engine.festivalInfo(today.id):null;
 const body=f?`<p class="kicker">${esc(f.kicker)}</p><h3>${esc(f.name)}</h3><p>${esc(f.text)}</p><p class="festival-work">${esc(f.work.label)}${f.work.money?` · $${f.work.money}`:''}${f.needs.portions?` · ${f.needs.portions} cooked portions`:''}</p>`:`<h3>${esc(today.name)}</h3>`;
 const action=today.ran?`<p class="muted">This gathering has already been kept this year. It comes round again next year.</p>`:`<button class="small-button" data-action="festival" data-festival="${esc(today.id)}">Keep ${esc(today.name.toLowerCase())}</button>`;
 return `<article class="festival-card">${body}${action}</article>`;
}
import {fireAction,tales} from './bonfire.mjs';
import {returns,ready,busy,vacant,holdVisit,finishFire} from './bonfire.mjs';
import {finale} from './bonfire-finale.mjs';
let fireBook='';
function firePage(){
 const t=tales.find(t=>t.id===fireBook);
 const back=btn('All seven stories','fire-book:');
 const go=place=>btn('Go to '+({lobby:'the front desk',garden:'the garden',dining:'the dining hall',kitchen:'the kitchen'}[place]),'fire-go:'+place);
 if(fireBook==='end'&&ready(state)){
  const f=finale(state),end=state.fireEnd;
  return back+(end?outcome(f.options[end.choice],end.day):
   '<p>'+esc(f.intro)+'</p>'+(state.place==='garden'?'<p>One hour by the fire</p>'+f.options.map((o,i)=>btn(esc(o.label),'fire-end:'+i)).join(' '):go('garden')));
 }
 if(!t)return (['garden','lobby'].includes(state.place)?btn('One Hundred Years of Solitude · Orchard','excursion:solitude')+' '+btn('2001 · Radio Hill','excursion:odyssey')+' '+btn('All illustrated journeys','open:plates'):go('garden'))+'<p>Three traces, one decision, a letter tomorrow.<br>Host one return visit a day. Visits: '+tales.filter(b=>state.fire?.[b.id]?.visit).length+' / 7</p>'+
 (ready(state)?btn('The Eighth Chair','fire-book:end'):'')+tales.map(b=>{
 const r=state.fire?.[b.id];
 const label=r?.visit?(state.day>r.visit?'Afterword':'Tomorrow'):r?.day?(state.day>r.day?'Return visit':'Tomorrow'):r?'Resume':'Read';
 return `<article class="row"><div class="row-main"><h3>${esc(b.title)}</h3><p>${esc(b.book)} · ${esc(b.author)}</p></div>${btn(label,'fire-book:'+b.id)}</article>`;
 }).join('');
 const r=state.fire?.[t.id]??{seen:[]},ending=t.choices[r.choice];
 if(!ending&&!['lobby','garden'].includes(state.place))return back+'<p>Read the first chapter by the fire.</p>'+go('garden');
 if(ending&&state.day>r.day){
  const v=returns[t.id],rooms=state.rooms.filter(vacant);
  const arrival='<h3>'+esc(v.title)+'</h3><p>'+esc(v.arrival[r.choice])+'</p>';
  const archive='<details><summary>First chapter and letter</summary><p>'+[t.intro,...r.seen.map(i=>t.clues[i]),ending.result,ending.letter].map(esc).join('<br><br>')+'</p></details>';
  if(r.visit)return back+arrival+'<p>Day '+r.visit+' · Room '+state.rooms[r.room].number+'</p>'+outcome(v.options[r.reply],r.visit)+archive;
  const invite=busy(state)?'<p>Today’s visit is over. Come back tomorrow.</p>':state.place!==v.place?go(v.place):!rooms.length?'<p>Prepare a vacant room for the visit.</p>':
   arrival+'<p>Offer a day room for 45 minutes, free of charge. It will need cleaning afterward.</p><label>Day room <select id="visit-room">'+rooms.map(room=>'<option value="'+room.id+'">'+room.number+' · '+esc(room.name)+'</option>').join('')+'</select></label><div>'+v.options.map((o,i)=>btn(esc(o.label),'fire-visit:'+i)).join(' ')+'</div>';
  return back+'<h3>A letter by the ashes</h3><p class="first-letter">'+esc(ending.letter)+'</p><h3>'+esc(v.task)+'</h3>'+invite+archive;
 }
 return btn('All seven stories','fire-book:')+`<h3>${esc(t.title)}</h3><p>${esc(t.book)} · ${esc(t.author)}</p><p>${esc(t.intro)}</p>`+
 r.seen.map(i=>'<p>'+esc(t.clues[i])+'</p>').join('')+
 (ending?`<h3>${esc(ending.label)}</h3><p>${esc(ending.result)}</p><h3>${state.day>r.day?'A letter by the ashes':'A letter will arrive tomorrow.'}</h3>${state.day>r.day?'<p>'+esc(ending.letter)+'</p>':''}`:
 r.seen.length===3?'<p>'+esc(t.question)+'</p>'+t.choices.map((c,i)=>btn(esc(c.label),'fire-choose:'+i)).join(' '):
 t.clues.map((_,i)=>r.seen.includes(i)?'':btn('Read trace '+(i+1),'fire-read:'+i)).join(' '));
}
function firePoster(on,winter=false){
 $('#opening').classList.toggle('winter-poster',winter);
 $('#winter-menu').hidden=!winter;
 $('#opening').classList.toggle('fire-poster',on);
 $('.opening-art').src=assetPath('arrival',winter?'winter-0':on?'bonfire':'night');
 $('.opening-title').textContent=winter?winterTitle:on?'Bonfire':'Wildfire';
 $('.opening-sub').textContent=winter?'Ten unfinished novels':on?'Seven stories by the fire':'A Hotel for Strangers';
 $('#opening .opening-menu').hidden=on;
 $('#fire-menu').hidden=!on||winter;
 (winter?$('#winter-menu button'):on?$('#fire-menu button'):$('[data-action="opening-fire"]')).focus();
}

function outcome(o,day){
 return '<h3>'+esc(o.label)+'</h3><p>'+esc(o.result)+'</p>'+(state.day>day?'<h3>Morning post</h3><p>'+esc(o.after??o.letter)+'</p>':'<p>Return tomorrow for the morning post.</p>');
}
import {outings,outingAction} from './bonfire-outings.mjs';
let trip='solitude',note='intro';
function canVisit(id){
 const o=outings[id];
 return o&&((o.base&&state.place===id)||((o.base||state.flags.bonfire)&&['lobby','garden'].includes(state.place)));
}
function plateArt(id){return assetPath('arrival',({solitude:'orchard',odyssey:'radiohill'})[id]||'plate-'+id);}
function plateBook(id){return ({island:'To the Lighthouse',railway:'Train Dreams',maine:'The Hotel New Hampshire',venice:'Death in Venice'})[id]||tales.find(t=>t.id===id).book;}
function outingPage(){
 const o=outings[trip],r=state.outings?.[trip]??{seen:[]};
 const done=r.choice!==undefined;
 if(panel==='outing'){
  const order=trip==='odyssey'?[2,0,1]:[0,1,2];
  return '<img class="field-art" alt="'+esc(o.title)+'" src="'+plateArt(trip)+'">'+
   '<div class="field-nav">'+btn('Scenes','open:plates')+btn(o.title,'field:intro')+btn('Close','close')+'</div>'+
   order.map(i=>fieldWord(trip,i,o.stops[i].label,'field:'+i,r.seen.includes(i))).join('')+
   (r.seen.length===3?fieldWord(trip,3,done?(o.item?'Keepsake':'Record'):'Decide','field:decision'):'');
 }
 const stop=o.stops[Number(note)];
 return '<p>'+esc(stop?stop.text:note==='intro'?o.intro:'The visit is coming to an end.')+'</p>'+
  (done?'<article class="row">'+(o.item?icon(o.item):'')+'<div class="row-main"><h3>'+esc(o.item?itemDefs[o.item].name:o.choices[r.choice].label)+'</h3><p>'+esc(o.choices[r.choice].result)+'</p></div></article>':
   r.seen.length===3?'<p>Choose a parting gesture · 15 min</p>'+o.choices.map((c,i)=>btn(esc(c.label),'field-end:'+i)).join(' '):
   '<p>'+r.seen.length+' / 3 observations · 5 min each</p>')+
  '<div>'+btn('Back to the scene','open:outing')+' '+btn('Scenes','open:plates')+'</div>';
}
import {winterAction,pairLeaves} from './winter-engine.mjs';
import {winterTales} from './winter-tales.mjs';
import {binding,interludes} from './winter-binding.mjs';

const winterTitle='If on a Winter’s Night, the Travelers';
let winterView='desk',leaf=0,clue=0,wrongPair=false;
const fieldAnchors={
 solitude:[[16,45],[39,67],[73,80]],odyssey:[[43,48],[81,53],[15,58]],
 life:[[27,55],[44,27],[81,48]],stoner:[[21,36],[55,62],[76,45]],
 mountain:[[21,65],[52,40],[77,68]],androids:[[24,63],[51,50],[78,53]],
 catch22:[[23,54],[48,35],[76,26]],island:[[24,60],[49,72],[82,42]],
 railway:[[18,41],[48,60],[78,68]],venice:[[21,38],[46,61],[79,30]],maine:[[24,53],[47,70],[80,47]],
 station:[[18,42],[46,70],[78,50]],press:[[16,48],[49,42],[81,56]],
 film:[[44,67],[22,45],[77,41]],proof:[[47,40],[76,55],[17,47]],alibi:[[45,44],[82,61],[19,48]],choir:[[22,60],[48,43],[81,52]],reader:[[44,63],[79,31],[20,52]],
 dome:[[20,50],[51,37],[80,54]],boat:[[18,67],[50,46],[80,38]],glass:[[19,52],[49,65],[78,42]]
};
function fieldWord(id,i,text,action,seen=false){
 const [x,y]=fieldAnchors[id][i]||[50,19];
 return '<button class="field-word" style="left:'+x+'%;top:'+y+'%" data-action="'+action+'">'+(seen?'✓ ':'')+esc(text)+'</button>';
}
const winterWords=[
 ['Read the clock','Open the locker','Try the second key'],['Lift the type','Count the lines','Search the case'],
 ['Watch the transit','Check the figures','Focus the lens'],['Read the stain','Catch the coin','Ask Sol'],
 ['Inspect the bulb','Follow the vine','Open the catalogue'],['Unwind the film','Listen for the cue','Hold the last frame'],
 ['Feel the impression','Read the proof','Sort the scraps'],['Dust the print','Check the bill','Warm the leaf'],
 ['Hum the low note','Open the programme','Unfold the boat'],['Lift the scarf','Look through the glass','Turn the cover']
];
function winterPage(){
 const w=state.winter,cs=w.chapters,n=cs.length,last=cs.at(-1),back=btn('Register','winter:desk');
 const home=['garden','lobby'].includes(state.place);
 if(winterView==='pairs'||winterView==='pair')return pairingDesk(w,back);
 if(winterView==='desk'){
  let next='';
  if(!home)next='<p>Return to the front desk or garden to admit a traveler.</p>';
  else if(last&&last.choice===undefined)next=btn('Resume · '+esc(winterTales[n-1].name),'winter:read:'+(n-1));
  else if(last&&last.replyDay>state.day)next='<p>The night mail arrives tomorrow. Turn in from Settings.</p>';
  else if(n===10)next=btn(w.ending===undefined?'The bookbinder':state.day>w.day?'Final letter · Read':'Final letter tomorrow','winter:bind');
  else{
   const rooms=state.rooms.filter(vacant);
   next='<h3>'+esc(winterTales[n].name)+' is waiting</h3><p>Offer a free reading room · 20 min. Clean it afterward.</p>'+
    (rooms.map(r=>btn('Room '+r.number,'winter:host:'+r.id)).join(' ')||'<p>Prepare a vacant room first.</p>');
  }
  return '<p>A train has stopped somewhere in the snow. Each day a stranger brings you the beginning of a different book. All ten have been borrowed by the same missing reader.</p>'+next+
   '<div>'+btn('Winter furniture','open:catalog')+' '+btn('Winter recipes','open:recipes')+'</div>'+
   (cs[5]?.replyDay<=state.day?btn('Pair the leaves · '+(w.pairs?.length||0)+' / 5','winter:pairs'):'')+'<h3>Night mail · '+cs.filter(c=>c.replyDay<=state.day).length+' / 10</h3>'+
   cs.map((c,i)=>'<article class="row"><div class="row-main">'+esc(winterTales[i].title)+'<br>'+esc(winterTales[i].name)+' · Room '+state.rooms[c.room].number+'</div>'+btn(c.replyDay<=state.day?'Letter':'Read','winter:read:'+i)+'</article>').reverse().join('');
 }
 if(winterView==='bind'){
  const f=binding(state),o=f.options[w.ending];
  return back+(o?outcome(o,w.day)+'<details><summary>Bound index</summary><p>'+esc(f.intro)+'</p></details>':'<p>'+esc(f.intro)+'</p>'+f.options.map((a,i)=>btn(esc(a.label),'winter:end:'+i)).join(' '));
 }
 const t=winterTales[leaf],c=cs[leaf],site=leaf%5,location=['station','press','dome','boat','glass','film','proof','alibi','choir','reader'][leaf];
 if(winterView==='scene'){
  $('#dialog').dataset.panel='outing';
  return '<img class="field-art" alt="'+location+'" src="'+assetPath('arrival','winter-'+(site+1))+'"><div class="field-nav">'+back+btn(esc(t.title),'winter:read')+btn('Close','close')+'</div>'+
   winterWords[leaf].map((label,i)=>fieldWord(location,i,label,'winter:inspect:'+i,c.seen.includes(i))).join('')+
   (c.seen.length===3?fieldWord(location,3,'Read the pages','winter:read'):'');
 }
 const decision=c.choice===undefined&&c.seen.length===3?'<p>'+esc(t.question)+'</p>'+t.choices.map((a,i)=>btn(esc(a.label),'winter:choose:'+i)).join(' '):'';
 const explore=btn('Visit the scene · '+c.seen.length+' / 3','winter:scene');
 if(winterView==='note')return back+'<h3>'+esc(winterWords[leaf][clue])+'</h3><p>'+esc(t.clues[clue])+'</p>'+explore+decision;
 const o=t.choices[c.choice],arrived=c.replyDay<=state.day;
 const archive='<h3>'+esc(t.title)+'</h3><p>'+esc(t.opening)+'</p>'+c.seen.map(i=>'<p>'+esc(t.clues[i])+'</p>').join('');
 return back+(o?'<h3>'+esc(o.label)+'</h3><p>'+esc(o.result)+'</p>'+(arrived?'<h3>Night mail</h3><p>'+esc(o.letter)+'</p>'+(leaf%2?'<h3>The missing reader · '+((leaf+1)/2)+'</h3><p>'+esc(interludes[(leaf-1)/2])+'</p>':''):'<p>A letter will arrive tomorrow.</p>')+explore+'<details><summary>Reread the manuscript</summary>'+archive+'</details>':archive+explore+decision);
}
const marginalia=[
 'The brass key catches in a sprocket hole. Hold the strip against the clock and the porter walks six minutes into the past, carrying your case.',
 'Both proofs have a nick where the comma should be. Through it you see the bride taking a breath long enough to change her mind.',
 'The fingerprint is a spiral galaxy until you smell the flour. You have been standing at a kitchen window with your eye to a telescope.',
 'When the river reaches the stain, the folded programme floats. There is a seat on the boat for every voice in the chorus, including the one that broke.',
 'A root has gone clean through the catalogue. Between two pages of names the gardener has pencilled a single instruction. Leave room.'
];
function pairingDesk(w,back){
 const pairs=w.pairs||[];
 if(winterView==='pair')return btn('All pairs','winter:pairs')+'<h3>'+esc(winterTales[leaf].title)+'</h3><p>'+esc(winterTales[leaf].opening)+'</p><p>Which later manuscript returns to this place?</p>'+
 (wrongPair?'<p>The edges do not meet. Try another leaf.</p>':'')+
 [8,5,9,7,6].filter(i=>w.chapters[i]?.replyDay<=state.day&&!pairs.includes(i-5)).map(i=>btn(esc(winterTales[i].title),'winter:match:'+i)).join(' ');
 return back+'<p>Pair two manuscripts set in the same place. More pages arrive with the night mail.</p>'+
 (pairs.length===5?'<h3>The eleventh beginning</h3><p>You borrow the hotel register. There is a wet ring where the reader set down her tea. You put your cup in it. Outside, the last bus reverses slowly through the snow, its red lamps making two small corrections to the dark. You write the date. For once the next sentence waits for you.</p>':'')+
 [0,1,2,3,4].map(i=>pairs.includes(i)?'<h3>'+esc(winterTales[i].name)+' &amp; '+esc(winterTales[i+5].name)+'</h3><p>'+marginalia[i]+'</p>':btn(esc(winterTales[i].title),'winter:pair:'+i)).join(' ');
}
const wings={lounge:45,conservatory:55};
function openWing(s,id){
 const price=wings[id];
 if(!Object.hasOwn(wings,id)||s.flags[id]||s.money<price)return {ok:false,message:'The work cannot begin yet.'};
 s.money-=price;s.flags[id]=true;engine.advance(s,60);
 return {ok:true,message:placeNames[id]+' is open.'};
}
function venueMenu(){
 return ['lobby','lounge','conservatory','bookshop','quay'].map(id=>{
 const cost=wings[id]&&!state.flags[id]?wings[id]:0;
 const detail={lobby:'Arrivals and keys',lounge:'Piano and fireside seating',conservatory:'Glass, greenery and a quiet table',bookshop:'Arthur’s reading corner',quay:'Nora and the ferry timetable'}[id];
 return '<article class="row"><div class="row-main"><h3>'+placeNames[id]+'</h3><p>'+detail+'</p></div>'+btn(cost?'Open · $'+cost+' · 1 h':'Enter',cost?'wing:'+id:'goto:'+id,state.place===id||state.money<cost)+'</article>';
 }).join('')+'<h3>Guest rooms</h3>'+state.rooms.map(r=>btn(String(r.number)+(r.guest?' · occupied':''),'visitroom:'+r.id,!!r.guest)).join(' ');
}
function decorMenu(){
 const d=state.decor,place=state.place;
 return btn('Furniture','open:catalog')+' '+btn('Arrange','arrange')+
 Object.entries({floor:'Floors',wall:'Wallpaper',painting:'Paintings'}).map(([kind,label])=>
 '<h3>'+label+' '+btn('Restore','finish:'+kind+':original')+'</h3><div class="card-grid">'+finishes[kind].map(f=>{
 const active=d?.rooms[place]?.[kind]===f.id,owned=d?.owned.includes(f.id);
 return '<article class="card">'+img('decor',f.id,'card-art')+'<h3>'+f.name+'</h3>'+btn(active?'In use':owned?'Use':'Buy · $'+f.price,'finish:'+kind+':'+f.id,active||!owned&&state.money<f.price)+'</article>';
 }).join('')+'</div>').join('')+'<h3>Rugs · buy and place from Furniture</h3>'+btn('Furniture','open:catalog');
}
