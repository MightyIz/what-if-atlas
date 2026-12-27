/* The What If Atlas: sharing out the harvest. A big food basket, the families, and the store room.
 * TAG: ART-SHARE
 * Players drag each piece of food to a family or the store room. A tap sends a piece where it is needed most.
 * Food can be taken back again until the player is done. */
import { svg, calm } from '../core/dom.js';
import { iconShape } from './icons.js';
import { crowdDefs, family } from './people.js';
import { dragging } from '../core/drag.js';

const INK = '#1b1b1b', W = 700;
const line = (d, w = 5, f = 'none', c = INK) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** One piece of food, centered on x, y. */
const piece = (kind, x, y, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s}) translate(-32 -32)">${iconShape(kind)}${kind === 'wheat' ? `<path d="M19 45Q32 50 45 45" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M19 45Q32 50 45 45" fill="none" stroke="#d8483e" stroke-width="4" stroke-linecap="round"/>` : ''}</g>`;
const badge = (x, y, n) => `<circle cx="${x}" cy="${y}" r="29" fill="#fff8e3" stroke="${INK}" stroke-width="5"/><text x="${x}" y="${y + 11}" text-anchor="middle" font-size="32" font-weight="800">${n}</text>`;
/** Where the pieces sit in the basket, from the bottom up, so the last one is on top. */
const PILE = [[-92, 4], [-46, 8], [0, 10], [46, 8], [92, 4], [-70, -30], [-24, -34], [24, -34], [70, -30], [-46, -64], [0, -70], [46, -64]];

