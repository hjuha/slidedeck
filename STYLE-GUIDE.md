# Slide style guide

A style for talks in mathematics and theoretical computer science: white slides, one main
colour, one figure per slide, very few words. `src/guide-slides.js` shows the same rules
as slides.

The rules can be followed in any tool. Sizes are given for a 1600 × 900 slide. Divide by
16 to get percent of the slide width. The last section says where each rule lives in this
repository, for when you want to change one.

## 1. Principles

1. **One idea per slide, one thought per key press.** A slide answers one question. Each
   build adds one bullet and the part of the figure that belongs to it. Never two
   bullets at once.
2. **Picture first.** Every claim gets a figure that carries the argument. Bullets name
   what the figure shows: with the text covered, the figure of each build still tells its
   bullet. If a slide has no figure, ask whether it needs to exist.
3. **Few words.** At most four bullets. Five only if every bullet fits on one line.
   **No bullet ever takes three lines.** Everything the audience reads is on the slide,
   and nothing else is.
4. **Colour means something.** The main colour is ours, optimal, good. The accent is
   false, lost, worse. Everything else is black or grey.
5. **Nothing extra.** No logo, no talk title, no outline bar, no date on content slides.
   Only a faint slide number.
6. **Exact figures.** Examples are computed, not sketched. Numbers and objects in a
   figure are the real ones.
7. **No slide leans on memory.** What a slide needs in order to be understood is on that
   slide: the object its numbers are computed from, the names it uses. Nobody remembers
   the figure of three slides ago.

## 2. Colour

| Token in `theme.css` | Default | Use |
|---|---|---|
| `--main` | `#008a98` turquoise | Titles, bold highlights of what is ours or good, its lines and bars |
| `--main-dark` | `#005d5d` | Coloured text smaller than 24 px, the word THEOREM |
| `--main-bright` | `#08bdba` | Fills: the bar of the theorem box, moving dot |
| `--main-tint` | `#c5f2ef` | Highlighted cells and bands |
| `--main-wash` | `#e8faf8` | Background of the theorem box, fill of "good" shapes |
| `--accent` | `#c8102e` crimson | False, lost, worse: a refuted claim, a baseline's bad choices, strike-through |
| `--accent-tint`, `--accent-wash` | `#f5d4d9`, `#fbeef0` | Highlights and fills of accent objects |
| `--ink` | `#12151a` | Body text, figure lines, **bold key terms** |
| `--slate` | `#37414d` | Large dark shapes that are neither good nor bad |
| `--ink-2`, `--ink-3` | `#5c626d`, `#9aa0aa` | Captions, secondary parts, footer |
| `--line`, `--wash` | `#d9dce1`, `#eceef1` | Guide lines, neutral bands |

Rules:

- **Key terms are bold black, not coloured.** Colour is for the two meanings above.
- **An object keeps its colour for the whole talk.** If our algorithm is turquoise on
  slide 3, it is turquoise on slide 12.
- **Never colour alone.** Every coloured thing also has a label, a position or a shape
  that tells it apart.
- **The accent is rare.** If more than a third of a slide is in the accent colour,
  something that is not negative has been painted with it.
- **Check before use.** `tools/colors.py` reports contrast and how far apart the colours
  stay under simulated colour blindness. For the defaults: contrast on white 4.1 (main),
  7.7 (dark), 5.9 (accent), and main against accent at distance 21 protan, 15 deutan,
  33 tritan. The accent against the dark main colour or the slate is close for protan
  viewers (7 to 8), so lines use `--main`, and an accent stroke across a dark shape gets
  a white edge.

## 3. Type

Two sans-serif typefaces and the font of LaTeX:

- **Titles:** a very heavy cut. The default is Cooper Hewitt Heavy.
- **Text:** the light cut of a wide, open sans-serif, with its bold for key terms. The
  default is Figtree. A narrow text face looks thin on a slide, even when its bold and
  heavy cuts look fine.
- **Formulas:** Latin Modern Math, the Computer Modern of LaTeX.

