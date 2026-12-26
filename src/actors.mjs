import {canStand,findPath,findInteractionPath} from './maps.mjs';
import {COLS,ROWS} from './content.mjs';

// Runtime presentation state. The economy and narrative state remain in engine.mjs.
// All coordinates use the same logical floor units as map collision.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const DIRECTIONS=new Set(['north','south','east','west']);
const MAX_STEP=.25;
const DOG_ID='dog';
const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{x:p.x,y:p.y}:null;
const key=(place,id)=>place+'\0'+id;
function seededRandom(){let seed=0x47a91;return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}

export class ActorDirector{
 constructor({random=seededRandom()}={}){
  this.random=typeof random==='function'?random:seededRandom();
  this.cache=new Map();this.active=new Map();this.place=null;this.layouts={};
  this.player=null;this.playerSource=null;this.dogFollowing=false;this.trail=[];this.time=0;
 }
 _rand(){const n=this.random();return Number.isFinite(n)?Math.max(0,Math.min(.999999,n)):.5;}
 _walkable(p){return !!p&&canStand(this.place,this.layouts,p.x,p.y);}
 _occupied(p,ignore,includePlayer=true){
  for(const actor of this.active.values())if(actor.id!==ignore&&distance(actor,p)<.48)return true;
  return includePlayer&&this.player&&distance(this.player,p)<.55;
 }
 _safe(preferred,ignore){
  const center=point(preferred)||{x:18,y:15.5};
  const candidates=[];
  for(let y=.5;y<ROWS;y+=.5)for(let x=.5;x<COLS;x+=.5){
   const p={x,y};if(this._walkable(p)&&!this._occupied(p,ignore))candidates.push(p);
  }
  candidates.sort((a,b)=>distance(a,center)-distance(b,center));
  return candidates[0]||null;
 }
 _create(id,anchor,kind,definition={}){
  const position=this._safe(anchor,id);if(!position)return null;
  return {id,kind,sourceAnchor:point(anchor)||position,anchor:this._walkable(anchor)?point(anchor):{...position},...position,direction:'south',frame:0,
   path:[],goal:null,reserved:false,moving:false,walkTime:0,wait:.2+this._rand()*1.7,
   blocked:0,repath:0,radius:kind==='dog'?2:['clara','mabel'].includes(id)?1.5:definition.route?2.2:3,
   speed:kind==='dog'?2.8:1.05};
 }
 sync({place,layouts,characters=[],player,dogFollowing=false,dogAnchor={x:11.4,y:13.3}}){
  if(typeof place!=='string'||!layouts||!Array.isArray(layouts[place]))throw new Error('ActorDirector needs a valid map');
  const changed=place!==this.place;
  const previous=this.active;
  this.place=place;this.layouts=layouts;this.playerSource=player;this.player=point(player);this.dogFollowing=!!dogFollowing;
  if(changed)this.trail=[];
  this.active=new Map();
  const definitions=[...characters].sort((a,b)=>Number(previous.has(b?.id))-Number(previous.has(a?.id)));
  for(const definition of definitions){
   if(!definition||typeof definition.id!=='string'||!definition.id||definition.id===DOG_ID)continue;
   const {id}=definition,anchor=point(definition.anchor)||point(definition)||{x:18,y:13};
   let actor=this.cache.get(key(place,id));
   if(!actor)actor=this._create(id,anchor,'npc',definition);
   if(!actor)continue;
   this._repairAnchor(actor,anchor);
   // Preserve already-visible actors first. A returning cached actor needs its
   // own entry position instead of overlapping a different resident forever.
   if(this._occupied(actor,id,false)){const entry=this._safe(actor,id);if(!entry)continue;actor.x=entry.x;actor.y=entry.y;actor.path=[];actor.goal=null;}
   this.active.set(id,actor);this.cache.set(key(place,id),actor);
   if(!this._repairPosition(actor))this.active.delete(id);
  }
  if(place==='lobby'||this.dogFollowing){
   let dog=this.cache.get(key(place,DOG_ID));
   const entry=this.dogFollowing&&this.player?{x:this.player.x-1,y:this.player.y+.5}:dogAnchor;
   // A following dog arrives in the new map with the keeper; no cross-map path survives.
   if(!dog||changed&&this.dogFollowing)dog=this._create(DOG_ID,entry,'dog');
   if(dog&&this._occupied(dog,DOG_ID,false)){
    const entry=this._safe(dog,DOG_ID);
    if(entry){dog.x=entry.x;dog.y=entry.y;dog.path=[];dog.goal=null;}else dog=null;
   }
   if(dog){this._repairAnchor(dog,point(dogAnchor)||dog.sourceAnchor||dog.anchor);this.active.set(DOG_ID,dog);this.cache.set(key(place,DOG_ID),dog);if(!this._repairPosition(dog))this.active.delete(DOG_ID);}
  }
  if(changed)for(const actor of this.active.values()){actor.path=[];actor.goal=null;actor.moving=false;actor.frame=0;actor.reserved=false;}
  for(const actor of previous.values())if(this.active.get(actor.id)!==actor){actor.path=[];actor.goal=null;actor.moving=false;actor.frame=0;actor.reserved=false;}
  this._recordTrail();return this;
 }
 _repairAnchor(actor,requested=actor.sourceAnchor||actor.anchor){
  const intended=point(requested)||point(actor),changed=!actor.sourceAnchor||distance(actor.sourceAnchor,intended)>.01;
  actor.sourceAnchor={...intended};
  const previous=actor.anchor;
  if(this._walkable(intended))actor.anchor={...intended};
  else if(changed||!this._walkable(actor.anchor))actor.anchor=this._safe(intended,actor.id)||point(actor);
  // A rerender must retain a valid repaired work area. If construction is
  // removed, restore the authored area without teleporting the visible actor.
  if(previous&&distance(previous,actor.anchor)>.01&&actor.goal&&distance(actor.goal,actor.anchor)>actor.radius+.5){actor.path=[];actor.goal=null;actor.wait=.2;}
 }
 _repairPosition(actor){
  // A keeper walking close is not grounds for teleporting an established actor.
  // Relocation is reserved for a map edit that makes the current floor invalid.
  if(this._walkable(actor)){this._repairAnchor(actor);return true;}
  const safe=this._safe(actor,actor.id);
  if(safe){actor.x=safe.x;actor.y=safe.y;this._repairAnchor(actor);}
  actor.path=[];actor.goal=null;actor.moving=false;actor.frame=0;
  return !!safe;
 }
 _recordTrail(){
  if(!this.player||!this._walkable(this.player))return;
  const previous=this.trail.at(-1);
  if(!previous||distance(previous,this.player)>=.3)this.trail.push({...this.player});
  if(this.trail.length>90)this.trail.splice(0,this.trail.length-90);
 }
 _plan(actor,target){
  if(!this._walkable(target))return false;
  // Continuous movement can stop beside new furniture where rounding directly
  // to the half-tile grid lands inside its footprint. Join a legal grid point
  // through a checked short segment before starting A*.
  const candidates=[];
  for(let y=Math.floor((actor.y-1)*2)/2;y<=actor.y+1;y+=.5)for(let x=Math.floor((actor.x-1)*2)/2;x<=actor.x+1;x+=.5){
   const p={x,y};if(distance(p,actor)<=1.1&&this._walkable(p)&&!this._occupied(p,actor.id))candidates.push(p);
  }
  candidates.sort((a,b)=>distance(a,actor)-distance(b,actor));
  for(const start of candidates){
   const steps=Math.max(1,Math.ceil(distance(actor,start)/.06));let clear=true;
   for(let i=1;i<=steps;i++)if(!this._walkable({x:actor.x+(start.x-actor.x)*i/steps,y:actor.y+(start.y-actor.y)*i/steps})){clear=false;break;}
   if(!clear)continue;
   const route=this._route(actor,start,target);
   if(!route.length&&distance(start,target)>.01)continue;
   const prefix=distance(actor,start)>.015?[start]:[];
   if(!prefix.length&&!route.length)continue;
   actor.path=[...prefix,...route];actor.goal={...target};actor.blocked=0;return true;
  }
  return false;
 }
 _route(actor,start,target){
  const ordinary=findPath(this.place,this.layouts,start,target);
  if(ordinary.every(p=>!this._occupied(p,actor.id)))return ordinary;
  // Re-route around other actors as well as static furniture. They remain soft
  // moving obstacles: each subsequent physical substep is checked again.
  const lattice=p=>({x:Math.round(p.x*2),y:Math.round(p.y*2)}),a=lattice(start),b=lattice(target),cell=p=>p.x+','+p.y;
  const queue=[a],seen=new Set([cell(a)]),previous=new Map();
  for(let index=0;index<queue.length&&index<5000;index++){
   const current=queue[index];
   if(current.x===b.x&&current.y===b.y){
    const result=[];let cursor=cell(current);
    while(previous.has(cursor)){const [x,y]=cursor.split(',').map(Number);result.unshift({x:x/2,y:y/2});cursor=previous.get(cursor);}
    return result;
   }
   for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
    const next={x:current.x+dx,y:current.y+dy},id=cell(next),p={x:next.x/2,y:next.y/2};
    if(seen.has(id)||!this._walkable(p)||this._occupied(p,actor.id))continue;
    seen.add(id);previous.set(id,cell(current));queue.push(next);
   }
  }
  return [];
 }
 _wander(actor){
  for(let attempt=0;attempt<14;attempt++){
   const theta=this._rand()*Math.PI*2,radius=.5+this._rand()*Math.max(.1,actor.radius-.5);
   const target={x:Math.round((actor.anchor.x+Math.cos(theta)*radius)*2)/2,y:Math.round((actor.anchor.y+Math.sin(theta)*radius)*2)/2};
   if(distance(target,actor)<.5||this._occupied(target,actor.id))continue;
   if(this._plan(actor,target))return;
  }
  actor.wait=.7+this._rand();
 }
 _follow(dog){
  if(!this.player)return;
  const gap=distance(dog,this.player);
  if(gap<1.6){dog.path=[];dog.goal=null;return;}
  let length=0,target=this.trail[0];
  for(let i=this.trail.length-1;i>0;i--){
   const newer=this.trail[i],older=this.trail[i-1],segment=distance(newer,older);
   if(length+segment>=1.25){const t=(1.25-length)/segment;target={x:newer.x+(older.x-newer.x)*t,y:newer.y+(older.y-newer.y)*t};break;}
   length+=segment;target=older;
  }
  if(target){target={x:Math.round(target.x*2)/2,y:Math.round(target.y*2)/2};}
  if(!target||!this._walkable(target)||this._occupied(target,dog.id)||distance(target,dog)<.3){
   const approach=findInteractionPath(this.place,this.layouts,dog,this.player,1.3);
   target=approach?.at(-1);
  }
  if(target&&(!dog.path.length||!dog.goal||distance(target,dog.goal)>.6))this._plan(dog,target);
 }
 _move(actor,dt){
  actor.moving=false;
  if(!actor.path.length)return;
  const target=actor.path[0],gap=distance(actor,target);
  if(gap<.015){actor.x=target.x;actor.y=target.y;actor.path.shift();return;}
  const speed=actor.kind==='dog'&&this.dogFollowing&&this.player&&distance(actor,this.player)>4?4.1:actor.speed;
  const amount=Math.min(gap,dt*speed),dx=(target.x-actor.x)/gap,dy=(target.y-actor.y)/gap;
  const next={x:actor.x+dx*amount,y:actor.y+dy*amount};
  if(!this._walkable(next)||this._occupied(next,actor.id)){
   actor.blocked+=dt;
   if(actor.blocked>.45){actor.path=[];actor.goal=null;actor.wait=.25;actor.blocked=0;}
   return;
  }
  actor.x=next.x;actor.y=next.y;actor.blocked=0;actor.moving=true;actor.walkTime+=dt;
  actor.direction=Math.abs(dx)>Math.abs(dy)?dx>0?'east':'west':dy>0?'south':'north';
  if(amount>=gap-.00001){actor.x=target.x;actor.y=target.y;actor.path.shift();}
 }
 update(dt,{paused=false,motionOff=false,player=this.playerSource||this.player,dogFollowing=this.dogFollowing}={}){
  this.playerSource=player;this.player=point(player)||this.player;this.dogFollowing=!!dogFollowing;
  if(paused||!Number.isFinite(dt)||dt<=0)return this.snapshot();
  // Catch-up is deliberately bounded, then subdivided; a suspended window cannot teleport actors.
  const elapsed=Math.min(dt,MAX_STEP);this.time+=elapsed;this._recordTrail();
  for(const actor of this.active.values()){
   if(!this._repairPosition(actor)){this.active.delete(actor.id);continue;}
   if(actor.reserved){actor.moving=false;actor.frame=0;continue;}
   if(this.place!=='garden'||actor.path.length===0)actor.wait-=elapsed;actor.repath-=elapsed;
   if(actor.kind==='dog'&&this.dogFollowing){
    if(actor.repath<=0){this._follow(actor);actor.repath=.25;}
   }else if(motionOff){actor.path=[];actor.goal=null;}
   else if(!actor.path.length&&actor.wait<=0){this._wander(actor);actor.wait=this.place==='garden'?5+this._rand()*8:1.5+this._rand()*3;}
   let remaining=elapsed,moved=false;
   while(remaining>0){const step=Math.min(remaining,1/60);this._move(actor,step);moved||=actor.moving;remaining-=step;}
   actor.moving=moved;actor.frame=motionOff||!moved?0:Math.floor(actor.walkTime/.14)%4;
  }
  return this.snapshot();
 }
 reserve(id){
  const actor=this.active.get(id);if(!actor)return false;
  actor.reserved=true;actor.path=[];actor.goal=null;actor.moving=false;actor.frame=0;return true;
 }
 release(id){const actor=this.active.get(id);if(!actor)return false;actor.reserved=false;actor.wait=.5;return true;}
 cancelPath(id){const actor=this.active.get(id);if(!actor)return false;actor.path=[];actor.goal=null;actor.moving=false;actor.frame=0;actor.wait=.5;return true;}
 _snapshot(actor){return {id:actor.id,kind:actor.kind,x:actor.x,y:actor.y,direction:DIRECTIONS.has(actor.direction)?actor.direction:'south',frame:actor.frame,moving:actor.moving,reserved:actor.reserved,anchor:{...actor.anchor},sourceAnchor:{...actor.sourceAnchor},path:actor.path.map(p=>({...p}))};}
 get(id){const actor=this.active.get(id);return actor?this._snapshot(actor):null;}
 snapshot(){const actors=[...this.active.values()].map(a=>this._snapshot(a));return {place:this.place,actors,npcs:actors.filter(a=>a.kind==='npc'),dog:actors.find(a=>a.id===DOG_ID)||null};}
 reset(){this.cache.clear();this.active.clear();this.trail=[];this.place=null;this.time=0;}
}

