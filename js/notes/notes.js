/* Project notes: a pencil on every screen that sends a change request straight to Claude.
 * TAG: NOTES
 * A separate piece. It imports nothing from the game, so it can move to another project with notes.css.
 * Only the artifact's owner sees it. How a note travels:
 *   1. It is saved in the artifact's database at notes/<id>, so it is never lost.
 *   2. The same tap sends it to Claude as a comment (`sendToClaude`), which wakes the chat that watches the artifact.
 *   3. Claude writes back to notes/<id>: status 'working', 'done' or 'question', plus `version` or `reply`.
 * The artifact must declare: comments {customAnchors: true}, and db with the rule {path: 'notes', read: 'owner', write: 'owner'}.
 * A note is { text, where, at, sent, status } and, later, { thread, version, reply }. */
const KEY = 'projectnotes.', KEEP = 30, LONGEST = 2000;
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
const recall = (k, fallback) => { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? fallback; } catch { return fallback; } };
const keep = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* this browser does not save */ } };
const use = name => window.claude?.use ? Promise.resolve(window.claude.use(name)).catch(() => null) : Promise.resolve(null);
const PENCIL = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 56L12 40L42 10L54 22L24 52Z" fill="#ffc93c"/><path d="M42 10L47 5Q51 2 55 6L58 9Q62 13 59 17L54 22Z" fill="#d8483e"/><path d="M8 56L12 40L24 52Z" fill="#fff6dc"/></svg>';
const STATUS = { new: 'New', working: 'Working', question: 'Question', done: 'Done' };

/** Cuts text to a number of bytes, since a comment holds at most 4 KB. */
function clip(text, most) {
  const bytes = new TextEncoder().encode(text);
  return bytes.length <= most ? text : new TextDecoder().decode(bytes.slice(0, most)).replace(/\uFFFD+$/, '') + '…';
}

/** Starts the pencil, if the owner is looking.
 *  where()     plain facts about the screen, as { name: text }. They go with the note
 *  pause(on)   stops and restarts whatever is moving
 *  say(text)   shows a short message
 *  anchor      an element that is always on the page, for the comment to belong to
 *  toggle      a button elsewhere that hides or shows the pencil on this device */
