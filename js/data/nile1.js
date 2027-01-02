/* The What If Atlas: all the words in the Nile, chapter 1.
 * TAG: DATA-NILE1
 * Text is written for ages 6, 8, 10 and 12: { 6: '…', 8: '…' }. A missing age uses the next
 * younger one. Facts used here are listed, with sources, in js/data/facts.js. */

export const JOBS = { river: 'Explorer', settle: 'Explorer', home: 'Builder', soil: 'Scientist', pot: 'Artist', song: 'Musician', year: 'Farmer', idea: 'Leader', timelines: 'Historian', journal: 'Storyteller' };

// --- 1. THE RIVER ------------------------------------------------------------------
export const RIVER = {
  intro: {
    6: 'This is the Nile. It is a very long river. Every summer it got so full that it spilled over the land! But it hardly ever rains in Egypt. Where did all that water come from? Tap the map!',
    8: 'This is the Nile, one of the longest rivers in the world. Every summer it flooded Egypt, even though it hardly ever rains there. Where did the flood start? Tap a place on the map.',
    10: 'Every summer the Nile rose and flooded Egypt, a desert land with almost no rain. The water had to come from somewhere else. Study the map. Where did the flood begin?',
    12: 'Every summer the Nile flooded Egypt, a land with almost no rain. Ancient people argued about why. Use the mountains and rivers on this map: where did most of the flood begin?',
  },
  wrong: {
    sea: { 6: 'That is the sea. The river ends there. Look for tall mountains!', 8: 'The Nile ends at the sea. Rivers start on higher land. Look for mountains.', 10: 'That is where the Nile ends. Water runs downhill, so look for high land.', 12: 'That is the mouth of the river. Try again.' },
    victoria: { 6: 'Good try! Some water comes from this big lake. But the flood came from tall mountains. Can you find them?', 8: 'Good thinking! Water from Lake Victoria does feed the Nile. The flood came from somewhere with more mountains.', 10: 'A strong guess. This lake feeds the White Nile all year. The sudden summer flood came down a different branch.', 12: 'Reasonable. Lake Victoria feeds the White Nile, but the summer flood came down a different branch.' },
  },
  right: {
    6: 'Yes! Summer rain falls on the mountains of Ethiopia. Watch the water go!',
    8: 'Yes! Heavy summer rain falls on the mountains of Ethiopia. Watch it run all the way to Egypt.',
    10: 'Yes! Summer rains pour onto the highlands of Ethiopia and rush down the Blue Nile.',
    12: 'Correct. Monsoon rains hit the Ethiopian highlands in summer, and the Blue Nile carried most of the flood’s water and mud.',
  },
  after: {
    6: 'The river runs down from the mountains, all the way to the sea.',
    8: 'Look, the river runs north, up the map. Water always flows downhill, and here the high land is in the south.',
    10: 'Notice that the Nile flows north, which looks like “up” on a map. Water follows the slope of the land, not the way we draw maps.',
    12: 'The Nile flows north because the land slopes that way. Winds usually blow south, so later Egyptians could drift north and sail back south.',
  },
};

