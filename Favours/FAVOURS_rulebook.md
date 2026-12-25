---
record_type: game
game: FAVOURS
state: Untested
players:
  - 5
  - 6
  - 7
  - 8
  - 9
player_count: "5–9"
duration: ~10 min
genre: Party / simultaneous gift-giving
complexity: Light
min_players: 5
max_players: 9
min_minutes: 8
max_minutes: 12
physically_playtested: false
public_document: Favours/FAVOURS_rulebook.md
next_step: "Table it at 7P with the no-gift-talk rule; check whether people enjoy guessing, and whether two deals leave a clear winner."
catalog_order: 34
---
# FAVOURS

*A party game of giving gifts · 5 to 9 players · about 10 minutes · ages 8+*

**In one minute:** everyone at the table *is* one of the signs, so every card names two of you. Each round, everybody gives a card to someone at the same time. **If yours is the only gift that person gets, you both score.** If they get two or more, they refuse them all.

---

## Components

- **The deck.** There are no card backs: every card has a different sign on each side, and every pair of signs is on exactly one card. You only use some of the cards (see Setup).
- **A bowl of small counters:** coins, sweets, buttons, anything.

You all need to be able to reach each other. With 8 or 9 players, sit at a round table.

## Setup

1. **Sit in a circle and count off the signs.** Going clockwise, the first player is **Moon**, then **Leaf, Wave, Flame, Eye, Mask, Key, Star** and **Crown**, until everyone has one. That is your sign for the whole game.
2. **Find the cards you need.** Keep only the cards where **both** signs belong to someone at the table. Put the rest in the box.
3. **With 6 or 8 players, take out a few more** so that everyone's sign comes up equally often:
   - **6 players:** take out Moon/Mask, Leaf/Eye and Wave/Flame.
   - **8 players:** take out Moon/Star, Leaf/Key, Wave/Mask and Flame/Eye.
4. **Shuffle,** turning random clumps of cards over as you go.
5. **Deal out all the cards.** Pass the deck round, and take your own from the top.

| Players | Signs in play | Cards in play | Cards each |
|--:|---|--:|--:|
| 5 | Moon to Eye | 10 | 2 |
| 6 | Moon to Mask | 12 | 2 |
| 7 | Moon to Key | 21 | 3 |
| 8 | Moon to Star | 24 | 3 |
| 9 | all nine | 36 | 4 |

**Hold your cards flat against your chest.** They have no backs, so the others could otherwise see the far side. You may look at both sides of your own cards.

## How to play

Each round, all together:

1. **Choose a card from your hand, and choose which of its two people to give it to.** Don't let anyone see.
2. **Count to three, and everybody gives.** Put your card in front of that person, with **their sign showing**.
3. **See who got what.**
   - **One gift:** you keep it, face up in front of you. Whoever gave it takes **one counter**.
   - **Two or more gifts:** you refuse them all. Put them in a row in the middle of the table. Nobody scores for them.
   - **No gifts:** nothing happens.

**You can't give a card to yourself.** If a card has your own sign on it, you can only give it to the other person.

**Don't talk about the gifts.** Chat about anything else you like, but don't say or hint who you're giving to, who should give to you, or what's in your hand. Once the cards are down, react as much as you want.

Play until your hands are empty. That is one deal.

> **Example, 5 players.** Ana is Moon, Ben is Leaf, Cara is Wave, Dev is Flame and Ella is Eye. Ana has the Leaf/Flame card, so she can give it to Ben or to Dev. She gives it to Ben with the **Leaf** showing. Nobody else gives Ben anything, so he keeps the card and Ana takes a counter. Cara gets two gifts, from Ben and Dev, so she refuses both.

## Winning

**You score 1 point for each card in front of you, and 1 for each counter you have.**

**Play two deals and add your scores together.** Write down your score after the first deal, put the counters back, then shuffle the same cards and deal again. Keep the same signs.

The highest total wins. If it is a tie, whoever received more cards over both deals wins. If that is also a tie, share the victory.

---

## Questions that come up

**What if I have only one card left?** You have to play it. If it has your own sign on it, you have no choice about who gets it.

**May I look at the cards on the table?** Yes, both sides, at any time. The other side of a gift tells you who the giver turned down.

**Can I give someone a card that doesn't have their sign on it?** No.

**Someone put their card down late.** Give it to the person they'd chosen. If you can't tell, they give at random.

