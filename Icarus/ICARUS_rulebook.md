---
record_type: game
game: "ICARUS"
state: Untested
players: [2, 3, 4]
player_count: "2, 3, 4"
duration: "10–15 min"
genre: "Push-your-luck"
complexity: Light
min_players: 2
max_players: 4
min_minutes: 10
max_minutes: 15
physically_playtested: false
public_document: "Icarus/ICARUS_rulebook.md"
next_step: "Run the first table test: does anyone stop at three on purpose, or push for five? Watch counting load and downtime."
catalog_order: 14
---
# ICARUS

*A game about knowing when to stop · 2, 3 or 4 players · about 10 to 15 minutes · ages 8+*

**In one minute:** you have your own pile of cards. Turn over the top one and add it to your row, then decide: stop and keep the row, or turn over another? A longer row scores double, or even triple. But if you turn over **a sign that's already in your row**, you lose all of it.

---

## Components

- **The deck: 36 cards, 9 signs.** There are no card backs: every card has a different sign on each side. Every possible pair of signs is on exactly one card, so each sign is on 8 cards.
- Each sign has a fixed number, printed in the corner of the card: **Moon 1 · Leaf 2 · Wave 3 · Flame 4 · Eye 5 · Mask 6 · Key 7 · Star 8 · Crown 9**.
- **Paper and a pencil,** if you'd like to write the scores down.

## Setup

1. **Shuffle.** Turn random clumps of cards over as you go, so that both sides get mixed.
2. **Split the deck into equal piles, one for each player.** That's 18 cards each with 2 players, 12 with 3, or 9 with 4. Your pile is your **tower**. Put it in front of you, and don't look through it.
3. **Leave space in the middle** for the **fallen cards**. Lay them out so that everyone can see them.

Everyone can see the top card of every tower, but only the side that's facing up. Choose who goes first. Play goes clockwise.

## Your turn

1. **Turn over the top card of your tower.** Look at the sign that was underneath.
   - **If that sign isn't in your row yet,** you're safe. Add the card to your row, with the new sign showing.
   - **If that sign is already showing in your row, you fall.** The whole row goes to the fallen cards, along with the card you just turned over. You score nothing, and your turn is over.
2. **Stop or go on?** If you're safe, choose:
   - **Go on:** turn over the next card.
   - **Land:** stop here and keep the row.

You always turn over at least one card. The first one is always safe, because your row is empty.

### When you land

1. **Move your row to one side and keep it together.** Every row you keep is scored separately.
2. **Pay the toll:** put the next card from your tower with the fallen cards, without turning it over. Nobody will score it.

The toll means that every stop costs you a card, so it doesn't pay to stop after every single card.

> **Example.** Ana turns over **Star**, **Leaf** and **Moon**. The next card on her tower is showing a **Mask**. Underneath could be any sign except Mask, and three of those eight would make her fall: Star, Leaf or Moon. She decides to land. Her row is worth 8 + 2 + 1 = 11, **doubled to 22**.

## The end of the game

When your tower is empty, you're finished. If you use your last card and you're safe, you land and there's no toll to pay. The game is over when every tower is empty.

**Score each of your rows.** Add up the numbers showing, then:

| Cards in the row | Score |
|--:|---|
| 1 or 2 | the total |
| 3 or 4 | **double** the total |
| 5 or more | **triple** the total |

**The highest score wins.** If it's a tie, whoever has the longest row wins. If that's also a tie, share the victory.

## Working out the odds

You can play on instinct, but you can also count. **Every pair of signs is on only one card.** So if the top of your tower shows a Crown, and the Crown/Key card is already on the table, there can't be a Key underneath.

Everyone may look at both sides of any card that has left a tower, at any time. Put it back the way you found it.

---

## Questions that come up

**The sign I turned over is in somebody else's row. Do I fall?** No. Only your own row matters, and only the one you're building now.

**It's on the back of a card in my row. Do I fall?** No. Only the signs that are showing count.

**The top of my tower shows a sign that's already in my row.** That's good news. The other side can't be the same sign, so that's one fewer thing that can go wrong.

**Can I land before I turn over a card?** No.

**I land, and there's only one card left in my tower.** It goes to the fallen cards as your toll, and you're finished.

**Someone is taking ages to count.** Agree to count only on your own turn.

## Tips (read after your first game)

- **Three cards is a good row, and five is a great one.** The hard question is whether to keep going from three.
- **Look at the top of your tower before you decide.** It tells you which signs could be underneath.
- **Look at your toll, too.** If your next card shows a Crown, landing throws it away.
- **It gets easier to be sure.** Near the end nearly every card is on the table, and you can sometimes prove that the next one is safe.

## Variants

- **Fledgling (a gentler first game).** There's no toll. Instead, everyone gets exactly four turns, and cards left in your tower don't count.
- **Sky High (the original scoring).** Rows of four or more score double, and shorter rows just score their total.

---

## Designer notes

> **State: Untested.** Rules v0.2, December 2026. Never played.

### What changed in v0.2

- **Double from three cards and triple from five.** v0.1 doubled a row of four or more. In simulation that made "always go to four, then stop" nearly as good as careful play. Over 3,000 games for each player count, a bot that counts cards and plans ahead won 55 / 36 / 26% of games at 2 / 3 / 4 players against opponents who always stopped at four, where an even share is 50 / 33 / 25%. Under the new scoring, the same bot wins 60 / 44 / 33% against the best fixed plan, which is always stopping at three. The old scoring is now the *Sky High* variant.
- **Rows aren't turned sideways any more.** Each row is kept together, so you can count its cards at the end.
- The "Fallen field", "banked clutches" and "soaring" are now the fallen cards, rows and double or triple.

### Untested variants

- **Kestrel (memory).** The Fallen field is kept as a single squared *sideways* pile instead of an open spread — the record exists, but only in your head. Deliberate, symmetric hidden-face memory as the challenge; verify disputes at game end. *(Fills the collection's flagged memory-game gap.)*
- **Vulture (meaner, untested).** When a player falls, the player to their left may immediately take the single top card of the fallen row into their own banked clutches (face-up rank as it lies) before the rest hits the Fallen field.

### Card manifest

All 36 pairs (pip–pip): 1–2, 1–3, 1–4, 1–5, 1–6, 1–7, 1–8, 1–9, 2–3, 2–4, 2–5, 2–6, 2–7, 2–8, 2–9, 3–4, 3–5, 3–6, 3–7, 3–8, 3–9, 4–5, 4–6, 4–7, 4–8, 4–9, 5–6, 5–7, 5–8, 5–9, 6–7, 6–8, 6–9, 7–8, 7–9, 8–9.

---

*Design v0.1 was floor-certified over ~50,000 simulated games (termination, card conservation, no stalls, skilled-vs-random ≈1.5–1.6×), under the old scoring. Untested at the table. See [ICARUS_design_analysis.md](ICARUS_design_analysis.md).*