// --- 2. WHERE TO SETTLE ---------------------------------------------------------------
export const SITES = {
  merimde: { name: 'Merimde', at: [30.85, 30.317], side: 'left', icon: 'wheat', gift: 'Wide, flat land. A normal flood covers 8 fields, not 6.',
    say: { 6: 'This is the edge of the delta. It is wide and flat. Lots of room for fields!', 8: 'This is the edge of the delta, where the river spreads out. The land is wide and flat, so the flood reaches more fields.', 10: 'This is the edge of the delta, where the Nile splits into branches. On such wide, flat land, a normal flood reaches two more fields.' },
    real: 'People really did farm at Merimde, in about 5000 to 4000 BCE. They grew wheat and barley and lived in small round huts.', fact: 'merimde' },
  faiyum: { name: 'Faiyum lake', at: [30.62, 29.49], side: 'left', icon: 'fish', gift: 'Fish! Steer a boat and catch extra food each year. Big floods bring more fish.',
    say: { 6: 'This is the lake. Splash! It is full of fish to eat.', 8: 'This big lake rises with the Nile. There are plenty of fish, so you would get extra food every year.', 10: 'The Faiyum lake is joined to the Nile and rises with it. Fishing here would give you extra food every year.' },
    real: 'People really did farm by this lake, more than 6,000 years ago. They ate lots of fish, and kept grain in pits lined with basketwork.', fact: 'faiyum' },
  badari: { name: 'Badari', at: [31.415, 26.993], side: 'right', icon: 'water', gift: 'A narrow valley, where the water rises higher. Even a low flood covers 4 fields, not 2.',
    say: { 6: 'This is the long, thin valley. The water climbs high here!', 8: 'The valley is narrow here. The flood has less room to spread out, so the water rises higher.', 10: 'The valley is narrow here. The flood cannot spread far, so it rises higher. That could help you, or hurt you.' },
    real: 'The first farmers we know of in southern Egypt lived around Badari, in about 4400 to 4000 BCE. They lived in small villages of light huts.', fact: 'badari' },
  desert: { name: 'Open desert', at: [28.7, 27.4], side: 'above',
    say: { 6: 'Oh no, it is so dry here! There is no water to drink. Let’s go back and find the river.', 8: 'There used to be more rain here, but it is fading away. Your wells are drying up. The village must move toward the Nile. Pick again!', 10: 'Long ago this land had more rain. Now the rains are fading, and people are leaving for the Nile. Your village has to do the same. Choose again.', 12: 'From about 5300 BCE the rains here faded and people moved toward the Nile. Your village runs out of water and must do the same. Choose again.' }, fact: 'desert' },
};
export const SETTLE = {
  6: 'It is about 7,000 years ago. You lead a village. Where will you live? Tap a place!',
  8: 'It is about 7,000 years ago. There are no kings and no pyramids yet. You lead 3 families who need a home. Look at the land, then tap a place.',
  10: 'It is about 7,000 years ago, long before the pharaohs. You lead 3 families looking for a place to farm. Green is land the flood can reach. Where will you settle?',
  12: 'It is about 7,000 years ago, long before the pharaohs. You lead 3 families. Each place has its own strengths and dangers, and nobody will tell you which is best. Where will you settle?',
};

// --- 3. WHERE TO BUILD ----------------------------------------------------------------
export const HOMES = [
  { id: 'bank', label: 'By the water', note: 'Easy to fetch water and fish', icon: 'water', real: 'close to the water',
    say: { 6: 'You build by the water. Splash splash!', 8: 'You build by the water. It is easy to get a drink. I wonder how high the river gets?', 12: 'You build by the water. Convenient, for now.' } },
  { id: 'high', label: 'On high ground', note: 'A climb, but close to the fields', icon: 'hill', real: 'on high ground by the fields',
    say: { 6: 'You build up on the hill. What a view!', 8: 'You build on high ground beside the fields. It is a climb, but you can see the whole river.' } },
  { id: 'desert', label: 'Far in the desert', note: 'Far from any flood, and far from the fields', icon: 'sand', real: 'far out in the desert',
    say: { 6: 'You build far from the river. It is a long, hot walk!', 8: 'You build far from the river. The long walk leaves less time to farm, so you plant 1 or 2 fewer fields each year.' } },
];
export const BUILD = {
  6: 'Now build your huts! Where should they go?',
  8: 'Time to build huts from sticks and reeds. Where should they go? Remember that the river rises every summer.',
  10: 'Time to build huts from sticks and reeds. Think about water, fields and the summer flood. Where should they go?',
  12: 'Choose where to build. Water, distance and danger all matter.',
};

/** On the playable map, where players choose a tile for every hut. */
export const PLACE = {
  start: { 6: 'This is your land! Tap where you want each hut.', 8: 'Here is your land, seen from above. Tap a tile for each hut. Hills, low land or desert: you choose.', 10: 'Here is your land, seen from above. Choose a tile for each hut. You can mix hills, low land and desert.', 12: 'Choose a tile for each hut.' },
  again: { 6: 'Build your huts again! Where should they go?', 8: 'Time to rebuild. Tap a tile for each hut that washed away.', 12: 'Rebuild the huts you lost.' },
  welcome: { 6: 'Your new friends need a hut. Tap a tile!', 8: 'Your new neighbors need somewhere to live. Tap a tile for each new hut.' },
  move: { 6: 'Up we go! Tap the hills to move your huts.', 8: 'Time to move! Tap a hill for each hut.' },
};

