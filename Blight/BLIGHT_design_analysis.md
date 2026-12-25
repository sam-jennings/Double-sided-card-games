# BLIGHT — Design Analysis

*How the avoidance trick-taker was validated by simulation. Companion to the rulebook; sibling to the GLEAN analysis. Follows the analysis shape in [simulation-standards.md](../.kiro/steering/simulation-standards.md).*

> **Corrected December 2026.** The original skilled bot could see the hidden number of cards already played to the trick, which no player can. `blight_sim.py` now gives bots only what a player can see, and every figure below is from the corrected version. **What held:** sensible play clearly beats random, seats are fair, shooting the rot is rare. **What changed:** at 3–4 players the skill is mostly in what you *lead*, not in shedding a high card while following, which gains nothing on average. The original figures are kept beside the new ones in §3.1.

---

## 1. The questions

BLIGHT runs the **shared trick engine** (lead a face, follow by either face, highest hidden pip wins) but inverts the goal: a captured card's penalty is its **hidden-face pip**, and **lowest total penalty wins**. Open questions:

1. **Skill gap** — does ducking-and-shedding skill beat random play (≥1.5×)?
2. **Shoot-the-rot frequency** — how often does one player capture *every* trick (the shoot-the-moon equivalent)? Is the rule live or dead?
3. **Penalty distribution & seat fairness** — does anyone get crushed by seat position?
4. **Behaviour at 3 / 4 / 6 players.**

## 2. Method

`blight_sim.py` models the full ruleset (engine identical to GLEAN; scoring inverted):

- Captured card's penalty = its hidden (unshown) pip. Lowest total wins.
- **Shoot the rot:** winning every trick → shooter scores 0, all opponents score the round's total penalty.
- Note: the round's total penalty is **endogenous** — sum(shown) + sum(hidden) = 360 across the deck, so showing high faces lowers the table's total poison. Face choices matter.

Bots see their own hand, the shown side of each card in the current trick, both sides of every captured card, and who has failed to follow which sign. Nothing else. They remember all of it perfectly, which people won't.

- **Random** — uniform legal play.
- **Low** — leads a card hiding its lowest pip; follows with its lowest-hidden card; when void, sloughs its worst poison low side up. The naive-but-sensible line.
- **Shed** — as Low, but follows with the highest card that will *probably* (≥50%) lose. This is the original skilled bot with the hidden number replaced by a count of the cards that could be there. **SafeShed** wants to be 80% sure.
- **High** — as Low, but always follows with its highest card. A deliberately bad line.
- **Greedy** — always tries to *win* every trick, to test whether shooting the rot is achievable.
- **Planner** — imagines 40 deals that fit what it can see, plays each legal card out with everybody else playing Low, and picks the best average. A rough ceiling on skill, not a model of a person. **PlanLead** uses it only for leads and **PlanFollow** only for the other cards.

Volume: 20,000 rounds per line (2,000 for the Planner lines), seed 42: `python blight_sim.py --planner 2000`. The margin of error is about ±0.02× (±0.06× for the Planner lines). Trick games terminate by construction.

**What the sim cannot model:** whether ducking feels agonising or passive; whether a surprise hidden 9 reads as drama or a gotcha; whether the shoot *threat* is exciting; teaching.

## 3. Results

### 3.1 Skill floor — sensible play beats random

One bot against a table of Random, as a multiple of a fair share of wins:

| Players | Original (void) | Shed, corrected | Low |
|---|---|---|---|
| 3 | 2.02× | **1.87×** | 1.89× |
| 4 | 1.91× | **1.75×** | 1.78× |
| 6 | 1.41× | **1.36×** | 1.36× |

Seeing hidden numbers inflated the figures a little, not a lot. BLIGHT still beats GLEAN on this measure at 3–4P (GLEAN corrected: 1.60× / 1.56× / 1.43×), and 6P is still the thin one. As [SKILL_GAP_METHOD.md](../Project/SKILL_GAP_METHOD.md) says, this is only a floor: beating random play doesn't show that the game has decisions.

### 3.2 Where the skill is — the lead, more than the shed

One bot against a table of Low, everybody with the same information:

| Players | Shed | SafeShed | High | PlanFollow | PlanLead | Planner |
|---|---|---|---|---|---|---|
| 3 | 0.90× | 1.00× | 0.55× | 1.27× | 1.68× | **1.76×** |
| 4 | 0.88× | 0.99× | 0.50× | 1.25× | 1.41× | **1.52×** |
| 6 | 0.97× | 1.02× | 0.73× | 1.16× | 1.07× | **1.26×** |

