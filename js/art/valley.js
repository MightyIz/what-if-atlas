/* The What If Atlas: the river valley scene, a side view of the river, five fields and the village.
 * TAG: ART-VALLEY
 * The land is cut open so players can see how high the water gets and where it leaves mud.
 * Fields are numbered 0 (lowest, by the river) to 4 (highest, by the desert). */
import { svg, calm } from '../core/dom.js';
import { iconShape } from './icons.js';

const INK = '#1b1b1b', W = 1000, H = 720;
export const FIELDS = 5;
const X0 = 178, FW = 133;                              // where the first field starts, and field width
const top = i => 560 - i * 30;                          // ground height of each field
const RIVER = 604;                                      // the river's usual level
const LEVELS = [RIVER, 546, 516, 486, 456, 418];        // water height that covers 0, 1, 2 ... 5 fields
const line = (d, w = 5, f = 'none') => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const at = (x, y, s, name) => `<g transform="translate(${x - 32 * s} ${y - 58 * s}) scale(${s})">${iconShape(name)}</g>`;

const HOMES = { bank: [[222, 470], [312, 462], [400, 470], [268, 440], [356, 436], [444, 446]], high: [[610, 352], [690, 338], [770, 350], [650, 318], [732, 308], [820, 330]], desert: [[884, 268], [948, 280], [830, 262], [912, 240], [966, 244], [860, 234]] };

const wheat = (x, y, good) => [-42, -21, 0, 21, 42].map((dx, k) => {
  const hgt = good ? 74 + (k % 2) * 10 : 30 + (k % 2) * 6, c = good ? '#f3bd3c' : '#c9a765';
  return `<g transform="translate(${x + dx} ${y})">` + line(`M0 0Q${good ? 3 : 9} ${-hgt / 2} ${good ? 0 : 12} ${-hgt}`, good ? 5 : 4)
    + (good ? [-1, 1].map(s => [0, 11, 22].map(e => `<ellipse cx="${s * 5.5}" cy="${-hgt + 12 - e}" rx="5" ry="8" transform="rotate(${s * 24} ${s * 5.5} ${-hgt + 12 - e})" fill="${c}" stroke="${INK}" stroke-width="3"/>`).join('')).join('')
      : `<ellipse cx="13" cy="${-hgt}" rx="4" ry="7" fill="${c}" stroke="${INK}" stroke-width="3"/>`) + '</g>';
}).join('');

