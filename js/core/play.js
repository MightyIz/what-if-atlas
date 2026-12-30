/* The What If Atlas: runs a chapter one step at a time.
 * TAG: CORE-PLAY
 * A chapter is a list of steps, and each step is an async function that gets a Stage. The game
 * saves after every step. Leaving stops the run: anything still waiting simply never continues. */
import { h, $, calm } from './dom.js';
import { icon } from '../art/icons.js';
import { person, setFace } from '../art/people.js';
import { player, saveGame } from './store.js';
import { rich, setReaders } from './words.js';
import { speak, hush, isReading, setReading } from './voice.js';

let run = 0;
export const stopRun = () => { run++; hush(); };

/** Holds the game still while something else is open, such as Iz's notes. The Sage's waits finish once it is let go. */
let letGo = null, held = null, still = [];
export function pause(on) {
  if (on && !held) {
    hush(); held = new Promise(r => { letGo = r; });
    still = document.getAnimations().filter(a => a.playState === 'running'); still.forEach(a => a.pause());
  } else if (!on && held) { still.forEach(a => a.play()); still = []; held = null; letGo(); }
}

/** Picks the words for a level: the player's own, or the next younger one. */
export const forLevel = (words, level) => typeof words === 'string' ? words : words[[12, 10, 8, 6].find(a => a <= level && words[a] !== undefined)];

export function makeStage(g, me) {
  const mine = me, alive = () => mine === run;
  const show = h('section', { class: 'show' }), words = h('p', { class: 'words', 'aria-live': 'polite' }), acts = h('div', { class: 'acts' });
  let now = '';                                               // the Sage's words as plain text, for reading aloud
  const put = w => { now = s.t(w); words.replaceChildren(...rich(now).filter(Boolean)); };
  const sage = person('sage', { bust: true, label: 'The Wise Old Sage' });
  const round = h('div', { class: 'sage' }, sage);
  /** The Sage flashes and blinks as he starts to talk, so that children look at him and not at the picture. */
  let hushed;
  const lookHere = () => { clearTimeout(hushed); round.classList.remove('talking'); void round.offsetWidth; round.classList.add('talking'); hushed = setTimeout(() => round.classList.remove('talking'), 1900); };
  const again = h('button', { class: 'hear', type: 'button', 'aria-label': 'Read this to me', onclick: () => speak(now) }, icon('speaker'));
  const head = h('div', { class: 'head' }), panel = h('section', { class: 'panel' }, head, h('div', { class: 'talk' }, round, h('div', { class: 'bubble' }, words, again)), acts);
  $('app').className = 'play';
  $('app').replaceChildren(show, panel);

  // Reading aloud waits a moment, so that a question's choices are read out together with it
  let saying, cards = 0;
  const readOut = text => { clearTimeout(saying); if (isReading()) saying = setTimeout(() => alive() && speak(text), 60); };
  const s = {
    g, alive,
    get p() { return player(g.players[g.turn % g.players.length]); },
    get level() { return s.p.level; },
    t: w => forLevel(w, s.level),
    save() { if (alive()) saveGame(g); },
    /** Waits, and never comes back if the player has left. */
    wait: ms => new Promise(r => setTimeout(async () => { await held; if (alive()) r(); }, ms)),
    show(...els) { if (alive()) { show.replaceChildren(...els); scrollTo(0, 0); } },
    face(f) { setFace(sage, f); },
    say(w, face = 'face') {
      if (!alive()) return;
      put(w); setFace(sage, face); acts.replaceChildren();
      head.replaceChildren(); panel.hidden = false;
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
    react(w, face = 'face') { if (alive()) { put(w); setFace(sage, face); lookHere(); readOut(now); } },
    acts(...els) { if (alive()) acts.replaceChildren(...els); },
    /** One big button. Resolves on a tap. */
    next: (label = 'Next') => new Promise(r => s.acts(h('button', { class: 'big', type: 'button', onclick: () => { hush(); if (alive()) { acts.replaceChildren(); r(); } } }, label))),
    async tell(w, face, label) { s.say(w, face); await s.next(label); },
    /** Picture cards. options: [{ id, label, note, icon }]. Resolves with the id. */
    pick: (options, { off = [] } = {}) => new Promise(r => {
      readOut([now, ...options.filter(o => !off.includes(o.id)).map(o => o.label + '.')].join(' '));
      s.acts(h('div', { class: 'cards n' + options.length }, options.map(o =>
      h('button', { class: 'card', type: 'button', 'data-id': o.id, disabled: off.includes(o.id), onclick: () => { hush(); if (alive()) { acts.replaceChildren(); r(o.id); } } },
        typeof o.icon === 'string' ? icon(o.icon) : o.icon, h('span', {}, h('b', {}, rich(o.label, { tap: false })), o.note && h('small', {}, rich(o.note, { tap: false })))))));
    }),
    /** A question from the Sage. A wrong answer gets a hint (except at level 12) and another try. */
    async ask(q) {
      q = q[s.level];
      const options = q.o.map(([label, pic], i) => ({ id: i, label, icon: pic })).sort(() => Math.random() - .5), off = [];
      s.say(q.q, 'face-talk');
      for (;;) {
        const got = await s.pick(options, { off });
        if (got === 0) break;
        off.push(got);
        s.say(s.level === 12 ? 'Not quite. Think again.' : `Not quite. Here’s a hint: ${q.hint} ${q.q}`, 'face-surprised');
      }
      if (!off.length) g.stars++;
      s.save();
      s.say(q.yes + (off.length ? '' : ' You earn a star!'), 'face-happy');
      if (!off.length) s.show(h('div', { class: 'prize' + (calm() ? '' : ' pop') }, icon('star', 'A star'), h('p', {}, `Stars: ${g.stars}`)));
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

export async function playChapter(g, steps, onDone) {
  const me = ++run;
  while (me === run && g.step < steps.length) {
    const step = steps[g.step], s = makeStage(g, me);
    setReaders(g.players, s.p.id);
    if (step.job) await s.pass(s.p, step.job);
    else setReading(!!s.p.read);
    await step.run(s);
    if (me !== run) return;
    g.step++;
    if (step.job) g.turn++;
    s.save();
  }
  if (me === run) onDone(g);
}
