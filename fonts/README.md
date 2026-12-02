# Fonts

`src/fonts.css` embeds subsets of three typefaces, so a built deck needs no font files:

- family `Deck`, text: Figtree (Light, Light Italic, Medium, Bold, Bold Italic)
- family `Deck`, titles and big numbers: Cooper Hewitt Heavy
- family `DeckMath`, formulas: Latin Modern Math, the Computer Modern of LaTeX. It also
  supplies the arrows and relation signs that the text typeface lacks.

Figtree and Cooper Hewitt are under the SIL Open Font License 1.1, Latin Modern Math is
under the GUST Font License, an instance of the LaTeX Project Public License. Both texts
are in [LICENSE.txt](LICENSE.txt). They set conditions that `tools/fonts.py` takes care of:

- **A changed font gets a new name.** A subset is a changed version. The Open Font License
  does not let it keep a reserved font name, and the GUST licence asks for a new name. So
  every embedded font is renamed to its CSS family name. The copyright and licence records
  inside the fonts stay.
- **Every copy carries the notices.** The text of `LICENSE.txt` is written at the top of
  `fonts.css`, and from there into every deck you build. For Latin Modern Math it says
  what was changed and where the unchanged font is, as its licence requires.
- **The fonts stay under their own licences.** The licence of this repository does not
  apply to `fonts.css`.

## Where the font files come from

Font files are not committed (see `.gitignore`). `tools/fonts.py` needs them only to embed
a typeface anew: a face whose file is missing is taken from what `fonts.css` holds now.

| Files in this folder | Source |
|---|---|
| `Figtree-Light.otf`, `-LightItalic`, `-Medium`, `-Bold`, `-BoldItalic` | [github.com/erikdkennedy/figtree](https://github.com/erikdkennedy/figtree), folder `fonts/otf` |
| `CooperHewitt-Heavy.otf` | [cooperhewitt.org](https://www.cooperhewitt.org/open-source-at-cooper-hewitt/cooper-hewitt-the-typeface-by-chester-jenkins/) |
| `latinmodern-math.otf` | [ctan.org/pkg/lm-math](https://ctan.org/pkg/lm-math) |

## Another typeface

1. Check that its licence allows embedding subsets in a web page.
2. Put the font files into this folder and edit the table at the top of `tools/fonts.py`.
3. Replace the notices in `LICENSE.txt` with those of your fonts.
4. Run `python3 tools/fonts.py`, then `python3 tools/lint.py`: a wider typeface makes
   bullets longer.
5. Set `--math-scale` in `src/theme.css` so that formulas match the height of the text.
