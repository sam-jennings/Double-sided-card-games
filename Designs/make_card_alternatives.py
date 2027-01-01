"""make_card_alternatives.py — Nine Signs card faces: the current design and every alternative.

Usage:  python make_card_alternatives.py [style] [--addon] [--printenbind]
        style = current | index | dial | banner | tally | nocturne |
                ivory | midnight | ivory_sep | midnight_sep          (default: dial)
Writes to ../Print and Play/:
  CARD_FACE_SHOOTOUT.pdf                       cover + tests + six duplex sheets (sets 0, A-E)
  FLIP_DECK_print_and_play_<Style>.pdf         the full 36-card deck in one face, A4 3x3
  --addon       CARD_FACE_SHOOTOUT_addon_Ivory_Midnight.pdf   sets F2 and G2, same nine cards
  --printenbind FLIP_DECK_printenbind_62x88_72pages_<Style>.pdf  one face per page, exact size, like
                make_printenbind.py (reportlab + svglib; Ivory/Midnight faces only)
A4 PDFs need Playwright (pip install playwright, then playwright install chromium); without it the
script writes the .html and you print that from Chrome (100 %, background graphics on).
Rationale: CARD_DESIGN_REVIEW_2026-09.md and CARD_DESIGN_REVIEW_2026-10_ivory_midnight.md.


Card-face renderer. Every face is an SVG in millimetres (viewBox 0 0 63.5 88, poker size). Nothing here needs
a third-party library: the generator writes HTML, and a browser prints it to PDF.

Hard constraints every style obeys (CARD_LAYOUT.md, physical-handling.md H3):
  * one structure for all 72 faces; nothing differs between a card's two faces except the
    sign-specific content, which describes only the face it sits on;
  * the outer margin (3.5 mm) is the same neutral colour on every face, so duplex drift or a
    crooked cut can never show a colour sliver that marks an individual card;
  * a single, non-mirrored top-left index (the index itself is the "which end is up" cue).
"""

import math

W, H = 63.5, 88.0
NAMES = ["Moon", "Leaf", "Wave", "Flame", "Eye", "Mask", "Key", "Star", "Crown"]

# ---------------------------------------------------------------- palettes
PAL_CURRENT = ["#2E2C5F", "#3E7A3E", "#1577B5", "#D83A22", "#169488",
               "#A6328C", "#B98A2A", "#E0A91F", "#5E3A9E"]          # SYMBOL_SET.md
# v2: searched for the largest worst-pair colour distance under normal, deutan, protan and
# tritan vision (CAM02-UCS), with hue kept inside each sign's family.
PAL_V2 = ["#545A5F", "#306B3F", "#0188E0", "#E76B38", "#3E8B82",
          "#984790", "#8A3E00", "#F3B23D", "#402D83"]
PAL_NIGHT = ["#9AA2A7", "#72C278", "#86BAF1", "#FA6419", "#90DACB",
             "#D063BB", "#B47854", "#EBD43D", "#7D95FD"]            # v2 re-searched for a dark field

PAPER, INK, HAIR = "#FBF8F1", "#1F1D1A", "#D9D2C3"
NIGHT_FIELD, NIGHT_GOLD, NIGHT_TEXT = "#191C28", "#B8975A", "#F3EBDD"