// --- 4. THE FLOOD SOIL EXPERIMENT -------------------------------------------------------
export const SOIL = {
  /** The scientist pops up. */
  meet: {
    6: 'Hi! I’m a scientist. I love to ask questions and test them. Let’s test some soil!',
    8: 'Hello! I’m a scientist. When I wonder about something, I test it. Today I wonder which soil grows the best wheat. Will you help me?',
    10: 'Hello! I’m a scientist. I don’t just guess, I test. Which soil grows the best wheat? Help me run an experiment.',
  },
  intro: {
    6: 'Let’s be scientists! I have two pots. One has desert sand. One has mud from the flood. Which one will grow the best wheat? Take a guess!',
    8: 'Before you plant, let’s test the soil. One pot has desert sand and one has flood mud. Which will grow the best wheat? A scientist’s guess is called a prediction.',
    10: 'Before you risk your seeds, run a test. We have desert sand, flood mud, and a half-and-half mix. Which will grow the best wheat? Make a prediction.',
  },
  fair: { q: 'To make the test fair, only ONE thing may be different. What should it be?', options: ['The soil', 'The amount of water', 'The amount of sun'], hint: 'We want to find out about the soil. If the water or sun changed too, we would not know which one made the difference.' },
  pour: { 6: 'Now give each pot the same water. Tap each pot!', 8: 'Give each pot the same amount of water. Tap each pot, and watch what drips out of the bottom.', 12: 'Same seeds, same sun, same water. Tap each pot and compare how much water runs straight through.' },
  poured: { 6: 'Look! The water ran right out of the sand. The mud kept it!', 8: 'Most of the water ran straight through the sand. The mud held on to it!', 10: 'Most of the water ran through the sand. The more flood mud in the pot, the more water stayed.' },
  right: { 6: 'You guessed it! The mud grew big, tall wheat.', 8: 'Your prediction was right! The flood mud grew the tallest wheat.', 10: 'Your prediction was right. The more flood mud, the better the wheat grew.' },
  wrong: { 6: 'Surprise! The mud grew the biggest wheat. Now we know!', 8: 'Surprise! The flood mud won. Being wrong is how scientists learn new things.', 10: 'The flood mud won. A prediction that turns out wrong still teaches you something.' },
  why: {
    6: 'Mud holds water, and it is full of food for plants. The river gives it to you for free!',
    8: 'Sand has big grains, so water runs through the gaps. Mud has tiny grains that hold water and plant food. Every flood brings more.',
    10: 'Sand grains are big, with big gaps, so water drains away. The silt and clay in mud are tiny, so they hold more water and more plant food. Each flood left a fresh layer.',
    12: 'Grain size is the key. Fine sand holds up to about 1 inch of water for plants in each foot of soil. Silt loam, a soil rich in silt, holds about 2 to 2½ inches. Each flood also brought fresh plant food.',
  },
  home: 'Try it at home: with a grown-up, poke holes in two paper cups. Fill one with sand and one with garden soil. Pour the same water into each. Which one drips more? The steps are in the Hands On folder.',
};

