// Not run by node --test. First: npx http-server -p 8123 -c-1 (from the repo root). Pictures go to /tmp/t.
// node table/tests/log.browser.mjs — two browsers in one live room play a whole DEADLOCK match, one on a phone, then stop
// a LODGE match early. Checks who is asked, who can read what, and the copied report. Deletes its own room.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/')('playwright');
mkdirSync('/tmp/t', { recursive: true });
const proxy = process.env.HTTPS_PROXY; const b = await chromium.launch({ proxy: proxy ? { server: proxy, bypass: 'localhost' } : undefined });
const errors = []; let code; const all = [];
async function open(name, url, size) {
  const c = await b.newContext({ viewport: size, permissions: ['clipboard-read', 'clipboard-write'] }); const p = await c.newPage(); p.setDefaultTimeout(8000); all.push(p);
  p.on('pageerror', (e) => errors.push(name + ': ' + e.message)); await p.goto(url); await p.fill('#name', name); return p;
}
const shot = (p, name) => p.screenshot({ path: `/tmp/t/log-${name}.png` });
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
try {
  const a = await open('Ana', 'http://localhost:8123/table/', { width: 1280, height: 800 });
  await a.click('.btn:text-is("Start a table")'); await a.waitForSelector('.seats li'); code = new URL(a.url()).hash.slice(1);
  const c = await open('Ben', 'http://localhost:8123/table/#' + code, { width: 390, height: 780 }); await c.click('text="Sit down"'); await a.waitForSelector('.seats li:has-text("Ben")');
  await a.click('.pick:has-text("DEADLOCK")'); await a.click('.btn:text-is("Deal DEADLOCK")'); await a.click('dialog .btn:text-is("Deal")');
  await Promise.all([a, c].map((p) => p.waitForSelector('.felt.deadlock')));
  const claim = async (p) => { await p.waitForSelector('.status.yours'); await p.locator('.grid .tc:not(.owned)').first().click(); await p.click('.acts .btn >> nth=0'); };
  for (let game = 0; game < 2; game++) {
    const [one, two] = game ? [c, a] : [a, c];
    for (let i = 0; i < 18; i++) {
      await claim(one); await claim(two);
      if (!game && i === 3) { await c.click('[data-key=menu]'); await c.click('text="Playtest log"'); await c.waitForSelector('text="The round you are playing is left out until it is counted."'); assert.equal(await c.locator('.report h3').count(), 0); await c.click('dialog .btn:text-is("Close")'); }
      if (!game && i === 4) { const [tab] = await Promise.all([a.context().waitForEvent('page'), a.click('.bar .chip:text-is("Rules")')]); await tab.close(); }
    }
    await a.click('[data-key=count]'); await a.click('dialog .btn:text-is("Write it down")'); await a.waitForSelector('dialog >> text=Total');
    if (!game) { await shot(a, 'between'); assert.equal(await c.locator('dialog').count(), 0, 'nobody is interrupted between games'); await a.click('dialog .btn:has-text("Swap roles")'); await c.waitForSelector('.grid .tc:not(.owned)'); }
  }
  await c.waitForSelector('dialog >> text="How was it?"'); await shot(c, 'ended'); // the scores came up by themselves
  await a.click('dialog .btn:text-is("How was it?")'); await a.click('.question[data-q=again] .pick:text-is("No")'); await a.click('.question[data-q=learn] .pick:text-is("I made it")'); await a.fill('[data-q=other]', 'Tense to the end'); await shot(a, 'ask-pc'); await a.click('dialog .btn:text-is("Send my answers")'); await a.waitForSelector('dialog .btn:text-is("Play a new game")'); await a.click('dialog .btn:text-is("Playtest log")');
  assert.match(await a.locator('.report').innerText(), /Tense to the end/); await shot(a, 'report-pc');
  // Ben can't read Ana's answers before sending or skipping
  await c.click('dialog .btn:text-is("Playtest log")'); const early = await c.locator('.report').innerText(); assert.ok(!early.includes('Tense')); assert.match(early, /once you have sent or skipped yours/); await c.click('dialog .btn:text-is("Close")');
  await c.click('[data-key=ask]'); await c.click('.question[data-q=again] .pick:text-is("Yes")'); await shot(c, 'ask-phone'); assert.equal(await wide(c), 0);
  await c.click('dialog .btn:text-is("Skip")'); await c.waitForSelector('dialog >> text=Total'); await c.click('dialog .btn:text-is("Playtest log")'); assert.match(await c.locator('.report').innerText(), /Tense/); await shot(c, 'report-phone'); assert.equal(await wide(c), 0);
  await c.locator('.report').evaluate((e) => e.closest('dialog').scrollTo(0, 420)); await shot(c, 'report-phone2'); await c.click('dialog .btn:text-is("Close")');
  await a.click('[data-key=copylog]'); await a.waitForSelector('text="Copied."'); const text = await a.evaluate(() => navigator.clipboard.readText()); console.log(text);
  assert.ok(!/Ana|Ben/.test(text)); assert.match(text, /the whole match was played, 2 rounds counted/); assert.match(text, /\| Opened the rules \| 1 \| 0 \|/); assert.match(text, /\| On a phone \|  \| yes \|/);
  const [file] = await Promise.all([a.waitForEvent('download'), a.click('[data-key=savelog]')]); assert.match(file.suggestedFilename(), /^DEADLOCK_online_\d{4}-\d\d-\d\d\.md$/); await a.click('dialog .btn:text-is("Close")');
  // a second match, stopped early by Ben: Ana is asked without doing anything
  await a.click('[data-key=menu]'); await a.click('text="New game"'); await a.click('dialog .pick:text-is("LODGE")'); await a.click('dialog .btn:text-is("Deal")'); await Promise.all([a, c].map((p) => p.waitForSelector('.felt.lodge')));
  for (const p of [a, c]) { await p.click('text="Look under my two end cards"'); await p.click('dialog .btn'); }
  await c.click('[data-key=menu]'); await c.click('dialog >> text="Stop the game here"'); await c.click('dialog .btn:text-is("Stop here")');
  await a.waitForSelector('dialog h2:text-is("How was it?")'); await c.click('.question[data-q=star] .pick >> nth=0'); await c.click('dialog .btn:text-is("Send my answers")'); await c.waitForSelector('.report'); const both = await c.locator('.report').innerText(); assert.match(both, /stopped early/); assert.equal(await c.locator('.report option').count(), 2);
  await a.click('dialog .btn:text-is("Skip")'); await a.waitForSelector('[data-key=log]'); await a.goto('http://localhost:8123/table/'); await a.waitForSelector('.recent .pick'); await a.locator('.recent').scrollIntoViewIfNeeded(); await shot(a, 'home');
  assert.deepEqual(errors, []); console.log('log: all good');
} catch (e) { console.log('FAIL', e.stack.split('\n').slice(0, 6).join('\n'), errors); for (const [i, p] of all.entries()) await shot(p, 'fail' + i); process.exitCode = 1; } finally {
  await b.close();
  if (/^[A-Z]{6}$/.test(code || '')) console.log('deleted own test room:', execFileSync('curl', ['-s', '-X', 'DELETE', `https://archmage-trials-default-rtdb.firebaseio.com/rooms/dk-${code}.json`]).toString());
}
