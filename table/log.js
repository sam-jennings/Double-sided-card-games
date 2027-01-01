// THE PLAYTEST LOG — what happened in a match, worked out from the room's own list of moves. Pure: no page,
// no network. Nothing extra is stored except when each move was made, the tools players used and their answers.
//
// While a round is being played the log leaves it out altogether: how often somebody uses Gather, or how long
// they think, would give something away.
import { replay, takenBack, botName } from './core.js';
import { GAMES, totals } from './games.js';

/** Questions every game gets. `again` comes first because the answer is only honest straight away. */
const FIRST = [{ id: 'again', q: 'Again, right now?', pick: ['Yes', 'Maybe', 'No'] }];
const LAST = [
  { id: 'learn', q: 'How did you learn this game?', pick: ['From the rules, on my own', 'Somebody explained it', 'I already knew it', 'I made it'] },
  { id: 'unclear', q: 'Was any rule unclear? Which one?' },
  { id: 'other', q: 'Anything else? What was best, or what annoyed you?' },
];
export const questions = (game) => [...FIRST, ...(GAMES[game].ask || []), ...LAST];
export const TEXT_MAX = 600;

const BREAK = 10 * 60 * 1000; // a longer gap than this is a break, not thinking
const LEFT = 3 * 60 * 60 * 1000; // nobody has moved for this long: they have gone
const TOOLS = { gather: 'Gather', turn: 'Turned hand cards', sort: 'Sort', rules: 'Opened the rules', walk: 'Opened the pictures', drop: 'Lost connection' };
const HAND_FIXES = ['fixflip', 'fixspin', 'fixmove', 'fixturn'];
const median = (list) => { const s = list.slice().sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };

/**
 * Every match in a room, oldest first. `now` decides whether an unfinished match is still going on.
 * state: 'finished' · 'stopped' (they said so) · 'left' (a new match was dealt, or nobody came back) · 'playing'
 */
export function matches(moves, now = Date.now()) {
  const out = []; const seen = new Map(); let match = null; let round = null;
  const room = replay(moves, (x) => seen.set(x.n, x));
  const undone = new Map(moves.flatMap((m, n) => (m.t === 'undo' ? takenBack(m).map((k) => [k, n]) : [])));
  let last = null; // when the move before was made
  moves.forEach((m, n) => {
    const x = seen.get(n);
    if (m.t === 'start') {
      if (!x) return;
      if (!m.cont || !match) { match = { start: n, game: m.game, n: m.n, at: m.at || null, bots: x.after.bots, rounds: [], answers: [], stopped: false }; out.push(match); }
      round = { first: x.after.first, n: m.n, start: x.after, end: x.after, steps: [], events: [], result: null };
      match.rounds.push(round); match.stopped = false; last = m.at || null;
      return;
    }
    if (m.t === 'answer') {
      const about = out.find((k) => k.start === m.match);
      if (about && Array.isArray(m.a)) about.answers = [...about.answers.filter((k) => k.id !== m.id), { id: m.id, p: m.p, a: m.a }];
      if (about && about === match && round) round.events.push({ n, p: m.p, t: m.t, gap: null, took: null, used: m.used });
      return;
    }
    if (!round || m.p === undefined) return;
    // `at` comes from each player's own clock. Over a whole round the differences between clocks cancel out, but for one
    // move they don't, so thinking time uses `took`, measured on the mover's own screen.
    const gap = m.at && last ? m.at - last : null; if (m.at) last = m.at; const took = m.took ?? (gap === null ? null : Math.max(0, gap));
    // Whose move it was before this one, so that a wait on somebody else is not counted as thinking
    const st = x && x.before ? GAMES[round.end.game].status(x.before) : null; const turn = st && !st.rote ? st.p : null;
    round.events.push({ n, p: m.p, t: m.t, say: m.say, gap, took, thinking: turn === m.p, used: m.used, gathers: m.gathers, undone: undone.has(n), undid: m.t === 'undo' });
    if (m.t === 'stop') match.stopped = true;
    if (x) {
      match.stopped = false;
      if (m.say === 'score') { round.result = x.after.pad.at(-1); round.end = x.after; } else { round.steps.push({ p: m.p, say: m.say, m, before: x.before, after: x.after }); round.end = x.after; }
    }
  });
  const latest = moves.reduce((a, m) => Math.max(a, m.at || 0), 0);
  out.forEach((k, i) => {
    const end = k.rounds.at(-1);
    const done = Boolean(end.result) && !GAMES[k.game].next(end.end);
    const gone = i < out.length - 1 || !latest || now - latest > LEFT;
    k.state = done ? 'finished' : k.stopped ? 'stopped' : gone ? 'left' : 'playing';
    k.hidden = k.state === 'playing' && !end.result; // a round is on: say nothing about it
    if (k.hidden) k.rounds = k.rounds.slice(0, -1);
  });
  return { list: out, seats: room.seats };
}

const minutes = (ms) => (ms < 60000 ? 'under a minute' : Math.round(ms / 60000) + ' min');
const seconds = (ms) => (ms == null ? '–' : ms < 60000 ? Math.round(ms / 1000) + ' s' : (ms / 60000).toFixed(1) + ' min');
const lengthOf = (events) => { const gaps = events.map((e) => e.gap).filter((g) => g != null); return { ms: Math.max(0, gaps.filter((g) => g <= BREAK).reduce((a, b) => a + b, 0)), breaks: gaps.filter((g) => g > BREAK), known: gaps.length > 0 }; };
const oneLine = (text) => String(text ?? '').slice(0, TEXT_MAX).replace(/\s+/g, ' ').trim();
const row = (cells) => '| ' + cells.join(' | ') + ' |';
const grid = (head, rows) => [row(head), row(head.map(() => '---')), ...rows.map(row)];
export const letter = (p) => 'Player ' + 'ABCDEF'[p];