| Element | Size | Weight |
|---|---|---|
| Title | 78 px | Heavy (800), main colour, one line |
| Cover title | 118 px | Heavy, three or four short lines |
| Section title | 150 px | Heavy, alone on the slide |
| Body | 40 px, 38 px beside a figure, 34 px on proof slides | Light (300), line height 1.17 |
| Key term | body size | Bold (700), black |
| Good / ours | body size | Bold, main colour |
| False / worse | body size | Bold italic, accent |
| Formula | 1.1 times the text around it | One weight, never bold, never slanted by the text |
| Figure labels | 28 px | Light or bold |
| Captions in figures | 23 px, never smaller | Light, grey |
| Big numbers | 70 px | Heavy |

Mathematics looks as in LaTeX: variables italic, operators and names such as log and OPT
upright, spaces by the rules of TeX. `math()` and `mtext()` do this for bullets and
figures. O-notation is written with a plain italic *O*, not a calligraphic one. Avoid a
symbol if a word does the job. When a symbol defined earlier comes back, say again what
it is, in small print next to the statement.

## 4. Slide anatomy

- 16:9, white. Margins 90 px left and right. Title top at 56 px, body from 178 px.
- **Full-width layout:** bullets at the top over the full width, figure in the lower half.
  For wide figures.
- **Columns layout:** bullets in the left 790 px, figure from x = 900 to 1540. For graphs
  and for proof slides.
- **Cover:** title on the left, authors as "Name (Affiliation)", one emblem figure on the
  right. If the punchline is a refutation, that one word takes the accent colour. Under
  the authors: the venue or source, and the credit "Visuals by …". A long title is set
  smaller rather than in more than four lines.
- **Authors and venue are large when there is room:** authors at 36 px, venue and credit
  at 30 px. A cover with many authors or a long title uses `cover compact`: 29 and 25 px.
- **Share preview:** the build saves a 1200 × 630 picture of the finished cover and puts
  it into the page's Open Graph and Twitter tags. So the cover must work at a quarter of
  its size: big title, big emblem, no caption smaller than the small print (25 px).
- **Section slide** (talks over 20 minutes): the section name at 150 px and nothing else.
- **Footer:** slide number at the left in light grey, and nothing else. A key hint can be
  shown at the right. It is off by default.
- Bullets: small round dot, 36 px indent, 21 px between bullets, no sub-bullets if it can
  be avoided.

## 5. Writing

- **Titles:** a topic in Title Case, at most four words: "Problem Setting",
  "Main Result", "Conclusions". Read in a row, the titles are the outline.
- **Bullets:** telegraphic. Drop articles and "is" where the meaning survives.
  "Best known algorithm runs in cubic time", "Input has n points in the plane".
- **One thought per bullet.** No semicolons. If a bullet needs one, it is two bullets.
  Join with a comma, "so", "and", or a colon.
- **One result per bullet.** Two cases, two answers or two results are two bullets,
  however short they are. A result never rides at the end of another one's line, after a
  comma, a colon or "otherwise", least of all the more important of the two.
- **Never more than two lines.** A bullet that runs into a third line is cut or split.
  The same holds for a theorem statement and for a callout.
- **Label: statement.** "Objective: shortest tour through all points", "Intuition: …",
  "Proof outline:".
- **"We" for own results** when a verb is needed: "We show that …".
- **Questions as questions:** "Faster than quadratic for sparse inputs?"
- No full stop at the end of a bullet. "about" instead of ≈ in text.
- **The author's own words.** In a deck made from existing slides or from a paper, the
  text stays as the author wrote it: wording, spelling, emphasis. Texts added in figures
  follow the same style.
- The last slide is "Conclusions": results, then open questions, each item on its own
  key press. "Thank you!" comes last and alone, as one final key press after the last
  item, in large light italic at the bottom right.

| Instead of | Write |
|---|---|
| The algorithm is simple; it also works well in practice. | Simple algorithm, works well in practice |
| We prove that our algorithm computes a 2-approximation in linear time. | Linear-time **2-approximation** |
| NP-hard. How good are simple algorithms? | NP-hard even on trees, so how good are simple algorithms? |
| Empty table: answer no, otherwise the first entry decides. | Two bullets: "Empty table: answer no" and "Otherwise the first entry decides" |

## 6. Figures

- **One figure per slide, as large as the space allows.** It changes with the builds.
- **Flat line drawings.** Lines 3.5 to 4 px, black. Shapes white with rounded corners.
  No shadows, no gradients, no 3D.
