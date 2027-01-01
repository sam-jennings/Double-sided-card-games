// THE TABLE — what is where. Pure: no page, no network, no wording.
//
// A room is a list of moves. Every screen replays the same list and gets the same table, so only
// moves travel. The shuffle comes from the seed in the `start` move.
//
// The table moves cards; it does not referee. `apply` accepts anything that is physically possible
// and refuses only the impossible (a card that is no longer there, a card in somebody else's hand).
import { GAMES } from './games.js';

/** Raise this whenever the same moves would give a different table. */
export const VERSION = 1;
export const SIGNS = ['Moon', 'Leaf', 'Wave', 'Flame', 'Eye', 'Mask', 'Key', 'Star', 'Crown'];
export const MAX_SEATS = 6;

/** Every pair of signs is on one card. '1-9' is Moon/Crown; a side is named by its number. */
export const sides = (id) => id.split('-').map(Number);
export const otherSide = (id, side) => { const [a, b] = sides(id); return side === a ? b : a; };
export const fullDeck = () => SIGNS.flatMap((_, i) => SIGNS.slice(i + 1).map((_, j) => `${i + 1}-${i + j + 2}`));

function randomFrom(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
/** Order and sides are both shuffled: [{ id, up }], top card first. */
export function shuffled(seed, deck = fullDeck()) {
  const random = randomFrom(seed);
  const list = deck.slice();
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list.map((id) => ({ id, up: sides(id)[random() < 0.5 ? 0 : 1] }));
}

export const handOf = (p) => 'hand:' + p;
/** Computer players are 'Computer 1', 'Computer 2'… in seat order. Null for a seat a person plays. */
export const botName = (bots, p) => (bots.includes(p) ? 'Computer ' + (bots.indexOf(p) + 1) : null);
export const seatOf = (area) => (area.includes(':') ? Number(area.split(':')[1]) : null);

/** A freshly dealt table. `pad` carries earlier rounds of the same match. */
export function deal(move, pad = []) {
  const game = GAMES[move.game];
  const s = {
    game: move.game, n: move.n, first: move.first, round: move.round || 1,
    up: {}, spin: {}, by: {}, at: { pile: [] }, turn: move.first, flags: {}, pad, scored: false, seed: move.seed, returns: 0, bots: move.bots || [],
  };
  const pile = shuffled(move.seed, game.deck ? game.deck(move.n) : undefined);
  for (const c of pile) { s.up[c.id] = c.up; s.spin[c.id] = 0; }
  s.at.pile = pile.map((c) => c.id);
  for (let p = 0; p < move.n; p++) s.at[handOf(p)] = [];
  for (const a of game.areas(move.n)) s.at[a.id] = [];
  game.deal(s);
  return s;
}
/** Used by setups: deal `count` cards each from the top, one at a time, starting with the first player. */
export function dealHands(s, count) {
  for (let i = 0; i < count; i++) for (let k = 0; k < s.n; k++) s.at[handOf((s.first + k) % s.n)].push(s.at.pile.shift());
}

export const whereIs = (s, id) => Object.keys(s.at).find((a) => s.at[a].includes(id));

/** One step on a copy of the table. Returns false when it can't be done. */
function doStep(s, p, [kind, ...x]) {
  if (kind === 'move') { // [cards: [{ id, up?, spin? }], to]
    const [cards, to] = x;
    if (!s.at[to]) return false;
    for (const c of cards) {
      const from = whereIs(s, c.id);
      if (!from || (c.from && c.from !== from)) return false;
      if (from.startsWith('hand:') && seatOf(from) !== p) return false;
      if (c.up && !sides(c.id).includes(c.up)) return false;
      if (from.startsWith('hand:')) s.by[c.id] = p;
      if (from !== to) { s.at[from] = s.at[from].filter((y) => y !== c.id); s.at[to].push(c.id); }
      if (c.up) s.up[c.id] = c.up;
      if (c.spin != null) s.spin[c.id] = c.spin;
    }
    return true;
  }
  if (kind === 'draw') { // [count, to]
    const [count, to] = x;
    if (!s.at[to] || s.at.pile.length < count) return false;
    s.at[to].push(...s.at.pile.splice(0, count));
    return true;
  }
  if (kind === 'bag') { // [ids] back into the bag, mixed in. The place comes from the seed, so every screen agrees on it
    for (const id of x[0]) {
      const from = whereIs(s, id);
      if (!from || from === 'pile' || (from.startsWith('hand:') && seatOf(from) !== p)) return false;
      const random = randomFrom(s.seed + ++s.returns * 7919);
      s.at[from] = s.at[from].filter((y) => y !== id);
      s.at.pile.splice(Math.floor(random() * (s.at.pile.length + 1)), 0, id);
      s.up[id] = sides(id)[random() < 0.5 ? 0 : 1]; s.spin[id] = 0;
    }
    return true;
  }
  if (kind === 'swap') { // [id, id] the two cards change places exactly, each keeping the side it shows
    const [a, b] = x; const [from, to] = [whereIs(s, a), whereIs(s, b)];
    if (!from || !to || a === b) return false;
    if ([from, to].some((w) => w === 'pile' || (w.startsWith('hand:') && seatOf(w) !== p))) return false;
    const [i, j] = [s.at[from].indexOf(a), s.at[to].indexOf(b)];
    s.at[from][i] = b; s.at[to][j] = a;
    return true;
  }
  if (kind === 'flip') { // [ids]
    for (const id of x[0]) {
      const from = whereIs(s, id);
      if (!from || (from.startsWith('hand:') && seatOf(from) !== p)) return false;
      s.up[id] = otherSide(id, s.up[id]);
    }
    return true;
  }
  if (kind === 'turn') { s.turn = x[0]; return x[0] >= 0 && x[0] < s.n; }
  if (kind === 'flag') { s.flags[x[0]] = x[1]; return true; }
  if (kind === 'add') { s.flags[x[0]] = (s.flags[x[0]] || 0) + x[1]; return true; }
  if (kind === 'score') { // [values, note]
    if (s.scored || x[0].length !== s.n) return false;
    s.pad = [...s.pad, { values: x[0], note: x[1] || '', extra: x[2] || null }]; s.scored = true; return true;
  }
  return false;
}
/** The table after a `do` move, or null if it can't be done. */
export function apply(s, move) {
  if (!s || !(move.p >= 0 && move.p < s.n)) return null;
  const next = structuredClone(s);
  if (!move.steps.every((step) => doStep(next, move.p, step))) return null;
  const game = GAMES[s.game]; if (game.settle) game.settle(next);
  return next;
}

/** The numbers of the moves that an undo takes back. */
export const takenBack = (m) => [m.n, ...(m.also || [])];

/**
 * Replays a room. Moves:
 *   join  { id, name }                     sit down (or change your name)
 *   setup { game, n }                      choose the game, before the first deal
 *   start { v, game, n, first, seed, round, cont, bots? }   deal; `cont` keeps the score pad and the computer
 *                                          players; `bots` lists the seats that computer players have
 *   do    { p, say, steps, gathers?, touch? }   one or more steps that happen together; `gathers` is how
 *                                          often the player used Gather since their last move; `touch`
 *                                          is the cards everybody should see were handled
 *   undo  { p, n, also? }                  take back move number n, and the numbers in `also`: what computer
 *                                          players did since
 *   stop  { p }                            everybody stops here, before the match is over
 *   answer { match, id, p, a }             one player's answers about the match dealt at move `match` (log.js)
 * Any move may also carry `at` (when), `took` (ms since that player saw the move before) and `used` (how often
 * they used a tool since their last move). Only the playtest log reads those.
 *
 * `watch`, if given, is called for every move that changed the table: { n, m, before, after }.
 */
export function replay(moves, watch) {
  const undone = new Set(moves.filter((m) => m.t === 'undo').flatMap(takenBack));
  const room = { seats: [], setup: null, table: null, start: -1, undo: null, touch: [], log: [], undos: 0, gathers: [], stale: false, match: -1, stopped: false };
  moves.forEach((m, n) => {
    if (m.t === 'start' && !m.cont) room.gathers = [];
    if (m.t === 'do' && m.gathers > 0) room.gathers[m.p] = (room.gathers[m.p] || 0) + m.gathers; // counts even if undone
    if (undone.has(n)) return;
    if (m.t === 'join') {
      const seat = room.seats.find((x) => x.id === m.id);
      if (seat) seat.name = m.name;
      else if (room.seats.length < MAX_SEATS) room.seats.push({ id: m.id, name: m.name });
    } else if (m.t === 'setup') { if (!room.table) room.setup = { game: m.game, n: m.n }; }
    else if (m.t === 'start') {
      if (m.v !== VERSION || !GAMES[m.game]) { room.stale = true; return; }
      room.setup = { game: m.game, n: m.n };
      room.table = m.cont && room.table ? deal({ bots: room.table.bots, ...m }, room.table.pad) : deal(m);
      room.start = n; room.undo = null; room.touch = []; room.stopped = false; if (!m.cont || room.match < 0) room.match = n;
      if (watch) watch({ n, m, before: null, after: room.table });
      room.log.push({ n, say: 'deal', game: m.game, round: m.round || 1 });
    } else if (m.t === 'do') {
      const next = apply(room.table, m);
      if (!next) return; // two people moved at once: the later one didn't happen
      if (watch) watch({ n, m, before: room.table, after: next });
      room.stopped = false;
      room.table = next;
      // Undo goes back to the last thing a person did. Otherwise the computer player would just move again
      if (!next.bots.includes(m.p)) room.undo = { n, p: m.p, say: m.say, also: [] }; else if (room.undo) room.undo.also.push(n);
      if (m.touch) room.touch = m.touch;
      room.log.push({ n, p: m.p, say: m.say, count: m.count, game: room.table.game });
    } else if (m.t === 'undo') { room.undos++; room.log.push({ n, p: m.p, say: 'undo' }); }
    else if (m.t === 'stop' && room.table) { room.stopped = true; room.log.push({ n, p: m.p, say: 'stop' }); }
  });
  return room;
}
