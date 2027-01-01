---
name: "playtest-log"
description: "Use when Sam shares how a game on the double-sided 36-card deck went (a log copied from the online table, a form reply, quick or half-remembered notes), or asks how close one is to proven."
---

# Playtest log

Turn whatever Sam has into a saved session record, then say what it changes. **A thin record saved today beats a full one that never gets written:** BLIGHT and CAIRN have both lost session notes. So save first, and ask afterwards.

Repo: `sam-jennings/Double-sided-card-games`. It is **public**, and pushing to `master` publishes the site within a minute.

This is for the double-sided card games. Logs from Archmage Ascension (Arcane Drought, a table code, turn by turn) are a different project.

## 1. Read what's there

- `AGENTS.md`. Follow "Working alongside another tool": pull `master` and read `Project/DECISIONS.md` first.
- The game's record (the one file with `record_type: game`), its rulebook, its latest playtest plan, and its earlier `*_playtest_*.md` reports.
- `Project/Playtesting/SESSION_LOG.md`, if it exists.
- Project memory, if you have one, for the latest on this game.

Old names: DOWRY is SILK CUT, VIGIL is DEADLOCK, SYZYGY is TRIGON. Notes from before June 2026 that say CABAL mean SNARE.

## 2. Pull out the facts

| Fact | Notes |
|---|---|
| Game and rules version | The version on the site on that date, unless told otherwise |
| Date, player count, length | |
| Real cards or online | Online means the online table |
| Group | Same people as an earlier session, or new? |
| Did Sam play or teach? | "Learned it alone" means from the written rules or walkthrough, with nobody there who knew the game |
| Finished? | A full game or match, or only part of one |
| "Again, right now?" | How many said yes, out of **all the players other than Sam** |
| Where they got stuck | Their words, as close as you have |
| Everything else | Scores, awkward cards, best and worst moments, rules they changed |

Write **"not said"** for anything missing. Don't guess, and don't turn a kind comment into a yes.

**Form replies.** One reply is one person, not one table. Replies about the same game, date and group belong to one session. The form asks "Would you play it again?", which is weaker than "Again, right now?", so record it as "would play again" and don't count it as a yes from the table. If the form gains a question about how many wanted another go right then, count that one.

**Several games in one sitting** get a record each.

### Logs from the online table

Players copy these from Menu, Playtest log. They start with `# <GAME> — online playtest`.

| In the log | What to do with it |
|---|---|
| Players: "one person playing all N seats" | A trial of the table, not a playtest. Tell Sam about any fault it shows. No report and no row |
| Players: mentions computer players | Save a report, and use what the people said about the rules. It doesn't count towards a rung |
| Ended: "the whole match was played" | Finished. "The players stopped early", "left unfinished" and "still being played" are not. For the last one, ask Sam for a later copy |
| "N of M said yes" | M is only the people who answered and didn't make the game. Count the yes answers against **every** player other than Sam. With four guests, "1 of 1 said yes" is one yes out of four. "Maybe" is not a yes |
| "How did you learn this game?" | It learned the game alone if nobody at the table said "Somebody explained it", "I already knew it" or "I made it", and everybody answered. Otherwise write "not said" or "no" |
| "I made it" | That is Sam |
| "Rule slip" in a round | The table doesn't stop wrong moves, so this is where players broke a rule. Treat it as a place they got stuck (step 5). If it happened all game, they weren't playing the written rules: say so beside the rung |
| "Cards or turns put right by hand", "Moves taken back", "Opened the rules" | High numbers point to an unclear rule or an awkward table. Say which round, if the log shows it |
| "Lost connection", "On a phone" | Table problems, not game problems. Keep them out of the verdict |

- Two players may send the same match. If the game, date and scores agree, it is one session. Keep the copy with more answers.
- The log calls people Player A, Player B and so on, but **written answers can contain names**. Take them out before you save.
- It can't show how real cards handle: hiding the far side of a hand, shuffling or dealing. Say so in the report, and leave those questions open. JANUS is playable on a screen and not with real cards.
- On BLIGHT, the table says who takes each trick, so an online session can't show that players worked it out.

## 3. Save the session

1. **Report:** `<Game folder>/<GAME>_playtest_NN.md`, using the next free number. Follow `Templates/Playtest Report.md` and leave out empty sections. For a two-line note, a short report is right: setup, what was said, what it answers, verdict. Mark an old session "retrospective" and an online one "online". Answer the questions already recorded for the game (its `next_step`, plan and last report) as confirmed, refuted or open. For an online log, put the log itself at the end under `## Log from the online table`, with names removed and its headings moved down two levels.
2. **Session log:** add a row to `Project/Playtesting/SESSION_LOG.md`. If the file doesn't exist, create it with the heading row below, then add rows for the sessions that already have reports, so the count starts right. In the last column, link the report.

```
| Date | Game | Players | Version | Where | Group | Learned alone? | Finished? | Again, right now? | Report |
|---|---|---|---|---|---|---|---|---|---|
| 27 Dec 2026 | BLIGHT | 4 | v1.0 | Real cards | Family A | not said | not said | 3 of 3, Sam played | BLIGHT playtest 02 |
```

**Names stay out of the repository.** Use a label such as "Family A" that stays the same each time. Keep who that is in project memory. If you don't have one, tell Sam the label and who you used it for.

