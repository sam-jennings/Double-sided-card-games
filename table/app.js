// THE PAGE — draws the table that core.js replays, and turns taps into moves. It decides no rules.
// cardSvg, miniSvg and signSvg come from ../assets/deck.js, loaded before this file.
/* global cardSvg, miniSvg, signSvg, SIGN */
import { VERSION, SIGNS, MAX_SEATS, replay, apply, otherSide, sides, handOf, seatOf, whereIs, botName } from './core.js';
import { GAMES, totals } from './games.js';
import { BOTS, botTurn, botMove } from './bots.js';
import { matches, questions, report, letter, TEXT_MAX } from './log.js';
import { openRoom, practiceRoom, newCode, newId, newSeed, cleanCode, CODE } from './net.js';

const app = document.getElementById('app');
const flashBox = document.getElementById('flash');
const PRACTICE = 'practice';
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('deck-table:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('deck-table:' + k, JSON.stringify(v)); } catch { /* private window */ } },
};
const myId = store.get('id', null) || newId();
store.set('id', myId);

let code = null;        // the room we are in, PRACTICE, or null
let link = null;        // the connection to it
let room = replay([]);
let moves = [];
let loaded = false;
let online = true;
let busy = false;
let error = '';
let playAs = 0;         // practice: whose seat we are looking from
let sel = null;         // the selected card's id
let showing = {};       // which side of each hand card faces us, and picks for cards just taken
let order = [];         // how we have arranged our hand: card ids, left to right
let gather = null;      // the Gather row: null when closed, else { n, ids } for the sign last gathered
let gathers = {};       // how often each seat gathered since its last move; sent along with the next one
let used = {};          // other tools each seat used since its last move: { seat: { rules: 1 } }, for the playtest log
let seenAt = null;      // when the latest move reached this screen, so that a move can say how long it took
let asked = new Set();  // matches whose questions we have already closed
let drafts = {};        // answers not sent yet: { match: { question: answer } }
let packs = {};         // cards set aside in secret: { area: [id] }
let setup = { game: 'silk-cut', n: 2 };
// "Play online" on a game's page opens table/?game=blight, with that game already picked. Invite links leave it out.
const wanted = new URLSearchParams(location.search).get('game'); const picked = Object.hasOwn(GAMES, wanted) ? wanted : null;
if (picked) setup = { game: picked, n: GAMES[picked].players[0] };
if (location.search) history.replaceState(null, '', location.pathname + location.hash);
let solo = true;        // practice: the computer plays the other seats, in games where it can

const practice = () => code === PRACTICE;
const bots = () => (room.table ? room.table.bots : []);
/** Our seat in this game, or -1 when watching (a seventh person, a third in a game for two, or somebody who sat down after a computer player took that seat). */
const seat = () => { const p = practice() ? playAs : room.seats.findIndex((x) => x.id === myId); return room.table && (p >= room.table.n || bots().includes(p)) ? -1 : p; };
const seated = () => practice() || room.seats.some((x) => x.id === myId);
const personIn = (p) => (room.seats[p] ? room.seats[p].name : practice() && bots().length && !p && myName() ? myName() : 'Player ' + (p + 1));
const nameOf = (p) => botName(bots(), p) || personIn(p);
/** One person against the computer on this screen: one seat to look from, and the other hands stay hidden. */
const against = () => practice() && bots().length > 0;
/** The seats computer players would take in a game for `n` with `people` of them real. */
const fill = (n, people) => Array.from({ length: Math.max(0, n - people) }, (_, i) => people + i);
const T = () => room.table;
const G = () => GAMES[T().game];
const signOf = (n) => SIGNS[n - 1];
const cardName = (id, up) => signOf(up);

// ── Small helpers ───────────────────────────────────────────────────────────────────
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'svg') el.innerHTML = v; // only ever our own drawings from deck.js
    else if (k === 'style') for (const [p, x] of Object.entries(v)) el.style.setProperty(p, x);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter((x) => x != null && x !== false && x !== ''));
  return el;
}
const button = (label, onclick, cls = 'btn', props = {}) => h('button', { type: 'button', class: cls, onclick, ...props }, label);
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
const list = (xs) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs.at(-1));

function dialog(title, body, { go, back = 'Close', cls = '', also = [] } = {}) {
  return new Promise((done) => {
    const box = h('dialog', { class: 'box ' + cls, 'aria-label': title },
      h('h2', { tabindex: -1, autofocus: true }, title), body,
      h('div', { class: 'btns' }, go && button(go, () => box.close('go')), button(back, () => box.close(''), 'btn line'), also.map(([label, f]) => button(label, () => { box.close(''); f(); }, 'btn line'))));
    box.addEventListener('close', () => { box.remove(); done(box.returnValue === 'go'); });
    box.addEventListener('click', (e) => { if (e.target === box) box.close(''); });
    document.body.append(box);
    box.showModal();
  });
}

