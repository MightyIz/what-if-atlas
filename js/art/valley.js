/* The What If Atlas: the river valley scene, a side view of the river, five fields and the village.
 * TAG: ART-VALLEY
 * The land is cut open so players can see how high the water gets and where it leaves mud.
 * Fields are numbered 0 (lowest, by the river) to 4 (highest, by the desert).
 * TALL: on a screen held upright, the land is drawn with much higher steps, so the water has a long way to rise and fall. */
import { svg, calm } from '../core/dom.js';
import { iconShape } from './icons.js';
import { family } from './people.js';
import { sprite } from './studio.js';

const INK = '#1b1b1b', W = 1000;
export const FIELDS = 5;
const X0 = 178, FW = 133;                              // where the first field starts, and field width
const RIVER = 604;                                      // the river's usual level
/** The two shapes of the land. step: how much higher each field is. down: how far the river moves down to make room. y: moves a
 * height from the wide picture to this one. rise: how far the water goes up to cover 0, 1, 2 ... 5 fields. */
const shape = (step, sky) => {
  const down = (step - 30) * 4 + sky, y4 = 440 + sky;
  return { top: i => 560 + down - i * step, down, y: y => y < 440 ? y * y4 / 440 : y < 560 ? y4 + (y - 440) * step / 30 : y + down, rise: [0, ...[0, 1, 2, 3].map(i => 58 + i * step), 66 + 4 * step] };
};
const WIDE = shape(30, 0), TALL = shape(80, 180), SKY = 300;   // SKY: spare sky above the tall picture, for long screens
const line = (d, w = 5, f = 'none') => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const at = (x, y, s, name) => `<g transform="translate(${x - 32 * s} ${y - 58 * s}) scale(${s})">${iconShape(name)}</g>`;

const HOMES = { bank: [[222, 470], [312, 462], [400, 470], [268, 440], [356, 436], [444, 446]], high: [[610, 352], [690, 338], [770, 350], [650, 318], [732, 308], [820, 330]], desert: [[884, 268], [948, 280], [830, 262], [912, 240], [966, 244], [860, 234]] };

