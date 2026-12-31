/* The What If Atlas: "20 Years on the Nile". The order of play.
 * TAG: CHAPTER-NILE20
 * Numbers live in js/chapter/rules20.js, words in js/data/nile20.js, and the map in js/art/nile20.js.
 * Each year is one step: the river rises, sometimes there is a surprise, the player plans, and the year ends. */
import { h, toast } from '../core/dom.js';
import { icon } from '../art/icons.js';
import { person } from '../art/people.js';
import { picture } from '../art/studio.js';
import { nileBoard, pic, PLACES, pyramidPicture, townScene } from '../art/nile20.js';
import { player, savePlayer } from '../core/store.js';
import { hush } from '../core/voice.js';
import { pageOf } from '../data/words.js';
import { meet, openWord, rich, yearSign } from '../core/words.js';
import { flipCards } from '../core/flipcards.js';
import { showPyramid } from '../art/pyramid.js';
import { paintPot, potPicture } from '../art/potpaint.js';
import { bigPicture, bomb } from '../core/pops.js';
import { BIG, BOMBS } from '../data/pops.js';
import * as T from '../data/nile20.js';
import * as R from './rules20.js';

export const newGame = ids => ({ chapter: 'nile20', players: ids, step: 0, turn: 0, stars: 0, drafts: {}, started: Date.now(), ...R.newState(player(ids[0]).level) });

const nameOf = id => PLACES[id].name;
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
/** Puts town names into words written for every level: {a}, {b}, {town}, {towns}. */
const fill = (words, names) => Object.fromEntries(Object.entries(typeof words === 'string' ? { 6: words } : words).map(([k, w]) => [k, w.replace(/\{(\w+)\}/g, (_, n) => names[n])]));
const button = (label, onclick, attrs = {}) => h('button', { class: 'big', type: 'button', onclick, ...attrs }, label);

/** Opens the map with the numbers on top. The Sage's panel covers the bottom on phones, and the right side on wide screens. */
function openMap(s, on = {}, sign) {
  const g = s.g, hud = h('div', { class: 'stats' });
  const board = nileBoard(g, on, (W, H) => W >= 960 && W > H ? { right: 420, bottom: 0 } : { right: 0, bottom: Math.min(H * .36, W < 600 ? 184 : 220) });
  const paint = () => {
    hud.replaceChildren(...[['family', R.people(g), 'people'], ['basket', R.grain(g), 'grain'], ['boat', R.boatsLeft(g), 'boats that can still sail this year']].map(([i, n, name]) => h('span', { role: 'img', 'aria-label': `${n} ${name}` }, pic(i), h('b', {}, n))));
    const next = R.goals(g).find(([, n, of]) => n < of);
    if (next) { const [id, n, of] = next, [art, name] = T.GOALS[id]; goal.replaceChildren(pic(art), h('span', {}, h('small', {}, 'Goal'), h('b', {}, id === 'finish' || id === 'half' ? `${name}: ${Math.floor(g.blocks / g.need * 100)}%` : of > 1 ? `${name}: ${n} of ${of}` : name))); goal.setAttribute('aria-label', `Your goal: ${s.t(T.GOALS[id][2])}. Tap to see all your goals`); }
    board.draw();
  };
  const help = h('button', { class: 'help', type: 'button', hidden: true, 'aria-label': 'How to play', onclick: () => on.help?.() }, '?');
  const goal = h('button', { class: 'goal', type: 'button', hidden: true, onclick: () => on.goal?.() });
  board.el.append(h('div', { class: 'hud' }, hud, yearSign('nile20', sign || `Year ${Math.min(g.year, R.RULES.years)} of ${R.RULES.years}`), goal, help));
  s.full(); document.getElementById('app').classList.add('years');
  s.show(board.el); paint();
  /** A small framed picture in the corner of the map, for a big moment. With no graphic it goes away. */
  const postcard = (key, anim, once) => {
    board.el.querySelector('.postcard')?.remove();
    if (!key) return;
    const card = h('div', { class: 'postcard' }, picture(key, anim, 'icon', false, once)), panel = document.querySelector('.panel');
    const place = () => {                                      // just above the Sage's words, or in the corner when they are at the side
      if (!card.isConnected) return watch.disconnect();
      const p = panel.getBoundingClientRect(), c = card.getBoundingClientRect(), side = p.left > c.left + card.offsetWidth;
      card.style.bottom = (side ? 14 : board.el.getBoundingClientRect().bottom - p.top + 8) + 'px';
    };
    const watch = new ResizeObserver(place);
    board.el.append(card); watch.observe(panel); watch.observe(board.el);
  };
  return { board, paint, help, goal, postcard };
}

