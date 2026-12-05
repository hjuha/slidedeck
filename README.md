# slidedeck

Slide decks for mathematics and theoretical computer science talks, written as a few lines
of JavaScript and built into one self-contained HTML file. White slides, one main colour,
one figure per slide, very few words, formulas that look as in LaTeX. The rules are in
[STYLE-GUIDE.md](STYLE-GUIDE.md), and a lint tool checks a deck against them.

![Cover of the style guide deck](docs/preview.png)

## Quick start

```bash
python3 tools/build.py    # src/deck.html + src/slides.js -> dist/deck.html, dist/deck-preview.png
python3 tools/lint.py     # check the deck against the style guide
```

Open `dist/deck.html` in a browser. Space or → goes on, ← goes back, F is full screen,
H shows the key hint.

**Requirements:** Python 3.9 or newer, and [Playwright](https://playwright.dev/python/)
with Chromium for the preview picture and the checks:

```bash
pip install playwright && playwright install chromium
```

With [uv](https://docs.astral.sh/uv/) installed, the tools fetch Playwright themselves and
only the browser is needed: `uv run --with playwright playwright install chromium`.
`tools/build.py --no-preview` and `tools/colors.py` need neither.

## Writing slides

Edit `src/slides.js`. The starter has one slide of each kind. A slide is one call:

```js
Deck.slide({
  title: 'Main Result', cls: 'cols', builds: 2,
  body: `<ul><li data-b="0"><b>What was known:</b> the best earlier bound</li>
             <li data-b="1"><span class="good">Our result:</span> the new bound</li></ul>`,
  fig(ctx) {                                  // draw once into ctx.g, 1600 × 900 units
    const row = ribbon(ctx.g, 'EXAMPLE'); move(row.g, 930, 300);
    return b => row.mark(2, 5, b >= 1);       // put the figure into the state of build b
  },
});
```

| | |
|---|---|
| `cls` | `''` full width, `'cols'` text left and figure right, `'cols proof'`, `'cover'`, `'section'` |
| `builds` | number of key presses of the slide. It may be larger than the number of bullets: a key press may change only the figure |
| `data-b="k"` | the element is greyed out until key press *k* of the slide, then shown in full. Every bullet gets a *k* of its own |
| `data-hidden` | with `data-b`: invisible instead of greyed out until its key press |
| Text | `<b>` key term, `<span class="good">` ours or good, `<em>` false or worse |
| Formulas | `${math('O(n^2 log n)')}` in text, `mtext(g, x, y, 'p_i ≤ 2^{k+1}')` in a figure |
| Helpers in `src/draw.js` | `ribbon`, `stair`, `node`, `edge`, `paint`, `walker`, `bracket`, `bar`, `txt`, `math`, `mtext`, `halo`, `thm`, `PO`, `afterTheorem` |

Formulas are typed with Unicode symbols or TeX names (`\\Delta`, `\\le`, with the backslash
doubled as in any JavaScript string) and set in the
font of LaTeX with TeX's spacing. Letters are italic variables, `log` and `max` upright,
`"text in quotes"` stays in the typeface of the slides. The comment above `math` in
`src/draw.js` has the details. The font holds only the symbols listed in `MATH` in
`tools/fonts.py`, among them ≺ ≻ ◁ ⟨ ⟩ ℝ 𝔼: when a formula needs another one, add its code
point there and run `python3 tools/fonts.py`.

For a longer example, see `src/guide-slides.js`: the style guide as a deck
(`python3 tools/build.py src/guide.html`).

## Checking

| Tool | What it does |
|---|---|
| `tools/lint.py` | Bullets over two lines, two bullets at one key press, semicolons, long titles, small text, labels of a figure that overlap or nearly touch a line, a vertex, a row of cells or another label, things on the footer, outside the slide or outside their box, also while animations run |
| `tools/play.py` | Clicks through every build with animations on and reports script errors |
| `tools/shots.py` | A screenshot of every build into `shots/` |
| `tools/zoom.py` | A close-up of a region, for drawing order, arrow tips and labels |
| `tools/colors.py` | Contrast of the palette and how it holds up under colour blindness |

All take the built file as an optional argument, `dist/deck.html` by default.

The lint does not sleep for fixed times: after each key press it waits until the page is
quiet, and it watches a build for as long as something on it moves. A deck of 90 key
presses takes under a minute. Slide numbers after the file check only those slides, for
quick runs while nothing but these slides changes:

```bash
python3 tools/lint.py dist/deck.html 8 10-12
```

Run it without numbers before a deck goes out.

## Sharing

Put `dist/deck.html` and `dist/deck-preview.png` into the same folder on any static host.
The picture is the cover after its animations have run, and the page names it in its Open
Graph and Twitter tags. Sharing sites want absolute addresses, so build with the public
address of the folder, under the file name the deck will have there:

```bash
python3 tools/build.py -o dist/index.html --base-url https://example.org/my-talk/
```

The tags then name `https://example.org/my-talk/` and `…/index-preview.png`. If you rename
the files after building, the tags point to addresses that do not exist and link previews
fail.

## Making it yours

| To change | Edit | Then run |
|---|---|---|
| Title and description for link previews | `src/deck.html` | `tools/build.py` |
| Colours | `src/theme.css` | `tools/colors.py` |
| Typefaces of titles, text and formulas | font files in `fonts/`, table in `tools/fonts.py` | `tools/fonts.py`, `tools/lint.py` |
| Size of formulas against the text | `--math-scale` in `src/theme.css` | |
| Title and body sizes, authors and venue on the cover | `src/theme.css` | `tools/lint.py` |
| Layout, theorem box, footer | `src/deck.css` | `tools/lint.py` |
| Key hint shown by default | `Deck.start({ hint: true })` in `src/deck.html` | |
| Bullets still to come: invisible instead of greyed out | `Deck.start({ upcoming: 'hidden' })` in `src/deck.html`, or `cls: 'fade'` for one slide | |
| How grey the bullets still to come are | `--upcoming` in `src/theme.css` | |
| Limits: lines per bullet, bullets, bullets per key press, title words, smallest text, clear space around labels, semicolons | `LIMITS` in `tools/lint.py` | |

To change a rule itself, change it in three places so they keep agreeing: the text of
[STYLE-GUIDE.md](STYLE-GUIDE.md), the value that implements it, and the limit that checks
it. The last section of the style guide lists where each rule lives.

## Files

```
src/deck.html, slides.js      your deck: page shell and slides
src/theme.css                 colours, typeface, main sizes
src/deck.css, deck.js         layout and player
src/draw.js                   drawing helpers
src/fonts.css                 embedded fonts, written by tools/fonts.py
src/guide.html, guide-*.*     the style guide as a deck
tools/                        build, checks, colours, fonts
fonts/                        licence of the embedded fonts, and your own font files
decks/                        decks of single talks, one folder each, ignored by git
```

## Licence

Code and text are under [MIT No Attribution](LICENSE): use them for your talks without
having to carry a notice in every deck.

The fonts embedded in `src/fonts.css` are not covered by that licence. They are renamed
subsets of Figtree and Cooper Hewitt, under the SIL Open Font License 1.1, and of Latin
Modern Math, under the GUST Font License. Their notices travel inside `fonts.css` into
every built deck, see [fonts/](fonts/README.md).
