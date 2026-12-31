/* The What If Atlas: the pictures of the Nile, chapter 2, The Two Lands.
 * TAG: ART-LANDS2
 * The map with the boat, the boat being loaded, the four towns, the papyrus test, name signs, the palette and the endings.
 * Goods, crowns and endings are drawn in js/art/icons.js until Iz's studio art arrives. Then name each graphic in STUDIO. */
import { h, svg, calm } from '../core/dom.js';
import { fullMap, nileLine, spot } from './map.js';
import { icon, iconShape } from './icons.js';
import { isStudio, picture, sprite } from './studio.js';
import { GOODS, TOWNS } from '../data/lands2.js';
import { goesNorth, RULES } from '../chapter/rules2.js';

const INK = '#1b1b1b';
/** Studio graphics by the job they do here. Everything else is an icon with the same name. */
const STUDIO = { food: 'food_basket', boat: 'nile_boat_sail_up', rowing: 'nile_boat_sail_down' };
export const pic = name => isStudio(STUDIO[name] || name) ? picture(STUDIO[name] || name, null, 'icon', true) : icon(name);
const small = (name, x, y, size) => `<g transform="translate(${x} ${y}) scale(${size / 64})">${iconShape(name)}</g>`;

/** Three hearts, full or empty. */
export const hearts = n => h('span', { class: 'hearts', role: 'img', 'aria-label': `${n} of ${RULES.hearts} hearts` }, Array.from({ length: RULES.hearts }, (_, i) => icon(i < n ? 'heart' : 'noheart')));
/** The hearts of a town, or a shield if soldiers hold it. */
export const mood = t => t.soldiers ? h('span', { class: 'hearts', role: 'img', 'aria-label': 'Held by soldiers' }, icon('soldiers')) : hearts(t.hearts);

// --- The map of the whole river, with the boat on it --------------------------------------------------------
export function riverMap(g, { onPick }) {
  const map = fullMap('egypt', {
    alt: 'A map of Egypt, with towns along the Nile from the south to the sea.',
    labels: [{ name: 'Mediterranean Sea', at: [29.2, 32], kind: 'sea' }, { name: 'Red Sea', at: [35.5, 25.6], kind: 'sea' }],
    places: Object.entries(TOWNS).map(([id, t]) => ({ id, name: t.name, at: t.at, side: t.side })), focus: [29.4, 24.7, 33.9, 32], room: 225, onPick,
  });
  const river = nileLine(), near = {}, at = {};
  for (const id in TOWNS) {
    at[id] = spot('egypt', ...TOWNS[id].at);
    near[id] = river.reduce((b, p, i) => Math.hypot(p[0] - at[id][0], p[1] - at[id][1]) < Math.hypot(river[b][0] - at[id][0], river[b][1] - at[id][1]) ? i : b, 0);
  }
  const over = svg('<svg class="over" viewBox="0 0 1946 1738" aria-hidden="true"><g id="l-boat"></g></svg>'), boat = over.firstElementChild;
  map.sheet.querySelector('img').after(over);
  const put = ([x, y]) => boat.setAttribute('transform', `translate(${x} ${y + 14})`);
  const draw = (north, moving) => { boat.innerHTML = sprite(STUDIO[north ? 'rowing' : 'boat'], 0, 0, 190, moving ? north ? 'row' : 'sail' : 'idle'); };
  draw(false, false); put(river[near[g.at]]);
  for (const id in g.towns) {
    const t = g.towns[id], c = map.chip(id);
    c.append(mood(t)); c.classList.toggle('in', t.joined);
    c.setAttribute('aria-label', `${TOWNS[id].name}. ${t.soldiers ? 'Held by soldiers' : `${t.hearts} of ${RULES.hearts} hearts`}${t.joined ? '. Part of Egypt' : ''}`);
  }
  return {
    ...map,
    /** Sails along the river from one town to another. */
    async sail(from, to, wait) {
      const north = goesNorth(from, to), [i, j] = [near[from], near[to]], way = river.slice(Math.min(i, j), Math.max(i, j) + 1);
      if (i > j) way.reverse();
      draw(north, true);
      if (!calm()) for (let k = 0; k <= 50; k++) { put(way[Math.round(k / 50 * (way.length - 1))]); await wait(42); }
      put(way.at(-1)); draw(north, false);
    },
  };
}

