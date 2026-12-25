"""BLIGHT simulation — the avoidance trick-taker.

Questions:
  1. Skill floor: does sensible play beat random play?
  2. Does the follow decision reward thought? Sensible lines are compared with
     each other, all using the same information (Project/SKILL_GAP_METHOD.md).
  3. Shoot-the-rot frequency: is the rule live or dead?
  4. Penalty distribution & seat fairness.
  5. Behaviour across 3/4/6 players.

Engine (shared with GLEAN):
  - 36 cards = all pairs of 9 symbols; pip = symbol number 1..9.
  - Deal evenly: 3P=12, 4P=9, 6P=6.
  - Lead any card/face → led symbol. Follow by showing the led symbol (flip if
    needed) on either face; else slough. Among followers, highest HIDDEN pip
    wins; winner captures all cards, leads next.

BLIGHT scoring: a captured card's penalty = its HIDDEN-face pip (the strength
you couldn't see). Lowest total penalty wins.
SHOOT THE ROT: capture every trick in the round → you score 0 and each
opponent scores the round's total penalty.

INFORMATION SET. Bots are given a View, which holds only what a player at the
table can see: their own hand, the SHOWN side of each card in the current
trick, both sides of every captured card (piles are open), and who has failed
to follow which sign. The hidden side of a card in the current trick is not in
the View, so no bot can use it. (Until December 2026 it was passed to followers
and the skilled bot used it; figures published before then are void.)
Not modelled: glimpses of card backs during the deal or in rivals' hands.

Bots differ only in the card they follow with. They all lead the same way
(lowest pip hidden) and slough the same way (highest pip hidden):
  Low   — always the follower hiding the lowest pip. The naive-but-sensible line.
  Shed  — the highest follower that will probably (>=50%) lose, else the lowest.
          This is the published skilled bot with the hidden number replaced by
          a count of the cards that could be there.
  SafeShed — the same, but only when at least 80% sure to lose.
  High  — always the highest follower (a deliberately bad line).
  Planner — imagines deals that fit its View, plays each legal card out with
          everybody playing Low, and picks the best average. A rough ceiling.
            PlanLead and PlanFollow use it for leads only, or for all other
            cards only, to show where the skill is.

Run:  python blight_sim.py                  (about a minute on 4 cores)
      python blight_sim.py --planner 1000   (adds the Planner; some minutes)

What the sim CANNOT model: whether ducking feels agonising or passive; whether
a surprise hidden 9 reads as drama or gotcha; teaching.
"""

import argparse
import itertools
import random
from collections import Counter, namedtuple
from math import comb
from multiprocessing import Pool

SYMBOLS = list(range(1, 10))
DECK = [tuple(sorted(p)) for p in itertools.combinations(SYMBOLS, 2)]
assert len(DECK) == 36
HAND_SIZE = {3: 12, 4: 9, 6: 6}

# trick: [(player, shown sign)], leader first. piles: per player, the captured
# (card, penalty) pairs. voids: per player, signs they could not follow.
View = namedtuple("View", "me n hand led trick piles voids")


def other(card, shown):
    return card[1] if card[0] == shown else card[0]


# ─── What a player can work out ───────────────────────────────────────────────

def unseen_partners(view, sign):
    """Pips that could be behind a card showing `sign`, as far as I know."""
    gone = set(view.hand)
    for pile in view.piles:
        gone.update(card for card, _ in pile)
    return [p for p in SYMBOLS
            if p != sign and tuple(sorted((p, sign))) not in gone]


def chance_beaten(view, pip, unseen):
    """Chance that a follower already on the table hides more than `pip`,
    treating every unseen card with the led sign as equally likely."""
    k = sum(1 for _, shown in view.trick if shown == view.led)
    lower = sum(1 for p in unseen if p < pip)
    return 1 - comb(lower, k) / comb(len(unseen), k)


# ─── Bots ─────────────────────────────────────────────────────────────────────

def low_lead(view, rng):
    """Show the HIGH face, hide the lowest pip in hand, so you duck your lead."""
    card = min(view.hand, key=min)
    return card, max(card)


def worst_slough(view):
    """Hand the winner the highest hidden pip in hand."""
    card = max(view.hand, key=max)
    return card, min(card)


def random_lead(view, rng):
    card = rng.choice(view.hand)
    return card, rng.choice(card)


