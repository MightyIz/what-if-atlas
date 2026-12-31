/* The What If Atlas: the rules of the Nile, chapter 2, The Two Lands. Numbers only, no pictures.
 * TAG: RULES-LANDS2
 * Four towns can join Egypt. Each has 0 to 3 hearts, and 3 hearts means that it joins happily. The words are in js/data/lands2.js.
 * Everything that is left to chance is picked in newState(), so going Back and playing a step again gives the same game. */

export const RULES = {
  hearts: 3,                    // a town with this many joins
  right: 2, wrong: 1,           // hearts for trading something the town wants, or something else
  promise: 2, kept: 1,          // hearts for making a promise, and again for keeping it
  feast: 1, hungryFeast: 2,     // hearts for a feast, and for one in a town where the river was low
  broken: 3, brokenWritten: 1,  // hearts lost for a broken promise
  fear: 1,                      // hearts that every other town loses when soldiers come
  market: 1,                    // extra hearts for each trade once there is a city in the middle
  crown: 2,                     // hearts each northern town gains when the crown is shared
  room: 3,                      // things the boat holds
  stops: 2, cityStops: 3,       // towns to visit on each trip
  asks: 2, crownAsks: 1,        // ways to ask at each stop
};
export const SOUTH = ['hierakonpolis', 'naqada'], NORTH = ['buto', 'farkha'], TOWNS = [...SOUTH, ...NORTH];
export const FROM_SOUTH = ['ivory', 'ebony', 'incense', 'palette'], FROM_NORTH = ['wine', 'oil', 'copper', 'cedar'], GOODS = [...FROM_SOUTH, ...FROM_NORTH];
export const isNorth = id => NORTH.includes(id);
/** From south to north, to know which way a boat has to sail. */
export const goesNorth = (from, to) => LINE.indexOf(to) > LINE.indexOf(from);
const LINE = ['hierakonpolis', 'naqada', 'abydos', 'farkha', 'buto'];

const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

/** `first` is true when nobody here has played this chapter: then the low flood always comes, so everyone meets it. */
export function newState(first = true) {
  const s = mix(FROM_SOUTH), n = mix(FROM_NORTH), s2 = mix(FROM_SOUTH), n2 = mix(FROM_NORTH);
  const town = (has, wants) => ({ has, wants, hearts: 0, joined: false, soldiers: false, promise: '' });
  return {
    towns: { hierakonpolis: town(s.slice(0, 2), n2.slice(0, 2)), naqada: town(s.slice(2), n2.slice(2)), buto: town(n.slice(0, 2), s2.slice(0, 2)), farkha: town(n.slice(2), s2.slice(2)) },
    store: Object.fromEntries(GOODS.map(x => [x, FROM_SOUTH.includes(x) ? 2 : 0])),
    boat: [], trip: 1, at: 'abydos', seen: [], flood: first || Math.random() < .6 ? 'low' : 'normal', hungry: '', idea: '', took: 0, made: 0, broke: 0,
  };
}

export const room = g => RULES.room - (g.idea === 'write' && g.trip === 3 ? 1 : 0);
export const stops = g => g.idea === 'city' && g.trip === 3 ? RULES.cityStops : RULES.stops;
export const asks = g => g.idea === 'crown' && g.trip === 3 ? RULES.crownAsks : RULES.asks;
/** What can go on the boat now: { name: how many }. Food and soldiers never run out, but a new city eats all the food. */
export const supplies = g => ({ ...Object.fromEntries(GOODS.filter(x => g.store[x]).map(x => [x, g.store[x]])), ...(g.idea === 'city' && g.trip === 3 ? {} : { food: 9 }), soldiers: 9 });
export function load(g, list) {
  g.boat = [...list]; g.seen = [];
  for (const x of list) if (x in g.store) g.store[x]--;
}
/** After a trip, whatever was not used goes back in the king's store. */
export function unload(g) { for (const x of g.boat) if (x in g.store) g.store[x]++; g.boat = []; }

