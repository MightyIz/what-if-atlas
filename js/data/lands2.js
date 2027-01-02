/* The What If Atlas: all the words in the Nile, chapter 2, The Two Lands.
 * TAG: DATA-LANDS2
 * Text is written for ages 6, 8, 10 and 12: { 6: '…', 8: '…' }. A missing age uses the next younger one.
 * Facts used here are listed, with sources, in js/data/facts.js. The Fact Bombs and Big Pictures are in js/data/pops.js.
 * {town} and {thing} are filled in by js/chapter/lands2.js. */

export const NAME = 'The Nile: The Two Lands';
export const JOBS = { captain: 'boat captain', trader: 'trader', helper: 'scientist’s helper', artist: 'artist', thinker: 'big thinker', reader: 'fact finder', journal: 'journal writer' };

// --- 1. THE START ------------------------------------------------------------------------------------
export const HOOK = [
  { 6: 'Your village grew into a town! Now there are towns all along the river. Each one has its own leader.',
    8: 'Your village has grown into a town. All along the river there are towns now, and each one has its own leader. They do not always get along.',
    10: 'About 5,100 years ago, your village has grown into a town. There are towns all along the Nile, each with its own leader, its own gods and its own ideas. They do not always get along.' },
  { 6: 'King Narmer has a big dream. He wants ONE Egypt! He needs a messenger. He picked you!',
    8: 'King Narmer has a big dream: one Egypt. He needs a messenger to win over the towns, and he picked you!',
    10: 'King Narmer rules the south, and he has a big dream: one Egypt, from the south to the sea. He needs a messenger to win over four towns, and he picked you.',
    12: 'King Narmer rules the south, and he wants one Egypt, from the south to the sea. He is sending you to win over four towns. How you do it is up to you, and people will remember it.' },
];
export const POT = { 6: 'Your painted pot from chapter 1 comes too!', 8: 'Your painted pot from chapter 1 is on board, for luck.' };

// --- 2. THE TOWNS ------------------------------------------------------------------------------------
export const TOWNS = {
  abydos: { name: 'Abydos', at: [31.919, 26.185], side: 'left', land: 'The south', say: { 6: 'We start here, at the king’s home. This is where you fill your boat.', 8: 'Your trips start here. The king’s store is in Abydos, so this is where you load the boat.' } },
  hierakonpolis: { name: 'Hierakonpolis', at: [32.779, 25.097], side: 'left', land: 'The south', say: { 6: 'A big, proud town, far in the south.', 8: 'The biggest town in the south, and very proud of it.' }, real: 'hierakonpolis' },
  naqada: { name: 'Naqada', at: [32.717, 25.9], side: 'right', land: 'The south', say: { 6: 'A town by a big bend in the river.', 8: 'A rich town by the great bend of the Nile, where a path leads to the desert hills.' }, real: 'naqada' },
  buto: { name: 'Buto', at: [30.745, 31.196], side: 'left', land: 'The north', say: { 6: 'A town in the wet green delta, near the sea.', 8: 'A town in the green delta, close to the sea. Its people have never had a king from the south.' }, real: 'buto' },
  farkha: { name: 'Tell el-Farkha', at: [31.603, 30.871], side: 'right', land: 'The north', say: { 6: 'A busy town. Traders from far away stop here.', 8: 'A busy delta town on the road to the east, full of traders and beer makers.' }, real: 'farkha' },
};
export const GOODS = { ivory: 'Ivory', ebony: 'Ebony', incense: 'Incense', palette: 'Palettes', wine: 'Wine', oil: 'Oil', copper: 'Copper', cedar: 'Cedar wood', food: 'Food', soldiers: 'Soldiers' };
export const LOOK = {
  first: { 6: 'Here are the four towns. Tap a town to see what it wants!', 8: 'These are the four towns to win over. Tap each one to see what it has, and what it wants.' },
  rest: { 6: 'Look at the other towns too!', 8: 'Now look at the others. {n} to go!' },
  more: { 6: 'North and south want each other’s things! Let’s load the boat.', 8: 'The south has what the north wants, and the north has what the south wants. The river joins them!' },
};