// --- The boat being loaded ------------------------------------------------------------------------------------
/** The boat with its spaces. Tap something in a space to take it off. */
export function hold(list, room, onTake) {
  return h('div', { class: 'hold' }, picture(STUDIO.boat, 'idle', 'ship'), h('div', { class: 'slots' }, Array.from({ length: RULES.room }, (_, i) => i >= room ? h('div', { class: 'slot shut-slot' }, icon('papyrus'))
    : list[i] ? h('button', { class: 'slot', type: 'button', 'aria-label': `Take off: ${GOODS[list[i]]}`, onclick: () => onTake(i) }, pic(list[i])) : h('div', { class: 'slot' }))));
}
/** What every town wants, in a short list. */
export function wishes(g) {
  return h('ul', { class: 'wishes' }, Object.entries(g.towns).map(([id, t]) => h('li', { class: t.joined ? 'in' : '' }, h('b', {}, TOWNS[id].name), mood(t),
    h('span', { class: 'want' }, h('small', {}, 'Wants'), t.promise === 'made' ? h('span', { class: 'owed', title: 'Food you promised' }, pic('food')) : null, t.wants.map(x => pic(x))))));
}

// --- A visit to a town ------------------------------------------------------------------------------------------
/** People who stand in for the leaders until the studio has drawn them. */
const LEADERS = { hierakonpolis: 'farmer_woman', naqada: 'potter', buto: 'fisher', farkha: 'farmer_man' };
export function townView(id, t, { hungry = false, cheer = false } = {}) {
  const north = TOWNS[id].land === 'The north', sad = t.soldiers || hungry, i = Object.keys(LEADERS).indexOf(id);
  const el = svg(`<svg class="valley" viewBox="0 0 800 470" role="img" aria-label="${TOWNS[id].name}${t.soldiers ? ', with its doors shut' : ''}">
    <rect width="800" height="470" fill="${t.soldiers ? '#c3ccd0' : '#a5dcf2'}"/><circle cx="700" cy="70" r="36" fill="#ffd45e" stroke="${INK}" stroke-width="5" opacity="${t.soldiers ? .3 : 1}"/>
    <path d="M0 210Q${north ? '200 190 400 205T800 200' : '120 110 260 180T520 150T800 190'}V470H0Z" fill="${north ? '#7cc04b' : '#e5b469'}" stroke="${INK}" stroke-width="5"/>
    <path d="M-10 300Q200 270 420 290T810 280V480H-10Z" fill="${north ? '#8fd05c' : '#f3cf7f'}" stroke="${INK}" stroke-width="5"/><path d="M-10 400Q200 380 420 396T810 388V480H-10Z" fill="#4fb3d9" stroke="${INK}" stroke-width="5"/>
    ${sprite(`nile_town_${id === 'hierakonpolis' ? 'large' : 'medium'}`, 210, 330, 400)}
    ${t.soldiers ? small('soldiers', 60, 250, 110) + small('soldiers', 300, 250, 110) : ''}
    ${t.soldiers ? '' : sprite(LEADERS[id], 440, 372, 250, cheer ? 'cheer' : 'idle')}
    ${sprite(`nile_family_${i + 1}`, 590, 378, 210, sad ? 'hungry' : cheer ? 'happy' : 'idle')}
    ${sprite(STUDIO.boat, 700, 462, 230)}</svg>`);
  return h('div', { class: 'scene town-view' }, el, h('div', { class: 'when' }, TOWNS[id].name, mood(t)));
}