// --- 5. THREE YEARS OF FARMING ------------------------------------------------------------
export const YEAR = {
  start: {
    1: { 6: 'Summer is here. The river is about to rise!', 8: 'It is summer, the flood season. Later Egyptians called it Akhet. Let’s see how high the river comes.', 10: 'Summer: the flood season, which later Egyptians called Akhet. Nobody can control how high the river comes.' },
    2: { 6: 'A new year! How high will the river go this time?', 8: 'A new year begins. No two floods are the same. How high this time?', 10: 'Year two. Every flood is different, and your village has to live with whatever comes.' },
    3: { 6: 'One more year. Here comes the river!', 8: 'The third year. Did you save some food? Here comes the river.', 10: 'The third and last year of this chapter. Your choices so far are about to be tested.' },
  },
  /** Year 1 for someone who has played before. */
  again: { 6: 'Summer is here again! But the river has a surprise. It will not do the same as last time!', 8: 'It is summer, the flood season. Last time does not tell you what comes now, because the floods are a surprise in every game!', 10: 'Summer: the flood season. The floods are different in every game, so last time’s plan may not work.', 12: 'The flood season. Expect different floods from last time.' },
  /** The level of the flood stands between stars, which makes it bold. */
  flood: {
    normal: { 6: 'The water is *just right*! It covers the low fields.', 8: 'A *good* flood! The water covers the lower fields, but not the high ones.', 10: 'A *good* flood: high enough to water the lower fields, and low enough to be safe.' },
    high: { 6: 'Whoa! The water is *very high*! It covers everything!', 8: 'A *huge* flood! The water covers every field, and keeps rising.', 10: 'A *very high* flood. Every field is under water. That means plenty of mud, and plenty of danger.' },
    low: { 6: 'Uh oh. The river is *very low* this year.', 8: 'A *low* flood. The water hardly reaches the fields. There will not be much mud.', 10: 'A *weak* flood. Most fields stay dry, so they get no new mud. This is how hungry years began.' },
  },
  damage: { safe: { 6: 'Your huts are safe and dry. Good thinking!', 8: 'Your huts are safe above the water. Good planning!', 10: 'Your huts stay dry, well above the flood.' } },
  map: { 6: 'Look at your map! The water is covering the land. The hills stay dry!', 8: 'Here is the flood on your map. See how the hills stay dry, like islands?', 10: 'Here is the same flood on your map. Compare the low land with the hills.', 12: 'Here is the flood on your map. See which tiles it reached.' },
  mud: { 6: 'Now the water goes down. Look! It left dark mud behind.', 8: 'The water sinks back into the river and leaves a fresh layer of dark mud on the fields.' },
  cut: { 6: 'The wheat is ready! Tap it to cut it.', 8: 'The wheat is ripe! Tap each field to harvest it.' },
  /** The fishing game on the Faiyum lake, by the flood. */
  fish: {
    low: { 6: 'The lake is small this year. Drag to steer your boat. Watch out for the sand!', 8: 'A low flood makes a small, shallow lake. Drag to steer your boat to the fish, and go around the sand.' },
    normal: { 6: 'Time to fish! Drag to steer your boat to the fish.', 8: 'A good flood filled the lake. Drag to steer your boat to the fish.' },
    high: { 6: 'So much water, and so many fish! Drag to steer your boat.', 8: 'The huge flood made the lake wide and deep. Your boat is fast, and there are lots of fish! Drag to steer.' },
  },
  caught: {
    low: { 6: 'Just one fish. Less water means less room for fish.', 8: 'Just one fish this year. In shallow water, fish have less food and fewer places to lay eggs.', 10: 'Just one fish. A low flood leaves fish less food and fewer places to lay eggs. On big rivers in Africa, a weak flood often means a small catch the next year too.' },
    normal: { 6: 'Two fish! The flood gives fish room to grow.', 8: 'Two fish! When the flood spreads out, fish find more food and places to lay eggs.', 10: 'Two fish! A flood spreads over the land, and there fish find food and places to lay eggs.' },
    high: { 6: 'Four fish! More water means more room for baby fish.', 8: 'Four fish! A big flood can wreck huts, but fish love it. They get more food and more places to lay eggs.', 10: 'Four fish! A big flood helps fish feed, grow and breed. On big rivers in Africa, scientists found the best catches often come the year after a big flood.' },
  },
  hill: { 6: 'No mud up here! Try the low land.', 8: 'The flood never reaches the hills, so there is no mud here. Try the low land.' },
  ditch: { 6: 'Your ditch works! It brings water to more fields.', 8: 'Your ditch works! It leads water to 4 more fields.', 10: 'Your ditch carries the little water there is to 4 more fields.' },
  sow: {
    6: 'The water went down. Look at the dark mud! Tap where you want to plant.',
    8: 'The water has gone down and left dark, wet mud. This is the growing season. Tap the fields to plant your seeds.',
    10: 'The water is down. Now it is Peret, the growing season. Tap the fields where your families should plant.',
    12: 'The water is down. Plant your fields.',
  },
  dry: { 6: 'That field is dry sand. Remember the pots! Look for dark mud.', 8: 'That field got no mud this year. Think back to the experiment.' },
  harvest: { 6: 'Harvest time! Count your food.', 8: 'Harvest season, called Shemu! Time to cut the wheat and count the food.', 10: 'Shemu, the harvest season. Each muddy field gives 2 bundles of wheat. It takes 2 dry fields to give just 1.' },
  share: { 6: 'Touch the basket. Drag food to a family, then let go. Feed everyone!', 8: 'Each family needs 2 pieces of food. Touch the basket, drag food to a family, then let go.', 10: 'Each family needs 2 pieces a year. Touch the basket, drag food to a family, then let go.', 12: 'Each family needs 2 pieces a year. Touch the basket, drag food to a family, then let go. Store what is left.' },
  full: { 6: 'They are full! Try someone else.', 8: 'That family has enough. Who else is hungry?' },
  helped: { 6: 'You were short of food, but your neighbors remembered you. They put more in your basket!', 8: 'There was not enough to eat, but the neighbors you helped add food to your basket. Kindness came back!' },
  spare: { 6: 'You have food left over! You can save it, or invite a new family to live with you.', 8: 'You have grain left over. Save it in a pit for a bad year, or use 3 bundles to welcome a new family who can farm more fields.', 10: 'You have a surplus: more food than you need. Store it for a bad year, or spend 3 bundles to welcome a new family. More farmers can plant more fields, but they also eat more.', 12: 'You have a surplus. Store it, or spend 3 bundles on each new family. More families plant more and eat more. You do not know what the next flood will bring.' },
  short: { 6: 'There is not enough food. A family has to go and look for more. Next time, save some!', 8: 'There is not enough to eat. Some of your people leave to look for food. Saved grain would have helped.', 10: 'The food runs out, and some of your people have to leave. Stored grain is what carries a village through a year like this.' },
  saved: { 6: 'Phew! You had food saved. Everyone can eat!', 8: 'The harvest was small, but your saved grain feeds everyone. Well planned!', 10: 'The harvest was too small, but your stored grain made up the difference.' },
};
/** When water reaches huts: how many huts, how many there were, and how much food was lost. */
export const WASHED = (huts, all, lost) => {
  const some = huts === 1 ? 'one of your huts' : `${huts} of your huts`, which = huts === all ? 'every hut' : some, it = huts === 1 ? 'it' : 'them';
  return {
    6: `Oh no! The water got into ${which}${lost ? ' and spoiled some food' : ''}! We will build ${it} again.`,
    8: `The flood pours through ${which}!${lost ? ` ${lost} saved ${lost === 1 ? 'bundle is' : 'bundles are'} ruined.` : ''} When the water goes down, you can build ${it} again.`,
    10: `The flood washes away ${which}.${lost ? ` You lose ${lost} stored ${lost === 1 ? 'bundle' : 'bundles'} of grain.` : ''} You will have to rebuild when the water goes down. Is there a safer place?`,
    12: `The flood washes away ${which}.${lost ? ` Stored grain lost: ${lost}.` : ''} You will have to rebuild.`,
  };
};
/** How to say each flood in the story of a game. */
export const FLOODS = { normal: 'a *good* flood', high: 'a *very high* flood', low: 'a *low* flood' };

