/* The What If Atlas: the Nile, chapter 2, The Two Lands. The order of play.
 * TAG: CHAPTER-LANDS2
 * You are King Narmer's messenger. The words are in js/data/lands2.js, the rules in rules2.js, and the pictures in js/art/lands2.js.
 * A step must change the game only as it goes along, and never save halfway, so that a reload plays the step from its start.
 * That is why questions, which save, are steps of their own. */
import { h } from '../core/dom.js';
import { icon } from '../art/icons.js';
import { lab, person } from '../art/people.js';
import { isStudio, picture } from '../art/studio.js';
import { potPicture } from '../art/potpaint.js';
import { carve, landsEnding, hold, mood, nameSign, palettePicture, pic, riverMap, sheet, townView, wishes } from '../art/lands2.js';
import { flipCards } from '../core/flipcards.js';
import { bigPicture, bomb } from '../core/pops.js';
import { player, savePlayer } from '../core/store.js';
import { rich } from '../core/words.js';
import * as T from '../data/lands2.js';
import * as R from './rules2.js';

export function newGame(ids) {
  const first = !ids.map(player).some(p => p.endings2?.length);
  return { chapter: 'lands2', players: ids, step: 0, turn: 0, stars: 0, drafts: {}, signs: {}, stones: {}, started: Date.now(), ...R.newState(first) };
}

/** Puts names into the words: fill(T.OWED, { town: 'Buto' }). */
const fill = (words, names) => typeof words === 'string' ? words.replace(/\{(\w+)\}/g, (_, k) => names[k]) : Object.fromEntries(Object.entries(words).map(([k, w]) => [k, fill(w, names)]));
const town = id => T.TOWNS[id].name, thing = x => T.GOODS[x].toLowerCase();
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const button = (label, onclick, attrs = {}) => h('button', { class: 'big', type: 'button', onclick, ...attrs }, label);
const pots = p => p.journal?.find(e => e.pot)?.pot;

// --- 1. THE START ------------------------------------------------------------------------------------------------
async function hook(s) {
  const all = s.g.players.map(player), pot = all.map(pots).find(Boolean);
  s.show(h('div', { class: 'passing' }, h('div', { class: 'crowd' }, ['nile_family_1', 'nile_family_4'].map(k => picture(k, 'happy', 'person'))), picture('nile_town_large', null, 'person homes')));
  await s.tell(T.HOOK[0], 'face-talk');
  s.show(h('div', { class: 'passing' }, h('div', { class: 'crowd' }, all.map(p => person(p.who, { face: 'face-happy', label: p.name })), h('div', { class: 'crownstand' }, icon('whitecrown', 'The king’s white crown'))), h('h1', {}, 'The Two Lands')));
  await s.tell(T.HOOK[1], 'face-happy', pot ? 'Next' : 'Let’s go!');
  if (!pot) return;
  s.show(h('div', { class: 'potter' }, potPicture(pot, { name: 'canvas', label: 'Your pot' })));
  await s.tell(T.POT, 'face-happy', 'Let’s go!');
}

// --- 2. THE TOWNS -------------------------------------------------------------------------------------------------
const goods = (label, all) => h('div', { class: 'goods' }, h('b', {}, label), all.map(x => h('span', {}, pic(x), T.GOODS[x])));
/** What a town's card shows. */
const about = (g, id) => id === 'abydos' ? [] : [h('p', { class: 'state' }, mood(g.towns[id]), h('b', {}, g.towns[id].soldiers ? 'Held by soldiers' : g.towns[id].joined ? 'Part of Egypt!' : 'Not part of Egypt yet')), goods('Has', g.towns[id].has), goods('Wants', g.towns[id].wants)];

async function look(s) {
  const seen = new Set();
  await s.turn(() => new Promise(done => {
    const main = () => {
      map.select(null);
      const n = R.TOWNS.filter(id => !seen.has(id)).length, all = !n;
      s.say(all ? T.LOOK.more : n < R.TOWNS.length ? fill(T.LOOK.rest, { n }) : T.LOOK.first, 'face-talk');
      s.acts(...(all ? [button('Load up', () => { if (s.alive()) { map.lock(); s.acts(); done(); } }, { class: 'big finger' })] : []));
      if (!all) s.addBack();
    };
    const map = riverMap(s.g, { onPick: id => {
      seen.add(id); map.select(id);
      s.card({ title: town(id), words: T.TOWNS[id].say, face: 'face-happy', onClose: main, body: [...about(s.g, id), button('Back to the map', main)] });
    } });
    s.full(); s.show(map.el); main();
  }));
}

