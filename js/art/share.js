/* The What If Atlas: sharing out the harvest. A big food basket, the families, and the store room.
 * TAG: ART-SHARE
 * Players drag each piece of food to a family or the store room. A tap sends a piece where it is needed most.
 * Food can be taken back again until the player is done. */
import { svg, calm } from '../core/dom.js';
import { family, friend, friendDefs } from './people.js';
import { runTime, sprite } from './studio.js';
import { dragging } from '../core/drag.js';

const INK = '#1b1b1b', W = 700;
const ART = { wheat: 'wheat_bundle', fish: 'fish' };
/** One piece of food, with its middle at x, y. */
const piece = (kind, x, y, size, turn = 0, anim = null) => `<g transform="rotate(${turn} ${x} ${y})">${sprite(ART[kind], x, y, size, anim)}</g>`;
const badge = (x, y, n) => `<circle cx="${x}" cy="${y}" r="29" fill="#fff8e3" stroke="${INK}" stroke-width="5"/><text x="${x}" y="${y + 11}" text-anchor="middle" font-size="32" font-weight="800">${n}</text>`;
/** Where the pieces sit above the basket's rim, back row first, so the last one is on top. */
const PILE = [[-46, -66], [0, -72], [46, -66], [-84, -38], [-30, -44], [30, -44], [84, -38], [-100, -8], [-52, -10], [0, -12], [52, -10], [100, -8]];
/** The studio's three store rooms: which one to show for this much food. */
const roomFor = n => n ? n < 8 ? 'store_room_half_full' : 'store_room_full' : 'store_room_empty';

/** families: how many. basket: list of 'wheat' and 'fish'. store: pieces already saved. eats: pieces each family needs.
 * onChange() runs after every move. onFull() runs when food is offered to a family that has enough. */
