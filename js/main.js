/* The What If Atlas: starts the game and moves between screens.
 * TAG: MAIN */
import { $, h, toast } from './core/dom.js';
import { startUpdates } from './core/update.js';
import { loadPeople } from './art/people.js';
import { loadStudio } from './art/studio.js';
import { watchPictures } from './core/load.js';
import { loadMaps } from './art/map.js';
import { openBook, setReaders, startWords } from './core/words.js';
import { icon } from './art/icons.js';
import * as store from './core/store.js';
import * as voice from './core/voice.js';
import { pause, playChapter, stopRun } from './core/play.js';
import { startNotes } from './notes/notes.js';
import { VERSION } from './changelog.js';
import * as nile1 from './chapter/nile1.js';
import * as lands2 from './chapter/lands2.js';
import * as nile20 from './chapter/nile20.js';
import * as screens from './screens.js';
import { folder } from './handson.js';

/** The pages of the book. Each has newGame(ids) and STEPS. */
const PAGES = { nile1: { ...nile1, name: 'The Nile: The River' }, lands2: { ...lands2, name: 'The Nile: The Two Lands' }, nile20: { ...nile20, name: '20 Years on the Nile' } };

const bar = playing => {
  $('home').hidden = $('voice').hidden = $('wordbook').hidden = !playing;
  $('place').textContent = playing ? PAGES[playing].name : '';
};
const paintVoice = () => {
  const on = voice.isReading();
  $('voice').replaceChildren(icon(on ? 'speaker' : 'quiet'));
  $('voice').setAttribute('aria-label', on ? 'Reading aloud is on' : 'Reading aloud is off');
  $('voice').setAttribute('aria-pressed', String(on));
};

function showTitle() { bar(false); screens.title({ onOpen: showWho }); }
function showWho() {
  stopRun(); bar(false); setReaders([]); store.flag.set('playing', null);
  screens.who({ onPlay: play, onNew: () => screens.newPlayer({ onDone: showWho, onBack: showWho }), onWords: id => { setReaders([id]); openBook(); }, onJournal: id => screens.journal(id, { onBack: showWho }), onHands: level => folder({ level, onBack: showWho }) });
}
function play(ids, fresh, page = 'nile1') {
  if (fresh) store.removeGame(ids, page);
  const saved = store.game(ids, page), g = saved ? PAGES[page].openGame?.(saved) ?? saved : PAGES[page].newGame(ids);
  store.saveGame(g); store.flag.set('playing', { ids, page });
  bar(page);
  setReaders(g.players);
  playChapter(g, PAGES[page].STEPS, () => { store.removeGame(ids, page); showWho(); });
}

/** What is on the screen, to go with Iz's project notes. Players' names are taken out. */
function whereNow() {
  const app = $('app'), was = store.flag.get('playing'), g = $('home').hidden ? null : store.game(was?.ids, was?.page);
  const text = sel => [...app.querySelectorAll(sel)].find(e => e.offsetParent)?.innerText.replace(/\s+/g, ' ').trim();
  const clean = t => t && store.players().reduce((s, p) => p.name ? s.replaceAll(p.name, '(player)') : s, t).slice(0, 220);
  const box = $('log').open ? 'What’s new' : $('words').open ? 'Encyclopedia: ' + $('words').querySelector('h1')?.textContent : '';
  const facts = {
    Screen: g ? PAGES[was.page].name : app.classList.contains('title') ? 'Title' : clean(text('h1')) || 'Opening',
    Box: box, Step: g && [text('.when'), `step ${g.step + 1} of ${PAGES[was.page].STEPS.length}`].filter(Boolean).join(', '),
    Version: VERSION, Card: g && clean(text('.panel .head h2')), [document.querySelector('.sage.scientist') ? 'The scientist says' : 'The Sage says']: g && clean(text('.words')), 'Buttons showing': g && clean([...app.querySelectorAll('.acts button')].filter(b => b.offsetParent).map(b => b.innerText.replace(/\s+/g, ' ')).join(' | ')),
    Level: g && String(store.player(g.players[g.turn % g.players.length])?.level), Players: g && String(g.players.length), 'Window size': `${innerWidth} by ${innerHeight}`,
  };
  return Object.fromEntries(Object.entries(facts).filter(([, v]) => v));
}

startUpdates(); startWords();
startNotes({ where: whereNow, pause, say: toast, anchor: $('place'), toggle: $('notetoggle') });
$('home').onclick = () => { showWho(); toast('Saved. Come back any time.'); };
$('voice').onclick = () => { voice.setReading(!voice.isReading()); if (voice.isReading()) document.querySelector('.hear')?.click(); };
voice.onChange(paintVoice); paintVoice();

watchPictures();
Promise.all([loadPeople(), loadStudio(), loadMaps()]).then(() => {
  // After an update the page reloads, so go straight back to the game that was open
  const was = store.flag.get('playing'), { ids, page } = Array.isArray(was) ? { ids: was } : was || {};   // before v01.0010 this was only a list of players
  if (ids?.every(store.player) && store.game(ids, page)) play(ids, false, page); else showTitle();
}).catch(e => {
  console.error(e);
  $('app').replaceChildren(h('p', { class: 'loading' }, 'The book did not open. Check your connection, then reload the game.'));
});
