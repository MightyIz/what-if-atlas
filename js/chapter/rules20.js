/* The What If Atlas: the rules of "20 Years on the Nile". Only numbers here: no words and no pictures.
 * TAG: RULES-NILE20
 * Each year: riverRises() brings the harvest, the player plans, then endYear() feeds everyone and builds.
 * advice() is the Sage's next tip. The tests play whole games by following it. */

export const RULES = {
  years: 20,
  yield: { normal: 3, high: 2, low: 1 },        // grain each farmer brings in, by flood
  canal: 1,                                     // extra grain for each farmer in a low year, with a canal
  delta: 1,                                     // extra grain for each farmer at Bubastis in a good year
  trade: 3,                                     // grain that traders bring to Coptos each year
  fields: 8, cityFields: 5,                     // most farmers a town has land for. Memphis has less
  most: 12, cityMost: 24,                       // most people in a town
  feeds: 4,                                     // builders fed by one bakery, and by one brewery
  load: { grain: 6, people: 2, granite: 2 },    // what one boat holds
  boats: 2, maxBoats: 5,
  cost: { bakery: 4, brewery: 4, store: 4, canal: 6, boat: 6 },
  limit: { bakery: 5, brewery: 5, store: 1, canal: 1 },
  found: { people: 2, grain: 4 },               // what a new town needs
  keeps: 15, storeKeeps: 45,                    // grain a town can keep without and with a store room
  cutters: 3,                                   // most stonecutters
  granite: 6,                                   // loads for the king's room. The pyramid stops halfway without them
  stones: { 6: 130, 8: 180, 10: 220, 12: 260 },  // loads of stone in the whole pyramid, by level
};
export const START = ['memphis', 'abydos', 'elephantine'];
export const NEW_SITES = ['bubastis', 'hermopolis', 'coptos', 'edfu'];
/** The towns from south to north, the way the river flows. */
export const SOUTH_TO_NORTH = ['elephantine', 'edfu', 'coptos', 'abydos', 'hermopolis', 'memphis', 'bubastis'];
export const goesNorth = (from, to) => SOUTH_TO_NORTH.indexOf(to) > SOUTH_TO_NORTH.indexOf(from);

const town = (people, grain) => ({ people, grain, granite: 0, workers: 0, bakery: 0, brewery: 0, store: 0, canal: 0 });
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Twenty floods: 11 good, 5 low, 4 very high. The first two are good, and hard years never come three in a row (two at level 6). */
export function pickFloods(level) {
  const run = level === 6 ? 2 : 3;
  for (;;) {
    const f = ['normal', 'normal', ...mix([...Array(9).fill('normal'), ...Array(5).fill('low'), ...Array(4).fill('high')])];
    if (!f.some((_, i) => i + run <= f.length && f.slice(i, i + run).every(x => x !== 'normal'))) return f;
  }
}
/** Surprises, each once, in a different order every game. The damp sand test always comes in year 4. */
export const EVENTS = ['hippo', 'stuck', 'stone', 'cedar', 'feast', 'doctor'];
export function pickEvents() { const at = [3, 6, 8, 12, 14, 17], who = mix(EVENTS), e = { 4: 'sand' }; at.forEach((y, i) => { e[y] = who[i]; }); return e; }

export function newState(level) {
  return { year: 1, phase: 'flood', level, need: RULES.stones[level], blocks: 0, boats: RULES.boats, sent: 0, busy: 0, damp: false, hungry: 0, floods: pickFloods(level), events: pickEvents(),
    towns: { memphis: town(5, 8), abydos: town(5, 5), elephantine: town(4, 4) }, sum: { low: 0, spoiled: 0, idle: 0, shipped: 0, left: 0 } };
}

