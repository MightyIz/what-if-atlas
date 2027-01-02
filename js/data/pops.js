/* The What If Atlas: Fact Bombs and Big Pictures, for both games.
 * TAG: DATA-POPS
 * How to write them is in docs/STORY_GUIDE.md, and js/core/pops.js shows them. Every fact here has a source in js/data/facts.js.
 * Longest Fact Bomb: 15, 30, 45 and 60 words at ages 6, 8, 10 and 12. Then, Now and Why of a Big Picture together: 30, 50, 70 and 90.
 * `npm test` counts them. */

/** The three kinds of Fact Bomb, and who tells each one. */
export const KINDS = {
  wow: { name: 'Wow!', host: 'sage' },
  how: { name: 'How it works', host: 'scientist' },
  dig: { name: 'Dig deeper', host: 'sage' },
};

/** `quiet` is for a serious subject, such as forced work or war: it opens without the exploding cutscene and the cheering crowd. */
export const BOMBS = {
  // --- Chapter 1: The River ---
  longwalk: { game: 'nile1', kind: 'wow', title: 'The nine-month walk', art: ['water', 'foot'], facts: ['length', 'walk'], say: {
    6: 'The Nile is SO long! Walking all of it would take nine months!',
    8: 'If you walked 25 kilometers every single day, you would need about nine months to walk along the whole Nile!',
    10: 'The Nile is more than 6,800 kilometers long. Walk 25 kilometers a day without one day off, and it would take you about nine months to follow it from end to end.' } },
  greensahara: { game: 'nile1', kind: 'dig', title: 'The desert was green', art: ['sprout', 'sand'], facts: ['greensahara', 'desert'], say: {
    6: 'The big desert was once green! Giraffes, lions and elephants lived there.',
    8: 'The Sahara was not always a desert. It once had grass, lakes, giraffes, lions and elephants. Then the rain slowly stopped.',
    10: 'The Sahara was once green, with lakes, giraffes, lions and elephants. People carved pictures of the animals on its rocks. When the summer rains faded, about 6,000 years ago, the animals died out or moved south.',
    12: 'The Sahara was once green, with giraffes, lions, elephants and huge lakes. Rock pictures and the mud of old lakes are the evidence. When the summer rains faded, about 6,000 years ago, the big animals died out or moved south. So the desert helped to push people toward the Nile.' } },
  mountainmud: { game: 'nile1', kind: 'how', title: 'Tiny bits of mountain', art: ['mountain', 'mud'], facts: ['cause', 'mud'], say: {
    6: 'This mud is made of tiny bits of mountain! Rain washed them here.',
    8: 'Your field is made of mountains! Rain in Ethiopia washes tiny bits of the land into the river, and the flood drops them here.',
    10: 'Your field came from another country! Rain wears tiny bits off the highlands of Ethiopia. Fast water carries them all the way to Egypt. When the flood slows down and drains away, they are left behind as mud.' } },
  nilometer: { game: 'nile1', kind: 'dig', title: 'The river ruler', art: ['water', 'basket'], facts: ['nilometer'], say: {
    6: 'Later, Egypt had giant rulers to measure the river! More water meant more food.',
    8: 'Later, Egyptians measured the flood with a kind of giant ruler, called a nilometer. A good flood meant more grain, so the king asked for more taxes!',
    10: 'Later, Egyptians built nilometers, such as a well with marks for the height of the flood. The mark told them how big the harvest would be. If it looked good, everyone’s taxes went up, before the wheat had even grown!',
    12: 'Later, Egyptians built nilometers, such as a well with steps and marks for the height of the flood. From the mark, officials could predict the harvest and set the taxes. Fewer than two dozen are known today. Knowing what the river would do was a kind of power.' } },
  hippoclap: { game: 'nile1', kind: 'wow', title: 'Hippo music', art: ['hippo', 'clappers'], facts: ['clappers'], say: {
    6: 'Some clappers were made from hippo teeth! Clap, clap!',
    8: 'Some of the first clappers were carved from hippo ivory. That means somebody made music with the teeth of a hippo!' } },

  // --- 20 Years on the Nile. `when` is in js/chapter/nile20.js ---
  pace: { game: 'nile20', kind: 'wow', title: 'Quick, next block!', art: ['stone_haulers', 'stone'], facts: ['pace', 'pyramid'], say: {
    6: 'The real builders laid about 250 blocks every day. That is so fast!',
    8: 'To finish in time, the real builders had to lay about 250 blocks a day. That is one every two or three minutes, for more than 20 years!',
    10: 'The real pyramid has about 2.3 million blocks. To finish in 27 years, builders had to lay about 250 every day. If they worked ten hours a day, that is one block every two or three minutes!' } },
  duty: { game: 'nile20', kind: 'dig', quiet: true, title: 'They had to come', art: ['nile_family_3', 'builder'], facts: ['duty', 'workers'], say: {
    6: 'The builders had to come. The king said so. Then they went home again.',
    8: 'Most builders were farmers and other ordinary people. They did not choose the job. Working for the king was a duty, and after some weeks or months they went home.',
    10: 'Were the builders slaves? Experts who dug up their town say no. Most were ordinary people from villages. But they were not free to say no either. They owed the king weeks or months of work, a bit like paying a tax.',
    12: 'Were the builders slaves? Experts who dug up their town say no. Yet they were not free to refuse: weeks or months of work were a duty to the king, a bit like a tax paid with your body. They were fed and cared for. Is that fair? People still argue about it.' } },
  gangs: { game: 'nile20', kind: 'wow', title: 'Team Friends of Khufu', art: ['stonecutter', 'builder'], facts: ['gangs'], say: {
    6: 'Builders had team names! One team was called “Friends of Khufu”.',
    8: 'Builders worked in teams, and the teams had names! One left its name inside the Great Pyramid: “Friends of Khufu”.',
    10: 'Builders worked in teams with names, and they painted them on the stones. High inside the Great Pyramid, where nobody was meant to look, one says “Friends of Khufu”. It is still there!' } },
  halfheight: { game: 'nile20', kind: 'how', title: 'Half the stones, not half as high', art: ['pyramid', 'stone'], facts: ['geometry'], say: {
    6: 'The bottom of a pyramid is huge! It needs the most stones.',
    8: 'Half of the stones only get you one fifth of the way up! The bottom is so wide that it eats up most of the blocks.',
    10: 'When half of the stones are laid, a pyramid is only about one fifth of its full height! The wide bottom layers use most of the stone, and the top needs very little.',
    12: 'Lay half of the stone, and a pyramid is only about a fifth of its full height. A small copy of a pyramid that is half as tall holds only an eighth of the stone, because it is half as wide, half as deep and half as high: ½ × ½ × ½.' } },
  pounding: { game: 'nile20', kind: 'how', title: 'Stone beats stone', art: ['granite', 'stonecutter'], facts: ['quarry'], say: {
    6: 'Pink stone is so hard that builders bashed it with other stones!',
    8: 'Granite is too hard for copper tools. So workers pounded it with round balls of even harder stone, bash after bash after bash.',
    10: 'Khufu’s builders had no iron, and granite is too hard for copper tools alone. So they pounded it with balls of dolerite, a very hard stone. Each hit broke off only a little dust.' } },
  papyri: { game: 'nile20', kind: 'dig', title: 'The oldest diary', art: ['boat_captain', 'scribe'], facts: ['papyri', 'merer'], say: {
    6: 'A boat boss wrote a diary about this pyramid. People found it in 2013!',
    8: 'The oldest papers with writing ever found in Egypt are about this pyramid! A boat boss named Merer wrote down his trips. Diggers found them in 2013.',
    10: 'In 2013, diggers found the oldest papyrus documents we know of. They are not about kings or gods. They are the work diary of Merer, a boat boss, about his trips with white stone for this very pyramid.' } },
  mammoth: { game: 'nile20', kind: 'wow', title: 'Mammoths were still alive', art: ['pyramid', 'mammoth'], facts: ['mammoth', 'pyramid'], say: {
    6: 'When this pyramid was built, there were still mammoths, far away in the snow!',
    8: 'When the Great Pyramid was built, the last woolly mammoths were still alive, on an icy island far, far away in the north!',
    10: 'The last woolly mammoths lived on a lonely, icy island in the far north until about 4,000 years ago. The Great Pyramid is about 4,600 years old. So when it was built, mammoths were still walking around!' } },
  cleopatra: { game: 'nile20', kind: 'wow', title: 'Older than old', art: ['pyramid', 'moon'], facts: ['cleotime', 'pyramid'], say: {
    6: 'Cleopatra was a queen of Egypt. To her, this pyramid was already very, very old!',
    8: 'Queen Cleopatra lived closer in time to the first people on the moon than to the building of this pyramid!',
    10: 'Queen Cleopatra ruled about 2,500 years after the Great Pyramid was built, and only about 2,000 years before people walked on the moon. To her, the pyramid was already ancient history!' } },
  tallest: { game: 'nile20', kind: 'wow', title: 'The champion', art: ['pyramid', 'star'], facts: ['pyramid'], say: {
    6: 'For more than 3,700 years, nobody in the world built anything taller!',
    8: 'The Great Pyramid was the tallest thing people had ever built, and it held that record for more than 3,700 years!' } },

  // --- Chapter 2: The Two Lands ---
  tags: { game: 'lands2', kind: 'wow', title: 'Tiny first words', art: ['ivory', 'tag'], facts: ['ivorytags'], say: {
    6: 'The oldest writing in Egypt is on tiny tags, about as old as our story!',
    8: 'The oldest Egyptian writing we know was on little ivory tags in a tomb. They are more than 5,000 years old!',
    10: 'The oldest Egyptian writing we know was found in a tomb at Abydos, on little ivory tags. They are more than 5,000 years old, even older than King Narmer!',
    12: 'The oldest Egyptian writing we know was found in 1988 in a tomb at Abydos. It is on little ivory tags, from about 3320 to 3150 BCE. So the first writing we have is not a story or a poem. It is labels!' } },
  strips: { game: 'lands2', kind: 'how', title: 'Paper from a plant', art: ['papyrus', 'crossed'], facts: ['layers', 'fibers'], say: {
    6: 'Papyrus is a plant! Thin strips, crossed and pressed, made a sheet.',
    8: 'A sheet of papyrus is two layers of plant strips. One goes up and down, and the other goes side to side.',
    10: 'A sheet of papyrus is two layers of plant strips, one up and down, and one side to side. They were pressed together wet. Most experts think that no glue was needed!' } },
  turtles: { game: 'lands2', kind: 'wow', title: 'Turtle makeup', art: ['palette', 'ochre'], facts: ['turtle'], say: {
    6: 'Egyptians mixed eye paint on flat stones. Many looked like turtles!',
    8: 'Egyptians ground up eye paint on flat stones called palettes. Many of them were shaped like turtles from the Nile!' } },
  catfish: { game: 'lands2', kind: 'wow', title: 'King Catfish', art: ['fish', 'chisel'], facts: ['narmername'], say: {
    6: 'The king wrote his name with a catfish!',
    8: 'The first picture in King Narmer’s name is a catfish. Some experts think his name means something like “raging catfish”!',
    10: 'Narmer’s name starts with a catfish. Experts cannot agree on what it means, but some of them read it as “fierce catfish” or “raging catfish”.' } },
  twocrowns: { game: 'lands2', kind: 'how', title: 'A crown inside a crown', art: ['whitecrown', 'redcrown', 'crowns'], facts: ['crowns'], say: {
    6: 'White crown for the south. Red crown for the north. One king, two crowns!',
    8: 'The south had a white crown, and the north had a red one. Narmer is the first king shown wearing each of them.',
    10: 'The south had a tall white crown, and the north had a red one. On his palette, Narmer wears the white crown on one side and the red one on the other. A picture can say “I rule both” without one word.' } },
  howjoined: { game: 'lands2', kind: 'dig', quiet: true, title: 'Did Narmer fight?', art: ['palette', 'question'], facts: ['unite', 'narmerpalette'], say: {
    6: 'Sometimes kings used soldiers, and people got hurt. Nobody knows how much.',
    8: 'Did Narmer win Egypt by fighting? His palette shows a battle, but experts still argue. Egypt may have joined up slowly, over many years.',
    10: 'Did Narmer win Egypt by fighting? His palette shows him with beaten enemies. But some experts think Egypt joined up slowly, through trade. No clear proof of one big war has been found.',
    12: 'Did Narmer win Egypt by fighting? His palette shows him about to strike an enemy. But who paid for that palette? Diggers have found no clear proof of a conquest, and many experts now see a slow change that began in the south. Others still describe raids and war. It is an open question.' } },
};