// --- 3. THE TRIPS ---------------------------------------------------------------------------------------------------
const pack = n => async s => {
  const g = s.g, owed = R.TOWNS.filter(id => g.towns[id].promise === 'made'), have = R.supplies(g), room = R.room(g);
  g.at = 'abydos'; g.seen = [];
  const t = s.t, words = [t(T.LOAD[n]), !have.food ? t(T.NOFOOD) : owed.length ? t(fill(T.OWED, { town: list(owed.map(town)) })) : '', room < R.RULES.room ? t(T.LESSROOM) : ''].filter(Boolean).join(' ');
  s.say(words, 'face-talk');
  const wanted = new Set(R.TOWNS.filter(id => !g.towns[id].joined).flatMap(id => g.towns[id].wants));
  const chosen = await s.turn((before = []) => new Promise(done => {
    const on = [...before], ship = h('div'), shelf = h('div', { class: 'shelf-goods' }), go = button('Set off!', () => { if (s.alive()) { s.acts(); done(on); } });
    const paint = () => {
      ship.replaceChildren(hold(on, room, i => { on.splice(i, 1); paint(); }));
      shelf.replaceChildren(...Object.entries(have).map(([x, n]) => {
        const left = n - on.filter(y => y === x).length;
        return h('button', { type: 'button', 'data-good': x, class: s.level < 10 && wanted.has(x) ? 'wanted' : '', disabled: on.length >= room || left < 1, onclick: () => { on.push(x); paint(); } }, pic(x), h('b', {}, T.GOODS[x]), h('small', {}, x in g.store ? `${left} left` : x === 'food' ? 'For a feast' : 'By force'));
      }));
      go.disabled = !on.length; go.classList.toggle('finger', on.length === room);
    };
    s.show(h('div', { class: 'packing' }, wishes(g)));
    s.acts(ship, shelf, go); paint();
  }));
  R.load(g, chosen);
};

/** Chooses the next town on the map, and sails there. */
const sail = stop => async s => {
  const g = s.g;
  if (stop >= R.stops(g)) { g.skip = true; return; }
  g.skip = false;
  let map;
  const to = await s.turn(() => new Promise(done => {
    const main = () => { map.select(null); s.say(stop ? T.SAIL.again : T.SAIL.go, 'face-talk'); s.acts(h('p', { class: 'cargo' }, h('b', {}, 'On board:'), g.boat.length ? g.boat.map(pic) : ' nothing left')); };
    map = riverMap(g, { onPick: id => {
      map.select(id);
      const can = id !== 'abydos' && !g.seen.includes(id);
      s.card({ title: town(id), words: id === 'abydos' ? T.TOWNS.abydos.say : g.seen.includes(id) ? { 6: 'We were just here! Pick another town.', 8: 'You have already been here on this trip. Pick another town.' } : g.towns[id].promise === 'made' ? fill(T.OWED, { town: town(id) }) : T.TOWNS[id].say, face: 'face-happy', onClose: main,
        body: [...about(g, id), can ? button('Sail here', () => { if (s.alive()) { map.lock(); s.acts(); done(id); } }) : button('Back to the map', main)] });
    } });
    s.full(); s.show(map.el); main();
  }), () => { s.full(); map = riverMap(g, { onPick() {} }); s.show(map.el); });
  map.select(null);
  s.say(R.goesNorth(g.at, to) ? T.SAIL.north : T.SAIL.south, 'face-happy');
  await map.sail(g.at, to, s.wait);
  await s.next('Go ashore');
  g.at = to; g.seen.push(to);
};

