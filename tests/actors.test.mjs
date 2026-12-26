import test from 'node:test';
import assert from 'node:assert/strict';
import {ActorDirector,createActorDirector} from '../src/actors.mjs';
import {canStand} from '../src/maps.mjs';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function random(seed=42){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function fixture({place='lobby',characters=[{id:'visitor',x:10,y:10}],player={x:25,y:16},dogFollowing=false,layouts={lobby:[],kitchen:[],garden:[],mountains:[]}}={}){
 const director=new ActorDirector({random:random()});
 const config={place,characters,player,dogFollowing,layouts};director.sync(config);return {director,config};
}
function run(director,seconds,options={},visit=()=>{}){
 for(let i=0;i<Math.ceil(seconds*60);i++){director.update(1/60,options);visit(director.snapshot());}
 return director.snapshot();
}
function legal(snapshot,layouts){for(const actor of snapshot.actors){assert.ok(canStand(snapshot.place,layouts,actor.x,actor.y),`${actor.id} entered blocked floor`);assert.ok(['north','south','east','west'].includes(actor.direction));assert.ok(Number.isInteger(actor.frame)&&actor.frame>=0&&actor.frame<4);}}

test('NPCs independently wander through valid floor and expose four-direction walking frames',()=>{
 const {director,config}=fixture(),start=director.get('visitor');let moved=false,animated=false;
 run(director,15,{},snap=>{legal(snap,config.layouts);const actor=director.get('visitor');moved||=gap(start,actor)>.5;animated||=actor.moving&&actor.frame>0;});
 assert.ok(moved);assert.ok(animated);
});
test('Rerender sync preserves NPC positions and revisiting a map restores its last position',()=>{
 const {director,config}=fixture();run(director,5);const before=director.get('visitor');
 director.sync(config);assert.equal(director.get('visitor').x,before.x);assert.equal(director.get('visitor').y,before.y);
 director.sync({...config,place:'kitchen',characters:[{id:'cook',x:10,y:10}]});assert.equal(director.get('visitor'),null);
 director.sync(config);assert.equal(director.get('visitor').x,before.x);assert.equal(director.get('visitor').y,before.y);assert.deepEqual(director.get('visitor').path,[]);
});
test('Clara and Mabel retain bounded work-area wandering rather than crossing the room',()=>{
 const characters=[{id:'clara',x:10,y:10},{id:'mabel',x:20,y:10}],{director,config}=fixture({characters});let moved=false;
 run(director,35,{},snap=>{legal(snap,config.layouts);for(const actor of snap.npcs){assert.ok(gap(actor,actor.anchor)<1.9);moved||=gap(actor,actor.anchor)>.3;}});assert.ok(moved);
});
test('Conversation reservations stop a target; releasing it allows movement to resume',()=>{
 const {director}=fixture();run(director,4);assert.ok(director.reserve('visitor'));const before=director.get('visitor');
 run(director,8);assert.deepEqual(director.get('visitor'),before);assert.ok(director.release('visitor'));
 let moved=false;run(director,8,{},()=>{moved||=gap(before,director.get('visitor'))>.3;});assert.ok(moved);assert.equal(director.reserve('absent'),false);
});
test('A following dog takes legal paths around furniture while following a player trail',()=>{
 const player={x:12,y:11.5},layouts={lobby:[{id:'sofa',type:'sofa',x:14,y:12}],kitchen:[]};
 const {director}=fixture({characters:[],player,dogFollowing:true,layouts});const initial=director.get('dog');
 const visit=snap=>legal(snap,layouts);
 for(const target of [{x:12,y:14},{x:20,y:14},{x:20,y:11.5}]){
  const origin={...player},steps=Math.ceil(gap(origin,target)*90);
  for(let i=1;i<=steps;i++){player.x=origin.x+(target.x-origin.x)*i/steps;player.y=origin.y+(target.y-origin.y)*i/steps;director.update(1/60,{player});visit(director.snapshot());}
 }
 run(director,10,{player},visit);assert.ok(gap(initial,director.get('dog'))>4);assert.ok(gap(player,director.get('dog'))<2.2);
});
test('A dog near the west boundary never uses an illegal fixed player offset',()=>{
 const player={x:6,y:12},{director,config}=fixture({characters:[],player,dogFollowing:true});
 assert.ok(!canStand('lobby',config.layouts,player.x-1.1,player.y+.4));legal(director.snapshot(),config.layouts);
 player.y=16;run(director,8,{player},snap=>legal(snap,config.layouts));assert.ok(director.get('dog').x>=5.9);
});
test('An idle dog roams locally and changing the player position cannot teleport it',()=>{
 const {director}=fixture({characters:[]});const start=director.get('dog');let moved=false;
 run(director,18,{},()=>{moved||=gap(start,director.get('dog'))>.4;});assert.ok(moved);
 const before=director.get('dog');director.update(.1,{dogFollowing:true,player:{x:27,y:7}});assert.ok(gap(before,director.get('dog'))<=.42);
});
test('Map transitions clear the dog trail and create a safe arrival near the keeper',()=>{
 const {director,config}=fixture({characters:[],dogFollowing:true,player:{x:10,y:10}});run(director,4);
 const player={x:25,y:15};director.sync({...config,place:'kitchen',player});const dog=director.get('dog');
 assert.ok(gap(dog,player)<2.2);assert.deepEqual(dog.path,[]);assert.equal(director.trail.length,1);legal(director.snapshot(),config.layouts);
 director.sync({...config,place:'garden',dogFollowing:false,characters:[]});assert.equal(director.get('dog'),null);
});
test('Furniture edited onto an actor triggers safe recovery rather than permanent embedding',()=>{
 const {director,config}=fixture();director.reserve('visitor');const actor=director.get('visitor');
 config.layouts.lobby.push({id:'new-seat',type:'armchair',x:actor.x-.5,y:actor.y+.5});
 assert.ok(!canStand('lobby',config.layouts,actor.x,actor.y));director.update(1/60);
 legal(director.snapshot(),config.layouts);assert.ok(gap(actor,director.get('visitor'))>.1);
});
test('New furniture on an existing route is respected on every simulation substep',()=>{
 const {director,config}=fixture();let actor;
 for(let i=0;i<600;i++){director.update(1/60);actor=director.get('visitor');if(actor.path.length>2)break;}
 assert.ok(actor.path.length>2);const target=actor.path.at(-1);
 config.layouts.lobby.push({id:'new-obstacle',type:'fern',x:target.x-.3,y:target.y+.3});
 run(director,8,{},snap=>legal(snap,config.layouts));
});
test('Unsafe initial anchors are moved to a legal floor point before rendering',()=>{
 const layouts={lobby:[{id:'desk',type:'counter',x:10,y:10}]};
 const {director}=fixture({layouts,characters:[{id:'reader',x:11,y:9.5}]});legal(director.snapshot(),layouts);assert.ok(director.get('reader'));
});
test('Pausing freezes NPC movement, dog movement, frame phase and idle timers',()=>{
 const {director}=fixture({dogFollowing:true});run(director,3);const before=director.snapshot(),time=director.time;
 run(director,6,{paused:true});assert.deepEqual(director.snapshot(),before);assert.equal(director.time,time);
});
test('Reduced motion disables wandering and frame cycling while a following dog still navigates',()=>{
 const {director}=fixture({dogFollowing:true,player:{x:20,y:15}});const before=director.get('visitor'),dog=director.get('dog');
 run(director,4,{motionOff:true,player:{x:25,y:15}},snap=>{for(const actor of snap.actors)assert.equal(actor.frame,0);});
 assert.equal(director.get('visitor').x,before.x);assert.equal(director.get('visitor').y,before.y);assert.ok(gap(dog,director.get('dog'))>1);
});
test('Large or invalid dt cannot teleport actors or tunnel through map collision',()=>{
 const {director,config}=fixture();run(director,3);const before=director.get('visitor');director.update(1000);
 assert.ok(gap(before,director.get('visitor'))<=.27);legal(director.snapshot(),config.layouts);
 const stable=director.snapshot();for(const dt of [NaN,Infinity,-1,0])director.update(dt);assert.deepEqual(director.snapshot(),stable);
});
test('Path cancellation and defensive snapshots cannot mutate internal navigation state',()=>{
 const {director}=fixture();run(director,3);assert.ok(director.cancelPath('visitor'));const before=director.get('visitor');
 assert.deepEqual(before.path,[]);assert.equal(before.frame,0);assert.equal(before.moving,false);
 const fake=director.get('visitor');fake.x=900;fake.anchor.x=900;fake.path.push({x:900,y:900});assert.deepEqual(director.get('visitor'),before);
 director.reset();assert.deepEqual(director.snapshot().actors,[]);assert.equal(director.cache.size,0);
});
test('Wandering on the mountain map never crosses unwalkable river cells',()=>{
 const {director,config}=fixture({place:'mountains',characters:[{id:'guide',x:20,y:11}],player:{x:8,y:16}});
 run(director,35,{},snap=>legal(snap,config.layouts));
});
test('Seeded directors produce identical movement for identical inputs',()=>{
 const a=fixture().director,b=fixture().director;for(let i=0;i<900;i++){a.update(1/60);b.update(1/60);}assert.deepEqual(a.snapshot(),b.snapshot());assert.ok(createActorDirector() instanceof ActorDirector);
});
test('Mutating the synchronized live player reference updates following without a forced world redraw',()=>{
 const player={x:12,y:12},{director}=fixture({player,characters:[],dogFollowing:true}),start=director.get('dog');
 player.x=18;run(director,7);assert.ok(gap(start,director.get('dog'))>3);assert.ok(gap(player,director.get('dog'))<2.2);
});
test('A temporarily absent actor cannot retain an orphaned conversation reservation',()=>{
 const {director,config}=fixture();director.reserve('visitor');director.sync({...config,characters:[]});director.sync(config);
 assert.equal(director.get('visitor').reserved,false);const start=director.get('visitor');let moved=false;run(director,7,{},()=>{moved||=gap(start,director.get('visitor'))>.3;});assert.ok(moved);
});
test('A map with no remaining legal actor floor does not emit an invalid visible position',()=>{
 const {director,config}=fixture();for(let x=5;x<=29;x+=2)for(let y=6;y<=18;y++)config.layouts.lobby.push({id:`cover-${x}-${y}`,type:'counter',x,y});
 director.update(1/60);assert.deepEqual(director.snapshot().actors,[]);
 config.layouts.lobby=[];director.sync(config);assert.ok(director.get('visitor'));legal(director.snapshot(),config.layouts);
});
test('A cached returning actor cannot overlap and permanently trap a visible resident',()=>{
 const {director,config}=fixture({characters:[{id:'alpha',x:10,y:10}]});
 director.sync({...config,characters:[{id:'beta',x:10,y:10}]});const resident=director.get('beta');
 director.sync({...config,characters:[{id:'alpha',x:10,y:10},{id:'beta',x:10,y:10}]});
 assert.equal(director.get('beta').x,resident.x);assert.equal(director.get('beta').y,resident.y);assert.ok(gap(director.get('alpha'),director.get('beta'))>=.48);
 let moved=false;run(director,10,{},snap=>{legal(snap,config.layouts);assert.ok(gap(director.get('alpha'),director.get('beta'))>=.48);moved||=gap(resident,director.get('beta'))>.3;});assert.ok(moved);
});
test('An off-grid dog recovers a route after furniture makes its rounded A-star start illegal',()=>{
 const director=new ActorDirector({random:()=>0}),layouts={lobby:[]},player={x:9,y:7};
 director.sync({place:'lobby',layouts,characters:[],player,dogFollowing:false,dogAnchor:{x:10,y:10}});
 for(let i=0;i<400;i++){director.update(1/60);const dog=director.get('dog');if(dog.x>10.15&&dog.x<10.25)break;}
 const before=director.get('dog');assert.ok(before.x>10.15&&before.x<10.25);
 layouts.lobby.push({id:'new-lamp',type:'oillamp',x:9.3,y:10.1});
 assert.ok(canStand('lobby',layouts,before.x,before.y));assert.ok(!canStand('lobby',layouts,Math.round(before.x*2)/2,Math.round(before.y*2)/2));
 run(director,20,{dogFollowing:true,player},snap=>legal(snap,layouts));assert.ok(gap(player,director.get('dog'))<1.7);
});
test('A dog routes around a reserved NPC instead of waiting forever on a statically clear path',()=>{
 const player={x:10,y:12},{director,config}=fixture({player,dogFollowing:true,characters:[{id:'reader',x:15,y:12}]});director.reserve('reader');
 player.x=22;run(director,14,{player},snap=>{legal(snap,config.layouts);assert.ok(gap(director.get('dog'),director.get('reader'))>=.48);});assert.ok(gap(player,director.get('dog'))<1.7);
});

test('A cached lobby dog cannot overlap a newly arriving resident during sync',()=>{
 const director=new ActorDirector(),layouts={lobby:[]},player={x:25,y:16};
 const config={place:'lobby',layouts,characters:[],player,dogFollowing:false,dogAnchor:{x:10,y:10}};
 director.sync(config);director.sync({...config,characters:[{id:'arrival',x:10,y:10}]});
 assert.ok(gap(director.get('dog'),director.get('arrival'))>=.48);
 const before=director.get('dog');let moved=false;
 run(director,8,{},snap=>{legal(snap,layouts);assert.ok(gap(director.get('dog'),director.get('arrival'))>=.48);moved||=gap(before,director.get('dog'))>.3;});assert.ok(moved);
});

test('A regional NPC authored inside a large building receives a legal work area and keeps wandering',()=>{
 const layouts={railway:[{id:'large-station',type:'station',x:6,y:14.3}]};
 const character={id:'station-reader',route:'railway',x:12,y:8};
 assert.ok(!canStand('railway',layouts,character.x,character.y));
 const {director,config}=fixture({place:'railway',layouts,characters:[character],player:{x:27,y:17}});
 const first=director.get(character.id);assert.ok(gap(first.anchor,character)>2.2);
 assert.deepEqual(first.sourceAnchor,{x:12,y:8});assert.ok(canStand('railway',layouts,first.anchor.x,first.anchor.y));
 let moved=false;
 run(director,22,{},view=>{legal(view,layouts);const actor=director.get(character.id);assert.ok(canStand('railway',layouts,actor.anchor.x,actor.anchor.y));moved||=gap(first,actor)>.3;});
 assert.ok(moved,'Recovery must repair the idle area as well as the visible feet');
 const before=director.get(character.id);director.sync(config);
 assert.equal(director.get(character.id).x,before.x);assert.equal(director.get(character.id).y,before.y);assert.deepEqual(director.get(character.id).anchor,before.anchor);
});

test('Construction repairs an invalid source area and removing it restores the authored area without teleportation',()=>{
 const layouts={railway:[]},character={id:'station-reader',route:'railway',x:12,y:8};
 const {director,config}=fixture({place:'railway',layouts,characters:[character],player:{x:27,y:17}});
 layouts.railway.push({id:'construction',type:'station',x:6,y:14.3});director.update(1/60);
 const repaired=director.get(character.id);assert.ok(canStand('railway',layouts,repaired.anchor.x,repaired.anchor.y));assert.ok(gap(repaired.anchor,character)>2.2);
 let moved=false;run(director,14,{},view=>{legal(view,layouts);moved||=gap(repaired,director.get(character.id))>.3;});assert.ok(moved);
 const before=director.get(character.id);layouts.railway=[];director.sync(config);
 const restored=director.get(character.id);assert.deepEqual(restored.anchor,{x:12,y:8});assert.equal(restored.x,before.x);assert.equal(restored.y,before.y);
 run(director,35,{},view=>legal(view,layouts));assert.ok(gap(director.get(character.id),character)<2.8,'The existing NPC walks back toward the restored work area');
});
import {venuePeople,venueLine} from '../src/actors.mjs';
import {characters} from '../src/content.mjs';
import {newGame,talk,isGuestResting} from '../src/engine.mjs';
for(const [place,id] of Object.entries({lounge:'leo',conservatory:'june',bookshop:'arthur',quay:'nora'})){
 test(place+' resident walks safely, shares relationships and changes conversation each day',()=>{
  const s=newGame();s.place=place;s.player={x:18,y:15.5,direction:'north'};
  const people=venuePeople(s,characters,new Map(),isGuestResting);
  assert.deepEqual(people.map(p=>p.id),[id]);
  assert.deepEqual(venuePeople(s,characters,new Map([[id,{place:'library'}]])),[]);
  assert.deepEqual(venuePeople(s,characters,new Map(),()=>true),[]);
  const {director}=fixture({place,characters:people,player:s.player,layouts:s.layouts});
  const start=director.get(id);
  let walked=false;
  run(director,10,{},view=>{legal(view,s.layouts);const a=director.get(id);walked||=a.moving&&a.frame>0&&gap(start,a)>.25;});
  assert.ok(walked);
  const before=s.relationships[id]||0;
  assert.ok(talk(s,id,0).ok);assert.ok(talk(s,id,1).ok);
  assert.equal(s.relationships[id],before+1);
  const lines=new Set();
  for(s.day=1;s.day<=3;s.day++)for(const choice of [undefined,0,1])lines.add(venueLine(s,id,choice));
  assert.equal(lines.size,9);
  s.place='lobby';assert.equal(venuePeople(s,characters),null);assert.equal(venueLine(s,id),'');
 });
}
