// THE GAMES — one entry each. To add a game, add an entry; nothing else should need to change.
//
//   name, rules, walk   its name, its #hash on games.html, and on walkthrough.html if it has one
//   players             the player counts it allows
//   areas(n)            the places on the table: { id, label, kind, owner?, under }
//                         kind   'row' cards side by side · 'strip' overlapping · 'signs' sorted by sign
//                                'grid' squares (needs cols) · 'choose' both sides shown, owner picks one
//                         under  'open' anyone may look underneath · 'told' they may, and everybody is
//                                told · 'no' the rules say nobody may
//   deal(s)             lay out the shuffled deck (s.at.pile, top card first)
//   showDeal            true when the rules want players to see the sides that show as others are dealt
//   status(s)           { p, text } whose move it is. '{p}' in the text becomes that player's name
//   actions(s, me, sel) the buttons: { label, say, steps, main?, off? }; `sel` is { id, up, area } or null
//   settle(s)           runs after every move, for what follows by itself. Put anything that depends on
//                       what BOTH players have done here, not in a button: they may press at the same moment
//   packs               places a player fills in secret before showing them: { id, size, label }
//   over(s), count(s)   when to count, and the result: { values, lines, note }
//   next(s), final(pad) the next deal of the match (or null), and who won it: { winners, text }
import { SIGNS, dealHands, handOf, otherSide } from './core.js';

const sign = (n) => SIGNS[n - 1];
const sum = (list) => list.reduce((a, b) => a + b, 0);
const seats = (n) => Array.from({ length: n }, (_, p) => p);
const best = (values, pick) => { const v = pick(...values); return values.flatMap((x, p) => (x === v ? [p] : [])); };
export const totals = (pad, n) => seats(n).map((p) => sum(pad.map((r) => r.values[p])));

// ── SILK CUT ────────────────────────────────────────────────────────────────────────
const HAND = 9;
const offered = (s) => s.at.two.length + s.at.one.length;
const taken = (s) => s.at['new:0'].length + s.at['new:1'].length;
const silkCut = {
  name: 'SILK CUT', rules: 'silk-cut', walk: 'silk-cut', players: [2], showDeal: true,
  blurb: 'I cut, you choose. About 20 minutes.',
  areas: () => [
    { id: 'two', label: 'Pile of two', kind: 'row', under: 'no', size: 2 },
    { id: 'one', label: 'Pile of one', kind: 'row', under: 'no', size: 1 },
    ...seats(2).flatMap((p) => [
      { id: 'new:' + p, label: 'Just taken', kind: 'choose', owner: p, under: 'open', hideEmpty: true },
      { id: 'won:' + p, label: 'Won', kind: 'signs', owner: p, under: 'open' },
    ]),
  ],
  deal: (s) => dealHands(s, HAND),
  packs: [{ id: 'two', size: 2, label: 'Pile of two' }, { id: 'one', size: 1, label: 'Pile of one' }],
  packing: (s, me) => me === s.turn && !offered(s) && !taken(s) && !s.flags.draw && s.at[handOf(me)].length > 0,
  packDone: { label: 'Offer these piles', say: 'offer' },
  settle(s) { // both have placed: the cutter draws, or once the pile is gone the cut simply passes
    if (!s.flags.cut || offered(s) || taken(s)) return;
    s.flags.cut = false;
    if (s.at.pile.length && s.at[handOf(s.turn)].length < HAND) s.flags.draw = true; else s.turn = 1 - s.turn;
  },
  over: (s) => !s.at['hand:0'].length && !s.at['hand:1'].length && !offered(s) && !taken(s),
  status(s) {
    if (this.over(s)) return { p: null, text: 'All the cards are won. Count up.' };
    const chooser = 1 - s.turn;
    if (offered(s)) return { p: chooser, text: '{p} chooses a pile.' };
    if (s.at['new:' + chooser].length) return { p: chooser, text: '{p} places first, choosing a side for each card.' };
    if (s.at['new:' + s.turn].length) return { p: s.turn, text: '{p} places their cards, choosing a side for each.' };
    if (s.flags.draw) return { p: s.turn, text: '{p} draws back up to 9.' };
    return { p: s.turn, text: '{p} cuts: a pile of two and a pile of one.' };
  },
  actions(s, me) {
    const cutter = s.turn; const chooser = 1 - cutter; const out = [];
    const cards = (area, extra = {}) => s.at[area].map((id) => ({ id, from: area, ...extra }));
    if (me === chooser && offered(s)) {
      const take = (mine, theirs, label) => out.push({ label, say: 'choose', main: true, steps: [['move', cards(mine), 'new:' + chooser], ['move', cards(theirs), 'new:' + cutter], ['flag', 'cut', true]] });
      take('two', 'one', 'Take the pile of two'); take('one', 'two', 'Take the pile of one');
    }
    if (s.at['new:' + me].length) {
      out.push({ label: 'Place them like this', say: 'place', main: true, choose: 'new:' + me, steps: [['move', cards('new:' + me), 'won:' + me]] });
    }
    if (me === cutter && s.flags.draw && !taken(s)) {
      const draws = Math.min(HAND - s.at[handOf(me)].length, s.at.pile.length);
      out.push({ label: `Draw ${draws}`, say: 'draw', count: draws, main: true, steps: [['draw', draws, handOf(me)], ['flag', 'draw', false], ['turn', chooser]] });
    }
    return out;
  },
  count(s) {
    const values = [0, 0]; const won = [0, 0]; let moon = null;
    const lines = SIGNS.map((name, i) => {
      const have = seats(2).map((p) => s.at['won:' + p].filter((id) => s.up[id] === i + 1).length);
      const p = have[0] === have[1] ? null : have[0] > have[1] ? 0 : 1;
      if (p !== null) { values[p] += i + 1; won[p]++; if (i === 0) moon = p; }
      return { sign: name, have, p, points: p === null ? 0 : i + 1 };
    });
    return { values, lines, note: '', extra: { won, moon } };
  },
  next: (s) => (s.pad.length < 2 ? { first: 1 - s.first, round: s.round + 1, label: 'Play again, other player cuts first' } : null),
  final(pad) {
    const t = totals(pad, 2);
    if (t[0] !== t[1]) return { winners: best(t, Math.max), text: 'Highest total wins.' };
    const won = seats(2).map((p) => sum(pad.map((r) => r.extra.won[p])));
    if (won[0] !== won[1]) return { winners: best(won, Math.max), text: 'Level on points, so whoever won more signs wins.' };
    const moon = pad.length === 1 ? pad[0].extra.moon : null;
    return moon === null || moon === undefined ? { winners: [0, 1], text: 'Level on everything. Share the victory.' } : { winners: [moon], text: 'Level on points and signs, so whoever won Moon wins.' };
  },
};

