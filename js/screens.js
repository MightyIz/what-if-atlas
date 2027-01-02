/* The What If Atlas: the screens outside a chapter: title, who's playing, new player, journal.
 * TAG: SCREENS */
import { h, $ } from './core/dom.js';
import { icon } from './art/icons.js';
import { person, AVATARS } from './art/people.js';
import { endingPicture } from './art/endings.js';
import { potPicture } from './art/potpaint.js';
import { songButton } from './art/music.js';
import { ENDINGS } from './data/nile1.js';
import { ENDINGS as ENDINGS2 } from './data/lands2.js';
import { landsEnding, palettePicture } from './art/lands2.js';
import { picture } from './art/studio.js';
import { progress, rich } from './core/words.js';
import { collection } from './core/pops.js';
import * as store from './core/store.js';

const put = (cls, ...els) => { $('app').className = cls; $('app').replaceChildren(...els.flat().filter(Boolean)); scrollTo(0, 0); };
const big = (text, onclick, attrs = {}) => h('button', { class: 'big', type: 'button', onclick, ...attrs }, text);
const plain = (text, onclick) => h('button', { class: 'plain', type: 'button', onclick }, text);

/** The pages of the book that can be played, in order. js/main.js starts them. */
const PAGES = [
  { id: 'nile1', icon: 'hut', name: 'The River', about: 'Chapter 1. Start a village by the Nile.' },
  { id: 'lands2', icon: 'crowns', name: 'The Two Lands', about: 'Chapter 2. Sail the Nile, and win four towns for the king.' },
  { id: 'nile20', icon: 'pyramid', name: '20 Years on the Nile', about: 'Run Egypt and build the Great Pyramid.', solo: true },
];
/** The endings to collect in each chapter. `key` is where a player's found ones are saved. */
const SHELVES = [{ name: 'The River', all: ENDINGS, key: 'endings', draw: endingPicture }, { name: 'The Two Lands', all: ENDINGS2, key: 'endings2', draw: landsEnding }];
const found = p => SHELVES.reduce((n, b) => n + (p[b.key]?.length || 0), 0), TOTAL = SHELVES.reduce((n, b) => n + Object.keys(b.all).length, 0);

export function title({ onOpen }) {
  put('title', h('div', { class: 'cover' },
    h('img', { class: 'backdrop', src: 'assets/map/egypt.svg', alt: '' }),
    h('div', { class: 'plate' }, h('h1', {}, 'The What If Atlas'), h('p', {}, 'Change history. Then find out what really happened.'), big('Open the book', onOpen)),
    h('div', { class: 'keeper' }, person('sage', { face: 'face-happy', label: 'The Wise Old Sage' }))));
}

