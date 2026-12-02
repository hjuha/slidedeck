# Instructions for LLMs

This repository is a toolkit for slide decks. [README.md](README.md) says how a deck is
written, built and checked. [STYLE-GUIDE.md](STYLE-GUIDE.md) has the rules every deck
follows.

## A new presentation

- **Its own folder.** Whenever you make a slide deck for a new presentation, create it in
  a new folder in the repository root, named after the talk, for example `my-talk/`. All
  files of that deck go there. `src/` stays what it is: the toolkit, the starter deck and
  the style guide deck.
- **Start from the starter.** Copy `src/deck.html` and `src/slides.js` into the folder. In
  the copied page, point the toolkit files to `../src/`: `fonts.css`, `theme.css`,
  `deck.css`, `draw.js` and `deck.js`. Styles and helpers of the talk itself are new files
  in its folder, linked from the page.
- **Build into the folder.** Name the output, because the default `dist/deck.html` is
  shared by all decks. Give the built file to the checks as well.

  ```bash
  python3 tools/build.py my-talk/deck.html -o my-talk/dist/index.html
  python3 tools/lint.py my-talk/dist/index.html
  ```
- **Ignored by git.** When you create the folder, add it to `.gitignore` as a line such as
  `/my-talk/`, under the comment "decks of single presentations". A talk is never
  committed to this repository.
- **Source PDFs.** PDFs in the repository root, such as the paper or the old slides a deck
  is made from, are ignored by the line `/*.pdf`. PDFs in other folders are not.

## Changes to the template

The template is everything outside the folders of single talks: `src/`, `tools/`, `fonts/`
and the documents. Whenever you change it, and whenever the user asks for a change in how
decks look, are written or are built, bring every place that states the old rule up to
date in the same change:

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