- **Shedding on a guess loses.** Dumping a high card that will only *probably* lose is worse than always playing your lowest. Waiting until you are 80% sure breaks even. The original claim that "the duck-and-shed decision is high-leverage" rested on the bot knowing the answer, and is withdrawn.
- **The game still rewards thought.** The Planner beats careful Low players by a wide margin at 3–4P, and by about as much when the table plays Shed instead (1.78× / 1.61× / 1.32×). It follows with something other than its lowest card on 51% / 44% / 37% of its real choices, so "always play low" is not the answer.
- **At 3–4P most of that comes from leading.** Low's lead (the lowest number hidden) is the safe one the rulebook tips suggest. It is a sound beginner's line, but far from the best one.
- **How often there is a choice.** A follower has two or more legal cards on 46% / 33% / 17% of turns at 3 / 4 / 6 players. At 6P most follows are forced or free sloughs.

### 3.3 Seat fairness and shooting the rot

Seats, all-Shed table: 32.8 / 34.4 / 32.8% (3P), 24.7 / 25.9 / 25.3 / 24.1% (4P), 15.8–17.4% (6P). Near-flat, as before, so no pie rule is needed.

| Players | Shoots, sensible table | Greedy against Random | Greedy against Low |
|---|---|---|---|
| 3 | 0.0% | 0.9% | 3.6% |
| 4 | 0.0% | 1.2% | 3.6% |
| 6 | 0.0–0.1% | 1.6% | 4.6% |

Nobody shoots by accident. A bot that tries every round succeeds about 1% of the time against Random, and about 4% against a table that keeps ducking and never moves to stop it. Trying is still a bad bet: Greedy wins far less than its share. The rule stays: **a live, legal gamble that is rarely realised.**

### 3.4 Penalty distribution

| Players | Avg penalty/player | Avg spread (max−min) |
|---|---|---|
| 3 | 53.6 | 63.1 |
| 4 | 43.3 | 76.0 |
| 6 | 31.6 | 89.7 |

All-Shed table. Large spreads — the round clearly separates the careful from the careless (good for a decisive winner, and consistent with avoidance games where the loser "eats" a lot). The wide spread is why **match play** matters: a single bad round shouldn't sink a player, so penalties accumulate across a rotating-lead match and the lowest total wins.

## 4. Design decisions adopted (v1.0)

1. **Hidden-face penalty, lowest total wins** — the validated core.
2. **Rot pile stored penalty-face-up** — the critical handling fix. Because the penalty is the *hidden* face, storing captured cards as-played would force players to remember which face was down. Flipping each captured card to its penalty face turns the pile into a self-totalling, glanceable record (orientation-as-state, per [physical-handling.md](../.kiro/steering/physical-handling.md)) — no hidden-face memory.
3. **Shoot the rot retained** — rare (1–5% even when attempted) but a genuine threat that shapes play; kept as the iconic high note.
4. **Match play, rotating lead** — smooths the large per-round penalty spread (§3.4); seat fairness (§3.3) means no pie rule is needed.
5. **Only Crowns Bite** teaching variant and **Partners** mode documented; the simplified variant is a scaffold, not the validated game.

## 5. Caveats for the first table test

The sim certifies that BLIGHT terminates, rewards thought at 3–4P (§3.2), is seat-fair, and that shooting the rot is rare-but-possible. It cannot tell us:

- **Does ducking create satisfying agony or passive low-card-dumping?** The corrected sim makes this sharper: always following low is as good as simple shedding, and beating it takes real planning. The central feel question — avoidance games live or die on whether the dodge is tense.
- **Does eating a surprise hidden 9 read as dramatic reckoning or arbitrary gotcha?** The reveal is the emotional core; if it feels random, the game fails even with a good skill gap.
- **Is the shoot threat exciting when it so rarely comes off,** or does it feel like a rule that never fires? (Hearts says the threat alone is worth it — the table must confirm.)
- **Does the penalty-face-up rot pile** actually stay frictionless, and does the orientation flip get done reliably mid-game?

Per [playtesting.md](../.kiro/steering/playtesting.md), these are table questions. The recommended first session is 3P (the most real choices per turn), played as a full match, watching whether the dodge is tense, whether players find better leads than "hide my lowest" and whether the hidden-9 reveals land as theatre.

---

*Analysis date: June 2026; corrected December 2026. Sim: `blight_sim.py`, 20,000 rounds per line (2,000 for the Planner), seed 42.*