// --- The start ------------------------------------------------------------------------------------------------
async function intro(s) {
  s.show(h('div', { class: 'finale' }, h('h1', {}, T.NAME), pyramidPicture(1, 'talk')));
  await s.tell(T.INTRO[0], 'face-talk');
  await s.tell(T.INTRO[1], 'face-happy');
  s.say(T.LEARN.ask, 'face-talk');
  if (await s.pick([{ id: 'learn', label: 'Show me how to play', icon: pic('builder') }, { id: 'skip', label: 'I know how. Start year 1', icon: pic('pyramid') }]) === 'learn') await practice(s, 'Start year 1');
}
/** A practice year on a pretend Egypt. Nothing in it is saved, so the real game stays as it was. */
async function practice(real, label) {
  const g = R.newState(real.level), s = Object.create(real, { g: { value: g }, save: { value() {} } }), moves = {};
  R.riverRises(g); g.phase = 'plan'; g.knows = { north: true, south: true };
  const map = openMap(s, moves, 'Practice');
  const app = document.getElementById('app');
  app.classList.add('learning');                                             // the words do not open the encyclopedia here, so "Tap Memphis" can only mean the map
  await plan(s, map, moves, T.LEARN.steps);
  app.classList.remove('learning');
  const r = R.endYear(g);
  map.paint(); map.board.float({ pyramid: `+${r.stones}`, ...Object.fromEntries(Object.entries(r.grew).map(([id, n]) => [id, `+${n}`])) }); map.board.bump();
  await s.tell(T.LEARN.end, 'face-happy', label);
}

// --- One year ----------------------------------------------------------------------------------------------------
async function year(s) {
  const g = s.g, y = g.year;
  if (R.done(g) || y > R.RULES.years) return;
  const moves = {};
  let map = openMap(s, moves), { board, paint } = map;

  if (g.phase === 'flood') {                                                 // the river rises, and the harvest comes in
    const flood = g.floods[y - 1];
    s.say(T.FLOOD[flood], flood === 'normal' ? 'face-happy' : 'face-surprised');
    await board.flood(flood, s.wait);
    if (s.level === 12 && g.now) g.met = [...new Set([...(g.met || []), g.now])];              // level 12 hears about each new thing once
    if (flood === 'high') map.postcard('surprise_huge_flood', 'idle'); else if (flood === 'low') map.postcard('surprise_dry_year', 'dryup', true);
    const got = R.riverRises(g); s.save(); paint();
    board.float(Object.fromEntries(Object.entries(got).map(([id, n]) => [id, '+' + n])));
    await s.next(g.events[y] ? 'Next' : 'Plan the year');
    map.postcard();
  }
  if (g.phase === 'event') {
    if (g.events[y] === 'sand') await sand(s, map); else if (g.events[y]) await surprise(s, map, g.events[y]);
    g.phase = 'plan'; s.save(); paint();
  }
  while (await plan(s, map, moves) === 'practice') { await practice(s, 'Back to my game'); map = openMap(s, moves); ({ board, paint } = map); }

  // The year ends: everyone eats, the builders build, and towns grow
  board.open(false);
  const crewNext = STEPS[g.step + 1]?.run === crew;                            // that step opens the pyramid screen by itself
  const cut = g.towns.elephantine.granite, before = g.blocks, r = R.endYear(g), words = {};
  g.last = { stones: r.stones }; s.save();
  for (const id in r.grew) words[id] = `+${r.grew[id]}`;
  for (const id of r.hungry) words[id] = 'Hungry!';
  if (r.stones) words.pyramid = `+${r.stones}`;
  g.year--; paint(); g.year++;                                               // the sign still shows the year that is ending
  board.float(words); if (g.blocks > before) board.bump();
  const grew = Object.values(r.grew).reduce((a, b) => a + b, 0), half = Math.floor(g.need / 2);
  const row = (i, text, n) => h('li', {}, pic(i), h('span', {}, text), h('b', {}, n));
  const soon = !R.done(g) && R.graniteSoon(g) && (g.warned || 0) < 2; if (soon) g.warned = (g.warned || 0) + 1;
  s.say(R.done(g) ? { 6: 'The last stone is on top! The pyramid is done!' }
    : r.hungry.length ? { 6: `Oh no. People in ${list(r.hungry.map(nameOf))} were hungry, and some left.`, 8: `There was not enough food in ${list(r.hungry.map(nameOf))}. ${many(r.left, 'person', 'people')} left to look for some.` }
      : r.wait ? { 6: 'Stop! The king’s room needs pink stone from Elephantine.', 8: `The builders have to stop. The king’s room needs ${R.RULES.granite} loads of granite from Elephantine before they can go higher.` }
        : soon ? T.GRANITE_SOON
        : before < half && g.blocks >= half ? { 6: 'Wow, half of the pyramid is done!', 8: 'The pyramid is half built. You can see it for miles!' }
          : r.stones ? { 6: 'Good work this year!', 8: `Year ${y} is over. The pyramid is growing!` } : { 6: 'The year is over. No new stones yet.', 8: `Year ${y} is over. No stones went up. Builders need bread and beer first.` },
  r.hungry.length ? 'face-sad' : r.wait || soon ? 'face-surprised' : 'face-happy');
  await s.turn(() => new Promise(done => s.acts(h('ul', { class: 'sums' }, row('stone', `New stones. Now ${g.blocks} of ${g.need}`, '+' + r.stones), !R.done(g) && s.level > 6 && R.pace(g) ? row('target', 'Stones needed each year to finish', R.pace(g)) : null, row('family', 'New people', '+' + grew),
    g.towns.elephantine.granite > cut ? row('granite', 'Granite cut', '+' + r.cut) : null, r.spoiled ? row('basket', 'Grain that spoiled. Store rooms help', '−' + r.spoiled) : null),
  g.blocks ? h('button', { class: 'undo look', type: 'button', onclick: () => { hush(); showPyramid(s, T.SIZE, 'Back'); } }, pic('pyramid'), 'See the pyramid up close') : null,
  button(R.done(g) || g.year > R.RULES.years ? 'See your story' : crewNext ? 'Next' : `Go to year ${g.year}`, () => { if (s.alive()) { hush(); s.acts(); done(); } }))));
  const asked = [5, 10, 15].includes(y) && !R.done(g);
  if (asked) await s.ask(pictured(T.QUESTIONS[y]));
  // The pyramid at its real size: after the first stones, at halfway and at the end. Other years may bring a pop-up
  if (!before && g.blocks && !crewNext || before < half && g.blocks >= half || R.done(g)) return s.turn(() => { s.acts(); return showPyramid(s, T.SIZE, R.done(g) ? 'See your story' : 'Go on', s.back()); }, null, { own: true });
  if (!asked) await popUp(s, y);
}

