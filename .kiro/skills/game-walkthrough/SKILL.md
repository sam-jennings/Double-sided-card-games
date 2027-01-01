---
name: "game-walkthrough"
description: "Use when Sam wants a picture walkthrough made or updated for a double-sided card game, or when a rule changes in a game that already has one."
---

# Game walkthrough

A walkthrough shows one example round of a game, a step at a time, with real cards drawn on screen. It is for family and friends who have a deck and are learning **without Sam there to explain**. The rulebook is rewritten in plain language at the same time, so the two agree.

Repo: `sam-jennings/Double-sided-card-games`. Live site: https://sam-jennings.github.io/Double-sided-card-games/. **Pushing to `master` publishes the site within a minute**, so work on a branch.

## Two points where Sam decides

1. **Any change to how a game plays.** Bring it to Sam before building on it. Rewording a rule without changing it needs no approval. If the rules are silent on a small point, take the simplest reading that fits the rest, build with it, and list it with the preview for Sam to settle.
2. **Going live.** Show a private preview, and push to `master` only after Sam says so.

If Sam asks which games to do next, suggest the ones that are hard to follow from words alone, or that most need testing by people who haven't met them.

## Before you start

- Follow "Working alongside another tool" in `AGENTS.md`: pull `master` and read `Project/DECISIONS.md`. Then branch.
- Look for unpublished work on the same files: `Project/DECISIONS.md`, other branches, project memory if you have it, and previews still waiting for Sam. `games.html` and `AGENTS.md` are the usual clashes. If there is some, agree early which goes first.
- If the game isn't in `games.html` yet, start with the `add-game-to-website` skill. It sends you back here for the walkthrough.
- If the walkthrough already exists, read "When something changes later" at the end, and do only the steps it needs.
- If another skill sent you here for steps 1 and 2 only, stop after step 2.

## 1. Check the rules

Read `AGENTS.md`, the game's record (the one file with `record_type: game`), its rulebook, and any playtest notes. Then try to play it from the rulebook alone, at the lowest and highest player counts. Look for:

- a situation the rules don't cover: ties, an empty draw pile, no legal move, everybody failing at once
- two passages that disagree, or an example that breaks a rule
- a setup that can't be done with this deck
- a strategy that always wins, or a turn with no real choice
- table talk that spoils the game and isn't mentioned
- wrong sums, especially card counts and scores
- a playing time that doesn't fit: multiply the number of rounds by the time per round in any playtest notes

The deck: 36 cards and 9 signs (Moon 1, Leaf 2, Wave 3, Flame 4, Eye 5, Mask 6, Key 7, Star 8, Crown 9). Each card has two different signs, one on each side. Every pair of signs is on exactly one card, so each sign is on 8 cards. There are no card backs: whoever faces a card sees one of its sides, so check what each player can really see. Drawing from a bag, or taking the top card of a pile, shows different things.

For each problem, tell Sam what happens at the table, the fix you recommend, and what it costs. If a claim about balance matters, work it out or simulate it, and say which you did. If there are no problems, say so and carry on.

## 2. Rewrite the rulebook

Follow the layout of a finished one, such as `Lodge/LODGE_rulebook.md`: a short "In one minute" paragraph, components, setup, your turn, scoring, then examples.

- Use short, everyday sentences, and one name for each thing throughout.
- Say what to do with your hands: slide it without turning it over, put it down this way up.
- Give the reason for a rule that people are likely to get wrong.
- Keep every rule. Compare the old and new versions line by line, and list anything that was dropped or changed.
- Put design history under a `## Designer notes` heading. The site folds that away for players.

## 3. Work out the example round

Choose the cards before writing any words. A good round:

- uses the usual players: Ana, Ben, Cara, then Dev, Ella, Finn and Gita
- uses the lowest player count that shows the game properly
- shows the main choice, one thing going wrong, and each special rule a first game is likely to meet
- has players choosing for sensible reasons, using only what they could know at that moment
- ends with a score that can be followed by eye, ideally a close one

**Finding one.** Don't build the deal by hand: the moments you want rarely fit together, and forced moves look odd. Search for it instead.

