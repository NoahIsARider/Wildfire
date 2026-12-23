// Optional expansion state. Replies arrive on their recorded calendar day;
// reading a panel never changes a room, a choice or a reply date.
const plain=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const integer=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
const has=(object,key)=>Object.prototype.hasOwnProperty.call(object,key);
const bad=()=>{throw Error('Invalid winter progress');};
const roomExists=(s,id)=>integer(id,0,5)&&Array.isArray(s.rooms)&&s.rooms.every(plain)&&s.rooms.some((r,index)=>(r.id??index)===id);
export function validateWinter(s){
 if(s.winter===undefined)return;
 const w=s.winter;
 if(!integer(s.day,1,100000)||!plain(w)||Object.keys(w).some(k=>!['chapters','ending','day','pairs'].includes(k))||!Array.isArray(w.chapters)||w.chapters.length>10)bad();
 let previous;
 for(const chapter of w.chapters){
  if(!plain(chapter)||Object.keys(chapter).some(k=>!['day','room','seen','choice','replyDay'].includes(k))||!integer(chapter.day,1,s.day)||!roomExists(s,chapter.room)||!Array.isArray(chapter.seen)||chapter.seen.length>3||new Set(chapter.seen).size!==chapter.seen.length||Array.from(chapter.seen).some(i=>!integer(i,0,2)))bad();
  if(previous&&(chapter.day<=previous.day||!has(previous,'choice')||previous.replyDay>chapter.day))bad();
  if(has(chapter,'choice')){
   if(!integer(chapter.choice,0,1)||chapter.seen.length!==3||!integer(chapter.replyDay,chapter.day+1,s.day+1))bad();
  }else if(has(chapter,'replyDay'))bad();
  previous=chapter;
 }
 if(has(w,'pairs')&&(!Array.isArray(w.pairs)||new Set(w.pairs).size!==w.pairs.length||!Array.from(w.pairs).every(i=>integer(i,0,4)&&w.chapters[i+5]?.replyDay<=s.day)))bad();
 if(has(w,'ending')){
  if(!integer(w.ending,0,2)||!integer(w.day,1,s.day)||w.chapters.length!==10||w.chapters.some(c=>!has(c,'choice')||c.replyDay>w.day))bad();
 }else if(has(w,'day'))bad();
}
export function winterAction(s,kind,i){
 // Validate first so a rejected action cannot partially repair or overwrite a save.
 try{validateWinter(s);}catch{return false;}
 if(!integer(s.day,1,100000))return false;
 if(kind==='start'){
  if(s.winter!==undefined)return false;
  s.winter={chapters:[]};return true;
 }
 const w=s.winter;if(!w||has(w,'ending'))return false;
 const chapter=w.chapters.at(-1);
 if(kind==='host'){
  if(!['lobby','garden'].includes(s.place)||w.chapters.length>=10||!roomExists(s,i)||chapter&&(chapter.day>=s.day||!has(chapter,'choice')||chapter.replyDay>s.day))return false;
  const room=s.rooms.find((r,index)=>(r.id??index)===i);
  if(room.guest||room.dirty||room.repair)return false;
  room.dirty=true;w.chapters.push({day:s.day,room:i,seen:[]});return true;
 }
 if(kind==='inspect'){
  if(!chapter||has(chapter,'choice')||!integer(i,0,2)||chapter.seen.includes(i))return false;
  chapter.seen.push(i);return true;
 }
 if(kind==='choose'){
  if(!chapter||has(chapter,'choice')||chapter.seen.length!==3||!integer(i,0,1))return false;
  chapter.choice=i;chapter.replyDay=s.day+1;return true;
 }
 if(kind==='end'){
  if(!integer(i,0,2)||w.chapters.length!==10||w.chapters.some(c=>!has(c,'choice')||c.replyDay>s.day))return false;
  w.ending=i;w.day=s.day;return true;
 }
 return false;
}
export function pairLeaves(s,first,second){
 const w=s.winter;
 if(!w||!integer(first,0,4)||second!==first+5||!(w.chapters[second]?.replyDay<=s.day)||w.pairs?.includes(first))return false;
 (w.pairs??=[]).push(first);
 return true;
}
