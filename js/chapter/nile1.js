/* The What If Atlas: the Nile, chapter 1, The River. The rules and the order of play.
 * TAG: CHAPTER-NILE1
 * Words live in js/data/nile1.js, pictures in js/art/. The numbers that balance the game are in RULES. */
import { calm, h } from '../core/dom.js';
import { icon } from '../art/icons.js';
import { lab, person } from '../art/people.js';
import { picture } from '../art/studio.js';
import { fishingScene } from '../art/fishing.js';
import { fullMap, mapBoard } from '../art/map.js';
import { valley, FIELDS } from '../art/valley.js';
import { board } from '../art/board.js';
import { shareScene } from '../art/share.js';
import { pot, SOILS } from '../art/pots.js';
import { player, savePlayer } from '../core/store.js';
import { rich, yearSign } from '../core/words.js';
import { buildable, everyTile, kindOf, level } from '../data/land.js';
import { flipCards } from '../core/flipcards.js';
import * as T from '../data/nile1.js';
import { potPicture, paintPot } from '../art/potpaint.js';
import { newSong, songBoard, songButton, stopSong } from '../art/music.js';
import { endingPicture } from '../art/endings.js';
import { bigPicture, bomb } from '../core/pops.js';
import { endingOf, pickFloods } from './endings.js';

export const RULES = {
  families: 3, maxFamilies: 6,
  eats: 2,                                   // pieces of food each family eats a year
  plots: 2, maxPlots: 10,                    // fields each family plants, and the most a village can
  mudField: 2, dryField: .5,                 // bundles of wheat from one field
  welcome: 3,                                // pieces of food to welcome a new family
  reach: { normal: 3, high: 5, low: 1 },     // how far up the land each flood comes: levels 1 to 5, two fields in each
  ditch: 2,                                  // extra levels a ditch waters
  fish: { low: 1, normal: 2, high: 4 },      // fish in the Faiyum lake, by the flood
  trade: 3, help: 5,
};

/** The floods are a surprise in every game (js/chapter/endings.js). `again` is true when anyone here has played before. */
export function newGame(ids) {
  const all = ids.map(player), again = all.some(p => p.journal?.length || p.endings?.length);
  return { chapter: 'nile1', arts: true, players: ids, step: 0, turn: 0, stars: 0, families: RULES.families, stored: 0, years: [], drafts: {}, started: Date.now(), again, floods: pickFloods(!again, all.find(p => p.floods)?.floods) };
}

/** How many levels of land this flood covers, after the place and any ditch are counted.
 * Pass false to leave the ditch out: it waters fields, but never floods a hut. */
export function reach(g, flood, ditch = true) {
  let n = RULES.reach[flood];
  if (flood === 'normal' && g.site === 'merimde') n++;
  if (flood === 'low' && g.site === 'badari') n++;
  if (ditch && g.idea === 'ditch') n += RULES.ditch;
  return Math.min(FIELDS, n);
}
/** g.huts lists the tile of each hut. This gives the kind of place each one stands on: bank, high or desert. */
export const homes = g => g.huts.map(t => kindOf(g.site, t));
/** Fields to plant: two for each family, and up to two fewer when huts are far away in the desert. */
export const plots = g => Math.max(2, Math.min(RULES.maxPlots, g.families * RULES.plots) - Math.min(2, homes(g).filter(k => k === 'desert').length));
/** Food lost: up to half of what is saved, by how many of the huts the water reached. */
export const spoiled = (g, hit) => Math.ceil(g.stored / 2 * hit / g.huts.length);
/** Games saved before the arts were added have two steps fewer. This moves them to the right step, once. */
export function openGame(g) {
  if (!g.arts) { g.arts = true; g.step += g.step > 8 || g.ending ? 2 : g.step > 5 ? 1 : 0; }
  return g;
}
/** Games saved by v01.0001 knew only one kind of place. This gives those villages tiles to stand on. */
export function giveTiles(g) {
  if (!g.huts && g.home) g.huts = buildable(g.site, g.home).slice(0, g.families);
  return g;
}

const stats = g => h('div', { class: 'stats' },
  h('span', {}, icon('family'), h('b', {}, g.families), g.families === 1 ? ' family' : ' families'),
  h('span', {}, icon('pit'), h('b', {}, g.stored), ' saved'),
  h('span', {}, icon('star'), h('b', {}, g.stars)));

// --- 1. THE RIVER: find where the flood starts -------------------------------------------
async function river(s) {
  let picked;
  const board = mapBoard('basin', {
    alt: 'A map of northeast Africa. The Nile runs north from Lake Victoria and the mountains of Ethiopia to the Mediterranean Sea.',
    labels: [{ name: 'Egypt', at: [28.2, 26.6], kind: 'land' }, { name: 'Red Sea', at: [37.6, 21.5], kind: 'sea' }],
    places: [{ id: 'sea', name: 'The sea', at: [29.6, 31.7], chip: [-16, 4] }, { id: 'ethiopia', name: 'Mountains', at: [37.6, 10.6], chip: [-3, 8] }, { id: 'victoria', name: 'Big lake', at: [33, -1], chip: [-22, -7] }],
    onPick: id => picked?.(id),
  });
  board.el.append(yearSign('nile1'));
  s.show(board.el);
  s.say(T.RIVER.intro, 'face-talk');
  for (;;) {
    const id = await s.turn(() => new Promise(r => { picked = r; }));
    if (id === 'ethiopia') break;
    board.mark(id, 'no');
    s.say(T.RIVER.wrong[id], 'face-surprised');
  }
  board.lock(); board.mark('ethiopia', 'yes');
  s.say(T.RIVER.right, 'face-happy');
  await board.flood(s.wait);
  await s.next();
  await s.tell(T.RIVER.after, 'face-talk');
  await s.ask(T.QUESTIONS.river);
  await bomb(s, 'longwalk');
}

