/* The What If Atlas: the cutscenes that bring in a Fact Bomb. A bomb goes BOOM in the sky like a firework, and the crowd yells "Yeah!"
 * TAG: ART-BOMBS
 * Each scene has its own way to get the bomb into the sky. They take turns, so a player sees all of them before one comes again.
 * To add a scene: a line in SCENES, and a `.cut-<id>` part in section 17B of css/style.css that moves `.cutbomb` and ends at no transform.
 * The bomb always goes UP and bursts high in the air, like a firework. It never falls on the people: this is a party, not a war. */
import { $, calm, h, svg } from '../core/dom.js';
import { flag } from '../core/store.js';
import { icon } from './icons.js';
import { picture } from './studio.js';

/** fuse: milliseconds until the boom. boom: the word. bits: what flies out. only: the games it fits, when it does not fit them all. */
export const SCENES = {
  firework: { fuse: 1700, boom: 'BOOM!', bits: 'star', sky: 'night' },
  bounce: { fuse: 2500, boom: 'KA-BOOM!', bits: 'confetti', sky: 'day', party: true },
  hippo: { fuse: 2200, boom: 'SPLA-BOOM!', bits: 'drop', sky: 'day', river: true },
  boat: { fuse: 2700, boom: 'BOOM!', bits: 'star', sky: 'dusk', river: true, small: 2 },
  close: { fuse: 1900, boom: 'BOOOOM!', bits: 'confetti', sky: 'dusk' },
  steps: { fuse: 2700, boom: 'KA-BOOM!', bits: 'star', sky: 'day', only: ['nile20'] },      // the Step Pyramid is older than Khufu's, but not as old as chapters 1 and 2
};
const AFTER = 3700, STILL = 2300;                                            // from the boom to the Fact Bomb, and how long the still picture shows when less motion is asked for

/** Who cheers in each game: groups at the back, and single people in front. */
const FAMILIES = [1, 2, 3, 4, 5, 6].map(i => 'nile_family_' + i);
const FRONT = {
  nile1: ['farmer_woman', 'village_child', 'farmer_man', 'potter'],
  lands2: ['southern_town_leader', 'village_child', 'northern_town_leader', 'farmer_woman', 'boat_captain'],
  nile20: ['baker', 'stonecutter', 'village_child', 'brewer', 'farmer_woman', 'boat_captain'],
};
const mix = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

/** The next scene: one this device has not shown since they last began again. The firework is the very first. */
function nextScene(game) {
  const fits = Object.keys(SCENES).filter(k => !SCENES[k].only || SCENES[k].only.includes(game));
  let seen = flag.get('bombscenes') || [];
  if (fits.every(k => seen.includes(k))) seen = seen.slice(-1);              // begin again, but not with the one just shown
  const left = fits.filter(k => !seen.includes(k)), id = seen.length ? mix(left)[0] : left[0];
  flag.set('bombscenes', [...seen, id]);
  return id;
}

// --- The drawings ------------------------------------------------------------------------------------------
const INK = '#1b1b1b', FONT = 'font-family="Grandstander, Andika, \'Trebuchet MS\', sans-serif" font-weight="800" text-anchor="middle"';
const comic = (text, x, y, size, color, line) => `<text x="${x}" y="${y}" font-size="${size}" ${FONT} fill="${color}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round" paint-order="stroke">${text}</text>`;
const spikes = (n, out, into) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? into : out * (i % 4 ? .86 : 1), a = Math.PI * i / n; return `${(Math.sin(a) * r).toFixed(1)},${(-Math.cos(a) * r).toFixed(1)}`; }).join(' ');

