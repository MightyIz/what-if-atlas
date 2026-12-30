/* The What If Atlas: dates that can be tapped, and the timeline that shows how long ago they are.
 * TAG: CORE-DATES
 * findDates() finds dates in the game's text: "3150 BCE", "5000 to 4000 BCE", "7,000 years ago", "about 5,000 years old" and
 * "in 1970". Years BCE are negative numbers here, so -3150 is 3150 BCE. "2,000 years later" is not a date, so it is left alone.
 * timeline() draws the pop-up's picture. js/core/words.js opens the pop-up. The words are in js/data/dates.js. */
import { h } from './dom.js';
import { EVENTS, OLDEST } from '../data/dates.js';

const FORMS = /(?:\b(about|more than) )?(?:\b(\d{3,4}) to (\d{3,4}) BCE\b|\b(\d{3,4}) BCE\b|\b(\d{1,3},\d{3}) years (?:ago|old)\b|(?<=\b[Ii]n (?:about )?)((?:1\d|20)\d\d)\b(?![,-]\d| BCE| years))/g;
const thisYear = () => new Date().getFullYear(), num = n => n.toLocaleString('en-US');
const round = n => Math.round(n / 100) * 100;
/** Years between a year and now. There is no year 0, so one year comes off when counting across from BCE. */
export const ago = year => year < 0 ? thisYear() - year - 1 : thisYear() - year;
const before = n => { const y = thisYear() - n; return y > 0 ? y : y - 1; };
export const yearName = y => y < 0 ? `${-y} BCE` : `${y} CE`;

/** [{ at, text, from, to, about, more }] for each date in a text. `text` is the part to tap, without "about". */
export function findDates(text) {
  return [...text.matchAll(FORMS)].map(m => {
    const [all, how, a, b, bce, years, ce] = m, text = how ? all.slice(how.length + 1) : all, n = years && +years.replace(',', '');
    const from = a ? -a : bce ? -bce : years ? round(before(n)) : +ce, to = a ? -b : from;
    return { at: m.index + all.length - text.length, text, from, to, exact: !!ce, more: how === 'more than', said: n };
  });
}

/** The words for a date: its name, and how long ago that was. */
export function tellDate(d) {
  const range = d.from !== d.to, long = d.said || round(ago(d.from));
  const name = d.exact ? yearName(d.from) : range ? `${-d.from} to ${-d.to} BCE` : `${d.more ? 'Before' : 'About'} ${yearName(d.from)}`;
  const past = d.exact ? `${num(ago(d.from))} years ago` : range ? `About ${num(long)} to ${num(round(ago(d.to)))} years ago` : `${d.more ? 'More than' : 'About'} ${num(long)} years ago`;
  return { name, past, lives: long >= 1000 ? Math.round(long / 80) : 0, sum: d.from < 0 && !d.said ? `${-d.from} + ${thisYear()} − 1 = ${num(ago(d.from))}` : '' };
}

/** A line from long ago (top) to today (bottom), drawn to scale. The tapped date is on the left, and things to compare it with are on the right. */
export function timeline(d) {
  const now = thisYear(), y = year => (year - OLDEST) / (now - OLDEST) * 100, top = y(d.from), tall = y(d.to) - top, { name, past } = tellDate(d);
  return h('div', { class: 'tline', role: 'img', 'aria-label': `A timeline from ${yearName(OLDEST)} to today. ${name} is ${past.toLowerCase()}.` },
    h('div', { class: 'tbar' }, h('span', { class: 'bce', style: `height:${y(1)}%` }, 'BCE'), h('span', { class: 'ce' }, 'CE'), h('i', { class: 'tmark', style: `top:${top}%;height:${tall}%` })),
    h('div', { class: 'tpick', style: `top:${top + tall / 2}%` }, h('b', {}, name)),
    [...EVENTS, { year: now, name: 'Today' }].map(e => h('div', { class: 'tevent', style: `top:${y(e.year)}%;--move:${e.move || 0}px` }, h('b', {}, e.name), h('small', {}, e.year === 1 ? '1 CE' : yearName(e.year)))));
}
