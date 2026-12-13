// Executable house-gathering rules. These cover a deliberate first group of
// literary practices; the remaining production proposals stay unimplemented.
import {characters,guestPool,recipes,furnitureDefs} from './content.mjs';
import {practiceEffects,practiceOperations} from './practice-rules.mjs';

const homePlaces=new Set(['lobby','kitchen','dining','library']);
const localNeighbors=['arthur','june','nora'];
const activityTypes={
 open_rota:{label:'The common table',kind:'shared-table',minutes:30,capacity:2,minimum:2,places:['dining','library'],window:[540,1200],limit:2,food:false,locals:true},
 shared_meal:{label:'One place without registration',kind:'walk-in-meal',minutes:15,capacity:1,minimum:1,places:['dining'],window:[660,1200],limit:1,food:true,arrivals:true},
 bounded_hot_meal:{label:'A hot meal by the door',kind:'walk-in-meal',minutes:15,capacity:1,minimum:1,places:['dining'],window:[660,1200],limit:1,food:true,arrivals:true},
 visible_aid_allocation:{label:'The counted meal table',kind:'meal-allocation',minutes:15,capacity:1,minimum:1,places:['dining'],window:[660,1200],limit:1,food:true,arrivals:true},
 unranked_reading:{label:'An hour without a prize',kind:'reading',minutes:45,capacity:3,minimum:0,places:['library','dining'],window:[990,1110],limit:1,food:true},
 no_summary_gathering:{label:'Pages without a final speech',kind:'reading',minutes:30,capacity:3,minimum:0,places:['library','dining'],window:[990,1140],limit:1,food:true},
 early_music_window:{label:'Leo’s early set',kind:'early-music',minutes:30,capacity:4,minimum:1,places:['dining'],window:[960,1080],limit:1,food:true,performer:'leo',notice:15},
 unquestioned_exit:{label:'Music with an open door',kind:'late-music',minutes:30,capacity:4,minimum:1,places:['dining'],window:[1140,1260],limit:1,food:true,performer:'leo',notice:15}
};

export const implementedActivityTypes=Object.freeze(Object.keys(activityTypes));
export const practiceRuntimeCoverage=Object.freeze({
 activityTypes:implementedActivityTypes,
 directTransactionTypes:['pooled_purchasing'],
 bookingRecordModes:['no_confirmation','recipient_controlled_reply','ordinary_room'],
 guestSelectedQuietWindow:true,
 remaining:'Other practiceOperations, including a full caller/reply interaction for the recorded privacy modes, remain proposals until their own engine, UI and acceptance work is completed.'
});