# ---------------------------------------------------------------- glyphs (0..100 box)
G_CURRENT = {
 1: '<path fill-rule="evenodd" fill="{c}" d="M50 50 m-36 0 a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0 Z M58 50 m-28 0 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0 Z"/>',
 2: '<path fill="{c}" d="M50 12 C70 30 70 56 50 80 C30 56 30 30 50 12 Z"/><rect x="48" y="76" width="4" height="12" rx="2" fill="{c}"/>',
 3: '<path d="M14 56 Q32 32 50 56 T86 56" fill="none" stroke="{c}" stroke-width="11" stroke-linecap="round"/>',
 4: '<path fill-rule="evenodd" fill="{c}" d="M54 6 C48 30 30 36 30 60 C30 78 42 94 54 94 C69 94 77 78 71 60 C67 48 56 50 59 35 C61 26 58 16 54 6 Z M53 52 C51 61 45 65 45 73 C45 81 49 85 54 85 C60 85 63 79 61 72 C59 64 55 63 53 52 Z"/>',
 5: '<path d="M12 50 Q50 18 88 50 Q50 82 12 50 Z" fill="none" stroke="{c}" stroke-width="9"/><circle cx="50" cy="50" r="12" fill="{c}"/>',
 6: '<path fill-rule="evenodd" fill="{c}" d="M14 40 C24 30 40 30 50 37 C60 30 76 30 86 40 C88 53 79 63 65 64 C57 65 52 59 50 53 C48 59 43 65 35 64 C21 63 12 53 14 40 Z M33 47 m-9 0 a9 6 0 1 0 18 0 a9 6 0 1 0 -18 0 Z M67 47 m-9 0 a9 6 0 1 0 18 0 a9 6 0 1 0 -18 0 Z"/>',
 7: '<circle cx="50" cy="30" r="16" fill="none" stroke="{c}" stroke-width="10"/><rect x="45" y="44" width="10" height="42" fill="{c}"/><rect x="55" y="66" width="15" height="9" fill="{c}"/>',
 8: '<path fill="{c}" d="M50 14 L61 39 L88 42 L67 60 L74 87 L50 72 L26 87 L33 60 L12 42 L39 39 Z"/>',
 9: '<path fill="{c}" d="M18 74 L18 38 L35 53 L50 30 L65 53 L82 38 L82 74 Z"/>',
}
# v2: one gestalt per sign (distinct axis or topology), even ink weight (24-36 %),
# no hairline strokes, nothing becomes another sign at 90/180 degrees, 2-4 marker strokes.
G_V2 = {
 1: '<path fill="{c}" d="M53.3 10.1 A40 40 0 1 0 86.7 65.8 A33 33 0 1 1 53.3 10.1 Z"/>',
 2: '<path fill="{c}" d="M20 80 C18 50 36 22 84 16 C82 60 58 84 20 80 Z"/>'
    '<path d="M24 76 L70 30" stroke="{k}" stroke-width="5" stroke-linecap="round" fill="none"/>'
    '<path d="M24 76 L11 89" stroke="{c}" stroke-width="8" stroke-linecap="round" fill="none"/>',
 3: '<g fill="none" stroke="{c}" stroke-width="11" stroke-linecap="round">'
    '<path d="M10 40 Q22 24 34 40 T58 40 T82 40 L90 34"/><path d="M10 66 Q22 50 34 66 T58 66 T82 66 L90 60"/></g>',
 4: '<path fill-rule="evenodd" fill="{c}" d="M50 5 C56 20 66 26 64 42 C69 38 73 32 74 24 C84 40 84 56 80 70 C75 86 63 95 50 95 C37 95 25 86 20 70 C16 56 20 44 28 34 C29 40 32 45 37 48 C34 30 40 17 50 5 Z M50 55 C57 64 61 71 60 78 C59 86 53 88 50 88 C47 88 41 86 40 78 C39 71 43 64 50 55 Z"/>',
 5: '<path fill="{c}" d="M5 50 C25 16 75 16 95 50 C75 84 25 84 5 50 Z"/><circle cx="50" cy="50" r="18" fill="{k}"/><circle cx="50" cy="50" r="10" fill="{c}"/>',
 6: '<path fill-rule="evenodd" fill="{c}" d="M50 8 C70 8 80 15 80 33 C80 60 67 87 50 93 C33 87 20 60 20 33 C20 15 30 8 50 8 Z '
    'M27 38 C31 29 43 30 46 39 C41 47 30 47 27 38 Z M54 39 C57 30 69 29 73 38 C70 47 59 47 54 39 Z '
    'M38 64 C44 71 56 71 62 64 C58 76 42 76 38 64 Z"/>',
 7: '<path fill-rule="evenodd" fill="{c}" d="M26.5 25 A23.5 23.5 0 1 0 73.5 25 A23.5 23.5 0 1 0 26.5 25 Z M39.5 25 A10.5 10.5 0 1 0 60.5 25 A10.5 10.5 0 1 0 39.5 25 Z"/>'
    '<rect x="42" y="38" width="16" height="56" rx="3" fill="{c}"/>'
    '<rect x="56" y="64" width="20" height="11" rx="2" fill="{c}"/><rect x="56" y="81" width="14" height="11" rx="2" fill="{c}"/>',
 8: '<path fill="{c}" stroke="{c}" stroke-width="4" stroke-linejoin="round" d="M50 8 L62 37 L93 39 L69 59 L77 90 L50 73 L23 90 L31 59 L7 39 L38 37 Z"/>',
 9: '<path fill="{c}" d="M14 70 L10 30 L32 48 L50 22 L68 48 L90 30 L86 70 Z"/><circle cx="10" cy="27" r="7" fill="{c}"/>'
    '<circle cx="50" cy="18" r="7" fill="{c}"/><circle cx="90" cy="27" r="7" fill="{c}"/><rect x="14" y="76" width="72" height="10" rx="2" fill="{c}"/>',
}


# ---------------------------------------------------------------- colour helpers
def _rgb(h):
    h = h.lstrip("#"); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]

def _lum(h):
    c = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in _rgb(h)]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

def contrast(a, b):
    la, lb = _lum(a), _lum(b); return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

def _mix(a, b, t):
    ra, rb = _rgb(a), _rgb(b)
    return "#" + "".join(f"{round((x * (1 - t) + y * t) * 255):02X}" for x, y in zip(ra, rb))

def text_tone(col, bg=PAPER, target=4.5):
    """Darken a sign colour toward ink until small text on `bg` reaches `target` contrast."""
    t = 0.0
    while contrast(_mix(col, INK, t), bg) < target and t < 1:
        t += 0.05
    return _mix(col, INK, t)

def on_colour(col):
    """White or ink, whichever reads better on a filled sign colour."""
    return "#FFFFFF" if contrast("#FFFFFF", col) >= contrast(INK, col) else INK


# ---------------------------------------------------------------- primitives
FONT_NUM = "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
FONT_NAME = "'Spectral', Georgia, serif"

def glyph(G, s, cx, cy, size, c, k):
    b = G[s].replace("{c}", c).replace("{k}", k)
    return (f'<svg x="{cx - size / 2:.2f}" y="{cy - size / 2:.2f}" width="{size:.2f}" height="{size:.2f}" '
            f'viewBox="0 0 100 100" overflow="visible">{b}</svg>')

def numeral(s, x, y, size, fill, weight=800, family=FONT_NUM, anchor="middle"):
    t = (f'<text x="{x:.2f}" y="{y:.2f}" font-family="{family}" font-weight="{weight}" font-size="{size}" '
         f'text-anchor="{anchor}" fill="{fill}">{s}</text>')
    if s in (6, 9):   # underline so 6 and 9 survive being read upside down across the table
        w = size * 0.42
        cx = x if anchor == "middle" else x + w / 2
        t += f'<rect x="{cx - w / 2:.2f}" y="{y + size * 0.13:.2f}" width="{w:.2f}" height="{size * 0.075:.2f}" rx="0.25" fill="{fill}"/>'
    return t

def name_text(s, x, y, size, fill, spacing=0.55, family=FONT_NAME, weight=600):
    return (f'<text x="{x:.2f}" y="{y:.2f}" font-family="{family}" font-weight="{weight}" font-size="{size}" '
            f'letter-spacing="{spacing}" text-anchor="middle" fill="{fill}">{NAMES[s - 1].upper()}</text>')

def frame(fill, stroke, inset=3.5, r=2.6, sw=0.3):
    return (f'<rect width="{W}" height="{H}" rx="3.2" fill="{fill}"/>'
            f'<rect x="{inset}" y="{inset}" width="{W - 2 * inset}" height="{H - 2 * inset}" rx="{r}" '
            f'fill="none" stroke="{stroke}" stroke-width="{sw}"/>')

