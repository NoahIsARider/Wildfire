import {validateDecor} from './decor.mjs';
import {validateWinter} from './winter-engine.mjs';
import {characters,recipes,itemDefs,furnitureDefs,guestPool,destinations,letters,stock,pantryStarter} from './content.mjs';
import {baseLayouts,libraryLayout,repairUntouchedInteriorDefaults,objectDef,canStand,walkableTerrain,blockedByObject} from './maps.mjs';
import {supportingPresent,supportingQuote} from './region-voices.mjs';
import {returningVoice} from './returning-voices.mjs';
import {allLiteraryRegions,regionById,isJourney} from './literary-world.mjs';
import {literaryStories} from './literary-stories.mjs';
import {activeHouseRules,activityDefinition,activeHouseActivity,activeHouseParticipants,acceptedPracticeInvitations,practiceInviteeCandidates,invitationReply,houseActivityOptions,houseLedger,guestQuietWindow,guestResting,validateHousePracticeState} from './practice-runtime.mjs';
export {practiceRuntimeCoverage} from './practice-runtime.mjs';
import {neighborVoice,townAct,seasonFor,settleTown,validateTown,calendarFor} from './town.mjs';
import {coldNight,heatingBill,forageFor,seasonalGuestIds,marketRefusal,seasonRule} from './seasons.mjs';
import {festivalById,festivalOn,upcomingFestivals,ranThisYear,validateFestivalRecord} from './festivals.mjs';
export {neighborVoice,townOptions} from './town.mjs';
export const festivalInfo=id=>festivalById(id);
export function visitTown(s,id,choice){
 const result=townAct(s,id,choice);
 if(result.ok){
  advance(s,result.minutes);
 }
 return result;
}
import {validateOutings} from './bonfire-outings.mjs';
import {validateFire} from './bonfire.mjs';
export const SAVE_VERSION=1;
export const clone=value=>structuredClone(value);
export function safePlayer(place,layouts,preferred={x:18,y:15.5}){
 if(canStand(place,layouts,preferred.x,preferred.y))return {...preferred,direction:'north'};
 const candidates=[];
 for(let y=6;y<=17.5;y+=.5)for(let x=6;x<=28.5;x+=.5)if(canStand(place,layouts,x,y))candidates.push({x,y});
 candidates.sort((a,b)=>Math.hypot(a.x-preferred.x,a.y-preferred.y)-Math.hypot(b.x-preferred.x,b.y-preferred.y));
 if(!candidates.length)throw new Error('Map has no safe entry point');
 return {...candidates[0],direction:'north'};
}
const fail=message=>({ok:false,message});
const ok=(message,extra={})=>({ok:true,message,...extra});
export function newGame(){
 return {
  version:SAVE_VERSION,day:1,minutes:980,money:250,reputation:3,place:'lobby',player:{x:18,y:13,direction:'south'},
  inventory:{apple:5,potato:8,herbs:4,flour:6,milk:4,timber:6,...pantryStarter},furnitureStock:{fern:1,lamp:7,flowers:2,braidedrug:1},
  rooms:Array.from({length:6},(_,i)=>({id:i,number:101+i,name:['The Maple Room','The Forest Room','The Reading Room','The Blue Room','The Garden Room','The Attic Room'][i],rate:[22,22,18,12,18,12][i],trait:['view','view','quiet','quiet','garden','affordable'][i],dirty:i===5,repair:i===3,guest:null})),
  layouts:clone(baseLayouts),flags:{kitchenFitted:true},relationships:Object.fromEntries(characters.map(c=>[c.id,0])),memories:{},
  inbox:['welcome'],readLetters:[],journal:[{day:1,text:'The key feels familiar, though I have never held it before. The hotel is mine to look after now.'}],
  daily:{checked:0,cooked:0,served:0,dog:false,bear:false,repair:false,talked:[],gathered:[],watered:[],supplyOrders:{}},garden:{},
  history:[],totalGuests:0,totalMeals:0,travel:{delegated:true,coat:false,cold:100},dogFollowing:false,weather:'Clear',season:'Autumn',festivals:{},
  lastReport:null,chapterComplete:false,settings:{sound:false,motion:true,volume:.35},literary:{language:'en',studied:{},progress:{},policies:{},house:{invitations:[],activities:[]}}
 };
}
export function addItem(s,id,n=1){if(!itemDefs[id]||!Number.isInteger(n)||n<1)throw new Error('Invalid item');s.inventory[id]=(s.inventory[id]||0)+n;}
export function consume(s,items){
 if(Object.entries(items).some(([id,n])=>!Number.isInteger(n)||n<0||(s.inventory[id]||0)<n))return false;
 for(const [id,n]of Object.entries(items)){s.inventory[id]-=n;if(!s.inventory[id])delete s.inventory[id];}return true;
}
export function remember(s,id,text){
 s.memories[id]??=[];if(!s.memories[id].includes(text))s.memories[id].push(text);
}
export function log(s,text){s.journal.unshift({day:s.day,text});if(s.journal.length>120)s.journal.length=120;}
export function roomProperties(s,id){
 const props={comfort:0,warmth:0,writing:false,reading:false};
 for(const obj of s.layouts['room'+id]||[]){const d=objectDef(obj.type);props.comfort+=d?.comfort||0;props.warmth+=d?.warmth||0;if(d?.function==='writing')props.writing=true;if(d?.function==='reading')props.reading=true;}
 return props;
}
export function todaysGuests(s){
 let ids=s.day===1?['elias','ruth']:seasonalGuestIds(s.season,s.day);
 if(s.flags.photoDisplayed&&s.day>=s.flags.returnDay&&!s.flags.eliasReturned)ids=['elias',ids.find(x=>x!=='elias')||'iris'];
 const returning=allLiteraryRegions.filter(r=>{const p=s.literary?.progress[r.id];return p?.stage==='complete'&&!p.hosted&&p.returnDay<=s.day&&!s.rooms.some(room=>room.guest?.id===r.characterId)&&!s.history.some(h=>h.day===s.day&&h.type==='checkin'&&h.guest===r.characterId);});
 if(returning.length){const priority=ids[0]==='elias'&&!s.flags.eliasReturned;ids=priority?[ids[0],returning[0].characterId]:[returning[0].characterId,returning[1]?.characterId||ids[0]];}
 return ids.map(id=>guestPool.find(g=>g.id===id)).filter(g=>!s.rooms.some(r=>r.guest?.id===g.id)&&!s.history.some(h=>h.day===s.day&&h.type==='checkin'&&h.guest===g.id));
}
export function advance(s,minutes){
 if(!Number.isFinite(minutes)||minutes<0)return;
 s.minutes+=minutes;
 settleHouseActivities(s);
 const consent=s.literary?.progress?.motor?.sceneConsent;if(consent?.guestConversation&&(consent.day!==s.day||s.minutes>=consent.untilMinute))consent.guestConversation=false;
 if(s.place==='mountains'){
  s.travel.cold=Math.max(0,s.travel.cold-minutes*(s.travel.coat?.07:.25));
  if(s.travel.cold===0){settleLiteraryHome(s,'mountains');s.place='lobby';s.player=safePlayer('lobby',s.layouts);log(s,'Agnes saw the weather turning and sent me home with a flask. I will prepare more carefully next time.');}
 }
 if(s.minutes>=1440)nextDay(s);
}
export function nextDay(s){
 settleHouseActivities(s,1440);
 const returningFrom=s.place;
 const income=s.rooms.reduce((n,r)=>n+(r.guest?r.guest.rate:0),0);
 const cold=coldNight(s.season,s.weather);
 const heat=cold?heatingBill(s.rooms,id=>roomProperties(s,id).warmth,s.season):{bill:0,heated:0,rate:0};
 const expenses=6+(s.flags.library?2:0)+heat.bill;
 const names=[];
 for(const r of s.rooms){
  if(!r.guest)continue;
  r.guest.nights--;
  if(cold&&roomProperties(s,r.id).warmth<2&&r.guest.satisfaction>40){r.guest.satisfaction-=3;r.guest.coldNight=true;}
  if(r.guest.nights<=0){names.push(r.guest.name);if(r.guest.id==='elias'&&!s.flags.invitation){s.flags.invitation=true;if(!s.inbox.includes('invitation'))s.inbox.push('invitation');}r.guest=null;r.dirty=true;}
 }
 s.money+=income-expenses;
 let assistance=0;
 if(s.money<10){assistance=30;s.money+=assistance;log(s,'Clara arranged a small community advance. Every house needs a little looking after, too.');}
 s.lastReport={day:s.day,income,expenses,assistance,heating:heat.bill,heatedRooms:heat.heated,departures:names};
 for(const [bedId,bed] of Object.entries(s.garden||{})){
  if(!bed||typeof bed!=='object'){delete s.garden[bedId];continue;}
  const watered=s.daily.watered?.includes(bedId);
  if(watered&&bedGrowth(bed)>0){bed.days=bedGrowth(bed)-1;bed.kept=bed.kept!==false;}
  else if(!watered)bed.kept=false;
 }
 s.day++;s.minutes=420;s.place='lobby';s.player={x:18,y:13,direction:'south'};
 if(isJourney(returningFrom))settleLiteraryHome(s,returningFrom);
 s.daily={checked:0,cooked:0,served:0,dog:false,bear:false,repair:false,talked:[],gathered:[],watered:[],supplyOrders:{}};
 const previous=s.season;
 s.season=seasonFor(s.day);
 s.weather=({Winter:['Frost','Snow','Clear','Overcast'],Spring:['Clear','Showers','Light rain','Mist'],Summer:['Clear','Warm','Clear','Thunder']})[s.season]?.[s.day%4]||['Clear','Light rain','Clear','Overcast'][s.day%4];
 if(s.season!==previous)log(s,s.season+' in Maplewood. There are new stories on Main Street.');
 const beforeTown=s.money;
 settleTown(s);
 if(s.money!==beforeTown)s.lastReport.townNet=s.money-beforeTown;
 addItem(s,'milk',2);
 if(s.flags.bridge&&!s.inbox.includes('railway'))s.inbox.push('railway');
 if(s.flags.eliasReturned&&!s.inbox.includes('ending'))s.inbox.push('ending');
 for(const r of allLiteraryRegions){const p=s.literary?.progress[r.id];if(p?.stage==='complete'&&p.mailDay<=s.day&&!s.inbox.includes(`literary_letter_${r.id}`))s.inbox.push(`literary_letter_${r.id}`);}
 log(s,`A new morning. ${names.length?names.join(' and ')+' left quietly. ':''}${seasonRule(s.season).morning} The dairy left two bottles by the back door.`);
 if(heat.bill)log(s,`The night's coal for ${heat.heated} room${heat.heated===1?'':'s'} came to $${heat.bill}. Rooms that hold their own warmth would not ask.`);
 return s.lastReport;
}
export function checkIn(s,guestId,roomId){
 const alreadyComplete=s.chapterComplete;
 if(s.place!=='lobby')return fail('Return to the front desk to welcome a guest.');
 const g=todaysGuests(s).find(g=>g.id===guestId),r=s.rooms[roomId];
 if(!g)return fail('This traveler has already been welcomed today.');
 if(!r||r.guest||r.dirty||r.repair)return fail('Choose a clean, repaired, unoccupied room.');
 const props=roomProperties(s,roomId),match=r.trait===g.preference||(g.preference==='writing'&&props.writing)||(g.preference==='warm'&&props.warmth>=4);
 const rate=Math.min(r.rate,g.budget);
 r.guest={id:g.id,name:g.name,nights:g.nights,rate,satisfaction:match?90:65};
 const rules=activeHouseRules(s);
 if(rules.correspondenceMode){r.guest.private=true;r.guest.correspondenceMode=rules.correspondenceMode;remember(s,g.id,rules.correspondenceMode==='no-confirmation'?'The desk will not confirm your stay or disclose your address.':'The desk will not confirm your stay; any reply remains your own choice.');}
 if(rules.ordinaryRestBooking){r.guest.memorialAttendanceRequired=false;remember(s,g.id,'Your room is a place to rest; no exhibit or memorial attendance is required.');}
 s.daily.checked++;s.totalGuests++;s.reputation=Math.min(5,s.reputation+(match?.12:.04));
 s.history.push({day:s.day,type:'checkin',guest:g.id,room:roomId});
 s.relationships[g.id]=(s.relationships[g.id]||0)+1;
 remember(s,g.id,match?'You found a room that felt right.':'You offered a place to stay.');
 if(g.id==='elias'){
  s.flags.eliasHosted=true;
  if(s.flags.photoDisplayed&&!s.flags.eliasReturned){s.flags.eliasReturned=true;s.chapterComplete=true;log(s,'Elias stopped beneath the photograph. “She kept the kettle,” he said. “Of course she did.”');remember(s,'elias','You brought Agnes’s photograph home.');}
 }
 log(s,`${g.name} checked into room ${r.number}. ${match?'A little of what they were looking for.':'A quiet place to begin again.'}`);
 advance(s,15);
 const regional=allLiteraryRegions.find(region=>region.characterId===g.id&&s.literary?.progress[region.id]?.stage==='complete'&&!s.literary.progress[region.id].hosted);
 if(regional){s.literary.progress[regional.id].hosted=true;remember(s,g.id,`${regional.zh} visit: ${regional.practice}`);log(s,`${g.name} returned after your encounter in “${literaryStories[regional.id].title}”. The objects and stories are yours to make room for.`);}
 return ok(`${g.name} feels ${match?'right at home':'welcome'}. Room ${r.number}, $${rate} per night.`,{match,ending:!alreadyComplete&&s.chapterComplete,literaryReturn:regional?.id});
}
export function cleanRoom(s,id){
 const r=s.rooms[id];if(!r||r.guest)return fail('Let your guest enjoy their privacy.');
 if(r.repair)return fail('The window latch needs a repair first.');
 if(!r.dirty)return fail('The room is already ready for someone.');
 r.dirty=false;advance(s,20);return ok(`Room ${r.number}: fresh linen, an open window, a new beginning.`);
}
export function repairRoom(s,id){
 const r=s.rooms[id];if(!r?.repair)return fail('Nothing here needs repairing.');
 if(s.money<12||(s.inventory.timber||0)<2)return fail('You need $12 and 2 cedar timber. Supplies are available from the pantry.');
 s.money-=12;consume(s,{timber:2});r.repair=false;r.dirty=false;s.daily.repair=true;advance(s,30);log(s,`Repaired room ${r.number}. Someone else can stay tonight.`);return ok(`Room ${r.number} is ready. The window finally closes properly.`);
}
export function cook(s,id){
 if(s.place!=='kitchen')return fail('Use the range in the kitchen to cook.');
 const r=recipes.find(r=>r.id===id);if(!r||r.unlock&&!s.flags[r.unlock])return fail('You haven’t learned this recipe yet.');
 if(!consume(s,r.ingredients))return fail('A few ingredients are missing. Visit the pantry or gather them outside.');
 addItem(s,id,r.portions);s.daily.cooked++;advance(s,r.minutes);remember(s,'mabel',`You cooked ${r.name.toLowerCase()}.`);return ok(`${r.portions} portions of ${r.name.toLowerCase()}. The kitchen feels warmer.`);
}
export function serve(s,id){
 if(!['dining','lobby'].includes(s.place))return fail('Serve meals in the dining hall or at the front desk.');
 const r=recipes.find(r=>r.id===id);if(!r||(s.inventory[id]||0)<1)return fail('Cook a meal first.');
 const diners=s.rooms.filter(r=>r.guest).length;
 if(!diners)return fail('Welcome a guest before setting the table.');
 const already=s.history.filter(h=>h.day===s.day&&h.type==='meal').length;
 if(already>=diners*2)return fail('Everyone has eaten well today. Save the rest for tomorrow.');
 consume(s,{[id]:1});s.money+=r.price;s.daily.served++;s.totalMeals++;
 s.history.push({day:s.day,type:'meal',recipe:id});
 for(const room of s.rooms)if(room.guest)room.guest.satisfaction=Math.min(100,room.guest.satisfaction+4);
 s.reputation=Math.min(5,s.reputation+.03);advance(s,10);return ok(`Served ${r.name.toLowerCase()}. +$${r.price}. Someone asks for the recipe.`);
}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
function cookedPortions(s){
 let n=0;for(const r of recipes)n+=Math.max(0,s.inventory[r.id]||0);
 return n;
}
function usePortions(s,wanted){
 let used=[];for(const r of recipes){while(wanted>0&&(s.inventory[r.id]||0)>0){consume(s,{[r.id]:1});used.push(r.name);wanted--;}}
 return used;
}
export function festivalStatus(s){
 const today=festivalOn(s.day);
 return {
  today:today?{id:today.id,name:today.name,ran:ranThisYear(s.festivals,today.id,s.day),place:today.place}:null,
  upcoming:upcomingFestivals(s.day,3).map(f=>({id:f.id,name:f.name,day:f.day,inDays:f.inDays,ran:ranThisYear(s.festivals,f.id,f.day),place:f.place,month:f.month,date:f.date}))
 };
}
export function runFestival(s,id){
 const f=festivalById(id);if(!f)return fail('There is no gathering by that name.');
 const today=festivalOn(s.day);
 if(today?.id!==id)return fail(`${f.name} falls on ${MONTHS[f.month-1]} ${f.date}. Today is not that day.`);
 if(ranThisYear(s.festivals,id,s.day))return fail(`${f.name} has already been kept this year. It comes round again next year.`);
 if(s.place!==f.place)return fail(`${f.name} happens in the ${f.place}. Walk there first.`);
 if(f.needs.flags?.some(flag=>!s.flags[flag]))return fail('The hotel is not ready for this gathering yet. The library needs restoring first.');
 if(f.needs.roomsReady&&s.rooms.some(r=>r.dirty||r.repair))return fail('Open House is an honest tour. Clean and repair every room first.');
 const portions=f.needs.portions||0;
 if(portions&&cookedPortions(s)<portions)return fail(`The table needs ${portions} cooked portions. The pantry has ${cookedPortions(s)}.`);
 if(s.money<f.work.money)return fail(`This costs $${f.work.money} and the till holds $${s.money}.`);
 for(const [item,n]of Object.entries(f.work.items||{}))if((s.inventory[item]||0)<n)return fail(`You need ${n} ${itemDefs[item]?.name.toLowerCase()||item} for this.`);
 const usedPortions=usePortions(s,portions);
 s.money-=f.work.money;
 consume(s,f.work.items||{});
 for(const [item,n]of Object.entries(f.effects.items||{}))addItem(s,item,n);
 if(f.effects.money){s.money+=f.effects.money;}
 s.reputation=Math.min(5,s.reputation+(f.effects.reputation||0));
 for(const room of s.rooms)if(room.guest)room.guest.satisfaction=Math.min(100,room.guest.satisfaction+(f.effects.satisfaction||0));
 for(const who of f.effects.memoryFor||[]){(s.relationships[who]=(s.relationships[who]||0)+1);remember(s,who,f.effects.memory);}
 s.festivals=validateFestivalRecord(s.festivals,s.day);
 if(!s.garden||typeof s.garden!=='object'||Array.isArray(s.garden))s.garden={};
 for(const [bedId,bed] of Object.entries(s.garden)){
  if(!gardenBeds.includes(bedId)||!bed||typeof bed!=='object'||!gardenCrops[bed.crop]||!Number.isInteger(bed.days)||bed.days<0||bed.days>30)delete s.garden[bedId];
 }
 const year=calendarFor(s.day).year;(s.festivals[year]??=[]).push(id);
 s.history.push({day:s.day,type:'festival',id});
 log(s,f.effects.log);
 const table=usedPortions.length?` The table used ${usedPortions.join(', ')}.`:'';
 advance(s,f.work.minutes);
 return ok(`${f.name}. ${f.effects.log}${table}`,{festival:id});
}
export function supplyAvailability(s,id){
 const def=stock.find(x=>x.id===id);if(!def)return {available:false,price:0,remaining:0,locked:true,reason:'This item is not for sale.'};
 const price=Math.max(1,def.price-activeHouseRules(s).supplyDiscount),locked=!!def.unlockAny?.length&&!def.unlockAny.some(key=>s.flags[key]);
 const remaining=def.perDay?Math.max(0,def.perDay-(s.daily.supplyOrders?.[id]||0)):null;
 const reason=locked?'Meet a supplying household on a literary journey first.':marketRefusal(s.season,id)||(remaining===0?'Today’s small delivery has been sold. Try again tomorrow.':s.money<price?'There is not enough in the till.':'');
 return {available:!reason,price,remaining,locked,reason,season:s.season};
}
export function buySupply(s,id){
 const def=stock.find(x=>x.id===id),offer=supplyAvailability(s,id);if(!offer.available)return fail(offer.reason);
 s.money-=offer.price;addItem(s,id,def.amount);
 if(def.perDay){s.daily.supplyOrders??={};s.daily.supplyOrders[id]=(s.daily.supplyOrders[id]||0)+1;}
 return ok(`${def.amount} ${itemDefs[id].name.toLowerCase()} added to the pantry.${offer.price<def.price?' Cooperative order: $1 saved.':''}`);
}
export function buyFurniture(s,id){
 const d=furnitureDefs[id];if(!d||d.unique||d.wall||id==='counter'||id==='fireplace'||d.unlock&&!s.flags[d.unlock])return fail('That piece is not available yet.');
 if(s.money<d.price)return fail('There is not enough in the till.');
 s.money-=d.price;s.furnitureStock[id]=(s.furnitureStock[id]||0)+1;return ok(`${d.name} is ready to place. Open Arrange furniture to make it yours.`);
}
export function talk(s,id,choice=0){
 const c=characters.find(c=>c.id===id);if(!c)return fail('Nobody is here just now.');
 if(guestResting(s,id))return fail('Their agreed quiet window is still open. Leave the conversation for later.');
 if(c.supporting&&!supportingPresent(s,c))return fail('This person is not present for a conversation.');
 const returned=allLiteraryRegions.find(r=>r.characterId===id&&s.literary.progress[r.id]?.stage==='complete'&&['lobby','kitchen','dining','library'].includes(s.place));
 const spoken=returned?returningVoice(s,returned.id):c.supporting?supportingQuote(s,c):neighborVoice(s,id)||c.quote;
 if(s.daily.talked.includes(id))return ok(choice===1?'A little quiet is welcome.':spoken);
 s.daily.talked.push(id);s.relationships[id]=(s.relationships[id]||0)+1;
 remember(s,id,choice===0?'You took the time to listen.':'You made room for a little quiet.');
 if(returned){advance(s,8);return ok(choice===0?spoken:'You leave the story where it is for now. A quiet cup of tea will do.');}
 if(id==='theo'){s.flags.metTheo=true;log(s,'Theo mentioned an old railway platform. Two sound boards and a little patience might be enough.');}
 if(id==='agnes'){
  s.flags.mountainRecipe=true;s.flags.photo=true;
  if(!s.flags.agnesGift){addItem(s,'alpine',3);addItem(s,'photo');addItem(s,'blanket');s.furnitureStock.photo=1;s.flags.agnesGift=true;log(s,'Agnes gave me a recipe, a wool blanket, and a photograph of two friends in younger weather.');}
  return ok('Agnes opens a drawer. “If you see Elias, show him this.” You learned Mountain stew and received a photograph, alpine thyme and a wool blanket.');
 }
 if(id==='ben'){
  s.flags.forestRecipe=true;
  if(!s.flags.benGift){addItem(s,'mushroom',3);addItem(s,'timber',4);s.flags.benGift=true;log(s,'Ben shared a woodland recipe and four lengths of cedar. The bridge might carry footsteps again.');}
  return ok('Ben shares his woodland recipes, mushrooms and 4 cedar timber. “There’s enough here to mend the bridge.”');
 }
 if(id==='elias'&&s.flags.photoDisplayed){s.flags.eliasReturned=true;s.chapterComplete=true;log(s,'Elias recognized the photograph. The silence that followed was a comfortable one.');return ok('“She kept the kettle,” Elias says. “Of course she did.” For a while, neither of you says anything. There is still tea to make.');}
 advance(s,8);return ok(choice===0?spoken:'You sit together without filling every silence. That seems to be enough.');
}
import {checkWalk,walkScene} from './sorrow.mjs';
export {walkScene};
export function chooseWalk(s,index){
 const scene=walkScene(s);
 if(!scene.choices||![0,1].includes(index))return fail('Come back with Sorrow at the appointed place.');
 (s.sorrowWalk??=[]).push({day:s.day,choice:index});
 log(s,scene.title+' · '+scene.results[index]);
 advance(s,15);
 return ok(scene.results[index]);
}
export function pet(s,animal){
 if(animal==='dog'){
  s.dogFollowing=!s.dogFollowing;
  if(!s.daily.dog){s.daily.dog=true;advance(s,10);log(s,'Walked with Sorrow. He knew which way home was before I did.');}
  return ok(s.dogFollowing?'Sorrow is coming with you. Every road is better with company.':'Sorrow settles down near the hearth.');
 }
 if(s.daily.bear)return ok('Bram is comfortable. A low, contented breath.');
 if(!consume(s,{apple:1}))return fail('Bram would appreciate an apple. There are some in the pantry.');
 s.daily.bear=true;advance(s,5);return ok('Bram takes the apple very gently. A small kindness, returned.');
}
export function repairPlatform(s){
 if(!s.flags.metTheo)return fail('Ask Theo in the garden about the old railway first.');
 if(s.flags.railwayOpen)return fail('The platform is already repaired.');
 if(s.money<12||(s.inventory.timber||0)<2)return fail('You need $12 and 2 timber.');
 s.money-=12;consume(s,{timber:2});s.flags.railwayOpen=true;advance(s,45);log(s,'With Theo’s help, the old railway platform is safe again. A small journey is possible.');return ok('The platform is ready. The Forgotten Railway is now in your atlas.');
}
export function travel(s,id){
 const d=destinations.find(d=>d.id===id);
 if(!d||!s.flags[d.unlock])return fail(d?.hint||'This route is not available.');
 if(s.place===id)return fail('You are already here.');
 if(isJourney(s.place))return fail('Return home and hand over this journey before planning another.');
 const cost=d.fare+(s.travel.delegated?5:0);
 if(!s.travel.delegated)return fail('Ask Clara to look after the hotel before you leave.');
 if(s.money<cost)return fail(`The fare and Clara’s help cost $${cost}.`);
 if(s.minutes>1200)return fail('The last train has gone. Start again in the morning.');
 s.money-=cost;advance(s,60);s.place=id;s.player={x:18,y:16,direction:'north'};s.travel.cold=100;
 log(s,`Took the ${d.transport.toLowerCase()} to ${d.name}. Clara is looking after the hotel.`);
 return ok(`Welcome to ${d.name}. Explore, meet someone, and bring a little of this place home.`);
}
export function returnHome(s){
 if(!isJourney(s.place))return fail('You are already at home.');
 const origin=s.place;advance(s,60);s.place='lobby';s.player={x:18,y:13,direction:'south'};
 const returned=settleLiteraryHome(s,origin);return ok(returned?'The journey is recorded. Place its objects in the hotel and cook its recipes in the kitchen.':'The lamps are lit. Clara puts the kettle on. Welcome home.',{literaryHome:returned?origin:null});
}
// The three herb beds and the berry canes are also work. A bed takes a crop,
// a crop needs water on consecutive days, and only then does it feed anyone.
export const gardenBeds=['herb1','herb2','herb3','bush1'];
export const gardenCrops={
 herbs:{label:'Kitchen herbs',days:3,yield:3,seed:'herbs'},
 potato:{label:'Potatoes',days:4,yield:3,seed:'potato'},
 onion:{label:'Onions',days:4,yield:3,seed:'onion'},
 carrot:{label:'Carrots',days:4,yield:3,seed:'carrot'}
};
const bedGrowth=b=>Math.max(0,b.days??0);
export function gardenBed(s,id){
 const bed=s.garden?.[id];
 if(!bed)return {id,empty:true};
 return {id,...bed,remaining:bedGrowth(bed),ripe:bedGrowth(bed)<=0,thirsty:!s.daily.watered?.includes(id)};
}
export function gardenStatus(s){
 return gardenBeds.map(id=>gardenBed(s,id));
}
export function plantCrop(s,id,crop){
 if(s.place!=='garden')return fail('The beds are in the garden.');
 if(!gardenBeds.includes(id))return fail('There is no bed there.');
 const def=gardenCrops[crop];if(!def)return fail('That is not something you can sow.');
 if(!['Spring','Summer','Autumn'].includes(s.season))return fail('Nothing will take in the frozen ground. Wait for spring.');
 if(s.garden?.[id])return fail('That bed is already growing something. Harvest it first.');
 if((s.inventory[def.seed]||0)<1)return fail(`You have no ${itemDefs[def.seed]?.name?.toLowerCase()||def.seed} left to sow.`);
 consume(s,{[def.seed]:1});
 s.garden??={};
 s.garden[id]={crop,days:def.days,planted:s.day,kept:true};
 advance(s,10);
 log(s,`Sowed ${def.label.toLowerCase()} in ${id.replace('herb','bed ').replace('bush1','the canes')}.`);
 return ok(`${def.label} sown. It wants water on three or four days running.`);
}
export function waterBed(s,id){
 if(s.place!=='garden')return fail('The beds are in the garden.');
 const bed=s.garden?.[id];if(!bed)return fail('Nothing is planted there.');
 s.daily.watered??=[];
 if(s.daily.watered.includes(id))return fail('That bed has had its water today.');
 s.daily.watered.push(id);
 advance(s,10);
 return ok('Watered. The bed will take the day’s growth.');
}
export function harvestBed(s,id){
 if(s.place!=='garden')return fail('The beds are in the garden.');
 const bed=s.garden?.[id];if(!bed)return fail('Nothing is planted there.');
 if(bedGrowth(bed)>0)return fail(`${gardenCrops[bed.crop].label} need ${bedGrowth(bed)} more watered day${bedGrowth(bed)===1?'':'s'}.`);
 const def=gardenCrops[bed.crop];
 const bonus=bed.kept?1:0;
 addItem(s,def.seed,def.yield+bonus);
 delete s.garden[id];
 advance(s,15);
 log(s,`Harvested ${def.yield+bonus} ${itemDefs[def.seed]?.name?.toLowerCase()||def.seed} from ${id.replace('herb','bed ').replace('bush1','the canes')}.`);
 return ok(`Harvested ${def.yield+bonus} ${itemDefs[def.seed]?.name?.toLowerCase()||def.seed}.${bonus?' A bed kept watered never sulked.':''}`);
}
export function gather(s,id){
 const defs={herbs:{place:'garden',item:'herbs',n:3},berry:{place:['garden','railway'],item:'berry',n:3},mushroom:{place:'railway',item:'mushroom',n:3},alpine:{place:'mountains',item:'alpine',n:3}};
 const d=defs[id];if(!d||![d.place].flat().includes(s.place))return fail('You cannot gather that here.');
 const seasonal=Object.hasOwn(seasonRule(s.season).forage,id)?forageFor(s.season,id):d.n;
 if(!seasonal)return fail(`${itemDefs[d.item].name} cannot be gathered in ${s.season.toLowerCase()}. Try the pantry, or wait for the season to change.`);
 const key=s.place+':'+id;if(s.daily.gathered.includes(key))return fail('Leave a little to grow. Come back tomorrow.');
 s.daily.gathered.push(key);addItem(s,d.item,seasonal);advance(s,15);
 return ok(`Gathered ${seasonal} ${itemDefs[d.item].name.toLowerCase()}.${seasonal<d.n?' The season is sparing with it.':''}`);
}
export function repairBridge(s){
 if(s.place!=='railway')return fail('Visit the old railway bridge.');
 if(s.flags.bridge)return fail('The bridge is sound. Listen: a footstep on the other side.');
 if(!consume(s,{timber:4}))return fail('You need 4 cedar timber. Ben may be able to help.');
 s.flags.bridge=true;s.layouts.railway.find(o=>o.id==='railbridge').passable=true;s.furnitureStock.chair=(s.furnitureStock.chair||0)+1;advance(s,45);log(s,'The bridge is mended. Ben made a rocking chair from the timber we saved. It is coming home with me.');return ok('The bridge is safe again. You received a cedar rocking chair. New furniture is available.');
}
export function summit(s){
 if(s.place!=='mountains')return fail('The overlook is in the White Mountains.');
 if(s.flags.summit)return ok('The mountains are still here. You do not need to earn the view twice.');
 s.flags.summit=true;addItem(s,'alpine',2);log(s,'At the overlook, the world was very large. Sorrow sat beside me. For once I had nothing I needed to say.');advance(s,20);return ok('The wind moves through the pines. You make a journal entry and collect a little alpine thyme for the journey home.');
}
export function setPlace(s,place){
 if(!s.layouts[place]||isJourney(place))return fail('Use the atlas to plan this journey.');
 if(isJourney(s.place))return fail('Take the train home before visiting another part of the hotel.');
 s.place=place;s.player=safePlayer(place,s.layouts);return ok('');
}
export function canPlace(s,place,type,x,y,ignore){
 const d=objectDef(type);if(!d)return fail('Unknown furniture.');
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<6||x+d.w>29||y>17.6||y<(d.wall?3.5:7))return fail('Keep furniture inside the room and clear of the doorways.');
 if(d.wall&&y>6.8)return fail('Pictures and windows belong against the back wall.');
 if(d.depth){
  const a={left:x+.15,right:x+d.w-.15,top:y-d.depth,bottom:y};
  for(const o of s.layouts[place]||[]){
   if(o.id===ignore)continue;const od=objectDef(o.type);if(!od?.depth)continue;
   if(a.left<o.x+od.w-.15&&a.right>o.x+.15&&a.top<o.y&&a.bottom>o.y-od.depth)return fail('That space is occupied. Choose a clear spot.');
  }
  for(const p of [{x:18,y:15.5},{x:18,y:13},{x:s.player.x,y:s.player.y}]){
   if(blockedByObject({type,x,y},p.x,p.y,.45))return fail('Leave a little room for people to walk.');
  }
 }
 if(!walkableTerrain(place,x+.3,Math.min(y,17.5),s.layouts)&&!d.wall)return fail('Furniture needs solid ground.');
 return ok('');
}
export function placeFurniture(s,type,x,y,movingId){
 const place=s.place;if(isJourney(place)||place==='garden'||place==='quay')return fail('Arrange furniture inside your hotel.');
 x=Math.round(x*2)/2;y=Math.round(y*2)/2;
 const existing=movingId?s.layouts[place].find(o=>o.id===movingId):null;
 if(movingId&&(!existing||existing.fixed))return fail('That fixture needs to stay in place.');
 if(existing&&existing.type!==type)return fail('Furniture does not match.');
 if(!existing&&(s.furnitureStock[type]||0)<1)return fail('There are no more of those in storage.');
 const valid=canPlace(s,place,type,x,y,movingId);if(!valid.ok)return valid;
 if(existing){existing.x=x;existing.y=y;}
 else{ s.furnitureStock[type]--;const obj={id:'placed-'+crypto.randomUUID(),type,x,y};const region=allLiteraryRegions.find(r=>r.furnitureId===type&&s.literary?.progress[r.id]?.choice);if(region){const p=s.literary.progress[region.id],ending=literaryStories[region.id].choices.find(c=>c.id===p.choice);obj.memory=`${furnitureDefs[type].story}\n\nDay ${p.completedDay||s.day} brought home. Your choice: ${ending.label}\n${ending.outcome}`;}s.layouts[place].push(obj); }
 if(type==='photo'&&!s.flags.photoDisplayed){s.flags.photoDisplayed=true;s.flags.returnDay=s.day+1;log(s,'Hung Agnes’s photograph where Elias will see it. Some objects are invitations.');}
 return ok(`${objectDef(type).name} placed. This corner is yours now.`);
}
export function storeFurniture(s,id){
 const items=s.layouts[s.place],i=items.findIndex(o=>o.id===id);if(i<0||items[i].fixed)return fail('That fixture needs to stay in place.');
 const o=items[i];if(!furnitureDefs[o.type])return fail('This is part of the landscape.');
 s.furnitureStock[o.type]=(s.furnitureStock[o.type]||0)+1;items.splice(i,1);
 if(o.type==='photo')s.flags.photoDisplayed=Object.values(s.layouts).flat().some(o=>o.type==='photo');
 return ok('Put safely in storage. You can place it again whenever you like.');
}
export function renovate(s){
 if(s.flags.library)return fail('The reading library is already open.');
 if(s.money<60||(s.inventory.timber||0)<4)return fail('The library needs $60 and 4 timber.');
 const additions=[{id:'library1',type:'bookcase',x:15,y:6.3},{id:'library2',type:'desk',x:17,y:9.5}];
 // Reserve a separate reading room so player layouts are never overwritten.
 s.money-=60;consume(s,{timber:4});s.flags.library=true;
 s.layouts.library=clone(libraryLayout);
 advance(s,90);log(s,'Opened the old library. The house has another place to be quiet together.');return ok('The library is open. Visit it from the front desk.');
}
export function buyCoat(s){if(s.travel.coat)return fail('Your warm coat is already packed.');if(s.money<12)return fail('A warm coat costs $12.');s.money-=12;s.travel.coat=true;return ok('Warm coat packed. Mountain weather will be much easier now.');}
export function validateSave(value){
 if(value)checkWalk(value);
 if(!value||value.version!==SAVE_VERSION||!Number.isInteger(value.day)||value.day<1||!Number.isFinite(value.money)||value.money<0||!Number.isFinite(value.minutes)||value.minutes<0||value.minutes>=1440)throw new Error('Invalid save header');
 if(!value.inventory||Object.entries(value.inventory).some(([id,n])=>!itemDefs[id]||!Number.isInteger(n)||n<0||n>99999))throw new Error('Invalid inventory');
 if(!Array.isArray(value.rooms)||value.rooms.length!==6||value.rooms.some((r,i)=>r.id!==i||!Number.isFinite(r.rate)||r.rate<0||r.guest&&(!guestPool.some(g=>g.id===r.guest.id)||!Number.isInteger(r.guest.nights)||r.guest.nights<1||!Number.isFinite(r.guest.rate)||r.guest.rate<0)))throw new Error('Invalid rooms');
 if(new Set(value.rooms.filter(r=>r.guest).map(r=>r.guest.id)).size!==value.rooms.filter(r=>r.guest).length)throw new Error('Duplicate guest');
 if(!value.layouts||!baseLayouts[value.place]&&value.place!=='library'||!value.layouts[value.place])throw new Error('Invalid map');
 for(const [place,objects]of Object.entries(value.layouts)){
  if(!baseLayouts[place]&&place!=='library'||!Array.isArray(objects)||objects.length>180)throw new Error('Invalid layout');
  const ids=new Set();
  for(const obj of objects){
   const canonical=baseLayouts[place]?.find(o=>o.id===obj?.id);
   const architecture=canonical?.fixed&&objectDef(canonical.type)?.architecture&&obj?.fixed===true&&obj.type===canonical.type;
   const minX=architecture?Math.min(0,canonical.x):0;
   if(!obj||!objectDef(obj.type)||typeof obj.id!=='string'||ids.has(obj.id)||!Number.isFinite(obj.x)||!Number.isFinite(obj.y)||obj.x<minX||obj.x>32||obj.y<0||obj.y>22)throw new Error('Invalid furniture');ids.add(obj.id);
   if(obj.approach!==undefined&&(!architecture||!canonical.approach||!Number.isFinite(obj.approach?.x)||!Number.isFinite(obj.approach?.y)||obj.approach.x<5.9||obj.approach.x>28.8||obj.approach.y<5.9||obj.approach.y>19.5))throw new Error('Invalid building approach');
  }
 }
 if(!value.player||!Number.isFinite(value.player.x)||!Number.isFinite(value.player.y)||!value.flags||!value.daily||!Array.isArray(value.daily.talked)||!Array.isArray(value.daily.gathered)||!value.travel||!value.settings||!value.memories||!value.relationships||!Array.isArray(value.history)||!Array.isArray(value.journal)||!Array.isArray(value.inbox)||value.inbox.some(k=>!letters[k]))throw new Error('Invalid world state');
 if(!['north','south','east','west'].includes(value.player.direction))throw new Error('Invalid player direction');
 if(!value.furnitureStock||Object.entries(value.furnitureStock).some(([id,n])=>!furnitureDefs[id]||!Number.isInteger(n)||n<0||n>99999))throw new Error('Invalid furniture storage');
 const bounded=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 if(!bounded(value.reputation,0,5)||!Number.isInteger(value.totalGuests)||value.totalGuests<0||!Number.isInteger(value.totalMeals)||value.totalMeals<0)throw new Error('Invalid progression');
 if(!['checked','cooked','served'].every(k=>Number.isInteger(value.daily[k])&&value.daily[k]>=0)||!value.daily.talked.every(id=>characters.some(c=>c.id===id))||!value.daily.gathered.every(k=>typeof k==='string'))throw new Error('Invalid daily activities');
 if(value.daily.supplyOrders!==undefined&&(!value.daily.supplyOrders||typeof value.daily.supplyOrders!=='object'||Array.isArray(value.daily.supplyOrders)||Object.entries(value.daily.supplyOrders).some(([id,n])=>!stock.find(d=>d.id===id&&d.perDay)||!Number.isInteger(n)||n<0||n>stock.find(d=>d.id===id).perDay)))throw new Error('Invalid daily supply orders');
 if(!Array.isArray(value.readLetters)||value.readLetters.some(k=>!letters[k])||value.journal.length>150||value.journal.some(j=>!j||!Number.isInteger(j.day)||typeof j.text!=='string'||j.text.length>3000))throw new Error('Invalid journal');
 if(Object.entries(value.memories).some(([id,m])=>!characters.some(c=>c.id===id)&&!guestPool.some(g=>g.id===id)||!Array.isArray(m)||m.some(text=>typeof text!=='string'||text.length>3000)))throw new Error('Invalid memories');
 if(Object.values(value.relationships).some(n=>!Number.isInteger(n)||n<0)||!bounded(value.travel.cold,0,100)||typeof value.travel.delegated!=='boolean'||typeof value.travel.coat!=='boolean')throw new Error('Invalid relationships or travel');
 if(!bounded(value.settings.volume,0,1)||typeof value.settings.motion!=='boolean'||typeof value.settings.sound!=='boolean')throw new Error('Invalid settings');
 if(value.history.length>100000||value.history.some(h=>!h||!Number.isInteger(h.day)||!['checkin','meal'].includes(h.type)))throw new Error('Invalid history');
 const fresh=newGame();
 const s={...fresh,...clone(value),settings:{...fresh.settings,...value.settings},layouts:{...fresh.layouts,...clone(value.layouts)},literary:value.literary?clone(value.literary):fresh.literary};
 s.daily.supplyOrders??={};
 // Update only authored immovable fixtures. Player furniture, including old
 // movable default props, retains its saved identity, position and memories.
 for(const [place,objects]of Object.entries(fresh.layouts)){
  const layout=s.layouts[place];
  for(const obj of objects.filter(o=>o.fixed)){
   const saved=layout.find(o=>o.id===obj.id);
   if(!saved)layout.push(clone(obj));
   else if(saved.fixed===true)for(const key of ['type','x','y','fixed','action','label','architecture','approach'])if(key in obj)saved[key]=clone(obj[key]);
  }
  if(isJourney(place))s.layouts[place]=layout.filter(obj=>!(obj.fixed&&['regional-bench','regional-keepsake','regional-plant'].includes(obj.id)&&!objects.some(o=>o.id===obj.id)));
 }
 repairUntouchedInteriorDefaults(s.layouts,s.furnitureStock);
 if(!s.flags.kitchenFitted){
  const kitchen=s.layouts.kitchen;
  for(const obj of fresh.layouts.kitchen.filter(o=>o.id.startsWith('k-'))){
   if(kitchen.some(o=>o.id===obj.id))continue;
   const d=objectDef(obj.type);
   const crowded=kitchen.some(o=>{
    const t=objectDef(o.type);
    return !t.floor&&obj.x<o.x+t.w&&obj.x+d.w>o.x&&obj.y>o.y-t.h&&obj.y-d.h<o.y;
   });
   if(!crowded&&kitchen.length<180&&canPlace(s,'kitchen',obj.type,obj.x,obj.y).ok)kitchen.push(clone(obj));
   else s.furnitureStock[obj.type]=Math.min(99999,(s.furnitureStock[obj.type]||0)+1);
  }
  s.flags.kitchenFitted=true;
 }
 migrateLiteraryLanguage(s);
 validateLiteraryState(s.literary);
 s.season=seasonFor(s.day);
 validateTown(s);
 validateDecor(s);validateWinter(s);if(s.winter)s.flags.travelers=true;validateFire(s);validateOutings(s);
 s.festivals=validateFestivalRecord(s.festivals,s.day);
 if(!s.garden||typeof s.garden!=='object'||Array.isArray(s.garden))s.garden={};
 for(const [bedId,bed] of Object.entries(s.garden)){
  if(!gardenBeds.includes(bedId)||!bed||typeof bed!=='object'||!gardenCrops[bed.crop]||!Number.isInteger(bed.days)||bed.days<0||bed.days>30)delete s.garden[bedId];
 }
 validateHousePracticeState(s);
 settleHouseActivities(s);
 if(!canStand(s.place,s.layouts,s.player.x,s.player.y))s.player=safePlayer(s.place,s.layouts);
 return s;
}
export function encodeSave(s){return JSON.stringify({format:'a-hotel-for-strangers',savedAt:new Date().toISOString(),state:s});}
export function decodeSave(raw){const parsed=JSON.parse(raw);if(parsed.format!=='a-hotel-for-strangers')throw new Error('Not a hotel save');return validateSave(parsed.state);}

