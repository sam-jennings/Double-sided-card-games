// Run with: node --test "table/tests/*.test.mjs"
import test from 'node:test';
import assert from 'node:assert/strict';
import { VERSION, fullDeck, shuffled, deal, apply, replay, handOf, sides, whereIs } from '../core.js';
import { GAMES } from '../games.js';
import { applyEvent, inOrder } from '../net.js';

const start = (game, n, seed = 7, first = 0) => ({ t: 'start', v: VERSION, game, n, first, seed, round: 1 });
const all = (s) => Object.values(s.at).flat();
const act = (s, p, a) => { const next = apply(s, { p, steps: a.steps }); assert.ok(next, a.label); return next; };
const rng = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

test('36 different cards, each sign on eight', () => {
  const deck = fullDeck(); assert.equal(new Set(deck).size, 36);
  for (let n = 1; n <= 9; n++) assert.equal(deck.filter((id) => sides(id).includes(n)).length, 8);
});
test('the shuffle mixes sides as well as order, and repeats for the same seed', () => {
  assert.deepEqual(shuffled(5), shuffled(5)); assert.notDeepEqual(shuffled(5), shuffled(6));
  const low = Array.from({ length: 200 }, (_, i) => shuffled(i).filter((c) => c.up === sides(c.id)[0]).length).reduce((a, b) => a + b) / 7200;
  assert.ok(low > 0.47 && low < 0.53, String(low));
});
test('nobody can move a card out of another hand, and a refused move changes nothing', () => {
  const s = deal(start('silk-cut', 2)); const id = s.at[handOf(1)][0]; const was = JSON.stringify(s);
  assert.equal(apply(s, { p: 0, steps: [['move', [{ id }], 'two']] }), null);
  assert.equal(apply(s, { p: 0, steps: [['flip', [id]]] }), null);
  assert.equal(JSON.stringify(s), was);
});
test('two players moving the same card: the second one does not happen', () => {
  const s = deal(start('deadlock', 2)); const id = s.at.square[0];
  const claim = (p) => ({ t: 'do', p, say: 'x', steps: [['move', [{ id, from: 'square', spin: p ? 180 : 0 }], 'square'], ['turn', 1 - p]] });
  assert.ok(apply(s, claim(0)));
  const room = replay([start('silk-cut', 2), { t: 'do', p: 0, say: 'offer', steps: [['move', [{ id: deal(start('silk-cut', 2)).at['hand:0'][0], from: 'hand:0' }], 'one']] }, { t: 'do', p: 0, say: 'offer', steps: [['move', [{ id: deal(start('silk-cut', 2)).at['hand:0'][0], from: 'hand:0' }], 'two']] }]);
  assert.equal(room.table.at.one.length, 1); assert.equal(room.table.at.two.length, 0);
});
test('SILK CUT: both placing at the same moment still leads to the draw', () => {
  const g = GAMES['silk-cut']; let s = deal(start('silk-cut', 2)); const h = s.at['hand:0'];
  s = act(s, 0, { steps: [['move', [{ id: h[0] }, { id: h[1] }], 'two'], ['move', [{ id: h[2] }], 'one']] });
  s = act(s, 1, g.actions(s, 1, null)[0]);
  const both = [g.actions(s, 0, null)[0], g.actions(s, 1, null)[0]]; // both buttons drawn before either move arrives
  s = act(act(s, 0, both[0]), 1, both[1]);
  assert.equal(g.status(s).text, '{p} draws back up to 9.'); assert.equal(g.actions(s, 0, null)[0].label, 'Draw 3');
});
test('undo takes back exactly one move, and a new deal can keep the score pad', () => {
  const first = start('deadlock', 2); const id = deal(first).at.square[3];
  const claim = { t: 'do', p: 0, say: 'claim', steps: [['move', [{ id, spin: 0 }], 'square'], ['turn', 1]] };
  const back = replay([first, claim, { t: 'undo', n: 1, p: 1 }]);
  assert.equal(back.table.spin[id], 90); assert.equal(back.table.turn, 0); assert.equal(back.undos, 1); assert.equal(back.undo, null);
  const pad = replay([first, { t: 'do', p: 0, say: 'score', steps: [['score', [3, 4], '', {}]] }, { ...first, seed: 9, round: 2, cont: true }]);
  assert.equal(pad.table.pad.length, 1); assert.equal(pad.table.scored, false);
});
test('Gather is counted without a line in the list, and starts afresh with a new match', () => {
  const first = start('deadlock', 2); const m = { t: 'do', p: 1, say: 'x', steps: [['turn', 1]], gathers: 2 };
  const room = replay([first, m, { ...first, cont: true, round: 2 }, { ...m, gathers: 1 }]);
  assert.equal(room.gathers[1], 3); assert.ok(!JSON.stringify(room.log).includes('gather'));
  assert.deepEqual(replay([first, m, first]).gathers, []);
});
test('only six can sit down; a later page version is not replayed', () => {
  const room = replay(Array.from({ length: 8 }, (_, i) => ({ t: 'join', id: 'p' + i, name: 'P' + i })));
  assert.equal(room.seats.length, 6);
  assert.equal(replay([{ ...start('blight', 3), v: VERSION + 1 }]).stale, true);
});
test('a gap in the numbered moves stops the replay until it is filled', () => {
  let l = applyEvent({}, 'put', { path: '/', data: { m: { m00000: '"a"' } } });
  l = applyEvent(l, 'put', { path: '/m/m00002', data: '"c"' }); assert.deepEqual(inOrder(l), ['a']);
  l = applyEvent(l, 'patch', { path: '/m', data: { m00001: '"b"' } }); assert.deepEqual(inOrder(l), ['a', 'b', 'c']);
  assert.deepEqual(applyEvent(l, 'put', { path: '/', data: null }), {});
});

