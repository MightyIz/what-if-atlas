/* The What If Atlas: all the words in "20 Years on the Nile".
 * TAG: DATA-NILE20
 * Text is written for ages 6, 8, 10 and 12: { 6: '…', 8: '…' }. A missing age uses the next younger one.
 * Facts used here are listed, with sources, in js/data/facts.js. */

export const NAME = '20 Years on the Nile';

// --- The start ----------------------------------------------------------------------------------
export const INTRO = [
  { 6: 'This is Egypt, long ago. The king is called Khufu. He wants a giant pyramid! You are his helper, and you are in charge.',
    8: 'This is Egypt, about 4,600 years ago. King Khufu wants the biggest pyramid ever. You are his vizier, the person who runs the whole country for him.',
    10: 'Egypt, about 4,600 years ago. King Khufu has ordered the biggest pyramid ever built. You are his vizier, second in power only to the king, so all of it is up to you.' },
  { 6: 'You have 20 years. Grow food. Bake bread. Send boats. Build the pyramid!',
    8: 'You have 20 years. Grow food, bake bread, brew beer, send boats up and down the Nile, and build. An old story says the real one took 20 years too!',
    10: 'You have 20 years. The Greek writer Herodotus was told that the real pyramid took 20 years. Every builder needs bread and beer, and every builder is one person who is not growing food.',
    12: 'You have 20 years, the time Herodotus was told the real one took. Builders eat but do not farm, so balance is everything. I will explain each new thing once. After that there are no tips, so watch your numbers.' },
];
// --- Learning to play: a practice year, one thing at a time. `do` is what the player has to do next -------------------
export const LEARN = {
  ask: { 6: 'Do you want to practice first? I will show you how to play!', 8: 'Would you like a quick practice year first? I will show you what to do, one step at a time.' },
  again: { 6: 'Tap Memphis again!', 8: 'Tap Memphis again to carry on.' },
  steps: [
    { do: 'next', say: { 6: 'Here is the goal: finish the pyramid in 20 years, and keep everyone fed!', 8: 'Here is your goal: finish the pyramid in 20 years, and keep everyone fed. Let’s see how one year works.' } },
    { do: 'next', say: { 6: 'This is your Egypt! Next to each town you see its people and its grain. Everyone eats 1 grain a year.', 8: 'This is your Egypt. Next to each town you see how many people live there, and how much grain they have. Everyone eats 1 grain a year.' } },
    { do: 'tap', say: { 6: 'We need builders for the pyramid. Tap Memphis!', 8: 'The pyramid needs builders, and they live in Memphis. Tap Memphis!' } },
    { do: 'bakery', town: true, say: { 6: 'Builders need bread. Tap Bakery!', 8: 'Builders need bread first. Tap Bakery to build one. It costs 4 grain.' } },
    { do: 'brewery', town: true, say: { 6: 'They drink beer too. Tap Brewery!', 8: 'They are paid in beer, too. Tap Brewery. Now you can feed 4 builders.' } },
    { do: 'worker', times: 4, town: true, say: { 6: 'Now tap + until you have 4 builders!', 8: 'Tap + until you have 4 builders. Each one stops farming, so keep some farmers for food.' } },
    { do: 'close', town: true, say: { 6: 'Great! Tap Done.', 8: 'You have 4 builders with bread and beer. Tap Done.' } },
    { do: 'drag', from: 'abydos', to: 'memphis', say: { 6: 'Memphis needs more grain. Put your finger on Abydos, drag to Memphis, and let go!', 8: 'Fewer farmers means less grain. Abydos has plenty! Touch Abydos, drag to Memphis, then let go.' } },
    { do: 'grain', say: { 6: 'Tap the grain to put it on the boat!', 8: 'Choose what the boat carries. Tap the grain.' } },
    { do: 'finish', say: { 6: 'You are ready! Tap Finish the year.', 8: 'That is all you need for one year. Tap Finish the year, and watch the pyramid.' } },
  ],
  end: { 6: 'You did it! Your builders put 4 stones on the pyramid. Now play for real!', 8: 'Your 4 builders added 4 stones, and everyone had food. Do that every year, a little bigger each time. Practice does not count, so nothing in your real game has changed.' },
};
/** The How to play card: [picture, words]. */
export const HOWTO = {
  say: { 6: 'Finish the pyramid in 20 years!', 8: 'Finish the pyramid within 20 years, and keep everyone fed.' },
  rows: [
    ['basket', { 6: 'Farmers grow grain. Everyone eats 1 a year.', 8: 'Farmers grow grain. Every person eats 1 grain a year.' }],
    ['bread', { 6: 'Tap Memphis. Build a bakery and a brewery.', 8: 'Tap Memphis to build. One bakery and one brewery feed 4 builders.' }],
    ['builder', { 6: 'Tap + to get more builders.', 8: 'Tap + to turn farmers into builders, and − to turn them back.' }],
    ['boat', { 6: 'Drag from town to town to send a boat.', 8: 'Drag from one town to another to send grain, people or granite.' }],
    ['granite', { 6: 'Get 6 pink stones from Elephantine.', 8: 'The top half needs 6 loads of granite. Pick stonecutters in Elephantine, then ship it to Memphis.' }],
    ['target', { 6: 'Tap Goal to see what to do next.', 8: 'Tap Goal on the map to see what to do next.' }],
    ['stone', { 6: 'Then finish the year!', 8: 'Finish the year, and your builders add stones.' }],
  ],
};
export const PLACE_NOTES = {
  memphis: { 6: 'This is the king’s city. The builders live here.', 8: 'The king’s city. Its real name meant “white walls”. Builders live here, close to the pyramid.', fact: 'memphis' },
  abydos: { 6: 'This is a very old town with good fields.', 8: 'One of the oldest towns in Egypt, with good fields. A huge brewery stood here long before the pyramids!', fact: 'abydos' },
  elephantine: { 6: 'This is an island town. It has strong pink stone.', 8: 'An island at the southern edge of Egypt, famous for its hard granite.', fact: 'granite' },
  bubastis: { 6: 'Wide, green land by the sea.', 8: 'The delta is wide and flat. Farmers here bring in 1 extra grain each in a good year.', gift: 'Extra grain in good years', fact: 'bubastis' },
  hermopolis: { 6: 'A green place in the middle of Egypt. Families love it.', 8: 'The middle of the valley. This town became the capital of its region, so it grows faster.', gift: 'Grows faster', fact: 'hermopolis' },
  coptos: { 6: 'A road to the sea starts here. Traders come by!', 8: 'A desert road to the Red Sea starts here. Traders bring 3 extra grain each year.', gift: '3 extra grain every year', fact: 'coptos' },
  edfu: { 6: 'This town is good at keeping grain safe.', 8: 'Much later, Edfu had giant round grain stores. Your town starts with a store room.', gift: 'Comes with a store room', fact: 'edfu' },
};

