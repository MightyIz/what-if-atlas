/* The What If Atlas: the flip cards at the end of both games. The front is Your Egypt, and the back is Real Egypt.
 * TAG: CORE-FLIPCARDS
 * One card for each topic. A tap anywhere on a card flips it, except on its words, dates, links and speaker, which keep
 * their own jobs. The finger points at the first card that has not been flipped yet.
 * rows: [{ pic, title, mine, real, facts }]. draw(pic) makes the little picture beside a title. words: what the Sage says, by age. */
import { calm, h } from './dom.js';
import { player } from './store.js';
import { hush, isReading, speak } from './voice.js';
import { rich } from './words.js';
import { icon } from '../art/icons.js';
import { person } from '../art/people.js';
import { picture } from '../art/studio.js';
import { FACTS } from '../data/facts.js';

/** Links to where each fact was checked. */
const sources = facts => h('details', {}, h('summary', {}, 'How do we know?'),
  facts.flatMap(f => FACTS[f].slice(1)).filter((x, i, a) => a.indexOf(x) === i).map(([name, url]) => h('a', { href: url, target: '_blank', rel: 'noopener' }, name)));
const EGYPT = { mine: 'Your Egypt', real: 'Real Egypt' }, OTHER = { mine: 'real', real: 'mine' };

export async function flipCards(s, rows, draw, words) {
  const who = s.g.players.map(player), count = h('p', { class: 'flips', 'aria-live': 'polite' }), cards = [];
  const update = () => {
    const left = cards.filter(c => !c.seen);
    count.textContent = left.length ? `Tap a card to flip it. Flipped: ${cards.length - left.length} of ${cards.length}` : 'You flipped every card!';
    cards.forEach(c => c.go.mine.classList.toggle('finger', c === left[0]));
  };
  rows.forEach((r, i) => {
    const card = { seen: false, go: {}, face: {} }, el = h('article', { 'data-side': 'mine' });
    const flip = async () => {
      if (card.busy) return;
      card.busy = true; hush();
      const to = OTHER[el.dataset.side], turn = (from, till, easing) => calm() ? null : el.animate([{ transform: `perspective(900px) rotateY(${from}deg)` }, { transform: `perspective(900px) rotateY(${till}deg)` }], { duration: 190, easing }).finished;
      await turn(0, 90, 'ease-in');
      el.dataset.side = to; card.face.mine.hidden = to !== 'mine'; card.face.real.hidden = to !== 'real';
      card.seen = true; update();
      await turn(-90, 0, 'ease-out');
      card.busy = false; card.go[to].focus({ preventScroll: true });
      if (isReading()) speak(`${EGYPT[to]}. ${r[to]}`);
    };
    for (const side of ['mine', 'real']) {
      card.go[side] = h('button', { class: 'flip', type: 'button', onclick: flip }, `See ${EGYPT[OTHER[side]]}`);
      card.face[side] = h('div', { class: 'side ' + side, hidden: side === 'real' },
        h('h2', {}, draw(r.pic), h('span', {}, h('small', {}, EGYPT[side]), r.title), h('button', { class: 'hear', type: 'button', 'aria-label': `Read aloud: ${r.title}`, onclick: () => speak(`${r.title}. ${EGYPT[side]}: ${r[side]}`) }, icon('speaker'))),
        side === 'real' && picture(`nile_family_${i % 6 + 1}`, 'happy', 'kin'),
        h('p', {}, rich(r[side])), side === 'real' && s.level >= 10 && sources(r.facts), card.go[side]);
    }
    el.append(card.face.mine, card.face.real);
    el.addEventListener('click', e => { if (!e.target.closest('button, a, details')) flip(); });
    cards.push(card); card.el = el;
  });
  update();
  s.show(h('div', { class: 'times' }, h('div', { class: 'whose' }, h('div', { class: 'folk' }, who.map(p => person(p.who, { face: 'face-happy', label: p.name }))), h('h1', {}, 'Your Egypt')), count, h('div', { class: 'deck' }, cards.map(c => c.el))));
  await s.tell(words, 'face-talk', 'I read them');
}