// --- 3. THE TRIPS ------------------------------------------------------------------------------------
export const LOAD = {
  1: { 6: 'Your boat holds 3 things. The north wants things from the south. What will you take?', 8: 'Your boat holds 3 things, and you will visit 2 towns. Look at what each town wants, then choose what to take.', 10: 'Your boat holds 3 things, and you will visit 2 towns. The king’s store only has goods from the south so far. Who would want those?' },
  2: { 6: 'Trip two! What will you take now?', 8: 'Trip two! Your trades brought new things to the king’s store. What will you take this time?' },
  3: { 6: 'This is the last trip! What will you take?', 8: 'This is the last trip, so choose carefully. Which towns still need you?' },
};
export const OWED = { 6: 'You promised food to {town}. Do not forget!', 8: 'You still owe {town} the food you promised. Take food, and go there.' };
export const NOFOOD = { 6: 'The new city ate all the food. There is none to take.', 8: 'Building the city used up the spare food, so there is none for this trip.' };
export const LESSROOM = { 6: 'The scrolls take up one space.', 8: 'The scribe and the scrolls take up one space on the boat.' };
export const SAIL = {
  go: { 6: 'Where to first? Tap a town!', 8: 'Where will you go first? Tap a town.' },
  again: { 6: 'Where to next? Tap a town!', 8: 'Where will you go next? Tap a town.' },
  north: { 6: 'North! The river pushes us along.', 8: 'We are going north. The river flows that way, so it carries us. Sail down!' },
  south: { 6: 'South! The wind pushes our sail.', 8: 'We are going south, against the river. The wind blows that way. Sail up!' },
};
export const VISIT = {
  start: { 6: 'We are in {town}! How will you ask them to join?', 8: 'Welcome to {town}. How will you ask them to join Egypt?' },
  hungry: { 6: 'The river was low here. The people of {town} are hungry.', 8: 'The river was low here, and the people of {town} are hungry. Food would mean a lot today.' },
  soldiers: { 6: 'It is very quiet in {town}. The doors are shut.', 8: 'It is quiet in {town}. The doors are shut, and nobody comes to say hello. Soldiers are still here.' },
  friends: { 6: '{town} is happy to see you again!', 8: '{town} has already joined, and its people are happy to see you.' },
  more: { 6: 'What else will you do?', 8: 'You can do one more thing here. What will it be?' },
};
export const WAYS = {
  trade: { label: 'Trade: {thing}', note: 'A gift for a gift' },
  feast: { label: 'Share a feast', note: 'Everybody eats together' },
  keep: { label: 'Keep your promise', note: 'Give the food you promised' },
  promise: { label: 'Make a promise', note: '“If you go hungry, we will bring food.”' },
  soldiers: { label: 'Send in the soldiers', note: 'They join at once. Nobody will like it.' },
  leave: { label: 'Sail on', note: 'Say goodbye for now' },
};
export const DID = {
  right: { 6: 'Hooray! That is just what they wanted!', 8: 'That is just what they wanted! They give you {got} for the king’s store.' },
  wrong: { 6: 'Thank you! It is nice, but they wanted something else.', 8: 'They say thank you, but it was not what they needed. They give you {got}.' },
  feast: { 6: 'Yum! Eating together makes friends.', 8: 'Everybody eats, drinks and tells stories. It is hard to be cross with someone who shares their food.' },
  keep: { 6: 'You kept your promise! They trust you now.', 8: 'You kept your promise! Now they know that they can trust you.' },
  promise: { 6: 'They like your promise. Now you must keep it! Bring food back here.', 8: 'They like your promise. Now you must keep it: come back with food, or they will never trust you again.' },
  soldiers: { 6: 'The town had to join. But people are sad and scared. The other towns heard about it.', 8: 'The town had no choice, so it joined. People were hurt, and the doors are shut. The other towns have heard, and they are afraid.', 12: 'The town had no choice, so it joined. People were hurt, and the doors are shut. The other towns have heard. Some of them are wondering who is next.' },
  joined: { 6: '{town} joins Egypt!', 8: '{town} joins Egypt, and it is happy to!' },
  left: { 6: '{town} is scared, and leaves Egypt.', 8: '{town} is so frightened that it leaves Egypt.' },
};
/** A spoken message that changes on the way. It is made up for the game. */
export const MIXUP = {
  intro: { 6: 'The king sends you a message. A runner tells a farmer. The farmer tells a fisher. The fisher tells you!', 8: 'The king has a message for you. He tells a runner, who tells a farmer, who tells a fisher, who tells you. Tap to hear what each one says.' },
  chain: [['king_narmer_white_crown', 'The king', 'Bring me ten good boats!'], ['farmer_man', 'The farmer', 'Bring me ten wood coats!'], ['fisher', 'The fisher', 'Sing to me, hen and goats!']],
  after: { 6: 'Uh-oh! The king wanted ten good boats. He got hens and goats!', 8: 'Oh no! The king wanted ten good boats, and now there are goats singing in his garden. There must be a better way to send a message.' },
};

