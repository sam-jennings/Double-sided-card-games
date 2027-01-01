#!/usr/bin/env python3
"""GOLEM simulator: a co-operative boss fight against an 18-card blow-deck.

Models the July 2026 concept (Golem/GOLEM_concept.md) and sweeps its unchosen
settings. Run one configuration set at a time; nothing here runs in parallel.

    python golem_sim.py --baseline          # the concept as written, all bots
    python golem_sim.py --sweep solo        # solo grid (hand, breach/critical limits, armor)
    python golem_sim.py --sweep duo         # 2-player grid (deck size, talk, limits, armor)
    python golem_sim.py --lookahead         # Monte Carlo bot on the recommended settings
    python golem_sim.py --density           # decision density on the recommended settings
    python golem_sim.py --recommended       # headline table for the recommended settings

Ruleset modelled (one blow):
  * The top blow-card shows sign X. Its other side Y is pressed to the next card.
  * Players may parry with one hand card that has X on it. It goes to station X
    as armor (showing X). The blow-card is spent.
  * Unparried: the blow-card goes to station X as an upright breach.
    The station falls on its B-th breach (loss).
  * Either way the blow-card's other side Y is now seen: the follow-through.
    If station Y holds an upright breach, turn one sideways: a critical.
    With armor='shield', an armor card at Y is discarded instead (it takes the hit).
    The C-th critical is a loss.
  * Survive all D blows: win. Breaches taken grade the win.

Information: every card on the table (stations, spent pile) may be picked up and
looked at, so resolved cards are public. A bot sees its own hand (both sides),
every resolved card, and the shown side of the current blow. Nothing else: not the
set-aside cards, not the rest of the blow-deck, not a silent partner's hand.
"""
import argparse
import itertools
import math
import random
import statistics
import time

SIGNS = list(range(1, 10))
CARDS = list(itertools.combinations(SIGNS, 2))          # index -> (a, b)
NCARD = len(CARDS)                                      # 36
ALL = (1 << NCARD) - 1
SM = {s: sum(1 << i for i, c in enumerate(CARDS) if s in c) for s in SIGNS}


def other(i, s):
    a, b = CARDS[i]
    return b if a == s else a


def bits(mask):
    while mask:
        low = mask & -mask
        yield low.bit_length() - 1
        mask ^= low


def tail(n, q, k):
    """P(Binomial(n, q) >= k)."""
    if k <= 0:
        return 1.0
    if k > n or q <= 0:
        return 0.0
    if q >= 1:
        return 1.0
    return sum(math.comb(n, i) * q ** i * (1 - q) ** (n - i) for i in range(k, n + 1))


class Rules:
    def __init__(self, D=18, H=12, B=3, C=2, armor="record", mode="solo", ft="always"):
        self.D, self.H, self.B, self.C = D, H, B, C
        self.armor, self.mode = armor, mode          # mode: solo | pooled | notalk
        self.ft = ft                                  # always (concept) | unparried (a parry stops it)

    def label(self):
        return (f"{self.mode:6s} D={self.D:2d} H={self.H:2d} B={self.B} C={self.C} "
                f"armor={self.armor:6s} ft={self.ft}")


class State:
    """Table state shared by the real game and by lookahead rollouts."""
    __slots__ = ("up", "side", "armor", "crits", "public", "t", "over", "lost_by", "breaches")

    def __init__(self):
        self.up = [0] * 10
        self.side = [0] * 10
        self.armor = [0] * 10
        self.crits = 0
        self.public = 0
        self.t = 0
        self.over = False
        self.lost_by = None
        self.breaches = 0

    def copy(self):
        s = State.__new__(State)
        s.up, s.side, s.armor = self.up[:], self.side[:], self.armor[:]
        s.crits, s.public, s.t, s.over = self.crits, self.public, self.t, self.over
        s.lost_by, s.breaches = self.lost_by, self.breaches
        return s