def corner_index(G, pal, s, num_fill=None, k=PAPER, x=9.0):
    """Top-left index stack: ink numeral over a coloured mini glyph (rank + suit, like any card)."""
    if num_fill is None:
        num_fill = text_tone(pal[s - 1])
    mark = pal[s - 1] if k != PAPER else text_tone(pal[s - 1], target=3.0)
    return numeral(s, x, 14.2, 9.4, num_fill) + glyph(G, s, x, 21.6, 7.6, mark, k)


# ---------------------------------------------------------------- styles
def face_current(s):
    c = PAL_CURRENT[s - 1]
    chev = (f'<path d="M{W / 2 - 2.5:.2f} {6.5 + 1.6:.2f} L{W / 2:.2f} {6.5 - 1.0:.2f} L{W / 2 + 2.5:.2f} {6.5 + 1.6:.2f}" '
            f'fill="none" stroke="#9A9486" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round"/>')
    return (frame("#FCFAF4", "#D8D2C4", inset=4, r=3, sw=0.35) + chev
            + glyph(G_CURRENT, s, W / 2, 41, 34, c, "#FCFAF4")
            + f'<text x="8.5" y="16" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="7.76" fill="{c}">{s}</text>'
            + f'<text x="{W / 2}" y="79" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="3.88" text-anchor="middle" fill="{c}">{NAMES[s - 1].upper()}</text>')

def face_index(s):
    c = PAL_V2[s - 1]
    return (frame(PAPER, HAIR) + corner_index(G_V2, PAL_V2, s)
            + glyph(G_V2, s, W / 2 + 1.5, 47, 33, c, PAPER)
            + name_text(s, W / 2, 80.4, 3.9, text_tone(c)))

def _ring(s, cx, cy, r, col, empty=HAIR, dot=1.75):
    out = []
    for i in range(9):
        a = math.radians(i * 40)
        x, y = cx + r * math.sin(a), cy - r * math.cos(a)
        if i < s:
            out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{dot}" fill="{col}"/>')
        else:
            out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{dot - 0.35}" fill="none" stroke="{empty}" stroke-width="0.7"/>')
    return "".join(out)

def face_dial(s):
    c = PAL_V2[s - 1]
    cx, cy = W / 2 + 1.5, 48
    return (frame(PAPER, HAIR) + corner_index(G_V2, PAL_V2, s)
            + _ring(s, cx, cy, 20.5, text_tone(c, target=3.0))
            + glyph(G_V2, s, cx, cy, 24, c, PAPER)
            + name_text(s, W / 2, 80.4, 3.9, text_tone(c)))

def face_banner(s):
    c = PAL_V2[s - 1]; t = on_colour(c)
    x0, y0, bw, bh = 3.5, 3.5, W - 7, 16.5
    banner = (f'<path d="M{x0} {y0 + bh} V{y0 + 2.6} Q{x0} {y0} {x0 + 2.6} {y0} H{x0 + bw - 2.6} '
              f'Q{x0 + bw} {y0} {x0 + bw} {y0 + 2.6} V{y0 + bh} Z" fill="{c}"/>')
    return (frame(PAPER, HAIR) + banner
            + numeral(s, 10.0, 15.6, 10.2, t)
            + glyph(G_V2, s, 21.0, 11.9, 8.4, t, c)
            + f'<text x="{x0 + bw - 3.2:.2f}" y="14.2" font-family="{FONT_NAME}" font-weight="600" font-size="3.9" '
              f'letter-spacing="0.55" text-anchor="end" fill="{t}">{NAMES[s - 1].upper()}</text>'
            + glyph(G_V2, s, W / 2, 52.5, 34, c, PAPER))

_PIPS = {  # (x, y) in a 0..1 body box, classic playing-card arrangements, all upright
 1: [(.5, .5)],
 2: [(.5, .12), (.5, .88)],
 3: [(.5, .12), (.5, .5), (.5, .88)],
 4: [(.15, .12), (.85, .12), (.15, .88), (.85, .88)],
 5: [(.15, .12), (.85, .12), (.5, .5), (.15, .88), (.85, .88)],
 6: [(.15, .12), (.85, .12), (.15, .5), (.85, .5), (.15, .88), (.85, .88)],
 7: [(.15, .12), (.85, .12), (.5, .31), (.15, .5), (.85, .5), (.15, .88), (.85, .88)],
 8: [(.15, .12), (.85, .12), (.5, .31), (.15, .5), (.85, .5), (.5, .69), (.15, .88), (.85, .88)],
 9: [(.1, .08), (.9, .08), (.1, .36), (.9, .36), (.5, .5), (.1, .64), (.9, .64), (.1, .92), (.9, .92)],
}
_PIP_SIZE = {1: 30, 2: 15.5, 3: 13.5, 4: 14, 5: 13.5, 6: 13, 7: 12, 8: 11.2, 9: 10.6}

def face_tally(s):
    c = PAL_V2[s - 1]
    bx, by, bw, bh = 17.5, 17.0, 32.0, 54.0
    pips = "".join(glyph(G_V2, s, bx + px * bw, by + py * bh, _PIP_SIZE[s], c, PAPER) for px, py in _PIPS[s])
    return (frame(PAPER, HAIR) + corner_index(G_V2, PAL_V2, s)
            + f'<g transform="translate(2.2 0)">{pips}</g>'
            + name_text(s, W / 2, 80.4, 3.9, text_tone(c)))

def face_nocturne(s):
    c = PAL_NIGHT[s - 1]
    cx, cy = W / 2 + 1.5, 47
    halo = (f'<circle cx="{cx}" cy="{cy}" r="21" fill="{c}" fill-opacity="0.10"/>'
            f'<circle cx="{cx}" cy="{cy}" r="21" fill="none" stroke="{c}" stroke-opacity="0.45" stroke-width="0.35"/>'
            f'<circle cx="{cx}" cy="{cy}" r="23.2" fill="none" stroke="{NIGHT_GOLD}" stroke-opacity="0.55" stroke-width="0.2" stroke-dasharray="0.5 1.2"/>')
    return (frame(NIGHT_FIELD, NIGHT_GOLD, sw=0.35)
            + f'<rect x="5" y="5" width="{W - 10}" height="{H - 10}" rx="1.8" fill="none" stroke="{NIGHT_GOLD}" stroke-opacity="0.35" stroke-width="0.15"/>'
            + corner_index(G_V2, PAL_NIGHT, s, num_fill=NIGHT_TEXT, k=NIGHT_FIELD)
            + halo + glyph(G_V2, s, cx, cy, 27, c, NIGHT_FIELD)
            + name_text(s, W / 2, 80.4, 3.7, NIGHT_GOLD, spacing=0.6))