export const createActorDirector=options=>new ActorDirector(options);

// Public rooms borrow existing residents. Keep their original identities so
// the hotel and the town share one relationship and one daily conversation.
const venues = {
 lounge:{id:'leo',x:18,lines:[
  ['Do you hear the note that keeps going when I lift my hands?', 'The cupboard in the dining room has a loose pane. Every time I play a low D it sings along. I’ve asked Clara to leave the putty in its tin until after the concert.', 'Leo lifts both hands. The pane carries the note almost to the end of the bar.'],
  ['I have a commission from the woman who clears the tables.', 'She wants a waltz she can finish in the time it takes to carry a tray to the kitchen. I walked the route with an empty tray. We shall need a very slow middle eight.', 'Leo marks time with his shoe until the kitchen door swings shut.'],
  ['There’s a pencil mark here that follows me from piano to piano.', 'My first teacher wrote Breathe across the difficult passage. The first time I played it well I heard her take a breath too. I copy it onto every new score.', 'You turn the page for Leo. He takes a long breath before the next chord.']
 ]},
 conservatory:{id:'june',x:18,lines:[
  ['May I borrow the warmth of your hand for a minute?', 'Hold it just above this leaf. There. The scent rises before you even touch it. I used to put a sprig in every letter until my sister told me her postman could tell when we’d made up.', 'June holds a leaf near your wrist. For a moment your sleeve smells of lemons.'],
  ['I’m keeping a diary for a plant that has done nothing since April.', 'Every morning I write the date and draw the same two leaves. Yesterday I turned the pages very quickly. The poor thing has been leaning towards the window for months.', 'June turns the pot a quarter turn. A little ring of clean stone comes into view.'],
  ['Will you look away while I count the seedlings?', 'I promised Amos six. There are seven here. If you hadn’t seen the last one I was going to pretend it had come up by itself in a teacup on my windowsill.', 'June finds a chipped cup for the smallest seedling. You hold the saucer.']
 ]},
 bookshop:{id:'arthur',x:18,lines:[
  ['Someone keeps returning a book I’ve never sold.', 'Each time there’s a different bus ticket inside, a stop farther along the coast. When it gets to the end of the line I shall buy a ticket myself and see who’s waiting.', 'Arthur slides a ticket between two pages and lets the book fall shut.'],
  ['The lowest shelf is arranged by the colour of the sky.', 'Children ask for the blue book about a horse. Parents remember a grey book about a war. On a wet afternoon I put it between the two and everybody finds it.', 'You help Arthur shift a row of blue spines one place towards the rain.'],
  ['I’ve finally sold the dictionary that held the door open.', 'The buyer brought it back to show me the word for a wedge. She’s making me one out of walnut. Until then I’m using the collected speeches of the town council.', 'Arthur props the door with a heavy volume. A page flutters in the draught.']
 ]},
 quay:{id:'nora',x:19,lines:[
  ['Can you read an address written in the rain?', 'All I can make out is the house with the blue step. There are three on this side of the water. Luckily the sender drew a little dog. I know exactly who bites the mail.', 'Nora shelters the envelope under her coat. Across the water a dog barks twice.'],
  ['The ferry brings me an empty sack every Thursday.', 'A boy on the other side is learning to tie knots. I send the sack back with the knot I remember from school. Last week he enclosed a drawing of a better one.', 'Nora unpicks the knot slowly enough for you to follow each turn.'],
  ['I used to think the tide took letters out to sea.', 'As a girl I dropped invitations through the cracks between these boards. Years later the men repairing the quay gave me a bundle. My father had replied to every one.', 'Nora taps twice on the boards. A small wave answers underneath.']
 ]}
};
export function venuePeople(state,people,attending=new Map(),resting=()=>false){
 if(!Object.hasOwn(venues,state.place))return null;
 const {id,x}=venues[state.place];
 const person=people.find(p=>p.id===id);
 if(!person||resting(state,id)||(attending.has(id)&&attending.get(id).place!==state.place))return [];
 return [{...person,place:state.place,x,y:11.5}];
}
export function venueLine(state,id,choice){
 const venue=venues[state.place];
 if(!venue||venue.id!==id)return '';
 return venue.lines[(state.day-1)%venue.lines.length][choice===1?2:choice===0?1:0];
}