// --- THE ARTS: the player names the crew and paints its mark on a block -------------------------------------------------
async function crew(s) {
  const g = s.g;
  s.show(h('div', { class: 'team' }, picture('stonecutter', 'cheer', 'person'), picture('stone_haulers', 'cheer', 'person')));
  s.say(T.CREW.name, 'face-happy');
  const name = await s.pick(T.CREW.names.map(([id, i]) => ({ id, label: id, icon: i === 'star' ? icon(i) : picture(i, null, 'icon', true) })));
  s.say(fill(T.CREW.paint, { crew: name }), 'face-happy');
  const marks = await s.turn((before = []) => new Promise(done => {
    const work = { shape: 'block', marks: [...before] }, note = h('p', { class: 'left', hidden: true }, T.CREW.full);
    const go = h('button', { class: 'big', type: 'button', onclick: () => { if (s.alive()) { hush(); s.acts(); done(work.marks); } } }, 'Our mark is done');
    const show = () => { go.classList.toggle('finger', work.marks.length > 0); note.hidden = true; };
    const art = paintPot(work, { onChange: show, onFull: () => { note.hidden = false; } });
    show(); s.show(h('div', { class: 'potter working' }, h('h2', { class: 'crewname' }, name), art.el, art.paints, art.tools)); s.acts(note, go);
  }));
  g.crew = { name, marks }; s.save();
  s.show(h('div', { class: 'potter' }, h('h2', { class: 'crewname' }, name), potPicture({ shape: 'block', marks }, { name: 'canvas', label: 'Your crew’s mark' })));
  await s.turn(() => { s.acts(); return showPyramid(s, T.SIZE, 'Go on', s.back()); }, null, { own: true });
  (g.pops ||= []).push('gangs'); g.popYear = 3;                                // the real crew's name, now that they have made up their own
  await bomb(s, 'gangs');
}

/** When each pop-up fits what the player has just done. The ones about the pyramid's progress come first. */
const POPS = {
  halfheight: g => g.blocks >= g.need * .3, tallest: g => g.blocks >= g.need * .6, papyri: g => g.towns.memphis.granite > 0, pounding: g => R.graniteCut(g) > 0,
  gangs: g => g.towns.memphis.workers >= 8, duty: g => g.towns.memphis.workers >= 4, pace: g => g.blocks > 0, mammoth: g => g.blocks > 0, cleopatra: g => g.blocks > 0,
  shipping: g => g.sum.shipped >= 3, cities: g => g.towns.memphis.workers >= 4,
};
/** A Fact Bomb every second year or so, and every third pop-up is a Big Picture. New ones come before ones already in the journal, and the kinds take turns. */
async function popUp(s, y) {
  const g = s.g, seen = g.pops ||= [];
  if (y < (g.popYear ?? 2)) return;
  const big = seen.length % 3 === 1, all = big ? BIG : BOMBS, last = BOMBS[seen.at(-1)]?.kind, mine = s.p.pops || {};
  const id = Object.keys(POPS).filter(k => all[k] && !seen.includes(k) && POPS[k](g)).sort((a, b) => !!mine[a] - !!mine[b] || (all[a].kind === last) - (all[b].kind === last))[0];
  if (!id) return;
  seen.push(id); g.popYear = y + 2;
  await (big ? bigPicture : bomb)(s, id);
}

/** The Sage's question with studio pictures on its answers. */
const pictured = q => Object.fromEntries(Object.entries(q).map(([level, x]) => [level, { ...x, o: x.o.map(([label, i]) => [label, pic(i)]) }]));

