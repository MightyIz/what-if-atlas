/* The What If Atlas: starts the game and moves between screens.
 * TAG: MAIN */
import { $, h, toast } from './core/dom.js';
import { startUpdates } from './core/update.js';
import { loadPeople } from './art/people.js';
import { loadStudio } from './art/studio.js';
import { loadMaps } from './art/map.js';
import { icon } from './art/icons.js';
import * as store from './core/store.js';
import * as voice from './core/voice.js';
import { playChapter, stopRun } from './core/play.js';
import { newGame, STEPS } from './chapter/nile1.js';
import * as screens from './screens.js';

const bar = playing => {
  $('home').hidden = $('voice').hidden = !playing;
  $('place').textContent = playing ? 'The Nile: The River' : '';
};
const paintVoice = () => {
  const on = voice.isReading();
  $('voice').replaceChildren(icon(on ? 'speaker' : 'quiet'));
  $('voice').setAttribute('aria-label', on ? 'Reading aloud is on' : 'Reading aloud is off');
  $('voice').setAttribute('aria-pressed', String(on));
};

function showTitle() { bar(false); screens.title({ onOpen: showWho }); }
function showWho() {
  stopRun(); bar(false); store.flag.set('playing', null);
  screens.who({ onPlay: play, onNew: () => screens.newPlayer({ onDone: showWho, onBack: showWho }), onJournal: id => screens.journal(id, { onBack: showWho }) });
}
function play(ids, fresh) {
  if (fresh) store.removeGame(ids);
  const g = store.game(ids) ?? newGame(ids);
  store.saveGame(g); store.flag.set('playing', ids);
  bar(true);
  playChapter(g, STEPS, () => { store.removeGame(ids); showWho(); });
}

startUpdates();
$('home').onclick = () => { showWho(); toast('Saved. Come back any time.'); };
$('voice').onclick = () => { voice.setReading(!voice.isReading()); if (voice.isReading()) document.querySelector('.hear')?.click(); };
voice.onChange(paintVoice); paintVoice();

Promise.all([loadPeople(), loadStudio(), loadMaps()]).then(() => {
  // After an update the page reloads, so go straight back to the game that was open
  const ids = store.flag.get('playing');
  if (ids?.every(store.player) && store.game(ids)) play(ids); else showTitle();
}).catch(e => {
  console.error(e);
  $('app').replaceChildren(h('p', { class: 'loading' }, 'The book did not open. Check your connection, then reload the game.'));
});
