# Fonts

`src/fonts.css` embeds subsets of two typefaces, so a built deck needs no font files:

- family `Deck`: Cooper Hewitt (Light, Light Italic, Medium, Bold, Bold Italic, Heavy)
- family `DeckSym`: a few arrows and relation signs of STIX Two Math

Both are under the SIL Open Font License 1.1 ([LICENSE.txt](LICENSE.txt)), which sets
three conditions that `tools/fonts.py` takes care of:

- **A modified font must not keep a reserved font name.** A subset is a modified version,
  and both typefaces reserve their names. So every embedded font is renamed to its CSS
  family name. The copyright and licence records inside the fonts stay.
- **Every copy carries the notices and the licence.** The text of `LICENSE.txt` is written
  at the top of `fonts.css`, and from there into every deck you build.
- **The fonts stay under their own licence.** The licence of this repository does not
  apply to `fonts.css`.

## Another typeface

1. Check that its licence allows embedding subsets in a web page.
2. Put the font files into this folder and edit the table at the top of `tools/fonts.py`.
3. Replace `LICENSE.txt` with the notices and licence of your fonts.
4. Run `python3 tools/fonts.py`.

Font files are not committed (see `.gitignore`).
