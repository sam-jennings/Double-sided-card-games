# Decisions and Work in Progress

Sam works on this project with more than one AI tool (Claude and Kiro). They can't see each other's chats or memory, so this page is how each one learns what the other did. How to use it is in [AGENTS.md](../AGENTS.md#working-alongside-another-tool).

This repository is public: no names of players, family or testers, and nothing personal.

It records what was decided, not each game's current status. That lives in the game records and the [Collection Overview](../COLLECTION_OVERVIEW.md).

## Work in progress

Work that is unfinished, or finished but not published. Remove the line when it reaches `master`.

| Started | Tool | What | Where |
|---|---|---|---|
| 1 Jan 2027 | Claude | BLIGHT: computer opponents on the online table. Built; waiting for Sam to try it and say publish. | branch `blight-computer-players` |
| 1 Jan 2027 | Kiro | GOLEM: draft rulebook v0.1. Waiting for Sam to review it; the game record, catalogue and website are unchanged, so GOLEM is still In the workshop. | branch `golem-rulebook` |

## Waiting for Sam

Don't settle these without Sam. Remove a line once it is answered, and add the answer below.

- **LODGE:** may players look through the pond, or under its top card, before taking? The rules don't say. The online table shows only the top side.
- **LIGHT FINGERS:** Sam has not reviewed the v0.2 rules yet.
- **RELAY:** Sam has not reviewed the v0.2 rules yet. How it would work with four players is open.
- **PRETENDER online:** two choices made by Claude need a check. The table never shows the number said for a spent card, and the first player moves round by one each round.
- **Deck box:** does the look work, and does a printed test box fit? Nobody has folded one yet.
- **Gaps found while writing the first playtest plans** (each plan lists them; the rules are unchanged). LIGHT FINGERS: may you show your own underside to another player on purpose, and does the counter also play? PRETENDER: who goes first in later rounds, and does everyone redraw for a new round? CABAL: does a card taken with a Wave keep its side up, or may the taker choose again?
- **GOLEM:** (1) Kiro changed the concept so that a blocked blow doesn't follow through. Without it, counting was worth about 2 win points; with it, about 8. Keep it? (2) Standard fight: the Golem takes 20 cards (a counting player wins about 61%) or 21 (about 43%)? (3) The draft says about 15 minutes; the record says 20. (4) The draft renames station, breach and critical to place, crack and split. Details in `Golem/GOLEM_design_analysis.md` §7.
- **Deck name:** none chosen. The site says "The Deck". OBVERSE was rejected in November 2026.

## Decisions

Newest first. "Sam" means Sam decided or approved it. "Claude" or "Kiro" means the tool chose it and Sam can overturn it.

| Date | Who | Decision |
|---|---|---|
| 1 Jan 2027 | Kiro | GOLEM settings, from simulation: the Golem takes 20 cards and the players hold the other 16, the third crack at one place or the second split loses, blocking cards go to the spent pile with no armor rule, two-player hands are open, and only an unblocked blow swings on. See `Golem/GOLEM_design_analysis.md`. |
| 1 Jan 2027 | Kiro | First-session playtest plans written for LIGHT FINGERS (8 players), RELAY (2), PRETENDER (4) and CABAL (4): `<GAME>_playtest_plan_01.md` in each game's folder. |
| 1 Jan 2027 | Sam | Claude and Kiro use the same four skills, kept in `.kiro/skills/`: game walkthrough, add a game to the website, add a game to the online table, and playtest log. |
| 1 Jan 2027 | Claude | Online sessions count towards a proven game, but at least one of the tables that wanted another go must have used real cards. An online session alone doesn't set `physically_playtested`. |
| 1 Jan 2027 | Sam | Kiro Crew loads the shared skills straight from `.kiro/skills/` instead of importing them. Importing from GitHub can't reach that folder, probably because its name starts with a dot. |
| 1 Jan 2027 | Sam | The card design scripts and reviews, the brand-kit fonts and the `r95` printer PDFs are kept in the repository. The older printer drafts, the card face shootout PDFs, the Dial print-and-play PDF and `Designs/card_design_alternatives.html` (rebuilt by `make_card_alternatives.py`) stay out. |
| 1 Jan 2027 | Sam | Claude and Kiro share work through this repository, with this page and the sync rules in `AGENTS.md`. |
| 1 Jan 2027 | Sam | Games on the online table get a "Play online" button on their page. |
| 31 Dec 2026 | Sam | LIGHT FINGERS v0.2 is published, and the start page suggests it for 7 or more players. |
| 31 Dec 2026 | Claude | LIGHT FINGERS: v0.2 (three cards each, a lone thief takes one, hidden sides score) replaces v0.1. Thieves don't turn a stolen card over. Players point at a person, not a card, because that gives them reasons to talk. |
| 27 Dec 2026 | Sam | We build our own online table for remote playtests, and it writes a playtest log by itself. |
| 27 Dec 2026 | Sam | BLIGHT online shows who takes the trick and why, and has a button for each side of a card. |
| 27 Dec 2026 | Claude | The online table doesn't enforce rules, and its move list never names signs that players should remember. |
| 27 Dec 2026 | Sam | Games made for one player are listed under 1 player only, even if their rules allow more. |
| 25 Dec 2026 | Sam | TWELVE TRIALS v1.2: finishing is winning. The expert game counts bright trios, and cards are never turned for good. |
| 25 Dec 2026 | Sam | CROSSROADS v1.3: skipping puts out a light, and the eighth light ends the game. |
| 25 Dec 2026 | Sam | RELAY v0.2 for 2 or 3 players: no passing, one action each turn, and no turning a road that was turned on the turn just before. |
| 25 Dec 2026 | Sam | GLEAN: a tied match goes to whoever won more rounds, then is shared. Partners may not say what they hold. The other side of a played card stays secret until the flip. |
| 25 Dec 2026 | Sam | CAIRN: no looking back through covered cards. CABAL: a Leaf played with three cards in hand draws nothing. |
| 25 Dec 2026 | Sam | FAVOURS: no talk about gifts, and two deals. BRAVADO: first to two round wins, nobody wins if everybody busts, and cards come from a bag. |
| 25 Dec 2026 | Sam | ICARUS: rows of 3 or 4 score double, and 5 or more triple. LODGE: four rounds with two players. |
| 25 Dec 2026 | Sam | THE ORRERY: even out the signs first, then sort with no flips. Start with seven signs. No medals. PRETENDER: cards come from a bag. |
| 25 Dec 2026 | Sam | Rules are written in plain language so that family and friends can learn a game without help. Design history goes under `## Designer notes`, which the site folds away. |
| 25 Dec 2026 | Sam | The website follows the look of the printed Ivory and Midnight cards. The print-and-play PDF keeps its older artwork; don't offer to update it. |
| 25 Dec 2026 | Claude | A high rubric or simulation score doesn't show that a game is good. What counts is whether players ask for another game straight away. Simulated players must see only what a real player could (see [Skill-gap method](SKILL_GAP_METHOD.md)). |

Earlier decisions: [deck size](Decisions/DECK_SIZE_DECISION.md), [house kit](Decisions/HOUSE_KIT_DECISION_2026-07.md) and the [design journal](../NEW_GAME_CONCEPTS.md).
