// THE GAMES — one entry each. To add a game, add an entry; nothing else should need to change.
//
//   name, rules, walk   its name, its #hash on games.html, and on walkthrough.html if it has one
//   players             the player counts it allows
//   areas(n)            the places on the table: { id, label, kind, owner?, under }
//                         kind   'row' cards side by side · 'strip' overlapping · 'signs' sorted by sign
//                                'grid' squares (needs cols) · 'choose' both sides shown, owner picks one
//                                'slots' fixed places in a row, so use the `swap` step, never `move`, to
//                                replace a card · 'heap' only the top card, the last one, can be seen
//                         under  'open' anyone may look underneath · 'no' the rules say nobody may (an
//                                action's `peek` shows a player what the rules let them see)
//   deal(s)             lay out the shuffled deck (s.at.pile, top card first)
//   showDeal            true when the rules want players to see the sides that show as others are dealt
//   status(s)           { p, text, all? } whose move it is. '{p}' in the text becomes that player's name.
//                       When several people act at once, p is null and `all` lists who hasn't yet.
//                       `rote: true` when they only have to press the button: the log doesn't count it as thinking
//   tag(s, id, area)    words under a card in a row or strip: { p, text, win? }. `win` outlines the card
//   actions(s, me, sel) the buttons: { label, say, steps, main?, off? }; `sel` is { id, up, area } or null
//                         sign   the number of a sign to draw on the button
//                         peek   ids to show this player from underneath, privately, once the move is made
//                         touch  ids to outline on every screen, so people see which cards were handled
//                         any    true if it still stands after somebody else has moved (acting at once)
//   said                what the list of moves says for each `say` that is new. Never name a sign
//   holds               set when a "hand" is only a card just taken: its label. Both sides are shown
//   settle(s)           runs after every move, for what follows by itself. Put anything that depends on
//                       what BOTH players have done here, not in a button: they may press at the same moment
//   packs               places a player fills in secret before showing them: { id, size, label }
//   over(s), count(s)   when to count, and the result: { values, lines, note }
//   facts(r, who)       lines for the playtest log about one round, once it is over: what a designer would want
//                       to know and nobody would think to write down. r is { first, n, start, steps, end,
//                       result }: `steps` are the moves that stood, { p, say, m, before, after } with the table
//                       each side of the move; `start` and `end` are the first and last tables; `result` is the
//                       count, or null if they stopped early. who(p) gives a name. Signs may be named here
//   ask                 questions for this game after a match, all optional: { id, q, pick: [answers] },
//                       or no `pick` for a line of writing. log.js adds the ones every game gets. Ask only what the log can't see for itself
//   next(s), final(pad) the next deal of the match (or null), and who won it: { winners, text }
import { SIGNS, dealHands, handOf, otherSide } from './core.js';

