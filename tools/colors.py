"""Check the palette of src/theme.css:  python3 tools/colors.py [src/theme.css]

Contrast (WCAG) of every text colour on its background, and how far apart the colours that carry
meaning stay, for normal vision and for simulated protan, deutan and tritan vision (Machado et al.
2009, distance in OKLab x 100). Exit status 1 if a check fails. No packages needed.

Published constants used here: the simulation matrices of G. M. Machado, M. M. Oliveira and L. A. F.
Fernandes, "A physiologically-based model for simulation of color vision deficiency" (IEEE TVCG 2009);
the OKLab matrices of Björn Ottosson, who released his reference code into the public domain; the
contrast formula of the W3C Web Content Accessibility Guidelines.
"""
import math, pathlib, re, sys

SIM = {
    "normal": [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    "protan": [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    "deutan": [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    "tritan": [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
}
def lin(h):
    h = h.lstrip("#"); h = "".join(c * 2 for c in h) if len(h) == 3 else h
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))]
def lum(h): r, g, b = lin(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b
def contrast(a, b): x, y = sorted([lum(a), lum(b)], reverse=True); return (x + 0.05) / (y + 0.05)
def oklab(rgb):
    r, g, b = [min(1, max(0, c)) for c in rgb]
    l, m, s = [v ** (1 / 3) for v in (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b, 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b, 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)]
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s]
def distance(a, b, kind):
    sim = lambda h: [sum(SIM[kind][i][j] * v for j, v in enumerate(lin(h))) for i in range(3)]
    return 100 * math.dist(oklab(sim(a)), oklab(sim(b)))

theme = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / "src" / "theme.css")
c = dict(re.findall(r"--([\w-]+):\s*(#[0-9a-fA-F]{3,6})\b", theme.read_text())); bad = 0
def row(ok, text):
    global bad; bad += not ok; print(("ok    " if ok else "CHECK ") + text)

print("Contrast (4.5 for any text, 3 for text of 24 px or more and for lines)")
for fg, bg, need, use in [("ink", "paper", 4.5, "body text"), ("ink-2", "paper", 4.5, "captions"), ("main", "paper", 3, "titles, bold highlights, lines"),
                          ("main-dark", "paper", 4.5, "small coloured text"), ("main-dark", "main-wash", 4.5, "THEOREM on its box"), ("accent", "paper", 4.5, "accent text"),
                          ("paper", "main", 3, "white on a main bar or callout"), ("paper", "accent", 3, "white on an accent bar"), ("paper", "slate", 4.5, "white on slate"),
                          ("ink", "main-tint", 4.5, "letters on a highlight"), ("ink", "accent-tint", 4.5, "letters on an accent highlight")]:
    v = contrast(c[fg], c[bg]); row(v >= need, f"{v:5.2f}  --{fg} on --{bg}: {use}")
print("\nDistance between colours that must not be confused (10 or more is easy to tell apart)")
for a, b, use in [("main", "accent", "ours against worse"), ("main-bright", "accent", "fills"), ("accent", "ink", "accent text in black text"), ("main", "ink", "main lines among black lines")]:
    d = {k: distance(c[a], c[b], k) for k in SIM}; row(min(d.values()) >= 10, "  ".join(f"{k} {v:4.1f}" for k, v in d.items()) + f"   --{a} / --{b}: {use}")
print("\nFor information (these two meet only where a white edge or a label separates them)")
for a, b in [("accent", "main-dark"), ("accent", "slate")]:
    print("      " + "  ".join(f"{k} {distance(c[a], c[b], k):4.1f}" for k in SIM) + f"   --{a} / --{b}")
sys.exit(1 if bad else 0)