## Tips (read after your first game)

- **Blocking costs you too.** If you spoil someone else's gift, you lose your own point as well.
- **Think about who everyone else will pick.** The person who has had no gifts so far is the obvious choice, so they often get too many.
- **Watch the cards in the middle.** Every pair of people is on only one card. Once it's gone, neither of them can be reached with it again.

## Variants

- **Open Talk.** You may discuss the gifts, plead and make promises. Nothing you say is binding. Expect more ties, because it pays to cooperate.
- **Open hands.** Play one practice deal with everyone's cards on the table, to see how it works.

---

## Designer notes

> **State: Untested.** Rules v0.2, December 2026. Never played.

### What changed in v0.2

- **No talk about gifts.** Sam's decision, 25 December 2026. v0.1 let players discuss everything, and nobody gains by breaking an agreement: a broken promise costs the liar a point. So a friendly table can plan each round and tie. In 8,000 simulated games at 7 players, following an agreed plan gave a shared win 90% of the time, with 3.8 winners on average; independent random play gave 21%. The old rule is now the *Open Talk* variant, and *Silent FAVOURS* is gone.
- **Two deals at every player count.** Under random play, shared wins fall from 18–31% to 9–16%.
- **Cards held against the chest.** v0.1 said nobody should see anyone else's faces, which can't be promised with cards that have no backs.

### Why the 6- and 8-player removals matter

The cards removed form a perfect matching: each sign in play loses exactly one appearance. Removing any other three or four leaves some players named on more cards than others. In simulation, arbitrary removal gives a sign-frequency spread of 2.06 at 6 players and 2.31 at 8. The matching gives 0.

### Counter-free variant (snubs)

A refused card goes back to its giver, who keeps it sideways in front of them for −1 at scoring. It needs no counters, but 37–56% of simulated players finish below zero, which reads as sour at a party.

### Notes from v0.1

*Written before the no-gift-talk rule. References to lobbying describe the old game.*

### Why it belongs to this deck

Nothing else in the collection turns the deck's completeness into a *social* object. The all-pairs property stops being a fact about the cards and becomes the **seating plan**:

- **Every card names two real people**, so there is no such thing as an abstract play. Choosing a card is choosing which two people you are deciding between, and playing it is choosing one of them over the other, in public.
- **Every pair of people exists exactly once**, so the giving graph is complete and symmetric — no player is easier to reach than any other, and everyone holds precisely one card pointed at each other person. An ordinary deck has no second face and so cannot name a second person.
- **The hidden face is the person you passed over.** When you give someone a card, the face pressed to the table names the player you chose *not* to give it to — and they may turn it over and see. The snub is built into the component.
- **The sub-deck scales with the table.** The deck does not merely accommodate 5 to 9 players; it generates a different, correctly-sized, still-complete game for each count.

It also stays honest about the deck's physics. Nothing is ever placed face-down (there is no back to place it on), concealment lives only in a hand you are holding, and every card that touches the table is public from the moment it lands.

### Design intent, and what is being tested

The brief was an **ambient** game: a one-minute teach, high player counts, and playable while the table talks about something else. That was ranked deliberately above scoring well on the collection's usual depth rubric.

FAVOURS meets it structurally — one decision per round, all state public, no history to reconstruct, and a forced fallback so nobody can be stuck — but two things are known and unresolved:

- **Ties are common.** Under random play, 43% (9P) to 55% (6P) of games end level before the tiebreak. The tiebreak and the two-deal variant are the current answers; if they are not enough, the fix is a larger spread of point values, not more rounds.
- **The obvious heuristic loses.** Giving to whoever has received least is what *everyone* reasons toward, so it collides; in simulation it performs at **0.76–0.84×** random play. That is the correct signature for an anti-coordination game and is acceptable here, but it does mean skill is shallow and reads as luck to some players.

Simulation lives in [favours_sim.py](favours_sim.py) — it checks the spoiling price, the even-count removal, and the score distribution at every count. Design history, including the two bugs repaired before this rulebook was written, is [NEW_GAME_CONCEPTS.md](../NEW_GAME_CONCEPTS.md) §31.

**The falsification test.** One 7-player evening, three rounds. Does the table *lobby* — argue, warn, claim targets aloud — or does everyone silently work out the least-crowded recipient? If it plays in silence, the social premise is wrong and this is an anti-coordination puzzle wearing a party game's clothes.
