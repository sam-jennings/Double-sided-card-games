# GLEAN — Design Analysis

*How the accumulation trick-taker was validated by simulation. Companion to the rulebook; sibling to the BLIGHT analysis. Follows the analysis shape in [simulation-standards.md](../.kiro/steering/simulation-standards.md).*

> **Corrected December 2026.** The original skilled bot could see the hidden number of cards already played to the trick, which no player can. `glean_sim.py` now gives bots only what a player can see, and every figure below is from the corrected version. **What held:** sensible play beats random, scores spread well, ties are rare, the deal carries real weight. **What changed:** (1) choosing which tricks to contest, the way the original bot did it, is no better than grabbing every trick; the skill is mostly in what you *lead*. (2) Most of the first leader's disadvantage was the bot's peeking. (3) "Decisions outweigh the cards" is withdrawn. The original figures are kept beside the new ones.

---

## 1. The questions

GLEAN inherits a shared trick engine (lead a face, follow by either face, highest hidden pip wins) and adds **area-majority scoring**: each of the 9 signs is worth its pip to whoever gathered the most cards carrying it. The open questions before any table test:

1. **Does "highest hidden pip wins" degenerate?** Is the winner simply whoever was dealt high cards (low skill), or is *which trick to contest* a real lever?
2. **Is the skill gap healthy** (≥1.5× over random, the OUROBOROS standard)?
3. **Score distribution, tie rate, seat fairness** — is the majority scoring well-behaved?
4. **How does it behave at 3 / 4 / 6 players** (the clean-deal counts on 36 cards)?

## 2. Method

`glean_sim.py` models the full ruleset:

- 36-card deck (all pairs of 9 signs); pip = sign number 1–9.
- Even deals: 3P=12, 4P=9, 6P=6. Every card is gathered over the round.
- Lead any card/face; follow by showing the led sign (flip if needed) on either face; slough if void. Among followers, highest hidden pip wins. Winner gathers all cards, leads next.
- Scoring: per sign, most cards carrying it (either face) claims its pip; ties leave the sign unclaimed.

Bots see their own hand, the shown side of each card in the current trick, both sides of every harvested card, and who has failed to follow which sign. Nothing else. They remember all of it perfectly, which people won't.

- **Random** — uniform legal play (the mechanics floor).
- **Grab** — leads the sign it holds most of with its highest pip hidden, and always follows with its highest-hidden card. "Just win tricks."
- **Contest** — leads the same way. If the trick looks worth winning (*majority-aware*: the pips of still-winnable signs, clearing a threshold of 7), it plays the cheapest card that is probably (≥50%) ahead; otherwise it ducks with its lowest. This is the original skilled bot with the hidden numbers replaced by a count of the cards that could be there.
- **GrabOrDuck** — as Grab, but ducks when the trick doesn't look worth winning.
- **Duck** — always follows with its lowest card. A deliberately bad line.
- **Planner** — imagines 40 deals that fit what it can see, plays each legal card out with everybody else playing Grab, and picks the best average. A rough ceiling on skill, not a model of a person. **PlanLead** uses it only for leads and **PlanFollow** only for the other cards.

Volume: 20,000 rounds per line (1,000 for the Planner lines), seed 42: `python glean_sim.py --planner 1000`. The margin of error is about ±0.02× (up to ±0.15× for the Planner lines at 6P). No turn cap needed — trick games terminate by construction (one card per player per trick).

**A third diagnostic — the degeneration check.** To isolate the *engine* from bot skill, the sim also replays deals under **all-random** play and measures how often the "strongest hand" (highest sum of per-card maximum pips — a proxy for raw winning power) wins. If that figure is high, the deal decides the game, not the decisions. The corrected version repeats it with sensible bots.

**What the sim cannot model:** whether nine simultaneous majorities are trackable at a real table; whether the harvest counting is frictionless; whether the captures *feel* rewarding; teaching.

## 3. Results

### 3.1 Skill floor — sensible play beats random

One bot against a table of Random, as a multiple of a fair share of wins:

| Players | Original (void) | Contest, corrected | Grab |
|---|---|---|---|
| 3 | 1.74× | **1.60×** | 1.64× |
| 4 | 1.67× | **1.56×** | 1.60× |
| 6 | 1.49× | **1.43×** | 1.45× |

As [SKILL_GAP_METHOD.md](../Project/SKILL_GAP_METHOD.md) says, this is only a floor: beating random play doesn't show that the game has decisions.

### 3.2 Where the skill is — the lead, more than which trick to contest

One bot against a table of Grab, everybody with the same information:

| Players | Contest | GrabOrDuck | Duck | PlanFollow | PlanLead | Planner |
|---|---|---|---|---|---|---|
| 3 | 0.92× | 1.03× | 0.88× | 1.26× | 2.00× | **2.13×** |
| 4 | 0.97× | 1.04× | 0.88× | 1.19× | 2.10× | **2.14×** |
| 6 | 0.99× | 1.02× | 0.87× | 1.36× | 2.13× | **2.33×** |