const wheat = (x, y, good) => [-42, -21, 0, 21, 42].map((dx, k) => {
  const hgt = good ? 74 + (k % 2) * 10 : 30 + (k % 2) * 6, c = good ? '#f3bd3c' : '#c9a765';
  return `<g transform="translate(${x + dx} ${y})">` + line(`M0 0Q${good ? 3 : 9} ${-hgt / 2} ${good ? 0 : 12} ${-hgt}`, good ? 5 : 4)
    + (good ? [-1, 1].map(s => [0, 11, 22].map(e => `<ellipse cx="${s * 5.5}" cy="${-hgt + 12 - e}" rx="5" ry="8" transform="rotate(${s * 24} ${s * 5.5} ${-hgt + 12 - e})" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join('')).join('')
      : `<ellipse cx="13" cy="${-hgt}" rx="4" ry="7" fill="${c}" stroke="${INK}" stroke-width="3"/>`) + '</g>';
}).join('');

/** One layer of the river: a wavy top that slides sideways forever. Each wave is 120 wide, so a slide of 120 joins up. */
const wave = (cls, y, high, fill, foam) => { const top = `M-260 ${y}` + `q30 ${-high} 60 0t60 0`.repeat(13); return `<g class="flow ${cls}"><path d="${top}V1100H-260Z" fill="${fill}"/>${foam ? `<path d="${top}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` : ''}</g>`; };
/** Things carried along under the water: light streaks, and specks of the mud the flood brings. */
const adrift = () => [[40, 40], [260, 62], [470, 36], [690, 58], [880, 44]].map(([x, d], i) => `<g class="drift" style="animation-delay:${-i * 1.7}s"><path d="M${x} ${RIVER + d}q12 -9 24 0t24 0" fill="none" stroke="#bfe9f7" stroke-width="5" stroke-linecap="round"/><circle cx="${x + 90}" cy="${RIVER + d - 12}" r="6" fill="#7a5233"/><circle cx="${x + 120}" cy="${RIVER + d + 9}" r="4.500" fill="#7a5233"/><circle cx="${x + 64}" cy="${RIVER + d + 22}" r="4" fill="#7a5233"/></g>`).join('');
/** A bundle of reeds and a duck ride on the surface. A flood carries them further in, but never past the edge of the water. */
const riders = () => `<g class="ride" data-carry=".2"><g class="bob"><g class="rock"><path d="M20 ${RIVER + 2}h64M26 ${RIVER - 7}h52M24 ${RIVER + 10}h56" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M20 ${RIVER + 2}h64M26 ${RIVER - 7}h52M24 ${RIVER + 10}h56" stroke="#8dbb4a" stroke-width="6" stroke-linecap="round"/></g></g></g>`
  + `<g class="ride" data-carry=".75"><g class="bob later"><g class="rock">${line(`M8 ${RIVER - 6}Q2 ${RIVER + 14} 30 ${RIVER + 14}Q62 ${RIVER + 14} 70 ${RIVER - 14}Q54 ${RIVER - 4} 38 ${RIVER - 10}Q36 ${RIVER - 38} 16 ${RIVER - 38}Q0 ${RIVER - 36} 2 ${RIVER - 22}Q4 ${RIVER - 14} 8 ${RIVER - 6}Z`, 4.5, '#b98a5a')}${line(`M3 ${RIVER - 28}L-14 ${RIVER - 22}L3 ${RIVER - 18}Z`, 4, '#f3a13c')}<circle cx="14" cy="${RIVER - 28}" r="3.500" fill="${INK}"/></g></g></g>`;
/** Drops that leap up where the water meets the land. Shown only while the water moves. */
const splash = () => `<g class="splash">${[[150, 0], [190, .25], [250, .5], [330, .15], [420, .4], [520, .1], [610, .55], [720, .3], [830, .6], [930, .2]].map(([x, d]) => `<path class="leap" style="animation-delay:${-d}s" d="M${x} ${RIVER - 22}q-9 14 0 18q9 -4 0 -18Z" fill="#8fd6ec" stroke="${INK}" stroke-width="3"/>`).join('')}</g>`;

export function valley({ lake = false, tall = false } = {}) {
  const { top, down, y: Y, rise } = tall ? TALL : WIDE, H = 720 + down;
  /** Moves every height in a path of the far hills. */
  const far = d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${Y(+y)}`).replace(/V([\d.]+)/g, (_, y) => `V${Y(+y)}`);
  const right = i => i === FIELDS - 1 ? W + 10 : X0 + (i + 1) * FW;
  let ground = `M-10 ${H + 10}V${640 + down}H120Q150 ${640 + down} 160 ${top(0)}`;
  for (let i = 0; i < FIELDS; i++) ground += `H${right(i) - 12}Q${right(i)} ${top(i)} ${right(i)} ${top(i) - 14}` + (i < FIELDS - 1 ? `V${top(i + 1)}` : '');
  ground += `V${H + 10}Z`;
  const el = svg(`<svg class="valley${tall ? ' tall' : ''}" viewBox="${tall ? `0 ${-SKY} ${W} ${H + SKY}` : `0 0 ${W} ${H}`}" preserveAspectRatio="${tall ? 'xMidYMax slice' : 'xMidYMid meet'}" role="img" aria-label="The river, five fields that step up from it, and the desert">
    <rect y="${-SKY}" width="${W}" height="${H + SKY}" fill="#a5dcf2"/>
    <circle cx="140" cy="110" r="52" fill="#ffd75e" stroke="${INK}" stroke-width="5"/>
    <g class="cloud"><path d="M330 120Q300 118 306 92Q314 70 342 78Q352 44 390 50Q424 56 424 84Q460 82 456 108Q450 122 430 120Z" fill="#fff" stroke="${INK}" stroke-width="5"/></g>
    <path d="${far('M-10 330Q80 262 190 300Q300 330 400 282Q520 230 640 262Q760 180 1010 196V520H-10Z')}" fill="#e2ab61" stroke="${INK}" stroke-width="5"/>
    <path d="${far('M700 226L742 172L772 206L816 150L872 208Q790 200 700 226Z')}" fill="#b97845" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="${far('M-10 420Q120 372 300 400Q470 420 560 352Q690 300 830 342Q930 372 1010 356V640H-10Z')}" fill="#f3cf7f" stroke="${INK}" stroke-width="5"/>
    <path d="${far('M-10 468Q200 424 420 440Q640 452 1010 420V640H-10Z')}" fill="#8ac653" stroke="${INK}" stroke-width="5"/>
    <g id="v-homes"></g><g id="v-pit"></g>
    <g transform="translate(0 ${down})"><g id="v-water">${wave('slow', RIVER - 9, 20, '#8fd6ec')}${riders()}${wave('fast', RIVER, 16, '#4fb3d9', true)}${adrift()}${splash()}</g></g>
    <g class="reeds" transform="translate(0 ${down})">${[24, 46, 68, 92].map((x, i) => line(`M${x} 650Q${x - 4} ${590 + i % 2 * 14} ${x + (i % 2 ? 8 : -6)} ${540 + i % 2 * 18}`, 6) + `<path d="M${x} 650Q${x - 4} ${590 + i % 2 * 14} ${x + (i % 2 ? 8 : -6)} ${540 + i % 2 * 18}" stroke="#4d8a2c" stroke-width="3" fill="none"/>`).map((r, i) => `<g class="sway" style="animation-delay:${-i * .4}s">${r}</g>`).join('')}</g>
    <path d="${ground}" fill="#e8bd6c" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <g fill="#c99a4a">${Array.from({ length: 26 }, (_, i) => `<circle cx="${200 + (i * 137) % 780}" cy="${634 + down + (i * 53) % 74}" r="4"/>`).join('')}</g>
    <g id="v-ditch"></g><g id="v-fields"></g><g id="v-fish"></g></svg>`);
  const q = s => el.querySelector(s), water = q('#v-water');
  const mid = i => X0 + i * FW + FW / 2 - 4;
  if (lake) q('#v-fish').innerHTML = `<g class="bob">${sprite('fish', 92, 616 + down, 80)}</g>`;

  const fields = Array.from({ length: FIELDS }, () => ({ mud: false, sown: false, grown: false }));
  const drawFields = () => {
    q('#v-fields').innerHTML = fields.map((f, i) => {
      const x = X0 + i * FW - (i ? 0 : 14), w = (i === FIELDS - 1 ? FW - 4 : FW - 12) + (i ? 0 : 14), y = top(i);
      return `<g data-field="${i}">`
        + (f.mud ? `<path d="M${x} ${y + 3}H${x + w}V${y + 24}Q${x + w * .75} ${y + 34} ${x + w / 2} ${y + 25}T${x} ${y + 26}Z" fill="#5a3a28" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` : '')
        + (f.sown && !f.grown ? [-36, -12, 12, 36].map(d => line(`M${mid(i) + d} ${y}v-14m0 2q-9 0 -10 -9m10 7q9 0 10 -9`, 4)).join('') : '')
        + (f.grown ? `<g class="grow">${wheat(mid(i), y + 2, f.mud)}</g>` : '') + '</g>';
    }).join('');
  };
  drawFields();
  return {
    el, fields,
    /** Raise or lower the water until it covers this many fields (0 is the usual river). */
    water(n, wait) {
      water.style.transition = calm() ? 'none' : `transform ${tall ? 3 : 2.2}s ease-in-out`;
      water.style.transform = `translateY(${-rise[n]}px)`;
      el.querySelectorAll('.ride').forEach(r => { r.style.transition = water.style.transition; r.style.transform = `translateX(${n * FW * r.dataset.carry}px)`; });
      el.classList.add('moving');
      return wait(calm() ? 30 : tall ? 3100 : 2300).then(() => el.classList.remove('moving'));
    },
    mud(n) { fields.forEach((f, i) => { f.mud = i < n; f.sown = f.grown = false; }); drawFields(); },
    sow(i, v = true) { fields[i].sown = v; drawFields(); },
    grow() { fields.forEach(f => { f.grown = f.sown; }); drawFields(); },
    /** One hut for each kind of place in the list, such as ['high', 'high', 'bank']. */
    homes(kinds) { const used = {}; q('#v-homes').innerHTML = kinds.map(k => HOMES[k][used[k] = (used[k] ?? -1) + 1]).filter(Boolean).map(([x, y], i) => ({ x, y: Y(y), i })).sort((a, b) => a.y - b.y).map(({ x, y, i }) => at(x, y, 1.35, 'hut') + family(i, x + 4, y + 14, 78)).join(''); },
    /** Three spots to choose from, each a big tap target. */
    spots(list) { q('#v-homes').innerHTML = list.map(({ id, n }) => { const [x, y0] = { bank: [300, 455], high: [715, 336], desert: [915, 262] }[id], y = Y(y0); return `<g>${at(x, y, 1.35, 'hut')}<circle cx="${x + 46}" cy="${y - 66}" r="27" fill="#d8483e" stroke="${INK}" stroke-width="5"/><text x="${x + 46}" y="${y - 54}" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" font-family="Grandstander,Andika,sans-serif">${n}</text></g>`; }).join(''); },
    ditch() { q('#v-ditch').innerHTML = `<path d="M150 ${top(0) + 16}L${X0 + 3 * FW} ${top(2) + 52}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M150 ${top(0) + 16}L${X0 + 3 * FW} ${top(2) + 52}" stroke="#4fb3d9" stroke-width="12" stroke-linecap="round"/>`; },
  };
}