1. Write a throwaway script, outside the repo, that plays the game by the rulebook. Give the players simple, sensible habits, and let them use only what they could see. The side a played card is hiding is the easy one to get wrong: in a trick, nobody knows it until the flip. Check this before you copy players from one of the repo's simulators. BLIGHT's and GLEAN's were corrected in December 2026, but SILK CUT's may still peek.
2. List the moments the round must show, such as a special rule, a mistake and a close finish.
3. Play thousands of random deals and keep the ones that contain those moments. Prefer the shortest. If almost none pass, count how many deals fail each condition, then loosen the one that rules out the most. Keep each search under a minute.
4. Read the best few move by move. Every move needs a reason a person would accept. If one doesn't, choose another deal or improve the habits, and don't invent an excuse for the move.
5. Copy the chosen deal and moves into the page's data, and check them again in step 5.

The script finds an example. It doesn't show that the game is balanced or fun.

Then say how the full game continues and who wins it.

## 4. Build it in `walkthrough.html`

Read the comment at the top of the script and one existing game that works in a similar way:

| The game has | Copy from |
|---|---|
| Rows of hidden cards | LODGE |
| Tricks | BLIGHT |
| Cards given round a table | FAVOURS |
| Everyone pointing at each other, or six or more players | LIGHT FINGERS |
| A grid of claimed cards | DEADLOCK |
| A grid that empties as cards are matched | AFTERIMAGE |
| Claims, lies and special powers | CABAL |
| One player, piles and a draw pile | CAIRN |

If the new game shares its rules with one that is already there, as GLEAN does with BLIGHT, let the older game's functions take the new game's data instead of copying them. Then run the checks in step 5 on the older game too.

**Cards** are two digits: the side showing, then the side underneath. `'48'` is a Flame with a Star underneath, and `flipped('48')` is the same card turned over.

**Data first.** Put the deal and every move in one constant. Work out positions, winners and totals from it with small functions. Don't type a score or a "who has what" into a picture if the page can work it out.

**Steps** are a list of `[title, words, picture]`, where `picture` is a function that returns HTML:

```js
['She keeps it, Moon side down', '<p>If you keep a card, it replaces one of your four.</p>', () => lodge(1, 0, { hot: 3 })]
```

Shared helpers include `card(c, { small, flip, dim, hot, tag })`, `cards`, `zone`, `line`, `hand`, `grid` (score tables), `table` (people in a circle, with arrows), `says` (speech), `why` (the shaded reason box) and `KEY`. `tag: 'other'` prints the sign on the underside beneath the card. Use these before adding new styles.

**Writing the steps**

- Aim for 11 to 13 steps, one idea in each. The title says what happens: "Cara turns Ana's Crown over".
- Use two short paragraphs at most. Add a `why` box when a player's reason isn't obvious.
- Explain a rule when it first matters, not all at the start.
- Outline the card being talked about, and flip a card only on the step where it is turned over.
- Never show a hidden side without saying who can see it.
- Keep pictures the same size from step to step: when a card leaves a grid, leave its space empty.

**Join it up**

- `walkthrough.html`: add the game to `GAMES` with `name`, `pair`, `who`, `hue` and `steps`. Add `untested: true` if nobody has played it, or a `note` such as `'played once'`. Keep the note to about 16 letters, or the label wraps on a phone. Its key must match the game's `id` in `games.html`.
- `games.html`: add `pictures: true` to the game. That gives it the Walkthrough label, the filter and the link. Rewrite its `tagline`, `idea`, `plays` and `issue` in the same plain words as the new rulebook.
- `AGENTS.md`: add the game to the sentence that lists the walkthroughs.
- If the rulebook's version number went up, search the repo for the old one. It is repeated in the game's record or concept file, `COLLECTION_OVERVIEW.md` and `games.html`.
- Players and time appear in the record, `COLLECTION_OVERVIEW.md`, `games.html`, `GAMES` in `walkthrough.html` and, for some games, `FIRST` in `index.html`. If one changes, change them all.

**Two places that recommend games**

- `easy` in `games.html` puts a game under "Easy to learn without help". It is `true`, or a list of the player counts that suit, such as `[4, 6]`. It's a judgement about the rules, so a walkthrough alone doesn't earn it. If the new rules make you think it should change, suggest it to Sam.
- The "How many of you are there?" picker on the start page uses `PICKS`, `FIRST` and `TABLES` in `index.html`. Every game in it links to its walkthrough, so a game needs one before it can be added. Suggest a change to it, but don't make it unless Sam agrees.

## 5. Check it