async function visit(s) {
  const g = s.g, id = g.at, t = g.towns[id], name = { town: town(id) };
  if (g.skip) return;
  const paint = cheer => s.show(townView(id, t, { hungry: g.hungry === id && t.promise !== 'kept' && g.trip === 2, cheer }));
  paint();
  let words = fill(t.soldiers ? T.VISIT.soldiers : g.trip === 2 && g.hungry === id ? T.VISIT.hungry : t.joined ? T.VISIT.friends : T.VISIT.start, name);
  for (let n = 0; n < R.asks(g); n++) {
    const ways = R.ways(g, id);
    if (!ways.length) { if (!n) await s.tell({ 6: `${s.t(words)} You have nothing to give today.`, 8: `${s.t(words)} You have nothing left to offer, so you wave and sail on.` }, 'face'); return; }
    s.say(words, t.soldiers ? 'face-sad' : 'face-talk');
    const way = await s.pick([...ways, 'leave'].map(w => {
      const [what, x] = w.split(':'), o = T.WAYS[what];
      return { id: w, label: fill(o.label, { thing: x ? T.GOODS[x] : '' }), note: s.level < 10 && x && t.wants.includes(x) ? 'They want this!' : o.note, icon: pic(x || { feast: 'food', keep: 'food', promise: 'share', soldiers: 'soldiers', leave: 'boat' }[what]) };
    }));
    if (way === 'leave') return;
    const [what] = way.split(':'), was = R.ask(g, id, way), force = what === 'soldiers';
    paint(!force);
    const said = [fill(what === 'trade' ? T.DID[was.right ? 'right' : 'wrong'] : T.DID[what], { got: list(was.got.map(thing)) })];
    if (was.joined && !force) said.push(fill(T.DID.joined, name));
    for (const x of was.left) said.push(fill(T.DID.left, { town: town(x) }));
    await s.tell(said.map(s.t).join(' '), force ? 'face-sad' : 'face-happy');
    words = T.VISIT.more;
  }
}

/** The end of a trip: goods go back to the store, and promises that ran out are counted. */
async function home(s) {
  const g = s.g;
  R.unload(g);
  if (g.trip === 1) return;
  for (const id of R.promisesDue(g)) {
    s.show(townView(id, g.towns[id], { hungry: true }));
    await s.tell(fill(g.idea === 'write' ? T.BROKENWRITTEN : T.BROKEN, { town: town(id) }), 'face-sad');
  }
}
const ask = key => async s => { s.show(h('div', { class: 'prize' }, icon({ sail: 'boat', papyrus: 'papyrus', history: 'palette' }[key]))); if (key === 'papyrus') { s.host('scientist'); s.show(lab('think')); } await s.ask(T.QUESTIONS[key]); s.host(); };

/** A game of telephone: the king's message changes with each person who passes it on. */
async function mixup(s) {
  const row = h('div', { class: 'gossip' });
  s.show(row);
  await s.tell(T.MIXUP.intro, 'face-talk', 'Listen');
  for (const [i, [who, name, words]] of T.MIXUP.chain.entries()) {
    row.append(h('div', { class: 'gossiper' }, isStudio(who) ? picture(who, null, 'person') : h('div', { class: 'person king' }, icon(who)), h('p', {}, h('b', {}, name), `“${words}”`)));
    s.say(`${name} says: “${words}”`, i ? 'face-surprised' : 'face-talk');
    await s.next(i < 2 ? 'Pass it on' : 'Oh no!');
  }
  await s.tell(T.MIXUP.after, 'face-surprised');
}

// --- 4. THE PAPYRUS TEST ----------------------------------------------------------------------------------------------
async function papyrus(s) {
  const P = T.PAPYRUS, sheets = [sheet(false), sheet(true)], pulls = [];
  s.host('scientist'); s.show(lab('talk', true));
  await s.tell(P.meet, 'face-talk', 'Let’s test it!');
  const cells = sheets.map(x => h('div', { class: 'cell' }, x.el, h('b', {}, x.crossed ? P.two : P.one)));
  s.show(h('div', { class: 'pots n2' }, cells));
  s.say(P.intro, 'face-talk');
  const guess = await s.pick([{ id: 'one', label: P.one, icon: 'strips' }, { id: 'two', label: P.two, icon: 'crossed' }]);
  s.say(P.pull);
  const left = new Set(['0sideways', '0updown', '1sideways', '1updown']);
  await s.turn(() => new Promise(done => {
    let busy = false;
    cells.forEach((c, i) => c.append(h('div', { class: 'pulls' }, ['sideways', 'updown'].map(way => {
      const b = h('button', { type: 'button', class: 'pull', 'data-pull': i + way, onclick: async () => {
        if (busy || !s.alive()) return;
        busy = true; b.disabled = true;
        const held = await sheets[i].pull(way, s.wait);
        left.delete(i + way);
        if (!held) left.delete(i + 'updown'), c.querySelectorAll('.pull').forEach(x => { x.disabled = true; });
        busy = false; pulls.push(i + way);
        if (left.size) return s.react(held ? P.hold : P.rip, held ? 'face-happy' : 'face-surprised');
        done();
      } }, P[way]);
      return b;
    }))));
  }), async () => { await sheets[0].pull('sideways', s.wait); });
  cells.forEach(c => c.querySelector('.pulls')?.remove());
  const right = guess === 'two';
  if (!right) s.miss('papyrus-guess');
  if (s.fresh('papyrus-guess')) s.g.stars++;
  await s.tell(right ? P.right : P.wrong, 'face-happy');
  await s.tell(P.why, 'face-talk');
  s.show(lab('cheer'));
  await s.tell(P.home, 'face-happy');
  await s.tell(P.write, 'face-happy');
  s.g.letters = true; s.host();
}

