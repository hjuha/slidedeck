"""Embed a typeface: write src/fonts.css with base64 subsets of the fonts.

    python3 tools/fonts.py

Put the font files into fonts/ and edit FACES. The deck needs a light (300), a medium (500), a bold (700)
and a heavy (800) cut plus light and bold italics under the family 'Deck'. The defaults are Figtree for
text and Cooper Hewitt Heavy for titles. 'DeckMath' is the font of formulas, Latin Modern Math, which
also supplies arrows and relation signs that text typefaces lack. A face whose file is missing is taken
from what src/fonts.css embeds now.

Two things are done for the font licences (see fonts/README.md):
- every embedded font is renamed to its CSS family name, because a subset is a modified version: the
  SIL OFL does not let a modified version keep a reserved font name, and the GUST Font License asks for
  a new name;
- the text of fonts/LICENSE.txt is written at the top of fonts.css, so that every built deck carries the
  copyright notices and the licences. Replace that file when you change a typeface.

Needs fonttools and brotli (fetched through uv if missing).
"""
import base64, io, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _pw import need
need("fonttools", "brotli")
from fontTools import subset
from fontTools.ttLib import TTFont

TEXT = "U+0020-007E,U+00A0-00FF,U+2010-2015,U+2018-201F,U+2022,U+2026,U+2190-2193,U+2212,U+2248,U+2260,U+2261,U+2264,U+2265"
# formulas: upright Latin and Greek, italic Latin and Greek, calligraphic capitals, signs
MATH = ("U+0020-007E,U+00A0,U+00AC,U+00B1,U+00B7,U+00D7,U+00F7,U+0391-03A9,U+03B1-03C9,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026,U+2032-2034,"
        "U+210B,U+210E,U+2110,U+2112,U+2113,U+211B,U+211D,U+212C,U+2130,U+2131,U+2133,U+2190-2194,U+21A6,U+21D0-21D4,U+21DD,U+2200,U+2203,U+2205,U+2208,U+2209,U+220B,U+220F,U+2211,"
        "U+2212,U+2216,U+2218,U+221E,U+2223,U+2225,U+2227-222A,U+223C,U+2245,U+2248,U+2254,U+2260-2265,U+227A,U+227B,U+2282,U+2283,U+2286,U+2287,U+2295,U+2297,U+22C5,U+22EF,U+2308-230B,U+25A1,U+25C1,U+27E8,U+27E9,U+27F8-27FA,"
        "U+1D434-1D467,U+1D49C-1D4B5,U+1D53C,U+1D6E2-1D71B")
FACES = [   # family, weight, style, file in fonts/, characters
    ("Deck", 300, "normal", "Figtree-Light.otf", TEXT),
    ("Deck", 300, "italic", "Figtree-LightItalic.otf", TEXT),
    ("Deck", 500, "normal", "Figtree-Medium.otf", TEXT),
    ("Deck", 700, "normal", "Figtree-Bold.otf", TEXT),
    ("Deck", 700, "italic", "Figtree-BoldItalic.otf", TEXT),
    ("Deck", 800, "normal", "CooperHewitt-Heavy.otf", TEXT),         # titles and big numbers
    ("DeckMath", 400, "normal", "latinmodern-math.otf", MATH),
]
CUTS = {100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "Heavy", 900: "Black"}


def rename(font, family, weight, style):
    """Give the font the CSS family as its name. Copyright, trademark and licence records stay as they are."""
    cut = CUTS.get(weight, str(weight)) + (" Italic" if style == "italic" else "")
    full, ps = f"{family} {cut}", f"{family}-{cut}".replace(" ", "")
    table = font["name"]
    table.names = [r for r in table.names if r.nameID not in (18, 20, 21, 22, 25)]
    for r in table.names:
        new = {1: family, 16: family, 2: cut, 17: cut, 3: ps + ";embedded subset", 4: full, 6: ps}.get(r.nameID)
        if new is not None: r.string = new
    if "CFF " in font:
        cff = font["CFF "].cff; cff.fontNames[0] = ps; top = cff.topDictIndex[0]
        for key, value in (("FullName", full), ("FamilyName", family)):
            if hasattr(top, key): setattr(top, key, value)
    return font


def block(font, family, weight, style):
    buf = io.BytesIO(); font.flavor = "woff2"; rename(font, family, weight, style).save(buf)
    b64 = base64.b64encode(buf.getvalue()).decode()
    return f"@font-face{{font-family:'{family}';font-weight:{weight};font-style:{style};font-display:swap;src:url(data:font/woff2;base64,{b64}) format('woff2')}}", len(buf.getvalue())


def embedded(css_text):
    """The fonts a fonts.css holds now, keyed by (family, weight, style)."""
    pat = r"@font-face\{font-family:'([^']+)';font-weight:(\d+);font-style:(\w+);[^}]*?base64,([A-Za-z0-9+/=]+)\)"
    return {(m.group(1), int(m.group(2)), m.group(3)): base64.b64decode(m.group(4)) for m in re.finditer(pat, css_text)}


def header(notice):
    return "/* Embedded fonts, written by tools/fonts.py. Their notices and licence follow, as the licence requires.\n\n" + notice.replace("*/", "* /").strip() + "\n*/"


def main():
    root = pathlib.Path(__file__).resolve().parent.parent; css = root / "src" / "fonts.css"
    old = embedded(css.read_text()) if css.exists() else {}; blocks = []
    for family, weight, style, file, chars in FACES:
        path = root / "fonts" / file
        if path.exists():
            opts = subset.Options(); opts.layout_features = ["*"]; opts.name_IDs = ["*"]; opts.notdef_outline = True
            font = TTFont(path)
            if "MATH" in font: opts.layout_features = []; opts.drop_tables += ["MATH"]      # a math font: the layout is done by src/draw.js, its tables are not needed
            sub = subset.Subsetter(opts); sub.populate(unicodes=subset.parse_unicodes(chars)); sub.subset(font); src = "fonts/" + file
        elif (family, weight, style) in old:
            font = TTFont(io.BytesIO(old[(family, weight, style)])); src = "as embedded before"
        else:
            print(f"MISSING  {family} {weight} {style}: fonts/{file} not found"); continue
        b, size = block(font, family, weight, style); blocks.append(b); print(f"embedded {family} {weight} {style}: {src}, {size} bytes")
    css.write_text(header((root / "fonts" / "LICENSE.txt").read_text()) + "\n" + "\n".join(blocks) + "\n")
    print(css, css.stat().st_size, "bytes,", len(blocks), "faces")


if __name__ == "__main__":
    main()
