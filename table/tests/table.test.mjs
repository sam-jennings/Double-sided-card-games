// Run with: node --test "table/tests/*.test.mjs"
import test from 'node:test';
import assert from 'node:assert/strict';
import { VERSION, fullDeck, shuffled, deal, apply, replay, handOf, sides, whereIs } from '../core.js';
import { GAMES } from '../games.js';
import { applyEvent, inOrder } from '../net.js';
import { matches, questions, report } from '../log.js';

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
  let s = deal(start(name, n, seed, seed % n)); let turns = 0; const moves = [start(name, n, seed, seed % n)];
  const act = (t, p, a) => { const next = apply(t, { p, steps: a.steps }); assert.ok(next, a.label); moves.push({ t: 'do', p, say: a.say, steps: a.steps }); return next; };
  for (; !g.over(s); turns++) {
    assert.ok(turns < 400, 'never ends'); assert.equal(new Set(all(s)).size, 36); assert.equal(all(s).length, 36);
    const st = g.status(s); assert.ok(st.text);
    const p = st.p ?? (st.all ? any(st.all) : 0);
    if (g.packs && g.packing(s, p)) {
      const hand = s.at[handOf(p)].slice(); assert.ok(hand.length >= 3);
      s = act(s, p, { label: 'offer', say: 'offer', steps: g.packs.map((x) => ['move', hand.splice(0, x.size).map((id) => ({ id, from: handOf(p), up: any(sides(id)) })), x.id]) });
      continue;
    }
    let sel = null;
    if (name === 'deadlock') { const id = any(s.at.square.filter((x) => s.spin[x] === 90)); sel = { id, up: s.up[id], area: 'square' }; }
    if (name === 'blight' && s.at.trick.length < n) { const id = any(s.at[handOf(p)]); sel = { id, up: any(sides(id)), area: handOf(p) }; }
    if (name === 'lodge') {
      const pick = any(Array.from({ length: n }, (_, q) => 'lodge:' + q)); const id = any(s.at[pick]);
      sel = s.flags.stage === 'keep' || random() < 0.7 ? { id, up: s.up[id], area: pick } : null;
      if (s.flags.stage === 'keep') { const own = any(s.at['lodge:' + p]); sel = { id: own, up: s.up[own], area: 'lodge:' + p }; }
      for (let q = 0; q < n; q++) assert.equal(s.at['lodge:' + q].length, 4, 'always four cards');
    }
    if (name === 'blight' && s.flags.turned) for (let q = 0; q < n; q++) assert.equal(g.actions(s, q, null).length, q === p ? 1 : 0, 'only the taker gets the button');
    const options = g.actions(s, p, sel).filter((a) => !a.off);
    assert.ok(options.length, name + ': ' + st.text);
    s = act(s, p, any(options));
  }
  return { s, turns, moves };
}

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
test('BLIGHT: the rulebook’s example. Ben takes 18 points, though Cara’s Crown is higher', () => {
  const g = GAMES.blight; let s = deal(start('blight', 3)); const cards = [['2-4', 4], ['4-7', 4], ['1-9', 1]];
  for (const a of Object.keys(s.at)) s.at[a] = s.at[a].filter((id) => !cards.some((c) => c[0] === id));
  cards.forEach(([id, up], p) => { s.at[handOf(p)].push(id); s.up[id] = up; });
  // Each button plays the side it names, whichever side faces the player, and the side facing them comes first
  for (const p of [0, 1, 2]) {
    const [id, up] = cards[p]; const far = sides(id).find((x) => x !== up); const seen = g.actions(s, p, { id, up: far, area: handOf(p) });
    assert.deepEqual(seen.map((a) => a.sign), [far, up]); s = act(s, p, seen[1]); assert.equal(s.up[id], up);
  }
  assert.equal(g.tag(s, '1-9', 'trick').text, 'didn’t follow'); s = act(s, 2, g.actions(s, 2, null)[0]);
  assert.deepEqual(g.status(s), { p: 1, rote: true, text: '{p} takes the trick: 7 is the highest of the cards played as Flame.' });
  assert.deepEqual(cards.map(([id]) => g.tag(s, id, 'trick')), [{ p: 0, text: 'played as Flame', win: false }, { p: 1, text: 'played as Flame', win: true }, { p: 2, text: 'played as Moon', win: false }]);
  assert.deepEqual([0, 1, 2].map((p) => g.actions(s, p, null).length), [0, 1, 0]); s = act(s, 1, g.actions(s, 1, null)[0]);
  assert.equal(g.count(s).extra.tricks[1], 1); assert.equal(s.at['rot:1'].reduce((a, id) => a + s.up[id], 0), 18); assert.equal(s.turn, 1);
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
test('LODGE: 2, 3 and 4 players, four cards each throughout, and it ends', () => {
  const ends = { knock: 0, pile: 0 };
  for (const n of [2, 3, 4]) for (let seed = 0; seed < 150; seed++) {
    const { s } = play('lodge', n, seed); ends[s.flags.knock === undefined ? 'pile' : 'knock']++;
    assert.equal(s.at.pile.length + s.at.pond.length, 36 - 4 * n);
    assert.deepEqual(GAMES.lodge.count(s).values, Array.from({ length: n }, (_, p) => s.at['lodge:' + p].reduce((a, id) => a + s.up[id], 0)));
  }
  assert.ok(ends.knock > 50);
});
/** A LODGE table past the opening look, with the named card on top of the pile showing `up`. */
function lodgeTable(n, id, up) {
  const s = deal(start('lodge', n)); s.flags.stage = 'take';
  const at = whereIs(s, id); const was = s.at.pile[0]; // swap it in, so no card is lost
  s.at[at][s.at[at].indexOf(id)] = was; s.at.pile[0] = id; s.up[id] = up; return s;
}
const press = (s, p, label, sel = null) => { const a = GAMES.lodge.actions(s, p, sel).find((x) => x.label.startsWith(label)); assert.ok(a, label); return act(s, p, a); };
const at = (s, area, i) => ({ id: s.at[area][i], up: s.up[s.at[area][i]], area });
test('LODGE: everybody can look at once, in any order, and nobody’s look is lost or named', () => {
  const s = deal(start('lodge', 3)); const g = GAMES.lodge; const looks = [0, 1, 2].map((p) => g.actions(s, p, null)[0]); // drawn before anyone presses
  assert.ok(looks.every((a) => a.any)); assert.deepEqual(looks[1].peek, [s.at['lodge:1'][0], s.at['lodge:1'][3]]);
  const t = act(act(act(s, 2, looks[2]), 0, looks[0]), 1, looks[1]);
  assert.equal(g.status(t).p, 0); assert.equal(t.flags.stage, 'take');
  assert.ok(!looks[1].steps.flat(3).includes(s.at['lodge:1'][0]));
});
test('LODGE: the rulebook’s example, a kept Moon under a Crown turned into 9 points by a Star', () => {
  let s = lodgeTable(2, '1-9', 9); const old = at(s, 'lodge:0', 2); const hidden = sides(old.id).find((x) => x !== old.up);
  s = press(s, 0, 'Take from the draw pile'); s = press(s, 0, 'Keep it, Moon underneath', old);
  assert.equal(s.at['lodge:0'][2], '1-9'); assert.equal(s.up['1-9'], 9); // same place, Crown on top
  assert.equal(s.at.pond.at(-1), old.id); assert.equal(s.up[old.id], hidden, 'the replaced card is turned over');
  s = press(s, 0, 'End my turn'); const star = s.at.pile.findIndex((id) => sides(id).includes(8)); [s.at.pile[0], s.at.pile[star]] = [s.at.pile[star], s.at.pile[0]];
  s = press(s, 1, 'Take from the draw pile'); s = press(s, 1, 'Discard it, Star on top'); s = press(s, 1, 'Turn this card over', at(s, 'lodge:0', 2));
  s.flags.stage = 'done'; s = press(s, 0, 'Turn all the cards over');
  assert.equal(s.up['1-9'], 9); assert.equal(GAMES.lodge.count(s).values[0], s.at['lodge:0'].reduce((a, id) => a + s.up[id], 0));
});
test('LODGE: a Mask swaps two cards exactly, turning neither', () => {
  let s = lodgeTable(3, '1-6', 1); s = press(s, 0, 'Take from the draw pile'); s = press(s, 0, 'Discard it, Mask on top');
  const mine = s.at['lodge:0'][1]; const theirs = s.at['lodge:2'][3]; const up = { ...s.up };
  s = press(s, 0, 'My 2nd', at(s, 'lodge:2', 3));
  assert.equal(s.at['lodge:0'][1], theirs); assert.equal(s.at['lodge:2'][3], mine); assert.deepEqual(s.up, up);
});
test('LODGE: a card from the pond must be kept, and gives no power', () => {
  let s = lodgeTable(2, '1-2', 1); s.up[s.at.pond[0]] = sides(s.at.pond[0])[0];
  s = press(s, 0, 'Take the '); assert.deepEqual(GAMES.lodge.actions(s, 0, null), []);
  s = press(s, 0, 'Keep it', at(s, 'lodge:0', 0)); assert.equal(s.flags.stage, 'end');
});
test('LODGE: after a knock everyone else gets one turn, and the last card of the pile ends the round', () => {
  let s = lodgeTable(3, '1-2', 1); const quiet = (p) => { s = press(s, p, 'Take from the draw pile'); s = press(s, p, 'Discard it, '); if (GAMES.lodge.actions(s, p, null).some((a) => a.say === 'skip')) s = press(s, p, 'Don’t use'); };
  quiet(0); s = press(s, 0, 'Knock'); assert.equal(s.turn, 1); quiet(1); assert.equal(s.turn, 2); assert.equal(s.flags.stage, 'take'); quiet(2); assert.equal(s.flags.stage, 'done');
  s = lodgeTable(2, '1-2', 1); s.at.pond.unshift(...s.at.pile.splice(1)); quiet(0); assert.equal(s.flags.stage, 'done');
});
test('LODGE: rounds and tie-breaks', () => {
  const g = GAMES.lodge; const r = (values, knocks) => ({ values, extra: { knocks } });
  for (const [n, rounds] of [[2, 4], [3, 3], [4, 4]]) { assert.ok(g.next({ n, first: n - 1, round: 1, pad: Array(rounds - 1) })); assert.equal(g.next({ n, first: 0, round: 1, pad: Array(rounds) }), null); }
  assert.equal(g.next({ n: 3, first: 2, round: 1, pad: [1] }).first, 0);
  assert.deepEqual(g.final([r([9, 12, 9], [0, 1, 0]), r([9, 1, 9], [1, 0, 0])], 0, 3).winners, [1]);
  assert.deepEqual(g.final([r([9, 12, 9], [1, 0, 0])], 0, 3).winners, [2]);
  assert.deepEqual(g.final([r([9, 12, 9], [0, 1, 0])], 0, 3).winners, [0, 2]);
});
test('swapping never reaches into the pile or another hand', () => {
  const s = lodgeTable(2, '1-2', 1); const t = press(s, 0, 'Take from the draw pile'); const [held] = t.at['hand:0'];
  assert.equal(apply(t, { p: 1, steps: [['swap', held, t.at['lodge:1'][0]]] }), null);
  assert.equal(apply(t, { p: 1, steps: [['swap', t.at.pile[0], t.at['lodge:1'][0]]] }), null);
});
test('the list of moves never names a sign', () => {
  const signs = /Moon|Leaf|Wave|Flame|Eye|Mask|Key|Star|Crown/;
  for (const g of Object.values(GAMES)) assert.ok(!signs.test(Object.values(g.said || {}).join()), g.name);
});
test('matches: who is first next, and how ties are settled', () => {
  const s = { pad: [1, 2], first: 2, n: 4, round: 2 }; assert.equal(GAMES.blight.next(s).first, 3); assert.equal(GAMES.blight.next({ ...s, pad: [1, 2, 3, 4] }), null);
  assert.deepEqual(GAMES.deadlock.final([{ values: [10, 9], extra: { crowns: [2, 3] } }], 0).winners, [1], 'South gets a point after one game, then Crowns');
  assert.deepEqual(GAMES.deadlock.final([{ values: [10, 9], extra: { crowns: [2, 3] } }, { values: [5, 6], extra: { crowns: [3, 2] } }], 1).winners, [0, 1]);
  assert.deepEqual(GAMES.blight.final([{ values: [5, 5, 9], extra: { tricks: [4, 3, 5] } }], 0, 3).winners, [1]);
  assert.ok(whereIs(deal(start('blight', 3)), '1-2'));
});

// ── The playtest log ──
const T0 = Date.UTC(2026, 11, 27, 18);
/** The moves of a random round as they would be in a room: a move every 10 seconds, then the count. */
function room(name, n, seed, scored = true) {
  const { s, moves } = play(name, n, seed); const c = GAMES[name].count(s);
  const list = [...moves, ...(scored ? [{ t: 'do', p: 0, say: 'score', steps: [['score', c.values, c.note, c.extra]] }] : [])];
  return { c, s, list: list.map((m, i) => ({ ...m, at: T0 + i * 10000, ...(i ? { took: 8000 } : {}) })) };
}
const logOf = (list, now = T0 + 1e6) => matches(list, now).list;
test('LOG: every game and player count gives a full report, and the count matches', () => {
  for (const [name, g] of Object.entries(GAMES)) for (const n of g.players) for (let seed = 0; seed < 25; seed++) {
    const { c, list } = room(name, n, seed); const [k] = logOf(list); const text = report(k);
    assert.deepEqual(k.rounds[0].result.values, c.values); assert.ok(g.facts(k.rounds[0], (p) => 'P' + p).length >= 3, name);
    assert.ok(!/undefined|NaN|null|\[object/.test(text), text); assert.ok(!text.includes('\n\n\n'));
    assert.match(text, new RegExp(`Length:\\*\\* ${Math.round((list.length - 1) / 6) || 'under'}`)); assert.match(text, /Usual time for a move \| 8 s/);
    assert.ok(g.ask.length && g.ask.every((q) => q.id && q.q)); assert.equal(new Set(questions(name).map((q) => q.id)).size, questions(name).length);
  }
});
test('LOG: a round being played is left out, unless they stopped or went away', () => {
  const one = room('blight', 3, 4).list; const two = room('blight', 3, 5, false).list.slice(0, 20).map((m, i) => ({ ...m, at: T0 + 1e6 + i, ...(i === 5 ? { gathers: 7 } : {}), ...(m.t === 'start' ? { cont: true, round: 2 } : {}) }));
  const now = T0 + 1.1e6; let [k] = logOf([...one, ...two], now);
  assert.equal(k.state, 'playing'); assert.ok(k.hidden); assert.equal(k.rounds.length, 1); assert.ok(!report(k).includes('Gather'));
  [k] = logOf([...one, ...two, { t: 'stop', p: 1, at: now }], now); assert.equal(k.state, 'stopped'); assert.equal(k.rounds.length, 2); assert.match(report(k), /Round 2\*\* \(not finished\)/); assert.match(report(k), /\| Gather \|/);
  [k] = logOf([...one, ...two], now + 4 * 36e5); assert.equal(k.state, 'left'); assert.equal(k.rounds.length, 2);
  assert.equal(replay([...one, { t: 'stop', p: 1 }]).stopped, true); assert.equal(replay([...one, { t: 'stop', p: 1 }, two[0]]).stopped, false, 'carrying on');
});
test('LOG: each new match is kept apart, and an old page’s moves without times still give a report', () => {
  const bare = (l) => l.map(({ at, took, ...m }) => m);
  const list = logOf([...bare(room('deadlock', 2, 1).list), ...bare(room('lodge', 4, 2).list)]);
  assert.deepEqual(list.map((k) => [k.game, k.state]), [['deadlock', 'left'], ['lodge', 'left']]); assert.match(report(list[1]), /Length:\*\* not recorded/);
});
test('LOG: undone moves are counted but not described, and a long gap is a break', () => {
  const { list } = room('deadlock', 2, 3); const first = list.slice(0, 2);
  const [k] = logOf([...first, { t: 'undo', n: 1, p: 1, at: T0 + 20000 }, ...list.slice(1).map((m) => ({ ...m, at: m.at + 20000 + 15 * 60000 }))]); // fifteen minutes away
  const text = report(k); assert.match(text, /of 36 claims/); assert.match(text, new RegExp(`Moves taken back \\| ${first[1].p ? '0 \\| 1' : '1 \\| 0'}`)); assert.match(text, /not counting a break of 15 min/);
});
test('LOG: answers are kept once each, belong to their match, and leave the maker out of “Again?”', () => {
  const { list } = room('silk-cut', 2, 6); const say = (id, p, again, learn, more = []) => ({ t: 'answer', match: 0, id, p, a: [{ id: 'again', q: 'Again, right now?', v: again }, { id: 'learn', q: 'How?', v: learn }, ...more] });
  const [k] = logOf([...list, say('x', 0, 'No', 'I made it'), say('y', 1, 'No', 'I already knew it'), say('y', 1, 'Yes', 'I already knew it', [{ id: 'other', q: 'Else?', v: 'good\n# fun' }])]);
  assert.equal(k.answers.length, 2); const text = report(k); assert.match(text, /2 of 2 answered.*1 of 1 said yes/); assert.match(text, /\*\*good # fun\*\*/); assert.ok(!text.includes('\n# fun'));
});
test('LOG: BLIGHT rule slips are spotted: not following, and the wrong player taking a trick', () => {
  const s0 = deal(start('blight', 3)); const g = GAMES.blight; const moves = [start('blight', 3)]; let s = s0;
  const go = (p, a) => { s = act(s, p, a); moves.push({ t: 'do', p, say: a.say, steps: a.steps }); };
  const lead = s.at['hand:0'].map((id) => ({ id, up: sides(id).find((x) => s.at['hand:1'].some((y) => sides(y).includes(x))) })).find((c) => c.up);
  const sel = (p, c) => g.actions(s, p, { ...c, area: handOf(p) })[0];
  go(0, sel(0, lead));
  const off = s.at['hand:1'].map((id) => ({ id, up: sides(id).find((x) => x !== lead.up) }))[0]; go(1, sel(1, off));
  const third = s.at['hand:2'][0]; go(2, sel(2, { id: third, up: sides(third).find((x) => x !== lead.up) }));
  go(0, g.actions(s, 0, null)[0]); assert.equal(g.status(s).p, 0); assert.match(g.status(s).text, /nobody else played/); // only the leader showed the sign
  const [mine] = g.actions(s, 0, null); go(1, { ...mine, steps: mine.steps.map((x) => (x[0] === 'move' ? [x[0], x[1], 'rot:1'] : x)) }); // as an older page allowed
  const [k] = logOf([...moves, { t: 'stop', p: 0 }]); const text = report(k);
  assert.match(text, /Rule slip: Player B once/); assert.match(text, /wrong player took the trick once/);
});
test('LOG: random legal BLIGHT play that always follows shows no slips', () => {
  const g = GAMES.blight; let s = deal(start('blight', 4, 11)); const moves = [start('blight', 4, 11)];
  const go = (p, a) => { s = act(s, p, a); moves.push({ t: 'do', p, say: a.say, steps: a.steps }); };
  while (!g.over(s)) {
    if (s.at.trick.length === 4) { go(0, g.actions(s, 0, null)[0]); const led = s.up[s.at.trick[0]]; const showed = (id) => sides(id).find((x) => x !== s.up[id]); const led0 = showed(s.at.trick[0]); const top = s.at.trick.filter((id) => showed(id) === led0).sort((a, b) => s.up[b] - s.up[a])[0]; assert.ok(led); go(s.by[top], g.actions(s, s.by[top], null)[0]); continue; }
    const p = s.turn; const hand = s.at[handOf(p)]; const t = s.at.trick; const led = t.length ? s.up[t[0]] : null;
    const id = hand.find((x) => sides(x).includes(led)) || hand[0]; go(p, g.actions(s, p, { id, up: sides(id).includes(led) ? led : sides(id)[0], area: handOf(p) })[0]);
  }
  const { facts } = g; const text = report(logOf([...moves, { t: 'stop', p: 0 }])[0]); assert.ok(facts && !text.includes('Rule slip'), text);
});