const BOMB = `<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M72 42Q76 14 98 20" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M72 42Q76 14 98 20" fill="none" stroke="#e0b877" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(99 20)"><g class="spark"><polygon points="${spikes(8, 19, 8)}" fill="#ff8a3c" stroke="${INK}" stroke-width="2.5"/><circle r="6" fill="#fff3b0"/></g></g>
  <rect x="50" y="38" width="36" height="22" rx="5" transform="rotate(12 68 49)" fill="#6a7480" stroke="${INK}" stroke-width="5"/><circle cx="60" cy="97" r="46" fill="#39414d" stroke="${INK}" stroke-width="5"/>
  <path d="M25 88Q30 64 50 60" fill="none" stroke="#8d9aa8" stroke-width="8" stroke-linecap="round"/><circle cx="45" cy="95" r="11" fill="#fff"/><circle cx="77" cy="95" r="11" fill="#fff"/><circle cx="48" cy="93" r="5.5"/><circle cx="74" cy="93" r="5.5"/><path d="M44 114Q61 134 78 114Z" fill="#d8483e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;

const COLORS = { star: ['#ffc93c', '#ff6b5e', '#7fe0ff', '#fff3b0', '#9be564'], confetti: ['#ff6b5e', '#ffc93c', '#7cc04b', '#4fb3d9', '#c77dff'], drop: ['#7fd6f5', '#d9f5ff', '#3f9ccb', '#ffffff'] };
const BIT = {
  star: c => `<polygon points="${spikes(5, 15, 6)}" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  confetti: (c, i) => i % 3 ? `<rect x="-11" y="-6" width="22" height="12" rx="2" fill="${c}" stroke="${INK}" stroke-width="2.5"/>` : `<circle r="8" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`,
  drop: c => `<path d="M17 0Q4 -12 -9 -7Q-16 0 -9 7Q4 12 17 0Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`,
};
/** What flies out of the bomb: rings of bits, each ring farther out, with streaks between them. */
function burst(kind, rings = 3) {
  const colors = COLORS[kind];
  const all = Array.from({ length: rings }, (_, r) => Array.from({ length: 12 }, (_, i) => {
    const turn = i * 30 + r * 15, color = colors[(i + r) % colors.length];
    return `<g transform="rotate(${turn})">${r ? '' : `<path class="streak" d="M60 0H150" stroke="${color}" stroke-width="7" stroke-linecap="round"/>`}<g class="bit" style="--far:${115 + r * 75}px;animation-delay:${r * 60}ms">${BIT[kind](color, i)}</g></g>`;
  }).join('')).join('');
  return h('div', { class: 'cutburst' }, svg(`<svg viewBox="-300 -300 600 600" aria-hidden="true">${all}</svg>`));
}
const boomWord = word => h('div', { class: 'cutboom' }, svg(`<svg viewBox="-210 -120 420 240" aria-hidden="true"><g transform="scale(1.72 1)"><polygon points="${spikes(13, 116, 80)}" fill="#d8483e" stroke="${INK}" stroke-width="5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polygon points="${spikes(13, 92, 64)}" fill="#ffc93c"/></g>${comic(word, 0, word.length > 8 ? 17 : 24, word.length > 8 ? 47 : word.length > 6 ? 58 : 74, '#fff', 13)}</svg>`));
const title = () => h('div', { class: 'cuttitle' }, svg(`<svg viewBox="0 0 620 330" aria-hidden="true">${comic('FACT', 310, 150, 176, '#ffc93c', 30)}${comic('BOMB!', 310, 305, 176, '#ff6b3d', 30)}</svg>`));
const yeah = i => h('div', { class: 'cutyeah y' + i }, svg(`<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M100 6C158 6 194 28 194 62C194 94 164 114 122 117L${[70, 104, 134][i]} 146L88 117C38 116 6 96 6 62C6 28 42 6 100 6Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><text x="100" y="81" font-size="56" ${FONT} fill="${INK}">Yeah!</text></svg>`));

