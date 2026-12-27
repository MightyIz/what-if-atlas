/* The What If Atlas: the land around each village, as a grid of tiles for the playable map.
 * TAG: DATA-LAND
 * North is up. Each land faces the way the real place does (see `banks` in js/data/facts.js):
 *   Merimde has the river to its east, the Faiyum lake is to the south, and Badari has the river to its west.
 * Letters: w water, r reeds (too wet to use), d desert, h hill, c cliff.
 * Numbers 1 to 5 are low fields: 1 is by the river and floods first, 5 floods only in a very high flood.
 * Every land has exactly two fields of each number, so the three places stay fair. */
export const COLS = 7, ROWS = 8;

export const LANDS = {
  merimde: { tiles: ['ddh41ww', 'dd53hww', 'dhh21ww', 'dddh2ww', 'ddh43ww', 'ddd5hww', 'dddhrww', 'ddddrww'], left: 'd', right: 'wgggg' },
  faiyum: { tiles: ['ddddddd', 'dhddhdd', 'hhd54hd', 'd5323hd', 'h41r21h', 'rwwwwwr', 'wwwwwww', 'wwwwwww'], left: 'd', right: 'd' },
  badari: { tiles: ['ww13hdc', 'ww24hcc', 'wwr5hdc', 'wwhhddc', 'ww12hcc', 'ww34hdc', 'wwh5ddc', 'wwrhdcc'], left: 'wggdd', right: 'c' },
};

/** The letter of a tile. Tiles are counted from 0 at the top left, along each row. */
export const letter = (site, t) => LANDS[site].tiles[Math.floor(t / COLS)][t % COLS];
/** Which flood reaches a tile: 1 to 5, or 9 for land that never floods. */
export const level = (site, t) => +letter(site, t) || 9;
/** The kind of place a hut would stand: bank (low land), high (a hill), desert, or null if nobody can build there. */
export const kindOf = (site, t) => ({ h: 'high', d: 'desert' })[letter(site, t)] ?? (level(site, t) < 9 ? 'bank' : null);
export const everyTile = Array.from({ length: COLS * ROWS }, (_, t) => t);
/** Tiles a hut can stand on. Pass a kind to get only those. */
export const buildable = (site, kind) => everyTile.filter(t => kind ? kindOf(site, t) === kind : kindOf(site, t));
