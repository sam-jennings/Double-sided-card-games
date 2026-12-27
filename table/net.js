// THE WIRE — a room is a numbered list of moves in Sam's free Firebase Realtime Database, the one
// the Archmage card table uses, over plain REST. Rooms here start with "dk-" so the two never mix.
//
// A move is written with "only if this number is free" (If-Match: null_etag). If two players move at
// once, one write is refused, that screen catches up, and tries the next number.
//
// The page hides cards, but anyone technical who has the code could read the room. Play with people you know.
const ROOMS = 'https://archmage-trials-default-rtdb.firebaseio.com/rooms/dk-';
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O
const random = (n) => [...crypto.getRandomValues(new Uint32Array(n))];
export const CODE = 6;
export const newCode = () => random(CODE).map((x) => LETTERS[x % LETTERS.length]).join('');
export const newId = () => random(2).map((x) => x.toString(36)).join('');
export const newSeed = () => random(1)[0];
export const cleanCode = (text) => String(text || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, CODE);
const key = (n) => 'm' + String(n).padStart(5, '0');

/** One server-sent event applied to our copy of the moves: { m00000: '…', … }. */
export function applyEvent(list, kind, { path, data }) {
  const [, first, second] = path.split('/'); // '/', '/m' or '/m/m00012'
  if (kind === 'patch') return Object.entries(data || {}).reduce((l, [k, v]) => applyEvent(l, 'put', { path: path.replace(/\/$/, '') + '/' + k, data: v }), list);
  if (!first) return { ...((data && data.m) || {}) };
  if (first !== 'm') return list;
  if (!second) return { ...(data || {}) };
  const next = { ...list };
  if (data === null) delete next[second]; else next[second] = data;
  return next;
}
/** The moves in order, stopping at a gap so that nobody replays past a move they haven't had yet. */
export function inOrder(list) {
  const out = [];
  for (let n = 0; list[key(n)] !== undefined; n++) out.push(JSON.parse(list[key(n)]));
  return out;
}

export function openRoom(code, { onMoves, onOnline }) {
  const base = ROOMS + code;
  let list = {};
  let source = null;
  let closed = false;
  const told = () => { if (!closed) onMoves(inOrder(list)); };
  const connect = () => {
    if (source) source.close();
    source = new EventSource(base + '.json');
    for (const kind of ['put', 'patch']) source.addEventListener(kind, (event) => { list = applyEvent(list, kind, JSON.parse(event.data)); onOnline(true); told(); });
    source.onerror = () => onOnline(false); // it tries again by itself…
  };
  connect();
  // …but a phone that slept, or a browser that gave up, needs a fresh connection.
  const wake = () => { if (document.visibilityState === 'visible' && navigator.onLine) connect(); };
  const lost = () => onOnline(false);
  document.addEventListener('visibilitychange', wake);
  addEventListener('online', wake);
  addEventListener('offline', lost);
  const watchdog = setInterval(() => { if (source.readyState === EventSource.CLOSED && navigator.onLine) connect(); }, 4000);

  return {
    /** Add a move. `still` says whether it makes sense after catching up. */
    async push(move, still = () => true) {
      for (let tries = 0; tries < 8; tries++) {
        if (!still()) return false;
        const n = inOrder(list).length;
        const body = JSON.stringify(move);
        const response = await fetch(`${base}/m/${key(n)}.json`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'If-Match': 'null_etag' }, body: JSON.stringify(body), signal: AbortSignal.timeout(10000) });
        if (response.ok) { list = { ...list, [key(n)]: body }; told(); return true; }
        if (response.status !== 412) throw new Error('network ' + response.status);
        const now = await fetch(base + '/m.json');
        if (now.ok) { list = (await now.json()) || {}; told(); }
      }
      throw new Error('busy');
    },
    close() { closed = true; clearInterval(watchdog); document.removeEventListener('visibilitychange', wake); removeEventListener('online', wake); removeEventListener('offline', lost); source.close(); },
  };
}

/** The same thing kept on this screen only, for trying a game alone. */
export function practiceRoom({ onMoves, onOnline }) {
  const KEY = 'deck-table:practice';
  let moves = [];
  try { moves = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* private window: start empty */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(moves)); } catch { /* not kept */ } };
  queueMicrotask(() => { onOnline(true); onMoves(moves.slice()); });
  return {
    async push(move, still = () => true) { if (!still()) return false; moves = [...moves, move]; save(); onMoves(moves.slice()); return true; },
    clear() { moves = []; save(); },
    close() {},
  };
}
