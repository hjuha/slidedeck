"""Close-up of a region of one build, to check drawing order, arrow tips and labels.

    python3 tools/zoom.py <slide> <build> <x> <y> <width> <height> [dist/deck.html] [shots/zoom.png] [scale=3]

Coordinates are in slide units (the slide is 1600 x 900).
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _pw import need, launch
need("playwright")
from playwright.sync_api import sync_playwright

if len(sys.argv) < 7: sys.exit(__doc__)
root = pathlib.Path(__file__).resolve().parent.parent
si, bi, x, y, w, h = [int(a) for a in sys.argv[1:7]]
deck = pathlib.Path(sys.argv[7] if len(sys.argv) > 7 else root / "dist" / "deck.html").resolve()
out = pathlib.Path(sys.argv[8] if len(sys.argv) > 8 else root / "shots" / "zoom.png"); out.parent.mkdir(parents=True, exist_ok=True)
scale = float(sys.argv[9]) if len(sys.argv) > 9 else 3
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={"width": 1600, "height": 900}, device_scale_factor=scale, reduced_motion="reduce")
    pg.goto(deck.as_uri()); pg.wait_for_timeout(400); pg.evaluate(f"Deck.go({si - 1},{bi - 1})"); pg.wait_for_timeout(400)
    pg.screenshot(path=str(out), clip={"x": x, "y": y, "width": w, "height": h}); b.close()
print(out)