/** One match as Markdown, laid out for the repo's playtest reports. `who(p)` names a seat: letters by default. */
export function report(k, { who: person = letter, alone = false } = {}) {
  const people = k.n - k.bots.length; const who = (p) => botName(k.bots, p) || person(p);
  const g = GAMES[k.game]; const seats = Array.from({ length: k.n }, (_, p) => p); const counted = k.rounds.filter((r) => r.result);
  const events = k.rounds.flatMap((r) => r.events); const whole = lengthOf(events); const names = (list) => list.map(who).join(' and ');
  const cell = (p) => oneLine(who(p)).replace(/[|\\]/g, '\\$&');
  const out = [`# ${g.name} — online playtest`, ''];
  out.push(`- **Date:** ${k.at ? new Date(k.at).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' }) : 'not recorded'}`);
  out.push(`- **Players:** ${k.bots.length ? `${people === 1 ? 'one person' : people + ' people'} and ${k.bots.length} computer player${k.bots.length === 1 ? '' : 's'}, so don’t count this as a playtest with a full table of people` : alone ? `one person playing all ${k.n} seats, so this is not a playtest with people` : k.n}`);
  out.push(`- **Length:** ${whole.known ? minutes(whole.ms) : 'not recorded'}${whole.breaks.length ? `, not counting ${whole.breaks.length === 1 ? 'a break' : whole.breaks.length + ' breaks'} of ${minutes(whole.breaks.reduce((a, b) => a + b, 0))}` : ''}`);
  const scored = `${counted.length} round${counted.length === 1 ? '' : 's'} counted`;
  out.push(`- **Ended:** ${{ finished: `the whole match was played, ${scored}`, stopped: `the players stopped early, ${scored}`, left: `left unfinished, ${scored}`, playing: `still being played, ${scored} so far` }[k.state]}`);
  if (counted.length) {
    const s = counted.at(-1).end; const f = g.final(s.pad, s.first, k.n); const t = totals(s.pad, k.n);
    out.push(f.winners.length === k.n ? `- **Result:** level. ${f.text}` : `- **${k.state === 'finished' ? 'Won by' : 'Ahead'}:** ${names(f.winners)}. ${f.text}`);
    out.push('', '## Scores', '', ...grid(['Round', ...seats.map(cell), 'First player', 'Length'], [
      ...counted.map((r) => { const l = lengthOf(r.events); return [k.rounds.indexOf(r) + 1, ...r.result.values, cell(r.first), !l.known ? '–' : l.ms < 60000 ? '<1 min' : minutes(l.ms)]; }), ['**Total**', ...t, '', '']]));
  }
  if (k.rounds.length) {
    out.push('', '## Round by round');
    k.rounds.forEach((r, i) => out.push('', `**Round ${i + 1}**${r.result ? '' : ' (not finished)'}`, '', ...(g.facts ? g.facts(r, who) : []).map((x) => '- ' + x)));
    const of = (p) => (k.bots.includes(p) ? [] : events.filter((e) => e.p === p)); const think = (p) => of(p).filter((e) => e.thinking && e.took != null && e.took <= BREAK).map((e) => e.took);
    const used = (p, tool) => of(p).reduce((a, e) => a + (tool === 'gather' ? e.gathers || 0 : (e.used && Number(e.used[tool])) || 0), 0);
    const lines = [
      ['Usual time for a move', ...seats.map((p) => seconds(median(think(p))))],
      ['Longest time for a move', ...seats.map((p) => seconds(think(p).length ? Math.max(...think(p)) : null))],
      ['Moves taken back', ...seats.map((p) => of(p).filter((e) => e.undone).length)],
      ['Cards or turns put right by hand', ...seats.map((p) => of(p).filter((e) => HAND_FIXES.includes(e.say)).length)],
      ['On a phone', ...seats.map((p) => (used(p, 'phone') ? 'yes' : ''))],
      ...Object.keys(TOOLS).map((tool) => [TOOLS[tool], ...seats.map((p) => used(p, tool))]),
    ].filter(([label, ...v]) => label.endsWith('a move') || v.some(Boolean));
    out.push('', '## How it went', '', ...grid(['', ...seats.map(cell)], lines));
  }
  if (k.answers.length) {
    const said = (x, id) => { const hit = x.a.find((y) => y && y.id === id); return hit ? hit.v : null; };
    const guests = k.answers.filter((x) => said(x, 'learn') !== 'I made it' && said(x, 'again')); const yes = guests.filter((x) => said(x, 'again') === 'Yes').length;
    out.push('', '## Answers', '', `${k.answers.length} of ${alone ? 1 : people} answered.${guests.length ? ` “Again, right now?”: ${yes} of ${guests.length} said yes, leaving out anyone who made the game.` : ''}`);
    for (const x of k.answers) out.push('', `**${who(x.p)}**`, '', ...x.a.filter((y) => y && y.v).map((y) => `- ${oneLine(y.q)} **${oneLine(y.v)}**`));
  } else if (k.state !== 'playing') out.push('', '## Answers', '', 'Nobody has answered the questions.');
  out.push('', '*Written by the online table. It can’t show how the cards handle: holding them so that nobody sees the far side, shuffling or dealing.*');
  return out.join('\n') + '\n';
}
