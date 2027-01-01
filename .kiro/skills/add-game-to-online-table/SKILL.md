---
name: "add-game-to-online-table"
description: "Use when Sam wants a double-sided card game added to the online table for remote playtests, or when a rule changes in a game already on it."
---

# Add a game to the online table

The online table is the `table/` folder of the repo `sam-jennings/Double-sided-card-games`. It moves cards and hides hands. Players follow the rules themselves, so don't write rule enforcement. Before you start, follow "Working alongside another tool" in `AGENTS.md`: pull `master` and read `Project/DECISIONS.md`, which lists unpublished work on the table and its branch. If you have a project memory, read its notes on the online table too.

| File | What it holds |
| --- | --- |
| `table/games.js` | One entry for each game. The comment at the top explains every field |
| `table/core.js` | Shuffling, moving, flipping, undo. Shared by every game |
| `table/app.js`, `table.css` | The page |
| `table/log.js` | The playtest log: works out a report from the room's list of moves, and holds the questions every game gets |
| `table/net.js` | Rooms in the shared database |
| `table/tests/` | Automatic tests, browser checks and the preview builder |

Start with an entry in `games.js`. A game that works in a new way will also need the shared files: LODGE needed six additions and PRETENDER about ten. Build each one as a general feature that the entry switches on, never as a check for one game's name in `core.js` or `app.js`, and explain it in the comment at the top of `games.js`.

### What the table can already do

The comment in `games.js` has the details. Check here before building anything.

| The game has | Use |
| --- | --- |
| A hand | Nothing to add. Cards keep their place, and players get Turn card, Turn all, Sort and Gather |
| Only one card held at a time | `holds`: both sides are shown to its owner, with no hand tools |
| Cards whose position matters | Area kind `slots`, and the `swap` step to replace a card. `move` puts a card at the end, which ruins a memory game |
| A discard pile | Area kind `heap`: only the top card can be seen |
| A private look under a card | `peek` on the button |
| Everyone acting at once | `all` in `status`, and `any: true` on the button. Without `any`, the second person's press does nothing |
| One player preparing cards in secret | `packs` |
| Everyone choosing sides in secret, then uncovering together | `holds` with `dress`. The cards stay in hand, each player's button sets a "ready" flag, and `settle` lays them all down |
| Cards drawn from a bag, or put back in it | `bag: true`, and the `bag` step. Nobody sees the next card or what was drawn |
| Cards its owner may look under at any time | `under: 'owner'` on `slots`: written under each card, on the owner's screen only |
| Cards that turn sideways | `sideways` on `slots`, and `spin: 90` |
| A pile whose cards anyone may study, both sides | Area kind `pairs` |
| Anybody calling out of turn, such as "Liar!" | `all` in `status`, `any` as a list of flags, and `settle`. See step 2 |
| Saying a number | A row of `small` buttons |
| A trick, where the table can work out who wins it | `win` in `tag` outlines the winning card, and `status` says who takes it and why |
| A step where somebody only has to press the button | `rote: true` in `status`, so that the log doesn't count it as thinking time |
| A button for one side of a card | `sign` on the button draws that sign |
| Another player's name in the status line | `{0}`, `{1}` and so on, for the seat |
| Cards others should notice being handled | `touch`: outlines them on every screen until the next one |

Every game also gets the playtest log without any work: date, length, breaks, scores, who went first, time taken for moves, undos, cards put right by hand, hand tools, rules opened, lost connections, phones, and stopping early. The game's own lines and questions are step 3.

Not built yet: counters.

## 1. Read the rules and write down who sees what

Read the whole current rulebook, not the walkthrough or memory. For every place a card can be, answer:

- Which side does everyone see, and may anyone look underneath? Set `under` to `open` or `no`. For a look that only some players get, set `no` and use `peek`.
- Does it matter which place a card is in, or whose card was touched? At a real table everybody sees that. Online they only see it if the entry says so with `slots` and `touch`.
- Does the rulebook say people see the sides that show as cards are dealt or drawn? If so, set `showDeal`. Draws from the pile are always shown for a moment.
- Do several players act at the same moment, at any point, including setup?
- When a card is covered or discarded, may anyone go back and look at it?
- Is remembering part of the game? The "What happened" list must never name a sign. That covers things said aloud too: if players have to remember what somebody claimed, show it only while it is being decided, and ask about it in the log's questions.
- Can anybody act out of turn? Write down who may, until when, and who counts first if two do.