// --- 4. THE PAPYRUS TEST -----------------------------------------------------------------------------
export const PAPYRUS = {
  meet: { 6: 'I heard about the goats! You need something to write on. This plant can help. It is called papyrus.', 8: 'I heard about the goats! You need to write things down, so you need something to write on. This plant is called papyrus. Let’s make a sheet!' },
  intro: { 6: 'One sheet has strips going one way. The other has strips going two ways. Which one is harder to pull apart?', 8: 'I made two sheets from strips of papyrus. In one, all the strips go the same way. In the other, two layers cross. Which one will be harder to pull apart?', 10: 'Here are two sheets, made from the same strips and pressed the same way. Only one thing is different: in one, every strip goes the same way, and in the other, two layers cross. Which will be harder to pull apart?' },
  one: 'One way', two: 'Two ways', sideways: 'Pull sideways', updown: 'Pull up and down',
  pull: { 6: 'Now pull! Try both ways on both sheets.', 8: 'Now for the test. Pull each sheet sideways, and then up and down.' },
  rip: { 6: 'Rrrip! The strips came apart.', 8: 'Rrrip! Pulled sideways, the strips come apart, because nothing goes across to hold them.' },
  hold: { 6: 'It holds! Try another pull.', 8: 'It holds! Try another pull.' },
  right: { 6: 'You were right! Two ways is stronger.', 8: 'Your guess was right! The crossed sheet held both ways.' },
  wrong: { 6: 'Surprise! Two ways is stronger.', 8: 'Surprise! The crossed sheet is the one that held both ways.' },
  why: { 6: 'The strips have tiny strings inside. They are strong the long way. Cross them, and the sheet is strong both ways!', 8: 'Plants have long, thin strings inside, called fibers. A strip is strong along its fibers, and weak between them. Cross two layers, and each one holds the other together.', 12: 'Plants have long, thin strings inside, called fibers. A strip is strong along its fibers, and weak between them. In our test, crossing the layers fixed that. We know Egyptians crossed theirs, but nobody wrote down whether this was their reason.' },
  home: { 6: 'Try this at home! Tear a newspaper from top to bottom. Then tear it from side to side. Which is straighter? It is in the Hands On folder!', 8: 'Try this at home: tear a sheet of newspaper from top to bottom, and then another from side to side. One tears much straighter, because most of its fibers lie one way! The steps are in the Hands On folder.' },
  write: { 6: 'Now you can write! No more goats.', 8: 'Now your messages can be written down. A written message says the same thing, however far it travels.' , 10: 'Now your messages can be written down, and they say the same thing however far they travel. The oldest papyrus roll ever found is a little younger than King Narmer, so writing on papyrus this early is a good guess.' },
};

