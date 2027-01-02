/* The What If Atlas: hard words, how to say them, and the encyclopedia.
 * TAG: CORE-WORDS
 * The words and pages live in js/data/words.js. rich() turns text into words that can be tapped. The first time a
 * word comes up, how to say it is written beside it. A word that has come up is "found", and its page is in the book. */
import { h, $ } from './dom.js';
import { icon } from '../art/icons.js';
import { picture, isStudio } from '../art/studio.js';
import { player, savePlayer } from './store.js';
import { hush, isReading, speak } from './voice.js';
import { PARTS, WORDS, split } from '../data/words.js';
import { BCE, CE, SUM, WHEN } from '../data/dates.js';
import { findDates, tellDate, timeline } from './dates.js';

const ALL = Object.keys(WORDS);
let readers = [], me = null, spelled = new Set(), timer;

/** Who is playing: every player finds the words that come up, and `turn` is the one whose level the pages use. */
export function setReaders(ids, turn = ids[0]) {
  if (turn !== me) spelled = new Set();
  readers = ids; me = turn; paint();
}
const found = () => player(me)?.words || {};
/** "12 of 60", for the button on the player screen. */
export const progress = id => `${ALL.filter(w => w in (player(id)?.words || {})).length} of ${ALL.length}`;

/** Adds words to the book of everyone playing. In a player's `words`, 0 is new and 1 has been opened. */
export function meet(...ids) {
  let fresh = null;
  for (const r of readers) {
    const p = player(r), add = p ? ids.filter(id => !(id in (p.words || {}))) : [];
    if (!add.length) continue;
    savePlayer({ ...p, words: { ...p.words, ...Object.fromEntries(add.map(id => [id, 0])) } });
    if (r === me) fresh = add.find(id => WORDS[id].part === 'things') || add[0];
  }
  if (fresh) paint(fresh);
}

/** Text with tappable words, as a list for h(). `spell` writes how to say a word: 'new' the first time, 'end' always, after the whole text (for titles), or 'never'.
 * Words between stars, such as "A *weak* flood", are bold. speak() leaves the stars out.
 * `tap: false` is for text inside a button. Dates can be tapped too. */
export function rich(text, { tap = true, spell = 'new' } = {}) {
  if (text.includes('*')) return text.split('*').flatMap((t, i) => !t ? [] : i % 2 ? h('b', {}, rich(t, { tap, spell })) : rich(t, { tap, spell }));
  const parts = split(text), ids = new Set(parts.filter(p => p.id).map(p => p.id));
  if (ids.size) meet(...ids);
  const out = parts.flatMap(p => {
    const w = WORDS[p.id];
    if (!w || w.plain) return tap ? withDates(p.text) : p.text;
    const tell = p.say && spell === 'new' && !spelled.has(p.id);
    if (tell) spelled.add(p.id);
    return [tap ? h('button', { class: 'w', type: 'button', 'data-word': p.id, onclick: () => openWord(p.id) }, p.text) : p.text, tell ? [' ', h('i', { class: 'say' }, `(${p.say})`)] : null].flat();
  });
  const last = spell === 'end' && parts.filter(p => p.say && !WORDS[p.id].plain);
  if (last?.length) { last.forEach(p => spelled.add(p.id)); out.push(' ', h('i', { class: 'say' }, `(${last.map(p => p.say).join(', ')})`)); }
  return out;
}

/** Plain text with its dates as buttons that open the timeline. */
function withDates(text) {
  const out = []; let at = 0;
  for (const d of findDates(text)) {
    out.push(text.slice(at, d.at), h('button', { class: 'w', type: 'button', 'data-date': d.from, onclick: () => openDate(d) }, d.text));
    at = d.at + d.text.length;
  }
  return [...out, text.slice(at)].filter(Boolean);
}

/** The sign at the top of a map: the year in the story, and under it the player's turn, such as "Year 1 of 3". A tap opens the timeline.
 * `place` is a key of WHEN in js/data/dates.js. */
export function yearSign(place, turn) {
  const d = findDates(WHEN[place])[0], { name } = tellDate(d), [how, ...rest] = name.split(' ');      // "About" over "5000 BCE" keeps it narrow
  return h('button', { class: 'when year', type: 'button', 'data-date': d.from, 'aria-label': `${turn ? turn + '. ' : ''}The year is ${name.toLowerCase().replace('bce', 'BCE')}. How long ago is that?`, onclick: () => openDate(d) }, h('span', {}, turn || how), h('b', {}, turn ? name : rest.join(' ')));
}

// --- The button in the top bar. It shows the newest find for a few seconds, and a tap then opens that page ---------------
let newest = null;
function paint(fresh) {
  const b = $('wordbook'), n = Object.values(found()).filter(x => !x).length;
  if (fresh) { newest = fresh; clearTimeout(timer); timer = setTimeout(() => { newest = null; paint(); }, 6000); }
  b.replaceChildren(newest ? art(newest) : icon('book'), n ? h('b', {}, n) : '');
  b.classList.toggle('fresh', !!newest);
  b.setAttribute('aria-label', newest ? `New in your encyclopedia: ${WORDS[newest].word}` : `Encyclopedia. ${n} new`);
}
const art = id => { const a = WORDS[id].art?.[0]; return a ? isStudio(a) ? picture(a, null, 'icon', true) : icon(a) : h('span', { class: 'letter icon', 'aria-hidden': 'true' }, WORDS[id].word[0].toUpperCase()); };
const title = id => WORDS[id].word[0].toUpperCase() + WORDS[id].word.slice(1);

