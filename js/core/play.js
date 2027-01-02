/* The What If Atlas: runs a chapter one step at a time.
 * TAG: CORE-PLAY
 * A chapter is a list of steps, and each step is an async function that gets a Stage. The game
 * saves after every step. Leaving stops the run: anything still waiting simply never continues.
 * BACK: each thing the player does goes through turn(), which writes the answer down. Back puts the game as it was when
 * the step began, plays the answers again in an instant, and stops at the last one, so it can be changed. */
import { h, $, calm } from './dom.js';
import { icon } from '../art/icons.js';
import { picture } from '../art/studio.js';
import { person, scientistFace, setFace } from '../art/people.js';
import { player, saveGame } from './store.js';
import { rich, setReaders } from './words.js';
import { speak, hush, isReading, setReading } from './voice.js';

let run = 0;
export const stopRun = () => { run++; hush(); };

/** Holds the game still while something else is open, such as Iz's notes. The Sage's waits finish once it is let go. */
let letGo = null, held = null, still = [];
export const isPaused = () => !!held;
export function pause(on) {
  if (on && !held) {
    hush(); held = new Promise(r => { letGo = r; });
    still = document.getAnimations().filter(a => a.playState === 'running'); still.forEach(a => a.pause());
  } else if (!on && held) { still.forEach(a => a.play()); still = []; held = null; letGo(); }
}

/** Picks the words for a level: the player's own, or the next younger one. */
export const forLevel = (words, level) => typeof words === 'string' ? words : words[[12, 10, 8, 6].find(a => a <= level && words[a] !== undefined)];

let book = [];                                               // for Back: { start, answers } for each step played since the game was opened
const missed = new Set();                                    // questions answered wrong once. Going back does not earn their star

