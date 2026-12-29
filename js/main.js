/* The What If Atlas: starts the game and moves between screens.
 * TAG: MAIN */
import { $, h, toast } from './core/dom.js';
import { startUpdates } from './core/update.js';
import { loadPeople } from './art/people.js';
import { loadStudio } from './art/studio.js';
import { loadMaps } from './art/map.js';
import { openBook, setReaders, startWords } from './core/words.js';
import { icon } from './art/icons.js';
import * as store from './core/store.js';
import * as voice from './core/voice.js';
import { playChapter, stopRun } from './core/play.js';
import * as nile1 from './chapter/nile1.js';
import * as nile20 from './chapter/nile20.js';
import * as screens from './screens.js';

/** The pages of the book. Each has newGame(ids) and STEPS. */
const PAGES = { nile1: { ...nile1, name: 'The Nile: The River' }, nile20: { ...nile20, name: '20 Years on the Nile' } };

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
  screens.who({ onPlay: play, onNew: () => screens.newPlayer({ onDone: showWho, onBack: showWho }), onWords: id => { setReaders([id]); openBook(); }, onJournal: id => screens.journal(id, { onBack: showWho }) });
}
function play(ids, fresh, page = 'nile1') {
  if (fresh) store.removeGame(ids, page);
  const g = store.game(ids, page) ?? PAGES[page].newGame(ids);
  store.saveGame(g); store.flag.set('playing', { ids, page });
  bar(page);
  setReaders(g.players);
  playChapter(g, PAGES[page].STEPS, () => { store.removeGame(ids, page); showWho(); });
}

startUpdates(); startWords();
$('home').onclick = () => { showWho(); toast('Saved. Come back any time.'); };
$('voice').onclick = () => { voice.setReading(!voice.isReading()); if (voice.isReading()) document.querySelector('.hear')?.click(); };
voice.onChange(paintVoice); paintVoice();

Promise.all([loadPeople(), loadStudio(), loadMaps()]).then(() => {
  // After an update the page reloads, so go straight back to the game that was open
  const was = store.flag.get('playing'), { ids, page } = Array.isArray(was) ? { ids: was } : was || {};   // before v01.0010 this was only a list of players
  if (ids?.every(store.player) && store.game(ids, page)) play(ids, false, page); else showTitle();
}).catch(e => {
  console.error(e);
  $('app').replaceChildren(h('p', { class: 'loading' }, 'The book did not open. Check your connection, then reload the game.'));
});
