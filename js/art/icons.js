/* The What If Atlas: little picture cards, in the same ink as the characters.
 * TAG: ART-ICONS
 * Each is drawn in a 64 by 64 box. Use icon('name'). */
import { svg } from '../core/dom.js';
import { pageOf } from '../data/words.js';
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
  bread: p('M12 56Q10 40 24 14Q28 6 32 6Q36 6 40 14Q54 40 52 56Q32 62 12 56Z', '#d99a4e') + p('M24 30L38 24M20 43L43 35', 'none', 3),
  beer: p('M24 10H40V18Q52 26 48 42Q45 58 32 60Q19 58 16 42Q12 26 24 18Z', '#c4703c') + p('M22 6H42V14H22Z', '#8a6a4c') + p('M17 36Q32 42 47 36', 'none', 2.5),
  stone: p('M6 24L18 14H58L46 24Z', '#fff3d0') + p('M6 24H46V52H6Z', '#eed9a4') + p('M46 24L58 14V42L46 52Z', '#cdb27a'),
  granite: p('M6 24L18 14H58L46 24Z', '#f0b7a8') + p('M6 24H46V52H6Z', '#d98d7e') + p('M46 24L58 14V42L46 52Z', '#b56a5e') + p('M14 32h.1M24 42h.1M34 31h.1M40 44h.1M16 46h.1', 'none', 4),
  boat: p('M30 6V42', 'none', 4.5) + p('M34 8Q56 22 52 40H34Z', '#fff6dc') + p('M4 38Q14 46 32 46T60 36Q56 58 40 58H24Q8 58 4 38Z', '#b9793a'),
  rowing: p('M4 30Q14 40 32 40T60 28Q56 52 40 52H24Q8 52 4 30Z', '#b9793a') + p('M18 34L8 58M34 36L26 60M48 34L42 58', 'none', 4),
  pyramid: p('M32 8L60 56H4Z', '#eed9a4') + p('M32 8L40 56H60Z', '#cdb27a') + p('M14 40H49M22 25H41', 'none', 2.5),
  builder: `<circle cx="24" cy="17" r="10" fill="#a9683c" stroke="${I}" stroke-width="3.500"/>` + p('M8 56Q8 30 24 30Q40 30 40 56Z', '#fff6dc') + p('M38 36H60V56H38Z', '#eed9a4'),
  farmer: `<circle cx="22" cy="17" r="10" fill="#a9683c" stroke="${I}" stroke-width="3.500"/>` + p('M6 56Q6 30 22 30Q38 30 38 56Z', '#fff6dc') + stalk(50, 58, 1.2),
  plus: p('M24 8H40V24H56V40H40V56H24V40H8V24H24Z', '#7cc04b'),
  hippo: p('M4 44Q2 22 22 20Q30 8 38 18Q60 18 60 38Q60 52 44 52H14Q6 52 4 44Z', '#9a86a4') + p('M18 30h.1M40 28h.1', 'none', 6) + p('M10 42Q24 50 40 42', 'none', 3),
  damp: p('M4 52Q18 18 32 22Q46 26 60 52Z', '#c99a5a') + p('M26 32Q32 40 32 44Q32 48 26 48Q20 48 20 44Q20 40 26 32ZM42 34Q46 41 46 44Q46 47 42 47Q38 47 38 44Q38 41 42 34Z', '#4fb3d9', 2.5),
  drum: p('M8 20Q32 8 56 20V44Q32 58 8 44Z', '#c4703c') + p('M8 20Q32 32 56 20Q32 8 8 20Z', '#fff6dc') + p('M14 26L24 48L34 28L44 48L52 24', 'none', 2.5),
  pot: p('M22 8H42V15Q56 24 55 38Q53 52 43 58H21Q11 52 9 38Q8 24 22 15Z', '#cf7747') + p('M10 34L18 28L26 36L34 28L42 36L54 28', 'none', 3),
  ochre: p('M6 50Q8 30 22 24Q34 12 46 24Q58 32 58 50Q46 58 32 56Q16 58 6 50Z', '#b5482c') + p('M20 34L30 30M34 44L46 38M16 46L22 44', 'none', 3),
  flute: p('M6 50L50 6L58 14L14 58Z', '#e6bf6a') + p('M26 38h.1M34 30h.1M42 22h.1', 'none', 6),
  clappers: p('M10 58L22 26Q18 12 26 6Q34 14 30 28L20 60Z', '#fff6dc') + p('M54 58L42 26Q46 12 38 6Q30 14 34 28L44 60Z', '#fff6dc') + p('M15 45L24 48M49 45L40 48', 'none', 2.5),
  foot: p('M24 26Q36 18 44 28Q48 38 41 45Q40 60 30 60Q20 58 23 46Q17 34 24 26Z', '#a9683c') + [[20, 16, 5.5], [30, 11, 4.5], [38, 12, 4], [45, 16, 3.6], [50, 22, 3.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a9683c" stroke="${I}" stroke-width="3"/>`).join(''),
  speaker: p('M6 24H18L34 10V54L18 40H6Z', '#fff') + p('M42 22Q50 32 42 42M50 14Q64 32 50 50'),
  quiet: p('M6 24H18L34 10V54L18 40H6Z', '#fff') + p('M44 24L58 40M58 24L44 40'),
};
export const icon = (name, label = '') => svg(`<svg class="icon" ${pageOf(name) && `data-item="${pageOf(name)}"`} viewBox="0 0 64 64" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${ICONS[name]}</svg>`);
export const iconShape = name => ICONS[name];
