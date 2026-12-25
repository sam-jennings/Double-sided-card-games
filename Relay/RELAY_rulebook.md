---
record_type: game
game: "RELAY"
state: Untested
players: [2, 3]
player_count: "2, 3"
duration: "~15 min"
genre: "Network route race"
complexity: Medium
min_players: 2
max_players: 3
min_minutes: 15
max_minutes: 15
physically_playtested: false
public_document: "Relay/RELAY_rulebook.md"
next_step: "First table test at 2 or 3 players: can people read the roads at a glance, and does turning a road feel worth a turn?"
catalog_order: 20
---
# RELAY

*A race to finish routes on a shared map · 2 or 3 players · about 15 minutes · ages 10+*

**In one minute:** the table is a ring of places, and your cards are one-way roads between them. Each goal asks for a route from one place to another. On your turn, take a card, then either build a road or turn one around. **If that finishes a route, you take the goal**, whoever built the rest of it. The most points wins.

---

## Components

- **The deck.** There are no card backs: every card has a different sign on each side. Every possible pair of signs is on exactly one card.
- Each sign has a fixed number, printed in the corner of the card: **Moon 1 · Leaf 2 · Wave 3 · Flame 4 · Eye 5 · Mask 6 · Key 7 · Star 8 · Crown 9**.
- **Tokens:** 6 coins or beads with 2 players, 8 with 3 players.

## Setup

**1. Make the ring of places.**

| Players | Take out every card with... | Use these as places | Put back in the box | Cards left to play with |
|---:|---|---|---|---:|
| 2 | a Star or a Crown on either side | the 7 cards that pair a **Star** with Moon, Leaf, Wave, Flame, Eye, Mask or Key | the other 8 | 21 |
| 3 | a Crown on either side | all 8 of them | none | 28 |

Lay the place cards in a wide ring, in number order. With 2 players, put the **Star side down**. With 3 players, put the **Crown side down**. Each card now shows one place. Leave plenty of room inside the ring for roads, and some outside it for goals.

**2. Shuffle the other cards.** Turn random clumps over as you go, so that both sides get mixed.

**3. Deal the goals.** Put **5 cards** (2 players) or **6 cards** (3 players) in a neat pile, for the goals. Lay out the first three, as described under *Goals*.

