/* The What If Atlas: checks Iz's notes pencil, with a stand-in for Claude's page tools.
 * TAG: TESTS-NOTES
 * Usage: node tests/notes.cjs [folder for screenshots]     Needs Playwright with Chromium.
 * It cannot check that a real note reaches a real chat. Only a note sent from the published game shows that. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], problems = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };

/** Runs in the page: a small database and comment box that remember what they were given. */
function standIn({ owner, fail }) {
  const docs = JSON.parse(sessionStorage.docs || '{}'), hear = new Set(), sent = [];
  const snap = () => ({ docs: Object.entries(docs).map(([id, d]) => ({ id, data: () => d })).sort((a, b) => a.data().at < b.data().at ? 1 : -1) });
  const tell = () => { sessionStorage.docs = JSON.stringify(docs); hear.forEach(f => f(snap())); };
  const query = { orderBy: () => query, limit: () => query, onSnapshot: f => { hear.add(f); setTimeout(() => f(snap())); return () => {}; } };
  const db = { collection: () => query, doc: p => { const id = p.split('/')[1]; return { get: async () => ({ exists: false }), set: async d => { docs[id] = d; tell(); }, update: async d => { docs[id] = { ...docs[id], ...d }; tell(); } }; } };
  const comments = { anchorFor: async () => ({ path: '#place', x: 0, y: 0 }), canSendToClaude: async () => window.mock.fail ? 'no_session' : 'available', customAnchors: async () => ({ placed() {}, exitMode() {} }),
    sendToClaude: async ({ text }) => { if (window.mock.fail) throw { code: 'claude_unavailable' }; sent.push(text); return { threadId: 't' + sent.length, commentId: 'c' }; } };
  window.mock = { docs, sent, tell, fail };
  window.claude = { use: async n => ({ user: { isOwner: async () => owner }, db, comments })[n] ?? null };
}

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch();
  const start = async (size, opts) => {
    const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true, reducedMotion: 'reduce' }), page = await ctx.newPage();
    page.setDefaultTimeout(8000); await page.addInitScript(standIn, opts); await page.goto(base);
    return { ctx, page };
  };

  await Promise.all([['small', [375, 611]], ['iphone', [390, 744]], ['ipad', [820, 1180]]].map(async ([name, size]) => {
    const { ctx, page } = await start(size, { owner: true }); await ctx.grantPermissions(name === 'ipad' ? [] : ['clipboard-read', 'clipboard-write']);
    const bad = m => problems.push(`${name}: ${m}`), pencil = page.locator('#pencil'), last = () => page.evaluate(() => mock.sent.at(-1));
    page.on('pageerror', e => bad('error: ' + e.message));
    const shot = n => SHOTS && page.screenshot({ path: path.join(SHOTS, `notes-${name}-${n}.png`) });
    const write = async words => { await pencil.tap(); if (!await page.evaluate(() => document.activeElement.id === 'notetext')) bad('the text box is not ready to type in'); await page.keyboard.type(words); await page.locator('#notesend').tap(); await page.locator('#notes').waitFor({ state: 'hidden' }); };
    const sent = n => page.waitForFunction(n => mock.sent.length === n, n);

    await pencil.waitFor(); await shot('title'); await write('Make the title bigger'); await sent(1);
    if (!/^Make the title bigger/.test(await last()) || !/Screen: Title/.test(await last()) || !/Version: v01/.test(await last())) bad('the title note lost something: ' + await last());
    await page.waitForFunction(() => Object.values(mock.docs).some(d => d.sent && d.thread === 't1'));

    // Into a game, with a player whose name must not travel
    await page.getByText('Open the book').tap(); await page.locator('.people .add').tap(); await page.locator('#pname').fill('Zebedee'); await page.getByText('Join the game').tap();
    await page.locator('[data-player]').tap(); await shot('who'); await page.locator('[data-page="nile20"] .big').tap(); await page.locator('.nile20, .acts .big').first().waitFor();
    await shot('game');
    const before = await page.locator('.words').textContent();
    await write('Zoom in here'); await sent(2);
    if (!/Screen: 20 Years on the Nile/.test(await last()) || !/The Sage says: /.test(await last())) bad('the game note does not say where: ' + await last());
    if (/Zebedee/.test(await last())) bad('a player’s name went with a note');
    if (await page.locator('.words').textContent() !== before) bad('the game moved while a note was open');

    // The pencil works on top of the encyclopedia and the version box
    await page.locator('#wordbook').tap(); await page.locator('#words[open] #pencil').waitFor(); await write('Bigger pictures'); await sent(3);
    if (!/Box: Encyclopedia/.test(await last())) bad('the encyclopedia is not named: ' + await last());
    if (!await page.locator('#words').evaluate(d => d.open)) bad('the encyclopedia closed');
    await page.locator('#words .shut').tap(); await page.locator('body > #pencil').waitFor();

    // Drag: it moves, does not open, and stays put after a reload
    const cdp = await ctx.newCDPSession(page), b = await pencil.boundingBox(), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await touch('touchStart', b.x + 20, b.y + 20); for (let i = 1; i <= 6; i++) await touch('touchMove', b.x + 20 - i * 40, b.y + 20 + i * 20); await touch('touchEnd');
    const c = await pencil.boundingBox();
    if (Math.abs(b.x - c.x - 240) > 3 || Math.abs(c.y - b.y - 120) > 3) bad(`the pencil did not follow the finger: ${b.x - c.x}, ${c.y - b.y}`);
    if (await page.locator('#notes').evaluate(d => d.open)) bad('dragging opened the box');


    // An update in the middle of a note brings the words back
    await pencil.tap(); await page.locator('#notes[open]').waitFor(); await page.keyboard.type('Half a thou'); await page.reload(); await page.locator('#notes[open]').waitFor();
    if (await page.locator('#notetext').inputValue() !== 'Half a thou') bad('a half-written note was lost');
    await page.locator('#noteshut').tap();
    const d = await pencil.boundingBox(); if (Math.abs(d.x - c.x) > 2 || Math.abs(d.y - c.y) > 2) bad('the pencil forgot its place');

    // Claude cannot be reached: the note is kept, says so, and can be sent again
    await page.evaluate(() => { mock.fail = true; }); await write('ght'); await page.waitForFunction(() => /didn’t get it/.test(document.getElementById('toast').textContent));
    await pencil.tap(); await page.locator('#noteabout.warn').waitFor(); await shot('unsent');
    await page.evaluate(() => { mock.fail = false; }); await page.getByText('Send again').tap(); await sent(1);
    if (!/^Half a thought/.test(await last())) bad('sending again sent the wrong words: ' + await last());
    await page.locator('#noteshut').tap();

    // Claude answers: a dot, then the version in the list
    await page.evaluate(() => { const k = Object.keys(mock.docs); Object.assign(mock.docs[k[0]], { status: 'done', version: 'v01.0016' }); Object.assign(mock.docs[k[1]], { status: 'question', reply: 'Which town?' }); Object.assign(mock.docs[k[2]], { status: 'working' }); mock.tell(); });
    await page.locator('#pencil i').waitFor(); await pencil.tap(); await page.getByText('Done in v01.0016').waitFor(); await page.getByText('Claude: Which town?').waitFor(); await shot('list');
    await page.getByText('Copy my notes').tap(); await page.locator('#notecopy', { hasText: /Copied|Now tap/ }).waitFor();
    const copied = await page.evaluate(async () => { const s = document.getElementById('notesheet'); return s.hidden ? navigator.clipboard.readText() : s.value; });
    if (!/Zoom in here/.test(copied) || !/Bigger pictures/.test(copied) || /Make the title bigger/.test(copied)) bad('the wrong notes were copied: ' + copied);
    const r = await page.evaluate(() => ({ wide: Math.max(document.documentElement.scrollWidth - innerWidth, document.getElementById('notes').scrollWidth - document.getElementById('notes').clientWidth), small: [...document.querySelectorAll('#notes button')].map(e => e.getBoundingClientRect()).some(b => b.width < 43.5 || b.height < 43.5), low: document.getElementById('notetext').getBoundingClientRect().bottom }));
    if (r.wide > 0) bad(`${r.wide}px too wide`); if (r.small) bad('a small button'); if (r.low > 240) bad(`the text box reaches ${r.low}px down, under the keyboard`);
    await page.locator('#noteshut').tap(); if (await page.locator('#pencil i').isVisible()) bad('the dot stayed after the news was read');

    // Hiding it on a device that children use
    await page.locator('#version').tap(); await page.locator('#notetoggle').tap(); await page.locator('#logclose').tap(); if (await pencil.isVisible()) bad('the pencil did not hide');
    await page.reload(); await page.locator('#version').tap(); await page.locator('#notetoggle').waitFor(); if (await pencil.isVisible()) bad('the pencil came back by itself');
    await page.locator('#notetoggle').tap(); if (!await pencil.isVisible()) bad('the pencil did not come back');
    await ctx.close();
  }));

  const { page } = await start([390, 744], { owner: false }); await page.getByText('Open the book').waitFor(); await page.waitForTimeout(300);
  if (await page.locator('#pencil, #notes').count()) problems.push('someone who is not the owner has the pencil');
  await page.locator('#version').tap(); await page.locator('#log[open]').waitFor(); if (await page.locator('#notetoggle').isVisible()) problems.push('someone who is not the owner sees the notes switch');

  await browser.close(); server.close();
  console.log(problems.length ? problems.join('\n') : 'Notes: all good');
  process.exit(problems.length ? 1 : 0);
})().catch(e => { console.error(problems.join('\n')); console.error(e); process.exit(1); });