// --- 2. WHERE TO SETTLE --------------------------------------------------------------------
/** The map fills the screen. Tapping a town highlights it and pulls up its card, in place of the card before. */
async function settle(s) {
  let settled;
  const chosen = new Promise(r => { settled = r; });
  const map = fullMap('egypt', {
    alt: 'A map of Egypt. A thin green strip follows the Nile through the desert and spreads into a wide delta by the sea.',
    labels: [{ name: 'Mediterranean Sea', at: [29.2, 32], kind: 'sea' }, { name: 'Red Sea', at: [35.5, 25.6], kind: 'sea' }, { name: 'Delta', at: [31.1, 31.05], kind: 'land' }],
    places: Object.entries(T.SITES).map(([id, p]) => ({ id, ...p })), focus: [27.6, 26.5, 33.2, 31.4],
    onPick: id => {
      const place = T.SITES[id], town = id !== 'desert';
      if (!town) s.g.triedDesert = true;
      map.select(id);
      s.card({
        title: place.name, words: town && s.level === 12 ? place.gift : place.say, face: town ? 'face-happy' : 'face-sad', onClose: () => map.select(null),
        body: town ? [s.level < 12 ? h('p', { class: 'gift' }, icon(place.icon), h('span', {}, rich(place.gift))) : '', h('button', { class: 'big', type: 'button', onclick: () => { if (s.alive()) { map.lock(); s.acts(); settled(id); } } }, 'Settle here')] : [],
      });
    },
  });
  s.full();
  map.el.append(yearSign('nile1'));
  s.show(map.el);
  s.say(T.SETTLE);
  const { site, tried } = await s.turn(async () => ({ site: await chosen, tried: s.g.triedDesert }));
  s.g.site = site; if (tried) s.g.triedDesert = true;
  s.save();
}

// --- THE PLAYABLE MAP: the board fills the screen, with the village's numbers on top ------------------------
const badges = g => [['family', g.families, 'families'], ['pit', g.stored, 'pieces of saved food'], ['star', g.stars, 'stars']].map(([pic, n, name]) => h('span', { role: 'img', 'aria-label': `${n} ${name}` }, icon(pic), h('b', {}, n)));
function openMap(s, map, title) {
  const hud = h('div', { class: 'stats' }, badges(s.g));
  s.show(h('div', { class: 'land' }, map.el, h('div', { class: 'hud' }, hud, yearSign(s.g.site, title))));
  return () => hud.replaceChildren(...badges(s.g));
}

/** The player taps a tile for each new hut. A new hut can be dragged to
 * another tile, or tapped to pick it up again. */
async function placeHuts(s, map, count, { words, where = null, done = 'Build here' }) {
  const g = s.g, old = [...g.huts];
  let last = null;                                             // the kind of place the Sage talked about last
  if (!count) return;
  s.say(words, 'face-talk');
  await s.turn((before = []) => new Promise(r => {
    const fresh = [...before];
    const left = h('p', { class: 'left' }), go = h('button', { class: 'big finger', type: 'button', onclick: () => { if (s.alive()) { map.pick(null); s.acts(); r(fresh); } } }, done);
    const show = moved => {
      const k = count - fresh.length;
      g.huts = [...old, ...fresh];
      map.huts(g.huts, { fresh: moved });
      left.textContent = (k ? `Huts left to build: ${k}.` : 'All built!') + (fresh.length ? ' Drag a hut to move it.' : '');
      go.disabled = k > 0;
      const free = buildable(g.site, where).filter(t => !old.includes(t));
      map.pick(free.filter(t => k || fresh.includes(t)), tap);
      map.drags(fresh, free.filter(t => !fresh.includes(t)), (from, to) => { fresh[fresh.indexOf(from)] = to; show(to); greet(to); });
    };
    const greet = t => {
      const kind = kindOf(g.site, t);
      if (!where && kind !== last) { last = kind; s.react(T.HOMES.find(o => o.id === kind).say, 'face-happy'); }
    };
    const tap = t => {
      if (fresh.includes(t)) { fresh.splice(fresh.indexOf(t), 1); return show(); }
      fresh.push(t); show(t); greet(t);
    };
    s.acts(left, go);
    show();
  }), fresh => { g.huts = [...old, ...fresh]; map.huts(g.huts); });
}

// --- 3. WHERE TO BUILD: look at the diagram, then place each hut on the map ------------------------------------
async function home(s) {
  const g = s.g, v = valley({ lake: g.site === 'faiyum' }), map = board(g.site, s.p.who);
  g.huts = [];
  v.spots(T.HOMES.map((o, i) => ({ id: o.id, n: i + 1 })));
  s.show(v.el);
  s.say(T.BUILD);
  await s.turn(() => new Promise(r => s.acts(h('ul', { class: 'sums places' }, T.HOMES.map((o, i) => h('li', {}, icon(o.icon), h('span', {}, h('b', {}, `${i + 1}. ${o.label}`), h('small', {}, o.note))))), h('button', { class: 'big finger', type: 'button', onclick: () => { if (s.alive()) { s.acts(); r(); } } }, 'Build on the map'))));
  openMap(s, map);
  await placeHuts(s, map, g.families, { words: T.PLACE.start, done: 'This is our village' });
  g.homeFirst = [...new Set(homes(g))];
  await bomb(s, 'greensahara');
}

