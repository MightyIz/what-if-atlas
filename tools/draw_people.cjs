#!/usr/bin/env node
/* The What If Atlas: draws the Nile villagers and the players' characters.
 * TAG: ART-PEOPLE
 *
 * Follows the rules of Iz Style from Iz's cartoon studio: window eyes with eyelids
 * a shade lighter than the skin, tall head, curly nose, big grin, mitten hands, and
 * eyebrows in front of everything. Moving parts are named the way the studio names them.
 *
 * Usage: node tools/draw_people.cjs      (writes assets/art/<name>.svg)
 */
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'art');
const INK = '#1b1b1b';
const L = (d, w = 5, f = 'none') => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const tube = (d, c, w = 11) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 9}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const lighter = (hex, k = .22) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');
const part = (id, pivot, body, hidden) => `<g data-part="${id}" data-pivot="${pivot}"${hidden ? ' style="display:none"' : ''}>${body}</g>`;

// --- FACES: eyebrows, pupils and mouth for each feeling -------------------------
function faces(p) {
  const brow = (a, b) => [a, b].map(d => tube(d, p.brow || p.hair, 7)).join('');
  const eyes = (dy = 0, r = 8.5) => [205, 231].map(x => `<circle cx="${x}" cy="${160 + dy}" r="${r}" fill="${INK}"/><circle cx="${x + 3}" cy="${157 + dy}" r="2.6" fill="#fff"/>`).join('');
  const f = {
    'face': eyes() + L('M186 187H242Q240 208 214 208Q188 208 186 187Z', 4.5, '#7c1f2b') + '<path d="M191 189.500H237L235 196H193Z" fill="#fff"/>' + brow('M178 88Q191 79 203 86', 'M226 86Q238 79 250 88'),
    'face-happy': L('M194 164Q203 151 212 164M222 164Q231 151 240 164') + L('M182 184H246Q244 212 214 212Q184 212 182 184Z', 4.5, '#7c1f2b') + '<path d="M187 186.500H241L239 194H189Z" fill="#fff"/><path d="M200 209Q214 197 228 209Q214 212 200 209Z" fill="#e8717c"/>' + brow('M177 82Q190 70 203 78', 'M226 78Q239 70 252 82'),
    'face-sad': eyes(3) + L('M194 206Q214 188 234 206') + brow('M178 92L203 79', 'M226 79L251 92'),
    'face-surprised': eyes(-1, 6.5) + `<ellipse cx="214" cy="198" rx="11" ry="13" fill="#7c1f2b" stroke="${INK}" stroke-width="4.500"/>` + brow('M178 78Q191 64 203 74', 'M226 74Q238 64 251 78'),
  };
  return Object.entries(f).map(([k, v], i) => part(k, '214,160', v, i > 0)).join('') +
    part('blink', '214,160', `<rect x="170" y="148" width="88" height="24" fill="${lighter(p.skin)}" stroke="${INK}" stroke-width="5"/>` + L('M195 161Q204 167 213 161M222 161Q231 167 240 161', 4), true);
}

