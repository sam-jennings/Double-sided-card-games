---
record_type: game
game: CAIRN
state: Rough edges
players:
  - 1
player_count: "1"
duration: ~10 min
genre: Solo chain patience
complexity: Light
min_players: 1
max_players: 1
min_minutes: 10
max_minutes: 10
physically_playtested: true
public_document: Cairn/CAIRN_rulebook.md
next_step: Repeat the standard trail and record whether failure feels foreseeable.
catalog_order: 10
---
# CAIRN

*A card puzzle for one player · about 10 minutes · ages 10+*

> **Known issue:** It has been played once, but the notes were lost. Still open: do the choices feel meaningful, and does getting stuck feel foreseeable or just unlucky?

**In one minute:** you have three small piles, called cairns, and a hand of four cards. Play a card on a cairn by matching the sign on top, and put it down with its **other** side up. That gives the cairn a new sign to match. Get all 21 cards onto the cairns without getting stuck.

*A cairn is a pile of stones that marks a path. The whole game fits on a tray.*

---

## Components

- **21 cards.** Take out every card with a **Star or a Crown** on either side, and put those 15 cards away. That leaves seven signs: **Moon, Leaf, Wave, Flame, Eye, Mask and Key**. There are no card backs: every card has a different sign on each side. Every possible pair of the seven signs is on exactly one card, so each sign is on 6 cards.

The numbers on the cards don't matter in this game.

## Setup

1. **Shuffle the 21 cards.** Turn random clumps over as you go, so that both sides get mixed.
2. **Put them in a pile.** This is the **draw pile**. You can see the top side of its top card, and that's meant to help you.
3. **Take three cards to start your three cairns.** Put them in a row. Look at both sides of each one, and choose which side goes on top.
4. **Take four more cards as your hand.** You can look at both sides of the cards in your hand whenever you like.

There should be 14 cards left in the draw pile.

## Your turn

1. **Play a card.** Choose a card from your hand that has the same sign as the top of one of your cairns. Either side of your card can be the match. Put it on that cairn with its **other side up**.
2. **Draw a card.** Take the top card of the draw pile, so you have four again.

If you can play a card, you have to.

> **Example.** One of your cairns is showing a Wave. You have a card with a Wave on one side and a Leaf on the other. The Wave matches, so you play it with the **Leaf** up. Now that cairn needs a Leaf.

**Look at the draw pile before you play.** You're about to draw its top card, and you can already see one of its signs. If you leave that sign on top of a cairn, you know you'll be able to play it.

**When the draw pile is empty,** keep playing without drawing, until your hand is empty too.

## Winning and losing

**You win if you play every card.**

**If you can't play any card in your hand, you're stuck,** and the game is over. Count the cards you didn't play, in your hand and in the draw pile. The fewer the better.

| Cards left | How you did |
|---:|---|
| **0** | **You won!** The path is complete. |
| 1–2 | So close |
| 3–5 | Lost on the way |
| 6 or more | You turned back early |

If you're winning easily, try a harder version below.

---

## Questions that come up

**Two cairns are showing the same sign. Which one do I play on?** Either. It makes no difference.

**May I look through the cards in a cairn?** No. Once a card is covered, it's finished with. If you want to know which signs have been used up, keep count as you go.

**May I choose not to draw?** No. Always draw back up to four while there are cards in the draw pile.

**Can every game be won?** Nearly every one, if you play carefully. If you got stuck, there was probably a better way.

## Tips (read after your first game)

- **Don't leave a sign on top that has run out.** Each sign is on only six cards. When they've all been played, nothing can go on that cairn again.
- **Keep the three cairns different.** If two of them show the same sign, you have fewer places to play, and you'll use that sign up faster.
- **Think two turns ahead.** You don't often need to look further than that.
- **Play your awkward cards early,** while you still have somewhere to put them.

## Variants

- **First Trail (easier).** Start with **four** cairns instead of three. This is a good way to learn.
- **Pathfinder (harder).** Hold **three** cards instead of four.
- **The Long Trail (hardest).** Use all 36 cards and nine signs, with three cairns and a hand of **five**. Each sign is on 8 cards. Try it when you're comfortable with the normal game.

---

## Designer notes

> **State: Rough edges.** Rules v0.2, December 2026. Played once, before the notes were lost (see [CAIRN_playtest_01.md](CAIRN_playtest_01.md)).

### What changed in v0.2

- A plain-language rewrite. The game is the same as v0.1. A cairn's "waymark" is now "the sign on top", the "stock" is the "draw pile", and "stones" are cards.
- v0.1 told players to count the cards that had been played, but also to treat covered cards as gone. The rules now say plainly that you can't look through a cairn, so any counting is done in your head.

### Simulation

`cairn_sim.py`, standard game: random play clears about 41% of deals, simple counting about 74%, and planning two turns ahead about 98%. Seeing every card in advance clears 100%. Pathfinder: about 48% with counting and 75% with planning. In The Long Trail, the bigger hand is there because a hand of four at nine signs is mostly luck.

### Why it belongs to this deck

A card here is literally an **edge between two signs**, and the whole game is chaining edges by a shared vertex — something an ordinary deck cannot do, because an ordinary card carries no second sign to chain from. Three properties of the all-pairs deck carry the game:

- **A card is a link.** Placing it consumes one sign at the join and exposes its partner. The trail *is* a walk through the sign-graph.
- **Each sign sits on a known number of cards** (six, in the 7-sign deck). Because you can see the whole deck, you always know how many cards bearing a given sign are still unplaced — so you can keep your waymarks on **live** signs and avoid stranding a cairn on a sign whose cards are all spent.
- **Every pair is unique**, so the card showing one face of the stock is one specific unplaced link, and the candidates shrink as you play — the counting that rewards a careful player.

It also stays honest about double-faced cards. The only state you ever read is the **visible top** of three short stacks plus your hand. Nothing important is ever buried or pressed face-down — the failure that sank OUROBOROS. There is no hidden-face memory; there is deliberate, open counting.

### Open playtest questions

1. **Do the chaining choices feel meaningful, or like arithmetic?** The central fun question — is "which waymark do I expose?" a satisfying decision or dry bookkeeping?
2. **Does getting blocked feel fair?** When the trail dies, does it read as a foreseeable mistake (good) or an arbitrary bad shuffle (bad)?
3. **Is a hand of four the right size** for the standard 7-sign trail — enough choice without trivialising it?
4. **Is the free look actually used?** Do players naturally exploit the stock's visible top, or does it go unnoticed and need teaching?
5. **Is the footprint genuinely tray-sized** in practice (three growing stacks + a held fan), including The Long Trail at nine signs?
6. **Does the difficulty ladder land** — First Trail → standard → Pathfinder → The Long Trail — as a satisfying progression?

*Design v0.2. See also concept sheet §13 in `NEW_GAME_CONCEPTS.md`.*