def random_follow(view, rng):
    followers = [c for c in view.hand if view.led in c]
    return (rng.choice(followers), view.led) if followers else random_lead(view, rng)


def make_shed(confidence):
    """Shed the highest follower at least `confidence` sure to lose, else the
    lowest. A confidence above 1 never sheds."""
    def follow(view, rng):
        followers = [c for c in view.hand if view.led in c]
        if not followers:
            return worst_slough(view)
        followers.sort(key=lambda c: other(c, view.led))
        if confidence <= 1:
            unseen = unseen_partners(view, view.led)
            for card in reversed(followers):
                if chance_beaten(view, other(card, view.led), unseen) >= confidence:
                    return card, view.led
        return followers[0], view.led
    return follow


def high_follow(view, rng):
    followers = [c for c in view.hand if view.led in c]
    if not followers:
        return worst_slough(view)
    return max(followers, key=lambda c: other(c, view.led)), view.led


def greedy_lead(view, rng):
    card = max(view.hand, key=max)
    return card, min(card)          # show low, hide high → win


def greedy_follow(view, rng):
    if any(view.led in c for c in view.hand):
        return high_follow(view, rng)
    card = min(view.hand, key=max)
    return card, min(card)


# ─── Planner ──────────────────────────────────────────────────────────────────

PLANNER_DEALS = 40


def imagine(view, rng):
    """One random deal that fits the View: (hidden pips in the trick, hands).
    Known voids are respected unless that proves impossible."""
    gone = set(view.hand)
    for pile in view.piles:
        gone.update(card for card, _ in pile)
    pool = [c for c in DECK if c not in gone]
    played = [p for p, _ in view.trick]
    size = len(view.hand)
    for attempt in range(60):
        rng.shuffle(pool)
        rest = pool[:]
        pips = []
        for _, shown in view.trick:
            card = next((c for c in rest if shown in c
                         and (shown == view.led or view.led not in c)), None)
            if card is None:
                break
            rest.remove(card)
            pips.append(other(card, shown))
        if len(pips) < len(view.trick):
            continue
        hands = [[] for _ in range(view.n)]
        hands[view.me] = list(view.hand)
        need = {p: size - (p in played) for p in range(view.n) if p != view.me}
        ok = True
        # hardest cards to place first: those the fewest players may hold
        def homes(card):
            return [p for p in need if attempt >= 40
                    or not (view.voids[p] & set(card))]
        for card in sorted(rest, key=lambda c: len(homes(c))):
            open_to = [p for p in homes(card) if len(hands[p]) < need[p]]
            if not open_to:
                ok = False
                break
            weights = [need[p] - len(hands[p]) for p in open_to]
            hands[rng.choices(open_to, weights)[0]].append(card)
        if ok:
            return pips, hands
    raise RuntimeError("no deal fits the view")


def playout(view, card, shown, pips, hands):
    """Finish the round with everybody playing Low. Returns the scores."""
    n = view.n
    hands = [h[:] for h in hands]
    hands[view.me].remove(card)
    penalties = [sum(p for _, p in pile) for pile in view.piles]
    won_any = [bool(pile) for pile in view.piles]
    leader = view.trick[0][0] if view.trick else view.me
    led = view.led if view.trick else shown
    on_table = [(p, s, pip) for (p, s), pip in zip(view.trick, pips)]
    on_table.append((view.me, shown, other(card, shown)))
    while True:
        for i in range(len(on_table), n):
            p = (leader + i) % n
            best = None
            for c in hands[p]:
                if led in c:
                    pip = c[0] + c[1] - led
                    if best is None or pip < best[0]:
                        best = (pip, c)
            if best:
                pip, c = best
                on_table.append((p, led, pip))
            else:
                c = max(hands[p], key=lambda x: x[1])
                on_table.append((p, c[0], c[1]))
            hands[p].remove(c)
        winner = max((pip, p) for p, s, pip in on_table if s == led)[1]
        penalties[winner] += sum(pip for _, _, pip in on_table)
        won_any[winner] = True
        if not hands[winner]:
            break
        leader = winner
        c = min(hands[leader], key=lambda x: x[0])
        hands[leader].remove(c)
        led = c[1]
        on_table = [(leader, led, c[0])]
    if sum(won_any) == 1:
        total = sum(penalties)
        return [0 if won else total for won in won_any]
    return penalties


