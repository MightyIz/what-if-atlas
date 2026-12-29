/* The What If Atlas: dragging things in a picture, by finger or mouse.
 * TAG: CORE-DRAG
 * Used by the playable map (huts) and the food basket. Points are in the picture's own units.
 * The caller gives: grab(target, point) returns the thing under the finger, or null if nothing can be dragged there;
 * lift(thing), move(thing, point), drop(thing, point) and back(thing), which puts it down again whatever happens. */
export function dragging(el, { grab, lift, move, drop, back }) {
  let held = null;
  const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse());
  const letGo = () => { const h = held; held = null; if (h?.up) back(h.thing); };
  el.addEventListener('mousedown', e => e.preventDefault());                              // a tap must not leave a focus box behind
  el.addEventListener('pointerdown', e => {
    if (held) return;
    const thing = grab(e.target, at(e));
    if (thing != null) held = { thing, id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  el.addEventListener('pointermove', e => {
    if (held?.id !== e.pointerId) return;
    if (!held.up) {
      if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < 8) return;                 // a short move still counts as a tap
      el.setPointerCapture(e.pointerId); held.up = true; lift(held.thing);
    }
    move(held.thing, at(e));
  });
  el.addEventListener('pointerup', e => {
    if (held?.id !== e.pointerId) return;
    const { thing, up } = held, point = at(e);
    letGo();
    if (up) drop(thing, point);
  });
  el.addEventListener('pointercancel', letGo);
  el.addEventListener('touchmove', e => { if (held) e.preventDefault(); }, { passive: false });   // the page must not scroll meanwhile
  return { letGo };
}