export function activePracticeOperation(state,id){
 return practiceEffects(state).operations.find(operation=>operation.id===id)||null;
}
export function activeHouseRules(state){
 const operations=practiceEffects(state).operations;
 return {
  supplyDiscount:operations.some(o=>o.type==='pooled_purchasing')?1:0,
  correspondenceMode:operations.some(o=>o.type==='no_confirmation')?'no-confirmation':operations.some(o=>o.type==='recipient_controlled_reply')?'recipient-controlled-reply':null,
  guestQuietSelection:operations.some(o=>o.type==='guest_quiet_window'),
  ordinaryRestBooking:operations.some(o=>o.type==='ordinary_room'),
  operations
 };
}
export function activityDefinition(state,id){
 const operation=activePracticeOperation(state,id),definition=operation&&activityTypes[operation.type];
 return definition?{...structuredClone(definition),operationId:id,route:operation.route,type:operation.type}:null;
}
export function houseLedger(state){
 return state.literary?.house||{invitations:[],activities:[]};
}
export function guestQuietWindow(state,id){
 const guest=state.rooms.find(room=>room.guest?.id===id)?.guest,window=guest?.quietWindow;
 return window?.day===state.day?window:null;
}
export function guestResting(state,id){
 const window=guestQuietWindow(state,id);return !!window&&state.minutes>=window.startMinute&&state.minutes<window.endMinute;
}
export function activeHouseActivity(state){
 return houseLedger(state).activities.find(activity=>activity.status==='active'&&activity.day===state.day&&state.minutes>=activity.startMinute&&state.minutes<activity.endMinute)||null;
}
export function activeHouseParticipants(state){
 const event=activeHouseActivity(state);if(!event)return [];
 return event.participants.filter(id=>state.minutes<(event.departures.find(d=>d.id===id)?.minute??event.endMinute)).map((id,index)=>{
  const piano=id==='leo'&&state.layouts[event.place]?.find(obj=>obj.type==='piano'),definition=piano&&furnitureDefs[piano.type];
  const anchor=piano?{x:piano.x+(definition?.w||2.4)/2,y:piano.y+.8}:{x:14.5+(index%2)*2.4,y:12.3+Math.floor(index/2)*2.2};
  return {id,place:event.place,activityId:event.id,operationId:event.operationId,kind:event.kind,...anchor};
 });
}
export function acceptedPracticeInvitations(state,id){
 return houseLedger(state).invitations.filter(i=>i.operationId===id&&i.day===state.day&&i.response==='accepted'&&!i.usedBy&&state.minutes<i.expiresMinute);
}
export function practiceInviteeCandidates(state,id,arrivals=[]){
 const definition=activityDefinition(state,id);if(!definition)return [];
 let ids=definition.locals?localNeighbors:definition.arrivals?arrivals.map(g=>g.id):state.rooms.filter(r=>r.guest).map(r=>r.guest.id);
 if(definition.performer)ids=[definition.performer,...ids.filter(id=>id!==definition.performer)];
 return [...new Set(ids)].map(id=>{
  const person=characters.find(c=>c.id===id),guest=guestPool.find(g=>g.id===id);
  return {id,name:person?.name||guest?.name||id,role:id===definition.performer?'performer':definition.locals?'neighbor':definition.arrivals?'traveler':'guest',preference:guest?.preference||person?.preference||'',quietWindow:guestQuietWindow(state,id),invitation:houseLedger(state).invitations.filter(i=>i.operationId===definition.operationId&&i.day===state.day&&i.guestId===id).at(-1)||null};
 });
}
export function invitationReply(state,definition,candidate){
 const start=Math.max(state.minutes,definition.window[0]),quiet=candidate.quietWindow;
 if(quiet&&start<quiet.endMinute&&start+definition.minutes>quiet.startMinute)return {accepted:false,text:'“That is the quiet hour I asked you to keep. Another time, perhaps.”',stayMinutes:0};
 if(candidate.role==='performer')return {accepted:true,text:'“Give me a little notice. I will play for half an hour, and nobody needs to explain an early exit.”',stayMinutes:definition.minutes};
 if(candidate.role==='neighbor')return {accepted:true,text:candidate.id==='nora'?'“I can put the postbag down for twenty minutes. Keep a place; no speeches.”':'“I can join you for twenty minutes. Leave the rest of the table free for someone else.”',stayMinutes:Math.min(20,definition.minutes)};
 if(candidate.role==='traveler')return {accepted:true,text:'“A meal would be welcome. I am not looking for a room tonight; I can stay for a quarter of an hour.”',stayMinutes:definition.minutes};
 if(definition.kind==='reading'){
  const accepted=['quiet','writing'].includes(candidate.preference);
  return {accepted,text:accepted?'“I would like that. I may read quietly; you need not ask me to explain my pages.”':'“Thank you. I would rather keep this afternoon to myself.”',stayMinutes:accepted?definition.minutes:0};
 }
 const accepted=['warm','garden','affordable'].includes(candidate.preference);
 return {accepted,text:accepted?'“I can come for the first fifteen minutes. Please leave me free to go afterwards.”':'“I think I will miss the music this evening. Please do not save a seat for me.”',stayMinutes:accepted?Math.min(15,definition.minutes):0};
}

