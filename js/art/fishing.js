/* The What If Atlas: the fishing game on the Faiyum lake. The player steers a reed boat to the fish.
 * TAG: ART-FISHING
 * The flood sets the lake (LAKES): how wide the water is, how many sandbanks stick out, how fast the boat can go.
 * How many fish there are is a rule of the chapter: RULES.fish in js/chapter/nile1.js.
 * The boat goes to where the finger is. It slides along the shore and around the sand, so it never gets stuck for good.
 * There is no clock and no way to lose. */
import { calm, svg } from '../core/dom.js';
import { friend, friendDefs } from './people.js';
import { HAND, INK } from './share.js';
import { sprite } from './studio.js';

const W = 700, H = 800, CX = 350, CY = 520;
/** rx, ry: half the width and height of the water. banks: sandbanks, [x, y, half width, half height]. speed: of the boat, in units a second. */
export const LAKES = {
  low: { rx: 250, ry: 130, speed: 150, banks: [[245, 488, 46, 15], [445, 552, 46, 15]] },
  normal: { rx: 292, ry: 190, speed: 230, banks: [[474, 452, 46, 16]] },
  high: { rx: 338, ry: 250, speed: 300, banks: [] },
};
const HIGH = LAKES.high, ROOM = [62, 22], REACH = 78;                    // room the boat needs around it, and how near a fish must be
const HOMES = [[.5, .45], [-.55, -.4], [.45, -.5], [-.5, .5]];           // where each fish swims, as a part of the lake's half width and height

