/* The What If Atlas: the Great Pyramid at its real size, for "20 Years on the Nile".
 * TAG: ART-PYRAMID
 * Everything here is measured in meters: the player, the builders, each layer of blocks and the whole pyramid. So zooming out
 * from one block shows how big it really is. It is a canvas, because there are far too many blocks for SVG; only the ones in view are drawn.
 * Three buttons zoom to a block, the builders and the whole pyramid. Two fingers zoom too, and one finger moves around.
 * showPyramid(s, words) puts it over the game and resolves when the player closes it. The words are SIZE in js/data/nile20.js. */
import { calm, h } from '../core/dom.js';
import { forLevel } from '../core/play.js';
import { rich } from '../core/words.js';
import { hush, isReading, speak } from '../core/voice.js';
import { icon } from './icons.js';
import { person } from './people.js';
import { potPicture } from './potpaint.js';
import { frame, picture } from './studio.js';

export const HIGH = 147, WIDE = 230, KID = 1.3;                 // meters. KID is how tall the player is drawn
const REAL = 2300000, INK = '#1b1b1b';
/** The layers, from the ground up: [bottom, height]. The lowest is about 1.5 meters, and the top ones a little over half a meter. */
const LAYERS = (() => { const out = []; for (let y = 0, i = 0; y < HIGH - .2; i++) { const t = Math.max(.52, .56 + .93 * Math.exp(-i / 14) + (i % 23 === 11 ? .25 : 0)); out.push([y, Math.min(t, HIGH - y)]); y += t; } return out; })();
/** How high the pyramid is when a share `p` of its stone is laid. The bottom layers use the most. */
export const highAt = p => HIGH * (1 - Math.cbrt(1 - Math.min(1, p)));
const half = y => WIDE / 2 * (1 - y / HIGH);                    // from the middle to the edge, at a height
const chance = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Each stop: the middle of the view, and how many meters fit across and up. */
const STOPS = { block: { x: -21, y: 1.35, w: 4.6, t: 4 }, crew: { x: -15, y: 4.5, w: 17, t: 13 }, whole: { x: 0, y: 62, w: 262, t: 190 } };