/** art: [the picture for Then, the picture for Now]. link: led = it led to today, still = it still happens, like = it is alike. */
export const BIG = {
  riverhomes: { game: 'nile1', link: 'still', title: 'Living by a river', art: ['hut', 'riverhouse'], facts: ['floodhomes', 'mud'], checked: 2026,
    then: { 6: 'You lived by a river that floods.', 8: 'You lived by a river that floods, for its mud and water.' },
    now: { 6: 'So many people still do!', 8: 'People still live where big floods can come: almost one in every four people in the world.' },
    why: { 6: 'Rivers give water and food.', 8: 'Rivers still give us water, food and a way to travel. So people stay, and plan for the flood.', 12: 'Rivers still give us water, food and a way to travel. So people stay, and have to choose: build higher, build walls, or move away. Those are the same choices you had.' },
    you: { 6: 'Where is the water closest to your home?', 8: 'Where is the river, lake or sea closest to your home? Could it ever flood?' } },
  seedvault: { game: 'nile1', link: 'like', title: 'Saving for a bad year', art: ['pit', 'vault'], facts: ['seedvault', 'faiyum'], checked: 2026,
    then: { 6: 'You saved grain for a bad year.', 8: 'You kept grain in case the next flood was bad.' },
    now: { 6: 'Today people save seeds inside an icy mountain!', 8: 'Today, more than a million seed samples are safe in a frozen mountain in the far north.', 10: 'Today, more than 1.4 million seed samples from almost every country are kept in a frozen mountain in the far north.' },
    why: { 6: 'If plants are lost, we can grow them again.', 8: 'This is a lot like your pit. If a farm plant is lost, the saved seeds can bring it back.', 10: 'This is a lot like your pit. It has already helped: when a war cut people off from their seed bank, seeds from the mountain helped them to start a new one.' },
    you: { 6: 'What do you save for later?', 8: 'What does your family keep, just in case?' } },
  dam: { game: 'nile1', link: 'led', title: 'The river that stopped flooding', art: ['mud', 'dam'], facts: ['damtoday', 'dam', 'mud'], checked: 2026,
    then: { 6: 'Floods gave you new mud.', 8: 'Every flood brought new mud, so your fields stayed rich.' },
    now: { 6: 'Now a giant dam stops the flood, and keeps the mud.', 8: 'A giant dam at Aswan stopped the yearly flood in 1970. Farmers have water all year, but the mud stays behind the dam.' },
    why: { 6: 'So farmers feed the soil themselves.', 8: 'Without new mud, farmers have to feed the soil with fertilizer.', 10: 'Plants use up the food in soil, so somebody has to put it back. Farmers now do the river’s old job, with fertilizer.', 12: 'Plants use up the food in soil, so somebody has to put it back. Farmers now do the river’s old job with fertilizer, which costs money. The dam also makes electricity. A big change can help and hurt at the same time.' },
    you: { 6: 'What do you use water for every day?', 8: 'What do you do every day that needs water from a river?' } },

  cities: { game: 'nile20', link: 'still', title: 'Who grows your food?', art: ['wheat', 'city'], facts: ['cities', 'surplus'], checked: 2026,
    then: { 6: 'Your farmers grow food for the builders.', 8: 'Your farmers grow extra food, so other people can bake, build and sail.' },
    now: { 6: 'Now lots of people live in cities. Farmers feed them too!', 8: 'Today, almost half of the world’s people live in cities, and other people grow most of their food.' , 10: 'Today, about 45 of every 100 people in the world live in cities, where hardly anyone grows their own food.' },
    why: { 6: 'Spare food lets people do other jobs.', 8: 'It still works the same way. Spare food lets people be doctors, teachers or game makers.' },
    you: { 6: 'What job would you like to do?', 8: 'What could you not do, if you had to grow all your own food?' } },
  shipping: { game: 'nile20', link: 'still', title: 'Boats still do the heavy work', art: ['boat', 'ship'], facts: ['shipping', 'granite'], checked: 2026,
    then: { 6: 'Your boats carry heavy stone.', 8: 'Your boats carry grain and heavy granite, because water holds the weight.' },
    now: { 6: 'Today giant ships carry toys, shoes and food!', 8: 'Today, more than 80 of every 100 loads traded between countries still go by ship.', 10: 'Today, more than 80% of the goods that countries trade still travel by ship.' },
    why: { 6: 'Floating is easier than dragging.', 8: 'It is still easier to float something heavy than to drag it over land.' },
    you: { 6: 'What do you have that came on a ship?', 8: 'Find a label that says where something was made. Did it cross the sea to reach you?' } },
  station: { game: 'nile20', link: 'like', title: 'Too big for one person', art: ['pyramid', 'station'], facts: ['station', 'duty'], checked: 2026,
    then: { 6: 'Many people built one pyramid together.', 8: 'People from all over Egypt worked for years on one pyramid.' },
    now: { 6: 'Fifteen countries share one space station!', 8: 'Fifteen countries share a space station. It went up in pieces, on 42 flights, and people live in it.' },
    why: { 6: 'Teams can do giant things.', 8: 'This is a lot like your pyramid. Giant jobs need a plan, many helpers, and food for all of them.', 12: 'This is a lot like your pyramid. Giant jobs need a plan, many helpers, and food for all of them. One big difference: the builders of the pyramid had to come, and astronauts choose to.' },
    you: { 6: 'What would you build with 100 friends?', 8: 'What would you build, if thousands of people would help you?' } },

  // --- Chapter 2: The Two Lands ---
  letters: { game: 'lands2', title: 'Our letters', art: ['ox', 'lettera'], facts: ['alphabet'],
    then: { 6: 'You wrote your name with pictures.', 8: 'You wrote your name with pictures.', 10: 'You wrote your name with pictures that stand for something.' },
    now: { 6: 'We use letters. The letter A was once an ox’s head!', 8: 'You write it with letters. The letter A began as a drawing of an ox’s head!' },
    why: { 6: 'People used pictures for sounds. That idea grew into our letters.', 8: 'About 4,000 years ago, people at a mine in Sinai used pictures for sounds. That idea spread until it reached us.', 10: 'About 4,000 years ago, people at a mine in Sinai saw Egyptian signs, and used pictures to stand for sounds. A few signs were enough to write anything. That idea spread from people to people until it reached us.' },
    you: { 6: 'What picture would you draw for the first sound in your name?', 8: 'What picture would you choose for the first sound in your name?' } },
  flags: { game: 'lands2', title: 'Two into one', art: ['crowns', 'flag'], facts: ['crowns', 'unionflag'],
    then: { 6: 'Two crowns for two lands.', 8: 'Two lands, two crowns, and one king who wore them both.' },
    now: { 6: 'The flag of the United Kingdom is three crosses in one!', 8: 'The flag of the United Kingdom is three crosses put together, for England, Scotland and Ireland.' },
    why: { 6: 'This is alike. A sign can show that everyone belongs.', 8: 'This is a lot like the two crowns. A shared sign shows that everyone is still in it.', 10: 'This is a lot like the two crowns. When people join up, they often want a sign that shows everyone is still in it. But people may not all agree on what it should show.' },
    you: { 6: 'What would you draw on a flag for your family and friends?', 8: 'If your family and a friend’s family made one flag, what would be on it?' } },
};
