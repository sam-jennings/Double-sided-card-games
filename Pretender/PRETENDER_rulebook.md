---
record_type: game
game: "PRETENDER"
state: Untested
players: [3, 4, 5]
player_count: "3–5"
duration: "20–40 min"
genre: "Bluffing / elimination"
complexity: Light
min_players: 3
max_players: 5
min_minutes: 20
max_minutes: 40
physically_playtested: false
public_document: "Pretender/PRETENDER_rulebook.md"
next_step: "First table test at 4 players: does having to attack feel tense or unfair, and does anyone ever put a low side up?"
catalog_order: 38
---
# PRETENDER

*A bluffing game about what your cards are hiding · 3, 4 or 5 players · about 10 minutes a round · ages 10+*

**In one minute:** everyone has a row of cards. The side on top is a **shield**, and the side underneath is a **blade**. To attack, say what number your card is hiding. It has to beat the shield you're attacking, but it doesn't have to be true. If somebody calls you a liar, you turn it over. The last player with any cards wins.

---

## Components

- **The deck: 36 cards, 9 signs.** There are no card backs: every card has a different sign on each side. Every possible pair of signs is on exactly one card, so each sign is on 8 cards.
- Each sign has a fixed number, printed in the corner of the card: **Moon 1 · Leaf 2 · Wave 3 · Flame 4 · Eye 5 · Mask 6 · Key 7 · Star 8 · Crown 9**.
- **A bag you can't see into.** A tote bag, a pillowcase or a hat will do.

**Higher beats lower, with one exception: a 1 beats a 9.** A 9 doesn't beat a 1.

## Setup

1. **Put all 36 cards in the bag and mix them up.**
2. **Everyone draws cards without looking in the bag:** 4 each with 3 or 4 players, or 3 each with 5 players.
3. **Look at both sides of your cards in secret,** and choose which side of each will be on top. Hide them behind your hand, put them in a row in front of you, and uncover them all together.

You may look under your own cards at any time. Choose who goes first. Play goes clockwise.

## Your turn

Do **one** of these three things. You can't pass.

### Strike

Choose one of your upright cards, and any card in front of another player. Say what your card is hiding: **"This hides a 7."** The number has to beat the one showing on the card you're attacking. It can be a lie.

Now anybody can call **"Liar!"**

| What happens | Result |
|---|---|
| **Nobody calls** | The card you attacked is **out**. Turn your own card **sideways**. It's now **spent**. Don't show what it's hiding. |
| **Somebody calls, and you told the truth** | Turn your card over to prove it. The card you attacked is out, **and the caller loses a card too**. Put your card back in the bag and draw a new one. |
| **Somebody calls, and you lied** | Turn your card over. **It's out.** The card you attacked is safe. |

### Unmask

Point at a card in front of another player, and say what number it's hiding. They turn it over.

- **If you're right,** it's out.
- **If you're wrong, you lose a card.** They put the card you pointed at back in the bag and draw a new one.

Nobody can unmask until everyone has had one turn.

### Withdraw

Put one of your **spent** cards back in the bag without showing it, and draw a new one.

---

**Spent cards** can't strike, but they still count as cards. They still have a shield, and they can be attacked or unmasked. If anyone asks what number you said for a spent card, you have to tell them.

**When you lose a card,** you choose which one.

**When you draw a new card,** look at both sides in secret, and put it in your row, upright, with either side on top.

**Cards that are out** go in the middle of the table. Anyone can look at both sides of them at any time.

> **Example.** Ben's Star card is hiding a Wave, but he attacks Ana's Flame and says, "This hides a 5." Ana is holding the Star/Eye card herself. Every pair of signs is on only one card, so she **knows** he's lying. She calls, and Ben loses his card.

## Winning

When you have no cards left, you're out of the round. **The last player with any cards wins the round.**

**The first player to win two rounds wins the game.** If you're short of time, play just one.

---

## Questions that come up

**What if several people call "Liar"?** Only one call counts. The player being attacked comes first, and after that whoever is next clockwise from the player who's striking.

**I was attacked, I called, and I was wrong. How many cards do I lose?** Two: the one that was attacked, and one more that you choose.

**Can I say the same number that's showing on my card?** You can, but it's an obvious lie. The two sides of a card are never the same.

**Can I show people what a card is hiding, to prove a point?** No. You can say anything you like, but cards only get turned over by a call or an unmask.

**All my cards are spent. What can I do?** Unmask or withdraw.

**Somebody was knocked out before their first turn. When can we unmask?** Once everyone who's still in has had a turn.

## Tips (read after your first game)

- **Being believed is dangerous too.** If you told the truth and nobody called, the next player knows what that card is hiding, and can unmask it. If you lied, unmasking it will cost them a card.
- **Check your own cards before you call.** If you're holding the card they say they have, they're lying. Look at the cards that are out, too.
- **A high number on top is a good shield,** but it tells everyone that you're probably hiding something lower.
- **Withdraw a spent card** if you think somebody is about to unmask it.

## Variants

- **Six players.** Draw 3 cards each. Expect somebody to be knocked out early.

---

## Designer notes

> **State: Untested.** Rules v0.3, December 2026. Never played. v0.1 and v0.2 were written in the project files; this is the first version in the repository.

### What changed in v0.3

