# LIGHT FINGERS — playtest plan 01

*First table test · pairs with a future `LIGHT_FINGERS_playtest_01.md` report*

## Setup

| | |
|---|---|
| **Game / version** | LIGHT FINGERS, [rulebook](LIGHT_FINGERS_rulebook.md) v0.2 (never played, rules not yet reviewed by the designer) |
| **Players** | 8 is the target (the recorded question asks for 8 or more). 7 is the minimum the rules allow; below 7, don't run it |
| **Deck** | Full 36 cards. Three each, the rest back in the box unseen (12 go back at 8 players) |
| **Time** | About 40 minutes: 5 minutes teaching, three games of about 10 minutes, a few minutes of talk after |
| **Record** | Per game: each player's final total and card count, how many thefts succeeded and how many were blocked each round, who finished on zero, and how long each talk step really took. Keep a tally of every time someone mentions what was stolen from them or what is under someone else's card |

Play three games:

1. **Base rules, four rounds.** Teach from the rulebook.
2. **Base rules, four rounds.** Players now know the game; watch whether talk changes.
3. **If game 1 or 2 left someone sour on zero, play three rounds** (the rulebook's own fallback). Otherwise play four rounds again with a different counter.

## Hypotheses

Taken from the game record's `next_step`, the [Collection Overview](../COLLECTION_OVERVIEW.md) entry, and "What only a table can settle" in the rulebook's designer notes.

| # | Hypothesis | Holds if… | Fails if… |
|---|---|---|---|
| H1 | **People trade secrets.** Victims use what they know about stolen cards as something to bargain with. This is the reason v0.2 exists. | In games 2 and 3, at least three different players mention what was stolen from them or what sits under someone else's card, and at least once it moves someone's finger. | Nobody mentions stolen cards in game 2, or the talk is only "don't rob me". |
| H2 | **Being robbed is funny, not sour.** | Thefts get laughs or groans aimed at the thief. Anyone who finishes on zero still wants another game. | A player on zero checks out or says it wasn't fun, or a player robbed twice early stops talking. |
| H3 | **Finishing on zero is rare.** The sim says it happens in about 13% of games at 8 players. | At most one of the three games has someone on zero. | Someone finishes on zero in two or more games. |
| H4 | **Lone thieves succeed a bit over half the time.** The sim says about 56% at 8 players, with bots that can't talk. | Successful thefts per round sit between about 40% and 70% of players. | Almost every theft is blocked (talk herds everyone together) or almost none are (talk spreads everyone out), so the block rule stops mattering. |
| H5 | **Choosing a card is quick.** The thief only has to look at one person's cards. | Step 4 of each round takes under about 30 seconds for the whole table. | Thieves stall over which card to touch, or the counter has to chase choices. |
| H6 | **Pointing is clear.** | Nobody disputes who was pointed at on the second count. | Two or more disputes in a game, or names have to be said to sort it out. |
| H7 | **One persuasive player doesn't run away with it.** The sim says someone who talks well can win 40–58% of games. | Three games have at least two different winners. | The same player wins all three and the others say it's because they talk best. |
| H8 | **Rematch.** | Asked "again, right now?" after game 3, most of the table says yes. | Most say no, or only the winners say yes. |

## What to watch

- **Handling first.** Three flat cards per player in a circle of eight: can everyone see every top side from their seat? Does sliding a stolen card across the table flip it, nudge it, or show its underside? Does tilting a card to peek at your own underside show it to neighbours? Does anyone peek under a card that isn't theirs by accident?
- **The hidden side under pressure.** No card is turned over until the end. Watch for anyone turning a card in a dispute, or lifting someone else's card "to check".
- **Secret leaks by handling.** While cards are held against the chest during setup, does anyone see a neighbour's far side?
- **The talk step.** Is twenty seconds too short with eight people talking at once, or too long? Does the counter get to talk and steal, or are they stuck counting?
- **Step order.** Do people move their fingers after the second count, or touch a card before everyone has chosen?
- **Showing proof.** Does anyone try to show their own underside to prove a claim? The rules don't say whether that's allowed (see open questions). Note what the table decides.
- **Pacing:** minutes per round and per game. The target is about 10 minutes a game.

## Teaching plan

Teach in under three minutes, from the rulebook only. Read "In one minute" aloud, then:

1. "You've got three cards. Only the side you hide scores. You may peek at your own, never at anyone else's."
2. "Each round: point at someone, talk for twenty seconds, point again."
3. "If you're the only one pointing at someone, take one of their cards without turning it. If two of you are, nobody gets anything."
4. "Four rounds, then turn everything over. Highest total wins."

Walk through Ana's example from the rulebook with real cards before game 1. Hold back the tips until after game 1, then read them out and note whether anyone had already found them.

Watch whether "a second thief saves you" lands at once. It is the idea the whole talk step hangs on. Note whether anyone asks what they're allowed to say.

## Open questions found while planning

These are gaps in the v0.2 rules, for Sam to decide. The plan doesn't fix them; note what the table does.

1. **May you show your own underside to someone, to prove a secret or a bluff?** The rules say you may peek at your own cards without others seeing, and that only the end turns cards over. They don't say whether you may tilt a card towards one other player on purpose. PRETENDER forbids it in so many words; LIGHT FINGERS doesn't say.
2. **Does the counter play?** The rules say "choose someone to do the counting" but not whether that person also plays, or how they talk while counting down from twenty.

## After the session

Write `LIGHT_FINGERS_playtest_01.md` with each hypothesis marked confirmed, refuted or open, bugs by category, and rule-change candidates tied to observations. Then set `physically_playtested: true` and choose the state per the playtesting steering.
