# Card Face Review — October 2026: the Ivory / Midnight proposal

*Comparison of the proposal in `Documents/ChatGPT/Flip card game/card-design-proposal` (28 Oct 2026) with the current face and the September alternatives A–E. Follows [CARD_DESIGN_REVIEW_2026-09.md](CARD_DESIGN_REVIEW_2026-09.md). Visual board: `card_design_alternatives.html`, which isn't kept in the repository (rebuild it with `make_card_alternatives.py`).*

**Status:** Proposal. Nothing canonical has changed, and the proposal folder is untouched.

---

## Decision

1. **For the next printed deck, use F2 · Ivory with separable colours.** It is A · Index with the proposal's finish, with the proposal's colours replaced and its fonts swapped for ones that embed. File: `Print and Play/FLIP_DECK_printenbind_62x88_72pages_Ivory_separable.pdf`. It uses the same 62 × 88 mm one-face-per-page layout as `make_printenbind.py`.
2. **Dial goes from pick to test candidate.** Nothing has been measured since September. A printed deck should carry the low-risk face, and the proposal's point about Dial's smaller sign is fair. If test 3 shows new players reading rank faster with the ring, add the ring to F2.
3. **Midnight (as G2) is the dark edition.** It's not for home prototyping, because dark coverage is ink-heavy. Its Print&Bind file sits next to Ivory's: `FLIP_DECK_printenbind_62x88_72pages_Midnight_separable.pdf`.

---

## What the proposal is

It takes A · Index and gives it a finish. It reuses the September glyph paths and index positions unchanged. My re-renders match its 18 SVGs pixel for pixel.

| Element | A · Index (Sept) | Ivory / Midnight (Oct) |
|---|---|---|
| Numeral | Hanken 9.4 mm, sign-tinted (4.7–10:1) | Segoe UI Bold 10.3 mm, neutral ink (12.1:1 / 11.4:1) |
| Mini sign | 7.6 mm under the numeral | same |
| 6 / 9 | underlined | same |
| Big sign | 33 mm box on paper | 34 mm box on a pale disc (1.12:1 / 1.15:1 against the field) |
| Top cue | none (index marks up) | neutral bar + diamond |
| Name | Spectral caps, tinted | Georgia Bold caps, ink, plus a sign-coloured rule |
| Margin | 3.5 mm, same paper colour | 3.5 mm pale rim on both editions; Midnight's dark field sits inside it |
| Palette | September v2 | new muted (Ivory) and pastel (Midnight) palettes |
| Proof | duplex, playable shootout | single-sided face proof, 600 dpi raster |

## What it gets right

- **Neutral numbers.** These are better than my sign-tinted ones: higher contrast, and they don't drift with printer colour.
- **A dark edition that works.** It is simpler than E · Nocturne, with readable names.
- **A pale rim on the dark cards.** Toner chips on dark edges, and a pale rim hides cutting drift. The rim is the same on every face, so it is safe under H3.
- **Its Dial critique is fair.** The sign box goes from 33 to 24 mm, and the ring's benefit is untested. One correction: 7 and 8 are the *easiest* ranks to read on a nine-dot ring, because you count one or two gaps. The hard ranks are 4–6.
- **Production notes:** use the printer's template, check 88 against 88.9 mm, and add bleed.

## What it gets wrong

### 1. Colours: it checks sign against paper, never sign against sign
All of `verification.json` is contrast against the background. I reproduced every figure exactly. But colour's job on this deck is to tell signs apart. Closest pair of signs, CAM02-UCS ΔE, full-strength simulation (Machado 2009). Bigger is easier to tell apart; around 1–2 is the same colour.

| Face | Normal | Deuteranopia | Protanopia | Tritanopia |
|---|---|---|---|---|
| Current PNP | Key/Star 12.8 | Flame/Key 8.3 | Mask/Crown 6.7 | Wave/Eye 7.5 |
| A–D (September) | Leaf/Eye 18.6 | Eye/Mask 13.3 | Leaf/Key 13.5 | Wave/Eye 8.5 |
| **F · Ivory, as proposed** | Leaf/Eye 12.9 | **Flame/Star 3.6** | Flame/Key 6.3 | Mask/Key 7.0 |
| **G · Midnight, as proposed** | Flame/Key 10.0 | **Wave/Crown 1.3** | **Wave/Crown 3.5** | **Mask/Key 3.8** |
| F2 · Ivory, separable | Leaf/Eye 19.3 | Moon/Mask 13.3 | Flame/Key 13.7 | Leaf/Eye 8.3 |
| G2 · Midnight, separable | Flame/Mask 11.6 | Wave/Eye 11.2 | Moon/Eye 11.3 | Wave/Eye 8.3 |

As proposed, Ivory is worse than today's deck for red-green colour-blind players. In Midnight, Wave and Crown are the same colour under deuteranopia. Midnight's nine colours also sit between L* 72 and 81, so a black-and-white copy shows nine near-identical greys. Shape still separates every sign, as `deck-structure.md` requires, but colour stops helping.

### 2. Decoration with no job
The signet disc is 1.12:1 against the paper (1.15:1 on Midnight) and will barely print. The bar-and-diamond cue repeats what the single top-left index already says. Both are harmless and H3-safe, so F2 keeps them. Strip them if players find them distracting.

