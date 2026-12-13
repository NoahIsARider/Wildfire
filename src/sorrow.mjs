// An original serial. Only decisions and dates are saved.
const names={garden:'garden',lobby:'lobby',dining:'dining room'};
export function checkWalk(s){
 const a=s.sorrowWalk??[];
 if(!Array.isArray(a)||a.length>3||a.some((e,i)=>![0,1].includes(e?.choice)||!Number.isInteger(e.day)||e.day>(s.day)||e.day<=(a[i-1]?.day??0)))throw Error('Invalid walk history');
}
export function walkScene(s){
 const a=s.sorrowWalk??[],key=a[0]?.choice===0,read=a[1]?.choice===0;
 const place=['garden','lobby',read?'dining':'garden'][a.length];
 if(!place)return {title:'The short way home',text:[
  'On Tuesdays a woman comes for her key. We have agreed to lose it again by Friday. Sorrow sees to the arrangements.',
  'Two spoons knock against a cup in the dining room. From the hearth comes the answering thump, thump of a tail.',
  'Under the pear tree the earth has settled. Every spring a little brass tooth works its way up through the grass.',
  'We take the long way now. At the gate Sorrow pauses while I count to two. Then we both run.'
 ][Number(!read)*2+a[2].choice],echo:key?'The hook marked 0 stays bare.':'There is still a length of blue wool tied to the gate.'};
 const title=['Room zero','Two knocks',read?'A place at breakfast':'Under the pear tree'][a.length];
 const hint=a.at(-1)?.day===s.day?'Tomorrow': 'Today';
 if(place!==s.place||!s.dogFollowing||hint==='Tomorrow')return {title,text:hint+' · Walk with Sorrow in the '+names[place]+'.'};
 return [
  {title,text:'Sorrow brings you a key on a blue wool string. The brass tag says 0. Beyond the garden gate a woman in a raincoat shakes an empty pocket inside out. Sorrow sits on your boot.',choices:['Hang the key behind the desk','Tie it to the gate'],results:['At dusk the dog sits facing the key rack. You have to carry his supper over.','At dusk the key is gone. A blue thread still catches on the latch.']},
  {title,text:(key?'The woman points to the key. “He always did fetch it to the wrong person.”':'“Thank you for the key.” The woman unwinds a damp little note from the string.')+' She taps twice on the desk. Sorrow runs straight to her. “My father taught him that. Here, he wrote down what to do when he was gone.”',choices:['Read it with her','Ask her to show you instead'],results:['“Breakfast, half past seven. Bring the dog. If I am late, order for two.” She folds it carefully along the grease stain.','She takes a step towards the garden. Sorrow gets there first. “Tomorrow,” she promises him.']},
  read?{title,text:'The woman has brought her father’s teaspoon. “He lived in the room we took down to make this one bigger.” She sets the spoon beside yours. “Do you still take weekly guests?”',choices:['Offer her the old key','Teach the signal to the house'],results:['“Just Tuesdays,” she says, trying it in the sugar bowl.','Two small knocks. Three waiters turn round. The dog arrives last, very pleased.']}:
  {title,text:'“Here was his window.” She holds the key up to a gap in the branches. A pear, still green, fits neatly in the bow. “He wanted the dog to choose.” Sorrow scratches once, then bolts for the gate.',choices:['Bury the key where he scratched','Follow him through the gate'],results:['She presses the soil flat with her heel. “There. Now he can dig it up whenever he wants.”','By the time you catch him she is out of breath, laughing, the key safe inside her fist.']}
 ][a.length];
}
