/* The What If Atlas: checks the hard words and the encyclopedia.
 * TAG: TESTS-WORDS
 * Usage: node tests/words.cjs [folder for screenshots]     Needs Playwright with Chromium. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], problems = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };

(async () => {
  // --- The data: every name in the games has a page, and every page is complete --------------------------------------------
  const { WORDS, PARTS, SAID, split, forVoice } = await import('../js/data/words.js'), { FACTS } = await import('../js/data/facts.js');
  for (const [id, w] of Object.entries(WORDS)) {
    if (!PARTS[w.part] || !w.what?.[6] || !w.facts?.length) problems.push(`${id} is not complete`);
    for (const f of w.facts || []) if (!FACTS[f]) problems.push(`${id}: no fact ${f}`);
    if (!w.plain && w.say && !SAID[w.src]) problems.push(`${id}: no source for how to say it`);
    for (const [form] of w.forms) if (split(form)[0].id !== id) problems.push(`${form} opens ${split(form)[0].id}, not ${id}`);
  }
  if (forVoice('King Khufu') !== 'King Koofoo') problems.push('the reading voice does not get help with Khufu');
  // Names that need no help, or (Lehner) have no source for how they are said
  const EASY = 'Africa Hands On Drip Test Seed Race Tearing Clay Ramp Pull Undo Play Red Blue White Great Sea Pyramid Year Years King Greek English Real Mark Lehner Big River Town Village Fields Friends Hungry Land Many Hilltop Storehouse Green Desert Edge Hill Little Stone Goal Almost Hard Won What If Atlas That Came Back Towns Bakery Brewery Done Finish Sage Wise Old Two Kings City Middle Letters Quiet Angry Neighbors Lands Catfish United Kingdom England Scotland Ireland I BC BCE The'.split(' ');
  const strings = []; const walk = x => { if (typeof x === 'string') strings.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  walk({ ...await import('../js/data/nile1.js') }); walk({ ...await import('../js/data/nile20.js') }); walk({ ...await import('../js/data/lands2.js') }); walk((await import('../js/data/handson.js')).PROJECTS);
  const { BOMBS, BIG, KINDS } = await import('../js/data/pops.js'), { forLevel } = { forLevel: (w, l) => w[[12, 10, 8, 6].find(a => a <= l && w[a] !== undefined)] }, count = t => t.split(/\s+/).length;
  walk({ ...BOMBS, ...BIG });
  // Fact Bombs and Big Pictures: short enough for each age, with a source, and all three kinds in both games
  for (const [id, b] of Object.entries({ ...BOMBS, ...BIG })) for (const f of b.facts) if (!FACTS[f]) problems.push(`${id}: no fact ${f}`);
  for (const [id, b] of Object.entries(BOMBS)) for (const [l, most] of [[6, 15], [8, 30], [10, 45], [12, 60]]) if (count(forLevel(b.say, l)) > most) problems.push(`Fact Bomb ${id} is too long at level ${l}`);
  for (const [id, b] of Object.entries(BIG)) for (const [l, most] of [[6, 30], [8, 50], [10, 70], [12, 90]]) if (['then', 'now', 'why'].reduce((n, k) => n + count(forLevel(b[k], l)), 0) > most) problems.push(`Big Picture ${id} is too long at level ${l}`);
  for (const game of ['nile1', 'lands2', 'nile20']) for (const k in KINDS) if (!Object.values(BOMBS).some(b => b.game === game && b.kind === k)) problems.push(`${game} has no Fact Bomb of the kind ${k}`);
  for (const t of strings) for (const p of split(t)) if (!p.id) for (const m of p.text.matchAll(/(?<=[a-z,] )[A-Z][a-z]+/g)) if (!EASY.includes(m[0])) problems.push(`the name ${m[0]} has no page: ${t.slice(0, 70)}`);

  // Dates: found where they should be, and counted right (there is no year 0)
  const { findDates, ago, tellDate } = await import('../js/core/dates.js'), Y = new Date().getFullYear();
  for (const [text, want] of [['in about 5000 to 4000 BCE. They', '5000 to 4000 BCE:-5000'], ['In about 3150 BCE, Egypt', '3150 BCE:-3150'], ['about 7,000 years ago.', '7,000 years ago:-5000'], ['Egypt, about 4,600 years ago', '4,600 years ago:-2600'], ['stopped it in 1970.', '1970:1970'], ['written about 2,000 years later', ''], ['about 5,000 years old, shows', '5,000 years old:-3000'], ['more than 3,700 years', ''], ['2,000 pieces in 100 pots', '']])
    { const got = findDates(text).map(d => `${d.text}:${d.from}`).join(); if (got !== want) problems.push(`dates in "${text}": found ${got || 'none'}`); }
  if (ago(-1) !== Y || ago(1) !== Y - 1 || !tellDate(findDates('3150 BCE')[0]).past.includes('5,200')) problems.push('years ago are counted wrong');
  for (const t of strings) if (/\d BC\b/.test(t)) problems.push(`BC should be BCE: ${t.slice(0, 60)}`);

  // --- Using it by touch ------------------------------------------------------------------------------------------------------
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch();
  await Promise.all([[6, [375, 611]], [8, [390, 744]], [12, [820, 1180]]].map(async ([level, [width, height]]) => {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' }), page = await ctx.newPage(), bad = m => problems.push(`level ${level}: ${m}`);
    page.setDefaultTimeout(8000); page.on('pageerror', e => bad('error: ' + e.message));
    const look = async name => {
      const r = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return { wide: Math.max(document.documentElement.scrollWidth - innerWidth, d ? d.scrollWidth - d.clientWidth : 0), small: d && [...d.querySelectorAll('button:not(.w)')].map(b => b.getBoundingClientRect()).some(b => b.width < 43.5 || b.height < 43.5) }; });
      if (r.wide > 0) bad(`${name}: ${r.wide}px too wide`); if (r.small) bad(`${name}: a small button`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `words-${level}-${name}.png`) });
    };
    const entry = () => page.locator('#words[open] .entry').getAttribute('data-entry'), shut = () => page.locator('#words .shut').tap();
    const mine = () => page.evaluate(() => JSON.parse(localStorage['whatif.players'])[0].words || {});
    try {
      // Hear what is sent to the reading voice, since a test cannot listen
      await page.addInitScript(() => { window.said = []; const s = window.speechSynthesis; if (s) s.speak = u => window.said.push(u.text); });
      await page.goto(base); await page.getByText('Open the book').click(); await page.locator('.add').click();
      await page.locator('#pname').fill('Tester'); await page.locator(`[data-level="${level}"]`).click(); await page.getByText('Join the game').click();
      await page.locator('[data-player]').click(); await page.locator('[data-page=nile20] .big').click();
      // The first time a word comes up, how to say it is beside it. A tap opens its page
      await page.locator('.words .w').first().waitFor(); await look('text');
      if (!/Khufu \(KOO-foo\)/.test(await page.locator('.words').textContent())) bad('Khufu is not spelled out');
      const area = await page.locator('.words .w').first().evaluate(e => parseFloat(getComputedStyle(e, '::after').height)); if (area < 44) bad('a word is hard to tap');
      await page.locator('.words [data-word=khufu]').tap(); if (await entry() !== 'khufu') bad('tapping Khufu did not open his page');
      await look('khufu');
      await page.evaluate(() => { window.said = []; }); await page.locator('.sayit').tap(); await page.waitForTimeout(1700); if ((await page.evaluate(() => said))[0] !== 'Koofoo') bad('Say it did not say Khufu: ' + await page.evaluate(() => said));
      await shut();
      await page.locator('.acts .big').tap(); await page.locator('.acts .big').tap(); await page.locator('[data-id=skip]').tap(); await page.locator('.nile20').waitFor();
      if ((await mine()).khufu !== 1) bad('Khufu was not kept in the book');
      // The book: found pages open, and the rest are question marks
      await page.waitForTimeout(100); await page.locator('#wordbook').tap(); if (await page.locator('#words .entry').count()) await page.getByText('All pages').tap();
      await page.locator('#words .wlist').first().waitFor(); await look('book');
      const n = Object.keys(await mine()).length; if (await page.locator('[data-open]').count() !== n || await page.locator('.lost').count() !== Object.keys(WORDS).length - n) bad('the book does not match what was found');
      await page.locator('[data-open=pyramid]').tap(); if (await entry() !== 'pyramid') bad('the pyramid page did not open'); await look('pyramid'); await shut();
      // A picture of an item opens its page too: the grain basket at the top of the map
      await page.locator('.hud .stats span').nth(1).tap(); if (await entry() !== 'basket') bad('tapping the basket did not open its page'); await shut();
      // Every surprise and every town card, straight from its own words
      for (const id of ['hippo', 'elephantine', 'vizier', 'lever', 'papyrus', 'mediterranean']) { await page.evaluate(async id => (await import('./js/core/words.js')).openWord(id), id); await look(id); }
      await shut();
      await page.locator('#home').tap(); await page.locator('[data-player]').tap(); await page.getByText(/My encyclopedia/).tap(); await page.locator('#words .wlist').first().waitFor(); await shut();
      // Chapter 1: a word on the map
      await page.locator('[data-page=nile1] .big').tap(); await page.locator('.map .label [data-word=egypt]').tap(); if (await entry() !== 'egypt') bad('tapping Egypt on the map did not open its page'); await shut(); await look('chapter1');
      // A date opens the timeline, and from a page of the book, Back returns to that page
      await page.locator('#words').evaluate(d => d.open && d.close());
      await page.evaluate(async () => (await import('./js/core/words.js')).openWord(JSON.parse(localStorage['whatif.players'])[0].level < 8 ? 'nile' : 'egypt'));
      if (level >= 8) { await page.locator('#words [data-date="-3150"]').tap(); await page.locator('.tline').waitFor(); await look('date'); if (!/About 5,\d00 years ago/.test(await page.locator('.date h1').textContent())) bad('the timeline has the wrong age'); await page.getByText('‹ Back').tap(); if (await entry() !== 'egypt') bad('Back did not return to Egypt'); }
      for (const [k, t] of ['in about 5000 to 4000 BCE', 'about 4,600 years ago', 'in 1970', 'more than 6,000 years ago'].entries()) { await page.evaluate(async t => { const w = await import('./js/core/words.js'), d = await import('./js/core/dates.js'); w.openDate(d.findDates(t)[0]); }, t); await look('date' + k); if (await page.evaluate(() => { const r = [...document.querySelectorAll('.tevent')].map(e => e.getBoundingClientRect()); return r.some((a, i) => i && a.top < r[i - 1].bottom - 1); })) bad('names on the timeline touch'); }
      await shut();
    } catch (e) { bad('stopped: ' + e.message.split('\n').slice(0, 14).join(' ~ ').slice(0, 900)); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `FAILED-words-${level}.png`) }); }
    await ctx.close();
  }));
  await browser.close(); server.close();
  if (problems.length) { console.log(problems.length + ' problems:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
  console.log('The words and the encyclopedia are fine.');
})();
