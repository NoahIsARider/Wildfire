import {allLiteraryRegions,literaryRegions} from './literary-world.mjs';
import {literaryStories} from './literary-stories.mjs';
import {supportingCast} from './region-voices.mjs';
import {furnitureScaleHints} from './visual-scale.mjs';
import {regionComposition} from './scene-composition.mjs';
export const TILE=50, COLS=32, ROWS=20;
export const characters = [
 {id:'clara',name:'Clara Whitmore',role:'The receptionist',place:'lobby',x:23,y:7.3,quote:'A room is a small promise. Clean sheets. A door that closes. Someone who remembers your name.',preference:'Thoughtful hospitality',story:'She stayed to help for a week. That was nine years ago.'},
 {id:'arthur',name:'Arthur Bell',role:'The bookshop owner',place:'lobby',x:10.3,y:10.8,quote:'I used to finish every book. These days I leave a few pages. It is pleasant to have something waiting.',preference:'A quiet corner',story:'He brings a book every Thursday and never takes the same one home.'},
 {id:'mabel',name:'Mabel Finch',role:'The cook',place:'kitchen',x:12.2,y:11.8,quote:'The secret is to make enough for one more person. There is usually one more person.',preference:'Seasonal ingredients',story:'Her recipes are written on envelopes, because letters ought to come with supper.'},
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
// Each new staple has its own authored icon. The old inventory ids remain valid.
export const kitchenStaples={
 butter:{name:'Unsalted butter',icon:'butter',description:'A cool paper-wrapped block for pastry, toast and the bottom of the soup pan.'},
 egg:{name:'Farm eggs',icon:'egg',description:'Brown eggs from a local farm; counted before the bowl comes out.'},
 sugar:{name:'Granulated sugar',icon:'sugar',description:'Plain white sugar, kept dry for cakes and fruit fillings.'},
 salt:{name:'Pantry salt',icon:'salt',description:'A small kitchen measure. Seasoning is part of the meal, not its whole character.'},
 onion:{name:'Yellow onions',icon:'onion',description:'For the slow beginning of a broth, a bean pot or a savory tart.'},
 carrot:{name:'Carrots',icon:'carrot',description:'Earth on the roots, sweetness in the soup.'},
 yeast:{name:'Baker’s yeast',icon:'yeast',description:'A small packet for bread and the patient rise of cinnamon rolls.'},
 bakingpowder:{name:'Baking powder',icon:'bakingpowder',description:'Measured leavening for biscuits, pancakes and the morning doughnut batch.'},
 blacktea:{name:'Black tea leaves',icon:'blacktea',description:'Dried tea leaves for Clara’s pot; milk is offered alongside.'},
 oil:{name:'Cooking oil',icon:'oil',description:'A modest bottle for the griddle and the vegetable pan.'},
 cheese:{name:'Cheddar',icon:'cheese',description:'A firm local cheese for polenta, toast and a late sandwich.'},
 fish:{name:'White fish fillets',icon:'fish',description:'A counted portion from the fishmonger, ready for the kitchen’s same-day service.'},
 rice:{name:'Short-grain rice',icon:'rice',description:'Dry rice for a sustaining plate beside fish and vegetables.'},
 ginger:{name:'Fresh ginger',icon:'ginger',description:'A small knobbly root for the winter gingerbread tin.'},
 cider:{name:'Apple cider',icon:'cider',description:'Pressed apple cider from the orchard, used in dough as well as in a glass.'},
 leek:{name:'Leeks',icon:'leek',description:'White stalks and folded green leaves for the coastal barley soup.'}
};
Object.assign(itemDefs,kitchenStaples);
// New hotels can make their first soup, tea and crumble without an obligatory
// shopping detour. Existing saves keep their actual pantry and may buy staples.
export const pantryStarter={butter:3,egg:4,sugar:3,salt:2,onion:5,carrot:4,yeast:2,bakingpowder:2,blacktea:3,oil:2,cheese:2,rice:2,ginger:1,leek:2};
export const recipes = [
 {id:'soup',name:'Garden soup',origin:'Mabel’s kitchen',category:'soup',station:'range',ingredients:{potato:2,herbs:1,onion:1,carrot:1},portions:3,price:5,minutes:25,steps:['Soften the onion and carrot.','Simmer the potatoes in water, then finish with garden herbs.']},
 {id:'pie',name:'Apple crumble',origin:'The family cookbook',category:'baking',station:'oven',ingredients:{apple:2,flour:1,butter:1,sugar:1},portions:4,price:5,minutes:40,steps:['Slice the apples into the baking dish.','Rub butter into flour and sugar; cover the fruit and bake.']},
 {id:'tea',name:'Afternoon tea',origin:'Clara’s little ritual',category:'hot-drink',station:'kettle',ingredients:{blacktea:1,milk:1},portions:2,price:3,minutes:8,steps:['Warm the pot and steep the black tea.','Bring two cups and a small jug of milk.']},
 {id:'bread',name:'Warm bread',origin:'The family cookbook',category:'baking',station:'oven',ingredients:{flour:2,yeast:1,salt:1},portions:6,price:3,minutes:75,steps:['Mix flour, water, yeast and salt; knead and let the dough rise.','Shape the loaf, bake, and leave it to rest before slicing.']},
 {id:'pancakes',name:'Sunday pancakes',origin:'The family cookbook',category:'breakfast',station:'griddle',ingredients:{flour:1,milk:1,egg:1,bakingpowder:1,apple:1},portions:3,price:5,minutes:20,steps:['Fold chopped apple into a milk-and-egg batter.','Cook small pancakes on the warm griddle.']},
 {id:'stew',name:'Mountain stew',origin:'Agnes · The White Mountains',category:'main',station:'range',ingredients:{potato:2,alpine:1,onion:1,carrot:1},portions:4,price:8,minutes:45,unlock:'mountainRecipe',steps:['Start a pot of onion, carrot and potatoes.','Simmer until tender and add Agnes’s alpine thyme.']},
 {id:'foreststew',name:'Woodland supper',origin:'Ben · The Forgotten Railway',category:'main',station:'range',ingredients:{mushroom:1,potato:1,herbs:1,onion:1,butter:1},portions:3,price:7,minutes:35,unlock:'forestRecipe',steps:['Brown the identified mushrooms and onions in butter.','Add potatoes and water; finish the pot with herbs.']},
 {id:'berrytea',name:'Wild berry tea',origin:'Ben · The Forgotten Railway',category:'hot-drink',station:'kettle',ingredients:{berry:1,herbs:1},portions:2,price:4,minutes:12,unlock:'forestRecipe',steps:['Warm the berries in water.','Steep the herbs, strain the infusion and pour two cups.']}
];
Object.assign(itemDefs,{
 orchardtag:{name:'Brass orchard label',icon:'orchardtag',description:'A small brass label from the orchard, its tree number still readable beneath a thumb-smoothed edge. A keepsake, not a pantry ingredient.'},
 tapereel:{name:'Reel of recording tape',icon:'tapereel',description:'A carefully boxed reel from an evening of listening. Keeping the recording does not grant permission to publish another person’s voice.'}
});
export const bonfireRecipes=[
 {id:'oniontart',name:'Slow onion tart',origin:'Maplewood bonfire baking',category:'baking',station:'oven',ingredients:{onion:3,flour:2,butter:1,egg:1,milk:1},portions:4,price:7,minutes:55,steps:['Make a butter pastry case and cook sliced onions slowly until soft.','Fill with onions, beaten egg and milk; bake until set and cut four wedges.']},
 {id:'potatocakes',name:'Herb potato cakes',origin:'Maplewood bonfire supper',category:'light-meal',station:'griddle',ingredients:{potato:3,flour:1,egg:1,herbs:1,oil:1},portions:3,price:6,minutes:30,steps:['Boil and mash the potatoes, then fold in egg, flour and chopped herbs.','Shape three cakes and brown both sides in a lightly oiled pan.']},
 {id:'ciderapples',name:'Cider-baked apples',origin:'Maplewood bonfire baking',category:'dessert',station:'oven',ingredients:{apple:2,cider:1,sugar:1,butter:1},portions:2,price:6,minutes:35,steps:['Core two apples and place a little butter and sugar in each hollow.','Set in a dish with cider and bake, spooning the warm juices over before serving.']},
 {id:'cheesetoast',name:'Golden cheddar toast',origin:'Maplewood bonfire supper',category:'light-meal',station:'griddle',ingredients:{bread:2,cheese:1,butter:1,onion:1},portions:2,price:6,minutes:15,steps:['Soften thinly sliced onion in butter and toast two prepared bread portions.','Pile onion and grated cheddar onto the toast and heat until the cheese melts.']},
 {id:'appleparcel',name:'Apple hand pie',origin:'Maplewood bonfire baking',category:'baking',station:'oven',ingredients:{apple:2,flour:2,butter:1,sugar:1},portions:4,price:6,minutes:45,steps:['Rub cold butter into flour, add a little water and rest the pastry.','Fill four pastry rounds with chopped apple and sugar; fold, seal and bake until golden.']},
 {id:'herbscone',name:'Herb and cheese scone',origin:'Maplewood bonfire baking',category:'baking',station:'oven',ingredients:{flour:2,butter:1,milk:1,bakingpowder:1,cheese:1,herbs:1},portions:6,price:5,minutes:30,steps:['Rub butter into flour and baking powder, then fold in grated cheddar and chopped herbs.','Add milk just until the dough holds; cut six scones and bake until risen and golden.']},
 {id:'cheeseburger',name:'Cheddar and bean burger',origin:'Maplewood bonfire supper',category:'main',station:'griddle',ingredients:{bread:2,litfood_ranch:1,cheese:1,onion:1,oil:1},portions:2,price:9,minutes:25,steps:['Mash white beans with finely chopped onion and shape two patties.','Brown in oil, melt cheddar over each patty and sandwich in toasted bread.']},
 {id:'fishburger',name:'Crisp fish burger',origin:'Maplewood bonfire supper',category:'main',station:'griddle',ingredients:{bread:2,fish:2,flour:1,oil:1,herbs:1},portions:2,price:10,minutes:22,steps:['Dust two fish portions with flour and garden herbs.','Cook in a shallow film of oil and serve between toasted slices of bread.']},
 {id:'beanburger',name:'Garden bean burger',origin:'Maplewood bonfire supper',category:'main',station:'griddle',ingredients:{bread:3,litfood_ranch:2,carrot:1,onion:1,oil:1},portions:3,price:8,minutes:30,steps:['Mash white beans with grated carrot and finely chopped onion.','Shape three patties, brown them in oil and serve in toasted bread.']},
 {id:'mushroomburger',name:'Mushroom and herb burger',origin:'Maplewood bonfire supper',category:'main',station:'griddle',ingredients:{bread:2,mushroom:2,egg:1,herbs:1,oil:1},portions:2,price:9,minutes:28,steps:['Chop and cook identified mushrooms until their moisture has steamed away.','Bind with egg and herbs, shape and cook two patties; serve between slices of toast.']}
].map(recipe=>({...recipe,unlock:'bonfire'}));
export const winterRecipes=[
 {id:'railroll',name:'Cinnamon apple roll',origin:'Station breakfast counter',category:'baking',station:'oven',ingredients:{apple:2,litfood_writers:1,flour:2,yeast:1,milk:1,butter:1,sugar:1},portions:6,price:6,minutes:90,steps:['Raise a soft milk dough while the diced apples soften in butter.','Dust with cinnamon and sugar, roll up the filling and bake six spirals.']},
 {id:'inkloaf',name:'Dark seeded rye',origin:'The printers’ night shift',category:'bread',station:'oven',ingredients:{litfood_prague:2,flour:1,litfood_bells:1,litfood_manor:1,yeast:1,salt:1},portions:8,price:4,minutes:110,steps:['Knead the rye and bread flours with yeast, salt and dark molasses.','Leave the loaf to rise, press caraway seeds into the crust and bake before slicing.']},
 {id:'starsoup',name:'Creamy soup with star croutons',origin:'Observatory supper',category:'soup',station:'range',ingredients:{potato:2,leek:1,milk:2,butter:1,bread:1},portions:4,price:7,minutes:38,steps:['Sweat the leek in butter, simmer with potatoes and mash with warm milk.','Cut stars from a slice of bread, toast in the pan and float them on the soup.']},
 {id:'ferrypie',name:'Midnight ferry fish pie',origin:'The crossing galley',category:'main',station:'oven',ingredients:{fish:2,potato:3,milk:1,butter:1,flour:1,herbs:1},portions:4,price:10,minutes:58,steps:['Fold white fish and chopped herbs into a sauce of butter, flour and milk.','Cover with mashed potatoes and bake until the fish is cooked and the ridges turn gold.']},
 {id:'glasscake',name:'Glazed honey cake',origin:'Winter garden tea table',category:'baking',station:'oven',ingredients:{litfood_cider:2,flour:2,butter:1,egg:2,bakingpowder:1,sugar:1},portions:6,price:6,minutes:52,steps:['Beat butter, eggs and half the honey together, fold in flour and baking powder and bake.','Warm the remaining honey with sugar and a little water to glaze the cake.']},
 {id:'nightmilk',name:'Spiced warm milk',origin:'A last cup for the night reader',category:'hot-drink',station:'range',ingredients:{milk:2,ginger:1,litfood_writers:1,litfood_cider:1},portions:2,price:5,minutes:9,steps:['Steep ginger and cinnamon in gently heated milk.','Strain into two cups and stir in orchard honey.']}
].map(recipe=>({...recipe,unlock:'travelers'}));
for(const recipe of [...bonfireRecipes,...winterRecipes]){recipes.push(recipe);itemDefs[recipe.id]={name:recipe.name,icon:recipe.id,description:recipe.steps.join(' ')};}
export const furnitureDefs = {
 carpet1:{name:'Rose medallion rug',group:'decor',sprite:'carpet1',w:4.5,h:3,depth:0,price:18,floor:true,comfort:1,warmth:1,story:'Woven for the hotel. Footsteps go quiet here.'},
 carpet2:{name:'Teal fan rug',group:'decor',sprite:'carpet2',w:4.5,h:3,depth:0,price:18,floor:true,comfort:1,warmth:1,story:'Woven for the hotel. Footsteps go quiet here.'},
 carpet3:{name:'Harvest kilim',group:'decor',sprite:'carpet3',w:4.5,h:3,depth:0,price:18,floor:true,comfort:1,warmth:1,story:'Woven for the hotel. Footsteps go quiet here.'},
 carpet4:{name:'Midnight stars rug',group:'decor',sprite:'carpet4',w:4.5,h:3,depth:0,price:18,floor:true,comfort:1,warmth:1,story:'Woven for the hotel. Footsteps go quiet here.'},

 clockcase:{name:'Station clock case',group:'winter-furniture',sprite:'clockcase',w:1.25,h:3.5,depth:.55,price:42,comfort:1,warmth:0,unlock:'travelers',story:'The station changed its timetable. Someone wound the old clock before bringing it here.'},
 typecase:{name:'Printer’s type drawers',group:'winter-furniture',sprite:'typecase',w:2.1,h:2.25,depth:.65,price:36,comfort:1,warmth:0,unlock:'travelers',story:'Most compartments are empty. A few hold the letters nobody needed for the final line.'},
 skyscope:{name:'Brass sky telescope',group:'winter-furniture',sprite:'skyscope',w:1.7,h:2.45,depth:.65,price:54,comfort:2,warmth:0,unlock:'travelers',story:'Three wooden legs, a brass tube, and a notebook for what the clouds allowed you to see.'},
 ferryseat:{name:'Blue ferry bench',group:'winter-furniture',sprite:'ferryseat',w:2.9,h:1.6,depth:.8,price:30,comfort:3,warmth:0,unlock:'travelers',story:'The blue paint has worn thin where passengers waited with their bags between their feet.'},
 lemonpot:{name:'Potted lemon tree',group:'winter-furniture',sprite:'lemonpot',w:1.55,h:2.6,depth:.5,price:28,comfort:2,warmth:0,unlock:'travelers',story:'Turn the pot a little each week. The branch nearest the window has already begun to lean.'},
 readingdesk:{name:'Walnut writing desk',group:'winter-furniture',sprite:'readingdesk',w:2.5,h:2.15,depth:.8,price:46,comfort:1,warmth:0,function:'writing',unlock:'travelers',story:'A shallow drawer keeps unfinished pages flat. The key stays on the writer’s side of the desk.'},
 readingchaise:{name:'Orchard reading chaise',group:'bonfire-furniture',sprite:'readingchaise',w:3.4,h:2.1,depth:1,price:48,comfort:4,warmth:1,function:'reading',unlock:'bonfire',story:'Wide enough to put your feet up. The book may stay open when you fall asleep.'},
 emberlantern:{name:'Brass ember lantern',group:'bonfire-furniture',sprite:'emberlantern',w:.8,h:1.6,depth:.3,price:18,comfort:0,warmth:2,unlock:'bonfire',story:'Its glass remembers a thumbprint from the walk back from the fire.'},
 quiltbench:{name:'Patchwork quilt bench',group:'bonfire-furniture',sprite:'quiltbench',w:2.8,h:1.7,depth:.75,price:32,comfort:3,warmth:2,unlock:'bonfire',story:'The quilt is folded at one end so there is always room for someone else.'},
 recordcabinet:{name:'Walnut recording cabinet',group:'bonfire-furniture',sprite:'recordcabinet',w:2.3,h:2.3,depth:.65,price:40,comfort:1,function:'reading',unlock:'bonfire',story:'Labels face outward; the recordings stay boxed until their owners agree to a listening.'},
 panrail:{"name":"Copper pans and herbs","group":"kitchen-v4","sprite":"panrail","wall":true,"price":22,"comfort":0,"warmth":0,"story":"Mabel ties a new knot in the string for every summer she stays."},
 sink:{"name":"Enamel sink","group":"kitchen-v4","sprite":"sink","wall":false,"price":22,"comfort":0,"warmth":0,"story":"The cold tap sings in the key of the upstairs landing."},
 produce:{"name":"Market crates","group":"kitchen-v4","sprite":"produce","wall":false,"price":22,"comfort":0,"warmth":0,"story":"The farmer always brings back the same basket, each time with a different handle."},
 trolley:{"name":"Blue china trolley","group":"kitchen-v4","sprite":"trolley","wall":false,"price":22,"comfort":0,"warmth":0,"story":"One wheel clicks at every turn. The guests on the first floor can tell the time by it."},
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
 prepbench:{name:'Kitchen preparation bench',group:'kitchen-v4',sprite:'prep-table',w:5.157666214382632,h:2.6,depth:1.15,price:28,comfort:0,warmth:0,function:'cooking',story:'Flour in the grain, a bowl within reach, and room for another pair of hands.'},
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
 {id:'flour',amount:5,price:4},{id:'milk',amount:4,price:4},{id:'timber',amount:4,price:6},
 {id:'butter',amount:4,price:5},{id:'egg',amount:6,price:4},{id:'sugar',amount:5,price:4},{id:'salt',amount:6,price:2},
 {id:'onion',amount:5,price:3},{id:'carrot',amount:5,price:3},{id:'yeast',amount:3,price:3},{id:'bakingpowder',amount:4,price:3},
 {id:'blacktea',amount:4,price:4},{id:'oil',amount:4,price:4},{id:'cheese',amount:3,price:5},{id:'fish',amount:3,price:8},
 {id:'rice',amount:5,price:4},{id:'ginger',amount:3,price:3},{id:'cider',amount:3,price:5},{id:'leek',amount:4,price:3},
 {id:'berry',amount:3,price:4,unlockAny:['forestRecipe'],perDay:2},
 {id:'mushroom',amount:3,price:5,unlockAny:['forestRecipe','completed_venice','bonfire'],perDay:2},
 {id:'alpine',amount:2,price:5,unlockAny:['mountainRecipe'],perDay:2}
];

// Recipes are deliberately authored meals, not a regional ingredient
// alternated with a generic starch. Water and the kitchen's ordinary pans are
// implicit; all listed ingredients are actual inventory transactions.
export const regionalRecipeData={
 vienna:{category:'baking',station:'oven',ingredients:{litfood_vienna:1,flour:1,butter:1,sugar:1},portions:4,price:6,minutes:50,steps:['Roll the pastry thin and spread the apricot filling.','Fold, brush with butter and bake; cut four slices for the table.']},
 maine:{category:'soup',station:'range',ingredients:{litfood_maine:1,potato:1,onion:1,milk:1,butter:1},portions:4,price:8,minutes:40,steps:['Soften the onion in butter and simmer the diced potatoes.','Add the clams and milk to make a gentle coastal chowder.']},
 writers:{category:'baking',station:'oven',ingredients:{litfood_writers:1,flour:2,yeast:1,butter:1,sugar:1,milk:1},portions:6,price:5,minutes:85,steps:['Mix and raise a soft milk dough.','Spread with butter, cinnamon and sugar; roll and slice.','Bake a tray of six rolls for the morning.']},
 cider:{category:'baking',station:'range',ingredients:{litfood_cider:1,cider:1,flour:1,egg:1,bakingpowder:1,oil:1},portions:6,price:4,minutes:40,steps:['Reduce a little apple cider and mix it into the dough.','Shape and fry small doughnuts.','Brush the warm batch with orchard honey.']},
 bells:{category:'baking',station:'oven',ingredients:{litfood_bells:1,flour:1,ginger:1,butter:1,egg:1},portions:6,price:4,minutes:45,steps:['Stir molasses and grated ginger into the butter-and-egg mixture.','Fold in flour, bake a dark loaf and cut it for sharing.']},
 west:{category:'main',station:'range-and-oven',ingredients:{litfood_west:1,litfood_ranch:1,flour:1,milk:1,egg:1,onion:1},portions:4,price:6,minutes:55,steps:['Simmer the white beans with onion.','Bake a milk-and-cornmeal bread.','Serve a square beside a full ladle of beans.']},
 eden:{category:'baking',station:'oven',ingredients:{litfood_eden:2,flour:1,butter:1,sugar:1,bakingpowder:1},portions:4,price:6,minutes:45,steps:['Spoon sliced peaches into the dish.','Lay soft biscuit dough over the fruit and bake a golden top.']},
 ranch:{name:'Skillet biscuits and beans',category:'main',station:'range-and-oven',ingredients:{litfood_ranch:1,flour:1,butter:1,milk:1,bakingpowder:1,onion:1},portions:4,price:6,minutes:50,steps:['Set the beans and onion to simmer.','Cut cold butter into a milk biscuit dough.','Bake in the skillet and serve the biscuits beside the bean pot.']},
 harbor:{category:'light-meal',station:'griddle',ingredients:{litfood_harbor:1,bread:1,oil:1},portions:2,price:6,minutes:15,steps:['Toast slices from a prepared loaf.','Warm the sardines with a little oil and spoon them over the bread.']},
 estate:{category:'baking',station:'oven',ingredients:{litfood_estate:1,flour:1,butter:1,sugar:1,egg:1},portions:6,price:6,minutes:55,steps:['Rub lemon zest into the sugar and cream it with butter.','Add eggs and flour, bake, and finish with lemon juice.']},
 motor:{category:'baking',station:'oven',ingredients:{litfood_motor:2,flour:1,butter:1,sugar:1},portions:4,price:6,minutes:50,steps:['Make a plain butter pastry.','Fill it with cherries and sugar, cover, and bake until the fruit bubbles.']},
 desert:{category:'savory-baking',station:'oven',ingredients:{litfood_desert:1,flour:1,potato:1,onion:1,oil:1},portions:4,price:6,minutes:45,steps:['Cook a potato-and-onion filling with cumin.','Fold the filling into small pastry rounds.','Crimp the edges and bake four empanadas.']},
 concrete:{category:'light-meal',station:'griddle',ingredients:{litfood_concrete:1,bread:1,onion:1,butter:1},portions:2,price:6,minutes:15,steps:['Soften the sliced onion.','Toast a buttered cheese-and-onion sandwich on the griddle.']},
 openroad:{category:'breakfast',station:'griddle',ingredients:{litfood_openroad:1,flour:1,milk:1,egg:1,bakingpowder:1},portions:3,price:6,minutes:20,steps:['Whisk a plain milk-and-egg batter.','Cook small stacks on the griddle and bring the maple syrup to the table.']},
 university:{category:'baking',station:'oven',ingredients:{litfood_university:1,flour:1,butter:1,sugar:1},portions:6,price:3,minutes:30,steps:['Rub the butter into oats, flour and sugar.','Press small rounds onto a tray and bake the reading-room biscuits.']},
 wilderness:{category:'main',station:'range',ingredients:{litfood_wilderness:1,rice:1,onion:1,carrot:1,herbs:1,oil:1},portions:4,price:7,minutes:65,steps:['Prepare the soaked beans with onion, carrot and herbs.','Cook the rice separately.','Set a bowl of beans beside the rice without pretending the work took no time.']},
 milltown:{category:'main',station:'range',ingredients:{litfood_milltown:1,potato:1,onion:1,oil:1},portions:4,price:6,minutes:35,steps:['Soften the onion and diced potato.','Add the sliced okra and simmer a thick vegetable stew.']},
 paris:{category:'savory-baking',station:'oven',ingredients:{litfood_paris:2,flour:1,butter:1,milk:1,egg:1},portions:4,price:7,minutes:55,steps:['Cook the onions slowly until sweet.','Fill a butter-pastry shell with onion and a milk-and-egg custard.','Bake and let the tart settle before cutting.']},
 country:{category:'soup',station:'range',ingredients:{litfood_country:2,potato:1,onion:1,butter:1},portions:4,price:6,minutes:30,steps:['Soften the onion in butter and simmer a potato for body.','Add the peas near the end and blend a bright garden soup.']},
 manor:{category:'baking',station:'oven',ingredients:{litfood_manor:1,flour:1,butter:1,sugar:1,egg:1},portions:6,price:5,minutes:50,steps:['Cream butter and sugar, then fold in eggs and flour.','Stir through the caraway seeds and bake a plain afternoon cake.']},
 sanatorium:{category:'soup',station:'range',ingredients:{litfood_sanatorium:1,potato:1,onion:1,milk:1,herbs:1},portions:3,price:7,minutes:40,steps:['Simmer peeled chestnuts with potato and onion.','Blend the pot, loosen with milk, and finish with a little thyme.']},
 venice:{category:'main',station:'range',ingredients:{litfood_venice:1,mushroom:1,butter:1,cheese:1},portions:3,price:8,minutes:35,steps:['Stir the polenta into a soft porridge.','Brown the mushrooms in butter.','Fold cheese into the polenta and spoon the mushrooms over it.']},
 island:{category:'main',station:'range-and-griddle',ingredients:{litfood_island:1,flour:1,butter:1,onion:1,carrot:1,herbs:1},portions:4,price:7,minutes:50,steps:['Set an onion-and-carrot broth to simmer.','Mix oats, flour and butter into a simple dough.','Cook the oatcakes on the griddle and serve beside the broth.']},
 caribbean:{category:'main',station:'range',ingredients:{litfood_caribbean:1,fish:1,onion:1,oil:1,salt:1},portions:3,price:9,minutes:35,steps:['Cook the village rice in a covered pot.','Pan-cook the fish with onion and a little salt.','Bring rice and fish to the table together.']},
 festival:{category:'main',station:'range',ingredients:{litfood_festival:1,potato:1,onion:1,egg:2,oil:1},portions:4,price:7,minutes:35,steps:['Soften the potato, onion and sweet peppers.','Fold them into beaten eggs and cook a thick Spanish tortilla.','Rest before slicing for the café table.']},
 manhattan:{category:'light-meal',station:'griddle',ingredients:{litfood_manhattan:1,litfood_concrete:1,butter:1},portions:2,price:6,minutes:12,steps:['Cut the sourdough and butter its outer sides.','Griddle the cheddar sandwich until the center melts.']},
 newfoundland:{category:'main',station:'range',ingredients:{litfood_newfoundland:1,potato:2,onion:1,milk:1,butter:1},portions:4,price:9,minutes:80,steps:['Rinse and soak the salt cod for the kitchen batch.','Poach the prepared cod; cook potatoes and onion separately.','Fold the fish and vegetables together with warm milk and butter.']},
 wyoming:{category:'baking',station:'oven',ingredients:{litfood_wyoming:1,flour:1,butter:1,bakingpowder:1},portions:6,price:4,minutes:25,steps:['Cut cold butter into the flour and leavening.','Fold in buttermilk, cut the biscuits and bake a tray of six.']},
 ashenroad:{category:'main',station:'range',ingredients:{litfood_ashenroad:1,onion:1,carrot:1,potato:1,herbs:1},portions:4,price:5,minutes:40,steps:['Rinse the lentils and start them in water with onion and carrot.','Add diced potato and herbs, leaving enough broth for another bowl.']},
 prague:{category:'main',station:'range',ingredients:{litfood_prague:1,potato:2,egg:1,salt:1},portions:4,price:7,minutes:40,steps:['Mash the cooked potatoes and let them cool.','Work in rye flour, egg and salt.','Shape small dumplings and poach them gently.']},
 lisbon:{category:'hot-drink',station:'kettle',ingredients:{litfood_lisbon:1,litfood_writers:1},portions:2,price:4,minutes:8,steps:['Brew the roasted coffee in fresh water.','Add a small measure of cinnamon and pour two cups. No flour belongs in this pot.']},
 suffolk:{category:'soup',station:'range',ingredients:{litfood_suffolk:1,leek:2,carrot:1,onion:1,butter:1},portions:4,price:7,minutes:55,steps:['Wash and soften the leeks with onion and carrot.','Add pearl barley and water; simmer until the grains are tender.']}
};
const sharedIngredientSuppliers={
 litfood_writers:['completed_writers','completed_lisbon'],
 litfood_ranch:['completed_ranch','completed_west'],
 litfood_concrete:['completed_concrete','completed_manhattan']
};
const regionalSupplyPrices={vienna:6,maine:9,writers:4,cider:5,bells:5,west:5,eden:6,ranch:5,harbor:7,estate:5,motor:6,desert:4,concrete:7,openroad:6,university:4,wilderness:5,milltown:5,paris:3,country:5,manor:4,sanatorium:7,venice:5,island:4,caribbean:5,festival:5,manhattan:5,newfoundland:8,wyoming:5,ashenroad:4,prague:4,lisbon:7,suffolk:4};
// Original regional content extends the same inventory, furniture and guest systems.
for(const [i,r] of literaryRegions.entries()){
 const story=literaryStories[r.id];
 const meal=regionalRecipeData[r.id];
 itemDefs[r.ingredientId]={name:r.ingredient,icon:['maine','harbor','caribbean','newfoundland'].includes(r.id)?'soup':['cider','eden','motor','estate'].includes(r.id)?'apple':'herbs',description:`A counted pantry ingredient introduced through ${r.zh}. A returned supplier can deliver it in small daily lots.`};
 itemDefs[r.recipeId]={name:meal.name||r.recipe,icon:r.id==='lisbon'?'tea':'soup',description:`${meal.steps.join(' ')} Learned in ${r.zh}; a recipe for the game, not a passage from the source book.`};
 recipes.push({id:r.recipeId,name:meal.name||r.recipe,origin:`${r.host} · ${r.name}`,...meal,unlock:`recipe_${r.id}`});
 stock.push({id:r.ingredientId,amount:3,price:regionalSupplyPrices[r.id],unlockAny:sharedIngredientSuppliers[r.ingredientId]||[`completed_${r.id}`],perDay:2,sourceRegion:r.id});
 const w=['university','milltown','paris','country','lisbon'].includes(r.id)?3.1:['wilderness','manhattan'].includes(r.id)?1.3:2.3;
 const h=['vienna','maine','sanatorium'].includes(r.id)?2.8:['university','milltown','paris','lisbon'].includes(r.id)?2.5:2.2;
 furnitureDefs[r.furnitureId]={name:r.souvenir,group:r.keepsakeGroup,sprite:r.sprite,w,h,depth:['estate','motor','manhattan','wilderness','prague'].includes(r.id)?.45:1,comfort:['vienna','maine','country','sanatorium'].includes(r.id)?3:1,warmth:['west','ashenroad'].includes(r.id)?3:1,function:['writers','university','paris','lisbon'].includes(r.id)?'writing':['openroad','festival'].includes(r.id)?'music':'memory',price:0,unique:true,unlock:`completed_${r.id}`,story:`“${story.title}”\nBrought home after your encounter with ${r.host}. ${r.practice}.`};
 characters.push({id:`reader_${r.id}`,name:r.host,role:r.role,place:r.id,route:r.id,x:24.1,y:12.1,portraitGroup:'literary-npcs',sprite:r.portrait,quote:story.arrival.split('\n\n').at(-1),preference:r.practice,story:`${r.zh} · “${story.title}”`});
 destinations.push({id:r.id,name:r.name,zh:r.zh,subtitle:story.title,transport:r.transport,fare:r.fare,unlock:r.unlock,hint:'Restore the library, then open this route’s reading notes.',reward:`${r.recipe} · ${r.souvenir}`,literature:`${r.reference.title} · ${r.reference.author}`,literary:true,section:r.section});
}
// The bonfire supplier brings the same counted white beans used on the ranch.
// Keep the regional item id so existing pantry stock remains useful.
stock.find(offer=>offer.id==='litfood_ranch').unlockAny.push('bonfire');
for(const id of new Set(winterRecipes.flatMap(recipe=>Object.keys(recipe.ingredients).filter(id=>id.startsWith('litfood_'))))){
 stock.find(offer=>offer.id===id).unlockAny.push('travelers');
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
const calibratedDepth={coffeetable:.65,stool:.45,painting:0,clock:.5,flowers:0,luggage:.4,keyrack:0,oillamp:.15,breakfast:0,sconce:0,plantstand:.45,umbrellas:.35,diningchair:.6,piano:1.1,sidetable:.45,windowbench:.65,counter:1.1,prepbench:1.15,fireplace:1.1,window:0,bookcase:.55,sofa:1.1,armchair:.8,bed:1.8,door:0,diningtable:1.1,stove:1,pantry:.65,fern:.45,rug:0,braidedrug:0,desk:.9,lamp:.15,chair:.85,photo:0,
 lit_vienna:.55,lit_maine:.75,lit_writers:.15,lit_cider:.65,lit_bells:0,lit_west:.15,lit_eden:.7,lit_ranch:0,lit_harbor:.35,lit_estate:.15,lit_motor:.15,lit_desert:.15,lit_concrete:.2,lit_openroad:.3,lit_university:.65,lit_wilderness:0,lit_milltown:1.1,lit_paris:.9,lit_country:.7,lit_manor:0,lit_sanatorium:1,lit_venice:0,lit_island:.55,lit_caribbean:.15,lit_festival:.3,lit_manhattan:0,lit_newfoundland:.8,lit_wyoming:0,lit_ashenroad:.4,lit_prague:0,lit_lisbon:.7,lit_suffolk:0};
Object.assign(calibratedDepth,{panrail:0,sink:.75,produce:.83,trolley:.72});
for(const [type,hint]of Object.entries(furnitureScaleHints))Object.assign(furnitureDefs[type],{w:hint.targetW,h:hint.targetH,depth:calibratedDepth[type]});
const supportingIndexes={};
for(const c of characters){
 const composition=regionComposition(c.place);if(!composition)continue;
 if(c.supporting){const index=supportingIndexes[c.place]||0;supportingIndexes[c.place]=index+1;const anchor=composition.supportingAnchors[index]||{x:17.4+(index-2)*1.5,y:14.8};Object.assign(c,anchor);if(c.id==='lit_ranch_amos')Object.assign(c,{x:9,y:14.7});}
 else if(c.id==='agnes'||c.id==='ben'||c.id.startsWith('reader_'))Object.assign(c,composition.host);
}