# ---------------------------------------------------------------- October 2026 proposal: Ivory / Midnight
# Ported faithfully from card-design-proposal/svg (same geometry, fonts and palettes), plus the same
# finish with palettes re-searched for sign-to-sign separation under the proposal's own contrast floor
# (every glyph >= 3:1 on Ivory's signet field, >= 4.5:1 on Midnight's).
THEME_IVORY = dict(edge="#F3EEE3", field="#FFFCF5", ink="#26373D", line="#D9CFBC", halo="#F5EFE2", cue="#8C7E64")
THEME_MIDNIGHT = dict(edge="#F3EEE3", field="#22323B", ink="#F3EEE3", line="#657276", halo="#2A3C45", cue="#C2AD83")
PAL_IVORY = ["#56616A", "#346344", "#207DB1", "#BD532E", "#29766E", "#924E83", "#885022", "#A17A26", "#594887"]
PAL_MIDNIGHT = ["#BDCAD2", "#9AC79E", "#82BAE2", "#F4A07D", "#89CFC2", "#D8A4C9", "#D7B18F", "#E6C574", "#B8A9E0"]
PAL_IVORY_SEP = ["#4C5056", "#4A7947", "#3F88CA", "#B8360C", "#2D8081", "#7A1C74", "#64361E", "#BD7D02", "#674AB5"]
PAL_MIDNIGHT_SEP = ["#D1D9DB", "#ADD4AD", "#86D6FE", "#E7897E", "#41C4CA", "#CD92A5", "#EFAF68", "#F7DC58", "#A0A6F5"]
FONT_SIGNET_NUM = "'Segoe UI', Arial, sans-serif"
FONT_SIGNET_NAME = "Georgia, serif"

# How far each glyph's ink bounding box sits from the centre of its 100-unit box (x, y; y down).
# The signet disc makes small offsets visible, so F2 / G2 cancel them: Leaf's stem alone pulls
# it 1.5 mm down-left at 34 mm.
GLYPH_BBOX_OFFSET = {1: (-1.7, 0.0), 2: (-4.5, 4.5), 3: (0.0, 3.0), 4: (0.5, 0.0), 5: (0.0, 0.0),
                     6: (0.0, 0.5), 7: (1.2, -2.3), 8: (0.0, -1.0), 9: (0.0, -1.5)}

def centred_at(s, cx, cy, size, on=True):
    """Box centre that puts glyph s's ink bounding box at (cx, cy)."""
    if not on:
        return cx, cy
    dx, dy = GLYPH_BBOX_OFFSET[s]
    return cx - dx * size / 100, cy - dy * size / 100

def face_signet(s, t, pal, w=W, num_font=FONT_SIGNET_NUM, name_font=FONT_SIGNET_NAME, name_weight=700,
                centred=False):
    c = pal[s - 1]; mid = w / 2
    gx = mid if centred else mid + 1.5        # F2 / G2 put the disc on the same axis as the cue and name
    out = (f'<rect width="{w}" height="{H}" rx="3.2" fill="{t["edge"]}"/>'
           f'<rect x="3.5" y="3.5" width="{w - 7}" height="{H - 7}" rx="2.3" fill="{t["field"]}"/>'
           f'<path d="M{mid - 4} 6.6 H{mid + 4}" fill="none" stroke="{t["cue"]}" stroke-width="0.5" stroke-linecap="round"/>'
           f'<path d="M{mid} 8.2 L{mid + 1.3} 9.5 L{mid} 10.8 L{mid - 1.3} 9.5 Z" fill="{t["cue"]}"/>'
           f'<text x="9.5" y="15.3" text-anchor="middle" font-family="{num_font}" font-size="10.3" font-weight="700" fill="{t["ink"]}">{s}</text>')
    if s in (6, 9):
        out += f'<rect x="7.3" y="16.6" width="4.4" height="0.65" rx="0.22" fill="{t["ink"]}"/>'
    out += glyph(G_V2, s, *centred_at(s, 9.5, 22.8, 7.6, centred), 7.6, c, t["field"])
    out += (f'<circle cx="{gx}" cy="46.9" r="21.1" fill="{t["halo"]}"/>'
            f'<path d="M{gx - 5.85} 24.8 Q{gx} 23.3 {gx + 5.85} 24.8 M{gx - 5.85} 69 Q{gx} 70.5 {gx + 5.85} 69" fill="none" stroke="{t["line"]}" stroke-width="0.35" stroke-linecap="round"/>')
    out += glyph(G_V2, s, *centred_at(s, gx, 46.9, 34, centred), 34, c, t["halo"])
    out += (f'<text x="{mid}" y="78.7" text-anchor="middle" font-family="{name_font}" font-size="3.65" font-weight="{name_weight}" letter-spacing="0.65" fill="{t["ink"]}">{NAMES[s - 1].upper()}</text>'
            f'<path d="M{mid - 3.5} 81.2 H{mid + 3.5}" stroke="{c}" stroke-width="0.6" stroke-linecap="round"/>')
    return out

def face_ivory(s): return face_signet(s, THEME_IVORY, PAL_IVORY)
def face_midnight(s): return face_signet(s, THEME_MIDNIGHT, PAL_MIDNIGHT)
# F2 / G2 also swap Segoe UI and Georgia (system fonts that can't ship with the files) for the
# project's own OFL Brand Kit faces, which embed in any PDF, and centre each sign in its disc.
SEP_FONTS = dict(num_font=FONT_NUM, name_font=FONT_NAME, name_weight=600, centred=True)
def face_ivory_sep(s): return face_signet(s, THEME_IVORY, PAL_IVORY_SEP, **SEP_FONTS)
def face_midnight_sep(s): return face_signet(s, THEME_MIDNIGHT, PAL_MIDNIGHT_SEP, **SEP_FONTS)