If the rules leave a step unclear, build the stricter reading (the table shows less), carry on, and put the question to Sam with the preview. Don't change the rulebook to match the code.

## 2. Write the entry

- Give the game `online: true` in `games.html`. That puts a "Play online" button on its page, and an automatic test fails without it.
- Use the exact player counts in the rulebook. Don't turn "3, 4 or 6" into 3 to 6.
- `status` always says whose move it is and what they do, in the rulebook's words.
- `actions` gives one button for each real step. Each button sends all its steps as one move, so one Undo takes back one thing.
- Offer a button only to the players who may press it. Sam was confused when everybody in BLIGHT saw "I take the trick". If the table can work out who that is, `status` says who and why.
- When a card can be used showing either side, give one button for each side, the side facing the player first. Nobody should have to turn a card over before playing it.
- Only one card can be picked at a time. When a step needs two, let the player pick one and give a short button for each choice of the other, such as "My 1st". When it needs a third choice, such as a number to say, make that a new `stage` with its own buttons and a "Choose again".
- Keep button labels under about 25 letters, so that they fit beside a card on a phone. With four or more buttons, aim for 15, so that two fit in a row, and put the shared words in `lead`.
- For a turn with several steps, keep one `stage` flag and let `status` and `actions` both read it.
- `said` gives the words for the "What happened" list. A power is "used the power to swap two cards", not "used a Mask".
- Anything that depends on what several players have done goes in `settle`, never in a button. In SILK CUT both players can press "Place" at the same moment. When the button decided what came next, the game got stuck.
- A press can arrive late, after the game has moved on. `any: true` lets it through whatever has changed, so use it only when a late press does no harm. Otherwise give `any` the list of flags that must not have changed, with a flag that counts up each time the question is asked. Without that, a late "Let it go" would answer the next claim.
- For a call that anybody can make, let the first press count straight away, as a shout would. Then leave a step before the cards are turned over in which somebody who comes first by the rules can still take over the call.
- `games.js` and `core.js` load each other, so `SIGNS` isn't ready while `games.js` loads. Use it inside functions, never in a constant at the top.
- `count` follows the rulebook's scoring, including special cases. `final` follows its tie-breaks in order. `next` rotates who goes first.

## 3. Write the playtest log lines and questions

Every game needs both `facts` and `ask` in its entry. First read the game's playtest plan if it has one (`<GAME>_playtest_plan_NN.md`, especially the hypotheses and the record sheet), its earlier playtest reports, `next_step` in the game record, and any open questions in the designer notes. The log should answer those.

**`facts(r, who)`** returns lines about one round, taken from the moves.

- Work out anything on the record sheet that the moves can show: turns before the round ended, how it ended, how often each choice or power was used, and the points a power moved.
- Report rule slips where the moves prove one, such as not following suit while holding the sign. They show which rule isn't clear. Test that legal play never reports a slip.
- Give counts and results, not opinions. It must also work when a round was stopped halfway, where `r.result` is null.
- Use `who(p)` for every player, never a name.

**`ask`** holds three or four questions, all optional, each with two to four short answers to tap.

- Ask only what the log can't see: whether something felt fair, fun, too long or too much to remember.
- Take each one from a doubt about this game, such as a complaint at an earlier session or a hypothesis in the plan. Leave out general questions.
- Word it neutrally, and include an answer for "it didn't happen" when that is possible.
- Don't repeat the shared questions in `log.js`: again right now, how they learned it, unclear rules, anything else. "Again, right now?" stays first, because it is only honest straight away.

The log must never give anything away. It leaves out the round being played, and nobody can read the others' answers before sending or skipping their own. Keep both true if you change `log.js`.

## 4. Test

In `table/tests/table.test.mjs`, add:

