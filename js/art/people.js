/* The What If Atlas: loads the cartoon people and changes their faces.
 * TAG: ART-LOAD
 * The Wise Old Sage comes from Civ Iz. The players are drawn by tools/draw_people.cjs. The families and farmers are studio art. */
import { h, svg } from '../core/dom.js';
import { get } from '../core/load.js';
import { picture, runTime, sprite } from './studio.js';

export const AVATARS = ['kid-reed', 'kid-lotus', 'kid-river', 'kid-sun', 'kid-clay', 'kid-night'];
const files = {};

export async function loadPeople() {
  await Promise.all(['sage', ...AVATARS].map(async n => {
    files[n] = await get(`assets/art/${n}.svg`, 'text');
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

// --- The scientist, who takes over from the Sage in the science parts. Studio art ---------------------------
const MOODS = { 'face': 'idle', 'face-talk': 'talk', 'face-happy': 'happy', 'face-surprised': 'surprised', 'face-sad': 'think' };

/** The scientist's head and shoulders for the round talking spot, with the same faces as the Sage. */
export function scientistFace(face = 'face') {
  const anim = MOODS[face] ?? 'idle', el = picture('scientist_head_and_shoulders', anim, 'person', false, anim === 'surprised');
  el.setAttribute('viewBox', '-31 9 234 234');
  el.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  el.removeAttribute('aria-hidden'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'The scientist');
  return el;
}

/** The whole scientist beside the science kit, or another project from the studio. With `pop`, the scientist pops up first and then does `anim`. */
export function lab(anim = 'talk', pop = false, project = null) {
  const now = (a, once) => picture('scientist_full_body', a, 'whole', false, once), wait = pop ? runTime('scientist_full_body', 'pop') : 0;
  const el = h('div', { class: 'lab', role: 'img', 'aria-label': 'The scientist, with a box of science tools' }, now(wait ? 'pop' : anim, !!wait), project ? picture(...project, 'kit project') : picture('science_kit', 'bounce', 'kit'));
  if (wait) setTimeout(() => el.firstChild.replaceWith(now(anim)), wait);
  return el;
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