**The round against the rules.** Write a throwaway script that opens the page and tests its own data. Cover at least: no card appears twice, every card has two different signs, turns go in the right order, every move is legal, each hand or row matches the moves so far, and the scores follow the rulebook. Constants in the page, such as `CABAL`, can be used directly inside Playwright's `page.evaluate`. Work out what the rules say should happen separately from the page's own functions, or a mistake in them will pass.

Then read each step beside the rulebook, and check every number and card named in the words, because a script won't read those. Check each `why` box too: could that player really know that, at that moment?

**The layout and the links.** Serve the repo folder with `python3 -m http.server 8123`, save this outside the repo, and run it. It opens every step on a small phone, a phone and a computer, and saves sheets of screenshots. Then it goes from the games list to the rules, to the walkthrough, and back to the rules. It takes a few seconds and also works on the preview folder and the live site.

```js
// node check.js <site address> <game id> <folder for pictures>
const { chromium } = require('playwright'), fs = require('fs');   // or the full path to playwright
const [site, id, out] = process.argv.slice(2), base = site.replace(/\/?$/, '/');
const STEPS = process.env.PAGE || 'walkthrough.html';   // the preview uses index.html
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const proxy = base.startsWith('https') && process.env.HTTPS_PROXY;
  const b = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
  const open = async (n, width, height) => {
    const p = await b.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    p.on('pageerror', e => console.log('PAGE ERROR', n, e.message));
    p.on('response', r => r.status() >= 400 && console.log('MISSING FILE', r.status(), r.url()));
    return p;
  };
  await Promise.all([['phone', 390, 844, 5, 300], ['small', 320, 640], ['computer', 1280, 800, 2, 800]].map(async ([n, w, h, across, wide]) => {
    const p = await open(n, w, h), shots = [];
    await p.goto(base + STEPS + '#' + id);
    const steps = await p.evaluate(i => GAMES[i].steps.length, id);
    for (let i = 1; i <= steps; i++) {
      await p.evaluate(x => { location.hash = x; }, id + '/' + i);
      await p.waitForFunction(t => document.querySelector('.count').textContent.includes('step ' + t + ' of'), i);
      const r = await p.evaluate(() => { const q = document.querySelector('.picture'); return { page: document.documentElement.scrollWidth - innerWidth, picture: q.scrollWidth - q.clientWidth, tall: q.offsetHeight }; });
      if (r.page > 0 || r.picture > 0) console.log('TOO WIDE', n, 'step', i, r);
      if (n === 'phone' && r.tall > 520) console.log('TALL step', i, r.tall);
      if (across) shots.push((await p.screenshot({ fullPage: n === 'phone' })).toString('base64'));
    }
    for (let i = 0; i < shots.length; i += across * (n === 'phone' ? 1 : 2)) {
      const s = await b.newPage({ viewport: { width: across * (wide + 10), height: 600 } });
      await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap;gap:10px;align-items:start;background:#888">' + shots.slice(i, i + across * (n === 'phone' ? 1 : 2)).map(x => `<img width=${wide} src="data:image/png;base64,${x}">`).join(''));
      await s.screenshot({ path: `${out}/${n}-from-${String(i + 1).padStart(2, '0')}.png`, fullPage: true });
      await s.close();
    }
    console.log('ok', n, steps, 'steps opened');
  }));
  const p = await open('links', 390, 844);
  await p.goto(base + 'games.html#' + id);
  await p.waitForFunction(() => { const r = document.getElementById('rules-panel'); return r && (r.querySelector('.rules-error') || r.textContent.length > 1500); });
  if (await p.$('#rules-panel .rules-error')) console.log('RULES DID NOT LOAD');
  const link = await p.$('.rules-link[href*="#' + id + '"]');
  if (!link) console.log('NO WALKTHROUGH LINK: is pictures: true set in games.html?');
  else {
    await link.click(); await p.waitForSelector('.count');
    console.log('label:', await p.textContent('.count'), '| page says:', await p.evaluate(i => GAMES[i].who, id));
    for (let n = await p.evaluate(i => GAMES[i].steps.length, id); n > 0; n--) await p.click('#next');
    await p.waitForURL('**/games.html#' + id);
    console.log('ok links');
  }
  await b.close();
})().catch(e => { console.log('STOPPED', e.message); process.exit(1); });
```

It has passed only if you see three `ok ... steps opened` lines and `ok links`. Fix everything else in capitals except TALL. Compare the label and the players and time it prints with the game's record. TALL is only a prompt to look: a full score table can be tall, but an ordinary step should fit on a phone without much scrolling. Putting names beside card rows, or using smaller cards, usually fixes it. **Look at every sheet**, on both sizes. The script can't tell whether a picture makes sense.