### 3. The proof can't be played
It is single-sided faces only, so there is no fan flip, no across-table leak test and no game. The add-on sheets below fix that.

### 4. Fonts that don't travel
Segoe UI and Georgia are system fonts. On a Mac the numerals fall back to Arial, and the fonts can't ship with the files. The PDF sidesteps this by rasterising at 600 dpi.

---

## The fix: F2 and G2

Same layout, sizes and finish. Three changes:

- **Colours** re-chosen by the same search used in September (largest worst-case pair across normal, deutan, protan and 0.6×tritan vision, hue kept in each sign's family). It runs under the proposal's own floor: every big sign is ≥ 3:1 on Ivory's disc and ≥ 4.5:1 on Midnight's.
- **Fonts:** Hanken Grotesk Bold (numerals) and Spectral SemiBold (names), the Brand Kit's OFL faces, embedded in every PDF.
- **Centring:**
  - Each sign's ink box sits dead centre in its disc. Leaf's stem had pulled it 1.5 mm down-left, Wave sat 1 mm low and Key 0.8 mm high.
  - The disc sits on the card's centre line with the top cue and the name, instead of 1.5 mm to the right.
  - The mini sign is centred under the numeral the same way.

| Sign | F · Ivory | **F2 · Ivory** | G · Midnight | **G2 · Midnight** |
|---|---|---|---|---|
| 1 Moon | `#56616A` | `#4C5056` | `#BDCAD2` | `#D1D9DB` |
| 2 Leaf | `#346344` | `#4A7947` | `#9AC79E` | `#ADD4AD` |
| 3 Wave | `#207DB1` | `#3F88CA` | `#82BAE2` | `#86D6FE` |
| 4 Flame | `#BD532E` | `#B8360C` | `#F4A07D` | `#E7897E` |
| 5 Eye | `#29766E` | `#2D8081` | `#89CFC2` | `#41C4CA` |
| 6 Mask | `#924E83` | `#7A1C74` | `#D8A4C9` | `#CD92A5` |
| 7 Key | `#885022` | `#64361E` | `#D7B18F` | `#EFAF68` |
| 8 Star | `#A17A26` | `#BD7D02` | `#E6C574` | `#F7DC58` |
| 9 Crown | `#594887` | `#674AB5` | `#B8A9E0` | `#A0A6F5` |

Minimum contrast: F2 big signs 3.01:1 (Star) on the disc; G2 4.51:1 (Mask) on the disc.

The trade-off: under the 3:1 floor, Ivory's Star can't be bright gold. F2's Star is amber, darker than the September Star.

---

## Print&Bind files

`FLIP_DECK_printenbind_62x88_72pages_Ivory_separable.pdf` and `..._Midnight_separable.pdf` match `make_printenbind.py`:

- 72 pages at exactly 62 × 88 mm, with faces A/B alternating per card.
- Duplex, flipped on the long edge, with no bleed.
- Drawn with reportlab and svglib like `make_pnp.py`, with the Brand Kit TTFs embedded.
- At 62 mm wide, everything centres on the narrower card. The index and rim keep their positions.
- **Fixed 28 Oct:** the first export drew every sign at 75% size, anchored bottom-left. svglib reads the glyphs' unitless 100 × 100 box as pixels and returns a 75 × 75 pt drawing. Glyphs now scale by the drawing's own size. Checked against the SVG geometry, signs land within 0.05 mm, and every sign's ink box is within 0.1 mm of the disc centre.

**Defect in the current file:** in `FLIP_DECK_printenbind_62x88_72pages.pdf`, every Key face shows a hairline seam at 3 o'clock on the bow ring. svglib draws a stroked circle with an open join. It shows at 400 dpi. F2 avoids it by drawing the ring as a filled annulus, which looks identical. Making the same change in `make_pnp.py` would fix the current file:

```
<path fill-rule="evenodd" fill="{c}" d="M50 30 m-21 0 a21 21 0 1 0 42 0 a21 21 0 1 0 -42 0 Z M50 30 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z"/>
```

That path replaces the `circle r=16 stroke-width=10` bow in `GLYPHS[7]`. I checked it through svglib: the seam is gone.

---

## Shootout add-on

`Print and Play/CARD_FACE_SHOOTOUT_addon_Ivory_Midnight.pdf`: a cover and two duplex sheets, sets F2 and G2. They use the same nine cards (1|5 2|6 3|7 4|8 5|9 6|1 7|2 8|3 9|4) and the same five tests as `CARD_FACE_SHOOTOUT.pdf`, so they slot straight in.

## What would change the pick

- Dial wins test 3 with new players and doesn't lose test 1 → add the ring to F2.
- Players find the disc or the top cue distracting → strip them; F2 becomes A · Index with neutral numerals.
- Nobody prefers the new deck after a BLIGHT hand → keep today's layout; take only the glyphs, palette, mini sign and 6/9 underline.

## Generator

`make_card_alternatives.py` now renders `ivory`, `midnight`, `ivory_sep` and `midnight_sep` too:

- `python make_card_alternatives.py ivory_sep --printenbind` writes the light Print&Bind file; use `midnight_sep` for the dark one. It needs reportlab, svglib and the TTFs in `Brand Kit/fonts/`.
- `python make_card_alternatives.py dial --addon` writes the add-on alongside the September shootout.