const plain = el => { el.removeAttribute('data-item'); return el; };         // a tap here does not open the encyclopedia
/** The crowd, as wide as the screen. `happy` is the cheering one. */
function crowd(game, happy, who) {
  return [h('div', { class: 'cutrow' }, who.back.map(k => plain(picture(k, happy ? 'happy' : 'idle', 'cutwho')))),
    h('div', { class: 'cutrow front' }, who.front.map(k => plain(picture(k, happy ? 'cheer' : 'idle', 'cutwho'))))];
}
/** What stands far behind the people: huts, towns or pyramids, whichever fits the time. */
const far = { nile1: () => [icon('hut'), icon('hut'), icon('hut')], lands2: () => ['nile_town_small', 'nile_town_medium', 'nile_town_small'].map(k => plain(picture(k, null, 'icon', true))),
  nile20: () => [1, .7].map(k => svg(`<svg class="icon" viewBox="0 0 100 64" aria-hidden="true" style="scale:${k}"><path d="M4 62L50 4L96 62Z" fill="#e9cf94" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M50 4L96 62H64Z" fill="#c9a765"/></svg>`)) };
const STEPS = () => h('div', { class: 'cutpyramid' }, svg(`<svg viewBox="0 0 240 120" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${i * 18 + 4} ${118 - i * 19}L${i * 18 + 8} ${99 - i * 19}H${232 - i * 18}L${236 - i * 18} ${118 - i * 19}Z" fill="${i % 2 ? '#e9cf94' : '#dcbd7c'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`).join('')}</svg>`));

// --- Playing it --------------------------------------------------------------------------------------------
/** Plays the next scene over the whole screen. Resolves with a function that takes the scene away, so that the Fact Bomb can be put behind it first. */
export async function bombScene(s) {
  const game = s.g.chapter || 'nile1', id = nextScene(game), { fuse, boom, bits, sky, river, party, small = 0 } = SCENES[id], still = calm(), front = ['close', 'hippo'].includes(id);          // is the bomb in front of the people?
  const tall = innerHeight * .3, count = (wide, least) => Math.max(least, Math.ceil(innerWidth / (tall * wide)));
  const some = (list, n) => { const m = mix(list); return Array.from({ length: n }, (_, i) => m[i % m.length]); };
  const who = { back: some(FAMILIES, count(.72, 3)), front: some(FRONT[game] || FRONT.nile1, count(.85, 3)) };
  const people = h('div', { class: 'cutcrowd' }, crowd(game, party, who)), bomb = h('div', { class: 'cutbomb' }, h('i', { class: 'trail' }), svg(BOMB));
  const scene = h('div', { class: `cutscene cut-${id} ${sky}${river ? ' river' : ''}`, 'data-scene': id, style: `--fuse:${fuse}ms` },
    h('div', { class: 'cutsky', role: 'img', 'aria-label': 'Boom! A Fact Bomb goes off in the sky like a firework, and a crowd of Egyptians yells: Yeah!' }),
    h('div', { class: 'cutfar' }, far[game]?.() || far.nile1()), h('div', { class: 'cutland' }),
    id === 'steps' && STEPS(), !front && bomb, people, front && bomb,
    river && h('div', { class: 'cutwater' }), id === 'hippo' && h('div', { class: 'cuthippo' }, plain(picture('hippo', 'munch', 'cutwho'))), id === 'boat' && h('div', { class: 'cutboat' }, plain(picture('nile_boat_sail_up', 'sail', 'cutwho'))));
  let skip; const skipped = new Promise(r => { skip = r; });
  scene.append(h('button', { class: 'cutskip', type: 'button', onclick: () => skip() }, 'Skip ›'));
  $('app').append(scene);

  const play = async () => {
    if (!still) {
      if (small) {                                                            // little ones first: boom, boom, BOOM!
        await s.wait(fuse - 700);
        for (let i = 0; i < small; i++) { const b = burst(bits, 1); b.classList.add('little', 'l' + i); scene.append(b); await s.wait(350); }
      } else await s.wait(fuse);
    }
    bomb.remove(); people.replaceChildren(...crowd(game, true, who));
    people.before(h('div', { class: 'cutrays' }));
    scene.append(burst(bits), boomWord(boom), title(), yeah(0), yeah(1), yeah(2), h('div', { class: 'cutflash' }));
    scene.classList.add('bang');
    await s.wait(still ? STILL : AFTER);
  };
  await Promise.race([play(), skipped]);
  return () => {
    if (calm()) return scene.remove();
    scene.animate([{}, { opacity: 0, transform: 'scale(1.25)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.finally(() => scene.remove());
  };
}
