// The six annual gatherings that belong to Maplewood. Data and pure lookups only:
// the engine owns money, stock, time and the record of what actually happened.
import {calendarFor} from './town.mjs';

export const FESTIVALS=[
 {
  id:'blossoms',name:'First Blossoms',month:4,date:12,place:'garden',weatherAny:true,
  kicker:'THE GARDEN, IN FLOWER',
  text:'The apple trees open all at once and the town stops pretending it has other work. June ties a strip of cloth to the oldest tree and asks the hotel to keep a table out for anybody who walks up the lane. Nobody is charged for standing under a tree.',
  work:{label:'Tie a ribbon and keep the garden gate open · 90 min',minutes:90,money:0,items:{}},
  needs:{},
  effects:{reputation:.25,minutes:0,items:{},satisfaction:5,memoryFor:['june','nora'],memory:'You kept the garden gate open for the blossom.',
   log:'The blossom afternoon went on longer than anyone planned. June left the ribbon on the tree and a jar of honey on the step.'}
 },
 {
  id:'openhouse',name:'Open House',month:3,date:15,place:'lobby',
  kicker:'THE FRONT ROOM, THAWING',
  text:'Before the season turns busy, Maplewood walks through the hotel to see what the winter did to it. Clara will not let you tidy anything into a lie. Clean rooms, a straight chair, and an honest answer about the latch in 104 are the whole invitation.',
  work:{label:'Air the rooms and answer the town honestly · 120 min',minutes:120,money:2,items:{}},
  needs:{roomsReady:true},
  effects:{reputation:.4,minutes:0,items:{timber:2},satisfaction:4,memoryFor:['arthur','nora'],memory:'You showed the town the hotel as it actually is, and Theo brought two lengths of cedar up from the yard.',
   log:'Open House. Somebody’s cousin asked about work, and Theo left two lengths of cedar by the kitchen door as a house-warming.'}
 },
 {
  id:'longest',name:'Longest Evening',month:6,date:21,place:'garden',
  kicker:'THE LAWN, LATE',
  text:'The light holds until nearly ten. Mabel wants one long table on the grass and no menus, and the guests are invited to stay up rather than retire. It is the one night the hotel is allowed to keep people from their beds.',
  work:{label:'Set the long table on the lawn · 150 min',minutes:150,money:6,items:{}},
  needs:{portions:2},
  effects:{reputation:.3,money:14,items:{},satisfaction:8,memoryFor:['arthur','june'],memory:'You ate outside after the light went. Nobody wanted to be the first to leave the table.',
   log:'Longest Evening. Fourteen people at one table and money in the till from the drink trade. Arthur read the last page out loud because it was too dark to see.'}
 },
 {
  id:'harvest',name:'Harvest Table',month:10,date:5,place:'dining',
  kicker:'THE DINING ROOM',
  text:'The orchard comes in and the town brings whatever it grew to the same table. The hotel’s part is the cooking and the room. Mabel puts a chalk board by the door so people can see what they are eating and who brought it.',
  work:{label:'Cook for the harvest table · 150 min',minutes:150,money:4,items:{}},
  needs:{portions:3},
  effects:{reputation:.35,money:20,items:{apple:4},satisfaction:7,memoryFor:['theo','june'],memory:'You cooked for the harvest table and the town ate in your dining room.',
   log:'Harvest Table. Every plate came back empty and half the town stayed to wash up. Six bushels of apples went home with people who had none.'}
 },
 {
  id:'bookfair',name:'Maplewood Book Fair',month:11,date:9,place:'library',
  kicker:'THE LIBRARY',
  text:'Arthur clears a shelf for anything the town has finished with and prices nothing. The hotel provides the room and a kettle. He is firm that a book left here must never become a recommendation he owes a stranger.',
  work:{label:'Clear a shelf with Arthur · 120 min',minutes:120,money:8,items:{}},
  needs:{flags:['library']},
  effects:{reputation:.5,minutes:0,items:{},satisfaction:6,memoryFor:['arthur','nora'],memory:'You cleared a shelf for the book fair and refused to say which books were good.',
   log:'Book Fair. Forty-one books changed hands without a price on any of them. Arthur wrote “held in common, ask before taking” on a card and taped it to the shelf end.'}
 },
 {
  id:'snow',name:'Night of Snow',month:12,date:21,place:'lobby',
  kicker:'THE WHOLE HOUSE, LIT',
  text:'The shortest day. Every lamp is lit early, the hearth is fed through the afternoon, and the door is left unlatched for anyone still out on the lane. Guests are told plainly that the fire is the point and the bill is not raised for the evening.',
  work:{label:'Fill the hearth and light every lamp · 120 min',minutes:120,money:0,items:{timber:4}},
  needs:{},
  effects:{reputation:.3,money:0,items:{},satisfaction:10,warmth:true,memoryFor:['arthur','nora','theo','june'],memory:'You lit the house for the shortest day and left the door unlatched.',
   log:'Night of Snow. Two travellers who could not make the station slept in the reading chairs, and no one asked them for anything.'}
 }
];

export const FESTIVAL_IDS=FESTIVALS.map(f=>f.id);
export const festivalById=id=>FESTIVALS.find(f=>f.id===id)||null;

// Which gathering falls on this calendar day, if any.
export function festivalOn(day){
 const c=calendarFor(day);
 return FESTIVALS.find(f=>f.month===c.month&&f.date===c.date)||null;
}

// The first calendar day at or after fromDay whose month/date is this gathering.
export function festivalDayNumber({month,date},fromDay=1){
 for(let d=fromDay;d<=fromDay+800;d++){
  const c=calendarFor(d);
  if(c.month===month&&c.date===date)return d;
 }
 return null;
}

// The next gatherings in order, annotated with how many days remain.
export function upcomingFestivals(day,count=3){
 const rows=[];
 for(const f of FESTIVALS){
  const at=festivalDayNumber(f,day);
  if(at!==null)rows.push({...f,day:at,inDays:at-day});
 }
 rows.sort((a,b)=>a.day-b.day);
 return rows.slice(0,count);
}

export function ranThisYear(record,id,day){
 const year=calendarFor(day).year;
 return Array.isArray(record?.[year])&&record[year].includes(id);
}

// Saves keep only known ids, once each, inside the year they belong to.
export function validateFestivalRecord(record,day){
 const c=calendarFor(day),known=new Set(FESTIVAL_IDS),clean={};
 if(!record||typeof record!=='object'||Array.isArray(record))return clean;
 for(const [year,ids]of Object.entries(record)){
  if(!/^\d{4}$/.test(year)||Number(year)<1975||Number(year)>c.year+1||!Array.isArray(ids))continue;
  const unique=[...new Set(ids.filter(id=>known.has(id)))];
  if(unique.length)clean[year]=unique;
 }
 return clean;
}