// ── DEADLOCK ────────────────────────────────────────────────────────────────────────
const SIDE = 6;
const SIDEWAYS = 90;
const facing = (p) => (p === 0 ? 0 : 180); // the right way up for North, or for South
const claimedBy = (s, id) => (s.spin[id] === SIDEWAYS ? null : s.spin[id] === 0 ? 0 : 1);
const role = (s, p) => (p === s.first ? 'North' : 'South');
const gridLines = [...seats(SIDE).map((r) => ({ name: 'Row ' + (r + 1), at: seats(SIDE).map((c) => r * SIDE + c) })), ...seats(SIDE).map((c) => ({ name: 'Column ' + (c + 1), at: seats(SIDE).map((r) => r * SIDE + c) }))];
const deadlock = {
  name: 'DEADLOCK', rules: 'deadlock', walk: 'deadlock', players: [2],
  blurb: 'A territory duel. Two games of about 10 minutes.',
  role,
  areas: () => [{ id: 'square', label: 'The square', kind: 'grid', cols: SIDE, under: 'open' }],
  deal(s) { s.at.square = s.at.pile.splice(0); for (const id of s.at.square) s.spin[id] = SIDEWAYS; },
  over: (s) => s.at.square.every((id) => claimedBy(s, id) !== null),
  owner: claimedBy,
  status(s) { return this.over(s) ? { p: null, text: 'Every card is claimed. Count up.' } : { p: s.turn, text: '{p} claims a sideways card.' }; },
  actions(s, me, sel) {
    if (!sel || sel.area !== 'square' || claimedBy(s, sel.id) !== null || this.over(s)) return [];
    const mine = s.turn === me;
    return [s.up[sel.id], otherSide(sel.id, s.up[sel.id])].map((up) => ({
      label: 'Claim it as ' + sign(up), say: 'claim', main: true, off: !mine, face: up,
      steps: [['move', [{ id: sel.id, from: 'square', up, spin: facing(me) }], 'square'], ['turn', 1 - me]],
    }));
  },
  count(s) {
    const values = [0, 0];
    const lines = gridLines.map(({ name, at }) => {
      const ids = at.map((i) => s.at.square[i]);
      const have = seats(2).map((p) => ids.filter((id) => claimedBy(s, id) === p).length);
      const p = have[0] >= 4 ? 0 : have[1] >= 4 ? 1 : null;
      const tally = {}; for (const id of ids) tally[s.up[id]] = (tally[s.up[id]] || 0) + 1;
      const worth = Math.max(...Object.values(tally));
      if (p !== null) values[p] += worth;
      return { name, have, p, points: p === null ? 0 : worth };
    });
    const crowns = seats(2).map((p) => s.at.square.filter((id) => claimedBy(s, id) === p && s.up[id] === 9).length);
    return { values, lines, note: `Crowns claimed: ${crowns.join(' and ')}. They only break ties.`, extra: { crowns } };
  },
  next: (s) => (s.pad.length < 2 ? { first: 1 - s.first, round: s.round + 1, label: 'Swap roles and play game 2' } : null),
  final(pad, first) {
    const one = pad.length === 1;
    const t = totals(pad, 2); if (one) t[1 - first] += 1;
    if (t[0] !== t[1]) return { winners: best(t, Math.max), text: one ? 'After one game, with 1 point added for South.' : 'Highest total wins.' };
    const crowns = seats(2).map((p) => sum(pad.map((r) => r.extra.crowns[p])));
    return crowns[0] === crowns[1] ? { winners: [0, 1], text: 'Level on points and Crowns. A draw.' } : { winners: best(crowns, Math.max), text: 'Level on points, so whoever claimed more Crowns wins.' };
  },
};

