# GOLEM

*A co-operative boss fight · 1 or 2 players · about 15 minutes · ages 10+*

**In one minute:** the Golem is a stack of 20 cards, and the top card always shows the sign it will strike next. Block it with a card from your hand that has that sign, or let it through. A blow that gets through leaves a **crack** at that sign's place in the wall, and then it swings on: the sign that was underneath it is where it lands next. If there's already a crack there, it **splits**. Three cracks at one place, or two splits anywhere, and the wall falls. Last all 20 blows to win.

*A golem is a giant made of clay or stone. It doesn't think, so you can read it. You just can't read all of it.*

---

## Components

- **The deck: 36 cards, 9 signs.** There are no card backs: every card has a different sign on each side. Every possible pair of signs is on exactly one card, so each sign is on 8 cards.

The numbers on the cards don't matter, except to put the wall in order.

## Setup

1. **Mix the cards.** Spread them on the table and swirl them around, turning cards over as you go, so that nobody knows which side of any card is up.
2. **Build the Golem.** Pick up 20 cards one at a time, **without turning any of them over**, and stack them in a neat pile. This is the Golem. Its top card shows a sign. Nobody may look under it.
3. **Take the other 16 cards.** Playing alone, you hold all 16. With two players, take 8 each.
4. **Leave room for the wall:** nine places in a row, one for each sign, in number order from 1 to 9. You don't need anything to mark them. Leave space beside them for the **spent pile**.

Hold your cards in a fan. You can look at both sides: turn the fan round to see the other side of every card.

**Two players:** your hands are **open**. Show each other your cards, talk about anything, and decide together. It's one fight.

## A blow

The sign on top of the Golem is the blow. Call it X.

1. **Block, or let it through.** Decide together.
   - **Block:** play one card from your hand that has **X on either side**. Put it and the Golem's top card on the spent pile. That's all: the blow is over.
   - **Let it through:** go on to step 2.
2. **Lift the Golem's top card and look underneath it.** Everyone sees the sign on its other side. Call it Y.
3. **Crack.** Lay the card at **place X**, with **X showing**. It's a crack. Lay cracks at a place in an overlapping column so you can count them. If that's the **third crack** at place X, the wall falls. You lose.
4. **Swing.** If place Y has a crack that is **upright**, turn one of them sideways. It's a **split**. If that's the **second split** in the wall, it falls. You lose. If place Y has no upright crack, nothing happens.

Then the next card of the Golem is showing, and that's the next blow.

> **Example.** The Golem shows a **Wave**. Your only Wave card has a **Key** on the other side, and you want to keep it, so you let the blow through. You lift the card: it's hiding a **Flame**. Lay it at the Wave's place, Wave up. It's the first crack there. Now the blow swings to the Flame's place. There's one crack there already, upright, so turn it sideways. That's one split. One more and the wall falls.

## Winning

**Last all 20 blows and you win.** Count the cracks in the wall, sideways ones too:

| Cracks | |
|---:|---|
| 4 | Flawless. That's the fewest possible. |
| 5 | Strong |
| 6 | Held |
| 7 or more | Scraped through |

You can never block everything: there are 20 blows and only 16 cards to block them with.

## Harder or easier

Change how many cards the Golem takes. Each card makes a clear difference.

| The Golem takes | You hold | |
|---:|---:|---|
| 19 | 17 | Learning game |
| 20 | 16 | Standard |
| 21 | 15 | Hard |
| 22 | 14 | Heroic |

With two players and an odd number of cards, one player holds one more. It makes no difference, because hands are open.

---

## Questions that come up

**May we look under the Golem's top card before we decide?** No. You only lift it after you've decided to let the blow through.

**May we look at cards on the table?** Yes. Pick up any crack, or any card in the spent pile, and look at both sides. Put a crack back the way it was: same place, same sign up, upright or sideways. Never touch the Golem's stack.

**Does a blocked blow swing on?** No. Blocking stops the whole blow.

**Can a split crack split again?** No. A split is a crack turned sideways, and only an upright crack can be turned. If every crack at place Y is already sideways, the swing does nothing.

