# LIGHT FINGERS: old rules v0.1

> **Replaced by [v0.2](LIGHT_FINGERS_rulebook.md) on 31 December 2026.** Kept as a design record. Don't play from this page.

*A party game of pointing, pleading and petty theft · 7 to 12 players · about 10 minutes · ages 8+*

**In one minute:** everyone puts a card on the table. You can all see the top side; only its owner knows what's underneath. Then everyone points at somebody to rob them. **A thief working alone gets away with the card. Two thieves on the same card trip over each other, and the owner keeps it.** So you want nobody to point at you, or a crowd. Never just one.

---

## Components

- **The deck: 36 cards, 9 signs.** There are no card backs: every card has a different sign on each side. Every pair of signs is on exactly one card, so each sign is on 8 cards.
- Each sign is worth its number, printed in the corner: **Moon 1 · Leaf 2 · Wave 3 · Flame 4 · Eye 5 · Mask 6 · Key 7 · Star 8 · Crown 9**.

Sit in a circle where everyone can see and point at everyone else.

## Setup

1. **Shuffle,** turning random clumps of cards over as you go.
2. **Pass the deck round.** Take your own cards from the top and hold them flat against your chest, so nobody sees the far side. You may look at both sides of your own cards.

| Players | Cards each | Rounds |
|--:|--:|--:|
| 7, 8 or 9 | 4 | 4 |
| 10, 11 or 12 | 3 | 3 |

Put any cards left over back in the box. Choose someone to do the counting.

## How to play

Each round, all together:

### 1. Put out a card

Choose a card from your hand, and **choose which side to show**. Put it on the table under your hand. When everyone is ready, count to three and all lift your hands.

Leave your card where it is. You may peek at the underside of your own card, but not at anyone else's.

### 2. Point once: the threat

Count to three. **Everyone points at another player.** You have to point at somebody, and it can't be yourself. If it isn't clear who you mean, say their name.

### 3. Talk

Keep pointing. The counter slowly counts down from twenty while everyone talks at once. Beg, threaten, make deals, warn people off, recruit a second thief. **You may say anything about any card, true or not,** but don't show anyone the underside of yours.

### 4. Point again: for real

Count to three. On three, **keep your finger where it is or move it to someone else.** No changes after that.

### 5. See who got away with it

Keep pointing, and work out each card by how many people are pointing at its owner:

| Pointing at you | What happens to your card |
|---|---|
| **Nobody** | You keep it, with the **side that was showing** face up. |
| **One person** | They steal it. They keep it with the **hidden side** face up. |
| **Two or more** | They get in each other's way. You keep it, with the **hidden side** face up. |

Kept and stolen cards go in a pile in front of whoever got them. **The side facing up is what the card is worth.** Never turn a card over once it's in a pile.

You can be robbed and still rob someone else in the same round.

Play until your hands are empty.

> **Example, 7 players**
>
> | Player | Showing | Hiding | Points at | Pointed at by |
> |---|---|---|---|---|
> | Ana | Moon 1 | Crown 9 | Gia | Ben and Cara |
> | Ben | Star 8 | Leaf 2 | Ana | Ella and Finn |
> | Cara | Flame 4 | Mask 6 | Ana | Dev |
> | Dev | Key 7 | Wave 3 | Cara | Gia |
> | Ella | Leaf 2 | Eye 5 | Ben | nobody |
> | Finn | Crown 9 | Flame 4 | Ben | nobody |
> | Gia | Wave 3 | Star 8 | Dev | Ana |
>
> Ana's Moon looked suspicious, so two people went for it and she keeps the **Crown**. She also robbed Gia alone and gets the **Star**: 17 points in one round. Ben drew a crowd too, but was only hiding a **Leaf**. Dev steals Cara's **Mask**, and Gia steals Dev's **Wave**. Nobody pointed at Ella or Finn, so they keep what they were showing: **Leaf** for Ella, **Crown** for Finn. Cara gets nothing.

## Winning

**Add up the numbers facing up in your pile.** The highest total wins. If it's a tie, whoever has more cards wins. If that's also a tie, share the victory.

---

## Questions that come up

**Which side should I show?** Show the big side if you think you'll be left alone. Hide it if you think you'll draw a crowd.

**Someone moved their finger late.** It counts as pointing where it was before.

**Do I have to move my finger?** No.

**Can we make a deal?** Yes, but nobody has to keep their word.

**May I look through the piles?** Yes, both sides, at any time. If the Moon/Crown card is already in a pile, a Crown on the table can't be hiding a Moon.

## Tips (read after your first game)

- **If one person is pointing at you, find them some company.** A second thief saves your card.
- **If you share a target, one of you has to leave.** Work out who before the count, or lie about it.
- **A big number on show means a smaller secret,** unless it's a Star hiding the Crown.
- **Don't trust a room that agrees.** Whoever breaks the deal usually does best out of it.

---

## Designer notes

> **State: Untested.** Rules v0.1, 31 December 2026. Never played. Rules not yet reviewed by the designer.

### Why it should work with a crowd

- **Nobody waits.** Every step is simultaneous, so a round has the same steps with 12 people as with 7.
- **The odds don't change with the table.** Everyone has one finger, so on average one finger points at each player, however many are playing.
- **It needs the two sides.** The card is an offer and a secret at once, and what becomes of it decides which side counts. It also teaches the signs' ranking.
- **Playing together doesn't end in a tie.** The table can agree to all point at one person, so everyone else banks what they are showing. With 9 players that pays about 6.7 points on average with random cards, big sides showing. One traitor who robs someone else instead makes about 10.0.

### What the simulator changed

- **First draft:** the owner always scored the hidden side. Hiding the bigger side was then automatic. A trap for thieves who stole a Moon only fixed the Moon cards.
- **Fix:** an owner nobody points at scores the *shown* side. In the 7 to 12 player runs, at least 33 of the 36 cards then had no automatic side to show, and the trap wasn't needed.
- **Considered and left out:** turning your own card over during the second point. It earns a robbed player nothing, and makes turning the big side up automatic for anyone nobody is pointing at.

### What it measured (7 to 12 players, bots that can't talk)

| Measure | Result |
|---|---|
| Cards left alone / stolen / saved by a crowd | about 20% / 63% / 17% with practised bots; 25% / 56% / 19% with habit-driven ones |
| A player's round that earns nothing | 23–25% |
| Tied for the highest total, before the tie-break | 6–9% of games |
| Practised bot at a table of habit-driven bots | scores 1.5–1.6 times the others' average |
| At least one player robbed in every round | 57–96% of games, most often in the three-round game |

The sums also held at 5 and 6 players. The rules say 7 or more because the talk is the point.

### What only a table can settle

1. **Is the twenty seconds loud?** With no talk this is mostly luck. If people sit quietly, the game has failed.
2. **Does being robbed sting?** The likeliest weak spot is somebody being robbed in every round. If it feels sour, try talking first and pointing only once. With 9 simulated players that cut stolen cards from about 62% to 39%.
3. **Is pointing clear with 10 or more?** If not, say names on the second point too.
4. **Does "nobody, one, a crowd" stick after one practice round?**

### Nearby games

*Ca$h 'n Guns* also has everybody aim at someone on a count of three. FAVOURS shares the idea that arriving alone is good and arriving together is bad, but it is quiet and about giving. The three outcomes, and one card being both the bait and the secret, come from this deck.

Simulation: [light_fingers_sim.py](light_fingers_sim.py) and [light_fingers_pact_check.py](light_fingers_pact_check.py).