// ── BLIGHT ──────────────────────────────────────────────────────────────────────────
const ledSign = (s) => { const id = s.at.trick[0]; return id ? (s.flags.turned ? otherSide(id, s.up[id]) : s.up[id]) : null; };
const wasShowing = (s, id) => (s.flags.turned ? otherSide(id, s.up[id]) : s.up[id]);
const blight = {
  name: 'BLIGHT', rules: 'blight', walk: 'blight', players: [3, 4, 6],
  blurb: 'Dodge the rot by not winning tricks. About 25 minutes.',
  areas: (n) => [
    { id: 'trick', label: 'The trick', kind: 'row', under: 'no', size: n },
    ...seats(n).map((p) => ({ id: 'rot:' + p, label: 'Rot pile', kind: 'strip', owner: p, under: 'open' })),
  ],
  deal: (s) => dealHands(s, 36 / s.n),
  tag(s, id, area) { // under each card in the trick: who played it
    if (area !== 'trick') return null;
    return { p: s.by[id], text: id === s.at.trick[0] ? 'led' : wasShowing(s, id) === ledSign(s) ? '' : 'didn’t follow' };
  },
  areaNote: (s, area) => (area === 'trick' && s.at.trick.length ? sign(ledSign(s)) + ' was led' : ''),
  over: (s) => !s.at.trick.length && seats(s.n).every((p) => !s.at[handOf(p)].length),
  status(s) {
    if (this.over(s)) return { p: null, text: 'The round is over. Count the rot.' };
    if (s.flags.turned) return { p: null, text: `Of the cards that showed ${sign(ledSign(s))}, the highest number now takes the trick.` };
    if (s.at.trick.length === s.n) return { p: null, text: 'Everybody has played. Turn the cards over.' };
    return { p: s.turn, text: s.at.trick.length ? '{p} plays a card.' : '{p} leads.' };
  },
  actions(s, me, sel) {
    if (s.at.trick.length === s.n) {
      return s.flags.turned
        ? [{ label: 'I take the trick', say: 'trick', main: true, steps: [['move', s.at.trick.map((id) => ({ id, from: 'trick' })), 'rot:' + me], ['flag', 'turned', false], ['add', 'tricks' + me, 1], ['turn', me]] }]
        : [{ label: 'Turn the cards over', say: 'turnover', main: true, steps: [['flip', s.at.trick.slice()], ['flag', 'turned', true]] }];
    }
    if (!sel || sel.area !== handOf(me)) return [];
    return [{ label: 'Play it showing ' + sign(sel.up), say: 'play', main: true, off: s.turn !== me, steps: [['move', [{ id: sel.id, from: handOf(me), up: sel.up }], 'trick'], ['turn', (me + 1) % s.n]] }];
  },
  count(s) {
    const rot = seats(s.n).map((p) => sum(s.at['rot:' + p].map((id) => s.up[id])));
    const tricks = seats(s.n).map((p) => s.flags['tricks' + p] || 0);
    const all = tricks.findIndex((t) => t === sum(tricks));
    const values = all < 0 ? rot : rot.map((_, p) => (p === all ? 0 : rot[all]));
    return { values, lines: [], note: all < 0 ? 'Lowest is best.' : 'One player took every trick, so everybody else scores the lot.', extra: { tricks } };
  },
  next: (s) => (s.pad.length < s.n ? { first: (s.first + 1) % s.n, round: s.round + 1, label: 'Deal round ' + (s.round + 1) } : null),
  final(pad, first, n) {
    const t = totals(pad, n); let left = best(t, Math.min);
    if (left.length === 1) return { winners: left, text: 'Lowest total wins.' };
    const tricks = seats(n).map((p) => sum(pad.map((r) => r.extra.tricks[p])));
    const few = Math.min(...left.map((p) => tricks[p])); left = left.filter((p) => tricks[p] === few);
    if (left.length === 1) return { winners: left, text: 'Level on points, so whoever took fewer tricks wins.' };
    // First in turn order from whoever led round one. `first` led the last round; each round moved on by one.
    const opener = (((first - (pad.length - 1)) % n) + n) % n;
    return { winners: [left.sort((a, b) => ((a - opener + n) % n) - ((b - opener + n) % n))[0]], text: 'Level on points and tricks, so the earliest in turn order wins.' };
  },
};

export const GAMES = { 'silk-cut': silkCut, deadlock, blight };