// --- THE ARTS: A PAINTED POT AND A HARVEST SONG --------------------------------------------
export const POT = {
  intro: { 6: 'Your village has food, so now there is time to make art! Let’s make a pot out of river clay. Pick a shape.', 8: 'The harvest is in, and there is time to make something beautiful. Shape a pot from river clay. Which shape do you like?', 10: 'The harvest is in, and now there is time for art. People here shaped pots by hand, without a potter’s wheel. Choose a shape.' },
  shapes: [['jar', 'Round jar'], ['bowl', 'Wide bowl'], ['tall', 'Tall pot']],
  bake: { 6: 'Now bake it in the fire! How should it look?', 8: 'Now bake it in the fire. Air changes the color of the clay! How will you bake yours?', 10: 'Now fire it. Air changes the color of clay: plenty of air turns it red, and no air turns it black. How will you fire yours?' },
  bakes: [['black', 'Black on top', 'Bury the top in ash, where there is no air'], ['red', 'Red all over', 'Let the air get all around it']],
  baked: {
    black: { 6: 'Wow! The top turned black, because no air got in.', 8: 'The buried part got no air, so it turned black. The rest got air and turned red. That is art and science together!' },
    red: { 6: 'Wow! It turned red, because the air got all around it.', 8: 'Air got to every side, so the whole pot turned red. That is art and science together!' },
  },
  paint: {
    6: 'Now paint your pot! Pick a color and draw with your finger. Or pick a pattern and tap the pot.',
    8: 'Now paint it! The red and yellow come from earth called ochre, the white from chalk and the black from soot. Draw with your finger, or pick a pattern and tap the pot.',
    10: 'Now decorate it. Red and yellow ochre are colored earth, white is chalk, and black is soot from a fire. Draw with your finger, or tap to add a pattern. What will your pot say about your village?',
    12: 'Decorate it with ochre, chalk and soot. Could someone thousands of years from now learn something about your village from this pot?',
  },
  full: 'Your pot is full of paint! Tap Undo to make room.',
  done: { 6: 'What a beautiful pot! It goes in your journal.', 8: 'What a beautiful pot! There is no other like it in the world. It goes in your journal.' },
  real: {
    6: 'Real people in Egypt made pots like this, long ago. They painted boats and birds, too!',
    8: 'Potters around Badari really made red pots with black tops. Later, in about 3500 to 3300 BCE, people painted boats, birds and water on their pots.',
    10: 'Potters around Badari really made red pots with black tops. At Merimde, someone made a painted clay head, one of the oldest human faces ever found in Egypt. By about 3500 to 3300 BCE, pots showed boats, people and birds.',
  },
};
export const SONG = {
  intro: { 6: 'The last harvest is in. Time for a party! Let’s make a song.', 8: 'Three years of farming are done, and the village has a harvest party. You are the musician!', 10: 'Three years of farming are done, and the village has a harvest party. No tunes from ancient Egypt were written down in a way we can read, so this song is yours to make up.' },
  make: { 6: 'Tap the squares to add sounds. Then tap Play!', 8: 'Each row is a sound, and each square is a beat. Tap squares to add notes, then tap Play the song.', 10: 'Each row is a sound, and each square is one of 8 beats. Try a pattern that repeats, then change one thing in it.', 12: 'Each row is a sound, and each square is one of 8 beats. Try leaving some beats quiet. The rests matter too.' },
  done: { 6: 'Hooray! Everyone danced to your song.', 8: 'Everyone danced! Your song goes in your journal, so you can hear it again.' },
  real: {
    6: 'Clappers are very, very old. People in Egypt danced to them long ago!',
    8: 'Clappers are the oldest rhythm instrument we know of along the Nile, from before the first kings. Later pictures show flute players and singers in the fields at harvest.',
  },
};

