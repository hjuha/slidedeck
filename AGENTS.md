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

## Texts

- **The user's text stays theirs.** When a deck is made from the user's slides or paper,
  keep their wording, spelling and emphasis. Say which texts you had to touch.
- **Very few words in figures.** A label is a word or a short phrase in the wording of
  the slides. No explanatory sentences.
- **Speech bubbles are optional.** At most one on a slide and few in a talk, only where
  one short sentence says what the figure cannot.
- **Formulas** go through `math()` and `mtext()`, with a plain *O* in *O*-notation.
