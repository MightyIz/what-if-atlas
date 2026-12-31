/* The What If Atlas: loading files when the signal is weak.
 * TAG: LOAD
 * A picture that does not load must never show. Safari puts its small blue "missing picture" sign in its place, and stretches it over
 * a whole sheet of frames, so it looks like a blurry box that jumps around. Here such a picture is hidden, and tried again until it loads. */
const pause = n => new Promise(f => setTimeout(f, Math.min(15000, 500 * 2 ** n)));     // half a second, then 1, 2, 4 and so on, up to 15

/** Gets a file the game cannot start without. Keeps trying. `as` is 'json' or 'text'. */
export async function get(url, as = 'json') {
  for (let n = 0; ; n++) {
    try { const r = await fetch(url); if (r.ok) return await r[as](); } catch { /* no signal: try again below */ }
    await pause(n);
  }
}

const one = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

/** Loads pictures a few at a time, so that a weak signal is not asked for everything at once. `done(image, i)` runs as each one is ready. */
export function loadPictures(urls, done) {
  const todo = urls.map((url, i) => ({ url, i, n: 0 }));
  const worker = async () => {
    for (let t; (t = todo.shift());) {
      try { done(await one(t.url), t.i); } catch { await pause(t.n++); todo.push(t); }      // to the back of the line, so one bad picture does not hold up the rest
    }
  };
  for (let k = 0; k < 6; k++) worker();
}

/** Watches every picture on the page: hides one that fails, and puts a fresh copy in its place once it has loaded. */
export function watchPictures() {
  document.addEventListener('error', async ({ target: el }) => {
    const url = el instanceof HTMLImageElement ? el.getAttribute('src') : el instanceof SVGImageElement ? el.getAttribute('href') : '';
    if (!url || url.startsWith('data:')) return;
    const fresh = el.cloneNode(true);                                                       // asking the same element again does not load it again
    el.style.visibility = 'hidden';
    for (let n = 0; ; n++) {
      await pause(n);
      if (!el.isConnected) return;
      try { await one(url); break; } catch { /* no signal: try again */ }
    }
    el.replaceWith(fresh);
  }, true);
}
