/* The What If Atlas: loads the cartoon people and changes their faces.
 * TAG: ART-LOAD
 * The Wise Old Sage comes from Civ Iz. Everyone else is drawn by tools/draw_people.cjs. */
import { svg } from '../core/dom.js';

export const AVATARS = ['kid-reed', 'kid-lotus', 'kid-river', 'kid-sun', 'kid-clay', 'kid-night'];
const files = {};

export async function loadPeople() {
  await Promise.all(['sage', 'farmer-mother', 'farmer-father', ...AVATARS].map(async n => {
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