export function who({ onPlay, onNew, onJournal, onWords, onHands }) {
  const all = store.players(), chosen = [];
  const go = h('div', { class: 'go' });
  const update = () => {
    for (const b of grid.querySelectorAll('[data-player]')) b.setAttribute('aria-pressed', String(chosen.includes(b.dataset.player)));
    if (!chosen.length) return go.replaceChildren(h('p', {}, all.length ? 'Tap your character. Tap more than one to play together.' : 'Add a player to begin.'));
    go.replaceChildren(h('div', { class: 'pages' }, PAGES.map(page => {
      const saved = store.game(chosen, page.id), busy = saved && saved.step > 0, alone = page.solo && chosen.length > 1;
      return h('section', { 'data-page': page.id }, icon(page.icon), h('div', {}, h('h2', {}, page.name), h('p', {}, alone ? 'For one player. Pick just one character.' : page.about)),
        big(busy ? 'Keep playing' : chosen.length > 1 && !alone ? 'Play together' : 'Play', () => onPlay([...chosen], false, page.id), { disabled: alone }),
        busy && !alone ? plain('Start over', e => { if (e.target.dataset.sure) onPlay([...chosen], true, page.id); else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to erase this game'; } }) : null);
    })),
      ...(chosen.length === 1 ? [plain('My journal' + (found(store.player(chosen[0])) ? ` (${found(store.player(chosen[0]))} of ${TOTAL} endings)` : ''), () => onJournal(chosen[0])), plain(`My encyclopedia (${progress(chosen[0])} pages)`, () => onWords(chosen[0]))] : []));
  };
  const grid = h('div', { class: 'people' }, all.map(p => h('button', { type: 'button', 'data-player': p.id, onclick: () => {
    const i = chosen.indexOf(p.id);
    if (i >= 0) chosen.splice(i, 1); else if (chosen.length < 4) chosen.push(p.id);
    update();
  } }, person(p.who, { bust: true }), h('b', {}, p.name), h('small', {}, `Level ${p.level}`))),
    h('button', { type: 'button', class: 'add', onclick: onNew }, h('i', {}, '+'), h('b', {}, 'New player')));
  update();
  // The Hands On folder is open to everyone, with or without a player
  const hands = h('button', { class: 'handsbtn', type: 'button', onclick: () => onHands(chosen.length === 1 ? store.player(chosen[0]).level : undefined) }, picture('hands_on_folder', null, 'icon', true), h('span', {}, h('b', {}, 'Hands On'), h('small', {}, 'Experiments to try at home')));
  put('leaf who', h('h1', {}, 'Who’s playing?'), grid, go, hands, store.canSave ? null : h('p', { class: 'small' }, 'This browser is not letting the game save, so progress will be lost when you close it.'));
}

const LEVELS = [[6, 'Picture questions, read aloud'], [8, 'Simple facts and hints'], [10, 'Ask why things happen'], [12, 'Harder choices, no hints']];
export function newPlayer({ onDone, onBack }) {
  let who = AVATARS[0], level = 6, read = true;
  const name = h('input', { id: 'pname', maxlength: 14, autocomplete: 'off', placeholder: 'A nickname is fine' });
  const reading = h('button', { type: 'button', class: 'toggle', role: 'switch', 'aria-checked': 'true', onclick: () => { read = !read; paint(); } }, icon('speaker'), h('span', {}, 'Read to me'), h('i', {}));
  const faces = h('div', { class: 'faces', role: 'group', 'aria-label': 'Character' }, AVATARS.map((a, i) => h('button', { type: 'button', 'data-who': a, 'aria-label': `Character ${i + 1}`, onclick: () => { who = a; paint(); } }, person(a, { bust: true }))));
  const levels = h('div', { class: 'levels', role: 'group', 'aria-label': 'Level' }, LEVELS.map(([n, note]) => h('button', { type: 'button', 'data-level': n, onclick: () => { level = n; read = n === 6; paint(); } }, h('b', {}, `Age ${n}`), h('small', {}, note))));
  const paint = () => {
    for (const b of faces.children) b.setAttribute('aria-pressed', String(b.dataset.who === who));
    for (const b of levels.children) b.setAttribute('aria-pressed', String(+b.dataset.level === level));
    reading.setAttribute('aria-checked', String(read));
  };
  paint();
  put('leaf new', h('h1', {}, 'New player'), h('h2', {}, 'Pick your character'), faces, h('label', { for: 'pname' }, 'Name'), name, h('h2', {}, 'Pick a level'), levels, reading,
    h('div', { class: 'go' }, big('Join the game', () => {
      const n = name.value.trim() || `Player ${store.players().length + 1}`;
      store.savePlayer({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: n, who, level, read, journal: [] });
      onDone();
    }), plain('Back', onBack)), h('p', { class: 'small' }, 'Names and journals stay on this device.'));
}

/** Every ending of one chapter: the ones this player has found, and a clue for each of the others. */
const endings = (p, { name, all, key, draw }) => h('section', { class: 'page endings' }, h('h2', {}, 'Endings to find'), h('small', {}, `The Nile: ${name}. Found: ${p[key]?.length || 0} of ${Object.keys(all).length}`),
  h('div', { class: 'shelf' }, Object.keys(all).sort((a, b) => !!p[key]?.includes(b) - !!p[key]?.includes(a)).map(id => {
    const e = all[id], got = !!p[key]?.includes(id);
    return h('article', { 'data-ending': id, class: got ? 'got' : '' }, draw(id, { found: got }), h('h3', {}, got ? e.name : 'Not found yet'), h('p', {}, rich(got ? 'Real Egypt: ' + e.real : e.clue)));
  })));

export function journal(id, { onBack }) {
  const p = store.player(id), pages = p.journal || [];
  put('leaf book', h('h1', {}, `${p.name}’s journal`), SHELVES.map(b => endings(p, b)),
    pages.length ? pages.map(e => h('article', { class: 'page' }, h('h2', {}, e.chapter), h('small', {}, e.date), e.crew && h('div', { class: 'mypot' }, potPicture({ shape: 'block', marks: e.crew.marks }, { label: 'My crew’s mark' }), h('b', {}, e.crew.name)), e.stone && h('div', { class: 'mypot' }, palettePicture(e.stone, { label: 'My palette' })), (e.pot || e.song) && h('div', { class: 'mypot' }, e.pot && potPicture(e.pot, { label: 'My pot' }), e.song && songButton(e.song)), e.picture && icon(e.picture, e.picture),
      e.word && h('p', {}, `My village was ${e.word}.`), e.changed && h('p', {}, e.changed), e.why && h('p', {}, e.why), e.text && h('p', {}, e.text),
      h('small', {}, e.line || `${ENDINGS[e.ending] ? `Ending: ${ENDINGS[e.ending].name}. ` : ''}We ${e.idea}. ${e.families} ${e.families === 1 ? 'family' : 'families'}, ${e.stars} ${e.stars === 1 ? 'star' : 'stars'}.`))) : h('p', {}, 'No pages yet. Finish a chapter to write your first one.'),
    collection(p),
    h('div', { class: 'go' }, big('Back', onBack), plain('Remove this player', e => {
      if (e.target.dataset.sure) { store.removePlayer(id); onBack(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to erase this player and journal'; }
    })));
}