/** Plays one random but legal game through the same buttons people get. */
function play(name, n, seed) {
  const g = GAMES[name]; const random = rng(seed + 1); const any = (x) => x[Math.floor(random() * x.length)];
  let s = deal(start(name, n, seed, seed % n)); let turns = 0;
  for (; !g.over(s); turns++) {
    assert.ok(turns < 400, 'never ends'); assert.equal(new Set(all(s)).size, 36); assert.equal(all(s).length, 36);
    const st = g.status(s); assert.ok(st.text);
    const p = st.p ?? 0;
    if (g.packs && g.packing(s, p)) {
      const hand = s.at[handOf(p)].slice(); assert.ok(hand.length >= 3);
      s = act(s, p, { label: 'offer', steps: g.packs.map((x) => ['move', hand.splice(0, x.size).map((id) => ({ id, from: handOf(p), up: any(sides(id)) })), x.id]) });
      continue;
    }
    let sel = null;
    if (name === 'deadlock') { const id = any(s.at.square.filter((x) => s.spin[x] === 90)); sel = { id, up: s.up[id], area: 'square' }; }
    if (name === 'blight' && s.at.trick.length < n) { const id = any(s.at[handOf(p)]); sel = { id, up: any(sides(id)), area: handOf(p) }; }
    const options = g.actions(s, name === 'blight' && s.flags.turned ? Math.floor(random() * n) : p, sel).filter((a) => !a.off);
    assert.ok(options.length, name + ': ' + st.text);
    const who = name === 'blight' && s.flags.turned ? seatFrom(options[0]) : p;
    s = act(s, who, any(options));
  }
  return { s, turns };
}
const seatFrom = (a) => a.steps.find((x) => x[0] === 'turn')[1];