// ── Rooms ───────────────────────────────────────────────────────────────────────────
function enter(next) {
  if (link) link.close();
  clearTimeout(botTimer);
  clearFlash();
  code = next; moves = []; room = replay([]); loaded = false; online = true; error = ''; sel = null; showing = {}; order = []; gather = null; gathers = {}; used = {}; seenAt = null; asked = new Set(); drafts = {}; packs = {}; playAs = 0;
  const wire = { onMoves, onOnline: (yes) => { if (yes !== online) { online = yes; if (!yes) note('drop'); paint(); } } };
  link = next === PRACTICE ? practiceRoom(wire) : next ? openRoom(next, wire) : null;
  const hash = next === PRACTICE ? '#practice' : next ? '#' + next : '';
  if (location.hash !== hash) history.pushState(null, '', hash || location.pathname);
  paint();
}
function onMoves(next) {
  const before = room; const had = moves.length; const live = loaded;
  moves = next; room = replay(moves); loaded = true; if (live && next.length > had) seenAt = Date.now();
  if (room.match !== before.match) { used = {}; if (room.table) remember(); }
  if (over(before) && !over()) asked.delete(room.match); // they carried on, so ask again at the real end
  if (room.start !== before.start) { clearFlash(); showing = {}; order = []; gather = null; packs = {}; sel = null; }
  if (live && next.length > had) next.slice(had).forEach((m, i) => watchCards(m, had + i));
  const t = room.table;
  if (t) {
    if (sel && !whereIs(t, sel)) sel = null;
    if (against()) playAs = 0;
    else if (practice() && live) { const st = GAMES[t.game].status(t); const p = st.p ?? (st.all && st.all.length && !st.all.includes(playAs) ? st.all[0] : null); if (p !== null && p !== playAs) { playAs = p; sel = null; gather = null; packs = {}; } }
    for (const a of Object.keys(packs)) packs[a] = packs[a].filter((id) => seat() >= 0 && t.at[handOf(seat())].includes(id));
  }
  paint(); drive();
  // The match has just ended on somebody else's screen: bring up the result here too, and the questions with it
  if (live && next.length > had && over() && !over(before) && !practice() && seat() >= 0 && next.at(-1).p !== seat() && !document.querySelector('dialog')) { if (room.stopped) ask(); else scores(); }
}
async function send(move, still) {
  if (busy) return false;
  busy = true; error = '';
  move.at = Date.now(); if (seenAt) move.took = move.at - seenAt;
  const was = ['do', 'stop', 'answer'].includes(move.t) && used[move.p]; let ok = false;
  if (was) { move.used = was; delete used[move.p]; }
  try { ok = await link.push(move, still); } catch { error = 'That didn’t go through. Check your connection and try again.'; }
  if (was && !ok) used[move.p] = was; // it goes with the next move instead
  busy = false; paint(); return ok;
}
// ── Computer players ────────────────────────────────────────────────────────────────
// One person's page makes their moves: the first person's. If that page is asleep or gone, the next one steps in.
const BOT_PAUSE = 1000; const STEP_IN = 4000;
let botTimer = null;
function drive(wait) {
  clearTimeout(botTimer);
  const p = botTurn(room.table); const me = seat();
  if (p === null || me < 0 || (room.stopped && wait === undefined)) return;
  const rank = Array.from({ length: me }, (_, q) => q).filter((q) => !bots().includes(q)).length;
  const on = link; const had = moves.length;
  botTimer = setTimeout(async () => {
    const move = botMove(T(), p); if (!move) return;
    move.at = Date.now();
    try { await on.push(move, () => link === on && moves.length === had); } catch { if (link === on && moves.length === had) drive(STEP_IN); } // no connection: try again
  }, wait ?? BOT_PAUSE + rank * STEP_IN);
}
/** Make a table move, unless it stopped being possible while we were catching up. */
async function act(a) {
  const me = seat(); const p = a.as ?? me; const start = room.start; const { flags } = T(); const was = JSON.stringify([T().turn, flags]);
  const move = { t: 'do', p, say: a.say, steps: a.steps };
  if (a.count) move.count = a.count;
  if (a.touch) move.touch = a.touch;
  const gathered = gathers[p] || 0; if (gathered) move.gathers = gathered;
  if (innerWidth < 640) (used[me] ??= {}).phone = 1;
  const same = () => room.start === start && apply(T(), move) && (Array.isArray(a.any) ? a.any.every((f) => T().flags[f] === flags[f]) : a.any || JSON.stringify([T().turn, T().flags]) === was);
  const ok = await send(move, same);
  if (ok) { sel = null; if (gathered) gathers[p] -= gathered; for (const s of a.steps) if (s[0] === 'move') for (const c of s[1]) delete showing[c.id]; if (a.packs) packs = {}; paint(); if (a.peek) peek(p, a.peek); }
}
/** What this player alone gets to see. It shows once the move is made, so everybody knows they looked. */
function peek(p, ids) {
  const s = T();
  dialog(practice() ? `Only ${nameOf(p)} sees this` : 'Only you see this', h('div', { class: 'peek' }, ids.map((id) => {
    const under = signOf(otherSide(id, s.up[id]));
    return h('figure', {}, h('span', { class: 'tc', role: 'img', 'aria-label': under, svg: cardSvg(under) }), h('figcaption', {}, h('b', {}, under), ` is under card ${s.at[whereIs(s, id)].indexOf(id) + 1}, which shows ${signOf(s.up[id])}.`));
  })), { back: ids.length > 1 ? 'Put them back' : 'Put it back' });
}
/** Note that this player used something the playtest log counts. It travels with their next move. */
const note = (tool) => { const p = room.table ? seat() : -1; if (p >= 0) (used[p] ??= {})[tool] = (used[p][tool] || 0) + 1; };
async function undo() {
  const u = room.undo; if (!u) return;
  const mine = u.p === seat() || practice();
  if (!mine && !(await dialog('Undo ' + nameOf(u.p) + '’s move?', h('p', {}, 'Check with them first. Everyone will see that you undid it.'), { go: 'Undo it', back: 'Leave it' }))) return;
  const move = { t: 'undo', n: u.n, p: seat() };
  // A computer player may move while this is on its way, so what goes back with it is settled at the last moment
  send(move, () => { if (!room.undo || room.undo.n !== u.n) return false; if (room.undo.also.length) move.also = room.undo.also; return true; });
}
const startMove = (game, n, first, computers) => ({ t: 'start', v: VERSION, game, n, first, seed: newSeed(), round: 1, ...(computers.length ? { bots: computers } : {}) });
/** Somebody may sit down while this is being dealt: they get the seat, not a computer player. */
const letIn = (move) => { if (move.bots && !practice()) move.bots = move.bots.filter((p) => p >= room.seats.length); return true; };
const startGame = (game, n, first, computers) => { const move = startMove(game, n, first, computers); return send(move, () => letIn(move)); };
function nextRound() {
  const s = T(); const nx = G().next(s); const at = room.start;
  send({ t: 'start', v: VERSION, game: s.game, n: s.n, first: nx.first, round: nx.round, cont: true, seed: newSeed() }, () => room.start === at);
}

// ── Cards other people are seen taking ──────────────────────────────────────────────
// The rules say everybody sees the top side of a card as it is taken, so each one is shown for a moment.
let queue = []; let timer = null;
function watchCards(m, n) {
  if (practice() || !room.table) return;
  const me = seat(); const show = (p, cards) => { if (p !== me && cards.length) { queue.push(...cards.map((c, i) => ({ ...c, p, i: i + 1, of: cards.length }))); if (!timer) tick(); } };
  if (m.t === 'start' && GAMES[m.game] && GAMES[m.game].showDeal) {
    const t = replay(moves.slice(0, n + 1)).table;
    for (let p = 0; p < t.n; p++) show(p, t.at[handOf(p)].map((id) => ({ up: t.up[id] })));
  }
  if (m.t === 'do') {
    const t = replay(moves.slice(0, n)).table; if (!t || !apply(t, m)) return;
    if (GAMES[t.game].bag) return; // drawn unseen
    for (const s of m.steps) if (s[0] === 'draw') show(m.p, t.at.pile.slice(0, s[1]).map((id) => ({ up: t.up[id] })));
  }
}
function tick() {
  const c = queue.shift();
  if (!c) { clearFlash(); return; }
  flashBox.hidden = false;
  flashBox.replaceChildren(h('div', { class: 'flash-card', svg: cardSvg(signOf(c.up)) }), h('p', {}, h('b', {}, nameOf(c.p)), ` takes a card showing ${signOf(c.up)}. `, c.of > 1 && h('span', {}, `${c.i} of ${c.of}`)), button('Skip', clearFlash, 'chip'));
  timer = setTimeout(tick, 1300);
}
function clearFlash() { clearTimeout(timer); timer = null; queue = []; flashBox.hidden = true; flashBox.replaceChildren(); }

// ── Lobby ───────────────────────────────────────────────────────────────────────────
const shell = (...kids) => [h('header', { class: 'topbar' }, h('div', { class: 'wide' }, h('a', { class: 'brand', href: '../index.html' }, h('span', { class: 'brand-cards', 'aria-hidden': 'true', svg: miniSvg('Star') + miniSvg('Crown') }), 'The Deck'), h('nav', { class: 'nav' }, h('a', { href: '../games.html' }, 'All games')))), h('main', { class: 'lobby' }, kids)];

