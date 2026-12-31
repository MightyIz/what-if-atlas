/* The What If Atlas: every name, hard word and item in the encyclopedia: how to say it, and what it is.
 * TAG: DATA-WORDS
 * The part in CAPITALS is said the loudest: KOO-foo.
 *   word   the title of its page           forms  how it appears in the game, if not just `word`. [form, say] when it sounds different
 *   say    how to say it                   voice  a spelling that helps the reading voice, for names it may get wrong
 *   what   the page, by age                facts  keys in js/data/facts.js that back it up
 *   src    where `say` was checked: a key of SAID. 'rule' means no dictionary lists it, so it was worked out
 *   old    an ancient Egyptian word        plain  an easy word: it has a page, but is not underlined in the game's text
 *   art    studio graphics and icons that open this page when tapped. The first one is the page's picture
 * After changing this file, run `node tools/make_docs.mjs` to refresh docs/WORDS.md. */
export const SAID = {
  mw: ['Merriam-Webster', 'https://www.merriam-webster.com/dictionary/'],
  wiki: ['Wikipedia', 'https://en.wikipedia.org/wiki/'],
  rule: ['Worked out, because no dictionary lists it. See “How the words are said”', ''],
};
export const PARTS = { people: 'People', places: 'Places', things: 'Things', words: 'Words to know' };

