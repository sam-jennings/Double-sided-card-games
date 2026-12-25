"""CROSSROADS: which ending works? (2 players, deal 9, Toll, eight shared lights)

Compares ways of ending the duel. Unlike crossroads_sim.py, no bot here ever
sees its rival's hand: a player knows its own cards, the built roads, who built
them, and how many cards the rival holds. The rival's cards could be any of the
roads it cannot see (the ten set aside included).

ENDINGS
  double_pass   v1.2 rules: two passes in a row end the game.
  eighth_flip   the candidate in v1.2: only the eighth dark city ends it.
  flip_or_pass  eighth dark city, or two passes in a row.
  one_more      a pass is a stop: the rival gets one more turn, then score.
  skip_dims     skipping also darkens a city; the eighth dark city ends it.
  skip_dims_quiet the same, but the eighth light turns no road.
  skip_dims_last  as skip_dims, then the other player may build one last road.

"Last-move swing" is how often the last road built or turned changed who was
winning. "Wait" is the longest run of turns one player only skipped while the
other kept acting.

TARGETS, fixed before the first run
  1. Every game ends, even if a player tries to stop it ending.
  2. A player who only skips wins under 15% against every sensible opponent.
  3. A player who stops once ahead wins no more than 50% against the same
     player who plays on.
  4. Neither seat wins more than 60% between equal planners.
  5. The planner beats the simpler bots, so there is something to be good at.

Run:  python3 crossroads_endings_sim.py [games per cell] [seed] [endings...] [burn]
      "burn" tests putting the lights out first and improving afterwards
"""

import itertools
import random
import sys
from collections import defaultdict
from multiprocessing import Pool

CITIES = range(8)
ROADS = list(itertools.combinations(CITIES, 2))
PIPS = [a + b + 2 for a, b in ROADS]          # printed symbols are 1-8
HAND, LIGHTS, TURN_CAP = 9, 8, 200
ENDINGS = ("double_pass", "eighth_flip", "flip_or_pass", "one_more",
           "skip_dims", "skip_dims_quiet", "skip_dims_last")
SKIP, BUILD, FLIP = 0, 1, 2


class Game:
    __slots__ = ("ending", "hands", "to", "owner", "built", "lights", "ko",
                 "me", "turns", "passes", "last", "over", "log")

    def __init__(self, ending, hands):
        self.ending, self.hands = ending, hands
        self.to, self.owner, self.built = [0] * 28, [0] * 28, []
        self.lights, self.ko, self.me = LIGHTS, -1, 0
        self.turns = self.passes = 0
        self.last = self.over = False       # last: this is the closing turn
        self.log = []

    def copy(self, hands=None):
        g = Game.__new__(Game)
        g.ending = self.ending
        g.hands = [h[:] for h in (hands or self.hands)]
        g.to, g.owner, g.built = self.to[:], self.owner[:], self.built[:]
        g.lights, g.ko, g.me = self.lights, self.ko, self.me
        g.turns, g.passes = self.turns, self.passes
        g.last, g.over, g.log = self.last, self.over, None
        return g

    def can_flip(self):
        if self.ending == "skip_dims_quiet":
            return self.lights > 1
        return self.lights > 0

    def actions(self):
        acts = [(SKIP, 0, 0)]
        for r in self.hands[self.me]:
            acts.append((BUILD, r, ROADS[r][0]))
            acts.append((BUILD, r, ROADS[r][1]))
        if self.can_flip():
            acts += [(FLIP, r, 0) for r in self.built if r != self.ko]
        return acts

    def play(self, act):
        kind, r, city = act
        closing, self.ko = self.last, -1
        if kind == BUILD:
            self.hands[self.me].remove(r)
            self.built.append(r)
            self.to[r], self.owner[r] = city, self.me
        elif kind == FLIP:
            self.to[r] = sum(ROADS[r]) - self.to[r]
            self.lights -= 1
            self.ko = r
        elif self.ending.startswith("skip_dims") and self.lights:
            self.lights -= 1
        self.passes = self.passes + 1 if kind == SKIP else 0
        if self.log is not None:
            self.log.append((self.me, kind))
        self.turns += 1
        self.me ^= 1
        e = self.ending
        if e == "double_pass":
            self.over = self.passes == 2
        elif e == "eighth_flip":
            self.over = self.lights == 0
        elif e == "flip_or_pass":
            self.over = self.lights == 0 or self.passes == 2
        elif e == "one_more":
            self.over, self.last = closing, kind == SKIP
        elif e in ("skip_dims", "skip_dims_quiet"):
            self.over = self.lights == 0
        else:
            self.over, self.last = closing, self.lights == 0
        if self.turns >= TURN_CAP:
            self.over = True


