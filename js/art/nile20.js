/* The What If Atlas: the map of "20 Years on the Nile". Real Egypt, with towns, boats and the pyramid on it.
 * TAG: ART-NILE20
 * Drag from one town to another to send a boat. Tap a town, an empty place or the pyramid to open its card.
 * Pictures come from Iz's cartoon studio when they are there (js/art/studio.js). Until then, the simple drawings below stand in:
 * give a studio graphic the name in STUDIO and it takes over by itself. */
import { h, svg, calm } from '../core/dom.js';
import { nileLine, spot } from './map.js';
import { icon, iconShape } from './icons.js';
import { hasArt, picture, sprite } from './studio.js';
import { family, farmer } from './people.js';
import { dragging } from '../core/drag.js';
import { boatsLeft, goesNorth, NEW_SITES, short } from '../chapter/rules20.js';

const INK = '#1b1b1b';
const line = (d, f = 'none', w = 4, c = INK) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** Studio graphics by the job they do here. */
const STUDIO = { bread: 'bakery', beer: 'brewery', granite: 'granite_block', stone: 'limestone_block', basket: 'grain_basket', boat: 'nile_boat_sail_up', rowing: 'nile_boat_sail_down', hippo: 'hippo' };
/** A picture for a card or button: studio art if it is there, or a little drawn one. */
export const pic = name => hasArt(STUDIO[name]) ? picture(STUDIO[name]) : icon(name);

// --- Stand-in drawings: 100 wide, standing on 0, 0 ---------------------------------------------------------
const house = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${line('M-14 0V-22H14V0Z', '#e6bd80')}${line('M-17 -22H17', 'none', 6)}${line('M-4 0V-11H5V0Z', '#5a3a28', 3)}</g>`;
const palm = (x, y) => `<g transform="translate(${x} ${y})">${line('M0 0Q-3 -16 1 -32', 'none', 6)}<path d="M1 -32Q-14 -44 -20 -28M1 -32Q14 -46 22 -28M1 -32Q-4 -50 -14 -46M1 -32Q8 -50 17 -45" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M1 -32Q-14 -44 -20 -28M1 -32Q14 -46 22 -28M1 -32Q-4 -50 -14 -46M1 -32Q8 -50 17 -45" fill="none" stroke="#5fae3a" stroke-width="5" stroke-linecap="round"/></g>`;
const TOWNS = [[[-20, -6], [14, 0]], [[-30, -12], [4, -18], [32, -10], [-12, 0], [22, 2]], [[-38, -14], [-8, -26], [24, -24], [44, -10], [-22, -4], [10, -6], [36, 4], [-6, 8]]];
const drawTown = size => (size > 1 ? line('M-60 2V-10H60V2Z', '#fff6dc', 3) : '') + palm(-46, 2) + (size ? palm(56, 2) : '') + TOWNS[size].map(([x, y]) => house(x, y, size ? .86 : 1.05)).join('');
export const drawBoat = up => line('M-50 -22Q-34 -6 0 -6T52 -26Q46 4 24 4H-22Q-44 4 -50 -22Z', '#b9793a')
  + (up ? line('M-4 -8V-74', 'none', 5) + `<g>${line('M-2 -72Q34 -54 28 -16H-2Z', '#fff6dc')}</g>` : line('M-30 -12L-42 14M-6 -8L-18 18M18 -8L6 18', 'none', 4))
  + [-28, 34].map(x => `<circle cx="${x}" cy="-22" r="6.500" fill="#a9683c" stroke="${INK}" stroke-width="3"/>`).join('');
