/* The What If Atlas: a picture for each ending a village can earn.
 * TAG: ART-ENDINGS
 * Each is one scene from Iz's cartoon studio, on its own little island. An ending that is not found yet shows only its shadow. */
import { h, svg, calm } from '../core/dom.js';
import { runTime, sprite } from './studio.js';

/** The studio graphic for each ending in js/data/nile1.js. */
const SCENES = {
  hill: 'ending_hilltop_village', town: 'ending_big_river_town', store: 'ending_the_great_storehouse', green: 'ending_village_of_green_fields',
  friends: 'ending_friends_of_the_river', again: 'ending_the_village_that_came_back', desert: 'ending_village_at_the_desert_edge', hungry: 'ending_the_hungry_years',
};
const SUN = '<circle cx="36" cy="34" r="17" fill="#ffd45e" stroke="#1b1b1b" stroke-width="4"/>';

/** One of the studio's island pictures. `found` false gives a shadow with a question mark. `moving` celebrates once, and then stays gently in motion. */
export function islandPicture(key, { found = true, moving = false, sky = '#a5dcf2', sun = true } = {}) {
  const art = (anim, once) => sprite(key, 160, 104, 236, anim, { once }), move = moving && found && !calm();
  const el = svg(`<svg viewBox="0 0 320 200" aria-hidden="true">${found ? `<rect width="320" height="200" fill="${sky}"/>${sun ? SUN : ''}` : ''}<g>${art(move ? 'celebrate' : null, move)}</g></svg>`);
  if (move) setTimeout(() => { el.lastElementChild.innerHTML = art('idle'); }, runTime(key, 'celebrate'));
  return h('div', { class: 'ending' + (found ? '' : ' hidden-one') }, el, found ? null : h('b', { 'aria-hidden': 'true' }, '?'));
}
export const endingPicture = (id, options) => islandPicture(SCENES[id], { ...options, sun: id !== 'desert' });