export function literaryProgress(s,id){return s.literary?.progress[id]||null;}
export function studyLiteraryRoute(s,id){
 const r=regionById[id];if(!r)return fail('This reading route does not exist.');
 if(!s.flags.library&&!['mountains','railway'].includes(id))return fail('Restore the library before using its notes to open these routes.');
 s.literary??={studied:{},progress:{},policies:{}};
 const fresh=!s.literary.studied[r.book];s.literary.studied[r.book]=true;
 if(r.unlock)s.flags[r.unlock]=true;
 if(fresh){log(s,`Reading record: “${r.reference.zh}” — facts, interpretation and original adaptation are recorded separately.`);advance(s,10);}
 return ok(['mountains','railway'].includes(id)?'Notes recorded. This route still requires its invitation or platform repair.':`“${r.reference.zh}” notes recorded. ${r.zh} is available in the atlas.`);
}
export function beginLiteraryChapter(s,id){
 const r=regionById[id];if(!r||s.place!==id)return fail('Travel to the region before beginning its encounter.');
 if(s.literary.progress[id])return ok('This encounter has begun. Continue with the sources and fieldwork.');
 s.literary.progress[id]={stage:'active',read:[],work:null,choice:null,visitedDay:s.day,hosted:false};
 s.literary.studied[r.book]=true;log(s,`In ${r.zh}, I heard “${literaryStories[id].title}” begin.`);return ok('Encounter recorded. Read three sources before deciding how to participate.');
}
export function readLiteraryEvidence(s,id,index,sourceId){
 const r=regionById[id],p=literaryProgress(s,id),story=literaryStories[id];
 if(!r||s.place!==id||!p||p.stage!=='active'||!Number.isInteger(index)||!story.evidence[index])return fail('This field source cannot be read here.');
 if(sourceId!==undefined){const source=s.layouts[id].find(o=>o.id===sourceId),def=source&&objectDef(source.type);if(!source||source.action!=='literary-evidence'||def.index!==index||def.route!==id||Math.hypot(s.player.x-source.x-def.w/2,s.player.y-source.y-.3)>=3.4)return fail('Approach the corresponding source before recording it.');}
 if(!p.read.includes(index))p.read.push(index);return ok('');
}
function literaryWorkRecord(w,payload){
 let valid=false,record;
 if(w.kind==='allocate'){
  valid=Array.isArray(payload)&&payload.length===w.buckets.length&&payload.every((n,i)=>Number.isInteger(n)&&n>=w.minimum[i]&&n<=w.units)&&payload.reduce((a,b)=>a+b,0)===w.units;
  record=valid?payload.map((n,i)=>`${w.buckets[i]}: ${n}`).join('; '):null;
 }else if(w.kind==='compose'){
  valid=Array.isArray(payload)&&payload.length>=w.minimum&&payload.length<=w.maximum&&new Set(payload).size===payload.length&&payload.every(n=>Number.isInteger(n)&&w.fragments[n]!==undefined);
  record=valid?payload.map(i=>w.fragments[i]).join('\n'):null;
 }else if(w.kind==='sequence'){
  valid=Array.isArray(payload)&&payload.length===w.cards.length&&new Set(payload).size===payload.length&&payload.every(n=>Number.isInteger(n)&&n>=0&&n<w.cards.length)&&(w.free||payload.every((n,i)=>n===w.answer[i]));
  record=valid?payload.map(i=>w.cards[i]).join(' → '):null;
 }else if(w.kind==='pair'){
  valid=Array.isArray(payload)&&payload.length===w.lines.length&&payload.every((n,i)=>Number.isInteger(n)&&n===w.answer[i]);
  record=valid?payload.map((n,i)=>`${w.lines[i]} —— ${w.speakers[n]}`).join('\n'):null;
 }else{
  valid=Number.isInteger(payload)&&payload===w.answer;record=valid?(w.options||w.windows)[payload]:null;
 }
 return valid?record:null;
}
export function solveLiteraryWork(s,id,payload){
 const p=literaryProgress(s,id),story=literaryStories[id];
 if(!story||s.place!==id||p?.stage!=='active')return fail('Begin this encounter in its region.');
 if(p.work)return fail('Fieldwork is complete. Submitting again will not repeat rewards.');
 if(p.read.length!==story.evidence.length)return fail('Read all three sources first; one account cannot stand for all evidence.');
 const w=story.work,record=literaryWorkRecord(w,payload),valid=record!==null;
 if(!valid)return fail(w.kind==='allocate'?'Check the total and minimum needs. All quantities must be whole numbers.':w.kind==='compose'?'Choose the required number of different fragments. Click order is preserved.':'This arrangement conflicts with the sources. Read them again before treating an unsupported claim as established.');
 p.work={kind:w.kind,answer:clone(payload),record};advance(s,w.wait||25);p.workCompleted={day:s.day,minute:s.minutes};log(s,`${regionById[id].zh} fieldwork: ${record}`);return ok('Fieldwork complete. Decide with the people involved what follows.');
}
export function requestPrivateConversation(s){
 const p=literaryProgress(s,'motor');
 if(s.place!=='motor'||p?.choice!=='consent')return fail('The traveler has not invited contact through the desk.');
 if(s.minutes>1400)return fail('It is too late for a private visit tonight. Ask again tomorrow.');
 if(p.sceneConsent?.guestConversation&&p.sceneConsent.day===s.day&&p.sceneConsent.untilMinute>s.minutes)return fail('The traveler has already accepted a short private conversation.');
 p.sceneConsent={guestConversation:true,day:s.day,untilMinute:Math.min(1439,s.minutes+35)};advance(s,5);log(s,'The traveler answered the optional conversation note herself. She agreed to a short private meeting; the letter and any reply remain hers.');
 return ok('The traveler accepts a short private conversation. “I have the envelope. We can speak by the office; leave the caller out of it.”');
}
export function arrangeQuietVisit(s){
 const p=literaryProgress(s,'sanatorium');
 if(s.place!=='sanatorium'||!p?.work)return fail('Ask Elise after making the arrangement around her quiet hour.');
 if(p.visit?.accepted&&(p.visit.day>s.day||p.visit.day===s.day&&p.visit.endMinute>s.minutes))return fail('The accepted visit is already in the diary.');
 const completed=p.workCompleted||{day:s.day,minute:s.minutes};
 let day=s.day,startMinute=Math.max(1080,Math.ceil(completed.minute+60-(s.day-completed.day)*1440),Math.ceil(s.minutes+5));
 if(startMinute+20>1170){day++;startMinute=1080;}
 p.workCompleted??=completed;p.visit={accepted:true,day,startMinute,endMinute:startMinute+20};advance(s,5);
 log(s,`Elise accepted a twenty-minute visit on day ${day}, at ${Math.floor(startMinute/60)}:${String(startMinute%60).padStart(2,'0')}, after her protected hour.`);
 return ok(day===s.day?'Elise agrees to a short visit at dusk. Her quiet hour stays empty.':'Elise prefers tomorrow evening. The invitation is recorded; nothing occupies her quiet hour today.');
}
export function waitForQuietVisit(s){
 const p=literaryProgress(s,'sanatorium'),visit=p?.visit;
 if(s.place!=='sanatorium'||!visit?.accepted)return fail('There is no accepted visit to wait for.');
 if(visit.day!==s.day)return fail('The visit is on another day. Return at the agreed time.');
 if(s.minutes>=visit.endMinute)return fail('The agreed visit has ended. Ask Elise about another evening.');
 advance(s,Math.max(0,visit.startMinute-s.minutes));return ok('You waited in the common room. Elise’s protected hour has passed; her visitor is here for the agreed short visit.');
}
export function chooseLiteraryEnding(s,id,choiceId){
 const p=literaryProgress(s,id),r=regionById[id],story=literaryStories[id],choice=story?.choices.find(c=>c.id===choiceId);
 if(!r||s.place!==id||p?.stage!=='active'||!p.work||!choice)return fail('Complete the sources and fieldwork before making this choice.');
 if(id==='railway'&&!s.flags.bridge)return fail('Records do not replace repair. Mend the actual bridge before completing the handover.');
 p.choice=choiceId;p.stage='resolved';p.resolvedDay=s.day;
 if(r.ingredientId&&itemDefs[r.ingredientId])addItem(s,r.ingredientId,4);
 if(id==='mountains'){
  s.flags.mountainRecipe=true;s.flags.photo=true;if(!(s.inventory.photo||0))addItem(s,'photo');
  if(!s.layouts.lobby.some(o=>o.type==='photo')&&!(s.furnitureStock.photo||0))s.furnitureStock.photo=1;
 }else if(id==='railway')s.flags.forestRecipe=true;
 else{s.flags[`recipe_${id}`]=true;s.furnitureStock[r.furnitureId]=(s.furnitureStock[r.furnitureId]||0)+1;}
 remember(s,r.characterId,`In “${story.title}” you chose: ${choice.label}`);advance(s,15);
 return ok('Choice and provenance saved. Return home to continue through letters and returning guests.');
}
function settleLiteraryHome(s,id){
 const p=literaryProgress(s,id),r=regionById[id];if(!r||p?.stage!=='resolved')return false;
 p.stage='complete';p.completedDay=s.day;p.mailDay=s.day+1;p.returnDay=s.day+1;s.flags[`completed_${id}`]=true;
 log(s,`Brought home “${literaryStories[id].title}”: ${literaryStories[id].choices.find(c=>c.id===p.choice).outcome}`);return true;
}
export function gatherLiteraryIngredient(s){
 const r=regionById[s.place];if(!r?.ground)return fail('This regional ingredient is not available here.');
 const key='literary:'+r.id;if(s.daily.gathered.includes(key))return fail('You have gathered here today. Leave some for the next visitor.');
 s.daily.gathered.push(key);addItem(s,r.ingredientId,3);advance(s,12);return ok(`Gathered 3 ${r.ingredient}. Return another day; the recipe can be used in the hotel kitchen.`);
}
export function letterFor(s,id){
 const base=letters[id];if(!base)return null;if(!base.region)return base;
 const p=literaryProgress(s,base.region),story=literaryStories[base.region],choice=story.choices.find(c=>c.id===p?.choice);
 return {...base,text:choice?`${choice.letter}\n\n— Later correspondence about “${story.title}”`:'This letter has not yet been written.'};
}
export function activateLiteraryPractice(s,id){
 const p=literaryProgress(s,id),r=regionById[id];if(!r||p?.stage!=='complete')return fail('Bring this journey home first.');
 const enabled=!s.literary.policies[id]?.enabled;s.literary.policies[id]={enabled,choice:p.choice,day:s.day};
 log(s,`${enabled?'Adopted ':'Paused '}hotel hospitality practice: ${r.practice}.`);return ok(enabled?'Practice active; its provenance and the choice are preserved together.':'Practice paused. The story and objects remain.');
}
export function hostLiteraryEvening(s){
 const option=practiceOptions(s).find(option=>['reading','early-music','late-music'].includes(option.kind));
 if(!option)return fail('Bring home a reading or music arrangement before opening House gatherings.');
 return startPracticeActivity(s,option.operationId,{});
}