// --- THE BIG IDEA: the change to history --------------------------------------------------
export const IDEA = {
  intro: {
    6: 'Now YOU can change history! What big idea will your village try?',
    8: 'This is your chance to change history. Your village can try one big idea before the next flood. Which one?',
    10: 'Here is your chance to change history. The village has time for one big project before the next flood. Which will it be?',
    12: 'Your village can manage one big project before the next flood, and you cannot know what that flood will be. Choose what you think matters most.',
  },
  options: [
    { id: 'ditch', label: 'Dig a ditch', note: 'Lead water to 4 more fields', icon: 'ditch',
      did: 'dug a ditch to lead river water to more fields', real: 'A famous old picture of a king digging a ditch is from about 3200 to 3000 BCE. Your village did it almost 2,000 years earlier!', fact: 'ditch' },
    { id: 'move', label: 'Move to high ground', note: 'Keep huts and grain above any flood', icon: 'hill',
      did: 'moved every hut to high ground', real: 'Later towns in the delta were built on natural high places. In the flood they looked like islands.', fact: 'high' },
    { id: 'trade', label: 'Share with neighbors', note: 'Give 3 bundles of wheat now. They help you if you go hungry', icon: 'share',
      did: 'made friends with the next village by sharing food', real: 'Over many years, villages along the Nile grew more connected. In about 3150 BCE, Egypt became one country under one king.', fact: 'king' },
  ],
};

// --- THE ENDINGS TO COLLECT ------------------------------------------------------------------
// js/chapter/endings.js decides which one a village earns. `clue` is shown until it is found, and `real` after.
export const ENDINGS = {
  hill: { name: 'Hilltop Village', clue: 'What if every hut stands on a hill when a very high flood comes?', fact: 'high',
    say: { 6: 'Your village is up high, safe and dry. The river cannot reach you!', 8: 'Your whole village stands on the hills. The river can rise as high as it likes, and your huts stay dry.' },
    real: 'In the delta, towns stood on natural high places. During a flood they looked like islands.' },
  town: { name: 'Big River Town', clue: 'What if you welcome new families until you have 6?', fact: 'surplus',
    say: { 6: 'Wow, so many families! Your village is a town now!', 8: 'Six families live here now! You used your extra food to grow, and your village became a town.' },
    real: 'Spare food let some people do other jobs, such as making things and leading. That helped towns grow.' },
  store: { name: 'The Great Storehouse', clue: 'What if you save at least 12 pieces of food?', fact: 'faiyum',
    say: { 6: 'Look at all that food! Nobody will be hungry for a long time.', 8: 'Your store room is full to the top. Your village is ready for a bad year.' },
    real: 'Farmers by the Faiyum lake kept wheat and barley in pits lined with basketwork.' },
  green: { name: 'Village of Green Fields', clue: 'What if you dig a ditch to bring water to your fields?', fact: 'ditch',
    say: { 6: 'Your ditch brings water to the fields. Everything is green!', 8: 'Your ditch leads river water to your fields. People will copy your clever idea!' },
    real: 'A famous old picture of a king digging a ditch is from about 3200 to 3000 BCE. Some experts think it shows a ceremony.' },
  friends: { name: 'Friends of the River', clue: 'What if you share food with your neighbors?', fact: 'king',
    say: { 6: 'You shared, and you made friends! Two villages can help each other.', 8: 'You shared your food and made friends with the next village. Now you can help each other in hard years.' },
    real: 'In about 3150 BCE, Egypt became one country under one king.' },
  again: { name: 'The Village That Came Back', clue: 'What if you build by the water, and build again after each flood?', fact: 'badfloods',
    say: { 6: 'Splash! The water took your huts, but you built them again. You never gave up!', 8: 'The flood washed away hut after hut, and you built them all again. Your village never gives up!' },
    real: 'Very high floods could wreck villages.' },
  desert: { name: 'Village at the Desert Edge', clue: 'What if most of your huts are far out in the desert?', fact: 'desert',
    say: { 6: 'You live far from the river, in the warm sand. It is a long walk to the fields!', 8: 'Your village stays far from the floods. The walk is long and the fields are fewer, but your huts are dry.' },
    real: 'The desert used to get more rain. When the rains faded, people moved toward the Nile.' },
  hungry: { name: 'The Hungry Years', clue: 'What if the river stays low and there is not enough food saved?', fact: 'badfloods',
    say: { 6: 'The river was hard on you, and some friends had to leave. You were brave! Try a new plan next time.', 8: 'Food ran out, and some families had to leave. The ones who stayed were brave. What would you do differently?' },
    real: 'Low floods left fields dry and could bring hunger. That is why saving grain mattered.' },
};
/** The Sage's last words. */
export const END = {
  done: { 6: 'You did it! You know the secret of the Nile: the mud!', 8: 'Well done! You found the secret of the Nile: a river that brings its own rich soil.' },
  more: 'There are more endings to find.', all: 'And you have found every ending. You know this river better than anyone!',
};

