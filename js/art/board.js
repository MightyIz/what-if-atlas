/* The What If Atlas: the playable map, a tilted board of land tiles seen from above.
 * TAG: ART-BOARD
 * The land comes from js/data/land.js. Extra tiles are drawn past the edges, so the map fills any screen.
 * Layers, back to front: ground, mud, ditch, flood water, things (hills, huts, crops), marks, tap targets. */
import { svg, calm } from '../core/dom.js';
import { iconShape } from './icons.js';
import { family, farmer, friend, friendDefs } from './people.js';
import { sprite } from './studio.js';
import { dragging } from '../core/drag.js';
import { COLS, ROWS, LANDS, letter, level, everyTile } from '../data/land.js';

const INK = '#1b1b1b', TW = 100, TH = 84, SKY = 104;          // tile width and height, and room for the badges on top
const PAD = 5;                                               // extra tiles drawn past each edge
const COLOR = { w: '#4fb3d9', r: '#4fb3d9', d: '#f3cf7f', h: '#8ac653', c: '#e2ab61', g: '#8ac653' };
const line = (d, w = 4, f = 'none', c = INK) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const waves = (x, y) => line(`M${x + 16} ${y + 30}q7 -8 14 0t14 0t14 0M${x + 44} ${y + 62}q7 -8 14 0t14 0t14 0`, 4, 'none', '#ffffffb8');
const wet = k => k === 'w' || k === 'r';
/** The same tile always gets the same "random" number, so the land never changes. */
const chance = (r, c, n) => Math.abs(Math.imul(r * 73 + c * 151 + 977, 2654435761) >> 7) % n;

/** Any tile's letter, including the ones past the edges. */
function letterAt(site, r, c) {
  const land = LANDS[site], row = land.tiles[Math.max(0, Math.min(ROWS - 1, r))], out = c < 0 ? -c - 1 : c - COLS;
  let k = row[Math.max(0, Math.min(COLS - 1, c))];
  if (c < 0 || c >= COLS) { const side = c < 0 ? land.left : land.right; if (side.length > 1) k = side[Math.min(out, side.length - 1)]; }
  const inside = r >= 0 && r < ROWS && c >= 0 && c < COLS;
  return inside || !/[1-5hr]/.test(k) ? k : k === 'r' ? 'w' : 'g';
}

// --- Things that stand on a tile. Each is drawn from the tile's top left corner ---------------------------
const hill = (x, y, sandy) => line(`M${x + 3} ${y + 78}Q${x + 7} ${y + 12} ${x + 34} ${y + 2}Q${x + 50} ${y - 5} ${x + 67} ${y + 2}Q${x + 93} ${y + 12} ${x + 97} ${y + 78}Q${x + 50} ${y + 88} ${x + 3} ${y + 78}Z`, 4.5, sandy ? '#d9b75c' : '#a5cf5a')
  + `<path d="M${x + 72} ${y + 7}Q${x + 91} ${y + 16} ${x + 94} ${y + 76}Q${x + 80} ${y + 81} ${x + 68} ${y + 82}Q${x + 82} ${y + 42} ${x + 72} ${y + 7}Z" fill="${sandy ? '#b98f3e' : '#6fa83c'}"/>`
  + line(`M${x + 17} ${y + 34}Q${x + 21} ${y + 17} ${x + 34} ${y + 12}`, 5, 'none', sandy ? '#f0d891' : '#cfe88f');
const cliff = (x, y) => line(`M${x} ${y + 84}V${y + 6}L${x + 18} ${y - 8}L${x + 46} ${y}L${x + 72} ${y - 12}L${x + 100} ${y + 4}V${y + 84}Z`, 4.5, '#c98a50')
  + `<path d="M${x + 3} ${y + 34}V${y + 8}L${x + 19} ${y - 5}L${x + 46} ${y + 3}L${x + 72} ${y - 9}L${x + 97} ${y + 6}V${y + 34}Q${x + 50} ${y + 46} ${x + 3} ${y + 34}Z" fill="#e8b878"/>` + line(`M${x + 20} ${y + 50}V${y + 70}M${x + 47} ${y + 54}V${y + 76}M${x + 76} ${y + 48}V${y + 66}`, 3.5);
