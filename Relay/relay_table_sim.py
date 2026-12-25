"""RELAY - table-rules simulation (December 2026).

relay_sim.py chose the goal race over node majority. This one compares the
rules the first draft left open, using players who only know what a person at
the table would know: the web, the goals showing, the market and their own hand.

  naive    takes a goal if it can. Otherwise it joins up the ends of a goal,
           with no thought for who moves next.
  careful  also asks "what can the next players finish after this?" and "what
           can I finish next turn?". It treats a rival's hand as unknown.
  hoarder  careful, but passes whenever it cannot claim (only if passing is legal).

Rule switches
  turn    one    = build OR turn a road
          both   = build, then you may also turn a road
  link    any    = build anywhere
          touch  = a build must touch a place that already has a road
  passing yes / no
  claim   any    = any build or turn claims every finished goal
          use    = the road you just built or turned must be on the route
  back    yes / no: may you turn a road straight back after a rival turned it?
  flips   yes / no: is turning roads in the game at all?
"""
import argparse
import itertools
import random
from collections import Counter
from multiprocessing import Pool

SIGNS = {2: 7, 3: 8, 4: 8}
GOALS = {2: 5, 3: 6, 4: 7}
FLIPS = {2: 6, 3: 8, 4: 9}
HAND = MARKET = SHOWING = 3
BASE = dict(turn="one", link="any", passing=False, claim="any", back=False, flips=True)


def closure(edges, k):
    """reach[a] = bitmask of the places you can get to from a (a included)."""
    r = [1 << i for i in range(k + 1)]
    for u, v in edges:
        r[u] |= 1 << v
    for m in range(1, k + 1):
        bit, rm = 1 << m, r[m]
        for a in range(1, k + 1):
            if r[a] & bit:
                r[a] |= rm
    return r


def on_route(edges, new, o, d):
    """Is there a route o->d, visiting no place twice, that uses `new`?"""
    out = {}
    for u, v in edges:
        out.setdefault(u, []).append(v)
    stack = [(o, 1 << o, False)]
    while stack:
        at, seen, used = stack.pop()
        for v in out.get(at, ()):
            if seen >> v & 1:
                continue
            now = used or (at, v) == new
            if v == d:
                if now:
                    return True
                continue
            stack.append((v, seen | 1 << v, now))
    return False


class Game:
    def __init__(self, n, rules, rng):
        self.n, self.rules, self.rng, self.k = n, rules, rng, SIGNS[n]
        deck = list(itertools.combinations(range(1, self.k + 1), 2))
        rng.shuffle(deck)
        self.goal_stack = [c if rng.random() < .5 else c[::-1] for c in deck[:GOALS[n]]]
        rest = deck[GOALS[n]:]
        self.hands = [rest[i * HAND:(i + 1) * HAND] for i in range(n)]
        self.stock = rest[n * HAND:]
        self.market = [self.stock.pop() for _ in range(MARKET)]
        self.web = set()
        self.flips = FLIPS[n] if rules["flips"] else 0
        self.last = None                # the road turned on the turn just before
        self.goals, self.ready = [], set()
        self.score, self.won = [0] * n, [0] * n
        self.stat = Counter()
        self.reveal()

    def reveal(self):
        while len(self.goals) < SHOWING and self.goal_stack:
            g = self.goal_stack.pop()
            self.goals.append(g)
            if closure(self.web, self.k)[g[0]] >> g[1] & 1:
                self.ready.add(g)
                self.stat["ready"] += 1

    def done_by(self, web, new):
        """Goals finished by adding the road `new` (already in `web`)."""
        r = closure(web, self.k)
        hit = [g for g in self.goals if r[g[0]] >> g[1] & 1]
        if self.rules["claim"] == "use":
            hit = [g for g in hit if on_route(web, new, *g)]
        return hit

    def builds(self, hand, web):
        used = {p for e in web for p in e}
        for c in hand:
            if self.rules["link"] == "touch" and used and not used & set(c):
                continue
            yield c, c
            yield c, c[::-1]

    def threats(self, web, goals, flips, known, market):
        """Chance that one given rival could finish each goal next turn."""
        r = closure(web, self.k)
        use = self.rules["claim"] == "use"
        odds = {g: 0.0 for g in goals}

        def finishes(e, g):
            return r[g[0]] >> e[0] & 1 and r[e[1]] >> g[1] & 1

        if flips:
            for e in web:
                w2 = (web - {e}) | {e[::-1]}
                r2 = closure(w2, self.k)
                for g in goals:
                    if odds[g] < 1 and r2[g[0]] >> g[1] & 1 and (
                            not use or on_route(w2, e[::-1], *g)):
                        odds[g] = 1.0
        unseen = self.k * (self.k - 1) // 2 - len(known)
        p = min(1, HAND / unseen) if unseen else 0
        for g in goals:
            if odds[g] == 1:
                continue
            if not use and r[g[0]] >> g[1] & 1:
                odds[g] = 1.0
                continue
            miss = 1.0
            for c in itertools.combinations(range(1, self.k + 1), 2):
                seen = c in known
                if seen and c not in market:
                    continue
                if finishes(c, g) or finishes(c[::-1], g):
                    miss *= 0 if seen else 1 - p
            odds[g] = 1 - miss
        return odds