// --- Every year -------------------------------------------------------------------------------------
export const FLOOD = {
  normal: { 6: 'A *good* flood! Lots of grain.', 8: 'A *good* flood! Rich mud, and plenty of grain.', 10: 'A *good* flood. Rich mud, and a full harvest.' },
  high: { 6: '*Too much* water! Some fields washed away.', 8: 'A *very high* flood! It washed some of the fields away.', 10: 'A *very high* flood. It wrecked some fields, so the harvest is smaller.' },
  low: { 6: 'Oh no, only *a little* water. Not much grain.', 8: 'A *low* flood. Many fields stayed dry, so there is little grain.', 10: 'A *low* flood. Fields without a canal stayed mostly dry.' },
};
/** The Sage's tips. {a} and {b} are town names. Level 12 gets none. */
export const TIPS = {
  feed: { 6: '{b} is hungry! Drag a boat from {a} to {b}.', 8: '{b} does not have enough grain! Touch {a}, drag to {b}, then let go.' },
  fewer: { 6: 'Memphis needs more farmers. Tap Memphis.', 8: 'Memphis is short of food. Tap it, and turn some builders back into farmers.' },
  bakery: { 6: 'Builders need bread. Tap Memphis and build a bakery!', 8: 'Builders need bread. Tap Memphis and build a bakery. One feeds 4 builders.' },
  /** After the first one of each. */
  bakery2: { 6: 'More builders need more bread. Tap Memphis and build another bakery!', 8: 'More builders need more bread. Tap Memphis and build another bakery.' },
  brewery2: { 6: 'Now more beer! Tap Memphis and build another brewery!', 8: 'Every bakery needs a brewery to match. Tap Memphis and build another one.' },
  brewery: { 6: 'Builders drink beer. Tap Memphis and build a brewery!', 8: 'Builders were paid in bread and beer. Tap Memphis and build a brewery. One serves 4 builders.' },
  builders: { 6: 'You can feed more builders. Tap Memphis and add some!', 8: 'You have bread and beer to spare. Tap Memphis and turn some farmers into builders.' },
  cutters: { 6: 'The pyramid needs pink stone. Tap Elephantine and pick stonecutters.', 8: 'The king’s room needs 6 loads of granite. Tap Elephantine and choose stonecutters.' },
  nocutters: { 6: 'That is enough pink stone! Tap Elephantine and make them farmers.', 8: 'You have all the granite you need. Tap Elephantine and turn the stonecutters back into farmers.' },
  granite: { 6: 'Send the pink stone! Drag from Elephantine to Memphis.', 8: 'Granite is ready. Drag a boat from Elephantine to Memphis.' },
  grain: { 6: '{a} has lots of grain. Drag a boat from {a} to Memphis!', 8: '{a} has grain to spare. Touch {a}, drag to Memphis, then let go.' },
  people: { 6: '{a} is full. Drag a boat to Memphis and send people!', 8: '{a} has more people than fields. Send some to Memphis by boat, to build.' },
  found: { 6: 'Let’s make a new town! Drag a boat from {a} to {b}.', 8: 'Time for a new town! Drag a boat from {a} to {b}. It takes 2 people and 4 grain.' },
  store: { 6: '{a} has too much grain. Tap it and build a store room!', 8: '{a} has so much grain that some will spoil. Tap it and build a store room.' },
  boat: { 6: 'More boats would help! Tap {a} and build one.', 8: 'There is more grain than your boats can carry. Tap {a} and build a boat.' },
  canal: { 6: 'Dry years are hard. Tap {a} and dig a canal!', 8: 'Another low flood will come one day. Tap {a} and dig a canal.' },
  done: { 6: 'Good job! Now finish the year.', 8: 'Everything is running well. Finish the year when you are ready.' },
};
/** The first time something new matters, the Sage says why before he says how. At level 12 this is the only help. {a} and {b} are town names. */
export const LESSONS = {
  bakery: { 6: 'Builders do not farm, so they need bread. Tap Memphis and build a bakery!', 8: 'Builders do not farm, so somebody must feed them. Tap Memphis and build a bakery.', 12: 'Builders eat but do not farm. A bakery and a brewery in Memphis feed 4 of them.' },
  cutters: { 6: 'New! Without pink stone, the top cannot be built. Tap Elephantine and pick stonecutters.', 8: 'New: granite! Without 6 loads, the pyramid stops halfway. Tap Elephantine and pick stonecutters.', 12: 'New: without 6 loads of granite, the pyramid stops halfway. Each stonecutter in Elephantine cuts 1 a year.' },
  granite: { 6: 'The pink stone is ready! Drag a boat from Elephantine to Memphis.', 8: 'The granite is cut! Drag a boat from Elephantine to Memphis. One boat holds 2 loads.', 12: 'Granite is ready in Elephantine. A boat holds 2 loads, so Memphis needs 3 trips.' },
  found: { 6: 'New! More towns grow more food. Drag a boat from {a} to {b}!', 8: 'New: start a town! More farmers grow more grain. Drag a boat from {a} to {b}.', 12: 'New: you can start towns at the empty circles. Each takes a boat, 2 people and 4 grain.' },
  store: { 6: 'New! Too much grain goes bad. Tap {a} and build a store room.', 8: 'New: a town keeps only 15 grain, and the rest spoils. Tap {a} and build a store room.', 12: 'New: a town keeps only 15 grain from year to year. With a store room it keeps 45.' },
  boat: { 6: 'New! Each boat sails once a year. Tap {a} and build one more.', 8: 'New: each boat makes only one trip a year. Tap {a} and build another boat.', 12: 'Each boat makes one trip a year. Another boat costs 6 grain.' },
  canal: { 6: 'New! A canal brings water in dry years. Tap {a} and dig one.', 8: 'New: with a canal, a low flood hurts less. Tap {a} and dig one.', 12: 'New: with a canal, every farmer brings in 1 extra grain in a low flood.' },
  people: { 6: 'New! {a} is full. Drag a boat to Memphis and send people to build!', 8: 'New: {a} has more people than fields. Drag a boat to Memphis, and send some to build.', 12: 'New: a town has fields for only 8 farmers. Extra people can build in Memphis.' },
};
/** The goals on the map: [picture, a few words for the map, the whole goal]. js/chapter/rules20.js counts them. */
export const GOALS = {
  builders: ['builder', 'Builders', { 6: 'Get 4 builders, with bread and beer', 8: 'Get 4 builders to work, with bread and beer' }],
  ship: ['boat', 'Send a boat', 'Send a boat to another town'],
  granite: ['granite', 'Granite', { 6: 'Bring 6 pink stones to Memphis', 8: 'Bring 6 loads of granite to Memphis' }],
  town: ['plus', 'Start a town', 'Start a new town'],
  half: ['stone', 'Reach halfway', 'Build half of the pyramid'],
  finish: ['pyramid', 'Finish it', 'Finish the pyramid'],
};
export const GOALS_SAY = { 6: 'These are your goals. Finish the pyramid before the 20 years are over!', 8: 'Here is your plan. Reach these goals, and the pyramid will be finished in time.' };
/** The report at the end of the year. {n} is a number. */
export const GRANITE_SOON = { 6: 'Good work! But look out: soon you need 6 pink stones from Elephantine, or the builders must stop.', 8: 'Good work! But look out: at halfway the builders need 6 loads of granite in Memphis. Get it from Elephantine soon.', 12: 'The pyramid stops at halfway unless 6 loads of granite have reached Memphis.' };

