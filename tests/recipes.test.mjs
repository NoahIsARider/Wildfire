import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import * as engine from '../src/engine.mjs';
import {recipes,itemDefs,stock,kitchenStaples,bonfireRecipes,winterRecipes,furnitureDefs} from '../src/content.mjs';
import {literaryRegions} from '../src/literary-world.mjs';
import {inventoryPath,artFiles,assetPath} from '../src/art.mjs';

test('All fifty-six authored recipes remain obtainable items with real ingredients, preparation and varied batch sizes',()=>{
 assert.equal(recipes.length,56);assert.equal(new Set(recipes.map(r=>r.id)).size,56);
 const categories=new Set(),yields=new Set(),times=new Set();
 for(const recipe of recipes){
  assert.ok(itemDefs[recipe.id],recipe.id);assert.ok(recipe.category&&recipe.station);
  assert.ok(Array.isArray(recipe.steps)&&recipe.steps.length>=2&&recipe.steps.every(s=>typeof s==='string'&&s.length>15));
  assert.ok(Number.isInteger(recipe.portions)&&recipe.portions>0&&Number.isInteger(recipe.minutes)&&recipe.minutes>0);
  assert.ok(Object.keys(recipe.ingredients).length>=2);
  for(const [id,amount]of Object.entries(recipe.ingredients)){assert.ok(itemDefs[id],recipe.id+'/'+id);assert.ok(Number.isInteger(amount)&&amount>0);}
  categories.add(recipe.category);yields.add(recipe.portions);times.add(recipe.minutes);
 }
 assert.ok(categories.size>=6&&yields.size>=4&&times.size>=10,'Cups, bread, pastries and full meals have deliberate preparation/batch differences');
 for(const region of literaryRegions)assert.ok(recipes.find(r=>r.id===region.recipeId).ingredients[region.ingredientId],'The local ingredient still belongs to its actual regional meal');
});

test('Bonfire burgers require their real unlock, suppliers, prepared bread and paid guest service',()=>{
 assert.deepEqual(bonfireRecipes.filter(r=>r.id.endsWith('burger')).map(r=>r.id),['cheeseburger','fishburger','beanburger','mushroomburger']);
 for(const recipe of bonfireRecipes.filter(r=>r.id.endsWith('burger'))){
  const s=engine.newGame();s.place='kitchen';s.minutes=420;s.money=1000;
  for(const [id,n]of Object.entries(recipe.ingredients))s.inventory[id]=n;
  const locked=engine.clone(s);assert.equal(engine.cook(s,recipe.id).ok,false);assert.deepEqual(s,locked);
  s.flags.bonfire=true;
  for(const id of Object.keys(recipe.ingredients).filter(id=>id!=='bread'))assert.ok(engine.supplyAvailability(s,id).available,recipe.id+'/'+id);
  s.inventory={};
  for(const id of Object.keys(recipe.ingredients)){
   if(id==='bread')continue;
   while((s.inventory[id]||0)<recipe.ingredients[id])assert.ok(engine.buySupply(s,id).ok,recipe.id+'/'+id);
  }
  for(const id of ['flour','yeast','salt'])assert.ok(engine.buySupply(s,id).ok);
  assert.ok(engine.cook(s,'bread').ok,'Bread must be baked, not supplied as a free component');
  assert.ok(engine.cook(s,recipe.id).ok);assert.equal(s.inventory[recipe.id],recipe.portions);
  const loaded=engine.decodeSave(engine.encodeSave(s));assert.equal(loaded.inventory[recipe.id],recipe.portions);
  s.place='lobby';assert.ok(engine.checkIn(s,'elias',0).ok);
  const funds=s.money;assert.ok(engine.serve(s,recipe.id).ok);assert.equal(s.money,funds+recipe.price);assert.equal(s.inventory[recipe.id],recipe.portions-1);assert.equal(s.history.at(-1).recipe,recipe.id);
 }
});