// --- 6. FLIP CARDS: YOUR EGYPT AND REAL EGYPT ---------------------------------------------------------------------
export const TIMELINES = {
  intro: { 6: 'These cards tell your story. Flip each one to see what really happened! Tap a date to see how long ago it was.', 8: 'Each card tells a part of your story. Flip it to see what really happened in Egypt. What is the same, and what is different?', 10: 'Each card shows a part of the Egypt you made. Flip it to compare it with the real one. Look for what matched, and what you changed.' },
  why: { 6: 'Why is your story different?', 8: 'Why did your Egypt turn out differently? Pick the reason you like best. There is no wrong answer.', 10: 'What do you think made the biggest difference in your Egypt? There is no wrong answer.' },
  reasons: [['Where we lived', 'hut'], ['How high the river came', 'water'], ['The food we saved', 'pit'], ['Our big idea', 'star']],
};

// --- 7. JOURNAL -------------------------------------------------------------------------
export const JOURNAL = {
  intro: { 6: 'Make a page for your journal! Pick a picture and a word.', 8: 'Fill in your journal. What did you change, and why?', 10: 'Write in your journal. Say what you changed, and why you did it.', 12: 'Write a paragraph for your journal: what you changed, why, and how your Egypt differed from the real one.' },
  pictures: ['wheat', 'water', 'hut', 'fish', 'mud', 'family'],
  words: ['big', 'muddy', 'happy', 'hungry', 'brave', 'wet'],
};