STYLES = {
    "current":  ("Current PNP", face_current),
    "index":    ("A · Index", face_index),
    "dial":     ("B · Dial", face_dial),
    "banner":   ("C · Banner", face_banner),
    "tally":    ("D · Tally", face_tally),
    "nocturne": ("E · Nocturne", face_nocturne),
    "ivory":    ("F · Ivory", face_ivory),
    "midnight": ("G · Midnight", face_midnight),
    "ivory_sep":    ("F2 · Ivory, separable colours", face_ivory_sep),
    "midnight_sep": ("G2 · Midnight, separable colours", face_midnight_sep),
}

def card(style, s, width=None, extra=""):
    """A standalone card-face SVG. `width` is a CSS length (default: true size in mm)."""
    body = STYLES[style][1](s)
    wattr = f'width="{width}"' if width else f'width="{W}mm" height="{H}mm"'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" {wattr} {extra}>'
            f'{body}</svg>')

def card_g(style, s):
    """Card-face body for embedding in a larger SVG (card-local mm coordinates)."""
    return STYLES[style][1](s)


# ================================================================ print-and-play builders
import base64
import itertools
import sys
from pathlib import Path

A4W, A4H = 210.0, 297.0
MX, MY = (A4W - 3 * W) / 2, (A4H - 3 * H) / 2
HERE = Path(__file__).resolve().parent
FONT_DIR = HERE / "Brand Kit" / "fonts"

SHOOTOUT_ORDER = ["current", "index", "dial", "banner", "tally", "nocturne"]
# nine real deck cards per sheet: fronts show every sign once, backs show every sign once
SHOOTOUT_PAIRS = [(i, (i + 3) % 9 + 1) for i in range(1, 10)]      # 1|5 2|6 3|7 4|8 5|9 6|1 7|2 8|3 9|4
LETTER = {"current": "0", "index": "A", "dial": "B", "banner": "C", "tally": "D", "nocturne": "E",
          "ivory": "F", "midnight": "G", "ivory_sep": "F2", "midnight_sep": "G2"}
ADDON_ORDER = ["ivory_sep", "midnight_sep"]
SIGNET = {"ivory": (THEME_IVORY, PAL_IVORY), "midnight": (THEME_MIDNIGHT, PAL_MIDNIGHT),
          "ivory_sep": (THEME_IVORY, PAL_IVORY_SEP), "midnight_sep": (THEME_MIDNIGHT, PAL_MIDNIGHT_SEP)}


def font_css():
    """Embed Hanken Grotesk + Spectral (OFL) when the woff2 files are present, else link Google Fonts."""
    h, s = FONT_DIR / "HankenGrotesk-latin.woff2", FONT_DIR / "Spectral-600-latin.woff2"
    if h.exists() and s.exists():
        b = lambda p: base64.b64encode(p.read_bytes()).decode()
        return ("@font-face{font-family:'Hanken Grotesk';font-weight:100 900;"
                f"src:url(data:font/woff2;base64,{b(h)}) format('woff2');}}"
                "@font-face{font-family:'Spectral';font-weight:600;"
                f"src:url(data:font/woff2;base64,{b(s)}) format('woff2');}}")
    return ("@import url('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600;800"
            "&family=Spectral:wght@600&display=swap');")


def cut_guides():
    g = []
    for c in range(4):
        x = MX + c * W
        g.append(f'<line x1="{x}" y1="{MY - 5}" x2="{x}" y2="{MY - 1}"/><line x1="{x}" y1="{A4H - MY + 1}" x2="{x}" y2="{A4H - MY + 5}"/>')
    for r in range(4):
        y = MY + r * H
        g.append(f'<line x1="{MX - 5}" y1="{y}" x2="{MX - 1}" y2="{y}"/><line x1="{A4W - MX + 1}" y1="{y}" x2="{A4W - MX + 5}" y2="{y}"/>')
    return f'<g stroke="#AAA" stroke-width="0.25" stroke-dasharray="1 1.2">{"".join(g)}</g>'


def sheet(style, faces, mirrored, tag=None):
    """One A4 page of 3x3 faces. Backs are column-mirrored for a long-edge duplex flip."""
    cells = []
    for i, s in enumerate(faces):
        row, col = divmod(i, 3)
        if mirrored:
            col = 2 - col
        x, y = MX + col * W, MY + row * H
        label = ""
        if tag:   # same tiny letter on both faces of a card, so it leaks nothing
            ink = "#6E6A7E" if style == "nocturne" else "#B9B2A2"   # sits in the neutral margin
            label = (f'<text x="{W - 2}" y="{H - 1.1}" font-family="{FONT_NUM}" font-weight="600" '
                     f'font-size="1.5" text-anchor="end" fill="{ink}">{tag}</text>')
        # square corners for the cut, in the face's own outer colour
        base = SIGNET[style][0]["edge"] if style in SIGNET else (NIGHT_FIELD if style == "nocturne" else PAPER)
        cells.append(f'<svg x="{x}" y="{y}" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
                     f'<rect width="{W}" height="{H}" fill="{base}"/>{card_g(style, s)}{label}</svg>')
    return (f'<section class="page"><svg xmlns="http://www.w3.org/2000/svg" width="{A4W}mm" height="{A4H}mm" '
            f'viewBox="0 0 {A4W} {A4H}">{cut_guides()}{"".join(cells)}</svg></section>')


def text_page(inner):
    return f'<section class="page text">{inner}</section>'