def routes(to, owner, built):
    """dist[s][v] and tolls[p][s][v]: shortest directed route s to v, and the
    most roads player p built on any route of that length."""
    out = [[] for _ in CITIES]
    for r in built:
        v = to[r]
        out[sum(ROADS[r]) - v].append((v, owner[r]))
    dist, t0, t1 = [], [], []
    for s in CITIES:
        d, a, b = [0] * 8, [0] * 8, [0] * 8
        d[s] = -1
        front, step = [s], 0
        while front:
            step += 1
            nxt = []
            for u in front:
                au, bu = a[u], b[u]
                for v, o in out[u]:
                    if d[v] == 0:
                        d[v] = step
                        nxt.append(v)
                    elif d[v] != step:
                        continue
                    x, y = au + (o == 0), bu + (o == 1)
                    if x > a[v]:
                        a[v] = x
                    if y > b[v]:
                        b[v] = y
            front = nxt
        dist.append(d)
        t0.append(a)
        t1.append(b)
    return dist, (t0, t1)


def worth(r, dist, tolls):
    """Points one kept road is worth to the player whose tolls are given."""
    a, b = ROADS[r]
    x, y = dist[a][b], dist[b][a]
    if not x and not y:
        return 0
    if x and (not y or x < y):
        return 1 + tolls[a][b]
    if y and (not x or y < x):
        return 1 + tolls[b][a]
    return 1 + max(tolls[a][b], tolls[b][a])


def final(g):
    """(points, pip tiebreak) for each player."""
    dist, tolls = routes(g.to, g.owner, g.built)
    res = []
    for p in (0, 1):
        pts = pip = 0
        for r in g.hands[p]:
            w = worth(r, dist, tolls[p])
            if w:
                pts += w
                pip += PIPS[r]
        res.append((pts, pip))
    return res


# --- players ---------------------------------------------------------------

def unseen(g, me):
    mine = set(g.hands[me]) | set(g.built)
    return [r for r in range(28) if r not in mine]


def linked(built):
    """Component label per city, ignoring road directions."""
    lab = list(CITIES)
    for r in built:
        a, b = lab[ROADS[r][0]], lab[ROADS[r][1]]
        if a != b:
            lab = [a if x == b else x for x in lab]
    return lab


def outlook(g, me, deny):
    """Points in hand now, plus something for links that point the wrong way.
    With deny, minus what the rival's unseen hand is worth on average."""
    dist, tolls = routes(g.to, g.owner, g.built)
    lab = linked(g.built)
    hope = 0.45 if g.lights else 0.1

    def value(cards, p):
        v = 0.0
        for r in cards:
            w = worth(r, dist, tolls[p])
            a, b = ROADS[r]
            v += w if w else hope * (lab[a] == lab[b])
        return v
    v = value(g.hands[me], me)
    if deny:
        pool = unseen(g, me)
        if pool:
            v -= value(pool, 1 - me) * len(g.hands[1 - me]) / len(pool)
    return v


def one_ply(deny):
    def bot(g, me, rng, mem):
        best, best_v = (SKIP, 0, 0), outlook(g, me, deny) + 1e-9
        for act in g.actions()[1:]:
            h = g.copy()
            h.play(act)
            v = outlook(h, me, deny) + rng.random() * 1e-4
            if v > best_v:
                best, best_v = act, v
        return best
    return bot


def random_bot(g, me, rng, mem):
    return rng.choice(g.actions())


def skipper(g, me, rng, mem):
    return (SKIP, 0, 0)


