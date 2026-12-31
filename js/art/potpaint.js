/* The What If Atlas: the clay pot that each player shapes, bakes and paints, and the stone block for a pyramid crew's mark.
 * TAG: ART-POTPAINT
 * A pot is saved as { shape, bake, marks }. Each mark is one stroke, band or picture:
 *   { t: 'brush', c, p: [x, y, x, y, …] }   { t: 'zigzag' | 'waves' | 'dots', c, y }   { t: 'boat' | 'bird', c, x, y }
 * A block is saved the same way, with the shape 'block' and no bake. It has its own tools.
 * Points are whole numbers in a 300 by 300 picture. Everything is turned into numbers or looked up here before it is drawn. */
import { h, svg } from '../core/dom.js';

const I = '#1b1b1b', MOST = 3000;                            // the most numbers a pot can hold, so that saved games stay small
export const SHAPES = {
  jar: 'M108 44H192V66Q250 98 246 162Q240 232 196 268H104Q60 232 54 162Q50 98 108 66Z',
  bowl: 'M34 104H266Q262 202 192 256H108Q38 202 34 104Z',
  tall: 'M98 30H202Q194 62 206 104Q220 176 186 274H114Q80 176 94 104Q106 62 98 30Z',
  block: 'M12 72H288V238H12Z',
};
const RIMS = { jar: [150, 44, 42, 9], bowl: [150, 104, 116, 20], tall: [150, 30, 52, 10] };
export const PAINTS = { red: '#93301d', yellow: '#efb431', white: '#fff6dc', black: '#231d1a' };

const band = {
  zigzag: y => 'M' + Array.from({ length: 21 }, (_, i) => `${i * 15} ${sag(i * 15, y) + (i % 2 ? -11 : 11)}`).join('L'),
  waves: y => `M0 ${sag(0, y)}` + Array.from({ length: 10 }, (_, i) => `Q${i * 30 + 15} ${sag(i * 30 + 15, y) + (i % 2 ? 24 : -24)} ${i * 30 + 30} ${sag(i * 30 + 30, y)}`).join(''),
  dots: y => Array.from({ length: 13 }, (_, i) => `M${i * 24 + 6} ${sag(i * 24 + 6, y)}h.1`).join(''),
};
/** A band goes around a round pot, so it hangs a little lower in the middle. */
const sag = (x, y) => Math.round(y + 12 - ((x - 150) / 150) ** 2 * 18);
const ring = (n, f) => 'M' + Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2, r = f(i); return `${Math.round(Math.cos(a) * r)} ${Math.round(Math.sin(a) * r)}`; }).join('L') + 'Z';
const shape = {
  star: ring(10, i => i % 2 ? 13 : 32), sun: ring(24, i => i % 2 ? 20 : 33),
  boat: 'M-44 -4Q-30 14 0 14T44 -4Q38 26 20 26H-20Q-38 26 -44 -4ZM-20 8V-10H-4V8ZM6 8V-10H22V8Z',
  bird: 'M-30 -22L-14 -26Q-10 -34 -4 -28Q2 -20 -4 -8Q6 -14 24 -4L34 4Q14 14 0 10Q-14 6 -12 -10Q-12 -18 -14 -20ZM2 10L0 32H8M12 9L14 32H22',
};