PRINT_CSS = """
@page { size: A4; margin: 0 }
html, body { margin: 0; padding: 0; background: #fff }
.page { width: 210mm; height: 297mm; overflow: hidden; page-break-after: always; break-after: page; position: relative }
.page > svg { display: block }
.text { box-sizing: border-box; padding: 20mm 22mm; font-family: 'Hanken Grotesk', Arial, sans-serif; color: #1F1D1A; font-size: 10pt; line-height: 1.45 }
.text h1 { font-family: 'Spectral', Georgia, serif; font-weight: 600; font-size: 22pt; margin: 0 0 2mm }
.text h2 { font-size: 10.5pt; text-transform: uppercase; letter-spacing: .08em; margin: 7mm 0 1.5mm }
.text p, .text li { margin: 0 0 1.4mm; max-width: 165mm }
.text ol, .text ul { margin: 0; padding-left: 5mm }
.text table { border-collapse: collapse; margin-top: 2mm; font-size: 9pt }
.text td, .text th { border: 0.25mm solid #CFC8B8; padding: 1.6mm 2.4mm; text-align: left }
.text th { background: #F3EFE5; font-weight: 700 }
.legend { display: flex; gap: 3mm; margin: 4mm 0 2mm }
.legend figure { margin: 0; text-align: center; font-size: 7.5pt; width: 16mm }
.legend figure > svg { width: 16mm; height: auto; display: block }
.muted { color: #6B665C }
"""


def html_doc(title, pages):
    return (f'<!doctype html><html><head><meta charset="utf-8"><title>{title}</title>'
            f'<style>{font_css()}{PRINT_CSS}</style></head><body>{"".join(pages)}</body></html>')


def legend_row(style):
    figs = "".join(f'<figure>{card(style, s, width="16mm")}<figcaption>{s} {NAMES[s - 1]}</figcaption></figure>'
                   for s in range(1, 10))
    return f'<div class="legend">{figs}</div>'


def build_shootout():
    cover = text_page(
        "<h1>Card face shootout</h1>"
        "<p class='muted'>Nine Signs flip deck · six face designs · nine real deck cards per design · September 2026</p>"
        "<h2>Printing</h2><ul>"
        "<li>Print at 100% (no fit-to-page) on 250&nbsp;gsm or heavier card. Page 1 single-sided.</li>"
        "<li>Pages 2–13 are six duplex sheets. Print double-sided, flip on the LONG edge. "
        "Sheet 6 (E · Nocturne) is ink-heavy: skip it if you only care about the table tests.</li>"
        "<li>Each card carries a tiny set letter in its bottom-right margin (0 = current, A–E), "
        "the same on both faces, so the sets can't get mixed.</li>"
        "<li>Every sheet is the same nine cards: 1|5 2|6 3|7 4|8 5|9 6|1 7|2 8|3 9|4. "
        "Fronts show each sign once; backs show each sign once.</li></ul>"
        "<h2>Five table tests (predictions registered before testing)</h2><ol>"
        "<li><b>Fan read.</b> Holder fans all nine, names every sign left to right, then flips the whole fan "
        "and does it again. Time both. <i>Prediction:</i> A–D beat set 0 on the flipped fan by 20% or more.</li>"
        "<li><b>Across-table leak.</b> Holder uses their natural grip. Someone 1–1.5&nbsp;m away writes down every "
        "outward face they can identify in 10&nbsp;s. <i>Prediction:</i> C leaks the most; 0, A and B leak about the same.</li>"
        "<li><b>Middle-of-table rank.</b> Four cards dropped at four different rotations. A player who has not been "
        "taught the sign order points to the highest. <i>Prediction:</i> B and D are fastest for new players.</li>"
        "<li><b>Upside down.</b> Show the 6 (Mask) and the 9 (Crown) rotated 180°; ask for the number. "
        "<i>Prediction:</i> set 0 gets misread; A–E do not.</li>"
        "<li><b>Rot pile.</b> Five cards in a cascade, 20&nbsp;mm apart. Total the showing pips. "
        "<i>Prediction:</i> C is fastest; 0 is slowest.</li></ol>"
        "<p>Then play one hand of BLIGHT with the full deck of the leading design and ask the uniform question: "
        "<i>would you rather play again with this deck or the old one?</i></p>"
        "<h2>Tally</h2><table><tr><th>Set</th><th>1 Fan (s / flipped s)</th><th>2 Leak (faces)</th>"
        "<th>3 Rank (s)</th><th>4 6/9 misread?</th><th>5 Rot pile (s)</th></tr>"
        + "".join(f"<tr><td>{LETTER[k]} · {STYLES[k][0].split('· ')[-1]}</td><td></td><td></td><td></td><td></td><td></td></tr>"
                  for k in SHOOTOUT_ORDER) + "</table>")
    pages = [cover]
    fronts = [a for a, b in SHOOTOUT_PAIRS]
    backs = [b for a, b in SHOOTOUT_PAIRS]
    for k in SHOOTOUT_ORDER:
        pages.append(sheet(k, fronts, False, LETTER[k]))
        pages.append(sheet(k, backs, True, LETTER[k]))
    return html_doc("Card face shootout", pages)


def build_deck(style):
    pairs = list(itertools.combinations(range(1, 10), 2))       # all 36 cards
    label = STYLES[style][0]
    legend = text_page(
        f"<h1>The flip deck</h1><p class='muted'>36-card master prototype · the Nine Signs · {label} face · "
        "every pair exactly once</p>" + legend_row(style) +
        "<h2>Printing</h2><ul>"
        "<li>Print at 100% (no fit-to-page) on 250&nbsp;gsm or heavier card. This page single-sided, or skip it.</li>"
        "<li>Pages 2–9: double-sided, flip on the LONG edge. Hold one sheet to the light to check alignment; "
        "the 3.5&nbsp;mm neutral margin forgives a couple of millimetres of drift, and because the margin is the "
        "same colour on every face, drift can never mark a card.</li>"
        "<li>Cut on the dashed guides: 9 cards per sheet, 36 in all. Standard 63.5 × 88&nbsp;mm sleeves fit; "
        "use clear ones, since both sides are faces.</li></ul>"
        "<h2>Reading a face</h2><ul>"
        "<li>The number in the top-left corner is the sign's rank, 1 (Moon) to 9 (Crown). The small sign under it "
        "lets you read a fanned hand, and a flipped fan, without spreading it. The corner also marks which end is up.</li>"
        "<li>6 and 9 are underlined so they can't swap when read upside down.</li>"
        + ("<li>The ring of nine dots repeats the rank: Moon fills one, Crown closes the ring. "
           "It reads the same from any side of the table.</li>" if style == "dial" else "")
        + "</ul><h2>Sorting after play</h2><p>Lay cards in rows by their lower sign: row 1 holds 1+2 … 1+9 "
        "(eight cards), row 2 holds 2+3 … 2+9 (seven), and so on. A missing card names itself.</p>")
    pages = [legend]
    for s in range(4):
        chunk = pairs[s * 9:(s + 1) * 9]
        pages.append(sheet(style, [a for a, b in chunk], False))
        pages.append(sheet(style, [b for a, b in chunk], True))
    return html_doc(f"Flip deck — {label}", pages)