Run `python3 .kiro/scripts/check_md_links.py`. Then commit these files by name and push them to `master`: reports don't change what players see. If you can't push, save the files somewhere Sam can get them and say where. Don't end with the session only in the chat.

## 4. Work out how close it is to proven

Work this out **separately for each player count**. Count only finished sessions of the current rules, plus older versions if what changed doesn't affect play. A **yes table** is one where more than half the players other than Sam wanted another go right then. For a solo game, it's a player who dealt again without being asked.

| Rung | Means |
|---|---|
| 0 Blocked | Rules missing, or a known problem must be solved first |
| 1 Ready | Complete rules, no finished game on record |
| 2 Finished | Played to the end, no yes table yet |
| 3 Wanted | One or more yes tables, but not enough for rung 4 |
| 4 Repeats | Three yes tables, from at least two groups |
| 5 Travels | Rung 4, one of those yes tables learned it alone, and one used real cards. **This is proven.** |

**Fewest sessions left** is the largest of: 3 minus the yes tables; 1 if the yes tables are all one group; 1 if no yes table learned it alone; 1 if no yes table used real cards. With no yes tables it is 3, and on rung 0 it is 3 after the fix.

- Online sessions count for every rung, but say how many there were: "three yes tables, two of them online".
- If a missing fact decides the rung, give both: "rung 1 now, rung 3 if they finished". Until Sam answers, use the lower one.
- A table that says no doesn't lower the rung, but always mention it: "wanted by 2 tables of 3". Drop to rung 0 only for a problem that stops people playing.
- Some early rungs rest on Sam's summary instead of dated sessions. SILK CUT at 2 players is on rung 4 this way, and needs only a table that learns it alone. Keep such a rung and note its source.

The rung is not the site's **state**. Sam decides the state, and a game Sam marks Proven can sit on a low rung.

## 5. Sort out where they got stuck

For each one, find the passage in the current rulebook and say which it is:

- **Missing:** the rules don't cover it.
- **Hard to find or unclear:** they do, but the table missed it. Quote the line and draft a better one.
- **Already fixed:** they had older rules.
- **A fault in the online table:** the rules are clear, but the page got in the way. Use the `add-game-to-online-table` skill for the fix.
- **Not a rules problem:** the cards are awkward to handle, or the choice itself is dull.

Repeated confusion is a fault in the rules, not the players. If an earlier session hit the same thing, put it first. If the problem comes from the deck and would affect other games, check it against `Project/Playtesting/DECK_PLAYTEST_FINDINGS.md` and add to the finding that matches, or start a new one.

Rewording goes on a branch, because players see the rules. **Anything that changes how the game plays goes to Sam first**, tied to what the table did. One table is thin evidence, so prefer watching for it again over changing a rule, unless the game broke. If the game has a walkthrough or is on the online table, check that both still match after any rule edit.

## 6. Update the catalogue

Do this on a branch, because `games.html` is part of the site.

| | After a session with real cards | After an online session |
|---|---|---|
| `physically_playtested` | `true`, for good | Leave it: it means played on a real table |
| State | A first session means the game can't stay `Untested`. Recommend one using the table in `.kiro/steering/playtesting.md`, and let Sam decide | Leave it, unless the session broke the game. Then recommend one |
| `next_step` | The single most useful next thing | The same. For a game never played with real cards, that is usually a session with them |

- `Rough edges` also needs a one-line known issue in `games.html` and at the top of the rules.
- Match these to the record: `COLLECTION_OVERVIEW.md` (its table row, its paragraph, and the totals and played list at the top), `games.html` (`state`, `stage`, `played`, `issue`), and the "untested" or "played once" label in `walkthrough.html` if the game is there.
- Run `python3 .kiro/scripts/check_catalog_sync.py` and `python3 .kiro/scripts/check_md_links.py`. While a first session waits for Sam's choice of state, leave `physically_playtested` and the views alone too, because the check needs them to agree.
- In Kiro, saving a report also starts the hook "Playtest report state sync", which offers these same changes. Do them once, by the table above. The hook doesn't know about online sessions, so turn down `physically_playtested` for those.

Add the branch under "Work in progress" in `Project/DECISIONS.md` on `master`, and any question for Sam under "Waiting for Sam". Publish only after Sam says so: bring the branch up to date with `master`, repeat the checks, push, and remove the line.

## 7. Tell Sam

Keep it short, in this order:

1. What's logged, and the rung: "BLIGHT at 4 players: rung 3, two more sessions at least."
2. What people got stuck on, and the fix.
3. **One** thing to test next: which game, how many players, who, and what to watch. Choose what moves the rung or settles the biggest open question.
4. Only the questions that would change the rung or the next step, all together, at most three.
5. What needs a yes: the state, a rule change, publishing.

If you have a project memory, save the new rung, the group labels and anything still waiting on Sam.

## Example

Sam: "BLIGHT, 4 players, 3 wanted another go."

Three is more than half whether Sam played (3 of 3) or watched (3 of 4), so it's a yes table. Sam didn't say if they finished, so: "Logged. BLIGHT at 4 players is on rung 1 for now, and rung 3 with two sessions left if they finished. Did they finish the full match, did you teach it, and had any of them played it before?" Then the next test, for example a second group at 4 players who learn it from the walkthrough alone.