- **Colour only on what the slide is about.** The rest stays black or fades to 20–40 %.
- **A figure shows the idea, not the place where it happens.** If a bullet says what is
  done, the figure shows it being done, and what comes out: the whole input of the case
  (all parts of a query, not one of them), the step, the answer. A mark on the spot where
  something would happen illustrates nothing.
- **What a figure is computed from stands next to it.** A chart, a table or a row of
  numbers is drawn together with the object it comes from, column under column where
  that is possible. A running example is drawn again, small if need be, and not recalled
  from an earlier slide.
- **Labels on the figure,** next to the thing, in the thing's colour. No legends far away.
- **Nothing touches by accident.** A label keeps clear of lines, of vertices, of tables
  and of other labels, by a few pixels at least. After any change of a slide, also one
  that only moves its figure, look at every build of that slide again at full size.
- **Very few words in a figure.** A label is a word or a short phrase, a caption one short
  line. No sentences, and nothing that a bullet already says. Wording and spelling are
  those of the slide text.
- **Arrows end at their target.** The line stops inside the head, so the tip is a clean
  point. No arrowhead in the middle of a line.
- **Labels on lines** get a white backing behind the whole label.
- **Drawing order is fixed, and checked on every figure.** From back to front:
  1. highlight bands and tints,
  2. fills of shapes,
  3. lines and borders,
  4. labels, each with its white backing,
  5. marks that move: frames, dots.

  Things of one kind sit in one layer, so two frames or two labels never end up one
  behind and one in front of the same object. A highlight inside a bordered shape is
  clipped to the shape and lies under its border, so it never covers the border or
  pokes out at a rounded corner. Check at zoom, in every build, because an element
  created late in the code is drawn on top whatever its role.
- **Things stay inside their frame.** Whatever belongs to a box lies fully inside it in
  every build. A moving element starts from a place where it could rest: inside its
  frame, never across a border or outside it.
- Like elements have the same size and spacing.
- **A small vocabulary, reused:** rows of cells for strings and arrays with shared parts
  tinted, graphs with boxed nodes, brackets with a label, bars for sizes, one axis for
  all bounds.
- **At most one callout** per slide, and on few slides of a talk: a speech bubble in the
  main colour with one short sentence that the figure cannot say, its tip at the thing it
  is about. A talk needs none.
- Running examples come back. The same small instance appears on several slides.

## 7. Theorems and proof outlines

- **Theorem box:** pale wash of the main colour, bright bar at the left, the word THEOREM
  small, heavy and spaced in the dark main colour, the statement in light italic. One
  sentence. Small grey print below for symbols that need a reminder.
- **Proof slide:** the theorem box in one line at the top, then "Proof outline:" in bold,
  then three or four bullets, one per step, and a figure that carries the argument.
- **A proof slide opens on its theorem alone.** The steps are greyed out and the figure
  is still empty, so the statement has the room. The first key press brings the first
  step and the figure.
- Several proof slides per theorem are fine. Each repeats the theorem line and has its
  own title.
- Intuition before proof: first slides that show why the statement should hold, then the
  proof outline.

## 8. Builds and motion

- **Bullets still to come are greyed out.** The audience sees where the slide is going,
  and the bullet being talked about stands out. One key press brings one bullet to full
  strength, together with its part of the figure.
- **One bullet per key press, always.** No two bullets appear together, the first two
  included. A slide may open with all its bullets greyed out when something else comes
  first, as a proof slide opens on its theorem.
- **A step may take a key press of its own.** When a bullet needs two pictures, the
  situation and then what is done about it, the second picture gets a key press without
  a new bullet. Bullets still come one at a time.
- **What would give the point away stays invisible** until its key press: mark that
  bullet with `data-hidden`. Callouts and "Thank you!" are always invisible until then.
  A deck can also keep all coming text invisible and let it fade in, with
  `Deck.start({ upcoming: 'hidden' })`, and a single slide with the class `fade`.
- Motion only shows a change of state: rows sliding into place, a dot walking a path, a
  line being struck out. Under one second per step, no decoration.
- **A walk is one smooth run.** A dot that travels over several arrows of a graph never
  jumps: it runs along an arrow, through the centre of the vertex, and on along the next
  arrow, at one speed.
- Every build is a complete, static picture. Going back works, and nothing is lost when
  animations are off.
- A motion also starts in a valid picture. Its starting position is checked like any
  other state.