const palm = (x, y) => line(`M${x} ${y}Q${x + 7} ${y - 22} ${x + 2} ${y - 44}`, 11) + line(`M${x} ${y}Q${x + 7} ${y - 22} ${x + 2} ${y - 44}`, 5, 'none', '#b97845')
  + line(`M${x + 2} ${y - 44}Q${x - 14} ${y - 60} ${x - 28} ${y - 40}Q${x - 12} ${y - 46} ${x + 2} ${y - 44}Q${x + 16} ${y - 62} ${x + 32} ${y - 42}Q${x + 14} ${y - 48} ${x + 2} ${y - 44}Q${x - 8} ${y - 34} ${x - 14} ${y - 22}Q${x - 18} ${y - 42} ${x + 2} ${y - 44}Q${x + 18} ${y - 38} ${x + 20} ${y - 22}Q${x + 8} ${y - 32} ${x + 2} ${y - 44}Z`, 3.5, '#5fae3d');
const dune = (x, y) => line(`M${x} ${y}Q${x + 22} ${y - 6} ${x + 32} ${y - 24}Q${x + 42} ${y - 6} ${x + 64} ${y}Q${x + 32} ${y + 5} ${x} ${y}Z`, 3.5, '#fbe3a4') + `<path d="M${x + 32} ${y - 21}Q${x + 41} ${y - 5} ${x + 60} ${y - 1}L${x + 34} ${y}Z" fill="#dcae57"/>`;
const rocks = (x, y) => line(`M${x} ${y}Q${x + 2} ${y - 24} ${x + 20} ${y - 22}Q${x + 36} ${y - 20} ${x + 36} ${y}Z`, 3.5, '#c0a684') + line(`M${x + 28} ${y + 6}Q${x + 30} ${y - 10} ${x + 42} ${y - 8}Q${x + 52} ${y - 6} ${x + 52} ${y + 6}Z`, 3.5, '#d6c09f') + line(`M${x + 12} ${y - 8}l5 -7M${x + 19} ${y - 6}l4 -6`, 2.5);
const shrub = (x, y) => line(`M${x} ${y}V${y - 16}M${x} ${y - 6}L${x - 11} ${y - 20}M${x} ${y - 6}L${x + 11} ${y - 20}`, 3.5) + line(`M${x - 22} ${y - 20}Q${x - 24} ${y - 36} ${x - 6} ${y - 36}Q${x + 2} ${y - 44} ${x + 12} ${y - 36}Q${x + 26} ${y - 34} ${x + 22} ${y - 20}Q${x} ${y - 14} ${x - 22} ${y - 20}Z`, 3.5, '#9fae4a');
const reeds = (x, y) => [[20, 0], [34, 8], [50, -3], [66, 7], [80, 1]].map(([a, b]) => line(`M${x + a} ${y + 70 + b}q-3 -26 ${a % 4 ? 4 : -4} -44`, 7) + line(`M${x + a} ${y + 70 + b}q-3 -26 ${a % 4 ? 4 : -4} -44`, 3, 'none', '#5fae3d')).join('');
const tuft = (x, y) => line(`M${x} ${y}v-13M${x} ${y}q-2 -8 -9 -10M${x} ${y}q2 -8 9 -10`, 3.5);
const hut = (x, y) => `<g transform="translate(${x - 38} ${y - 68}) scale(1.2)">${iconShape('hut')}</g>`;
const sprouts = (x, y) => [[24, 36], [50, 32], [76, 36], [36, 62], [64, 62]].map(([a, b]) => { const d = `M${x + a} ${y + b}v-13m0 2q-12 0 -13 -11q12 -1 13 11q1 -12 13 -11q-1 11 -13 11Z`; return line(d, 7) + line(d, 2.5, '#9be05a', '#9be05a'); }).join('');
const wheat = (x, y, good) => [[22, 44], [48, 38], [74, 44], [34, 74], [62, 74]].map(([a, b]) => {
  const tall = good ? 38 : 17, c = good ? '#f3bd3c' : '#c9a765';
  return line(`M${x + a} ${y + b}q2 ${-tall / 2} 0 ${-tall}`, 4) + (good ? [0, 9].map(e => [-1, 1].map(k => `<ellipse cx="${x + a + k * 5}" cy="${y + b - tall + 6 - e}" rx="4.500" ry="7" transform="rotate(${k * 24} ${x + a + k * 5} ${y + b - tall + 6 - e})" fill="${c}" stroke="${INK}" stroke-width="2.500"/>`).join('')).join('')
    : `<ellipse cx="${x + a + 2}" cy="${y + b - tall}" rx="4" ry="6" fill="${c}" stroke="${INK}" stroke-width="2.500"/>`);
}).join('');

