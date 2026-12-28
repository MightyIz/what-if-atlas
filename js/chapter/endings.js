/* The What If Atlas: what makes each game of the Nile, chapter 1, different. The surprise floods, and which ending a village earns.
 * TAG: RULES-ENDINGS
 * Words for the endings live in ENDINGS in js/data/nile1.js, and their pictures in js/art/endings.js. */
import { kindOf } from '../data/land.js';

const KINDS = ['normal', 'high', 'low'];
/** Every way three floods can come, except the same flood three times. */
export const FLOOD_PLANS = KINDS.flatMap(a => KINDS.flatMap(b => KINDS.map(c => [a, b, c]))).filter(p => new Set(p).size > 1);

/** The floods for a new game. The first game starts with a good flood, then brings a very high and a low one in either order,
 * so everyone meets all three. After that anything can come, but never the same three floods as last time. */
export function pickFloods(first, last = '') {
  const plans = first ? FLOOD_PLANS.filter(p => p[0] === 'normal' && new Set(p).size === 3) : FLOOD_PLANS.filter(p => p.join() !== last);
  return [...plans[Math.floor(Math.random() * plans.length)]];
}

const sum = (g, k) => g.years.reduce((n, y) => n + (y[k] || 0), 0);
/** The ending a finished game earns. The first one that fits is the one. */
export function endingOf(g) {
  const kinds = g.huts.map(t => kindOf(g.site, t)), most = k => kinds.filter(x => x === k).length * 2 > kinds.length;
  if (sum(g, 'gone') && g.families < 3) return 'hungry';
  if (g.families >= 6) return 'town';
  if (g.stored >= 12) return 'store';
  if (sum(g, 'hit') >= 3) return 'again';
  if (kinds.every(k => k === 'high') && (g.idea === 'move' || g.years.some(y => y.flood === 'high'))) return 'hill';
  if (most('desert')) return 'desert';
  return g.idea === 'trade' ? 'friends' : 'green';
}