- Many random full games through the same buttons players use. All 36 cards must always be somewhere, and the game must end.
- The rulebook's own examples, played by pressing the buttons and checked against `count`.
- Special scoring, tie-breaks, and any moment when two players can press at once.
- The walkthrough's round, if the game has one, pressed button by button. It is an example that has already been checked against the rules.
- At least one round whose `facts` lines you check by hand. The shared LOG tests already run every game at every player count and fail on gaps such as "undefined".

Run `node --test "table/tests/*.test.mjs"`. Then serve the repo with `npx http-server -p 8123 -c-1` and run the browser checks, up to four at a time:

- `solo.browser.mjs` plays a round alone, for phone and for computer. Teach it the new game's taps. The table turns to whoever is next by itself, so don't make the script choose the seat from the status line: "Ana's Star strikes…" can be a question for somebody else. Its deals are the same on every run, and it reports cards that stick out of their player's place.
- `room.browser.mjs` opens three browsers in a real room. Extend it if the game hides cards in a new way, and check that nobody else's screen shows them. It deletes the room it made. Never touch other rooms, because the database is shared with Archmage. Errors that say 412 are normal: two people pressed at once and the later one tried again.
- `log.browser.mjs` plays a whole match in a real room, answers the questions, reads the log and stops a second match early. Run it when `log.js`, `app.js` or the questions changed. It deletes its own room.
- `hand.browser.mjs` checks turning, Sort and Gather. Run it when `app.js` or `table.css` changed.

Look at the pictures, not only the test results. LODGE passed every test while the cards you had to pick were hidden behind the buttons, and with five players on a computer PRETENDER's rows lay on top of each other. Look at the largest player count on a computer as well as on a phone. On a phone, the cards you must act on, the status line and the buttons must be visible without scrolling, at the largest player count and near the end of a round. Take a picture at every kind of step, with a card picked, because that is when the most buttons show. `solo.browser.mjs` prints the height of the table and the height that is visible. "Try it alone" has an extra row of names at the top, so a few pixels over there is fine in a real room.

If you changed the shared files, play the other games with `solo.browser.mjs` too, and compare everything it prints with the same run on a copy of `master` served on another port. They should be identical. That only means something if both copies of the script deal the same cards, so if `master` has an older `solo.browser.mjs`, use the new one for both.

If the same moves would now give a different table in an existing game, raise `VERSION` in `core.js`. Games in progress will then ask players to reload. Logs of earlier games can't be opened after that either, so ask Sam to copy any that matter first.

## 5. Preview, then publish

1. Commit to a branch, not `master`, and add it under "Work in progress" in `Project/DECISIONS.md` on `master`. Pushing `master` publishes the site.
2. Build the preview with `sh table/tests/build-preview.sh <folder outside the repo>` and open it once to check it runs. In Claude, use `/mnt/project-files/online-table/preview` and publish the changed files to the private preview page linked in memory. In Kiro, serve the folder and give Sam the local address. On Windows, run the script in Git Bash. The preview only has "Try it alone", because a private page can't reach the database.
3. Tell Sam what to try, the questions you chose for the game, and anything the table can't show about the game, such as shielding real cards.
4. Publish only after Sam says so. Then check a real room on the live address.
5. Add the game to the list in `AGENTS.md`, run both `.kiro/scripts/check_*.py`, and update `Project/DECISIONS.md`, plus the project memory note if you have one.
6. If the game needed something new, propose adding it to the table of what the table can do in this skill.

## When Sam sends a playtest log

Players copy or save it from Menu, Playtest log. Save it in the game's folder as the next `<GAME>_playtest_NN.md`. Copies say Player A and Player B, but check the written answers for names, because the repo is public. Keep who each player was in project memory. If you don't have one, tell Sam and leave it out of the repo. Compare it with the playtest plan, say which questions it settles, and mark the session as online: it says nothing about handling real cards. "Again, right now?" counts when more than half of the players other than Sam say yes.

Treat a log marked as one person playing every seat as a trial of the table, not a playtest.

## When a rule changes

Compare the changed rulebook with the game's entry: player counts, deal, who may look, buttons, scoring and tie-breaks, and the log's `facts` and `ask`. Update the tests with it, then follow steps 4 and 5.