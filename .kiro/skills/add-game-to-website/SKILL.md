---
name: "add-game-to-website"
description: "Use when Sam wants a double-sided card game put on the website, added to the games list or the collection, or taken from an idea or rules draft to a page with a walkthrough."
---

# Add a game to the website

This takes a game from a rules file to a private preview of the site, with its rules, its entry in the games list and its picture walkthrough. The walkthrough itself is covered by the `game-walkthrough` skill, which this one calls at two points.

Repo: `sam-jennings/Double-sided-card-games`. Live site: https://sam-jennings.github.io/Double-sided-card-games/. **Pushing to `master` publishes the site within a minute**, so work on a branch.

| What Sam asks for | Do |
|---|---|
| A game that isn't in `games.html` yet | All the steps here |
| A walkthrough for a game already in `games.html` | Only `game-walkthrough` |
| A game people can play online | `add-game-to-online-table`, as well as this if the game isn't listed yet |
| An idea with no full rules | Steps 1, 3 and 4 with `state: In the workshop`, and no walkthrough |

**Sam decides two things:** any change to how a game plays, and when it goes live. Being asked to put a game on the website means building the preview. Push to `master` only after Sam has seen it and said yes.

## 1. Find the current version

- Follow "Working alongside another tool" in `AGENTS.md`: pull `master` and read `Project/DECISIONS.md`.
- Find the newest rules. They may be in the repo already. In Claude, read the project memory for the game and the website too: drafts are usually in `/mnt/project-files/<game>/`, often with older versions beside them, and memory says which is current. In Kiro, ask Sam if the repo has no rules file.
- Read what Sam has said or asked about the game. **Anything Sam found unclear must be answered in the rules and shown in the walkthrough.** Keep a list of those questions for step 6.
- Branch from `master`, and check for unpublished branches or previews that touch `games.html`, `index.html`, `walkthrough.html` or `COLLECTION_OVERVIEW.md`.
- Check the title against `.kiro/steering/naming.md`: no key word shared with another game.

## 2. Check and rewrite the rules

Do steps 1 and 2 of `game-walkthrough`, then come back here. Bring changes to play to Sam. Rewording and filling small gaps needs no approval, but list what you did.

## 3. Bring the files in

- Folder in Title Case at the top of the repo: `Light Fingers/`. Files start with the title in capitals: `LIGHT_FINGERS_rulebook.md`.
- The rulebook starts with the game's record. Copy the fields from `Templates/Game Record.md` and use `record_type: game`. `catalog_order` is the highest in the repo plus one. List exact player counts.
- **Only one file may have `record_type: game`.** Remove that block from older versions of the rules, and put a line at the top saying what replaced them.
- Copy every file the rules link to, such as simulators, and check that each one still runs.
- The repo is public. Leave out private notes, and the names of people who tested the game.

`state` is `Untested` for complete rules that nobody has played. Unless Sam has reviewed the rules, give the game this note in `games.html`: `Rules not yet reviewed by the designer`.

## 4. List it everywhere

| File | What to add or change |
|---|---|
| `games.html` | An entry in `GAMES`, next to similar games. Copy a neighbour. `players`, `supported`, `timeLabel`, `weight`, `state`, `played` and `rulebook` must match the record. Also the total in words in the `count` line |
| `COLLECTION_OVERVIEW.md` | The total and state counts, the row in the complete catalogue, a paragraph under its state, the "Coverage at a glance" rows it fits, and the component inventory |
| `index.html` | The total in three places, one of them in words, and the range of players |
| `README.md` | The total, and "N of the N have" been played |

In the `games.html` entry, `tagline` is one line that makes somebody want to play, `idea` is two or three sentences, and `plays` is three steps that match the rules. `pair` is two signs that suit the game. Add `solo: true` to a game made for one player: the Players filter then lists it under 1 only, even if its rules allow more. `online: true` is only for games on the online table.

Run `python3 .kiro/scripts/check_catalog_sync.py` and `python3 .kiro/scripts/check_md_links.py`. The first one compares all the totals, the player range and the walkthrough flags. It doesn't read the wording, the coverage rows or the components.

### Does the site have room for this game?

The site was built around the games it already had, so look for anything the new one stretches:

- **Player count:** is there a button for it in the Players filter, and does `games.html#for-N` work? The last button, 10+, covers everything from ten up, there and in the start page picker.
- **Time:** which Time button finds it? The groups are up to 10 minutes, 11 to 16, and 18 or more, so 17 falls through.
- **Something new to draw**, such as pointing or passing. Extend a shared helper in `walkthrough.html` with an optional setting, then rerun the check on the other games that use that helper.

Try each filter that should find the game, and one that shouldn't.

## 5. Build the walkthrough

Do steps 3 to 5 of `game-walkthrough`. A new game also needs:

- one step for each question on the list from step 1
- the lowest player count in the record, even if that's seven people. After Ella come Finn and Gita
- with six or more people, a picture where only the arrows or cards being talked about are bright, and the rest are faint

If the search for an example round finds nothing in a minute, give up on a deal as soon as it misses the first moment you need. Then ask for fewer moments. Don't just run it for longer.

## 6. Show Sam

Commit and push the branch, add it under "Work in progress" in `Project/DECISIONS.md` on `master`, then do step 6 of `game-walkthrough`. Go from the games list to the rules and the walkthrough in the preview itself.

Tell Sam, in a few lines:

- the preview link, and that the live site hasn't changed
- where the answers to Sam's own questions are shown
- anything added to the rules, and any part of the site that had to change

Then ask one question with these choices, and recommend one:

1. Publish it, and suggest it on the start page and under "Easy to learn without help". Say which player counts it would appear for.
2. Publish it in the games list only.
3. Wait.

## 7. Put it live, once Sam says yes

Do step 7 of `game-walkthrough`. For the start page, add the game to `FIRST`, `PICKS` and `TABLES` in `index.html`, and set `easy` in `games.html`.

Then:

- update `Project/DECISIONS.md`: what Sam decided, and remove the line under "Work in progress"
- if you have a project memory, note that the game is live and that the repo now holds the current rules
- remind Sam that only they can edit the feedback form, in case its list of games needs the new title
- offer the online table if the game would suit remote play