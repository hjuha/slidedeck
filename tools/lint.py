"""Check a built deck against the style guide.

    python3 tools/lint.py [dist/deck.html] [slide numbers or ranges, such as 8 10-12]

Reports bullets, theorem statements and callouts over two lines, too many bullets, bullets that appear
together at one key press, semicolons, long titles, small text, anything outside the slide or on the footer,
labels wider than their node, labels of a figure that overlap or nearly touch another label, a vertex, a row
of cells or a line, and anything that leaves a box marked data-box.

The geometric checks run twice. First on the finished picture of every build, with animations switched off.
Then with animations on: right after the key press, because a moving element can start where it should never
be, and from then on for as long as something on the slide moves.

Nothing here sleeps for a fixed time. A small probe, put into the page before it loads, counts pending timers
and frame callbacks and looks at the running animations. The finished picture is taken as soon as the page
has been quiet for two frames. A build is watched while a timer, a frame callback or an animation that can
move something is pending (a fade moves nothing), and until it has been at rest for two looks. SETTLE and
WATCH below are the upper limits for both.

With slide numbers after the file only those slides are checked. That is for quick runs while nothing but
these slides changes. Before a deck is handed over, run the tool without numbers.

Exit status 1 if there are problems. Change LIMITS when you change the rules in STYLE-GUIDE.md.
"""
import json, pathlib, re, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from _pw import need, launch
need("playwright")
from playwright.sync_api import sync_playwright

LIMITS = {
    "lines": 2,          # lines per bullet, theorem statement or callout
    "bullets": 5,        # bullets per slide (the guide says four, five if all are one-liners)
    "perKeyPress": 1,    # bullets that may appear at the same key press
    "titleWords": 4,     # words in a slide title (the cover is exempt)
    "minText": 23,       # smallest text in a figure, in px on the 1600-wide slide
    "labelGap": 3,       # least clear space, in px, between a label of a figure and a line, a vertex or a row of cells
    "semicolons": False,  # semicolons allowed in slide text?
}

SETTLE = 700    # ms: longest wait for the finished picture of a build (animations are off in that pass)
WATCH = 6000    # ms: longest time a build is watched while something on it moves
FIRST = 40      # ms after the key press: the first look, at where a motion starts
STEP = 90       # ms between two looks at a build that moves

# Put into the page before its own scripts run. It only counts: timers and frame callbacks that are still to come,
# and the animations that run. A transition of opacity or of a colour is a fade and moves nothing, unless the page
# listens to the end of a transition or of an animation, in which case a fade may start a motion and counts as one.
PROBE = r"""
(() => {
  const st = window.setTimeout, ct = window.clearTimeout, si = window.setInterval, ci = window.clearInterval, raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame;
  const timers = new Set(), loops = new Set(), frames = new Set(); let chained = false;
  window.setTimeout = (f, ms, ...a) => { const id = st(() => { timers.delete(id); if (typeof f === 'function') f(...a); else (0, eval)(String(f)); }, ms); timers.add(id); return id; };
  window.setInterval = (f, ms, ...a) => { const id = si(f, ms, ...a); loops.add(id); return id; };
  window.clearTimeout = window.clearInterval = id => { timers.delete(id); loops.delete(id); ct(id); };      // the two share their numbers
  window.requestAnimationFrame = f => { const id = raf(t => { frames.delete(id); f(t); }); frames.add(id); return id; };
  window.cancelAnimationFrame = id => { frames.delete(id); caf(id); };
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, ...rest) { if (/^(transition|animation)/.test(type)) chained = true; return add.call(this, type, ...rest); };
  const fin = Object.getOwnPropertyDescriptor(Animation.prototype, 'finished');
  if (fin && fin.get) Object.defineProperty(Animation.prototype, 'finished', { configurable: true, get() { chained = true; return fin.get.call(this); } });
  const FADES = new Set(['opacity', 'fill', 'stroke', 'color', 'background-color', 'border-color', 'fill-opacity', 'stroke-opacity', 'filter']);
  const busy = () => {
    const run = document.getAnimations().filter(a => a.playState === 'running' || a.pending);      // asking for them also brings the styles up to date
    return { waits: timers.size + loops.size + frames.size, runs: run.length, moves: run.filter(a => chained || !FADES.has(a.transitionProperty)).length };
  };
  // resolves once the page has been quiet for two frames in a row (true), or after max ms (false)
  const settle = max => new Promise(done => {
    const t0 = performance.now(); let calm = 0;
    const look = () => { const b = busy(); calm = b.waits + b.runs ? 0 : calm + 1; if (calm >= 2 || performance.now() - t0 > max) done(calm >= 2); else raf(look); };
    raf(() => raf(look));                                 // the unwrapped call: the probe does not count itself
  });
  window.__lint = { busy, settle };
})()
"""

