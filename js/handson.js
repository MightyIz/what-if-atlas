/* The What If Atlas: the Hands On folder, with every project to try at home.
 * TAG: HANDSON
 * Opened from "Who's playing?". It needs no player and no stars. The words are in js/data/handson.js.
 * The pages to print are PDF files made by tools/handson_pages.cjs. In the Claude app, saving one opens the phone's own share sheet, where Print is. */
import { h, $, calm, toast } from './core/dom.js';
import { icon } from './art/icons.js';
import { picture } from './art/studio.js';
import { rich } from './core/words.js';
import { forLevel } from './core/play.js';
import { hush, speak } from './core/voice.js';
import { PROJECTS, fileOf, pageOf } from './data/handson.js';

const downloads = window.claude?.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
const put = (...els) => { hush(); $('app').className = 'leaf hands'; $('app').replaceChildren(...els.flat().filter(Boolean)); scrollTo(0, 0); };
const art = (p, move) => picture(p.art, move && !calm() ? p.anim : null, 'icon', !move);

/** The folder: one card for each project. `level` picks the words for "why". */
export function folder({ level = 8, onBack }) {
  const again = () => folder({ level, onBack });
  put(h('div', { class: 'opening' }, picture('hands_on_folder', calm() ? null : 'open', 'icon', calm(), true), h('div', {}, h('h1', {}, 'Hands On'), h('p', {}, 'Real experiments to try at home with a grown-up. Pick one!'))),
    h('div', { class: 'projects' }, PROJECTS.map(p => h('button', { type: 'button', 'data-project': p.id, onclick: () => project(p, { level, onBack: again }) }, art(p), h('span', {}, h('b', {}, p.name), h('span', {}, p.ask), h('small', {}, `${p.time}. Goes with ${p.from}`))))),
    h('div', { class: 'go' }, h('button', { class: 'big', type: 'button', onclick: () => { hush(); onBack(); } }, 'Back')));
}

/** One project: what you need, what to do, what to think about, and why it happens. The answer stays folded until it is tapped. */
function project(p, { level, onBack }) {
  const file = fetch(pageOf(p)).then(r => r.ok ? r.blob() : null).catch(() => null);         // ready before the tap
  const why = forLevel(p.why, level);
  const print = h('button', { class: 'big', type: 'button', onclick: () => save(p, file, print) }, 'Get the page to print');
  const aloud = [p.name, p.ask, 'You need: ' + p.need.join(', '), p.care, ...p.steps.map((s, i) => `Step ${i + 1}. ${s}`)].map(t => /[.?!]$/.test(t) ? t : t + '.').join(' ');
  put(h('button', { class: 'plain back', type: 'button', onclick: onBack }, '‹ All projects'),
    h('div', { class: 'stagepic' }, art(p, true)), h('h1', {}, p.name), h('p', { class: 'ask' }, rich(p.ask)),
    h('div', { class: 'two' }, h('button', { class: 'sayit', type: 'button', onclick: () => speak(aloud) }, icon('speaker'), 'Read it to me'), h('small', {}, p.time)),
    h('section', { class: 'page' }, h('h2', {}, 'You need'), h('ul', {}, p.need.map(n => h('li', {}, n))), h('p', { class: 'care' }, h('b', {}, 'With a grown-up: '), p.care)),
    h('section', { class: 'page' }, h('h2', {}, 'What to do'), h('ol', {}, p.steps.map(s => h('li', {}, rich(s))))),
    h('section', { class: 'page' }, h('h2', {}, 'Think about it'), h('ul', {}, p.think.map(t => h('li', {}, rich(t)))),
      h('details', {}, h('summary', {}, 'Why does it happen? Try it first, then tap!'), h('p', {}, rich(why)))),
    h('section', { class: 'page printme' }, h('h2', {}, 'A page to print'), h('p', {}, 'It has the steps, the questions, and room to write and draw what you saw.'), print));
}

async function save(p, file, button) {
  button.disabled = true;
  const data = await file, to = await Promise.race([downloads, new Promise(r => setTimeout(r, 4000, null))]);
  try {
    if (!data) toast('The page did not load. Check your connection, and try again.');
    else if (to) { await to.save({ filename: fileOf(p), data }); toast('Here is your page. Choose Print, or save it for later.'); }
    else {                                                                                   // outside Claude: an ordinary download
      const url = URL.createObjectURL(data); h('a', { href: url, download: fileOf(p) }).click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  } catch (e) {
    if (e?.code === 'rate_limited') toast('One moment, then tap again.');
    else if (e?.code !== 'declined') toast('This app cannot save the page. Open the game in a web browser to print it.');
  }
  button.disabled = false;
}