def resolve(st, rules, blow, X, parry):
    """Apply one blow. `parry` is a card index or None. Returns nothing; sets st.over."""
    Y = other(blow, X)
    st.public |= 1 << blow
    if parry is not None:
        st.armor[X] += 1
        st.public |= 1 << parry
    else:
        st.up[X] += 1
        st.breaches += 1
        if st.up[X] + st.side[X] >= rules.B:
            st.over, st.lost_by = True, "breach"
            return
    if parry is not None and rules.ft == "unparried":
        st.t += 1
        return
    if st.up[Y] > 0:
        if rules.armor == "shield" and st.armor[Y] > 0:
            st.armor[Y] -= 1
        else:
            st.up[Y] -= 1
            st.side[Y] += 1
            st.crits += 1
            if st.crits >= rules.C:
                st.over, st.lost_by = True, "critical"
                return
    st.t += 1


def options(hand, X):
    return [None] + list(bits(hand & SM[X]))


# ---------------------------------------------------------------- bots

class RandomBot:
    name = "random"

    def choose(self, rng, rules, st, hand, X):
        return rng.choice(options(hand, X))


class NaiveBot:
    """Sensible beginner: always parry when you can, with any card that fits."""
    name = "naive"

    def choose(self, rng, rules, st, hand, X):
        opts = list(bits(hand & SM[X]))
        return rng.choice(opts) if opts else None


class StewardBot:
    """Counts the registry. Weighs a breach now against the card it would cost.

    u[s] = unseen cards carrying s (the current blow-card excluded).
    q    = chance that a given unseen card still arrives as a blow, with a given side up.
    Pass cost: chance the new upright breach is hit by a later follow-through
    (weighted by how few criticals are left) plus pressure towards the B-th breach.
    Parry cost: chance the card's other sign Z then runs short, times what a breach at Z would cost.
    counting=False replaces every u[s] by the average: the same bot without counting.
    """

    def __init__(self, counting=True, wc=1.0, wb=0.6, w0=0.15, wr=1.0):
        self.counting, self.wc, self.wb, self.w0, self.wr = counting, wc, wb, w0, wr
        self.name = "steward" if counting else "steward-nocount"

    def _view(self, rules, st, hand, X):
        unseen = ALL & ~(st.public | hand)
        pool = unseen.bit_count() - 1
        left = rules.D - st.t - 1
        q = 0.5 * left / pool if pool > 0 else 0.0
        u = [0] * 10
        for s in SIGNS:
            u[s] = (unseen & SM[s]).bit_count() - (1 if s == X else 0)
        if not self.counting:
            avg = round(sum(u[1:]) / 9)
            u = [avg] * 10
        return u, q

    def _breach_cost(self, rules, st, s, u, q):
        total = st.up[s] + st.side[s] + 1
        if total >= rules.B:
            return 1e6
        slack = rules.C - st.crits
        hit = tail(u[s], q, st.up[s] + 1)
        if rules.armor == "shield" and st.armor[s] > 0:
            hit = tail(u[s], q, st.up[s] + 1 + st.armor[s])
        press = tail(u[s], q, rules.B - total)
        return self.wc * hit / slack + self.wb * press + self.w0

    def costs(self, rules, st, hand, X):
        u, q = self._view(rules, st, hand, X)
        out = {None: self._breach_cost(rules, st, X, u, q)}
        if rules.ft == "unparried":
            # Only a breach follows through, so the pressed side of THIS blow matters.
            # Candidates: unseen cards with X on them; the other sign is where it lands.
            unseen = ALL & ~(st.public | hand)
            cand = [other(c, X) for c in bits(unseen & SM[X])]
            if not self.counting:
                cand = [s for s in SIGNS if s != X]
            exposed = [s for s in cand if st.up[s] > 0 and not (rules.armor == "shield" and st.armor[s] > 0)]
            risk = len(exposed) / len(cand) if cand else 0.0
            slack = rules.C - st.crits
            out[None] += risk * (50.0 if slack == 1 else 2.0 * self.wc / slack)
        for c in bits(hand & SM[X]):
            Z = other(c, X)
            spares = (hand & SM[Z]).bit_count() - 1
            short = tail(u[Z], q, spares + 1)
            zc = min(self._breach_cost(rules, st, Z, u, q), 3.0)
            out[c] = self.wr * short * zc
        return out

    def choose(self, rng, rules, st, hand, X):
        cs = self.costs(rules, st, hand, X)
        best = min(cs.values())
        return rng.choice([o for o, v in cs.items() if v <= best + 1e-12])


