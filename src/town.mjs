// Original Maplewood stories. No engine dependency: successful actions return the
// time the caller must spend; daily settlement owns only the town's contracts.
const SEASONS=['Autumn','Winter','Spring','Summer'];
const LOCALS=['arthur','nora','theo','june'];
const NAMES={arthur:'Arthur Bell',nora:'Nora Das',theo:'Theo Chen',june:'June Alder'};
const START=Date.UTC(1975,9,14),DAY=86400000;
export function calendarFor(day){
 if(!Number.isInteger(day)||day<1||day>100000)throw Error('Invalid calendar day');
 const d=new Date(START+(day-1)*DAY),month=d.getUTCMonth();
 return {year:d.getUTCFullYear(),month:month+1,date:d.getUTCDate(),weekday:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getUTCDay()],season:month>=8&&month<=10?'Autumn':month===11||month<=1?'Winter':month<=4?'Spring':'Summer'};
}
export const seasonFor=day=>calendarFor(day).season;
// A promise is specific work, never an invitation to publish another person's
// private writing. Later chapters remember how the previous work actually went.
const STORIES={
 arthur:[
  ['The book with two owners','Arthur has found your grandfather’s name under someone else’s on a flyleaf. Neither has been crossed out. “A sale would be simpler,” he says. “But it would not tell us whose book it was.” He asks for an afternoon tracing the lending slips, without copying the private notes.','Sort the lending slips together',0,0,45,'You find three borrowers and no final owner. Arthur makes a new slip: held in common, ask before taking. He puts your name beside his, in pencil.'],
  ['The shop after the last bus','Arthur turns the OPEN sign round before admitting he has forgotten why he came downstairs. The kettle is still warm. He asks you to cover one afternoon at the shop so he can visit his sister. “Do not tell everyone I am retiring. I haven’t decided.”','Cover the bookshop for an afternoon',0,0,90,'Arthur returns with a paper bag of biscuits and a bus ticket folded into quarters. He asks which books people touched, rather than which ones sold.'],
  ['A shelf for unfinished things','A reader has returned a novel with a note: I cannot finish this now. Arthur wants a shelf where unfinished books may wait without becoming recommendations for strangers. He asks you to pay for plain cards and help write a lending rule.','Write the rule and buy plain cards',8,0,40,'The first card says: you may leave this here; nobody owes an account of why. Arthur declines to put a quotation above it.'],
  ['The price on the window','A dealer offers Arthur a good price for the whole stock. Arthur wants you to count the hotel’s borrowed books before he answers. “If I stay, let it be a decision. Don’t turn me into a landmark.”','Audit the hotel loans with Arthur',0,0,60,'The count is short by one. Arthur writes to its borrower instead of replacing it. He keeps the shop for another year, with Wednesdays closed.']
 ],
 nora:[
  ['Return address','Nora has a packet returned from the hotel, addressed to someone who left in spring. The forwarding line is blank. She will not let you open it to look for a clue. There are old delivery receipts you can compare instead.','Check the receipts without opening the packet',0,0,35,'A receipt leads to a forwarding instruction, still sealed. Nora copies only the address. “That is enough of somebody else’s life for today.”'],
  ['The snowbound round','The lower lane is passable on foot. Nora has three registered letters and a tired ankle. She asks you to walk the round with her, not to take the mail away alone.','Walk the lower delivery round together',0,0,75,'You hold the umbrella while Nora obtains each signature. At the last gate she lets you carry the empty bag. It is much lighter than you expected.'],
  ['A reply, not a display','The school wants a display of beautiful letters. Nora has offered only envelopes whose senders agreed. She asks you to help contact the remaining families; a refusal must leave no gap labelled with a name.','Help obtain the families’ permission',6,0,50,'Two families agree. One does not. Nora changes the shape of the display so nobody can tell where the third envelope would have been.'],
  ['An empty pigeonhole','A delivery route is being merged. Nora could leave her keys at the depot and be finished. Instead she wants to tell each household who will come next. She asks you to accompany her final local round.','Join Nora’s handover round',0,0,80,'At the hotel she introduces the new carrier by name. Later you find her old sorting label on the desk, blank side uppermost. She has kept the keys to her own house.']
 ],
 theo:[
  ['The handrail test','Theo rests his weight on the back stair rail. It moves. He has not brought a story about the old hotel; he has brought a pencil and a list of joints that need checking. He asks you to help him inspect the rail before guests use it.','Supply cedar and work on the handrail',0,2,60,'You work the loose joint out instead of hiding it under varnish. Theo marks the underside with today’s date. “So the next person knows where to begin.”'],
  ['The part that does not fit','A railway bench is waiting under Theo’s tarpaulin. A replacement brace fits the drawing but not the wood. He asks for help making a second template, with the old mistakes left visible.','Cut and test a second brace',0,2,70,'The second brace holds. Theo hangs both templates on one nail. He writes the reason for the change on the back, where weather cannot get at it.'],
  ['A trade, not a favor','Theo’s apprentice did most of the repair everyone has thanked him for. He wants a proper paid work record and asks you to contribute to the apprentice’s first independent inspection.','Pay for an apprentice-led inspection',18,0,55,'The apprentice finds a hinge Theo missed. He signs beneath her report. The bill carries her name first and yours only as the customer.'],
  ['The station bench','The repaired bench is ready for the station. Theo asks you to help carry it rather than hold an unveiling. Ben will decide where passengers actually need to sit.','Carry the bench and test its placement',0,1,85,'Ben moves it twice before sitting down. Theo does not argue. On the return walk he tells you the first bench he made was too narrow for his father’s coat.']
 ],
 june:[
  ['What the frost leaves','June marks the garden beds with short sticks. “Not everything sleeping is dead.” She asks for help recording which plants remain, before anyone clears the beds for the hotel’s winter view.','Make the autumn garden record',0,0,40,'The list is longer than the border looks. June asks you to leave one ugly clump standing. In its shelter you find three green shoots.'],
  ['The north-facing wall','June has wrapped the tender pots, but one sheltered corner collects freezing water. She wants drainage measured before anyone orders new plants. She asks you to help lift the pots and test the fall.','Build a raised winter support',0,2,65,'The water runs clear of the roots. June writes down where it went. “Next winter we will have forgotten. The wall won’t.”'],
  ['A name on the planting plan','A nursery offers a tidy hedge where the old mixed border stood. June brings last autumn’s record. She asks you to fund small replacements and leave room for plants that return late.','Buy replacements after checking the record',12,0,55,'The new plan has several empty spaces. June labels one: wait until May. A guest asks why the garden is unfinished. “Because it is April,” she says.'],
  ['Who waters on Sunday','June has a chance to work away for a month. She asks for a watering rota that gives each person a day off, including whoever writes it. She will not accept a promise that you will do everything yourself.','Agree a shared watering rota',0,0,70,'Your name fills two squares, not seven. June leaves the notebook on the garden shelf. The first Sunday she is away, another handwriting appears beside yours.']
 ]
};
const PROJECTS={
 'repair-contract':{title:'The maintenance agreement',text:'Theo offers a standing inspection agreement. Each morning, while enabled, he repairs at most one vacant damaged room using one of your cedar timbers. Occupied rooms are left alone. The joining fee pays for his inspection time.',money:35,timber:2,minutes:60,need:s=>(s.totalGuests||0)>=2,reason:'Welcome two paying guests first.'},
 housekeeping:{title:'A manageable housekeeping round',text:'Clara arranges a paid early cleaning round. Each morning, while enabled and you have $1, one vacant dirty room is cleaned for $1. This does not service occupied rooms or erase guests’ complaints.',money:25,timber:0,minutes:45,need:s=>keptCount(s)>=1,reason:'Keep one promise to a neighbor first.'},
 'book-exchange':{title:'The lending-house partnership',text:'Arthur offers the hotel a paid place on the bookshop’s route. At most once every seven days, after two additional paying arrivals, the shop pays $8 for the hotel’s lending desk. There is no back pay for absent guests.',money:20,timber:0,minutes:60,need:s=>keptCount(s,'arthur')>=1&&(s.totalGuests||0)>=4,reason:'Keep a promise to Arthur and welcome four paying guests.'},
 yearbook:{title:'A year of keeping a house',text:'Nora will bind a private working copy of the hotel’s first year: every neighbor represented, a promise kept in each season, and at least twenty paying guests. This is an operating record, not permission to print anyone’s letters. The town pays a single $90 documentation grant after binding costs.',money:20,timber:0,minutes:90,need:s=>LOCALS.every(id=>keptCount(s,id)>0)&&SEASONS.every(season=>records(s).some(r=>r.season===season&&r.status==='kept'))&&(s.totalGuests||0)>=20,reason:'Keep promises in all four seasons, include all four neighbors, and welcome twenty paying guests.'}
};
const records=s=>s.town?.stories??[];
const keptCount=(s,id)=>records(s).filter(r=>r.status==='kept'&&(!id||r.local===id)).length;
const ensure=s=>s.town??={version:1,stories:[],projects:{},lastSettledDay:0};
const key=(local,season)=>`${local}:${season}`;
const story=(local,season)=>STORIES[local][SEASONS.indexOf(season)];
const failure=message=>({ok:false,message,minutes:0});
function note(s,local,text){
 s.memories??={};s.memories[local]??=[];if(!s.memories[local].includes(text))s.memories[local].push(text);
 s.journal??=[];s.journal.unshift({day:s.day,text});s.journal.length=Math.min(120,s.journal.length);
}
function relation(s,id,amount){s.relationships??={};s.relationships[id]=Math.max(0,(s.relationships[id]||0)+amount);}
function costReason(s,money,timber,minutes){
 if((s.money||0)<money)return `Needs $${money}.`;
 if((s.inventory?.timber||0)<timber)return `Needs ${timber} cedar timber.`;
 if((s.minutes||0)+minutes>1440)return 'There is not enough time left today.';
 return '';
}
const costLabel=(money,timber,minutes)=>`${money?'$'+money+' · ':''}${timber?timber+' timber · ':''}${minutes} min`;
function spend(s,money,timber){s.money-=money;if(timber)s.inventory.timber-=timber;}
const CALLBACKS={
 arthur:{kept:'Arthur still uses the lending arrangement you made together. He puts the old slip beside today’s problem, not in a display case.',repaired:'Arthur dates the new slip carefully. Last time you came late, and he had already asked another reader for help.',broken:'Arthur has written another helper’s name on the rota. He still offers you a chair, but not an undated responsibility.',declined:'Arthur remembers that you declined the work honestly. He asks what time you actually have before reaching for his pencil.'},
 nora:{kept:'Nora lets you compare the delivery records beside her. You respected the limits last time; the sealed letters stay sealed.',repaired:'Nora hands you a smaller bundle. The late round was completed, but she will not make the next household wait on the strength of it.',broken:'Nora has arranged a backup carrier. She tells you this plainly before offering any further work.',declined:'Nora remembers finding another helper without having to chase you. She gives you the choice before writing down a name.'},
 theo:{kept:'Theo brings the dated repair notes you made together. He asks you to check the earlier joint before beginning something new.',repaired:'Theo has already tested the repair you completed late. The joint holds; the missed working day is still crossed out in his notebook.',broken:'Theo has booked the apprentice for the work you missed. If you help again, the hour and materials will be agreed first.',declined:'Theo accepted your refusal and found another pair of hands. He describes today’s job before asking for an answer.'},
 june:{kept:'June has kept your garden record on the shelf. A mark in its margin shows where the plants did something neither of you expected.',repaired:'June shows you the support completed late, then the patch she had to protect herself while she waited. Both belong in the record.',broken:'June changed the rota after you failed to come. She offers another task with a backup named beside it.',declined:'June remembers that you did not promise all your spare time. She tells you the size of today’s task before you decide.'}
};
function previousEcho(s,id,season){
 const index=SEASONS.indexOf(season);if(!index)return '';
 const prev=records(s).find(r=>r.local===id&&r.season===SEASONS[index-1]);
 if(!prev)return 'You have not shared the previous season’s work. This conversation can begin without pretending otherwise. ';
 const outcome=prev.status==='kept'?'kept':prev.resolution==='repaired'?'repaired':prev.status==='broken'?'broken':'declined';
 const privacy=prev.followup==='private'?' The conversation you kept private has not been copied into the hotel book.':prev.followup==='working-note'?' The practical note you approved together is in the working book; personal details are absent.':'';
 return CALLBACKS[id][outcome]+privacy+' ';
}
export function townOptions(s){
 const options=[],season=seasonFor(s.day),present=['lobby','garden'].includes(s.place);
 const add=(id,title,text,choices)=>options.push({id,title,text,choices:choices.map(c=>({...c,disabled:!present||Boolean(c.reason),reason:!present?'Visit from the lobby or garden.':c.reason||undefined}))});
 for(const local of LOCALS){
  const row=records(s).find(r=>r.local===local&&r.season===season),def=story(local,season);
  if(!row)add('local:'+key(local,season),NAMES[local]+' · '+def[0],previousEcho(s,local,season)+def[1]+' A promise is due within three days; you can also decline without taking the work.',[
   {id:'promise',label:'Promise to help within three days · 15 min',reason:costReason(s,0,0,15)},
   {id:'listen',label:'Listen, but make no promise · 25 min',reason:costReason(s,0,0,25)}
  ]);
 }
 for(const row of records(s)){
  const def=story(row.local,row.season),id=key(row.local,row.season),title=NAMES[row.local]+' · '+def[0];
  if(row.status==='promised'&&s.day<=row.dueDay)add('promise:'+id,title+' · A promise due',`Due by the end of day ${row.dueDay}. ${def[2]}. ${costLabel(def[3],def[4],def[5])}. If it cannot be done, say so before the deadline; the disappointment will remain, but nobody needs to wait for you.`,[
   {id:'keep',label:def[2]+' · '+costLabel(def[3],def[4],def[5]),reason:s.day>row.dueDay?'The promised date has passed. The missed promise must be settled first.':costReason(s,def[3],def[4],def[5])},
   {id:'withdraw',label:'Explain that you cannot keep the date · 15 min',reason:s.day>row.dueDay?'The promised date has passed. The missed promise must be settled first.':costReason(s,0,0,15)}
  ]);
  if(row.status==='broken'&&!row.resolution)add('promise:'+id,title+' · The missed date',`${NAMES[row.local].split(' ')[0]} made other arrangements after you failed to come. The lost day cannot be given back. You may do the remaining work late, paying $10 for the extra arrangement, or acknowledge the failure without asking to be forgiven.`,[
   {id:'repair',label:'Do the work late · '+costLabel(def[3]+10,def[4],def[5]+20),reason:costReason(s,def[3]+10,def[4],def[5]+20)},
   {id:'acknowledge',label:'Acknowledge the missed promise · 20 min',reason:costReason(s,0,0,20)}
  ]);
  if(['kept','declined','withdrawn'].includes(row.status)&&!row.followup&&s.day>=(row.resolvedDay??row.day)+2)add('followup:'+id,title+' · Two days later',row.status==='kept'?def[6]+' Would you keep this as a private memory or ask whether a practical, anonymous note may be kept in the hotel’s working book?':`${NAMES[row.local].split(' ')[0]} did the work with somebody else. There is still time to sit together without pretending you were there.`,[
   {id:'private',label:'Keep the conversation between you · 25 min',reason:costReason(s,0,0,25)},
   {id:'working-note',label:'Agree a practical note together · 35 min',reason:costReason(s,0,0,35)}
  ]);
 }
 for(const [id,p]of Object.entries(PROJECTS)){
  const owned=s.town?.projects?.[id];
  if(!owned)add('hotel:'+id,p.title,p.text,[{id:'fund',label:'Fund the agreement · '+costLabel(p.money,p.timber,p.minutes),reason:!p.need(s)?p.reason:costReason(s,p.money,p.timber,p.minutes)}]);
  else if(['repair-contract','housekeeping','book-exchange'].includes(id))add('hotel:'+id,p.title,`${p.text} Currently ${owned.enabled?'active':'paused'}. Started day ${owned.day}. ${owned.services||0} service${owned.services===1?'':'s'} recorded.`,[{id:owned.enabled?'pause':'resume',label:owned.enabled?'Pause this agreement':'Resume this agreement'}]);
  else add('hotel:'+id,p.title,'The first-year working book is bound. The one-time grant has been paid. The stories and missed dates remain in your records.',[]);
 }
 if(records(s).some(r=>r.local==='arthur'&&r.status==='kept'&&r.followup)){
  const round=s.town?.rounds?.arthur,readyDay=round?round.day+7:s.day;
  const cycle=[
   'A borrower has left a railway ticket in a returned book. Arthur sets it aside instead of treating it as a souvenir. You can help trace the lending slip without reading the pencilled notes.',
   'Two readers want the same book. Arthur proposes taking turns rather than buying another copy neither can afford. Somebody needs to write dates both can keep.',
   'A parcel contains three books nobody requested. Arthur wants to check the invoice before declaring them a gift. The lending desk has room for useful uncertainty.',
   'An elderly borrower asks for the same novel again. Arthur does not ask whether she remembers the ending. He wants help finding a copy with larger print.'
  ][(round?.count||0)%4];
  add('round:arthur','Arthur · The weekly lending round',`${season}. ${cycle} One visit a week; either choice builds the relationship by one. This round continues after the four-season stories.`,[
   {id:'work',label:'Help with the lending records · $1 · 45 min',reason:s.day<readyDay?`Next round: day ${readyDay}.`:costReason(s,1,0,45)},
   {id:'listen',label:'Walk the bookshop round and listen · 30 min',reason:s.day<readyDay?`Next round: day ${readyDay}.`:costReason(s,0,0,30)}
  ]);
 }
 const book=options.find(o=>o.id==='hotel:yearbook');
 if(book)book.text+='\n\nFrom the working book\n'+workingPages(s);
 return options;
}
export function townAct(s,id,choiceId){
 const card=townOptions(s).find(x=>x.id===id),choice=card?.choices.find(x=>x.id===choiceId);
 if(!choice)return failure('That town decision is not available.');
 if(choice.disabled)return failure(choice.reason);
 const town=ensure(s),[type,who,season]=id.split(':');let minutes=0,message='';
 if(type==='local'){
  const accepted=choiceId==='promise';minutes=accepted?15:25;
  town.stories.push({local:who,season,day:s.day,status:accepted?'promised':'declined',dueDay:s.day+3,...(!accepted?{resolvedDay:s.day}:{})});
  if(!accepted)relation(s,who,1);
  message=accepted?`${NAMES[who]} writes down day ${s.day+3}. A date has been agreed, not the work itself.`:`You do not promise work you cannot offer. ${NAMES[who].split(' ')[0]} makes another arrangement and stays to talk.`;
 }else if(type==='promise'){
  const row=town.stories.find(r=>r.local===who&&r.season===season),def=story(who,season);
  if(choiceId==='keep'||choiceId==='repair'){
   const late=choiceId==='repair';minutes=def[5]+(late?20:0);spend(s,def[3]+(late?10:0),def[4]);
   if(late){row.resolution='repaired';row.repairDay=s.day;relation(s,who,1);message='The work is done late. The missed date remains in the record. '+def[6];}
   else {row.status='kept';row.resolvedDay=s.day;relation(s,who,2);s.reputation=Math.min(5,(s.reputation||0)+.04);message=def[6];}
  }else if(choiceId==='withdraw'){minutes=15;row.status='withdrawn';row.resolvedDay=s.day;relation(s,who,-1);message='You explain before the agreed date. The plan changes, and your neighbor knows not to wait.';}
  else {minutes=20;row.resolution='acknowledged';row.repairDay=s.day;message='You name the promise you missed. No excuse or forgiveness is entered on the other person’s behalf.';}
 }else if(type==='followup'){
  const row=town.stories.find(r=>r.local===who&&r.season===season);row.followup=choiceId;row.followupDay=s.day;minutes=choiceId==='private'?25:35;relation(s,who,1);
  message=choiceId==='private'?'You leave the conversation out of the working book. Remembering it does not require making it public.':'Together you write only the practical method. Names and personal letters stay out. Both of you approve the final wording.';
 }else if(type==='round'){
  const old=town.rounds?.arthur;town.rounds??={};town.rounds.arthur={count:(old?.count||0)+1,day:s.day,choice:choiceId};
  minutes=choiceId==='work'?45:30;if(choiceId==='work')spend(s,1,0);relation(s,'arthur',1);
  message=choiceId==='work'?'You check the lending slips beside Arthur and use $1 of stationery. The personal notes stay with their owners. Next lending round in seven days.':'You walk the bookshop round with Arthur. He speaks about the borrowers without passing on their confidences. Next lending round in seven days.';
 }else if(type==='hotel'){
  const p=PROJECTS[who];
  if(choiceId==='fund'){
   spend(s,p.money,p.timber);minutes=p.minutes;town.projects[who]={day:s.day,enabled:true,services:0,lastServiceDay:s.day,guestBaseline:s.totalGuests||0};
   if(who==='yearbook'){s.money+=90;town.projects[who].services=1;message='The working book is bound. Binding cost $20; the one-time documentation grant pays $90. No private letters are published.';}
   else message=p.title+' begins tomorrow. You may pause the agreement from this board.';
  }else {town.projects[who].enabled=choiceId==='resume';message=p.title+' is '+(choiceId==='resume'?'active.':'paused.');}
 }
 note(s,LOCALS.includes(who)?who:'clara',message);
 return {ok:true,message,minutes};
}
export function settleTown(s){
 if(!s.town)return;
 const t=s.town;if(t.lastSettledDay>=s.day)return;t.lastSettledDay=s.day;
 for(const r of t.stories)if(r.status==='promised'&&s.day>r.dueDay){r.status='broken';r.resolvedDay=s.day;relation(s,r.local,-2);s.reputation=Math.max(0,(s.reputation||0)-.06);note(s,r.local,`${NAMES[r.local]} stopped waiting after day ${r.dueDay}. Your missed ${r.season.toLowerCase()} promise remains to be addressed.`);}
 for(const [id,p]of Object.entries(t.projects)){
  if(!p.enabled||p.day>=s.day||p.lastServiceDay>=s.day)continue;
  let text='';
  if(id==='repair-contract'&&(s.inventory?.timber||0)>=1){const room=s.rooms?.find(r=>r.repair&&!r.guest);if(room){s.inventory.timber--;room.repair=false;text=`Theo repaired vacant room ${room.number} using one cedar timber.`;}}
  if(id==='housekeeping'&&s.money>=1){const room=s.rooms?.find(r=>r.dirty&&!r.guest);if(room){s.money--;room.dirty=false;text=`The housekeeping round cleaned vacant room ${room.number} for $1.`;}}
  if(id==='book-exchange'&&s.day-p.lastServiceDay>=7&&(s.totalGuests||0)-p.guestBaseline>=2){s.money+=8;p.guestBaseline=s.totalGuests;text='Arthur paid the $8 lending-house stipend after two additional paying arrivals.';}
  if(text){p.lastServiceDay=s.day;p.services++;note(s,id==='book-exchange'?'arthur':id==='repair-contract'?'theo':'clara',text);}
 }
}
export function validateTown(s){
 if(s.town===undefined)return;
 const t=s.town,integer=(n,min=0,max=s.day)=>Number.isInteger(n)&&n>=min&&n<=max,plain=o=>o&&typeof o==='object'&&!Array.isArray(o),bad=()=>{throw Error('Invalid town history');};
 if(!plain(t)||t.version!==1||!Array.isArray(t.stories)||t.stories.length>16||!plain(t.projects)||!integer(t.lastSettledDay))bad();
 const seen=new Set();
 for(const r of t.stories){
  if(!plain(r)||!LOCALS.includes(r.local)||!SEASONS.includes(r.season)||!integer(r.day,1)||seasonFor(r.day)!==r.season||r.dueDay!==r.day+3||!['promised','kept','declined','withdrawn','broken'].includes(r.status)||seen.has(key(r.local,r.season)))bad();seen.add(key(r.local,r.season));
  if(r.status==='promised'){if(s.day>r.dueDay||r.resolvedDay!==undefined||r.resolution!==undefined||r.followup!==undefined)bad();}
  else if(!integer(r.resolvedDay,r.day))bad();
  if(['kept','withdrawn'].includes(r.status)&&r.resolvedDay>r.dueDay)bad();
  if(r.status==='declined'&&r.resolvedDay!==r.day)bad();
  if(r.status==='broken'&&r.resolvedDay<=r.dueDay)bad();
  if(r.resolution!==undefined&&(!['repaired','acknowledged'].includes(r.resolution)||r.status!=='broken'||!integer(r.repairDay,r.resolvedDay)))bad();
  if(r.repairDay!==undefined&&!r.resolution)bad();
  if(r.followup!==undefined&&(!['private','working-note'].includes(r.followup)||!['kept','declined','withdrawn'].includes(r.status)||!integer(r.followupDay,r.resolvedDay+2)))bad();
  if(r.followupDay!==undefined&&!r.followup)bad();
 }
 for(const [id,p]of Object.entries(t.projects)){
  if(!PROJECTS[id]||!plain(p)||!integer(p.day,1)||typeof p.enabled!=='boolean'||!integer(p.services,0,100000)||!integer(p.lastServiceDay,p.day)||!integer(p.guestBaseline,0,s.totalGuests||0))bad();
  if(id==='yearbook'&&(p.services!==1||!PROJECTS.yearbook.need(s)||!LOCALS.every(local=>t.stories.some(r=>r.local===local&&r.status==='kept'&&r.resolvedDay<=p.day))||!SEASONS.every(season=>t.stories.some(r=>r.season===season&&r.status==='kept'&&r.resolvedDay<=p.day))))bad();
  if(id!=='yearbook'&&p.services>Math.max(0,s.day-p.day))bad();
  if(id==='book-exchange'&&(p.services>Math.floor((s.day-p.day)/7)||!t.stories.some(r=>r.local==='arthur'&&r.status==='kept'&&r.resolvedDay<=p.day)))bad();
  if(id==='housekeeping'&&!t.stories.some(r=>r.status==='kept'&&r.resolvedDay<=p.day))bad();
  if(id==='repair-contract'&&(s.totalGuests||0)<2)bad();
 }
 if(t.rounds!==undefined){
  if(!plain(t.rounds)||Object.keys(t.rounds).some(k=>k!=='arthur'))bad();
  const r=t.rounds.arthur;if(r!==undefined&&(!plain(r)||!integer(r.day,1)||!integer(r.count,1,Math.floor((r.day-1)/7)+1)||!['work','listen'].includes(r.choice)||!t.stories.some(x=>x.local==='arthur'&&x.status==='kept'&&x.followup&&x.followupDay<=r.day)))bad();
 }
}

