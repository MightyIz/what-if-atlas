/* The What If Atlas: small helpers for building the page.
 * TAG: CORE-DOM */

/** Makes an element: h('button', { class: 'big', onclick }, 'Play'). Text is always plain text, never HTML. */
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter(k => k != null && k !== false));
  return el;
}

/** Turns SVG text written in this game's own files into an element. Never pass it a player's words. */
export function svg(text) {
  const t = document.createElement('template');
  t.innerHTML = text.trim();
  return t.content.firstElementChild;
}

export const $ = id => document.getElementById(id);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let timer;
export function toast(text) {
  $('toast').textContent = text;
  $('toast').className = 'on';
  clearTimeout(timer);
  timer = setTimeout(() => { $('toast').className = ''; }, 4500);
}