const basketBack = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="152" ry="38" fill="#7a4c22" stroke="${INK}" stroke-width="6"/>`;
const basketFront = (x, y) => line(`M${x - 152} ${y}Q${x} ${y + 66} ${x + 152} ${y}L${x + 116} ${y + 104}Q${x} ${y + 142} ${x - 116} ${y + 104}Z`, 6, '#c98d45')
  + `<path d="M${x + 60} ${y + 32}Q${x + 112} ${y + 24} ${x + 146} ${y + 8}L${x + 114} ${y + 100}Q${x + 86} ${y + 116} ${x + 46} ${y + 121}Z" fill="#a8702f"/>`
  + line(`M${x - 141} ${y + 34}Q${x} ${y + 98} ${x + 141} ${y + 34}M${x - 129} ${y + 68}Q${x} ${y + 126} ${x + 129} ${y + 68}`, 4)
  + line([-100, -60, -20, 20, 60, 100].map(d => `M${x + d} ${y + 34 - Math.abs(d) * .16}L${x + d * .78} ${y + 128 - Math.abs(d) * .14}`).join(''), 3.5)
  + line(`M${x - 152} ${y}Q${x} ${y + 66} ${x + 152} ${y}`, 16) + line(`M${x - 152} ${y}Q${x} ${y + 66} ${x + 152} ${y}`, 7, 'none', '#e2b06a');

const storeRoom = ({ x, y, w, h }) => line(`M${x + 24} ${y + 62}H${x + w - 24}V${y + h}H${x + 24}Z`, 6, '#d9a566') + line(`M${x + 58} ${y + h - 4}V${y + 84}H${x + w - 58}V${y + h - 4}Z`, 5, '#5a3a28')
  + `<path d="M${x + 58} ${y + h - 8}V${y + h - 26}Q${x + w / 2} ${y + h - 42} ${x + w - 58} ${y + h - 26}V${y + h - 8}Z" fill="#c98d45" stroke="${INK}" stroke-width="4"/>`
  + line(`M${x - 8} ${y + 76}Q${x + 40} ${y + 6} ${x + 92} ${y + 2}H${x + w - 92}Q${x + w - 40} ${y + 6} ${x + w + 8} ${y + 76}Q${x + w / 2} ${y + 90} ${x - 8} ${y + 76}Z`, 6, '#b98a45')
  + line(Array.from({ length: 9 }, (_, i) => `M${x + 40 + i * 45} ${y + 70}l${(4 - i) * 3} -34`).join(''), 3.5);

/** families: how many. basket: list of 'wheat' and 'fish'. store: pieces already saved. eats: pieces each family needs.
 * onChange() runs after every move. onFull() runs when food is offered to a family that has enough. */
export function shareScene({ families, basket, store, eats, who, onChange, onFull }) {
  const food = [...basket], saved = Array(store).fill('wheat'), plates = Array.from({ length: families }, () => []);
  // Up to four families stand in one row, five or six in two. The basket and the store room follow below
  const perRow = families > 4 ? 3 : families, rows = Math.ceil(families / perRow), big = families < 4, ch = big ? 236 : 180, tall = big ? 136 : 98, top = 20;
  const cell = i => { const r = Math.floor(i / perRow), w = W / Math.min(perRow, families - r * perRow); return { x: (i % perRow) * w, y: top + r * ch, w, h: ch }; };
  const by = top + rows * ch + 116, B = { x: W / 2 - 160, y: by - 108, w: 320, h: 244 }, STORE = { x: 130, y: by + 142, w: 440, h: 196 }, H = STORE.y + 210;
  const el = svg(`<svg class="board sharing" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="The food basket, the families and the store room">
    <defs>${crowdDefs(['face-happy', 'face', 'face-sad'], who)}</defs>
    <rect x="-1500" y="-1500" width="3700" height="3800" fill="#f3cf7f"/>
    <path d="M-1500 ${STORE.y + 120}Q200 ${STORE.y + 70} 2200 ${STORE.y + 126}V2300H-1500Z" fill="#8ac653"/>
    <g fill="#c99a4a">${Array.from({ length: 60 }, (_, i) => `<circle cx="${-560 + (i * 317) % 1800}" cy="${(i * 173) % 640}" r="4"/>`).join('')}</g>
    <ellipse cx="${W / 2}" cy="${by + 116}" rx="200" ry="34" fill="#00000022"/>
    <g id="s-people"></g><g id="s-store"></g><g id="s-basket"></g><g id="s-hits"></g><rect class="aim" rx="22" style="display:none"/><g id="s-air"></g></svg>`);
  const q = s => el.querySelector(s);

  const spots = () => [{ id: 'basket', ...B }, { id: 'store', ...STORE }, ...plates.map((_, i) => ({ id: i, ...cell(i) }))];
  const pile = id => id === 'basket' ? food : id === 'store' ? saved : plates[id];
  const over = p => spots().find(s => p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h)?.id;
  const takes = id => id === 'basket' || id === 'store' || plates[id].length < eats;
  const middle = id => { const s = spots().find(x => x.id === id); return [s.x + s.w / 2, s.y + s.h / 2]; };
  const outOfFood = () => !food.length && !saved.length;

  // Touch areas sit on top and are never redrawn: if the thing under a finger is replaced, the browser drops the drag
  q('#s-hits').innerHTML = spots().map(s => `<rect data-spot="${s.id}" role="button" tabindex="0" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="transparent"/>`).join('');
  const name = (id, words) => q(`[data-spot="${id}"]`).setAttribute('aria-label', words);

  function draw(fresh) {
    plates.forEach((p, i) => name(i, `Family ${i + 1}: ${p.length} of ${eats} pieces of food`)); name('basket', `Food basket: ${food.length} pieces`); name('store', `Store room: ${saved.length} pieces`);
    q('#s-people').innerHTML = plates.map((plate, i) => {
      const c = cell(i), mid = c.x + c.w / 2, full = plate.length >= eats, y = c.y + tall;
      return `<g><rect x="${c.x + 6}" y="${c.y - 6}" width="${c.w - 12}" height="${c.h - 6}" rx="22" fill="${full ? '#cfe88f' : '#fff8e3'}" fill-opacity="${full ? .95 : .55}" stroke="${INK}" stroke-width="4"/>`
        + `<g class="${full && fresh === i ? 'hop' : ''}">${family(i, mid, y, tall - 8, full ? 'face-happy' : outOfFood() ? 'face-sad' : 'face')}</g>`
        + Array.from({ length: eats }, (_, k) => { const x = mid + (k - (eats - 1) / 2) * 66, py = y + 34; return `<circle cx="${x}" cy="${py}" r="28" fill="#fff" stroke="${INK}" stroke-width="4" ${plate[k] ? '' : 'stroke-dasharray="9 8"'}/>` + (plate[k] ? piece(plate[k], x, py, .72) : ''); }).join('') + '</g>';
    }).join('');
    const x = W / 2, shown = food.slice(-PILE.length);
    q('#s-basket').innerHTML = `<g>${basketBack(x, by)}${shown.map((k, i) => piece(k, x + PILE[i][0], by + PILE[i][1] - 8, 1.12, PILE[i][0] / 5)).join('')}${basketFront(x, by)}${badge(x, by + 88, food.length)}</g>`;
    const inside = saved.slice(0, 16);
    q('#s-store').innerHTML = `<g>${storeRoom(STORE)}${inside.map((k, i) => piece(k, STORE.x + 88 + (i % 8) * 38, STORE.y + 156 - Math.floor(i / 8) * 34, .74)).join('')}<rect x="${W / 2 - 104}" y="${STORE.y + 14}" width="208" height="46" rx="12" fill="#fff8e3" stroke="${INK}" stroke-width="4"/><text x="${W / 2}" y="${STORE.y + 47}" text-anchor="middle" font-size="30" font-weight="800">Store room</text>${badge(STORE.x + STORE.w - 8, STORE.y + 132, saved.length)}</g>`;
  }
  const change = id => { draw(id); onChange?.(); };
  /** Moves the top piece from one place to another. */
  const give = (from, to) => { pile(to).push(pile(from).pop()); change(to); };

  let locked = false;
  const { letGo } = dragging(el, {
    grab: target => { const id = target.closest('[data-spot]')?.dataset.spot, from = id === undefined ? null : isNaN(id) ? id : +id; return !locked && from !== null && pile(from).length ? { from, kind: pile(from).at(-1) } : null; },
    lift: d => { pile(d.from).pop(); draw(); q('#s-air').innerHTML = `<g class="ghost">${piece(d.kind, 0, -26, 1.7)}</g>`; },
    move(d, p) {
      q('.ghost').setAttribute('transform', `translate(${p.x} ${p.y})`);
      const id = over(p), aim = q('.aim'), ok = id !== undefined && id !== d.from && takes(id);
      aim.style.display = ok ? '' : 'none';
      if (ok) { const s = spots().find(x => x.id === id); for (const [k, v] of Object.entries({ x: s.x + 4, y: s.y - 8, width: s.w - 8, height: s.h })) aim.setAttribute(k, v); }
    },
    back: d => { pile(d.from).push(d.kind); q('#s-air').innerHTML = ''; q('.aim').style.display = 'none'; draw(); },
    drop(d, p) { const to = over(p); if (to === undefined || to === d.from) return; if (takes(to)) give(d.from, to); else onFull?.(); },
  });
  const tap = e => {
    const id = e.target.closest('[data-spot]')?.dataset.spot;
    if (locked || (id !== 'basket' && id !== 'store') || !pile(id).length) return;
    const hungry = plates.findIndex(p => p.length < eats);
    if (hungry >= 0) give(id, hungry); else if (id === 'basket') give('basket', 'store');
  };
  el.addEventListener('click', tap);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(e); } });
  draw();

  return {
    el,
    hungry: () => plates.filter(p => p.length < eats).length,
    left: () => food.length,
    outOfFood,
    lock() { locked = true; letGo(); },
    /** Sends everything still in the basket to the store room, one piece after another. */
    async storeRest(wait) {
      const [x0, y0] = middle('basket'), [x1, y1] = middle('store');
      while (food.length) {
        const kind = food.at(-1); give('basket', 'store');
        if (!calm()) { q('#s-air').innerHTML = piece(kind, 0, 0, 1.3); q('#s-air').animate([{ transform: `translate(${x0}px, ${y0 - 40}px)` }, { transform: `translate(${x1}px, ${y1}px)` }], { duration: 110 }); }
        await wait(calm() ? 1 : 110);
      }
      q('#s-air').innerHTML = '';
    },
  };
}