/** `again` holds the answers to play again after Back: `todo` in an instant, and `offer` is the one that can be changed. */
export function makeStage(g, me, page = { answers: [] }, { todo = [], offer, goBack = null, page: old } = {}) {
  let returning = !!old;                                      // came here with Back, until they do something
  const mine = me, alive = () => mine === run;
  const show = h('section', { class: 'show' }), words = h('p', { class: 'words', 'aria-live': 'polite' }), acts = h('div', { class: 'acts' });
  let now = '';                                               // the Sage's words as plain text, for reading aloud
  const put = w => { now = s.t(w); words.replaceChildren(...rich(now).filter(Boolean)); };
  const sage = person('sage', { bust: true, label: 'The Wise Old Sage' });
  const round = h('div', { class: 'sage' }, sage);
  let host = 'sage';                                          // who is talking: the Sage, or the scientist in the science parts
  const look = face => host === 'scientist' ? round.replaceChildren(scientistFace(face)) : setFace(sage, face);
  /** The Sage flashes and blinks as he starts to talk, so that children look at him and not at the picture. */
  let hushed;
  const lookHere = () => { clearTimeout(hushed); if (quiet()) return; round.classList.remove('talking'); void round.offsetWidth; round.classList.add('talking'); hushed = setTimeout(() => round.classList.remove('talking'), 4900); };
  const quiet = () => todo.length > 0;                        // playing old answers again: no voice, no waiting
  const again = h('button', { class: 'hear', type: 'button', 'aria-label': 'Read this to me', onclick: () => speak(now) }, icon('speaker'));
  const head = h('div', { class: 'head' }), panel = h('section', { class: 'panel' }, head, h('div', { class: 'talk' }, round, h('div', { class: 'bubble' }, words, again)), acts);
  $('app').className = 'play';
  $('app').replaceChildren(show, panel);

  // Reading aloud waits a moment, so that a question's choices are read out together with it
  let saying, cards = 0;
  const readOut = text => { clearTimeout(saying); if (isReading() && !quiet()) saying = setTimeout(() => alive() && speak(text), 60); };
  const can = () => !!goBack && (page.answers.length > 0 || book.slice(0, -1).some(p => p.answers.length));
  const backButton = () => can() ? h('button', { class: 'back', type: 'button', 'aria-label': 'Go back one step', onclick: () => { if (alive()) goBack(); } }, '‹ Back') : null;
  let busy = false, showBack = false;
  /** Puts Back to the left of the big button, or under the cards. Cards on a map have their own way to close. */
  const addBack = () => {
    const b = !head.querySelector('.shut') && backButton(), main = acts.lastElementChild;
    if (!b) return;
    if (main?.classList.contains('big')) { const row = h('div', { class: 'withback' }, b); main.before(row); row.append(main); } else acts.append(b);
  };
  const s = {
    g, alive,
    /** True while Back is bringing the player here. Cutscenes are not played again then. */
    get returning() { return returning; },
    /** One thing the player does. `live(before)` lets them do it and resolves with the answer; `before` is what they did last
     * time, if they came back to change it. `redo(answer)` does it again at once. `own` is for screens that place Back themselves. */
    async turn(live, redo, { own = false } = {}) {
      if (busy) return live();
      let answer;
      if (todo.length) { answer = todo.shift(); page.answers.push(answer); await redo?.(answer); return answer; }
      busy = true; showBack = !own; returning = false;
      const before = offer; offer = undefined;
      const doing = live(before);
      if (showBack && !acts.childElementCount) addBack();
      answer = await doing;
      busy = showBack = false;
      if (!alive()) return new Promise(() => {});
      acts.querySelector(':scope > .back')?.remove();
      page.answers.push(answer);
      return answer;
    },
    back: backButton, addBack,
    /** Marks a question as missed, and tells whether it can still earn a star. */
    miss: q => missed.add(q), fresh: q => !missed.has(q),
    get p() { return player(g.players[g.turn % g.players.length]); },
    get level() { return s.p.level; },
    t: w => forLevel(w, s.level),
    save() { if (alive()) saveGame(g); },
    /** Waits, and never comes back if the player has left. */
    wait: ms => quiet() ? Promise.resolve() : new Promise(r => setTimeout(async () => { await held; if (alive()) r(); }, ms)),
    show(...els) { if (alive()) { show.replaceChildren(...els); scrollTo(0, 0); } },
    face(f) { look(f); },
    /** Changes who is talking. host('scientist') for a science part, and host() to bring the Sage back. The face changes with the next words. */
    host(name = 'sage') { if (!alive()) return; host = name; if (name === 'sage') round.replaceChildren(sage); round.classList.toggle('scientist', name === 'scientist'); },
    say(w, face = 'face') {
      if (!alive()) return;
      put(w); look(face); acts.replaceChildren();
      head.replaceChildren(); panel.hidden = false; delete panel.dataset.pop;
      panel.scrollTop = 0;
      lookHere();
      readOut(now);
    },
    /** The picture fills the screen, and the Sage's panel becomes a card on top of it. Lasts until the step ends. */
    full() { if (alive()) $('app').classList.add('full'); },
    /** Closes the card that is open and pulls up a new one. Nothing opens if another card is asked for first. */
    async card({ title, words: w, face, body = [], onClose }) {
      const mineToo = ++cards;
      if (!calm() && !panel.hidden) await panel.animate({ transform: 'translateY(40px)', opacity: 0 }, { duration: 130, easing: 'ease-in' }).finished;
      if (!alive() || mineToo !== cards) return;
      s.say(w, face);
      head.replaceChildren(h('h2', {}, rich(title, { spell: / to /.test(title) ? 'never' : 'end' })), h('button', { class: 'shut', type: 'button', 'aria-label': 'Close this card', onclick: () => { cards++; hush(); panel.hidden = true; onClose?.(); } }, '✕'));
      s.acts(...body);
      if (!calm()) panel.animate([{ transform: 'translateY(70px)', opacity: 0 }, {}], { duration: 240, easing: 'cubic-bezier(.2, 1.2, .4, 1)' });
    },
    /** Changes the Sage's words and keeps the buttons that are showing. */
    react(w, face = 'face') { if (alive()) { put(w); look(face); lookHere(); readOut(now); } },
    acts(...els) { els = els.filter(Boolean); if (alive()) { acts.replaceChildren(...els); if (showBack && els.length) addBack(); } },
    /** One big button. Resolves on a tap. */
    next: (label = 'Next') => s.turn(() => new Promise(r => s.acts(h('button', { class: 'big', type: 'button', onclick: () => { hush(); if (alive()) { acts.replaceChildren(); r(); } } }, label)))),
    async tell(w, face, label) { s.say(w, face); await s.next(label); },
    /** A pop-up: a banner and pictures on top, then the words, then one big button. js/core/pops.js uses it for Fact Bombs and Big Pictures.
     * `kind` is its look in css/style.css, `top` goes above the words, and `aloud` is everything the voice reads. */
    async pop({ kind, top, words: w, aloud, face = 'face-happy', button }) {
      s.say(w, face);
      if (!alive()) return;
      if (!$('app').classList.contains('full')) show.replaceChildren();          // a map stays behind it. Any other picture makes room
      panel.dataset.pop = kind; head.replaceChildren(...top); now = aloud; readOut(aloud);
      await s.next(button);
      delete panel.dataset.pop; head.replaceChildren();
    },
    /** Picture cards. options: [{ id, label, note, icon }]. Resolves with the id. */
    pick: (options, { off = [] } = {}) => s.turn(() => new Promise(r => {
      readOut([now, ...options.filter(o => !off.includes(o.id)).map(o => o.label + '.')].join(' '));
      s.acts(h('div', { class: 'cards n' + options.length }, options.map(o =>
      h('button', { class: 'card', type: 'button', 'data-id': o.id, disabled: off.includes(o.id), onclick: () => { hush(); if (alive()) { acts.replaceChildren(); r(o.id); } } },
        typeof o.icon === 'string' ? icon(o.icon) : o.icon, h('span', {}, h('b', {}, rich(o.label, { tap: false })), o.note && h('small', {}, rich(o.note, { tap: false })))))));
    })),
    /** A question from the Sage. A wrong answer gets a hint (except at level 12) and another try. */
    async ask(q) {
      q = q[s.level];
      const options = q.o.map(([label, pic], i) => ({ id: i, label, icon: pic })).sort(() => Math.random() - .5), off = [];
      s.say(q.q, 'face-talk');
      for (;;) {
        const got = await s.pick(options, { off });
        if (got === 0) break;
        off.push(got); s.miss(q.q);
        s.say(s.level === 12 ? 'Not quite. Think again.' : `Not quite. Here’s a hint: ${q.hint} ${q.q}`, 'face-surprised');
      }
      const star = s.fresh(q.q);
      if (star) g.stars++;
      s.save();
      s.say(q.yes + (star ? ' You earn a star!' : ''), 'face-happy');
      if (star) s.show(h('div', { class: 'prize', role: 'img', 'aria-label': `A star. Stars: ${g.stars}` }, picture('gold_star', calm() ? null : 'pop', 'icon', false, true), h('p', {}, `Stars: ${g.stars}`)));
      await s.next();
    },
    /** In a group game, shows whose turn is next. */
    async pass(who, job) {
      setReading(!!who.read);
      if (g.players.length < 2) return;
      s.show(h('div', { class: 'passing' }, person(who.who, { face: 'face-happy', label: who.name }), h('h1', {}, `Pass to ${who.name}`), h('p', {}, `You are the ${job}.`)));
      s.say(`${who.name}, it’s your turn! You are the ${job}.`, 'face-happy');
      await s.next('I’m ready');
    },
  };
  return s;
}