function nameField() {
  return h('label', { class: 'field' }, 'Your name', h('input', { id: 'name', value: store.get('name', ''), maxlength: 16, autocomplete: 'nickname', oninput: (e) => store.set('name', e.target.value) }));
}
const myName = () => (store.get('name', '') || '').trim().slice(0, 16);
function needName() {
  if (myName()) return true;
  error = 'Add your name first, so the others know who you are.'; paint(); document.getElementById('name')?.focus(); return false;
}
function drawHome() {
  const recent = store.get('tables', []).filter((x) => GAMES[x.game]);
  return shell(
    h('h1', {}, picked ? `Play ${GAMES[picked].name} online` : 'Play online'),
    h('p', { class: 'lead' }, 'A shared table for the deck. Everyone opens it on their own phone or computer, and you talk on a call while you play. The table moves the cards and keeps hands hidden. You follow the rules yourselves.'),
    error && h('p', { class: 'error', role: 'alert' }, error),
    h('div', { class: 'panes' },
      h('section', {}, h('h2', {}, 'Start a table'), nameField(),
        button('Start a table', async () => { if (!needName()) return; enter(newCode()); if (await send({ t: 'join', id: myId, name: myName() }) && picked) await send({ t: 'setup', ...setup }); })),
      h('section', {}, h('h2', {}, 'Join a table'),
        h('form', { onsubmit: (e) => { e.preventDefault(); const c = cleanCode(e.target.elements.code.value); if (c.length === CODE) enter(c); else { error = `A code is ${CODE} letters.`; paint(); } } },
          h('label', { class: 'field' }, 'Code', h('input', { id: 'code', name: 'code', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', class: 'code' })),
          h('button', { class: 'btn line' }, 'Join'))),
      h('section', {}, h('h2', {}, 'Try it alone'), h('p', {}, `Play every seat yourself on this screen, to learn a game or test an idea. In ${list(Object.keys(BOTS).map((id) => GAMES[id].name))} the computer can play the others.`), button('Try it alone', () => enter(PRACTICE), 'btn line'))),
    recent.length > 0 && h('section', { class: 'recent' }, h('h2', {}, 'Your recent tables'), h('p', { class: 'hint' }, 'Open one to carry on, or to find its playtest log in the menu.'),
      h('div', { class: 'starters' }, recent.map((x) => button([h('b', {}, GAMES[x.game].name), h('span', {}, `${new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${x.code}`)], () => enter(x.code), 'pick')))));
}
function gamePicker(locked) {
  const g = GAMES[setup.game];
  return [
    h('fieldset', { class: 'picks' }, h('legend', {}, 'Which game?'), Object.entries(GAMES).map(([id, x]) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(id === setup.game), 'data-key': 'g' + id, onclick: () => choose(id, x.players.includes(setup.n) ? setup.n : x.players[0]) }, h('b', {}, x.name), h('span', {}, x.blurb)))),
    g.players.length > 1 ? h('fieldset', { class: 'counts' }, h('legend', {}, 'How many players?'), g.players.map((n) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(n === setup.n), 'data-key': 'n' + n, onclick: () => choose(setup.game, n) }, n))) : null,
  ];
}
/** Practice only: who plays the other seats? */
const soloPicker = (redraw) => h('fieldset', { class: 'counts' }, h('legend', {}, 'Who plays the other seats?'), [[true, 'The computer'], [false, 'I play every seat']].map(([v, label]) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(solo === v), 'data-key': 's' + v, onclick: () => { solo = v; redraw(); } }, label)));
function choose(game, n) { setup = { game, n }; if (practice()) paint(); else send({ t: 'setup', game, n }); }

function drawRoom() {
  if (!loaded) return shell(h('h1', {}, 'Opening the table…'), h('p', { class: 'lead', role: 'status' }, online ? 'One moment.' : 'No connection yet. Still trying.'), button('Back', () => enter(null), 'btn line'));
  if (room.stale) return shell(h('h1', {}, 'This page is out of date'), h('p', { class: 'lead' }, 'Reload it to join this table.'), button('Reload', () => location.reload()));
  if (practice()) {
    return shell(h('h1', {}, 'Try it alone'), h('p', { class: 'lead' }, BOTS[setup.game] && solo ? 'You against the computer. It sees only what a player in its seat would see.' : 'You play every seat. The table turns to whoever is next, and you can switch at the top.'), gamePicker(), BOTS[setup.game] && soloPicker(() => paint()),
      h('div', { class: 'btns' }, button('Deal', () => startGame(setup.game, setup.n, 0, BOTS[setup.game] && solo ? fill(setup.n, 1) : [])), button('Back', () => enter(null), 'btn line')));
  }
  if (room.setup) setup = { ...room.setup };
  const mine = room.seats.some((x) => x.id === myId); const g = GAMES[setup.game]; const short = setup.n - room.seats.length;
  const computers = BOTS[setup.game] ? fill(setup.n, room.seats.length) : []; const withThem = computers.length ? ' with ' + plural(computers.length, 'computer player') : '';
  const address = location.href;
  const copied = h('span', { role: 'status', class: 'hint' });
  return shell(
    h('p', { class: 'hint' }, 'Table code'), h('h1', { class: 'bigcode' }, code),
    h('div', { class: 'btns' }, button('Copy the link', async () => { try { await navigator.clipboard.writeText(address); copied.textContent = 'Copied. Send it to the others.'; } catch { copied.textContent = address; } }, 'btn line'), copied),
    error && h('p', { class: 'error', role: 'alert' }, error),
    h('h2', {}, 'At the table'),
    h('ol', { class: 'seats' }, room.seats.map((x) => h('li', {}, x.name + (x.id === myId ? ' (you)' : '')))),
    !mine && room.seats.length < MAX_SEATS && h('div', { class: 'join' }, nameField(), button('Sit down', () => { if (needName()) send({ t: 'join', id: myId, name: myName() }); })),
    mine && gamePicker(),
    mine && h('div', { class: 'btns' }, button('Deal ' + g.name + withThem, async () => {
      const box = h('div', { class: 'starters' }); let first = 0;
      const draw = () => box.replaceChildren(...Array.from({ length: setup.n }, (_, p) => button(botName(computers, p) || personIn(p), () => { first = p; draw(); }, 'pick', { 'aria-pressed': String(p === first) })));
      draw();
      if (await dialog('Who goes first?', box, { go: 'Deal', back: 'Back' })) startGame(setup.game, setup.n, first, computers);
    }, 'btn', { disabled: short > 0 && !withThem }), h('p', { class: 'hint', role: 'status' }, withThem ? `Or wait for ${plural(short, 'more player')}. The computer sees only what a player in its seat would see.` : short > 0 ? `Waiting for ${plural(short, 'more player')}.` : short < 0 ? `The first ${setup.n} play. The others can watch.` : 'Everyone is here.')));
}