def moves(G, p, hand):
    """Every (cards spent, web, flips, goals taken, last kind) from this hand."""
    out = []
    def flipped(web, spent, got):
        if G.flips:
            for e in web:
                if e == G.last and not G.rules["back"]:
                    continue
                w = (web - {e}) | {e[::-1]}
                g2 = [g for g in G.done_by(w, e[::-1]) if g not in got]
                out.append((spent, w, G.flips - 1, got + g2, "flip", len(g2)))
    for c, e in G.builds(hand, G.web):
        w = G.web | {e}
        got = G.done_by(w, e)
        out.append((c, w, G.flips, got, "build", len(got)))
        if G.rules["turn"] == "both":
            flipped(w, c, got)
    if G.rules["turn"] == "one" or not hand:
        flipped(G.web, None, [])
    return out


def value(G, p, hand, m, market, bot):
    spent, web, flips, got, _, _ = m
    v = float(sum(sum(g) for g in got))
    goals = [g for g in G.goals if g not in got]
    r = closure(web, G.k)
    if bot == "naive":
        joined = closure(web | {e[::-1] for e in web}, G.k)
        return v + sum(.3 * sum(g) for g in goals if joined[g[0]] >> g[1] & 1)
    left = [c for c in hand if c != spent]
    known = {tuple(sorted(e)) for e in web} | set(left) | set(market) | {
        tuple(sorted(g)) for g in G.goals}
    odds = G.threats(web, goals, flips, known, market)
    lose = mine = 0.0
    for g in goals:
        o = 1 - (1 - odds[g]) ** (G.n - 1)
        lose = max(lose, sum(g) * o)
        for c in left:
            for e in (c, c[::-1]):
                if r[g[0]] >> e[0] & 1 and r[e[1]] >> g[1] & 1:
                    mine = max(mine, sum(g) * (1 - o))
    return v - .9 * lose + .7 * mine


def turn(G, p, bot):
    options = []
    for c in (list(G.market) or [None]):
        hand = G.hands[p] + ([c] if c else [])
        market = [x for x in G.market if x != c]
        ms = moves(G, p, hand)
        if G.rules["passing"] or not ms:
            ms.append((None, G.web, G.flips, [], "pass", 0))
        for m in ms:
            if bot == "random":
                v = G.rng.random()
            else:
                v = value(G, p, hand, m, market, "careful" if bot == "hoarder" else bot)
                if bot == "hoarder" and not m[3] and m[4] == "pass":
                    v += 100
                v += G.rng.random() * 1e-3
            options.append((v, c, m))
    G.stat["turns"] += 1
    G.stat["can_claim"] += any(m[3] for _, _, m in options)
    _, c, (spent, web, flips, got, kind, late) = max(options, key=lambda x: x[0])
    if c:
        G.market.remove(c)
        G.hands[p].append(c)
        if G.stock:
            G.market.append(G.stock.pop())
    if spent:
        G.hands[p].remove(spent)
    turned = web - G.web if kind == "flip" and not spent else set()
    if kind == "flip" and not spent and G.last and G.last not in web:
        G.stat["back"] += 1
    G.last = next(iter(turned), None)
    G.web, G.flips = web, flips
    G.stat[kind] += 1
    for g in got:
        G.stat["claims"] += 1
        G.stat["gift"] += g in G.ready
        G.score[p] += sum(g)
        G.won[p] += 1
        G.goals.remove(g)
    if kind == "flip":
        G.stat["flip_claims"] += late
    G.stat["multi"] += len(got) > 1
    if got:
        G.reveal()
    return kind


