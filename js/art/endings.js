/* The What If Atlas: a picture for each ending a village can earn.
 * TAG: ART-ENDINGS
 * Built from the studio's art. An ending that is not found yet shows only its shadow. */
import { h, svg } from '../core/dom.js';
import { iconShape } from './icons.js';
import { sprite } from './studio.js';

const INK = '#1b1b1b';
const line = (d, w = 4, f = 'none', c = INK) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const hut = (x, foot, s = 1.3) => `<g transform="translate(${x - 32 * s} ${foot - 58 * s}) scale(${s})">${iconShape('hut')}</g>`;
const waves = y => line(`M-10 ${y}q10 -9 20 0${'t20 0'.repeat(17)}V220H-10Z`, 4, '#4fb3d9') + line(`M-10 ${y}q10 -9 20 0${'t20 0'.repeat(17)}`, 3, 'none', '#fff');
const flip = (x, art) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${art}</g>`;

/** Each scene has land, drawn behind, and things that stand on it. `m` picks the animation, or none for a still picture. */
const SCENES = {
  hungry: { land: line('M-10 150Q160 128 330 152V220H-10Z', 4, '#f3cf7f'), things: m => sprite('store_room_empty', 232, 186, 178, m('idle')) + sprite('nile_family_1', 92, 188, 170, m('hungry')) },
  town: { land: line('M-10 128Q160 96 330 130V220H-10Z', 4, '#8ac653'), things: m => [[40, 116], [100, 108], [160, 104], [220, 108], [280, 116]].map(([x, y]) => hut(x, y, .95)).join('') + hut(70, 146, 1.1) + hut(250, 146, 1.1) + sprite('nile_family_3', 62, 192, 120, m('happy')) + sprite('nile_family_5', 160, 188, 128, m('happy')) + sprite('nile_family_6', 258, 192, 120, m('happy')) },
  store: { land: line('M-10 146Q160 126 330 148V220H-10Z', 4, '#8ac653'), things: m => sprite('store_room_full', 160, 188, 226, m('idle')) + sprite('wheat_bundle', 48, 142, 128, m('idle')) + sprite('wheat_bundle', 272, 142, 128, m('idle')) },
  again: { land: line('M-10 126Q160 104 330 128V220H-10Z', 4, '#8ac653'), things: m => hut(222, 150, 1.7) + sprite('nile_family_4', 100, 168, 150, m('walk')), front: waves(178) },
  hill: { land: line('M40 220Q60 84 160 78Q260 84 280 220Z', 4, '#8ac653'), things: m => hut(116, 112, 1.2) + hut(206, 112, 1.2) + sprite('nile_family_2', 160, 162, 118, m('happy')), front: waves(174) },
  desert: { land: line('M-10 138Q80 96 170 132Q250 100 330 130V220H-10Z', 4, '#f3cf7f') + line('M-10 176Q100 150 330 180', 3, 'none', '#c99a4a'), things: m => hut(228, 166, 1.7) + sprite('nile_family_6', 100, 184, 156, m('idle')) },
  friends: { land: line('M-10 146Q160 126 330 148V220H-10Z', 4, '#8ac653'), things: m => sprite('nile_family_1', 72, 186, 158, m('happy')) + flip(248, sprite('nile_family_5', 248, 186, 158, m('happy'))) + sprite('wheat_bundle', 160, 138, 96, m('bounce')) },
  green: { land: line('M-10 118Q160 98 330 120V220H-10Z', 4, '#8ac653') + line('M330 152Q220 142 160 168T-10 178', 24) + line('M330 152Q220 142 160 168T-10 178', 15, 'none', '#4fb3d9'), things: m => [40, 96, 224, 280].map(x => sprite('wheat_bundle', x, 112, 88, m('idle'))).join('') + sprite('farmer_woman', 122, 196, 150, m('work')) + sprite('farmer_man', 236, 198, 150, m('cheer')) },
};

/** The picture of one ending. `found` false gives a shadow with a question mark. `moving` plays the animations. */
export function endingPicture(id, { found = true, moving = false } = {}) {
  const s = SCENES[id], things = s.things(a => moving && found ? a : null);
  const el = svg(`<svg viewBox="0 0 320 200" aria-hidden="true">${found ? `<rect width="320" height="200" fill="#a5dcf2"/><circle cx="36" cy="34" r="17" fill="#ffd45e" stroke="${INK}" stroke-width="4"/>${s.land}` : ''}${things}${found ? s.front || '' : ''}</svg>`);
  return h('div', { class: 'ending' + (found ? '' : ' hidden-one') }, el, found ? null : h('b', { 'aria-hidden': 'true' }, '?'));
}