// ── The table ───────────────────────────────────────────────────────────────────────
/** One card. `big` uses the full printed face; small sizes use the simplified one. */
function cardEl(id, up, { on, label, cls = '', spin = 0, key, mark, big } = {}) {
  const drawing = (big ? cardSvg : miniSvg)(signOf(up));
  const props = { class: 'tc ' + cls + (sel === id ? ' sel' : '') + (room.touch.includes(id) ? ' just' : ''), svg: drawing, style: { '--spin': spin + 'deg', ...(mark ? { '--mark': mark } : {}) }, 'data-key': key || id };
  return on ? h('button', { type: 'button', ...props, 'aria-label': label || cardName(id, up), 'aria-pressed': String(sel === id), onclick: on }) : h('span', { ...props, role: 'img', 'aria-label': label || cardName(id, up) });
}
const COLOURS = ['#86D6FE', '#EFAF68', '#ADD4AD', '#CD92A5', '#F7DC58', '#A0A6F5'];
const pick = (id) => { sel = sel === id ? null : id; paint(); };
const turnOver = (ids) => { note('turn'); for (const id of ids) showing[id] = otherSide(id, upOf(id)); paint(); };
/** A card in our hand: the first tap picks it, tapping it again turns it over. */
const pickHand = (id) => { if (sel === id) turnOver([id]); else pick(id); };
/**
 * Gather: every card in the hand with this sign on either side comes to the front, showing it. The same
 * sign again turns just those cards over, and back. Nobody is told while the round is on, because even
 * the moment would give something away; the total is shown once the round has been counted.
 */
function gatherSign(n, hand) {
  if (gather.n === n && gather.ids.length) {
    const showingIt = gather.ids.every((id) => upOf(id) === n);
    for (const id of gather.ids) showing[id] = showingIt ? otherSide(id, n) : n;
  } else {
    const ids = hand.filter((id) => sides(id).includes(n));
    for (const id of ids) showing[id] = n;
    order = [...ids, ...hand.filter((id) => !ids.includes(id))];
    gather = { n, ids }; gathers[seat()] = (gathers[seat()] || 0) + 1;
  }
  paint();
}
/** Cards stay where they are when turned over. New ones join at the right-hand end. */
const place = (id) => { const i = order.indexOf(id); return i < 0 ? order.length : i; };
const upOf = (id) => showing[id] || T().up[id];

function areaEl(a) {
  const s = T(); const ids = s.at[a.id]; const g = G(); const me = seat();
  const packed = packs[a.id] || [];
  const packing = g.packs && me >= 0 && g.packs.some((x) => x.id === a.id) && g.packing(s, me);
  if (a.hideEmpty && !ids.length) return null;
  let body;
  if (a.kind === 'signs') {
    body = SIGNS.map((name, i) => {
      const here = ids.filter((id) => s.up[id] === i + 1);
      return here.length
        ? h('button', { type: 'button', class: 'stack', 'data-key': a.id + i, 'aria-label': `${plural(here.length, 'card')} showing ${name}. Look at both sides.`, onclick: () => showBoth(a, name, here) }, h('span', { svg: miniSvg(name) }), h('b', {}, '×' + here.length))
        : h('span', { class: 'stack none', 'aria-hidden': 'true', svg: signSvg(name, 'currentColor', 'transparent') });
    });
  } else if (a.kind === 'choose') {
    const mine = a.owner === me;
    body = ids.map((id) => h('span', { class: 'pair' }, sides(id).map((side) => {
      const chosen = upOf(id) === side;
      return cardEl(id, side, { key: id + '/' + side, cls: chosen ? 'chosen' : 'under', on: mine ? () => { showing[id] = side; paint(); } : null, label: mine ? `Keep ${signOf(side)} showing${chosen ? ', chosen' : ''}` : signOf(side) });
    })));
  } else if (a.kind === 'grid') {
    const flipView = me === 1; const order = flipView ? ids.slice().reverse() : ids;
    body = order.map((id) => {
      const owner = g.owner(s, id); const at = ids.indexOf(id);
      return h('span', { class: 'cell' }, cardEl(id, s.up[id], { on: () => pick(id), spin: (s.spin[id] + (flipView ? 180 : 0)) % 360, mark: owner === null ? null : COLOURS[owner], cls: owner === null ? '' : 'owned', label: `Row ${Math.floor(at / a.cols) + 1}, column ${(at % a.cols) + 1}: ${signOf(s.up[id])}, ${owner === null ? 'not claimed' : 'claimed by ' + nameOf(owner)}` }));
    });
  } else if (a.kind === 'heap') { // the covered cards are only counted: nobody may go through them
    const id = ids.at(-1);
    body = id ? cardEl(id, s.up[id], { on: () => pick(id), big: true, label: `Top card shows ${signOf(s.up[id])}` }) : h('span', { class: 'gap', 'aria-hidden': 'true' });
  } else if (a.kind === 'slots') {
    body = ids.map((id, i) => {
      const flat = a.sideways && s.spin[id] === 90;
      const card = cardEl(id, s.up[id], { on: () => pick(id), big: a.owner === me, spin: a.sideways ? s.spin[id] : 0, label: `Card ${i + 1}: ${signOf(s.up[id])} on top${flat ? ', sideways' : ''}` });
      const under = a.under === 'owner' && a.owner === me && otherSide(id, s.up[id]); // on nobody else's screen
      return a.sideways || under ? h('span', { class: 'slot' }, a.sideways ? h('span', { class: 'square' }, card) : card, under && h('small', { 'aria-label': `Hiding ${signOf(under)}, ${under}` }, 'hides ', h('span', { svg: signSvg(signOf(under), SIGN[signOf(under)].midnight, '#1A272E') }), h('b', {}, under))) : card;
    });
  } else if (a.kind === 'pairs') { // sorted, so that a card is quick to look up
    body = ids.slice().sort().map((id) => h('button', { type: 'button', class: 'duo' + (sel === id ? ' sel' : '') + (room.touch.includes(id) ? ' just' : ''), 'data-key': id, 'aria-label': sides(id).map(signOf).join(' and '), 'aria-pressed': String(sel === id), onclick: () => pick(id) }, sides(id).map((x) => h('span', { svg: miniSvg(signOf(x)) }))));
  } else {
    body = ids.map((id) => { const tag = g.tag && g.tag(s, id, a.id); return h('span', { class: 'played' }, cardEl(id, s.up[id], { on: () => pick(id), spin: s.spin[id], big: a.kind === 'row', cls: tag && tag.win ? 'wins' : '', label: tag && tag.win ? signOf(s.up[id]) + ', takes the trick' : null }), tag && h('small', {}, nameOf(tag.p), tag.text && h('i', {}, tag.text))); });
    if (packing) body.push(...packed.map((id) => h('span', { class: 'played' }, cardEl(id, upOf(id), { cls: 'draft', big: true, label: `${signOf(upOf(id))}, only you can see this yet. Take it back`, on: () => { packs[a.id] = packed.filter((x) => x !== id); paint(); } }))));
    const gaps = a.size ? a.size - ids.length - (packing ? packed.length : 0) : 0;
    if (gaps > 0) {
      const can = packing && sel && s.at[handOf(me)].includes(sel);
      body.push(...Array.from({ length: gaps }, (_, i) => (can
        ? h('button', { type: 'button', class: 'gap ready', 'data-key': 'gap' + a.id + i, 'aria-label': `Put ${signOf(upOf(sel))} in the ${a.label.toLowerCase()}`, onclick: () => put(a.id, sel) }, 'Put it here')
        : h('span', { class: 'gap', 'aria-hidden': 'true' }))));
    }
  }
  const note = g.areaNote && g.areaNote(s, a.id);
  return h('section', { class: 'area ' + a.kind, 'data-area': a.id, 'aria-label': a.label + (a.owner != null ? ', ' + nameOf(a.owner) : '') }, !(a.kind === 'slots' && !note) && h('h3', {}, a.label, ['strip', 'heap', 'pairs'].includes(a.kind) ? h('span', {}, ' ' + ids.length) : '', note && h('span', {}, ' · ' + note)), h('div', { class: 'cards', style: a.cols ? { '--cols': a.cols } : null }, body));
}
function put(area, id) {
  const size = G().packs.find((x) => x.id === area).size;
  if ((packs[area] || []).length >= size) return;
  packs[area] = [...(packs[area] || []), id]; sel = null; paint();
}
const showBoth = (a, name, ids) => dialog(`${nameOf(a.owner)}: cards showing ${name}`, h('div', { class: 'both' }, ids.map((id) => h('p', {}, h('span', { class: 'tc', svg: miniSvg(name) }), h('span', { class: 'tc under', svg: miniSvg(signOf(otherSide(id, T().up[id]))) }), h('span', {}, 'hiding ' + signOf(otherSide(id, T().up[id])))))));

