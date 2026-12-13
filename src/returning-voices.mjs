import {regionById} from './literary-world.mjs';
import {literaryStories} from './literary-stories.mjs';

// Original dialogue for the game's original hosts, never quotations attributed
// to the novels. Policy lines acknowledge the switch, not an unplayed event.
// Each row contains two chosen-ending replies and distinct object/practice replies.
const voices = {
 mountains: {
  charter: 'Nicholas can make a booking now. I keep coming back to that small sentence. At the lodge we used to have such impressive words for refusing one.',
  archive: 'The box has a shelf in the archive. It no longer has a vote. There are still people who ask what we intend to put in its place; I show them the booking book.',
  out: 'The mountain photograph looks almost indecently peaceful here. Leave its foreground empty.',
  packed: 'Leave the photograph wrapped if you like. Opening a room mattered more than finding a wall.',
  on: 'You have kept the admissions practice active. Please keep checking the ordinary bookings, too.',
  off: 'The admissions practice is paused here. I would rather hear why than have another reassuring ceremony.'
 },
 railway: {
  layered: 'May would catch the mistake before I did: the company map is very good at making the company look like the whole railway. I am getting better at leaving room beside it.',
  walk: 'One stop without a sign. I used to think an unfinished trail meant we had failed to finish our work. Now I can explain the gap without giving away the place.',
  out: 'A cedar chair ought to hold somebody, eventually. Its history need not keep everyone standing.',
  packed: 'Never mind finding a place for a chair today. Tell me whether the bridge is holding.',
  on: 'Your restoration practice is active. Keep May’s credit separate from mine.',
  off: 'You have paused the restoration practice. The family drawing still deserves its own name.'
 },
 vienna: {
  shared: 'I washed my cup and went out. Nobody called after me. It was such an ordinary exit that I nearly came back to check whether something had gone wrong.',
  quiet: 'I have begun enjoying the closed-door card. My daughter writes the next opening; I am allowed to have an afternoon that does not fit on it.',
  out: 'You found room for that bentwood chair. If it rocks, check the felt underneath before blaming your floor.',
  packed: 'The chair can wait in storage. I spent years confusing an empty seat with a request addressed to me.',
  on: 'You have kept the no-purchase table practice on. I hope somebody sits there with absolutely nothing to report.',
  off: 'The table practice is paused. Is it the hours, or the cost? Those are things one can actually discuss.'
 },
 maine: {
  room: 'The bedroom has its number back. A number is a modest thing to offer a visitor; it leaves them a surprising amount of room.',
  cabinet: 'The empty space in the cabinet bothers some readers. I understand. But I have finished putting sentences there just because the space makes me nervous.',
  out: 'There is the rocker. It makes that little sound even on a level floor. I have never found a tragic explanation for it.',
  packed: 'Keep the rocker put away until you need a seat. It has survived worse than a quiet interval.',
  on: 'Your rest practice is active. A person can sleep through a very fine afternoon.',
  off: 'You have paused the rest practice. Please do not fill its absence with questions at breakfast.'
 },
 writers: {
  rewrite: 'Iris left blanks. My first impulse was to explain them in the introduction. Imagine that: offered a boundary, I immediately began drafting around its edge.',
  separate: 'Two introductions, two sets of permissions. My book would have been easier to sell with her life fastened to it. That is a publishing fact, not an argument.',
  out: 'You put out the typewriter. I still owe that machine a ribbon; it gives every sentence the same exhausted emphasis.',
  packed: 'The typewriter may stay boxed. You can write something worthwhile with a pencil that does not have a literary history.',
  on: 'The publication-permission practice is on. Ask again when the recognizable detail changes.',
  off: 'That practice is paused. I know how easy it is to call a recognizable person a minor detail.'
 },
 cider: {
  council: 'The meeting took longer than the owner wanted. I was tired too. But I can live with a slow meeting better than a quick rule I have to explain to everyone it missed.',
  privacy: 'A destination, a time, an access need. It takes effort to stop there when a story would make the form seem more important.',
  out: 'The barrel is out. Keep the new date legible beneath the stamp; the maker is not the last person who did work on it.',
  packed: 'Let the barrel wait. There is no reason every useful thing must become a display the day it arrives.',
  on: 'You have activated shared decisions about care. Leave time for someone to dislike the first arrangement.',
  off: 'The care practice is paused. I would start with the missed trips before rewriting the whole rota.'
 },
 bells: {
  voices: 'I can tell you when the bell was repaired. I cannot tell you what that woman heard. The difficulty used to embarrass me; now I leave both dates where they can be read.',
  letter: 'At the reading, a pause lasted longer than anyone had rehearsed. For once I did not reach for a bell to give it a proper ending.',
  out: 'You have the little bell out. It is allowed to announce tea. That is honest work for a bell.',
  packed: 'The little bell can remain silent in its box. Silence is not evidence that its owner has forgotten anything.',
  on: 'Your witness practice is active. Keep the maintenance dates beside the recollections.',
  off: 'The witness practice is paused. Please keep the different accounts intact while you reconsider it.'
 },
 west: {
  cooperative: 'Put our order beside yours, and the sums look less lonely. I still check them. A cooperative can make an arithmetic mistake as readily as a shopkeeper.',
  table: 'The later portion was the first change to the meal hour. I was fond of the original plan. Fortunately nobody had to eat my fondness for supper.',
  out: 'The quilt is out. Those cloths were not chosen to match your walls; I am glad they need not apologize for it.',
  packed: 'Keep the quilt folded until someone is cold. A useful gift can wait without becoming an insult.',
  on: 'Your shared-meal practice is active. Put the cost where the people eating can check it.',
  off: 'The shared-meal practice is paused. Tell people before they count on the next portion.'
 },
 eden: {
  ledger: 'An error on the second page. If it had been my mistake alone we might still be talking about my character. Two signatures made it possible to talk about the measurement.',
  garden: 'Beans. The neighbor wanted beans while we were discussing what the garden ought to mean. I am trying to remember to ask about vegetables sooner.',
  out: 'You have put out the rose bench. A bench may hold two people without settling which one was the better child.',
  packed: 'No hurry with the bench. I have learned to distinguish a place to sit from a family verdict.',
  on: 'You have kept inherited labels out of the guest practice. Read the new entries as carefully as the old ones.',
  off: 'That practice is paused. A family description can linger in a record long after anyone remembers who supplied it.'
 },
 ranch: {
  trial: 'Amos tested the door. I read the notice period twice. I had imagined we would sign in one grand movement; instead we each had a question, and Ruth answered the sums.',
  savings: 'I still picture one balance when I think of the house. Amos has not withdrawn his part. Knowing he could is something I am learning to leave alone.',
  out: 'The rabbit fits there. Amos made a small thing; I was the one forever trying to make it carry a whole house.',
  packed: 'Leave the rabbit packed if the desk is busy. I can tell Amos it arrived safely without telling him you built a shrine.',
  on: 'Your companion-needs practice is active. Ask both people, even when one answers faster.',
  off: 'The companion practice is paused. Two people coming through one door can still need different things.'
 },
 harbor: {
  ask: 'Next week was an answer. I am fond of those neighbors, and I am also fond of finishing a sample label before somebody hands me a plate.',
  shift: 'Bread and fish were enough. The labels stayed on the samples. I wish more parties left the important small pieces of paper where they belong.',
  out: 'You have the aquarium out. Its ordinary care comes first; the story of the gift will not look after it.',
  packed: 'Keep the aquarium uninstalled until you are ready to look after it. An empty case is preferable to a hurried arrangement.',
  on: 'Your dinner practice is active. A generous donor may still have to wait for a chair.',
  off: 'The dinner practice is paused. I hope nobody is pricing the company by the size of the contribution.'
 },
 estate: {
  credits: 'Lucia has a name on the page now. Someone may skip the page. That disappoints me less than discovering we had made her invisible before anyone could choose to read it.',
  agreement: 'One worker wanted no publicity. Her fee stayed in the account. The owner found that awkward to narrate, which seems an excellent reason to keep the pay book.',
  out: 'The green lamp is out. Be patient with its switch. I am afraid its most dramatic effect is sometimes a second attempt.',
  packed: 'You can leave the lamp boxed. I did not give you an obligation to stage a beautiful evening.',
  on: 'Your credit practice is active. A voluntary gathering is a good place to try reading the names normally.',
  off: 'The credit practice is paused. Keep the wage records even on an evening without an audience.'
 },
 motor: {
  private: 'No confirmation went out. I cannot give you a satisfying account of what the guest felt afterward. The night desk ought to be able to finish a shift without possessing that account.',
  consent: 'She read the letter alone. Whether another envelope comes back is hers to decide. I have stopped treating an unanswered telephone as a problem the desk must solve.',
  out: 'You have the radio out. The marked station got me through some very long hours; it never needed to know who was sleeping upstairs.',
  packed: 'Let the radio stay packed until you want it. A quiet desk is familiar company too.',
  on: 'Your correspondence practice is active. A persuasive caller still needs the guest’s permission.',
  off: 'The correspondence practice is paused. Please keep the address out of casual answers while you decide what replaces it.'
 },
 desert: {
  forward: 'The envelope has instructions now. I still look up when the shop door opens. I need not turn every person standing there into an answer.',
  edition: 'A reader asked why the introduction stopped where it did. For once I could say I did not know without following it with a theory about the missing man.',
  out: 'The lantern is out. It used to light a working table. You may put a perfectly unremarkable book beside it.',
  packed: 'Leave the lantern wrapped. I would rather hear about what you are reading than where you have exhibited my table light.',
  on: 'Your forwarding practice is active. Keep a route for a letter without promising its arrival.',
  off: 'The forwarding practice is paused. Make sure an envelope does not lose its instructions along with the service.'
 },
 concrete: {
  access: 'The hinge is repaired. There is still a space for what we have not tested. I prefer that space to the word restored, which makes a very large claim for a small repair.',
  handover: 'The driver signed for the vehicle. The passenger answered for access. Two answers made a less handsome handover sheet and a more useful one.',
  out: 'The clock is out. We used it for shifts. You can admire its face, but I would not ask it to tell you how a person is doing.',
  packed: 'Keep the clock padded until you have a place for it. There is no inspection deadline attached to the gift.',
  on: 'Your access-record practice is active. Leave a line for an untested requirement.',
  off: 'The access practice is paused. Do not let a polished description take the place of the passenger’s answer.'
 },
 openroad: {
  part: 'Mina left with the key. I had an evening to myself and found that freedom also meant paying for it. We parted kindly; I was still awkward at the platform.',
  return: 'I carried the bag back. I was thinking about the concert, of course. Keeping an agreement has not cured me of wondering what is happening somewhere else.',
  out: 'You have the jukebox out. I would like a song, though I can sit through a cup of coffee without choosing one.',
  packed: 'The jukebox can stay boxed. We need not make a performance out of every time I come through town.',
  on: 'Your travel practice is active. Put the key and the departure time in the plan before the encore.',
  off: 'The travel practice is paused. Someone still has to get home with the key.'
 },
 university: {
  hour: 'Someone brought nothing to the reading hour. I nearly fetched a spare page before remembering that nothing was permitted. Years at a desk teach some remarkably persistent reflexes.',
  archive: 'The missing private note leaves a jump between drafts. I can explain the jump without reproducing the note. An archive should be able to bear that much incompleteness.',
  out: 'You have put out the plain desk. I hope its first reader makes no announcement about using it.',
  packed: 'Keep the desk in storage until there is room. Serious reading has survived on less distinguished tables.',
  on: 'Your reading practice is active. An hour can finish without producing a candidate for anything.',
  off: 'The reading practice is paused. The books can still be company while you find a workable hour.'
 },
 wilderness: {
  limits: 'The buyer was displeased. I wrote that down beside the estimate I withdrew. It is tempting to make an honest correction sound like a triumph; it cost somebody time.',
  survey: 'I read the stop condition again. It is a small line next to the proposed total. On a long walk, small lines can become the only ones worth carrying.',
  out: 'You have the empty flask out. Leave it empty rather than naming a source we never found.',
  packed: 'The flask can remain packed. An empty vessel does not become a supply because we have carried it far.',
  on: 'Your supply-limits practice is active. Count what is here before you describe what can be offered.',
  off: 'The limits practice is paused. Please do not let the old estimate become a promise again.'
 },
 milltown: {
  learn: 'Jonah came once and declined the next invitation. The session still had work to do. We paid for learning, made mistakes, and had nobody to whom we could give all our words.',
  decenter: 'It is clumsy, addressing one another. I keep turning toward the chair out of habit. Then somebody answers from elsewhere, sometimes with a question I would rather not hear.',
  out: 'The writing table is out. Leave several places around it; its point was never to make one listener easier to find.',
  packed: 'You can leave the table packed. A conversation can begin with two people carrying their own paper.',
  on: 'Your quiet-guest practice is active. An unanswered sentence need not be sent back to Jonah.',
  off: 'The quiet-guest practice is paused. Please keep asking before assuming someone wants to listen.'
 },
 paris: {
  return: 'The property went back. My explanation waited. I had thought the two belonged in one envelope because I wanted them received together.',
  witness: 'The amount and the key were checked. The witness did not sign for my version of our life. I am learning how little a receipt can say, and how useful that little is.',
  out: 'You have the blue desk out. I checked beneath the drawer before it left. What remained there was mine to take away.',
  packed: 'The desk may stay boxed. I did not send you the private page, and you need not invent one to accompany it.',
  on: 'Your signature practice is active. Let the person concerned supply the answer, even when somebody else has a better speech.',
  off: 'The signature practice is paused. A fluent account is still only one person’s account.'
 },
 country: {
  ordinary: 'We both have keys. I like being able to say that without an introduction about courage. There are things to carry in from the garden.',
  chosen: 'The permission line is blank. The work and mail arrangements are not. I am grateful we did not have to lend our whole life to obtain those small practical answers.',
  out: 'You have the matching chairs out. You can move either one to follow the sun; neither is the important chair.',
  packed: 'The chairs can wait in storage. Our garden needed a bench, and a gift need not become a public announcement.',
  on: 'Your booking practice is active. Two adults can ask for a room without applying to be an example.',
  off: 'The booking practice is paused. Please do not add a relationship essay to the form.'
 },
 manor: {
  record: 'My name is in the account because I carried out the refusal. I used to think an accurate record would be disloyal. That was a convenient definition of loyalty for the people giving orders.',
  account: 'A contact and a record of disputed instructions. It is less graceful than saying we will know better next time. I would have liked something less graceful to use.',
  out: 'The gloves are displayed. Please keep the refusal beside them; clean linen is a very effective distraction.',
  packed: 'Leave the gloves boxed if you have no space for their account. They can wait without being polished into an alibi.',
  on: 'Your staff-questioning practice is active. Someone must be reachable when an instruction is disputed.',
  off: 'The staff practice is paused. I hope a junior worker will not have to discover that only when an order troubles them.'
 },
 sanatorium: {
  time: 'That hour looked empty on the chart because nothing had been booked into it. I was there all along. I find I still have to remind people, quite politely, that resting takes time.',
  invitation: 'I can decline today without declining every future afternoon. It is a small distinction, but it makes tomorrow feel rather less crowded.',
  out: 'You have put out the reclining chair. Let whoever uses it decide whether they want company.',
  packed: 'Keep the chair stored until it is useful. I chose a smaller one; I did not send you a certificate of recovery.',
  on: 'Your visiting-hours practice is active. Please ask about today, rather than treating yesterday’s answer as a permanent invitation.',
  off: 'The visiting-hours practice is paused. Rest does not become spare time while the chart is being revised.'
 },
 venice: {
  visible: 'The dated paper stays beside the welcome. I worried it would spoil the view. People can look at a canal and read an inconvenient notice in the same afternoon.',
  choice: 'Some changed their plans. I carried the remaining notices after dark. Lost income is real, but so is the journey a guest would otherwise have made without knowing.',
  out: 'The notice case is out. Leave the clips accessible; a date ought to be easy to replace and easy to check.',
  packed: 'You need not unpack the case for me. A clear paper on an ordinary board can do its work.',
  on: 'Your notice practice is active. Put the date where a guest can see it before setting out.',
  off: 'The notice practice is paused. Please keep the current changes visible while you arrange another way.'
 },
 island: {
  crossing: 'The lighthouse was smaller from its steps. I made one mark afterward. That was all the painting would take, whatever the afternoon might have been expected to settle.',
  perspectives: 'We kept the three accounts. The boat date went on another page. I like that we can change a date now without appearing to change somebody’s childhood.',
  out: 'You have the unfinished painting out. I hope the uncertain edge around the blue can remain uncertain here.',
  packed: 'The painting may stay wrapped. An unfinished thing does not need continuous watching to remain unfinished.',
  on: 'Your several-accounts practice is active. Give each recollection its speaker before looking for a common caption.',
  off: 'The memory practice is paused. Keep the names with the accounts, even if the wall is empty.'
 },
 caribbean: {
  purchase: 'Species, weight, date, price. I can discuss those. A buyer who needs a legend with the fish asks for something I do not always have to sell.',
  work: 'A signed repair payment. I accepted it. It was not a catch, and I was tired enough to be glad of money for work I had actually done.',
  out: 'The rope is out. Keep the different-colored replacement visible; that section has a job, even if it interrupts the pattern.',
  packed: 'Leave the rope coiled until you need it. It will not forget its use in a cupboard.',
  on: 'Your journey practice is active. Ask about the work before asking how much came home.',
  off: 'The journey practice is paused. A small haul still takes someone a day.'
 },
 festival: {
  exit: 'A clear staircase is hardly a grand gift to a festival. Yet I have begun noticing how often a friendly question can stand in somebody’s way on it.',
  earlier: 'An earlier set, with the late one still to come. I like an arrangement that lets people arrive at different hours without making either group the reason for a speech.',
  out: 'The café guitar is out. Someone can play a short tune. Nobody has to stay for the last song on my account.',
  packed: 'Keep the guitar packed if the room needs quiet. Music ought to survive being declined for one evening.',
  on: 'Your celebration practice is active. Make the way back to the rooms as legible as the way to the music.',
  off: 'The celebration practice is paused. An early departure still needs no investigation.'
 },
 manhattan: {
  map: 'I took the map. You stayed where you were. I appreciated that more than I could have explained while I was trying to work out which way to turn.',
  meeting: 'I was late, and I sent word. Coffee was a relief. I had spent part of the journey composing an account of myself, in case being late required one.',
  out: 'You have the mittens out. The other pair fits me better. That is the entire magnificent story of the exchange.',
  packed: 'Leave the mittens packed until the weather calls for them. I have the pair that fits.',
  on: 'Your optional-company practice is active. A map can be a complete answer to a request for directions.',
  off: 'The company practice is paused. Please leave room for someone to change a meeting without explaining their life.'
 },
 newfoundland: {
  correction: 'The correction does not have a hero at its center. I still catch myself looking for a more arresting opening. Then I check whether the worker’s name and pay are where they belong.',
  account: 'The checking procedure is dull. It is also something a younger reporter can use when an advertiser is waiting outside the office. Dull things sometimes need excellent typesetting.',
  out: 'The little press is out. Keep a correction readable beside the account it changes; a fresh page is too easy to admire.',
  packed: 'Leave the press packed until you have room to use it. The corrected page is worth keeping even without a handsome machine.',
  on: 'Your correction practice is active. Date the alteration rather than silently improving yesterday.',
  off: 'The correction practice is paused. Keep the evidence index with the old page in the meantime.'
 },
 wyoming: {
  mailbox: 'I checked the second key. It felt an ungrateful question when somebody had just offered help. I am glad I asked it anyway.',
  handover: 'A name, a method, a date. No box for the employer. I keep looking at that small omission, because it leaves a road open that used to run through somebody else’s office.',
  out: 'The letterbox is out. Its use is enough of a label. It does not need a picture of us beside the slot.',
  packed: 'Keep the letterbox stored until there is a proper use for it. Please keep any keys with their instructions.',
  on: 'Your private-booking practice is active. An ordinary room can matter without being advertised as an extraordinary favor.',
  off: 'The private-booking practice is paused. I would like to know the arrangements before handing over a letter.'
 },
 ashenroad: {
  supplies: 'Five sacks are still five. A better question did not fill another one. It did let somebody tell us the waiting time was wrong before we called the plan fair.',
  meal: 'Something warm was the first request. I was ready for a longer explanation. Then I had to put down the register and see what could actually go in the pot.',
  out: 'The stove is out. Count the fuel as carefully as the food; the name ember does not keep it burning.',
  packed: 'Let the stove stay packed until there is fuel and a purpose for it. An empty promise can be very portable.',
  on: 'Your bounded-food practice is active. Announce a pause before someone has waited through it.',
  off: 'The food practice is paused. Please make that visible to people counting on the next meal.'
 },
 prague: {
  redact: 'The alteration has a label. I had wanted the picture to look whole; its subject wanted something rather more important than a smooth surface.',
  sealed: 'The original remains restricted. The organizer’s disappointment is recorded too. I can acknowledge that disappointment without handing it the key.',
  out: 'The photograph and letter are out. A sealed letter stays sealed when it becomes part of a display.',
  packed: 'Keep the photograph packed if its viewing conditions cannot be kept. The letter does not need opening to justify its place beside it.',
  on: 'Your image-permission practice is active. Ask about this use, rather than borrowing permission from a different occasion.',
  off: 'The image practice is paused. Please keep the subject’s request attached to the negative.'
 },
 lisbon: {
  fragments: 'I signed the pages. I did not sign an agreement that the next one would confirm the last. It is pleasant to hold a booklet that does not pretend to have solved its writer.',
  reading: 'The hour ended without a concluding speech. I was grateful, then vaguely disappointed. Apparently I can object to a conclusion and still wait for one.',
  out: 'The loose-page desk is out. Please do not arrange the papers into a staircase toward the happiest sentence.',
  packed: 'The desk may stay stored. My pages were not less disorderly when they occupied a smaller table.',
  on: 'Your unfinished-memories practice is active. A reader may stop at an unhappy page.',
  off: 'The memory practice is paused. There is no need to supply a better ending while it waits.'
 },
 suffolk: {
  traces: 'The maintenance log belongs beside the older account. I used to walk past the person mending the path on my way to something I considered historical.',
  open: 'The map grew longer when we added the source index. Some connections remained uncertain. I signed as compiler; it is a smaller title and fits the work better.',
  out: 'The flint and thread are out. Keep their references close; a pleasing arrangement can make an unsupported connection seem very old.',
  packed: 'Leave the case stored until its references can travel with it. Loose thread is remarkably good at looking like a conclusion.',
  on: 'Your provenance practice is active. Remember the person maintaining the path you are inviting people to walk.',
  off: 'The provenance practice is paused. Keep the uncertain connections marked while you decide where the signs belong.'
 }
};