test('Bonfire baking spends actual ingredients, stays locked until the gathering, and keepsakes survive saving',()=>{
 for(const id of ['appleparcel','herbscone','oniontart','potatocakes','ciderapples','cheesetoast']){
  const recipe=bonfireRecipes.find(r=>r.id===id),s=engine.newGame();s.place='kitchen';s.minutes=420;
  for(const [item,n]of Object.entries(recipe.ingredients))s.inventory[item]=n;
  const locked=engine.clone(s);assert.equal(engine.cook(s,id).ok,false);assert.deepEqual(s,locked);
  s.flags.bonfire=true;assert.ok(engine.cook(s,id).ok);assert.equal(s.inventory[id],recipe.portions);
  for(const item of Object.keys(recipe.ingredients))assert.equal(s.inventory[item]||0,0);
  s.place='lobby';assert.ok(engine.checkIn(s,'elias',0).ok);const funds=s.money;assert.ok(engine.serve(s,id).ok);assert.equal(s.money,funds+recipe.price);
  engine.addItem(s,'orchardtag');engine.addItem(s,'tapereel');const saved=engine.decodeSave(engine.encodeSave(s));
  assert.equal(saved.inventory[id],recipe.portions-1);assert.equal(saved.inventory.orchardtag,1);assert.equal(saved.inventory.tapereel,1);
 }
});

test('Each bonfire recipe has its own registered, generated raster',async()=>{
 for(const recipe of bonfireRecipes){const expected='assets/v3/icons/'+recipe.id+'.png';assert.equal(inventoryPath(recipe.id,itemDefs[recipe.id].icon),'/'+expected);assert.ok(artFiles.has(expected));await access(new URL('../'+expected,import.meta.url));}
});

test('Bonfire furniture charges real money, places, contributes room comfort, saves and returns to storage',()=>{
 for(const id of ['readingchaise','emberlantern','quiltbench','recordcabinet']){
  const s=engine.newGame(),d=furnitureDefs[id];s.money=1000;
  const locked=engine.clone(s);assert.equal(engine.buyFurniture(s,id).ok,false);assert.deepEqual(s,locked);
  s.flags.bonfire=true;const funds=s.money;assert.ok(engine.buyFurniture(s,id).ok);assert.equal(s.money,funds-d.price);assert.equal(s.furnitureStock[id],1);
  s.place='room0';const before=engine.roomProperties(s,0);let point;
  for(let y=7;y<17&&!point;y+=.5)for(let x=7;x<28;x+=.5)if(engine.canPlace(s,s.place,id,x,y).ok){point={x,y};break;}
  assert.ok(point,id+' has a legal placement in the actual bedroom');assert.ok(engine.placeFurniture(s,id,point.x,point.y).ok);
  assert.equal(s.furnitureStock[id],0);const object=s.layouts.room0.find(o=>o.type===id);assert.ok(object);
  const after=engine.roomProperties(s,0);assert.equal(after.comfort,before.comfort+(d.comfort||0));assert.equal(after.warmth,before.warmth+(d.warmth||0));
  const loaded=engine.decodeSave(engine.encodeSave(s));assert.deepEqual(loaded.layouts.room0.find(o=>o.id===object.id),object);
  assert.ok(engine.storeFurniture(loaded,object.id).ok);assert.equal(loaded.furnitureStock[id],1);assert.ok(!loaded.layouts.room0.some(o=>o.id===object.id));
  const poor=engine.newGame();poor.flags.bonfire=true;poor.money=d.price-1;const unchanged=engine.clone(poor);assert.equal(engine.buyFurniture(poor,id).ok,false);assert.deepEqual(poor,unchanged);
 }
});

test('Bonfire furniture uses registered original raster files with adult-scale dimensions',async()=>{
 for(const id of ['readingchaise','emberlantern','quiltbench','recordcabinet']){
  const d=furnitureDefs[id],path='assets/v3/bonfire-furniture/'+id+'.png';assert.equal(assetPath(d.group,d.sprite),'/'+path);assert.ok(artFiles.has(path));await access(new URL('../'+path,import.meta.url));
  assert.ok(d.h>=1&&d.h<=2.5&&d.w<=3.5&&d.depth>0&&d.depth<d.h,id+' has calibrated dimensions and a shallow footprint');
 }
});

