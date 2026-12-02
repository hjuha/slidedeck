"""Embed a typeface: write src/fonts.css with base64 subsets of the fonts.

    python3 tools/fonts.py

Put the font files into fonts/ and edit FACES. The deck needs a light (300), a medium (500), a bold (700)
and a heavy (800) cut plus light and bold italics under the family 'Deck'; 'DeckSym' supplies a few arrows
and relation signs that text typefaces often lack. A face whose file is missing is taken from what
src/fonts.css embeds now.

Two things are done for the font licences (see fonts/README.md):
- every embedded font is renamed to its CSS family name, because a subset is a modified version, and
  licences such as the SIL OFL do not let a modified version keep a reserved font name;
- the text of fonts/LICENSE.txt is written at the top of fonts.css, so that every built deck carries the
  copyright notices and the licence. Replace that file when you change the typeface.

Needs fonttools and brotli (fetched through uv if missing).
"""
import base64, io, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _pw import need
need("fonttools", "brotli")
from fontTools import subset
from fontTools.ttLib import TTFont

TEXT = "U+0020-007E,U+00A0-00FF,U+2010-2015,U+2018-201F,U+2022,U+2026,U+2190-2193,U+2212,U+2248,U+2260,U+2261,U+2264,U+2265"
SYMBOLS = "U+2026,U+2190-2194,U+21D2,U+2212,U+2248,U+2260-2265,U+22C5"
FACES = [   # family, weight, style, file in fonts/, characters
    ("Deck", 300, "normal", "CooperHewitt-Light.otf", TEXT),
    ("Deck", 300, "italic", "CooperHewitt-LightItalic.otf", TEXT),
    ("Deck", 500, "normal", "CooperHewitt-Medium.otf", TEXT),
    ("Deck", 700, "normal", "CooperHewitt-Bold.otf", TEXT),
    ("Deck", 700, "italic", "CooperHewitt-BoldItalic.otf", TEXT),
    ("Deck", 800, "normal", "CooperHewitt-Heavy.otf", TEXT),
    ("DeckSym", 400, "normal", "STIXTwoMath-Regular.otf", SYMBOLS),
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
            font = TTFont(path); sub = subset.Subsetter(opts); sub.populate(unicodes=subset.parse_unicodes(chars)); sub.subset(font); src = "fonts/" + file
        elif (family, weight, style) in old:
            font = TTFont(io.BytesIO(old[(family, weight, style)])); src = "as embedded before"
        else:
            print(f"MISSING  {family} {weight} {style}: fonts/{file} not found"); continue
        b, size = block(font, family, weight, style); blocks.append(b); print(f"embedded {family} {weight} {style}: {src}, {size} bytes")
    css.write_text(header((root / "fonts" / "LICENSE.txt").read_text()) + "\n" + "\n".join(blocks) + "\n")
    print(css, css.stat().st_size, "bytes,", len(blocks), "faces")


if __name__ == "__main__":
    main()