export function returningVoice(state, regionId) {
 const region=regionById[regionId],progress=state?.literary?.progress?.[regionId];
 const voice=voices[regionId];
 if(!region||!voice||progress?.stage!=='complete'||!voice[progress.choice])return '';
 // Regional scenery contains a fixed example of the souvenir: it is not home.
 // Railway's ordinary chair type also exists before its journey; only a chair
 // carrying the journey's saved memory is attributable to Ben's gift.
 const placements=Object.entries(state.layouts||{}).filter(([place])=>
  ['lobby','dining','library','kitchen'].includes(place)||/^room\d+$/.test(place)
 ).flatMap(([place,objects])=>(objects||[]).filter(object=>
  object.type===region.furnitureId && (regionId!=='railway'||
   typeof object.memory==='string'&&object.memory.includes(literaryStories.railway.title))
 ).map(object=>({place,object})));
 const publicPlacement=placements.find(p=>!/^room\d+$/.test(p.place));
 const privatePlacement=placements.find(p=>/^room\d+$/.test(p.place));
 let objectReply=publicPlacement?voice.out:voice.packed;
 // Do not claim the returning visitor has inspected somebody else's bedroom.
 if(!publicPlacement&&privatePlacement){
  const room=state.rooms?.find(r=>'room'+r.id===privatePlacement.place);
  objectReply=`I understand the ${regionId==='railway'?'cedar chair':(region.souvenir||'mountain photograph').toLowerCase()} has a place in ${room?`Room ${room.number}`:'a guest room'}. Please leave it there; you need not bring it down for my visit.`;
 }
 const practice=state.literary?.policies?.[regionId]?.enabled===true?voice.on:voice.off;
 return [voice[progress.choice],objectReply,practice].join('\n\n');
}
