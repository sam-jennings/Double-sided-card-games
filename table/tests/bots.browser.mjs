// Not run by node --test. First: npx http-server -p 8123 -c-1 (from the repo root). Pictures go to /tmp/t.
// node table/tests/bots.browser.mjs ph|pc players   one person plays a round of BLIGHT against the computer
// node table/tests/bots.browser.mjs room            two people and a computer player in a live room. Deletes its own room
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/')('playwright');
mkdirSync('/tmp/t', { recursive: true });
const [how, count = '3'] = process.argv.slice(2); const N = Number(count); const U = 'http://localhost:8123/table/';
const proxy = process.env.HTTPS_PROXY; const b = await chromium.launch({ proxy: proxy ? { server: proxy, bypass: 'localhost' } : undefined });
const errors = []; const all = []; let code;
async function open(name, url, size) {
  const p = await (await b.newContext({ viewport: size })).newPage(); p.setDefaultTimeout(15000); all.push(p);
  p.on('pageerror', (e) => errors.push(name + ': ' + e.message)); await p.goto(url); return p;
}
const shot = (p, name) => p.screenshot({ path: `/tmp/t/bots-${how}${how === 'room' ? '' : N}-${name}.png` });
const status = (p) => p.locator('.status b').innerText();
const fits = (p) => p.evaluate(() => { const f = document.querySelector('.felt'); return { sideways: document.documentElement.scrollWidth - innerWidth, table: f.scrollHeight, visible: f.clientHeight }; });
/** Plays the first card that follows, by looking at the hand as a person would. */
async function playCard(p) {
  const led = (await p.locator('.area.row h3').innerText()).match(/(\w+) was led/i)?.[1];
  const names = ['Moon', 'Leaf', 'Wave', 'Flame', 'Eye', 'Mask', 'Key', 'Star', 'Crown']; const n = led ? 1 + names.findIndex((x) => x.toLowerCase() === led.toLowerCase()) : 0;
  const ids = await p.locator('.hand .tc').evaluateAll((x) => x.map((e) => e.dataset.key)); const at = ids.findIndex((id) => id.split('-').map(Number).includes(n));
  await p.locator('.hand .tc').nth(Math.max(0, at)).click(); await p.click(at >= 0 ? `.acts .btn:text-is("Play as ${names[n - 1]}")` : '.acts .btn:has-text("Play as") >> nth=0');
}
try {
  if (how !== 'room') {
    const p = await open('Ana', U, how === 'ph' ? { width: 390, height: 780 } : { width: 1280, height: 800 });
    await p.fill('#name', 'Ana'); await p.click('.btn:text-is("Try it alone")'); await p.click('.pick:has-text("BLIGHT")'); if (N !== 3) await p.click(`.counts .pick:text-is("${N}")`);
    await shot(p, 'setup'); await p.click('.btn:text-is("Deal")'); await p.waitForSelector('.felt'); assert.equal(await p.locator('.views').count(), 0, 'no looking from the other seats');
    const seen = new Set(); let undone = false; const t0 = Date.now();
    for (;;) {
      const next = await p.waitForSelector('.status.yours, [data-key="a:Turn the cards over"], [data-key="a:Give them the trick"], [data-key=count]'); if (await p.locator('[data-key=count]').count()) break;
      const key = await next.getAttribute('data-key'); const kind = key ? key.slice(2, 6) : (await status(p)).split(' ').at(-1);
      if (!seen.has(kind)) { seen.add(kind); await shot(p, kind.replace(/\W/g, '')); console.log(kind, await status(p), JSON.stringify(await fits(p))); }
      if (!undone && kind === 'Turn') { // back to my own card, not the computer's
        undone = true; const held = await p.locator('.hand .tc').count(); await p.click('[data-key=undo]'); await p.waitForFunction((k) => document.querySelectorAll('.hand .tc').length === k, held + 1); assert.ok(await p.locator('.status.yours').count()); continue;
      }
      if (key) await next.click(); else if (await p.locator('text="I take the trick"').count()) await p.click('text="I take the trick"'); else await playCard(p);
    }
    await shot(p, 'end'); console.log('round took', Math.round((Date.now() - t0) / 1000), 's', JSON.stringify(await fits(p))); await p.click('[data-key=count]'); await p.click('dialog .btn'); await p.waitForSelector('dialog >> text=Total'); await shot(p, 'score');
    await p.click('dialog .btn:has-text("Deal round 2")'); await p.waitForSelector('.status >> text=/Computer 1 (leads|played)/'); await p.waitForSelector('.status.yours');
    await p.reload(); await p.waitForSelector('.status.yours'); // and a page that is opened again carries on
    await p.click('[data-key=menu]'); await p.click('text="Playtest log"'); const text = await p.locator('.report').innerText(); assert.match(text, new RegExp(`one person and ${N - 1} computer players`)); assert.ok(!text.includes('Rule slip')); await shot(p, 'log'); await p.click('dialog .btn:text-is("Close")');
    // stopped while it is a computer player's turn, then carrying on
    await playCard(p); await p.click('[data-key=menu]'); await p.click('text="Stop the game here"'); await p.click('dialog .btn:text-is("Stop here")'); await p.click('dialog .btn:text-is("Skip")'); if (await p.locator('dialog .btn:text-is("Close")').count()) await p.click('dialog .btn:text-is("Close")');
    if (await p.locator('[data-key=on]').count()) { await p.click('[data-key=on]'); await p.waitForSelector('[data-key=on]', { state: 'detached' }); console.log('carried on after stopping'); }
    await p.click('[data-key=menu]'); await p.click('text="New game"'); await shot(p, 'newgame'); await p.click('dialog >> text="I play every seat"'); await p.click('dialog .btn:text-is("Deal")'); await p.waitForSelector('.views');
  } else {
    const size = { width: 390, height: 780 };
    const a = await open('Ana', U, size); await a.fill('#name', 'Ana'); await a.click('.btn:text-is("Start a table")'); await a.waitForSelector('.seats li'); code = new URL(a.url()).hash.slice(1);
    const c = await open('Ben', U + '#' + code, size); await c.fill('#name', 'Ben'); await c.click('text="Sit down"'); await a.waitForSelector('.seats li:has-text("Ben")');
    await a.click('.pick:has-text("BLIGHT")'); await a.waitForSelector('text="Deal BLIGHT with 1 computer player"'); await shot(a, 'lobby');
    await a.click('text="Deal BLIGHT with 1 computer player"'); await shot(a, 'first'); await a.click('dialog .btn:text-is("Deal")'); await Promise.all([a, c].map((p) => p.waitForSelector('.felt.blight')));
    const d = await open('Cy', U + '#' + code, size); await d.waitForSelector('.felt'); await d.click('text="Join the next game"'); await d.fill('dialog #name', 'Cy'); await d.click('dialog .btn:text-is("Join")'); await a.waitForTimeout(1500);
    console.log('Cy watches:', await d.locator('.hand').count() === 0, '| third seat on each screen:', await Promise.all([a, c, d].map((p) => p.locator('.mat h2').allInnerTexts())));
    // Whoever may press something presses it, until Ben is to play just before the computer. Then Ana's page goes away and Ben's steps in
    const press = async () => { for (const p of [a, c]) { const b1 = p.locator('.acts .btn').filter({ hasText: /Turn the cards over|I take the trick|Give them the trick/ }); if (await b1.count()) { await b1.click(); return; } if (/ (plays a card|leads)\.$/.test(await status(p)) && await p.locator('.status.yours').count()) { await playCard(p); return; } } };
    const ready = async () => await c.locator('.status.yours').count() && /Ben (plays|leads)/.test(await status(c)) && await c.locator('.area.row .tc').count() < 2;
    const until = Date.now() + 60000; let pressed = 0;
    while (pressed < 9 || !(await ready())) { assert.ok(Date.now() < until, 'the game got stuck: ' + await status(c)); await press(); pressed++; await c.waitForTimeout(700); }
    await shot(c, 'mid'); await a.close(); const t = Date.now(); await playCard(c); await c.waitForSelector('.status >> text="Computer 1 played a card."'); console.log('after Ana left, the computer still moved', `(${Date.now() - t} ms)`);
    const moves = Object.values(JSON.parse(execFileSync('curl', ['-s', `https://archmage-trials-default-rtdb.firebaseio.com/rooms/dk-${code}/m.json`]).toString())).map((x) => JSON.parse(x));
    const plays = moves.filter((m) => m.say === 'play'); console.log('plays by seat:', [0, 1, 2].map((p) => plays.filter((m) => m.p === p).length)); assert.equal(new Set(plays.map((m) => m.steps[0][1][0].id)).size, plays.length, 'no card is played twice'); assert.deepEqual(moves.find((m) => m.t === 'start').bots, [2]);
  }
  assert.deepEqual(errors, []); console.log('bots', how, N, ': all good');
} catch (e) { console.log('FAIL', e.stack.split('\n').slice(0, 7).join('\n'), errors); for (const [i, p] of all.entries()) if (!p.isClosed()) await shot(p, 'fail' + i); process.exitCode = 1; } finally {
  await b.close();
  if (/^[A-Z]{6}$/.test(code || '')) console.log('deleted own test room:', execFileSync('curl', ['-s', '-X', 'DELETE', `https://archmage-trials-default-rtdb.firebaseio.com/rooms/dk-${code}.json`]).toString());
}