// Spoken at the hotel after work on Main Street. A missed appointment takes
// precedence over recollection, even if the seasons have changed.
const afterWork={
 arthur:[
  '“Did you notice I put us down in pencil? My father used ink. He was quite sure he knew who would be here forever.”',
  '“My sister and I missed the bus on purpose. We had another forty minutes and no plans for them.”',
  '“A man came in yesterday and finished a book standing up. Seven years between the last two pages.”',
  '“I put the dealer’s card in the till. It helps, on a bad morning, to know I can close the shop.”'
 ],
 nora:[
  '“I know the handwriting of half this town. It takes practice to leave the other half of a letter alone.”',
  '“The snow kept a perfect copy of my round. Then a child walked back in my tracks, backwards.”',
  '“One of the children asked for a second stamp. She’d thought of something else to say on the way home.”',
  '“A pigeonhole is a curious thing. Put a name on it and suddenly you notice every day it stays empty.”'
 ],
 theo:[
  '“Nobody mentioned the rail this morning. That’s how I know we got it right.”',
  '“I kept the piece that didn’t fit. It’s the first thing I show an apprentice.”',
  '“The boy sent his first invoice. Charged me for the time I spent explaining his own work to him. Quite right.”',
  '“Two strangers sat at opposite ends of the bench. By the time the train came there was room for a third.”'
 ],
 june:[
  '“Someone tied a ribbon to one of the sticks. Now even I want to know what will come up there.”',
  '“Put your palm on the brick after sundown. There’s a little of the afternoon left in it.”',
  '“They sent a clean copy of the plan. I liked ours better. There was a muddy thumb where the garden starts.”',
  '“I slept through Sunday morning. I can’t remember the last summer I did that.”'
 ]
};
export function neighborVoice(s,id){
 const rows=records(s).filter(r=>r.local===id);
 if(!rows.length)return '';
 const open=rows.find(r=>r.status==='broken'&&!r.resolution)??rows.find(r=>r.status==='promised');
 const r=open??rows.at(-1);
 if(r.status==='promised')return '“I’ve put us down for day '+r.dueDay+'. If you need to change that, come and tell me before then.”';
 if(r.status==='broken'&&!r.resolution)return '“I waited until it was too dark to work. We ought to talk about that before we make another date.”';
 if(r.status==='withdrawn')return '“Thanks for coming to tell me. It gave me the afternoon to ask around.”';
 if(r.resolution==='acknowledged')return '“I heard you. I’m still cross. Both things can be true.”';
 if(r.status==='declined')return '“You can stay a while, you know. I haven’t a job for you today.”';
 const line=afterWork[id][SEASONS.indexOf(r.season)];
 return r.resolution==='repaired'?'“We got there in the end. Next time, send word.” '+line:line;
}

