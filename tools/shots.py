"""Screenshot every build of a deck:  python3 tools/shots.py [dist/deck.html] [shots] [slide numbers ...]"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _pw import need, launch
need("playwright")
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
deck = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / "dist" / "deck.html").resolve()
out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else root / "shots"); out.mkdir(parents=True, exist_ok=True)
only = [int(a) for a in sys.argv[3:]]
with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={"width": 1600, "height": 900}, reduced_motion="reduce"); errs = []
    pg.on("console", lambda m: errs.append(m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append("PAGE ERROR " + str(e)))
    pg.goto(deck.as_uri()); pg.wait_for_timeout(500)
    builds = pg.evaluate("Deck.SLIDES.map(s => s.builds || 1)")
    for si, n in enumerate(builds):
        if only and si + 1 not in only: continue
        for bi in range(n):
            pg.evaluate(f"Deck.go({si},{bi})"); pg.wait_for_timeout(250)
            pg.screenshot(path=str(out / f"{si + 1:02d}-{bi + 1}.png"))
    b.close()
print(len(builds), "slides,", sum(builds), "builds ->", out, "| errors:", errs or "none")