// --- 5. THE SECOND FLOOD -----------------------------------------------------------------------------
export const FLOOD = {
  normal: { 6: 'The river rose, *just right*! Everyone has food.', 8: 'The summer flood was a *good* one. The fields are muddy, and every town has enough to eat.' },
  low: { 6: 'Oh no. The river stayed *low*. {town} does not have enough food.', 8: 'The summer flood was *low*, and the fields are dry. {town} does not have enough to eat.' },
  due: { 6: 'You promised to bring them food. They need it NOW!', 8: 'You promised to bring them food if they went hungry. This is the time to keep that promise!' },
  left: { 6: 'The soldiers went home for food. {town} left Egypt.', 8: 'The soldiers could not be fed, so they went home. {town} was never happy to be in Egypt, so it left.' },
};
export const BROKEN = { 6: 'You did not bring the food you promised. {town} is very sad and cross.', 8: 'You never brought the food that you promised. {town} does not trust you now.' };
export const BROKENWRITTEN = { 6: 'You did not bring the food. But the promise was written down, so {town} will talk about it.', 8: 'You did not bring the food to {town}. But both sides have the promise in writing, so you can talk about it and put it right.' };

// --- 6. THE ARTS -------------------------------------------------------------------------------------
export const SIGN = {
  intro: { 6: 'King Narmer writes his name with two pictures: a catfish and a chisel. A chisel is a tool. Now make yours! Pick two pictures.', 8: 'King Narmer’s name is two pictures: a catfish and a chisel. The words for them sounded like his name. Pick two pictures for your own name sign!', 10: 'King Narmer’s name is written with a catfish, “nar”, and a chisel, “mer”. The pictures stand for sounds, not for a fish and a tool. Pick two pictures for your own name sign.' },
  pictures: { fish: 'Fish', star: 'Star', sun: 'Sun', water: 'Water', hippo: 'Hippo', wheat: 'Wheat', boat: 'Boat', mountain: 'Mountain', foot: 'Foot', sprout: 'Leaf', bread: 'Bread', drum: 'Drum' },
};
export const PALETTE = {
  shape: { 6: 'Now carve your name on a stone palette. Which shape do you like?', 8: 'Important things were carved on flat stones called palettes. Which shape will yours be?' },
  shapes: { shield: 'Shield', turtle: 'Turtle', fish: 'Fish' },
  carve: { 6: 'Tap a picture. Then tap the stone to carve it!', 8: 'Carve the story of your trips. Choose a picture, then tap the stone. Drag to move the last one.' },
  full: { 6: 'Your stone is full!', 8: 'Your stone is full of pictures!' },
  done: { 6: 'So beautiful! It goes in your journal.', 8: 'What a story it tells! It goes in your journal, so that people can read it for a long, long time.' },
};

// --- 7. WHAT IF? -------------------------------------------------------------------------------------
export const IDEA = {
  intro: { 6: 'One trip is left. Time for a big idea! What if…', 8: 'There is one trip left, and you can change history with one big idea. What if…' },
  options: [
    { id: 'crown', icon: 'crowns', label: 'Two kings share', note: 'The north keeps its own king beside Narmer. Its towns love that, but both kings must agree, so you can only do one thing at each stop.', did: 'let two kings share Egypt', real: 'Egypt had one king for both lands. But there were two crowns, a white one for the south and a red one for the north, and he was shown in both.' , facts: ['crowns'] },
    { id: 'write', icon: 'papyrus', label: 'Write it all down', note: 'Every promise is written, so a broken one hurts less. The scrolls take up one space on the boat.', did: 'wrote every promise down', real: 'The first Egyptian writing we know was on little tags, tied to things in a king’s tomb. Writing helped kings keep track of what came from where.', facts: ['ivorytags'] },
    { id: 'city', icon: 'city2', label: 'A city in the middle', note: 'All the towns are closer, so you can visit 3, and each trade wins an extra heart. But building it uses up your spare food.', did: 'built a city in the middle', real: 'This happened! Memphis stood where the two lands meet. It became the capital, and one of its names meant “Life of the Two Lands”.', facts: ['memphismiddle'] },
  ],
  yes: { crown: { 6: 'Two kings! The north is so happy.', 8: 'Two kings, side by side! The towns of the north are delighted.' }, write: { 6: 'Now everyone can see what was promised.', 8: 'Every promise is written twice, so each side can keep a copy.' }, city: { 6: 'A new city, right in the middle!', 8: 'A new city rises where the river spreads out into the delta. Now nobody is far away.' } },
};

