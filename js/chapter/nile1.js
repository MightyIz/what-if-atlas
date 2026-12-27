/* The What If Atlas: the Nile, chapter 1, The River. The rules and the order of play.
 * TAG: CHAPTER-NILE1
 * Words live in js/data/nile1.js, pictures in js/art/. The numbers that balance the game are in RULES. */
import { h } from '../core/dom.js';
import { icon } from '../art/icons.js';
import { person } from '../art/people.js';
import { mapBoard } from '../art/map.js';
import { valley, FIELDS } from '../art/valley.js';
import { pot, SOILS } from '../art/pots.js';
import { player, savePlayer } from '../core/store.js';
import { speak } from '../core/voice.js';
import { FACTS } from '../data/facts.js';
import * as T from '../data/nile1.js';

export const RULES = {
  families: 3, maxFamilies: 6,
  eats: 2,                                   // baskets each family eats a year
  mudField: 4, dryField: 1,                  // baskets from one field
  welcome: 3,                                // baskets to welcome a new family
  reach: { normal: 3, high: 5, low: 1 },     // how many fields each flood covers
  ditch: 2, fish: 2, trade: 3, help: 5,
};

export const newGame = ids => ({ chapter: 'nile1', players: ids, step: 0, turn: 0, stars: 0, families: RULES.families, stored: 0, years: [], drafts: {}, started: Date.now(),
  // At level 12 the last two floods come in either order, so nobody can plan by heart
  floods: ids.some(i => player(i).level === 12) && Math.random() < .5 ? ['normal', 'low', 'high'] : [...T.FLOODS] });

/** How many fields this flood covers, after the place and any ditch are counted. */
export function reach(g, flood) {
  let n = RULES.reach[flood];
  if (flood === 'normal' && g.site === 'merimde') n++;
  if (flood === 'low' && g.site === 'badari') n++;
  if (g.idea === 'ditch') n += RULES.ditch;
  return Math.min(FIELDS, n);
}
/** Families that can plant: a village far in the desert loses one to the long walk. */
export const planters = g => Math.max(1, Math.min(FIELDS, g.families - (g.home === 'desert' ? 1 : 0)));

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
  s.show(board.el);
  s.say(T.RIVER.intro, 'face-talk');
  for (;;) {
    const id = await new Promise(r => { picked = r; });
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
}

// --- 2. WHERE TO SETTLE --------------------------------------------------------------------
async function settle(s) {
  let picked;
  const board = mapBoard('egypt', {
    alt: 'A map of Egypt. A thin green strip follows the Nile through the desert and spreads into a wide delta by the sea.',
    labels: [{ name: 'Mediterranean Sea', at: [29.4, 31.62], kind: 'sea' }, { name: 'Red Sea', at: [34.55, 26.2], kind: 'sea' }, { name: 'Delta', at: [31.05, 30.95], kind: 'land' }],
    places: Object.entries(T.SITES).map(([id, p]) => ({ id, ...p })), onPick: id => picked?.(id),
  });
  s.show(board.el);
  s.say(T.SETTLE);
  for (;;) {
    const id = await new Promise(r => { picked = r; }), place = T.SITES[id];
    if (id !== 'desert') {
      s.say(s.level === 12 ? place.gift : place.say, 'face-happy');
      const go = await s.pick([{ id: 'yes', label: 'Settle here', note: s.level === 12 ? null : place.gift, icon: 'hut' }, { id: 'no', label: 'Look around more', icon: 'sun' }]);
      if (go === 'yes') { s.g.site = id; board.lock(); board.mark(id, 'yes'); return s.save(); }
      s.say('Tap another place on the map.');
      continue;
    }
    board.mark('desert', 'no');
    s.g.triedDesert = true;
    s.say(place.say, 'face-sad');
  }
}

// --- 3. WHERE TO BUILD ------------------------------------------------------------------------
async function home(s) {
  const v = valley({ lake: s.g.site === 'faiyum' });
  v.spots(T.HOMES.map((o, i) => ({ id: o.id, n: i + 1 })));
  s.show(v.el);
  s.say(T.BUILD);
  const id = await s.pick(T.HOMES.map((o, i) => ({ ...o, label: `${i + 1}. ${o.label}` })));
  s.g.home = id; s.save();
  v.homes(id, s.g.families);
  await s.tell(T.HOMES.find(o => o.id === id).say, 'face-happy');
}

