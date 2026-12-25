# AFTERIMAGE

*A memory game · 2, 3 or 4 players · about 10 to 15 minutes · ages 8+*

**In one minute:** lay all the cards out. Every card shows one sign and hides another. On your turn, flip two cards. If they turn up the **same sign**, you keep them. If they don't, they stay flipped, and the signs they were showing are now hidden. Remember them! When you think there are no pairs left, flip everything to end the game.

*It's like the memory game Pairs or Concentration, except that every card starts off showing you something. An afterimage is what you still see after the thing itself has gone.*

---

## Components

- **The deck: 36 cards, 9 signs.** There are no card backs: every card has a different sign on each side. Every possible pair of signs is on exactly one card, so each sign is on 8 cards.

**For a first game, use 21 cards.** Take out every card with a **Star or a Crown** on either side. That leaves seven signs, and each one is on 6 cards. It takes about half as long, and it's easier to remember. All the other rules are the same.

The numbers on the cards don't matter in this game.

## Setup

1. **Mix the cards.** Spread them on the table and swirl them around, turning cards over as you go, so that nobody knows which side of any card is up.
2. **Lay them all flat,** with a little space between them: 6 rows of 6, or 3 rows of 7 for a first game. Don't look underneath any of them.

Choose who goes first. Play goes clockwise.

## Your turn

Do **one** of these:

- **Guess.** Flip two cards, to try to find a pair.
- **Sweep.** Flip every card that's left, to end the game.

### Guess

1. **Flip any card,** and leave it in its place. Everyone sees the sign that was hidden.
2. **Flip a second card** in the same way. You can look at the first one before you choose.
3. **Compare the two signs you've just turned up.**
   - **They're the same:** it's a pair. Take both cards and put them in front of you. That's **1 point**. Then **have another turn**.
   - **They're different:** leave both cards the way they are now. **Don't flip them back.** Your turn is over.

After a miss, each of those two cards is hiding the sign it was showing a moment ago. Anyone who was watching knows what's underneath.

> **Example.** Ana flips a card from **Leaf** to **Key**, and another from **Star** to **Moon**. That's a miss, so they stay as Key and Moon. Later, Ben flips a card and it turns up a **Leaf**. He remembers that the Key card used to be a Leaf, so he flips that one next. It's a pair!

Keep your pairs face up, with the matching sign showing. **Anyone may pick up a card that's been taken** and look at both sides.

### Sweep

There are nearly always a few cards left at the end that don't make a pair. When you think there are **no pairs left**, use your turn to sweep: flip **every** card that's left, in its place.

- **No two cards show the same sign:** you were right. You get **1 point**, and the game is over.
- **Any two cards show the same sign:** you were too early. Flip every card back to how it was, and your turn is over. You don't lose any points, but now everyone has seen what's hidden.

If there's **only one card left, or none,** you have to sweep. It can't go wrong, so you get the point.

## Winning

You get **1 point for each pair**, and **1 point for the sweep** that ended the game. **The most points wins.**

If it's a tie, and one of the tied players made that last sweep, they win. If not, share the victory.

---

## Questions that come up

**May I flip a card that has already been flipped?** Yes. You can flip any card that's still on the table, including the ones you flipped last turn.

**May I peek under a card?** No. The only way to see a hidden sign is to flip the card in a guess or a sweep.

**May I take notes, or move the cards around?** No.

**May I ask what a card used to show?** No, and nobody may say it out loud, either.

**Is it a pair if I turn up a sign that another card is already showing?** No. It has to be the two cards you flipped in this guess.

**Somebody knocked a card over by accident.** Put it back the way it was. If you saw what was underneath, you're allowed to remember it.

**I know there are no pairs left, but I'm losing. Do I have to sweep?** No. You can guess instead. But a miss might set up a new pair for the next player.

**I took the last pair. What now?** You get another turn, as usual. So you can sweep, and get that point too.

## Tips (read after your first game)

- **Never flip two cards that are showing the same sign.** Every pair of signs is on only one card, so they can't be hiding the same thing. Worse, once you've flipped them, they'll both be hiding the sign they used to show, and that's a pair for the next player.
- **Look at your first card before you choose the second.** If it turned up a Wave, don't choose a card that's showing a Wave. No card has the same sign on both sides.
- **Say it to yourself.** When somebody misses, think "the Key was a Leaf".
- **Count before you sweep.** Start with the number of cards that have a sign (8, or 6 in a first game). Take away the ones showing it on the table. Then take away the ones that players have taken, if that sign is on **either side**. What's left is how many cards are hiding it. If that's never more than 1 for any sign, your sweep can't go wrong.

> **Example.** In a full game, two cards on the table are showing a Crown, and three of the cards that have been taken have a Crown on them. 8 − 2 − 3 = **3**, so three cards are hiding a Crown. There's still a pair to find.

## Variants

- **Sideways cards.** When you flip a card in a guess, leave it turned sideways. Then everyone can see which cards have been flipped before, but not what they're hiding. Turn them all upright again after a sweep that didn't work. Try one game with this and one without.

---

## Designer notes

> **State: Untested.** Rules v0.2, December 2026. Never played. About 130,000 simulated games; see [AFTERIMAGE_design_analysis.md](AFTERIMAGE_design_analysis.md).

### What changed in v0.2

- A plain-language rewrite. The game is the same as v0.1. A "pressed" sign is now a "hidden" one, and a "miss" still means two different signs.
- **The seven-sign game is now suggested for a first game in the main rules.** It was already a variant with the same purpose. In simulation it takes a median of 16 guesses instead of 29, and a weaker memory has more of a chance.
- "Marked flips" is now called "Sideways cards".
- A new tip warns against flipping two cards that show the same sign. It follows from the existing rules.

### Decisions taken in v0.1

These were not settled in the concept. Each one can be reversed without touching the rest.

1. **Tiebreak:** the successful sweeper wins a tie they are part of; otherwise the tie is shared. In the sim this leaves 0% of 2-player games tied, 0–3% at 3 players and 0–6% at 4 players, with seats within 6 points of even. "Whoever took the most recent pair wins ties" was almost identical (0–5% shared), so the choice is about feel: the sweeper rule rewards counting.
2. **Taken pairs are public:** anyone may inspect any taken card at any time, so counting never depends on remembering taken cards.
3. **Cards flip in place and never move** until taken; no peeking, no notes, no rearranging. An accidental reveal is put back with no penalty.
4. **The last pair:** with fewer than 2 cards left, the only move is to sweep. So whoever takes the last possible pair also scores the Sweep point.
5. **A failed sweep** is flipped back in place and ends the turn, with no other penalty.
6. **You may always guess instead of sweeping,** even when you know the game is over.
7. **First-game variant** uses signs 1–7 (21 cards, 7 × 3 grid, counting from 6).
8. **Marked flips** (sideways cards) is a variant, not part of the base game.
9. **Grid:** 6 × 6, first player at random, play to the left.
10. **No memory talk:** nobody may say aloud what a grid card used to show or now presses.

### Simulated facts

- The table usually ends with 2 to 8 cards left in a full game. It empties completely in about 1 game in 80.
- The game never stalls under the sweep rule.

*Design v0.2. Never played.*