// --- 4. THE FLOOD SOIL EXPERIMENT ----------------------------------------------------------------
async function soil(s) {
  s.host('scientist'); s.show(lab('talk', true));
  await s.tell(T.SOIL.meet, 'face-talk', 'Let’s test it!');
  const kinds = s.level >= 10 ? ['sand', 'mix', 'mud'] : ['sand', 'mud'], pots = kinds.map(pot);
  const cells = kinds.map((k, i) => h('button', { class: 'cell', type: 'button', disabled: true, 'data-pot': k }, pots[i].el, h('b', {}, SOILS[k].name), h('small', {}, ' ')));
  s.show(h('div', { class: 'pots n' + kinds.length }, cells));
  s.say(T.SOIL.intro, 'face-talk');
  const guess = await s.pick(kinds.map(k => ({ id: k, label: SOILS[k].name, icon: k })));
  if (s.level >= 10) {
    const f = T.SOIL.fair, options = f.options.map((label, i) => ({ id: i, label, icon: ['mud', 'water', 'sun'][i] })), off = [];
    s.say(f.q);
    for (let got; (got = await s.pick(options, { off })) !== 0;) { off.push(got); s.say(s.level === 12 ? 'Not quite. Think again.' : `${f.hint} ${f.q}`, 'face-surprised'); }
  }
  s.say(T.SOIL.pour);
  const water = async (c, i) => {
    c.disabled = true; c.classList.remove('glow');
    await pots[i].pour(s.wait);
    c.lastChild.textContent = `kept ${pots[i].keeps} of 4 cups`;
  };
  await s.turn(async () => { await Promise.all(cells.map((c, i) => new Promise(r => {
    c.disabled = false; c.classList.add('glow');
    c.onclick = () => water(c, i).then(r);
  }))); }, () => Promise.all(cells.map(water)));
  await s.tell(T.SOIL.poured, 'face-surprised', 'Wait for the wheat to grow');
  pots.forEach(p => p.grow());
  const right = guess === 'mud';
  if (!right) s.miss('soil');
  if (s.fresh('soil')) s.g.stars++;
  s.g.guess = guess; s.save();
  await s.wait(700);
  await s.tell(right ? T.SOIL.right : T.SOIL.wrong, 'face-happy');
  await s.tell(T.SOIL.why, 'face-talk');
  s.show(lab('cheer', false, ['two_paper_cups_test', 'drip']));
  await s.tell(T.SOIL.home, 'face-happy');
  s.show(lab('think'));
  await s.ask(T.QUESTIONS.soil);
  s.host();
  await bomb(s, 'mountainmud');
}

/** The food basket. Nobody can finish while a family is hungry and there is still food. */
async function share(s, { basket, net, store }) {
  const note = h('p', { class: 'left', 'aria-live': 'polite' }), go = h('button', { class: 'big finger', type: 'button' });
  let finished = false;
  const show = extra => {
    if (finished) return;
    const k = scene.hungry(), stuck = scene.outOfFood();
    note.textContent = (extra ? s.t(extra) + ' ' : '') + (k && stuck ? 'All the food is gone.' : k ? `Hungry families: ${k}${scene.left() ? '' : '. Drag food from the store room!'}` : scene.left() ? 'Everyone is fed! Drag the rest to the store room, or tap the button.' : 'Everyone is fed, and the rest is stored!');
    go.textContent = !k && scene.left() ? 'Store the rest' : 'Done sharing';
    go.disabled = k > 0 && !stuck;
  };
  const scene = shareScene({ families: s.g.families, basket, net, store, eats: RULES.eats, who: s.p.who, onChange: () => show(), onFull: () => show(s.level < 12 && T.YEAR.full) });
  s.show(h('div', { class: 'land share' }, scene.el));
  s.say(net ? s.t(T.YEAR.share).replace('Touch the basket', 'Touch the basket or the net') : T.YEAR.share, 'face-talk');
  await new Promise(done => {
    go.onclick = async () => { if (!s.alive()) return; finished = go.disabled = true; go.previousElementSibling?.remove(); scene.lock(); await scene.storeRest(s.wait); await s.wait(500); s.acts(); done(); };
    s.acts(note, go); show();
  });
}