function mat(p) {
  const s = T(); const g = G(); const me = seat();
  const areas = g.areas(s.n).filter((a) => a.owner === p && !(p === me && a.kind === 'choose')).map(areaEl); // yours sits by your hand
  const held = s.at[handOf(p)].length;
  return h('section', { class: 'mat' + (g.holds ? ' fit' : '') + (s.turn === p ? ' turn' : '') + (p === me ? ' mine' : ''), 'aria-label': nameOf(p) },
    h('h2', {}, h('i', { class: 'dot', style: { background: COLOURS[p] } }), nameOf(p) + (p === me && (!practice() || against()) ? ' (you)' : ''), g.role && g.role(s, p) && h('span', {}, g.role(s, p)), !g.owner && p !== me && (g.holds ? held === 1 && h('span', {}, 'has taken a card') : h('span', {}, plural(held, 'card') + ' in hand'))),
    areas);
}
function pileEl() {
  const s = T(); const n = s.at.pile.length;
  if (!n) return null;
  if (G().bag) return h('section', { class: 'area bag', 'aria-label': 'Bag' }, h('h3', {}, 'Bag'), h('span', { class: 'sack' }, h('b', {}, n), ' cards'));
  return h('section', { class: 'area pile', 'aria-label': 'Draw pile' }, h('h3', {}, 'Draw pile', h('span', {}, ' ' + n)), h('div', { class: 'cards' }, h('span', { class: 'played' }, cardEl(s.at.pile[0], s.up[s.at.pile[0]], { big: true, label: `Top card shows ${signOf(s.up[s.at.pile[0]])}` }))));
}
const statusText = () => { const x = G().status(T()); return x.text.replace(/\{(p|\d)\}/g, (_, k) => (k === 'p' ? (x.p === null ? '' : nameOf(x.p)) : nameOf(Number(k)))); };

function handEl() {
  const s = T(); const me = seat(); const away = Object.values(packs).flat();
  const ids = s.at[handOf(me)].filter((id) => !away.includes(id));
  if (!ids.length) return null;
  if (G().holds && G().dress) { // choosing which side goes on top: tap a side
    const free = G().dress(s, me);
    return h('section', { class: 'hand holds dress', 'aria-label': free ? G().holds : 'Your cards' }, h('h3', {}, free ? G().holds : 'Waiting for the others'),
      h('div', { class: 'cards' }, ids.map((id) => h('span', { class: 'pair' }, sides(id).map((side) => {
        const top = (free ? upOf(id) : s.up[id]) === side;
        return cardEl(id, side, { key: id + '/' + side, big: true, cls: top ? 'chosen' : 'under', on: free ? () => { showing[id] = side; paint(); } : null, label: `${signOf(side)}${top ? ', on top' : ', hidden'}` });
      })))));
  }
  if (G().holds) {
    return h('section', { class: 'hand holds', 'aria-label': G().holds }, h('h3', {}, G().holds),
      ids.map((id) => h('span', { class: 'pair' }, [s.up[id], otherSide(id, s.up[id])].map((side) => cardEl(id, side, { key: id + '/' + side })))));
  }
  const cards = ids.slice().sort((x, y) => place(x) - place(y));
  const chosen = sel && cards.includes(sel);
  if (gather) gather.ids = gather.ids.filter((id) => cards.includes(id));
  const found = gather && gather.n ? (gather.ids.length ? `${gather.ids.length} with ${signOf(gather.n)}. Tap ${signOf(gather.n)} again to turn ${gather.ids.length === 1 ? 'it' : 'them'} over.` : `You have no ${signOf(gather.n)}.`) : 'Pick a sign to bring those cards to the front.';
  return h('section', { class: 'hand', 'aria-label': 'Your hand' },
    h('div', { class: 'tools' }, h('h3', {}, 'Hand', h('span', {}, ' ' + ids.length)),
      button('Turn card', () => turnOver([sel]), 'chip', { disabled: !chosen, 'data-key': 'over' }),
      button('Turn all', () => turnOver(cards), 'chip', { 'data-key': 'overall' }),
      button('Sort', () => { note('sort'); order = s.at[handOf(me)].slice().sort((x, y) => upOf(x) - upOf(y) || otherSide(x, upOf(x)) - otherSide(y, upOf(y))); paint(); }, 'chip', { 'data-key': 'sort' }),
      button('Gather', () => { gather = gather ? null : { n: 0, ids: [] }; paint(); }, 'chip', { 'data-key': 'gather', 'aria-expanded': String(Boolean(gather)) })),
    gather && h('div', { class: 'gather' }, h('p', { class: 'hint', role: 'status' }, found), h('div', { class: 'nine' }, SIGNS.map((name, i) => h('button', { type: 'button', 'aria-label': 'Gather ' + name, 'aria-pressed': String(gather.n === i + 1), 'data-key': 'g' + (i + 1), onclick: () => gatherSign(i + 1, cards) }, h('b', {}, i + 1), h('span', { svg: signSvg(name, SIGN[name].midnight, '#1A272E') }))))),
    h('div', { class: 'cards' }, cards.map((id) => cardEl(id, upOf(id), { cls: gather && gather.ids.includes(id) ? 'gathered' : '', on: () => pickHand(id), label: `${signOf(upOf(id))} side` + (sel === id ? ', picked. Press again to turn it over' : '') }))));
}

