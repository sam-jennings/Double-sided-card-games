# Fonts

**Hanken Grotesk** and **Spectral** from Google Fonts, both under the SIL Open Font License 1.1, which allows bundling and redistribution.

| File | Used by |
|---|---|
| `HankenGrotesk-latin.woff2` (variable, 100–900) | `make_card_alternatives.py` print HTML (embedded) and the review board |
| `Spectral-600-latin.woff2` | same |
| `HankenGrotesk-Bold.ttf` (static 700 instance) | `--printenbind` PDFs via reportlab |
| `Spectral-SemiBold.ttf` | same |

If the files are missing, the HTML falls back to loading the same families from Google Fonts, and the reportlab path falls back to Helvetica/Times.
