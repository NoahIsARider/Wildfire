// Terrain art is raster-only. This module places original AI images; it never
// paints pixels, generates a texture, or changes the authoritative terrain.
import {TILE} from './content.mjs';
import {tide,shoreX} from './tide.mjs';
import {regionById} from './literary-world.mjs';
import {objectDef,tileAt,canStand,findPath,isOutdoor} from './maps.mjs';
import {assetPath} from './art.mjs';

const materials={
 cobble:['old-cobble',256,'worn-stone'],wetstone:['old-cobble',256,'worn-stone'],
 terracotta:['terracotta-paving',150,'worn-stone'],asphalt:['worn-asphalt',350,'worn-stone'],
 clay:['weathered-clay',350,'packed-dirt'],prairie:['olive-grass',400,'packed-dirt'],
 meadow:['olive-grass',400,'packed-dirt'],wildflowers:['olive-grass',400,'packed-dirt'],
 dusklawn:['olive-grass',400,'worn-stone'],frostgrass:['olive-grass',400,'packed-dirt'],
 sand:['coastal-sand',350,'pressed-sand'],shellsand:['coastal-sand',350,'pressed-sand'],
 flint:['forest-loam',350,'packed-dirt'],slate:['forest-loam',350,'packed-dirt'],
 lavendersnow:['winter-snow',400,'pressed-snow']
};
const pointFor=obj=>obj.approach||{x:obj.x+objectDef(obj.type).w/2,y:obj.y+.3};
export function groundProfile(place,season){
 const ground=place==='quay'?'cobble':place==='mountains'||place==='garden'&&season==='Winter'?'lavendersnow':place==='railway'?'forest':regionById[place]?.ground||'meadow';
 const [material,repeat,trail]=ground==='forest'?['forest-loam',350,'packed-dirt']:materials[ground]||materials.meadow;
 const coastal=place==='quay'||!!regionById[place]?.coast;
 const shore=coastal?(place==='quay'||regionById[place]?.urban?'quay':'surf'):place==='mountains'?'snow-bank':'stream-bank';
 return {material,repeat,trail,shore,coastal,winter:ground==='lavendersnow',urban:place==='quay'||!!regionById[place]?.urban,paved:['old-cobble','terracotta-paving','worn-asphalt'].includes(material),courtyard:['university','estate','manor'].includes(place),art:assetPath('ground-v4',material)};
}
function nearestFloor(place,layouts,target,reachable){
 let best=null,distance=Infinity;
 for(let y=6;y<=17.5;y+=.5)for(let x=6;x<=28.5;x+=.5){
  const d=Math.hypot(x-target.x,y-target.y);if(d>=distance||reachable&&!reachable.has(x+','+y)||!canStand(place,layouts,x,y))continue;
  best={x,y};distance=d;
 }
 return best;
}
function reachableFloor(place,layouts,start){
 const seen=new Set(),queue=start?[start]:[];if(start)seen.add(start.x+','+start.y);
 for(let i=0;i<queue.length;i++)for(const [dx,dy]of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){
  const p={x:queue[i].x+dx,y:queue[i].y+dy},key=p.x+','+p.y;
  if(seen.has(key)||!canStand(place,layouts,p.x,p.y))continue;seen.add(key);queue.push(p);
 }
 return seen;
}
function patchStaysOnLand(place,p,w,h,angle){
 const radians=angle*Math.PI/180,halfX=(Math.abs(Math.cos(radians))*w+Math.abs(Math.sin(radians))*h)/2,halfY=(Math.abs(Math.sin(radians))*w+Math.abs(Math.cos(radians))*h)/2;
 const nx=Math.max(1,Math.ceil(halfX*2/12)),ny=Math.max(1,Math.ceil(halfY*2/12));
 for(let iy=0;iy<=ny;iy++)for(let ix=0;ix<=nx;ix++){
  const x=-halfX+ix/nx*halfX*2,y=-halfY+iy/ny*halfY*2;
  if(regionById[place]?.coast&&!regionById[place].urban&&p.x+x/TILE>=shoreX(p.y+y/TILE)-.15)return false;
  if(tileAt(place,Math.floor(p.x+x/TILE),Math.floor(p.y+y/TILE))==='water')return false;
 }
 return true;
}
export function groundPlan(place,layouts,season){
 if(!isOutdoor(place))return null;
 const profile=groundProfile(place,season),objects=layouts[place]||[],patches=[],paths=[];
 const add=(id,x,y,w,h,angle=0,role='detail')=>patches.push({id,x:x*TILE,y:y*TILE,w,h,angle,role,art:assetPath('ground-details-v4',id)});
 const entryObject=objects.find(o=>o.action==='return'||o.action==='lobby');
 const entry=nearestFloor(place,layouts,entryObject?pointFor(entryObject):{x:18,y:17.5});
 const reachable=reachableFloor(place,layouts,entry);
 const facade=objects.find(o=>o.architecture||['station','lodge'].includes(o.type));
 const targets=[facade&&{id:'entrance',point:pointFor(facade)},...objects.filter(o=>['literary-work','bridge','gatherHerbs'].includes(o.action)).map(o=>({id:o.id,point:pointFor(o)}))].filter(Boolean);
 // Garden paths connect its actual hotel door, beds and seating, not a fixed +.
 if(place==='garden')for(const o of objects.filter(o=>['bench','herbbed'].includes(o.type)))targets.push({id:o.id,point:pointFor(o)});
 const stamped=new Set();
 for(const target of new Map(targets.map(t=>[t.id,t])).values()){
  const end=nearestFloor(place,layouts,target.point,reachable);if(!entry||!end||Math.hypot(end.x-target.point.x,end.y-target.point.y)>3.3)continue;
  const route=[entry,...findPath(place,layouts,entry,end)];
  if(route.length===1&&Math.hypot(entry.x-end.x,entry.y-end.y)>.1)continue;
  paths.push({id:target.id,from:entry,to:end,route});
  let accumulated=50;
  for(let i=0;i<route.length;i++){
   if(i)accumulated+=Math.hypot(route[i].x-route[i-1].x,route[i].y-route[i-1].y)*TILE;
   if(accumulated<46)continue;accumulated=0;
   const p=route[i],key=p.x+','+p.y;if(stamped.has(key))continue;stamped.add(key);
   if(tileAt(place,Math.floor(p.x),Math.floor(p.y))==='water')continue;
   const next=route[i+1]||route[i-1]||p,angle=Math.atan2(next.y-p.y,next.x-p.x)*180/Math.PI;
   if(!profile.paved){
    const w=place==='garden'?100:118,h=place==='garden'?64:74;
    const candidates=[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5],[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:p.x+dx,y:p.y+dy}));
    const centre=candidates.find(q=>canStand(place,layouts,q.x,q.y)&&patchStaysOnLand(place,q,w,h,angle));
    if(centre)add(profile.trail,centre.x,centre.y,w,h,angle,'path');
   }
  }
 }
 // Clusters belong at thresholds and garden/forest edges. The central walking
 // lane stays quiet; no uniform scatter or simulation collision is introduced.
 const accents=profile.winter?(place==='garden'?['snow-steps-v']:['rail-ballast']):profile.coastal?['shells']:place==='garden'&&season&&season!=='Autumn'?['grass-tuft']:profile.urban?['moss-stones','stone-crack']:['oak-leaves','grass-tuft','beech-litter'];
 const anchors=place==='garden'?[[6.4,8.1],[7.1,12],[11.4,16.9],[26.5,8],[27.5,16.8]]:[[6.3,14.2],[6.8,17.3],[27.2,14.1],[27.7,17.4],[11.5,17.6]];
 for(let i=0;i<anchors.length;i++){
  const [x,y]=anchors[i];if(tileAt(place,Math.floor(x),Math.floor(y))==='water')continue;
  if(!canStand(place,layouts,x,y))continue;
  if(profile.coastal&&!patchStaysOnLand(place,{x,y},82,61,i%2?-13:9))continue;
  add(accents[i%accents.length],x,y,profile.winter?44:82,profile.winter?27:61,i%2?-13:9);
 }
 if(entry&&entryObject&&!profile.paved){
  const end=pointFor(entryObject),distance=Math.hypot(end.x-entry.x,end.y-entry.y)*TILE,centre={x:(entry.x+end.x)/2,y:(entry.y+end.y)/2},w=distance+70,h=place==='garden'?64:74,angle=Math.atan2(end.y-entry.y,end.x-entry.x)*180/Math.PI;
  if(distance>5&&patchStaysOnLand(place,centre,w,h,angle))add(profile.trail,centre.x,centre.y,w,h,angle,'threshold');
 }
 if(facade){const p=nearestFloor(place,layouts,pointFor(facade));if(p)add(profile.winter?'snow-steps-v':profile.coastal?'sand-steps':profile.urban?'stone-crack':'beech-litter',p.x+.5,p.y+.4,70,48,0);}
 if(profile.courtyard)for(const [x,y]of [[5.5,14.4],[5.7,16.5],[29,14.7],[28.9,17.8]])add('grass-tuft',x,y,100,72,0);
 return {profile,patches,paths};
}