/** `share` is how much of the pyramid is built, from 0 to 1. `who` is the player's character, and `crew` has the marks on their block. */
function scene(share, who, crew, onMove) {
  const el = h('canvas', { role: 'img', 'aria-label': 'The pyramid, with you standing in front of it' }), ctx = el.getContext('2d');
  const top = LAYERS.filter(([y, t]) => y + t <= highAt(share) + .01 || share >= 1), built = share <= 0 ? 0 : Math.max(LAYERS[0][1], top.length ? top.at(-1)[0] + top.at(-1)[1] : 0), rows = LAYERS.filter(([y]) => y < built - .01), white = share >= 1;
  let W = 0, H = 0, view = null, job = 0, name = 'block', kid = null, rock = null;
  /** Turns an SVG picture into one that a canvas can draw. */
  const load = (pic, w, h, then) => { pic.setAttribute('width', w); pic.setAttribute('height', h); const img = new Image(); img.onload = () => { then(img); draw(); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(pic)); };
  load(person(who, { face: 'face-happy' }), 480, 680, i => { kid = i; });
  if (crew) load(potPicture({ shape: 'block', marks: crew.marks }), 900, 558, i => { rock = i; });
  const stop = n => { const s = STOPS[n], k = Math.min(W / s.w, H / s.t); return { x: s.x, y: s.y, k }; };
  const X = x => W / 2 + (x - view.x) * view.k, Y = y => H / 2 - (y - view.y) * view.k;
  const limit = v => { const a = stop('whole').k * .8, b = stop('block').k * 1.8; v.k = Math.max(a, Math.min(b, v.k)); v.x = Math.max(-150, Math.min(150, v.x)); v.y = Math.max(0, Math.min(150, v.y)); return v; };

  function stoneRow([y0, t], i) {
    const k = view.k, a = -half(y0), b = -a, y = Y(y0 + t), tall = t * k;
    if (y > H || y + tall < 0) return;
    const l = Math.max(X(a), -5), r = Math.min(X(b), W + 5);
    if (r <= l) return;
    ctx.fillStyle = white ? '#fbf4e2' : ['#eed9a4', '#e9d199', '#f1deae'][i % 3]; ctx.fillRect(l, y, r - l, tall + .6);
    if (tall < 2.2) return;
    ctx.strokeStyle = white ? '#cfc3a4' : tall > 14 ? INK : '#a98c55'; ctx.lineWidth = Math.min(4, Math.max(.6, tall / (white ? 60 : 28)));
    ctx.beginPath(); ctx.moveTo(l, y + tall); ctx.lineTo(r, y + tall);
    if (tall > 5) {                                               // the gaps between blocks. Each layer has its own widths, always the same
      const step = t * 1.55, from = Math.floor((view.x - W / 2 / k) / step) - 1, to = Math.ceil((view.x + W / 2 / k) / step) + 1;
      for (let n = from; n <= to; n++) { const x = (n + (i % 2) / 2 + chance(n, i) * .36) * step; if (x > a + .3 && x < b - .3) { ctx.moveTo(X(x), y); ctx.lineTo(X(x), y + tall); } }
    }
    ctx.stroke();
    if (tall > 50 && !white) {                                    // chisel marks, when a block is big on the screen
      ctx.strokeStyle = '#b9975a'; ctx.lineWidth = 2; ctx.beginPath();
      for (let x = Math.ceil((view.x - W / 2 / k) * 2) / 2; x < view.x + W / 2 / k; x += .5) if (x > a && x < b) { const c = chance(x * 2, i), py = y + tall * (.2 + c * .6); ctx.moveTo(X(x), py); ctx.lineTo(X(x + .1 + c * .1), py - 3); }
      ctx.stroke();
    }
  }
  /** A studio picture standing at x, y. `size` is the height in meters of the studio's whole frame. */
  const stand = (key, anim, x, y, size, time) => { if (size * view.k > 3) frame(ctx, key, anim, X(x), Y(y), size * view.k, calm() ? 0 : time); };

  function draw(time = 0) {
    if (!view || !W) return;
    const d = el.width / W, k = view.k;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#6cc3e6'); sky.addColorStop(1, '#d8f0f5');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const ground = Y(0);
    // the plan: how big it is going to be
    if (!white) { ctx.beginPath(); ctx.moveTo(X(-WIDE / 2), ground); ctx.lineTo(X(0), Y(HIGH)); ctx.lineTo(X(WIDE / 2), ground); ctx.fillStyle = '#fff8e360'; ctx.fill(); ctx.setLineDash([9, 8]); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]); }
    // the ramp, only while there is something to climb
    if (built > 2 && !white) { const e = half(built); ctx.beginPath(); ctx.moveTo(X(e - 3), Y(built)); ctx.lineTo(X(e + built * 4), ground + 1); ctx.lineTo(X(half(0) - 8), ground + 1); ctx.fillStyle = '#c99a5a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.min(4, Math.max(1.4, k * .1)); ctx.stroke(); }
    rows.forEach(stoneRow);
    if (built) { ctx.beginPath(); ctx.moveTo(X(-half(0)), ground); ctx.lineTo(X(-half(built)), Y(built)); if (built < HIGH) ctx.lineTo(X(half(built)), Y(built)); ctx.lineTo(X(half(0)), ground); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.fillStyle = '#efc57a'; ctx.fillRect(0, ground, W, Math.max(0, H - ground)); ctx.fillStyle = INK; ctx.fillRect(0, ground - 1.5, W, 3);
    // before the first layer, one block waits beside the player
    if (!built && !crew) { const w = 2.3, t = LAYERS[0][1]; ctx.fillStyle = '#eed9a4'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1, k * .03); ctx.fillRect(X(-21), Y(t), w * k, t * k); ctx.strokeRect(X(-21), Y(t), w * k, t * k); }
    for (const [i, x] of [-13, -6.5, 1].entries()) stand('stone_haulers', white ? 'cheer' : 'pull', x, -.5 - i * .1, 3.5, time + i * 300);
    stand('stonecutter', white ? 'cheer' : 'work', -17.4, -.1, 2.3, time);
    if (built > 2 && !white) for (const x of [-.55, 0, .5]) stand('stone_haulers', 'pull', half(built) * x, built, 3.5, time);
    // the block with the crew's mark, as high as the lowest layer. In the picture the block is 166 of 186 units high
    if (rock) { const u = LAYERS[0][1] / 166 * k; ctx.drawImage(rock, X(-21.6), Y(-.1) - 176 * u, 300 * u, 186 * u); }
    // the player, always 1.3 meters tall
    const kh = KID * k, x = X(-22.2), y = Y(-.12);
    if (kid && kh > 5) ctx.drawImage(kid, x - kh * .357, y - kh * 1.01, kh * .714, kh * 1.02);
    if (kh < 60) {
      const len = 34, tip = y - Math.max(kh, 3) - 5; ctx.beginPath(); ctx.moveTo(x, tip); ctx.lineTo(x - 11, tip - 15); ctx.lineTo(x - 4.5, tip - 15); ctx.lineTo(x - 4.5, tip - len); ctx.lineTo(x + 4.5, tip - len); ctx.lineTo(x + 4.5, tip - 15); ctx.lineTo(x + 11, tip - 15); ctx.closePath();
      ctx.fillStyle = '#ffc93c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke();
      tag('You', x, tip - len - 14);
    }
    // a ruler beside whatever is in view: a block up close, and the finished height from far away
    if (k > 45) ruler(crew ? -18.95 : -19.5, 0, LAYERS[0][1], '1.5 meters', !!crew); else if (H / k > 150) ruler(WIDE / 2 - 4, 0, HIGH, '147 meters');
  }
  function tag(text, x, y) {
    ctx.font = '800 16px Grandstander, Andika, sans-serif'; const w = ctx.measureText(text).width + 16, l = Math.max(4, Math.min(W - w - 4, x - w / 2));
    ctx.beginPath(); ctx.roundRect(l, y - 13, w, 26, 9); ctx.fillStyle = '#fff8e3'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, l + w / 2, y + 1);
  }
  function ruler(x, y0, y1, text, above) {
    const px = X(x), a = Y(y0), b = Y(y1);
    for (const [w, c] of [[7, '#fff'], [3, INK]]) { ctx.beginPath(); ctx.moveTo(px, a); ctx.lineTo(px, b); for (const y of [a, b]) { ctx.moveTo(px - 8, y); ctx.lineTo(px + 8, y); } ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    tag(text, px, above ? b - 24 : (a + b) / 2);
  }
  /** Zooms so that the middle glides the way a camera would: fast when far out, slow when close. */
  function go(n, quick) {
    name = n; cancelAnimationFrame(job);
    const to = stop(n), from = view; onMove(n);
    if (!from || quick || calm()) { view = to; draw(); loop(); return; }
    const start = performance.now(), time = 1100 + 420 * Math.abs(Math.log(to.k / from.k));
    const tick = now => {
      const p = Math.min(1, (now - start) / time), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, k = from.k * (to.k / from.k) ** e, f = Math.abs(to.k - from.k) < 1e-6 ? e : (1 / k - 1 / from.k) / (1 / to.k - 1 / from.k);
      view = { k, x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f }; draw(now);
      if (el.isConnected) job = p < 1 ? requestAnimationFrame(tick) : requestAnimationFrame(loop);
    };
    job = requestAnimationFrame(tick);
  }
  let last = 0;
  function loop(now = 0) { cancelAnimationFrame(job); if (calm() || !el.isConnected) return; if (now - last > 80) { last = now; draw(now); } job = requestAnimationFrame(loop); }

  // One finger moves, two fingers zoom, and so does a mouse wheel
  const down = new Map();
  const zoom = (f, cx, cy) => { const wx = view.x + (cx - W / 2) / view.k, wy = view.y - (cy - H / 2) / view.k, k = limit({ ...view, k: view.k * f }).k; view = limit({ k, x: wx - (cx - W / 2) / k, y: wy + (cy - H / 2) / k }); };
  const at = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const spread = () => { const [a, b] = [...down.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); down.set(e.pointerId, at(e)); loop(); });
  el.addEventListener('pointermove', e => {
    if (!down.has(e.pointerId) || down.size > 2) return;
    const was = down.get(e.pointerId), now = at(e), gap = down.size === 2 && spread(); down.set(e.pointerId, now);
    if (gap) { const [a, b] = [...down.values()]; zoom(spread() / Math.max(1, gap), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } else view = limit({ k: view.k, x: view.x - (now[0] - was[0]) / view.k, y: view.y + (now[1] - was[1]) / view.k });
    draw(performance.now());
  });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, e => down.delete(e.pointerId));
  el.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(job); zoom(Math.exp(-e.deltaY / 400), ...at(e)); draw(performance.now()); loop(); }, { passive: false });
  new ResizeObserver(() => { W = el.clientWidth; H = el.clientHeight; if (!W) return; const d = Math.min(2.5, devicePixelRatio || 1); el.width = W * d; el.height = H * d; go(name, true); }).observe(el);
  return { el, go, get view() { return view; } };
}

