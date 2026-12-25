---
record_type: game
game: "THE ORRERY"
state: Rough edges
players: [1, 2, 3]
player_count: "1, 2, 3"
duration: "15–25 min"
genre: "Solo / co-op sorting puzzle"
complexity: Medium
min_players: 1
max_players: 3
min_minutes: 15
max_minutes: 25
physically_playtested: true
public_document: "The Orrery/ORRERY_rulebook.md"
next_step: "Test random deals with rules v0.3: seven signs first, then the full deck."
catalog_order: 3
---
# THE ORRERY

*A sorting puzzle to play alone or together · 1, 2 or 3 players · about 15 to 25 minutes · ages 10+*

> **Known issue:** Only played once, solo, on a pre-sorted 7-sign deal. A random deal of the full deck has never been tried at a table.

**In one minute:** an orrery is a clockwork model of the planets, and yours is broken. Sort the cards into groups called **orbits**. In each orbit, **the top sides show every sign once, and the undersides show every sign once too**. First turn a few cards over so that the signs come out even. Then sort them, without turning over any more.

---

## Components

- **The deck: 36 cards, 9 signs.** There are no card backs: every card has a different sign on each side. Every possible pair of signs is on exactly one card, so each sign is on 8 cards.
- Each sign has a fixed number, printed in the corner of the card: **Moon 1 · Leaf 2 · Wave 3 · Flame 4 · Eye 5 · Mask 6 · Key 7 · Star 8 · Crown 9**.

**Start with seven signs.** Take out every card with a Star or a Crown on either side. That leaves **21 cards**, to sort into **three orbits of seven**. When you're ready for more, use the whole deck: **36 cards**, sorted into **four orbits of nine**.

You need a big table.

## Setup

1. **Shuffle.** Turn random clumps of cards over as you go, so that both sides get mixed.
2. **Lay all the cards out** so you can see them. Don't turn any over yet.

Nothing is secret and there are no turns. Pick up any card and look at its other side whenever you like, but put it back the same way up. If there are two or three of you, work it out together.

## Step 1: Even out the signs

**Count how many times each sign is showing.** You want every sign to show **3 times** with seven signs, or **4 times** with the whole deck.

At first, some signs will show too often and others not often enough. Fix that by **turning cards over**. Look for a card showing a sign you have too many of, with a sign you need on its other side.

**Count your flips out loud.** Try to use as few as you can.

> **What's a good score?** Add up all the extras. If Moon is showing twice too often and Key once too often, that's 3, so you need at least 3 flips. Most deals can be done in exactly that many. Some need one more, and a very few need two.

## Step 2: Sort them into orbits

**Now stop turning cards over.** You don't need to. Once the signs are even, there's always a way to sort them.

Put the cards into orbits, and move them around as much as you like. An orbit is finished when:

- **its top sides show every sign once,** and
- **its undersides show every sign once.**

It doesn't matter what order the cards are in.

**You win when every card is in a finished orbit.** Your score is the number of flips you used in step 1.

> **A good way to start.** Make a column for each sign, with all the cards showing that sign in it. Now each **row** is an orbit, and its top sides are right already. To fix the undersides, swap cards **up and down within a column**. That never spoils the top.

---

## Questions that come up

**The top sides are all different. Is the orbit finished?** Not yet. Check the undersides as well. It's easy to miss two Moons hiding in the same orbit.

**Do the cards in an orbit have to link up in a circle?** No. "Orbit" is only a name for the group. It just needs every sign once on top and once underneath.

**Can I get stuck?** Not for good. If you've finished one orbit, the cards that are left can always be sorted, so you never have to break it up.

**I turned a card over in step 2.** Turn it back.

**Can I play with six or eight signs?** No. It only works with an odd number.

## Tips (read after your first game)

- **Finish one orbit, then start on the next.** The last two are the easiest, because there's so little left to sort.
- **Look for the sign that's hardest to place.** If only one card in a column has a Key underneath, it decides where the others go.
- **If a sign is hiding twice in one row, it's missing from another.** Swap between those two rows.

## Variants

- **Pocket Orrery (a quick lesson).** Use five signs, Moon to Eye. That's 10 cards, sorted into two orbits of five. Each sign should show twice.
- **Clockmaker (very hard).** Each orbit has to link up into one big loop as well. Start with any card, find the card that shows the sign on its underside, and keep going. You should visit every card in the orbit before you get back to the first one. You may turn cards over whenever you like. Some deals may not be possible.
- **Silent Observatory.** Play together, but don't name or point at a card that somebody else is holding.