test('SILK CUT: 200 games run to the end, six cuts each, every card won', () => {
  for (let seed = 0; seed < 200; seed++) {
    const { s } = play('silk-cut', 2, seed); const c = GAMES['silk-cut'].count(s);
    assert.equal(s.at['won:0'].length + s.at['won:1'].length, 36); assert.equal(s.at.pile.length, 0);
    assert.equal(s.turn, s.first, 'twelve turns, six each');
    assert.equal(c.values[0] + c.values[1], c.lines.reduce((a, l) => a + l.points, 0));
  }
});
test('DEADLOCK: 200 games, 18 claims each, twelve lines counted', () => {
  for (let seed = 0; seed < 200; seed++) {
    const { s, turns } = play('deadlock', 2, seed); assert.equal(turns, 36);
    assert.equal(s.at.square.filter((id) => s.spin[id] === 0).length, 18);
    assert.equal(GAMES.deadlock.count(s).lines.length, 12);
  }
});
test('DEADLOCK: the rulebook’s example row scores 3 for North', () => {
  const s = deal(start('deadlock', 2)); const row = [['1-3', 1, 1], ['1-4', 1, 0], ['2-3', 2, 0], ['1-5', 1, 0], ['3-4', 3, 1], ['5-6', 5, 0]];
  s.at.square = [...row.map((r) => r[0]), ...s.at.square.filter((id) => !row.some((r) => r[0] === id))];
  for (const [id, up, p] of row) { s.up[id] = up; s.spin[id] = p ? 180 : 0; }
  const line = GAMES.deadlock.count(s).lines[0]; assert.equal(line.p, 0); assert.equal(line.points, 3);
});
test('BLIGHT: 3, 4 and 6 players, every card ends in a rot pile', () => {
  for (const n of [3, 4, 6]) for (let seed = 0; seed < 60; seed++) {
    const { s } = play('blight', n, seed);
    assert.equal(Object.keys(s.at).filter((a) => a.startsWith('rot')).reduce((a, k) => a + s.at[k].length, 0), 36);
    assert.equal(Array.from({ length: n }, (_, p) => s.flags['tricks' + p] || 0).reduce((a, b) => a + b), 36 / n);
  }
});
test('BLIGHT: taking every trick scores 0, and everybody else the lot', () => {
  const s = deal(start('blight', 3)); s.at['rot:1'] = fullDeck(); s.flags.tricks1 = 12; for (const id of fullDeck()) s.up[id] = sides(id)[0];
  const total = fullDeck().reduce((a, id) => a + sides(id)[0], 0);
  assert.deepEqual(GAMES.blight.count(s).values, [total, 0, total]);
});
test('SILK CUT: more cards of a sign scores its number, a tie scores nothing', () => {
  const s = deal(start('silk-cut', 2)); for (const a of Object.keys(s.at)) s.at[a] = [];
  s.at['won:0'] = ['1-9', '2-9', '3-7']; s.at['won:1'] = ['4-9', '5-7', '1-2'];
  Object.assign(s.up, { '1-9': 9, '2-9': 9, '3-7': 7, '4-9': 9, '5-7': 7, '1-2': 1 });
  assert.deepEqual(GAMES['silk-cut'].count(s).values, [9, 1]);
});
test('matches: who is first next, and how ties are settled', () => {
  const s = { pad: [1, 2], first: 2, n: 4, round: 2 }; assert.equal(GAMES.blight.next(s).first, 3); assert.equal(GAMES.blight.next({ ...s, pad: [1, 2, 3, 4] }), null);
  assert.deepEqual(GAMES.deadlock.final([{ values: [10, 9], extra: { crowns: [2, 3] } }], 0).winners, [1], 'South gets a point after one game, then Crowns');
  assert.deepEqual(GAMES.deadlock.final([{ values: [10, 9], extra: { crowns: [2, 3] } }, { values: [5, 6], extra: { crowns: [3, 2] } }], 1).winners, [0, 1]);
  assert.deepEqual(GAMES.blight.final([{ values: [5, 5, 9], extra: { tricks: [4, 3, 5] } }], 0, 3).winners, [1]);
  assert.ok(whereIs(deal(start('blight', 3)), '1-2'));
});