class LookaheadBot:
    """Monte Carlo: for each option, sample K worlds consistent with what the bot
    has seen, play the rest out with StewardBot, keep the option that wins most."""

    def __init__(self, K=24):
        self.K = K
        self.name = f"lookahead{K}"
        self.roll = StewardBot()
        self.last_spread = 0.0

    def choose(self, rng, rules, st, hand, X):
        opts = options(hand, X)
        if len(opts) == 1:
            self.last_spread = 0.0
            return None
        unseen = ALL & ~(st.public | hand)
        cur_pool = list(bits(unseen & SM[X]))
        left = rules.D - st.t - 1
        worlds = []
        for _ in range(self.K):
            cur = rng.choice(cur_pool)
            rest = list(bits(unseen & ~(1 << cur)))
            deck = rng.sample(rest, min(left, len(rest)))
            worlds.append((cur, [(c, rng.choice(CARDS[c])) for c in deck]))
        score = {}
        for o in opts:
            tot = 0.0
            for cur, deck in worlds:
                tot += self._rollout(rng, rules, st, hand, X, o, cur, deck)
            score[o] = tot / self.K
        best = max(score.values())
        self.last_spread = best - min(score.values())
        return rng.choice([o for o, v in score.items() if v >= best - 1e-12])

    def _rollout(self, rng, rules, st, hand, X, o, cur, deck):
        s = st.copy()
        h = hand
        if o is not None:
            h &= ~(1 << o)
        resolve(s, rules, cur, X, o)
        for blow, x in deck:
            if s.over:
                break
            p = self.roll.choose(rng, rules, s, h, x)
            if p is not None:
                h &= ~(1 << p)
            resolve(s, rules, blow, x, p)
        if s.over:
            return s.t / (rules.D * 10.0)          # partial credit for lasting longer
        return 1.0 + (rules.D - s.breaches) / (rules.D * 10.0)


# ---------------------------------------------------------------- game

def play(rules, bot, rng, log=None, deal_rng=None):
    """deal_rng shuffles the deck; rng drives the bot. Separate, so every bot meets the same deals."""
    deal_rng = deal_rng or rng
    deck = list(range(NCARD))
    deal_rng.shuffle(deck)
    blows = [(c, deal_rng.choice(CARDS[c])) for c in deck[:rules.D]]
    rest = deck[rules.D:]
    held = rest[:rules.H]
    if rules.mode == "notalk":
        half = rules.H // 2
        hands = [sum(1 << c for c in held[:half]), sum(1 << c for c in held[half:])]
    else:
        hands = [sum(1 << c for c in held)]
    st = State()
    parries = [0, 0]
    for blow, X in blows:
        if rules.mode == "notalk":
            lead = st.t % 2
            order = (lead, 1 - lead)
        else:
            order = (0,)
        choice, who = None, None
        for p in order:
            n_opts = len(options(hands[p], X))
            choice = bot.choose(rng, rules, st, hands[p], X)
            if log is not None:
                log.append((n_opts, choice is None and n_opts > 1, getattr(bot, "last_spread", None)))
            if choice is not None:
                who = p
                break
        if choice is not None:
            hands[who] &= ~(1 << choice)
            parries[who] += 1
        resolve(st, rules, blow, X, choice)
        if st.over:
            break
    return {"win": not st.over, "t": st.t + (0 if not st.over else 0), "breaches": st.breaches,
            "crits": st.crits, "lost_by": st.lost_by, "parries": parries,
            "blows": st.t if st.over else rules.D}