/** The big pyramid screen. {me} children, {high} meters, {done} percent, {real} blocks. */
// --- THE ARTS: the crew's name and its mark, after year 1 -------------------------------------------------------
export const CREW = {
  name: { 6: 'Your builders are a team now. Every team needs a name! Pick one.', 8: 'Your builders are a crew now. Real crews had names, and used the king’s name in them. What will yours be called?', 10: 'Your builders are a crew now. Real crews had names, often with the king’s name in them. Some were funny! What will yours be called?' },
  names: [['Stars of Khufu', 'star'], ['Hippos of Khufu', 'hippo'], ['Crocodiles of Khufu', 'crocodile'], ['Cats of Khufu', 'cat']],
  paint: {
    6: 'Now paint your team’s mark on this block! Draw with your finger. Or pick a shape and tap the block.',
    8: 'Real crews put their names on the stones in red paint. Paint a mark for the {crew}! Draw with your finger, or pick a shape and tap the block.',
    10: 'Real crews put their names on the stones in red paint. Design a mark for the {crew}. Keep it simple, so that everyone can spot it from far away. Draw, or tap to add a shape.',
    12: 'Crews put their names on stones in red paint. The groups inside a crew each had one picture sign, with a meaning such as “strong”. Design a mark that says what the {crew} are like, with as few lines as you can.',
  },
  full: 'Your block is full of paint! Tap Undo to make room.',
};
export const SIZE = {
  mark: { 6: 'Look, your mark!', 8: 'Look, the mark of the {crew}!' },
  title: 'The pyramid, at its real size',
  block: { 6: 'This is you, next to one real block. It is taller than you!', 8: 'This is you, beside a block from the bottom layer. It is about 1.5 meters high! Higher up, the blocks get smaller.', 10: 'This is you, beside a block from the bottom layer, about 1.5 meters high. Layers near the top are only a little over half a meter. 1 stone in your game stands for about {real} real blocks!' },
  crew: { 6: 'Heave! Teams pulled the blocks on wooden sleds.', 8: 'Teams pulled the blocks on sleds, with no iron tools. They probably used ramps, but nobody knows for sure what the ramps looked like.', 10: 'Teams pulled the blocks on sleds. They had no iron and no pulleys. They probably used ramps, but experts still argue about the shape.' },
  whole: { 6: 'Can you still find yourself? Look for the arrow! {me} of you could stand on top of each other to reach the top.', 8: 'Can you still find yourself? The finished pyramid is 147 meters high. It would take {me} of you, standing on top of each other, to reach the top!', 10: 'The finished pyramid is 147 meters high, and each side is 230 meters long. It would take {me} of you, standing on top of each other, to reach the top.' },
  so: { none: 'No stones yet. The dotted line shows how big it will be.', some: { 6: 'You have built {done}%.', 8: 'You have built {done}%, and it is {high} meters high.', 10: 'You have built {done}%, and it is {high} meters high.' },
    ramp: { 6: '', 10: ' The shape of the ramp is a guess.' }, first: 'You have laid the first stones!', all: 'It is finished: 147 meters high!' },
  stops: [['block', 'One block', 'stone'], ['crew', 'The builders', 'builder'], ['whole', 'All of it', 'pyramid']],
};
export const PLAN12 = 'Plan your year. Tap a town or the pyramid, or drag a boat from one town to another.';
export const HUNGRY = { 6: 'Wait! Some people have no food: {towns}. Send grain first?', 8: 'Wait! There is not enough grain in {towns}. Families will leave. You could send grain, or turn builders into farmers.', 12: 'There is not enough grain in {towns}. Finish the year anyway?' };

