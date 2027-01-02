/* The What If Atlas: draws the fish that families eat, a Nile tilapia.
 * TAG: ART-FISH
 * Run: node tools/draw_fish.cjs     Needs Playwright with Chromium, and Python with Pillow.
 * The studio's Fish has a person's face, which looked strange as food in the basket. This one is a plain fish, until the studio has
 * redrawn it. It takes the place of the studio's sheet, with the same frames and moves. tools/pack_art.py puts the studio's fish back,
 * so run this again after it, until the studio's own fish is redrawn. */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const DIR = path.join(__dirname, '..', 'assets', 'studio'), INK = '#1b1b1b', W = 413, H = 288;

/** The fish in its cell, facing left. `tail` and `turn` are in degrees, `up` in pixels. */
const fish = (tail, turn = 0, up = 0) => {
  const line = `stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"`, thin = `fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"`;
  const body = 'M26 168C60 108 128 78 192 82C246 86 284 118 306 148L306 186C280 216 236 244 184 244C120 244 62 218 26 168Z';
  return `<g transform="translate(0 ${-up}) rotate(${turn} 200 165)">
    <g transform="rotate(${tail} 298 167)"><path d="M296 150C330 136 352 112 380 104C372 142 372 190 384 230C352 222 330 198 296 184Z" fill="#e58a5c" ${line}/><path d="M324 158L358 134M326 168H360M324 178L358 202" ${thin}/></g>
    <path d="M118 96C136 58 172 46 204 52C240 58 270 84 286 126L250 124Z" fill="#e58a5c" ${line}/><path d="M152 84L160 62M184 78L192 56M216 84L230 66M244 98L260 86" ${thin}/>
    <path d="M196 238C206 262 232 270 252 262C250 246 254 232 262 220Z" fill="#e58a5c" ${line}/>
    <clipPath id="b"><path d="${body}"/></clipPath><path d="${body}" fill="#8fae9c"/>
    <g clip-path="url(#b)"><path d="M0 190C80 226 240 232 330 180V290H0Z" fill="#dfe6cf"/>${[168, 204, 240, 274].map(x => `<path d="M${x} 76Q${x + 16} 130 ${x} 188" fill="none" stroke="#5f8273" stroke-width="13" stroke-linecap="round"/>`).join('')}</g>
    <path d="${body}" fill="none" ${line}/>
    <path d="M126 102Q154 164 122 226" ${thin} style="stroke-width:7"/><path d="M26 168Q44 176 56 172" ${thin} style="stroke-width:7"/>
    <circle cx="82" cy="142" r="14" fill="#fff6cf" stroke="${INK}" stroke-width="6"/><circle cx="82" cy="142" r="6" fill="${INK}"/>
    <path d="M150 170C172 158 196 164 206 182C190 200 166 200 150 186Z" fill="#e58a5c" ${line} style="stroke-width:7"/></g>`;
};
const wave = (i, n, size) => Math.sin(i / n * Math.PI * 2) * size;
const idle = i => fish(wave(i, 12, 9)), flop = i => fish(wave(i, 7, 20), wave(i, 14, 9), Math.max(0, wave(i, 14, 22)));

(async () => {
  const cells = [[12, idle], [14, flop]].flatMap(([n, draw], row) => Array.from({ length: n }, (_, i) => `<svg x="${i * W}" y="${row * H}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${draw(i)}</svg>`)).join('');
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W * 14, height: H * 2 } });
  await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W * 14}" height="${H * 2}" style="display:block">${cells}</svg>`);
  await page.screenshot({ path: path.join(DIR, 'item/fish/fish.png'), omitBackground: true }); await browser.close();
  require('child_process').execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nf = sys.argv[1]\nImage.open(f).convert("RGBA").quantize(96, method=Image.Quantize.FASTOCTREE).save(f, optimize=True)', path.join(DIR, 'item/fish/fish.png')]);   // a smaller file
  const file = path.join(DIR, 'manifest.json'), all = JSON.parse(fs.readFileSync(file)), g = all.graphics.find(x => x.key === 'fish');
  g.about = 'A plain Nile tilapia seen from the side, with striped scales and orange fins. Drawn by tools/draw_fish.cjs.'; g.still = { x: 18, y: 42, w: 374, h: 228 };
  fs.writeFileSync(file, JSON.stringify(all, null, 1) + (fs.readFileSync(file, 'utf8').endsWith('\n') ? '\n' : ''));
})();
