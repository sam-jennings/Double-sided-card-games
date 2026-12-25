---
record_type: game
game: "CABAL"
state: Untested
players: [3, 4]
player_count: "3–4"
duration: "~15 min"
genre: "Bluffing / hidden powers"
complexity: Light
min_players: 3
max_players: 4
min_minutes: 15
max_minutes: 15
physically_playtested: false
public_document: "Cabal/CABAL_rulebook.md"
next_step: "First table test at 4 players: do people remember the six powers after one round, or keep looking them up?"
catalog_order: 39
---
# CABAL

*A bluffing game about secret powers · 3 or 4 players · about 15 minutes · ages 10+*

**In one minute:** each of your cards shows one sign and hides another. On your turn, say which sign you're hiding, and use its power. You might be lying. If somebody calls you a liar, whoever is wrong loses a card. The last player with any cards wins.

*If you know Coup, this will feel familiar. [PRETENDER](../Pretender/PRETENDER_rulebook.md) is a related game with no powers to learn.*

---

## Components

- **15 cards.** Take out every card with a Key, a Star or a Crown on either side. That leaves six signs: **Moon, Leaf, Wave, Flame, Eye and Mask**. There are no card backs: every card has a different sign on each side. Every possible pair of the six signs is on exactly one card, so each sign is on 5 cards.
- **A bag you can't see into.** A tote bag, a pillowcase or a hat will do.

The numbers on the cards don't matter in this game.

## Setup

1. **Put the 15 cards in the bag and mix them up.**
2. **Everyone draws 2 cards** without looking in the bag.
3. **Look at both sides of your cards in secret,** and choose which side of each will be on top. Hide them behind your hand, put them in front of you, and uncover them all together.

You may look under your own cards at any time. Choose who goes first. Play goes clockwise.

## Your turn

Say **"I'm hiding a..."** and name a sign, then use its power. You don't have to be telling the truth, and you don't say which card it is. You can't pass.

| Sign | What it does |
|---|---|
| **Leaf** grows | Draw a card from the bag. You can't have more than 3 cards. |
| **Flame** burns | Choose another player. They lose a card. |
| **Wave** carries | Choose a player who has **more cards than you**. Take one of their cards, whichever you like. |
| **Eye** sees | Look at the undersides of all of one player's cards. |
| **Mask** changes | Put one of your cards back in the bag without showing it, and draw a new one. |
| **Moon** reflects | *Not for your own turn.* When somebody uses a Flame, Wave or Eye on you, say "I'm hiding a Moon" to stop it. |

When you get a new card, look at both sides in secret, and put it in front of you with either side on top.

## Calling a liar

When anybody says what they're hiding, **anyone else can call "Liar!"** That includes saying "I'm hiding a Moon".

- **If it was true,** they turn over a card that's hiding that sign, to prove it. **The caller loses a card.** The power works. Then the player puts the card they showed back in the bag, and draws a new one.
- **If it was a lie,** **the liar loses a card,** and the power doesn't work.

If somebody lies about a Moon and gets caught, they lose a card, **and** the power they were trying to stop still happens.

**When you lose a card,** you choose which one. Slide it to the middle of the table **with the same side up. Nobody may look underneath it.**

> **Example.** Ana says, "I'm hiding a Flame," and tries to burn one of Ben's cards. Nobody calls her a liar. Ben says, "I'm hiding a Moon." Cara doesn't believe him, and calls. Ben turns over a card with a **Moon** underneath, so Cara loses a card, and Ana's Flame does nothing. Ben puts the Moon card back in the bag and draws a new one.

## Winning

When you have no cards left, you're out. **The last player with any cards wins.**

---

## Questions that come up

**What order does everything happen in?** First, anyone can call the player whose turn it is a liar. If the power is still going to happen, the player it's aimed at can say they're hiding a Moon. Then anyone can call *them* a liar.

**What if several people call "Liar"?** Only one call counts. The player the power is aimed at comes first, and after that whoever is next clockwise from the player who made the claim.

**I called somebody a liar, and I was wrong. Can I still use a Moon to stop their power?** Yes, if it's aimed at you and you still have a card.

**I was burned, I called, and I was wrong. How many cards do I lose?** Two: one for the wrong call, and one for the Flame.

**A Wave was aimed at me. I called, I was wrong, and now I don't have more cards than they do.** The Wave still happens, if you have a card left.

**Can I name a sign that my own cards are showing?** Yes, if another of your cards could be hiding it. A card can't hide the sign it shows.

