/* The What If Atlas: checks the year at the top of a map. The other tests use it.
 * TAG: TESTS-YEAR
 * The year is big enough to tap, on the screen, clear of the other buttons, and a tap opens the timeline with the right date. */
module.exports = async (page, bad, where, year) => {
  const sign = page.locator('.show .when.year');
  if (await sign.count() !== 1) return bad(`${where}: there is no year on the map`);
  if (!(await sign.textContent()).includes(year)) bad(`${where}: the year says ${await sign.textContent()}, not ${year}`);
  const wrong = await page.evaluate(() => {
    const s = document.querySelector('.show .when.year').getBoundingClientRect();
    const hit = e => { const b = e.getBoundingClientRect(); return b.width && b.left < s.right && b.right > s.left && b.top < s.bottom && b.bottom > s.top; };
    return [s.height < 44 && 'it is too small', (s.left < 0 || s.right > innerWidth || s.top < 0) && 'it is off the screen',
      ...[...document.querySelectorAll('.show .chip, .show .stats span, .show .goal:not([hidden]), .show .help:not([hidden]), .panel')].filter(hit).map(e => 'it covers ' + (e.textContent.slice(0, 20) || e.className))].filter(Boolean);
  });
  if (wrong.length) bad(`${where}, the year: ${wrong.join(', ')}`);
  await sign.click();
  await page.locator('#words .tline').waitFor();
  if (!(await page.locator('#words .dname').textContent()).includes(year)) bad(`${where}: the timeline shows another date`);
  await page.locator('#words').evaluate(d => { d.close(); d.replaceChildren(); });
};
