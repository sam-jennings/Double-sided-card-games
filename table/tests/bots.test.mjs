// Computer players. Run with: node --test "table/tests/*.test.mjs"
import test from 'node:test';
import assert from 'node:assert/strict';
import { VERSION, deal, apply, replay, handOf, sides, otherSide } from '../core.js';
import { GAMES } from '../games.js';
import { BOTS, botTurn, botMove, imagine } from '../bots.js';
import { matches, report } from '../log.js';

const rng = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const start = (game, n, seed, bots, first = 0) => ({ t: 'start', v: VERSION, game, n, first, seed, round: 1, bots });
const from = (n, people) => Array.from({ length: n - people }, (_, i) => people + i);
const g = GAMES.blight;
/** Seat 0 is a person, here one who follows low. Everybody else is a computer player. */
function low(s, p) {
  const led = s.at.trick.length ? s.up[s.at.trick[0]] : null; const hand = s.at[handOf(p)];
  const can = hand.filter((id) => sides(id).includes(led));
  const id = can.length ? can.sort((a, b) => otherSide(a, led) - otherSide(b, led))[0] : led ? hand.slice().sort((a, b) => sides(b)[1] - sides(a)[1])[0] : hand.slice().sort((a, b) => sides(a)[0] - sides(b)[0])[0];
  return { id, up: can.length ? led : led ? sides(id)[0] : sides(id)[1], area: handOf(p) };
}
function round(n, seed, bots = from(n, 1), look = () => {}) {
  const random = rng(seed + 1); const moves = [start('blight', n, seed, bots, seed % n)]; let s = deal(moves[0]);
  const person = [0, 1, 2, 3, 4, 5].find((p) => !bots.includes(p)) ?? 0;
  while (!g.over(s)) {
    const p = botTurn(s); let m;
    if (p !== null) { look(s, p); m = botMove(s, p, random); } else {
      const me = s.turn; const open = s.at.trick.length < n; const a = open ? g.actions(s, me, low(s, me))[0] : g.actions(s, person, null)[0] || g.actions(s, g.status(s).p, null)[0];
      m = { t: 'do', p: a.as ?? (open ? me : person), say: a.say, steps: a.steps };
    }
    s = apply(s, m); assert.ok(s); moves.push(m);
  }
  return { s, moves };
}