export function houseActivityOptions(state){
 const ledger=houseLedger(state),active=activeHouseActivity(state),prepared=recipes.filter(r=>(state.inventory[r.id]||0)>0).map(r=>({id:r.id,name:r.name,portions:state.inventory[r.id]}));
 return practiceEffects(state).operations.flatMap(operation=>{
  const definition=activityDefinition(state,operation.id);if(!definition)return [];
  const invitations=acceptedPracticeInvitations(state,operation.id),today=ledger.activities.filter(a=>a.operationId===operation.id&&a.day===state.day),portionsRequired=definition.food?Math.max(1,invitations.length):0,reasons=[];
  if(!definition.places.includes(state.place))reasons.push(`Use ${definition.places.map(p=>p==='dining'?'the dining hall':'the library').join(' or ')}.`);
  if(state.minutes<definition.window[0]||state.minutes+definition.minutes>definition.window[1])reasons.push('Begin and finish inside the displayed time window.');
  if(today.length>=definition.limit)reasons.push('The available sessions for this practice are used today.');
  if(active)reasons.push('The common room already has a gathering in progress.');
  if(definition.food&&!prepared.some(meal=>meal.portions>=portionsRequired))reasons.push(`Prepare ${portionsRequired} portion${portionsRequired===1?'':'s'} of the same dish, one for each attending person.`);
  if(invitations.length<definition.minimum)reasons.push(`Wait for ${definition.minimum} accepted invitation${definition.minimum===1?'':'s'}.`);
  const performer=definition.performer&&invitations.find(i=>i.guestId===definition.performer);
  if(definition.performer&&!performer)reasons.push('Ask Leo before announcing his set.');
  if(performer&&state.minutes<performer.askedMinute+definition.notice)reasons.push('Give Leo the promised fifteen minutes of notice.');
  return [{...definition,description:operation.description,invitations:structuredClone(invitations),sessionsUsed:today.length,portionsRequired,prepared:prepared.map(meal=>({...meal,requiredPortions:portionsRequired,enough:meal.portions>=portionsRequired})),ready:reasons.length===0,reasons,earliestMinute:Math.max(definition.window[0],performer?performer.askedMinute+definition.notice:0),canInvite:homePlaces.has(state.place)&&!active&&today.length<definition.limit&&state.minutes>=definition.window[0]-120&&state.minutes+definition.minutes<=definition.window[1]}];
 });
}