test('Hot drinks and the formerly broken representative dishes use their actual food components',()=>{
 for(const recipe of recipes.filter(r=>r.category==='hot-drink'))for(const id of ['flour','potato','egg'])assert.ok(!recipe.ingredients[id],recipe.id+' does not put '+id+' into a drink');
 const coffee=recipes.find(r=>r.id==='litmeal_lisbon');assert.ok(coffee.ingredients.litfood_lisbon&&coffee.ingredients.litfood_writers,'Cinnamon coffee actually contains roasted coffee and cinnamon');
 const cherryPie=recipes.find(r=>r.id==='litmeal_motor');assert.ok(cherryPie.ingredients.litfood_motor&&cherryPie.ingredients.flour&&cherryPie.ingredients.butter&&cherryPie.ingredients.sugar);assert.ok(!cherryPie.ingredients.potato);
 const gingerbread=recipes.find(r=>r.id==='litmeal_bells');assert.ok(gingerbread.ingredients.ginger&&gingerbread.ingredients.litfood_bells&&gingerbread.ingredients.flour);assert.ok(!gingerbread.ingredients.potato);
 const fishRice=recipes.find(r=>r.id==='litmeal_caribbean');assert.ok(fishRice.ingredients.fish&&fishRice.ingredients.litfood_caribbean,'Fish and rice has an actual fish portion as well as rice');
});

test('Every actual recipe cooks atomically with its own yield and preparation time, and missing ingredients consume nothing',()=>{
 for(const recipe of recipes){
  const state=engine.newGame();state.place='kitchen';state.minutes=420;
  if(recipe.unlock)state.flags[recipe.unlock]=true;
  for(const [id,amount]of Object.entries(recipe.ingredients))state.inventory[id]=amount;
  const before=engine.clone(state.inventory),money=state.money,minutes=state.minutes;
  assert.ok(engine.cook(state,recipe.id).ok,recipe.id);
  for(const id of Object.keys(recipe.ingredients))assert.equal(state.inventory[id]||0,before[id]-recipe.ingredients[id],recipe.id+'/'+id);
  assert.equal(state.inventory[recipe.id],(before[recipe.id]||0)+recipe.portions);assert.equal(state.money,money);assert.equal(state.minutes-minutes,recipe.minutes);
  const rejected=engine.newGame();rejected.place='kitchen';if(recipe.unlock)rejected.flags[recipe.unlock]=true;
  for(const [id,amount]of Object.entries(recipe.ingredients))rejected.inventory[id]=amount;
  delete rejected.inventory[Object.keys(recipe.ingredients).at(-1)];
  const unchanged=engine.clone(rejected);assert.equal(engine.cook(rejected,recipe.id).ok,false,recipe.id+' requires the full recipe');
  assert.deepEqual(rejected,unchanged,recipe.id+' failed preparation is atomic');
 }
});

test('The first-day pantry can make the original soup, tea and crumble without buying new staples first',()=>{
 const state=engine.newGame();state.place='kitchen';
 for(const id of ['soup','tea','pie'])assert.ok(engine.cook(state,id).ok,id);
 assert.equal(state.daily.cooked,3);
});

test('Old inventory and prepared-food ids survive migration without inventing a new starter basket',()=>{
 const state=engine.newGame();for(const id of Object.keys(kitchenStaples))delete state.inventory[id];state.inventory.litmeal_motor=2;
 const pantry=engine.clone(state.inventory),loaded=engine.decodeSave(engine.encodeSave(state));assert.deepEqual(loaded.inventory,pantry);
 assert.equal(loaded.inventory.litmeal_motor,2);assert.ok(!Object.hasOwn(loaded.inventory,'butter'));
});