// --- 8. THE ENDINGS ----------------------------------------------------------------------------------
export const ENDINGS = {
  one: { name: 'One Egypt', clue: 'Win the heart of every town.', say: { 6: 'All four towns said yes! There is one Egypt, and everybody sings.', 8: 'All four towns joined, and nobody was forced. There is one Egypt, from the south to the sea!' }, real: 'Egypt did become one country, in about 3150 BCE. It stayed one for hundreds of years.', facts: ['king'] },
  crowns: { name: 'The Two Kings', clue: 'What if the king did not rule alone?', say: { 6: 'Two kings, two crowns, one river. They share!', 8: 'Two kings rule side by side. They argue about nearly everything, but neither one can start a fight alone.' }, real: 'Two lands, but one king. He was shown in both crowns, the white one and the red one.', facts: ['crowns'] },
  city: { name: 'The City in the Middle', clue: 'What if all the towns were closer together?', say: { 6: 'Everyone meets in the new city! It has the best market.', 8: 'People from the north and the south meet in the new city. After a while, nobody remembers who came from where.' }, real: 'Memphis stood where the two lands meet, and it became the capital of Egypt.', facts: ['memphismiddle'] },
  letters: { name: 'The Land of Letters', clue: 'Write everything down, and keep your word.', say: { 6: 'You kept every promise, and wrote them all down. Everyone trusts you!', 8: 'Every promise is written down, and every one was kept. Towns that never trusted anybody trust you.' }, real: 'Kings used writing to keep track of goods and people. For a long time, only a few people could read.', facts: ['ivorytags', 'scribe'] },
  angry: { name: 'The Quiet, Angry River', clue: 'What happens when soldiers do the talking?', say: { 6: 'Egypt is one. But nobody sings. People are sad.', 8: 'The towns belong to Egypt now, but nobody sings on the river. People do what they are told, and they do not forget.' }, real: 'Narmer’s palette shows him with beaten enemies. Experts still argue about how much fighting there really was.', facts: ['narmerpalette', 'unite'] },
  friends: { name: 'Good Neighbors', clue: 'What if some towns say no, and that is all right?', say: { 6: 'Some towns still have their own leaders. But they are friends!', 8: 'Some towns still want their own leaders. But boats go up and down the river, full of things to trade. Maybe that is enough for now.' }, real: 'Joining up took a long time. North and south traded and shared ideas for many years before they had one king.', facts: ['unite', 'northgoods'] },
};

// --- 9. YOUR EGYPT BESIDE REAL EGYPT -----------------------------------------------------------------
export const TIMELINES = { 6: 'This is your Egypt! Tap a card to see the real one.', 8: 'This is the Egypt you made. Flip each card to see what we know about the real one.', 10: 'This is the Egypt you made. Flip each card to compare it with the real one. Some of this is still a puzzle, even for experts.' };
export const REAL = {
  join: 'Nobody knows for sure. Narmer’s palette shows him winning a battle, but some experts think that Egypt joined up slowly, through trade as well as fighting.',
};

// --- 10. THE JOURNAL AND THE END ---------------------------------------------------------------------
export const JOURNAL = {
  intro: { 6: 'Now make your journal page! Pick a picture and a word.', 8: 'Now write your page. What will people read about you, a long time from now?' },
  pictures: ['boat', 'crowns', 'papyrus', 'heart', 'ivory', 'palette'], words: ['kind', 'brave', 'clever', 'fair', 'strong', 'friendly'],
};
export const END = { 6: 'You did it! The next king has a very big idea. His name is Khufu, and he wants a pyramid!', 8: 'Well done, messenger! Turn the page about 500 years, and there is a king named Khufu. He wants something enormous…' };

