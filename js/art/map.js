/* The What If Atlas: the map board.
 * TAG: ART-MAP
 * Shows a cartoon map from assets/map and places buttons, labels and moving water on it by
 * real longitude and latitude. The maps are built by tools/build_map.py (see docs/MAPS.md). */
import { h, svg, calm } from '../core/dom.js';
import { iconShape } from './icons.js';

let maps;
export const loadMaps = async () => { maps = await (await fetch('assets/map/projection.json')).json(); };

/** Longitude and latitude to map units. */
export function spot(name, lon, lat) {
  const m = maps[name], x = (lon + 180) / 360, y = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2;
  return [(x - m.x0) * m.k, (y - m.y0) * m.k];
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
    board.append(h('span', { class: 'label ' + (l.kind || ''), style: `left:${x / m.w * 100}%;top:${y / m.h * 100}%` }, l.name));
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