export async function startNotes({ where, pause = () => {}, say = () => {}, anchor = document.body, toggle }) {
  const user = await use('user');
  if (!await user?.isOwner()) return;
  const store = use('db'), post = use('comments');
  let notes = [], problem = '', loaded = false;
  const sending = new Set();

  // --- The pencil: tap to write, drag to move -----------------------------------------------------------------------------
  const pencil = make('button', { id: 'pencil', type: 'button', innerHTML: PENCIL });
  const dot = make('i', { hidden: true }); pencil.append(dot);
  const spot = recall('spot', { x: 1, y: .42 });
  const put = () => { pencil.style.left = `calc(8px + ${spot.x} * (100% - 64px))`; pencil.style.top = `calc(8px + ${spot.y} * (100% - 64px))`; };
  let held = null, moved = false;
  pencil.onpointerdown = e => { const b = pencil.getBoundingClientRect(); held = { x: e.clientX, y: e.clientY, dx: e.clientX - b.x, dy: e.clientY - b.y }; moved = false; pencil.setPointerCapture(e.pointerId); };
  pencil.onpointermove = e => {
    if (!held || !moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 8) return;
    moved = true;
    const at = (v, room) => Math.min(1, Math.max(0, (v - 8) / (room - 64)));
    spot.x = at(e.clientX - held.dx, innerWidth); spot.y = at(e.clientY - held.dy, innerHeight); put();
  };
  let late;                                                                 // a browser can swallow the click of the first tap after a drag
  pencil.onpointerup = () => { held = null; if (moved) keep('spot', spot); else late = setTimeout(open, 350); };
  pencil.onpointercancel = () => { held = null; if (moved) keep('spot', spot); };
  pencil.onclick = () => { clearTimeout(late); if (moved) moved = false; else open(); };
  put();

  // An open dialog blocks everything outside it, so the pencil moves into the one on top
  const settle = () => {
    const top = [...document.querySelectorAll('dialog[open]')].filter(d => d !== panel).at(-1) || document.body;
    if (pencil.parentNode !== top) top.append(pencil);
  };

  // --- The box ------------------------------------------------------------------------------------------------------------
  const text = make('textarea', { id: 'notetext', rows: 4, maxLength: LONGEST, placeholder: 'What should change?' }); text.setAttribute('aria-label', 'Your note');
  const send = make('button', { id: 'notesend', type: 'button', textContent: 'Send' });
  const shut = make('button', { id: 'noteshut', type: 'button', textContent: '✕' }); shut.setAttribute('aria-label', 'Close without sending');
  const about = make('p', { id: 'noteabout' }), list = make('div', { id: 'notelist' }), copy = make('button', { id: 'notecopy', type: 'button', textContent: 'Copy my notes' }), sheet = make('textarea', { id: 'notesheet', readOnly: true, hidden: true, rows: 6 });
  sheet.setAttribute('aria-label', 'Your notes, to copy');
  const panel = make('dialog', { id: 'notes' }, make('div', { id: 'notetop' }, shut, make('h2', { textContent: 'Note for Claude' }), send), text, about, copy, sheet, list);
  panel.setAttribute('aria-label', 'Project notes');
  document.body.append(panel);
  let facts = {};

  function open() {
    if (panel.open) return;
    facts = where();                                                          // before the box covers the screen
    text.value = recall('draft', '');
    send.disabled = !text.value.trim();
    pause(true); keep('open', true);
    panel.showModal(); panel.scrollTop = 0;
    text.focus();                                                             // in the same tap, or an iPhone keeps its keyboard down
    keep('seen', notes.filter(n => n.status === 'done' || n.status === 'question').map(n => n.id + n.status));
    problem = ''; sheet.hidden = true; copy.textContent = 'Copy my notes'; paint();
    post.then(c => c ? c.canSendToClaude() : 'off').catch(() => 'off').then(can => {
      if (can !== 'available') problem = 'Claude can’t be reached from here right now. Your note will be saved, and you can send it again later.';
      paint();
    });
  }
  panel.addEventListener('close', () => { keep('open', false); pause(false); });
  panel.onclick = e => { if (e.target === panel) panel.close(); };
  shut.onclick = () => panel.close();
  text.oninput = () => { keep('draft', text.value); send.disabled = !text.value.trim(); copy.hidden = !asText(); };

  /** Every note that is not done, as plain text to paste into a chat. */
  const asText = () => [text.value.trim() && { text: text.value.trim(), where: facts }, ...notes.filter(n => n.status !== 'done')].filter(Boolean)
    .map((n, i) => `${i + 1}. ${n.text}\n   (${Object.entries(n.where || {}).map(([k, v]) => `${k}: ${v}`).join('; ')})`).join('\n\n');
  copy.onclick = async () => {
    const all = asText();
    try { await navigator.clipboard.writeText(all); copy.textContent = 'Copied. Paste it into the chat'; }
    catch { sheet.value = all; sheet.hidden = false; sheet.focus(); sheet.select(); copy.textContent = 'Now tap Copy on the selected words'; }
  };

  // --- Sending --------------------------------------------------------------------------------------------------------------
  /** Hands a note to Claude. Call it straight from a tap. Resolves with the thread's id, or throws. */
  async function hand(id, note) {
    const comments = await post;
    if (!comments) throw { code: 'unavailable' };
    const at = await comments.anchorFor(anchor);
    const facts = Object.entries(note.where).map(([k, v]) => `${k}: ${v}`).join('\n');
    return (await comments.sendToClaude({ anchor: at, text: `${clip(note.text, 2800)}\n\n[Project note ${id}]\n${clip(facts, 1000)}` })).threadId;
  }
  async function deliver(id, note, save) {
    sending.add(id); paint();
    const [saved, sent] = await Promise.allSettled([save, hand(id, note)]);
    sending.delete(id);
    const ok = sent.status === 'fulfilled', safe = saved.status === 'fulfilled';
    if (ok && safe) (await store)?.doc('notes/' + id).update({ sent: true, thread: sent.value }).catch(() => {});
    if (ok) say('Sent to Claude.');
    else if (safe) say(sent.reason?.code === 'consent_required' ? 'Saved, but not sent. Claude needs your OK to get notes from the game.' : 'Saved, but Claude didn’t get it. Tap the pencil to send it again.');
    else { if (!recall('draft', '')) keep('draft', note.text); say('That note did not save or send. Your words are still in the box.'); }
    paint();
  }
  send.onclick = () => {
    const words = text.value.trim();
    if (!words) return;
    const id = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const note = { text: words, where: facts, at: new Date().toISOString(), sent: false, status: 'new' };
    const save = store.then(db => { if (!db) throw { code: 'unavailable' }; return db.doc('notes/' + id).set(note); });
    deliver(id, note, save);
    keep('draft', ''); text.value = ''; panel.close(); say('Sending your note…');
  };

  // --- The list ------------------------------------------------------------------------------------------------------------
  function paint() {
    const seen = recall('seen', []), fresh = notes.filter(n => (n.status === 'done' || n.status === 'question') && !seen.includes(n.id + n.status)).length;
    dot.hidden = !fresh || panel.open;
    pencil.setAttribute('aria-label', 'Write a note for Claude' + (fresh ? `. ${fresh} with news` : ''));
    about.textContent = problem || `Goes with your note: ${Object.values(facts).slice(0, 3).join(', ')}`;
    about.className = problem ? 'warn' : '';
    copy.hidden = !asText();
    list.replaceChildren(...!notes.length ? [make('p', { textContent: loaded ? 'No notes yet.' : 'Loading your notes…' })] : notes.map(n => {
      const status = STATUS[n.status] ? n.status : 'new', waiting = !n.sent && status === 'new';
      return make('article', { className: status },
        make('b', { textContent: sending.has(n.id) ? 'Sending…' : waiting ? 'Not sent' : STATUS[status] + (status === 'done' && n.version ? ` in ${n.version}` : '') }),
        make('p', { textContent: String(n.text ?? '') }),
        n.reply && make('p', { className: 'reply', textContent: 'Claude: ' + n.reply }),
        waiting && !sending.has(n.id) && make('button', { type: 'button', textContent: 'Send again', onclick: () => deliver(n.id, n, Promise.resolve()) }));
    }));
  }

  // --- Starting up ---------------------------------------------------------------------------------------------------------
  const showing = () => !recall('hidden', false);
  const swap = () => { pencil.hidden = !showing(); if (toggle) toggle.textContent = showing() ? 'Hide my notes pencil on this device' : 'Show my notes pencil'; };
  if (toggle) { toggle.hidden = false; toggle.onclick = () => { keep('hidden', showing()); swap(); }; }
  swap(); settle(); paint();
  new MutationObserver(settle).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
  if (recall('open', false) && recall('draft', '') && showing()) open();      // an update reloaded the page in the middle of a note

  // The game has no room for comment pins, so they stay in the comment list
  post.then(async c => { const pins = await c?.customAnchors?.({ mode: on => { if (on) pins?.exitMode(); }, threads: () => pins?.placed({}), reveal: () => {} }); pins?.placed({}); }).catch(() => {});
  store.then(db => {
    if (!db) { loaded = true; return paint(); }
    db.collection('notes').orderBy('at', 'desc').limit(KEEP).onSnapshot(
      snap => { loaded = true; notes = snap.docs.map(d => ({ ...d.data(), id: d.id })); paint(); },
      () => { loaded = true; paint(); });
  });
}
