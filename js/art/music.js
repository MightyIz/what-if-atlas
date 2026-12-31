/* The What If Atlas: the harvest song. Players build a tune of 8 beats, and the farmers dance to it.
 * TAG: ART-MUSIC
 * A song is a list of ROWS, each a list of 8 numbers: 1 plays on that beat, and 0 is quiet. The sounds are made here, with no
 * sound files. Nobody knows which notes ancient flutes were played on, so these three were chosen because they fit together. */
import { calm, h } from '../core/dom.js';
import { isPaused } from '../core/play.js';
import { hush } from '../core/voice.js';
import { icon } from './icons.js';
import { picture } from './studio.js';

export const BEATS = 8;
const TIME = 300;                                            // milliseconds from one beat to the next
export const ROWS = [
  { id: 'high', name: 'Flute, high note', head: 'Flute: high, middle and low', pic: 'flute', color: '#a5dcf2' },
  { id: 'middle', name: 'Flute, middle note', pic: 'flute', color: '#6cbfe3' },
  { id: 'low', name: 'Flute, low note', pic: 'flute', color: '#3f9ccb' },
  { id: 'clap', name: 'Clappers', head: 'Clappers', pic: 'clappers', color: '#ffc93c' },
  { id: 'feet', name: 'Stamping feet', head: 'Stamping feet', pic: 'foot', color: '#e58a5c' },
];
/** The song to start from: only a slow beat of feet. */
export const newSong = () => ROWS.map(r => Array.from({ length: BEATS }, (_, i) => +(r.id === 'feet' && i % 4 === 0)));

let ctx = null, playing = null;
/** Browsers only allow sound after a tap, so this is called from one. */
function wake() {
  try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch { ctx = null; }
}
function sound(id) {
  if (!ctx) return;
  const t = ctx.currentTime + .01, out = ctx.createGain(); out.connect(ctx.destination);
  const fade = (top, long) => { out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(top, t + .02); out.gain.exponentialRampToValueAtTime(.0001, t + long); };
  if (id === 'clap') {                                       // two short knocks of ivory
    const n = ctx.sampleRate * .06, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 2.5; out.gain.value = .9;
    s.buffer = b; s.connect(f).connect(out); s.start(t); return;
  }
  const o = ctx.createOscillator(); o.connect(out);
  if (id === 'feet') { o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .14); fade(.7, .22); o.start(t); o.stop(t + .25); return; }
  o.type = 'triangle'; o.frequency.value = { high: 659.3, middle: 587.3, low: 440 }[id]; fade(.22, .42); o.start(t); o.stop(t + .45);
}

export function stopSong() { const p = playing; playing = null; if (p) { clearTimeout(p.timer); p.done(); } }
/** Plays a song over and over, or `times` times. It stops by itself when `el` leaves the page. */
export function playSong(song, el, { times = Infinity, onBeat = () => {}, onStop = () => {} } = {}) {
  stopSong(); hush(); wake();
  const me = playing = { done: () => { onBeat(-1); onStop(); } };
  let beat = 0;
  const tick = () => {
    if (playing !== me) return;
    if (!el.isConnected || beat >= BEATS * times) return stopSong();
    if (!isPaused() && !document.hidden) { ROWS.forEach((r, i) => { if (song[i]?.[beat % BEATS]) sound(r.id); }); onBeat(beat % BEATS); beat++; }
    me.timer = setTimeout(tick, TIME);
  };
  tick();
}
/** The button that plays a finished song, for the journal. */
export function songButton(song) {
  const b = h('button', { class: 'listen', type: 'button' }), say = on => b.replaceChildren(icon('flute'), on ? 'Stop' : 'Play my song');
  let on = false; say(on);
  b.onclick = () => { if (on) return stopSong(); playSong(song, b, { times: 2, onStop: () => { on = false; say(on); } }); on = true; say(on); };
  return b;
}

/** The song to build: dancers on top, then a row of 8 beats for each sound. `song` is changed as the player taps. */
export function songBoard(song, { onPlay = () => {} } = {}) {
  const dancers = h('div', { class: 'dancers', 'aria-hidden': 'true' }), go = h('button', { class: 'listen finger', type: 'button' });
  let on = false;
  const dance = () => dancers.replaceChildren(...['farmer_woman', 'nile_family_2', 'farmer_man'].map(k => picture(k, on && !calm() ? k.startsWith('farmer') ? 'cheer' : 'happy' : null, 'dancer')));
  const paint = () => { go.replaceChildren(icon('flute'), on ? 'Stop the music' : 'Play the song'); dance(); };
  const cells = ROWS.map((r, i) => Array.from({ length: BEATS }, (_, b) => h('button', { type: 'button', class: 'note', style: `--on:${r.color}`, 'aria-label': `${r.name}, beat ${b + 1}`, 'aria-pressed': String(!!song[i][b]), onclick: e => {
    song[i][b] = +!song[i][b]; e.currentTarget.setAttribute('aria-pressed', String(!!song[i][b]));
    if (song[i][b] && !on) { wake(); sound(r.id); }
  } }, icon(r.pic))));
  const beat = n => cells.forEach(row => row.forEach((c, b) => c.classList.toggle('now', b === n)));
  go.onclick = () => {
    if (on) return stopSong();
    go.classList.remove('finger');
    playSong(song, go, { onBeat: beat, onStop: () => { on = false; paint(); } }); on = true; paint(); onPlay();
  };
  paint();
  return h('div', { class: 'song' }, dancers, go, ROWS.map((r, i) => [r.head && h('h3', {}, r.head), h('div', { class: 'beats', role: 'group', 'aria-label': r.name }, cells[i])]));
}