**Does a sideways crack still count towards three at that place?** Yes. Count every crack at the place, upright or sideways.

**Can I block with a card that has X on its hidden side?** Yes. X can be on either side of the card. Turn it so X shows as you play it, so your partner can check.

**We disagree about whether to block.** In a two-player game, the player holding the card decides.

## Tips (read after your first game)

- **Every blocking card costs you two signs.** If you block a Wave with your Wave–Key card, you no longer have that Key to block with. Before you block, look at the other sign on the card. Keep the cards whose other sign still has the most blows to come.
- **Count before you let a blow through.** Every card you can't see is in the Golem. Each sign is on 8 cards. For the blow's sign X, find every X card you *can* see: in your hands, in the wall, on the spent pile. The X cards that are missing are in the Golem, and the blow you're looking at is one of them. Their other signs are the places it could swing to. If none of those places has an upright crack, the blow can't split anything, and letting it through is cheap.
- **Sort the spent pile.** Lay spent cards in rows, one row for each sign, each card in the row of its lower number, showing its higher number. Then every card you've seen is easy to find.
- **Spread the cracks.** Two cracks at one place means every blow to that place from now on has to be blocked.
- **A blow to a place with no cracks and no way to split is often the one to let through**, even when you could block it.

---

## Designer notes

> **State: In the workshop.** Rules v0.1, January 2027, drafted by Kiro from the July 2026 concept. Never played. Rules not yet reviewed by the designer. Simulation: about 1.4 million games; see [GOLEM_design_analysis.md](GOLEM_design_analysis.md).

### What the simulator found

- The game always ends: it is never more than 20 blows.
- At the standard setting, a player who counts wins about **61%** of games, a sensible beginner who always blocks when they can wins **41%**, and random play wins **10%**. Counting alone is worth about **8 win points**.
- On about a quarter of blows the choice makes a big difference (10 win points or more). The best line lets a blow through that it could have blocked on 13% of its choices.
- Each card the Golem takes from the players moves a counting player's win rate from 74% (19 cards) to 62% (20), 43% (21) and 18% (22).

### Choices made in v0.1

None of these were settled in the concept. Each one can be reversed without touching the rest.

1. **A blocked blow doesn't swing on.** The concept had the follow-through happen "either way". That left the hidden side with no effect on any decision, and counting was worth only about 2 win points. This is the one real change to the concept.
2. **The Golem takes 20 cards, and the players hold the other 16.** The concept had 18 and 18 with two players, and 12 solo with 6 set aside. Using every card makes counting exact and gives solo and two-player the same numbers. The concept's solo game was won only 14% of the time by the best bot.
3. **Third crack at one place, or second split, loses.** As in the concept. A fourth crack or a third split made the game much more forgiving for random play than for good play.
4. **Blocking cards go to the spent pile,** not to the place as armor. Armor had no rule in the concept, and armor and cracks would both show the same sign at the same place. A version where armor soaks up a split raised the random win rate from 10% to 29%.
5. **Two-player hands are open,** with free talk. A held fan shows its other sides to the player opposite, so hidden hands would leak anyway, and silent play lowered the counting player's win rate from 61% to 50%.
6. **Only an upright crack can split.** So the number of splits is the number of sideways cards.
7. **Grades by cracks:** 4 flawless, 5 strong, 6 held, 7 or more scraped through. Four is the fewest possible.
8. **Anyone may look at both sides of any card on the table,** never at the Golem's stack.
9. **Difficulty is set by how many cards the Golem takes,** 19 to 22.
10. **Words:** "place" for the concept's station, "crack" for breach, "split" for critical, "block" for parry, "swing" for follow-through.
11. **If two players disagree,** the one holding the card decides.
12. **Duration about 15 minutes** (the record still says 20).

### Not yet decided

- The campaign in the concept (THE NINE TRIALS OF THE TENTH) waits until this base game has been played.
- Is the standard fight 20 cards or 21? 21 is harder (about 43% for a counting player) and makes counting matter more.

*Design v0.1. Never played.*