**4. Deal the hands.** Everyone gets **3 cards**. Look at both sides of your own cards whenever you like, and tilt them towards your chest so that nobody sees the far side. (Everyone sees one side of each card during the deal. That's fine.)

**5. Lay out the market.** Put 3 cards in a row, and the rest beside them in a neat pile. Anyone may pick up a market card, look at both sides and put it back as it was. Don't look under the pile.

**6. Put the tokens in the middle,** and choose who goes first. Play goes clockwise.

## Goals

A goal asks for a route **from** one place **to** another.

To lay one out, slide the top card off the goal pile **without turning it over**. The side facing up is where the route must **end**. Peek underneath, and tell everyone what's there: that is where the route must **start**. Put the goal outside the ring, **touching the place where it starts**.

So every goal sits at its start and shows its finish. It is worth **both of its numbers added together**.

## Roads

Every road is one-way. To build one, put a card inside the ring, **touching the place it leaves and showing the place it goes to**. You choose which way it runs.

A **route** is a chain of roads that you can follow from start to finish, always going the right way. It can be as long as you like, and it can use anybody's roads. Nobody owns a road.

**To turn a road around,** flip the card over and move it, so that it touches the place it used to go to. It now runs the other way.

> **For example:** the Leaf/Key card touching Leaf and showing Key is a road from Leaf to Key. Turn it around, and it touches Key and shows Leaf.

## Your turn

**1. Take a card** from the market into your hand. Refill the gap from the pile. If the market is empty, skip this step.

**2. Do one of these:**

- **Build** one road from your hand, anywhere on the map. It doesn't have to join another road.
- **Turn one road around.** Throw a token away to do it. When the tokens run out, nobody can turn any more roads. **You can't turn a road that was turned on the turn just before yours.**

You can't pass. If you have no cards and there's nothing you can turn, miss your turn.

**3. Take any finished goals.** If there is now a route from a goal's start to its finish, take that goal and keep it in front of you. You can take more than one. Then lay out new goals until there are three again, or the pile runs out.

> **Example: finishing with a turn.** A goal touches Flame and shows Eye, so it needs a route from Flame to Eye. There is a road from Flame to Mask, and another from Eye to Mask. That second one runs the wrong way. Ben throws a token away and turns it around. Now you can go from Flame to Mask to Eye, so Ben takes the goal. It's worth 4 + 5 = **9 points**.

> **Example: starting safely.** A goal needs a route from Leaf to Key. Ana has both the Leaf/Wave card and the Wave/Key card. She builds a road from Leaf to Wave. Nobody else can add the road from Wave to Key, because she has the only one. So Ben turns Ana's road around, and it now runs from Wave to Leaf. Ana can't turn it straight back, so she has to do something else this turn.

## Ending the game

The game ends as soon as **the last goal is taken**, or when **every card has been built**: the pile, the market and all the hands are empty.

Add up the numbers on your goals, both sides of each card. **The highest total wins.** If it's a tie, whoever has more goals wins. If that's a tie too, share the win.

---

## Questions that come up

**What if a new goal already has a finished route?** It stays on the table. The next player to build or turn a road takes it, even if their road has nothing to do with it.

**What if I finish a goal and don't notice?** The same thing happens: the next player to build or turn a road takes it. If you spot it before the next player starts their turn, you can still have it.

**I turned a road last turn, and my opponent turned it back. Can I turn it again?** Not yet. That road was turned on the turn just before yours. If it's still that way round next time, you can.

**Can one road finish a goal by itself?** No. The only card with those two signs is the goal, so every route needs at least two roads.

**Can I look under a road?** You don't need to. The place it touches is the sign underneath. If a road gets knocked, lift it to check.

**Can I have more than three cards?** Yes. Every time you turn a road instead of building one, you keep an extra card.

## Tips (read after your first game)

- **Don't build the first half of a route unless you have the second half.** If the card that finishes it is in the market, the next player will take it and score.
- **Every pair of signs is on only one card.** If a card is in your hand, nobody else can build that road.
- **Turning a road is often a block.** Look for the goal that the next player is about to finish, and turn a road it needs. Then remember that turning it back is possible a turn later.
- **Count the tokens.** Once they're gone, every road stays as it is.

---

## Designer notes

> **State: Untested.** Rules v0.2, December 2026. Never played by people. The numbers below come from [relay_table_sim.py](relay_table_sim.py); the full tables are in [RELAY_design_analysis.md](RELAY_design_analysis.md).

### What changed in v0.2

- **2 or 3 players.** The spare Star or Crown cards mark the places. With 4 players and all nine signs there are no spare cards, so 4 players is still an open question.
- **No passing.** v0.1 allowed it and ended the game when everyone passed in a row, which is the ending that felt unfair in CROSSROADS. Now you always build or turn a road, and the game ends when the goals or the cards run out.
- **You can't turn a road straight back.** Without this rule, about 60% of the turned roads in simulated 2-player games were the same road going back and forth.
- **One action per turn, kept.** Building and then turning a road in the same turn was tried. Games shrank to about 4 turns each and thinking ahead stopped mattering with 3 players.
- **Build anywhere, kept.** Making roads connect changed almost nothing, so the rule isn't worth its words.
- **Plain-language rewrite,** with one place to look for each step.

### What the table has to settle

1. **Can people read the map?** By the end there can be about ten roads on it. Count how often someone misses a finished route.
2. **Does turning a road feel worth a turn?** Simulated players mostly use it to block.
3. **Is it over too soon?** Simulated games last about six turns each.
4. **Does the first half of the game have enough to do?** The first goal usually falls on about the fifth turn with 2 players and the seventh with 3.
5. **Is a goal that arrives already finished annoying?** It happens about once every five games with 2 players and once every two games with 3.
6. **Rematch.** Again, right now?