// --- The book ------------------------------------------------------------------------------------------------------------
const close = () => $('words').close();
const top = (...left) => h('div', { class: 'wtop' }, left, h('button', { class: 'shut', type: 'button', 'aria-label': 'Close the encyclopedia', onclick: close }, '✕'));
function put(...els) {
  const d = $('words');
  hush(); d.replaceChildren(...els.flat(Infinity).filter(Boolean));
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}

/** One page: a picture, how to say it, and what it is. */
export function openWord(id) {
  const w = WORDS[id], p = player(me), what = w.what[(p?.level ?? 8) >= 8 && w.what[8] ? 8 : 6];
  meet(id);
  if (p) { const now = player(me); savePlayer({ ...now, words: { ...now.words, [id]: 1 } }); }
  if (newest === id) newest = null;
  paint();
  const all = `${w.word}. ${what}`;
  put(top(h('button', { class: 'plain', type: 'button', onclick: openBook }, 'All pages')), h('div', { class: 'entry', 'data-entry': id },
    h('div', { class: 'wpic' }, art(id)), h('h1', {}, title(id)),
    w.say && h('button', { class: 'sayit', type: 'button', onclick: () => speak(w.word) }, icon('speaker'), h('span', {}, h('small', {}, 'Say it: '), w.say)),
    h('p', { class: 'what' }, rich(what)),
    w.old && h('p', { class: 'small' }, 'This is an ancient Egyptian word. Experts say it this way today, but nobody knows exactly how it sounded.'),
    h('button', { class: 'big', type: 'button', onclick: () => speak(all) }, 'Read it to me')));
  if (isReading()) speak(all);
}

/** A date on a timeline: how many years ago it was, and what BCE means. From a page of the encyclopedia, Back returns to it. */
export function openDate(d) {
  const from = $('words').open && $('words').querySelector('[data-entry]')?.dataset.entry, level = player(me)?.level ?? 8, t = tellDate(d);
  const by = words => words[Math.max(...Object.keys(words).map(Number).filter(n => n <= level))], means = by(d.from < 0 ? BCE : CE);
  const lives = t.lives > 0 && `Picture people who each live to be 80. It takes about ${t.lives} of those lives, one after another, to reach back that far!`;
  const all = [t.name, t.past, lives, means].filter(Boolean).join('. ').replaceAll('!.', '!');
  put(top(from && h('button', { class: 'plain', type: 'button', onclick: () => openWord(from) }, '‹ Back')), h('div', { class: 'entry date' },
    h('h1', {}, t.past), h('p', { class: 'dname' }, t.name), timeline(d),
    lives && h('p', { class: 'what' }, lives), h('p', { class: 'what' }, means),
    level >= 10 && t.sum && h('p', { class: 'what' }, SUM, h('b', { class: 'dsum' }, t.sum)),
    h('button', { class: 'big', type: 'button', onclick: () => speak(all) }, 'Read it to me')));
  if (isReading()) speak(all);
}

/** Every page: the ones found, and a question mark for each of the others. */
export function openBook() {
  const got = found();
  put(top(h('h1', {}, 'Encyclopedia')), h('p', {}, `You have found ${ALL.filter(id => id in got).length} of ${ALL.length} pages. Play to find more!`),
    Object.entries(PARTS).map(([part, name]) => [h('h2', {}, name), h('div', { class: 'wlist' }, ALL.filter(id => WORDS[id].part === part).sort((a, b) => (b in got) - (a in got) || title(a).localeCompare(title(b))).map(id => id in got
      ? h('button', { type: 'button', 'data-open': id, class: got[id] ? '' : 'fresh', onclick: () => openWord(id) }, art(id), h('span', {}, h('b', {}, title(id)), WORDS[id].say && h('small', {}, WORDS[id].say)))
      : h('div', { class: 'lost', role: 'img', 'aria-label': 'Not found yet' }, '?')))]));
}

/** Starts the button, and lets a tap on a picture open its page. Pictures inside buttons and on a map in use keep their own job. */
export function startWords() {
  $('wordbook').onclick = () => newest ? openWord(newest) : openBook();
  $('words').addEventListener('close', hush);
  $('words').addEventListener('click', e => { if (e.target === $('words')) close(); });
  document.addEventListener('click', e => {
    if (!me || e.target.closest('button, a, summary, dialog, input, textarea, label, .open, .picking, .sharing')) return;
    const hit = e.target.closest('.sums li, .stats span')?.querySelector('[data-item]') || document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('[data-item]')).find(Boolean);
    if (hit) openWord(hit.dataset.item);
  });
}