const sign = (n) => SIGNS[n - 1];
const sum = (list) => list.reduce((a, b) => a + b, 0);
const seats = (n) => Array.from({ length: n }, (_, p) => p);
const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times');
const many = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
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
  facts(r, who) {
    const out = []; const picks = r.steps.filter((x) => x.say === 'choose');
    const two = picks.filter((x) => x.before.at.two.length === x.after.at['new:' + x.p].length).length;
    if (picks.length) out.push(`The chooser took the pile of two ${two} of ${many(picks.length, 'time')}.`);
    const placed = r.steps.filter((x) => x.say === 'place').flatMap((x) => x.before.at['new:' + x.p].map((id) => x.before.up[id] !== x.after.up[id]));
    if (placed.length) out.push(`${placed.filter(Boolean).length} of ${many(placed.length, 'card')} were turned over when they were placed.`);
    if (r.result) {
      const lines = this.count(r.end).lines; const won = (p) => lines.filter((l) => l.p === p).map((l) => l.sign).join(', ') || 'no signs';
      const level = lines.filter((l) => l.p === null).map((l) => l.sign);
      out.push(`${who(0)} won ${won(0)}. ${who(1)} won ${won(1)}.${level.length ? ` Level, so nobody scored: ${level.join(', ')}.` : ''}`);
      const close = lines.filter((l) => Math.abs(l.have[0] - l.have[1]) === 1).length; out.push(`${many(close, 'sign')} came down to a single card.`);
    }
    return out;
  },
  ask: [
    { id: 'pile', q: 'How did you mostly choose a pile?', pick: ['By what I could see', 'By guessing what was underneath', 'A bit of both'] },
    { id: 'memory', q: 'Did you remember signs you saw the other player take?', pick: ['Yes, and it helped', 'I tried to', 'No'] },
    { id: 'hand', q: 'Nine cards with two sides each was…', pick: ['Fine', 'A bit much', 'Too much'] },
  ],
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
  facts(r, who) {
    const out = []; const claims = r.steps.filter((x) => x.say === 'claim');
    const flipped = claims.filter((x) => x.m.steps[0][1].some((c) => x.before.up[c.id] !== x.after.up[c.id])).length;
    if (claims.length) out.push(`${flipped} of ${many(claims.length, 'claim')} used the side that was hidden.`);
    if (r.result) {
      const { lines } = this.count(r.end); const south = 1 - r.first; const got = (p) => lines.filter((l) => l.p === p).length;
      out.push(`${who(r.first)} was North: ${r.result.values[r.first]} points from ${many(got(r.first), 'line')}. ${who(south)} was South: ${r.result.values[south]} from ${got(south)}.`);
      out.push(`${many(12 - got(0) - got(1), 'line')} went to nobody. Won lines were worth ${lines.filter((l) => l.p !== null).map((l) => l.points).sort().join(', ') || 'nothing'}.`);
      out.push(`Crowns claimed: ${seats(2).map((p) => `${who(p)}: ${r.result.extra.crowns[p]}`).join(', ')}.`);
    }
    return out;
  },
  ask: [
    { id: 'length', q: 'A match of two games was…', pick: ['Too short', 'About right', 'Too long'] },
    { id: 'seat', q: 'Who had it easier?', pick: ['North, who goes first', 'South', 'No difference'] },
    { id: 'settled', q: 'When did you know who would win?', pick: ['Early on', 'Near the end', 'Not until the count'] },
  ],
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
/** Once the cards are turned over: those that were played showing the led sign, highest number now first. */
const contenders = (s) => s.at.trick.filter((id) => wasShowing(s, id) === ledSign(s)).sort((a, b) => s.up[b] - s.up[a]);
const blight = {
  name: 'BLIGHT', rules: 'blight', walk: 'blight', players: [3, 4, 6],
  blurb: 'Dodge the rot by not winning tricks. About 25 minutes.',
  areas: (n) => [
    { id: 'trick', label: 'The trick', kind: 'row', under: 'no', size: n },
    ...seats(n).map((p) => ({ id: 'rot:' + p, label: 'Rot pile', kind: 'strip', owner: p, under: 'open' })),
  ],
  deal: (s) => dealHands(s, 36 / s.n),
  tag(s, id, area) { // under each card in the trick: who played it, and as what once that side is out of sight
    if (area !== 'trick') return null;
    if (s.flags.turned) return { p: s.by[id], text: 'played as ' + sign(wasShowing(s, id)), win: id === contenders(s)[0] };
    return { p: s.by[id], text: id === s.at.trick[0] ? 'led' : wasShowing(s, id) === ledSign(s) ? '' : 'didn’t follow' };
  },
  areaNote: (s, area) => (area === 'trick' && s.at.trick.length ? sign(ledSign(s)) + ' was led' : ''),
  over: (s) => !s.at.trick.length && seats(s.n).every((p) => !s.at[handOf(p)].length),
  status(s) {
    if (this.over(s)) return { p: null, text: 'The round is over. Count the rot.' };
    if (s.flags.turned) {
      const [top, ...rest] = contenders(s); const led = sign(ledSign(s));
      return { p: s.by[top], rote: true, text: '{p} takes the trick: ' + (rest.length ? `${s.up[top]} is the highest of the cards played as ${led}.` : `nobody else played ${led}.`) };
    }
    if (s.at.trick.length === s.n) return { p: null, text: 'Everybody has played. Turn the cards over.' };
    return { p: s.turn, text: s.at.trick.length ? '{p} plays a card.' : '{p} leads.' };
  },
  actions(s, me, sel) {
    if (s.at.trick.length === s.n) {
      if (s.flags.turned && me !== s.by[contenders(s)[0]]) return [];
      return s.flags.turned
        ? [{ label: 'I take the trick', say: 'trick', main: true, steps: [['move', s.at.trick.map((id) => ({ id, from: 'trick' })), 'rot:' + me], ['flag', 'turned', false], ['add', 'tricks' + me, 1], ['turn', me]] }]
        : [{ label: 'Turn the cards over', say: 'turnover', main: true, steps: [['flip', s.at.trick.slice()], ['flag', 'turned', true]] }];
    }
    if (!sel || sel.area !== handOf(me)) return [];
    // One button for each side, the side facing the player first, so that nobody has to turn the card before playing it
    return [sel.up, otherSide(sel.id, sel.up)].map((up) => ({ label: 'Play as ' + sign(up), sign: up, say: 'play', main: true, off: s.turn !== me, steps: [['move', [{ id: sel.id, from: handOf(me), up }], 'trick'], ['turn', (me + 1) % s.n]] }));
  },
  count(s) {
    const rot = seats(s.n).map((p) => sum(s.at['rot:' + p].map((id) => s.up[id])));
    const tricks = seats(s.n).map((p) => s.flags['tricks' + p] || 0);
    const all = tricks.findIndex((t) => t === sum(tricks));
    const values = all < 0 ? rot : rot.map((_, p) => (p === all ? 0 : rot[all]));
    return { values, lines: [], note: all < 0 ? 'Lowest is best.' : 'One player took every trick, so everybody else scores the lot.', extra: { tricks } };
  },
  facts(r, who) {
    const out = []; const has = (s, p, n) => s.at[handOf(p)].filter((id) => id.split('-').includes(String(n))).length;
    const each = (f) => seats(r.n).map((p) => `${who(p)}: ${f(p)}`).join(', ');
    out.push(`Cards with a Crown dealt: ${each((p) => has(r.start, p, 9))}.`);
    const plays = r.steps.filter((x) => x.say === 'play' && x.before.at.trick.length).map((x) => {
      const led = ledSign(x.before); return { p: x.p, off: x.after.up[x.after.at.trick.at(-1)] !== led, could: has(x.before, x.p, led) > 0 };
    });
    const slips = plays.filter((x) => x.off && x.could);
    if (plays.length) out.push(`Couldn’t follow the led sign: ${each((p) => plays.filter((x) => x.p === p && x.off && !x.could).length)}.`);
    if (slips.length) out.push(`Rule slip: ${seats(r.n).filter((p) => slips.some((x) => x.p === p)).map((p) => `${who(p)} ${times(slips.filter((x) => x.p === p).length)}`).join(', ')} didn’t follow while holding a card with the led sign.`);
    // Only in games from before 27 December 2026: since then only the right player gets the button
    const wrong = r.steps.filter((x) => x.say === 'trick' && x.before.by[contenders(x.before)[0]] !== x.p);
    if (wrong.length) out.push(`Rule slip: the wrong player took the trick ${times(wrong.length)}.`);
    if (r.result) {
      out.push(`Tricks taken: ${each((p) => r.result.extra.tricks[p])}.`);
      const rot = r.steps.filter((x) => x.say === 'trick').map((x) => sum(x.before.at.trick.map((id) => x.before.up[id]))).sort((a, b) => a - b);
      if (rot.length) out.push(`Tricks were worth from ${rot[0]} to ${rot.at(-1)} points.`);
    }
    return out;
  },
  ask: [
    { id: 'recover', q: 'If you had a bad hand, could you do anything about it?', pick: ['Yes', 'A little', 'No', 'My hands were fine'] },
    { id: 'sides', q: 'Checking both sides of your hand for every trick was…', pick: ['Easy', 'A bit slow', 'A chore'] },
    { id: 'rounds', q: 'One round for each player was…', pick: ['Too few', 'About right', 'Too many'] },
  ],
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

// ── LODGE ───────────────────────────────────────────────────────────────────────────
// flags.stage: look (everyone, at the start) → take → choose, or keep from the pond → eye, mask or star →
// end → the next player's take … → done → shown. flags.knock is who knocked.
const lodgeOf = (p) => 'lodge:' + p;
const whose = (s, id) => Object.keys(s.at).find((a) => a.startsWith('lodge:') && s.at[a].includes(id)).slice(6);
const NTH = ['1st', '2nd', '3rd', '4th'];
const POWER = { 5: 'eye', 6: 'mask', 8: 'star' };
const notLooked = (s) => seats(s.n).filter((p) => !s.flags['looked' + p]);
const lodge = {
  name: 'LODGE', rules: 'lodge', walk: 'lodge', players: [2, 3, 4],
  blurb: 'Hide small numbers and remember where. About 20 minutes.',
  holds: 'Your card, both sides',
  said: {
    lookends: 'looked under their end cards', take: 'took a card from the draw pile', pond: 'took the card from the pond', keep: 'kept a card',
    discard: 'discarded a card', peek: 'used the power to look under a card', swap: 'used the power to swap two cards', turncard: 'used the power to turn a card over',
    skip: 'didn’t use the power', knock: 'knocked', end: 'ended their turn', reveal: 'turned everybody’s cards over',
  },
  areas: (n) => [
    { id: 'pond', label: 'Pond', kind: 'heap', under: 'no' },
    ...seats(n).map((p) => ({ id: lodgeOf(p), label: 'Lodge', kind: 'slots', owner: p, under: 'no', size: 4 })),
  ],
  deal(s) {
    for (let i = 0; i < 4; i++) for (let k = 0; k < s.n; k++) s.at[lodgeOf((s.first + k) % s.n)].push(s.at.pile.shift());
    s.at.pond.push(s.at.pile.shift());
    s.flags.stage = 'look';
  },
  role: (s, p) => (s.flags.knock === p ? 'knocked' : ''),
  areaNote(s, area) {
    if (!area.startsWith('lodge:') || s.flags.stage !== 'shown') return '';
    return 'total ' + sum(s.at[area].map((id) => s.up[id]));
  },
  settle(s) {
    if (s.flags.stage === 'look' && !notLooked(s).length) s.flags.stage = 'take';
    if (s.flags.stage !== 'end') return;
    if (!s.at.pile.length) { s.flags.stage = 'done'; return; } // the last card was taken: the round ends straight away
    if (s.flags.knock === undefined) return; // they may still knock
    const next = (s.turn + 1) % s.n;
    if (next === s.flags.knock) s.flags.stage = 'done'; else { s.turn = next; s.flags.stage = 'take'; }
  },
  over: (s) => s.flags.stage === 'shown',
  status(s) {
    const p = s.turn; const last = s.flags.knock === undefined ? '' : ' Last turn.';
    switch (s.flags.stage) {
      case 'look': return { p: null, all: notLooked(s), text: 'Everyone looks under their own two end cards.' };
      case 'take': return { p, text: '{p} takes a card from the draw pile or the pond.' + last };
      case 'choose': return { p, text: '{p} picks one of their four to replace, or discards the card.' };
      case 'keep': return { p, text: '{p} has to keep the pond card. Pick one of their four to replace.' };
      case 'eye': return { p, text: '{p} may look under one of their own cards.' };
      case 'mask': return { p, text: '{p} may swap two cards: pick somebody else’s, then which of their own.' };
      case 'star': return { p, text: '{p} may turn over any one card, in anybody’s lodge.' };
      case 'end': return { p, text: '{p} may knock, or ends their turn.' };
      case 'done': return { p: null, text: 'The round is over. Turn all the cards over.' };
      default: return { p: null, text: 'Add up the numbers. Lowest is best.' };
    }
  },
  actions(s, me, sel) {
    const { stage } = s.flags; const mine = s.at[lodgeOf(me)]; const held = s.at[handOf(me)][0];
    const to = (x) => ['flag', 'stage', x];
    if (stage === 'look') {
      if (s.flags['looked' + me]) return [];
      const ends = [mine[0], mine.at(-1)];
      return [{ label: 'Look under my two end cards', say: 'lookends', main: true, any: true, peek: ends, steps: [['flag', 'looked' + me, true]] }];
    }
    if (stage === 'done') return [{ label: 'Turn all the cards over', say: 'reveal', main: true, steps: [['flip', seats(s.n).flatMap((p) => s.at[lodgeOf(p)])], to('shown')] }];
    if (me !== s.turn) return [];
    if (stage === 'take') {
      const pond = s.at.pond.at(-1); const out = [];
      if (s.at.pile.length) out.push({ label: 'Take from the draw pile', say: 'take', main: true, steps: [['draw', 1, handOf(me)], to('choose')] });
      if (pond) out.push({ label: `Take the ${sign(s.up[pond])} from the pond`, say: 'pond', main: true, steps: [['move', [{ id: pond, from: 'pond' }], handOf(me)], to('keep')] });
      return out;
    }
    if ((stage === 'choose' || stage === 'keep') && held) {
      const faces = [s.up[held], otherSide(held, s.up[held])];
      if (sel && sel.area === lodgeOf(me)) {
        return faces.map((under) => ({
          label: `Keep it, ${sign(under)} underneath`, say: 'keep', main: true, face: under, touch: [held],
          steps: [['swap', held, sel.id], ['move', [{ id: held, from: lodgeOf(me), up: otherSide(held, under) }], lodgeOf(me)],
            ['move', [{ id: sel.id, from: handOf(me), up: otherSide(sel.id, s.up[sel.id]) }], 'pond'], to('end')],
        }));
      }
      return stage === 'keep' ? [] : faces.map((up) => ({
        label: `Discard it, ${sign(up)} on top`, say: 'discard', main: true, face: up,
        steps: [['move', [{ id: held, from: handOf(me), up }], 'pond'], to(POWER[up] || 'end')],
      }));
    }
    const theirs = sel && sel.area.startsWith('lodge:') && sel.area !== lodgeOf(me); const own = sel && sel.area === lodgeOf(me);
    const skip = { label: 'Don’t use the power', say: 'skip', steps: [to('end')] };
    if (stage === 'eye') return [own && { label: 'Look under this card', say: 'peek', main: true, peek: [sel.id], touch: [sel.id], steps: [to('end')] }, skip].filter(Boolean);
    if (stage === 'mask') return [...(theirs ? mine.map((id, i) => ({ label: `My ${NTH[i] || 'last'}`, say: 'swap', main: true, touch: [id, sel.id], steps: [['swap', id, sel.id], to('end')] })) : []), skip];
    if (stage === 'star') return [(own || theirs) && { label: 'Turn this card over', say: 'turncard', main: true, touch: [sel.id], steps: [['flip', [sel.id]], to('end')] }, skip].filter(Boolean);
    if (stage === 'end') {
      return [
        { label: 'End my turn', say: 'end', main: true, steps: [['turn', (me + 1) % s.n], to('take')] },
        { label: 'Knock', say: 'knock', steps: [['flag', 'knock', me]] },
      ];
    }
    return [];
  },
  count(s) { // the cards have been turned over, so what was underneath is now what shows
    const values = seats(s.n).map((p) => sum(s.at[lodgeOf(p)].map((id) => s.up[id])));
    return { values, lines: [], note: 'Lowest is best.', extra: { knocks: seats(s.n).map((p) => (s.flags.knock === p ? 1 : 0)) } };
  },
  facts(r, who) {
    const out = []; const did = (say) => r.steps.filter((x) => x.say === say); const total = (p) => r.result.values[p];
    const turns = seats(r.n).map((p) => r.steps.filter((x) => x.p === p && (x.say === 'take' || x.say === 'pond')).length);
    out.push(`Turns taken: ${seats(r.n).map((p) => `${who(p)}: ${turns[p]}`).join(', ')}.`);
    const knock = r.end.flags.knock;
    if (knock !== undefined) {
      const at = r.steps.findIndex((x) => x.say === 'knock'); const before = r.steps.slice(0, at).filter((x) => x.p === knock && (x.say === 'take' || x.say === 'pond')).length;
      out.push(`${who(knock)} knocked after ${many(before, 'turn')}${r.result ? (total(knock) === Math.min(...r.result.values) ? ' and had the lowest total.' : ', but didn’t have the lowest total.') : '.'}`);
    } else if (r.result) out.push('Nobody knocked. The draw pile ran out.');
    out.push(`Took from the draw pile ${times(did('take').length)}, from the pond ${times(did('pond').length)}. Kept ${many(did('keep').length, 'card')}, discarded ${did('discard').length}.`);
    out.push(`Powers: looked ${times(did('peek').length)}, swapped ${times(did('swap').length)}, turned a card over ${times(did('turncard').length)}, not used ${times(did('skip').length)}.`);
    for (const x of did('turncard')) { // what is underneath scores, so turning a card swaps one number for the other
      const id = x.m.steps[0][1][0]; const p = Number(whose(x.before, id)); const change = x.before.up[id] - x.after.up[id];
      out.push(`${who(x.p)} turned over ${p === x.p ? 'their own card' : who(p) + '’s card'}: ${change > 0 ? '+' : '−'}${Math.abs(change)} points for ${who(p)}.`);
    }
    return out;
  },
  ask: [
    { id: 'star', q: 'When somebody turned one of your cards over, it felt…', pick: ['Fair', 'A shock, but fun', 'Unfair', 'It didn’t happen'] },
    { id: 'memory', q: 'Remembering your cards was…', pick: ['Fun', 'Fine', 'A chore'] },
    { id: 'under', q: 'Did you work out what was under another player’s card?', pick: ['Yes', 'I tried', 'No'] },
    { id: 'length', q: 'A round was…', pick: ['Too short', 'About right', 'Too long'] },
  ],
  next: (s) => (s.pad.length < (s.n === 3 ? 3 : 4) ? { first: (s.first + 1) % s.n, round: s.round + 1, label: 'Deal round ' + (s.round + 1) } : null),
  final(pad, first, n) {
    const t = totals(pad, n); const left = best(t, Math.min);
    if (left.length === 1) return { winners: left, text: 'Lowest total wins.' };
    const knocks = seats(n).map((p) => sum(pad.map((r) => r.extra.knocks[p])));
    const few = Math.min(...left.map((p) => knocks[p])); const calm = left.filter((p) => knocks[p] === few);
    return { winners: calm, text: calm.length === 1 ? 'Level on points, so whoever knocked fewer times wins.' : 'Level on points and knocks. Share the victory.' };
  },
};

export const GAMES = { 'silk-cut': silkCut, deadlock, blight, lodge };