test('BLIGHT: computer players finish rounds for 3, 4 and 6, and always follow when they can', () => {
  for (const n of [3, 4, 6]) for (let seed = 1; seed <= 4; seed++) {
    const { s, moves } = round(n, seed); assert.equal(Array.from({ length: n }, (_, p) => s.at['rot:' + p].length).reduce((a, b) => a + b), 36);
    assert.ok(!report(matches(moves, 0).list[0]).includes('Rule slip'));
  }
});
test('BLIGHT: a computer player’s view never changes when what is hidden from it changes', () => {
  let looks = 0;
  for (const n of [3, 4, 6]) round(n, 5, from(n, 1), (s, p) => {
    const was = BOTS.blight.sees(s, p); const t = structuredClone(s);
    // Everything out of sight is mixed again: other hands, which side of them faces up, and the card behind each side in the trick
    const own = new Set([...s.at[handOf(p)], ...Object.keys(s.at).filter((a) => a.startsWith('rot:')).flatMap((a) => s.at[a])]);
    const { hands, hidden } = imagine(was, rng(looks + 9));
    hands.forEach((h, q) => { t.at[handOf(q)] = h; if (q !== p) for (const id of h) t.up[id] = sides(id)[looks % 2]; });
    t.at.trick = was.trick.map((c, i) => { const id = [c.shown, hidden[i]].sort((a, b) => a - b).join('-'); assert.ok(!own.has(id)); t.up[id] = c.shown; t.by[id] = c.p; return id; });
    t.seed = 0; for (const id of s.at[handOf(p)]) t.up[id] = s.up[id];
    assert.deepEqual(BOTS.blight.sees(t, p), was); looks++;
    assert.ok(!JSON.stringify(was.trick).includes('-'), 'cards in the trick are not named');
  });
  assert.ok(looks > 60);
});
test('BLIGHT: a sign somebody failed to follow is remembered, during the trick and after it', () => {
  let s = deal(start('blight', 3, 1, [1, 2])); const put = (p, id, up) => { for (const a of Object.keys(s.at)) s.at[a] = s.at[a].filter((x) => x !== id); s.at[handOf(p)].push(id); s = apply(s, { p, steps: g.actions(s, p, { id, up, area: handOf(p) })[0].steps }); };
  put(0, '2-4', 4); put(1, '1-9', 1); assert.deepEqual(BOTS.blight.sees(s, 2).voids, [[], [4], []]);
  put(2, '4-7', 4); s = apply(s, { p: 0, steps: g.actions(s, 0, null)[0].steps });
  const give = g.actions(s, 0, null)[0]; assert.equal(give.label, 'Give them the trick'); assert.equal(give.as, 2); assert.equal(botTurn(s), null, 'people set the pace');
  s = apply(s, { p: give.as, steps: give.steps }); assert.deepEqual(s.at['rot:2'], ['2-4', '1-9', '4-7']); assert.deepEqual(BOTS.blight.sees(s, 0).voids, [[], [4], []]); assert.equal(botTurn(s), 2);
});
test('BLIGHT: cards put right by hand, or a missed follow, never leave a computer player stuck', () => {
  const s = deal(start('blight', 3, 3, [1, 2])); s.turn = 1;
  const moved = s.at['hand:2'].pop(); s.at['rot:0'].push(moved); s.by[moved] = 2; assert.ok(botMove(s, 1, rng(1)));
  s.at.trick = [s.at['hand:0'].pop(), s.at['hand:2'].pop()]; s.by[s.at.trick[0]] = 0; s.by[s.at.trick[1]] = 2; assert.ok(botMove(s, 1, rng(1)));
  const view = { ...BOTS.blight.sees(s, 1), voids: [[1, 2, 3, 4, 5, 6, 7, 8, 9], [], [1, 2, 3, 4, 5, 6, 7, 8, 9]] }; assert.ok(BOTS.blight.choose(view, rng(1)));
  s.at['hand:1'] = []; assert.equal(botMove(s, 1, rng(1)), null);
});
test('BLIGHT: a computer player plays better than always following low', () => {
  let mine = 0; let theirs = 0; const games = 60;
  for (let i = 0; i < games; i++) { const seat = i % 3; const { s } = round(3, i + 100, [seat]); g.count(s).values.forEach((v, p) => { if (p === seat) mine += v; else theirs += v / 2; }); }
  assert.ok(mine < theirs * 0.85, `${mine / games} against ${theirs / games}`);
});
test('undo goes back to the last thing a person did, and the next round keeps the computer players', () => {
  const { moves } = round(3, 3); const cut = moves.slice(0, 7); const room = replay(cut);
  const mine = cut.findLastIndex((m) => m.t === 'do' && m.p === 0); assert.ok(mine > 0);
  assert.equal(room.undo.n, mine); assert.deepEqual(room.undo.also, cut.map((_, i) => i).filter((i) => i > mine));
  const back = replay([...cut, { t: 'undo', p: 0, n: mine, also: room.undo.also }]); assert.deepEqual(back.table, replay(cut.slice(0, mine)).table);
  const fresh = replay([start('blight', 3, 1, [0, 1]), botMove(deal(start('blight', 3, 1, [0, 1])), 0, rng(1))]); assert.equal(fresh.undo, null);
  const next = { ...start('blight', 3, 8), cont: true }; delete next.bots; assert.deepEqual(replay([...moves, next]).table.bots, [1, 2]);
  delete next.cont; assert.deepEqual(replay([...moves, next]).table.bots, []);
});
test('LOG: games with computer players are marked, and they are not counted as people', () => {
  const { s, moves } = round(3, 4); const c = g.count(s);
  const match = [...moves, { t: 'do', p: 0, say: 'score', steps: [['score', c.values, c.note, c.extra]] }, { t: 'stop', p: 0 }, { t: 'answer', match: 0, id: 'x', p: 0, a: [{ id: 'again', q: 'Again, right now?', v: 'Yes' }] }].map((m, i) => ({ ...m, at: 1e12 + i * 5000 }));
  const text = report(matches(match).list[0], { alone: true });
  assert.match(text, /one person and 2 computer players, so don’t count this/); assert.match(text, /Player A \| Computer 1 \| Computer 2/); assert.match(text, /1 of 1 answered/);
  assert.match(text, /Usual time for a move \| \d+ s \| – \| – \|/); assert.ok(!/Player B/.test(text));
  const plain = report(matches([{ ...start('blight', 3, 4), bots: undefined, at: 1 }]).list[0]); assert.ok(!plain.includes('omputer'));
});
