// Each arrival follows the corresponding decision in the original tale.
// Both arrivals in a pair converge on a new, independent decision.
export const returns = {
 odyssey: {
  title: 'A Minute of Dead Air', place: 'garden',
  task: 'Find Nell in the garden with the last reel of tape.',
  arrival: [
   'Nell has brought the child who heard the lorry. His father drives the milk route. Together they have been trying to identify the gear change on the hill. Tonight the surveyors collect their instrument. On the last reel, between the last two flashes of green, there is a minute left. The boy has a splendid idea. “Let’s send something back.” Nell turns the empty microphone socket towards you. All it can do is listen.',
   'The owl watcher turns out to be a bus conductor with a very good ear for brakes. He has come to retrieve his pencil. Nell has come to watch the surveyors take their instrument away. A minute of tape remains on the reel. “You could record the thing itself,” the conductor says. There is a little motor in the box, a soft, continuous note that everyone has spent weeks learning to disregard.'
  ],
  options: [
   {label:'Have everyone walk away slowly', result:'Nell starts the reel. You set off in single file through the wet grass. At the wall you feel a little ridiculous and turn to laugh. Exactly then, alone on its post, the receiver takes down the diminishing record of your party leaving the earth.',after:'Keeper,\n\nAt the college we played our minute to a roomful of students. One young man had the footsteps going the other way. He thought a very large company was approaching from a great distance.\n\nI said he could settle it by looking at the direction the tape was running. He came up afterwards to say he had preferred them coming. So had I.\n\nNell'},
   {label:'Listen beside the motor',result:'With an ear against the box you hear two notes, beating slowly against each other. One is the motor. The other stops when Nell holds the gate still. You spend what remains of the minute swinging the gate out of tune and back again.',after:'Keeper,\n\nAn engineer has written to ask for the frequency of your garden gate. I sent him the width of the gate, the direction of the wind and the name of a good carpenter.\n\nHe telephoned this morning. His grandfather made it. He could tell by the hinge.\n\nNell'}
  ]
 },
 life: {
  title:'The Other Side of the Table',place:'kitchen',
  task:'Join Ada at the kitchen sink before the kettle boils.',
  arrival:[
   'Ada stands at the sink turning a pear in her hand. Her daughter sent a drawing of the window catch, with a little arrow to show which way the thumb must go. Tomorrow a ship will carry the first of the daughter’s boxes home. She herself will come much later. In the box is a kitchen table too wide for Ada’s door. Ada has brought a folding rule. “She’ll ask where we were standing when we decided what to do with it.”',
   'Ada shows you a letter in which her daughter has drawn the station platform as seen from the porter’s end. The two women occupy a very small part of it. On the back is a plan of a kitchen table, coming home by sea ahead of its owner. It is wider than Ada’s door. Her daughter offers its use to the hotel until she returns. Ada measures the space between the sink and the stove for the third time.'
  ],
  options:[
   {label:'Try taking the legs off',result:'Under a kitchen chair you find an example of the joint in the drawing. Ada kneels beside you. The trick is to turn the little wedge sideways. She sketches your hands in the space her daughter has left beneath the measurements. By the time she finishes, the kettle has boiled twice.',after:'Dear Keeper,\n\nI rang her to tell her how we would get the table into my house. “I know,” she said. “Whose hands are those?”\n\nFor ten minutes I described the person you are when you are looking for something under a chair. It was quite the longest conversation we have had in months.\n\nAda'},
   {label:'Measure a place here for the table',result:'You mark the four feet with teaspoons. Ada sits at the invisible table and asks for the salt. You pass it across. There is a small shock when the salt begins to fall, and then you both have it, one hand under the other.',after:'Dear Keeper,\n\nShe agrees to lend you the table. She asks that you keep the little burn at the far end. She made it with an iron the morning she left.\n\nYou will be standing there reading this, wondering which end is the far end. I shall be thinking of you from the other one.\n\nAda'}
  ]
 },
 stoner:{
  title:'A Penny Out',place:'dining',
  task:'Take a chair beside Edwin in the dining room.',
  arrival:[
   'Under the new lights at the bakery, Edwin discovered an error in the first exercise he ever set. The answer printed on the last page is a penny too high. He has laid twenty-six years of exercise books along your dining table. Every student who got it right carries the same red stroke beside the sum. He points to one particularly emphatic stroke. “I remember being angry with this fellow.”',
   'The students renting the bakery have sent over a box left under the stairs. Edwin opens it on the table where he taught his six Wednesdays. Inside are copies of the old bookkeeping primer. On the last page somebody has written, in a surprisingly gentle hand, Sir, please add it again. Edwin has. The printed answer to the first exercise is a penny too high. For twenty-six years he has marked the right answer wrong.'
  ],
  options:[
   {label:'Sit the exercise yourself',result:'He lends you a pencil and watches. You lose the penny, find it, then lose it again under carriage. Edwin draws up a chair. In the next half-hour he learns exactly where the author went wrong. His soup acquires a skin thick enough to write on.',after:'Dear Keeper,\n\nI put your three attempts on the board, leaving out your name and the stains from my soup. Someone asked why we charge carriage on goods collected at the door.\n\nThat question has been waiting in a book all my working life. I missed my bus. There was another at nine.\n\nEdwin'},
   {label:'Set a place for the former students',result:'Edwin writes an open invitation to anyone who took the course. Subject of reunion, he writes, and pauses. You pass him the salt, as if that were what he had been waiting for. “Correction of an error by the instructor,” he finishes. The first envelope goes to himself.',after:'Keeper,\n\nFour came. One brought his exercise book. The red stroke had faded almost to the colour of the paper. His pencil was sharp and black.\n\nI was halfway through my apology when he asked me to explain compound interest again. I taught it badly the first time. We had a good hour at it.\n\nEdwin'}
  ]
 },
 mountain:{
  title:'The Hour Between Buses',place:'lobby',
  task:'Meet Miriam below the clock at the front desk.',
  arrival:[
   'Miriam comes in with her cousin’s shopping bag. The office has offered her mornings, starting whenever she writes back. On the journey over she counted the windows in which people were already at work. Now the bus home has been delayed an hour. The clerk sets a brass bell beside her chair. Miriam puts it back on the counter. “I came in to see what an hour here would feel like if it belonged entirely to me.”',
   'Miriam has brought the unreliable kettle from her lodgings to the repair shop. A handwritten notice says the man will be back in an hour. She comes into the lobby and looks up the stairs she used to miss. The clock strikes once, inaccurately. “I have an hour to waste,” she says. “Everybody at the new place is terribly good at finding uses for my time.”'
  ],
  options:[
   {label:'Offer a game of cards',result:'Miriam invents a patience for two in which either may move the other’s cards. It proves impossible to finish. At the sound of a bus she looks up, lays a red queen across two black jacks and declares herself the winner by a considerable margin.',after:'Keeper,\n\nI tried to teach my cousin our game. She wanted to know the object. I could remember only the rule about the queen, which I believe I made up towards the end.\n\nWe have agreed to meet on Thursday to work the thing out. I find I am looking forward to Thursday.\n\nMiriam'},
   {label:'Leave the window seat free',result:'You move the newspapers, then go back to sorting keys. In the glass you can see Miriam following a patch of sunlight as it climbs the stairs. Once she takes off her watch to let the light pass through the strap. At the door she asks whether the window has always faced west.',after:'Keeper,\n\nI had forgotten that the lobby window has a flaw in it. There is a place where every person coming up the drive becomes very tall for an instant and then quite ordinary again.\n\nI watched twelve people arrive. I should like to sit there when I arrive myself.\n\nMiriam'}
  ]
 },
 androids:{
  title:'The Cost of a Wag',place:'kitchen',
  task:'Meet Ivo at the kitchen scales.',
  arrival:[
   'Ivo has weighed the mechanical dog’s tail on your kitchen scales. Its little motor draws more current than both wheels together. On his mother’s pension, a substantial part of the weekly battery money went into wagging. Ivo has brought a lighter tail made of tin. He taps it against Sorrow’s empty bowl. Sorrow comes at once. “Now there’s a sound I know how to make.”',
   'The technician has sent Ivo a commission, his first since the sale. She wants a cheaper tail motor for the next mechanical dog she builds. The old design used more current wagging than travelling. Ivo has made a tin model, which he balances on the kitchen scales. Sorrow mistakes the clink of metal for a spoon against his bowl. “I could save a family a good deal of battery money,” Ivo says.'
  ],
  options:[
   {label:'Try a spring wound by the wheels',result:'A length of clock spring transfers the work of crossing a room into three excellent wags. On the fourth attempt the model stops halfway across the kitchen. Sorrow noses it the remaining distance. Ivo enters the assistance in his figures.',after:'Keeper,\n\nThere is a difficulty with the spring. A dog that stays by a chair all afternoon has nothing left to give when the person in the chair wakes up.\n\nI have put a small winding key on the back. You turn it with the same movement you would use to scratch behind an ear. I find myself doing this in passing.\n\nIvo'},
   {label:'Give the owner a separate switch',result:'Ivo wires a switch into the model. You press it. The tail gives a single extravagant sweep and sends the measuring spoons to the floor. You both reach to press it again. Ivo has the grace to leave the second turn to you.',after:'Dear Keeper,\n\nThe woman trying the switch has fixed it just inside her front door. Each evening she reaches round the jamb before going in. She likes to be welcomed home.\n\nI asked whether it mattered that she did it herself. She asked who I thought bought the flowers on her table.\n\nIvo'}
  ]
 },
 solitude:{
  title:'Five Aprons in a Wind',place:'garden',
  task:'Walk out to Celia at the garden clothesline.',
  arrival:[
   'Celia’s aunt has sent the blue apron from the photograph. It has five pockets, sewn one over another in five slightly different blues. Celia washes it in the garden and hangs it against the light. A dark seed moves inside the oldest pocket. Her aunt says to take it out and do as she pleases. For once the whole family agrees. Nobody can remember which woman grew anything.',
   'An uncle who remembers nothing has sent Celia an apron wrapped in three pages of particulars about the postage. Five pockets lie one inside another. When the wind fills them on the garden line, five aprons seem to be trying to walk away in different directions. A dry seed falls into Celia’s palm. The family has left its fate to her. She asks what will grow in this soil.'
  ],
  options:[
   {label:'Plant it beneath the line',result:'Celia makes a hole with a clothespin. You bury the seed and mark the spot with a second pin. By the time you reach the kitchen door a whole row of pins is standing upright in the earth. Celia’s aunt has arrived with a pocketful of beans, against disappointment.',after:'Keeper,\n\nMy aunt came home with earth on both knees. She claims to know exactly which of the pins marks our seed. She has drawn me three maps and on each the sun rises in a different place.\n\nIf anything comes up, please write first to her. She has been waiting longer.\n\nCelia'},
   {label:'Send it round the family in a matchbox',result:'On the lid Celia writes the question, Who grew this? A cousin on a bicycle takes it to the first house. Before the apron dries he is back with two identical boxes. The second contains a button and a request that somebody identify the coat.',after:'Keeper,\n\nThere are eleven boxes now. We have had to borrow the little cabinet in which my uncle kept his screws. He minds very much and has taken charge of the key.\n\nThe seed has come home with a name. It is the name of a woman who wishes to borrow it until spring.\n\nCelia'}
  ]
 },
 catch22:{
  title:'The Department of Yesterday',place:'lobby',
  task:'Meet Daniel at the front desk with a blank receipt.',
  arrival:[
   'Daniel has brought the staff fund’s receipt book. A receipt for money received must accompany every request for payment. The treasurer will release the money on receipt of the receipt. Daniel sits down very carefully. “I have been promoted,” he says. “I am the treasurer.” On the back of the book is a telephone number for questions. It is the number of the very department that sent him here. He has locked up for the afternoon.',
   'Daniel has come to count the cost of the taxi. In the new monthly report the refused application appears under Failures, the successful journey under Successes. The office has accordingly divided the fare by two. Daniel has brought a blank receipt and half a fare in an envelope. “If you can tell me which half of the road you paid for, I can tell you which department owes you the rest.”'
  ],
  options:[
   {label:'Ask for a meeting of both offices',result:'Daniel telephones his deputy, who comes across the square wearing one glove. They agree to issue an order for payment before requesting an acknowledgement. The deputy signs on behalf of the office Daniel represents on Tuesdays. It takes seven minutes to locate a calendar.',after:'Keeper,\n\nThe order has gone through. The new procedure requires two officers to be present. We have two officers. Our summer holidays will consequently be spent together, at the office.\n\nMy deputy has applied for a third chair on the grounds that a member of the public might come in. This is regarded as a very original suggestion.\n\nDaniel'},
   {label:'Hand Daniel an itemized bill',result:'You write the full amount on hotel stationery, subtract the sum actually received, which is zero, and hand Daniel the bill. A creditor, it turns out, is entitled to a reply in ten days. Daniel examines you with considerable respect. Until this afternoon you were merely an applicant.',after:'Dear Creditor,\n\nEnclosed in the official envelope going out this afternoon is an apology for the delay. The cheque will follow separately because it must travel by a faster class of post. If it arrives first, kindly read the apology first.\n\nI keep a pad of blank bills beside the application forms now. They are going very quickly.\n\nDaniel'}
  ]
 }
};
