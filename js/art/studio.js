/* The What If Atlas: moving pictures from Iz's cartoon studio.
 * TAG: ART-STUDIO
 * assets/studio/manifest.json lists them: name, animations, and the point that stands on the ground.
 * To bring in new or changed art, see "Art from the studio" in docs/CODE.md. */
import { svg, calm } from '../core/dom.js';
import { get, loadPictures } from '../core/load.js';
import { pageOf } from '../data/words.js';

const art = {}, sheets = {};
/** Marks a picture that has a page in the encyclopedia, so that a tap can open it (js/core/words.js). */
const tag = key => pageOf(key) && `data-item="${pageOf(key)}"`;
const src = g => `assets/studio/${g.folder}/${g.key}.png`;

export async function loadStudio() {
  const { graphics } = await get('assets/studio/manifest.json');
  for (const g of graphics) art[g.key] = g;
  loadPictures(graphics.map(src), (img, i) => { sheets[graphics[i].key] = img; });                    // starts loading, so nothing pops in late
}

/** The sheet, moved along one frame at a time by the `frames` rule in css/style.css. `anim` null keeps it still. */
function film(g, anim, once) {
  const row = Math.max(0, g.animations.findIndex(a => a.key === anim)), a = g.animations[row], time = a.frames / a.fps;
  const move = anim ? `class="film${once ? ' once' : ''}" style="--to:${-(a.frames - 1) * g.cell.w}px;animation-duration:${time.toFixed(2)}s;animation-timing-function:steps(${a.frames},jump-none)${once ? '' : `;animation-delay:${(-Math.random() * time).toFixed(2)}s`}"` : '';
  return `<image href="${src(g)}" y="${-row * g.cell.h}" width="${g.sheet.w}" height="${g.sheet.h}" ${move}/>`;
}

/** SVG text for a picture standing with its foot at x, y. `size` is the studio's whole frame, so the art itself is a bit smaller. */
export function sprite(key, x, y, size, anim = 'idle', { once = false } = {}) {
  const g = art[key], k = size / g.frameSize, { cell, anchor } = g;
  return `<svg ${tag(key)} x="${x + (cell.x - anchor.x * g.frameSize) * k}" y="${y + (cell.y - anchor.y * g.frameSize) * k}" width="${cell.w * k}" height="${cell.h * k}" viewBox="0 0 ${cell.w} ${cell.h}">${film(g, anim, once)}</svg>`;
}

/** The same picture as an element of its own, for lists and cards. `tight` leaves out the empty room its animations need. */
export function picture(key, anim = null, name = 'icon', tight = false, once = false) {
  const g = art[key], b = tight ? g.still : { ...g.cell, x: 0, y: 0 };
  return svg(`<svg ${tag(key)} class="${name}" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><svg width="${g.cell.w}" height="${g.cell.h}">${film(g, anim, once)}</svg></svg>`);
}

/** Draws one frame on a canvas, standing with its foot at x, y. `time` in milliseconds picks the frame. */
export function frame(ctx, key, anim, x, y, size, time = 0) {
  const g = art[key], img = sheets[key], k = size / g.frameSize, { cell, anchor } = g, row = Math.max(0, g.animations.findIndex(a => a.key === anim)), a = g.animations[row];
  if (!img) return;                                                                                        // not loaded yet
  ctx.drawImage(img, Math.floor(time / 1000 * a.fps) % a.frames * cell.w, row * cell.h, cell.w, cell.h, x + (cell.x - anchor.x * g.frameSize) * k, y + (cell.y - anchor.y * g.frameSize) * k, cell.w * k, cell.h * k);
}

/** Whether a picture's name is a studio graphic, and not an icon. */
export const isStudio = key => key in art;

/** How long one run of an animation takes, in milliseconds. */
export const runTime = (key, anim) => { const a = art[key].animations.find(x => x.key === anim); return calm() ? 0 : a.frames / a.fps * 1000; };
