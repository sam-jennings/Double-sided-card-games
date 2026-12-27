// Not run by node --test. First: npx http-server -p 8123 -c-1 (from the repo root). Pictures go to /tmp/t.
// Turning cards over must never move them; Sort arranges the sides that show, once.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PW_ROOT || '/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 360, height: 740 } }); p.setDefaultTimeout(4000);
const errors = []; p.on('pageerror', (e) => errors.push(e.message));
const hand = () => p.locator('.hand .tc').evaluateAll((els) => els.map((e) => ({ id: e.dataset.key, side: e.getAttribute('aria-label').split(' ')[0] })));
const ids = (x) => x.map((c) => c.id); const sides = (x) => x.map((c) => c.side);
await p.goto('http://localhost:8123/table/#practice'); await p.click('.pick:has-text("BLIGHT")'); await p.click('.btn:text-is("Deal")'); await p.waitForSelector('.hand');
await p.click('[data-key=sort]'); const sorted = await hand();
const N = ['Moon', 'Leaf', 'Wave', 'Flame', 'Eye', 'Mask', 'Key', 'Star', 'Crown']; const ranks = sides(sorted).map((x) => N.indexOf(x)); assert.deepEqual(ranks, ranks.slice().sort((x, y) => x - y));
await p.click('[data-key=overall]'); const over = await hand(); assert.deepEqual(ids(over), ids(sorted)); assert.ok(over.every((c, i) => c.side !== sorted[i].side));
await p.click('[data-key=overall]'); assert.deepEqual(await hand(), sorted);
const third = p.locator('.hand .tc').nth(2); await third.click(); assert.deepEqual(sides(await hand()).map((x) => x.replace(',', '')), sides(sorted)); await p.screenshot({ path: '/tmp/t/hand.png' });
await third.click(); let now = await hand(); assert.deepEqual(ids(now), ids(sorted)); assert.equal(now.filter((c, i) => c.side !== sorted[i].side).length, 1); assert.notEqual(now[2].side, sorted[2].side);
await p.click('[data-key=over]'); assert.equal((await hand())[2].side, sorted[2].side);
await p.locator('.hand .tc').nth(4).click(); await p.click('.acts .btn:has-text("Play it")');
// alone, the table moves on to the next seat; coming back finds the hand as it was left
await p.click('[data-key=v0]'); assert.deepEqual(ids(await hand()), ids(sorted).filter((_, i) => i !== 4)); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
assert.deepEqual(errors, []); console.log('hand: all good'); await b.close();