- Text fades in. It never flies.
- The talk ends with one extra key press that adds nothing but "Thank you!".

## 9. Structure of a talk

1. Cover. Title, authors, one emblem.
2. The problem on one small example.
3. The object of study on the same example.
4. What was known and what is new, on one axis or in one picture.
5. For each result: one to three slides of intuition, then proof-outline slides.
6. Conclusions with open questions, then "Thank you!" as the last key press.

About ten slides tell the story of a paper. Proof outlines add one to three slides per
theorem.

**Every step gets its how.** When a bullet says that something is tested, computed, stored
or found, the deck shows how, on the running example: on that slide or on the next one. A
step that does not fit gets a slide of its own. It is never left out for lack of room, and
an overview slide still shows each of its points in small.

**A talk or a study deck.** A deck made to present a result to others may leave routine
parts to the speaker and stays near ten slides. A deck made to understand a paper has no
speaker: it follows the whole argument, every step with its how, and is as long as that
takes. The rules for a single slide are the same for both. Know which of the two is wanted
before planning the slides.

**A study deck opens with an outline of the approach.** Right after the problem, the
results and what was known, a few slides give the whole method from above, one part per
slide: what the part does, what it costs or gives, and how it hands over to the next part,
each on a small picture of the running example. Only then come the tools and the details,
so that every lemma arrives with its purpose known. A paper often starts with its tools;
its order of sections is not the order of a study deck.

## 10. Checklist

`tools/lint.py` checks the items marked ✓ by itself.

- ✓ Every title at most four words? And is it a topic in Title Case?
- ✓ At most four bullets (five one-liners), none with a semicolon?
- ✓ Every bullet on a key press of its own?
- ✓ No bullet, theorem statement or callout over two lines?
- ✓ Smallest text at least 23 px on a 1600-wide slide?
- ✓ Anything touching the footer or the slide edge?
- ✓ Does anything leave the box it belongs to, also where a motion starts?
- ✓ Labels of a figure clear of lines, vertices, rows of cells and other labels?
- Does every slide have a figure, and does the figure show real data?
- Text covered: does the figure of every build still tell its bullet, on a whole example
  and with what comes out?
- For every "tested", "computed", "stored" or "found": is the how shown, on that slide or
  the next?
- Study deck: does an outline of the approach, a few slides with one part of the method
  each, come right after the results and before the first tool?
- Is everything a chart or a table is computed from on the same slide?
- One result per bullet: no second case or answer after a comma, a colon or "otherwise"?
- Read with the greyed-out bullets in view: does one of them give a point away too early?
- Texts in figures a few words each, in the wording of the slides?
- Formulas set with `math()` or `mtext()`, O-notation with a plain *O*?
- Anything coloured that is neither ours/good nor false/worse?
- Is every coloured object also labelled?
- Drawing order checked at zoom on every figure and every build: nothing covers a
  border, like things lie in the same layer?
- Zoomed in on arrow tips, labels on lines, equal sizes?
- After the last change: every build of the changed slides seen again at full size?
- Cover readable as a small preview picture, with authors, venue and "Visuals by …" as
  large as the space allows?
- Does "Thank you!" come alone, after the last item?
- Share preview rebuilt, and its address absolute if the deck is public?
- Clicked through once with animations on, forwards and backwards?

## 11. Where the ideas come from

Ideas, not looks, were taken from talks and advice that people in the field rate highly.
The combination, the palette values, the typeface and the figure vocabulary are this
style's own.

- **Jukka Suomela's talks:** text on the slide in a few bullets, a heavy coloured title,
  one main colour and one accent, key terms in bold black, figures that grow step by
  step, section slides with nothing but a title.
- **Classic Beamer talks:** Title Case topics, theorem boxes, "Proof outline:",
  telegraphic bullets, "Thank you!", formulas in Computer Modern.
- **Jonathan Shewchuk, "Giving an Academic Talk":** fewer words and more pictures,
  remind the audience what symbols mean, no logos or talk title on every slide, titles
  matter because people look at them when they tune back in.
- **Kayvon Fatahalian, "Tips for Giving Clear Talks":** every sentence matters, one
  point per slide, explain every figure and say what a highlight colour means.