/** The pyramid, `p` from 0 to 1. 12 layers, a mud ramp while it is being built, and smooth white sides at the end. */
export function drawPyramid(p) {
  if (p >= 1) return line('M0 -150L122 0H-122Z', '#fffaf0') + line('M0 -150L34 0H122Z', '#e3dcc8') + line('M0 -150L16 -130L4 -124L-16 -130Z', '#ffc93c', 3) + '<path class="twinkle" d="M-34 -112l5 -13l5 13l13 5l-13 5l-5 13l-5 -13l-13 -5z" fill="#fff" stroke="#1b1b1b" stroke-width="2.500"/>';
  const rows = Math.ceil(p * 12), row = i => { const w = 122 - i * 10, y = -i * 12; return `<rect x="${-w}" y="${y - 12}" width="${w * 2}" height="12" fill="${i % 2 ? '#e8cf94' : '#f1dcaa'}" stroke="${INK}" stroke-width="3"/>` + Array.from({ length: Math.floor(w / 13) }, (_, k) => `<path d="M${-w + 26 * (k + 1) - i % 2 * 12} ${y - 12}v12" stroke="#1b1b1b70" stroke-width="2"/>`).join(''); };
  const ghost = `<path d="M-122 0L0 -150L122 0" fill="#fff8e350" stroke="${INK}" stroke-width="3.5" stroke-dasharray="9 9"/>`, top = -rows * 12, edge = 122 - rows * 10;
  return ghost + line('M-132 0H132', 'none', 5, '#a9793f') + (rows ? '' : line('M-122 0V-5H122V0Z', '#e2bd78', 3)) + Array.from({ length: rows }, (_, i) => row(i)).join('') + (rows ? line(`M${edge} ${top}L${edge + 16} ${top}L170 0H112Z`, '#b98650') : '');
}
const pyramidArt = p => { const key = `pyramid_stage_${p >= 1 ? 5 : 1 + Math.floor(p * 4)}`; return hasArt(key) && p > 0 ? sprite(key, 0, 0, 330) : drawPyramid(p); };
/** The pyramid as a picture of its own, for the ending and its card. */
export const pyramidPicture = p => h('div', { class: 'pyramid' }, svg(`<svg viewBox="-190 -176 380 200" aria-hidden="true">${pyramidArt(p)}</svg>`));

