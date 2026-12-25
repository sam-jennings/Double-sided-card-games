---
record_type: game
game: "BLIGHT"
state: Proven
players: [3, 4, 6]
player_count: "3, 4, 6"
duration: "~25 min"
genre: "Trick-taking / avoidance"
complexity: Medium
min_players: 3
max_players: 6
min_minutes: 25
max_minutes: 25
physically_playtested: true
public_document: "Blight/BLIGHT_rulebook.md"
next_step: "Run a full match at 4 players; check hand comfort and luck over multiple rounds."
catalog_order: 1
---
# BLIGHT

*A trick-taking game of dodging the rot · 3, 4 or 6 players · about 25 minutes · ages 10+*

**In one minute:** everyone plays one card. Then all the cards are flipped over, and whoever was hiding the highest number has to take them all. The numbers that were hidden are penalty points. **The lowest total wins, so you are trying not to win tricks.**

A quiet Moon on the table may be hiding a Crown that costs somebody nine points. Make sure it isn't you.

*New to trick-taking games? A "trick" is one round in which each player plays a single card and one player takes them all.*

---

## Components

- **The deck: 36 cards, 9 signs.** There are no card backs: every card has a different sign on each side. Every possible pair of signs is on exactly one card, so each sign is on 8 cards.
- Each sign has a fixed number, printed in the corner of the card: **Moon 1 · Leaf 2 · Wave 3 · Flame 4 · Eye 5 · Mask 6 · Key 7 · Star 8 · Crown 9**.

> **Say this aloud before your first game:** a sign *is* its number. Crown is always 9 and Moon is always 1. There is no "low Crown" or "high Moon". Every card has two different signs, so it has two different numbers, one on each side.

You also need a pencil and paper, or a phone, to note the scores.

## Setup

1. **Shuffle.** Turn random clumps of cards over as you go, so that both sides get mixed.
2. **Deal out the whole deck:** 12 cards each with 3 players, 9 each with 4 players, 6 each with 6 players.
3. **Pick up your hand.** You may look at both sides of your own cards whenever you like. Tilt your hand towards your chest, because the cards have no backs and the others can see the far side. (Everyone sees one side of each card during the deal. That's fine.)
4. **Choose who leads first.** Anyone will do; the first lead passes around the table each round.

You will play **one round per player**: 3 rounds with 3 players, 4 with 4, 6 with 6.

## Playing a trick

1. **Lead.** The first player puts one card on the table with either side showing. The sign that shows is the **led sign**.
2. **Follow.** Going clockwise, each other player plays one card.
   - If you have a card with the led sign **on either side**, you must play one, with the led sign showing. Check both sides of your cards.
   - If you have no card with the led sign, play **any card, either side showing**. This is called a **slough** (say "sluff"), and it can't win the trick.
3. **Reveal.** When everyone has played, flip every card in the trick over.
4. **Take the trick.** Look only at the cards that had been showing the led sign, including the leader's. Whichever of them now shows the **highest number** wins, and its owner must take **every card in the trick**. Ties can't happen.
5. The player who took the trick leads the next one. Keep going until all hands are empty.

## Your rot pile

Keep the cards you take spread out in front of you, **exactly as they landed after the flip**. Don't turn them back over. The numbers now showing are your penalty points.

> **Example, 3 players.** Ana leads a card showing **Flame**; its other side is Leaf. Ben has a Flame/Key card, so he must follow, and plays it showing **Flame**. Cara has no Flame on any card, so she can play anything. She plays a card showing **Moon**, with Crown on the other side.
>
> All three cards are flipped: Ana's now shows **Leaf (2)**, Ben's **Key (7)** and Cara's **Crown (9)**. Cara didn't follow, so her Crown can't win. Between Ana and Ben, Ben's 7 is higher, so Ben takes all three cards: 2 + 7 + 9 = **18 penalty points**. Ben leads next.

## Scoring

At the end of a round, add up the numbers showing in your rot pile and write the total down. Then shuffle and deal again, and the next player clockwise leads first.

After the last round, **the lowest total wins**. If that is a tie, whoever took fewer tricks over the whole game wins. If it is still a tie, it goes to whichever of them comes first in turn order, starting from the player who led the first round.

### Taking everything: "shoot the rot"

If one player wins **every single trick** in a round, they score **0**, and each other player scores the total of **all** the penalty points in that round. This is very rare. Don't plan on it, but do watch for it.

---

## Questions that come up

**Do I have to follow if I can?** Yes, if the led sign is on either side of any of your cards. If someone misses one by mistake, let them take the card back and play a legal one.

**So the sign I show doesn't decide who wins?** Right. Everyone who follows is showing the same sign. The number on the *other* side decides.

**Can the leader end up taking the trick?** Yes, if their hidden number is the highest among the cards showing the led sign.

**I can't follow. What should I play?** Usually your worst card, with its **low** side showing. Its high number then lands in someone else's pile.

**May I look at other players' rot piles?** Yes, both sides, at any time. Put the cards back as you found them.

**Can 5 play?** Not officially. If you want to try it, set one card aside, sign showing, and deal 7 each. Nobody has tested this.

## Tips (read after your first game)

- **Lose on purpose, and get rid of something while you do.** If your card is going to lose the trick anyway, make it the one with the highest hidden number that still loses.
- **Lead a card with its high side showing.** The hidden number is then small, so you probably won't take your own trick.
- **Keep an eye on the Crowns.** Eight cards have one. Knowing who still holds them is most of the late game.
- **Running out of a sign helps you.** Once you can't follow it, you can hand your worst cards to someone else.
- **If one player keeps winning tricks, make sure somebody else wins one.** They may be trying to take everything.

## Variants

- **Only Crowns Bite (a gentler first game).** Ignore the other numbers: each Crown showing in your rot pile is 1 penalty point.
- **The Passing.** Before each round, pass 3 cards to the player on your left. This softens unlucky hands.
- **Partners (4 or 6 players).** Sit in alternating teams and add your team's penalties together. Taking every trick scores 0 for your team.

---

## Designer notes

*BLIGHT is the dark sibling of [GLEAN](../Glean/GLEAN_rulebook.md): the same trick engine, the opposite goal. First table test: [BLIGHT_playtest_01.md](BLIGHT_playtest_01.md).*

*Design v1.0 — simulated (`blight_sim.py`; 20,000 rounds per line, seed 42), first tabled June 2026. Figures corrected December 2026, because the first simulator let its players see hidden numbers. Sensible play beats random by **1.87× (3P) / 1.75× (4P) / 1.36× (6P)**, thinner at 6P (the lighter, higher-variance option). A careful planner beats players who always follow low by 1.76× / 1.52× / 1.26×, mostly through better leads at 3–4P. Seats are near-flat. Nobody shoots the rot by accident, and a player who tries every round manages it 1–5% of the time — a live but rare gambit. The hidden-face-is-penalty design means the rot pile must be stored **penalty-face-up** (orientation as state) so nothing is remembered — a deliberate fix for the deck's hidden-face memory trap. **Caveats for the first table test:** does ducking create satisfying agony or passive low-card-dumping? Does eating a surprise hidden 9 read as drama or a gotcha? Is the shoot threat exciting when it so rarely comes off? Sibling: **GLEAN** (same engine, accumulation goal).*