---

## Designer notes

> **State: Rough edges.** Rules v0.3, December 2026. Played once, in June 2026, with seven signs and an already even deal. See [ORRERY_playtest_01.md](ORRERY_playtest_01.md).

### What changed in v0.3

- **The puzzle is now two steps: even out the signs, then sort without flipping.** This isn't a new restriction in practice. Once every sign shows equally often, a solution with no more flips always exists: read each card as an arrow from its top sign to its hidden sign, and every sign then has the same number of arrows in and out, so the cards always split into complete orbits (Kőnig's edge-colouring theorem). The same argument shows that removing a finished orbit always leaves a solvable remainder.
- **The Gold, Silver and Bronze ratings are gone.** They scored flips above the "sky debt" (the total of the extras). But anyone who evens out first reaches Perfect or Gold every time, however hard they find the sorting. In 4,000 random deals, the fewest flips needed was exactly the sky debt in 87% of 7-sign deals and 86% of 9-sign deals, one more in 13%, and two more in under 1%. It was never higher. The flip count is still there as a small target.
- **Flips are only counted in step 1,** so nobody has to keep a tally while moving cards around. That was a worry in the plan for the second playtest.
- **Seven signs is now the recommended first game.** It was the *Apprentice* variant.
- The emergency almanac has moved here, because it needs flips that step 2 doesn't allow.

### Why it belongs to this deck

Treat each symbol as a point and each card as the unique road between two points. THE ORRERY asks you to orient and sort those roads into four balanced directed systems: in every orbit, each symbol has exactly one visible arrival and one hidden departure.

The deck guarantees this kind of structure exists. One fixed emergency solution is shown below. The puzzle is not whether the sky can be repaired; it is how close you can get to the best repair for this particular shuffle.

This is the sibling of TWELVE TRIALS, not a replacement for it:

- TWELVE TRIALS sorts the deck into twelve perfect **triangles**.
- THE ORRERY sorts the deck into four complete **orbits**.
- Both are open-information flip puzzles.
- Both turn the all-pairs deck into a search space of possible decompositions.
- THE ORRERY has a visible lower bound, the sky debt, so each deal tells you how many flips are unavoidable before you start.

### The almanac: one fixed solution for the whole deck

Number the symbols 1–9 by their pips. Each line below is one orbit. Use the card for each adjacent pair, including the final pair that loops back to the start.

1. `9 – 1 – 2 – 8 – 3 – 7 – 4 – 6 – 5 – 9`
2. `9 – 2 – 3 – 1 – 4 – 8 – 5 – 7 – 6 – 9`
3. `9 – 3 – 4 – 2 – 5 – 1 – 6 – 8 – 7 – 9`
4. `9 – 4 – 5 – 3 – 6 – 2 – 7 – 1 – 8 – 9`

For example, the first orbit uses the cards `9/1`, `1/2`, `2/8`, `8/3`, `3/7`, `7/4`, `4/6`, `6/5`, and `5/9`.

To orient an orbit, choose a direction around the line and make each card show the next symbol in that direction. The visible faces will contain all nine symbols exactly once, and the hidden faces will also contain all nine exactly once.

This almanac gives a legal solution. It is almost never the best solution for the deal in front of you.

### Open playtest questions

*Updated after playtest 01. Questions answered or superseded are struck.*

1. ~~Is base THE ORRERY satisfying once players understand the visible/hidden double-check, or should Clockmaker become the standard rule?~~ *Answered: standard is satisfying; Clockmaker is prestige only.*
2. Does calculating sky debt feel clever and fair, or does it slow down setup too much?
3. ~~Is the hidden-face verification acceptable at the table, given that inspection is always legal?~~ *Answered: yes, open information feels completely natural.*
4. Does the emergency almanac help players learn, or does it tempt them into a dull fixed solve?
5. What does a thoughtful first 9-symbol game score relative to sky debt?
6. Does the standard 7-symbol game remain satisfying across multiple random deals?
7. Does the 9-symbol game feel manageable after learning on 7, or does it tip into solver territory?
8. Do split-cycle solutions feel valid and satisfying now that the rules explicitly allow them?

---

*Design v0.2 clarified the terminology after playtest 01: standard orbits explicitly allow split cycles, and Clockmaker is a separate prestige challenge. See [ORRERY_playtest_01.md](ORRERY_playtest_01.md).*
