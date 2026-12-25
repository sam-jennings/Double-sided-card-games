---
record_type: game
game: CARAVAN
state: Untested
players:
  - 2
  - 3
  - 4
player_count: 2, 3, 4
duration: ~15 min
genre: Simultaneous cut-and-choose
complexity: Medium
min_players: 2
max_players: 4
min_minutes: 12
max_minutes: 20
physically_playtested: false
public_document: Caravan/CARAVAN_rulebook.md
catalog_order: 35
next_step: Table it at 3P and settle the question the simulation cannot — does packing for one *named* neighbour actually change what you pack?
---
# CARAVAN

*An "I cut, you choose" game where everyone plays at once · 2, 3 or 4 players, best with 3 · about 15 minutes · ages 10+*

**In one minute:** everyone puts out three cards for one neighbour, as a pile of two and a pile of one. You choose which side of each card they see. They take one pile, and you keep the other. At the same moment, someone else is doing the same to you. Collect more of a sign than anyone else and you score its number.

*If you know [SILK CUT](../Silk%20Cut/SILK_CUT_rulebook.md), this is the same offer, but nobody waits for a turn.*

---

## Components

- **The deck: 36 cards, 9 signs.** There are no card backs: every card has a different sign on each side. Every possible pair of signs is on exactly one card, so each sign is on 8 cards.
- Each sign has a fixed number, printed in the corner of the card: **Moon 1 · Leaf 2 · Wave 3 · Flame 4 · Eye 5 · Mask 6 · Key 7 · Star 8 · Crown 9**.

You also need table space in front of each player for the cards they win.

## Setup

1. **Shuffle.** Turn random clumps of cards over as you go, so that both sides get mixed.
2. **Take 6 cards each.** Pass the deck round and take your own cards one at a time from the top, straight into your hand. The others will see the top side of each card as you take it. That's part of the game.
3. **Hold your hand tilted towards your chest.** The cards have no backs, so the others could otherwise see the far side. You may look at both sides of your own cards whenever you like.
4. **Put the rest in the middle** as the draw pile. Everyone can see the top card.

Nobody goes first. Everyone does everything at the same time.

## Who you pack for

Each round, you put out cards for **one** other player, and **one** other player puts out cards for you. This changes every round:

| Players | Round 1 | Round 2 | Round 3 | Round 4 | Rounds |
|---|---|---|---|---|--:|
| **3** | left | right | left | right | 4 |
| **4** | left | right | opposite | | 3 |
| **2** | each other | each other | each other | each other | 6 |

"Left" means everyone packs for the player on their left.

## A round

1. **Pack.** Choose **3 cards from your hand** and decide which side of each will show. When everyone is ready, put them down together, in front of the player you're packing for: **a pile of 2 and a pile of 1**, side by side so every card can be seen.
2. **Choose.** Look at the piles in front of you, without touching or peeking underneath. When everyone has decided, count to three and put a hand on the pile you want. **Take that pile. Whoever packed it gets the other one back.**
3. **Place.** Look at both sides of the cards you got, and decide which side of each to keep showing. **That is the sign it counts for, and it can never be flipped again.** When everyone is ready, put them down together in front of you, sorted by sign.
4. **Draw.** Pass the draw pile round. Each player takes 3 cards, back up to 6. Once the draw pile is empty, skip this step.

Your hand shrinks in the last rounds, until all the cards are gone.