// --- Boats: the current goes north, and the wind goes south ---------------------------------------------------
export const SAIL = {
  ask: { north: { 6: 'This boat goes north, the way the river flows. Sail up or sail down?', 8: 'This boat is going north, the same way the river flows. The wind blows south. Should the sail be up or down?' },
    south: { 6: 'This boat goes south, against the river. The wind can push it! Sail up or sail down?', 8: 'This boat is going south, against the river. The wind blows south. Should the sail be up or down?' } },
  yes: { north: { 6: 'Yes! The river carries you. Row, row!', 8: 'Yes! Sail down. The river carries you north, and the crew rows.', 10: 'Yes! Sail down, and drift north with the current. In Egyptian writing, a boat with its sail down meant “travel north”.' },
    south: { 6: 'Yes! The wind pushes you up the river. Whoosh!', 8: 'Yes! Sail up. The wind blows you south, against the river.', 10: 'Yes! Sail up. In Egyptian writing, a boat with its sail up meant “travel south”.' } },
  no: { north: { 6: 'Oops! The wind pushes the boat back. Try the other way!', 8: 'The wind catches the sail and pushes you back. Try the other way.' },
    south: { 6: 'Oops! The river pushes the boat back. Try the other way!', 8: 'Without a sail, the river pushes you back. Try the other way.' } },
};

