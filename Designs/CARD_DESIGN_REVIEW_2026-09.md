# Card Face Review — September 2026

*Review of the current Nine Signs card face, five alternatives, and which one to print next. Visual board: `card_design_alternatives.html`, which isn't kept in the repository (rebuild it with `make_card_alternatives.py`). Renderer: [make_card_alternatives.py](make_card_alternatives.py).*

**Status:** Proposal. Nothing canonical has changed. `CARD_LAYOUT.md`, `SYMBOL_SET.md`, `Brand Kit/glyphs.svg`, `make_pnp.py` and `FLIP_DECK_print_and_play_Nine_Signs.pdf` are untouched.

---

## Decision

1. **Adopt the shared fixes whatever face wins** (below). They fix real faults and cost nothing at the table.
2. **Print B · Dial next.** It is Index plus a nine-dot rank ring. Print file: `Print and Play/FLIP_DECK_print_and_play_Dial.pdf`.
3. **Confirm with the shootout** (`Print and Play/CARD_FACE_SHOOTOUT.pdf`) before rewriting `CARD_LAYOUT.md`. Kill criteria are at the end.

Why Dial: SILK CUT and BLIGHT, the two Proven games, both carry a boxed "sign is rank" warning that has to be read aloud. F4 and the GLEAN session show why. The ring prints that rule on the card, and it is the only rank cue that reads the same from every side of the table, which is where BLIGHT's reveal happens.

---

## What exists

Four versions of "the card" disagree:

| Source | Index | Glyph | Marker | Colours |
|---|---|---|---|---|
| `CARD_LAYOUT.md` + Nine Signs PNP | coloured pip, top-left | centre, 34 mm | grey chevron, top-centre | `SYMBOL_SET.md` hues |
| Brand Kit `.ds-playing-card` | pip in a centred cluster | centre, small | chevron in sign colour | same hues |
| June concept art (ChatGPT image) | numeral in a circle, top-centre | ornate, full-bleed dark | ornament bottom | different (Eye purple, Key/Crown gold) |
| Hand-drawn Sharpie deck | pip top-left | centre | black dot bottom-right | grey Moon, orange Key, yellow Star |

The PNP is the one people play with, so the review treats it as the control.

---

## Findings

### 1. A fanned hand shows numbers only
The corner carries the pip and nothing else. Reading which signs you hold means spreading the fan or relying on colour. The F2 trick (flip the whole fan to read the other faces) yields nine numbers, not nine signs.
**Fix:** a mini sign under the numeral, as a normal card stacks rank over suit. The index column is ~20 mm tall and ~9 mm wide, so it survives a tight fan.

### 2. 6 and 9 swap upside down
Seen from across the table, the Mask's `6` reads as `9` and the Crown's `9` as `6`. SILK CUT's chooser reads every offer from the far side.
**Fix:** underline 6 and 9.

### 3. Two colour pairs are near-twins; colour blindness adds more
Closest pair, CAM02-UCS ΔE (full-severity simulation, Machado 2009; bigger = easier to tell apart):

| | Normal | Deuteranopia | Protanopia | Tritanopia |
|---|---|---|---|---|
| Current | Key/Star 12.8 | Flame/Key 8.3 | Mask/Crown 6.7 | Wave/Eye 7.5 |
| New | Leaf/Eye 18.6 | Eye/Mask 13.3 | Leaf/Key 13.5 | Wave/Eye 8.5 |

Moon/Crown (both dark violet) is 16 under normal vision today.
**Fix:** new palette, found by searching each sign's colour family for the largest worst-case gap across all four kinds of vision. It moves Moon to slate grey and Key to bronze, which is what the hand-drawn deck already does.

| Sign | Current | New | New text tone (numeral, name) |
|---|---|---|---|
| 1 Moon | `#2E2C5F` | `#545A5F` | `#545A5F` |
| 2 Leaf | `#3E7A3E` | `#306B3F` | `#306B3F` |
| 3 Wave | `#1577B5` | `#0188E0` | `#0773B8` |
| 4 Flame | `#D83A22` | `#E76B38` | `#AB542F` |
| 5 Eye | `#169488` | `#3E8B82` | `#397A72` |
| 6 Mask | `#A6328C` | `#984790` | `#984790` |
| 7 Key | `#B98A2A` | `#8A3E00` | `#8A3E00` |
| 8 Star | `#E0A91F` | `#F3B23D` | `#89682C` |
| 9 Crown | `#5E3A9E` | `#402D83` | `#402D83` |

