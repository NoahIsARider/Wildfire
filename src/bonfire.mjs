import {tales} from './bonfire-stories.mjs';
export {tales};
export function validateFire(s){
 if(s.fire===undefined&&!s.fireEnd)return;
 if(!s.flags.bonfire||!s.fire||typeof s.fire!=='object'||Array.isArray(s.fire))throw Error('Invalid Bonfire save');
 const dates=new Set();
 const valid=(v,day)=>[0,1].includes(v)&&Number.isInteger(day)&&day<=s.day;
 if(s.fireEnd!==undefined&&(!s.fireEnd||!valid(s.fireEnd.choice,s.fireEnd.day)||!ready(s,s.fireEnd.day)))throw Error('Invalid Bonfire ending');
 for(const [id,r] of Object.entries(s.fire)){
  if(!tales.some(t=>t.id===id)||!r||!Array.isArray(r.seen)||new Set(r.seen).size!==r.seen.length||r.seen.some(i=>![0,1,2].includes(i))||
   (r.choice===undefined?r.day!==undefined:(![0,1].includes(r.choice)||r.seen.length!==3||!Number.isInteger(r.day)||r.day<1||r.day>s.day)))throw Error('Invalid Bonfire chapter');
  if(r.reply!==undefined||r.visit!==undefined||r.room!==undefined){
   if(r.choice===undefined||!valid(r.reply,r.visit)||r.visit<=r.day||dates.has(r.visit)||!Number.isInteger(r.room)||!s.rooms[r.room])throw Error('Invalid Bonfire return');
   dates.add(r.visit);
  }
 }
}
export function fireAction(s,id,kind,i){
 if(!s.flags.bonfire||!tales.some(t=>t.id===id)||!['garden','lobby'].includes(s.place))return false;
 const r=s.fire?.[id]??{seen:[]};
 if(r.choice!==undefined)return false;
 if(kind==='read'&&[0,1,2].includes(i)&&!r.seen.includes(i))r.seen.push(i);
 else if(kind==='choose'&&[0,1].includes(i)&&r.seen.length===3){r.choice=i;r.day=s.day;}
 else return false;
 (s.fire??={})[id]=r;return true;
}
import {returns} from './bonfire-returns.mjs';
export {returns};
export function ready(s,day=s.day){
 return tales.every(t=>s.fire?.[t.id]?.visit<day);
}
export const busy=s=>tales.some(t=>s.fire?.[t.id]?.visit===s.day);
export const vacant=r=>r&&!r.dirty&&!r.repair&&!r.guest;
export function holdVisit(s,id,reply,room){
 const r=s.fire?.[id];
 if(!s.flags.bonfire||!tales.some(t=>t.id===id)||s.place!==returns[id].place||
    !Number.isInteger(room)||!vacant(s.rooms[room])||![0,1].includes(reply)||
    !(r?.day<s.day)||r.reply!==undefined||busy(s))return false;
 Object.assign(r,{reply,room,visit:s.day});
 s.rooms[room].dirty=true;
 return true;
}
export function finishFire(s,choice){
 if(!s.flags.bonfire||s.fireEnd||s.place!=='garden'||!ready(s)||![0,1].includes(choice))return false;
 s.fireEnd={choice,day:s.day};
 return true;
}