const practicalNotes={
 arthur:['A loan slip records who has the book. Leave ownership blank until there is evidence.','Leave a shift free for the return bus as well as the outward one.','A book set aside unfinished may wait without a reason on the card.','Count the books on loan before putting a price on a shelf.'],
 nora:['A missing forwarding address is a reason to wait. Keep the seal intact.','Walk beside the carrier. Registered mail stays in the carrier’s hands.','Ask each sender before showing an envelope, even an empty one.','Tell every household who will take the next round before changing the route.'],
 theo:['Test the back rail again after the first hard frost.','Take a pattern from the wood before ordering a brace.','Enter the hours under the name of the person who did the work.','Put the bench where passengers wait, even if it spoils the view from the street.'],
 june:['Mark the sleeping beds before clearing the border.','Watch where the thaw runs before buying another pot.','Read last autumn’s planting list before ordering replacements.','Write the gardener’s day off on the rota first.']
};
export function workingPages(s){
 const bound=s.town?.projects?.yearbook?.day;
 const pages=records(s).filter(r=>r.followup==='working-note').sort((a,b)=>a.followupDay-b.followupDay);
 if(!pages.length)return 'The pages are blank. Only notes approved together on a return visit belong here.';
 return pages.map(r=>(bound&&r.followupDay>bound?'Loose leaf · ':'')+r.season+' · Day '+r.followupDay+'\n'+practicalNotes[r.local][SEASONS.indexOf(r.season)]).join('\n\n');
}