/** The ways to ask that are open at this town: 'trade:ivory', 'feast', 'keep', 'promise' and 'soldiers'. */
export function ways(g, id) {
  const t = g.towns[id], has = x => g.boat.includes(x), out = [];
  if (has('food') && t.promise === 'made') out.push('keep');
  for (const x of GOODS) if (has(x)) out.push('trade:' + x);
  if (has('food') && t.promise !== 'made') out.push('feast');
  if (!t.promise && g.trip < 3 && !t.joined) out.push('promise');
  if (has('soldiers') && !t.joined) out.push('soldiers');
  return out;
}

const add = (t, n) => {
  t.hearts = Math.max(0, Math.min(RULES.hearts, t.hearts + n));
  if (t.hearts === RULES.hearts) { t.joined = true; t.soldiers = false; }
  if (!t.hearts && !t.soldiers) t.joined = false;
};
/** Asks in one way. Gives back what happened: { hearts, right, got, joined, left }. `left` lists towns that walked away in fear. */
export function ask(g, id, way) {
  const t = g.towns[id], was = t.hearts, before = t.joined, [what, good] = way.split(':'), out = { got: [], left: [] };
  const use = x => g.boat.splice(g.boat.indexOf(x), 1);
  if (what === 'trade') {
    use(good); out.right = t.wants.includes(good);
    out.got = out.right ? [...t.has] : [t.has[0]];
    for (const x of out.got) g.store[x]++;
    add(t, (out.right ? RULES.right : RULES.wrong) + (g.idea === 'city' ? RULES.market : 0));
  } else if (what === 'feast') { use('food'); add(t, g.hungry === id ? RULES.hungryFeast : RULES.feast); }
  else if (what === 'keep') { use('food'); t.promise = 'kept'; add(t, RULES.kept); }
  else if (what === 'promise') { t.promise = 'made'; g.made++; add(t, RULES.promise); }
  else {
    use('soldiers'); g.took++; Object.assign(t, { hearts: 0, joined: true, soldiers: true, promise: '' });
    for (const x of TOWNS) if (x !== id) { const o = g.towns[x], in_ = o.joined; add(o, -RULES.fear); if (in_ && !o.joined) out.left.push(x); }
  }
  return { ...out, hearts: t.hearts - was, joined: t.joined && !before };
}

/** The river rises before trip 2. In a low flood one town goes hungry, and a town held by soldiers walks away. */
export function floodComes(g) {
  g.trip = 2;
  if (g.flood !== 'low') return { hungry: '', left: [] };
  const left = TOWNS.filter(id => g.towns[id].soldiers);
  for (const id of left) Object.assign(g.towns[id], { joined: false, soldiers: false });
  g.hungry = TOWNS.find(id => g.towns[id].promise === 'made') || TOWNS.filter(id => !g.towns[id].joined).sort((a, b) => g.towns[b].hearts - g.towns[a].hearts)[0] || TOWNS[0];
  return { hungry: g.hungry, left };
}
/** Promises that ran out: after trip 2 only the hungry town's, and after trip 3 all of them. Gives back the towns that were let down. */
export function promisesDue(g) {
  const late = TOWNS.filter(id => g.towns[id].promise === 'made' && (g.trip === 3 || id === g.hungry));
  for (const id of late) { const t = g.towns[id]; t.promise = 'broken'; g.broke++; add(t, -(g.idea === 'write' ? RULES.brokenWritten : RULES.broken)); }
  return late;
}
export function choose(g, idea) {
  g.idea = idea; g.trip = 3;
  if (idea === 'crown') for (const id of NORTH) add(g.towns[id], RULES.crown);
}

export const joined = g => TOWNS.filter(id => g.towns[id].joined);
/** Every ending that this game has earned. The player gets the first one they have not found yet. */
export function endingsOf(g) {
  const j = joined(g), happy = j.filter(id => g.towns[id].hearts), out = [];
  if (g.took >= 2) return ['angry'];
  if (happy.length === 4) out.push('one');
  if (g.idea === 'crown' && j.length >= 3) out.push('crowns');
  if (g.idea === 'city' && j.length >= 3) out.push('city');
  if (g.idea === 'write' && !g.broke && j.length >= 3) out.push('letters');
  return out.length ? out : [j.length === 4 ? 'angry' : 'friends'];
}