// --- HAIR: `back` goes behind the head, `front` in front of it ---------------------
const curl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="$H" stroke="${INK}" stroke-width="5"/>` + L(`M${x - r * .4} ${y + 2}q${r * .4} ${-r * .8} ${r * .7} 0`, 2.5);
const HAIR = {
  bob: { back: L('M140 110Q118 160 128 226Q150 240 168 224V120Z', 5, '$H') + L('M136 150v60M147 150v70', 2),
    front: L('M143 122Q138 48 206 48Q272 48 270 118Q240 100 206 104Q170 106 143 122Z', 5, '$H') + L('M165 106q4 -30 24 -46M206 100V56M246 104q-4 -30 -20 -44', 2) },
  curls: { back: curl(140, 128, 20) + curl(136, 160, 17), front: [[150, 98, 20], [166, 74, 21], [194, 60, 22], [224, 61, 21], [249, 77, 20], [264, 102, 16]].map(c => curl(...c)).join('') },
  braids: { back: [0, 1, 2, 3].map(i => `<ellipse cx="${134 - i}" cy="${172 + i * 20}" rx="13" ry="12" fill="$H" stroke="${INK}" stroke-width="5"/>`).join('') + L('M123 246h20v10h-20z', 4, '$A'),
    front: L('M143 128Q136 50 206 49Q272 50 270 112Q246 82 208 78Q168 84 143 128Z', 5, '$H') + L('M208 76V52M176 88q2 -20 14 -32M240 88q-4 -20 -14 -32', 2.5) },
  bun: { back: '', front: `<circle cx="196" cy="34" r="22" fill="$H" stroke="${INK}" stroke-width="5"/>` + L('M186 34q10 -14 20 0', 2.5) + L('M143 124Q138 50 206 50Q272 50 269 112Q244 84 206 82Q166 86 143 124Z', 5, '$H') + L('M180 52h34v8h-34z', 4, '$A') },
  short: { back: '', front: L('M143 118Q140 48 206 47Q270 48 270 108L252 88L238 96L222 84L206 94L188 84L172 98L160 92Z', 5, '$H') },
  tuft: { back: '', front: L('M145 104Q148 56 206 55Q262 56 267 102Q236 84 206 84Q172 84 145 104Z', 5, '$H') + L('M196 56Q176 30 198 18Q196 34 212 26Q226 20 230 34Q214 38 218 56Z', 5, '$H') },
  long: { back: L('M142 104Q104 180 122 262Q150 276 176 256V120Z', 5, '$H') + L('M130 160q-6 50 0 94M144 160q-4 50 2 100', 2.5),
    front: L('M143 124Q138 48 206 48Q272 48 270 116Q250 78 206 76Q166 82 143 124Z', 5, '$H') + L('M206 74V52', 2.5) },
};

// --- WHOLE FIGURE ----------------------------------------------------------------------
function person(p) {
  const kid = p.kid, hip = kid ? 276 : 298, foot = kid ? 318 : 352, hem = kid ? 296 : (p.kilt ? 312 : 330);
  const lid = lighter(p.skin), dark = p.trim, h = HAIR[p.style];
  const paint = s => s.replaceAll('$H', p.hair).replaceAll('$A', p.accent);
  const leg = x => tube(`M${x} ${hip}Q${x - 3} ${(hip + foot) / 2} ${x} ${foot}`, p.skin, 12) + L(`M${x - 13} ${foot + 1}Q${x + 2} ${foot - 7} ${x + 14} ${foot + 1}Q${x + 30} ${foot + 6} ${x + 32} ${foot + 18}H${x - 14}Z`, 5, p.skin);
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${p.skin}" stroke="${INK}" stroke-width="5"/><ellipse cx="${x + 9}" cy="${y - 9}" rx="5" ry="7.500" fill="${p.skin}" stroke="${INK}" stroke-width="4"/>`;
  const arm = (x, r) => `<g transform="rotate(${r} ${x} 236)">` + tube(`M${x} 236q-6 27 0 ${kid ? 36 : 48}`, p.skin) + (p.bare ? '' : L(`M${x - 12} 229Q${x} 220 ${x + 12} 229L${x + 15} 254Q${x} 260 ${x - 15} 254Z`, 5, p.cloth)) + hand(x, kid ? 278 : 290) + '</g>';
  const torso = p.bare
    ? L(`M178 230Q205 220 234 230L238 272H174Z`, 5, p.skin) + L(`M172 266H240L250 ${hem}Q206 ${hem + 10} 162 ${hem}Z`, 5, p.cloth) + L(`M171 264H241V276H171Z`, 4.5, dark) + L(`M198 280L194 ${hem + 2}M216 280L222 ${hem + 2}`, 3)
    : L(`M176 230Q205 219 236 230L${kid ? 246 : 252} ${hem}Q206 ${hem + 10} ${kid ? 166 : 160} ${hem}Z`, 5, p.cloth) + L(`M${kid ? 167 : 161} ${hem - 11}Q206 ${hem - 1} ${kid ? 245 : 251} ${hem - 11}V${hem}Q206 ${hem + 11} ${kid ? 166 : 160} ${hem}Z`, 4.5, dark) + L(`M172 264Q206 272 242 264V275Q206 283 171 275Z`, 4.5, p.accent);
  const head = h.back + `<circle cx="206" cy="150" r="9" fill="${p.skin}"/>` + L('M150 134Q127 128 128 152Q130 173 152 169Z', 5, p.skin) + L('M141 145Q133 148 138 159', 3)
    + L(p.head || 'M146 116Q148 58 206 57Q264 58 266 116L267 166Q264 217 207 217Q148 217 146 166Z', 5, p.skin)
    + (p.beard ? L('M146 164Q160 184 176 178Q186 180 192 184H238Q250 178 266 164Q270 236 208 240Q144 236 146 164Z', 5, p.hair) + L('M178 214v14M200 220v14M222 220v14M242 212v14', 2.5) : '')
    + `<rect x="170" y="112" width="88" height="36" fill="${lid}" stroke="${INK}" stroke-width="5"/>` + L('M214 112V148') + `<rect x="170" y="148" width="88" height="24" fill="#fff" stroke="${INK}" stroke-width="5"/>`
    + L('M204 180q3.400 -6 6.800 0q3.400 -6 6.800 0q3.400 -6 6.800 0', 4) + h.front;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kid ? '84 4 240 340' : '64 4 290 372'}">` + paint(
    part('leg-back', `188,${hip}`, leg(188)) + part('leg-front', `220,${hip}`, leg(220)) + part('arm-back', '176,236', arm(178, 24))
    + part('body', '205,302', tube('M206 212V230', p.skin, 9) + torso) + part('head', '206,218', head + faces(p))
    + part('arm-front', '234,236', arm(234, p.hold ? -48 : -24) + (p.hold ? `<g transform="translate(${p.hx || 276} ${p.hy || 268})">${HOLD[p.hold]}</g>` : ''))) + '</svg>\n';
}