// --- The papyrus test ---------------------------------------------------------------------------------------------
/** One sheet of strips. pull('sideways' or 'updown') tugs it, and gives back whether it held. A sheet with strips one way comes apart sideways. */
export function sheet(crossed) {
  const strip = i => `<g class="strip" data-i="${i}"><rect x="${40 + i * 40}" y="30" width="38" height="220" fill="${i % 2 ? '#d9c583' : '#e4d397'}" stroke="${INK}" stroke-width="3.500"/><path d="M${52 + i * 40} 40V240M${64 + i * 40} 40V240" stroke="#a9924f" stroke-width="1.800"/></g>`;
  const across = i => `<rect x="34" y="${40 + i * 41}" width="212" height="36" fill="#c9b469" fill-opacity=".82" stroke="${INK}" stroke-width="3"/><path d="M40 ${52 + i * 41}H240M40 ${64 + i * 41}H240" stroke="#97803f" stroke-width="1.800"/>`;
  const el = svg(`<svg class="tug" viewBox="0 0 280 280" aria-hidden="true"><g class="whole">${[0, 1, 2, 3, 4].map(strip).join('')}${crossed ? [0, 1, 2, 3, 4].map(across).join('') : ''}</g></svg>`);
  return {
    el, crossed,
    async pull(way, wait) {
      const held = crossed || way === 'updown', whole = el.querySelector('.whole'), [x, y] = way === 'sideways' ? [1.07, .97] : [.97, 1.07];
      if (!calm()) { whole.animate([{ transform: 'none' }, { transform: `scale(${x}, ${y})` }, { transform: 'none' }], { duration: 420, iterations: 2 }); await wait(840); }
      if (!held) { el.classList.add('ripped'); el.querySelectorAll('.strip').forEach((s, i) => { s.style.transform = `translate(${(i - 2) * 13}px, ${i % 2 ? 9 : -7}px) rotate(${(i - 2) * 5}deg)`; }); await wait(calm() ? 0 : 500); }
      return held;
    },
  };
}

// --- Name signs, and the palette they are carved on ---------------------------------------------------------------------
export const SHAPES = {
  shield: 'M60 22Q150 40 240 22Q262 120 232 210Q200 270 150 288Q100 270 68 210Q38 120 60 22Z',
  turtle: 'M150 20Q176 22 176 48Q214 56 236 82Q266 72 272 94Q270 112 250 116Q258 150 250 186Q270 194 268 212Q258 230 236 218Q204 268 150 280Q96 268 64 218Q42 230 32 212Q30 194 50 186Q42 150 50 116Q30 112 28 94Q34 72 64 82Q86 56 124 48Q124 22 150 20Z',
  fish: 'M22 160Q80 66 180 88Q214 98 236 122L284 84Q270 150 284 226L236 192Q200 236 140 234Q64 228 22 160Z',
};
const NAME_AT = { shield: [150, 74], turtle: [150, 104], fish: [148, 126] }, MOST = 12;
/** An icon cut into stone: only its lines. */
const cut = (name, x, y, size) => iconShape(name) ? `<g class="cut" transform="translate(${+x - size / 2} ${+y - size / 2}) scale(${size / 64})">${iconShape(name)}</g>` : '';
/** Two picture signs in a frame, the way a king's name was written. */
const frame = (name, x, y, size) => `<rect x="${x - size * 1.15}" y="${y - size * .6}" width="${size * 2.3}" height="${size * 1.2}" rx="${size * .16}" fill="none" stroke="#26322f" stroke-width="4"/>${cut(name[0], x - size * .55, y, size * .92)}${cut(name[1], x + size * .55, y, size * .92)}`;
export const nameSign = name => svg(`<svg class="sign" viewBox="0 0 260 140" role="img" aria-label="Your name sign"><rect x="6" y="6" width="248" height="128" rx="16" fill="#fff6dc" stroke="${INK}" stroke-width="6"/>${name.map((n, i) => n ? small(n, 28 + i * 108, 22, 96) : '').join('')}</svg>`);

