/* The What If Atlas: little picture cards, in the same ink as the characters.
 * TAG: ART-ICONS
 * Each is drawn in a 64 by 64 box. Use icon('name'). */
import { svg } from '../core/dom.js';
const I = '#1b1b1b';
const p = (d, f = 'none', w = 3.5) => `<path d="${d}" fill="${f}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const stalk = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + p('M0 0V-34') + [-1, 1].map(k => [0, 9, 18].map(d => `<ellipse cx="${k * 5}" cy="${-22 - d}" rx="4" ry="6.500" transform="rotate(${k * 24} ${k * 5} ${-22 - d})" fill="#f3bd3c" stroke="${I}" stroke-width="2.500"/>`).join('')).join('') + '</g>';

const ICONS = {
  water: p('M32 6Q52 32 52 42Q52 58 32 58Q12 58 12 42Q12 32 32 6Z', '#4fb3d9') + '<path d="M22 42Q22 50 30 51" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  sun: [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a} 32 32)">${p('M32 4L38 14H26Z', '#f3bd3c', 3)}</g>`).join('') + `<circle cx="32" cy="32" r="15" fill="#ffd75e" stroke="${I}" stroke-width="3.500"/>`,
  mud: p('M5 46Q8 28 24 30Q30 16 42 26Q58 28 59 46Q58 56 32 56Q6 56 5 46Z', '#5a3a28') + p('M18 42q6 -5 12 0M36 38q6 -5 12 0M28 49q5 -4 10 0', 'none', 2.5),
  sand: p('M4 52Q18 18 32 22Q46 26 60 52Z', '#f3cf7f') + p('M20 40h.1M30 34h.1M40 42h.1M28 46h.1M46 48h.1', 'none', 4),
  mix: p('M4 52Q18 18 32 22Q46 26 60 52Z', '#c39a5e') + p('M4 52Q18 18 32 22L32 52Z', '#5a3a28') + p('M40 40h.1M46 47h.1M38 48h.1', 'none', 4),
  wheat: stalk(20, 60, 1.15) + stalk(44, 60, 1.15) + stalk(32, 58, 1.35),
  basket: stalk(22, 36, .7) + stalk(42, 36, .7) + stalk(32, 34, .75) + p('M8 32H56L48 56Q32 62 16 56Z', '#c98d45') + p('M11 41H53M14 50H50', 'none', 2.5),
  hut: p('M14 34V54Q32 60 50 54V34Z', '#e0b877') + p('M4 36Q20 22 32 6Q44 22 60 36Q32 46 4 36Z', '#b98a45') + p('M26 57V44Q32 38 38 44V57Z', '#5a3a28') + p('M20 28L28 17M32 34V14M44 28L36 17', 'none', 2.5),
  family: `<circle cx="20" cy="20" r="10" fill="#a9683c" stroke="${I}" stroke-width="3.500"/>` + p('M6 56Q6 33 20 33Q34 33 34 56Z', '#d8483e') + `<circle cx="44" cy="27" r="8.500" fill="#8f5530" stroke="${I}" stroke-width="3.500"/>` + p('M32 57Q32 38 44 38Q57 38 57 57Z', '#3f7fd0'),
  sea: `<rect x="4" y="8" width="56" height="48" rx="10" fill="#4fb3d9" stroke="${I}" stroke-width="3.500"/>` + '<path d="M10 24q7 -8 14 0t14 0t14 0M10 38q7 -8 14 0t14 0t14 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  mountain: p('M3 54L22 16L34 38L42 24L61 54Z', '#b97845') + p('M15 30L22 16L29 30L22 27Z', '#fff'),
  rain: p('M14 34Q4 32 8 22Q12 15 20 18Q24 6 36 9Q46 11 46 20Q58 20 57 29Q55 35 48 34Z', '#dfe8ef') + p('M18 42L14 52M32 42L28 52M46 42L42 52', '#4fb3d9', 5),
  fish: p('M6 32Q22 12 42 28L58 18Q54 32 58 46L42 36Q22 52 6 32Z', '#7fb7c9') + `<circle cx="18" cy="29" r="2.500" fill="${I}"/>` + p('M28 24q5 8 0 16', 'none', 2.5),
  ditch: p('M4 18H60V54H4Z', '#5a3a28') + p('M14 18Q24 34 18 54H42Q32 34 46 18Z', '#4fb3d9'),
  hill: p('M4 54Q18 30 32 30Q46 30 60 54Z', '#7cc04b') + `<g transform="translate(17 4) scale(.47)">` + p('M14 34V54Q32 60 50 54V34Z', '#e0b877', 6) + p('M4 36Q20 22 32 6Q44 22 60 36Q32 46 4 36Z', '#b98a45', 6) + '</g>',
  share: p('M6 26L26 18L38 30Q32 38 26 32L20 34M58 26L38 18L30 24', 'none') + p('M4 30L18 24L36 42Q32 50 26 46L8 40Z', '#a9683c') + p('M60 30L46 24L28 42Q32 50 38 46L56 40Z', '#8f5530'),
  star: p('M32 5L40 23L59 25L45 38L49 57L32 47L15 57L19 38L5 25L24 23Z', '#ffd75e'),
  pit: p('M4 26H60V58H4Z', '#caa05a') + p('M18 26Q16 52 32 52Q48 52 46 26Z', '#f3bd3c') + p('M14 24Q32 14 50 24Q32 32 14 24Z', '#c98d45'),
  seed: p('M20 50Q8 30 30 14Q46 34 34 50Q28 58 20 50Z', '#f3bd3c') + p('M28 20Q24 34 27 50', 'none', 2.5),
  sprout: p('M32 58V30M32 38Q14 38 12 20Q30 18 32 38M32 32Q50 32 52 12Q34 12 32 32', '#7cc04b'),
  book: p('M32 14Q20 6 5 10V52Q20 48 32 56Q44 48 59 52V10Q44 6 32 14Z', '#fff6dc') + p('M32 14V56M12 20q8 -2 14 2M12 30q8 -2 14 2M38 22q6 -4 14 -2M38 32q6 -4 14 -2', 'none', 2.5),
  up: p('M32 6L52 28H40V58H24V28H12Z', '#4fb3d9'),
  down: p('M32 58L52 36H40V6H24V36H12Z', '#4fb3d9'),
  speaker: p('M6 24H18L34 10V54L18 40H6Z', '#fff') + p('M42 22Q50 32 42 42M50 14Q64 32 50 50'),
  quiet: p('M6 24H18L34 10V54L18 40H6Z', '#fff') + p('M44 24L58 40M58 24L44 40'),
};
export const icon = (name, label = '') => svg(`<svg class="icon" viewBox="0 0 64 64" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${ICONS[name]}</svg>`);
export const iconShape = name => ICONS[name];
