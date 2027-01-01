# Project Instructions

These instructions are shared project guidance for Claude, Kiro, Codex, and other repository-aware agents. Kiro-specific automation remains in `.kiro/`, but it must follow the same catalogue and file-status rules.

## Where to start

Before anything else, pull the latest version and read `Project/DECISIONS.md`. See "Working alongside another tool" below.

1. Read `README.md` for the repository map.
2. Read `COLLECTION_OVERVIEW.md` for the current collection-level picture.
3. For a specific game, find the one file with `record_type: game`, then follow its `public_document` property to the current rules or concept entry point.

## Working alongside another tool

Sam uses both Claude and Kiro on this project. GitHub is the only thing they share, and nothing syncs by itself.

**Before you change anything**

1. Run `git status`. If there are changes you didn't make, or you are not on `master`, tell Sam what you found. Don't discard, stash or overwrite it.
2. Run `git switch master`, then `git pull --ff-only`. If either one refuses, stop and say why. Never force it.
3. Read `Project/DECISIONS.md`. If another tool has the same game or page under "Work in progress", ask Sam before you touch it.

**When you finish**

1. Run the checks that fit the change (see "Compatibility" below).
2. Update `Project/DECISIONS.md`: what Sam decided, anything you chose that Sam may want to overturn, new questions for Sam, and unfinished work with its branch.
3. Commit only the files you changed, by name, and push. Work that isn't pushed is invisible to the other tool. If the push is refused because `master` moved, run `git pull --rebase` and push again. On a conflict, keep both sides' meaning, and ask Sam if they disagree.

**What goes where**

- Pushing to `master` updates the live website within about a minute. Anything players see (rulebooks, `*.html`, `assets/`, `table/`) goes on a branch, listed under "Work in progress", until Sam says to publish it.
- Notes, simulators, playtest reports and the decisions page can go straight to `master`.
- Never force-push, and never commit another tool's unfinished work.
- The repository is public. Leave out names of players, family and testers, and anything personal.

## Sources of truth

- A game's single game record owns its structured metadata: `state`, `physically_playtested`, exact `players`, player bounds, readable and numeric duration, `complexity`, `genre`, `public_document`, and `next_step`.
- `GAME_CATALOG.base` reads game records directly and is the detailed arbitrary-filter interface. `GAME_CATALOG.md` is its Obsidian landing page.
- `COLLECTION_OVERVIEW.md` is the complete human-readable catalogue and detailed status narrative.
- `index.html` is the public landing page; `games.html` is the public catalogue. Keep `games.html`'s game data aligned with the main-file metadata.
- `walkthrough.html` shows an example round of SILK CUT, DEADLOCK, BLIGHT, BRAVADO, CARAVAN, FAVOURS, LODGE, ICARUS, THE ORRERY, PRETENDER, CAIRN, CABAL, AFTERIMAGE, GLEAN and LIGHT FINGERS in pictures. When one of those rulebooks changes, check that its walkthrough still follows the rules.
  Its opening list repeats each game's players and time, so keep those aligned too, and give the game `pictures: true` in `games.html`.
- The start page (`index.html`) suggests games by number of players. Its `FIRST` list repeats each game's name, players and time, so keep those aligned with `games.html`. In `games.html`, `easy` marks a game that a group can learn from its rules with nobody there to explain. It is a judgement about the rules, separate from `state`. `solo` marks a game made for one: the Players filter lists it under 1 only, even when `players` allows more.
- `table/` is the online table for remote playtests. `table/games.js` holds one entry for each game on it (SILK CUT, DEADLOCK, BLIGHT, LODGE and PRETENDER so far): the setup, who may look at what, the scoring, and what the playtest log notes and asks (`table/log.js` writes the log). Give each one `online: true` in `games.html`, which puts a "Play online" button on its page. Save a copied log as the game's next `<GAME>_playtest_NN.md`, without names, because this repository is public. When one of those rulebooks changes, update its entry and run `node --test "table/tests/*.test.mjs"`. If the same moves would now give a different table, raise `VERSION` in `table/core.js`; logs of earlier games can't be opened after that, so copy any that matter first.
- `Project/DECISIONS.md` records what was decided, what is unfinished and what is waiting for Sam. It is not a status index.
- `.kiro/skills/` holds the skills that Claude and Kiro share: `game-walkthrough`, `add-game-to-website`, `add-game-to-online-table` and `playtest-log`. If your tool hasn't loaded one that fits the task, read its `SKILL.md` and follow it. These are the main copies. Kiro Crew reads them straight from this folder (it is one of its extra skill paths), so it picks up a change once the local copy is pulled, with nothing to import. Claude keeps its own copy, which doesn't update by itself, so change a skill here first, then tell Sam to save the new version in Claude.
- `NEW_GAME_CONCEPTS.md` is a design journal and historical concept archive, not a current status index.
- `Archive/` is historical. Never treat it as current guidance without checking a live source.
- `Later/Publishing/` is deferred. Do not introduce publishing priorities into ordinary design work.

## Classification: two fields

**`state`** — exactly one of `Proven`, `Rough edges`, `Untested`, `In the workshop`, or `Shelved`. It tells a player (and the designer) *what to expect* from the game:

- `Proven` — played and works. Just play it.
- `Rough edges` — has been played; works in general but has known bugs or open questions. Feedback helps; a table may even find the fix. Each one carries a one-line known issue on its `games.html` entry and at the top of its rules.
- `Untested` — complete rules, never played. The first table should expect surprises. A rulebook the designer has not yet reviewed says "Rules not yet reviewed by the designer" on its `games.html` entry.
- `In the workshop` — not playable yet: an idea only, or rules with a known problem to solve first.
- `Shelved` — set aside, kept as a design record.

**`physically_playtested`** — `true` once humans have played the game on a table. This is independent of `state` and **never reverts to false**. `Proven` and `Rough edges` imply it is true, and `Untested` implies it is false; a played game can still go back to `In the workshop` if it needs design work before another table.

Do not reintroduce derived flags. "Can I play it tonight?" is `state` in `Proven`, `Rough edges` or `Untested`; "have I tested it?" is `physically_playtested`. Detailed verdicts belong in playtest reports, and the single next action belongs in `next_step`.

Simulation and version numbers are evidence, not states.

## Compatibility

- Use ordinary relative Markdown links so files work in Obsidian and on GitHub.
- `GAME_CATALOG.md` may additionally use one Obsidian Base embed, provided it also includes ordinary links for other tools.
- After moving or renaming a Markdown file, update links and run `.kiro/scripts/check_md_links.py` with an available Python runtime.
- After changing game metadata or either catalogue view, run `.kiro/scripts/check_catalog_sync.py`.
- Keep exact player sets. Do not turn `3, 4, 6` into `3–6`, and do not infer that `2 or 4` supports 3.
- Keep game-specific material together in the game's root-level folder.
- Put active cross-game documents in `Project/`, historical records in `Archive/`, and publication work in `Later/Publishing/`.

## Adding a game

Follow `Project/ADDING_A_GAME.md` and start from `Templates/Game Record.md`. Create one record first; do not manually invent several competing indexes. Then sync `COLLECTION_OVERVIEW.md`, `games.html`, and their displayed collection totals from that record and run both validation scripts. Validators compare totals with the discovered records rather than assuming the collection will always contain a fixed number of games.