// --- 5. THREE YEARS: flood, plant, harvest, save. Diagrams show why, and the map is where it is played ------------
const year = n => async s => {
  const g = giveTiles(s.g), flood = g.floods[n - 1], title = `Year ${n} of 3`;
  if (g.years[n - 1]) return n === 2 && s.ask(T.QUESTIONS.years);   // came back after the harvest: only the question is left
  // The side view of the flood fills the space beside or above the Sage. A phone on its side has no room for the tall picture
  const upright = matchMedia('(orientation: portrait), (min-width: 960px)').matches, map = board(g.site, s.p.who), v = valley({ lake: g.site === 'faiyum', tall: upright });
  const diagram = () => { v.homes(homes(g)); s.show(h('div', { class: 'scene' + (upright ? ' tall' : '') }, ...upright ? [v.el, h('div', { class: 'hud' }, h('div', { class: 'stats' }, badges(g)), yearSign(g.site, title))] : [yearSign(g.site, title), v.el, stats(g)])); };
  map.huts(g.huts);
  if (g.idea === 'ditch') { v.ditch(); map.ditch(); }

  // The flood season: the diagram shows how high, then the map shows how far
  let refresh = openMap(s, map, title);
  await s.tell(n === 1 && g.again ? T.YEAR.again : T.YEAR.start[n], 'face', 'Watch the river');
  const wet = reach(g, flood), top = reach(g, flood, false);
  diagram();
  await v.water(wet, s.wait);
  await s.tell(T.YEAR.flood[flood], flood === 'normal' ? 'face-happy' : 'face-surprised', 'See it on the map');
  const hit = g.huts.filter(t => level(g.site, t) <= top);
  refresh = openMap(s, map, title);
  s.say(T.YEAR.map, 'face-surprised');
  await map.flood(wet, s.wait, g.huts.filter(t => !hit.includes(t)));
  await s.next();
  const lost = hit.length ? spoiled(g, hit.length) : 0;
  if (hit.length) {
    map.wreck(hit);
    g.stored -= lost; refresh();
    await s.tell(T.WASHED(hit.length, g.huts.length, lost), 'face-sad');
  } else if (flood === 'high') await s.tell(T.YEAR.damage.safe, 'face-happy');
  if (g.idea === 'ditch' && flood === 'low') await s.tell(T.YEAR.ditch, 'face-happy');

  // The water goes down: first the diagram, then the map
  diagram();
  s.say(T.YEAR.mud, 'face-talk');
  await v.water(0, s.wait);
  v.mud(wet);
  await s.next('Back to the map');
  g.huts = g.huts.filter(t => !hit.includes(t));
  refresh = openMap(s, map, title);
  map.huts(g.huts); map.mud(wet);
  s.say(T.YEAR.mud, 'face-happy');
  await map.flood(0, s.wait);
  await placeHuts(s, map, hit.length, { words: T.PLACE.again });

  // The growing season
  s.say(T.YEAR.sow, 'face-talk');
  const land = everyTile.filter(t => kindOf(g.site, t) && !g.huts.includes(t)), fields = land.filter(t => kindOf(g.site, t) !== 'high');
  const seeds = Math.min(plots(g), fields.length), sown = () => fields.filter(t => map.tiles[t].crop);
  const sowAll = tiles => tiles.forEach(t => map.sow(t));
  await s.turn((before = []) => new Promise(done => {
    sowAll(before);
    const left = h('p', { class: 'left' }), go = h('button', { class: 'big finger', type: 'button', onclick: () => { if (s.alive()) { map.pick(null); s.acts(); done(sown()); } } }, 'Grow the wheat');
    const show = note => {
      const k = seeds - sown().length;
      left.textContent = (note ? s.t(note) + ' ' : '') + (k ? `Fields left to plant: ${k}` : 'All planted!');
      go.disabled = k > 0;
      map.pick(k ? land : sown(), tap, s.level === 6 && k ? fields.filter(t => map.tiles[t].mud && !map.tiles[t].crop) : []);
    };
    const tap = t => {
      const f = map.tiles[t], help = s.level < 12;
      if (kindOf(g.site, t) === 'high') { s.face('face-surprised'); return show(help && T.YEAR.hill); }
      if (f.crop) { map.sow(t, false); return show(); }
      const spare = fields.some(x => map.tiles[x].mud && !map.tiles[x].crop);
      map.sow(t);
      s.face(f.mud ? 'face-happy' : 'face-surprised');
      show(!f.mud && spare && help && T.YEAR.dry);
    };
    s.acts(left, go);
    show();
  }), sowAll);
  // The wheat grows on the map and in the diagram, where tall wheat stands on mud and short wheat on dry land
  map.grow();
  s.say('The sun shines, and the wheat grows and grows.', 'face-happy');
  await s.wait(1500);
  const tall = sown().filter(t => map.tiles[t].mud).length, short = sown().length - tall;
  diagram();
  for (let i = 0; i < Math.ceil(tall / 2); i++) v.sow(i);
  for (let i = 0; i < Math.ceil(short / 2) && wet + i < FIELDS; i++) v.sow(wet + i);
  v.grow();
  await s.next('Harvest on the map');
  refresh = openMap(s, map, title);

  // The harvest season: tap the wheat to cut it, then share out the food
  const ripe = sown(), mud = ripe.filter(t => map.tiles[t].mud).length, dry = ripe.length - mud;
  // A big count on the map grows with each tap: the wheat, and at the lake also the fish
  const tally = h('div', { class: 'tally', 'aria-live': 'polite' }), wheat = h('b', {}), fishes = h('b', {}); let bundles = 0, netted = 0;
  const count = () => { wheat.textContent = (Math.floor(bundles) || (bundles ? '' : 0)) + (bundles % 1 ? '½' : ''); fishes.textContent = netted; };
  const addUp = (pic, name, n) => tally.append(h('span', {}, picture(pic, null, 'icon', true), name + ' ', n));
  const bump = () => { count(); if (!calm()) tally.lastElementChild.animate([{ transform: 'scale(1.25)' }, {}], { duration: 260 }); };
  addUp('wheat_bundle', 'Wheat:', wheat); count();
  map.el.after(tally);
  s.say(T.YEAR.cut, 'face-happy');
  const cutOne = t => { const good = map.tiles[t].mud; map.cut(t, good ? '+' + RULES.mudField : '+½'); bundles += good ? RULES.mudField : RULES.dryField; bump(); };
  await s.turn(() => new Promise(done => {
    let todo = [...ripe], over = false;
    const cut = t => { todo = todo.filter(x => x !== t); cutOne(t); };
    const finish = () => { if (over || !s.alive()) return; over = true; map.pick(null); s.acts(); s.wait(900).then(done); };
    const show = () => { if (todo.length) map.pick(todo, t => { cut(t); show(); }); else finish(); };
    s.acts(h('button', { class: 'big', type: 'button', onclick: () => { [...todo].forEach(cut); finish(); } }, 'Cut it all'));
    show();
  }), () => ripe.forEach(cutOne));
  const fish = g.site === 'faiyum' ? RULES.fish[flood] : 0;
  if (fish) {                                                // then to the lake: a big flood means more water and more fish
    const caught = k => { netted = k; bump(); };
    addUp('fish', 'Fish:', fishes); count();
    await s.next('Go fishing');
    await s.turn(() => new Promise(done => {
      const left = h('p', { class: 'left', 'aria-live': 'polite' }), help = h('button', { class: 'big soft', type: 'button', onclick: () => lake.help() }, 'Help me catch one');
      const show = (extra = '') => { left.textContent = extra + `Fish left: ${fish - netted}`; };
      const lake = fishingScene({ flood, count: fish, who: s.p.who, onCatch: k => { if (s.alive()) { caught(k); show(); s.face('face-happy'); } }, onBump: () => show('Sand! Steer around it. '), onDone: () => { if (s.alive()) { s.acts(); done(fish); } } });
      s.show(h('div', { class: 'land fishing' }, lake.el, h('div', { class: 'hud' }, h('div', { class: 'stats' }, badges(g)), yearSign(g.site, title)), tally));
      s.say(T.YEAR.fish[flood], 'face-talk');
      s.acts(left, help); show();
    }), caught);
    s.host('scientist');                                     // why the flood matters to fish is the science part
    await s.tell(T.YEAR.caught[flood], 'face-happy');
    s.host();
    refresh = openMap(s, map, title); map.el.after(tally);
  }
  const crop = Math.floor(mud * RULES.mudField + dry * RULES.dryField);
  const need = g.families * RULES.eats, start = g.stored, total = start + crop + fish;
  const row = (pic, text, amount) => h('li', {}, picture(pic), h('span', {}, text), h('b', {}, amount));
  s.say(T.YEAR.harvest, 'face-happy');
  const sums = h('ul', { class: 'sums' }, row('wheat_bundle', bundles > crop ? 'Wheat from your fields. The last half is too small to share' : 'Wheat from your fields', '+' + crop), fish ? row('fish', 'Fish in your net', '+' + fish) : null, start ? row('store_room_half_full', 'Saved from before', '+' + start) : null, row('nile_family_1', `Food for ${g.families} ${g.families === 1 ? 'family' : 'families'}`, '−' + need));
  await s.turn(() => new Promise(r => s.acts(sums, h('button', { class: 'big finger', type: 'button', onclick: () => { if (s.alive()) { s.acts(); r(); } } }, 'Share out the food'))));
  map.clear();

  // Share it out: every piece is dragged from the basket to a family or the store room
  let left = total - need, gone = 0;
  const helped = left < 0 && g.idea === 'trade';
  if (helped) { left += RULES.help; await s.tell(T.YEAR.helped, 'face-happy'); }
  await s.turn(() => share(s, { basket: crop + (helped ? RULES.help : 0), net: fish, store: start }));
  if (left < 0) {
    gone = Math.min(g.families - 1, Math.ceil(-left / RULES.eats));
    g.families -= gone; left = 0;
  }
  if (gone) g.huts = g.huts.slice(0, g.families);
  g.stored = left; map.huts(g.huts); refresh = openMap(s, map, title);
  if (gone) await s.tell(T.YEAR.short, 'face-sad');
  else if (!helped && crop + fish < need) await s.tell(T.YEAR.saved, 'face-happy');

  // Save it, or grow the village
  let joined = 0;
  const room = () => Math.min(Math.floor(g.stored / RULES.welcome), RULES.maxFamilies - g.families);
  if (n < 3 && room() > 0) {
    s.say(T.YEAR.spare, 'face-talk');
    const most = room();
    joined = await s.turn((before = 0) => new Promise(done => {
      const num = h('b', { class: 'num' }), say = h('p', { class: 'left' });
      const less = h('button', { class: 'step', type: 'button', 'aria-label': 'One family fewer', onclick: () => set(joined - 1) }, '−'), more = h('button', { class: 'step', type: 'button', 'aria-label': 'One family more', onclick: () => set(joined + 1) }, '+');
      const set = k => { joined = k; num.textContent = k; less.disabled = k <= 0; more.disabled = k >= most; say.textContent = `New families: ${k}. Food to save: ${g.stored - k * RULES.welcome}`; [...waiting.children].forEach((f, i) => f.classList.toggle('in', i < k)); };
      // The families who want to join. Each one steps forward when it is chosen
      const waiting = h('div', { class: 'waiting', role: 'img', 'aria-label': `Families who want to join: ${most}` }, Array.from({ length: most }, (_, i) => picture(`nile_family_${(g.families + i) % 6 + 1}`, 'walk', 'guest')));
      set(before);
      s.acts(waiting, h('div', { class: 'stepper' }, less, num, more), say, h('button', { class: 'big', type: 'button', onclick: () => { if (s.alive()) { s.acts(); done(joined); } } }, 'That’s my choice'));
    }));
    g.families += joined; g.stored -= joined * RULES.welcome; refresh();
    await placeHuts(s, map, joined, { words: T.PLACE.welcome });
    await s.tell(joined ? { 6: 'Welcome, new friends!', 8: `Your village grows to ${g.families} families. More hands for the fields!` } : { 6: 'You saved it all. Smart!', 8: 'All of it goes into the grain pits, safe for a bad year.' }, 'face-happy');
  }
  g.years[n - 1] = { flood, crop, fish, lost, hit: hit.length, gone, joined, helped, families: g.families, stored: g.stored };
  s.save();
  if (n === 2) await s.ask(T.QUESTIONS.years);
};