// --- THE SAGE'S QUESTIONS -------------------------------------------------------------------
// The first option is always the right one. The game shuffles them. o: [text, picture]
export const QUESTIONS = {
  river: {
    6: { q: 'Where does the Nile end?', o: [['In the sea', 'sea'], ['On a mountain', 'mountain'], ['In the desert', 'sand']], hint: 'Rivers run down, down, down to the big blue water.', yes: 'Yes! The Nile runs into the sea.' },
    8: { q: 'Which way does the Nile flow?', o: [['North, to the sea', 'up'], ['South, to the mountains', 'down'], ['Round and round', 'water']], hint: 'It starts high in the mountains in the south. Water runs downhill.', yes: 'Yes, north to the Mediterranean Sea.' },
    10: { q: 'Why did Egypt flood when it had almost no rain?', o: [['Rain fell far to the south', 'rain'], ['The sea rose', 'sea'], ['Snow melted in Egypt', 'mountain']], hint: 'Think of the rain cloud on the map. Where was it?', yes: 'Yes. Rain in Ethiopia became a flood in Egypt.' },
    12: { q: 'Less summer rain falls in Ethiopia one year. What happens in Egypt?', o: [['A lower flood and less new mud', 'sand'], ['A higher flood', 'water'], ['Nothing, it is too far away', 'sun']], yes: 'Exactly. Weather in one place can change life far away.' },
  },
  soil: {
    6: { q: 'What helps wheat grow big?', o: [['Flood mud', 'mud'], ['Dry sand', 'sand'], ['A fish', 'fish']], hint: 'Think of the pot with the tall wheat!', yes: 'Yes! Good, wet mud.' },
    8: { q: 'Why did the sand pot drip so much?', o: [['Sand has big gaps, so water runs through', 'sand'], ['It got more water', 'water'], ['The sun was hotter', 'sun']], hint: 'Both pots got the same water. What is different about sand grains?', yes: 'Yes! Big grains leave big gaps.' },
    10: { q: 'The Egyptians called their land Kemet, the “black land”. Why?', o: [['For the dark mud left by the flood', 'mud'], ['For the night sky', 'star'], ['For dark clouds', 'rain']], hint: 'What color was the soil after the water went down?', yes: 'Yes. The desert was Deshret, the “red land”.' },
    12: { q: 'What made our pot test fair?', o: [['Only the soil was different', 'mud'], ['Every pot had the same soil', 'sand'], ['We used the best seeds', 'seed']], yes: 'Right. Change one thing at a time, and you know what caused the result.' },
  },
  pot: {
    6: { q: 'What can you use to make red paint?', o: [['Red earth', 'ochre'], ['River water', 'water'], ['Green leaves', 'sprout']], hint: 'It comes from the ground, and it is the same color as the paint.', yes: 'Yes! Red earth, called ochre.' },
    8: { q: 'Why did some pots turn black on top?', o: [['No air reached that part in the fire', 'pot'], ['They were left in the sun', 'sun'], ['They were washed in the river', 'water']], hint: 'Think of the ash. What could not get in?', yes: 'Yes! Air turns clay red, and no air turns it black.' },
    10: { q: 'How can a painted pot tell us about people who lived before writing?', o: [['Its pictures show what they saw and cared about', 'pot'], ['It has their names on it', 'book'], ['It shows how high the flood was', 'water']], hint: 'What did potters paint on their pots?', yes: 'Yes. Art is evidence. It shows boats, animals and people.' },
    12: { q: 'Many old pots show boats. What is the most careful conclusion?', o: [['Boats mattered to the people who made them', 'boat'], ['Everybody owned a boat', 'family'], ['There were no roads at all', 'sand']], yes: 'Right. Art is good evidence, but it does not tell you everything.' },
  },
  song: {
    6: { q: 'How do clappers make a sound?', o: [['You knock them together', 'clappers'], ['You blow into them', 'flute'], ['You put them in water', 'water']], hint: 'Clack, clack, clack!', yes: 'Yes! Clack, clack!' },
    8: { q: 'Why don’t we know how their songs went?', o: [['Nobody wrote the tunes down', 'book'], ['They had no songs', 'quiet'], ['The river washed them away', 'water']], hint: 'We have pictures of music, but what is missing?', yes: 'Yes. We can see the players in pictures, but we cannot hear the tunes.' },
    10: { q: 'How do we know that people played music so long ago?', o: [['From instruments and pictures that were found', 'flute'], ['From recordings', 'speaker'], ['From written songs with notes', 'book']], hint: 'What can last for thousands of years?', yes: 'Yes. Clappers and pictures of flutes lasted, but the tunes did not.' },
    12: { q: 'A tomb picture shows a flute player beside farmers at work. What does it NOT tell us?', o: [['Which tune was played', 'flute'], ['That flutes existed', 'pot'], ['That music was heard in the fields', 'wheat']], yes: 'Right. Knowing the limits of evidence is part of being a historian.' },
  },
  years: {
    6: { q: 'Why save food?', o: [['For a hungry year', 'pit'], ['To feed the river', 'water'], ['To build a boat', 'sea']], hint: 'What if the river is low and not much grows?', yes: 'Yes! Saved food keeps everyone fed.' },
    8: { q: 'Which flood was best for the village?', o: [['Not too high and not too low', 'wheat'], ['The highest one', 'water'], ['No flood at all', 'sun']], hint: 'A big flood can reach the huts. A tiny flood leaves the fields dry.', yes: 'Yes, just right!' },
    10: { q: 'What is a surplus?', o: [['More food than you need right now', 'basket'], ['A kind of flood', 'water'], ['A tool for digging', 'ditch']], hint: 'It is what you had left after everyone ate.', yes: 'Yes. A surplus lets a village grow, or get through a bad year.' },
    12: { q: 'Which is an effect of having a surplus?', o: [['Some people can do jobs other than farming', 'family'], ['The river floods less', 'water'], ['The soil turns to sand', 'sand']], yes: 'Yes. Spare food can feed builders, potters and leaders, and that helps towns grow.' },
  },
};