/** A surprise. Some ask for a choice, and each ends with what really happened. */
async function surprise(s, { board, paint, postcard }, id) {
  const g = s.g, e = T.EVENTS[id], m = g.towns.memphis;
  const town = id === 'hippo' ? R.ids(g).filter(t => g.towns[t].grain >= 5).sort((a, b) => g.towns[b].grain - g.towns[a].grain)[0] ?? 'abydos' : 'memphis', names = { town: nameOf(town) };
  let got = null;
  const guest = { hippo: ['hippo', 'munch'], stuck: ['nile_boat_stuck', 'idle'], feast: ['pharaoh_khufu', 'talk'], cedar: ['nile_boat_sail_up', 'sail'], doctor: ['stone_haulers', 'hungry'] }[id];
  board.select(town); if (guest) board.visit(town, ...guest);
  if (id === 'stuck') postcard('boat_captain', 'point', true); else if (id === 'cedar') postcard('boat_captain', 'cheer');
  s.say(fill(e.say, names), 'face-surprised');
  if (e.options) {
    const off = id === 'feast' && m.grain < 6 ? ['yes'] : id === 'doctor' && m.grain < 3 ? ['care'] : [];
    got = await s.pick(e.options.map(o => ({ ...o, icon: pic(o.icon), note: off.includes(o.id) ? 'Not enough grain in Memphis' : o.note.replace('{town}', names.town) })), { off });
  }
  if (got === 'chase' || got === 'pull' || got === 'rest') g.busy = 3;
  if (got === 'leave') g.towns[town].grain = Math.max(0, g.towns[town].grain - 5);
  if (got === 'wait') g.sent++;
  if (got === 'yes') { m.grain -= 6; m.people = Math.min(R.mostOf('memphis'), m.people + 3); }
  if (got === 'care') m.grain -= 3;
  if (id === 'stone') g.blocks = Math.max(g.blocks, Math.min(R.roof(g), g.blocks + 6));
  if (id === 'cedar') g.boats = Math.min(R.RULES.maxBoats, g.boats + 1);
  g.phase = 'plan'; s.save(); board.select(null); paint();
  if (id === 'stone') board.bump();
  const after = { chase: ['hippo', 'run'], pull: ['nile_boat_stuck', 'free', true], yes: ['pharaoh_khufu', 'happy'], care: ['stone_haulers', 'cheer'] }[got];
  if (after) board.visit(town, ...after);
  if (got === 'pull') postcard('boat_captain', 'cheer'); else if (got === 'yes') postcard('surprise_builders_feast', 'cheer');
  if (!e.options) await s.next();
  await s.tell(e.real, 'face-talk', 'Plan the year');
  board.visit(town); postcard();
}
/** The damp sand test, with the scientist. It is an experiment, so everyone finds the answer in the end. */
async function sand(s, { board }) {
  const g = s.g, off = [], guest = (anim, once) => board.visit('memphis', 'scientist_full_body', anim, once);
  s.host('scientist'); board.select('memphis');
  setTimeout(() => { if (s.alive() && !g.damp && !off.length) guest('talk'); }, guest('pop', true));
  s.say(T.SAND.say, 'face-talk');
  for (let got; (got = await s.pick(T.SAND.options, { off })) !== 'damp';) { off.push(got); s.miss('sand'); guest('look'); s.say(T.SAND.no[got], 'face-surprised'); }
  if (s.fresh('sand')) g.stars++;
  g.damp = true; g.phase = 'plan'; s.save(); guest('cheer');
  await s.tell(T.SAND.yes, 'face-happy', 'Plan the year');
  s.host(); board.visit('memphis'); board.select(null);
}