// --- THE ARTS: every player makes a pot, and one player makes the song for the harvest party --------------------
async function clay(s) {
  const g = s.g, turn = g.turn, pots = {};
  await bigPicture(s, 'riverhomes');
  for (const [i, id] of g.players.entries()) {
    g.turn = i;                                                // everyone gets a go. The turns carry on from before afterward
    await s.pass(s.p, T.JOBS.pot);
    s.show(h('div', { class: 'crowd' }, picture('potter', 'shape', 'person')));
    s.say(T.POT.intro, 'face-happy');
    const shape = await s.pick(T.POT.shapes.map(([id, label]) => ({ id, label, icon: potPicture({ shape: id }) })));
    s.show(h('div', { class: 'potter' }, potPicture({ shape }, { name: 'canvas' })));
    s.host('scientist');                                       // baking clay is the science part
    s.say(T.POT.bake, 'face-talk');
    const bake = await s.pick(T.POT.bakes.map(([id, label, note]) => ({ id, label, note, icon: potPicture({ shape, bake: id }) })));
    s.show(h('div', { class: 'potter' }, potPicture({ shape, bake }, { name: 'canvas' })));
    await s.tell(T.POT.baked[bake], 'face-happy', 'Paint it');
    s.host();
    s.say(T.POT.paint, 'face-happy');
    const marks = await s.turn((before = []) => new Promise(done => {
      const work = { shape, bake, marks: [...before] }, note = h('p', { class: 'left', hidden: true }, T.POT.full);
      const go = h('button', { class: 'big', type: 'button', onclick: () => { if (s.alive()) { s.acts(); done(work.marks); } } }, 'My pot is done');
      const show = () => { go.classList.toggle('finger', work.marks.length > 0); note.hidden = true; };
      const art = paintPot(work, { onChange: show, onFull: () => { note.hidden = false; } });
      show(); s.show(h('div', { class: 'potter working' }, art.el, art.paints, art.tools)); s.acts(note, go);
    }));
    pots[id] = { shape, bake, marks };
    s.show(h('div', { class: 'potter' }, potPicture(pots[id], { name: 'canvas', label: 'Your painted pot' })));
    await s.tell(T.POT.done, 'face-happy');
  }
  g.turn = turn; g.pots = pots;
  if (g.players.length > 1) s.show(h('div', { class: 'gallery' }, g.players.map(id => h('figure', {}, potPicture(pots[id]), h('figcaption', {}, player(id).name)))));
  await s.tell(T.POT.real, 'face-talk');
  await s.ask(T.QUESTIONS.pot);
}