def build_addon():
    """Two more duplex sheets for the shootout: the October Ivory / Midnight finish with separable colours."""
    cover = text_page(
        "<h1>Shootout add-on: Ivory &amp; Midnight</h1>"
        "<p class='muted'>Sets F2 and G2 · the October proposal's finish with separable colours · same nine cards, "
        "same five tests as CARD_FACE_SHOOTOUT.pdf</p>"
        "<h2>Printing</h2><ul><li>Print at 100% on 250&nbsp;gsm or heavier card. This page single-sided.</li>"
        "<li>Pages 2–5 are two duplex sheets. Flip on the LONG edge.</li>"
        "<li>Set letters F2 and G2 sit in the bottom-right rim, the same on both faces.</li></ul>"
        "<h2>Why F2/G2 and not F/G as proposed</h2>"
        "<p>The proposal's own contrast floor is kept: every big sign is at least 3:1 on Ivory's field and 4.5:1 on "
        "Midnight's. Only the colours were re-chosen so the nine signs stay apart under colour blindness. "
        "As proposed, Midnight's Wave and Crown are indistinguishable for deuteranopes. The layout, type and finish "
        "are unchanged.</p>"
        "<h2>Tally</h2><table><tr><th>Set</th><th>1 Fan (s / flipped s)</th><th>2 Leak (faces)</th>"
        "<th>3 Rank (s)</th><th>4 6/9 misread?</th><th>5 Rot pile (s)</th></tr>"
        + "".join(f"<tr><td>{LETTER[k]} · {STYLES[k][0].split('· ')[-1]}</td><td></td><td></td><td></td><td></td><td></td></tr>"
                  for k in ADDON_ORDER) + "</table>")
    pages = [cover]
    fronts = [a for a, b in SHOOTOUT_PAIRS]
    backs = [b for a, b in SHOOTOUT_PAIRS]
    for k in ADDON_ORDER:
        pages.append(sheet(k, fronts, False, LETTER[k]))
        pages.append(sheet(k, backs, True, LETTER[k]))
    return html_doc("Shootout add-on: Ivory and Midnight", pages)