// --- One town --------------------------------------------------------------------------------------
export const ids = g => Object.keys(g.towns);
export const farmers = t => t.people - t.workers;
export const fieldsOf = id => id === 'memphis' ? RULES.cityFields : RULES.fields;
export const mostOf = id => id === 'memphis' ? RULES.cityMost : RULES.most;
export const keepsOf = t => t.store ? RULES.storeKeeps : RULES.keeps;
export const hasWork = id => id === 'memphis' || id === 'elephantine';
export const maxWorkers = (g, id) => id === 'memphis' ? g.towns[id].people : id === 'elephantine' ? Math.min(RULES.cutters, g.towns[id].people - 1) : 0;
/** Builders with both bread and beer. */
export const fedBuilders = g => { const m = g.towns.memphis; return Math.min(m.workers, m.bakery * RULES.feeds, m.brewery * RULES.feeds); };
export const boatsLeft = g => Math.max(0, g.boats - g.sent);
export const people = g => ids(g).reduce((n, id) => n + g.towns[id].people, 0);
export const grain = g => ids(g).reduce((n, id) => n + g.towns[id].grain, 0);
/** The most stones that can be laid before the granite for the king's room arrives. */
export const roof = g => g.towns.memphis.granite >= RULES.granite ? g.need : Math.floor(g.need / 2);
export const done = g => g.blocks >= g.need;
/** Loads of granite cut so far, in Memphis or still at the quarry. */
export const graniteCut = g => g.towns.memphis.granite + g.towns.elephantine.granite;
/** The pyramid is getting close to the halfway stop, and nobody has enough granite yet. */
export const graniteSoon = g => g.blocks >= g.need * .28 && g.towns.memphis.granite < RULES.granite;

/** The goals, in the order the Sage gives them: [name, how far, out of]. The first one not reached is the one on the map. */
export const goals = g => [
  ['builders', g.blocks ? 4 : Math.min(4, fedBuilders(g)), 4],
  ['ship', Math.min(1, g.sum.shipped), 1],
  ['granite', Math.min(RULES.granite, g.towns.memphis.granite), RULES.granite],
  ['town', Math.min(1, ids(g).length - 3), 1],
  ['half', Math.min(Math.floor(g.need / 2), g.blocks), Math.floor(g.need / 2)],
  ['finish', g.blocks, g.need],
];
/** What will happen if the year ends now. Only looks: nothing in the game changes. */
export const forecast = g => endYear(structuredClone(g));
/** Stones needed in each year that is left, to finish in time. */
export const pace = g => g.year > RULES.years ? 0 : Math.ceil((g.need - g.blocks) / (RULES.years + 1 - g.year));

// --- The year ----------------------------------------------------------------------------------------
export function harvest(id, t, flood) {
  const each = RULES.yield[flood] + (flood === 'low' && t.canal ? RULES.canal : 0) + (flood === 'normal' && id === 'bubastis' ? RULES.delta : 0);
  return Math.min(farmers(t), fieldsOf(id)) * each + (id === 'coptos' ? RULES.trade : 0);
}
/** The flood comes and goes, and every town brings in its grain. Gives back how much each one got. */
export function riverRises(g) {
  const flood = g.floods[g.year - 1], got = {};
  for (const id of ids(g)) {
    const t = g.towns[id];
    t.grain += got[id] = harvest(id, t, flood);
    if (flood === 'low' && !t.canal) g.sum.low += Math.min(farmers(t), fieldsOf(id)) * RULES.canal;
  }
  g.sent = 0; g.busy = 0; g.phase = 'event';
  return got;
}
export const short = t => Math.max(0, t.people - t.grain);
/** Everyone eats, builders build, stonecutters cut, and towns with spare food grow. Gives back what happened. */
export function endYear(g) {
  const r = { stones: 0, wait: false, hungry: [], grew: {}, left: 0, spoiled: 0, cut: 0 };
  const fed = Math.max(0, fedBuilders(g) - short(g.towns.memphis) - g.busy), before = g.blocks;
  const could = fed + (g.damp ? Math.floor(fed / 4) : 0);
  g.blocks = Math.min(Math.max(before, roof(g)), before + could);
  r.stones = g.blocks - before; r.wait = r.stones < could && !done(g);
  for (const id of ids(g)) {
    const t = g.towns[id], miss = short(t);
    t.grain = Math.max(0, t.grain - t.people);
    if (id === 'elephantine' && !miss) { t.granite += t.workers; r.cut = t.workers; }
    if (miss) {
      const go = Math.min(t.people - 1, Math.ceil(miss / 2));
      t.people -= go; t.workers = Math.min(t.workers, id === 'memphis' ? t.people : t.people - 1); r.hungry.push(id); r.left += go;
    } else if (t.grain >= Math.ceil(t.people / 3) && t.people < mostOf(id)) {
      const n = Math.min(mostOf(id) - t.people, 1 + (t.bakery && t.brewery || id === 'hermopolis' ? 1 : 0));
      t.people += n; r.grew[id] = n;
    }
    const rot = Math.max(0, t.grain - keepsOf(t));
    t.grain -= rot; r.spoiled += rot;
  }
  if (r.hungry.length) g.hungry++;
  g.sum.spoiled += r.spoiled; g.sum.idle += boatsLeft(g); g.sum.left += r.left;
  g.year++; g.phase = 'flood';
  return r;
}

