# CABAL — playtest plan 01

*First table test · pairs with a future `CABAL_playtest_01.md` report*

## Setup

| | |
|---|---|
| **Game / version** | CABAL, [rulebook](CABAL_rulebook.md) v0.2.1 (never played) |
| **Players** | 4, as the recorded question asks. 3 if only three can come; note the count in the report. It needs at least 3, so it can't be tested at 2 |
| **Deck** | Signs 1–6 (Moon to Mask), 15 cards, in a bag. Take out every card with a Key, Star or Crown. 2 cards each, so 7 stay in the bag at 4 players |
| **Time** | About 45 minutes for three games plus discussion |
| **Record** | Per game: turns taken, the turn each player was knocked out, and a tally by sign of every claim (Leaf, Flame, Wave, Eye, Mask, Moon), whether it was called, and whether it was true. Tally every time anyone asks what a power does, and in which game. Note who went first and who won |

Play three games, moving the first player one seat clockwise each game. Keep the rulebook's power table out of reach after game 1, so a look-up means asking aloud and can be counted.

## Hypotheses

Taken from the game record's `next_step`, the [Collection Overview](../COLLECTION_OVERVIEW.md) entry, and "What the table has to settle" in the rulebook's designer notes. The simulation figures come from v0.1 and crude bots.

| # | Hypothesis | Holds if… | Fails if… |
|---|---|---|---|
| H1 | **People remember the six powers after one game.** Each power is its picture: leaf grows, flame burns, wave carries, eye sees, mask changes, moon reflects. | After game 1, the table asks what a power does no more than twice in each later game. | Someone asks three or more times in game 2, or players reach for the rulebook every few turns. This is TRIGON's look-up failure. |
| H2 | **Moon doesn't flatten every attack.** The sim shows 5–8 Moon claims a game. | Attacks end in a mix of results: some land unblocked, some are blocked by a Moon, some Moons are called. Players weigh whether to claim Moon. | Almost every Flame, Wave and Eye is met by a Moon claim, so every attack becomes the same "Moon or not?" coin toss. |
| H3 | **Wave isn't too strong.** It swings two cards, and only works on a player with more cards. | Wave claims are common but don't decide most games; the player with the most Wave claims doesn't win every game. | Wave is claimed on most turns it's allowed, or one Wave decides the game more than once. |
| H4 | **Eye is strong, not oppressive.** Once you've seen someone's hidden sides, you know their lies until they use a Mask. | A player who is seen with an Eye uses a Mask soon after, or plays around it, and the game goes on. | A seen player is caught in lie after lie and can't recover. |
| H5 | **Lies get caught by counting.** The sim says a lie is provably false about 25% of the time at 4 players. | At least one call in the three games is made because the caller counted the signs on show, or held the pair themselves. | Every call is a guess, and nobody counts after the tip is read. |
| H6 | **Lost cards stay unturned.** The concealment rule holds. | Nobody looks under a lost card in the middle in any game. | Someone lifts a lost card, by accident or to check, in any game. |
| H7 | **The game ends.** The sim had no stalled games, but no rule forces an end, because Eye and Mask never remove a card. | Every game ends within about 25 turns (the sim's median is 19 at 4 players). | A game runs past 30 turns, or players say it's going round in circles. |
| H8 | **Rematch.** | Asked "again, right now?" after game 3, most of the table says yes. | Most say no. |

## What to watch

- **Handling first.** Drawing from the bag without seeing a card's far side. Hiding two cards behind your hand while choosing sides, then uncovering together. Peeking at your own cards by tilting them.
- **Lost cards.** They slide to the middle with the same side up, and nobody looks underneath. Does sliding a card flip it? Does anyone forget which side was up?
- **Proving a claim.** The claimer turns over the card hiding the claimed sign, and it goes back in the bag. Is it clear which card they turned, and that it leaves the table?
- **Wave.** When a card is taken, does the taker get to choose its side again, or keep it as it was? The rules leave this open (see open questions). Note what the table does.
- **Call order.** Anyone calls the claimer first. Then the target may claim Moon. Then anyone may call the Moon. Does the table follow this order, or do calls and Moons collide?
- **Counting.** Do players count the signs on show (each sign is on five cards) once the tip is read?
- **Pacing:** minutes per game. The target is about 15.

## Teaching plan

Teach in under four minutes, from the rulebook only. Read "In one minute" aloud, then read the power table once, saying each verb with its sign: "Leaf grows, Flame burns, Wave carries, Eye sees, Mask changes, Moon reflects."

1. "On your turn, say 'I'm hiding a...' and name a sign. You may lie."
2. "Anyone can call 'Liar!'. If it was true, the caller loses a card. If it was a lie, the liar does."
3. "Moon only works on someone else's turn, to stop a Flame, Wave or Eye aimed at you."
4. "Last player with any cards wins."

Walk through the Ana, Ben and Cara example with real cards before game 1. Hold back the tips until after game 1, then read them and note whether anyone had already found them.

Watch how many times the power table is read aloud during game 1. The question this session answers is whether that number falls to nearly zero by game 2.

## Open questions found while planning

These are gaps in the v0.2.1 rules, for Sam to decide. The plan doesn't fix them; note what the table does.

1. **Does a card taken with a Wave keep its side up?** The rules say that when you get a new card you look at both sides and put it down with either side on top. They don't say whether a stolen card counts as a new card, so a table could play it either way.
2. **What happens if a game stalls?** The designer notes already flag that no rule forces an end. If H7 fails, the game needs an ending rule.

## After the session

Write `CABAL_playtest_01.md` with each hypothesis marked confirmed, refuted or open, bugs by category, and rule-change candidates tied to observations. Then set `physically_playtested: true` and choose the state per the playtesting steering.
