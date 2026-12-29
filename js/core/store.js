/* The What If Atlas: saving.
 * TAG: CORE-SAVE
 * Players, games and journals stay in this browser, on this device. Nothing is sent anywhere.
 *   whatif.players  list of { id, name, who, level, read, journal: [] }
 *   whatif.games    saved games by key: one per solo player, one per group of players, for each page of the book */
const memory = {};
export let canSave = true;

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('whatif.' + key)) ?? memory[key] ?? fallback; }
  catch { return memory[key] ?? fallback; }
}
function write(key, value) {
  memory[key] = value;
  try { localStorage.setItem('whatif.' + key, JSON.stringify(value)); canSave = true; } catch { canSave = false; }
}

export const flag = { get: k => read(k, null), set: write };

// --- Players ---
export const players = () => read('players', []);
export const player = id => players().find(p => p.id === id);
export function savePlayer(p) {
  const all = players(), i = all.findIndex(x => x.id === p.id);
  if (i < 0) all.push(p); else all[i] = p;
  write('players', all);
}
export function removePlayer(id) {
  write('players', players().filter(p => p.id !== id));
  const games = read('games', {});
  for (const k of Object.keys(games)) if (games[k].players.includes(id)) delete games[k];
  write('games', games);
}

// --- Games ---
export const keyFor = ids => [...ids].sort().join('+');
/** Each page of the book keeps its own saved game. Chapter 1 came first, so its key has no name on it. */
const slot = (ids, page = 'nile1') => keyFor(ids) + (page === 'nile1' ? '' : '@' + page);
export const game = (ids, page) => read('games', {})[slot(ids, page)];
export function saveGame(g) { write('games', { ...read('games', {}), [slot(g.players, g.chapter)]: g }); }
export function removeGame(ids, page) { const all = read('games', {}); delete all[slot(ids, page)]; write('games', all); }