// --- What the player can do ------------------------------------------------------------------------------
export const canBuild = (g, id, what) => {
  const t = g.towns[id];
  if (t.grain < RULES.cost[what]) return 'grain';
  if (what === 'boat') return g.boats >= RULES.maxBoats ? 'full' : '';
  return t[what] >= RULES.limit[what] ? 'full' : '';
};
export function build(g, id, what) { if (canBuild(g, id, what)) return false; g.towns[id].grain -= RULES.cost[what]; if (what === 'boat') g.boats++; else g.towns[id][what]++; return true; }
/** How much of something a boat could take from one town to another. A town keeps at least two people. */
export function cargo(g, from, to, what) {
  const a = g.towns[from], b = g.towns[to];
  if (what === 'people') return Math.max(0, Math.min(RULES.load.people, farmers(a), a.people - 2, b ? mostOf(to) - b.people : RULES.load.people));
  return Math.min(RULES.load[what], a[what]);
}
export const canFound = (g, from) => cargo(g, from, null, 'people') >= RULES.found.people && g.towns[from].grain >= RULES.found.grain;
export function sail(g, from, to, what) {
  const n = cargo(g, from, to, what);
  if (!n || !boatsLeft(g) || from === to || !g.towns[to]) return 0;
  g.towns[from][what] -= n; g.towns[to][what] += n; g.sent++; g.sum.shipped++;
  return n;
}
export function found(g, from, to) {
  if (g.towns[to] || !boatsLeft(g) || !canFound(g, from)) return false;
  g.towns[from].people -= RULES.found.people; g.towns[from].grain -= RULES.found.grain;
  g.towns[to] = { ...town(RULES.found.people, RULES.found.grain), store: to === 'edfu' ? 1 : 0 }; g.sent++; g.sum.shipped++;
  return true;
}

