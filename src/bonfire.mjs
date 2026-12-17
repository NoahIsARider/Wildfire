import {tales} from './bonfire-stories.mjs';
export {tales};
export function validateFire(s){
 if(s.fire===undefined)return;
 if(!s.flags.bonfire||!s.fire||typeof s.fire!=='object'||Array.isArray(s.fire))throw Error('Invalid Bonfire save');
 for(const [id,r] of Object.entries(s.fire)){
  if(!tales.some(t=>t.id===id)||!r||!Array.isArray(r.seen)||new Set(r.seen).size!==r.seen.length||r.seen.some(i=>![0,1,2].includes(i))||
   (r.choice===undefined?r.day!==undefined:(![0,1].includes(r.choice)||r.seen.length!==3||!Number.isInteger(r.day)||r.day<1||r.day>s.day)))throw Error('Invalid Bonfire chapter');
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
