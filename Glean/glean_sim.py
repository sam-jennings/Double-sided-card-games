"""GLEAN simulation — the accumulation trick-taker.

Questions:
  1. Does "highest hidden pip wins" DEGENERATE — is the winner just whoever
     was dealt high cards, or do decisions matter?
  2. Skill floor: does sensible play beat random play?
  3. Is choosing WHICH tricks to contest worth anything? Sensible lines are
     compared with each other, all using the same information
     (Project/SKILL_GAP_METHOD.md).
  4. Score distribution, tie frequency, deadlocks, seat fairness.
  5. Behaviour across 3/4/6 players (clean deals on the 36-card deck).

Engine (shared with BLIGHT):
  - 36 cards = all pairs of 9 symbols; pip = symbol number 1..9.
  - Deal evenly: 3P=12, 4P=9, 6P=6.
  - Lead any card, choosing which face shows → led symbol.
  - Follow: must play a card carrying the led symbol on EITHER face, shown as
    the led symbol (flip to follow). Else slough (any card, any face).
  - Reveal: among followers (incl. the leader), highest HIDDEN pip wins. Ties
    impossible. Winner captures all cards, leads next.

GLEAN scoring: at round end, for each of the 9 symbols, whoever captured the
most cards carrying it (either face) scores that symbol's pip (1..9).
Ties for a symbol's majority: nobody scores it (deadlock).

INFORMATION SET. Bots are given a View, which holds only what a player at the
table can see: their own hand, the SHOWN side of each card in the current
trick, both sides of every captured card (harvests are open), and who has
failed to follow which sign. The hidden side of a card in the current trick is
not in the View, so no bot can use it. (Until December 2026 it was passed to
followers and the skilled bot used it; figures published before then are void.)
Not modelled: glimpses of card backs during the deal or in rivals' hands.

Bots. All but Random and Planner lead the same way (the sign they hold most
of, with the highest pip hidden) and slough the same way (least wanted card):
  Grab    — always the follower hiding the highest pip. "Just win tricks."
  Contest — if the trick looks worth winning, the cheapest follower that is
            probably (>=50%) ahead; otherwise ducks with the lowest. This is
            the published skilled bot with the hidden numbers replaced by a
            count of the cards that could be there.
  GrabOrDuck — if the trick looks worth winning, the highest follower;
            otherwise the lowest. Differs from Grab only by ducking.
  Duck    — always the lowest follower (a deliberately bad line).
  Planner — imagines deals that fit its View, plays each legal card out with
            everybody playing Grab, and picks the best average. A rough
            ceiling. PlanLead and PlanFollow use it for leads only, or for all
            other cards only, to show where the skill is.

Run:  python glean_sim.py                  (a minute or two on 4 cores)
      python glean_sim.py --planner 1000   (adds the Planner; some minutes)

What the sim CANNOT model: whether 9 simultaneous majorities are trackable at
a real table; whether the captures feel meaningful; teaching.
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
# cards. voids: per player, signs they could not follow.
View = namedtuple("View", "me n hand led trick piles voids")


def other(card, shown):
    return card[1] if card[0] == shown else card[0]


# ─── Scoring ──────────────────────────────────────────────────────────────────

def score_round(piles):
    """Returns (scores, signs claimed)."""
    counts = [[0] * 10 for _ in piles]
    for row, pile in zip(counts, piles):
        for a, b in pile:
            row[a] += 1
            row[b] += 1
    scores = [0] * len(piles)
    claimed = []
    for s in SYMBOLS:
        held = [row[s] for row in counts]
        best = max(held)
        if held.count(best) == 1:
            scores[held.index(best)] += s
            claimed.append(s)
    return scores, claimed


# ─── What a player can work out ───────────────────────────────────────────────

def unseen_partners(view, sign):
    """Pips that could be behind a card showing `sign`, as far as I know."""
    gone = set(view.hand)
    for pile in view.piles:
        gone.update(pile)
    return [p for p in SYMBOLS
            if p != sign and tuple(sorted((p, sign))) not in gone]


def chance_beaten(view, pip, unseen):
    """Chance that a follower already on the table hides more than `pip`,
    treating every unseen card with the led sign as equally likely."""
    k = sum(1 for _, shown in view.trick if shown == view.led)
    lower = sum(1 for p in unseen if p < pip)
    return 1 - comb(lower, k) / comb(len(unseen), k)


def wants(view):
    """Per sign: its pip if its majority is still open to me, else 0."""
    counts = [Counter(s for c in pile for s in c) for pile in view.piles]
    out = {}
    for s in SYMBOLS:
        held = [c[s] for c in counts]
        mine = held.pop(view.me)
        rival = max(held)
        left = 8 - mine - sum(held)
        settled = mine - rival > left or mine + left < rival
        out[s] = 0 if settled else s
    return out


def trick_value(view, want, unseen):
    """Expected want of the cards on the table. Shown signs are known; each
    hidden sign is averaged over the cards that could be there."""
    value = 0
    for _, shown in view.trick:
        value += want[shown]
        behind = unseen if shown == view.led else [
            p for p in unseen_partners(view, shown) if p != view.led]
        if behind:
            value += sum(want[p] for p in behind) / len(behind)
    return value


# ─── Bots ─────────────────────────────────────────────────────────────────────

CONTEST_THRESHOLD = 7  # min trick value worth spending a winning card on


def random_lead(view, rng):
    card = rng.choice(view.hand)
    return card, rng.choice(card)


def random_follow(view, rng):
    followers = [c for c in view.hand if view.led in c]
    return (rng.choice(followers), view.led) if followers else random_lead(view, rng)


def strong_lead(view, rng):
    """Lead the sign you hold most of with a strong (high-hidden) card."""
    want = wants(view)
    held = Counter(s for c in view.hand for s in c)
    sign = max(held, key=lambda s: (held[s] * (1 + 0.1 * want[s]), s))
    card = max((c for c in view.hand if sign in c), key=lambda c: other(c, sign))
    return card, sign


def make_follow(mode):
    def follow(view, rng):
        followers = [c for c in view.hand if view.led in c]
        if not followers:
            want = wants(view)
            card = min(view.hand,
                       key=lambda c: want[c[0]] + want[c[1]] + sum(c) * 0.01)
            return card, min(card)
        followers.sort(key=lambda c: other(c, view.led))
        low, high = followers[0], followers[-1]
        if mode == "duck" or low == high:
            return low, view.led
        if mode == "grab":
            return high, view.led
        unseen = unseen_partners(view, view.led)
        want = wants(view)
        table = trick_value(view, want, unseen)
        for card in followers if mode == "contest" else [high]:
            pip = other(card, view.led)
            if chance_beaten(view, pip, unseen) <= 0.5:
                worth = table + want[pip] + want[view.led]
                if worth >= CONTEST_THRESHOLD:
                    return card, view.led
                break
        return low, view.led
    return follow


# ─── Planner ──────────────────────────────────────────────────────────────────

PLANNER_DEALS = 40


def imagine(view, rng):
    """One random deal that fits the View: (cards in the trick, hands).
    Known voids are respected unless that proves impossible."""
    gone = set(view.hand)
    for pile in view.piles:
        gone.update(pile)
    pool = [c for c in DECK if c not in gone]
    played = [p for p, _ in view.trick]
    size = len(view.hand)
    for attempt in range(60):
        rng.shuffle(pool)
        rest = pool[:]
        played_cards = []
        for _, shown in view.trick:
            card = next((c for c in rest if shown in c
                         and (shown == view.led or view.led not in c)), None)
            if card is None:
                break
            rest.remove(card)
            played_cards.append(card)
        if len(played_cards) < len(view.trick):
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
            return played_cards, hands
    raise RuntimeError("no deal fits the view")


def playout(view, card, shown, played_cards, hands):
    """Finish the round with everybody playing Grab. Returns the scores."""
    n = view.n
    hands = [h[:] for h in hands]
    hands[view.me].remove(card)
    piles = [pile[:] for pile in view.piles]
    leader = view.trick[0][0] if view.trick else view.me
    led = view.led if view.trick else shown
    on_table = [(p, s, c) for (p, s), c in zip(view.trick, played_cards)]
    on_table.append((view.me, shown, card))
    while True:
        for i in range(len(on_table), n):
            p = (leader + i) % n
            followers = [c for c in hands[p] if led in c]
            if followers:
                c = max(followers, key=sum)     # same led sign, so highest pip
                on_table.append((p, led, c))
            else:
                c = min(hands[p], key=sum)
                on_table.append((p, c[0], c))
            hands[p].remove(c)
        winner = max((c[0] + c[1], p) for p, s, c in on_table if s == led)[1]
        piles[winner].extend(c for _, _, c in on_table)
        if not hands[winner]:
            return score_round(piles)[0]
        leader = winner
        held = [0] * 10
        for a, b in hands[leader]:
            held[a] += 1
            held[b] += 1
        led = max(SYMBOLS, key=lambda s: (held[s] * (10 + s), s))
        c = max((c for c in hands[leader] if led in c), key=sum)
        hands[leader].remove(c)
        on_table = [(leader, led, c)]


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
        played_cards, hands = imagine(view, rng)
        for i, (card, shown) in enumerate(options):
            scores = playout(view, card, shown, played_cards, hands)
            mine = scores[view.me]
            totals[i] += mine - (sum(scores) - mine) / (view.n - 1)
    return options[max(range(len(options)), key=totals.__getitem__)]


BOTS = {
    "Random": (random_lead, random_follow),
    "Grab": (strong_lead, make_follow("grab")),
    "Contest": (strong_lead, make_follow("contest")),
    "GrabOrDuck": (strong_lead, make_follow("grab or duck")),
    "Duck": (strong_lead, make_follow("duck")),
    "Planner": (planner_choose, planner_choose),
    # Planner for one kind of decision only, Grab for the rest.
    "PlanLead": (planner_choose, make_follow("grab")),
    "PlanFollow": (strong_lead, planner_choose),
}


# ─── Game runner ──────────────────────────────────────────────────────────────

def run_round(names, rng, log=None):
    """Play one round. Returns (scores, signs claimed, tricks won, deal)."""
    n = len(names)
    deck = DECK[:]
    rng.shuffle(deck)
    h = HAND_SIZE[n]
    hands = [deck[i * h:(i + 1) * h] for i in range(n)]
    deal = [h[:] for h in hands]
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
            cards.append(card)
        winner = max((other(card, led), pid)
                     for (pid, shown), card in zip(trick, cards)
                     if shown == led)[1]
        tricks_won[winner] += 1
        piles[winner].extend(cards)
        leader = winner

    scores, claimed = score_round(piles)
    return scores, claimed, tricks_won, deal


# ─── Experiments ──────────────────────────────────────────────────────────────

def mirror(job):
    _, n, name, games, seed = job
    rng = random.Random(seed)
    seats = [0.0] * n
    c = Counter()
    for _ in range(games):
        scores, claimed, tricks, _ = run_round([name] * n, rng)
        best = max(scores)
        winners = [i for i in range(n) if scores[i] == best]
        for w in winners:
            seats[w] += 1 / len(winners) / games
        c["score"] += sum(scores) / n
        c["winning"] += best
        c["spread"] += best - min(scores)
        c["ties"] += len(winners) > 1
        c["claimed"] += len(claimed)
        c["crown"] += 9 in claimed
        # outright most tricks AND outright top score
        top = max(tricks)
        c["most tricks won"] += (tricks.count(top) == 1 and winners == [tricks.index(top)])
    return {k: v / games for k, v in c.items()}, seats


def one_against(job):
    """One `hero` among `field` bots, rotating through the seats.
    Returns (win share x n, hero score, average rival score)."""
    _, n, hero, field, games, seed = job
    rng = random.Random(seed)
    wins = mine = theirs = 0
    for g in range(games):
        seat = g % n
        names = [field] * n
        names[seat] = hero
        scores = run_round(names, rng)[0]
        best = max(scores)
        if scores[seat] == best:
            wins += 1 / scores.count(best)
        mine += scores[seat]
        theirs += (sum(scores) - scores[seat]) / (n - 1)
    return wins / games * n, mine / games, theirs / games


def strongest_hand(job):
    """Degeneration check: how often does the hand with the highest sum of
    better pips win, when everybody plays `name`? Returns win share x n."""
    _, n, name, games, seed = job
    rng = random.Random(seed)
    wins = 0
    for _ in range(games):
        scores, _, _, deal = run_round([name] * n, rng)
        strength = [sum(max(c) for c in hand) for hand in deal]
        strong = strength.index(max(strength))
        best = max(scores)
        if scores[strong] == best:
            wins += 1 / scores.count(best)
    return wins / games * n


def decisions(job):
    """How often does a follower have a choice, and does Contest use it?"""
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
            c["contest"] += BOTS["Contest"][1](view, rng) != (card, view.led)
            c["duck"] += BOTS["GrabOrDuck"][1](view, rng) != (card, view.led)
    for _ in range(games):
        run_round(["Grab"] * n, rng, log)
    return c


def planner_departures(job):
    """Share of the Planner's real follow choices where it did not play Grab."""
    _, n, games, seed = job
    rng = random.Random(seed)
    c = Counter()

    def log(name, view, card):
        if name == "Planner":
            pips = sorted(other(x, view.led) for x in view.hand if view.led in x)
            if len(pips) > 1:
                c["choice"] += 1
                c["not high"] += other(card, view.led) != pips[-1]
    for g in range(games):
        names = ["Grab"] * n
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
    mirrors = ("Contest", "Grab")
    pairs = [("Contest", "Random"), ("GrabOrDuck", "Random"), ("Grab", "Random"),
             ("Duck", "Random"), ("Contest", "Grab"), ("GrabOrDuck", "Grab"),
             ("Duck", "Grab"), ("Grab", "Contest")]
    print(f"GLEAN · {a.games} rounds per line · seed {a.seed} · "
          "bots see only what a player can see")
    with Pool() as pool:
        for n in (3, 4, 6):
            print(f"\n── {n} PLAYERS · {HAND_SIZE[n]} cards each ──")
            jobs = [(mirror, n, b, a.games, a.seed) for b in mirrors]
            jobs += [(one_against, n, h, f, a.games, a.seed) for h, f in pairs]
            jobs += [(strongest_hand, n, b, a.games, a.seed)
                     for b in ("Random", *mirrors)]
            jobs += [(decisions, n, a.games // 10, a.seed)]
            out = pool.map(run_job, jobs, chunksize=1)
            for name, (m, seats) in zip(mirrors, out):
                print(f"  All {name}: avg score {m['score']:.1f}, winning "
                      f"{m['winning']:.1f}, margin {m['spread']:.1f}, ties "
                      f"{pct(m['ties'])}, signs claimed {m['claimed']:.2f}, Crown "
                      f"claimed {pct(m['crown'])}, most tricks wins outright "
                      f"{pct(m['most tricks won'])}\n    seats "
                      + " ".join(pct(s) for s in seats))
            print("  One bot against a table of others (1.00x = fair share):")
            for (h, f), (edge, mine, theirs) in zip(pairs, out[2:]):
                print(f"    {h:>10} vs {f:<7} {edge:.2f}x   score {mine:.1f} "
                      f"vs {theirs:.1f}")
            strong = out[2 + len(pairs):-1]
            print("  Strongest hand wins: " + ", ".join(
                f"{x:.2f}x if all {b}" for b, x in zip(("Random", *mirrors), strong)))
            c = out[-1]
            t, ch = c["turns"], c["choice"]
            print(f"  Follow turns: void {pct(c['void']/t)}, one legal card "
                  f"{pct(c['forced']/t)}, a choice {pct(ch/t)}")
            print(f"  On those choices Contest departs from Grab "
                  f"{pct(c['contest']/ch)}, GrabOrDuck {pct(c['duck']/ch)}")
            if a.planner:
                for hero, field in (("Planner", "Grab"), ("Planner", "Contest"),
                                    ("PlanLead", "Grab"), ("PlanFollow", "Grab")):
                    res = pool.map(run_job, split(one_against, (n, hero, field),
                                                  a.planner, a.seed, 20))
                    edge, mine, theirs = (sum(x) / len(res) for x in zip(*res))
                    print(f"    {hero:>10} vs {field:<7} {edge:.2f}x   score "
                          f"{mine:.1f} vs {theirs:.1f}   ({a.planner} rounds)",
                          flush=True)
                res = pool.map(run_job, split(planner_departures, (n,),
                                              a.planner // 4, a.seed, 20))
                c = sum(res, Counter())
                print(f"  Planner follows with something other than its highest "
                      f"card on {pct(c['not high'] / c['choice'])} of choices")


if __name__ == "__main__":
    main()