> **Example, 3 players, round 1.** Everyone packs for the player on their left. Cara packs for Ana: a pile of two showing **Moon** and **Wave**, and a pile of one showing **Mask**. Ana takes the pile of two. They turn out to be Moon/**Mask** and Wave/**Crown**, and she keeps the Mask and the Crown showing. Cara gets her single Mask back.
>
> At the same time, Ana's piles are in front of Ben, and Ben's are in front of Cara.

## Scoring

The game ends when all hands are empty. Go through the nine signs one at a time:

- Whoever has **more cards showing that sign** than anyone else scores its number: 1 for Moon, up to 9 for Crown. You score the number once, however many cards you have.
- If two or more players tie for the most, nobody scores it.

**The highest total wins.** If it is a tie, whoever won more signs wins. If that is also a tie, whoever won Moon wins. Otherwise, share the victory.

**With 4 players,** a game is only three rounds, so play two games and add up your scores.

---

## Questions that come up

**May I look at the piles in front of other players?** Yes. You just can't touch them.

**May I peek under a card before choosing?** No. Work it out from what you can see.

**May I put out more than 3 cards, or put all 3 in one pile?** No. It is always 3 cards, as 2 and 1.

**May I refuse both piles?** No. You must take one.

**May I look at cards people have already won?** Yes, both sides, at any time. Put them back the same way up.

**May I flip a card I have already placed?** Never.

**I forgot what someone drew. Can I ask?** No. Remembering is part of the game.

## Tips (read after your first game)

- **Look at what your neighbour already has.** A Crown is worth a lot to someone collecting Crowns, and very little to someone who has given up on them.
- **You get the pile they leave.** Make the one you want look worse than it is.
- **Two cards usually beat one,** but two useless cards are worth less than one you need.
- **Five of a sign is always enough.** There are only 8 cards with each sign.
- **Every pair of signs exists only once.** If Crown/Moon is already on the table, the Crown in front of you is hiding something else.

## Variants

- **Open Caravan (a gentler first game).** You may look at both sides of the cards in front of you before choosing. There is no bluffing, and it is a good way to learn how scoring works.

---

## Designer notes

> **State: Untested.** Rules v0.2, December 2026. Never played on a table. Floor-certified over ~4,200 simulated games at 2, 3 and 4 players; see [CARAVAN_design_analysis.md](CARAVAN_design_analysis.md).

### What changed in v0.2

A plain-language rewrite; the game is the same. The December 2026 rules check found no contradictions or stuck positions. It tightened one thing: packing and placing are now "decide, then all put down together", so nobody gains by waiting to see what others do. Hands are also held tilted, as in SILK CUT, because the cards have no backs.

### Untested variant

- **The trailing road** (the fix to try if the road feels flat): at the start of each round, the player with the fewest cards in front of them (ties: fewest signs currently led) names the direction for that round: left or right with 3 players, or left, right or opposite with 4. Try this only if the fixed schedule reads as bookkeeping.

### Follow-up playtest questions

1. **Does packing for a *named* neighbour change what you pack?** This is the design's whole premise and the fastest way to falsify it. The simulation says a bot that ignores who receives the lot does just as well (0.90–1.01×). If the table also cannot feel it, the road is decoration and *The trailing road* is the next thing to try. **Log one offer per round: who you packed for, and whether their spread changed your choice.**
2. **Does simultaneous play feel social, or like four solitaires?** Nobody waits, which is the design's main practical gain over a 4-player SILK CUT — but the cost may be that nobody watches anybody.
3. **Is not being able to retaliate frustrating or interesting?** The player hurting you is never the player you pack for.
4. **Can four people read four offers without the round slowing to a crawl?** You only *need* to read your own.
5. **Is three rounds at 4P a game or a fragment?**

---

*Design v0.1 — September 2026. Floor-certified over ~4,200 simulated games ([`CARAVAN_design_analysis.md`](CARAVAN_design_analysis.md)): always terminates in exactly 12 offers with all 36 cards placed, 0 flow failures at 2, 3 and 4 players; seats fair at every count (no SILK CUT-style second-cutter edge); take-decisions live 36–40% of the time against SILK CUT's 32%; a thoughtful line beats a naive-but-sensible one on matched information by 1.22–1.29×. The road ablation is flat and is question 1 above.*

*Design v0.1 — September 2026. Floor-certified over ~4,200 simulated games ([`CARAVAN_design_analysis.md`](CARAVAN_design_analysis.md)): always terminates in exactly 12 offers with all 36 cards placed, 0 flow failures at 2, 3 and 4 players; seats fair at every count (no SILK CUT-style second-cutter edge); take-decisions live 36–40% of the time against SILK CUT's 32%; a thoughtful line beats a naive-but-sensible one on matched information by 1.22–1.29×. The road ablation is flat and is question 1 above.*
