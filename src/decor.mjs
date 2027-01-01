export const finishes = {
 floor: [
  {id:'floor1',name:'Honey oak boards',price:32},
  {id:'floor2',name:'Black and white checkerboard',price:40},
  {id:'floor3',name:'Terracotta tiles',price:36},
  {id:'floor4',name:'Blue glazed tiles',price:44}
 ]
};

const rooms=new Set(['lobby','kitchen','dining','lounge','conservatory','library',...Array.from({length:6},(_,i)=>'room'+i)]);
const designs=new Set(Object.values(finishes).flat().map(f=>f.id));
const record=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype;
const find=(kind,id)=>Object.hasOwn(finishes,kind)&&finishes[kind].find(f=>f.id===id);

// Accept the retired v0.5.0 designs only while reading old saves.
const retired=id=>typeof id==='string'&&/^(wall[1-4]|painting([1-9]|1[0-2]))$/.test(id);
export function validateDecor(s){
 const d=s.decor;
 if(d===undefined)return;
 if(!record(d)||Object.keys(d).some(k=>k!=='owned'&&k!=='rooms')||
    !Array.isArray(d.owned)||!record(d.rooms)||d.owned.length>designs.size+16||
    new Set(d.owned).size!==d.owned.length||[...d.owned].some(id=>!designs.has(id)&&!retired(id)))
  throw Error('Invalid decoration collection');
 for(const [place,selected] of Object.entries(d.rooms)){
  if(!rooms.has(place)||!record(selected)||Object.entries(selected).some(([kind,id])=>!d.owned.includes(id)||!(find(kind,id)||retired(id)&&kind===id.replace(/\d+$/,''))))
   throw Error('Invalid room decoration');
 }
 if(d.owned.some(retired)){
  d.owned=d.owned.filter(id=>designs.has(id));
  for(const [place,selection] of Object.entries(d.rooms)){
   delete selection.wall;
   delete selection.painting;
   if(!selection.floor)delete d.rooms[place];
  }
  if(!d.owned.length)delete s.decor;
 }
}

export function applyFinish(s,kind,id){
 const place=s.place;
 if(!rooms.has(place))return {ok:false,message:'Choose a room inside the hotel.'};
 if(typeof kind!=='string'||!Object.hasOwn(finishes,kind))return {ok:false,message:'Unknown decoration.'};
 validateDecor(s);
 const selected=s.decor?.rooms[place];
 // A missing selection always uses the original artwork, even in old saves.
 if(id==='original'){
  if(selected){
   delete selected[kind];
   if(!Object.keys(selected).length)delete s.decor.rooms[place];
  }
  return {ok:true,message:'Original '+kind+' restored.'};
 }
 const design=find(kind,id);
 if(!design)return {ok:false,message:'Choose a design for this surface.'};
 const purchase=!s.decor?.owned.includes(id);
 if(purchase&&(!Number.isFinite(s.money)||s.money<design.price))return {ok:false,message:'You need $'+design.price+' for this design.'};
 const d=s.decor??={owned:[],rooms:{}};
 if(purchase){
  s.money-=design.price;
  d.owned.push(id);
 }
 (d.rooms[place]??={})[kind]=id;
 return {ok:true,message:design.name+(purchase?' purchased and applied. Reuse it in any room.':' applied.')};
}