export function shareScene({ families, basket, store, eats, who, onChange, onFull }) {
  const food = [...basket], saved = Array(store).fill('wheat'), plates = Array.from({ length: families }, () => []);
  // Up to four families stand in one row, five or six in two. The basket and the store room follow below
  const perRow = families > 4 ? 3 : families, rows = Math.ceil(families / perRow), big = families < 4, ch = big ? 236 : 180, tall = big ? 136 : 98, top = 20;
  const cell = i => { const r = Math.floor(i / perRow), w = W / Math.min(perRow, families - r * perRow); return { x: (i % perRow) * w, y: top + r * ch, w, h: ch }; };
  // The basket stands in the middle, with the player on its left and the store room on its right
  const foot = top + rows * ch + 276, X = 300, B = { x: X - 160, y: foot - 254, w: 320, h: 266 }, STORE = { x: 474, y: foot - 246, w: 222, h: 306 }, SX = 586, H = foot + 66;
  const el = svg(`<svg class="board sharing" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="The food basket, the families and the store room">
    <defs>${friendDefs(who)}</defs>
    <rect x="-1500" y="-1500" width="3700" height="3800" fill="#f3cf7f"/>
    <g fill="#c99a4a">${Array.from({ length: 60 }, (_, i) => `<circle cx="${-560 + (i * 317) % 1800}" cy="${(i * 173) % (foot - 60)}" r="4"/>`).join('')}</g>
    <path d="M-1500 ${foot - 34}Q200 ${foot - 70} 2200 ${foot - 30}V2300H-1500Z" fill="#8ac653"/>
    <ellipse cx="${X}" cy="${foot - 2}" rx="170" ry="16" fill="#00000026"/><ellipse cx="${SX}" cy="${foot - 2}" rx="104" ry="12" fill="#00000026"/>
    ${friend(66, foot + 8, 158)}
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

  /** Changes a part of the picture only when it is different, so the other animations run on. */
  const last = {};
  const put = (id, html, key = html) => { if (last[id] === key) return false; last[id] = key; q(id).innerHTML = html; return true; };
  q('#s-people').innerHTML = plates.map((_, i) => `<g id="s-plate${i}"></g><g id="s-family${i}"></g>`).join('');
  q('#s-basket').innerHTML = `<g id="s-back"></g><g id="s-food"></g><g id="s-front"></g><g id="s-count"></g>`;
  q('#s-store').innerHTML = `<g id="s-room"></g><g id="s-sign"></g>`;
  const weave = wobble => { for (const [id, key] of [['#s-back', 'food_basket'], ['#s-front', 'food_basket_front']]) q(id).innerHTML = sprite(key, X, foot, 430, wobble ? 'wobble' : 'idle', { once: true }); };
  weave();
  let resting;

  /** `fresh` is the place that food was just put, and `from` is where it was taken. */
  function draw(fresh, from) {
    plates.forEach((p, i) => name(i, `Family ${i + 1}: ${p.length} of ${eats} pieces of food`)); name('basket', `Food basket: ${food.length} pieces`); name('store', `Store room: ${saved.length} pieces`);
    plates.forEach((plate, i) => {
      const c = cell(i), mid = c.x + c.w / 2, full = plate.length >= eats, y = c.y + tall, mood = full ? 'happy' : plate.length && !outOfFood() ? 'idle' : 'hungry';
      put('#s-plate' + i, `<rect x="${c.x + 6}" y="${c.y - 6}" width="${c.w - 12}" height="${c.h - 6}" rx="22" fill="${full ? '#cfe88f' : '#fff8e3'}" fill-opacity="${full ? .95 : .55}" stroke="${INK}" stroke-width="4"/>`
        + Array.from({ length: eats }, (_, k) => { const x = mid + (k - (eats - 1) / 2) * 66, py = y + 36; return `<circle cx="${x}" cy="${py}" r="28" fill="#fff" stroke="${INK}" stroke-width="4" ${plate[k] ? '' : 'stroke-dasharray="9 8"'}/>` + (plate[k] ? piece(plate[k], x, py, 70) : ''); }).join(''));
      if (last['#s-family' + i] !== mood) put('#s-family' + i, family(i, mid, y, big ? 184 : 134, mood), mood);
    });
    const rim = foot - 117;
    put('#s-food', food.slice(-PILE.length).map((k, i) => piece(k, X + PILE[i][0], rim + PILE[i][1] - (k === 'fish' ? 26 : 0), 146, PILE[i][0] / 5)).join(''));
    put('#s-count', badge(X, foot - 42, food.length));
    if (from === 'basket') weave(true);
    const room = roomFor(saved.length), dropped = fresh === 'store';
    if (dropped || last['#s-room'] !== room) {
      q('#s-room').innerHTML = sprite(room, SX, foot, 330, dropped ? 'bounce' : 'idle', { once: dropped }); last['#s-room'] = room;
      clearTimeout(resting);
      if (dropped) resting = setTimeout(() => { q('#s-room').innerHTML = sprite(last['#s-room'], SX, foot, 330); }, runTime(room, 'bounce'));
    }
    put('#s-sign', `<rect x="${SX - 96}" y="${foot + 10}" width="192" height="44" rx="12" fill="#fff8e3" stroke="${INK}" stroke-width="4"/><text x="${SX}" y="${foot + 42}" text-anchor="middle" font-size="29" font-weight="800">Store room</text>` + badge(SX + 82, foot - 206, saved.length));
  }
  const change = (id, from) => { draw(id, from); onChange?.(); };
  /** Moves the top piece from one place to another. */
  const give = (from, to) => { pile(to).push(pile(from).pop()); change(to, from); };

  let locked = false;
  const { letGo } = dragging(el, {
    grab: target => { const id = target.closest('[data-spot]')?.dataset.spot, from = id === undefined ? null : isNaN(id) ? id : +id; return !locked && from !== null && pile(from).length ? { from, kind: pile(from).at(-1) } : null; },
    lift: d => { pile(d.from).pop(); draw(); q('#s-air').innerHTML = `<g class="ghost">${piece(d.kind, 0, -34, 170, 0, d.kind === 'fish' ? 'flop' : 'bounce')}</g>`; },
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
        if (!calm()) { q('#s-air').innerHTML = piece(kind, 0, 0, 146); q('#s-air').animate([{ transform: `translate(${x0}px, ${y0 - 40}px)` }, { transform: `translate(${x1}px, ${y1}px)` }], { duration: 110 }); }
        await wait(calm() ? 1 : 110);
      }
      q('#s-air').innerHTML = '';
    },
  };
}