/** Wild animals of the river, and a fisher on the Faiyum lake: [studio graphic, animation, column, row of its feet, size]. They keep to water and reeds, where nobody builds. */
const RIVER_LIFE = {
  merimde: [['crocodile', 'swim', 6, 2.5, 122], ['ibis', 'peck', 5.5, 7.85, 92]],
  faiyum: [['crocodile', 'swim', 5.75, 7.75, 122], ['fisher', 'paddle', 1.1, 7.7, 128], ['ibis', 'walk', 3.5, 5.85, 92]],
  badari: [['crocodile', 'swim', 1, 5.6, 122], ['ibis', 'peck', 2.5, 2.85, 92]],
};
/** Water in front of a swimmer's legs. */
const ripple = (x, y) => `<path d="M${x - 46} ${y - 9}q8 -8 15 0t15 0t15 0t15 0t15 0t15 0V${y + 5}H${x - 46}Z" fill="#4fb3d9"/>` + line(`M${x - 46} ${y - 9}q8 -8 15 0t15 0t15 0t15 0t15 0t15 0`, 4, 'none', '#ffffffb8');
const riverLife = site => RIVER_LIFE[site].map(([key, anim, c, r, size]) => { const x = c * TW, y = SKY + r * TH; return `<g class="${anim === 'swim' || key === 'fisher' ? 'bob' : ''}">${sprite(key, x, y, size, anim)}${anim === 'swim' ? ripple(x, y) : ''}</g>`; }).join('');

const NAMES = { h: 'Hill', d: 'Desert' };

