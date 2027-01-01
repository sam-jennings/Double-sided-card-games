"""One-card-per-page PDF of the 36-card Nine Signs deck for Print&Bind 'loose pages'.

Page size 62 x 88 mm (portrait). Pages alternate face A / face B of each card,
so a duplex print (flip on long edge) gives every card its own front and back.
Reuses the card drawing from make_pnp.py. 72 pages = 36 double-sided sheets.
"""
from pathlib import Path
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas as rl_canvas
import make_pnp as m

W, H = 62 * mm, 88 * mm
m.CARD_W, m.CARD_H = W, H

out = Path(__file__).with_name("FLIP_DECK_printenbind_62x88_72pages.pdf")
c = rl_canvas.Canvas(str(out), pagesize=(W, H))
c.setTitle("Flip Deck - Print&Bind loose pages, 62x88 mm, 72 pages")
for pair in m.PAIRS:
    for face in (0, 1):
        m.draw_face(c, pair[face], 0, 0)
        c.showPage()
c.save()
print("wrote", out.name, len(m.PAIRS) * 2, "pages")