/** A palette is saved as { shape, name: [picture, picture], marks: [[picture, x, y], …] } on a 300 by 300 stone. */
export function palettePicture({ shape = 'shield', name = [], marks = [] } = {}, { label = '', cls = 'icon' } = {}) {
  const body = SHAPES[shape] || SHAPES.shield, [x, y] = NAME_AT[shape] || NAME_AT.shield;
  return svg(`<svg class="${cls}" viewBox="0 0 300 300" ${label ? 'role="img"' : 'aria-hidden="true"'}><path d="${body}" fill="#7d938d" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    ${name.length === 2 ? frame(name, x, y, 44) : ''}<g data-marks>${marks.map(([n, a, b]) => cut(n, a, b, 46)).join('')}</g></svg>`);
}
/** The stone to carve on. `p.marks` changes as the player taps, and dragging moves the newest picture. */
export function carve(p, { tools, onChange, onFull }) {
  const el = palettePicture(p, { cls: 'canvas', label: 'stone' }), layer = el.querySelector('[data-marks]');
  el.setAttribute('aria-label', 'Your stone palette. Choose a picture, then tap the stone.');
  let tool = tools[0], live = null;
  const draw = () => { layer.innerHTML = p.marks.map(([n, a, b]) => cut(n, a, b, 46)).join(''); undo.disabled = !p.marks.length; };
  const at = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse()); return [q.x, q.y].map(v => Math.round(Math.max(24, Math.min(276, v)))); };
  const undo = h('button', { type: 'button', class: 'wipe', onclick: () => { p.marks.pop(); draw(); onChange(); } }, 'Undo');
  const row = h('div', { class: 'paints many', role: 'group', 'aria-label': 'Pictures to carve' }, tools.map(t => h('button', { type: 'button', class: 'tool', 'data-tool': t, 'aria-label': t, onclick: () => { tool = t; press(); } }, icon(t))), undo);
  const press = () => { for (const b of row.querySelectorAll('.tool')) b.setAttribute('aria-pressed', String(b.dataset.tool === tool)); };
  el.addEventListener('pointerdown', e => {
    if (live != null) return;
    if (p.marks.length >= MOST) return onFull();
    p.marks.push([tool, ...at(e)]); live = e.pointerId; el.setPointerCapture(live); draw();
  });
  el.addEventListener('pointermove', e => { if (live === e.pointerId) { p.marks.at(-1).splice(1, 2, ...at(e)); draw(); } });
  const stop = e => { if (live === e.pointerId) { live = null; onChange(); } };
  el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
  press(); draw();
  return { el, row };
}

// --- The endings -----------------------------------------------------------------------------------------------------------
/** Stand-in scenes: [town picture, big icon, families, sky]. */
const SCENES = { one: ['nile_town_large', 'crowns', 3, '#a5dcf2'], crowns: ['nile_town_medium', 'redcrown', 2, '#a5dcf2'], city: ['nile_town_large', 'city2', 3, '#a5dcf2'], letters: ['nile_town_medium', 'papyrus', 2, '#a5dcf2'], angry: ['nile_town_medium', 'soldiers', 1, '#b9c4c9'], friends: ['nile_town_small', 'boat', 2, '#a5dcf2'] };
export function landsEnding(id, { found = true, moving = false } = {}) {
  const [town, sign, folk, sky] = SCENES[id], anim = !moving || calm() ? null : id === 'angry' ? 'hungry' : 'happy';
  const el = svg(`<svg viewBox="0 0 320 200" aria-hidden="true">${found ? `<rect width="320" height="200" fill="${sky}"/>` : ''}<g><ellipse cx="160" cy="166" rx="146" ry="26" fill="#8ac653" stroke="${INK}" stroke-width="4"/>
    ${sprite(town, 92, 166, 170, null)}${id === 'crowns' ? small('whitecrown', 150, 20, 60) : ''}${small(sign, id === 'crowns' ? 214 : 180, 20, 66)}${Array.from({ length: folk }, (_, i) => sprite(`nile_family_${i + 1}`, 178 + i * 48, 182, 100, anim)).join('')}</g></svg>`);
  return h('div', { class: 'ending' + (found ? '' : ' hidden-one') }, el, found ? null : h('b', { 'aria-hidden': 'true' }, '?'));
}
