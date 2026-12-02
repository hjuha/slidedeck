"""Click through a deck like a viewer, with animations on:  python3 tools/play.py [dist/deck.html]

Presses space and → through every build, then tests going back, jumping, clicking, the key hint and window
sizes. Reports script errors. Exit status 1 if anything fails.
"""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _pw import need, launch
need("playwright")
from playwright.sync_api import sync_playwright

deck = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / "dist" / "deck.html").resolve()
fails = []
def check(name, ok, got=""):
    print(("ok   " if ok else "FAIL ") + name + (f"  ({got})" if got != "" else ""))
    if not ok: fails.append(name)

with sync_playwright() as p:
    b = launch(p); pg = b.new_page(viewport={"width": 1440, "height": 810}); errs = []
    pg.on("console", lambda m: errs.append(m.text) if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append("PAGE ERROR " + str(e)))
    pg.goto(deck.as_uri()); pg.wait_for_timeout(1500)
    builds = pg.evaluate("Deck.SLIDES.map(s => s.builds || 1)"); total = sum(builds); last = [len(builds) - 1, builds[-1] - 1]
    for i in range(total - 1):
        pg.keyboard.press(" " if i % 2 == 0 else "ArrowRight"); pg.wait_for_timeout(700)
    check("every build reached with space and →", pg.evaluate("Deck.state()") == last, f"{total} builds")
    pg.keyboard.press(" "); pg.wait_for_timeout(150); check("space at the end stays", pg.evaluate("Deck.state()") == last)
    pg.keyboard.press("Home"); pg.wait_for_timeout(200); check("Home goes to the cover", pg.evaluate("Deck.state()") == [0, 0])
    if len(builds) > 1:
        pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200); pg.keyboard.press("ArrowLeft"); pg.wait_for_timeout(200)
        check("← across a slide boundary lands on the last build", pg.evaluate("Deck.state()") == [0, builds[0] - 1])
        pg.mouse.click(900, 400); pg.wait_for_timeout(200); check("a click goes on", pg.evaluate("Deck.state()") != [0, builds[0] - 1])
    check("key hint hidden by default", pg.evaluate("getComputedStyle(document.getElementById('hint')).display") == "none")
    pg.keyboard.press("h"); pg.wait_for_timeout(150); check("H shows the key hint", pg.evaluate("getComputedStyle(document.getElementById('hint')).display") != "none")
    pg.keyboard.press("h")
    for w, h in [(1024, 640), (1920, 1080), (800, 900)]:
        pg.set_viewport_size({"width": w, "height": h}); pg.wait_for_timeout(150)
        r = pg.evaluate("(() => { const b = document.getElementById('slide').getBoundingClientRect(); return [b.width <= innerWidth + 1 && b.height <= innerHeight + 1, document.documentElement.scrollWidth > innerWidth]; })()")
        check(f"slide fits a {w} x {h} window", r[0] and not r[1])
    check("no script errors", not errs, "; ".join(errs)[:200])
    b.close()
sys.exit(1 if fails else 0)