function actionsEl() {
  const s = T(); const g = G(); const me = seat(); const out = [];
  if (me < 0) {
    return [h('p', { class: 'hint' }, 'You’re watching. You can see the table, but nobody’s hand.'), !seated() && room.seats.length < MAX_SEATS && button('Join the next game', async () => {
      if (await dialog('Join the next game', nameField(), { go: 'Join', back: 'Back' }) && myName()) send({ t: 'join', id: myId, name: myName() });
    }, 'btn line', { 'data-key': 'late' })];
  }
  const area = sel && whereIs(s, sel);
  const picked = sel ? { id: sel, up: upOf(sel), area } : null;
  const inHand = area === handOf(me);
  const offered = g.actions(s, me, picked);
  for (const [i, a] of offered.entries()) {
    if (a.lead && a.lead !== offered[i - 1]?.lead) out.push(h('p', { class: 'lead' }, a.lead));
    out.push(button(a.sign ? [h('span', { class: 'on-btn', 'aria-hidden': 'true', svg: signSvg(signOf(a.sign), SIGN[signOf(a.sign)].ivory, '#FFFDF7') }), a.label] : a.label, () => {
      const steps = a.choose ? a.steps.map((st) => (st[0] === 'move' && st[1].some((c) => c.from === a.choose) ? ['move', st[1].map((c) => ({ ...c, up: upOf(c.id) })), st[2]] : st)) : a.steps;
      act({ ...a, steps });
    }, 'btn' + (a.face ? ' faced' : '') + (a.small ? ' small' : ''), { disabled: busy || a.off, 'data-key': 'a:' + a.label }));
  }
  if (g.packs && g.packing(s, me)) {
    if (inHand) for (const x of g.packs) if ((packs[x.id] || []).length < x.size) out.push(button('Put in the ' + x.label.toLowerCase(), () => put(x.id, sel), 'btn line', { 'data-key': 'p:' + x.id }));
    if (g.packs.every((x) => (packs[x.id] || []).length === x.size)) {
      out.push(button(g.packDone.label, () => act({ say: g.packDone.say, packs: true, steps: g.packs.map((x) => ['move', packs[x.id].map((id) => ({ id, from: handOf(me), up: upOf(id) })), x.id]) }), 'btn', { disabled: busy, 'data-key': 'offer' }));
    }
  }
  if (room.stopped && botTurn(s) !== null) out.push(button('Keep playing', () => drive(0), 'btn line', { 'data-key': 'on' }));
  if (g.over(s) && !s.scored) out.push(button('Count up', countUp, 'btn', { 'data-key': 'count' }));
  if (s.scored) out.push(button('See the scores', scores, 'btn', { 'data-key': 'scores' }));
  if (over()) out.push(quiet() ? button('How was it?', ask, 'btn', { 'data-key': 'ask' }) : button('Playtest log', showPlaytest, 'btn line', { 'data-key': 'log' }));
  if (picked && !inHand && !offered.some((a) => a.touch)) { // a button for this very card comes first
    const def = g.areas(s.n).find((x) => x.id === area);
    if (def && def.under === 'open' && !out.length) out.push(h('p', { class: 'hint' }, `Underneath: ${signOf(otherSide(sel, s.up[sel]))}`));
    out.push(button('Move or fix', () => fix(sel), 'btn line', { 'data-key': 'fix' }));
  }
  if (!out.length && s.at[handOf(me)].length) return h('p', { class: 'hint' }, g.holds ? (g.dress ? '' : 'Tap the card you want to replace.') : 'Tap a card to pick it. Tap it again to turn it over.');
  return out;
}

/** The way out when something went wrong: any card on the table can be put right by hand. */
function fix(id) {
  const s = T(); const g = G(); const me = seat(); const area = whereIs(s, id); const here = g.areas(s.n).find((a) => a.id === area); const flat = s.spin[id] === 90;
  const places = [...g.areas(s.n), { id: handOf(me), label: 'Your hand' }].filter((a) => a.id !== area);
  let box;
  const go = (steps, say) => { box.closest('dialog').close(''); act({ say, steps, any: true }); };
  box = h('div', { class: 'fixes' },
    button('Turn it over', () => go([['flip', [id]]], 'fixflip'), 'btn line'),
    here && here.sideways && button(flat ? 'Turn it upright' : 'Turn it sideways', () => go([['move', [{ id, from: area, spin: flat ? 0 : 90 }], area]], 'fixspin'), 'btn line'),
    g.owner && button('Turn it sideways', () => go([['move', [{ id, from: area, spin: 90 }], area]], 'fixspin'), 'btn line'),
    !g.owner && places.map((a) => button('Move to ' + (a.owner != null ? nameOf(a.owner) + ': ' : '') + a.label.toLowerCase(), () => go([['move', [{ id, from: area }], a.id]], 'fixmove'), 'btn line')));
  dialog('Put this card right', [h('p', {}, 'For mistakes. Everyone will see that you moved it.'), box]);
}
function passTurn() {
  const s = T(); const box = h('div', { class: 'fixes' });
  for (let p = 0; p < s.n; p++) box.append(button(nameOf(p), () => { box.closest('dialog').close(''); act({ say: 'fixturn', steps: [['turn', p]], any: true }); }, 'btn line'));
  dialog('Whose turn is it?', box);
}

// ── Scores ──────────────────────────────────────────────────────────────────────────
function countUp() {
  const s = T(); const c = G().count(s);
  const rows = c.lines.length ? h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, ''), Array.from({ length: s.n }, (_, p) => h('th', {}, nameOf(p))), h('th', {}, 'Scores'))),
    h('tbody', {}, c.lines.map((l) => h('tr', {}, h('th', {}, l.sign || l.name), l.have.map((x) => h('td', {}, x)), h('td', {}, l.p === null ? 'nobody' : `${nameOf(l.p)} ${l.points}`))))) : null;
  const box = [rows, h('p', { class: 'sums' }, c.values.map((v, p) => h('span', {}, nameOf(p) + ' ', h('b', {}, v)))), c.note && h('p', {}, c.note)];
  dialog('The count', box, { go: 'Write it down', back: 'Back to the table' }).then(async (yes) => { if (yes) { await act({ say: 'score', steps: [['score', c.values, c.note, c.extra]], any: true }); if (T().scored) scores(); } });
}
function scores() {
  const s = T(); const g = G(); const all = Array.from({ length: s.n }, (_, p) => p);
  if (!s.pad.length) { dialog('Scores', h('p', {}, 'Nothing written down yet. The table offers to count when the cards run out.')); return; }
  const nx = s.scored ? g.next(s) : null; const f = g.final(s.pad, s.first, s.n);
  const table = h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, ''), all.map((p) => h('th', {}, nameOf(p))))),
    h('tbody', {}, s.pad.map((r, i) => h('tr', {}, h('th', {}, 'Round ' + (i + 1)), r.values.map((v) => h('td', {}, v)))), h('tr', { class: 'total' }, h('th', {}, 'Total'), totals(s.pad, s.n).map((v) => h('td', {}, v)))));
  const who = f.winners.length === s.n ? 'Nobody is ahead' : list(f.winners.map(nameOf));
  const result = h('p', {}, h('b', {}, !s.scored || nx ? `If you stop here: ${who}. ` : f.winners.length === s.n ? 'A tie. ' : `${who} ${f.winners.length > 1 ? 'share the win' : 'wins'}. `), f.text);
  const tools = s.scored && room.gathers.some(Boolean) && h('p', { class: 'hint' }, 'Gather was used: ' + all.filter((p) => !s.bots.includes(p)).map((p) => `${nameOf(p)} ${room.gathers[p] || 0}`).join(', ') + '. It makes checking a hand quicker than it is with real cards, so bear that in mind when judging the game.');
  const first = over() && quiet(); // ask before anything else: “Again, right now?” is only honest straight away
  const also = seat() < 0 ? [] : nx && !over() ? [['Stop here', stop]] : [['Playtest log', showPlaytest]];
  dialog('Scores', [table, result, tools], { go: s.scored && seat() >= 0 ? (first ? 'How was it?' : nx ? nx.label : 'Play a new game') : null, back: 'Back to the table', also }).then((yes) => { if (!yes) return; if (first) ask(); else if (nx) nextRound(); else newGame(); });
}
async function newGame() {
  const s = T();
  let game = s.game; let first = s.first; let at = room.start; let n = s.n;
  const people = (id) => (practice() ? (BOTS[id] && solo ? 1 : MAX_SEATS) : room.seats.length); const can = (id) => (BOTS[id] ? MAX_SEATS : people(id));
  const computers = () => (BOTS[game] ? fill(n, people(game)) : []);
  const box = h('div');
  const draw = () => box.replaceChildren(
    h('div', { class: 'starters' }, Object.entries(GAMES).filter(([id, g]) => g.players.some((x) => x <= can(id))).map(([id, g]) => button(g.name, () => { game = id; if (!g.players.includes(n)) n = g.players[0]; first = Math.min(first, n - 1); draw(); }, 'pick', { 'aria-pressed': String(id === game) }))),
    GAMES[game].players.length > 1 ? h('div', {}, h('p', {}, 'Players'), h('div', { class: 'starters' }, GAMES[game].players.filter((x) => x <= can(game)).map((x) => button(x, () => { n = x; first = Math.min(first, n - 1); draw(); }, 'pick', { 'aria-pressed': String(x === n) })))) : '',
    practice() && BOTS[game] ? soloPicker(draw) : '', !practice() && computers().length ? h('p', { class: 'hint' }, `${plural(computers().length, 'computer player')} will fill the empty ${computers().length === 1 ? 'seat' : 'seats'}.`) : '',
    h('p', {}, 'Who goes first?'), h('div', { class: 'starters' }, Array.from({ length: n }, (_, p) => button(botName(computers(), p) || personIn(p), () => { first = p; draw(); }, 'pick', { 'aria-pressed': String(p === first) }))),
    h('p', { class: 'hint' }, 'This clears the table and the scores for everyone. The playtest log keeps them.'));
  draw();
  if (await dialog('New game', box, { go: 'Deal', back: 'Back' })) { const move = startMove(game, n, first, computers()); send(move, () => room.start === at && letIn(move)); }
}