// --- The map -----------------------------------------------------------------------------------------------
/** Where each place is, by real longitude and latitude, and which side its label goes. */
export const PLACES = {
  bubastis: { name: 'Bubastis', at: [31.51, 30.573], side: 1 }, memphis: { name: 'Memphis', at: [31.255, 29.85], side: 1 }, hermopolis: { name: 'Hermopolis', at: [30.804, 27.781], side: 1 },
  abydos: { name: 'Abydos', at: [31.919, 26.185], side: -1 }, coptos: { name: 'Coptos', at: [32.816, 25.996], side: 1 }, edfu: { name: 'Edfu', at: [32.873, 24.978], side: 1 }, elephantine: { name: 'Elephantine', at: [32.89, 24.09], side: 1 },
};
const BOX = [560, 185, 1476, 1425], GIZA = [704, 668];
const HAND = `<path d="M-9 6Q-9 -5 0 -5Q9 -5 9 6V34Q13 29 19 32Q23 34 23 40Q28 36 32 40Q35 43 34 49Q40 47 42 54V72Q42 92 24 95H6Q-6 94 -14 80L-27 60Q-29 51 -21 50Q-15 49 -9 57Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;

/** on: { town(id), site(id), pyramid(), sail(from, to), noBoat() }. `room()` gives the screen space the Sage's panel needs: { right, bottom }. */
export function nileBoard(g, on, room) {
  const at = {}, river = nileLine(), near = {};
  for (const id in PLACES) {
    at[id] = spot('egypt', ...PLACES[id].at);
    near[id] = river.reduce((b, p, i) => Math.hypot(p[0] - at[id][0], p[1] - at[id][1]) < Math.hypot(river[b][0] - at[id][0], river[b][1] - at[id][1]) ? i : b, 0);
  }
  const el = svg(`<svg class="board nile20" role="group" aria-label="A map of Egypt, with your towns along the Nile">
    <rect x="-3000" y="-3000" width="8000" height="8000" fill="#efc57a"/><rect x="-3000" y="-3000" width="8000" height="3240" fill="#4fb3d9"/><rect x="1900" y="-3000" width="4000" height="8000" fill="#e0a65c"/><image href="assets/map/egypt.svg" width="1946" height="1738"/>
    <path id="n-flood" class="wash" d="M${river.map(p => p.join(' ')).join('L')}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <g id="n-pyramid"></g><g id="n-towns"></g><path id="n-way" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"/><g id="n-demo" pointer-events="none"></g><circle class="aim" style="display:none"/>
    <g id="n-hits"></g><g id="n-air" pointer-events="none"></g></svg>`);
  const q = s => el.querySelector(s), wrap = h('div', { class: 'land egypt' }, el);
  let k = .45, z = 1, locked = true, chosen = null, keys = null;
  const lacks = t => g.phase === 'plan' && short(t) > 0;                       // red only while there is still time to help
  const u = px => px * z / k;                                                // screen pixels to map units, so words and touch areas keep their size. z makes them bigger on an iPad
  const route = (a, b) => { const [i, j] = [near[a], near[b]], part = river.slice(Math.min(i, j), Math.max(i, j) + 1); if (i > j) part.reverse(); return [at[a], ...part, at[b]]; };

  function label(id, t) {
    const p = PLACES[id], [x, y] = at[id], w = Math.max(t ? 92 : 0, p.name.length * 8.6 + 18), tall = t ? 42 : 25, x0 = x + (p.side > 0 ? u(30) : -u(30 + w)), y0 = y - u(tall / 2 + 5);
    const num = (pic, n, dx, red) => `<g transform="translate(${x0 + u(dx)} ${y0 + u(20)}) scale(${u(18) / 64})">${iconShape(pic)}</g><text x="${x0 + u(dx + 21)}" y="${y0 + u(34.5)}" font-size="${u(15)}" font-weight="800" ${red ? 'fill="#c22a20"' : ''}>${n}</text>`;
    return `<rect x="${x0}" y="${y0}" width="${u(w)}" height="${u(tall)}" rx="${u(9)}" fill="${chosen === id ? '#ffc93c' : t ? '#fff8e3' : '#fff8e3c0'}" stroke="${INK}" stroke-width="${u(t && lacks(t) ? 3 : 2)}" ${t && lacks(t) ? 'style="stroke:#c22a20"' : ''}/><text x="${x0 + u(w / 2)}" y="${y0 + u(17)}" text-anchor="middle" font-size="${u(14.5)}" font-weight="800">${p.name}</text>` + (t ? num('family', t.people, 6) + num('basket', t.grain, 48, lacks(t)) : '');
  }
  function draw() {
    const p = g.blocks / g.need, [px, py] = GIZA, workers = g.towns.memphis.workers;
    q('#n-pyramid').innerHTML = `<g transform="translate(${px} ${py}) scale(${u(108) / 250})"><g class="heap">${pyramidArt(p)}</g></g>`
      + Array.from({ length: Math.min(4, Math.ceil(workers / 3)) }, (_, i) => hasArt('stone_haulers') ? i ? '' : sprite('stone_haulers', px, py + u(20), u(80), 'pulling') : farmer(1, px - u(34) + i * u(21), py + u(13), u(44), p >= 1 ? 'cheer' : 'work')).join('')
      + `<rect x="${px - u(47)}" y="${py + u(15)}" width="${u(94)}" height="${u(23)}" rx="${u(9)}" fill="#fff8e3" stroke="${INK}" stroke-width="${u(2)}"/><rect x="${px - u(44)}" y="${py + u(18)}" width="${u(88) * Math.min(1, p)}" height="${u(17)}" rx="${u(6)}" fill="#ffc93c"/><text x="${px}" y="${py + u(32)}" text-anchor="middle" font-size="${u(14)}" font-weight="800">${Math.floor(p * 100)}% built</text>`;
    q('#n-towns').innerHTML = Object.keys(PLACES).map(id => {
      const t = g.towns[id], [x, y] = at[id];
      if (!t) return NEW_SITES.includes(id) ? `<g><circle cx="${x}" cy="${y}" r="${u(14)}" fill="#fff8e3c0" stroke="${INK}" stroke-width="${u(2.5)}" stroke-dasharray="${u(5)} ${u(4)}"/><path d="M${x - u(6)} ${y}h${u(12)}M${x} ${y - u(6)}v${u(12)}" stroke="${INK}" stroke-width="${u(3)}" stroke-linecap="round"/></g>` + label(id) : '';
      const size = t.people < 7 ? 0 : t.people < 14 ? 1 : 2, key = `nile_town_${['small', 'medium', 'large'][size]}`;
      return `<g>${chosen === id ? `<circle cx="${x}" cy="${y}" r="${u(27)}" fill="#ffc93c90" stroke="#fff" stroke-width="${u(4)}"/>` : ''}<ellipse cx="${x}" cy="${y + u(9)}" rx="${u(25)}" ry="${u(7)}" fill="#8ac653" stroke="#4d8a2c" stroke-width="${u(1.5)}"/>`
        + (hasArt(key) ? sprite(key, x, y + u(12), u(74)) : `<g transform="translate(${x} ${y + u(9)}) scale(${u(52) / 110})">${drawTown(size)}</g>`) + family(Object.keys(PLACES).indexOf(id), x + u(PLACES[id].side * -13), y + u(20), u(40), lacks(t) ? 'hungry' : 'idle') + label(id, t) + '</g>';
    }).join('');
    for (const id in at) name(id);
  }
  const name = id => { const t = g.towns[id]; q(`[data-place="${id}"]`)?.setAttribute('aria-label', t ? `${PLACES[id].name}: ${t.people} people, ${t.grain} grain` : `${PLACES[id].name}: a place for a new town`); };

  // Touch areas sit on top and are never replaced, or the browser would drop a drag
  q('#n-hits').innerHTML = [...Object.keys(PLACES), 'pyramid'].map(id => `<g data-place="${id}" class="hit" role="button" tabindex="0" ${id === 'pyramid' ? 'aria-label="The pyramid"' : ''}><rect fill="transparent"/><rect fill="transparent"/></g>`).join('');
  function fit() {
    const W = wrap.clientWidth, H = wrap.clientHeight;
    if (!W || !H) return;
    const { right, bottom } = room(W, H), w = W - right, tall = H - bottom, [x0, y0, x1, y1] = BOX;
    k = Math.min(w / (x1 - x0), tall / (y1 - y0));
    z = Math.max(1, Math.min(1.45, k / .46));
    const left = Math.max(x1 - w / k, Math.min((x0 + x1) / 2 - w / k / 2, 1946 - W / k));   // stay on the map where there is room beside the panel
    el.setAttribute('viewBox', `${left} ${(y0 + y1) / 2 - tall / k / 2} ${W / k} ${H / k}`);
    for (const id in PLACES) {
      const [a, b] = q(`[data-place="${id}"]`).children, [x, y] = at[id], lw = u(Math.max(92, PLACES[id].name.length * 8.6 + 18)), put = (r, o) => { for (const i in o) r.setAttribute(i, o[i]); };
      put(a, { x: x - u(24), y: y - u(24), width: u(48), height: u(48) }); put(b, { x: PLACES[id].side > 0 ? x + u(24) : x - u(30) - lw, y: y - u(24), width: lw + u(6), height: u(46) });
    }
    const [a, b] = q('[data-place="pyramid"]').children, s = { x: GIZA[0] - u(56), y: GIZA[1] - u(68), width: u(112), height: u(108) };
    for (const i in s) { a.setAttribute(i, s[i]); b.setAttribute(i, s[i]); }
    draw(); if (keys) demo(...keys);
  }
  new ResizeObserver(fit).observe(wrap);

  const placeAt = p => Object.keys(at).map(id => [id, Math.hypot(p.x - at[id][0], p.y - at[id][1])]).sort((a, b) => a[1] - b[1]).find(([, d]) => d < u(42))?.[0];
  const boatArt = (north, px) => { const key = STUDIO[north ? 'rowing' : 'boat']; return hasArt(key) ? sprite(key, 0, u(px * .2), u(px * 1.5), north ? 'rowing' : 'sailing') : `<g transform="scale(${u(px) / 100})">${drawBoat(!north)}</g>`; };
  const { letGo } = dragging(el, {
    grab: target => { const id = target.closest('[data-place]')?.dataset.place; return !locked && g.towns[id] ? { from: id } : null; },
    lift: d => { stopDemo(); if (!boatsLeft(g)) d.none = true; q('#n-air').innerHTML = d.none ? '' : `<g class="ghost">${boatArt(true, 62)}</g>`; },
    move(d, p) {
      if (d.none) return;
      const to = placeAt(p), ok = to && to !== d.from, aim = q('.aim');
      const north = ok ? goesNorth(d.from, to) : p.y < at[d.from][1];
      if (north !== d.north) { d.north = north; q('.ghost').innerHTML = boatArt(north, 62); }
      q('.ghost').setAttribute('transform', `translate(${p.x} ${p.y - u(14)})`);
      aim.style.display = ok ? '' : 'none';
      if (ok) { aim.setAttribute('cx', at[to][0]); aim.setAttribute('cy', at[to][1]); aim.setAttribute('r', u(28)); aim.style.strokeWidth = u(5); }
      const w = q('#n-way'); w.setAttribute('d', ok ? 'M' + route(d.from, to).map(p => p.join(' ')).join('L') : ''); w.setAttribute('stroke-width', u(6)); w.setAttribute('stroke-dasharray', `${u(2)} ${u(11)}`);
    },
    back: () => { q('#n-air').innerHTML = ''; q('.aim').style.display = 'none'; q('#n-way').setAttribute('d', ''); },
    drop(d, p) { if (d.none) return on.noBoat(); const to = placeAt(p); if (to && to !== d.from) on.sail(d.from, to); },
  });
  const tap = e => { const id = e.target.closest('[data-place]')?.dataset.place; if (!id || locked) return; stopDemo(); if (id === 'pyramid') on.pyramid(); else if (g.towns[id]) on.town(id); else on.site(id); };
  el.addEventListener('click', tap);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(e); } });

  /** A hand shows how to drag a boat from one town to another. */
  function demo(from, to) {
    keys = [from, to];
    const [[x0, y0], [x1, y1]] = [at[from], at[to]], way = `M${x0} ${y0}L${x1} ${y1}`, s = u(.5);
    q('#n-demo').innerHTML = [[9, '#fff'], [4, INK]].map(([w, c]) => `<path d="${way}" fill="none" stroke="${c}" stroke-width="${u(w)}" stroke-linecap="round" stroke-dasharray="${u(1)} ${u(12)}"/>`).join('') + `<g id="n-hand" transform="translate(${(x0 + x1) / 2} ${(y0 + y1) / 2})"><g transform="translate(0 ${-u(8)})">${boatArt(goesNorth(from, to), 50)}</g><g transform="scale(${s})">${HAND}</g></g>`;
    if (calm()) return;
    const T = (x, y) => `translate(${x}px, ${y}px)`;
    q('#n-hand').animate([{ transform: T(x0, y0), opacity: 0 }, { transform: T(x0, y0), opacity: 1, offset: .15, easing: 'ease-in-out' }, { transform: T(x1, y1), opacity: 1, offset: .8 }, { transform: T(x1, y1), opacity: 0 }], { duration: 2800, iterations: Infinity });
  }
  function stopDemo() { keys = null; q('#n-demo').innerHTML = ''; }

  return {
    el: wrap, draw, demo, stopDemo,
    /** Lets the player use the map, or stops them while something is happening. */
    open(yes) { locked = !yes; if (!yes) { letGo(); stopDemo(); } el.classList.toggle('open', yes); },
    select(id) { chosen = id; draw(); },
    /** The river swells: a wide band for a very high flood, and a thin one for a low flood. */
    async flood(kind, wait) {
      const f = q('#n-flood'); f.setAttribute('stroke-width', { high: 62, normal: 38, low: 16 }[kind]); f.setAttribute('stroke', kind === 'high' ? '#7a8f7ce0' : '#4fb3d9e0');
      f.classList.add('on'); await wait(calm() ? 1 : 1300); f.classList.remove('on');
    },
    /** Small words that float up from the towns, such as +9. */
    float(words) { q('#n-air').innerHTML = Object.entries(words).map(([id, w]) => { const [x, y] = id === 'pyramid' ? [GIZA[0], GIZA[1] - u(40)] : at[id]; return `<g class="float"><text x="${x}" y="${y - u(16)}" text-anchor="middle" style="font-size:${u(22)}px;stroke-width:${u(4)}">${w}</text></g>`; }).join(''); },
    /** A boat sails along the real river with its cargo on deck. */
    async sail(from, to, what, wait) {
      const north = goesNorth(from, to), pts = route(from, to), flip = pts.at(-1)[0] < pts[0][0] ? -1 : 1, things = { grain: 'basket', people: 'family', granite: 'granite' }[what];
      if (calm()) return wait(1);
      q('#n-air').innerHTML = `<g class="trip"><g transform="scale(${flip} 1)">${boatArt(north, 58)}</g><g transform="translate(${-u(11)} ${-u(26)}) scale(${u(22) / 64})">${iconShape(things)}</g></g>`;
      const time = Math.min(2200, 700 + pts.length * 5), step = Math.max(1, Math.floor(pts.length / 60)), path = pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
      q('.trip').animate(path.map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })), { duration: time, easing: 'ease-in-out', fill: 'both' });
      await wait(time); q('#n-air').innerHTML = '';
    },
    /** The pyramid jumps a little when stones go on. */
    bump() { if (!calm()) q('.heap')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09, .95)' }, { transform: 'scale(1)' }], { duration: 420 }); },
  };
}
