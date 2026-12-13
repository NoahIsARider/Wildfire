import {allLiteraryRegions,literaryRegions} from './literary-world.mjs';
import {literaryStories} from './literary-stories.mjs';
import {supportingCast} from './region-voices.mjs';
import {furnitureScaleHints} from './visual-scale.mjs';
import {regionComposition} from './scene-composition.mjs';
export const TILE=50, COLS=32, ROWS=20;
export const characters = [
 {id:'clara',name:'Clara Whitmore',role:'The receptionist',place:'lobby',x:23,y:7.3,quote:'A room is a small promise. Clean sheets. A door that closes. Someone who remembers your name.',preference:'Thoughtful hospitality',story:'She stayed to help for a week. That was nine years ago.'},
 {id:'arthur',name:'Arthur Bell',role:'The bookshop owner',place:'lobby',x:10.3,y:10.8,quote:'I used to finish every book. These days I leave a few pages. It is pleasant to have something waiting.',preference:'A quiet corner',story:'He brings a book every Thursday and never takes the same one home.'},
 {id:'mabel',name:'Mabel Finch',role:'The cook',place:'kitchen',x:12,y:10,quote:'The secret is to make enough for one more person. There is usually one more person.',preference:'Seasonal ingredients',story:'Her recipes are written on envelopes, because letters ought to come with supper.'},
 {id:'elias',name:'Elias Ward',role:'The quiet traveler',place:'lobby',x:19,y:10.5,quote:'There was a lodge in the mountains. I remember the kettle more clearly than the view.',preference:'A forest view',story:'A small suitcase. An old photograph. A journey he has not quite finished.'},
 {id:'ruth',name:'Ruth Bennett',role:'The resident writer',place:'lobby',x:14,y:14.8,quote:'I came here to write about somewhere else. Now I keep writing about the breakfast room.',preference:'A writing desk',story:'She is learning that a quiet life is not the same as an empty one.'},
 {id:'theo',name:'Theo Chen',role:'The carpenter',place:'garden',x:23,y:11,quote:'Wood remembers the way it grew. Work with that, and most repairs become a conversation.',preference:'Useful old things',story:'He once worked on the forest railway. He still keeps its timetable.'},
 {id:'june',name:'June Alder',role:'The botanist',place:'garden',x:12,y:8,quote:'A garden is full of departures. The nice thing is that most of them are also arrivals.',preference:'Wild herbs',story:'She knows which plants will grow beside a north-facing wall.'},
 {id:'ben',name:'Ben Holloway',role:'The stationmaster',place:'railway',x:18.8,y:15,quote:'A railway is a long agreement to meet somewhere. Even an abandoned one.',preference:'A repaired bridge',story:'He kept the station clock running long after the last scheduled train.'},
 {id:'agnes',name:'Agnes Vale',role:'The lodgekeeper',place:'mountains',x:18.8,y:15,quote:'People come up here to find silence. Then they spend the evening telling me things.',preference:'A warm meal',story:'She has kept a place at the table for a friend who stopped writing.'},
 {id:'leo',name:'Leo Marín',role:'The pianist',place:'dining',x:23,y:10,quote:'You can tell a great deal about a room by the way it listens.',preference:'An evening audience',story:'He carries his sheet music in a biscuit tin.'},
 {id:'nora',name:'Nora Das',role:'The postmistress',place:'garden',x:18,y:14,quote:'Some letters take years to write and two days to arrive.',preference:'Letters answered',story:'She knows everybody by their handwriting.'},
 {id:'amos',name:'Amos Reed',role:'The orchard keeper',place:'garden',x:26,y:8,quote:'The good apples do not all look alike. You learn that if you keep an orchard long enough.',preference:'A shared harvest',story:'His delivery truck always has room for a passenger.'}
];
export const itemDefs = {
 apple:{name:'Orchard apple',icon:'apple',description:'A little crooked. Sweet all the way through.'},
 herbs:{name:'Garden herbs',icon:'herbs',description:'Thyme, sage, and the smell of a warmer afternoon.'},
 potato:{name:'Potatoes',icon:'soup',description:'For the kind of supper that asks very little.'},
 flour:{name:'Bread flour',icon:'suitcase',description:'A pantry staple, wrapped in brown paper.'},
 milk:{name:'Fresh milk',icon:'tea',description:'Delivered each morning by the Maplewood dairy.'},
 berry:{name:'Wild berries',icon:'apple',description:'Collected beside the old railway.'},
 mushroom:{name:'Forest mushrooms',icon:'herbs',description:'Identified by Ben, who knows these woods.'},
 alpine:{name:'Alpine thyme',icon:'herbs',description:'Found under the snow, still green.'},
 timber:{name:'Cedar timber',icon:'timber',description:'Salvaged carefully. Ready for a new beginning.'},
 photo:{name:'Mountain photograph',icon:'photo',description:'A lodge, a kettle, two friends. Bring it home and display it.'},
 blanket:{name:'Wool blanket',icon:'chair',description:'Agnes tucked it into your bag before you left.'},
 soup:{name:'Garden soup',icon:'soup',description:'Enough warmth for a whole table.'},
 pie:{name:'Apple crumble',icon:'apple',description:'The kitchen smells like somebody coming home.'},
 tea:{name:'Afternoon tea',icon:'tea',description:'A pause, offered in a porcelain cup.'},
 stew:{name:'Mountain stew',icon:'soup',description:'Agnes’s recipe. A meal that has traveled.'},
 foreststew:{name:'Woodland supper',icon:'soup',description:'A recipe learned at the old station.'},
 bread:{name:'Warm bread',icon:'soup',description:'Mabel always saves the end piece.'},
 berrytea:{name:'Berry tea',icon:'tea',description:'A little tart, just right for rain.'},
 pancakes:{name:'Sunday pancakes',icon:'soup',description:'For mornings that can wait.'}
};
export const recipes = [
 {id:'soup',name:'Garden soup',origin:'Mabel’s kitchen',ingredients:{potato:2,herbs:1},portions:3,price:5,minutes:25},
 {id:'pie',name:'Apple crumble',origin:'The family cookbook',ingredients:{apple:2,flour:1},portions:2,price:6,minutes:30},
 {id:'tea',name:'Afternoon tea',origin:'Clara’s little ritual',ingredients:{herbs:1,milk:1},portions:2,price:3,minutes:10},
 {id:'bread',name:'Warm bread',origin:'Mabel’s kitchen',ingredients:{flour:2,milk:1},portions:3,price:3,minutes:30},
 {id:'pancakes',name:'Sunday pancakes',origin:'The family cookbook',ingredients:{flour:1,milk:1,apple:1},portions:3,price:4,minutes:20},
 {id:'stew',name:'Mountain stew',origin:'Agnes · The White Mountains',ingredients:{potato:2,alpine:1},portions:3,price:8,minutes:35,unlock:'mountainRecipe'},
 {id:'foreststew',name:'Woodland supper',origin:'Ben · The Forgotten Railway',ingredients:{mushroom:1,potato:1,herbs:1},portions:3,price:7,minutes:25,unlock:'forestRecipe'},
 {id:'berrytea',name:'Wild berry tea',origin:'Ben · The Forgotten Railway',ingredients:{berry:1,herbs:1},portions:2,price:4,minutes:10,unlock:'forestRecipe'}
];
export const furnitureDefs = {
 coffeetable:{name:'Afternoon tea table',group:'details',sprite:'coffeetable',w:2.3,h:1.8,depth:.8,price:18,comfort:1,function:'dining',story:'A pot of tea, two cups, no particular hurry.'},
 stool:{name:'Maplewood stool',group:'details',sprite:'stool',w:1,h:1.2,depth:.5,price:7,comfort:1,story:'Small enough to pull up to any table.'},
 painting:{name:'A Maplewood autumn',group:'details',sprite:'painting',w:2.4,h:1.7,depth:0,wall:true,price:20,comfort:1,story:'An unnamed painter paid for three nights with this.'},
 clock:{name:'Grandfather clock',group:'details',sprite:'clock',w:1.3,h:3.7,depth:.6,price:25,story:'It has been five minutes slow for forty years.'},
 flowers:{name:'October flowers',group:'details',sprite:'flowers',w:.8,h:1.3,depth:0,price:5,comfort:1,story:'June found the last of the garden’s white flowers.'},
 luggage:{name:'Leather traveling cases',group:'details',sprite:'luggage',w:1.7,h:1.4,depth:.5,price:12,story:'The labels have faded. The journeys have not.'},
 keyrack:{name:'The keeper’s key rack',group:'details',sprite:'keyrack',w:2.6,h:2.5,depth:0,wall:true,price:15,story:'One small brass promise for every room.'},
 oillamp:{name:'An old oil lamp',group:'details',sprite:'oillamp',w:.7,h:1.5,depth:.3,price:9,warmth:2,story:'For nights when the lights go out and the stories begin.'},
 breakfast:{name:'Breakfast setting',group:'details',sprite:'breakfast',w:2.5,h:2.1,depth:1,price:20,comfort:1,function:'dining',story:'The good china. There need not be a special occasion.'},
 sconce:{name:'Brass wall lights',group:'details',sprite:'sconce',w:1.1,h:1.2,depth:0,wall:true,price:12,warmth:2,story:'A warm welcome, even from the walls.'},
 plantstand:{name:'Fern on a walnut stand',group:'details',sprite:'plantstand',w:1.5,h:2.5,depth:.6,price:12,comfort:1,story:'A small forest that likes to listen.'},
 umbrellas:{name:'Umbrella stand',group:'details',sprite:'umbrellas',w:.85,h:1.8,depth:.4,price:7,story:'Take one if it rains. Bring one back if you remember.'},
 diningchair:{name:'Dining chair',group:'details',sprite:'diningchair',w:1,h:1.4,depth:.5,price:8,comfort:1,story:'A place at somebody’s table.'},
 piano:{name:'The parlor piano',group:'details',sprite:'piano',w:3.5,h:2.9,depth:1.4,price:48,comfort:1,function:'music',story:'Leo says the slightly flat note gives it character.'},
 sidetable:{name:'A reader’s side table',group:'details',sprite:'sidetable',w:1.4,h:1.7,depth:.6,price:10,comfort:1,function:'reading',story:'Put your book down. It will wait.'},
 windowbench:{name:'Burgundy window seat',group:'details',sprite:'windowbench',w:3,h:1.5,depth:.8,price:22,comfort:3,warmth:1,story:'To watch the weather go by.'},
 counter:{name:'Reception counter',group:'furniture',sprite:'counter',w:4.2,h:3.1,depth:1.2,price:80,comfort:0,warmth:0,story:'Names written here become part of the house.'},
 fireplace:{name:'Stone hearth',group:'furniture',sprite:'fireplace',w:3.7,h:4,depth:1.2,price:65,comfort:1,warmth:4,story:'The first fire your grandfather lit still feels present.'},
 window:{name:'Autumn window',group:'furniture',sprite:'window',w:2.5,h:3.1,depth:0,price:22,wall:true,story:'The maple outside is older than the hotel.'},
 bookcase:{name:'Family bookcase',group:'furniture',sprite:'bookcase',w:2.8,h:3.4,depth:.65,price:28,comfort:1,warmth:0,function:'reading',story:'A few books still have railway tickets between the pages.'},
 sofa:{name:'Rust linen sofa',group:'furniture',sprite:'sofa',w:3.4,h:2.4,depth:1.3,price:32,comfort:3,warmth:1,story:'Faded in exactly the places people like to sit.'},
 armchair:{name:'Cream reading chair',group:'furniture',sprite:'armchair',w:1.9,h:2.3,depth:1.1,price:18,comfort:2,warmth:1,story:'Arthur says it is the best chair in New Hampshire.'},
 bed:{name:'Maplewood bed',group:'furniture',sprite:'bed',w:3,h:3.6,depth:2.1,price:35,comfort:3,warmth:2,story:'Made locally, mended locally, slept in by the world.'},
 door:{name:'Old oak door',group:'furniture',sprite:'door',w:2.1,h:3.8,depth:0,price:20,wall:true,story:'The brass has been polished by generations of hands.'},
 diningtable:{name:'Supper table',group:'furniture',sprite:'diningtable',w:3,h:2.8,depth:1.5,price:24,comfort:1,warmth:0,function:'dining',story:'There is always room for another place setting.'},
 stove:{name:'Cast iron range',group:'furniture',sprite:'stove',w:3.1,h:3.5,depth:1.3,price:40,comfort:0,warmth:2,function:'cooking',story:'Mabel knows which side runs hot.'},
 pantry:{name:'Pantry cupboard',group:'furniture',sprite:'pantry',w:2.7,h:3.3,depth:.8,price:25,function:'storage',story:'Apricot preserves on the highest shelf.'},
 fern:{name:'Potted fern',group:'furniture',sprite:'fern',w:1.6,h:1.9,depth:.5,price:8,comfort:1,warmth:0,story:'June insists it likes company.'},
 rug:{name:'Persian hearth rug',group:'furniture',sprite:'rug',w:5.5,h:3.5,depth:0,price:30,floor:true,comfort:1,warmth:2,story:'Carried home from a journey nobody quite remembers.'},
 braidedrug:{name:'Braided wool rug',group:'furniture',sprite:'braidedrug',w:3.8,h:2.5,depth:0,price:16,floor:true,comfort:1,warmth:1,story:'A circle made from the ends of other things.'},
 desk:{name:'Writing desk',group:'furniture',sprite:'desk',w:2.8,h:2.8,depth:1.1,price:26,function:'writing',comfort:1,warmth:0,story:'For a letter you have been meaning to write.'},
 lamp:{name:'Brass reading lamp',group:'items',sprite:'lamp',w:.9,h:1.6,depth:.3,price:15,comfort:1,warmth:2,story:'A small island of light.'},
 chair:{name:'Cedar rocking chair',group:'items',sprite:'chair',w:1.8,h:2.3,depth:1,price:24,comfort:3,warmth:1,unlock:'bridge',story:'Made from a railway sleeper. A journey turned into rest.'},
 photo:{name:'Mountain photograph',group:'items',sprite:'photo',w:1.6,h:1.3,depth:0,price:0,wall:true,unlock:'photo',story:'Agnes and Elias, years before either of them needed a reason to visit.'}
};
export const guestPool = [
 {id:'elias',name:'Elias Ward',preference:'view',label:'A forest view',budget:22,nights:1,sprite:'elias',words:'A room facing the trees, if you have one. I don’t mind the stairs.'},
 {id:'ruth',name:'Ruth Bennett',preference:'writing',label:'Somewhere to write',budget:22,nights:2,sprite:'ruth',words:'Just a desk and a little quiet. The rest I can bring myself.'},
 {id:'iris',name:'Iris Cole',preference:'quiet',label:'A quiet room',budget:18,nights:1,sprite:'guest0',words:'I have been on a bus all day. Silence would be wonderful.'},
 {id:'sam',name:'Sam Porter',preference:'affordable',label:'An affordable bed',budget:12,nights:2,sprite:'guest1',words:'I am helping with the harvest. Is there something simple?'},
 {id:'nell',name:'Nell Brooks',preference:'warm',label:'A warm room',budget:22,nights:1,sprite:'guest2',words:'The mountains were colder than I expected. I’m happy to be indoors.'},
 {id:'oscar',name:'Oscar Finch',preference:'garden',label:'Overlooking the garden',budget:18,nights:2,sprite:'guest3',words:'I like to hear the birds before the breakfast bell.'}
];
export const destinations = [
 {id:'mountains',name:'The White Mountains',subtitle:'A letter. A lodge. A place left at the table.',transport:'Mountain railway',fare:20,unlock:'invitation',hint:'Offer Elias a room. His letter arrives the following morning.',reward:'Mountain stew · alpine thyme · an old photograph',literature:'An original mountain story. Literary attribution remains unconfirmed.'},
 {id:'railway',name:'The Forgotten Railway',subtitle:'Some journeys begin where the tracks end.',transport:'Forestry railway',fare:15,unlock:'railwayOpen',hint:'Meet Theo in the garden and repair the old platform ($12, 2 timber).',reward:'Woodland supper · cedar furniture · Ben’s friendship',literature:'Original setting exploring themes of work, landscape and memory; inspired by Train Dreams.'}
];
export const letters = {
 welcome:{title:'The key is under the flowerpot',from:'Your aunt, Evelyn',text:'My dear,\n\nThe back door sticks when it rains. Mabel knows where everything is, though she will tell you otherwise. The bear likes apples. Clara likes to be asked how she is.\n\nYou do not have to make this the finest hotel in the world. Just make it a place someone would be glad to find.\n\nThere is fresh linen in the upstairs cupboard. I left you the good key.\n\nWith love,\nEvelyn'},
 invitation:{title:'A letter from the mountains',from:'Elias Ward',text:'I left before breakfast. I hope that did not seem ungrateful.\n\nLast night, for the first time in years, I slept without leaving my suitcase packed. That is not a small thing.\n\nThere is a lodge above the winter line. Agnes still runs it, I believe. If you go, tell her I remember the kettle.\n\nPerhaps you can bring something home that I was not ready to bring myself.\n\nElias'},
 railway:{title:'The station clock',from:'Ben Holloway',text:'The bridge held through the rain. A woman came over it yesterday carrying a bag of books. She said she was looking for somewhere quiet to stay. I gave her your address.\n\nI thought you ought to know the line is useful again.\n\nBen'},
 ending:{title:'A place at the table',from:'Agnes Vale',text:'Elias wrote. Not much — he has never written much — but he asked whether the kettle was still the same.\n\nIt is. I told him so.\n\nThank you for making the journey between two people a little shorter.\n\nCome back when the snow clears. I will make enough for one more.\n\nAgnes'}
};
export const stock = [
 {id:'apple',amount:5,price:3},{id:'potato',amount:5,price:3},{id:'herbs',amount:3,price:3},
 {id:'flour',amount:5,price:4},{id:'milk',amount:4,price:4},{id:'timber',amount:4,price:6}
];