def planner_choose(view, rng):
    if view.trick:
        options = [(c, view.led) for c in view.hand if view.led in c]
    else:
        options = []
    options = options or [(c, s) for c in view.hand for s in c]
    if len(options) == 1:
        return options[0]
    totals = [0.0] * len(options)
    for _ in range(PLANNER_DEALS):
        pips, hands = imagine(view, rng)
        for i, (card, shown) in enumerate(options):
            scores = playout(view, card, shown, pips, hands)
            mine = scores[view.me]
            totals[i] += mine - (sum(scores) - mine) / (view.n - 1)
    return options[min(range(len(options)), key=totals.__getitem__)]


BOTS = {
    "Random": (random_lead, random_follow),
    "Low": (low_lead, make_shed(2)),
    "Shed": (low_lead, make_shed(0.5)),
    "SafeShed": (low_lead, make_shed(0.8)),
    "High": (low_lead, high_follow),
    "Greedy": (greedy_lead, greedy_follow),
    "Planner": (planner_choose, planner_choose),
    # Planner for one kind of decision only, Low for the rest.
    "PlanLead": (planner_choose, make_shed(2)),
    "PlanFollow": (low_lead, planner_choose),
}


# ─── Game runner ──────────────────────────────────────────────────────────────

def run_round(names, rng, log=None):
    """Play one round. Returns (scores, penalties, shooter or None)."""
    n = len(names)
    deck = DECK[:]
    rng.shuffle(deck)
    h = HAND_SIZE[n]
    hands = [deck[i * h:(i + 1) * h] for i in range(n)]
    piles = [[] for _ in range(n)]
    voids = [set() for _ in range(n)]
    tricks_won = [0] * n
    leader = 0
    for _ in range(h):
        led = None
        trick = []                  # public: (player, shown)
        cards = []                  # face down: only the runner sees these
        for i in range(n):
            pid = (leader + i) % n
            lead_fn, follow_fn = BOTS[names[pid]]
            view = View(pid, n, hands[pid][:], led, trick[:], piles, voids)
            card, shown = (follow_fn if i else lead_fn)(view, rng)
            if log is not None and i:
                log(names[pid], view, card)
            if i == 0:
                led = shown
            elif shown != led:
                assert not any(led in c for c in hands[pid]), "failed to follow"
                voids[pid].add(led)
            hands[pid].remove(card)
            trick.append((pid, shown))
            cards.append((card, other(card, shown)))
        winner = max((pip, pid) for (pid, shown), (_, pip) in zip(trick, cards)
                     if shown == led)[1]
        tricks_won[winner] += 1
        piles[winner].extend(cards)
        leader = winner

    penalties = [sum(pip for _, pip in pile) for pile in piles]
    if h in tricks_won:
        shooter = tricks_won.index(h)
        scores = [sum(penalties)] * n
        scores[shooter] = 0
        return scores, penalties, shooter
    return penalties, penalties, None


# ─── Experiments ──────────────────────────────────────────────────────────────

def mirror(job):
    _, n, name, games, seed = job
    rng = random.Random(seed)
    seats = [0.0] * n
    total = spread = shoots = 0
    for _ in range(games):
        scores, penalties, shooter = run_round([name] * n, rng)
        shoots += shooter is not None
        winners = [i for i in range(n) if scores[i] == min(scores)]
        for w in winners:
            seats[w] += 1 / len(winners) / games
        total += sum(penalties) / n
        spread += max(penalties) - min(penalties)
    return total / games, spread / games, shoots / games, seats


def one_against(job):
    """One `hero` among `field` bots, rotating through the seats.
    Returns (win share x n, hero score, average rival score, hero shoots)."""
    _, n, hero, field, games, seed = job
    rng = random.Random(seed)
    wins = mine = theirs = shoots = 0
    for g in range(games):
        seat = g % n
        names = [field] * n
        names[seat] = hero
        scores, _, shooter = run_round(names, rng)
        best = min(scores)
        if scores[seat] == best:
            wins += 1 / scores.count(best)
        mine += scores[seat]
        theirs += (sum(scores) - scores[seat]) / (n - 1)
        shoots += shooter == seat
    return wins / games * n, mine / games, theirs / games, shoots / games