export const WORDS = {
  // --- People ---
  khufu: { part: 'people', word: 'Khufu', say: 'KOO-foo', voice: 'Koofoo', src: 'mw', old: true, art: ['pharaoh_khufu'], facts: ['pyramid', 'cedar'],
    what: { 6: 'A king of Egypt, long ago. The Great Pyramid was built for him!', 8: 'A king of Egypt about 4,600 years ago. The Great Pyramid was built for him, and a cedar ship was buried beside it.' } },
  pharaoh: { part: 'people', word: 'pharaoh', forms: ['pharaoh', ['pharaohs', 'FAIR-ohz']], say: 'FAIR-oh', src: 'mw', art: ['pharaoh_khufu'], facts: ['wordbook'],
    what: { 6: 'A king of Egypt, long ago.', 8: 'A ruler of ancient Egypt, such as King Khufu.' } },
  narmer: { part: 'people', word: 'Narmer', forms: ['Narmer'], say: 'NAR-mur', src: 'rule', old: true, art: ['king_narmer_white_crown', 'king_narmer_red_crown'], facts: ['narmer', 'narmername'],
    what: { 6: 'A king of Egypt, long, long ago. He may have been the first king of the whole land!', 8: 'A king who ruled about 5,100 years ago. Many experts think he was the first king of all Egypt.' } },
  messenger: { part: 'people', word: 'messenger', say: 'MESS-un-jur', src: 'mw', facts: ['wordbook'],
    what: { 6: 'Someone who carries news to other people.', 8: 'Someone who carries messages from one person to another.' } },
  vizier: { part: 'people', word: 'vizier', say: 'vuh-ZEER', src: 'mw', facts: ['vizier'],
    what: { 6: 'The king’s top helper. In “20 Years on the Nile”, that is you!', 8: 'The most powerful person in Egypt after the king. Khufu’s vizier probably planned the Great Pyramid.' } },
  merer: { part: 'people', word: 'Merer', say: 'MEH-rer', voice: 'Mehrer', src: 'rule', old: true, art: ['boat_captain'], facts: ['merer'],
    what: { 6: 'A boat boss who helped build the pyramid. He wrote about it, and we can still read it!', 8: 'An inspector who led about 40 boatmen. They carried white limestone to the Great Pyramid, and his diary still exists.' } },
  inspector: { part: 'people', word: 'inspector', say: 'in-SPEK-tur', src: 'mw', facts: ['wordbook', 'merer'],
    what: { 6: 'Someone whose job is to check things.', 8: 'Someone whose job is to check that work is done well. Merer was an inspector.' } },
  herodotus: { part: 'people', word: 'Herodotus', say: 'hih-ROD-uh-tus', src: 'mw', art: ['book'], facts: ['twenty'],
    what: { 6: 'A Greek man who wrote down stories about the past.', 8: 'A Greek writer. About 2,000 years after the Great Pyramid was built, he wrote down what people told him about it.' } },
  historian: { part: 'people', word: 'historian', forms: ['historian', ['historians', 'hih-STOR-ee-unz']], say: 'hih-STOR-ee-un', src: 'mw', art: ['book'], facts: ['wordbook'],
    what: { 6: 'Someone who finds out what happened long ago.', 8: 'Someone who studies the past and writes about it.' } },
  scribe: { part: 'people', word: 'scribe', forms: ['scribe', ['scribes', 'SKRYBZ']], say: 'SKRYBE', src: 'mw', art: ['scribe'], facts: ['scribe'],
    what: { 6: 'Someone whose job was to write things down. Scribes used a brush and ink!', 8: 'Someone whose job was to read and write. Scribes wrote on papyrus with a brush, in black and red ink, and often sat cross-legged to do it.' } },
  potter: { part: 'people', word: 'potter', forms: ['potter', 'potters'], plain: true, art: ['potter'], facts: ['blacktop'],
    what: { 6: 'Someone who makes pots out of clay.', 8: 'Someone who makes pots out of clay. The first potters in Egypt shaped them by hand.' } },
  fisher: { part: 'people', word: 'fisher', forms: ['fisher', 'fishers'], plain: true, art: ['fisher'], facts: ['fishing', 'reedboat', 'faiyum'],
    what: { 6: 'Someone who catches fish. This one stands on a boat made of reeds!', 8: 'Someone who catches fish. Egypt’s first boats were bundles of papyrus stalks tied together. A carving from the age of the pyramids shows men pulling in a big net full of fish.' } },
  cleopatra: { part: 'people', word: 'Cleopatra', say: 'klee-uh-PAT-ruh', src: 'mw', facts: ['cleotime'],
    what: { 6: 'A queen of Egypt. She lived long, long after the pyramids were built.', 8: 'A famous queen of Egypt, from 51 to 30 BCE. She lived about 2,500 years after the Great Pyramid was built.' } },
  // --- Places ---
  sahara: { part: 'places', word: 'Sahara', say: 'suh-HAIR-uh', src: 'mw', art: ['sand'], facts: ['saharaword', 'greensahara'],
    what: { 6: 'A giant desert in Africa. Long ago it was green!', 8: 'A giant desert across the north of Africa. Thousands of years ago it was green, with lakes, giraffes and elephants.' } },
  nile: { part: 'places', word: 'Nile', say: 'NYLE', src: 'mw', art: ['water'], facts: ['length', 'flow', 'season'],
    what: { 6: 'A very, very long river in Africa. It runs through Egypt to the sea.', 8: 'A river in Africa, more than 6,800 kilometers long. It flows north to the Mediterranean Sea, and every summer it used to flood Egypt.' } },
  egypt: { part: 'places', word: 'Egypt', forms: ['Egypt', ['Egyptian', 'ih-JIP-shun'], ['Egyptians', 'ih-JIP-shunz']], say: 'EE-jipt', src: 'mw', art: ['pyramid_stage_5'], facts: ['kemet', 'king'],
    what: { 6: 'A land in Africa. The Nile runs through it, and the rest is mostly desert.', 8: 'A country in northeast Africa, with the Nile running through its desert. It became one country under one king in about 3150 BCE.' } },
  ethiopia: { part: 'places', word: 'Ethiopia', forms: ['Ethiopia', ['Ethiopian', 'ee-thee-OH-pee-un']], say: 'ee-thee-OH-pee-uh', src: 'mw', art: ['mountain'], facts: ['cause'],
    what: { 6: 'A land with tall mountains. Its summer rain made the Nile flood!', 8: 'A country with high mountains, south of Egypt. Its summer rains fed the Blue Nile and made the river flood.' } },
  victoria: { part: 'places', word: 'Lake Victoria', forms: ['Lake Victoria'], say: 'LAYK vik-TOR-ee-uh', src: 'mw', page: 'victoria', art: ['sea'], facts: ['length'],
    what: { 6: 'A big lake in Africa. Some of the Nile’s water comes from here.', 8: 'A big lake in Africa, far to the south of Egypt. Rivers from it feed the Nile.' } },
  mediterranean: { part: 'places', word: 'Mediterranean Sea', forms: ['Mediterranean Sea', 'Mediterranean'], say: 'med-uh-tuh-RAY-nee-un SEE', src: 'mw', page: 'Mediterranean', art: ['sea'], facts: ['flow'],
    what: { 6: 'The sea at the end of the Nile.', 8: 'The sea north of Egypt, where the Nile ends.' } },
  hierakonpolis: { part: 'places', word: 'Hierakonpolis', say: 'hy-ruh-KON-puh-liss', voice: 'Hyra-konpoliss', src: 'wiki', page: 'Nekhen', art: ['nile_town_large'], facts: ['hierakonpolis'],
    what: { 6: 'A very big town in the south of Egypt, long ago.', 8: 'The biggest town in the south in Narmer’s time. The famous stone palette of King Narmer was found there.' } },
  naqada: { part: 'places', word: 'Naqada', say: 'nuh-KAH-duh', voice: 'Nukahda', src: 'rule', art: ['nile_town_medium'], facts: ['naqada'],
    what: { 6: 'A town by the big bend of the Nile.', 8: 'A town by the great bend of the Nile. Its old name means “city of gold”.' } },
  buto: { part: 'places', word: 'Buto', say: 'BYOO-toh', voice: 'Bewtoe', src: 'rule', art: ['nile_town_medium'], facts: ['buto'],
    what: { 6: 'A very old town in the delta, near the sea.', 8: 'A town in the delta. People lived there before Egypt had one king.' } },
  farkha: { part: 'places', word: 'Tell el-Farkha', say: 'TELL el FAR-kuh', voice: 'Tell el Farka', src: 'rule', art: ['nile_town_medium'], facts: ['farkha'],
    what: { 6: 'An old town in the delta. Its name means “chicken hill”!', 8: 'An old trading town in the delta, with a very early brewery. The name is modern and means “chicken hill”. Nobody is sure what it was called back then.' } },
  sinai: { part: 'places', word: 'Sinai', say: 'SY-ny', src: 'mw', facts: ['alphabet'],
    what: { 6: 'A dry land with mountains, next to Egypt.', 8: 'A dry land of deserts and mountains between Egypt and Asia. Egyptians had mines there.' } },
  delta: { part: 'places', word: 'delta', say: 'DEL-tuh', src: 'mw', facts: ['deltaword', 'high'],
    what: { 6: 'Flat, muddy land where a river meets the sea. It looks like a fan!', 8: 'Land shaped like a fan or triangle where a river reaches the sea. It is made of the mud and sand that the river drops.' } },
  merimde: { part: 'places', word: 'Merimde', say: 'meh-RIM-duh', voice: 'Merimduh', src: 'rule', art: ['hut'], facts: ['merimde'],
    what: { 6: 'One of the first farm villages in Egypt.', 8: 'A village at the edge of the delta, about 7,000 years ago. Its people grew wheat and barley and lived in small round huts.' } },
  faiyum: { part: 'places', word: 'Faiyum', say: 'fy-YOOM', voice: 'Fie-yoom', src: 'wiki', art: ['fish'], facts: ['faiyum', 'lake'],
    what: { 6: 'A place in Egypt with a big lake full of fish.', 8: 'A place with a big lake that rose with the Nile. Farmers lived beside it more than 6,000 years ago, and ate lots of fish.' } },
  badari: { part: 'places', word: 'Badari', say: 'buh-DAH-ree', voice: 'Buh-dahree', src: 'rule', art: ['hut'], facts: ['badari'],
    what: { 6: 'A place where some of Egypt’s first farmers lived.', 8: 'A place in southern Egypt. The first farmers we know of there lived in small villages of light huts, more than 6,000 years ago.' } },
  memphis: { part: 'places', word: 'Memphis', say: 'MEM-fiss', src: 'mw', art: ['nile_town_large'], facts: ['memphis'],
    what: { 6: 'The king’s city, in the time of the pyramids.', 8: 'The capital of Egypt in the time of the pyramids. Its old name meant “the white walls”.' } },
  abydos: { part: 'places', word: 'Abydos', say: 'uh-BY-doss', voice: 'Uh-bydoss', src: 'wiki', page: 'Abydos,_Egypt', art: ['nile_town_medium'], facts: ['abydos'],
    what: { 6: 'One of the oldest towns in Egypt.', 8: 'One of the oldest towns in Egypt. The first kings were buried here, and it had a giant brewery.' } },
  elephantine: { part: 'places', word: 'Elephantine', say: 'el-uh-fan-TY-nee', voice: 'Elephan-tie-nee', src: 'wiki', art: ['nile_town_small'], facts: ['granite'],
    what: { 6: 'An island in the Nile, near lots of pink stone.', 8: 'An island in the Nile at the south of Egypt. Granite for the king’s room in the pyramid came from Aswan, right beside it.' } },
  bubastis: { part: 'places', word: 'Bubastis', say: 'byoo-BASS-tiss', voice: 'Byoo-bastiss', src: 'mw', art: ['nile_town_small'], facts: ['bubastis'],
    what: { 6: 'A town in the green delta.', 8: 'A town in the delta. It was already there when the Great Pyramid was built, and its governor had a palace.' } },
  hermopolis: { part: 'places', word: 'Hermopolis', say: 'her-MOP-uh-liss', src: 'rule', art: ['nile_town_small'], facts: ['hermopolis'],
    what: { 6: 'A town in the middle of Egypt.', 8: 'The main town of its part of Egypt in the time of the pyramids. Egyptians called it Khemenu.' } },
  khemenu: { part: 'places', word: 'Khemenu', say: 'KHEH-meh-noo', voice: 'Kemmenoo', src: 'rule', old: true, facts: ['hermopolis'],
    what: { 6: 'The old Egyptian name for the town of Hermopolis.' } },
  coptos: { part: 'places', word: 'Coptos', say: 'KOP-toss', voice: 'Koptoss', src: 'rule', art: ['nile_town_small'], facts: ['coptos'],
    what: { 6: 'A town where trips to the Red Sea began.', 8: 'A town where travelers set out for the Red Sea, along a valley through the desert.' } },
  edfu: { part: 'places', word: 'Edfu', say: 'ED-foo', voice: 'Edfoo', src: 'wiki', art: ['nile_town_small'], facts: ['edfu'],
    what: { 6: 'A town that had big round grain stores.', 8: 'A town in southern Egypt. Long after the pyramids, it had at least seven round grain stores, each about 6 meters wide.' } },
  giza: { part: 'places', word: 'Giza', say: 'GHEE-zuh', voice: 'Gheeza', src: 'mw', art: ['pyramid_stage_5'], facts: ['bread', 'limestone'],
    what: { 6: 'The place where the Great Pyramid stands.', 8: 'The place where the Great Pyramid stands. The builders had their own town here, with bakeries.' } },
  tura: { part: 'places', word: 'Tura', say: 'TOH-rah', voice: 'Torah', src: 'wiki', page: 'Tura,_Egypt', art: ['limestone_block'], facts: ['limestone'],
    what: { 6: 'The place the smooth white stone came from.', 8: 'A place across the Nile from Giza. The smooth white limestone on the outside of the pyramid came from here by boat.' } },
  aswan: { part: 'places', word: 'Aswan', say: 'a-SWAHN', src: 'mw', art: ['granite_quarry'], facts: ['granite', 'dam'],
    what: { 6: 'A place in the south of Egypt with hard pink stone.', 8: 'A place in the south of Egypt, known for its granite. Today it has a huge dam that stopped the yearly flood.' } },
  desert: { part: 'places', word: 'desert', say: 'DEZ-urt', src: 'mw', art: ['sand'], facts: ['wordbook', 'desert'],
    what: { 6: 'A very dry land, where it hardly ever rains.', 8: 'Dry land with very little rain and few plants. Egypt’s desert once had more rain, but it faded away.' } },
  // --- Things ---
  pyramid: { part: 'things', word: 'pyramid', forms: ['pyramid', ['pyramids', 'PEER-uh-midz']], say: 'PEER-uh-mid', src: 'mw', art: ['pyramid_stage_5', 'pyramid_stage_4', 'pyramid_stage_3', 'pyramid_stage_2', 'pyramid_stage_1', 'pyramid'], facts: ['pyramid', 'wordbook'],
    what: { 6: 'A giant pointy building made of stone. The biggest was for King Khufu.', 8: 'A huge stone building with four sloping sides that meet at the top. The Great Pyramid has about 2.3 million blocks, and was the tallest thing people had built for more than 3,700 years.' } },
  granite: { part: 'things', word: 'granite', say: 'GRAN-it', src: 'mw', art: ['granite_block', 'granite'], facts: ['granite', 'quarry', 'wordbook'],
    what: { 6: 'A very, very hard stone. In our game it is pink.', 8: 'A very hard rock. Blocks for the king’s room in the pyramid came more than 900 kilometers by river, and some weigh up to 80 tonnes.' } },
  limestone: { part: 'things', word: 'limestone', say: 'LYME-stohn', src: 'mw', art: ['limestone_block', 'stone'], facts: ['limestone', 'wordbook'],
    what: { 6: 'A pale stone. Most of the pyramid is made of it.', 8: 'A pale rock, made mostly from the remains of living things, such as shells. Most of the Great Pyramid is limestone cut right beside it.' } },
  quarry: { part: 'things', word: 'quarry', say: 'KWOR-ee', src: 'mw', art: ['granite_quarry'], facts: ['quarry', 'wordbook'],
    what: { 6: 'A place where people cut stone out of the ground. They used pounding stones!', 8: 'A place where stone is cut out of the ground. Workers beat hard granite with pounding stones, and probably moved the blocks with levers.' } },
  pounder: { part: 'things', word: 'pounding stone', forms: ['pounding stone', 'pounding stones'], art: ['stonecutter'], facts: ['quarry'],
    what: { 6: 'A hard, round stone. Bang, bang! Workers hit the granite with it.', 8: 'A tool made of very hard, round stone. Copper tools alone were too soft for granite, so workers pounded it with these.' } },
  lever: { part: 'things', word: 'lever', forms: ['lever', ['levers', 'LEV-urz']], say: 'LEV-ur', src: 'mw', art: ['granite_quarry'], facts: ['quarry', 'wordbook'],
    what: { 6: 'A long, strong bar that helps you lift heavy things, like a seesaw.', 8: 'A strong bar that turns on one point, like a seesaw. Push down on one end, and the other end lifts something heavy.' } },
  sledge: { part: 'things', word: 'sledge', forms: ['sledge', ['sledges', 'SLEJ-iz'], ['sled', 'SLED'], ['sleds', 'SLEDZ']], say: 'SLEJ', src: 'mw', art: ['stone_haulers'], facts: ['dampsand', 'wordbook'],
    what: { 6: 'A strong wooden sled for pulling heavy stones over the sand.', 8: 'A strong, heavy sled. Builders pulled stones on sledges, and slightly wet sand made the pulling much easier.' } },
  boat: { part: 'things', word: 'boat', forms: ['boat', 'boats'], plain: true, art: ['nile_boat_sail_up', 'nile_boat_sail_down', 'nile_boat_stuck', 'boat', 'rowing'], facts: ['sails', 'granite'],
    what: { 6: 'Boats were like trucks in Egypt. The river pushed them north, and the wind pushed them south.', 8: 'The Nile was Egypt’s best road. Boats drifted north with the river, and put up a sail so the wind could blow them south.' } },
  ivory: { part: 'things', word: 'ivory', say: 'EYE-vuh-ree', src: 'mw', art: ['ivory'], facts: ['southgoods', 'ivorytags'],
    what: { 6: 'What elephant tusks are made of.', 8: 'The hard white stuff of tusks and big teeth. Egyptians carved it. It came from lands farther south.' } },
  ebony: { part: 'things', word: 'ebony', say: 'EB-uh-nee', src: 'mw', art: ['ebony'], facts: ['southgoods', 'wordbook'],
    what: { 6: 'Very dark, very hard wood.', 8: 'A hard, heavy, nearly black wood. It came to Egypt from lands farther south.' } },
  incense: { part: 'things', word: 'incense', say: 'IN-senss', src: 'mw', art: ['incense'], facts: ['southgoods', 'wordbook'],
    what: { 6: 'Something you burn to make a nice smell.', 8: 'Something that is burned for its sweet smell.' } },
  copper: { part: 'things', word: 'copper', forms: ['copper'], plain: true, art: ['copper'], facts: ['northgoods'],
    what: { 6: 'A shiny orange metal, good for tools.', 8: 'A soft orange metal. It came to Egypt through the delta.' } },
  palette: { part: 'things', word: 'palette', forms: ['palette', ['palettes', 'PAL-its']], say: 'PAL-it', src: 'mw', art: ['stone_palette'], facts: ['turtle', 'narmerpalette'],
    what: { 6: 'A flat stone for mixing paint. Some had pictures carved on them!', 8: 'A flat stone for grinding eye paint. Big ones were carved with pictures of kings, animals and battles.' } },
  crowns: { part: 'things', word: 'two crowns', say: '', art: ['the_two_crowns'], plain: true, facts: ['crowns'],
    what: { 6: 'A white crown for the south, and a red crown for the north.', 8: 'A tall white crown for the south, and a red crown for the north. Kings used both to show that they ruled the two lands.' } },
  cedar: { part: 'things', word: 'cedar', say: 'SEE-dur', src: 'mw', art: ['cedar_wood'], facts: ['cedar', 'wordbook'],
    what: { 6: 'A tall tree with strong wood. It is good for making ships!', 8: 'A tall tree with strong, sweet-smelling wood. Egypt brought cedar by ship, most likely from Lebanon.' } },
  papyrus: { part: 'things', word: 'papyrus', say: 'puh-PY-russ', src: 'mw', art: ['papyrus_sheet'], facts: ['papyrus'],
    what: { 6: 'A tall plant that grows by the Nile. Egyptians made paper from it!', 8: 'A tall plant from the Nile valley. Its soft middle was cut into strips and pressed together to write on.' } },
  bakery: { part: 'things', word: 'bakery', forms: ['bakery', ['bakeries', 'BAY-kuh-reez']], say: 'BAY-kuh-ree', src: 'mw', art: ['bakery', 'baker'], facts: ['bread'],
    what: { 6: 'A place where bread is made.', 8: 'A place where bread is made. The pyramid builders’ town had bakeries full of big clay bread pots.' } },
  bread: { part: 'things', word: 'bread', plain: true, art: ['bread'], facts: ['bread', 'crops'],
    what: { 6: 'Yum! Builders were paid with bread, not money.', 8: 'Egyptians made bread from their grain. Builders got it as pay, and it was baked in big pots shaped like bells.' } },
  brewery: { part: 'things', word: 'brewery', forms: ['brewery', ['breweries', 'BROO-uh-reez']], say: 'BROO-uh-ree', src: 'mw', art: ['brewery', 'brewer'], facts: ['abydos', 'wordbook'],
    what: { 6: 'A place where beer is made.', 8: 'A place where beer is made. A giant one stood at Abydos long before the pyramids.' } },
  beer: { part: 'things', word: 'beer', plain: true, art: ['beer_jar', 'beer'], facts: ['crops', 'bread'],
    what: { 6: 'A drink made from grain. Builders were paid with it!', 8: 'A drink made from grain. Pyramid builders got bread and beer as pay, and diggers find lots of broken beer jars in their town.' } },
  wheat: { part: 'things', word: 'wheat', plain: true, art: ['wheat_bundle', 'wheat'], facts: ['crops', 'sowing'],
    what: { 6: 'A plant that we grow for food. Its seeds make bread!', 8: 'A plant grown for its seeds, called grain. Farmers planted it in the wet mud after the flood, and used it for bread.' } },
  barley: { part: 'things', word: 'barley', say: 'BAR-lee', src: 'mw', art: ['wheat_bundle'], facts: ['crops', 'wordbook'],
    what: { 6: 'A plant like wheat.', 8: 'A grass grown for its grain. Wheat and barley were Egypt’s main crops, made into bread and beer.' } },
  storeroom: { part: 'things', word: 'store room', forms: ['store room', 'store rooms'], plain: true, art: ['store_room_full', 'store_room_half_full', 'store_room_empty', 'pit'], facts: ['graincoin', 'badfloods'],
    what: { 6: 'A safe place to keep food for a hungry year.', 8: 'A safe place to keep grain for a bad year. Grain was used like money in Egypt, so a grain store was also a bank!' } },
  basket: { part: 'things', word: 'grain basket', forms: ['basket', 'baskets', 'grain'], plain: true, art: ['grain_basket', 'food_basket', 'basket'], facts: ['graincoin', 'faiyum'],
    what: { 6: 'A basket full of grain. Grain is the seeds we eat!', 8: 'Grain is the seeds of plants like wheat. It was food, and it was used like money too. Some early farmers kept it in pits lined with basketwork.' } },
  hut: { part: 'things', word: 'hut', forms: ['hut', 'huts'], plain: true, art: ['hut'], facts: ['merimde', 'badari'],
    what: { 6: 'A small, simple house.', 8: 'A small, simple house. Egypt’s first farmers lived in light huts, and some were round or oval.' } },
  ditch: { part: 'things', word: 'ditch', forms: ['ditch', 'ditches'], plain: true, art: ['ditch'], facts: ['ditch'],
    what: { 6: 'A long hole in the ground that brings water to the fields.', 8: 'A long, narrow hole dug to lead water somewhere. A famous old picture, about 5,000 years old, shows a king digging one.' } },
  canal: { part: 'things', word: 'canal', forms: ['canal', ['canals', 'kuh-NALZ']], say: 'kuh-NAL', src: 'mw', art: ['ditch'], facts: ['wordbook'],
    what: { 6: 'A river made by people! It brings water to dry fields.', 8: 'A waterway dug by people, for boats or for watering fields.' } },
  mud: { part: 'things', word: 'flood mud', forms: ['mud'], plain: true, art: ['mud'], facts: ['mud', 'soil'],
    what: { 6: 'Dark mud the river leaves behind. Plants love it!', 8: 'The dark, rich mud that the Nile left on the fields after each flood. It holds water and plant food, so crops grow well.' } },
  pottery: { part: 'things', word: 'clay pot', forms: ['clay pot', 'clay pots', 'pots', 'pot'], plain: true, art: ['pot'], facts: ['blacktop', 'paintedpots'],
    what: { 6: 'A pot made of clay and baked in a fire. People painted them, too!', 8: 'Clay shaped by hand and baked in a fire. Clay turns red where it gets air, and black where it gets none. Later potters painted boats, people and birds on their pots.' } },
  ochre: { part: 'things', word: 'ochre', say: 'OH-kur', src: 'mw', page: 'ocher', art: ['ochre'], facts: ['paints'],
    what: { 6: 'Red or yellow earth. You can make paint with it!', 8: 'Red or yellow earth with iron in it. Ground up and mixed with something sticky, it makes paint.' } },
  clappers: { part: 'things', word: 'clappers', say: 'KLAP-urz', src: 'mw', page: 'clapper', art: ['clappers'], facts: ['clappers'],
    what: { 6: 'Two sticks that you knock together to make a beat. Clack, clack!', 8: 'Two pieces of wood or ivory that are knocked together to keep a beat. They are the oldest rhythm instrument known in the Nile valley. Later ones were shaped like hands.' } },
  flute: { part: 'things', word: 'flute', forms: ['flute', 'flutes'], plain: true, art: ['flute'], facts: ['flute', 'fieldsong'],
    what: { 6: 'A long pipe that you blow to make music.', 8: 'A long pipe that you blow to make music. A picture of one was carved in Egypt before the first kings. Later pictures show flute players in the fields at harvest.' } },
  hippo: { part: 'things', word: 'hippo', forms: ['hippo', ['hippos', 'HIP-ohz']], say: 'HIP-oh', src: 'mw', art: ['hippo'], facts: ['hippo', 'hipponame'],
    what: { 6: 'A huge animal that lives in rivers and eats plants. At night it came out and ate the farmers’ food!', 8: 'Its long name is hippopotamus (hip-uh-POT-uh-muss), from Greek words for “river horse”. Hippos came out at night and could strip a farmer’s field.' } },
  crocodile: { part: 'things', word: 'crocodile', forms: ['crocodile', ['crocodiles', 'KROK-uh-dylez']], say: 'KROK-uh-dyle', src: 'mw', art: ['crocodile'], facts: ['crocodile'],
    what: { 6: 'A big animal with lots of teeth. It lives in the Nile. Stay back!', 8: 'A huge reptile of the Nile that can grow to about 5 meters long. It eats fish, birds and other animals, and people had to watch out for it. Egyptians even had a crocodile god.' } },
  ibis: { part: 'things', word: 'ibis', say: 'EYE-biss', src: 'mw', art: ['ibis'], facts: ['ibis'],
    what: { 6: 'A white bird with a black head and a long, curved beak. It looks for food in the mud.', 8: 'A white bird with a bare black head and a long, curved beak. Egyptians drew their god of wisdom with an ibis head. It no longer lives wild in Egypt.' } },
  donkey: { part: 'things', word: 'donkey', forms: ['donkey', 'donkeys'], plain: true, art: ['donkey'], facts: ['donkey'],
    what: { 6: 'A strong animal that carries heavy things for people.', 8: 'A strong animal that carries loads. Donkeys buried near an early king, about 5,000 years ago, have marks on their bones from carrying heavy things.' } },
  cat: { part: 'things', word: 'cat', forms: ['cat', 'cats'], plain: true, art: ['cat'], facts: ['cat'],
    what: { 6: 'A furry hunter. People in Egypt had cats long, long ago!', 8: 'Six cats were buried together in Egypt about 6,000 years ago, and people may have been looking after them.' } },
  mammoth: { part: 'things', word: 'mammoth', forms: ['mammoth', ['mammoths', 'MAM-uths']], say: 'MAM-uth', src: 'mw', art: ['mammoth'], facts: ['mammoth'],
    what: { 6: 'A big, hairy animal like an elephant. There are none left.', 8: 'A hairy relative of the elephant, with long curved tusks. The last ones died about 4,000 years ago.' } },
  nilometer: { part: 'things', word: 'nilometer', forms: ['nilometer', ['nilometers', 'ny-LOM-uh-turz']], say: 'ny-LOM-uh-tur', src: 'mw', facts: ['nilometer'],
    what: { 6: 'A giant ruler for the Nile. It showed how high the water was.', 8: 'A stone well or wall with marks that showed how high the Nile had risen. It helped to predict the harvest, and to set taxes.' } },
  cattle: { part: 'things', word: 'cattle', forms: ['cattle'], plain: true, art: ['cow_and_calf'], facts: ['cattle', 'feast'],
    what: { 6: 'Cows, bulls and their babies. The baby is called a calf.', 8: 'Cows, bulls and calves. Early kings traveled around Egypt for a “cattle count”, to see what people owned and collect taxes.' } },
  // --- Words to know: first the Egyptian ones ---
  akhet: { part: 'words', word: 'Akhet', say: 'AH-ket', voice: 'Ahket', src: 'rule', old: true, art: ['water'], facts: ['seasons'],
    what: { 6: 'The Egyptian name for flood time.', 8: 'The flood season, the first of Egypt’s three seasons.' } },
  peret: { part: 'words', word: 'Peret', say: 'PEH-ret', voice: 'Pehret', src: 'rule', old: true, art: ['sprout'], facts: ['seasons'],
    what: { 6: 'The Egyptian name for growing time.', 8: 'The growing season, when the water went down and seeds were planted.' } },
  shemu: { part: 'words', word: 'Shemu', say: 'SHEH-moo', voice: 'Shemmoo', src: 'rule', old: true, art: ['wheat_bundle'], facts: ['seasons'],
    what: { 6: 'The Egyptian name for harvest time.', 8: 'The harvest season, when the grain was cut.' } },
  kemet: { part: 'words', word: 'Kemet', say: 'KEH-met', voice: 'Kemmet', src: 'rule', old: true, art: ['mud'], facts: ['kemet'],
    what: { 6: 'What Egyptians called their own land. It means “black land”.', 8: 'What ancient Egyptians called their country. It means “black land”, after the dark flood mud.' } },
  deshret: { part: 'words', word: 'Deshret', say: 'DESH-ret', src: 'rule', old: true, art: ['sand'], facts: ['kemet'],
    what: { 6: 'What Egyptians called the desert. It means “red land”.', 8: 'What ancient Egyptians called the desert. It means “red land”.' } },
  hieroglyph: { part: 'words', word: 'hieroglyph', forms: ['hieroglyph', ['hieroglyphs', 'HY-ruh-glifs']], say: 'HY-ruh-glif', src: 'mw', art: ['tag'], facts: ['narmername', 'wordbook'],
    what: { 6: 'A little picture used for writing in Egypt.', 8: 'A picture sign used for writing in ancient Egypt. Some stand for sounds, and some for whole words.' } },
  fiber: { part: 'words', word: 'fiber', forms: ['fiber', ['fibers', 'FY-burz']], say: 'FY-bur', src: 'mw', art: ['strips'], facts: ['fibers', 'wordbook'],
    what: { 6: 'A long, thin thread, like the strings in celery.', 8: 'A long, thin thread. Plants, paper and cloth are full of them.' } },
  ancient: { part: 'words', word: 'ancient', say: 'AYN-shunt', src: 'mw', facts: ['wordbook'], what: { 6: 'Very, very old.', 8: 'From a very long time ago.' } },
  silt: { part: 'words', word: 'silt', say: 'SILT', src: 'mw', art: ['mud'], facts: ['soil', 'wordbook'],
    what: { 6: 'Tiny bits of rock that a river carries. They make good soil.', 8: 'Tiny grains of rock, much smaller than sand, that a river carries and drops. Soil rich in silt holds water well.' } },
  surplus: { part: 'words', word: 'surplus', say: 'SUR-pluss', src: 'mw', art: ['grain_basket'], facts: ['surplus', 'wordbook'],
    what: { 6: 'Extra! What is left when everyone has enough.', 8: 'What is left over when everyone has enough. Spare food let some Egyptians do jobs other than farming.' } },
  monsoon: { part: 'words', word: 'monsoon', say: 'mon-SOON', src: 'mw', art: ['rain'], facts: ['wordbook', 'cause'],
    what: { 6: 'A wind that brings lots of rain in summer.', 8: 'A wind that changes with the seasons and can bring heavy summer rain.' } },
  highlands: { part: 'words', word: 'highlands', say: 'HY-lundz', src: 'mw', page: 'highland', art: ['mountain'], facts: ['wordbook'], what: { 6: 'High land with hills and mountains.' } },
  prediction: { part: 'words', word: 'prediction', forms: ['prediction', ['predictions', 'prih-DIK-shunz']], say: 'prih-DIK-shun', src: 'mw', art: ['seed'], facts: ['wordbook'],
    what: { 6: 'A smart guess about what will happen.', 8: 'What you think will happen, before you find out. Scientists make one, then test it.' } },
  evidence: { part: 'words', word: 'evidence', say: 'EV-uh-dents', src: 'mw', facts: ['wordbook', 'bread'],
    what: { 6: 'A clue that helps us know what is true.', 8: 'Clues that show what is true. Broken bread pots are evidence that many workers were fed at Giza.' } },
  ceremony: { part: 'words', word: 'ceremony', say: 'SAIR-uh-moh-nee', src: 'mw', facts: ['wordbook'], what: { 6: 'A special event, done the same way each time.', 8: 'A special event with set things to do and say, such as crowning a king.' } },
  kilometer: { part: 'words', word: 'kilometer', forms: ['kilometer', ['kilometers', 'kuh-LOM-uh-turz']], say: 'kuh-LOM-uh-tur', src: 'mw', facts: ['wordbook'], what: { 6: 'A way to measure how far. It is 1,000 meters.', 8: 'A length of 1,000 meters. It is a bit more than half a mile.' } },
};