Black-and-white prints still collapse some pairs (Wave/Eye, Moon/Key). Nine colours can't all separate on one lightness axis. Shape carries identity in B&W, as `deck-structure.md` requires.

### 4. The 8 is the hardest thing on the deck to read
Pips and names print in the sign colour. On the cream paper that gives Star 2.0:1 and Key 3.0:1. Small text wants 4.5:1.
**Fix:** numerals and names use the text tone above (every one ≥ 4.7:1). Mini glyphs and dial dots use a tone of ≥ 3:1. Big glyphs keep the true colour.

### 5. Some glyphs blur together when small
Eye and Mask are both a horizontal blob with holes. Leaf and Flame are both a vertical teardrop, and a Flame upside down is a Leaf. Wave is one hairline stroke with half Star's ink.
Blurred-silhouette match at 16 px (1.00 = identical; upright or 180°):

| Pair | Current | New |
|---|---|---|
| Eye / Mask | 0.92 | 0.38 |
| Leaf / Flame | 0.88 | 0.47 |
| Worst pair overall | 0.92 (Eye/Mask) | 0.84 (Star/Crown) |

The new worst pair is Star/Crown, because the heavier glyphs overlap more when blurred. It is still below the old worst. Watch it in a blind test. Ink per glyph now runs 22–36% of its box instead of 11–22%.
**Fix (new glyphs):** one gestalt per sign. Moon: clean crescent. Leaf: the only diagonal, with an open midrib. Wave: two heavy swells. Flame: three tongues and an inner flame. Eye: solid almond, open iris. Mask: a vertical theatre face. Key: heavier bow and two teeth. Star: five points, full weight. Crown: three orbs and a separate band. All are still 2–4 marker strokes.

### 6. The chevron is redundant
`CARD_LAYOUT.md` calls the chevron the sole "which end is up" cue. It isn't: the single top-left index already marks up on every face, and the oriented glyphs do too. A 90° turn is visible from the card's shape alone.
**Fix:** retire the chevron and let the index be the orientation marker. The two-layer rule still holds, since the marker is identical on both faces.

### 7. Your fan shows your outward faces to the table
Both faces share one layout and one "up". So the strip you read of each card in your fan is the same strip the table sees of its other face, at the same corner. Whatever index you can read, an opponent at the right angle can read too. This is F8 with a mechanism attached, and no layout removes it.
**Consequence:** keep the index holder-sized, not billboard-sized. That rules out Banner as the master face. For private-hand games (SILK CUT, BLIGHT, FACE VALUE), tell players to tilt the fan back toward their chest. Test 2 measures the leak per face.

---

## Shared spec (in every alternative)

- Poker size, 63.5 × 88 mm. One structure on all 72 faces.
- **3.5 mm outer margin, the same neutral colour on every face.** Duplex drift or a crooked cut can never show a colour sliver that would mark an individual card. Full-bleed sign colours (like the concept art) would.
- **Index, top-left, single, not mirrored:** numeral (Hanken Grotesk 800, 9.4 mm type, text tone) centred at x = 9 mm, baseline 14.2 mm; mini glyph 7.6 mm, centred at (9, 21.6). 6 and 9 underlined.
- Centre glyph ~33 mm (24 mm inside the Dial ring). Name in Spectral 600 caps, 3.9 mm, bottom-centre, text tone.
- No chevron. No ability text. No pair-specific marks (unchanged).

## The alternatives

| Face | What it adds | Best at | Cost |
|---|---|---|---|
| **A · Index** | Just the shared spec | Everything the current face does, done properly | Nothing new to learn |
| **B · Dial** | Ring of nine dots around the glyph, filled clockwise from 12 o'clock to the rank. Moon lights one, Crown closes the ring | Rank at any angle; teaching sign = rank | Smaller centre glyph; one more element |
| **C · Banner** | Sign-coloured header holding numeral, mini sign and name | Rot piles, ledgers, cascades; colour-sorting a fan | Leaks a hand from across the room; heavier ink; tedious to hand-colour |
| **D · Tally** | The glyph repeated rank-many times in classic pip layouts, all upright | Teaching rank (nine Crowns is obviously nine) | High ranks look busy; the hand-drawn deck needs 360 small glyphs |
| **E · Nocturne** | Dark field, gold hairlines, halo, a palette re-searched for dark ground | Showing the finished product can keep this layout | Ink-heavy; not for prototyping |