- **Simple contest-or-duck play gains almost nothing.** Winning cheaply loses to grabbing, and ducking only the worthless tricks is worth 2–4%. The decision the rules call the main one looks thin to anyone following a rule of thumb.
- **The game still rewards thought.** The Planner wins more than twice its share, and nearly as much against a table of Contest (2.07× / 1.98× / 2.22×). It follows with something other than its highest card on 46% / 47% / 40% of its real choices.
- **Almost all of that comes from leading.** Leading your longest sign with your strongest card, as the tips suggest, is far from the best lead.
- **How often there is a choice.** A follower has two or more legal cards on 32% / 22% / 13% of turns at 3 / 4 / 6 players.

### 3.3 The degeneration check — the deal matters

How often the strongest hand wins, as a multiple of a fair share:

| Players | All Random (original) | All Random | All Contest | All Grab |
|---|---|---|---|---|
| 3 | 1.56× | 1.56× | 1.55× | 1.61× |
| 4 | 1.66× | 1.72× | 1.73× | 1.78× |
| 6 | 2.00× | 2.00× | 1.99× | 1.99× |

The engine **does** reward the deal, and sensible play doesn't dampen it. The original analysis concluded that decisions outweigh the cards because 1.74× beat 1.56× at 3P. The corrected skill figure is level with the deal at 3P (1.60×) and below it at 4P and 6P, so that claim is withdrawn. GLEAN is deal-sensitive, and that shapes two design choices:

- **Match play with a rotating lead** is core, not optional — one round per player, scores summed, so a strong deal is shared luck across the match.
- **The Passing variant** (pass 3 cards each round) is offered to soften deals further for groups that find the variance high.

### 3.4 Score distribution, ties, seat fairness

All-Contest table, per round:

| Players | Avg player score (of 45) | Avg margin (max−min) | Tie rate | First leader wins (original) | First leader, all Contest | First leader, all Grab | Fair share |
|---|---|---|---|---|---|---|---|
| 3 | 12.5 | 24.0 | 2.2% | 28.2% | 33.6% | 31.4% | 33.3% |
| 4 | 9.7 | 23.6 | 2.6% | 20.5% | 23.8% | 22.4% | 25.0% |
| 6 | 6.7 | 23.4 | 2.5% | 14.3% | 15.8% | 15.4% | 16.7% |

- **Healthy spread** — winning margins are decisive, scores are not bunched.
- **Tie rate ~2.5%** — the tiebreak rarely decides.
- **The first leader is at most slightly disadvantaged**, by 0–3 points of win rate rather than the 5 first reported. Later players only looked so much better because they could see the leader's hidden number. The rotating lead covers what is left.

## 4. Design decisions adopted (v1.0)

1. **Match play, one round per player, rotating the first lead** — smooths both the deal-sensitivity (§3.3) and any small first-leader penalty (§3.4).
2. **Area-majority scoring with deadlock-on-tie** — the validated scoring; deadlocking a sign 4–4 denies its points to all, a real defensive lever.
3. **Harvest piles kept public and examinable both sides** — majorities count both faces, so the pile must be a re-readable registry, not a memory test (per [physical-handling.md](../.kiro/steering/physical-handling.md)). No hidden-face memory burden.
4. **The Passing and Partners variants** documented for variance control and larger counts.
5. **Plunder** retained as a teaching scaffold — explicitly *not* sim-validated. **Revised after the first table test (June 2026):** the original pip-sum Plunder (score both pips of every captured card) was dropped — totals ran to ~110 a round, the arithmetic was unpleasant, and high pips dominated winning and scoring at once. Plunder is now **proto-majority** (most cards of a sign = 1 point, max 9), which removes the large numbers and teaches the majority count directly. See [GLEAN_playtest_01.md](GLEAN_playtest_01.md).

## 5. Caveats for the first table test

The sim certifies the floor: GLEAN terminates, rewards careful planning, and is roughly seat-fair. It also shows that the deal carries real weight. It cannot tell us:

- **Is counting nine simultaneous majorities frictionless** at the table, or does flipping through harvests to settle each sign drag? This is the single biggest open question — if it drags, the table may prefer Plunder, which would change the game's identity.
- **Does the deal-sensitivity feel fair** across a match, or do strong opening hands sour the early rounds before the totals even out?
- **Do the captures feel meaningful** turn to turn, or does the majority payoff feel too deferred to the end?
- **Do players find good leads?** That is where the sim says the skill is (§3.2). If the table settles into "lead my longest sign, then grab everything", the game may feel automatic even though better play exists.

Per [playtesting.md](../.kiro/steering/playtesting.md), these are table questions, not sim questions. The recommended first session is 3P (the most real choices per turn), played as a full match, watching the harvest-counting friction above all.

---

*Analysis date: June 2026; corrected December 2026. Sim: `glean_sim.py`, 20,000 rounds per line (1,000 for the Planner), seed 42.*