// --- Planning: tap towns, send boats, then finish the year ---------------------------------------------------------
/** With `lesson`, it is the practice year: only the lesson's next step works, and the Sage says what it is. */
async function plan(s, map, on, lesson) {
  const { why } = await s.turn(before => planning(s, map, on, lesson, before), now => { Object.assign(s.g, JSON.parse(now.g)); map.paint(); }, { own: true });
  return why;
}
/** Resolves with the game as the player left it, and why they stopped. `before` is that same thing, if they came back to change the plan. */
function planning(s, { board, paint, help, goal }, on, lesson, before) {
  if (before && !lesson) { Object.assign(s.g, JSON.parse(before.g)); s.save(); paint(); }
  const g = s.g, undo = [], hints = s.level < 12;
  let at = 0, times = 0;
  const now = () => lesson?.[at], may = what => !lesson || now().do === what, mark = what => lesson && now().do === what ? ' point' : '';
  const did = what => { if (lesson && now().do === what && ++times >= (now().times || 1)) { at++; times = 0; } };
  const snap = () => undo.push(JSON.stringify({ towns: g.towns, boats: g.boats, sent: g.sent, sum: g.sum }));
  let reached = lesson ? [] : R.goals(g).filter(([, n, of]) => n >= of).map(([id]) => id);
  /** Saves and draws again, and says so when a goal has just been reached. */
  const changed = () => {
    s.save(); paint();
    if (lesson) return;
    const now = R.goals(g).filter(([, n, of]) => n >= of).map(([id]) => id), fresh = now.find(id => !reached.includes(id)); reached = now;
    if (fresh) toast(`Goal reached: ${s.t(T.GOALS[fresh][2])}!`);
  };
  return new Promise(done => {
    let finished = false, sending = null;                      // sending: the town a boat is leaving from, after tapping Send a boat
    /** The Sage's tip, and the button that ends the year. */
    function main(note) {
      sending = null; help.hidden = goal.hidden = !!lesson;
      board.select(null); board.stopDemo(); board.open(true);
      if (lesson) {
        if (now().do === 'grain') at--;                          // the boat's card was closed, so drag again
        const l = now(), tap = l.town || l.do === 'tap';
        s.say(l.town ? T.LEARN.again : l.say, 'face-talk');
        if (l.do === 'next') { board.open(false); const read = s.next(); if (!at) s.addBack(); return read.then(() => { did('next'); main(); }); }
        if (l.do === 'finish') s.acts(button('Finish the year', finish, { class: 'big point' }));
        if (tap) { board.select('memphis'); board.demo('memphis'); } else if (l.from) board.demo(l.from, l.to);
        return;
      }
      const a = R.advice(g), names = { a: a.id && nameOf(a.id), b: a.to && nameOf(a.to) }, m = g.towns.memphis;
      if (g.now && g.now !== a.tip) g.met = [...new Set([...(g.met || []), g.now])];
      g.now = a.tip;
      const isNew = T.LESSONS[a.tip] && !g.met?.includes(a.tip), more = a.tip === 'bakery' && m.bakery ? 'bakery2' : a.tip === 'brewery' && m.brewery ? 'brewery2' : a.tip;
      const tip = isNew ? fill(T.LESSONS[a.tip], names) : hints ? fill(T.TIPS[more], names) : T.PLAN12;
      s.say(note || tip, note ? 'face-surprised' : a.tip === 'done' ? 'face-happy' : 'face-talk');
      s.acts(h('div', { class: 'two' }, undo.length ? h('button', { class: 'undo', type: 'button', onclick: () => { Object.assign(g, JSON.parse(undo.pop())); changed(); main(); } }, 'Undo') : before ? null : s.back(), finishButton()));
      if (!note && hints && a.id) board.demo(a.id, a.to);
      board.select(!note && hints && a.id && !a.to ? a.id : null);
    }
    /** Says what will happen before it is tapped: how many stones, and whether everyone will eat. */
    function finishButton() {
      const r = R.forecast(g), who = r.hungry[0], text = who ? `${nameOf(who)} needs ${R.short(g.towns[who])} more grain` : `${r.stones ? `+${many(r.stones, 'stone')}` : 'No stones'}. Everyone eats`;
      return button([`Finish year ${g.year}`, h('small', { class: who ? 'lack' : '' }, text)], finish, { class: 'big finish' });
    }
    async function finish() {
      if (finished || !s.alive()) return;
      const hungry = R.ids(g).filter(id => R.short(g.towns[id]));
      hush();
      if (hungry.length) {
        board.open(false);
        s.say(fill(T.HUNGRY, { towns: list(hungry.map(nameOf)) }), 'face-surprised');
        if (!await new Promise(r => s.acts(h('div', { class: 'cards n2' }, button('Go back and help', () => r(false), { 'data-id': 'help' }), h('button', { class: 'plain', type: 'button', 'data-id': 'anyway', onclick: () => r(true) }, 'Finish anyway'))))) return main();
        if (!s.alive()) return;
      }
      leave();
    }
    const leave = why => { finished = true; help.hidden = goal.hidden = true; board.open(false); s.acts(); done({ g: JSON.stringify(g), why }); };
    const open = card => { board.stopDemo(); s.card({ face: 'face-happy', onClose: () => main(), ...card }); };

    on.help = () => {
      if (finished) return;
      sending = null; hush(); board.select(null);
      open({ title: 'How to play', words: T.HOWTO.say, body: [h('ul', { class: 'sums howto' }, T.HOWTO.rows.map(([i, w]) => h('li', {}, pic(i), h('span', {}, rich(s.t(w), { spell: 'never' }))))), button('Play a practice year', () => { hush(); leave('practice'); })] });
    };
    on.goal = () => {
      if (finished || lesson) return;
      sending = null; hush(); board.select(null);
      const all = R.goals(g), next = all.find(([, n, of]) => n < of)?.[0], need = R.pace(g);
      open({ title: 'Your goals', words: T.GOALS_SAY, body: [h('ul', { class: 'sums goals' }, all.map(([id, n, of]) => h('li', { class: n >= of ? 'got' : id === next ? 'next' : '' }, pic(T.GOALS[id][0]), h('span', {}, rich(s.t(T.GOALS[id][2]), { spell: 'never' })), n >= of ? h('b', { role: 'img', 'aria-label': 'Done' }, icon('tick')) : h('b', {}, of > 1 ? `${n} of ${of}` : '')))),
        s.level > 6 ? h('p', { class: 'left' }, `To finish in time: about ${many(need, 'stone')} a year.`) : null].filter(Boolean) });
    };
    on.animal = key => { if (!lesson && !finished) openWord(pageOf(key)); };
    on.noBoat = () => main({ 6: 'All your boats are busy this year!', 8: 'Every boat has sailed this year. They will be back next year.' });
    on.pyramid = () => {
      if (lesson) return main();
      sending = null;
      const m = g.towns.memphis, fed = R.fedBuilders(g);
      board.select(null);
      open({ title: 'The pyramid', words: fed ? { 6: `${many(fed, 'builder')} will work this year.`, 8: `${many(fed, 'builder')} with bread and beer will add ${Math.max(0, fed - g.busy)} or more stones this year.` } : { 6: 'No builders yet. Tap Memphis!', 8: 'Nobody can build yet. Builders live in Memphis, and need bread and beer.' },
        body: [h('ul', { class: 'sums' }, h('li', {}, pic('stone'), h('span', {}, 'Stones'), h('b', {}, `${g.blocks} of ${g.need}`)), h('li', {}, pic('granite'), h('span', {}, 'Granite in Memphis for the king’s room'), h('b', {}, `${Math.min(m.granite, R.RULES.granite)} of ${R.RULES.granite}`))), button('See it at its real size', () => { hush(); showPyramid(s, T.SIZE); })] });
    };
    /** Sends the waiting boat, if there is one, to the place that was just tapped. */
    const sent = id => { const from = sending; sending = null; if (!from) return false; if (from === id) main(); else on.sail(from, id); return true; };
    const pickPlace = from => {
      sending = from; board.select(from);
      s.say({ 6: 'Where should the boat go? Tap a town!', 8: `Where should the boat from ${nameOf(from)} go? Tap a town or an empty place.` }, 'face-talk');
      s.acts(button('Never mind', () => main()));
    };
    on.town = id => {
      if (lesson && (id !== 'memphis' || !(now().town || now().do === 'tap'))) return main();
      did('tap');
      if (sent(id)) return;
      board.select(id);
      if (id === 'elephantine') meet('quarry');
      const note = lesson ? now().say : T.PLACE_NOTES[id];
      open({ title: nameOf(id), words: note, body: townBody(id) });
    };
    /** Everything a town can do. It is drawn again after each tap, without moving the card. */
    function townBody(id) {
      const box = h('div', { class: 'town' });
      const act = (fn, what) => { snap(); if (fn() === false) undo.pop(); did(what); changed(); show(); if (lesson) s.react(now().say, 'face-happy'); };
      const show = () => {
        const t = g.towns[id], city = id === 'memphis', most = R.maxWorkers(g, id), job = city ? 'Builders' : 'Stonecutters', room = Math.min(t.bakery, t.brewery) * R.RULES.feeds;
        const step = (d, label) => h('button', { class: 'step' + (d > 0 ? mark('worker') : ''), type: 'button', 'aria-label': label, disabled: t.workers + d < 0 || t.workers + d > most || !may(d > 0 ? 'worker' : ''), onclick: () => act(() => { t.workers += d; }, 'worker') }, d > 0 ? '+' : '−');
        const make = (what, label, does) => {
          const no = R.canBuild(g, id, what), have = what === 'boat' ? 0 : t[what];
          return h('button', { class: 'make' + mark(what), type: 'button', 'data-make': what, disabled: !!no || !may(what), onclick: () => act(() => R.build(g, id, what), what) }, pic({ store: 'pit', canal: 'ditch' }[what] || what), h('span', {}, h('b', {}, label + (have ? ` (${have})` : '')), h('small', {}, no === 'full' ? 'You have it' : does), no === 'full' ? null : h('small', { class: 'cost' + (no ? ' lack' : '') }, `Costs ${R.RULES.cost[what]} grain`)));
        };
        box.replaceChildren(...[
          townScene(id, t),
          h('p', { class: 'left' }, `${many(t.people, 'person', 'people')}. ${t.grain} grain. They eat ${t.people} a year.` + (t.granite ? ` Granite: ${t.granite}.` : '')),
          R.hasWork(id) ? h('div', { class: 'job' }, h('div', {}, icon('farmer'), h('b', {}, R.farmers(t)), h('small', {}, 'Farmers')), step(-1, `One of the ${job.toLowerCase()} becomes a farmer`), step(1, `One farmer joins the ${job.toLowerCase()}`), h('div', {}, pic('builder'), h('b', { class: 'num' }, t.workers), h('small', {}, job))) : null,
          city ? h('p', { class: 'left fed' + (t.workers > room ? ' lack' : '') }, pic('bread'), pic('beer'), t.workers > room ? `Bread and beer for only ${room} builders!` : `Bread and beer for ${room} builders`) : null,
          h('div', { class: 'makes' }, make('bakery', 'Bakery', city ? 'Bread for 4 builders' : 'With a brewery, the town grows faster'), make('brewery', 'Brewery', city ? 'Beer for 4 builders' : 'With a bakery, the town grows faster'), make('store', 'Store room', `Keeps ${R.RULES.storeKeeps} grain, not ${R.RULES.keeps}`), make('canal', 'Canal', 'More grain in a low flood'), make('boat', 'Boat', 'One more trip a year')),
          h('div', { class: 'two' }, h('button', { class: 'undo send', type: 'button', disabled: !R.boatsLeft(g) || !!lesson, onclick: () => { hush(); pickPlace(id); } }, 'Send a boat'), button('Done', () => { hush(); did('close'); main(); }, { class: 'big' + mark('close'), disabled: !may('close') })),
        ].filter(Boolean));
        if (lesson) requestAnimationFrame(() => box.querySelector('.point')?.scrollIntoView({ block: 'center' }));
      };
      show();
      return [box];
    }
    on.site = id => {
      if (lesson) return main();
      if (sent(id)) return;
      const from = R.ids(g).filter(x => R.canFound(g, x)).sort((a, b) => g.towns[b].people - g.towns[a].people)[0], ok = from && R.boatsLeft(g);
      board.select(id);
      open({ title: nameOf(id), words: T.PLACE_NOTES[id], body: [h('p', { class: 'gift' }, icon('plus'), h('span', {}, rich(`${T.PLACE_NOTES[id].gift}. A new town takes a boat, 2 people and 4 grain.`))), ok ? button(`Send families from ${nameOf(from)}`, () => go(from, id, 'found')) : h('p', { class: 'left' }, R.boatsLeft(g) ? 'No town can spare 2 people and 4 grain yet.' : 'All your boats are busy this year.')] });
    };
    on.sail = (from, to) => {
      if (lesson && !(now().do === 'drag' && from === now().from && to === now().to)) return main();
      did('drag');
      if (!R.boatsLeft(g)) return on.noBoat();
      if (!g.towns[to]) return R.canFound(g, from) ? go(from, to, 'found') : main({ 6: 'A new town needs 2 people and 4 grain.', 8: `A new town takes 2 people and 4 grain. ${nameOf(from)} cannot spare that yet.` });
      board.select(to);
      const kinds = [['grain', 'basket', n => `${n} grain`], ['people', 'family', n => many(n, 'person', 'people')], ['granite', 'granite', n => `${n} granite`]].filter(([k]) => k !== 'granite' || g.towns[from].granite);
      open({ title: `${nameOf(from)} to ${nameOf(to)}`, words: lesson ? now().say : { 6: 'What goes on the boat?', 8: 'What should this boat carry?' },
        body: [h('div', { class: 'cards n' + kinds.length }, kinds.map(([what, i, say]) => { const n = R.cargo(g, from, to, what); return h('button', { class: 'card' + mark(what), type: 'button', 'data-id': what, disabled: !n || !may(what), onclick: () => { did(what); go(from, to, what); } }, pic(i), h('span', {}, h('b', {}, n ? say(n) : { grain: 'No grain', people: 'Nobody can go' }[what] || 'None'), h('small', {}, `${nameOf(from)} has ${g.towns[from][what]}`))); }))] });
    };
    /** The first boat each way asks about the sail. Then it sails along the river. */
    async function go(from, to, what) {
      if (!s.alive()) return;
      hush(); board.open(false);
      const way = R.goesNorth(from, to) ? 'north' : 'south', good = way === 'north' ? 'down' : 'up';
      if (!g.knows?.[way]) {
        const off = [];
        s.say(T.SAIL.ask[way], 'face-talk');
        for (let got; (got = await s.pick([{ id: 'up', label: 'Sail up', icon: pic('boat') }, { id: 'down', label: 'Sail down', icon: pic('rowing') }], { off })) !== good;) { off.push(got); s.say(T.SAIL.no[way], 'face-surprised'); }
        g.knows = { ...g.knows, [way]: true };
        s.say(T.SAIL.yes[way], 'face-happy');
        await s.next('Set off!');
      }
      snap(); board.select(null);
      s.say({ 6: 'Off it goes!', 8: `The boat sails ${way} to ${nameOf(to)}.` }, 'face-happy');
      const trip = board.sail(from, to, what === 'found' ? 'people' : what, s.wait);
      const n = what === 'found' ? R.found(g, from, to) : R.sail(g, from, to, what);
      s.save();
      await trip; paint();
      board.float({ [to]: what === 'found' ? 'New town!' : `+${n}` });
      main(what === 'found' ? { 6: `Hooray! ${nameOf(to)} is a new town!`, 8: `${nameOf(to)} is founded! Now it needs time, and maybe some help, to grow.` } : null);
    }
    main();
  });
}