export function validateHousePracticeState(state){
 if(state.literary.house===undefined)state.literary.house={invitations:[],activities:[]};
 const house=state.literary.house;
 const validPerson=id=>guestPool.some(g=>g.id===id)||localNeighbors.includes(id)||id==='leo';
 const minute=n=>Number.isFinite(n)&&n>=0&&n<1440;
 const positiveDay=n=>Number.isInteger(n)&&n>=1&&n<=state.day;
 const validOperation=id=>practiceOperations.some(o=>o.id===id&&activityTypes[o.type]&&state.literary.progress[o.route]?.stage==='complete'&&state.literary.progress[o.route].choice===o.choice);
 if(!house||typeof house!=='object'||Array.isArray(house)||!Array.isArray(house.invitations)||!Array.isArray(house.activities)||house.invitations.length>600||house.activities.length>120)throw new Error('Invalid house gathering ledger');
 const invitations=new Map(),activities=new Map();
 for(const i of house.invitations){
  if(!i||typeof i.id!=='string'||i.id.length>90||invitations.has(i.id)||!validOperation(i.operationId)||!validPerson(i.guestId)||!positiveDay(i.day)||!minute(i.askedMinute)||!minute(i.expiresMinute)||i.expiresMinute<=i.askedMinute||!['accepted','declined','withdrawn'].includes(i.response)||!Number.isInteger(i.stayMinutes)||i.stayMinutes<0||i.stayMinutes>45||i.response==='accepted'&&i.stayMinutes===0||i.response!=='accepted'&&i.stayMinutes!==0||typeof i.text!=='string'||i.text.length>1000||i.usedBy!==undefined&&typeof i.usedBy!=='string')throw new Error('Invalid house invitation');
  invitations.set(i.id,i);
 }
 for(const a of house.activities){
  const operation=practiceOperations.find(o=>o.id===a?.operationId),def=operation&&activityTypes[operation.type];
  if(!a||typeof a.id!=='string'||a.id.length>90||activities.has(a.id)||!validOperation(a.operationId)||a.route!==operation.route||a.kind!==def.kind||a.label!==def.label||!positiveDay(a.day)||!def.places.includes(a.place)||!minute(a.startMinute)||!minute(a.endMinute)||Math.abs(a.endMinute-a.startMinute-def.minutes)>.001||a.startMinute<def.window[0]||a.endMinute>def.window[1]||!['active','completed','ended-early'].includes(a.status)||!Array.isArray(a.participants)||new Set(a.participants).size!==a.participants.length||a.participants.length<def.minimum||a.participants.length>def.capacity||a.participants.some(id=>!validPerson(id))||!Array.isArray(a.invitationIds)||a.invitationIds.length!==a.participants.length||new Set(a.invitationIds).size!==a.invitationIds.length||!Array.isArray(a.departures)||a.departures.length!==a.participants.length||a.departures.some((d,index)=>d.id!==a.participants[index]||!minute(d.minute)||d.minute<a.startMinute||d.minute>a.endMinute)||def.food&&(!recipes.some(r=>r.id===a.recipeId)||a.portionsConsumed!==Math.max(1,a.participants.length))||!def.food&&(a.recipeId!==null||a.portionsConsumed!==0)||a.revenue!==0||typeof a.memoriesRecorded!=='boolean')throw new Error('Invalid house activity');
  for(let j=0;j<a.participants.length;j++){
   const invitation=invitations.get(a.invitationIds[j]);
   if(!invitation||invitation.usedBy!==a.id||invitation.guestId!==a.participants[j]||invitation.operationId!==a.operationId||invitation.day!==a.day||invitation.response!=='accepted'||invitation.expiresMinute<=a.startMinute||invitation.askedMinute>a.startMinute||a.departures[j].minute!==Math.min(a.endMinute,a.startMinute+invitation.stayMinutes))throw new Error('Unconfirmed gathering participant');
  }
  if(def.performer&&!a.participants.some(id=>id===def.performer))throw new Error('Missing gathering performer');
  if(def.performer){const invitation=invitations.get(a.invitationIds[a.participants.indexOf(def.performer)]);if(a.startMinute<invitation.askedMinute+def.notice)throw new Error('Missing musician notice');}
  if(a.status==='active'&&(a.day!==state.day||a.startMinute>state.minutes||a.memoriesRecorded))throw new Error('Invalid active gathering');
  if(a.status!=='active'&&(!minute(a.finishedMinute)||a.finishedMinute<a.startMinute||a.finishedMinute>a.endMinute||!a.memoriesRecorded))throw new Error('Invalid completed gathering');
  if(a.status==='completed'&&a.finishedMinute!==a.endMinute||a.status==='ended-early'&&a.finishedMinute>=a.endMinute)throw new Error('Invalid gathering completion time');
  activities.set(a.id,a);
 }
 if([...activities.values()].filter(a=>a.status==='active').length>1)throw new Error('Overlapping house gatherings');
 const pending=new Map();
 for(const invitation of invitations.values())if(!invitation.usedBy&&invitation.response==='accepted'){
  const key=invitation.operationId+':'+invitation.day,group=pending.get(key)||new Set(),operation=practiceOperations.find(o=>o.id===invitation.operationId);
  if(group.has(invitation.guestId)||group.size>=activityTypes[operation.type].capacity)throw new Error('Overbooked house invitation');group.add(invitation.guestId);pending.set(key,group);
 }
 for(const i of invitations.values())if(i.usedBy&&!activities.has(i.usedBy))throw new Error('Orphaned house invitation');
 const counts=new Map();for(const a of activities.values()){const key=a.operationId+':'+a.day,operation=practiceOperations.find(o=>o.id===a.operationId),limit=activityTypes[operation.type].limit;counts.set(key,(counts.get(key)||0)+1);if(counts.get(key)>limit)throw new Error('Repeated daily gathering');}
 for(const room of state.rooms)if(room.guest?.quietWindow){const q=room.guest.quietWindow;if(!positiveDay(q.day)||!minute(q.startMinute)||!minute(q.endMinute)||q.endMinute-q.startMinute<30||q.endMinute-q.startMinute>120||q.startMinute<540||q.endMinute>1260)throw new Error('Invalid guest quiet window');}
}