// --- 5. THE SECOND FLOOD --------------------------------------------------------------------------------------------------
async function flood(s) {
  const g = s.g, was = R.floodComes(g), low = !!was.hungry;
  s.show(h('div', { class: 'passing' }, low ? picture('surprise_dry_year', 'idle', 'person') : picture('wheat_bundle', 'bounce', 'person'), h('h1', {}, low ? 'A low flood' : 'A good flood')));
  if (!low) return s.tell(T.FLOOD.normal, 'face-happy');
  await s.tell(fill(T.FLOOD.low, { town: town(was.hungry) }), 'face-sad');
  if (g.towns[was.hungry].promise === 'made') await s.tell(T.FLOOD.due, 'face-surprised');
  for (const id of was.left) { s.show(townView(id, g.towns[id])); await s.tell(fill(T.FLOOD.left, { town: town(id) }), 'face-sad'); }
}

// --- 6. THE ARTS: every player makes a name sign and carves a palette ---------------------------------------------------------
async function art(s) {
  const g = s.g, tools = Object.keys(T.SIGN.pictures);
  for (const id of g.players) {
    g.turn = g.players.indexOf(id);
    const p = player(id);
    await s.pass(p, T.JOBS.artist);
    s.say(T.SIGN.intro, 'face-talk');
    const name = await s.turn((before = []) => new Promise(done => {
      const mine = [...before], sign = h('div', { class: 'signbox' }), label = h('p', { class: 'signname' }), go = button('That is my name!', () => { if (s.alive()) { s.acts(); done(mine); } });
      const row = h('div', { class: 'paints many', role: 'group', 'aria-label': 'Picture signs' }, tools.map(t => h('button', { type: 'button', class: 'tool', 'data-sign': t, 'aria-label': T.SIGN.pictures[t], onclick: () => { if (mine.length > 1) mine.shift(); mine.push(t); paint(); } }, icon(t))));
      const paint = () => {
        sign.replaceChildren(nameSign(mine)); label.textContent = mine.length ? mine.map(t => T.SIGN.pictures[t]).join(' ') : ' ';
        for (const b of row.children) b.setAttribute('aria-pressed', String(mine.includes(b.dataset.sign)));
        go.disabled = mine.length < 2; go.classList.toggle('finger', mine.length > 1);
      };
      s.show(h('div', { class: 'potter' }, sign, label)); s.acts(row, go); paint();
    }));
    s.say(T.PALETTE.shape, 'face-talk');
    s.show(h('div', { class: 'potter' }, h('div', { class: 'signbox' }, nameSign(name))));
    const shape = await s.pick(Object.entries(T.PALETTE.shapes).map(([k, label]) => ({ id: k, label, icon: palettePicture({ shape: k }) })));
    s.say(T.PALETTE.carve, 'face-talk');
    const stone = await s.turn(before => new Promise(done => {
      const p = before ? { ...before, shape, marks: before.marks.map(m => [...m]) } : { shape, name, marks: [] }; p.name = name;
      const go = button('Finished!', () => { if (s.alive()) { s.acts(); done(p); } });
      const board = carve(p, { tools, onChange: () => { go.disabled = !p.marks.length; }, onFull: () => s.react(T.PALETTE.full, 'face-surprised') });
      go.disabled = !p.marks.length;
      s.show(h('div', { class: 'potter working' }, board.el, board.row)); s.acts(go);
    }));
    g.signs[id] = name; g.stones[id] = stone;
    s.show(h('div', { class: 'potter' }, palettePicture(stone, { cls: 'canvas', label: 'Your palette' })));
    await s.tell(T.PALETTE.done, 'face-happy');
  }
}

// --- 7. WHAT IF? ---------------------------------------------------------------------------------------------------------------
async function idea(s) {
  s.show(h('div', { class: 'prize' }, icon('crowns')));
  s.say(T.IDEA.intro, 'face-talk');
  const id = await s.pick(T.IDEA.options.map(o => ({ id: o.id, label: o.label, note: o.note, icon: o.icon })));
  R.choose(s.g, id);
  s.show(h('div', { class: 'prize pop' }, icon(T.IDEA.options.find(o => o.id === id).icon)));
  await s.tell(T.IDEA.yes[id], 'face-happy');
}