def rollout(g, rng):
    """Finish the game with loose play: mostly builds, some flips and skips."""
    while not g.over:
        x = rng.random()
        hand = g.hands[g.me]
        if x < 0.5 and hand:
            r = hand[int(rng.random() * len(hand))]
            g.play((BUILD, r, ROADS[r][rng.random() < 0.5]))
            continue
        if x < 0.8 and g.built and g.can_flip():
            r = g.built[int(rng.random() * len(g.built))]
            if r != g.ko:
                g.play((FLIP, r, 0))
                continue
        g.play((SKIP, 0, 0))
    return final(g)


def planner(samples=100, keep=12):
    """Imagines hands the rival could hold, finishes each game loosely, and
    takes the action that does best on average. A rough ceiling, not a person."""
    def bot(g, me, rng, mem):
        pool, n = unseen(g, me), len(g.hands[1 - me])
        acts = g.actions()
        scored = []
        for act in acts:
            h = g.copy()
            h.play(act)
            scored.append((outlook(h, me, True) + rng.random() * 1e-4, act))
        scored.sort(reverse=True)
        cand = [a for _, a in scored[:keep]]
        if acts[0] not in cand:
            cand.append(acts[0])
        total = dict.fromkeys(cand, 0.0)
        for _ in range(samples):
            hands = [None, None]
            hands[me], hands[1 - me] = g.hands[me], rng.sample(pool, n)
            for act in cand:
                h = g.copy(hands)
                h.play(act)
                res = rollout(h, rng)
                a, b = res[me], res[1 - me]
                total[act] += (a > b) + 0.5 * (a == b) + 0.03 * (a[0] - b[0])
        return max(cand, key=total.get)
    return bot


def quitter(inner):
    """Plays like inner until its own estimate says it is ahead, then only
    skips: the 'bank two quick contracts and stop' line from playtest 02."""
    def bot(g, me, rng, mem):
        if not mem.get("stopped"):
            dist, tolls = routes(g.to, g.owner, g.built)
            pool = unseen(g, me)
            mine = sum(worth(r, dist, tolls[me]) for r in g.hands[me])
            theirs = sum(worth(r, dist, tolls[1 - me]) for r in pool)
            theirs *= len(g.hands[1 - me]) / max(1, len(pool))
            mem["stopped"] = mine >= 2 and mine > theirs + 1
        return (SKIP, 0, 0) if mem["stopped"] else inner(g, me, rng, mem)
    return bot


def closer(inner):
    """Plays like inner, but ends the game as soon as it thinks it is ahead."""
    def bot(g, me, rng, mem):
        h = g.copy()
        h.play((SKIP, 0, 0))
        if h.over and outlook(h, me, True) > 0:
            return (SKIP, 0, 0)
        return inner(g, me, rng, mem)
    return bot


def burner(inner, leave):
    """Skips until only `leave` lights are lit, then plays like inner: put the
    lights out first, improve afterwards, and close at the best moment."""
    def bot(g, me, rng, mem):
        return (SKIP, 0, 0) if g.lights > leave else inner(g, me, rng, mem)
    return bot


def staller(inner):
    """Plays like inner but refuses to end the game while it is behind."""
    def bot(g, me, rng, mem):
        act = inner(g, me, rng, mem)
        h = g.copy()
        h.play(act)
        if h.over and outlook(h, me, True) < 0:
            for alt in g.actions():
                h = g.copy()
                h.play(alt)
                if not h.over:
                    return alt
        return act
    return bot


BOTS = {"random": random_bot, "skipper": skipper,
        "builder": one_ply(False), "denier": one_ply(True),
        "planner": planner()}
BOTS["quitter"] = quitter(BOTS["denier"])
BOTS["planning quitter"] = quitter(BOTS["planner"])
BOTS["closing builder"] = closer(BOTS["builder"])
BOTS["closing denier"] = closer(BOTS["denier"])
for _k in (1, 3, 5):
    BOTS[f"burn to {_k}, plan"] = burner(BOTS["planner"], _k)
BOTS["burn to 1, deny"] = burner(BOTS["closing denier"], 1)
BOTS["staller"] = staller(BOTS["denier"])


