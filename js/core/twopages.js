/* The What If Atlas: "Your Egypt" and then "Real Egypt", a page for each, at the end of both games.
 * TAG: CORE-TWOPAGES
 * The player's own character stands on the first page, and an Egyptian family on the second. Back goes between them.
 * rows: [{ pic, title, mine, real, facts }]. draw(pic) makes the little picture beside a title. words: { mine, real }, by age. */
import { h } from './dom.js';
import { player } from './store.js';
import { speak } from './voice.js';
import { rich } from './words.js';
import { icon } from '../art/icons.js';
import { person } from '../art/people.js';
import { picture } from '../art/studio.js';
import { FACTS } from '../data/facts.js';

/** Links to where each fact was checked. */
const sources = facts => h('details', {}, h('summary', {}, 'How do we know?'),
  facts.flatMap(f => FACTS[f].slice(1)).filter((x, i, a) => a.indexOf(x) === i).map(([name, url]) => h('a', { href: url, target: '_blank', rel: 'noopener' }, name)));

export async function twoPages(s, rows, draw, words) {
  const page = (side, title, people) => s.show(h('div', { class: `times ${side}s` },
    h('div', { class: 'whose' }, h('div', { class: 'folk' }, people), h('h1', {}, title)),
    rows.map(r => h('article', { class: side }, h('h2', {}, draw(r.pic), h('span', {}, r.title), h('button', { class: 'hear', type: 'button', 'aria-label': `Read aloud: ${r.title}`, onclick: () => speak(`${r.title}. ${r[side]}`) }, icon('speaker'))),
      h('p', {}, rich(r[side])), side === 'real' && s.level >= 10 && sources(r.facts)))));
  page('mine', 'Your Egypt', s.g.players.map(player).map(p => person(p.who, { face: 'face-happy', label: p.name })));
  await s.tell(words.mine, 'face-talk', 'See Real Egypt');
  page('real', 'Real Egypt', picture('nile_family_3', 'happy', 'kin'));
  await s.tell(words.real, 'face-happy', 'I read them');
}