- A plain-language rewrite. The game is the same as v0.2.
- **A bag replaces the box base,** as in BRAVADO, because it's something every tester has.
- **Small gaps are filled:** claiming the number your own card shows (allowed, but obviously false), two cards lost by a target who calls wrongly, and when unmasking starts if somebody has already been knocked out.
- **The rules check found no way to get stuck.** Every strike and every unmask puts a card out, and you can only withdraw a card that has already struck.

### Simulation (December 2026)

4,000 rounds for each player count, with simple bots that lie, call and unmask at fixed rates. They measure how the cards flow, not how people bluff.

- A round takes about 9 / 13 / 12 turns at 3 / 4 / 5 players. The first player is knocked out after about 7 / 8 / 5 turns.
- The seats are close to even: 32–33% each at 3 players, 23–24% at 4, and 17–20% at 5. About 2 to 5% of rounds aren't counted, because the bots never guess and ran out of believable moves.
- On more than a quarter of strikes, the player had no true strike available, so lying is often forced.
- **Putting the high side on top looks automatic.** A bot that puts its low sides on top wins 23 / 13 / 10% of rounds, where an even share is 33 / 25 / 20%. The bots don't use the clue this gives away (that the hidden number is lower), and people might. This is question 3 below.
- With evenly matched players, first to two wins takes about 3 to 3.5 rounds on average, so roughly 30 to 35 minutes at 10 minutes a round.

### Why the claims matter

- Every pair exists once, so "my Leaf hides a 7" names one specific card. If you are holding Leaf–Key, you *know*.
- A claim that goes unchallenged is not safe. If it was true, the next player can unmask it for a free kill. If it was a lie, that same unmask costs them a card. Being believed is as dangerous as being doubted.
- Dressing is the setup decision. High face up is a strong shield over a weak blade, and tells the table the hidden pip is probably lower. Low face up is the reverse.

### What the table has to settle

1. **Does forced action feel tense or like forced self-harm?** Turn 1 has no safe move. This is the biggest risk.
2. **Standing claims.** Nothing on the table records the number a spent card claimed. Does the table remember without disputes?
3. **Dressing.** Does a read-and-counter-read develop, or does everyone shield up? (If they do, a card showing 2 is known to hide a 1.)
4. **Early exits at 5–6.** Someone is typically out before their third turn. 6 players is the weak count.
5. **Pile-ons.** Targeting is free, as in Coup.
6. **Rematch.** Ask everyone: again, right now?

### Concepts considered

| Concept | Core | Verdict |
|---|---|---|
| **SIGNET** | Each hidden sign is a Coup role with its own power | Cut. Nine powers with no reference cards is TRIGON's look-up failure. Shown faces do nothing. |
| **TRIBUTE** | Coup's coin economy on the 12 counters | Cut. Twelve counters cannot carry income/tax/steal at 4+ players, and it still needs roles. |
| **COLD CASE** | Only action is naming a hidden sign exactly | Cut. No lying. Early turns are 1-in-8 guesses, i.e. no decision (WILDFIRE). Survives as PRETENDER's Unmask. |
| **KINDRED** | Strike a card by claiming you hide *its shown sign* | Runner-up. Very legible, the reveal matches colours. But no shield/blade trade-off, so dressing is empty. Swap it in if rank comparisons feel fiddly. |
| **PRETENDER** | Shown pip = shield, hidden pip = blade, claim by number | Chosen. No per-sign abilities, no counters, three actions, and the deck's two facts (two faces, unique pairs) do all the work. |

### Iteration log (v0.1 to v0.2)

1. **No reason to lie.** v0.1 was strike-only. A truthful strike is usually available, so nobody needed to bluff. → Added Unmask. Now a believed truth is a liability and a lie doubles as bait.
2. **Turtling and stalls.** A free "swap a card" action let players reset forever. → Withdraw only works on spent cards. Every Strike ends in a death, so the game must terminate (0 stalled games in ~170k simulated).
3. **Look-ups.** Claiming "Key" forces the table to recall Key = 7. → Claims are numbers.
4. **Invulnerable Crowns.** A shown 9 could not be struck. → 1 beats 9. With everyone dressing shield-up, turns with a truthful strike available rose from 43% to 59%.
5. **Stock leaks.** A stack of double-faced cards shows its top face. → Blind draw from the box base. Proven and withdrawn cards return to the box, so it never runs dry.
6. **Lying dies at high counts.** At 6 players with 4 cards each, 24 of 36 cards are in play and a lie was known false to someone 41% of the time. → 3 cards each at 5–6 players (21–27%, in line with 22% at 4 players).
7. **First seat is fodder.** The first striker's claim sits exposed longest; seat 1 ran 1–3 points under an even share. → No Unmask in the first round. Structural, not komi.
8. **Dead-card memory.** → Open morgue.

**Numbers, with the caveat that the bots are crude** (fixed lie rate, fixed challenge and unmask rates — they measure card flow, not strategy):

| Players × cards | Median turns | First exit (turn) | Lie known false for certain |
|---|---:|---:|---:|
| 3 × 4 | 10 | 7 | 14% |
| 4 × 4 | 14 | 9 | 22% |
| 5 × 3 | 13 | 6 | 21% |
| 6 × 3 | 16 | 7 | 27% |

Truthful strike available (4P): 59% if everyone dresses shield-up, 78% mixed, 98% blade-up.
