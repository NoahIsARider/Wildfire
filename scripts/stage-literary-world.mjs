import {readFile,writeFile} from 'node:fs/promises';
const audit=JSON.parse(await readFile('review/audits/literary-cast-and-props.json','utf8'));
// Original dialogue for people actually present in the existing chapters.
// Role labels remain role labels; production aliases are never made canonical.
const voices={
 lit_railway_may:'Ben has the company map. Mine has the kitchen gardens and the path my grandmother used when the gate was shut. Put them beside each other; neither one will do the whole job.',
 lit_vienna_daughter:'I carried the curtains from the station. That does not mean I can promise you my mother’s afternoon. Ask her while she is here, before the parcel becomes an agreement.',
 lit_vienna_waiting_neighbor:'There is nowhere warm to wait for the bus. I can buy a coffee, but I cannot buy every empty chair for the whole winter.',
 lit_vienna_rehearsal_neighbor:'We need the back room on Thursdays. I brought the dates, and the names of the people who will put the chairs back. That part belongs in the arrangement too.',
 lit_vienna_inquiries_neighbor:'People stop me outside to ask when she will open. I can keep the notice up to date. I cannot answer for hours she has never offered.',
 lit_maine_boatman:'We waited for the inspection window. That dark line on the step is worth noticing; it tells you something quite different from the brochure. Keep what we checked separate from the story people hoped to find.',
 lit_writers_iris:'That is my shift in her notebook, down to the broken handle on the laundry cart. I told it to someone over lunch. I did not know I was supplying a scene.',
 lit_cider_owner:'I have made exceptions before. People remember them as generosity. They remember less clearly whose rule made an exception necessary.',
 lit_west_tin_washer:'Leave the tins here. If you want to help, dry them before they go on the shelf. We can talk while we work; the kitchen still has to open tomorrow.',
 lit_west_map_worker:'The red pins are jobs, not beds. Someone can find work at dawn and still have nowhere to sleep tonight. I keep the two lists on different sheets.',
 lit_west_photographer:'I thought a photograph would help the appeal. Now I have a camera in my hand and no one has said they want to be in it. I can put it away.',
 lit_eden_brother:'People tell the story as though I have never wanted anything for myself. It is a comfortable story for them. There are things I have not known how to ask for.',
 lit_ranch_amos:'A kitchen we can both use, and a door I can shut. I have thought about those two things more than the view. Let us look at the rent before we call it ours.',
 lit_ranch_ruth:'I can show you which payments are fixed and which rise in winter. I cannot make the missing money appear. Bring your figures; we will leave room for a bad week.',
 lit_harbor_organizer:'I asked everyone to bring supper before I asked whether she wanted company. There is fish on the way now. I had better speak to her before I set another place.',
 lit_harbor_fish_neighbor:'I brought enough for six because that was the message. If she wants an ordinary evening, I can take some home. The fish is not a reason she has to stay.',
 lit_estate_lucia:'The stage is nearly finished. Put my name beside the work, if you like. Leave the story about how we met out of his introduction; he has never asked me about it.',
 lit_estate_owner:'I have rehearsed the welcome until it sounds like the beginning I wanted. The trouble is that other people were there before the beginning. They may remember it differently.',
 lit_motor_guest:'I read the envelope alone. I can decide about a reply later. For now I only want to ask about the room I have already paid for; please leave the letter out of that conversation.',
 lit_concrete_driver:'I called it restored when it ran again. The passenger asked how they were supposed to get in. I had checked the engine twice and never checked that.',
 lit_concrete_passenger:'Show me the step and the handhold. I will tell you whether they work for me. A good intention cannot lift me through a doorway.',
 lit_openroad_mina:'My return ticket is in this pocket. I made another promise before this evening happened, and I want to keep it. We can enjoy the set without pretending I will stay.',
 lit_openroad_diner_owner:'I need an answer about the amplifier before tomorrow’s shift. If you cannot repair it, say so tonight. I can make another arrangement; I cannot plan around perhaps.',
 lit_university_visitor:'I wanted the box to contain something nobody else had seen. There are timetables and marked pages in it instead. I am trying to notice how quickly I called those disappointing.',
 lit_milltown_jonah:'Write the question where I can see it. Then give me time to answer. I came to ask about my appointment, not to become the explanation for everyone else’s afternoon.',
 lit_milltown_organizer:'People keep asking where he is, as though the room cannot begin without him. I have been asking too. I ought to find out whether he wanted to come at all.',
 lit_paris_witness:'We checked the key and the deposit. That is what my signature covers. If either of you wants someone to hear the rest, please ask again; it is a different request.',
 lit_country_partner:'Put my name on the tenancy as well. I do not need the visitor’s booklet to tell me what we mean to each other. I need to know I can come home through this door.',
 lit_country_visitor:'I wanted people to know they were welcome. I made that into a photograph before asking whether they wanted to be seen. I can support a place without putting its residents on display.',
 lit_sanatorium_visitor:'Dusk is enough. I brought something to read, but we do not have to read it. If the visit is too much today, I can take the book home again.',
 lit_caribbean_young_man:'I made the return sound like a victory when I told it. The old man asked me about the rope he still needed. I had left the rope out of my version.',
 lit_festival_upstairs_guest:'I can help stack these chairs. Tonight I may listen for a while, then go upstairs. Please let that be a whole answer even if my friends want another song.',
 lit_festival_musician:'If you want to arrange a set, talk to me before I carry the instruments over. I need a time, including a time to finish. I cannot turn an argument halfway through a song into a useful rehearsal.',
 lit_festival_friend:'I kept saying he would enjoy it once he came down. He had already answered me. I can leave a chair free without going upstairs to fetch him.',
 lit_manhattan_guard:'The collection moved. I can write down the present address for you. People sometimes stay at the old doorway after I tell them, as though an address were the part they had lost.',
 lit_newfoundland_editor:'A correction will sit beside an advertisement we need next month. That is a fact about our accounts. It is not a fact about who carried the rope.',
 lit_ashenroad_volunteer:'When I am tired I ask the same question again, louder. It makes the queue longer, not the answer clearer. Tell me how many meals we have left.',
 lit_ashenroad_fluent_traveler:'I have told this so often that I know where people begin to listen. The person behind me is still finding the words. Please do not move my plate ahead of theirs because I can finish a sentence.',
 lit_ashenroad_halting_traveler:'Something warm, please. I can come back for the rest of the questions. I cannot put the days in order just now.',
 lit_lisbon_landlord:'I thought a little booklet might bring readers into the house. The ledger pages do not lead toward the ending I expected. Perhaps that is my expectation, not a page that is missing.'
};
const supporting=audit.routes.flatMap(r=>r.participants.filter(p=>p.requiredForCurrentStory).map((p,i)=>{
 if(!voices[p.id])throw new Error('Missing individual voice '+p.id);
 const gates={lit_motor_guest:{choice:'consent',sceneConsent:'guestConversation'},lit_paris_witness:{choice:'witness'},lit_sanatorium_visitor:{afterWork:true,acceptedVisit:true,quietMinutes:60},lit_maine_boatman:{afterWork:true}};
 const choiceQuotes=p.id==='lit_festival_musician'?{
  earlier:'We agreed on an earlier set as well as the late one. Put both hours on the board. People can choose which to attend; I need to know when to bring the instruments.',
  exit:'The late set can go ahead with the route upstairs clear. Please leave the stairway out of the audience; somebody walking through it is not asking to join in.'
 }:undefined;
 return {id:p.id,name:p.displayName,role:p.role,place:r.id,route:r.id,supporting:true,x:15+(i%3)*2.5,y:11+Math.floor(i/3)*2.3,quote:voices[p.id],...(choiceQuotes?{choiceQuotes}:{}),preference:p.role,story:`${p.role}. Appears in “${r.title}” alongside ${r.host.name}; an independent participant, not an alias for the host.`,appearance:p.wardrobe,presence:gates[p.id]||{},presenceEvidence:p.presenceEvidence};
}));
const props=audit.routes.flatMap(r=>r.evidenceProps.map(p=>({id:p.id,route:r.id,index:p.evidenceIndex,name:p.name,group:'evidence',sprite:r.id+'-'+p.evidenceIndex,w:1.35,h:1.15,depth:.45})));
const module='// Original scene dialogue and exact evidence-index mapping. Generated by scripts/stage-literary-world.mjs.\n';
await writeFile('src/region-voices.mjs',module+'export const supportingCast='+JSON.stringify(supporting,null,2)+';\nexport const routeEvidenceProps='+JSON.stringify(props,null,2)+';\n'+
`export function supportingPresent(state,person){
 if(person.place!==state.place)return false;
 const p=state.literary?.progress?.[person.route],gate=person.presence||{};
 if(gate.choice&&p?.choice!==gate.choice)return false;
 if(gate.afterWork&&!p?.work)return false;
 if(gate.afterChoice&&!p?.choice)return false;
 if(gate.sceneConsent&&p?.sceneConsent?.[gate.sceneConsent]!==true)return false;
 if(gate.sceneConsent&&(p.sceneConsent.day!==state.day||!Number.isFinite(p.sceneConsent.untilMinute)||state.minutes>=p.sceneConsent.untilMinute))return false;
 if(gate.acceptedVisit){
  const visit=p?.visit;
  if(!visit||visit.accepted!==true||visit.day!==state.day)return false;
  if(!Number.isFinite(visit.startMinute)||!Number.isFinite(visit.endMinute)||visit.endMinute<=visit.startMinute)return false;
  if(state.minutes<visit.startMinute||state.minutes>=visit.endMinute)return false;
  // The agreed short dusk visit is not the whole evening's availability.
  if(visit.startMinute<1080||visit.endMinute>1170||visit.endMinute-visit.startMinute>30)return false;
  const completed=p?.workCompleted;
  if(!Number.isInteger(completed?.day)||!Number.isFinite(completed?.minute))return false;
  if(state.day*1440+state.minutes-(completed.day*1440+completed.minute)<gate.quietMinutes)return false;
 }
 if(gate.afterMinute&&state.minutes<gate.afterMinute)return false;
 if(gate.beforeMinute&&state.minutes>=gate.beforeMinute)return false;
 return true;
}
export function supportingQuote(state,person){
 const choice=state.literary?.progress?.[person.route]?.choice;
 return person.choiceQuotes?.[choice]||person.quote;
}\n`);
console.log(`Staged ${supporting.length} individually voiced participants and ${props.length} physical evidence definitions. Runtime integration and independent review remain required.`);