// Original regional content extends the same inventory, furniture and guest systems.
for(const [i,r] of literaryRegions.entries()){
 const story=literaryStories[r.id];
 itemDefs[r.ingredientId]={name:r.ingredient,icon:['maine','harbor','caribbean','newfoundland'].includes(r.id)?'soup':['cider','eden','motor','estate'].includes(r.id)?'apple':'herbs',description:`From ${r.zh}. ${r.host} taught you this recipe; see “${story.title}”.`};
 itemDefs[r.recipeId]={name:r.recipe,icon:r.id==='lisbon'?'tea':'soup',description:`A recipe learned in ${r.zh}. Cook and serve it by the portion at the hotel.`};
 recipes.push({id:r.recipeId,name:r.recipe,origin:`${r.host} · ${r.name}`,ingredients:{[r.ingredientId]:1,[['flour','potato','milk'][i%3]]:1},portions:3,price:6+i%4,minutes:20+i%3*5,unlock:`recipe_${r.id}`});
 const w=['university','milltown','paris','country','lisbon'].includes(r.id)?3.1:['wilderness','manhattan'].includes(r.id)?1.3:2.3;
 const h=['vienna','maine','sanatorium'].includes(r.id)?2.8:['university','milltown','paris','lisbon'].includes(r.id)?2.5:2.2;
 furnitureDefs[r.furnitureId]={name:r.souvenir,group:r.keepsakeGroup,sprite:r.sprite,w,h,depth:['estate','motor','manhattan','wilderness','prague'].includes(r.id)?.45:1,comfort:['vienna','maine','country','sanatorium'].includes(r.id)?3:1,warmth:['west','ashenroad'].includes(r.id)?3:1,function:['writers','university','paris','lisbon'].includes(r.id)?'writing':['openroad','festival'].includes(r.id)?'music':'memory',price:0,unique:true,unlock:`completed_${r.id}`,story:`“${story.title}”\nBrought home after your encounter with ${r.host}. ${r.practice}.`};
 characters.push({id:`reader_${r.id}`,name:r.host,role:r.role,place:r.id,route:r.id,x:24.1,y:12.1,portraitGroup:'literary-npcs',sprite:r.portrait,quote:story.arrival.split('\n\n').at(-1),preference:r.practice,story:`${r.zh} · “${story.title}”`});
 destinations.push({id:r.id,name:r.name,zh:r.zh,subtitle:story.title,transport:r.transport,fare:r.fare,unlock:r.unlock,hint:'Restore the library, then open this route’s reading notes.',reward:`${r.recipe} · ${r.souvenir}`,literature:`${r.reference.title} · ${r.reference.author}`,literary:true,section:r.section});
}
for(const r of allLiteraryRegions){
 const legacy=['mountains','railway'].includes(r.id),characterId=legacy?r.id==='mountains'?'agnes':'ben':`reader_${r.id}`;
 r.characterId=characterId;
 guestPool.push({id:characterId,name:r.host,preference:['quiet','writing','garden','warm'][allLiteraryRegions.indexOf(r)%4],label:r.practice,budget:18,nights:2,sprite:legacy?characterId:r.portrait,portraitGroup:legacy?'npcs':'literary-npcs',region:r.id,words:'I wondered where you had put the thing you brought home.'});
 letters[`literary_letter_${r.id}`]={title:`${r.zh} letter: ${literaryStories[r.id].title}`,from:r.id==='ranch'?'Amos (forwarded by Caleb Moss)':r.host,text:'',region:r.id};
}
for(const guest of guestPool.filter(g=>!g.region&&!characters.some(c=>c.id===g.id)))characters.push({id:guest.id,name:guest.name,role:'A hotel guest',place:'guest-rooms',x:19,y:12.5,sprite:guest.sprite,quote:guest.words,story:'',preference:guest.label,hotelGuest:true});
characters.push(...supportingCast.map(c=>({...c,sprite:'guest0'})));