JS = r"""
([moving, L]) => {
  const out = [], S = document.getElementById('slide').getBoundingClientRect(), k = S.width / 1600;
  const box = e => { const r = e.getBoundingClientRect(); return { x: (r.left - S.left) / k, y: (r.top - S.top) / k, w: r.width / k, h: r.height / k }; };
  const vis = e => { for (let x = e; x && x.id !== 'slide'; x = x.parentElement) { const c = getComputedStyle(x); if (c.opacity === '0' || c.display === 'none' || x.classList.contains('off')) return false; } return true; };
  const short = (t, n) => [...t.trim()].slice(0, n).join('');           // by whole characters: the letters of formulas are pairs of code units
  const what = e => (e.tagName + ' ' + (e.getAttribute('class') || '') + ' ' + short(e.textContent || '', 30)).trim();
  document.querySelectorAll('#fig [data-box]').forEach(g => {                 // whatever is in a box stays in it
    const frame = g.querySelector('rect'); if (!frame || !vis(g)) return; const F = box(frame), slack = 3;
    g.querySelectorAll('rect, circle, path, line, text').forEach(e => {
      if (e === frame || !vis(e) || e.closest('clipPath')) return; const b = box(e); if (!b.w && !b.h) return;
      if (b.x < F.x - slack || b.y < F.y - slack || b.x + b.w > F.x + F.w + slack || b.y + b.h > F.y + F.h + slack) out.push('leaves its box: ' + what(e));
    });
  });
  document.querySelectorAll('#fig .node').forEach(n => {                      // a label fits into its node
    const r = n.querySelector('rect'), t = n.querySelector('text'); if (!r || !t || !t.textContent || !vis(n)) return;
    const R = box(r), T = box(t); if (T.x < R.x || T.x + T.w > R.x + R.w) out.push('label wider than its node: ' + short(t.textContent, 30));
  });
  document.querySelectorAll('#fig text, #fig rect, #fig circle, #fig path, #fig line').forEach(e => {
    if (!vis(e) || e.closest('clipPath')) return; const b = box(e); if (!b.w && !b.h) return;
    if (b.x < -1 || b.y < -1 || b.x + b.w > 1601 || b.y + b.h > 901) out.push('outside the slide: ' + what(e));
  });
  if (moving) return [...new Set(out)];
  document.querySelectorAll('#body li, #body .thm > span, .callout').forEach(e => {
    if (!vis(e)) return;
    const cs = getComputedStyle(e), lh = parseFloat(cs.lineHeight), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const lines = Math.round((e.getBoundingClientRect().height / k - pad) / lh);
    if (lines > L.lines) out.push(lines + ' lines: ' + short(e.textContent, 70));
  });
  const n = [...document.querySelectorAll('#body li')].filter(vis).length; if (n > L.bullets) out.push(n + ' bullets');
  const press = {}; document.querySelectorAll('#body li').forEach(e => { const k = e.dataset.b || '0'; press[k] = (press[k] || 0) + 1; });      // a bullet without data-b is there from the start
  for (const k in press) if (press[k] > L.perKeyPress) out.push(press[k] + ' bullets appear together at key press ' + (+k + 1));
  const text = document.getElementById('body').textContent + ' ' + document.getElementById('extra').textContent;
  if (!L.semicolons && text.includes(';')) { const cs = [...text], k = cs.indexOf(';'); out.push('semicolon: ' + cs.slice(Math.max(0, k - 40), k + 10).join('').trim()); }      // whole characters, as in short()
  const title = document.getElementById('title').innerText.replace(/\s+/g, ' ').trim();
  if (!document.getElementById('slide').classList.contains('cover') && title.split(' ').length > L.titleWords) out.push('title over ' + L.titleWords + ' words: ' + title);
  // Labels of the figure that collide or nearly touch: another label, a vertex or a row of cells they are not part of, a line.
  // The box of a label is cut down to about where its ink is. A label with a white backing may lie on a line.
  const ink = e => { const b = box(e); return { x: b.x + 2, y: b.y + b.h * 0.12, w: Math.max(0, b.w - 4), h: b.h * 0.78 }; };
  const near = (a, b, gap) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > -gap && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > -gap;
  const say = e => short(e.textContent, 24), GAP = L.labelGap;
  const labels = [...document.querySelectorAll('#fig text')].filter(e => vis(e) && !e.classList.contains('halo-bg') && e.textContent.trim())
    .map(e => ({ e, r: ink(e), backed: e.classList.contains('elab') || !!(e.previousElementSibling && e.previousElementSibling.classList.contains('halo-bg')) }));
  labels.forEach((a, i) => labels.slice(i + 1).forEach(b => { if (near(a.r, b.r, 1)) out.push('labels overlap: ' + say(a.e) + ' | ' + say(b.e)); }));
  document.querySelectorAll('#fig .node rect, #fig rect.ribbon:not(.over)').forEach(sh => {
    if (!vis(sh)) return; const B = box(sh), round = sh.closest('.node') && Math.abs(B.w - B.h) < 2 && parseFloat(sh.getAttribute('rx')) >= B.w / 2 - 1;
    labels.forEach(a => {
      if (sh.parentNode.contains(a.e) || !near(a.r, B, GAP)) return;
      if (round) { const cx = B.x + B.w / 2, cy = B.y + B.h / 2, dx = Math.max(a.r.x - cx, 0, cx - a.r.x - a.r.w), dy = Math.max(a.r.y - cy, 0, cy - a.r.y - a.r.h); if (Math.hypot(dx, dy) > B.w / 2 + GAP) return; }
      out.push('label touches a ' + (sh.closest('.node') ? 'vertex' : 'row of cells') + ': ' + say(a.e));
    });
  });
  document.querySelectorAll('#fig path.edge, #fig line.cut, #fig path.axis, #fig path.bracket, #fig path.stairline').forEach(ln => {
    if (!vis(ln) || !ln.getTotalLength) return; const m = ln.getScreenCTM(), len = ln.getTotalLength(), hit = new Set();
    for (let d = 0; d <= len; d += 3) {
      const q = ln.getPointAtLength(d), x = (m.a * q.x + m.c * q.y + m.e - S.left) / k, y = (m.b * q.x + m.d * q.y + m.f - S.top) / k;
      labels.forEach(a => { if (!a.backed && !ln.parentNode.contains(a.e) && x > a.r.x - GAP && x < a.r.x + a.r.w + GAP && y > a.r.y - GAP && y < a.r.y + a.r.h + GAP) hit.add(a.e); });
    }
    hit.forEach(e => out.push('label touches a line: ' + say(e)));
  });
  const hint = box(document.getElementById('hint')), count = box(document.getElementById('count'));
  const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  document.querySelectorAll('#fig text, #fig rect, #fig circle, #fig path, #fig line, #body li, .thm, .callout, .thanks').forEach(e => {
    if (!vis(e) || e.closest('clipPath')) return;
    const b = box(e); if (!b.w && !b.h) return;
    if (hits(b, hint) || hits(b, count)) out.push('on the footer: ' + what(e));
    if (e.tagName === 'text' && !e.classList.contains('halo-bg')) { const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < L.minText - 0.5) out.push('text under ' + L.minText + ' px (' + fs + '): ' + what(e)); }
  });
  return [...new Set(out)];
}"""