async function party(s) {
  const crowd = () => h('div', { class: 'crowd' }, picture('farmer_woman', 'cheer', 'person'), person(s.p.who, { face: 'face-happy', label: s.p.name }), picture('farmer_man', 'cheer', 'person'));
  await bigPicture(s, 'dam');
  s.show(crowd());
  await s.tell(T.SONG.intro, 'face-happy', 'Make a song');
  s.say(T.SONG.make, 'face-talk');
  s.g.song = await s.turn((before = newSong()) => new Promise(done => {
    const mine = before.map(row => [...row]), go = h('button', { class: 'big', type: 'button', onclick: () => { if (s.alive()) { stopSong(); s.acts(); done(mine); } } }, 'My song is done');
    s.show(songBoard(mine, { onPlay: () => go.classList.add('finger') }));
    s.acts(go);
  }));
  s.show(crowd());
  await s.tell(T.SONG.done, 'face-happy');
  await s.tell(T.SONG.real, 'face-talk');
  await s.ask(T.QUESTIONS.song);
  await bomb(s, 'hippoclap');
}

// --- THE BIG IDEA: one change to history, by vote in a group ---------------------------------------------
async function idea(s) {
  const g = giveTiles(s.g), v = valley({ lake: g.site === 'faiyum' }), map = board(g.site, s.p.who), all = g.players.map(player);
  await bigPicture(s, 'seedvault');
  v.homes(homes(g));
  s.show(h('div', { class: 'scene' }, v.el, stats(g)));
  await s.tell(T.IDEA.intro, 'face-talk', all.length > 1 ? 'Let’s vote' : 'See the ideas');
  const options = T.IDEA.options, off = [];
  if (homes(g).every(k => k === 'high')) off.push('move');
  if (g.stored < RULES.trade) off.push('trade');
  const cards = options.map(o => ({ ...o, note: off.includes(o.id) ? (o.id === 'move' ? 'You already live there' : `You need ${RULES.trade} saved bundles`) : o.note }));
  const votes = {};
  for (const p of all) {
    s.say(all.length > 1 ? `${p.name}, what do you vote for?` : 'Which big idea will you try?');
    const id = await s.pick(cards, { off });
    votes[id] = (votes[id] || 0) + 1;
  }
  const best = Math.max(...Object.values(votes)), tied = Object.keys(votes).filter(k => votes[k] === best);
  let win = tied[0];
  if (tied.length > 1) {
    s.say(`It’s a tie! ${s.p.name}, you are the leader this turn, so you decide.`, 'face-surprised');
    win = await s.pick(cards, { off: cards.map(c => c.id).filter(id => !tied.includes(id)) });
  }
  g.idea = win;
  if (win === 'trade') g.stored -= RULES.trade;
  // The ditch gets its diagram first. Then every idea happens on the map
  if (win === 'ditch') {
    v.ditch(); s.show(h('div', { class: 'scene' }, v.el, stats(g)));
    await s.tell({ 6: 'Dig, dig, dig! The ditch brings water to the fields.', 8: 'A ditch gives the river a path, so its water can reach fields that are farther away.' }, 'face-talk', 'See it on the map');
    map.ditch();
  }
  const low = g.huts.filter(t => kindOf(g.site, t) !== 'high').length;
  if (win === 'move') g.huts = g.huts.filter(t => kindOf(g.site, t) === 'high');
  map.huts(g.huts);
  openMap(s, map);
  if (win === 'move') await placeHuts(s, map, low, { words: T.PLACE.move, where: 'high', done: 'We have moved' });
  await s.tell({ 6: 'You did it! You changed history!', 8: `Your village ${options.find(o => o.id === win).did}. You just changed history!` }, 'face-happy');
  await bomb(s, 'nilometer');
}