### Scorecard (judgement from renders; the shootout replaces it)

| Face | Fanned hand | Rot pile / ledger | Sign across table | Rank at any angle | Hides your hand | Draw by hand | Home-print ink |
|---|---|---|---|---|---|---|---|
| Current | ●●○ | ●○○ | ●●● | ●○○ | ●●○ | ●●● | ●●● |
| A · Index | ●●● | ●●○ | ●●● | ●○○ | ●●○ | ●●● | ●●● |
| **B · Dial** | ●●● | ●●○ | ●●● | ●●● | ●●○ | ●●● | ●●● |
| C · Banner | ●●● | ●●● | ●●● | ●○○ | ●○○ | ●●○ | ●●○ |
| D · Tally | ●●● | ●●○ | ●●○ | ●●● | ●●○ | ●○○ | ●●● |
| E · Nocturne | ●●● | ●●○ | ●●● | ●○○ | ●●○ | ●○○ | ●○○ |

---

## Shootout protocol

`Print and Play/CARD_FACE_SHOOTOUT.pdf`: cover + six duplex sheets. Each sheet is the same nine real deck cards (1|5 2|6 3|7 4|8 5|9 6|1 7|2 8|3 9|4) in one face, so fronts and backs each show every sign once. A tiny set letter (0, A–E) sits in the bottom-right margin, identical on both faces.

Predictions, registered before testing:

1. **Fan read.** Fan all nine, name every sign left to right; flip the fan and repeat; time both. *A–D beat set 0 on the flipped fan by ≥ 20%.*
2. **Across-table leak.** Natural grip; an observer 1–1.5 m away lists every outward face they can identify in 10 s. *C leaks most; 0, A, B about equal.*
3. **Middle-of-table rank.** Four cards at four rotations; a player not taught the order points to the highest. *B and D fastest.*
4. **Upside down.** Show the 6 and the 9 rotated 180°. *Set 0 misread; A–E not.*
5. **Rot pile.** Total five cascaded pips (20 mm offset). *C fastest, 0 slowest.*

Then one BLIGHT hand with the full Dial deck, and the uniform rematch question: *would you rather play again with this deck or the old one?*

### What would change the pick
- New players aren't faster at test 3 with B than with A → print A.
- B loses test 1 to A (the ring is clutter) → print A.
- Nobody prefers the new deck after a BLIGHT hand → keep the current layout; take only the palette, glyphs, mini sign and 6/9 underline.

---

## Canon changes if B (or A) wins

- `Designs/CARD_LAYOUT.md`: index = numeral + mini sign; 6/9 underline; chevron retired, index is the orientation marker; neutral 3.5 mm margin as a hard rule; add the symmetric-fan note to the handling table. Close open questions 1–5.
- `Project/Deck/SYMBOL_SET.md`: new hue column and text tones.
- `.kiro/steering/deck-structure.md`: "a both-faces-identical orientation marker" → "the single top-left index, which also marks orientation".
- `Designs/Brand Kit/glyphs.svg` and `double-sided.css`: new paths and tokens. Reconcile `.ds-playing-card` with the chosen face (it currently centres the pip and colours the chevron).
- `Print and Play/make_pnp.py`: replace, or point it at `make_card_alternatives.py`.
- Sharpie drawing reference: redraw Leaf, Wave, Mask and Crown; the colour mapping barely moves.

## Method notes

- Colour: `colorspacious` CAM02-UCS ΔE; CVD by Machado 2009 at severity 100. The palette came from a constrained random search maximising the worst pair across normal, deutan, protan and (at 0.6 weight) tritan vision, with a small bonus for spread in lightness. Contrast is WCAG 2 against paper `#FBF8F1`.
- Glyphs: silhouettes rasterised, cropped, fitted to 16 or 24 px, Gaussian-blurred (σ 1.2) and correlated. It is a proxy for a glance at fan-corner size, not a perception study. The blind mode in `symbol_recognisability_test.html` is the real check.
- Card faces are SVG in mm; PDFs are printed from HTML by headless Chromium. Fonts are Hanken Grotesk and Spectral (OFL), embedded from `Brand Kit/fonts/`.