// ── The playtest log ────────────────────────────────────────────────────────────────
/** The match has ended: the last round is counted, or somebody said they are stopping. */
const over = (r = room) => Boolean(r.table && (r.stopped || (r.table.scored && !GAMES[r.table.game].next(r.table))));
const answered = (match) => { const end = moves.findLastIndex((m) => m.t === 'stop' || m.say === 'score'); return moves.some((m, n) => n > end && m.t === 'answer' && m.match === match && m.id === myId); };
/** Is this player still to be asked about the match on the table? */
const quiet = () => seat() >= 0 && !asked.has(room.match) && !answered(room.match);

async function stop() {
  if (!(await dialog('Stop the game here?', h('p', {}, 'Everybody is asked how it was, and the playtest log shows the game as stopped early, along with the round you are in. You can still carry on afterwards.'), { go: 'Stop here', back: 'Keep playing' }))) return;
  if (await send({ t: 'stop', p: seat() }, () => !over())) ask();
}
async function ask() {
  const match = room.match; const game = T().game; const mine = drafts[match] ??= {};
  const body = [h('p', { class: 'hint' }, practice() ? 'Leave out anything you like.' : 'Leave out anything you like. The others can read your answers in the playtest log once they have sent or skipped their own.'),
    questions(game).map(({ id, q, pick: choices }) => {
      if (!choices) return h('label', { class: 'field' }, q, h('textarea', { rows: 2, maxlength: TEXT_MAX, 'data-q': id, oninput: (e) => { mine[id] = e.target.value; } }, mine[id] || ''));
      const set = h('div', { class: 'starters' });
      const draw = () => set.replaceChildren(...choices.map((c) => button(c, () => { mine[id] = mine[id] === c ? '' : c; const i = choices.indexOf(c); draw(); set.children[i].focus(); }, 'pick', { 'aria-pressed': String(mine[id] === c) })));
      draw(); return h('fieldset', { class: 'question', 'data-q': id }, h('legend', {}, q), set);
    })];
  const yes = await dialog('How was it?', body, { go: 'Send my answers', back: 'Skip' });
  asked.add(match);
  const a = questions(game).filter(({ id }) => (mine[id] || '').trim()).map(({ id, q }) => ({ id, q, v: mine[id].trim() }));
  if (yes && a.length && !(await send({ t: 'answer', match, id: myId, p: seat(), a }, () => true))) asked.delete(match);
  paint();
  if (room.match === match && T().scored && !room.stopped) scores(); else if (yes) showPlaytest();
}
/** The report's Markdown as a page. Everything goes in as text, never as HTML. */
function drawReport(text) {
  const bold = (t) => t.split('**').map((x, i) => (i % 2 ? h('b', {}, x) : x));
  const out = []; let rows = null; let points = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('| ')) {
      const cells = line.slice(2, -2).split(/ \| /).map((c) => c.replace(/\\(.)/g, '$1'));
      if (cells.every((c) => c === '---')) continue;
      if (!rows) { rows = h('tbody'); out.push(h('div', { class: 'wideish' }, h('table', {}, h('thead', {}, h('tr', {}, cells.map((c) => h('th', {}, c)))), rows))); } else rows.append(h('tr', {}, cells.map((c, i) => h(i ? 'td' : 'th', {}, bold(c)))));
      continue;
    }
    rows = null;
    if (line.startsWith('- ')) { if (!points) out.push(points = h('ul')); points.append(h('li', {}, bold(line.slice(2)))); continue; }
    points = null;
    if (line.startsWith('## ')) out.push(h('h3', {}, line.slice(3))); else if (line && !line.startsWith('# ')) out.push(h('p', {}, bold(line.replace(/^\*(?!\*)(.*)\*$/, '$1'))));
  }
  return out;
}
function showPlaytest() {
  const { list } = matches(moves); const alone = practice();
  let at = list.length - 1; const box = h('div', { class: 'report' });
  const draw = () => {
    const k = list[at];
    const wait = k.start === room.match && over() && quiet() && k.answers.length;
    const shown = wait ? { ...k, answers: [] } : k;
    const text = report(shown, { alone }); const told = h('span', { role: 'status', class: 'hint' });
    const file = `${GAMES[k.game].name.replace(/ /g, '_')}_online_${new Date(k.at || Date.now()).toISOString().slice(0, 10)}.md`;
    box.replaceChildren(...[
      list.length > 1 && h('label', { class: 'field' }, 'Match', h('select', { onchange: (e) => { at = Number(e.target.value); draw(); } }, list.map((x, i) => h('option', { value: i, selected: i === at }, `${i + 1}. ${GAMES[x.game].name}, ${x.n} players`)))),
      k.hidden && h('p', { class: 'hint' }, 'The round you are playing is left out until it is counted.'),
      wait && h('p', { class: 'hint' }, 'You can read the others’ answers once you have sent or skipped yours.'),
      ...drawReport(report(shown, { alone, who: personIn })),
      h('p', { class: 'hint' }, alone ? '' : `A copy leaves out names: ${Array.from({ length: k.n }, (_, p) => p).filter((p) => !k.bots.includes(p)).map((p) => `${personIn(p)} is ${letter(p)}`).join(', ')}. Check what people wrote for names too.`),
      h('div', { class: 'btns' },
        button('Copy it', async () => { try { await navigator.clipboard.writeText(text); told.textContent = 'Copied.'; } catch { told.textContent = 'Copying is blocked here. Save it instead.'; } }, 'btn line', { 'data-key': 'copylog' }),
        button('Save as a file', () => { const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' })); h('a', { href: url, download: file }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }, 'btn line', { 'data-key': 'savelog' }), told),
    ].filter(Boolean));
  };
  if (list.length) draw(); else box.append(h('p', {}, 'Nothing has been played yet.'));
  dialog('Playtest log', box, { cls: 'broad' });
}
/** Tables played on this device, so that a log can be found again. */
function remember() {
  if (practice()) return;
  store.set('tables', [{ code, game: room.table.game, at: Date.now() }, ...store.get('tables', []).filter((x) => x.code !== code)].slice(0, 12));
}

// ── What happened ───────────────────────────────────────────────────────────────────
// The list never names a sign. Remembering what was shown is part of several games.
const SAID = {
  offer: 'offered two piles', choose: 'chose a pile', place: 'placed their cards', draw: 'drew cards', claim: 'claimed a card', play: 'played a card',
  turnover: 'turned the cards over', trick: 'took the trick', score: 'wrote down the score', undo: 'undid a move', 
  stop: 'stopped the game here', fixflip: 'turned a card over by hand', fixspin: 'turned a card sideways or upright by hand', fixmove: 'moved a card by hand', fixturn: 'changed whose turn it is',
};
const sayLine = (e) => (e.say === 'deal' ? `${GAMES[e.game].name}, round ${e.round}: the cards were dealt` : `${nameOf(e.p)} ${e.say === 'draw' && e.count ? 'drew ' + plural(e.count, 'card') : (GAMES[e.game]?.said || SAID)[e.say] || SAID[e.say] || 'made a move'}`);
const showLog = () => dialog('What happened', h('ol', { class: 'log', reversed: true }, room.log.slice().reverse().map((e) => h('li', {}, sayLine(e)))));
function more() {
  const g = G(); const watching = seat() < 0; let box;
  const then = (f) => () => { box.closest('dialog').close(''); f(); };
  box = h('div', { class: 'fixes' },
    h('a', { class: 'btn line', href: '../games.html#' + g.rules, target: '_blank', rel: 'noopener', onclick: () => note('rules') }, 'Read the rules'),
    g.walk && h('a', { class: 'btn line', href: '../walkthrough.html#' + g.walk, target: '_blank', rel: 'noopener', onclick: () => note('walk') }, 'See a round in pictures'),
    button('What happened', then(showLog), 'btn line'), button('Scores', then(scores), 'btn line'), button('Playtest log', then(showPlaytest), 'btn line'),
    !watching && button('Change whose turn it is', then(passTurn), 'btn line'),
    !watching && !over() && button('Stop the game here', then(stop), 'btn line'),
    seated() && button('New game', then(newGame), 'btn line'),
    button('Leave the table', then(() => enter(null)), 'btn line'));
  dialog(g.name, [!practice() && h('p', {}, 'Table code ', h('b', {}, code)), box]);
}

function drawTable() {
  const s = T(); const g = G(); const me = seat();
  const others = me < 0 ? Array.from({ length: s.n }, (_, p) => p) : Array.from({ length: s.n - 1 }, (_, k) => (me + 1 + k) % s.n);
  const last = room.log.at(-1);
  const now = g.status(s); const yours = me >= 0 && (now.p === me || Boolean(now.all && now.all.includes(me)));
  return [
    h('header', { class: 'bar' }, h('b', {}, g.name), h('span', { class: 'hint' }, against() ? 'vs computer' : practice() ? 'Alone' : code), h('span', { class: 'grow' }),
      button('Undo', undo, 'chip', { disabled: busy || !room.undo || me < 0, 'data-key': 'undo' }), h('a', { class: 'chip', href: '../games.html#' + g.rules, target: '_blank', rel: 'noopener', onclick: () => note('rules') }, 'Rules'), button('Menu', more, 'chip', { 'data-key': 'menu' })),
    practice() && !against() && h('nav', { class: 'views', 'aria-label': 'Look from' }, Array.from({ length: s.n }, (_, p) => button(nameOf(p), () => { playAs = p; sel = null; gather = null; packs = {}; paint(); }, 'chip', { 'aria-pressed': String(p === me), 'data-key': 'v' + p }))),
    !online && h('p', { class: 'offline', role: 'alert' }, 'Connection lost. Trying to get back.'),
    h('main', { class: 'felt n' + s.n + ' ' + s.game },
      h('div', { class: 'others' }, others.map(mat)),
      h('div', { class: 'middle' }, pileEl(), g.areas(s.n).filter((a) => a.owner == null).map(areaEl)),
      me >= 0 && mat(me)),
    h('footer', { class: 'dock' },
      h('p', { class: 'status' + (yours ? ' yours' : ''), role: 'status' }, h('b', {}, statusText()), last && h('span', {}, sayLine(last) + '.')),
      error && h('p', { class: 'error', role: 'alert' }, error),
      me >= 0 && g.areas(s.n).filter((a) => a.owner === me && a.kind === 'choose').map(areaEl),
      g.holds ? h('div', { class: 'beside' }, h('div', { class: 'acts' }, actionsEl()), me >= 0 && handEl()) : [h('div', { class: 'acts' }, actionsEl()), me >= 0 && handEl()]),
  ];
}

// ── Painting ────────────────────────────────────────────────────────────────────────
function paint() {
  const was = document.activeElement; const key = was && was.closest('#app') && (was.dataset.key || was.id);
  const caret = was && was.tagName === 'INPUT' ? was.selectionStart : null;
  const typed = document.getElementById('code')?.value;
  const inGame = Boolean(code && room.table && !room.stale);
  document.body.classList.toggle('playing', inGame);
  const felt = app.querySelector('.felt'); const scroll = felt ? felt.scrollTop : null;
  app.replaceChildren(...(inGame ? drawTable() : code ? drawRoom() : drawHome()).filter(Boolean));
  if (typed && document.getElementById('code')) document.getElementById('code').value = typed;
  const again = app.querySelector('.felt'); if (again && scroll != null) again.scrollTop = scroll;
  if (key) { const el = app.querySelector(`[data-key="${CSS.escape(key)}"]`) || document.getElementById(key); if (el) { el.focus({ preventScroll: true }); if (caret != null && el.setSelectionRange) el.setSelectionRange(caret, caret); } }
}
const fromHash = () => { const x = location.hash.slice(1); return x === 'practice' ? PRACTICE : cleanCode(x).length === CODE ? cleanCode(x) : null; };
addEventListener('popstate', () => { if (fromHash() !== code) enter(fromHash()); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && sel && !document.querySelector('dialog')) { sel = null; paint(); } });
enter(fromHash());