function ensureHouseLedger(s){return s.literary.house??={invitations:[],activities:[]};}
function trimHouseLedger(s){
 const ledger=ensureHouseLedger(s);
 if(ledger.activities.length>80)ledger.activities=ledger.activities.slice(-80);
 const retained=new Set(ledger.activities.map(a=>a.id));
 ledger.invitations=ledger.invitations.filter(i=>i.usedBy?retained.has(i.usedBy):i.day>=s.day-1);
}
function finishHouseRecord(s,event,minute){
 if(event.status!=='active')return;
 const finished=Math.max(event.startMinute,Math.min(event.endMinute,minute));
 event.status=finished>=event.endMinute?'completed':'ended-early';event.finishedMinute=finished;event.memoriesRecorded=true;
 for(const id of event.participants){
  const left=event.departures.find(d=>d.id===id)?.minute??event.endMinute,attended=Math.min(finished,left)-event.startMinute;
  if(attended<10)continue;
  const text=left<event.endMinute?'You kept a place at the gathering and accepted an early departure without asking for a reason.':event.kind==='walk-in-meal'||event.kind==='meal-allocation'?'You offered a real meal without requiring a room booking or a hardship story.':event.kind==='reading'?'You made time for reading without a score, a required speech or a demand to publish.':'You kept the common table open without assigning anyone a compulsory turn as host.';
  remember(s,id,text);s.relationships[id]=(s.relationships[id]||0)+1;
 }
 log(s,`${event.label}: ${event.status==='completed'?'the agreed time ended':'the gathering ended early'}. ${event.participants.length} accepted invitation${event.participants.length===1?'':'s'}; ${event.portionsConsumed} prepared portion${event.portionsConsumed===1?'':'s'} shared. No admission income was collected.`);
}
function settleHouseActivities(s,minute=s.minutes){
 for(const event of s.literary?.house?.activities||[])if(event.status==='active'&&(event.day<s.day||minute>=event.endMinute))finishHouseRecord(s,event,event.endMinute);
}
export function practiceOptions(s){return houseActivityOptions(s);}
export function practiceInvitees(s,operationId){return practiceInviteeCandidates(s,operationId,todaysGuests(s));}
export function practiceActivityStatus(s){const event=activeHouseActivity(s);return event?clone(event):null;}
export function practiceActivityHistory(s){return clone(houseLedger(s).activities.slice(-12).reverse());}
export function practiceParticipants(s){return clone(activeHouseParticipants(s));}
export function isGuestResting(s,id){return guestResting(s,id);}