// --- The ending -----------------------------------------------------------------------------------------------------
async function ending(s) {
  const g = s.g, e = T.ENDINGS[g.ending ??= R.endingOf(g)], years = Math.min(g.year - 1, R.RULES.years);
  g.took = years; s.save();
  s.show(h('div', { class: 'finale' }, h('p', {}, R.done(g) ? `You finished in ${years} years` : 'After 20 years'), h('h1', {}, rich(e.name, { spell: 'never' })), pyramidPicture(Math.min(1, g.blocks / g.need), R.done(g) ? 'happy' : g.ending === 'towns' ? 'idle' : 'worried'),
    h('div', { class: 'stats' }, h('span', {}, pic('family'), h('b', {}, R.people(g)), ' people'), h('span', {}, icon('hut'), h('b', {}, R.ids(g).length), ' towns'), h('span', {}, icon('star'), h('b', {}, g.stars)))));
  await s.tell(e.say, 'face-happy');
}

// --- Your Egypt beside real Egypt, with a "what if" worked out from this very game -----------------------------------------
export function compare(g) {
  const fresh = R.ids(g).filter(id => R.NEW_SITES.includes(id)).map(nameOf), lows = g.floods.slice(0, g.took).filter(f => f === 'low').length, S = g.sum;
  return [
    { pic: 'pyramid', title: 'The pyramid', mine: R.done(g) ? `You finished your pyramid in ${g.took} years.` : `After 20 years, your pyramid was ${Math.floor(g.blocks / g.need * 100)}% built.`, real: 'The real one has about 2.3 million blocks. An old story says it took 20 years, and some experts today think about 26.', facts: ['pyramid', 'twenty'] },
    { pic: 'bread', title: 'Bread and beer', mine: `You had ${many(g.towns.memphis.bakery, 'bakery', 'bakeries')} and ${many(g.towns.memphis.brewery, 'brewery', 'breweries')} in Memphis. ${g.hungry ? `People went hungry in ${many(g.hungry, 'year')}.` : 'Nobody went hungry.'}`, real: 'Real builders got bread and beer as pay. Diggers found their bakeries, and heaps of broken bread pots.', facts: ['bread'] },
    { pic: 'builder', title: 'The builders', mine: `${many(g.towns.memphis.workers, 'builder')} worked for you at the end.`, real: 'Real builders were mostly ordinary people from villages all over Egypt. They had to come and work for the king for a while. They were fed and cared for, but the work was very hard.', facts: ['duty', 'workers', 'doctor'] },
    g.crew && { pic: 'stonecutter', title: 'The arts', mine: `Your crew, the ${g.crew.name}, painted its own mark on a block.`, real: 'Real crews left their names on the stones in red paint, in places nobody was meant to see. One was called “Friends of Khufu”.', facts: ['gangs', 'crewmarks'] },
    { pic: 'boat', title: 'The boats', mine: `Your boats made ${many(S.shipped, 'trip')} along the river.`, real: 'Granite came by boat from Aswan, more than 900 kilometers away. A boat captain’s diary about carrying stone for this pyramid still exists.', facts: ['granite', 'merer', 'sails'] },
    { pic: 'hut', title: 'The towns', mine: fresh.length ? `You started ${many(fresh.length, 'new town')}: ${list(fresh)}.` : 'You kept to your first three towns.', real: 'These places were real towns, though some may have started earlier or later than in your game. The king also built a whole town just for the builders.', facts: ['newtowns', 'memphis', 'abydos', 'bubastis', 'hermopolis', 'coptos', 'edfu'] },
    { pic: 'ditch', title: 'What if you had more canals?', mine: S.low ? `You had ${many(lows, 'low flood')}. Canals in every town would have saved ${S.low} grain.` : 'Your canals did their job. No grain was lost to low floods.', real: 'Low floods could bring hunger in real Egypt too, so people dug ditches to lead water to their fields.', facts: ['badfloods', 'ditch'] },
    { pic: 'pit', title: 'What if you had more store rooms?', mine: S.spoiled ? `${S.spoiled} grain spoiled because there was no room to keep it.` : 'None of your grain spoiled. Well planned!', real: 'Grain was like money in Egypt, so a grain store was a bank as well.', facts: ['graincoin', 'edfu'] },
  ].filter(Boolean);
}
async function timelines(s) {
  await bigPicture(s, 'station');
  await flipCards(s, compare(s.g), pic, T.TIMELINES);
  s.say(T.WHATIF.ask);
  s.g.whatif = await s.pick(T.WHATIF.options.map(([label, i]) => ({ id: label, label, icon: pic(i) }))); s.save();
}