// --- 8. THE ENDING, AND YOUR EGYPT BESIDE REAL EGYPT ------------------------------------------------------------------------------
async function ending(s) {
  const g = s.g, all = () => g.players.map(player), total = Object.keys(T.ENDINGS).length;
  if (!g.ending) {
    const can = R.endingsOf(g), fresh = can.find(e => all().some(p => !p.endings2?.includes(e)));
    g.ending = fresh || can[0];
    g.isNew = all().filter(p => !p.endings2?.includes(g.ending)).map(p => p.id);
    for (const p of all()) savePlayer({ ...p, endings2: [...new Set([...(p.endings2 || []), g.ending])] });
    s.save();
  }
  const e = T.ENDINGS[g.ending];
  s.show(h('div', { class: 'finale' }, h('p', {}, 'Your Egypt became'), h('h1', {}, rich(e.name, { spell: 'never' })), landsEnding(g.ending, { moving: true }),
    g.isNew.length ? h('b', { class: 'new' }, 'New ending!') : null,
    h('p', {}, `Towns that joined: ${R.joined(g).length} of ${R.TOWNS.length}`), all().map(p => h('p', {}, `${g.players.length > 1 ? p.name + ': ' : 'Endings found: '}${p.endings2.length} of ${total}`))));
  await s.tell(e.say, g.ending === 'angry' ? 'face-sad' : 'face-happy');
}

export function compare(g) {
  const big = T.IDEA.options.find(o => o.id === g.idea), end = T.ENDINGS[g.ending], j = R.joined(g).map(town), kept = R.TOWNS.filter(id => g.towns[id].promise === 'kept').length;
  return [
    { pic: 'share', title: 'How the towns joined', mine: `${j.length ? `${list(j)} joined your Egypt.` : 'No town joined your Egypt yet.'} ${g.took ? `You sent soldiers ${g.took === 1 ? 'once' : g.took + ' times'}.` : 'You never sent soldiers.'}`, real: T.REAL.join, facts: ['unite', 'narmerpalette', 'king'] },
    { pic: 'ivory', title: 'The trade', mine: 'Your boat carried things from the south to the north, and from the north to the south.', real: 'Ivory, ebony and incense really came from the south. Wine, oil, copper and wood came through the delta. Which town had what is made up for this game.', facts: ['southgoods', 'northgoods'] },
    { pic: 'papyrus', title: 'Writing', mine: `You learned to write after a message went wrong. ${g.made ? `You made ${g.made} ${g.made === 1 ? 'promise' : 'promises'}, and kept ${kept}.` : 'You made no promises.'}`, real: 'The oldest writing found in Egypt is on ivory tags. The oldest papyrus roll is a little younger than Narmer, and it is blank! So writing on papyrus in his time is a good guess.', facts: ['ivorytags', 'oldroll', 'layers'] },
    { pic: 'palette', title: 'The art', mine: g.players.length > 1 ? 'Each of you made a name sign and carved it on a palette.' : 'You made a name sign and carved it on a palette.', real: 'Narmer’s name is a catfish and a chisel. It is carved on a famous palette that was found at Hierakonpolis.', facts: ['narmername', 'narmerpalette', 'turtle'] },
    { pic: big.icon, title: 'The big idea', mine: `You ${big.did}.`, real: big.real, facts: big.facts },
    { pic: 'hut', title: 'The towns', mine: 'You visited towns from the far south to the delta.', real: 'All of these towns are real. Hierakonpolis was the biggest in the south, and Narmer’s name was found on pots at Tell el-Farkha.', facts: ['hierakonpolis', 'naqada', 'buto', 'farkha', 'abydos'] },
    { pic: 'star', title: 'How it ended', mine: `Your Egypt became ${end.name}.`, real: end.real, facts: end.facts },
  ];
}
async function timelines(s) { await flipCards(s, compare(s.g), pic, T.TIMELINES); }

