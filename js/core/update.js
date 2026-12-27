/* The What If Atlas: the version button.
 * TAG: CORE-UPDATE
 * Shows the version at the top left. A tap checks for a newer version, updates to it, or
 * shows what's new. The idea is borrowed from Civ Iz; the code is this game's own copy.
 * The published game keeps its newest version number in its database at meta/latest.
 * A copy run from the repository reads js/changelog.js again instead. */
import { CHANGELOG, VERSION } from './../changelog.js';
import { $, h, toast } from './dom.js';
import { flag } from './store.js';

const db = window.claude?.use ? window.claude.use('db').catch(() => null) : null;
let checking = false;

async function newest() {
  if (db) {
    const d = await db, snap = d && await d.doc('meta/latest').get();
    return snap?.exists && !snap.metadata?.fromCache ? String(snap.data().v) : null;
  }
  const text = await (await fetch('js/changelog.js', { cache: 'no-store' })).text();
  return text.match(/"v":\s*"(v\d\d\.\d{4})"/)?.[1] ?? null;
}
const check = () => Promise.race([newest().catch(() => null), new Promise(r => setTimeout(r, 6000, null))]);

function openLog(status, offerReload) {
  $('status').textContent = status;
  $('reload').hidden = !offerReload;
  $('entries').replaceChildren(...CHANGELOG.map(e => h('section', {},
    h('h2', {}, e.v, h('time', { datetime: e.date }, e.date)), h('ul', {}, e.notes.map(n => h('li', {}, n))))));
  if (!$('log').open) $('log').showModal();
  $('log').scrollTop = 0;
}

async function tap() {
  if (checking) return;
  checking = true;
  $('vnum').textContent = 'Checking…';
  const latest = await check();
  checking = false;
  $('vnum').textContent = VERSION;
  $('vdot').hidden = !(latest > VERSION);
  if (!latest) return openLog(`You have ${VERSION}. The game couldn't check for a newer version just now.`, true);
  if (latest <= VERSION) return openLog(`You have ${VERSION}, the newest version.`);
  if (flag.get('tried') === latest) return openLog(`Version ${latest} is ready, but this window still has ${VERSION}. Close the game and open it again to get it.`, true);
  flag.set('tried', latest);
  $('vnum').textContent = 'Updating…';
  location.reload();
}

export function startUpdates() {
  $('vnum').textContent = VERSION;
  $('version').onclick = tap;
  $('reload').onclick = () => location.reload();
  $('logclose').onclick = () => $('log').close();
  $('log').onclick = e => { if (e.target === $('log')) $('log').close(); };
  const before = flag.get('version');
  if (before && before !== VERSION) toast(`Updated to ${VERSION}. Tap the version to see what's new.`);
  flag.set('version', VERSION);
  check().then(v => { $('vdot').hidden = !(v > VERSION); });
}