# --- experiments -----------------------------------------------------------

def one_game(job):
    ending, first, second, seed = job
    rng = random.Random(seed)
    deck = list(range(28))
    rng.shuffle(deck)
    g = Game(ending, [deck[:HAND], deck[HAND:2 * HAND]])
    bots, mem = (BOTS[first], BOTS[second]), ({}, {})
    now = before = final(g)         # before: the score ahead of the last change
    while not g.over:
        act = bots[g.me](g, g.me, rng, mem[g.me])
        g.play(act)
        if act[0] != SKIP:
            before, now = now, final(g)
    res = now

    def lead(s):
        return (s[0] > s[1]) - (s[0] < s[1])
    # Longest wait: turns in a row one player only skipped while the other acted.
    waits, run = [0], [0, 0]
    for p, kind in g.log:
        if kind == SKIP:
            run[p] += 1
        else:
            run[p] = 0
            waits.append(run[1 - p])
    return {"win": lead(res), "turns": g.turns, "capped": g.turns >= TURN_CAP,
            "pts": (res[0][0], res[1][0]), "wait": max(waits),
            "swing": lead(before) != lead(res),
            "builds": len(g.built), "dark": LIGHTS - g.lights}


def match(pool, ending, a, b, games, seed):
    """a against b on mirrored deals, so each deal is played from both seats."""
    jobs = []
    for i in range(games // 2):
        s = seed * 1_000_003 + i
        jobs += [(ending, a, b, s), (ending, b, a, s)]
    out = pool.map(one_game, jobs, chunksize=4)
    n, t = len(out), defaultdict(float)
    for i, r in enumerate(out):
        side = 1 if i % 2 == 0 else -1
        t["a"] += (r["win"] * side > 0) + 0.5 * (r["win"] == 0)
        t["first"] += (r["win"] > 0) + 0.5 * (r["win"] == 0)
        t["pa"] += r["pts"][0 if side > 0 else 1]
        t["pb"] += r["pts"][1 if side > 0 else 0]
        for k in ("turns", "capped", "wait", "swing", "builds", "dark"):
            t[k] += r[k]
    return {k: v / n for k, v in t.items()}


PAIRS = [("skipper", "builder"), ("skipper", "denier"), ("skipper", "planner"),
         ("skipper", "skipper"),
         ("quitter", "denier"), ("planning quitter", "planner"),
         ("staller", "denier"), ("staller", "staller"),
         ("denier", "random"), ("denier", "builder"), ("planner", "denier"),
         ("denier", "denier"), ("planner", "planner")]


BURN_PAIRS = [(a, b) for a in ("burn to 1, plan", "burn to 1, deny",
                              "burn to 3, plan", "burn to 5, plan")
              for b in ("builder", "closing builder", "denier",
                        "closing denier", "planner")]


def main():
    games = int(sys.argv[1]) if len(sys.argv) > 1 else 300
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 42
    endings = [a for a in sys.argv[3:] if a != "burn"] or ENDINGS
    pairs = BURN_PAIRS if "burn" in sys.argv else PAIRS
    print(f"CROSSROADS endings, {games} games per cell, seed {seed}")
    with Pool() as pool:
        for ending in endings:
            print(f"\n{ending}\n  {'A':<17}{'B':<16}{'A wins':>7}{'1st wins':>9}"
                  f"{'points A-B':>12}{'turns':>7}{'no end':>8}{'wait':>6}"
                  f"{'last-move swing':>17}{'roads':>7}{'dark':>6}")
            for a, b in pairs:
                r = match(pool, ending, a, b, games, seed)
                print(f"  {a:<17}{b:<16}{r['a']:>7.0%}{r['first']:>9.0%}"
                      f"{r['pa']:>7.1f}-{r['pb']:<4.1f}{r['turns']:>7.1f}"
                      f"{r['capped']:>8.0%}{r['wait']:>6.1f}{r['swing']:>17.0%}"
                      f"{r['builds']:>7.1f}{r['dark']:>6.1f}", flush=True)


if __name__ == "__main__":
    main()
