# Instructions for LLMs

This repository is a toolkit for slide decks. [README.md](README.md) says how a deck is
written, built and checked. [STYLE-GUIDE.md](STYLE-GUIDE.md) has the rules every deck
follows.

## A new presentation

- **Its own folder under `decks/`.** Whenever you make a slide deck for a new presentation,
  create it in a new folder inside `decks/`, named after the talk, for example
  `decks/my-talk/`. All files of that deck go there. `src/` stays what it is: the toolkit,
  the starter deck and the style guide deck.
- **Start from the starter.** Copy `src/deck.html` and `src/slides.js` into the folder. In
  the copied page, point the toolkit files to `../../src/`: `fonts.css`, `theme.css`,
  `deck.css`, `draw.js` and `deck.js`. Styles and helpers of the talk itself are new files
  in its folder, linked from the page.
- **Build into the folder.** Name the output, because the default `dist/deck.html` is
  shared by all decks. Give the built file to the checks as well.

  ```bash
  python3 tools/build.py decks/my-talk/deck.html -o decks/my-talk/dist/index.html
  python3 tools/lint.py decks/my-talk/dist/index.html
  ```
- **Ignored by git, and never named.** `.gitignore` ignores `decks/` as a whole with the
  one line `/decks/`. Do not add a line for a single talk, and do not write the name of a
  talk or of its folder into any committed file (`.gitignore`, this file, the README, the
  style guide, comments in `src/` and `tools/`): the names of the talks stay private. A
  talk is never committed to this repository.
- **Source PDFs.** PDFs in the repository root, such as the paper or the old slides a deck
  is made from, are ignored by the line `/*.pdf`, and whatever lies under `decks/` is
  ignored with it. PDFs in other folders are not.

## Changes to the template

The template is everything outside `decks/`: `src/`, `tools/`, `fonts/` and the documents.
Whenever you change it, and whenever the user asks for a change in how decks look, are
written or are built, bring every place that states the old rule up to date in the same
change:

- **[STYLE-GUIDE.md](STYLE-GUIDE.md):** the rule itself, the checklist in section 10 and
  the table in section 12 that says where each rule lives.
- **[README.md](README.md):** commands, the tables of helpers and of things to customise,
  the list of files, the licence paragraph.
- **The guide deck** `src/guide-slides.js` and the starter `src/slides.js`, which must
  follow the rules they show. Rebuild both and run `tools/lint.py` and `tools/play.py`.
- **The value that implements the rule** (`src/theme.css`, `src/deck.css`, `src/draw.js`)
  and the limit that checks it (`LIMITS` in `tools/lint.py`).
- **Fonts:** `tools/fonts.py`, `fonts/LICENSE.txt` and `fonts/README.md`, then
  `python3 tools/fonts.py`.
- **`docs/preview.png`:** the cover of the guide deck, copied from
  `dist/style-guide-preview.png` after a build.
- **This file,** if the change is about how to work in the repository.

A request such as "make the authors larger" or "use this wording on the cover" is a change
of the rules, not only of the deck at hand: change the template and the documents too,
and say so in the hand-over.

## What the deck is for

Find out before planning, from the request or by asking, which of the two it is:

- **A talk:** the user presents a result to others. A speaker fills the gaps, so routine
  parts can stay short and about ten slides tell the story.
- **A study deck:** the user wants to understand a paper themselves. Nobody speaks over
  it. Follow the whole argument, show every step with its how, and let the deck be as long
  as that takes.
- **A study deck opens with an outline of the approach.** Right after the problem and the
  results, give a few slides with one part of the method each: what it does, what it costs
  or gives, how it leads to the next part, each in small on the running example. Then come
  the tools and the details. Do not copy the paper's order of sections when the paper
  starts with its tools: a reader who meets lemmas before the plan cannot tell what they
  are for.

The rules for a single slide are the same for both.

## Figures and builds

These rules come from remarks of the user on decks made here. Each one names a mistake
that was made.

- **Plan the pictures before the bullets.** For every key press write one line: what
  changes in the figure, and what somebody learns from the figure alone. Then write the
  bullet that names it. If the line only says that something is marked, highlighted or
  labelled, the build is not designed yet.
- **Show a case on a whole instance, through to what comes out.** A query, an input or a
  case appears complete, with all of its parts. Then comes the step the method takes,
  then the answer. Give the step a key press of its own, without a new bullet, when it
  needs its own picture.
- **Every step gets its how.** Whenever a bullet says that something is tested, computed,
  stored or found, show how on the running example, on that slide or the next one. If it
  does not fit, make a slide for it. Never drop a step of the main argument to save room,
  and never leave on a slide a line such as "left to test: …" that no slide answers.
- **No slide leans on another.** An overview slide shows each of its points in small. A
  slide whose chart or table is computed from a graph or a list draws that graph or list
  too, aligned with it where possible. Do not count on anybody remembering an earlier
  figure, and do not push an illustration to a later slide.
- **One result per bullet.** Two cases or two answers never share a line, and the more
  important one never comes second after a comma, a colon or "otherwise". Split the
  bullet. If that gives too many bullets, split the slide.
- **Check the meaning, then the form, then look.** First go through the screenshots
  build by build with the text covered: does the figure say the bullet? Then run
  `tools/lint.py`, which also reports labels that overlap or nearly touch a line, a
  vertex, a row of cells or another label. Then look at every build at full size, not as
  a thumbnail on a contact sheet. Repeat the look for a slide after every change to it,
  also when the change only moved its figure.
- **Linting some slides only.** `python3 tools/lint.py <built file> 8 10-12` checks only
  the named slides and takes a few seconds. Use it while working, and only when you are
  certain that nothing but those slides changed: no change to a helper, a style or a data
  file that other slides share, none to the toolkit, and no slide added or removed before
  them. If in doubt, lint the whole deck. Before every hand-over, always lint the whole
  deck.

## Remarks of the user become rules

- **Every complaint is a missing rule.** When the user criticises a slide, do three
  things in the same turn, without being asked: fix that slide, look for the same fault
  on every other slide of the deck and fix it there too, and write the lesson into
  [STYLE-GUIDE.md](STYLE-GUIDE.md) (the rule, the checklist in section 10, the table in
  section 12) and into this file. Add a check to `tools/lint.py` when the fault can be
  found by a program. Say in the hand-over which rules were added.
- **Think about why it happened,** not only about what was wrong, and write the rule
  against the cause. "The figure marked where the case starts but did not show the case"
  leads to a rule about planning the builds. "Move this label" leads to nothing.
- **Slide numbers in a remark** are those of the deck as the user last saw it. After
  adding or removing slides, find the slide by its title and its content, and give the
  old and the new numbers in the hand-over.

## Texts

- **The user's text stays theirs.** When a deck is made from the user's slides or paper,
  keep their wording, spelling and emphasis. Say which texts you had to touch.
- **Very few words in figures.** A label is a word or a short phrase in the wording of
  the slides. No explanatory sentences.
- **Speech bubbles are optional.** At most one on a slide and few in a talk, only where
  one short sentence says what the figure cannot.
- **Formulas** go through `math()` and `mtext()`, with a plain *O* in *O*-notation.
- **One result per bullet,** as said under "Figures and builds".