// --- Surprises. The first choice is always there. `real` is told afterwards, and is a checked fact -------------------------
export const EVENTS = {
  hippo: { icon: 'hippo', title: 'Hippo in the fields!', say: { 6: 'Munch, munch! A hippo is eating the grain at {town}!', 8: 'A hippo came out of the river at night and is eating the grain at {town}!' },
    options: [{ id: 'chase', label: 'Chase it with drums', note: '3 builders are busy this year', icon: 'drum' }, { id: 'leave', label: 'Let it eat', note: 'Lose 5 grain at {town}', icon: 'basket' }],
    real: { 6: 'Real hippos did this too!', 8: 'Real hippos could eat a farmer’s whole field in a night. One old papyrus complains about it!' }, fact: 'hippo' },
  stuck: { icon: 'boat', title: 'A boat is stuck!', say: { 6: 'Bump! A boat is stuck in the sand.', 8: 'The water is low, and a boat is stuck on a sandbank.' },
    options: [{ id: 'pull', label: 'Pull it free', note: '3 builders are busy this year', icon: 'builder' }, { id: 'wait', label: 'Wait for more water', note: 'One boat fewer this year', icon: 'water' }],
    real: { 6: 'Real crews moved stone by boat too.', 8: 'We know about real boat crews! An inspector named Merer kept a diary of his 40 boatmen, bringing white stone for this very pyramid.' }, fact: 'merer' },
  stone: { icon: 'stone', title: 'Good stone close by!', say: { 6: 'Hooray! The builders found good stone right next to the pyramid.', 8: 'The builders found a fine bed of limestone right beside the pyramid. That is 6 extra loads!' },
    real: { 6: 'Most of the real stones came from close by.', 8: 'Most of the real pyramid’s stone was cut right there at Giza. The smooth white outside came by boat from Tura, across the river.' }, fact: 'limestone' },
  cedar: { icon: 'boat', title: 'Ships full of wood!', say: { 6: 'Big ships bring wood from far away. You get a new boat!', 8: 'Ships arrive from across the sea with strong cedar wood. Your carpenters build an extra boat!' },
    real: { 6: 'Real cedar wood came by sea too.', 8: 'King Khufu had a real cedar ship, 43 meters long. It was buried beside his pyramid, and people found it again in 1954.' }, fact: 'cedar' },
  feast: { icon: 'bread', title: 'A big feast?', say: { 6: 'The builders want a party! Should we have a feast?', 8: 'The new year is coming, and the builders hope for a feast. People from other villages would come to join you.' },
    options: [{ id: 'yes', label: 'Have a feast', note: 'Uses 6 grain in Memphis. 3 people join', icon: 'bread' }, { id: 'no', label: 'Not this year', note: 'Keep the grain', icon: 'pit' }],
    real: { 6: 'Real builders had feasts with meat!', 8: 'Bones found in the real builders’ town show that they ate beef, sheep and goat, probably at feasts.' }, fact: 'feast' },
  doctor: { icon: 'family', title: 'Hurt builders', say: { 6: 'Ouch! Some builders got hurt. Can we help them?', 8: 'A stone slipped, and some builders are hurt. They need time and care to get better.' },
    options: [{ id: 'care', label: 'Care for them well', note: 'Uses 3 grain in Memphis', icon: 'basket' }, { id: 'rest', label: 'Let them rest at home', note: '3 builders miss this year', icon: 'hut' }],
    real: { 6: 'Real builders had doctors to help them.', 8: 'The real builders had medical care. Building a pyramid was hard, dangerous work.' }, fact: 'doctor' },
};
export const SAND = {
  say: { 6: 'The stones are so heavy! We pull them on a wooden sled. Which sand is easiest to pull on?', 8: 'Builders pull heavy stones on wooden sleds. Which sand makes pulling easiest? Let’s test it!', 12: 'A sledge plows into dry sand and heaps it up in front. How would you prepare the sand?' },
  options: [{ id: 'damp', label: 'A little wet', icon: 'damp' }, { id: 'dry', label: 'Dry', icon: 'sand' }, { id: 'soaked', label: 'Soaking wet', icon: 'water' }],
  no: { dry: { 6: 'Dry sand piles up in front of the sled. Too hard! Try again.', 8: 'Dry sand heaps up in front of the sled and blocks it. Try another.' }, soaked: { 6: 'Too much water! The sand is mushy. Try again.', 8: 'Too much water, and the sand stops holding together. Try another.' } },
  yes: { 6: 'Yes! A little water makes the sand firm. Now your builders work faster!', 8: 'Yes! A little water makes sand grains stick together, so the sled slides. It takes only half the pull! From now on, every 4 builders bring 1 extra stone.', 10: 'Yes! Water forms tiny bridges between the grains, so the sand stays firm. Scientists measured it in 2014: the right dampness halves the pull. Every 4 builders now bring 1 extra stone.' },
};