def run(rules, bot, n, seed):
    rng = random.Random(seed)
    res = [play(rules, bot, rng, deal_rng=random.Random(seed * 1_000_003 + i)) for i in range(n)]
    wins = [r for r in res if r["win"]]
    out = {
        "win": len(wins) / n,
        "blows": statistics.mean(r["blows"] for r in res),
        "breach_loss": sum(r["lost_by"] == "breach" for r in res) / n,
        "crit_loss": sum(r["lost_by"] == "critical" for r in res) / n,
        "win_breaches": statistics.mean(r["breaches"] for r in wins) if wins else float("nan"),
        "win_breach_list": [r["breaches"] for r in wins],
        "parries": [sum(r["parries"][0] for r in res), sum(r["parries"][1] for r in res)],
        "n": n,
    }
    return out


def row(rules, bots, n, seed):
    cells = []
    data = {}
    for b in bots:
        r = run(rules, b, n, seed)
        data[b.name] = r
        cells.append(f"{b.name}={r['win']*100:5.1f}%")
    return data, "  ".join(cells)


def ratio(a, b):
    return a / b if b > 0 else float("inf")


# ---------------------------------------------------------------- commands

def cmd_baseline(n, seed):
    print("== The concept as written: D=18, solo hand 12, 2P 9+9, B=3 (third breach), C=2 (second critical), armor is a record ==")
    bots = [RandomBot(), NaiveBot(), StewardBot(counting=False), StewardBot()]
    for mode, H in (("solo", 12), ("pooled", 18), ("notalk", 18)):
        rules = Rules(D=18, H=H, B=3, C=2, armor="record", mode=mode)
        print(rules.label(), f"({n} games each)")
        for b in bots:
            r = run(rules, b, n, seed)
            print(f"   {b.name:16s} win {r['win']*100:5.1f}%  blows survived {r['blows']:5.2f}/18  "
                  f"lost to breach {r['breach_loss']*100:5.1f}%  to critical {r['crit_loss']*100:5.1f}%  "
                  f"breaches in a win {r['win_breaches']:.2f}")


def cmd_sweep(which, n, seed):
    bots = [RandomBot(), NaiveBot(), StewardBot(counting=False), StewardBot()]
    if which == "deck":
        # Every card is used: the GOLEM takes D, the players hold the other 36 - D.
        grid = [Rules(D, 36 - D, B, C, a, m, "unparried") for m in ("pooled", "notalk")
                for D in (19, 20, 21, 22) for B in (3,) for C in (2, 3) for a in ("record", "shield")]
    elif which == "solo":
        grid = [Rules(18, H, B, C, a, "solo", f) for f in ("always", "unparried")
                for H in (12, 14, 16, 18) for B in (3, 4) for C in (2, 3) for a in ("record", "shield")]
    else:
        grid = [Rules(D, 36 - D, B, C, a, m, f) for f in ("always", "unparried")
                for m in ("pooled", "notalk") for D in (18, 21)
                for B in (3, 4) for C in (2, 3) for a in ("record", "shield")]
    print(f"== Sweep {which}: {n} games per bot per row; win % by bot; ratios are steward / naive and steward / random ==")
    t0 = time.time()
    for rules in grid:
        data, cells = row(rules, bots, n, seed)
        st, nv, rd = data["steward"]["win"], data["naive"]["win"], data["random"]["win"]
        print(f"{rules.label()}  {cells}  st/naive {ratio(st, nv):5.2f}  st/rand {ratio(st, rd):6.2f}  "
              f"st blows {data['steward']['blows']:5.2f}")
    print(f"({time.time() - t0:.0f} s)")


# Recommended in GOLEM_design_analysis.md: the GOLEM takes 20, the players hold the other 16
# (solo: all 16; two players: 8 each, hands open), third breach or second critical loses,
# armor does nothing, and only an unparried blow follows through.
# Solo and open-handed two-player play are the same game to the simulator (one pooled hand).
RECOMMENDED = {
    "solo": Rules(20, 16, 3, 2, "record", "solo", "unparried"),
    "duo-open": Rules(20, 16, 3, 2, "record", "pooled", "unparried"),
    "duo-silent": Rules(20, 16, 3, 2, "record", "notalk", "unparried"),
}


