/* The What If Atlas: the pots for the flood soil experiment, cut open to show the soil.
 * TAG: ART-POTS
 * How much water each soil keeps is a simple model: about 1 part for sand and 3 for flood mud,
 * close to the figures in docs/FACTS.md (fact "soil"). */
import { svg, calm } from '../core/dom.js';
const INK = '#1b1b1b';
export const SOILS = {
  sand: { name: 'Desert sand', keeps: 1, fill: '#f3cf7f', dot: '#c99a4a', wet: '#d9ad58', tall: 46 },
  mix: { name: 'Half and half', keeps: 2, fill: '#b98d57', dot: '#5a3a28', wet: '#8f6a3e', tall: 100 },
  mud: { name: 'Flood mud', keeps: 3, fill: '#6b4632', dot: '#3f2819', wet: '#4a2f20', tall: 158 },
};
const plant = (t, good) => {
  const c = good ? '#4d8a2c' : '#a99442', bend = good ? 0 : 26;
  const stem = `M100 212Q${100 + bend / 3} ${212 - t / 2} ${100 + bend} ${212 - t}`;
  const leaf = [.3, .55, .78].map((k, i) => { const y = 212 - t * k, s = i % 2 ? 1 : -1, r = 10 + t * .2; return `<path d="M${100 + bend * k} ${y}q${s * r * .6} ${good ? -r * .7 : r * .2} ${s * r} ${good ? -r * .2 : r * .8}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${100 + bend * k} ${y}q${s * r * .6} ${good ? -r * .7 : r * .2} ${s * r} ${good ? -r * .2 : r * .8}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`; }).join('');
  const ear = t > 120 ? [-1, 1].map(s => [0, 12, 24].map(e => `<ellipse cx="${100 + s * 6}" cy="${212 - t - e}" rx="6" ry="9" transform="rotate(${s * 24} ${100 + s * 6} ${212 - t - e})" fill="#f3bd3c" stroke="${INK}" stroke-width="3"/>`).join('')).join('') : '';
  return `<g class="grow"><path d="${stem}" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="${stem}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>${leaf}${ear}</g>`;
};

export function pot(id) {
  const s = SOILS[id], dots = Array.from({ length: 18 }, (_, i) => `<circle cx="${50 + (i * 47) % 100}" cy="${222 + (i * 31) % 74}" r="${id === 'sand' ? 4 : 2.2}" fill="${s.dot}"/>`).join('');
  const el = svg(`<svg class="pot" viewBox="0 118 200 276" aria-hidden="true">
    <path d="M28 196H172L152 318Q100 330 48 318Z" fill="#c8693f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path id="soil" d="M40 208H160L143 307Q100 316 57 307Z" fill="${s.fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${dots}
    <g id="plant"><ellipse cx="100" cy="222" rx="6" ry="9" fill="#f3bd3c" stroke="${INK}" stroke-width="3"/></g>
    <g id="drops"></g>
    <path id="caught" d="" fill="#4fb3d9"/>
    <path d="M36 344H164V376Q100 390 36 376Z" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></svg>`);
  const q = x => el.querySelector(x), run = 4 - s.keeps;            // of 4 cups poured, this many run through
  return {
    el, keeps: s.keeps,
    async pour(wait) {
      q('#drops').innerHTML = `<g class="pour"><path d="M80 150v34M100 132v44M120 150v34" stroke="#4fb3d9" stroke-width="9" stroke-linecap="round"/></g>`;
      await wait(calm() ? 20 : 800);
      q('#soil').setAttribute('fill', s.wet);
      q('#drops').innerHTML = `<g class="drip"><path d="M80 326v8${run > 1 ? 'M100 328v10M120 326v8' : ''}" stroke="#4fb3d9" stroke-width="8" stroke-linecap="round"/></g>`;
      await wait(calm() ? 20 : 900);
      q('#drops').innerHTML = '';
      const y = 378 - run * 10;
      q('#caught').setAttribute('d', `M39 ${y}H161V375Q100 386 39 375Z`);
    },
    grow() { el.setAttribute('viewBox', '0 10 200 384'); q('#plant').innerHTML = plant(s.tall, id !== 'sand'); },
  };
}