// --- THINGS TO HOLD ------------------------------------------------------------------
const HOLD = {
  basket: L('M-30 -6Q0 -48 30 -6', 5) + [-18, -6, 6, 18].map(x => L(`M${x} -8V-34`, 4) + `<ellipse cx="${x}" cy="-38" rx="6" ry="12" fill="#f3bd3c" stroke="${INK}" stroke-width="4"/>`).join('') + L('M-34 -8H34L26 28Q0 36 -26 28Z', 5, '#c98d45') + L('M-31 6H31M-28 18H28M-14 -6L-10 30M14 -6L10 30', 2.5),
  hoe: L('M-4 90L4 -84', 13) + '<path d="M-4 90L4 -84" stroke="#8a5a30" stroke-width="6" stroke-linecap="round"/>' + L('M0 -84Q32 -92 46 -52Q22 -66 0 -66Z', 5, '#c79a5b'),
};

// --- WHO: add a character here ----------------------------------------------------------
const WHO = {
  'farmer-mother': { skin: '#a9683c', hair: '#47322a', style: 'braids', cloth: '#f4ead2', trim: '#d9a441', accent: '#d8483e', hold: 'basket', hx: 280, hy: 270 },
  'farmer-father': { skin: '#8f5530', hair: '#40302b', style: 'short', cloth: '#f4ead2', trim: '#2a9d8f', accent: '#2a9d8f', bare: true, kilt: true, beard: true, brow: '#40302b', hold: 'hoe', hx: 274, hy: 268 },
  'kid-reed': { kid: true, skin: '#8f5530', hair: '#47322a', style: 'tuft', cloth: '#5fae45', trim: '#3f7d2c', accent: '#f3bd3c' },
  'kid-lotus': { kid: true, skin: '#a9683c', hair: '#523527', style: 'braids', cloth: '#e86a92', trim: '#b8446c', accent: '#f3bd3c' },
  'kid-river': { kid: true, skin: '#c98c5c', hair: '#4a2d1c', style: 'curls', cloth: '#3f7fd0', trim: '#2a5a9c', accent: '#f4ead2' },
  'kid-sun': { kid: true, skin: '#7a4527', hair: '#40302b', style: 'bun', cloth: '#f3bd3c', trim: '#d08b1e', accent: '#d8483e' },
  'kid-clay': { kid: true, skin: '#e3b287', hair: '#7b4321', style: 'short', cloth: '#d8583e', trim: '#a53a26', accent: '#f4ead2' },
  'kid-night': { kid: true, skin: '#b9794a', hair: '#40302b', style: 'long', cloth: '#7a5bc0', trim: '#573c96', accent: '#f3bd3c' },
};
for (const [name, p] of Object.entries(WHO)) fs.writeFileSync(path.join(OUT, name + '.svg'), person(p));
console.log('Drew', Object.keys(WHO).join(', '));
