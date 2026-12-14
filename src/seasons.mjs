// Season rules. The calendar decides the season; this module decides what a
// season does to the hotel. Everything here is pure data or a pure function of
// saved state, so a save can be validated and a test can hold one variable still.
export const SEASONS=['Autumn','Winter','Spring','Summer'];

// heating: extra nightly dollars per occupied room that has no warmth of its own.
// arrivals: travellers who present themselves at the desk each morning.
// forage: how many of each thing one gathering action yields; 0 means the
// season offers none and the reason is spoken rather than implied.
export const seasonRules={
 Autumn:{
  heating:1,arrivals:2,
  forage:{herbs:3,berry:3,mushroom:3},
  morning:'The orchard is heavy. Windfalls on the garden path.',
  night:'A first bite in the air. The maple holds its colour for another week.',
  clothes:'a wool coat',
  guests:['sam','iris','oscar','elias','ruth','nell'],
  marketBlocked:{}
 },
 Winter:{
  heating:2,arrivals:1,
  forage:{herbs:1,berry:0,mushroom:0},
  morning:'Frost on the inside of the window. The lane is passable on foot.',
  night:'Snow at the glass. The fire is doing most of the arguing.',
  clothes:'a heavy coat and boots',
  guests:['nell','iris','ruth','elias','sam','oscar'],
  marketBlocked:{berry:'Nothing is being picked this month. The canes are under snow.'}
 },
 Spring:{
  heating:1,arrivals:2,
  forage:{herbs:3,berry:0,mushroom:0},
  morning:'Wet earth and new green. Someone has left the garden gate open.',
  night:'Rain on the porch roof. Spades left standing where they were dropped.',
  clothes:'a mackintosh',
  guests:['ruth','oscar','iris','sam','elias','nell'],
  marketBlocked:{mushroom:'Spring ground gives no mushrooms worth cooking.'}
 },
 Summer:{
  heating:0,arrivals:3,
  forage:{herbs:2,berry:3,mushroom:2},
  morning:'The garden is loud with bees. Every window wants to be open.',
  night:'A warm evening. The lawn keeps people out later than they meant.',
  clothes:'a hat and a light coat',
  guests:['oscar','sam','iris','ruth','nell','elias'],
  marketBlocked:{}
 }
};

export const seasonRule=season=>seasonRules[season]||seasonRules.Autumn;

// A room that already keeps itself warm does not bill coal.
export function heatingBill(rooms,warmthOf,season){
 const rate=seasonRule(season).heating;let bill=0,heated=0;
 for(const room of rooms){
  if(!room.guest)continue;
  if(warmthOf(room.id)>=4)continue;
  bill+=rate;heated++;
 }
 return {bill,heated,rate};
}

export function forageFor(season,id){
 const n=seasonRule(season).forage[id]??0;
 return Number.isInteger(n)&&n>0?n:0;
}

export function arrivalsFor(season){return seasonRule(season).arrivals;}

// Travellers arrive in a season-shaped order, so a winter desk keeps meeting
// people who want warmth and a summer desk keeps meeting people who want the garden.
export function seasonalGuestIds(season,day,count=arrivalsFor(season)){
 const order=seasonRule(season).guests;
 return Array.from({length:count},(_,i)=>order[(((day-1)*count+i)%order.length+order.length)%order.length]);
}

export function marketRefusal(season,itemId){
 return seasonRule(season).marketBlocked[itemId]||'';
}

// Winter keeps a fire in every occupied room. Other seasons only bill for one on
// a genuinely cold night, so an ordinary autumn evening costs what it always did.
export function coldNight(season,weather){
 return season==='Winter'||/frost|snow/i.test(weather||'');
}