def play(n, rules, bots, seed, first=0):
    G = Game(n, rules, random.Random(seed))
    p, idle = first, 0
    G.stat["first_claim"] = 0
    while G.goals and G.stat["turns"] < 300:
        kind = turn(G, p, bots[p])
        if G.stat["claims"] and not G.stat["first_claim"]:
            G.stat["first_claim"] = G.stat["turns"]
        idle = idle + 1 if kind == "pass" else 0
        cards = G.market or any(G.hands)
        if G.rules["passing"]:
            if not G.market and idle >= n:
                break
        elif not cards:
            break
        p = (p + 1) % n
    G.stat["left"] = len(G.goals) + len(G.goal_stack)
    G.stat["cap"] = G.stat["turns"] >= 300
    top = max((s, w) for s, w in zip(G.score, G.won))
    win = [i for i in range(n) if (G.score[i], G.won[i]) == top]
    return G, win


def job(a):
    n, rules, bots, seed, first = a
    G, win = play(n, rules, bots, seed, first)
    return G.stat, win, G.score


def run(pool, n, games, seed, bots=None, **kw):
    rules = {**BASE, **kw}
    bots = bots or ["careful"] * n
    args = []
    for i in range(games):
        s = i % n                       # the odd one out rotates through seats
        args.append((n, rules, bots[-s:] + bots[:-s] if s else bots,
                     seed * 1_000_003 + i, (i // n) % n))
    tot, share, by_turn, draws = Counter(), 0.0, [0.0] * n, 0
    for i, (st, win, _) in enumerate(pool.imap(job, args, 8)):
        tot.update(st)
        draws += len(win) > 1
        for w in win:
            share += (w == i % n) / len(win)
            by_turn[(w - args[i][4]) % n] += 1 / len(win)
    return tot, share / games, [x / games for x in by_turn], draws / games


def line(tag, n, games, res):
    t, _, seats, draws = res
    c = max(t["claims"], 1)
    print(f"{n}P {tag:32} turns {t['turns']/games:4.1f} first {t['first_claim']/games:4.1f}"
          f" left {t['left']/games:.2f} cap {t['cap']} | gifts {t['gift']/c:4.0%}"
          f" born-ready {t['ready']/games:.2f} by-flip {t['flip_claims']/c:4.0%}"
          f" double {t['multi']/games:.2f} | claimable {t['can_claim']/t['turns']:4.0%}"
          f" pass {t['pass']/t['turns']:4.0%} flips {t['flip']/games:3.1f} (straight back {t['back']/games:.1f})"
          f" | draws {draws:4.1%} seats {'/'.join(f'{x:.0%}' for x in seats)}", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--games", type=int, default=1000)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--players", type=int, nargs="+", default=[2, 3])
    ap.add_argument("--only", default="", help="run only the rule set with this name")
    a = ap.parse_args()
    draft = {**BASE, "passing": True, "back": True}
    sets = [("draft v0.1", draft),
            ("v0.2", BASE),
            ("v0.2 but passing allowed", {**BASE, "passing": True}),
            ("v0.2 but turning back allowed", {**BASE, "back": True}),
            ("v0.2 but build then turn", {**BASE, "turn": "both"}),
            ("v0.2 but builds must connect", {**BASE, "link": "touch"}),
            ("v0.2 but route uses your road", {**BASE, "claim": "use"}),
            ("v0.2 but no turning at all", {**BASE, "flips": False})]
    with Pool() as pool:
        for n in a.players:
            for tag, r in sets:
                if a.only and tag != a.only:
                    continue
                line(tag, n, a.games, run(pool, n, a.games, a.seed, **r))
                duel = [("careful", "naive")] + ([("hoarder", "careful")] if r["passing"] else [])
                for x, y in duel:
                    s = run(pool, n, a.games, a.seed, [x] + [y] * (n - 1), **r)[1]
                    print(f"     one {x} among {y}: wins {s:.0%} (fair {1/n:.0%})", flush=True)