// --- THE ENDING: what the village became. It goes in every player's journal -----------------------------------
async function ending(s) {
  const g = giveTiles(s.g), all = () => g.players.map(player), total = Object.keys(T.ENDINGS).length;
  if (!g.ending) {
    g.ending = endingOf(g);
    g.isNew = all().filter(p => !p.endings?.includes(g.ending)).map(p => p.id);
    for (const p of all()) savePlayer({ ...p, floods: g.floods.join(), endings: [...new Set([...(p.endings || []), g.ending])] });
    s.save();
  }
  const e = T.ENDINGS[g.ending];
  s.show(h('div', { class: 'finale' }, h('p', {}, 'Your village became'), h('h1', {}, rich(e.name, { spell: 'never' })), endingPicture(g.ending, { moving: true }),
    g.isNew.length ? h('b', { class: 'new' }, 'New ending!') : null,
    all().map(p => h('p', {}, `${g.players.length > 1 ? p.name + ': ' : 'Endings found: '}${p.endings.length} of ${total}`))));
  await s.tell(e.say, g.ending === 'hungry' ? 'face-sad' : 'face-happy');
}

// --- 6. YOUR EGYPT BESIDE REAL EGYPT ------------------------------------------------------------------------
export function compare(g) {
  const site = T.SITES[g.site], big = T.IDEA.options.find(o => o.id === g.idea), began = [].concat(g.homeFirst ?? homes(g)), first = began.map(k => T.HOMES.find(o => o.id === k).real).join(' and ');
  const bad = g.years.reduce((n, y) => n + y.gone, 0), floods = g.years.map(y => T.FLOODS[y.flood]);
  return [
    { pic: 'hut', title: 'The place', mine: `Your village settled at ${site.name === 'Faiyum lake' ? 'the Faiyum lake' : site.name}${g.triedDesert ? ', after the desert was too dry' : ''}.`, real: site.real, facts: [site.fact, ...(g.triedDesert ? ['desert'] : [])] },
    { pic: 'hill', title: 'The huts', mine: `You built ${first}${g.idea === 'move' ? ', then moved to high ground' : ''}.`, real: 'In the delta, towns stood on natural high places. During a flood they looked like islands.', facts: ['high'] },
    { pic: 'mud', title: 'The soil', mine: `You tested the soil. Your guess was ${SOILS[g.guess].name.toLowerCase()}, and flood mud grew the best wheat.`, real: 'Real farmers planted in the wet mud after each flood. They called their country Kemet, the “black land”.', facts: ['sowing', 'kemet', 'soil'] },
    { pic: 'water', title: 'The floods', mine: `The river brought ${floods.slice(0, -1).join(', ')} and ${floods.at(-1)}. ` + (bad ? `${bad} ${bad === 1 ? 'family' : 'families'} had to leave when food ran out.` : g.years.some(y => y.helped) ? 'You ran short of food, but neighbors shared theirs.' : 'Nobody had to leave.'), real: 'Low floods could bring hunger, and very high floods could wreck villages. Saving grain mattered.', facts: ['badfloods', 'faiyum'] },
    { pic: 'pot', title: 'The arts', mine: [g.pots && (g.players.length > 1 ? 'Each of you shaped, baked and painted a pot.' : 'You shaped, baked and painted a pot.'), g.song && 'You made up a song for the harvest party.'].filter(Boolean).join(' ') || 'Your village was busy farming. Next time, it will make art too!', real: 'Potters around Badari made red pots with black tops. In about 3500 to 3300 BCE, pots had painted boats and birds. People played clappers and flutes before Egypt had kings, but nobody knows how the tunes went.', facts: ['blacktop', 'paintedpots', 'clappers', 'flute', 'nonotes'] },
    { pic: big.icon, title: 'The big idea', mine: `Your village ${big.did}.`, real: big.real, facts: [big.fact] },
    { pic: 'star', title: 'What came next', mine: `After 3 years you had ${g.families} ${g.families === 1 ? 'family' : 'families'} and ${g.stored} ${g.stored === 1 ? 'piece' : 'pieces'} of saved food.`, real: 'Villages grew into towns. Egypt became one country in about 3150 BCE. The Nile flooded every summer until a big dam stopped it in 1970.', facts: ['king', 'dam'] },
  ];
}
async function timelines(s) {
  await flipCards(s, compare(s.g), icon, T.TIMELINES.intro);
  s.say(T.TIMELINES.why);
  const why = await s.pick(T.TIMELINES.reasons.map(([label, pic]) => ({ id: label, label, icon: pic })));
  s.g.why = why; s.save();
  await s.tell({ 6: 'Good thinking!', 8: 'Good thinking! Historians ask that question all the time, and they don’t always agree.' }, 'face-happy');
}

