/* The What If Atlas: the words and the landmarks on the timeline that opens when a date is tapped.
 * TAG: DATA-DATES
 * `move` shifts a name up or down a little, so two that are close together do not touch. Years BCE are negative. Each landmark needs a fact in js/data/facts.js. */
export const OLDEST = -5500;                              // where the timeline starts
export const EVENTS = [
  { year: -5000, name: 'Early farms', fact: 'merimde' },
  { year: -3150, name: 'One king', fact: 'king', move: -9 },
  { year: -2600, name: 'Great Pyramid', fact: 'pyramid', move: 9 },
  { year: 1, name: 'Year 1', fact: 'bce' },
];
/** What BCE and CE mean, by age. */
export const BCE = {
  6: 'BCE means “before year 1”. Look: the bigger a BCE number is, the longer ago it was!',
  8: 'BCE means Before the Common Era: all the years before year 1. They count backward, so 5000 BCE is longer ago than 4000 BCE. We live in CE, the Common Era.',
  10: 'BCE means Before the Common Era: all the years before year 1. They count backward, so 5000 BCE is longer ago than 4000 BCE. We live in CE, the Common Era. Some books write BC and AD instead. Those are the same years with older names.',
};
export const CE = {
  6: 'This was after year 1, so it is not very long ago!',
  8: 'CE means Common Era: the years from year 1 until now. The years before that are BCE, Before the Common Era.',
};
/** For older players: how to work it out. */
export const SUM = 'Work it out: add this year to the BCE year, then take away 1, because there was no year 0.';
