// Not run by node --test. First: npx http-server -p 8123 -c-1 (from the repo root). Pictures go to /tmp/t.
// Turning cards over must never move them; Sort arranges the sides that show, once.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 360, height: 740 } }); p.setDefaultTimeout(4000);
const errors = []; p.on('pageerror', (e) => errors.push(e.message));
const hand = () => p.locator('.hand .tc').evaluateAll((els) => els.map((e) => ({ id: e.dataset.key, side: e.getAttribute('aria-label').split(' ')[0] })));
const ids = (x) => x.map((c) => c.id); const sides = (x) => x.map((c) => c.side);
await p.goto('http://localhost:8123/table/#practice'); await p.click('.pick:has-text("BLIGHT")'); await p.click('text="I play every seat"'); await p.click('.btn:text-is("Deal")'); await p.waitForSelector('.hand');
await p.click('[data-key=sort]'); const sorted = await hand();
const N = ['Moon', 'Leaf', 'Wave', 'Flame', 'Eye', 'Mask', 'Key', 'Star', 'Crown']; const ranks = sides(sorted).map((x) => N.indexOf(x)); assert.deepEqual(ranks, ranks.slice().sort((x, y) => x - y));
await p.click('[data-key=overall]'); const over = await hand(); assert.deepEqual(ids(over), ids(sorted)); assert.ok(over.every((c, i) => c.side !== sorted[i].side));
await p.click('[data-key=overall]'); assert.deepEqual(await hand(), sorted);
const third = p.locator('.hand .tc').nth(2); await third.click(); assert.deepEqual(sides(await hand()).map((x) => x.replace(',', '')), sides(sorted)); await p.screenshot({ path: '/tmp/t/hand.png' });
await third.click(); let now = await hand(); assert.deepEqual(ids(now), ids(sorted)); assert.equal(now.filter((c, i) => c.side !== sorted[i].side).length, 1); assert.notEqual(now[2].side, sorted[2].side);
await p.click('[data-key=over]'); assert.equal((await hand())[2].side, sorted[2].side);
// Gather: cards with the sign come first showing it, the rest keep their order and sides; again turns only those over
const held = await hand(); const has = (id, n) => id.split('-').map(Number).includes(n);
const sign = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((n) => { const k = held.filter((c) => has(c.id, n)).length; return k > 1 && k < 9; });
const plain = (x) => x.map((c) => c.id + ':' + c.side.replace(',', ''));
await p.click('[data-key=over]'); await p.click('[data-key=over]'); // leaves everything as it was
await p.click('[data-key=gather]'); await p.click(`[data-key=g${sign}]`); let g = await hand(); const k = held.filter((c) => has(c.id, sign)).length;
assert.ok(g.slice(0, k).every((c) => has(c.id, sign) && c.side === N[sign - 1])); assert.deepEqual(plain(g.slice(k)), plain(held.filter((c) => !has(c.id, sign))));
await p.screenshot({ path: '/tmp/t/gather.png' });
await p.click(`[data-key=g${sign}]`); const back = await hand(); assert.deepEqual(ids(back), ids(g)); assert.ok(back.slice(0, k).every((c) => c.side !== N[sign - 1])); assert.deepEqual(plain(back.slice(k)), plain(g.slice(k)));
await p.screenshot({ path: '/tmp/t/gather2.png' }); await p.click('[data-key=gather]'); await p.click('[data-key=sort]'); const last = await hand();
await p.locator('.hand .tc').nth(4).click(); await p.click('.acts .btn:has-text("Play as")');
// alone, the table moves on to the next seat; coming back finds the hand as it was left
await p.click('[data-key=v0]'); assert.deepEqual(ids(await hand()), ids(last).filter((_, i) => i !== 4)); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
const sent = await p.evaluate(() => localStorage.getItem('deck-table:practice')); assert.equal(JSON.parse(sent).at(-1).gathers, 1);
assert.deepEqual(errors, []); console.log('hand: all good'); await b.close();