const ids = Object.keys(WORDS);
for (const id of ids) WORDS[id].forms = (WORDS[id].forms || [WORDS[id].word]).map(f => [].concat(f));
const formOf = {}, itemOf = {};
for (const id of ids) {
  for (const [form, say] of WORDS[id].forms) formOf[form.toLowerCase()] = { id, form, say: say || (form.toLowerCase() === WORDS[id].word.toLowerCase() || !WORDS[id].say ? WORDS[id].say : WORDS[id].say.replace(' SEE', '')) };
  for (const a of WORDS[id].art || []) if (!itemOf[a] && WORDS[id].part !== 'words') itemOf[a] = id;
}
// A picture belongs to the thing it shows, not to a place or person that borrows it
Object.assign(itemOf, { granite_quarry: 'quarry', nile_boat_sail_up: 'boat', pyramid_stage_5: 'pyramid', limestone_block: 'limestone', wheat_bundle: 'wheat', hut: 'hut', pharaoh_khufu: 'khufu' });
for (const a of ['water', 'sea', 'mountain', 'fish', 'book', 'nile_town_small', 'nile_town_medium', 'nile_town_large']) delete itemOf[a];
/** The encyclopedia page for a studio graphic or an icon, if it has one. */
export const pageOf = art => itemOf[art] || '';

const finder = new RegExp(`(?<![\\w-])(${Object.values(formOf).map(f => f.form).sort((a, b) => b.length - a.length).map(f => /^[a-z]/.test(f) ? `[${f[0]}${f[0].toUpperCase()}]${f.slice(1)}` : f).join('|')})(?![\\w-])`, 'g');
/** Splits text at the words that have a page: [{ text }, { text, id, say }, …]. */
export function split(text) {
  const out = []; let at = 0;
  for (const m of text.matchAll(finder)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push({ text: m[0], ...formOf[m[0].toLowerCase()] }); at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}
/** The same text, spelled so the reading voice says the names right. */
export const forVoice = text => split(text).map(p => p.id && WORDS[p.id].voice || p.text).join('');