export function valley({ lake = false } = {}) {
  const right = i => i === FIELDS - 1 ? W + 10 : X0 + (i + 1) * FW;
  let ground = `M-10 ${H + 10}V640H120Q150 640 160 ${top(0)}`;
  for (let i = 0; i < FIELDS; i++) ground += `H${right(i) - 12}Q${right(i)} ${top(i)} ${right(i)} ${top(i) - 14}` + (i < FIELDS - 1 ? `V${top(i + 1)}` : '');
  ground += `V${H + 10}Z`;
  const el = svg(`<svg class="valley" viewBox="0 0 ${W} ${H}" role="img" aria-label="The river, five fields that step up from it, and the desert">
    <rect width="${W}" height="${H}" fill="#a5dcf2"/>
    <circle cx="140" cy="110" r="52" fill="#ffd75e" stroke="${INK}" stroke-width="5"/>
    <g class="cloud"><path d="M330 120Q300 118 306 92Q314 70 342 78Q352 44 390 50Q424 56 424 84Q460 82 456 108Q450 122 430 120Z" fill="#fff" stroke="${INK}" stroke-width="5"/></g>
    <path d="M-10 330Q80 262 190 300Q300 330 400 282Q520 230 640 262Q760 180 1010 196V520H-10Z" fill="#e2ab61" stroke="${INK}" stroke-width="5"/>
    <path d="M700 226L742 172L772 206L816 150L872 208Q790 200 700 226Z" fill="#b97845" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-10 420Q120 372 300 400Q470 420 560 352Q690 300 830 342Q930 372 1010 356V640H-10Z" fill="#f3cf7f" stroke="${INK}" stroke-width="5"/>
    <path d="M-10 468Q200 424 420 440Q640 452 1010 420V640H-10Z" fill="#8ac653" stroke="${INK}" stroke-width="5"/>
    <g id="v-homes"></g><g id="v-pit"></g>
    <g id="v-water"><rect x="-20" y="${RIVER}" width="${W + 40}" height="400" fill="#4fb3d9"/><path d="M-20 ${RIVER}q15 -12 30 0${'t30 0'.repeat(34)}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>
    <g class="reeds">${[24, 46, 68, 92].map((x, i) => line(`M${x} 650Q${x - 4} ${590 + i % 2 * 14} ${x + (i % 2 ? 8 : -6)} ${540 + i % 2 * 18}`, 6) + `<path d="M${x} 650Q${x - 4} ${590 + i % 2 * 14} ${x + (i % 2 ? 8 : -6)} ${540 + i % 2 * 18}" stroke="#4d8a2c" stroke-width="3" fill="none"/>`).join('')}</g>
    <path d="${ground}" fill="#e8bd6c" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <g fill="#c99a4a">${Array.from({ length: 26 }, (_, i) => `<circle cx="${200 + (i * 137) % 780}" cy="${634 + (i * 53) % 74}" r="4"/>`).join('')}</g>
    <g id="v-ditch"></g><g id="v-fields"></g><g id="v-fish"></g></svg>`);
  const q = s => el.querySelector(s), water = q('#v-water');
  const mid = i => X0 + i * FW + FW / 2 - 4;
  if (lake) q('#v-fish').innerHTML = `<g class="bob"><g transform="translate(60 630) scale(1.1)">${iconShape('fish')}</g></g>`;

  const fields = Array.from({ length: FIELDS }, () => ({ mud: false, sown: false, grown: false }));
  const drawFields = () => {
    q('#v-fields').innerHTML = fields.map((f, i) => {
      const x = X0 + i * FW - (i ? 0 : 14), w = (i === FIELDS - 1 ? FW - 4 : FW - 12) + (i ? 0 : 14), y = top(i);
      return `<g data-field="${i}">`
        + (f.mud ? `<path d="M${x} ${y + 3}H${x + w}V${y + 24}Q${x + w * .75} ${y + 34} ${x + w / 2} ${y + 25}T${x} ${y + 26}Z" fill="#5a3a28" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` : '')
        + (f.sown && !f.grown ? [-36, -12, 12, 36].map(d => line(`M${mid(i) + d} ${y}v-14m0 2q-9 0 -10 -9m10 7q9 0 10 -9`, 4)).join('') : '')
        + (f.grown ? `<g class="grow">${wheat(mid(i), y + 2, f.mud)}</g>` : '')
        + `<rect class="hit" x="${X0 + i * FW - 8}" y="${y - 150}" width="${FW}" height="250" rx="14"/></g>`;
    }).join('');
  };
  drawFields();
  let tapped = null;
  el.addEventListener('click', e => { const g = e.target.closest('[data-field]'); if (g && tapped) tapped(+g.dataset.field); });

  return {
    el, fields,
    /** Raise or lower the water until it covers this many fields (0 is the usual river). */
    water(n, wait) {
      water.style.transition = calm() ? 'none' : 'transform 2.2s ease-in-out';
      water.style.transform = `translateY(${LEVELS[n] - RIVER}px)`;
      return wait(calm() ? 30 : 2300);
    },
    mud(n) { fields.forEach((f, i) => { f.mud = i < n; f.sown = f.grown = false; }); drawFields(); },
    sow(i, v = true) { fields[i].sown = v; drawFields(); },
    grow() { fields.forEach(f => { f.grown = f.sown; }); drawFields(); },
    clear() { fields.forEach(f => { f.mud = f.sown = f.grown = false; }); drawFields(); },
    homes(where, families) { q('#v-homes').innerHTML = !where ? '' : HOMES[where].slice(0, Math.max(1, Math.min(6, families))).sort((a, b) => a[1] - b[1]).map(([x, y]) => at(x, y, 1.35, 'hut')).join(''); },
    /** Three spots to choose from, each a big tap target. */
    spots(list) { q('#v-homes').innerHTML = list.map(({ id, n }) => { const [x, y] = { bank: [300, 455], high: [715, 336], desert: [915, 262] }[id]; return `<g>${at(x, y, 1.35, 'hut')}<circle cx="${x + 46}" cy="${y - 66}" r="27" fill="#d8483e" stroke="${INK}" stroke-width="5"/><text x="${x + 46}" y="${y - 54}" text-anchor="middle" font-size="36" font-weight="800" fill="#fff" font-family="Grandstander,Andika,sans-serif">${n}</text></g>`; }).join(''); },
    ditch() { q('#v-ditch').innerHTML = `<path d="M150 ${top(0) + 16}L${X0 + 3 * FW} ${top(2) + 52}" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M150 ${top(0) + 16}L${X0 + 3 * FW} ${top(2) + 52}" stroke="#4fb3d9" stroke-width="12" stroke-linecap="round"/>`; },
    onField(fn) { tapped = fn; el.classList.toggle('picking', !!fn); },
    hint(on) { el.classList.toggle('hinting', on); el.querySelectorAll('[data-field]').forEach((g, i) => g.classList.toggle('good', on && fields[i].mud && !fields[i].sown)); },
  };
}