def decisions(job):
    """How often does a follower have a choice, and do sensible lines differ?"""
    _, n, games, seed = job
    rng = random.Random(seed)
    c = Counter()

    def log(_, view, card):
        followers = [x for x in view.hand if view.led in x]
        c["turns"] += 1
        c["void"] += not followers
        c["forced"] += len(followers) == 1
        if len(followers) > 1:
            c["choice"] += 1
            c["shed"] += BOTS["Shed"][1](view, rng) != (card, view.led)
            c["safe"] += BOTS["SafeShed"][1](view, rng) != (card, view.led)
    for _ in range(games):
        run_round(["Low"] * n, rng, log)
    return c


def planner_departures(job):
    """Share of the Planner's real follow choices where it did not play Low."""
    _, n, games, seed = job
    rng = random.Random(seed)
    c = Counter()

    def log(name, view, card):
        if name == "Planner":
            pips = sorted(other(x, view.led) for x in view.hand if view.led in x)
            if len(pips) > 1:
                c["choice"] += 1
                c["not low"] += other(card, view.led) != pips[0]
    for g in range(games):
        names = ["Low"] * n
        names[g % n] = "Planner"
        run_round(names, rng, log)
    return c


def run_job(job):
    return job[0](job)


def pct(x):
    return f"{100 * x:.1f}%"


def split(fn, args, games, seed, parts):
    """Split a long run into independent seeded parts."""
    return [(fn, *args, max(1, games // parts), seed * 1000 + i) for i in range(parts)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--games", type=int, default=20000)
    ap.add_argument("--planner", type=int, default=0, metavar="GAMES")
    ap.add_argument("--seed", type=int, default=42)
    a = ap.parse_args()
    pairs = [("Low", "Random"), ("Shed", "Random"), ("SafeShed", "Random"),
             ("High", "Random"), ("Greedy", "Random"),
             ("Shed", "Low"), ("SafeShed", "Low"), ("High", "Low"),
             ("Greedy", "Low")]
    print(f"BLIGHT · {a.games} rounds per line · seed {a.seed} · "
          "bots see only what a player can see")
    with Pool() as pool:
        for n in (3, 4, 6):
            print(f"\n── {n} PLAYERS · {HAND_SIZE[n]} cards each ──")
            jobs = [(mirror, n, b, a.games, a.seed) for b in ("Shed", "Low")]
            jobs += [(one_against, n, h, f, a.games, a.seed) for h, f in pairs]
            jobs += [(decisions, n, a.games // 10, a.seed)]
            out = pool.map(run_job, jobs, chunksize=1)
            for name, (avg, spread, shoots, seats) in zip(("Shed", "Low"), out):
                print(f"  All {name}: avg penalty {avg:.1f}, spread {spread:.1f}, "
                      f"shoots {pct(shoots)}, seats "
                      + " ".join(pct(s) for s in seats))
            print("  One bot against a table of others (1.00x = fair share):")
            for (h, f), (edge, mine, theirs, shoots) in zip(pairs, out[2:]):
                print(f"    {h:>8} vs {f:<6} {edge:.2f}x   score {mine:.1f} "
                      f"vs {theirs:.1f}   shoots {pct(shoots)}")
            c = out[-1]
            t, ch = c["turns"], c["choice"]
            print(f"  Follow turns: void {pct(c['void']/t)}, one legal card "
                  f"{pct(c['forced']/t)}, a choice {pct(ch/t)}")
            print(f"  On those choices Shed departs from Low {pct(c['shed']/ch)}, "
                  f"SafeShed {pct(c['safe']/ch)}")
            if a.planner:
                for hero, field in (("Planner", "Low"), ("Planner", "Shed"),
                                    ("PlanLead", "Low"), ("PlanFollow", "Low")):
                    res = pool.map(run_job, split(one_against, (n, hero, field),
                                                  a.planner, a.seed, 20))
                    edge, mine, theirs, shoots = (sum(x) / len(res) for x in zip(*res))
                    print(f"  {hero:>10} vs {field:<6} {edge:.2f}x   score {mine:.1f} "
                          f"vs {theirs:.1f}   shoots {pct(shoots)}   "
                          f"({a.planner} rounds)", flush=True)
                res = pool.map(run_job, split(planner_departures, (n,),
                                              a.planner // 4, a.seed, 20))
                c = sum(res, Counter())
                print(f"  Planner follows with something other than its lowest card "
                      f"on {pct(c['not low'] / c['choice'])} of choices")


if __name__ == "__main__":
    main()