def write_printenbind(style, path, pw=62.0, corner_r=9.5):
    """One face per page at exactly pw x 88 mm, faces A/B alternating: the Print&Bind 'loose pages'
    layout of make_printenbind.py (duplex, flip on the long edge, no bleed). Drawn with reportlab +
    svglib, like make_pnp.py, so page sizes are exact and the Brand Kit TTFs are embedded.
    Signet faces (ivory, midnight, ivory_sep, midnight_sep) only.
    corner_r: the printer's corner-cut radius (Print&Bind 'ronde hoeken' = 9.5 mm). The inner field's
    radius is corner_r - 3.5 so the rim runs concentric with the cut and stays an even 3.5 mm."""
    import os
    import tempfile
    from reportlab.lib.colors import HexColor
    from reportlab.lib.units import mm
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.pdfgen import canvas as rl_canvas
    from reportlab.graphics import renderPDF
    from svglib.svglib import svg2rlg
    if style not in SIGNET:
        sys.exit(f"--printenbind supports {', '.join(SIGNET)}; use make_printenbind.py for the current face")
    t, pal = SIGNET[style]
    centred = style.endswith("_sep")             # F2 / G2: ink box centred in the disc, as in face_signet
    num_font, name_font = "Helvetica-Bold", "Times-Bold"
    try:
        pdfmetrics.registerFont(TTFont("HankenGrotesk-Bold", str(FONT_DIR / "HankenGrotesk-Bold.ttf")))
        pdfmetrics.registerFont(TTFont("Spectral-SemiBold", str(FONT_DIR / "Spectral-SemiBold.ttf")))
        num_font, name_font = "HankenGrotesk-Bold", "Spectral-SemiBold"
    except Exception as e:                                   # fonts missing: fall back to PDF base fonts
        print("Brand Kit TTFs not found, using Helvetica/Times:", e)
    tmp = tempfile.mkdtemp(prefix="signet_")
    cache = {}

    def gdraw(s, c, k):
        key = (s, c, k)
        if key not in cache:
            f = os.path.join(tmp, f"g{s}_{c[1:]}_{k[1:]}.svg")
            with open(f, "w") as fh:
                fh.write('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">'
                         + G_V2[s].replace("{c}", c).replace("{k}", k) + "</svg>")
            cache[key] = svg2rlg(f)
        return cache[key]

    def Y(y):                                                # svg mm (y down) -> pdf pt (y up)
        return (H - y) * mm

    def put_glyph(cv, s, c, k, cx, cy, size):
        d = gdraw(s, c, k)
        cv.saveState()
        cv.translate((cx - size / 2) * mm, Y(cy + size / 2))
        # svglib reads the unitless 100 x 100 box as px and returns a 75 x 75 pt drawing,
        # so scale by the drawing's own size, not by 100
        cv.scale(size * mm / d.width, size * mm / d.height)
        renderPDF.draw(d, cv, 0, 0)
        cv.restoreState()

    def quad(cv, p0, q, p2):                                 # quadratic -> cubic Bezier
        c1 = (p0[0] + 2 / 3 * (q[0] - p0[0]), p0[1] + 2 / 3 * (q[1] - p0[1]))
        c2 = (p2[0] + 2 / 3 * (q[0] - p2[0]), p2[1] + 2 / 3 * (q[1] - p2[1]))
        pth = cv.beginPath()
        pth.moveTo(p0[0] * mm, Y(p0[1]))
        pth.curveTo(c1[0] * mm, Y(c1[1]), c2[0] * mm, Y(c2[1]), p2[0] * mm, Y(p2[1]))
        cv.drawPath(pth, stroke=1, fill=0)

    def face(cv, s):
        c = pal[s - 1]; mid = pw / 2
        gx = mid if centred else mid + 1.5
        cv.setFillColor(HexColor(t["edge"])); cv.rect(0, 0, pw * mm, H * mm, stroke=0, fill=1)
        cv.setFillColor(HexColor(t["field"]))
        cv.roundRect(3.5 * mm, 3.5 * mm, (pw - 7) * mm, (H - 7) * mm, max(corner_r - 3.5, 0.5) * mm, stroke=0, fill=1)
        cv.setStrokeColor(HexColor(t["cue"])); cv.setLineWidth(0.5 * mm); cv.setLineCap(1)
        cv.line((mid - 4) * mm, Y(6.6), (mid + 4) * mm, Y(6.6))
        cv.setFillColor(HexColor(t["cue"]))
        pth = cv.beginPath(); pth.moveTo(mid * mm, Y(8.2)); pth.lineTo((mid + 1.3) * mm, Y(9.5))
        pth.lineTo(mid * mm, Y(10.8)); pth.lineTo((mid - 1.3) * mm, Y(9.5)); pth.close()
        cv.drawPath(pth, stroke=0, fill=1)
        cv.setFillColor(HexColor(t["ink"])); cv.setFont(num_font, 10.3 * mm)
        cv.drawCentredString(9.5 * mm, Y(15.3), str(s))
        if s in (6, 9):
            cv.roundRect(7.3 * mm, Y(16.6 + 0.65), 4.4 * mm, 0.65 * mm, 0.22 * mm, stroke=0, fill=1)
        put_glyph(cv, s, c, t["field"], *centred_at(s, 9.5, 22.8, 7.6, centred), 7.6)
        cv.setFillColor(HexColor(t["halo"])); cv.circle(gx * mm, Y(46.9), 21.1 * mm, stroke=0, fill=1)
        cv.setStrokeColor(HexColor(t["line"])); cv.setLineWidth(0.35 * mm)
        quad(cv, (gx - 5.85, 24.8), (gx, 23.3), (gx + 5.85, 24.8))
        quad(cv, (gx - 5.85, 69), (gx, 70.5), (gx + 5.85, 69))
        put_glyph(cv, s, c, t["halo"], *centred_at(s, gx, 46.9, 34, centred), 34)
        name, size, sp = NAMES[s - 1].upper(), 3.65 * mm, 0.65 * mm
        width = pdfmetrics.stringWidth(name, name_font, size) + sp * (len(name) - 1)
        tx = cv.beginText((mid * mm) - width / 2, Y(78.7)); tx.setFont(name_font, size); tx.setCharSpace(sp)
        tx.setFillColor(HexColor(t["ink"])); tx.textOut(name); cv.drawText(tx)
        cv.setStrokeColor(HexColor(c)); cv.setLineWidth(0.6 * mm)
        cv.line((mid - 3.5) * mm, Y(81.2), (mid + 3.5) * mm, Y(81.2))

    cv = rl_canvas.Canvas(str(path), pagesize=(pw * mm, H * mm))
    cv.setTitle(f"Flip Deck - Print&Bind loose pages, {pw:g}x{H:g} mm, 72 pages - {STYLES[style][0]}")
    for a, b in itertools.combinations(range(1, 10), 2):
        for s in (a, b):
            face(cv, s)
            cv.showPage()
    cv.save()
    return path

def to_pdf(html_path, pdf_path):
    """Print the HTML with headless Chromium (Playwright). Returns False if Playwright is missing."""
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return False
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        pg.goto(Path(html_path).resolve().as_uri())
        pg.wait_for_timeout(500)
        pg.pdf(path=str(pdf_path), format="A4", print_background=True, prefer_css_page_size=True)
        b.close()
    return True


def main(argv):
    import argparse
    ap = argparse.ArgumentParser(description="Render Nine Signs card faces to print-and-play PDFs.")
    ap.add_argument("style", nargs="?", default="dial", choices=list(STYLES),
                    help="face for the full deck / Print&Bind file (default: dial)")
    ap.add_argument("--addon", action="store_true", help="also write the Ivory/Midnight shootout add-on")
    ap.add_argument("--corner", type=float, default=9.5,
                    help="--printenbind: printer's corner-cut radius in mm (Print&Bind = 9.5); 0 = square cut")
    ap.add_argument("--printenbind", action="store_true",
                    help="write a 62 x 88 mm one-face-per-page PDF (72 pages) instead of the A4 deck")
    args = ap.parse_args(argv[1:])
    out = HERE.parent / "Print and Play"
    out.mkdir(exist_ok=True)
    short = STYLES[args.style][0].split("· ")[-1].split(",")[0].replace(" ", "_")
    sep = "_separable" if args.style.endswith("_sep") else ""
    if args.printenbind:
        rtag = f"_r{args.corner:g}".replace(".", "") if args.corner else ""
        pdf = out / f"FLIP_DECK_printenbind_62x88_72pages_{short}{sep}{rtag}.pdf"
        print("wrote", write_printenbind(args.style, pdf, corner_r=args.corner or 5.8))
        jobs = []
    else:
        jobs = [("CARD_FACE_SHOOTOUT", build_shootout(), None),
                (f"FLIP_DECK_print_and_play_{short}{sep}", build_deck(args.style), None)]
    if args.addon:
        jobs.append(("CARD_FACE_SHOOTOUT_addon_Ivory_Midnight", build_addon(), None))
    for name, html, _ in jobs:
        hp = out / f"{name}.html"
        hp.write_text(html, encoding="utf-8")
        if to_pdf(hp, out / f"{name}.pdf"):
            print("wrote", out / f"{name}.pdf")
        else:
            print("wrote", hp, "- open it in Chrome and print to PDF (100%, background graphics on)")


if __name__ == "__main__":
    main(sys.argv)
