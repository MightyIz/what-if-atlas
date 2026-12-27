/* The What If Atlas: saving.
 * TAG: CORE-SAVE
 * Players, games and journals stay in this browser, on this device. Nothing is sent anywhere.
 *   whatif.players  list of { id, name, who, level, read, journal: [] }
 *   whatif.games    saved games by key: one per solo player, one per group of players */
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
export const game = ids => read('games', {})[keyFor(ids)];
export function saveGame(g) { write('games', { ...read('games', {}), [keyFor(g.players)]: g }); }
export function removeGame(ids) { const all = read('games', {}); delete all[keyFor(ids)]; write('games', all); }
