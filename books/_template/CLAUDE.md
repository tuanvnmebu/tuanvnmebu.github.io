# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/<folder-name>/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. The language of the book content is set per project (ask if unclear; default English).

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes. Items marked TODO need filling in.
- `index.qmd`: the Overview (chapter 0) with the clickable map of the notes.
- `01-first-chapter.qmd`: example chapter showing every building block. Use it as the pattern for new chapters.
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `STYLE.md` (in `books/_template/`): **the house style of every book** (few, short, plain sentences with details collapsed, 3D concept maps, 3D reels, checks). Read it before writing or changing a chapter.
- `sims/*.html`: the **reels** (dark animated 3D panels, `sims/lib/reel.js` + `reel.css`) and the concept maps `sims/map-*.html` (`sims/lib/map3d.js` + `map3d.css`). The engines are copies of the masters in the repository's `tools/simlib/`: edit the masters and run `bash tools/sync_simlib.sh`. `sims/lib/plot.js`, `sim.css`, `cmap.js` remain only for pages not yet converted.
- `sims/*.png`: screenshot of each reel and map, used in the PDF.
- `sims/overview-map.html`: the chapter map on the Overview page (`map3d` data at the top; no source box).
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`.
- Keep math in `$...$`.
- **Plain and short** (owner's rule, December 2026): 300–450 visible words per chapter: per section one lead sentence, one equation, one reel; details, derivations and look-up tables in collapsed callouts. Details and the chapter skeleton: `STYLE.md`.
- One reel per key experiment, plus a summary table that compares the cases side by side.
- Concept maps: the Overview has a "The big picture" map, and every chapter has at least one concept tree showing what the ideas share and where they differ (e.g. fluid and solid obey the same balance laws and differ only in the constitutive law). 3D maps drawn by `sims/lib/map3d.js` from a data list (`STYLE.md`, section 2), embedded with the sim shortcode, PNGs from `tools/screenshots.py`.
- Before the Summary, a "How to check it" section: limits to recover, balance and convergence checks, expected magnitudes, typical mistakes and their symptoms.
- The books form one linked library. When a topic is already explained in another book, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`) instead of deriving it again. Use the same symbols as the other books (see their notation tables) and say so if a symbol must differ.
- End every chapter with a "Key terms" table and a "Check yourself" question with a collapsed answer callout.

## Simulation conventions

- Reels (`STYLE.md`, section 3): a moving 3D scene of the mechanism, formulas in thin boxes with live values, a player with scenes, at most two sliders; smooth motion; numbers computed live and quoted in the chapter. Examples: `books/fsi/sims/added-mass.html` and the Mathematics book's reels.
- Text at least 14 px, near-white on the dark panel.
- Formulas: `node tools/tex/render.cjs books/<name> <page>` from the repository root. Check a page with `~/.venvs/viscotools/bin/python tools/sim_check.py books/<name>/sims/<page>.html --t 3 12` (heights, console errors, frames).
- Every reel and map needs a PNG: `tools/screenshots.py <page>` (the reel's `shot:` picks the moment).
- When adding a chapter, also add its node (`n`, `t`, `s`, `href`) to its part in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs: quarto install tinytex)
python tools/screenshots.py    # refresh PNGs (needs: pip install playwright pillow && playwright install chromium)
```