STILL = "async ([si, bi, max, L]) => { Deck.go(si, bi); await __lint.settle(max); return (" + JS + ")([false, L]); }"      # one build, finished
LOOK = "L => [(" + JS + ")([true, L]), __lint.busy()]"                                                                            # one look at a build in motion

args = sys.argv[1:]; numbers = [a for a in args if re.fullmatch(r"\d+(-\d+)?", a)]; files = [a for a in args if a not in numbers]
deck = pathlib.Path(files[0] if files else pathlib.Path(__file__).resolve().parent.parent / "dist" / "deck.html").resolve()
only = {n for a in numbers for n in range(int(a.split("-")[0]), int(a.split("-")[-1]) + 1)}
bad, restless, t0 = 0, 0, time.time()
with sync_playwright() as p:
    b = launch(p)
    pg = b.new_page(viewport={"width": 1600, "height": 900}, reduced_motion="reduce"); pg.add_init_script(PROBE)
    pg.goto(deck.as_uri() + "?hint=1"); pg.wait_for_timeout(500)          # key hint on: the fuller footer is the stricter test
    pg.evaluate("document.fonts.ready.then(() => 0)")
    builds = pg.evaluate("Deck.SLIDES.map(s => s.builds || 1)")
    todo = [si for si in range(len(builds)) if not only or si + 1 in only]
    for si in todo:                                                        # the finished picture of every build
        seen = set()
        for bi in range(builds[si]):
            for msg in pg.evaluate(STILL, [si, bi, SETTLE, LIMITS]):
                if msg not in seen: seen.add(msg); bad += 1; print(f"slide {si + 1} build {bi + 1}: {msg}")
    mv = b.new_page(viewport={"width": 1600, "height": 900}); mv.add_init_script(PROBE)       # animations on
    mv.goto(deck.as_uri()); mv.wait_for_timeout(500); mv.evaluate("document.fonts.ready.then(() => 0)")
    for si in todo:
        seen = set()
        for bi in range(builds[si]):
            mv.evaluate(f"Deck.go({si},{bi})"); mv.wait_for_timeout(FIRST)
            start, first, rest = time.time(), True, 0
            while True:                                                    # look until nothing moves any more
                found, busy = mv.evaluate(LOOK, LIMITS)
                for msg in found:
                    if msg not in seen: seen.add(msg); bad += 1; print(f"slide {si + 1} build {bi + 1}, while moving: {msg}")
                moving = busy["waits"] + busy["moves"] > 0
                if not moving and (first or rest): break                   # nothing moved in the first place, or at rest twice in a row
                first, rest = False, 0 if moving else rest + 1
                if (time.time() - start) * 1000 > WATCH: restless += 1; break
                mv.wait_for_timeout(STEP)
    b.close()
what = f"{len(builds)} slides" if not only else "slides " + " ".join(numbers) + f" of {len(builds)}"
if restless: print(f"note: {restless} builds were still moving after {WATCH / 1000:.0f} s and were not watched to their end")
print(deck.name + ":", what + ",", sum(builds[si] for si in todo), "builds,", "no problems" if not bad else f"{bad} problems", f"({time.time() - t0:.0f} s)")
sys.exit(1 if bad else 0)