export function invitePracticeGuest(s,operationId,guestId){
 if(!['lobby','kitchen','dining','library'].includes(s.place))return fail('Ask from a common space in the hotel.');
 const definition=activityDefinition(s,operationId);if(!definition)return fail('This chosen practice does not offer a house gathering.');
 const option=practiceOptions(s).find(o=>o.operationId===operationId);
 if(option.sessionsUsed>=definition.limit)return fail('The available sessions for this practice are used today.');
 if(activeHouseActivity(s))return fail('Let the gathering in progress finish before asking about another session.');
 if(s.minutes<definition.window[0]-120||s.minutes+definition.minutes+5>definition.window[1])return fail('Ask closer to the displayed gathering window, with enough time left to join.');
 const candidate=practiceInvitees(s,operationId).find(c=>c.id===guestId);if(!candidate)return fail('That person is not a current guest, waiting traveler or invited local neighbor.');
 const existing=houseLedger(s).invitations.find(i=>i.operationId===operationId&&i.day===s.day&&i.guestId===guestId&&!i.usedBy&&i.response!=='withdrawn');
 if(existing)return fail(existing.response==='declined'?'They have declined this invitation today. Leave the choice with them.':'Their answer is already recorded for this session.');
 if(acceptedPracticeInvitations(s,operationId).length>=definition.capacity)return fail('The available places have accepted invitations. Keep the table within its stated capacity.');
 const reply=invitationReply(s,definition,candidate),invitation={id:'invite-'+crypto.randomUUID(),operationId,guestId,day:s.day,askedMinute:s.minutes,expiresMinute:definition.window[1],response:reply.accepted?'accepted':'declined',stayMinutes:reply.stayMinutes,text:reply.text};
 ensureHouseLedger(s).invitations.push(invitation);trimHouseLedger(s);advance(s,5);
 log(s,`${candidate.name} ${reply.accepted?'accepted':'declined'} the invitation to ${definition.label.toLowerCase()}.`);
 return ok(`${candidate.name}: ${reply.text}`,{accepted:reply.accepted,invitationId:invitation.id});
}
export function waitForPracticeWindow(s,operationId){
 const option=practiceOptions(s).find(o=>o.operationId===operationId);if(!option)return fail('Choose an active gathering practice.');
 if(!option.places.includes(s.place))return fail('Wait in the room where the gathering will happen.');
 if(activeHouseActivity(s))return fail('A gathering is already using the common room.');
 const minute=Math.max(s.minutes,option.earliestMinute);
 if(minute+option.minutes>option.window[1])return fail('There is not enough time left in this gathering window.');
 if(minute===s.minutes)return fail('The announced time has already arrived.');
 advance(s,minute-s.minutes);return ok('The announced time has arrived. The accepted invitations remain optional.');
}
export function startPracticeActivity(s,operationId,{recipeId}={}){
 settleHouseActivities(s);
 const option=practiceOptions(s).find(o=>o.operationId===operationId);if(!option)return fail('That completed choice does not offer this gathering.');
 if(!option.ready)return fail(option.reasons[0]);
 const eligible=new Set(practiceInvitees(s,operationId).map(c=>c.id)),invitations=acceptedPracticeInvitations(s,operationId);
 if(invitations.some(i=>!eligible.has(i.guestId)))return fail('One invited person is no longer available here. Ask for a fresh arrangement.');
 if(invitations.some(i=>{const q=guestQuietWindow(s,i.guestId);return q&&s.minutes<q.endMinute&&s.minutes+option.minutes>q.startMinute;}))return fail('An accepted invitation now overlaps a protected quiet hour. Keep that hour clear.');
 const meal=option.food?recipes.find(r=>r.id===(recipeId||option.prepared.find(meal=>meal.enough)?.id)&&(s.inventory[r.id]||0)>=option.portionsRequired):null;
 if(option.food&&!meal)return fail(`Choose ${option.portionsRequired} prepared portion${option.portionsRequired===1?'':'s'} of one recipe. Raw ingredients are not a shared meal.`);
 const event={id:'gathering-'+crypto.randomUUID(),operationId,route:option.route,kind:option.kind,label:option.label,place:s.place,day:s.day,startMinute:s.minutes,endMinute:s.minutes+option.minutes,status:'active',participants:invitations.map(i=>i.guestId),invitationIds:invitations.map(i=>i.id),departures:invitations.map(i=>({id:i.guestId,minute:Math.min(s.minutes+option.minutes,s.minutes+i.stayMinutes)})),recipeId:meal?.id||null,portionsConsumed:meal?option.portionsRequired:0,revenue:0,memoriesRecorded:false};
 if(meal){consume(s,{[meal.id]:option.portionsRequired});s.daily.served+=option.portionsRequired;s.totalMeals+=option.portionsRequired;}
 for(const invitation of invitations)invitation.usedBy=event.id;
 ensureHouseLedger(s).activities.push(event);trimHouseLedger(s);s.daily.literaryEvening=true;
 log(s,`${option.label} began in ${s.place==='dining'?'the dining hall':'the library'}. The room is reserved until ${Math.floor(event.endMinute/60)}:${String(Math.floor(event.endMinute%60)).padStart(2,'0')}.`);
 return ok(`${option.label} has begun. ${meal?`${option.portionsRequired} prepared portion${option.portionsRequired===1?' is':'s are'} on the table. `:''}Close the panel to spend the agreed time together; guests may leave when they said they would.`,{activityId:event.id});
}
export function finishPracticeActivity(s){
 const event=activeHouseActivity(s);if(!event)return fail('There is no gathering in progress.');
 if(s.place!==event.place)return fail('Return to the gathering room before bringing it to a close.');
 finishHouseRecord(s,event,s.minutes);return ok('The gathering is closed. Accepted departures need no explanation; food already served stays served.');
}
export function stayUntilPracticeEnds(s){
 const event=activeHouseActivity(s);if(!event)return fail('There is no gathering in progress.');
 if(s.place!==event.place)return fail('Return to the gathering room to spend the agreed time there.');
 advance(s,event.endMinute-s.minutes);return ok('You stayed until the agreed end. Those who left earlier were free to go.');
}
export function setGuestQuietHours(s,guestId,startMinute,endMinute){
 if(!['lobby','dining','library'].includes(s.place))return fail('Arrange a quiet hour from a hotel common space.');
 if(!activeHouseRules(s).guestQuietSelection)return fail('Bring home the guest-selected quiet-hour arrangement first.');
 const room=s.rooms.find(r=>r.guest?.id===guestId);if(!room)return fail('Ask a guest who is currently staying in the hotel.');
 const guest=guestPool.find(g=>g.id===guestId);
 if(!['quiet','writing'].includes(guest?.preference))return fail('“Thank you, but I do not need a reserved quiet hour today.”');
 if(!Number.isInteger(startMinute)||!Number.isInteger(endMinute)||startMinute<Math.ceil(s.minutes+5)||startMinute<540||endMinute>1260||endMinute-startMinute<30||endMinute-startMinute>120)return fail('Offer a future quiet window of thirty to one hundred twenty minutes, between 9 AM and 9 PM.');
 if(room.guest.quietWindow?.day===s.day)return fail('Their quiet window is already agreed for today. Keep that promise rather than moving it for an event.');
 if(activeHouseActivity(s)?.participants.includes(guestId))return fail('Let the current gathering end before agreeing a different quiet period.');
 room.guest.quietWindow={day:s.day,startMinute,endMinute};room.guest.quietHours=true;room.guest.satisfaction=Math.min(100,room.guest.satisfaction+4);
 remember(s,guestId,'You asked about a quiet window and kept its start and end in the diary.');advance(s,5);
 return ok(`${room.guest.name} accepts the quiet window. Invitations during it will wait; nothing is required in return.`);
}
function migrateLiteraryLanguage(s){
 if(s.literary.language==='en')return;
 if(s.literary.language!==undefined)throw new Error('Unsupported literary language');
 const hasHan=text=>/\p{Script=Han}/u.test(String(text));
 for(const [id,p]of Object.entries(s.literary.progress||{}))if(p?.work&&literaryStories[id]){
  const record=literaryWorkRecord(literaryStories[id].work,p.work.answer);
  if(record===null)throw new Error('Invalid legacy fieldwork');
  p.work.record=record;
 }
 for(const [place,objects]of Object.entries(s.layouts))for(const obj of objects){
  if(obj.label&&hasHan(obj.label))obj.label=baseLayouts[place]?.find(o=>o.id===obj.id)?.label||objectDef(obj.type)?.name||'Inspect';
  if(obj.memory&&hasHan(obj.memory)){
   const region=allLiteraryRegions.find(r=>r.furnitureId===obj.type),p=region&&s.literary.progress[region.id],ending=p&&literaryStories[region.id].choices.find(c=>c.id===p.choice);
   if(ending)obj.memory=`${furnitureDefs[obj.type].story}\n\nBrought home on day ${p.completedDay||s.day}. Your choice: ${ending.label}\n${ending.outcome}`;
  }
 }
 for(const [id,entries]of Object.entries(s.memories))s.memories[id]=entries.filter(text=>!hasHan(text));
 s.journal=s.journal.filter(entry=>!hasHan(entry.text));
 for(const [id,p]of Object.entries(s.literary.progress||{})){
  const region=regionById[id],ending=region&&literaryStories[id].choices.find(c=>c.id===p.choice);
  if(ending)remember(s,region.characterId,`In “${literaryStories[id].title}” you chose: ${ending.label}`);
 }
 for(const room of s.rooms)if(room.guest){const g=guestPool.find(g=>g.id===room.guest.id);if(g){room.guest.name=g.name;if(room.guest.label)room.guest.label=g.label;}}
 s.literary.language='en';
}
function validateLiteraryState(value){
 if(!value||typeof value!=='object'||[value.studied,value.progress,value.policies].some(v=>!v||typeof v!=='object'||Array.isArray(v)))throw new Error('Invalid literary state');
 for(const [id,read]of Object.entries(value.studied))if(!allLiteraryRegions.some(r=>r.book===id)||typeof read!=='boolean')throw new Error('Invalid reading record');
 for(const [id,p]of Object.entries(value.progress)){
  const r=regionById[id],story=literaryStories[id];if(!r||!p||!['active','resolved','complete'].includes(p.stage)||!Array.isArray(p.read)||new Set(p.read).size!==p.read.length||p.read.some(n=>!Number.isInteger(n)||!story.evidence[n])||typeof p.hosted!=='boolean')throw new Error('Invalid literary progress');
  if(p.choice!==null&&!story.choices.some(c=>c.id===p.choice))throw new Error('Invalid literary choice');
  if(p.stage!=='active'&&(!p.choice||!p.work||p.read.length!==3))throw new Error('Incomplete literary resolution');
  if(!Number.isInteger(p.visitedDay)||p.visitedDay<1)throw new Error('Invalid literary visit');
  if(p.workCompleted&&(!p.work||!Number.isInteger(p.workCompleted.day)||p.workCompleted.day<1||!Number.isFinite(p.workCompleted.minute)||p.workCompleted.minute<0||p.workCompleted.minute>=1440))throw new Error('Invalid fieldwork time');
  if(p.visit&&(id!=='sanatorium'||!p.workCompleted||p.visit.accepted!==true||!Number.isInteger(p.visit.day)||p.visit.day<1||!Number.isFinite(p.visit.startMinute)||!Number.isFinite(p.visit.endMinute)||p.visit.startMinute<1080||p.visit.endMinute>1170||p.visit.endMinute<=p.visit.startMinute||p.visit.endMinute-p.visit.startMinute>30||p.visit.day*1440+p.visit.startMinute-p.workCompleted.day*1440-p.workCompleted.minute<60))throw new Error('Invalid accepted visit');
  if(p.sceneConsent&&(id!=='motor'||p.choice!=='consent'||typeof p.sceneConsent.guestConversation!=='boolean'||!Number.isInteger(p.sceneConsent.day)||p.sceneConsent.day<1||!Number.isFinite(p.sceneConsent.untilMinute)||p.sceneConsent.untilMinute<0||p.sceneConsent.untilMinute>=1440))throw new Error('Invalid private conversation');
  if(p.stage==='active'&&p.choice!==null)throw new Error('Invalid active choice');
  if(p.stage==='complete'&&(!Number.isInteger(p.completedDay)||!Number.isInteger(p.mailDay)||!Number.isInteger(p.returnDay)))throw new Error('Invalid literary dates');
  if(p.work&&(p.read.length!==3||p.work.kind!==story.work.kind||typeof p.work.record!=='string'||p.work.record!==literaryWorkRecord(story.work,p.work.answer)))throw new Error('Invalid literary work');
 }
 for(const [id,p]of Object.entries(value.policies))if(!regionById[id]||typeof p?.enabled!=='boolean'||value.progress[id]?.stage!=='complete'||p.choice!==undefined&&p.choice!==value.progress[id].choice)throw new Error('Invalid hotel practice');
}