// Raster aspect ratios and physical collision depths are separate quantities.
// A quill above a desk or a tabletop bell must not gain a person-sized footprint.
const calibratedDepth={coffeetable:.65,stool:.45,painting:0,clock:.5,flowers:0,luggage:.4,keyrack:0,oillamp:.15,breakfast:0,sconce:0,plantstand:.45,umbrellas:.35,diningchair:.6,piano:1.1,sidetable:.45,windowbench:.65,counter:1.1,fireplace:1.1,window:0,bookcase:.55,sofa:1.1,armchair:.8,bed:1.8,door:0,diningtable:1.1,stove:1,pantry:.65,fern:.45,rug:0,braidedrug:0,desk:.9,lamp:.15,chair:.85,photo:0,
 lit_vienna:.55,lit_maine:.75,lit_writers:.15,lit_cider:.65,lit_bells:0,lit_west:.15,lit_eden:.7,lit_ranch:0,lit_harbor:.35,lit_estate:.15,lit_motor:.15,lit_desert:.15,lit_concrete:.2,lit_openroad:.3,lit_university:.65,lit_wilderness:0,lit_milltown:1.1,lit_paris:.9,lit_country:.7,lit_manor:0,lit_sanatorium:1,lit_venice:0,lit_island:.55,lit_caribbean:.15,lit_festival:.3,lit_manhattan:0,lit_newfoundland:.8,lit_wyoming:0,lit_ashenroad:.4,lit_prague:0,lit_lisbon:.7,lit_suffolk:0};
for(const [type,hint]of Object.entries(furnitureScaleHints))Object.assign(furnitureDefs[type],{w:hint.targetW,h:hint.targetH,depth:calibratedDepth[type]});
const supportingIndexes={};
for(const c of characters){
 const composition=regionComposition(c.place);if(!composition)continue;
 if(c.supporting){const index=supportingIndexes[c.place]||0;supportingIndexes[c.place]=index+1;const anchor=composition.supportingAnchors[index]||{x:17.4+(index-2)*1.5,y:14.8};Object.assign(c,anchor);if(c.id==='lit_ranch_amos')Object.assign(c,{x:9,y:14.7});}
 else if(c.id==='agnes'||c.id==='ben'||c.id.startsWith('reader_'))Object.assign(c,composition.host);
}
