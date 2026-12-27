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

// --- Families: small people for the maps and the food basket ---------------------------------------------
/** Six families, each with grown-ups and a child. The clothes change color, so no two families look the same. */
const FAMILIES = [
  ['farmer-mother', 'farmer-father', 'kid-reed'], ['farmer-father', 'farmer-mother', 'kid-lotus'], ['farmer-mother', 'farmer-father', 'kid-river'],
  ['farmer-father', 'farmer-mother', 'kid-sun'], ['farmer-mother', 'farmer-father', 'kid-clay'], ['farmer-father', 'farmer-mother', 'kid-night'],
];
const CLOTH = ['#f4ead2', '#f2b8a0', '#b9d8e8', '#cfe3a8', '#f3d98a', '#d9c3e6'];
let own = null;                                             // the player's own character stands with the first family

/** Drawings to reuse, for the <defs> of a picture. Call it before family() or farmer(). */
export function crowdDefs(faces = ['face-happy'], who = null) {
  own = who;
  const all = new Set();
  FAMILIES.forEach((f, i) => f.forEach((n, k) => all.add(k === 2 ? `${i ? n : who || n}|-` : `${n}|${i}`)));
  return [...all].flatMap(key => faces.map(face => {
    const [n, i] = key.split('|'), el = person(n, { face });
    for (const a of ['class', 'role', 'aria-label']) el.removeAttribute(a);
    el.setAttribute('id', `p-${n}-${i}-${face}`);
    return i === '-' ? el.outerHTML : el.outerHTML.replaceAll('#f4ead2', CLOTH[i]);
  })).join('');
}
const use = (n, i, face, x, foot, tall) => `<use href="#p-${n}-${i}-${face}" x="${x - tall * .353}" y="${foot - tall}" width="${tall * .706}" height="${tall}"/>`;
/** Family number i, standing on `foot` with x in the middle. The grown-ups are `tall`. */
export function family(i, x, foot, tall, face = 'face-happy') {
  const [a, b, kid] = FAMILIES[i % 6];
  return use(a, i % 6, face, x - tall * .46, foot, tall) + use(b, i % 6, face, x + tall * .46, foot, tall) + use(i % 6 ? kid : own || kid, '-', face, x, foot + tall * .05, tall * .76);
}
/** One grown-up at work, from family i. */
export const farmer = (i, x, foot, tall) => use(FAMILIES[i % 6][i % 2], i % 6, 'face-happy', x, foot, tall);