def cmd_recommended(n, seed):
    bots = [RandomBot(), NaiveBot(), StewardBot(counting=False), StewardBot()]
    for key, rules in RECOMMENDED.items():
        print(f"== {key}: {rules.label()} ({n} games each) ==")
        for b in bots:
            r = run(rules, b, n, seed)
            wb = r["win_breach_list"]
            dist = {k: wb.count(k) for k in sorted(set(wb))}
            extra = ""
            if rules.mode == "notalk":
                p0, p1 = r["parries"]
                extra = f"  parries by seat {p0}/{p1}"
            print(f"   {b.name:16s} win {r['win']*100:5.1f}%  blows {r['blows']:5.2f}  "
                  f"breach-loss {r['breach_loss']*100:5.1f}%  crit-loss {r['crit_loss']*100:5.1f}%  "
                  f"breaches in wins {dist}{extra}")


def parse_config(text):
    """mode,D,H,B,C,armor,ft  e.g. solo,18,14,3,2,record,unparried"""
    m, D, H, B, C, a, f = text.split(",")
    return Rules(int(D), int(H), int(B), int(C), a, m, f)


def cmd_lookahead(n, seed, K, configs=None):
    items = [(c, parse_config(c)) for c in configs] if configs else \
        [(k, RECOMMENDED[k]) for k in ("solo", "duo-open")]
    for key, rules in items:
        t0 = time.time()
        bot = LookaheadBot(K)
        r = run(rules, bot, n, seed)
        base = run(rules, StewardBot(), n, seed)
        nv = run(rules, NaiveBot(), n, seed)
        rd = run(rules, RandomBot(), n, seed)
        print(f"== {key}: {rules.label()}  {bot.name}: win {r['win']*100:5.1f}%  blows {r['blows']:5.2f}  "
              f"| same {n} deals: steward {base['win']*100:5.1f}%  naive {nv['win']*100:5.1f}%  "
              f"random {rd['win']*100:5.1f}%  | look/naive {ratio(r['win'], nv['win']):.2f}  "
              f"look/random {ratio(r['win'], rd['win']):.2f}  [{time.time() - t0:.0f} s]")


def cmd_density(n, seed, K):
    for key in ("solo",):                  # open-handed duo is the same game to the simulator
        rules = RECOMMENDED[key]
        rng = random.Random(seed)
        bot = LookaheadBot(K)
        log = []
        for _ in range(n):
            play(rules, bot, rng, log)
        total = len(log)
        multi = [e for e in log if e[0] >= 2]
        matters = [e for e in multi if e[2] is not None and e[2] >= 0.10]
        passes = [e for e in multi if e[1]]
        print(f"== {key}: decision density over {total} blows ({n} games, {bot.name}) ==")
        print(f"   legal options per blow (pass included): mean {statistics.mean(e[0] for e in log):.2f}")
        print(f"   blows with a choice (>=2 options):       {len(multi)/total*100:5.1f}%")
        print(f"   ... where the options differ by >=10 win-points in lookahead: {len(matters)/max(1,len(multi))*100:5.1f}%")
        print(f"   ... where lookahead chose to take the breach though it could parry: {len(passes)/max(1,len(multi))*100:5.1f}%")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--baseline", action="store_true")
    ap.add_argument("--sweep", choices=["solo", "duo", "deck"])
    ap.add_argument("--recommended", action="store_true")
    ap.add_argument("--lookahead", action="store_true")
    ap.add_argument("--density", action="store_true")
    ap.add_argument("--games", type=int, default=2000)
    ap.add_argument("--K", type=int, default=24)
    ap.add_argument("--seed", type=int, default=2027)
    ap.add_argument("--config", action="append",
                    help="mode,D,H,B,C,armor,ft for --lookahead, e.g. solo,18,14,3,2,record,unparried")
    a = ap.parse_args()
    if a.baseline:
        cmd_baseline(a.games, a.seed)
    if a.sweep:
        cmd_sweep(a.sweep, a.games, a.seed)
    if a.recommended:
        cmd_recommended(a.games, a.seed)
    if a.lookahead:
        cmd_lookahead(a.games, a.seed, a.K, a.config)
    if a.density:
        cmd_density(a.games, a.seed, a.K)


if __name__ == "__main__":
    main()
