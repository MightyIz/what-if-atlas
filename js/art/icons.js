/* The What If Atlas: little picture cards, in the same ink as the characters.
 * TAG: ART-ICONS
 * Each is drawn in a 64 by 64 box. Use icon('name'). */
import { svg } from '../core/dom.js';
import { pageOf } from '../data/words.js';
import { picture } from './studio.js';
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
  burst: p('M32 2L38 15L50 7L49 21L63 23L52 32L62 43L48 43L50 57L38 49L32 62L26 49L14 57L16 43L2 43L12 32L1 23L15 21L14 7L26 15Z', '#ff8a3c') + p('M32 17L36 27L47 28L39 35L41 46L32 40L23 46L25 35L17 28L28 27Z', '#ffe98a', 2.5),
  globe: `<circle cx="32" cy="32" r="26" fill="#4fb3d9" stroke="${I}" stroke-width="3.500"/>` + p('M20 11Q34 8 36 16Q30 20 32 26Q22 32 16 26Q12 22 20 11ZM38 30Q50 26 55 34Q50 48 42 50Q36 42 38 30ZM16 38Q24 38 26 46Q24 52 20 53Q12 46 16 38Z', '#7cc04b', 2.5),
  moon: `<circle cx="32" cy="32" r="25" fill="#e8ebf0" stroke="${I}" stroke-width="3.500"/><circle cx="23" cy="24" r="6" fill="#c5cbd6"/><circle cx="40" cy="38" r="8" fill="#c5cbd6"/><circle cx="24" cy="44" r="4" fill="#c5cbd6"/><circle cx="42" cy="20" r="3.500" fill="#c5cbd6"/>`,
  mammoth: p('M8 34Q8 16 24 16Q28 6 40 8Q54 10 54 26Q58 40 54 52Q48 54 48 46Q50 38 46 34L42 42V56H33V46H22V56H12V46Q8 42 8 34Z', '#8a5a38') + p('M44 34Q46 50 60 40', 'none', 6) + '<path d="M44 34Q46 50 60 40" fill="none" stroke="#fff6dc" stroke-width="3" stroke-linecap="round"/>' + p('M46 21h.1', 'none', 5) + p('M14 28l3 6M22 24l3 6M30 28l3 6', 'none', 2.5),
  riverhouse: p('M12 32L32 12L52 32V46H12Z', '#fff6dc') + p('M6 34L32 9L58 34', 'none', 5) + p('M26 46V34H38V46', '#d8483e') + p('M2 48q8 -6 15 0t15 0t15 0t15 0V60H2Z', '#4fb3d9'),
  vault: p('M2 58L20 18L32 30L44 12L62 58Z', '#dfe8ef') + p('M22 58V36H42V58Z', '#7d8896') + p('M27 58V42H37V58Z', '#ffd75e') + p('M14 32L20 18L26 25M38 21L44 12L50 26', 'none', 3),
  dam: p('M2 12H26V58H2Z', '#4fb3d9') + p('M20 8H34L44 58H20Z', '#c9cdd3') + p('M44 50q5 -4 9 0t9 0V58H44Z', '#4fb3d9') + p('M34 34Q48 36 50 50', 'none', 5) + '<path d="M34 34Q48 36 50 50" fill="none" stroke="#9fdcf2" stroke-width="2.500"/>' + p('M24 20H34M24 32H37M24 44H39', 'none', 2.5),
  city: p('M4 58V28H18V58Z', '#d8483e', 3) + p('M18 58V8H34V58Z', '#fff6dc', 3) + p('M34 58V20H48V58Z', '#4fb3d9', 3) + p('M48 58V34H60V58Z', '#f3bd3c', 3) + p('M9 36h.1M13 36h.1M9 46h.1M13 46h.1M23 18h.1M29 18h.1M23 28h.1M29 28h.1M23 38h.1M29 38h.1M39 30h.1M43 30h.1M39 40h.1M43 40h.1M54 42h.1', 'none', 4),
  ship: p('M10 26H22V36H10Z', '#d8483e', 3) + p('M22 26H34V36H22Z', '#f3bd3c', 3) + p('M34 26H46V36H34Z', '#7cc04b', 3) + p('M16 16H28V26H16Z', '#4fb3d9', 3) + p('M28 16H40V26H28Z', '#d8483e', 3) + p('M48 14H57V36H48Z', '#fff6dc', 3) + p('M3 36H61L55 52H9Z', '#345') + p('M2 56q8 -6 15 0t15 0t15 0t15 0', 'none'),
  station: p('M4 14H18V50H4ZM46 14H60V50H46Z', '#4fb3d9', 3) + p('M4 26H18M4 38H18M46 26H60M46 38H60', 'none', 2.5) + p('M18 32H46', 'none', 5) + p('M25 20H39V44H25Z', '#fff6dc') + p('M28 12H36V20H28ZM28 44H36V52H28Z', '#c9cdd3', 3) + p('M32 28h.1', 'none', 6),
  target: `<circle cx="32" cy="32" r="26" fill="#d8483e" stroke="${I}" stroke-width="3.500"/><circle cx="32" cy="32" r="17" fill="#fff6dc"/><circle cx="32" cy="32" r="8.500" fill="#d8483e" stroke="${I}" stroke-width="2.500"/>`,
  tick: p('M8 34L24 50L56 14', 'none', 9) + '<path d="M8 34L24 50L56 14" fill="none" stroke="#7cc04b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  // For The Two Lands. These stand in until Iz's studio has drawn them
  heart: p('M32 56Q6 38 8 22Q10 9 21 9Q29 9 32 18Q35 9 43 9Q54 9 56 22Q58 38 32 56Z', '#e0455a'),
  noheart: p('M32 56Q6 38 8 22Q10 9 21 9Q29 9 32 18Q35 9 43 9Q54 9 56 22Q58 38 32 56Z', '#fff'),
  shield: p('M50 6V60', 'none', 4.5) + p('M50 2L57 16H43Z', '#e08a4c') + p('M8 20Q24 6 38 20V54Q24 60 8 54Z', '#fff6dc') + p('M14 26Q20 22 22 30Q18 34 14 32ZM28 40Q34 36 34 44Q30 48 26 46Z', '#8a5a38', 2),
  strips: [10, 20, 30, 40].map(x => p(`M${x + 2} 10H${x + 12}V54H${x + 2}Z`, '#dcc98a', 2.5)).join(''),
  crossed: [10, 20, 30, 40].map(x => p(`M${x + 2} 8H${x + 10}V56H${x + 2}Z`, '#dcc98a', 2.5)).join('') + [12, 28, 44].map(y => p(`M6 ${y}H58V${y + 8}H6Z`, '#c3b06c', 2.5)).join(''),
  chisel: p('M26 6H38V30H26Z', '#c98d45') + p('M27 30H37L35 58L29 54Z', '#e08a4c'),
  tag: p('M10 14H54V52H10Z', '#fff6dc') + `<circle cx="17" cy="21" r="3" fill="${I}"/>` + p('M24 40Q32 28 42 36L48 32V44L42 40Q32 46 24 40Z', 'none', 3),
  question: `<circle cx="32" cy="32" r="26" fill="#ffd75e" stroke="${I}" stroke-width="3.500"/>` + p('M24 25Q24 16 32 16Q41 16 40 25Q39 31 32 33V39M32 47h.1', 'none', 6),
  ox: p('M18 22Q4 20 6 6Q14 16 24 16H40Q50 16 58 6Q60 20 46 22L42 48Q32 60 22 48Z', '#a9683c') + p('M25 30h.1M39 30h.1', 'none', 6) + p('M26 50q6 4 12 0', 'none', 3),
  lettera: p('M8 6H56V58H8Z', '#fff6dc') + p('M20 48L32 16L44 48M25 37H39', 'none', 6),
  flag: p('M6 12H58V52H6Z', '#24407e') + '<path d="M6 12L58 52M58 12L6 52" stroke="#fff" stroke-width="8"/><path d="M6 12L58 52M58 12L6 52" stroke="#c8303c" stroke-width="3"/><path d="M32 12V52M6 32H58" stroke="#fff" stroke-width="13"/><path d="M32 12V52M6 32H58" stroke="#c8303c" stroke-width="7"/>' + p('M6 12H58V52H6Z', 'none'),
  city2: p('M4 58V34H18V58ZM46 58V34H60V58Z', '#eed9a4') + p('M16 58V22H48V58Z', '#fff6dc') + p('M26 58V44Q32 38 38 44V58Z', '#5a3a28') + p('M16 22V14H22V20H29V14H35V20H42V14H48V22', '#fff6dc', 3) + p('M10 44h.1M54 44h.1M23 32h.1M41 32h.1', 'none', 5),
  cat2: p('M14 26L16 8L28 18H36L48 8L50 26Q54 52 32 54Q10 52 14 26Z', '#d99a4e') + p('M24 30h.1M40 30h.1', 'none', 6) + p('M28 40L32 43L36 40', 'none', 3),
  speaker: p('M6 24H18L34 10V54L18 40H6Z', '#fff') + p('M42 22Q50 32 42 42M50 14Q64 32 50 50'),
  quiet: p('M6 24H18L34 10V54L18 40H6Z', '#fff') + p('M44 24L58 40M58 24L44 40'),
};
/** Names that the game's words use for a graphic from the studio. icon() draws the studio's picture for them. */
export const FROM_STUDIO = {
  ivory: 'ivory', ebony: 'ebony', incense: 'incense', palette: 'stone_palette', wine: 'wine_jar', oil: 'oil_jar', copper: 'copper', cedar: 'cedar_wood', soldiers: 'soldier',
  whitecrown: 'king_narmer_white_crown', redcrown: 'king_narmer_red_crown', crowns: 'the_two_crowns', papyrus: 'papyrus_sheet',
};
const named = (el, label) => { if (label) { el.removeAttribute('aria-hidden'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', label); } return el; };
export const icon = (name, label = '') => FROM_STUDIO[name] ? named(picture(FROM_STUDIO[name], null, 'icon', true), label)
  : svg(`<svg class="icon" ${pageOf(name) && `data-item="${pageOf(name)}"`} viewBox="0 0 64 64" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${ICONS[name]}</svg>`);
export const iconShape = name => ICONS[name];
