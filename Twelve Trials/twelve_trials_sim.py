"""TWELVE TRIALS — exact solver and tier tuning.

The game: all 36 cards dealt face-up. Rearrange freely; flipping a card leaves it
upside-down (the flip count tracks itself physically). Goal: 12 triples, each the
three cards of one symbol-triangle, showing its three symbols (a "perfect cycle").
Score = number of upside-down cards at the end. Lower is better.

Facts this script verifies / uses:
- K9 has exactly 840 triangle partitions (Steiner triple systems on labeled points).
- Within a partition, a triple's three dealt faces either already form a cycle
  (cost 0) or can be fixed by flipping exactly one card (cost 1) — never more,
  because the clockwise and anticlockwise mismatch counts always sum to 3.
- Therefore: any deal is always completable in at most 12 flips, and the deal's
  true optimum = 12 minus the maximum number of already-perfect triples over all
  840 partitions. This script computes that optimum exactly.

Rules v1.2 (December 2026) stopped counting flips. A player never turns a card for good
and counts "bright" (already-perfect) triples at the end, so bright = 12 - flips.
finish_report() covers the v1.2 questions: how hard it is just to finish, and what
different habits score in bright triples. It plays both the 7- and 9-sign games.

Usage: python3 twelve_trials_sim.py [deals=2000] [seed=42]
"""
import random, sys
from itertools import combinations

pairs = list(combinations(range(9), 2))

def gen_sts():
    systems = []
    def rec(remaining, triples):
        if not remaining:
            systems.append(tuple(triples)); return
        a, b = min(remaining)
        for c in range(9):
            if c in (a, b): continue
            p1, p2 = tuple(sorted((a, c))), tuple(sorted((b, c)))
            if p1 in remaining and p2 in remaining:
                rec(remaining - {(a, b), p1, p2}, triples + [(a, b, c)])
    rec(set(pairs), [])
    return systems

def triple_cost(deal, a, b, c):
    f1 = deal[(a, b)]; f2 = deal[tuple(sorted((b, c)))]; f3 = deal[tuple(sorted((a, c)))]
    cw = (f1 == a) + (f2 == b) + (f3 == c)
    return 0 if cw in (0, 3) else 1

def optimal(deal, STS):
    best = 12
    for sys_ in STS:
        broken = 0
        for (a, b, c) in sys_:
            broken += triple_cost(deal, a, b, c)
            if broken >= best: break
        best = min(best, broken)
        if best == 0: break
    return best

def finish_report(n, games=20000, deals=1500, seed=7):
    """How hard is finishing, and does the bright-trio score reward skill?"""
    rng = random.Random(seed)
    cards = list(combinations(range(n), 2))
    bit = {p: 1 << i for i, p in enumerate(cards)}
    trios = list(combinations(range(n), 3))
    mask = [bit[a, b] | bit[b, c] | bit[a, c] for a, b, c in trios]
    need = len(cards) // 3

    def fits(used): return [i for i in range(len(trios)) if not mask[i] & used]

    # 1. Take any trio you can see, until stuck.
    made = {}
    for _ in range(games):
        used = k = 0
        while (o := fits(used)):
            used |= mask[rng.choice(o)]; k += 1
        made[k] = made.get(k, 0) + 1
    print(f"\n{n} signs. Trios made before the first dead end:",
          {k: f"{100*v/games:.1f}%" for k, v in sorted(made.items())})

    # 2. The same, but break up three random trios at each dead end.
    ends = []
    for _ in range(1500):
        row, used, stuck = [], 0, 0
        while len(row) < need:
            o = fits(used)
            if o:
                i = rng.choice(o); row.append(i); used |= mask[i]
            else:
                stuck += 1
                for i in rng.sample(row, 3): row.remove(i); used &= ~mask[i]
        ends.append(stuck)
    ends.sort()
    print("  dead ends before finishing (10/50/90%):", [ends[int(len(ends)*q)] for q in (.1, .5, .9)])

    # 3. Nine signs only: work in sets of three trios that use every sign once.
    if n == 9:
        sets = [t for t in combinations(range(len(trios)), 3) if len({x for i in t for x in trios[i]}) == 9]
        won = 0
        for _ in range(games):
            used = k = 0
            while (o := [t for t in sets if not any(mask[i] & used for i in t)]):
                for i in rng.choice(o): used |= mask[i]
                k += 1
            won += k == 4
        print(f"  working in sets of three finishes: {100*won/games:.1f}%")

    # 4. Bright trios: finish blindly / take bright ones first / best possible.
    systems = []
    def rec(used, row):
        if len(row) == need: systems.append(frozenset(row)); return
        low = next(m for m in bit.values() if not m & used)
        for i, m in enumerate(mask):
            if m & low and not m & used: rec(used | m, row + [i])
    rec(0, [])
    score = {'blind': [], 'bright first': [], 'best': []}
    for _ in range(deals):
        top = {p: rng.choice(p) for p in cards}
        lit = [len({top[a, b], top[b, c], top[a, c]}) == 3 for a, b, c in trios]
        totals = [sum(lit[i] for i in s) for s in systems]
        score['best'].append(max(totals)); score['blind'].append(rng.choice(totals))
        left, row = systems, set()
        while (o := sorted({i for s in left for i in s if lit[i]} - row)):
            i = rng.choice(o); row.add(i); left = [s for s in left if i in s]
        score['bright first'].append(len(row))   # assumes the player always keeps it finishable
    for k, v in score.items():
        print(f"  {k}: average {sum(v)/deals:.2f}", {x: f"{100*v.count(x)/deals:.0f}%" for x in sorted(set(v))})


if __name__ == '__main__':
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 42
    STS = gen_sts()
    print(f"Triangle partitions of K9: {len(STS)} (literature: 840)")
    rng = random.Random(seed)
    opt_d, rnd_d = {}, {}
    for _ in range(N):
        deal = {p: p[rng.random() < 0.5] for p in pairs}
        o = optimal(deal, STS)
        r = sum(triple_cost(deal, *t) for t in rng.choice(STS))
        opt_d[o] = opt_d.get(o, 0) + 1
        rnd_d[r] = rnd_d.get(r, 0) + 1
    print(f"\nExact optimal flips over {N} deals:")
    for k in sorted(opt_d): print(f"  {k:>2}: {100*opt_d[k]/N:5.1f}%")
    print("avg optimal:", round(sum(k*v for k, v in opt_d.items())/N, 2))
    print("\nRandom-partition baseline (no optimisation):")
    for k in sorted(rnd_d): print(f"  {k:>2}: {100*rnd_d[k]/N:5.1f}%")
    print("avg random:", round(sum(k*v for k, v in rnd_d.items())/N, 2))
    for n in (7, 9):
        finish_report(n)