// --- 4. THE FLOOD SOIL EXPERIMENT ----------------------------------------------------------------
async function soil(s) {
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
  await Promise.all(cells.map((c, i) => new Promise(r => {
    c.disabled = false; c.classList.add('glow');
    c.onclick = async () => {
      c.disabled = true; c.classList.remove('glow');
      await pots[i].pour(s.wait);
      c.lastChild.textContent = `kept ${pots[i].keeps} of 4 cups`;
      r();
    };
  })));
  await s.tell(T.SOIL.poured, 'face-surprised', 'Wait for the wheat to grow');
  pots.forEach(p => p.grow());
  const right = guess === 'mud';
  if (right) s.g.stars++;
  s.g.guess = guess; s.save();
  await s.wait(700);
  await s.tell(right ? T.SOIL.right : T.SOIL.wrong, 'face-happy');
  await s.tell(T.SOIL.why, 'face-talk');
  await s.tell(T.SOIL.home, 'face-happy');
  await s.ask(T.QUESTIONS.soil);
}

// --- 5. THREE YEARS: flood, plant, harvest, save ------------------------------------------------------
const year = n => async s => {
  const g = s.g, flood = g.floods[n - 1], v = valley({ lake: g.site === 'faiyum' });
  const bar = h('div', {}, stats(g)), refresh = () => bar.replaceChildren(stats(g));
  v.homes(g.home, g.families);
  if (g.idea === 'ditch') v.ditch();
  s.show(h('div', { class: 'scene' }, h('div', { class: 'when' }, `Year ${n} of 3`), v.el, bar));

  // The flood season
  await s.tell(T.YEAR.start[n], 'face', 'Watch the river');
  const n1 = reach(g, flood);
  await v.water(n1, s.wait);
  await s.tell(T.YEAR.flood[flood], flood === 'normal' ? 'face-happy' : 'face-surprised');
  let lost = 0;
  if (flood === 'high') {
    const hit = g.home === 'bank';
    if (hit) { lost = Math.ceil(g.stored / 2); g.stored -= lost; refresh(); }
    await s.tell(hit ? T.YEAR.damage.bank : T.YEAR.damage.safe, hit ? 'face-sad' : 'face-happy');
  }
  if (g.idea === 'ditch' && flood === 'low') await s.tell(T.YEAR.ditch, 'face-happy');

  // The growing season
  s.say(T.YEAR.sow, 'face-talk');
  await v.water(0, s.wait);
  v.mud(n1);
  const seeds = planters(g);
  await new Promise(done => {
    const left = h('p', { class: 'left' }), go = h('button', { class: 'big', type: 'button', onclick: () => { if (s.alive()) { v.onField(null); v.hint(false); s.acts(); done(); } } }, 'Grow the wheat');
    const count = () => {
      const k = seeds - v.fields.filter(f => f.sown).length;
      left.textContent = k ? `Fields left to plant: ${k}` : 'All planted!';
      go.disabled = k > 0;
      v.hint(s.level === 6 && k > 0);
      return k;
    };
    v.onField(i => {
      if (v.fields[i].sown) v.sow(i, false);
      else if (count() > 0) {
        v.sow(i);
        const spare = v.fields.some(f => f.mud && !f.sown);
        s.face(v.fields[i].mud ? 'face-happy' : 'face-surprised');
        if (!v.fields[i].mud && spare && s.level < 12) left.dataset.note = s.t(T.YEAR.dry); else delete left.dataset.note;
      }
      count();
      if (left.dataset.note) left.textContent = left.dataset.note + ' ' + left.textContent;
    });
    s.acts(left, go);
    count();
  });
  v.grow();
  s.say('The sun shines, and the wheat grows and grows.', 'face-happy');
  await s.wait(1500);

  // The harvest season
  const mud = v.fields.filter(f => f.grown && f.mud).length, dry = v.fields.filter(f => f.grown && !f.mud).length;
  const fish = g.site === 'faiyum' ? RULES.fish : 0, crop = mud * RULES.mudField + dry * RULES.dryField;
  const need = g.families * RULES.eats, start = g.stored, total = start + crop + fish;
  const row = (pic, text, amount) => h('li', {}, icon(pic), h('span', {}, text), h('b', {}, amount));
  s.say(T.YEAR.harvest, 'face-happy');
  const sums = h('ul', { class: 'sums' }, row('wheat', 'Wheat from your fields', '+' + crop), fish ? row('fish', 'Fish from the lake', '+' + fish) : null, start ? row('pit', 'Saved from before', '+' + start) : null, row('family', `Food for ${g.families} ${g.families === 1 ? 'family' : 'families'}`, '−' + need));
  await new Promise(r => s.acts(sums, h('button', { class: 'big', type: 'button', onclick: () => { if (s.alive()) { s.acts(); r(); } } }, 'Share out the food')));
  v.clear();

  let left = total - need, gone = 0, helped = false;
  if (left < 0 && g.idea === 'trade') { helped = true; left += RULES.help; }
  if (left < 0) {
    gone = Math.min(g.families - 1, Math.ceil(-left / RULES.eats));
    g.families -= gone; left = 0;
  }
  g.stored = left; refresh(); v.homes(g.home, g.families);
  if (gone) await s.tell(T.YEAR.short, 'face-sad');
  else if (helped) await s.tell({ 6: 'You were short of food, but your neighbors remembered you. They bring baskets to share!', 8: 'There was not enough to eat, but the neighbors you helped bring you food. Kindness came back!' }, 'face-happy');
  else if (crop + fish < need) await s.tell(T.YEAR.saved, 'face-happy');

  // Save it, or grow the village
  let joined = 0;
  const room = () => Math.min(Math.floor(g.stored / RULES.welcome), RULES.maxFamilies - g.families);
  if (n < 3 && room() > 0) {
    s.say(T.YEAR.spare, 'face-talk');
    const most = room();
    await new Promise(done => {
      const num = h('b', { class: 'num' }), say = h('p', { class: 'left' });
      const less = h('button', { class: 'step', type: 'button', 'aria-label': 'One family fewer', onclick: () => set(joined - 1) }, '−'), more = h('button', { class: 'step', type: 'button', 'aria-label': 'One family more', onclick: () => set(joined + 1) }, '+');
      const set = k => { joined = k; num.textContent = k; less.disabled = k <= 0; more.disabled = k >= most; say.textContent = `New families: ${k}. Baskets to save: ${g.stored - k * RULES.welcome}`; };
      set(0);
      s.acts(h('div', { class: 'stepper' }, icon('family'), less, num, more), say, h('button', { class: 'big', type: 'button', onclick: () => { if (s.alive()) { s.acts(); done(); } } }, 'That’s my choice'));
    });
    g.families += joined; g.stored -= joined * RULES.welcome; refresh(); v.homes(g.home, g.families);
    await s.tell(joined ? { 6: 'Welcome, new friends!', 8: `Your village grows to ${g.families} families. More hands for the fields!` } : { 6: 'You saved it all. Smart!', 8: 'All of it goes into the grain pits, safe for a bad year.' }, 'face-happy');
  }
  g.years[n - 1] = { flood, crop, fish, lost, gone, joined, helped, families: g.families, stored: g.stored };
  s.save();
  if (n === 2) await s.ask(T.QUESTIONS.years);
};