- **Metropolis Beamer theme:** dark text, one accent, a lot of white.
- **Okabe and Ito, Paul Tol:** colour pairs are checked under simulated colour
  blindness, and no meaning rests on colour alone.
- **3Blue1Brown:** an object keeps its colour, motion only for change.

## 12. Changing the rules

The guide, the code and the lint say the same thing in three places. To change a rule,
change all three, then rebuild the guide deck (`python3 tools/build.py src/guide.html`).

| Rule | In this guide | In the code | Checked by |
|---|---|---|---|
| Colours and their meaning | section 2 | `src/theme.css` | `tools/colors.py` |
| Typefaces | section 3 | `tools/fonts.py`, `src/fonts.css`, `--font` in `src/theme.css` | `tools/lint.py` (a wider face makes bullets longer), by eye |
| Mathematics | section 3 | `math()`, `mtext()` in `src/draw.js`, `--math-scale` in `src/theme.css`, family `DeckMath` in `tools/fonts.py` | by eye |
| Title and body sizes | section 3 | `--title`, `--body…` in `src/theme.css` | by eye |
| Authors and venue on the cover | section 4 | `--authors`, `--cover-small` in `src/theme.css`, `.cover.compact` in `src/deck.css` | by eye |
| Words in figures, callouts | section 6 | nothing enforces it while drawing | by eye |
| A build shows what its bullet says, a step may take a key press of its own | sections 1, 6, 8 | `builds` may be larger than the number of bullets, `fig` returns the state of every build | by eye, with the text covered |
| What a figure is computed from stands next to it | sections 1, 6 | — | by eye |
| Labels keep clear of lines, vertices, tables and other labels | section 6 | — | `labelGap` in `tools/lint.py`, by eye at full size |
| One result per bullet | section 5 | — | by eye |
| Every step gets its how, talk or study deck | section 9 | — | by eye |
| A study deck opens with an outline of the approach | section 9 | — | by eye |
| Smallest text | sections 3, 10 | classes `.small`, `.lab` in `src/deck.css` | `minText` in `tools/lint.py` |
| Bullets per slide, lines per bullet | sections 1, 5 | nothing enforces it while writing | `bullets`, `lines` in `tools/lint.py` |
| One bullet per key press, proof slides open on the theorem | sections 1, 7, 8 | `data-b` on every bullet, `afterTheorem` in `src/draw.js` | `perKeyPress` in `tools/lint.py` |
| A walk over several arrows is one smooth run | section 8 | `walker` in `src/draw.js` | `tools/play.py`, by eye |
| Words per title, semicolons | section 5 | — | `titleWords`, `semicolons` in `tools/lint.py` |
| Margins, layouts, theorem box, footer | sections 4, 7 | `src/deck.css` | `tools/lint.py` (footer, slide edge) |
| Key hint | section 4 | `Deck.start({ hint })` in `src/deck.html` | — |
| Bullets still to come: greyed out or invisible | section 8 | `Deck.start({ upcoming })` in `src/deck.html`, `--upcoming` in `src/theme.css`, the rule under `[data-b]` in `src/deck.css` | by eye |
| Drawing order, arrow tips | section 6 | `ribbon`, `edge`, `halo` in `src/draw.js` | `tools/zoom.py`, by eye |
| Things stay in their frame | section 6 | mark the group with `data-box` | `tools/lint.py` |
| Share preview | section 4 | `tools/build.py` | by eye |

The same colours in Beamer, if a talk has to be made there:

```latex
\definecolor{sgMain}{HTML}{008A98}    \definecolor{sgMainDark}{HTML}{005D5D}
\definecolor{sgBright}{HTML}{08BDBA}  \definecolor{sgWash}{HTML}{E8FAF8}
\definecolor{sgAccent}{HTML}{C8102E}  \definecolor{sgInk}{HTML}{12151A}
\setbeamercolor{normal text}{fg=sgInk,bg=white}
\setbeamercolor{frametitle}{fg=sgMain,bg=white}
\setbeamercolor{structure}{fg=sgInk}                 % bullets black
\setbeamercolor{alerted text}{fg=sgAccent}           % \alert{} = false or worse
\setbeamercolor{block title}{fg=sgMainDark,bg=sgWash}
\setbeamercolor{block body}{fg=sgInk,bg=sgWash}
\setbeamertemplate{navigation symbols}{}
```