// --- Questions from the Sage. The first answer is the right one ------------------------------------------------------
export const QUESTIONS = {
  5: {
    6: { q: 'What did the builders eat?', o: [['Bread', 'bread'], ['Stone', 'stone']], hint: 'It comes out of an oven.', yes: 'Yes! Bread, and they drank beer.' },
    8: { q: 'How were pyramid builders paid?', o: [['With bread and beer', 'bread'], ['With gold coins', 'star'], ['With pyramids', 'pyramid']], hint: 'Egypt had no coins yet. What do hungry workers need?', yes: 'Yes! Broken bread pots and beer jars are the most common pots found in their town.' },
    10: { q: 'Diggers found hundreds of thousands of pieces of big clay bread pots at Giza. What does that tell us?', o: [['A great many workers were fed there', 'bread'], ['The pyramid was made of clay', 'pyramid'], ['Egyptians did not like bread', 'quiet']], hint: 'Who would need that much bread?', yes: 'Yes! Broken pots are clues. That much bread means thousands of mouths.' },
    12: { q: 'Which kind of evidence best shows how the pyramid builders were fed?', o: [['Bakeries and food bones in their town', 'bread'], ['A story written 2,000 years later', 'book'], ['The size of the pyramid', 'pyramid']], hint: '', yes: 'Yes. Things left behind by the workers themselves are stronger evidence than a story written about 2,000 years later.' },
  },
  10: {
    6: { q: 'Which way does the river push a boat?', o: [['To the sea', 'sea'], ['To the mountains', 'mountain']], hint: 'Rivers run down to the sea.', yes: 'Yes! The Nile flows to the sea.' },
    8: { q: 'You want to sail south, against the river. What helps you?', o: [['The wind', 'sea'], ['The current', 'water'], ['The sun', 'sun']], hint: 'It fills the sail.', yes: 'Yes! The wind usually blows south, so boats could go both ways.' },
    10: { q: 'Why was the Nile such a good road?', o: [['The current goes north and the wind blows south', 'boat'], ['It was frozen in winter', 'water'], ['It was short', 'down']], hint: 'Think of what pushes a boat each way.', yes: 'Yes! Boats could drift one way and sail the other.' },
    12: { q: 'Granite came more than 900 kilometers from Aswan to Giza. Why was that possible?', o: [['Boats could float heavy loads down with the current', 'boat'], ['Egypt had paved highways', 'stone'], ['Granite is light', 'granite']], hint: '', yes: 'Yes. Water carries weight that would be terribly hard to drag, and the current ran the right way.' },
  },
  15: {
    6: { q: 'A baker makes bread. Who grows the grain?', o: [['The farmer', 'wheat'], ['The hippo', 'hippo']], hint: 'Who works in the fields?', yes: 'Yes! No farmers, no bread, no pyramid.' },
    8: { q: 'What happens if everyone becomes a builder?', o: [['Nobody grows food', 'wheat'], ['The river stops', 'water'], ['The pyramid gets smaller', 'pyramid']], hint: 'Who would work in the fields?', yes: 'Yes! Spare food from farmers is what lets other people build.' },
    10: { q: 'What had to come first, before Egypt could build pyramids?', o: [['Farms that grew more food than farmers ate', 'wheat'], ['Iron tools', 'builder'], ['Money made of paper', 'book']], hint: 'Builders eat, but they don’t farm.', yes: 'Yes! Spare food lets some people do other jobs.' },
    12: { q: 'Experts disagree about how many people built the pyramid. Why?', o: [['No exact record survives, so they work it out from clues', 'book'], ['Nobody has ever studied it', 'quiet'], ['The number changes every year', 'sun']], hint: '', yes: 'Yes. Herodotus was told 100,000. Mark Lehner, who dug up the builders’ town, thinks about 20,000 at a time, and others say fewer than 10,000.' },
  },
};

