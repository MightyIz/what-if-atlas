/* The What If Atlas: the map board.
 * TAG: ART-MAP
 * Shows a cartoon map from assets/map and places buttons, labels and moving water on it by
 * real longitude and latitude. The maps are built by tools/build_map.py (see docs/MAPS.md). */
import { get } from '../core/load.js';
import { h, svg, calm } from '../core/dom.js';
import { iconShape } from './icons.js';
import { rich } from '../core/words.js';

let maps, nile;
export const loadMaps = async () => { [maps, nile] = await Promise.all(['projection', 'nile'].map(async f => get(`assets/map/${f}.json`))); };
/** The river on the map of Egypt, as points from south to north (tools/river_line.py). */
export const nileLine = () => nile;

/** Longitude and latitude to map units. */
export function spot(name, lon, lat) {
  const m = maps[name], x = (lon + 180) / 360, y = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2;
  return [(x - m.x0) * m.k, (y - m.y0) * m.k];
}

/** A map that fills the whole screen, edge to edge. Each place has a pin and its name, and either can be tapped.
 * focus: [west, south, east, north] is always in view, clear of the card. `room` keeps only that much height free for the words, for a long map
 * on a phone: then an open card may cover the south, and plain sand may show under the words. places: [{ id, name, at, side: 'left' | 'right' | 'above' }]. */
export function fullMap(name, { places, labels = [], focus, alt, onPick, room = 0 }) {
  const m = maps[name], pct = at => { const [x, y] = spot(name, ...at); return `left:${x / m.w * 100}%;top:${y / m.h * 100}%`; };
  const pins = {}, chips = {};
  const board = h('div', { class: 'sheet' }, h('img', { src: `assets/map/${name}.svg`, alt, draggable: 'false' }),
    labels.map(l => h('span', { class: 'label on-' + l.kind, style: pct(l.at) }, rich(l.name, { spell: 'never' }))),
    places.map(p => pins[p.id] = h('span', { class: 'pin', style: pct(p.at), 'aria-hidden': 'true', onclick: () => pick(p.id) })),
    places.map(p => chips[p.id] = h('button', { class: `chip side-${p.side}`, type: 'button', style: pct(p.at), 'aria-pressed': 'false', onclick: () => pick(p.id) }, p.name)));
  const el = h('div', { class: 'atlas' + (room ? ' sandy' : '') }, board);
  let locked = false;
  const pick = id => { if (!locked) onPick(id); };
  /** Sizes the map so it covers the screen and the focus sits in the part the card leaves free. */
  function fit() {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    const beside = W >= 960 && W > H, freeW = W - (beside ? 420 : 0), freeH = H - (beside ? 0 : room || Math.min(330, H * .5));
    const [x0, y0] = spot(name, focus[0], focus[3]), [x1, y1] = spot(name, focus[2], focus[1]);
    const k = Math.max(Math.min(freeW / (x1 - x0), freeH / (y1 - y0)), W / m.w, room ? 0 : H / m.h);
    const keep = (v, room) => Math.min(0, Math.max(room, v));
    const left = keep(freeW / 2 - (x0 + x1) / 2 * k, W - m.w * k), y = freeH / 2 - (y0 + y1) / 2 * k, top = room ? Math.min(0, y) : keep(y, H - m.h * k);
    board.style.cssText = `width:${m.w * k}px;height:${m.h * k}px;left:${left}px;top:${top}px`;
    // A sea's name shows only when all of it fits
    const all = el.getBoundingClientRect();
    for (const l of board.querySelectorAll('.label')) { const b = l.getBoundingClientRect(); l.style.visibility = b.left < all.left || b.right > all.right || b.top < all.top || b.bottom > all.bottom ? 'hidden' : ''; }
  }
  new ResizeObserver(fit).observe(el);
  return {
    el,
    /** Highlights one place and no other. Pass null for none. */
    select(id) { for (const k in chips) { chips[k].setAttribute('aria-pressed', String(k === id)); pins[k].classList.toggle('on', k === id); } },
    lock() { locked = true; },
    /** The button with a place's name, and the sheet that everything on the map lies on. */
    chip: id => chips[id], sheet: board,
  };
}

/** places: [{ id, name, at: [lon, lat], chip: [dx, dy] in % of the map }]. onPick(id) runs on a tap. */
export function mapBoard(name, { places = [], labels = [], alt, onPick } = {}) {
  const m = maps[name];
  const over = svg(`<svg class="over" viewBox="0 0 ${m.w} ${m.h}" aria-hidden="true"></svg>`);
  const add = s => { over.insertAdjacentHTML('beforeend', s); return over.lastElementChild; };
  const board = h('div', { class: 'map', style: `aspect-ratio:${m.w}/${m.h}` }, h('img', { src: `assets/map/${name}.svg`, alt }), over);
  board.style.setProperty('--shape', m.w / m.h);
  for (const l of labels) {
    const [x, y] = spot(name, ...l.at);
    board.append(h('span', { class: 'label on-' + l.kind, style: `left:${x / m.w * 100}%;top:${y / m.h * 100}%` }, rich(l.name, { spell: 'never' })));
  }
  const chips = {};
  for (const p of places) {
    const [x, y] = spot(name, ...p.at), cx = x + p.chip[0] * m.w / 100, cy = y + p.chip[1] * m.h / 100;
    add(`<path d="M${x} ${y}L${cx} ${cy}" stroke="#1b1b1b" stroke-width="5"/>`);
    add(`<circle cx="${x}" cy="${y}" r="13" fill="#d8483e" stroke="#1b1b1b" stroke-width="5"/>`);
    chips[p.id] = h('button', { class: 'chip', type: 'button', style: `left:${cx / m.w * 100}%;top:${cy / m.h * 100}%`, onclick: () => onPick?.(p.id) }, p.name);
    board.append(chips[p.id]);
  }
  return {
    el: board,
    mark(id, cls) { chips[id].classList.add(cls); },
    lock() { for (const c of Object.values(chips)) c.disabled = true; },
    /** Rain over Ethiopia, then the flood running down to the sea. */
    async flood(wait) {
      const pts = m.flood, d = 'M' + pts.map(p => p.join(' ')).join('L'), [x, y] = pts[0];
      add(`<g class="bob"><g transform="translate(${x - 75} ${y - 130}) scale(2.3)">${iconShape('rain')}</g></g>`);
      await wait(900);
      const line = add(`<path d="${d}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`);
      const n = line.getTotalLength();
      line.style.strokeDasharray = n; line.style.strokeDashoffset = n;
      if (!calm()) {
        line.getBoundingClientRect();
        line.style.transition = 'stroke-dashoffset 5s linear';
      }
      line.style.strokeDashoffset = 0;
      await wait(calm() ? 50 : 5200);
    },
  };
}
