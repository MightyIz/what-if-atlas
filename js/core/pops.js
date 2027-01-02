/* The What If Atlas: shows a Fact Bomb or a Big Picture, and keeps the ones a player has seen for the journal.
 * TAG: CORE-POPS
 * The words are in js/data/pops.js, and the rules for writing them are in docs/STORY_GUIDE.md. Both close only by a tap.
 * A Fact Bomb comes in with a cutscene from js/art/bombscenes.js.
 * bomb(s, id) and bigPicture(s, id) are called at resting points in js/chapter/. Never call two in a row. */
import { h } from './dom.js';
import { forLevel } from './play.js';
import { rich } from './words.js';
import { player, savePlayer } from './store.js';
import { icon } from '../art/icons.js';
import { isStudio, picture } from '../art/studio.js';
import { bombScene } from '../art/bombscenes.js';
import { BIG, BOMBS, KINDS } from '../data/pops.js';

const draw = name => isStudio(name) ? picture(name, null, 'icon', true) : icon(name);
const pyramid = name => draw(name === 'pyramid' ? 'pyramid_stage_5' : name);
/** Puts it in the collection of everyone who is playing. */
function keep(s, id) { for (const p of s.g.players) { const me = player(p); if (me && !me.pops?.[id]) savePlayer({ ...me, pops: { ...me.pops, [id]: 1 } }); } }

export async function bomb(s, id) {
  const b = BOMBS[id], kind = KINDS[b.kind], words = s.t(b.say);
  keep(s, id);
  const clear = s.returning || b.quiet ? null : await bombScene(s);          // not for a serious subject, and not again for a player who tapped Back
  s.host(kind.host);
  const read = s.pop({ kind: 'bomb', words, aloud: `Fact Bomb! ${words}`, face: 'face-surprised', button: 'Wow!',
    top: [h('div', { class: 'banner' }, icon('burst'), h('h2', {}, 'Fact Bomb!'), h('small', {}, kind.name)), h('div', { class: 'boom', 'aria-hidden': 'true' }, b.art.map(pyramid))] });
  clear?.();                                                                  // the Fact Bomb is ready behind the cutscene
  await read;
  s.host();
}

export async function bigPicture(s, id) {
  const b = BIG[id], [then, now, why, you] = [b.then, b.now, b.why, b.you].map(s.t);
  const side = (name, art, text) => h('section', {}, pyramid(art), h('p', {}, h('b', {}, name + ' '), rich(text)));
  keep(s, id); s.host();
  await s.pop({ kind: 'big', words: you, aloud: `The Big Picture. Then: ${then} Now: ${now} Why: ${why} And you: ${you}`, face: 'face-talk', button: 'I thought about it',
    top: [h('div', { class: 'banner' }, icon('globe'), h('h2', {}, 'The Big Picture')), h('div', { class: 'thennow' }, side('Then', b.art[0], then), side('Now', b.art[1], now)), h('p', { class: 'why' }, h('b', {}, 'Why '), rich(why))] });
}

/** The pages of the journal: what this player has found, and how many are still hidden. */
export function collection(p) {
  const shelf = (name, all, page) => {
    const ids = Object.keys(all), got = ids.filter(id => p.pops?.[id]);
    return h('section', { class: 'page found' }, h('h2', {}, name), h('small', {}, `Found: ${got.length} of ${ids.length}. ${got.length ? 'Tap one to read it again.' : 'Play to find some!'}`),
      got.map(id => h('details', { 'data-pop': id }, h('summary', {}, pyramid(all[id].art.at(-1)), all[id].title), page(all[id]))));
  };
  const t = w => forLevel(w, p.level);
  return [shelf('Fact Bombs', BOMBS, b => h('p', {}, rich(t(b.say)))),
    shelf('Big Pictures', BIG, b => ['then', 'now', 'why', 'you'].map(k => h('p', {}, h('b', {}, k[0].toUpperCase() + k.slice(1) + ': '), rich(t(b[k])))))];
}