/** Plays the steps in order. A step marked `keep` writes in the players' journals, so Back stops there. */
export function playChapter(g, steps, onDone) {
  book = []; missed.clear();
  return read(g, steps, onDone);
}
async function read(g, steps, onDone, again) {
  const me = ++run;
  while (me === run && g.step < steps.length) {
    const step = steps[g.step], page = again?.page ?? { start: JSON.stringify(g), answers: [] };
    if (step.keep) book = [];
    if (!again) book.push(page);
    const s = makeStage(g, me, page, { ...again, goBack: step.keep ? null : () => goBack(g, steps, onDone) });
    again = null;
    setReaders(g.players, s.p.id);
    if (step.job) await s.pass(s.p, step.job);
    else setReading(!!s.p.read);
    await step.run(s);
    if (me !== run) return;
    if (step.keep) book = [];
    g.step++;
    if (step.job) g.turn++;
    s.save();
  }
  if (me === run) onDone(g);
}
/** One thing back: the last answer of this step, or of the step before it. */
function goBack(g, steps, onDone) {
  while (book.length && !book.at(-1).answers.length) book.pop();
  const page = book.at(-1);
  if (!page) return;
  hush();
  const todo = page.answers.splice(0), offer = todo.pop();
  for (const k of Object.keys(g)) delete g[k];
  saveGame(Object.assign(g, JSON.parse(page.start)));
  read(g, steps, onDone, { page, todo, offer });
}