// --- The end ----------------------------------------------------------------------------------------------------
export const ENDINGS = {
  great: { name: 'The Great Pyramid', say: { 6: 'You did it! The pyramid is done, and nobody went hungry!', 8: 'You finished the pyramid, and every town had enough to eat. King Khufu is amazed!' } },
  hard: { name: 'The Hard-Won Pyramid', say: { 6: 'You did it! The pyramid is done. But some people went hungry.', 8: 'You finished the pyramid! But some families went hungry on the way. Was it worth it?', 12: 'The pyramid stands, but families went hungry to build it. A leader has to live with choices like that.' } },
  towns: { name: 'The Land of Many Towns', say: { 6: 'The pyramid is not done. But look at all your towns!', 8: 'The pyramid is not finished, but Egypt is full of busy towns. Maybe that is a better thing to leave behind!' } },
  almost: { name: 'The Almost Pyramid', say: { 6: 'So close! The pyramid is almost done.', 8: 'Time is up, and the pyramid is so close! The next king may have to finish it.' } },
  base: { name: 'The Little Stone Hill', say: { 6: 'The pyramid is still small. That is okay! Try again?', 8: 'Time is up, and the pyramid has only begun. Great builders learn by trying, so try again!' } },
};
export const WHATIF = {
  ask: { 6: 'What if you could play it again? What would you change?', 8: 'What if you could go back? Pick one thing to change.' },
  options: [['More canals', 'ditch'], ['More store rooms', 'pit'], ['More boats', 'boat'], ['More bakers and brewers', 'bread']],
};
export const TIMELINES = { 6: 'These cards tell your story. Flip each one to see the real Egypt!', 8: 'Each card tells a part of your story. Flip it to see the real Egypt. What is the same, and what is different?' };
export const JOURNAL = {
  intro: { 6: 'Now your journal! Pick a picture and a word.', 8: 'Write in your journal, so you remember what you did.' },
  pictures: ['pyramid', 'boat', 'bread', 'granite', 'hippo', 'family'], words: ['big', 'busy', 'hungry', 'happy', 'clever'],
};
export const END = { 6: 'What a story! Every game is different. Play again soon!', 8: 'Your 20 years are in the book. The floods and surprises change every time, so another game will be a new story.' };
