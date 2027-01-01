# RELAY — playtest plan 01

*First table test · pairs with a future `RELAY_playtest_01.md` report*

## Setup

| | |
|---|---|
| **Game / version** | RELAY, [rulebook](RELAY_rulebook.md) v0.2 (never played, rules not yet reviewed by the designer) |
| **Players** | 2. Add a 3-player game at the end only if a third player is free |
| **Deck** | 2 players: signs 1–7 as roads and goals (21 cards), and the 7 Star cards as places, Star side down. The 8 other cards with a Star or Crown go back in the box. 6 tokens |
| **Time** | About 45 minutes for three games plus discussion |
| **Record** | Per game: number of turns each, the turn each goal was taken, which goals were finished by a turned road, tokens used, final scores, who went first, and every time a finished route was missed or disputed |

Play three games at 2 players:

1. **Base rules.** Teach the game.
2. **Base rules,** other player first.
3. **Base rules,** first player as in game 1. If a third player is around, make this a 3-player game instead (signs 1–8, the 8 Crown cards as places, 8 tokens, 6 goals).

## Hypotheses

Taken from the game record's `next_step`, the [Collection Overview](../COLLECTION_OVERVIEW.md) entry, and the v0.2 section of [RELAY_design_analysis.md](RELAY_design_analysis.md), whose numbers come from bots that look about one turn ahead.

| # | Hypothesis | Holds if… | Fails if… |
|---|---|---|---|
| H1 | **People can read the map at a glance.** With up to about ten roads on the table, players spot finished routes themselves. | Across three games, no more than one finished route is missed by the player who finished it, and nobody has to trace a route with a finger more than once a game. | Finished routes are missed twice or more in a game, or players keep asking "which way does this one go?" |
| H2 | **Turning a road feels worth a turn.** | Each player turns a road at least once in game 2 or 3 on purpose, usually to block, and at least one turn gets a reaction. | Nobody turns a road after game 1, or turns are only ever wasted tokens. |
| H3 | **The game is long enough.** The sim says about 6 turns each at 2 players (12 in all). | Games run 10–16 turns in all and nobody says it ended too soon. | Games end in under 8 turns in all, or both players say it was over before it started. |
| H4 | **The opening has something to do.** The sim's first goal falls on about turn 5. | Early turns feel like setting up (collecting a pair, placing a safe first road), not waiting. | Both players say the first few turns were dead. |
| H5 | **A careful player beats a casual one.** The sim's careful bot wins 89% at 2 players. | By game 3, players hold back half-routes until they can finish them, as the tips suggest, and the player who does it more wins. | Nobody can explain why they won, or results look random. |
| H6 | **A goal that arrives already finished is rare and not annoying.** The sim says about once every five games at 2 players. | It happens at most once, and the player who gets it doesn't feel it was unearned. | It happens twice or more, or it decides a game. |
| H7 | **Going first isn't an edge.** The sim says 50/50 at 2 players. | Each player wins at least once as the first player, or the first player's margin looks small. | The first player wins all three games by a clear margin. |
| H8 | **Rematch.** | Asked "again, right now?" after game 3, both say yes. | Either says no. |

## What to watch

- **Handling first.** A road is a flat card touching its start place and showing its finish. Does it stay touching when the table gets crowded? Do roads get nudged to touch the wrong place? When turning a road around, do people flip it *and* move it to the other place, or forget the move?
- **The hidden side of a road.** The rules say you never need to look under a road, because the place it touches is its underside. Check that nobody does, and that a knocked road can be put back correctly.
- **Goals.** When laying out a goal, the player peeks underneath and says its start aloud. Does the goal then sit touching its start, and is that clear to both players? Does anyone forget which end is the start?
- **The ring.** Is a wide ring of 7 place cards big enough to hold about ten roads inside it without them overlapping?
- **The no-straight-back rule.** Is "turned on the turn just before yours" easy to remember? Does anyone need a marker to track it? Note if a player rotates the card sideways or similar as a reminder.
- **The market.** Do players pick up market cards to look at both sides, and put them back the same way up?
- **Tokens.** Do players count the tokens left, and does running out change play?
- **Pacing:** minutes per game and any long pauses while someone traces routes.

## Teaching plan

Teach in under three minutes, from the rulebook only. Set up the ring in front of both players first, then:

1. "These are places. Your cards are one-way roads between them."
2. "A road touches the place it leaves and shows the place it goes to." Build one to show it.
3. "Each goal touches where the route starts and shows where it ends. Finish a route, by anyone's roads, and you take the goal. It's worth both its numbers."
4. "On your turn, take a card, then build a road or spend a token to turn one around. You can't turn the road that was just turned."

Walk through both examples in the rulebook with real cards before game 1. Hold back the tips until after game 1, then read them and note whether either player had already found them.

Watch whether "touches where it leaves, shows where it goes" lands at once. If it doesn't, the map can't be read, and H1 fails before the game starts.

## Open questions found while planning

None found. The rules cover a goal that arrives already finished, a missed finish, and the empty market. Four players is already an open question in [DECISIONS.md](../Project/DECISIONS.md) and isn't tested here.

## After the session

Write `RELAY_playtest_01.md` with each hypothesis marked confirmed, refuted or open, bugs by category, and rule-change candidates tied to observations. Then set `physically_playtested: true` and choose the state per the playtesting steering.