// --- THE QUESTIONS: the first answer is the right one. The game shuffles them. o: [text, picture] ---
export const QUESTIONS = {
  sail: {
    6: { q: 'How does a boat go south, up the river?', o: [['The wind pushes its sail', 'boat'], ['The river carries it', 'water'], ['A fish pulls it', 'fish']], hint: 'The river goes north. What else can push a boat?', yes: 'Yes! The wind blows it south.' },
    8: { q: 'Why did boats put their sails down to go north?', o: [['The river carries them, and the wind is against them', 'rowing'], ['There is no wind in the north', 'sun'], ['The sail is too heavy', 'stone']], hint: 'The river flows north, and the wind blows south.', yes: 'Yes! The Nile works both ways, like a moving road.' },
    10: { q: 'How did the Nile help Egypt to become one country?', o: [['Boats could go both ways, so far towns could trade', 'boat'], ['It kept every town apart', 'water'], ['It ran through only one town', 'hut']], hint: 'The river goes one way, and the wind goes the other.', yes: 'Yes. Water carried boats north, and wind carried them south.' },
    12: { q: 'The Nile’s wind and water push in opposite directions. Why did that matter for a king?', o: [['Messages, goods and soldiers could travel both ways', 'boat'], ['It made the floods smaller', 'water'], ['It kept other countries from finding Egypt', 'sand']], yes: 'Right. It is easier to rule a long, thin country when you can reach both ends.' },
  },
  papyrus: {
    6: { q: 'Which sheet was stronger?', o: [['The one with strips two ways', 'crossed'], ['The one with strips one way', 'strips'], ['The wet one', 'water']], hint: 'Remember which one went rrrip!', yes: 'Yes! Two ways is stronger.' },
    8: { q: 'Why did the one-way sheet come apart?', o: [['Nothing went across to hold the strips', 'strips'], ['It was too old', 'sand'], ['It was pulled too softly', 'foot']], hint: 'Think of what the second layer does.', yes: 'Yes! The second layer holds the first one together.' },
    10: { q: 'What made our papyrus test fair?', o: [['Only the way the strips lay was different', 'crossed'], ['The sheets were different sizes', 'papyrus'], ['We pulled one harder', 'foot']], hint: 'In a fair test, how many things should change?', yes: 'Yes. Change one thing, and you know what made the difference.' },
    12: { q: 'What does our test NOT show?', o: [['Why Egyptians chose to cross the strips', 'crossed'], ['That the crossed sheet held both ways', 'papyrus'], ['That the one-way sheet tore', 'strips']], yes: 'Right. A test can show what works, but not what somebody was thinking 5,000 years ago.' },
  },
  history: {
    6: { q: 'Who carved the stone about King Narmer?', o: [['Artists who worked for the king', 'palette'], ['A cat', 'cat2'], ['The other towns', 'hut']], hint: 'It shows the king looking big and strong!', yes: 'Yes! So it tells the king’s side of the story.' },
    8: { q: 'Narmer’s palette shows him as big and strong. Why might that be?', o: [['It was made to honor the king', 'crowns'], ['He was a giant', 'mountain'], ['The artist ran out of room', 'palette']], hint: 'Who would be pleased with that picture?', yes: 'Yes. A picture can tell you what somebody wanted people to think.' },
    10: { q: 'The palette was made to honor Narmer. What should a careful historian do?', o: [['Look for other evidence too', 'book'], ['Believe every bit of it', 'star'], ['Throw it away', 'sand']], hint: 'It is a clue, but it tells only one side.', yes: 'Yes. It is good evidence, but it is only one side of the story.' },
    12: { q: 'Which question would help most to test the story on the palette?', o: [['Do delta towns show burning or damage from that time?', 'hut'], ['How heavy is the palette?', 'stone'], ['Is the carving beautiful?', 'palette']], yes: 'Right. Experts have looked, and they have not found clear proof of a conquest. So the question is still open.' },
  },
};
