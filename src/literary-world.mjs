import {bookById} from './books.mjs';

// Every row is an authored destination, not a procedurally generated plot.
// id, book, display title, English title, original host, role, terrain, route cost,
// original recipe, regional ingredient, home object, permanent hospitality practice.
const rows=[
 ['vienna','hotel',"The Austrian Quarter",'The Austrian Quarter','Elisabeth Kern',"Café owner",'cobble',24,'Apricot strudel','Apricot preserves','Bentwood chair',"Keep a table that requires no purchase"],
 ['maine','hotel',"The Maine Coast",'The Maine Coast','Mara Hale',"Coastal innkeeper",'shellsand',18,'Clam chowder','Clams','Driftwood rocking chair',"Let guests rest without performing remembrance"],
 ['writers','garp',"The Writer’s Town",'The Writer’s Town','Lena Mercer',"Resident writer",'wetstone',18,'Cinnamon rolls','Cinnamon','Typewriter',"Ask the people described before publication"],
 ['cider','cider',"The Cider Valley",'The Cider Valley','Edith Bellamy',"Orchard caretaker",'clay',12,'Cider doughnuts','Orchard honey','Cider barrel',"Let affected people help decide care arrangements"],
 ['bells','owen',"The Small Town of Bells",'The Small Town of Bells','Silas Pike',"Bellkeeper",'frostgrass',18,'Gingerbread','Molasses','A small brass bell',"Preserve different witnesses in the memorial book"],
 ['west','grapes',"The Long Road West",'The Long Road West','Inés Duarte',"Mutual-aid kitchen organizer",'prairie',14,'Cornbread and beans','Cornmeal','Patchwork quilt',"Agree shared meal costs with the people using the table"],
 ['eden','eden',"The Garden Valley",'The Garden Valley','Beatrice Cole',"Joint garden keeper",'wildflowers',16,'Peach cobbler','Peaches','Rose-covered garden bench',"Leave inherited family labels out of guest records"],
 ['ranch','mice',"The River Ranch",'The River Ranch','Caleb Moss',"Seasonal ranch worker",'meadow',16,'Skillet biscuits','White beans','Carved wooden rabbit',"Ask each companion about their own needs"],
 ['harbor','cannery',"Cannery Harbor",'Cannery Harbor','Dr Ada Lin',"Marine laboratory director",'slate',18,'Sardine toast','Sardines','Small marine aquarium',"Do not rank dinner guests by donations"],
 ['estate','gatsby',"The Green Light Estate",'The Green Light Estate','Isaac Vale',"Pianist",'dusklawn',26,'Lemon cake','Lemons','Green Art Deco lamp',"Credit backstage work at formal events"],
 ['motor','lolita',"The American Motor Road",'The American Motor Road','Della Reed',"Night desk clerk",'asphalt',16,'Cherry pie','Cherries','Portable radio',"Do not disclose an address because a caller is persuasive"],
 ['desert','evenings',"The Last Town Before the Desert",'The Last Town Before the Desert','Tomás Arce',"Secondhand bookseller",'terracotta',22,'Empanadas','Ground cumin','Amber café lantern',"Keep a private forwarding route for unanswered letters"],
 ['concrete','crash',"The Concrete Coast",'The Concrete Coast','Helen Shaw',"Garage mechanic",'wetstone',22,'Garage café sandwich','Mature cheddar','Mechanical clock',"Record passenger requirements before describing restoration"],
 ['openroad','onroad',"The Road Without an End",'The Road Without an End','Owen March',"Traveling musician",'asphalt',18,'Diner pancakes','Maple syrup','Tabletop jukebox',"Include companions’ actual commitments in departure plans"],
 ['university','stoner',"The Old University",'The Old University','Miriam Shaw',"Retired librarian",'cobble',18,'Oat biscuits','Rolled oats','A plain reading desk',"Keep room for serious reading without publication"],
 ['wilderness','butcher',"The Western Wilderness",'The Western Wilderness','Jonas Alder',"Wilderness guide",'prairie',20,'Campfire beans','Dried beans','An empty camping flask',"Do not promise unlimited supplies"],
 ['milltown','heart',"The Southern Mill Town",'The Southern Mill Town','Ada Freeman',"Mill worker",'clay',18,'Okra stew','Okra','Shared writing table',"Ask quiet guests what they want"],
 ['paris','giovanni',"A Paris Neighborhood",'A Paris Neighborhood','Luc Morel',"Bookshop assistant",'wetstone',24,'Onion tart','Onions','Blue Paris writing desk',"Do not let one account substitute for another person’s signature"],
 ['country','maurice',"The English Countryside",'The English Countryside','Robin Ash',"Gardener",'meadow',22,'Garden pea soup','Garden peas','Two matching garden chairs',"Let adults book together without explaining their relationship"],
 ['manor','remains',"The English Manor",'The English Manor','Margaret Ellis',"Former housekeeper",'cobble',22,'Seed cake','Caraway seed','Linen gloves in a box',"Allow staff to question harmful instructions"],
 ['sanatorium','magic',"The Alpine Sanatorium",'The Alpine Sanatorium','Elise Baum',"Long-term resident",'lavendersnow',24,'Chestnut broth','Chestnuts','Reclining terrace chair',"Let resting guests choose visiting hours"],
 ['venice','deathvenice',"The Venetian District",'The Venetian District','Paola Riva',"Notice courier",'terracotta',26,'Polenta and mushrooms','Polenta','A glass notice case',"Give guests clear notice of inconvenient changes"],
 ['island','lighthouse',"The Scottish Island",'The Scottish Island','Moira Kerr',"Painter",'flint',22,'Oatcakes and broth','Island oats','An unfinished lighthouse painting',"Allow several accounts of the same hotel memory"],
 ['caribbean','oldman',"The Caribbean Fishing Village",'The Caribbean Fishing Village','Mateo Cruz',"Fisherman",'sand',22,'Fish and rice','Sea rice','A coil of fishing rope',"Do not measure a journey by its haul"],
 ['festival','sun',"The Spanish Festival Town",'The Spanish Festival Town','Rafael Sanz',"Café owner",'terracotta',24,'Pepper tortilla','Sweet peppers','A small café guitar',"Provide a way to leave the celebration"],
 ['manhattan','catcher',"Wintertime Manhattan",'Wintertime Manhattan','Kit Morgan',"Adult traveling alone",'lavendersnow',20,'Grilled cheese','Sourdough loaf','A pair of winter mittens',"Offer company without choosing a guest’s life"],
 ['newfoundland','shipping',"The Newfoundland Harbor",'The Newfoundland Harbor','Nora Keane',"Local newspaper reporter",'flint',20,'Cod and potato supper','Salt cod','A small printing press',"Keep visible traces of corrections"],
 ['wyoming','brokeback',"The Wyoming Pastures",'The Wyoming Pastures','Daniel Ross',"Shepherd",'prairie',20,'Shepherd’s biscuits','Buttermilk','A locked letterbox',"Make ordinary double rooms available to private love"],
 ['ashenroad','road',"The Ashen Road",'The Ashen Road','Leah Grant',"Wayside station organizer",'slate',16,'A small pot of lentils','Lentils','A portable ember stove',"Offer bounded food help without a hardship performance"],
 ['prague','lightness',"The Central European City",'The Central European City','Eva Novák',"Photographer",'wetstone',24,'Potato dumplings','Rye flour','A photograph and sealed letter',"Ask subjects before displaying their faces"],
 ['lisbon','disquiet',"The Lisbon Streets",'The Lisbon Streets','Manuel Reis',"Bookkeeper",'terracotta',24,'Cinnamon coffee','Roasted coffee','A desk of loose pages',"Do not require an uplifting ending to a guest’s memories"],
 ['suffolk','saturn',"The English Coastal Trail",'The English Coastal Trail','Peter Finch',"Local archivist",'flint',20,'Barley and leek soup','Pearl barley','A flint-and-thread display',"Record provenance and uncredited work"]
];
const layouts=[
 [7,9,16,9.5,22,13],[8,9,16,10,22,14],[7,8.5,15,9.5,23,13],[9,8.5,17,10.5,23,14],
 [8,9,15,10,22,14],[6.5,9,15,10.5,22,13],[8,9,16,10.5,23,14],[7,9,15,10.5,22,14],
 [7,9,15,10.5,22,14],[8,8.8,17,10,23,14],[7,9,16,10.5,22,14],[8,8.5,16,10,22,14],
 [7,9,15,10,23,14],[9,9,17,10.5,23,14],[7,8.5,15,10,22,14],[8,9,16,10.5,23,14],
 [7,9,15,10.5,22,14],[8,9,16,10.5,23,14],[7,9,15,10,22,14],[8,9,17,10.5,23,14],
 [7,9,15,10.5,22,14],[8,9,16,10,22,14],[7,9,15,10.5,23,14],[8,9,16,10.5,22,14],
 [7,9,15,10,23,14],[8,9,16,10.5,22,14],[7,9,15,10.5,23,14],[8,9,16,10,22,14],
 [7,9,15,10.5,23,14],[8,9,16,10.5,22,14],[7,9,15,10.5,23,14],[8,9,16,10,22,14]
];
export const literaryRegions=rows.map((row,i)=>{
 const [id,book,zh,name,host,role,ground,fare,recipe,ingredient,souvenir,practice]=row;
 const a=i<16,group=a?'a':'b';
 return {id,book,zh,name,host,role,ground,fare,recipe,ingredient,souvenir,practice,section:i<14?'main':'further',
  buildingGroup:`literary-buildings-${group}`,keepsakeGroup:`literary-keepsakes-${group}`,sprite:id,portrait:`person-${String(i).padStart(2,'0')}`,layout:layouts[i],
  transport:['maine','harbor','venice','island','caribbean','newfoundland','suffolk'].includes(id)?'Coastal ferry':['motor','openroad','west','wilderness','ashenroad'].includes(id)?'Country coach':'Regional railway',
  coast:['maine','harbor','venice','island','caribbean','newfoundland','suffolk'].includes(id),
  urban:['vienna','writers','estate','motor','desert','concrete','openroad','university','milltown','paris','manor','venice','festival','manhattan','prague','lisbon'].includes(id),
  recipeId:`litmeal_${id}`,ingredientId:`litfood_${id}`,furnitureId:`lit_${id}`,unlock:`route_${id}`,
  reference:bookById[book]
 };
});
export const legacyLiteraryRegions=[
 {id:'mountains',book:'blackball',zh:"The White Mountains",name:'The White Mountains',host:'Agnes Vale',role:"Mountain lodgekeeper",section:'main',reference:bookById.blackball,recipeId:'stew',ingredientId:'alpine',furnitureId:'photo',practice:"Do not put belonging to a secret ballot"},
 {id:'railway',book:'train',zh:"The Forgotten Railway",name:'The Forgotten Railway',host:'Ben Holloway',role:"Keeper of the old station",section:'main',reference:bookById.train,recipeId:'foreststew',ingredientId:'mushroom',furnitureId:'chair',practice:"Record the lives omitted by the things we restore"}
];
export const allLiteraryRegions=[...legacyLiteraryRegions,...literaryRegions];
export const regionById=Object.fromEntries(allLiteraryRegions.map(r=>[r.id,r]));
export const isJourney=place=>!!regionById[place];