// --- The journal ---------------------------------------------------------------------------------------------------------
async function journal(s) {
  const g = s.g, p = s.p, draft = g.drafts;
  if (!g.written) {
    const keep = (k, v) => { draft[k] = v; s.save(); };
    const chips = (key, options, make, label) => { const box = h('div', { class: 'chips ' + key, role: 'group', 'aria-label': label }, options.map(x => h('button', { type: 'button', 'aria-pressed': String(draft[key] === x), 'aria-label': x, onclick: e => { keep(key, x); for (const b of box.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, make(x)))); return box; };
    const field = (key, label, rows) => { const el = h('textarea', { id: 'j-' + key, rows, maxlength: 1200, oninput: e => keep(key, e.target.value) }); el.value = draft[key] || ''; return [h('label', { for: 'j-' + key }, label), el]; };
    s.show(h('div', { class: 'page' }, h('h2', {}, `${p.name}’s journal`), h('h3', {}, T.NAME), g.crew && h('div', { class: 'mypot' }, potPicture({ shape: 'block', marks: g.crew.marks }, { label: 'My crew’s mark' }), h('b', {}, g.crew.name)), chips('picture', T.JOURNAL.pictures, x => icon(x), 'Pick a picture'),
      p.level === 6 ? [h('p', { class: 'ask' }, 'My Egypt was…'), chips('word', T.JOURNAL.words, x => x, 'Pick a word')] : p.level === 12 ? field('text', 'My paragraph: what was my hardest choice, and what would I change?', 8) : [field('changed', 'My hardest choice was…', 2), field('why', 'Next time I would…', 2)]));
    await s.tell(T.JOURNAL.intro, 'face-talk', 'Put it in my journal');
    const { word, ...rest } = draft, me = player(p.id);
    me.journal = [{ chapter: T.NAME, date: new Date().toLocaleDateString(), ...rest, crew: g.crew, ...(word ? { changed: `My Egypt was ${word}.` } : {}), line: `Ending: ${T.ENDINGS[g.ending].name}. ${R.done(g) ? `Pyramid finished in ${many(g.took, 'year')}` : `Pyramid ${Math.floor(g.blocks / g.need * 100)}% built`}. ${R.people(g)} people in ${many(R.ids(g).length, 'town')}. ${many(g.stars, 'star')}. What if I had ${g.whatif.toLowerCase()}?` }, ...(me.journal || [])];
    savePlayer(me); g.written = true; s.save();
  }
}
async function end(s) {
  s.show(h('div', { class: 'passing' }, h('div', { class: 'crowd' }, picture('farmer_man', 'cheer', 'person'), person(s.p.who, { face: 'face-happy', label: s.p.name }), picture('scribe', 'write', 'person')), h('h1', {}, T.ENDINGS[s.g.ending].name)));
  await s.tell(T.END, 'face-happy', 'Close the book');
}

/** `teaches` says where each subject comes up, and `npm test` checks that none is missing. Years follow g.year and not the step, so
 * a game saved before the crew's step was added still plays on. Science is the damp sand test in year 4. */
export const STEPS = [{ run: intro }, { run: year, teaches: ['geography'] }, { run: crew, teaches: ['arts', 'history'] },
  ...Array.from({ length: R.RULES.years - 1 }, (_, i) => ({ run: year, teaches: i === 2 ? ['science', 'geography'] : ['geography'] })), { run: ending }, { run: timelines, teaches: ['history'] }, { run: journal, keep: true }, { run: end, keep: true }];