test('Supply records are unique, valid and let each returned recipe source its raw ingredients without another mandatory destination',()=>{
 assert.equal(new Set(stock.map(s=>s.id)).size,stock.length);
 for(const offer of stock){assert.ok(itemDefs[offer.id]);assert.ok(Number.isInteger(offer.amount)&&offer.amount>0&&Number.isInteger(offer.price)&&offer.price>0);if(offer.unlockAny)assert.ok(offer.unlockAny.length&&offer.unlockAny.every(f=>typeof f==='string'));}
 for(const region of literaryRegions){
  const state=engine.newGame();state.flags['completed_'+region.id]=true;state.flags['recipe_'+region.id]=true;
  for(const id of Object.keys(recipes.find(r=>r.id===region.recipeId).ingredients)){
   if(recipes.some(r=>r.id===id&&!r.unlock))continue; // A loaf is prepared in the hotel kitchen.
   const offer=stock.find(s=>s.id===id);assert.ok(offer,region.id+'/'+id+' has a supplier');
   assert.ok(!offer.unlockAny||offer.unlockAny.some(flag=>state.flags[flag]),region.id+'/'+id+' can be ordered after this actual return');
  }
 }
});

test('Regional supplies require their real return, enforce daily finite lots and reset next morning',()=>{
 const state=engine.newGame();state.money=1000;
 const before=engine.clone(state);assert.equal(engine.buySupply(state,'litfood_vienna').ok,false);assert.deepEqual(state,before,'Locked supplies do not charge, grant stock or spend daily capacity');
 state.flags.completed_vienna=true;const offer=stock.find(s=>s.id==='litfood_vienna'),funds=state.money;
 assert.ok(engine.buySupply(state,offer.id).ok);assert.ok(engine.buySupply(state,offer.id).ok);
 assert.equal(state.money,funds-offer.price*2);assert.equal(state.inventory[offer.id],offer.amount*2);
 const capped=engine.clone(state);assert.equal(engine.buySupply(state,offer.id).ok,false);assert.deepEqual(state,capped,'A rejected third lot is atomic');
 engine.nextDay(state);assert.ok(engine.buySupply(state,offer.id).ok,'A later morning has a fresh bounded supplier delivery');
});

test('Every new kitchen staple uses its own real generated raster, never an unrelated fallback icon',async()=>{
 for(const id of Object.keys(kitchenStaples)){
  const image=inventoryPath(id,itemDefs[id].icon),expected='assets/v3/icons/'+id+'.png';
  assert.equal(image,'/'+expected,id);assert.ok(artFiles.has(expected),id+' registered icon');await access(new URL('../'+expected,import.meta.url));
 }
});

test('Travelers unlocks six kitchen orders independently of Bonfire and regional visits',()=>{
 assert.deepEqual(winterRecipes.map(r=>r.id),['railroll','inkloaf','starsoup','ferrypie','glasscake','nightmilk']);
 for(const r of winterRecipes){
  assert.equal(r.unlock,'travelers');
  assert.equal(itemDefs[r.id].icon,r.id);
  const s=engine.newGame();s.place='kitchen';s.minutes=420;s.money=1000;s.inventory={};
  s.flags.travelers=true;
  for(const [id,n] of Object.entries(r.ingredients)){
   if(id==='bread'){
    for(const staple of ['flour','yeast','salt'])assert.ok(engine.buySupply(s,staple).ok);
    assert.ok(engine.cook(s,'bread').ok);
   }else while((s.inventory[id]||0)<n)assert.ok(engine.buySupply(s,id).ok,r.id+'/'+id);
  }
  s.flags.travelers=false;s.flags.bonfire=true;
  const locked=engine.clone(s);assert.equal(engine.cook(s,r.id).ok,false);assert.deepEqual(s,locked);
  s.flags.travelers=true;s.flags.bonfire=false;
  assert.ok(engine.cook(s,r.id).ok);
  const restored=engine.decodeSave(engine.encodeSave(s));
  assert.equal(restored.inventory[r.id],r.portions);
  restored.place='lobby';assert.ok(engine.checkIn(restored,'elias',0).ok);
  const funds=restored.money;
  assert.ok(engine.serve(restored,r.id).ok);assert.equal(restored.money,funds+r.price);
  assert.equal(restored.inventory[r.id],r.portions-1);
 }
});