// --- 9. THE JOURNAL, ONE PAGE FOR EACH PLAYER, AND THE END ---------------------------------------------------------------------------
async function journal(s) {
  const g = s.g, end = T.ENDINGS[g.ending], big = T.IDEA.options.find(o => o.id === g.idea);
  for (const p of g.players.map(player)) {
    if (g.written?.includes(p.id)) continue;
    g.turn = g.players.indexOf(p.id);
    await s.pass(p, T.JOBS.journal);
    const draft = g.drafts[p.id] ??= {}, keep = (k, v) => { draft[k] = v; s.save(); };
    const chips = (key, options, make, label) => { const box = h('div', { class: 'chips ' + key, role: 'group', 'aria-label': label }, options.map(x => h('button', { type: 'button', 'aria-pressed': String(draft[key] === x), 'aria-label': x, onclick: e => { keep(key, x); for (const b of box.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, make(x)))); return box; };
    const field = (key, label, rows) => { const el = h('textarea', { id: 'j-' + key, rows, maxlength: 1200, oninput: e => keep(key, e.target.value) }); el.value = draft[key] || ''; return [h('label', { for: 'j-' + key }, label), el]; };
    s.show(h('div', { class: 'page' }, h('h2', {}, `${p.name}’s journal`), h('h3', {}, T.NAME), g.stones[p.id] && h('div', { class: 'mypot' }, palettePicture(g.stones[p.id], { label: 'My palette' })), chips('picture', T.JOURNAL.pictures, x => icon(x), 'Pick a picture'),
      p.level === 6 ? [h('p', { class: 'ask' }, 'As a messenger, I was…'), chips('word', T.JOURNAL.words, x => x, 'Pick a word')] : p.level === 12 ? field('text', 'My paragraph: what is the best way to join people together, and why?', 8) : [field('changed', 'I won the towns over by…', 2), field('why', 'The best way to join people together is…', 3)]));
    await s.tell(T.JOURNAL.intro, 'face-talk', 'Put it in my journal');
    const { word, ...rest } = draft, me = player(p.id);
    me.journal = [{ chapter: T.NAME, date: new Date().toLocaleDateString(), ...rest, ...(word ? { changed: `As a messenger, I was ${word}.` } : {}), stone: g.stones[p.id], line: `Ending: ${end.name}. ${R.joined(g).length} of ${R.TOWNS.length} towns joined. We ${big.did}. ${g.stars} ${g.stars === 1 ? 'star' : 'stars'}.` }, ...(me.journal || [])];
    savePlayer(me); (g.written ??= []).push(p.id); s.save();
  }
}
async function end(s) {
  s.show(h('div', { class: 'passing' }, h('div', { class: 'crowd' }, picture('scribe', 'cheer', 'person'), s.g.players.map(player).map(p => person(p.who, { face: 'face-happy', label: p.name })), picture('pharaoh_khufu', 'talk', 'person')), h('h1', {}, 'Chapter 2 complete')));
  const hidden = Object.keys(T.ENDINGS).filter(id => !s.p.endings2?.includes(id)), kind = hidden.filter(id => id !== 'angry'), from = kind.length ? kind : hidden, clue = from[Math.floor(Math.random() * from.length)];
  await s.tell(`${s.t(T.END)} ${clue ? `There are more endings to find. Here is a clue: ${T.ENDINGS[clue].clue}` : 'You have found every ending!'}`, 'face-happy', 'Close the book');
}

const pop = id => ({ run: s => bomb(s, id) }), picturePop = id => ({ run: s => bigPicture(s, id) });
const stop = n => [{ run: sail(n), teaches: ['geography'] }, { run: visit }];
/** Every chapter teaches geography, history, science and the arts. `teaches` says where, and `npm test` checks that none is missing. */
export const STEPS = [
  { run: hook, teaches: ['history'] },
  { job: T.JOBS.captain, run: look, teaches: ['geography'] },
  { job: T.JOBS.trader, run: pack(1) }, ...stop(0), ...stop(1), { run: home },
  { run: ask('sail'), teaches: ['geography', 'science'] },
  { run: mixup }, pop('tags'),
  { job: T.JOBS.helper, run: papyrus, teaches: ['science'] }, { run: ask('papyrus'), teaches: ['science'] }, pop('strips'),
  { run: flood }, { job: T.JOBS.trader, run: pack(2) }, ...stop(0), ...stop(1), { run: home }, pop('turtles'),
  { run: art, teaches: ['arts', 'history'] }, pop('catfish'),
  { job: T.JOBS.thinker, run: idea }, picturePop('letters'),
  { job: T.JOBS.captain, run: pack(3) }, ...stop(0), ...stop(1), ...stop(2), { run: home }, pop('howjoined'),
  { run: ask('history'), teaches: ['history'] },
  { run: ending, keep: true }, pop('twocrowns'),
  { job: T.JOBS.reader, run: timelines, teaches: ['history'] }, picturePop('flags'),
  { run: journal, keep: true }, { run: end, keep: true },
];
