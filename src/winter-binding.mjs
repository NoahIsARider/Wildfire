export const interludes = [
`I   The spare pair

You have two beginnings on your desk. Both guests have gone. A woman in a man's overcoat comes down for the little brown spectacles you keep beside the register for people who have packed theirs too soon.

She sits in the window seat with the first beginning across her knees. You go out to help a driver back his van past the gate. When you come in again the seat is warm and the spectacles lie open on the second beginning, the arms still the width of a head apart.

At supper you ask who has seen your reader. The girl who does the linen says she saw her go up in the lift.

For eleven winters you have carried the cases upstairs yourself. You know to the inch the depth of the cupboard where the lift was going to go.`,

`II   The bell pull

Four beginnings now. In the narrow fold of each, where you must part the paper with a fingernail, you find the soft grey strokes a reader makes when the pencil is nearly parallel to the page.

You try the cupboard. A length of old green cord hangs behind the ironing board. You pull it. From the dining room comes a small, expensive crash.

The girl who does the linen is on her knees among the pieces of a saucer. She heard the service bell, she says, and it caught her by surprise. She puts a wet finger on the last sliver.

“My mother used to answer that one. Somebody upstairs would want to know how a book came out.”

She looks at the ceiling.

“Sometimes it was two in the morning.”`,

`III   A call at two

After the sixth guest leaves a manuscript, you make up a bed for yourself behind the desk. At two the telephone rings.

“Could you read me the last bit again?”

You take up the nearest of the six. The voice stops you three times, each time a little further back. At last you are reading the address of the stationer embossed on the envelope. You have to hold it sideways to the lamp.

“Yes,” she says. “I used to get off the bus there.”

Through the receiver you hear coins dropping into a box. You empty your own pockets on the desk, quite uselessly, and count out enough for another three minutes.

In the morning there is a round clear place in the frost on the window. It is just big enough to see a person sleeping behind the desk.`,

`IV   The passenger

The eighth beginning arrives folded round a bus timetable. You take the early service out to the stationer's address. It is a shop for children's shoes now. A man is measuring a small foot with a sliding brass rule.

He remembers a woman who came in every Saturday to collect the spoiled sheets from the printing works out back. She made little books of the blank halves for the children on the bus. Each child wrote a page, folded it under and passed the book along.

“What did she do with them?”

“Read them on the way home. She always sat in the same seat.”

On the return journey you sit there too. At the bend above the hotel the windows of the bus catch the windows of the house. For a second you go up through all three floors, seated perfectly still.`,

`V   The last stop

Ten guests have left you ten novels, each breaking off while there is still a good deal of light in the day.

The driver brings in the brown spectacles. You go to the desk to show him you have them already. Your fingers close on the empty dish.

“She said to tell you she got to the end.”

You ask which book.

“The line,” he says. “We go right through to the sea on Saturdays.”

In the spectacles case there is a slip of paper cut to the shape of a lens. On it somebody has drawn a very small chair. In the chair sits a person reading. Through the brown spectacles you can just make out the book in the person's hands.

On the left page is a drawing of your desk. On the right there is room for you to put something down.`
];

// The reader underlines one of two details on each leaf. The final index
// preserves the order of the decisions even when their totals are identical.
const details = [
 ['the warm seat','the open spectacles'],
 ['the width of a head','the depth of a cupboard'],
 ['a length of green cord','a sliver of china'],
 ['a bell above the table','a finger on the floor'],
 ['the stationer’s address','three minutes in coins'],
 ['a patch of clear glass','a bed behind a desk'],
 ['the sliding brass rule','the blank half of a sheet'],
 ['a bend in the road','a house full of passengers'],
 ['a dish with nothing in it','a bus going down to the sea'],
 ['the person in the chair','the space on the right']
];

export function binding(s){
 const chapters=s.winter.chapters;
 if(chapters.length!==details.length||!chapters.every(c=>c&&(c.choice===0||c.choice===1)))throw new Error('Ten finished visits are required for binding');
 const marks=chapters.map((c,i)=>details[i][c.choice]);
 const index=marks.map((word,i)=>(i+1)+'   '+word).join('\n');
 const first=marks[0], last=marks[9];
 const middle=marks[4+chapters[9].choice];
 return {
  intro:`The binder arrives on the last bus with a blue roll of tools. She asks you to show her which way up the book goes.

You had thought this would be obvious. Then she lays the ten beginnings side by side. Along their inner edges, in the little strip her knife would ordinarily take away, your missing reader has written an index. You copy it in the order in which you took in the guests.

${index}

You read the list aloud. At the words “${middle}” the binder reaches across and turns off the radio so that she can hear you better.

There is enough cloth for one heavy volume or ten small travelling covers. She could also fit a box to the old lift cupboard and leave the pages loose. Her bus goes back in an hour. She needs you to put your finger on the place where she should begin.`,
  options:[
   {
    label:'Sew one book for the window seat',
    result:`You put your finger beside “${first}”. The binder pierces the paper a little further in. It takes you both to draw the thread tight. The book rises in the middle like a loaf.

By the time she leaves, a young man is waiting for the seat. He reads all the way to “${last}” and starts back towards you with a complaint. Halfway across the room he turns round and fetches the book. He wants to show you exactly where he began to mind.

You bring up another chair. It is the first time anybody has had to make room for two people in that window.`,
    letter:`Keeper,

I owe you for the room. I was awake when the first bus came and went out to ask a question. I am writing this on my knee at the terminus.

The woman across the aisle knew the whole passage about ${middle}. She wanted to know whether you still had the little brown spectacles. I said yes. She said in that case she could come back without her bag.

Please keep the chair there, even if she takes a long time.

Martin

P.S. The money is inside the book. I thought I would be back before anybody turned the page.`
   },
   {
    label:'Send ten small books out on the bus',
    result:`The binder cuts the cloth into ten unequal pieces. You give each book a destination from the timetable and put the corresponding fare inside its cover. The driver insists on tickets. It is his last week before retirement and he has always wanted to punch ten in a row.

From the gate you watch the little lights go down the hill. By the first bend “${first}” is already beyond your reach. The book that carries “${last}” is going all the way to the coast.

At closing time you find ten narrow strips of blue cloth on the floor. You tie them end to end. They reach from the window seat to the door.`,
    letter:`Keeper,

Nine delivered. The tenth came back on its own ticket. I thought you should know that the fare to the sea includes the return in winter.

A woman in a big coat read it twice. She asked me to wait while she went down to the water. When she came back her pockets were full of stones and she put one on each open page to keep the wind from turning it too soon.

I have left the book on your step under the two stones. She asked especially that you should have the smooth one.

Len, early service`
   },
   {
    label:'Leave the pages loose in the lift cupboard',
    result:`You hold the end of the tape while the binder measures the cupboard. The box slides in with a little sigh of displaced air. You leave the green cord hanging down through a hole in the lid.

A child waiting for a room asks whether there is a right order. You show her the index. She begins with “${last}”, follows it with “${first}” and spends the best part of an hour looking for a page that will get her from one to the other.

When her father comes to fetch her, she has written it. You go down on your knees to read it where she has left it, on the floor between the two pages.`,
    letter:`Dear Keeper,

I think I left my pencil in your lift. It is red and you have to lick the point.

Last night I heard the bell and I went out on the landing. There was a lady there reading my page. I told her I had made a mistake in the middle. She said she had been stuck on that floor for years and my mistake was the only way she could get out.

Please leave it in.

June

My father says we will be coming back the same way in March. I can get my pencil then.`
   }
  ]
 };
}
