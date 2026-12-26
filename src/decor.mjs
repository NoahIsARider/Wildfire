export const finishes = {
 floor: [
  {id:'floor1',name:'Honey oak boards',price:32},
  {id:'floor2',name:'Black and white checkerboard',price:40},
  {id:'floor3',name:'Terracotta tiles',price:36},
  {id:'floor4',name:'Blue glazed tiles',price:44}
 ],
 wall: [
  {id:'wall1',name:'Olive blossoms',price:22},
  {id:'wall2',name:'Blue pinstripes',price:18},
  {id:'wall3',name:'Golden damask',price:30},
  {id:'wall4',name:'Climbing roses',price:26}
 ],
 painting: [
  {id:'painting5',name:'Red Moon · Expressionism',price:24},
  {id:'painting6',name:'Vermilion Bay · Fauvism',price:24},
  {id:'painting7',name:'Daybreak · Impressionism',price:24},
  {id:'painting8',name:'Turning Wheat · Post-Impressionism',price:24},
  {id:'painting9',name:'A Wheel Sees · Dada',price:24},
  {id:'painting10',name:'Please Hold · Pop Art',price:24},
  {id:'painting11',name:'Silver at Supper · Classical',price:24},
  {id:'painting12',name:'Broken Sonata · Cubism',price:24},

  {id:'painting1',name:'The train in the snow',price:16},
  {id:'painting2',name:'Lighthouse by the sea',price:18},
  {id:'painting3',name:'The lemon tree',price:14},
  {id:'painting4',name:'Beyond the mountains',price:20}
 ]
};

const rooms=new Set(['lobby','kitchen','dining','lounge','conservatory','library',...Array.from({length:6},(_,i)=>'room'+i)]);
const designs=new Set(Object.values(finishes).flat().map(f=>f.id));
const record=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype;
const find=(kind,id)=>Object.hasOwn(finishes,kind)&&finishes[kind].find(f=>f.id===id);

export function validateDecor(s){
 const d=s.decor;
 if(d===undefined)return;
 if(!record(d)||Object.keys(d).some(k=>k!=='owned'&&k!=='rooms')||
    !Array.isArray(d.owned)||!record(d.rooms)||d.owned.length>designs.size||
    new Set(d.owned).size!==d.owned.length||[...d.owned].some(id=>!designs.has(id)))
  throw Error('Invalid decoration collection');
 for(const [place,selected] of Object.entries(d.rooms)){
  if(!rooms.has(place)||!record(selected)||Object.entries(selected).some(([kind,id])=>!find(kind,id)||!d.owned.includes(id)))
   throw Error('Invalid room decoration');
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