export function groundHTML(place,layouts,sessionRasters=new Map(),season){
 const plan=groundPlan(place,layouts,season);if(!plan)return '';
 const {profile}=plan;
 const art=source=>sessionRasters.get(source)||source;
 const backdrop=art(profile.courtyard?assetPath('ground-v4','olive-grass'):profile.art),repeat=profile.courtyard?400:profile.repeat;
 let html=`<div class="surface ground-base" ${profile.courtyard?'data-ground-underlay="olive-grass"':`data-ground-material="${profile.material}"`} style="left:-1200px;top:-1600px;width:4000px;height:3000px;background-image:url('${backdrop}');background-size:${repeat}px ${repeat}px;background-position:1200px 1600px"></div>`;
 if(profile.courtyard){const facade=layouts[place].find(o=>o.architecture),top=(facade.y-.25)*TILE;html+=`<div class="surface ground-courtyard" data-ground-material="${profile.material}" style="left:275px;top:${top}px;width:1200px;height:600px;background-image:url('${art(profile.art)}');background-size:${profile.repeat}px ${profile.repeat}px;background-position:-275px ${-top}px"></div>`;}
 // Every water cell samples one continuous larger raster. No 50px water repeat,
 // colored substitute, clipping mask, or change to the collision data.
 const water=art(assetPath('ground-v4','quiet-water'));
 if(place==='garden'){
  // The water stays inside the existing three-tile no-walk square. Its stone rim overlaps dry ground.
  const pond=art(assetPath('garden-season',profile.winter?'ice':'pool'));
  html+=`<img alt="" class="ground-decal" src="${pond}" style="left:335px;top:691px;width:180px;height:auto">`;
 }else if(profile.coastal&&!profile.urban){
  html+=`<div class="surface ground-water-field" style="left:${tide.left}px;top:${tide.top}px;width:1800px;height:${tide.height}px;background-image:url('${art(assetPath('ground-shores-v4','tide'))}'),url('${water}');background-size:${tide.width}px ${tide.height}px,1250px 1400px;background-position:0 0,550px 0;background-repeat:no-repeat"></div>`;
 }else{
 if(profile.coastal)html+=`<div class="surface ground-water-field" style="left:1350px;top:-1600px;width:1450px;height:3000px;background-image:url('${water}');background-size:350px 350px;background-position:-1350px 1600px"></div>`;
 if(place==='mountains'||place==='railway'){
  const x=place==='mountains'?1050:1100;
  html+=`<div class="surface ground-water-field" style="left:${x}px;top:-1600px;width:150px;height:3000px;background-image:url('${water}');background-size:350px 350px;background-position:${-x}px 1600px"></div>`;
 }
 for(let y=0;y<20;y++)for(let x=0;x<32;x++)if(tileAt(place,x,y)==='water'){
  html+=`<div class="ground-tile ground-water" style="left:${x*TILE}px;top:${y*TILE}px;background-image:url('${water}');background-size:350px 350px;background-position:${-x*TILE}px ${-y*TILE}px"></div>`;
 }
 if(place==='railway')html+=`<div class="surface ground-rail" style="left:850px;top:0;width:100px;height:1000px;background-image:url('${art(assetPath('ground-v4','rail-track'))}');background-size:100px 300px"></div>`;
 // The narrow illustrated lip stays within 7.5px of the true terrain boundary.
 const shores=[];
 for(let y=0;y<20;y++)for(let x=1;x<32;x++)if((tileAt(place,x,y)==='water')!==(tileAt(place,x-1,y)==='water'))shores.push({x,y,flip:tileAt(place,x,y)!=='water'});
 for(const p of shores)html+=`<div class="ground-bank" style="left:${p.x*TILE-7.5}px;top:${p.y*TILE}px;width:15px;height:50px;background-image:url('${art(assetPath('ground-shores-v4',profile.shore))}');background-size:15px 320px;background-position:0 ${-p.y*TILE}px;transform:scaleX(${p.flip?-1:1})"></div>`;
 for(let y=1;y<20;y++)for(let x=0;x<32;x++)if((tileAt(place,x,y)==='water')!==(tileAt(place,x,y-1)==='water')){
  const flip=tileAt(place,x,y)==='water'?1:-1;
  html+=`<div class="ground-bank ground-bank-horizontal" style="left:${(x+.5)*TILE-7.5}px;top:${y*TILE-25}px;width:15px;height:50px;background-image:url('${art(assetPath('ground-shores-v4',profile.shore))}');background-size:15px 320px;background-position:0 ${-x*TILE}px;transform:rotate(90deg) scaleX(${flip})"></div>`;
 }
 }
 for(const p of plan.patches){
  const opacity=['path','threshold'].includes(p.role)?((profile.winter||profile.coastal)? .28 : .4):1;
  html+=`<img class="ground-decal" data-ground-role="${p.role}" src="${art(p.art)}" alt="" style="left:${p.x-p.w/2}px;top:${p.y-p.h/2}px;width:${p.w}px;height:${p.h}px;transform:rotate(${p.angle}deg);opacity:${opacity}">`;
 }
 return html;
}
