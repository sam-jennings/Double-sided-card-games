# GOLEM — design analysis

*January 2027. Kiro. Simulator: [golem_sim.py](golem_sim.py). Concept: [GOLEM_concept.md](GOLEM_concept.md).*

**Verdict.** The concept as written works mechanically but gives counting almost nothing to do: a parry can't change the follow-through, so the pressed side of a blow never affects a decision. One rule change fixes that: **only an unparried blow follows through**. With that change, and with every card in play (the GOLEM takes 20, the players hold the other 16), the game ends every time, a counting player wins about 61% of games against 41% for a sensible beginner and 10% for random play, and counting alone is worth about 8 win points. That is sound enough for an Untested rulebook. A draft is on branch `golem-rulebook`; the game record, catalogue and website are unchanged.

Skill figures below follow [SKILL_GAP_METHOD.md](../Project/SKILL_GAP_METHOD.md): every bot sees only what a player sees, the headline comparison is thoughtful against naive-but-sensible, and random play is quoted as a floor only.

---

## 1. The open settings

The concept names three dials and leaves several rules unsaid.

| # | Setting | Concept says | Options simulated |
|---|---|---|---|
| 1 | Blow-deck size | 18 | 18, 19, 20, 21, 22 |
| 2 | Hand (players' cards) | solo 12 (6 set aside); 2P 9 + 9 | solo 12, 14, 16, 18; 2P all remaining cards |
| 3 | Breach limit per station | third breach loses | 3, 4 |
| 4 | Critical limit | second critical loses | 2, 3 |
| 5 | What armor does | laid at the station; no effect stated | none (a record only); "shield": an armor card at Y takes the follow-through instead of a breach |
| 6 | Does a parried blow follow through? | "either way" | always (concept); only when unparried |
| 7 | 2P hands: open or silent? | "hidden hands (standard)" | open (one pooled mind); silent (each plays alone, lead alternates) |
| 8 | A follow-through onto a station whose breaches are all already sideways | unsaid | sim: nothing happens (only an upright breach can be turned) |
| 9 | Victory grade by breaches | "graded by breaches taken" | tiers read off the sim |
| 10 | What players may look at | unsaid | sim: any card on the table may be lifted; hands are seen on both sides by their holder |

## 2. Handling risks (physical-handling checklist)

| Question | Answer under the concept | Risk and fix |
|---|---|---|
| What can each player see? | The top blow's shown sign; every station card's shown sign; both sides of their own hand. | None. |
| What can each player inspect? | Their hand (turn the fan round: its back shows the other sides). Table cards only if allowed. | **Allow lifting any table card.** Counting needs the other side of resolved cards. |
| What is meant to be hidden, and is it? | The blow-deck's pressed sides and order; partner's hand. | The stack hides the pressed side of the top card: it lies on the next card. Safe. **Partner's hand is not hidden:** a fan shows its other sides to whoever sits opposite. A "silent" 2P rule would leak half of every hand. **Fix: open hands.** |
| Is required state visible? | Breach counts and criticals (sideways cards) are visible. | **Armor and breaches both lie at station X showing X.** If armor has no effect, they are easy to confuse. **Fix: armor goes to the spent pile, not the station.** Stations then hold only breaches. |
| Can the table verify legality without memory? | A parry card shows X when played; a breach count is a card count. | Fine. |
| Counting load | The registry is bounded but the pressed sides of station and spent cards must be lifted to read. | Deliberate skill, optional (§4). **With 6 cards set aside (concept solo), counting is never exact.** Using all 36 cards makes it exact: every card you can't see is in the GOLEM. |
| Dealing the stack | Faces must be random. | Swirl the cards, then stack them without turning any. |

No handling bug is unfixable. All three fixes above are in the recommended rules.

## 3. Method

- **Ruleset.** One blow: see X; optionally parry with a hand card carrying X; otherwise the blow-card becomes an upright breach at station X (the B-th breach there loses). Then the follow-through Y: an upright breach at Y is turned sideways (the C-th critical loses). Setting 5 "shield" lets an armor card at Y take that hit. Setting 6 "unparried" skips the follow-through after a parry. Survive all D blows to win.
- **Bots.** All see their own hand, every resolved card (both sides) and the shown side of the current blow, and nothing else.
  - `random`: uniform over the legal options, taking the breach included.
  - `naive`: always parries when it can, with any card that fits. This is the sensible beginner.
  - `steward`: counts the registry. It weighs a breach (chance of a later follow-through onto it, pressure towards the station limit, and under "unparried" the chance that this blow's own pressed side hits a breach) against the cost of the card (the chance its other sign then runs short). Weights were set by hand once and not tuned per configuration.
  - `steward-nocount`: the same bot, but it assumes every sign is equally likely everywhere. **The difference between these two is what counting is worth.**
  - `lookahead32`: Monte Carlo. For each option it samples 32 worlds consistent with what it has seen, plays them out with `steward`, and keeps the best. Run on selected settings only.
- **Volume.** 2,000–4,000 games per bot per row; about 1.4 million games in the runs quoted here (Monte Carlo runs 500 games). Every bot meets the same deals in a row (the deal and the bot use separate random streams). Seed 2027.
- **Termination.** A game is exactly D blows or ends early on a loss, so it cannot stall. **Stall rate 0% in every configuration.**
- **Not modelled.** Table talk, a human's read of the forecast, misplays, and the time it takes to count.

## 4. Results

### 4.1 The concept as written (D = 18, follow-through either way, armor a record)

`python golem_sim.py --baseline --games 4000`

```
solo   D=18 H=12 B=3 C=2 armor=record ft=always (4000 games each)
   random           win   0.9%  blows survived  9.64/18  lost to breach  24.0%  to critical  75.1%  breaches in a win 7.59
   naive            win   9.0%  blows survived 13.04/18  lost to breach  40.4%  to critical  50.6%  breaches in a win 6.38
   steward-nocount  win  13.2%  blows survived 13.64/18  lost to breach  38.0%  to critical  48.8%  breaches in a win 6.30
   steward          win  14.3%  blows survived 13.58/18  lost to breach  35.1%  to critical  50.6%  breaches in a win 6.45
pooled D=18 H=18 B=3 C=2 armor=record ft=always (4000 games each)
   random           win   8.7%  blows survived 11.74/18  lost to breach  16.8%  to critical  74.6%  breaches in a win 4.86
   naive            win  57.7%  blows survived 16.29/18  lost to breach  23.2%  to critical  19.1%  breaches in a win 2.70
   steward-nocount  win  70.3%  blows survived 16.78/18  lost to breach  17.8%  to critical  11.9%  breaches in a win 2.20
   steward          win  72.3%  blows survived 16.81/18  lost to breach  16.6%  to critical  11.1%  breaches in a win 2.41
notalk D=18 H=18 B=3 C=2 armor=record ft=always (4000 games each)
   random           win  12.6%  blows survived 12.53/18  lost to breach  19.3%  to critical  68.2%  breaches in a win 4.52
   naive            win  56.7%  blows survived 16.27/18  lost to breach  23.6%  to critical  19.7%  breaches in a win 2.69
   steward-nocount  win  62.6%  blows survived 16.53/18  lost to breach  20.7%  to critical  16.7%  breaches in a win 2.51
   steward          win  57.6%  blows survived 16.27/18  lost to breach  19.7%  to critical  22.7%  breaches in a win 3.11
```

- **Solo with 12 cards is too hard:** the best bot wins 14%, and half of all games end on criticals the player could not influence.
- **2P is too easy for a sensible beginner** (58%), and counting adds **2 win points** (70.3% → 72.3%). The parry decision cannot see the pressed side, because the follow-through happens whether or not you parry. The concept's central claim, that the registry makes reading the GOLEM an earnable skill, does not hold under these rules.
- **Silent 2P hurts the counting bot** (57.6%, below its no-count twin): each player counts blind to half the cards. Combined with the fan leak in §2, silent hands are rejected.

### 4.2 The solo and 2P grids

`python golem_sim.py --sweep solo --games 2000` and `--sweep duo --games 2000` (64 rows each, 68 s and 79 s). Selected rows:

```
solo   D=18 H=12 B=3 C=2 armor=record ft=always  random=  0.8%  naive=  8.6%  steward-nocount= 12.3%  steward= 13.5%  st/naive  1.55  st/rand  16.81  st blows 13.55
solo   D=18 H=14 B=3 C=2 armor=record ft=always  random=  2.5%  naive= 24.1%  steward-nocount= 33.9%  steward= 36.0%  st/naive  1.50  st/rand  14.69  st blows 15.04
solo   D=18 H=16 B=3 C=2 armor=record ft=always  random=  4.2%  naive= 41.6%  steward-nocount= 55.1%  steward= 58.5%  st/naive  1.41  st/rand  13.75  st blows 16.18
solo   D=18 H=18 B=3 C=2 armor=record ft=always  random=  8.9%  naive= 57.6%  steward-nocount= 71.5%  steward= 73.5%  st/naive  1.28  st/rand   8.21  st blows 16.85
solo   D=18 H=12 B=4 C=3 armor=record ft=always  random= 10.7%  naive= 46.8%  steward-nocount= 55.5%  steward= 55.5%  st/naive  1.19  st/rand   5.21  st blows 16.47
solo   D=18 H=12 B=3 C=2 armor=record ft=unparried  random=  6.5%  naive= 21.4%  steward-nocount= 27.5%  steward= 32.0%  st/naive  1.49  st/rand   4.92  st blows 14.95
solo   D=18 H=14 B=3 C=2 armor=record ft=unparried  random= 13.1%  naive= 43.5%  steward-nocount= 53.5%  steward= 58.6%  st/naive  1.35  st/rand   4.47  st blows 16.07
solo   D=18 H=16 B=3 C=2 armor=record ft=unparried  random= 24.9%  naive= 61.5%  steward-nocount= 70.7%  steward= 73.2%  st/naive  1.19  st/rand   2.94  st blows 16.76
pooled D=18 H=18 B=3 C=2 armor=record ft=always  random=  8.9%  naive= 57.6%  steward-nocount= 71.5%  steward= 73.5%  st/naive  1.28  st/rand   8.21  st blows 16.85
pooled D=18 H=18 B=4 C=2 armor=record ft=always  random= 12.5%  naive= 70.5%  steward-nocount= 81.2%  steward= 82.5%  st/naive  1.17  st/rand   6.60  st blows 17.34
pooled D=18 H=18 B=3 C=2 armor=record ft=unparried  random= 36.2%  naive= 73.2%  steward-nocount= 80.0%  steward= 81.7%  st/naive  1.12  st/rand   2.26  st blows 17.15
pooled D=18 H=18 B=4 C=2 armor=record ft=unparried  random= 51.1%  naive= 90.6%  steward-nocount= 93.5%  steward= 93.8%  st/naive  1.03  st/rand   1.83  st blows 17.75
pooled D=21 H=15 B=4 C=2 armor=record ft=always  random=  1.1%  naive= 16.4%  steward-nocount= 25.9%  steward= 28.1%  st/naive  1.71  st/rand  24.43  st blows 17.48
pooled D=21 H=15 B=4 C=2 armor=record ft=unparried  random= 10.3%  naive= 45.4%  steward-nocount= 52.3%  steward= 63.9%  st/naive  1.41  st/rand   6.18  st blows 19.72
```

- **Tuning the solo hand alone doesn't fix solo.** With 18 blows, a hand of 14 or 16 gives a fair win rate, but counting is worth only 2–5 points. Solo and 2P are best as the same game with the same cards (§4.3).
- **When the blows outnumber the hand by only 0–2, counting is nearly idle.** With 18 blows and 18 cards, counting adds 2 points under either follow-through rule. It starts to pay once the GOLEM holds at least 4 more cards than the players.
- **A fourth breach is too forgiving where the hand nearly covers the deck** (beginner 90.6% at 18 / 18). At D = 21 it plays about like D = 20 with three breaches (beginner 45.4%, counting bot 63.9%), so it is a second way to set the difficulty, not a better one.

### 4.3 The deciding change: only an unparried blow follows through, all cards in play

`python golem_sim.py --sweep deck --games 2000` (pooled = solo or open 2P; notalk = silent 2P; the GOLEM takes D and the players hold the other 36 − D)

```
pooled D=19 H=17 B=3 C=2 armor=record ft=unparried  random= 22.8%  naive= 59.7%  steward-nocount= 70.3%  steward= 73.8%  st/naive  1.24  st/rand   3.24  st blows 17.70
pooled D=19 H=17 B=3 C=2 armor=shield ft=unparried  random= 41.8%  naive= 62.4%  steward-nocount= 73.0%  steward= 75.1%  st/naive  1.20  st/rand   1.80  st blows 17.72
pooled D=19 H=17 B=3 C=3 armor=record ft=unparried  random= 38.3%  naive= 62.2%  steward-nocount= 72.5%  steward= 74.9%  st/naive  1.21  st/rand   1.96  st blows 17.72
pooled D=19 H=17 B=3 C=3 armor=shield ft=unparried  random= 49.1%  naive= 62.4%  steward-nocount= 72.6%  steward= 75.2%  st/naive  1.21  st/rand   1.53  st blows 17.72
pooled D=20 H=16 B=3 C=2 armor=record ft=unparried  random= 10.4%  naive= 41.5%  steward-nocount= 54.1%  steward= 62.1%  st/naive  1.49  st/rand   5.97  st blows 18.06
pooled D=20 H=16 B=3 C=2 armor=shield ft=unparried  random= 28.9%  naive= 49.9%  steward-nocount= 62.3%  steward= 66.3%  st/naive  1.33  st/rand   2.29  st blows 18.15
pooled D=20 H=16 B=3 C=3 armor=record ft=unparried  random= 24.6%  naive= 49.1%  steward-nocount= 59.8%  steward= 65.7%  st/naive  1.34  st/rand   2.68  st blows 18.15
pooled D=20 H=16 B=3 C=3 armor=shield ft=unparried  random= 34.0%  naive= 50.1%  steward-nocount= 61.6%  steward= 66.3%  st/naive  1.32  st/rand   1.95  st blows 18.16
pooled D=21 H=15 B=3 C=2 armor=record ft=unparried  random=  4.6%  naive= 21.8%  steward-nocount= 29.3%  steward= 42.6%  st/naive  1.96  st/rand   9.26  st blows 18.04
pooled D=21 H=15 B=3 C=2 armor=shield ft=unparried  random= 16.4%  naive= 36.0%  steward-nocount= 47.9%  steward= 54.5%  st/naive  1.52  st/rand   3.32  st blows 18.35
pooled D=21 H=15 B=3 C=3 armor=record ft=unparried  random= 12.1%  naive= 32.5%  steward-nocount= 43.0%  steward= 52.3%  st/naive  1.61  st/rand   4.32  st blows 18.30
pooled D=21 H=15 B=3 C=3 armor=shield ft=unparried  random= 23.8%  naive= 36.8%  steward-nocount= 48.0%  steward= 54.9%  st/naive  1.49  st/rand   2.30  st blows 18.37
pooled D=22 H=14 B=3 C=2 armor=record ft=unparried  random=  0.8%  naive=  5.9%  steward-nocount=  7.3%  steward= 18.0%  st/naive  3.05  st/rand  24.00  st blows 17.51
pooled D=22 H=14 B=3 C=2 armor=shield ft=unparried  random=  8.6%  naive= 21.1%  steward-nocount= 32.5%  steward= 40.6%  st/naive  1.92  st/rand   4.72  st blows 18.29
pooled D=22 H=14 B=3 C=3 armor=record ft=unparried  random=  3.4%  naive= 14.7%  steward-nocount= 19.8%  steward= 32.6%  st/naive  2.22  st/rand   9.73  st blows 18.12
pooled D=22 H=14 B=3 C=3 armor=shield ft=unparried  random= 13.4%  naive= 22.7%  steward-nocount= 33.1%  steward= 41.0%  st/naive  1.81  st/rand   3.07  st blows 18.31
notalk D=19 H=17 B=3 C=2 armor=record ft=unparried  random= 29.1%  naive= 59.1%  steward-nocount= 64.3%  steward= 65.4%  st/naive  1.11  st/rand   2.25  st blows 17.39
notalk D=20 H=16 B=3 C=2 armor=record ft=unparried  random= 14.2%  naive= 40.9%  steward-nocount= 45.8%  steward= 50.9%  st/naive  1.24  st/rand   3.57  st blows 17.61
notalk D=21 H=15 B=3 C=2 armor=record ft=unparried  random=  5.7%  naive= 20.2%  steward-nocount= 24.1%  steward= 31.2%  st/naive  1.55  st/rand   5.47  st blows 17.46
notalk D=22 H=14 B=3 C=2 armor=record ft=unparried  random=  1.1%  naive=  5.3%  steward-nocount=  6.7%  steward= 11.9%  st/naive  3.05  st/rand  10.86  st blows 16.77
```

(Silent rows with shield or C = 3 are in the raw run; they follow the same pattern.)

What the table shows:

- **Counting now pays.** At D = 20 with armor as a record and C = 2, counting lifts the win rate from 54.1% to 62.1% (+8 points); at D = 21 from 29.3% to 42.6% (+13). Under the concept's "follow-through either way" it was worth about 2 points.
- **Each card moved from the hand to the GOLEM is one clear step of difficulty.** Counting-bot wins: 74% (19), 62% (20), 43% (21), 18% (22). That is a ready-made difficulty ladder that needs no extra rule.
- **Shield armor and a third critical both flatten the game.** They raise the random floor (10% → 29% with shield at D = 20) more than they help the counting bot (62% → 66%). Both add forgiveness that good play doesn't need. Rejected.

### 4.4 Lookahead ceiling

`python golem_sim.py --lookahead --games 500 --K 32 --config ...`

```
== pooled,18,18,3,2,record,always: ...  lookahead32: win  71.2%  blows 16.68  | same 500 deals: steward  72.0%  naive  52.4%  random   8.2%  | look/naive 1.36  look/random 8.68  [57 s]
== pooled,20,16,3,2,record,unparried: ...  lookahead32: win  56.6%  blows 17.64  | same 500 deals: steward  61.8%  naive  46.6%  random  10.4%  | look/naive 1.21  look/random 5.44  [76 s]
== pooled,21,15,3,2,record,unparried: ...  lookahead32: win  37.8%  blows 17.53  | same 500 deals: steward  42.8%  naive  22.6%  random   4.4%  | look/naive 1.67  look/random 8.59  [67 s]
== pooled,20,16,3,2,shield,unparried: ...  lookahead32: win  65.6%  blows 17.96  | same 500 deals: steward  65.8%  naive  50.4%  random  28.4%  | look/naive 1.30  look/random 2.31  [72 s]
```

The Monte Carlo bot did **not** beat `steward`; it came out 0–5 points behind on the same deals. 32 sampled worlds are too few to separate options that differ by a few points, so its noise costs more than its search gains. The ceiling is therefore unknown: `steward` is the best player found, and a thoughtful human may do better. Per the OUROBOROS lesson, this is a floor, not a ceiling.

### 4.5 Recommended settings in full

`python golem_sim.py --recommended --games 4000` (solo and open 2P are the same game to the simulator; their rows are identical by construction)

```
== solo: solo   D=20 H=16 B=3 C=2 armor=record ft=unparried (4000 games each) ==
   random           win  10.3%  blows 14.13  breach-loss  42.1%  crit-loss  47.5%  breaches in wins {4: 3, 5: 43, 6: 99, 7: 135, 8: 96, 9: 35, 10: 2}
   naive            win  41.0%  blows 17.19  breach-loss  47.8%  crit-loss  11.2%  breaches in wins {4: 521, 5: 739, 6: 324, 7: 54, 8: 4}
   steward-nocount  win  53.3%  blows 17.84  breach-loss  39.0%  crit-loss   7.8%  breaches in wins {4: 923, 5: 969, 6: 213, 7: 25, 8: 1}
   steward          win  61.4%  blows 18.02  breach-loss  34.5%  crit-loss   4.2%  breaches in wins {4: 545, 5: 1247, 6: 584, 7: 75, 8: 3}
== duo-silent: notalk D=20 H=16 B=3 C=2 armor=record ft=unparried (4000 games each) ==
   random           win  14.1%  blows 14.87  breach-loss  43.9%  crit-loss  42.0%  breaches in wins {4: 5, 5: 72, 6: 187, 7: 176, 8: 94, 9: 27, 10: 3}  parries by seat 19578/19404
   naive            win  40.4%  blows 17.20  breach-loss  49.4%  crit-loss  10.3%  breaches in wins {4: 501, 5: 733, 6: 317, 7: 60, 8: 3}  parries by seat 26308/26008
   steward-nocount  win  45.2%  blows 17.45  breach-loss  45.1%  crit-loss   9.7%  breaches in wins {4: 674, 5: 816, 6: 279, 7: 35, 8: 3}  parries by seat 26965/26575
   steward          win  50.2%  blows 17.58  breach-loss  41.7%  crit-loss   8.1%  breaches in wins {4: 234, 5: 815, 6: 655, 7: 262, 8: 39, 9: 3}  parries by seat 25772/25467
```

- **Every win takes at least 4 breaches** (20 blows, 16 cards). So the grade is 4 = flawless, 5 = strong, 6 = held, 7 or more = scraped through. Among the counting bot's wins: 22% flawless, 51% strong, 24% held, 3% scraped.
- **Seat balance (silent 2P):** parries split 50.3 / 49.7 between the seat that leads odd blows and the other. In the open game there are no seats, because the pair decides together.
- **Skill figures at the recommended settings:** counting bot / sensible beginner = **61.4 / 41.0 = 1.50×**; counting bot / random = 6.0×; counting alone = **+8.1 points** (53.3 → 61.4).

### 4.6 Decision density (recommended settings)

`python golem_sim.py --density --games 400 --K 32`

```
== solo: decision density over 7198 blows (400 games, lookahead32) ==
   legal options per blow (pass included): mean 2.86
   blows with a choice (>=2 options):        82.3%
   ... where the options differ by >=10 win-points in lookahead:  32.8%
   ... where lookahead chose to take the breach though it could parry:  13.0%
```

- There is a choice on 82% of blows, and on a third of those the options differ by 10 win points or more. So roughly one blow in four is a real decision, about 5 per game. The rest are routine (one fitting card, or the breach is clearly safe).
- The thoughtful line **takes a breach it could have blocked on 13% of choices**. That is the "choosing which walls to lose" the concept promised, and it is the move a beginner never makes.
- **Visible consequence:** a wrong call shows at once, when the lifted card's underside turns a breach sideways, or a few blows later when a station you emptied of answers takes its third breach. Both are on the table for everyone to see.

### 4.7 Length

20 blows at most; the counting bot lasts 18.0 on average. At 20–40 seconds a blow (look, count, decide, place) that is **about 8–15 minutes**, plus 2 minutes to set up. The concept said ~20 minutes; the record should probably say ~15 (left for Sam; see §6).

## 5. Recommended setting for each open choice

| # | Setting | Recommended | Key numbers |
|---|---|---|---|
| 1 | Blow-deck size | **20**; ladder 19 (learning) / 20 / 21 (hard) / 22 (heroic) | counting-bot win 74 / 62 / 43 / 18% |
| 2 | Hand | **All 16 remaining cards**: solo holds 16, 2P 8 each; nothing set aside | makes counting exact; solo 12 of the concept wins 14% at best |
| 3 | Breach limit | **3** (third breach at one station loses), as in the concept | 4 at 18 / 18: beginner wins 90.6%; at D = 21 it only restates D = 20's difficulty |
| 4 | Critical limit | **2** | 3 raises the random floor 10 → 25% and the beginner 41 → 49% for +4 points to the counting bot |
| 5 | Armor | **No effect; blocking card goes to the spent pile** | shield raises random 10 → 29%; also fixes the armor/breach look-alike |
| 6 | Follow-through | **Only an unparried blow follows through** (change from the concept) | counting worth +8 points (vs +2 under "either way") |
| 7 | 2P hands | **Open; talk freely** | silent: counting bot 50% vs 61%, and a fan leaks its other sides anyway |
| 8 | All breaches at Y already sideways | **Nothing happens** | keeps criticals = sideways cards, countable at a glance |
| 9 | Victory grade | **4 flawless / 5 strong / 6 held / 7+ scraped** | 4 is the minimum possible |
| 10 | Looking | **Lift any card on the table; never the GOLEM's stack** | counting needs it |

**Health checks at the recommended settings.** Terminates: always (0% stall). Skill: 1.50× over a sensible beginner, 6.0× over random; counting alone +8 points. Seats: no seats in the open game; 50/50 parry split in the silent one. Handling: every risk in §2 has a fix in the rules. **Verdict: sound enough for an Untested rulebook.**

## 6. What only the table can answer

- **The fastest falsification still stands.** Does the forecast feel like agony or like bookkeeping? The sim shows counting changes outcomes by 8 points; it can't show whether a person enjoys doing it.
- **Counting cost.** Lifting station cards to read their other sides may be slow. Watch how long a counted blow takes. If it's too slow, the ledger tip in the rulebook (sort the spent pile by pair) is the first fix.
- **Quarterbacking in open 2P.** One player may run the game. Watch for it.
- **Solo hand of 16** is a big fan. Check that it's comfortable, or lay it out on the table.
- **The campaign (NINE TRIALS OF THE TENTH)** is not simulated. It depends on this base game passing its first table.

## 7. Decisions for Sam

- The follow-through change (setting 6) alters the concept's core loop. It is the one recommendation that is a design change rather than a dial.
- Standard difficulty 20 (about 60% for a counting player) or 21 (about 43%)?
- Duration: change the record from ~20 to ~15 minutes?
- The rulebook uses plainer words: **crack** for breach, **split** for critical, **place** for station. Keep or revert.

## Appendix: verified facts

- 36 cards = C(9, 2); each sign on 8 cards (computed in the sim as `SM[s].bit_count()`).
- With 20 blows and 16 hand cards, at most 16 blows can be parried, so a win has at least 4 breaches; the sim's win-breach distributions never go below 4.
- Silent 2P: a held fan shows its other sides to the player opposite (physical fact 3 in `physical-handling.md`).