// --- THE BIG IDEA: one change to history, by vote in a group ---------------------------------------------
async function idea(s) {
  const g = s.g, v = valley({ lake: g.site === 'faiyum' }), all = g.players.map(player);
  v.homes(g.home, g.families);
  s.show(h('div', { class: 'scene' }, v.el, stats(g)));
  await s.tell(T.IDEA.intro, 'face-talk', all.length > 1 ? 'Let’s vote' : 'See the ideas');
  const options = T.IDEA.options, off = [];
  if (g.home === 'high') off.push('move');
  if (g.stored < RULES.trade) off.push('trade');
  const cards = options.map(o => ({ ...o, note: off.includes(o.id) ? (o.id === 'move' ? 'You already live there' : `You need ${RULES.trade} saved baskets`) : o.note }));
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
  if (win === 'move') g.home = 'high';
  if (win === 'trade') g.stored -= RULES.trade;
  s.save();
  v.homes(g.home, g.families);
  if (win === 'ditch') v.ditch();
  s.show(h('div', { class: 'scene' }, v.el, stats(g)));
  await s.tell({ 6: 'You did it! You changed history!', 8: `Your village ${options.find(o => o.id === win).did}. You just changed history!` }, 'face-happy');
}

// --- 6. YOUR EGYPT BESIDE REAL EGYPT ------------------------------------------------------------------------
export function compare(g) {
  const site = T.SITES[g.site], big = T.IDEA.options.find(o => o.id === g.idea), first = T.HOMES.find(o => o.id === g.homeFirst || o.id === g.home);
  const bad = g.years.reduce((n, y) => n + y.gone, 0), low = g.years.find(y => y.flood === 'low');
  return [
    { pic: 'hut', title: 'The place', mine: `Your village settled at ${site.name === 'Faiyum lake' ? 'the Faiyum lake' : site.name}${g.triedDesert ? ', after the desert was too dry' : ''}.`, real: site.real, facts: [site.fact, ...(g.triedDesert ? ['desert'] : [])] },
    { pic: 'hill', title: 'The huts', mine: `You built ${first.real}${g.idea === 'move' && g.homeFirst !== 'high' ? ', then moved to high ground' : ''}.`, real: 'In the delta, towns stood on natural high places. During a flood they looked like islands.', facts: ['high'] },
    { pic: 'mud', title: 'The soil', mine: `You tested the soil. Your guess was ${SOILS[g.guess].name.toLowerCase()}, and flood mud grew the best wheat.`, real: 'Real farmers planted in the wet mud after each flood. They called their country Kemet, the “black land”.', facts: ['sowing', 'kemet', 'soil'] },
    { pic: 'water', title: 'The bad year', mine: bad ? `${bad} ${bad === 1 ? 'family' : 'families'} had to leave when food ran out.` : low?.helped ? 'The low flood left you short, but neighbors shared their food.' : 'Your village made it through the low flood without losing anyone.', real: 'Low floods could bring hunger, and very high floods could wreck villages. Saving grain mattered.', facts: ['badfloods', 'faiyum'] },
    { pic: big.icon, title: 'The big idea', mine: `Your village ${big.did}.`, real: big.real, facts: [big.fact] },
    { pic: 'star', title: 'What came next', mine: `After 3 years you had ${g.families} ${g.families === 1 ? 'family' : 'families'} and ${g.stored} saved baskets.`, real: 'Villages grew into towns. Egypt became one country in about 3150 BC. The Nile flooded every summer until a big dam stopped it in 1970.', facts: ['king', 'dam'] },
  ];
}
async function timelines(s) {
  s.show(h('div', { class: 'times' }, h('div', { class: 'heads' }, h('h2', {}, 'Your Egypt'), h('h2', {}, 'Real Egypt')), compare(s.g).map(r => h('article', {}, h('h3', {}, icon(r.pic), r.title, h('button', { class: 'hear', type: 'button', 'aria-label': `Read aloud: ${r.title}`, onclick: () => speak(`${r.title}. Your Egypt: ${r.mine} Real Egypt: ${r.real}`) }, icon('speaker'))), h('p', { class: 'mine' }, r.mine),
    h('div', { class: 'real' }, h('p', {}, r.real), s.level >= 10 && h('details', {}, h('summary', {}, 'How do we know?'), r.facts.flatMap(f => FACTS[f].slice(1)).filter((x, i, a) => a.indexOf(x) === i).map(([name, url]) => h('a', { href: url, target: '_blank', rel: 'noopener' }, name))))))));
  await s.tell(T.TIMELINES.intro, 'face-talk', 'I read them');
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
      chips('picture', T.JOURNAL.pictures, x => icon(x), 'Pick a picture'),
      p.level === 6 ? [h('p', { class: 'ask' }, 'My village was…'), chips('word', T.JOURNAL.words, x => x, 'Pick a word')]
        : p.level === 8 ? [field('changed', 'I changed history when…', 2, `We ${big.did.replace('made friends', 'became friends')}`), field('why', 'I did it because…', 2)]
          : p.level === 10 ? [field('changed', 'What I changed', 3), field('why', 'Why I did it, and what happened', 4)]
            : field('text', 'My paragraph', 8)));
    await s.tell(T.JOURNAL.intro, 'face-talk', 'Put it in my journal');
    const me = player(p.id);
    me.journal = [{ chapter: 'The Nile: The River', date: new Date().toLocaleDateString(), ...draft, families: g.families, idea: big.did, stars: g.stars }, ...(me.journal || [])];
    savePlayer(me);
    (g.written ??= []).push(p.id); s.save();
  }
}

// --- 8. THE END ------------------------------------------------------------------------------------------------------
async function end(s) {
  const g = s.g;
  s.show(h('div', { class: 'passing' }, h('div', { class: 'crowd' }, person('farmer-father', { face: 'face-happy' }), g.players.map(player).map(p => person(p.who, { face: 'face-happy', label: p.name })), person('farmer-mother', { face: 'face-happy' })),
    h('h1', {}, 'Chapter 1 complete'), stats(g)));
  await s.tell({ 6: 'You did it! You know the secret of the Nile: the mud! See you in the next chapter.', 8: 'Well done! You found the secret of the Nile: a river that brings its own rich soil. Play again, make different choices, and see what changes.' }, 'face-happy', 'Close the book');
}

const farm = n => ({ job: T.JOBS.year, run: year(n) });
export const STEPS = [
  { job: T.JOBS.river, run: river },
  { job: T.JOBS.settle, run: settle },
  { job: T.JOBS.home, run: async s => { await home(s); s.g.homeFirst = s.g.home; } },
  { job: T.JOBS.soil, run: soil },
  farm(1), farm(2),
  { job: T.JOBS.idea, run: idea },
  farm(3),
  { job: T.JOBS.timelines, run: timelines },
  { run: journal },
  { run: end },
];