// --- The Sage's next tip: { tip, id, to, what } ------------------------------------------------------------
const spare = (g, id) => g.towns[id].grain - g.towns[id].people;
export function advice(g) {
  const m = g.towns.memphis, others = ids(g).filter(id => id !== 'memphis'), boat = boatsLeft(g) > 0;
  const rich = others.filter(id => spare(g, id) >= 5).sort((a, b) => spare(g, b) - spare(g, a))[0];
  const poor = ids(g).filter(id => short(g.towns[id])).sort((a, b) => short(g.towns[b]) - short(g.towns[a]))[0];
  if (poor && boat) { const from = ids(g).filter(id => id !== poor && spare(g, id) >= 2).sort((a, b) => spare(g, b) - spare(g, a))[0]; if (from) return { tip: 'feed', id: from, to: poor, what: 'grain' }; }
  if (poor === 'memphis' && m.workers > 0 && farmers(m) < RULES.cityFields && g.year < 20) return { tip: 'fewer', id: 'memphis' };
  const el = g.towns.elephantine, stone = graniteCut(g), ready = boat && m.granite < RULES.granite && el.granite >= Math.min(2, RULES.granite - m.granite);
  if (graniteSoon(g)) {                                        // without granite the pyramid stops halfway, so now it comes first
    if (stone < RULES.granite && !el.workers && el.people > 3) return { tip: 'cutters', id: 'elephantine' };
    if (ready) return { tip: 'granite', id: 'elephantine', to: 'memphis', what: 'granite' };
  }
  const room = Math.min(m.bakery, m.brewery) * RULES.feeds, extra = spare(g, 'memphis');
  if (extra >= RULES.cost.bakery + (m.bakery ? 2 : 0) && m.bakery < RULES.limit.bakery && m.bakery <= m.brewery && m.people - 3 > room) return { tip: 'bakery', id: 'memphis' };
  if (extra >= RULES.cost.brewery && m.brewery < m.bakery) return { tip: 'brewery', id: 'memphis' };
  if (m.workers < room && farmers(m) > 3 && extra >= 2) return { tip: 'builders', id: 'memphis' };
  if (g.year >= 3 && stone < RULES.granite && !el.workers && el.people > 3) return { tip: 'cutters', id: 'elephantine' };
  if (stone >= RULES.granite && el.workers) return { tip: 'nocutters', id: 'elephantine' };
  if (ready) return { tip: 'granite', id: 'elephantine', to: 'memphis', what: 'granite' };
  const site = NEW_SITES.find(id => !g.towns[id]), from = others.find(id => g.towns[id].people >= 6 && canFound(g, id) && spare(g, id) >= 3);
  if (boat && site && from && g.year >= 4 && g.year < 14 && ids(g).length < 3 + g.year / 3) return { tip: 'found', id: from, to: site };
  if (boat && rich && m.grain < keepsOf(m) - 3) return { tip: 'grain', id: rich, to: 'memphis', what: 'grain' };
  const full = others.find(id => g.towns[id].people >= 9 && farmers(g.towns[id]) > RULES.fields - 1);
  if (boat && full && m.people < 20) return { tip: 'people', id: full, to: 'memphis', what: 'people' };
  const heap = ids(g).filter(id => !g.towns[id].store && spare(g, id) > RULES.keeps - 1)[0];
  if (heap) return { tip: 'store', id: heap };
  if (!boat && g.boats < 4 && rich && spare(g, rich) >= 9 && g.year < 16) return { tip: 'boat', id: rich };
  const dry = ids(g).find(id => !g.towns[id].canal && spare(g, id) >= 9 && g.year < 17);
  if (dry && g.floods.slice(0, g.year).includes('low')) return { tip: 'canal', id: dry };
  return { tip: 'done' };
}
/** Does what a tip says. Only the tests use it. */
export function follow(g, a) {
  const t = g.towns[a.id];
  if (['bakery', 'brewery', 'store', 'canal', 'boat'].includes(a.tip)) return build(g, a.id, a.tip);
  if (a.what) return sail(g, a.id, a.to, a.what) > 0;
  if (a.tip === 'found') return found(g, a.id, a.to);
  if (a.tip === 'builders' || a.tip === 'cutters') { do t.workers++; while (advice(g).tip === a.tip); return true; }
  if (a.tip === 'fewer') { t.workers--; return true; }
  if (a.tip === 'nocutters') { t.workers = 0; return true; }
  return false;
}

/** Which ending a finished game earns. */
export function endingOf(g) {
  if (done(g)) return g.hungry ? 'hard' : 'great';
  if (ids(g).length >= 6 || people(g) >= 55) return 'towns';
  return g.blocks >= g.need * .6 ? 'almost' : 'base';
}