**May I say Leaf if I already have three cards?** Yes, but you don't draw. Somebody can still call you a liar.

**What if the bag is empty?** A Leaf does nothing. For a Mask, or after proving a claim, you put a card in first, so there's always one to draw.

## Tips (read after your first game)

- **Count the signs you can see.** Each sign is on only five cards. If four Flames are showing and you're hiding the fifth yourself, nobody else can have one.
- **The sides you show are clues.** Every sign you put on top is one that somebody can use to catch out a liar.
- **Your own cards are clues too.** Every pair of signs is on only one card. If you have the Leaf/Flame card, nobody else's Leaf can be hiding a Flame.
- **If somebody has used an Eye on you, change a card.** Until you do, they'll know every time you lie.

## Variants

- **Five players.** It works, but there are fewer cards left in the bag, so it's easier to catch a liar.

---

## Designer notes

> **State: Untested.** Rules v0.2.1, December 2026. Never played. v0.1 was written in the project files; this is the first version in the repository. SNARE was called CABAL until June 2026, so older notes that mention CABAL mean that game.

### What changed in v0.2.1

- One more small gap is filled: you may say Leaf when you already have three cards, but you don't draw. There's a new tip about pairs. Play is the same.

### What changed in v0.2

- A plain-language rewrite. The game is the same as v0.1.
- **A bag replaces the box base,** as in PRETENDER and BRAVADO.
- **Small gaps are filled:** the order of calls and Moons, who comes first when several people call, using a Moon after a wrong call, a Wave whose target has just lost a card, and drawing when the bag is empty.
- **One thing to watch:** no rule forces the game to end, because Eye and Mask never remove a card. The v0.1 simulations had no stalled games, but careful players might stall.

### What the shown faces do

They are evidence, not powers. Each sign is on exactly five cards, and every one you can see showing, in play or lost, is one that nobody can be hiding. A rule that a card is immune to the sign it shows was tried and cut: a last card showing Flame could not be burned, and two of those stall the endgame.

### Issues found and fixed in v0.1

1. **An open discard pile kills lying.** With 15 unique cards, revealing both faces of every dead card lets the table locate almost everything. A lie was provably false to someone 47% of the time at 4 players and 63% at 5. → Dead cards keep their hidden face. That brings it to 25% and 32%, in line with PRETENDER's 22%.
2. **Naming the exact card is too precise here.** In PRETENDER a claim names one card. With 15 cards and most of them in play, that is caught about half the time. → The claim is "I hide a Flame" across your whole row. You only flip a card if called.
3. **No coins.** Twelve counters cannot carry Coup's economy. → Cards are the currency: Leaf is income, Flame spends an opponent's, Wave taxes the rich.
4. **Free kills.** Flame has no cost. → Moon is the brake: the sims show 5–8 Moon claims a game, so most burns become a "Liar?" decision.
5. **Runaway leader.** → Wave only works upward, and the cap of 3 stops Leaf snowballing.
6. **Six players.** 12 of 15 cards are dealt and a lie is provable 78% of the time (open pile). → 3–4 players, 5 at a stretch.
7. **Stalls.** Every card is unique and deaths are permanent, so the game runs out of cards. No stalled game in any run.

**Numbers (closed discard, crude bots — card flow, not strategy):**

| Players | Median turns | First exit (turn) | Lie provably false | Turns with no truthful action |
|---|---:|---:|---:|---:|
| 3 | 13 | 6 | 20% | 18% |
| 4 | 19 | 7 | 25% | 18% |
| 5 | 23 | 7 | 32% | 20% |

About one turn in six you hold nothing usable and must lie. That is the Coup pressure the design wants.

### What the table has to settle

1. **Look-ups.** Six powers with no reference card. This is TRIGON's failure at two-thirds scale. The bet is that each verb is the picture (leaf grows, flame burns, eye sees, mask changes, wave carries, moon reflects). Count how often anyone asks "what does Wave do?" after round one.
2. **Is Moon too central?** One sign blocks everything. Does every attack collapse into the same Moon-or-not coin flip?
3. **Is Wave too strong?** It is a two-card swing. The richer-target limit is the only restraint.
4. **Eye plus unique pairs.** Once I have seen your hidden faces I know every lie you tell until you Mask. Strong, or oppressive?
5. **Do dead cards stay unturned?** A concealment rule the table has to keep.
6. **Rematch.** Again, right now?
