/* The What If Atlas: loads the cartoon people and changes their faces.
 * TAG: ART-LOAD
 * The Wise Old Sage comes from Civ Iz. The players are drawn by tools/draw_people.cjs. The families and farmers are studio art. */
import { svg } from '../core/dom.js';
import { sprite } from './studio.js';

export const AVATARS = ['kid-reed', 'kid-lotus', 'kid-river', 'kid-sun', 'kid-clay', 'kid-night'];
const files = {};

export async function loadPeople() {
  await Promise.all(['sage', ...AVATARS].map(async n => {
    files[n] = await (await fetch(`assets/art/${n}.svg`)).text();
  }));
}

/** A person as an element. `bust` shows only the head and shoulders. */
export function person(name, { face = 'face', bust = false, label = '' } = {}) {
  const el = svg(files[name]);
  if (bust) el.setAttribute('viewBox', name === 'sage' ? '100 40 200 200' : '92 6 210 236');
  el.setAttribute('class', 'person');
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', label);
  setFace(el, face);
  return el;
}

/** Faces: face, face-happy, face-sad, face-surprised (the Sage also has face-talk). */
export function setFace(el, face) {
  const has = el.querySelector(`[data-part="${face}"]`) ? face : 'face';
  for (const g of el.querySelectorAll('[data-part^="face"]')) g.style.display = g.dataset.part === has ? '' : 'none';
}

// --- Families and farmers, from Iz's cartoon studio ------------------------------------------------------
let own = null;                                             // the player's own character stands with the first family

/** The player's character for the <defs> of a picture. Call it before friend(). */
export function friendDefs(who = null) {
  own = who;
  if (!who) return '';
  const el = person(who, { face: 'face-happy' });
  for (const a of ['class', 'role', 'aria-label']) el.removeAttribute(a);
  el.setAttribute('id', 'p-' + who);
  return el.outerHTML;
}
/** The player's own character, `tall` high, standing on `foot`. */
export const friend = (x, foot, tall) => own ? `<use href="#p-${own}" x="${x - tall * .353}" y="${foot - tall}" width="${tall * .706}" height="${tall}"/>` : '';
/** Family number i. Animations: idle, hungry, happy, walk. `size` is the whole frame; the grown-ups are about 0.7 of it. */
export const family = (i, x, foot, size, anim = 'idle') => sprite(`nile_family_${i % 6 + 1}`, x, foot, size, anim);
/** A farmer in the fields: the woman with the hoe or the man with the sickle. Animations: idle, walk, work, cheer. */
export const farmer = (i, x, foot, size, anim = 'work') => sprite(i % 2 ? 'farmer_man' : 'farmer_woman', x, foot, size, anim);
