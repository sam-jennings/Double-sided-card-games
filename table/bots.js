// COMPUTER PLAYERS — one entry for each game that has them. Pure: no page, no network.
//
// A game plays fair only if its computer players know no more than a person in that seat. So each entry is in
// two halves, and only the first may look at the table:
//
//   sees(s, me)           everything a person in seat `me` could know, and nothing else. The tests change what is
//                         hidden and check that this stays the same
//   choose(view, random)  what to do, from that alone
//   press(s, me, choice)  the button that does it, out of the game's own `actions`, so that a computer player
//                         can do nothing a person couldn't
//
// A computer player acts when the game's `status` names its seat, except when the move is only a button to press
// (`rote`). Those are left to the people, who set the pace: in `games.js`, give them the button when `s.bots`
// includes the seat, with `as` for the seat that makes the move.
//
// The seats they play are in the `start` move (`bots: [1, 2]`). One person's page makes their moves.
import { sides, otherSide, handOf, fullDeck } from './core.js';
import { GAMES } from './games.js';

// ── BLIGHT ──────────────────────────────────────────────────────────────────────────
// The Planner from Blight/blight_sim.py: it imagines deals that fit what it has seen, plays each card it could
// play out to the end with everybody following low, and picks the best on average.
const DECK = fullDeck();
const DEALS = 40;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const has = (id, sign) => sides(id).includes(sign);

const blight = {
  sees(s, me) {
    const seats = Array.from({ length: s.n }, (_, p) => p);
    const voids = seats.map(() => []); // signs somebody has failed to follow: everybody saw it happen
    const noVoid = (p, led, shown) => { if (shown !== led && !voids[p].includes(led)) voids[p].push(led); };
    const piles = seats.map((p) => {
      const ids = s.at['rot:' + p];
      // A pile holds whole tricks in the order they were played, unless a card was moved by hand
      if (ids.length % s.n === 0) ids.forEach((id, i) => { const first = ids[i - (i % s.n)]; noVoid(s.by[id], otherSide(first, s.up[first]), otherSide(id, s.up[id])); });
      return ids.map((id) => ({ id, rot: s.up[id] }));
    });
    const trick = s.at.trick.map((id) => ({ p: s.by[id], shown: s.up[id] })); // never the card itself: its far side is hidden
    for (const c of trick) noVoid(c.p, trick[0].shown, c.shown);
    return { me, n: s.n, hand: s.at[handOf(me)].slice(), held: seats.map((p) => s.at[handOf(p)].length), trick, piles, voids };
  },
  choose(view, random = Math.random) {
    const led = view.trick.length ? view.trick[0].shown : null;
    const follow = led ? view.hand.filter((id) => has(id, led)).map((id) => ({ id, up: led })) : [];
    const options = follow.length ? follow : view.hand.flatMap((id) => sides(id).map((up) => ({ id, up })));
    if (options.length < 2) return options[0] || null;
    const cost = options.map(() => 0);
    for (let i = 0; i < DEALS; i++) {
      const deal = imagine(view, random);
      if (!deal) break; // cards were moved by hand in a way that can't be: go by what there is
      options.forEach((o, k) => { const scores = playOut(view, o, deal); cost[k] += scores[view.me] - (sum(scores) - scores[view.me]) / (view.n - 1); });
    }
    return options[cost.indexOf(Math.min(...cost))];
  },
  press: (s, me, { id, up }) => GAMES.blight.actions(s, me, { id, up, area: handOf(me) })[0],
};

function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
/** One random deal that fits the view: { hidden: the far sides in the trick, hands }, or null. */
export function imagine(view, random) {
  const gone = new Set([...view.hand, ...view.piles.flat().map((c) => c.id)]);
  const pool = DECK.filter((id) => !gone.has(id)); const led = view.trick.length ? view.trick[0].shown : null;
  for (let tries = 0; tries < 80; tries++) {
    const strict = tries < 50; // somebody may have missed that they could follow, so in the end stop relying on it
    const rest = shuffle(pool.slice(), random); const hidden = [];
    for (const { shown } of view.trick) {
      const i = rest.findIndex((id) => has(id, shown) && (shown === led || !strict || !has(id, led)));
      if (i < 0) break;
      hidden.push(otherSide(rest.splice(i, 1)[0], shown));
    }
    if (hidden.length < view.trick.length) continue;
    const hands = view.held.map((_, p) => (p === view.me ? view.hand.slice() : []));
    const room = (p) => (p === view.me ? 0 : view.held[p] - hands[p].length);
    const homes = (id) => view.held.flatMap((_, p) => (p !== view.me && !(strict && view.voids[p].some((v) => has(id, v))) ? [p] : []));
    // The cards that fewest players can hold find a place first
    const placed = rest.map((id) => ({ id, homes: homes(id) })).sort((a, b) => a.homes.length - b.homes.length).every((c) => {
      const open = c.homes.filter((p) => room(p) > 0); if (!open.length) return false;
      let at = random() * sum(open.map(room)); const p = open.find((q) => (at -= room(q)) < 0) ?? open.at(-1);
      hands[p].push(c.id); return true;
    });
    if (placed) return { hidden, hands };
  }
  return null;
}
/** The scores if this card is played and then everybody, this player too, leads and follows low. */
function playOut(view, { id, up }, deal) {
  const { n, me } = view; const hands = deal.hands.map((h) => h.map(sides)); // each [low, high]
  const scores = view.piles.map((pile) => sum(pile.map((c) => c.rot))); const took = view.piles.map((pile) => pile.length > 0);
  hands[me].splice(view.hand.indexOf(id), 1);
  let table = [...view.trick.map((c, i) => ({ ...c, hides: deal.hidden[i] })), { p: me, shown: up, hides: otherSide(id, up) }];
  for (;;) {
    const leader = table[0].p; const led = table[0].shown;
    for (let i = table.length; i < n; i++) {
      const p = (leader + i) % n; const hand = hands[p]; if (!hand.length) continue; // only after cards were moved by hand
      let pick = -1; let low = 10; let worst = 0;
      hand.forEach(([a, b], k) => { const far = a === led ? b : b === led ? a : 0; if (far && far < low) { low = far; pick = k; } if (b > hand[worst][1]) worst = k; });
      const [a, b] = hand.splice(pick < 0 ? worst : pick, 1)[0];
      table.push(pick < 0 ? { p, shown: a, hides: b } : { p, shown: led, hides: low });
    }
    const taker = table.filter((c) => c.shown === led).reduce((a, c) => (c.hides > a.hides ? c : a)).p;
    scores[taker] += sum(table.map((c) => c.hides)); took[taker] = true;
    const hand = hands[taker]; if (!hand.length) break;
    const k = hand.reduce((best, c, i) => (c[0] < hand[best][0] ? i : best), 0); const [a, b] = hand.splice(k, 1)[0];
    table = [{ p: taker, shown: b, hides: a }];
  }
  const all = sum(scores);
  return took.filter(Boolean).length === 1 ? took.map((t) => (t ? 0 : all)) : scores;
}

export const BOTS = { blight };

/** The seat whose computer player should act now, or null. */
export function botTurn(s) {
  if (!s || !s.bots.length || !BOTS[s.game]) return null;
  const now = GAMES[s.game].status(s);
  return !now.rote && s.bots.includes(now.p) ? now.p : null;
}
/** Its move, ready to send, or null if there is nothing it can do. */
export function botMove(s, p, random) {
  const bot = BOTS[s.game]; const choice = bot.choose(bot.sees(s, p), random); const a = choice && bot.press(s, p, choice);
  return a ? { t: 'do', p, say: a.say, steps: a.steps } : null;
}