function mark(m) {
  const c = PAINTS[m.c] || PAINTS.red, line = (d, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (band[m.t]) return line(band[m.t](+m.y), m.t === 'dots' ? 13 : 7);
  if (shape[m.t]) return `<path transform="translate(${+m.x} ${+m.y})" d="${shape[m.t]}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
  const p = (m.p || []).map(Number);
  let d = `M${p[0]} ${p[1]}`; for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
  return line(p.length > 2 ? d : d + 'h.1', 9);
}

let made = 0;
/** The pot as a picture. `label` is what a screen reader says. */
export function potPicture({ shape: kind = 'jar', bake, marks = [] } = {}, { label = '', name = 'icon' } = {}) {
  const rock = kind === 'block', id = 'clay' + ++made, body = SHAPES[kind] || SHAPES.jar, [x, y, rx, ry] = RIMS[kind] || RIMS.jar;
  return svg(`<svg class="${name}" viewBox="${rock ? '0 62 300 186' : '0 0 300 300'}" ${label ? 'role="img"' : 'aria-hidden="true"'}>
    <defs><clipPath id="${id}"><path d="${body}"/></clipPath><linearGradient id="${id}b" x2="0" y2="1"><stop offset=".3" stop-color="#2b2320"/><stop offset=".46" stop-color="#2b2320" stop-opacity="0"/></linearGradient></defs>
    ${rock ? '' : '<ellipse cx="150" cy="272" rx="92" ry="12" fill="#0003"/>'}
    <g clip-path="url(#${id})"><path d="${body}" fill="${rock ? '#eed9a4' : bake ? '#cf7747' : '#b99a78'}"/>${bake === 'black' ? `<rect width="300" height="300" fill="url(#${id}b)"/>` : ''}
      ${rock ? '<path d="M34 98l14 -5M250 104l15 -4M40 214l16 -5M236 218l14 -4M148 90l12 -3" stroke="#b9975a" stroke-width="4" stroke-linecap="round"/>' : '<path d="M70 90Q62 170 104 250" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="16" stroke-linecap="round"/>'}<g data-paint>${marks.map(mark).join('')}</g></g>
    <path d="${body}" fill="none" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>
    ${rock ? '' : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${bake === 'black' ? '#171210' : '#6b3a22'}" stroke="${I}" stroke-width="6"/>`}</svg>`);
}

/** The tools beside the brush, in order. */
export const TOOLS = [['brush', 'Brush'], ['zigzag', 'Zigzag'], ['waves', 'Waves'], ['dots', 'Dots'], ['boat', 'Boat'], ['bird', 'Bird']];
const ROCK_TOOLS = [['brush', 'Brush'], ['zigzag', 'Zigzag'], ['star', 'Star'], ['sun', 'Sun'], ['boat', 'Boat'], ['bird', 'Bird']];
const sample = t => svg(`<svg class="icon" viewBox="0 0 64 64" aria-hidden="true">${{
  brush: `<path d="M50 6L58 14L32 40L24 32Z" fill="#c98d45" stroke="${I}" stroke-width="3.500" stroke-linejoin="round"/><path d="M24 32L32 40Q28 56 8 56Q16 50 16 42Q17 34 24 32Z" fill="#93301d" stroke="${I}" stroke-width="3.500" stroke-linejoin="round"/>`,
  zigzag: `<path d="M5 42L16 22L27 42L38 22L49 42L59 24" fill="none" stroke="${I}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`,
  waves: `<path d="M5 32q9 -18 18 0t18 0t18 0" fill="none" stroke="${I}" stroke-width="6" stroke-linecap="round"/>`,
  dots: `<path d="M10 32h.1M32 32h.1M54 32h.1" stroke="${I}" stroke-width="13" stroke-linecap="round"/>`,
  ...Object.fromEntries(['star', 'sun'].map(k => [k, `<path transform="translate(32 33) scale(.8)" d="${shape[k]}" fill="${I}"/>`])),
  boat: `<path transform="translate(32 26) scale(.64)" d="${shape.boat}" fill="${I}"/>`,
  bird: `<path transform="translate(31 32) scale(.8)" d="${shape.bird}" fill="${I}" stroke="${I}" stroke-width="3"/>`,
}[t]}</svg>`);

/** The pot to paint on, and its colors and tools. `marks` is changed as the player paints. */
export function paintPot(pot, { onChange = () => {}, onFull = () => {} } = {}) {
  const el = potPicture(pot, { name: 'canvas', label: 'pot' }), layer = el.querySelector('[data-paint]'), marks = pot.marks;
  el.setAttribute('aria-label', pot.shape === 'block' ? 'Your block. Paint on it with your finger.' : 'Your pot. Paint on it with your finger.');
  let color = 'red', tool = 'brush', live = null;
  const size = () => marks.reduce((n, m) => n + (m.p?.length || 3), 0);
  const draw = () => { layer.innerHTML = marks.map(mark).join(''); undo.disabled = !marks.length; };
  const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse()); return [Math.round(p.x), Math.round(p.y)]; };
  const button = (kind, id, name, inside) => h('button', { type: 'button', class: kind, ['data-' + kind]: id, 'aria-label': name, onclick: () => { if (kind === 'paint') color = id; else tool = id; press(); } }, inside);
  const undo = h('button', { type: 'button', class: 'wipe', onclick: () => { marks.pop(); draw(); onChange(); } }, 'Undo');
  const paints = h('div', { class: 'paints', role: 'group', 'aria-label': 'Colors' }, Object.entries(PAINTS).map(([id, c]) => button('paint', id, id === 'white' || id === 'black' ? id : id + ' ochre', h('i', { style: `background:${c}` }))), undo);
  const tools = h('div', { class: 'paints', role: 'group', 'aria-label': 'Brush and patterns' }, (pot.shape === 'block' ? ROCK_TOOLS : TOOLS).map(([id, name]) => button('tool', id, name, sample(id))));
  const press = () => { for (const b of paints.querySelectorAll('.paint')) b.setAttribute('aria-pressed', String(b.dataset.paint === color)); for (const b of tools.children) b.setAttribute('aria-pressed', String(b.dataset.tool === tool)); };
  el.addEventListener('pointerdown', e => {
    if (live) return;
    if (size() >= MOST) return onFull();
    const [x, y] = at(e);
    const m = tool === 'brush' ? { t: tool, c: color, p: [x, y] } : band[tool] ? { t: tool, c: color, y } : { t: tool, c: color, x, y };
    marks.push(m); live = { id: e.pointerId, m }; el.setPointerCapture(e.pointerId); draw();
  });
  el.addEventListener('pointermove', e => {
    if (live?.id !== e.pointerId) return;
    const [x, y] = at(e), m = live.m;
    if (m.p) { const n = m.p.length; if (Math.hypot(x - m.p[n - 2], y - m.p[n - 1]) < 5 || size() >= MOST) return; m.p.push(x, y); }
    else { m.y = y; if ('x' in m) m.x = x; }                 // a band or picture follows the finger until it is let go
    draw();
  });
  const stop = e => { if (live?.id === e.pointerId) { live = null; onChange(); } };
  el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
  press(); draw();
  return { el, paints, tools };
}