**The repo.** Run `python3 .kiro/scripts/check_catalog_sync.py` and `python3 .kiro/scripts/check_md_links.py`. They check that the walkthrough flags agree, but not the steps or the picker. If you changed `easy` or the picker, try each number of players on the start page, and `games.html#for-4`, by hand.

## 6. Show Sam a preview

Commit and push the branch, not `master`, and add it under "Work in progress" in `Project/DECISIONS.md` on `master`. Then make a private preview of the whole site that opens on the new walkthrough. This builds it from the repo, puts the rulebooks where the preview can find them, and prints the list of files to publish:

```python
# python3 preview.py <repo folder> <new folder, outside the repo> <game id to open first>
import json, pathlib, re, shutil, sys
repo, out, first = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve(), sys.argv[3]
out.mkdir(parents=True)                      # stops if the folder is already there
shutil.copytree(repo / 'assets', out / 'assets')
(out / 'rules').mkdir()
page = {n: (repo / n).read_text() for n in ('index.html', 'games.html', 'walkthrough.html')}
rules = {}
for path in re.findall(r"rulebook: '([^']+)'", page['games.html']):
    rules[path] = 'rules/' + pathlib.Path(path).name
    shutil.copy(repo / path, out / rules[path])
old = 'fetch(encodeURI(path)'
assert page['games.html'].count(old) == 1, 'games.html loads its rules in a new way: update this script'
assert len(set(rules.values())) == len(rules), 'two rulebooks share a file name'
page['games.html'] = page['games.html'].replace(old, 'fetch((' + json.dumps(rules) + ')[path]')
page['games.html'] = page['games.html'].replace('href="table/', 'href="https://sam-jennings.github.io/Double-sided-card-games/table/')
for name, html in page.items():              # the preview's front page is the walkthrough
    html = html.replace('index.html', 'home.html').replace('walkthrough.html', 'index.html')
    if name == 'walkthrough.html':
        html = html.replace('<script', "<script>if (!location.hash) history.replaceState(null, '', '#" + first + "');</script>\n<script", 1)
    (out / {'index.html': 'home.html', 'walkthrough.html': 'index.html'}.get(name, name)).write_text(html)
print(json.dumps([{'as': str(f.relative_to(out)), 'path': str(f)} for f in sorted(out.rglob('*')) if f.is_file()]))
```

Serve that folder and run `PAGE=index.html node check.js` on it before you show it to Sam. Build it fresh each time: an old preview folder misses later changes. The print-and-play PDF link doesn't work in a preview. In Claude, publish it as a private artifact, from a folder that isn't under `/tmp`. In Kiro, or anywhere else that can't publish a private page, serve the folder, give Sam the local address and show the screenshot sheets.

Keep the message short: the link, any rules that changed, any small gaps you settled, anything Sam should look at closely, and that the live site hasn't changed. If a preview needs changes, update the same one so that its link stays the same. Don't call a game tested because its walkthrough works. Only people playing it can show that.

## 7. Put it live, once Sam says so

1. Fetch `master`. If it has moved on, bring the branch up to date and repeat the checks that it affects. If another unpublished change touches the same files, agree which goes first, or combine them if Sam has approved both.
2. Push to `master` and wait about a minute.
3. Check that the live files match the repo, then run `check.js` on the live address. Test every walkthrough that this change touched.
4. Send Sam the direct link, `walkthrough.html#<game id>`.
5. In `Project/DECISIONS.md`, add any rule change Sam approved and remove the line under "Work in progress". If you have a project memory, note there which game is live, and remove notes that call it a preview.
6. Remind Sam to pull `master` before editing the folder on their computer.

## When something changes later

The example deals are fixed in `walkthrough.html`, so nothing there updates itself.

| What changed | Do |
|---|---|
| A rule | Read every step against the new rule. Change the round if it now breaks it, or if it no longer shows the main choice. Then steps 5 to 7. If the game has `online: true` in `games.html`, use `add-game-to-online-table` as well |
| Only the wording of the rules | Use the same names for things in the steps, then steps 5 to 7 |
| The game was played for the first time | Replace `untested: true` with a `note`, and update its record, `COLLECTION_OVERVIEW.md` and `games.html` to match |
| People got stuck on a step | Fix that step and the same passage in the rulebook |
| Players or time | Change every place listed under "Join it up" |