/** Opens the screen over the game. `label` is on the button that closes it. `back` is the game's Back button, when this
 * screen is a page of its own. */
export function showPyramid(s, T, label = 'Back to the map', back = null) {
  return new Promise(done => {
    const g = s.g, share = g.blocks / g.need, high = Math.round(highAt(share)), so = share >= 1 ? T.so.all : high > 2 ? T.so.some : g.blocks ? T.so.first : T.so.none, ramp = share < 1 && high > 2 ? forLevel(T.so.ramp, s.level) : '';
    const fill = w => w.replace('{me}', Math.round(HIGH / KID)).replace('{high}', high).replace('{done}', Math.floor(share * 100)).replace('{real}', (Math.round(REAL / g.need / 100) * 100).toLocaleString('en-US'));
    const words = h('p', { class: 'words', 'aria-live': 'polite' }); let text = '';
    const buttons = T.stops.map(([id, name, art]) => h('button', { type: 'button', 'data-stop': id, onclick: () => view.go(id) }, art === 'pyramid' ? picture('pyramid_stage_5', null, 'icon', true) : icon(art), h('span', {}, name)));
    const view = scene(share, s.p.who, g.crew, id => {
      const next = fill(forLevel(T[id], s.level)) + (id === 'whole' ? ' ' + fill(forLevel(so, s.level)) + ramp : id === 'block' && g.crew ? ' ' + forLevel(T.mark, s.level).replace('{crew}', g.crew.name) : ''); if (next === text) return;
      text = next; words.replaceChildren(...rich(text).filter(Boolean));
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stop === id)));
      if (isReading()) speak(text); else hush();
    });
    const close = () => { hush(); box.remove(); if (s.alive()) done(); };
    const box = h('section', { class: 'bigpyramid', 'aria-label': T.title }, view.el, h('div', { class: 'under' },
      h('div', { class: 'said' }, words, h('button', { class: 'hear', type: 'button', 'aria-label': 'Read this to me', onclick: () => speak(text) }, icon('speaker'))),
      h('div', { class: 'stops', role: 'group', 'aria-label': 'How close to look' }, buttons), h('div', { class: back ? 'withback' : '' }, back, h('button', { class: 'big', type: 'button', onclick: close }, label))));
    document.getElementById('app').append(box);
    box.view = view;                                              // for the tests
  });
}