// --- 7. THE JOURNAL: one page for each player ---------------------------------------------------------------------
async function journal(s) {
  const g = s.g, all = g.players.map(player);
  for (const p of all) {
    if (g.written?.includes(p.id)) continue;
    g.turn = g.players.indexOf(p.id);
    await s.pass(p, T.JOBS.journal);
    const draft = g.drafts[p.id] ??= {}, big = T.IDEA.options.find(o => o.id === g.idea);
    const keep = (k, v) => { draft[k] = v; s.save(); };
    const chips = (key, list, make, label) => {
      const box = h('div', { class: 'chips ' + key, role: 'group', 'aria-label': label }, list.map(x => h('button', { type: 'button', 'aria-pressed': String(draft[key] === x), 'aria-label': x, onclick: e => { keep(key, x); for (const b of box.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, make(x))));
      return box;
    };
    const field = (key, label, rows, start = '') => { draft[key] ??= start; const id = `j-${key}`; const el = h('textarea', { id, rows, maxlength: 1200, oninput: e => keep(key, e.target.value) }); el.value = draft[key]; return [h('label', { for: id }, label), el]; };
    s.show(h('div', { class: 'page' }, h('h2', {}, `${p.name}’s journal`), h('h3', {}, 'The Nile: The River'),
      g.pots?.[p.id] && h('div', { class: 'mypot' }, potPicture(g.pots[p.id], { label: 'My pot' }), g.song && songButton(g.song)),
      chips('picture', T.JOURNAL.pictures, x => icon(x), 'Pick a picture'),
      p.level === 6 ? [h('p', { class: 'ask' }, 'My village was…'), chips('word', T.JOURNAL.words, x => x, 'Pick a word')]
        : p.level === 8 ? [field('changed', 'I changed history when…', 2, `We ${big.did.replace('made friends', 'became friends')}`), field('why', 'I did it because…', 2)]
          : p.level === 10 ? [field('changed', 'What I changed', 3), field('why', 'Why I did it, and what happened', 4)]
            : field('text', 'My paragraph', 8)));
    await s.tell(T.JOURNAL.intro, 'face-talk', 'Put it in my journal');
    const me = player(p.id);
    me.journal = [{ chapter: 'The Nile: The River', date: new Date().toLocaleDateString(), ...draft, families: g.families, idea: big.did, stars: g.stars, ending: g.ending, pot: g.pots?.[p.id], song: g.song }, ...(me.journal || [])];
    savePlayer(me);
    (g.written ??= []).push(p.id); s.save();
  }
}

// --- 8. THE END ------------------------------------------------------------------------------------------------------
async function end(s) {
  const g = s.g;
  s.show(h('div', { class: 'passing' }, h('div', { class: 'crowd' }, picture('farmer_man', 'cheer', 'person'), g.players.map(player).map(p => person(p.who, { face: 'face-happy', label: p.name })), picture('farmer_woman', 'cheer', 'person')),
    h('h1', {}, 'Chapter 1 complete'), stats(g)));
  // A clue for an ending this player has not found, as a reason to play again. The hungry one is only suggested last
  const hidden = Object.keys(T.ENDINGS).filter(id => !s.p.endings?.includes(id));
  const happy = hidden.filter(id => id !== 'hungry'), from = happy.length ? happy : hidden, clue = from[Math.floor(Math.random() * from.length)];
  await s.tell(`${s.t(T.END.done)} ${clue ? `${T.END.more} ${T.ENDINGS[clue].clue}` : T.END.all}`, 'face-happy', 'Close the book');
}

const farm = n => ({ job: T.JOBS.year, run: year(n) });
/** Every chapter teaches geography, history, science and the arts. `teaches` says where, and `npm test` checks that none is missing. */
export const STEPS = [
  { job: T.JOBS.river, run: river, teaches: ['geography', 'science'] },
  { job: T.JOBS.settle, run: settle, teaches: ['geography', 'history'] },
  { job: T.JOBS.home, run: home },
  { job: T.JOBS.soil, run: soil, teaches: ['science'] },
  farm(1),
  { run: clay, teaches: ['arts', 'science'] },
  farm(2),
  { job: T.JOBS.idea, run: idea },
  farm(3),
  { job: T.JOBS.song, run: party, teaches: ['arts', 'history'] },
  { run: ending, keep: true },
  { job: T.JOBS.timelines, run: timelines, teaches: ['history'] },
  { run: journal, keep: true },
  { run: end, keep: true },
];
