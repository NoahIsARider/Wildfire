export function finale(s){
 const line=(id,a,b)=>s.fire[id].choice===0?a:b;
 const pages=[
  line('odyssey','A child heard a lorry. For once we had a book in which to put a lorry.','At eleven, rain. At midnight, a fence in need of mending. In the morning the lamp worked again.'),
  line('life','A woman ate a pear over the sink. I remember the sound of the tap.','I made two bookings for October. I left a little space between the names.'),
  line('stoner','I stood up before the committee and told them how late the lights stayed on.','For six Wednesdays we had to learn how quietly a plate can be put down.'),
  line('mountain','I carried a clock back up the stairs. It was considerably heavier on the way up.','A car waited outside for half an hour. Inside there was still time for breakfast.'),
  line('androids','On the bench, among the screws, a small paw turned sole upwards.','I witnessed a sale. The smallest part of the machine went home with the seller.'),
  line('solitude','The paint in the laundry has been saved. A digit is still missing.','Behind a panel in the laundry there is writing. Here is how to lift the panel without hurting the wall.'),
  line('catch22','I entered one night on the expense side of the ledger and for once let it stand.','We paid for a taxi across town. I watched its red lamps go out one at a time as it turned the corner.')
 ];
 const echo=line('stoner','the light in an upstairs window','the chink of a plate');
 return {
  intro:`The eighth chair

The boy from the print shop brings back your proofs tied with the bootlace you lent him. He has set each piece on a separate slip. The last slip is blank.

“Seven,” you tell him.

“Eight to a sheet,” he says. “You paid for eight.”

For weeks you have been sending him little things you wrote after locking up. You spread the slips on the counter in the order in which the ink comes off on your fingers.

${pages.join('\n\n')}

Outside, somebody is carrying the chairs down to the fire. You can hear the feet knock together. There was to have been a reading tonight. Now, seeing the whole thing in print, you wonder how much of a face the town can supply from a single line.

The boy wants to know if he should bring the folding stand. He has to get it out of the church before choir practice.`,
  options:[
   {
    label:'Read your own page aloud. Leave the seven slips upstairs.',
    result:`“Bring it,” you say.

On the eighth slip you write down what happened on the first night you kept the hotel. A man put a wet hat on the counter and asked if you knew the way home. You had been in town eleven hours. You took your coat down and walked with him until he recognized a gate.

It takes less than a minute to read. From the far side of the fire a woman asks how you got back.

You had forgotten that part. You sat on a milk churn in the dark until you heard ${echo}. Then you walked towards it.

The woman gets up. She has a story about a milk round. You hold the stand steady while she finds her glasses. By the time the fire falls in, the boy has missed his lift.`,
    letter:`Keeper,

I got home all right. The lady with the glasses took me as far as the bridge.

I asked her this morning if I could print the piece about the horse. She said yes if I would come on Thursday and get the horse right. Apparently there were two.

Could we borrow the stand again next month? I have a piece of my own now. It takes four minutes if I go slowly. I tried it on the dog.

I left your bootlace on the counter.

Kit`
   },
   {
    label:'Keep a private house book. Give the eighth page to the night shift.',
    result:`You send the boy home in time for supper. At the fire you tell the company the pages will stay upstairs. A few people put their coats straight back on. One has come a long way. You walk her to the bus.

When you get back, the night porter has found a book with eight clean leaves and a tide mark halfway up the cover. Together you paste in the slips. On the inside cover you write who holds the key and how to have a page taken out. You make her a second key.

“What goes on mine?” she asks, turning the eighth slip over.

You tell her about ${echo}, how a small sound once helped you find your way back here in the dark.

She puts the paper in her apron. At three you hear her trying each of the doors in turn.`,
    letter:`Keeper,

I have made a list of the doors you can tell apart with your eyes shut. The garden door gives a little cough. The pantry has a long high note like the beginning of a hymn. The front door makes no sound whatever.

I used both sides of my slip.

When I was new here I used to sit up very straight all night for fear somebody would come in without my knowing. Perhaps you could put the little brass bell back. It is in the drawer with the foreign money.

I have left the book locked up as we agreed. Would you mind getting me some more paper?

Ruth, nights`
   }
  ]
 };
}