const oval = (x, y, rx, ry, more) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${more}/>`;
const wave = (x, y) => `<path d="M${x - 21} ${y}q7 -8 14 0t14 0t14 0" fill="none" stroke="#ffffffb8" stroke-width="4" stroke-linecap="round"/>`;
const reeds = (x, y) => [[-26, 0], [-12, 8], [4, -3], [20, 7]].map(([a, b]) => ['12" stroke="' + INK, '6" stroke="#5fae3d'].map(w => `<path d="M${x + a} ${y + b}q-3 -34 ${a % 4 ? 4 : -4} -58" fill="none" stroke-linecap="round" stroke-width="${w}"/>`).join('')).join('');
const crack = (x, y) => `<path d="M${x - 20} ${y}l14 -8l12 9l16 -6M${x - 6} ${y - 8}l-3 -12M${x + 6} ${y + 1}l4 12" fill="none" stroke="#8d6237" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>`;

/** flood: low, normal or high. count: how many fish. who: the player, who cheers from the shore. onCatch(n) after each fish, onBump() when the boat touches sand, onDone() after the last one. */
export function fishingScene({ flood, count, who, onCatch, onBump, onDone }) {
  const lake = LAKES[flood], waves = [], mudring = [];
  for (let y = CY - lake.ry + 34; y < CY + lake.ry - 10; y += 52) for (let x = 60 + (y % 104 > 51 ? 45 : 0); x < W; x += 104) if (((x - CX) / (lake.rx - 34)) ** 2 + ((y - CY) / (lake.ry - 14)) ** 2 < 1) waves.push(wave(x, y));
  if (flood === 'low') for (let a = .3; a < 6.2; a += .52) mudring.push(crack(CX + Math.cos(a) * 295, CY + Math.sin(a) * 192));
  const el = svg(`<svg class="lake" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" tabindex="0" role="application" aria-label="The lake, with your boat and ${count} fish. Drag to steer, or use the arrow keys.">
    <defs>${friendDefs(who)}</defs><rect x="-2000" y="-1000" width="4700" height="2800" fill="#f3cf7f"/>
    ${oval(CX, CY, HIGH.rx + 34, HIGH.ry + 30, 'fill="#8ac653"')}${oval(CX, CY, HIGH.rx, HIGH.ry, `fill="#b98a58" stroke="${INK}" stroke-width="5"`)}${mudring.join('')}
    ${oval(CX, CY, lake.rx, lake.ry, `fill="#4fb3d9" stroke="${INK}" stroke-width="5"`)}${waves.join('')}
    ${lake.banks.map(([x, y, a, b]) => oval(x, y, a, b, `fill="#f3cf7f" stroke="${INK}" stroke-width="5"`) + `<path d="M${x - 16} ${y}h.1M${x + 6} ${y - 4}h.1M${x + 22} ${y + 3}h.1" stroke="#c99a4a" stroke-width="6" stroke-linecap="round"/>`).join('')}
    ${reeds(CX - lake.rx + 46, CY - lake.ry * .5)}${reeds(CX + lake.rx - 40, CY + lake.ry * .62)}
    ${friend(72, 352, 120)}${sprite('farmer_woman', 628, 352, 150, 'cheer')}${sprite('crocodile', 610, 782, 130)}
    <g id="l-fish">${Array.from({ length: count }, (_, i) => `<g data-fish="${i}"><g>${sprite('fish', 0, 8, 104)}</g></g>`).join('')}</g>
    <g id="l-boat"><g>${sprite('fisher', 0, 0, 240, 'paddle')}</g></g><g id="l-pops"></g><g id="l-hand"></g></svg>`);
  const q = s => el.querySelector(s), boat = { x: CX, y: CY + 6, way: 1 }, t0 = performance.now();
  const fish = HOMES.slice(0, count).map(([a, b], i) => ({ i, x: CX + a * lake.rx, y: CY + b * lake.ry, hx: CX + a * lake.rx, hy: CY + b * lake.ry, way: 1 }));
  let goal = null, chase = null, last = 0, got = 0, busy = 0, touching = false, over = false, sway = null;

  /** Keeps a point in the water. Tells whether it ran into a sandbank. */
  function stay(p) {
    let hit = false;
    for (const [x, y, a, b] of lake.banks) {
      const dx = (p.x - x) / (a + ROOM[0]), dy = (p.y - y) / (b + ROOM[1]), d = Math.hypot(dx, dy);
      if (d < 1) { hit = true; p.x = x + (d ? dx / d : 1) * (a + ROOM[0]); p.y = y + (d ? dy / d : 0) * (b + ROOM[1]); }
    }
    const dx = (p.x - CX) / (lake.rx - ROOM[0]), dy = (p.y - CY) / (lake.ry - ROOM[1]), d = Math.hypot(dx, dy);
    if (d > 1) { p.x = CX + dx / d * (lake.rx - ROOM[0]); p.y = CY + dy / d * (lake.ry - ROOM[1]); }
    return hit;
  }
  const place = (g, p) => { g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); g.firstElementChild.setAttribute('transform', `scale(${p.way} 1)`); };
  const fisher = anim => { q('#l-boat').firstElementChild.innerHTML = sprite('fisher', 0, 0, 240, anim, { once: anim === 'scoop' }); };

  function grab(f) {
    fish.splice(fish.indexOf(f), 1); got++;
    if (chase === f) chase = goal = null;
    q(`[data-fish="${f.i}"]`).remove();
    fisher('scoop'); busy = performance.now() + 1100;
    q('#l-pops').insertAdjacentHTML('beforeend', `<g class="float slow">${sprite('fish', f.x, f.y - 46, 110, 'flop')}<text x="${f.x}" y="${f.y - 86}" text-anchor="middle">+1</text></g>`);
    if (!fish.length) { over = true; sway?.cancel(); goal = null; }
    onCatch(got);
    setTimeout(() => { if (!el.isConnected) return; fisher(fish.length ? 'paddle' : 'cheer'); if (!fish.length) onDone(); }, calm() ? 0 : 1150);
  }

  function tick(now) {
    if (over || (last && !el.isConnected)) return;
    const dt = Math.min(.3, last ? (now - last) / 1000 : 0), t = (now - t0) / 1000; last = now;
    for (const f of fish) {
      if (!calm()) { const x = f.x; f.x = f.hx + Math.sin(t * .6 + f.i * 2) * 55; f.y = f.hy + Math.cos(t * .8 + f.i) * 14; stay(f); if (Math.abs(f.x - x) > .05) f.way = f.x > x ? 1 : -1; }
      place(q(`[data-fish="${f.i}"]`), f);
    }
    // Small steps, so the boat covers the same distance on a slow tablet and never jumps over a sandbank
    for (let rest = dt, to; (to = chase || goal) && now > busy && !over && rest > 0; rest -= .03) {
      const dx = to.x - boat.x, dy = to.y - boat.y, d = Math.hypot(dx, dy), step = Math.min(d, lake.speed * Math.min(rest, .03));
      if (Math.abs(dx) > 6) boat.way = dx > 0 ? 1 : -1;
      if (d > 2) { boat.x += dx / d * step; boat.y += dy / d * step; }
      const hit = stay(boat);
      if (hit && !touching) onBump();
      touching = hit;
      const near = fish.find(f => Math.hypot(f.x - boat.x, (f.y - boat.y) * 1.4) < REACH);
      if (near) { grab(near); break; }
    }
    place(q('#l-boat'), boat);
    requestAnimationFrame(tick);
  }

  // Steering: hold a finger where the boat should go, or tap a fish to follow it
  const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse());
  const touch = () => { sway?.cancel(); q('#l-hand').replaceChildren(); };
  let finger = null;
  el.addEventListener('pointerdown', e => {
    if (over || finger !== null) return;
    touch(); finger = e.pointerId; el.setPointerCapture(finger);
    const p = at(e); goal = { x: p.x, y: p.y }; chase = fish.find(f => Math.hypot(f.x - p.x, f.y - p.y) < 62) || null;
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerId !== finger) return;
    const p = at(e);
    if (chase && Math.hypot(p.x - goal.x, p.y - goal.y) < 24) return;     // a finger that only trembles still follows the fish
    chase = null; goal = { x: p.x, y: p.y };
  });
  for (const end of ['pointerup', 'pointercancel']) el.addEventListener(end, e => { if (e.pointerId === finger) finger = null; });
  el.addEventListener('keydown', e => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (way && !over) { e.preventDefault(); touch(); chase = null; goal = { x: boat.x + way[0] * 70, y: boat.y + way[1] * 50 }; }
  });

  // A hand shows how: from the boat to the first fish, until the player steers
  const to = { ...fish[0] };
  q('#l-hand').innerHTML = `<path d="M${boat.x} ${boat.y}L${to.x} ${to.y}" stroke="#fff" stroke-width="7" stroke-dasharray="2 16" stroke-linecap="round"/><g id="l-point" transform="translate(${to.x} ${to.y})">${HAND}</g>`;
  if (!calm()) sway = q('#l-point').animate([{ transform: `translate(${boat.x}px, ${boat.y}px)` }, { transform: `translate(${to.x}px, ${to.y}px)`, offset: .75 }, { transform: `translate(${to.x}px, ${to.y}px)` }], { duration: 2200, iterations: Infinity, easing: 'ease-in-out' });
  requestAnimationFrame(tick);

  return { el, /** Catches one fish without steering. */ help() { touch(); if (!over && fish.length && performance.now() > busy) grab(fish[0]); } };
}
