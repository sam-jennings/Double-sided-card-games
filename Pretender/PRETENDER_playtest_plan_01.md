# PRETENDER — playtest plan 01

*First table test · pairs with a future `PRETENDER_playtest_01.md` report*

## Setup

| | |
|---|---|
| **Game / version** | PRETENDER, [rulebook](PRETENDER_rulebook.md) v0.3 (never played) |
| **Players** | 4, as the recorded question asks. 3 if only three can come; the game supports 3, but note the count in the report. It needs at least 3, so it can't be tested at 2 |
| **Deck** | Full 36 cards in a bag. 4 cards each at 3 or 4 players |
| **Time** | About 40 minutes: one full game (first to two round wins, about 3 rounds) plus discussion |
| **Record** | Per round: turns taken, the turn each player was knocked out, every strike (claimed number, true or lie, called or not, by whom), every unmask (right or wrong), every withdraw, and which side each player put on top at setup (high or low). Note who went first each round |
| **Real cards** | Play with real cards. PRETENDER is also on the [online table](../table/index.html), but an online session alone doesn't set `physically_playtested` |

Play one game, first to two round wins. If time is left, play a single extra round in which everyone agrees to try putting at least one low side on top.

## Hypotheses

Taken from the game record's `next_step`, the [Collection Overview](../COLLECTION_OVERVIEW.md) entry, and "What the table has to settle" in the rulebook's designer notes. The simulation figures come from crude bots that lie, call and unmask at fixed rates.

| # | Hypothesis | Holds if… | Fails if… |
|---|---|---|---|
| H1 | **Having to act feels tense, not like self-harm.** Turn 1 has no safe move. This is the biggest risk. | Players agonise over early strikes and the table leans in on calls. Nobody says they were forced to hurt themselves. | Two or more players say an early turn forced them into a losing move, or early turns feel like a coin toss. |
| H2 | **Someone puts a low side up.** Dressing becomes a read and counter-read. | By round 2, at least one player puts a low side up on purpose and can say why. | Everyone puts every high side up in every round, so a shown 2 is known to hide a 1. |
| H3 | **Lies get caught by counting.** The sim says a lie is known false for certain about 22% of the time at 4 players. | At least one call in the game is made because the caller holds the claimed card or sees it among the cards that are out, as in the rulebook's example. | Every call is a guess, and nobody uses their own cards or the cards that are out. |
| H4 | **Being believed is dangerous.** | At least one unmask targets a believed strike, and the table reacts to it. | Nobody unmasks a spent card all game. |
| H5 | **The table remembers what spent cards claimed.** | No more than one dispute in the game about what a spent card claimed, and it's settled by asking the owner. | Two or more disputes, or players ask the owner so often that it slows play. |
| H6 | **Early exits are tolerable.** The sim's first exit comes after about 8 turns at 4 players, and a round takes about 13 turns. | The first player out in each round waits less than about 5 minutes and stays interested. | Someone is out before their second turn, or a knocked-out player checks out. |
| H7 | **Pile-ons don't decide it.** | No player is attacked by everyone else in a row without reason. | One player is targeted for several turns in a row and loses every round for it. |
| H8 | **Rematch.** | Asked "again, right now?" after the game, most of the table says yes. | Most say no. |

## What to watch

- **Handling first.** Drawing from the bag without seeing the far side of a card. Hiding the row behind your hand while choosing sides, then uncovering together. Tilting your own card to peek without showing neighbours.
- **Spent cards.** A spent card is turned sideways without showing its underside. Does turning it sideways reveal anything? Does anyone forget to turn it?
- **Proving a claim.** After a called truthful strike, the card is turned over, then goes back into the bag. Does the revealed side get seen by everyone, and is it clear that the card leaves?
- **Cards that are out.** They sit in the middle and anyone may look at both sides. Do players actually check them before calling?
- **Rank.** "Higher beats lower, but 1 beats 9." Does anyone make an illegal claim (a number that doesn't beat the shield), and does anyone notice?
- **Call order.** When two players shout "Liar!" at once, is the order (the target first, then clockwise from the striker) used without argument?
- **Unmask timing.** Nobody may unmask until everyone has had one turn. Does anyone forget?
- **Pacing:** minutes per round. The target is about 10.

## Teaching plan

Teach in under four minutes, from the rulebook only. Read "In one minute" aloud, then:

1. "The side on top is a shield. The side underneath is a blade. Higher beats lower, but 1 beats 9."
2. "Strike: say what your card is hiding. It has to beat the shield you attack. It can be a lie. Anyone may call 'Liar!'" Go through the three results in the table.
3. "Unmask: point at someone's card and say what it's hiding. Right, it's out. Wrong, you lose a card."
4. "Withdraw: swap a spent card for a new one from the bag."
5. "Last player with cards wins the round. First to two rounds wins."

Walk through Ben's Star example with real cards before the first round. Hold back the tips until after round 1, then read them out and note whether anyone had already found them.

Watch whether the three strike results land on first reading or need a second pass. If players keep asking what happens to whom, the results table is the problem.

## Open questions found while planning

These are gaps in the v0.3 rules, for Sam to decide. The plan doesn't fix them; note what the table does.

1. **Who goes first in the second and later rounds?** The rules say "Choose who goes first" at setup, and the game is first to two round wins, but nothing says who starts the next round. The online table moves the first player round by one each round, which is one of the two choices by Claude already waiting for Sam in [DECISIONS.md](../Project/DECISIONS.md).
2. **Does everyone redraw for a new round?** The rules describe setup once. Presumably every card goes back in the bag and everyone draws again, but it isn't written.

## After the session

Write `PRETENDER_playtest_01.md` with each hypothesis marked confirmed, refuted or open, bugs by category, and rule-change candidates tied to observations. Then set `physically_playtested: true` and choose the state per the playtesting steering.