/** who: the player whose character stands with the first family. */
export function board(site, who) {
  const at = t => [t % COLS * TW, SKY + Math.floor(t / COLS) * TH], is = (r, c) => letterAt(site, r, c);
  let ground = '', far = '', floods = '';
  const inside = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < COLS;
  // The lowest flood that wets a tile: its own level, or for a hill or the land past the edges, its wettest neighbor's
  const wetAt = (r, c) => { const k = is(r, c); if (+k) return +k; if (k === 'g') return 3; if (k !== 'h') return 9; return Math.min(...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => { const n = is(r + a, c + b); return wet(n) ? 3 : +n || 9; })); };
  const things = {};
  for (let r = -PAD; r < ROWS + PAD; r++) for (let c = -PAD; c < COLS + PAD; c++) {
    const k = is(r, c), x = c * TW, y = SKY + r * TH, grass = +k > 0 || k === 'g', n = chance(r, c, 7);
    const sandy = k === 'h' && ![[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => +is(r + a, c + b) || wet(is(r + a, c + b)));
    ground += `<rect x="${x - .5}" y="${y - .5}" width="${TW + 1}" height="${TH + 1}" fill="${grass ? '#8ac653' : sandy ? COLOR.d : COLOR[k]}"/>`;
    if (!wet(k)) ground += (r + c) % 2 ? `<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="#fff" opacity=".1"/>` : '';
    else ground += waves(x + n * 3 - 8, y);
    if (grass) ground += tuft(x + 24 + n * 4, y + 34) + tuft(x + 74 - n * 3, y + 66);
    if (k === 'd') ground += n < 2 ? dune(x + 16 + n * 4, y + 54) : n === 2 ? rocks(x + 30, y + 54) : n === 3 && c > -PAD ? shrub(x + 52, y + 60) : `<path d="M${x + 24} ${y + 30}h.1M${x + 62} ${y + 22 + n}h.1M${x + 44} ${y + 58}h.1M${x + 80} ${y + 62}h.1" stroke="#c99a4a" stroke-width="6" stroke-linecap="round"/>`;
    // Ink where land meets water, with a bank facing the player. A thin line where grass meets sand
    if (!wet(k)) {
      if (wet(is(r + 1, c))) far += `<rect x="${x}" y="${y + TH - 3}" width="${TW}" height="15" fill="#a8743e"/>` + line(`M${x} ${y + TH - 3}h${TW}M${x} ${y + TH + 12}h${TW}`, 4);
      if (wet(is(r - 1, c))) far += line(`M${x} ${y}h${TW}`, 4);
      if (wet(is(r, c - 1))) far += line(`M${x} ${y}v${TH}`, 4);
      if (wet(is(r, c + 1))) far += line(`M${x + TW} ${y}v${TH}`, 4);
    }
    const w = wetAt(r, c);
    if (w < 9) floods += `<g class="wash" data-wet="${w}"${inside(r, c) ? ` data-t="${r * COLS + c}"` : ''}><rect x="${x - 4}" y="${y - 4}" width="${TW + 8}" height="${TH + (wet(is(r + 1, c)) ? 19 : 8)}" fill="#4fb3d9"/>${waves(x, y)}</g>`;
    let stand = '';
    if (k === 'h') stand = hill(x, y, sandy);
    if (k === 'c') stand = cliff(x, y);
    if (k === 'r') stand = reeds(x, y);
    if (!inside(r, c) && k === 'g' && n < 3) stand = palm(x + 40 + n * 10, y + 66);
    if (stand || inside(r, c)) things[r] = (things[r] || '') + `<g>${stand}</g>` + (inside(r, c) ? `<g data-on="${r * COLS + c}"></g>` : '');
  }
  const stand = Object.keys(things).map(Number).sort((a, b) => a - b).map(r => things[r]).join('');
  const el = svg(`<svg class="board" viewBox="0 0 ${COLS * TW} ${SKY + ROWS * TH + 14}" preserveAspectRatio="xMidYMin meet" role="group" aria-label="A map of your village's land, split into tiles">
    <defs>${friendDefs(who)}</defs><g>${ground}</g><g>${far}</g><g id="b-mud"></g><g id="b-ditch"></g><g>${floods}</g><g>${stand}</g>${site === 'faiyum' ? [[210, 40], [470, 90], [330, 160]].map(([x, y]) => `<g class="bob">${sprite('fish', x + 26, SKY + 5 * TH + y + 26, 74)}</g>`).join('') : ''}${riverLife(site)}<g id="b-marks"></g><g id="b-pops"></g><g id="b-hits"></g></svg>`);
  const q = s => el.querySelector(s), tiles = everyTile.map(() => ({ hut: false, family: 0, mud: false, crop: '', washed: false }));

  /** A family by its hut. The player stands with the first one, and the village child plays with the second. */
  const company = (i, x, foot, walking) => family(i, x + (i < 2 ? 38 : 50), foot, 78, walking ? 'walk' : 'idle') + (i === 0 ? friend(x + 84, foot + 3, 46) : i === 1 ? sprite('village_child', x + 82, foot + 3, 64, 'cheer') : '');
  /** Draws what stands on one tile again. `fresh` plays its little entrance. */
  function draw(t, fresh) {
    const [x, y] = at(t), g = tiles[t], up = letter(site, t) === 'h', foot = up ? y + 50 : y + 64;
    const shape = g.hut ? `<g ${g.washed ? `transform="rotate(-13 ${x + 50} ${foot}) translate(0 12)"` : ''}>${hut(x + 50, foot)}</g>` + (g.washed ? `<rect x="${x + 6}" y="${foot - 2}" width="88" height="20" rx="9" fill="#4fb3d9"/>` + line(`M${x + 8} ${foot}q7 -8 14 0t14 0t14 0t14 0t14 0t14 0`, 4, 'none', '#fff') : `<g class="${fresh ? 'arrive' : ''}">${company(g.family, x, foot + 17, fresh)}</g>`)
      : g.crop === 'seed' ? sprouts(x, y) : g.crop ? wheat(x, y, g.crop === 'good') : '';
    const helper = g.crop && t % 2 ? farmer(Math.floor(t / COLS) + t, x + 78, y + 86, 72, { seed: 'work', good: 'cheer', poor: 'idle' }[g.crop]) : '';               // people working in every other field
    const spot = q(`[data-on="${t}"]`);
    spot.innerHTML = shape && `<g class="${fresh ? (g.hut ? 'drop' : 'grow') : ''}">${shape}</g>${helper}`;
    if (fresh && g.hut) setTimeout(() => { if (g.hut && !g.washed && el.isConnected && !el.querySelector('.ghost')) draw(t); }, calm() ? 0 : 1300);          // they stop walking
  }
  const drawMud = () => {
    q('#b-mud').innerHTML = everyTile.filter(t => tiles[t].mud).map(t => { const [x, y] = at(t); return line(`M${x + 8} ${y + 18}Q${x + 14} ${y + 5} ${x + 34} ${y + 8}T${x + 72} ${y + 6}Q${x + 94} ${y + 8} ${x + 93} ${y + 34}T${x + 90} ${y + 72}Q${x + 74} ${y + 81} ${x + 52} ${y + 77}T${x + 14} ${y + 75}Q${x + 4} ${y + 58} ${x + 8} ${y + 18}Z`, 4, '#5a3a28') + line(`M${x + 20} ${y + 28}q12 -8 24 0M${x + 54} ${y + 22}q12 -7 24 0M${x + 26} ${y + 62}q12 -7 24 0M${x + 60} ${y + 58}q10 -7 20 0`, 3, 'none', '#8a6046'); }).join('');
  };

  let tap = null;
  const press = e => { const hit = e.target.closest('[data-tile]'); if (hit && tap) tap(+hit.dataset.tile); };
  el.addEventListener('click', press);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(e); } });

  // Dragging a hut. It rides just above the finger, so it stays in sight
  let drag = null;
  const under = p => { const c = Math.floor(p.x / TW), r = Math.floor((p.y - SKY) / TH); return r >= 0 && r < ROWS && c >= 0 && c < COLS ? r * COLS + c : -1; };
  const { letGo } = dragging(el, {
    grab: target => { const t = +(target.closest('[data-tile]')?.dataset.tile ?? -1); return drag?.from.includes(t) ? t : null; },
    lift(t) { q('#b-pops').insertAdjacentHTML('beforeend', `<rect class="aim" width="${TW - 6}" height="${TH - 6}" rx="16"/><g class="ghost">${hut(0, 0)}</g>`); q(`[data-on="${t}"]`).style.opacity = .3; },
    move(_, p) {
      const t = under(p), ok = drag.to.includes(t), aim = q('.aim');
      q('.ghost').setAttribute('transform', `translate(${p.x} ${p.y + 4}) scale(1.2)`);
      aim.style.display = ok ? '' : 'none';
      if (ok) { const [a, b] = at(t); aim.setAttribute('x', a + 3); aim.setAttribute('y', b + 3); }
    },
    back(t) { q('.ghost').remove(); q('.aim').remove(); q(`[data-on="${t}"]`).style.opacity = ''; },
    drop(from, p) { const t = under(p); if (drag?.to.includes(t)) drag.drop(from, t); },
  });

  return {
    el, tiles,
    /** Shows these huts and no others, each with its own family beside it. */
    huts(list, { fresh = null } = {}) {
      everyTile.forEach(t => { const had = tiles[t].hut; tiles[t].hut = list.includes(t); tiles[t].family = Math.max(0, list.indexOf(t)); tiles[t].washed = false; if (had || tiles[t].hut) draw(t, t === fresh); });
    },
    wreck(list) { list.forEach(t => { tiles[t].washed = true; draw(t); }); },
    /** Spreads the water over every tile up to this level, one level after another. `dry` tiles stay out of it. */
    flood(n, wait, dry = []) {
      el.querySelectorAll('.wash').forEach(g => { const w = +g.dataset.wet; g.style.transitionDelay = calm() ? '0s' : `${(n ? w - 1 : 5 - w) * .4}s`; g.classList.toggle('on', w <= n && !dry.includes(+(g.dataset.t ?? -1))); });
      return wait(calm() ? 30 : n ? 700 + n * 400 : 2400);
    },
    /** Leaves mud on the fields up to this level. */
    mud(n) { everyTile.forEach(t => { tiles[t].mud = level(site, t) <= n; tiles[t].crop = ''; }); drawMud(); },
    sow(t, on = true) { tiles[t].crop = on ? 'seed' : ''; draw(t, on); },
    grow() { everyTile.forEach(t => { if (tiles[t].crop) { tiles[t].crop = tiles[t].mud ? 'good' : 'poor'; draw(t, true); } }); },
    /** Cuts the wheat on a tile, and a label floats up. */
    cut(t, words) {
      const [x, y] = at(t); tiles[t].crop = ''; draw(t);
      q('#b-pops').insertAdjacentHTML('beforeend', `<g class="float">${sprite('wheat_bundle', x + 30, y + 40, 78, null)}<text x="${x + 76}" y="${y + 52}" text-anchor="middle" font-size="36">${words}</text></g>`);
    },
    clear() { everyTile.forEach(t => { tiles[t].mud = false; tiles[t].crop = ''; draw(t); }); drawMud(); q('#b-pops').innerHTML = ''; },
    /** A ditch from the river, through the low fields, to the highest ones. */
    ditch() {
      const next = t => [t - COLS, t + COLS, t % COLS ? t - 1 : -1, (t + 1) % COLS ? t + 1 : -1].filter(u => u >= 0 && u < COLS * ROWS);
      // Each field joins its wettest neighbor. At the river the ink stops at the bank and the blue runs on, so the ditch opens into it
      const depth = t => wet(letter(site, t)) ? 0 : level(site, t);
      const lines = open => everyTile.filter(t => level(site, t) <= 5).map(t => {
        const to = next(t).filter(u => depth(u) < depth(t)).sort((a, b) => depth(a) - depth(b))[0];
        if (to === undefined) return '';
        const [x, y] = at(t), [u, v] = at(to), k = depth(to) ? 1 : open;
        return `M${x + 50} ${y + 42}l${(u - x) * k} ${(v - y) * k}`;
      }).join('');
      q('#b-ditch').innerHTML = line(lines(.4), 24) + line(lines(.6), 15, 'none', '#4fb3d9');
    },
    /** Lets the player drag huts from the tiles in `from` to those in `to`. drop(from, to) runs on a good drop;
     * anywhere else, the hut goes back. pick() turns this off, so call it after. */
    drags(from, to, drop) { drag = { from, to, drop }; for (const t of from) q(`[data-tile="${t}"]`)?.classList.add('grab'); },
    /** Lets the player tap these tiles. `good` ones glow, to help the youngest. Pass null to stop. */
    pick(list, fn, good = []) {
      tap = fn; drag = null; letGo(); el.classList.toggle('picking', !!list);
      q('#b-marks').innerHTML = (list || []).map(t => { const [x, y] = at(t); return `<rect class="mark${good.includes(t) ? ' good' : ''}${tiles[t].hut || tiles[t].crop ? ' full' : ''}" x="${x + 6}" y="${y + 6}" width="${TW - 12}" height="${TH - 12}" rx="14"/>`; }).join('');
      q('#b-hits').innerHTML = (list || []).map(t => { const [x, y] = at(t), g = tiles[t]; return `<rect class="hit" data-tile="${t}" role="button" tabindex="0" aria-label="${g.hut ? 'Hut on ' : ''}${g.mud ? 'Muddy field' : NAMES[letter(site, t)] || 'Low field'}, row ${Math.floor(t / COLS) + 1}, column ${t % COLS + 1}" x="${x}" y="${y}" width="${TW}" height="${TH}"/>`; }).join('');
    },
  };
}
