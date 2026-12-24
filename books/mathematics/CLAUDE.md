# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded animations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/mathematics/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. The language of the book content is English.

## This project

- **Subject:** *Mathematics for Mechanics: what the operators mean, seen in motion*. The mathematics shared by every book of the library (integrals, gradient, divergence, curl, Laplacian, integral theorems, then derivatives in motion, waves and Fourier modes, tensors, dimensionless numbers), each operator shown as a physical action in short animated **reels**.
- **Reader and purpose:** the owner, a PhD student in computational mechanics (blood clots, cardiovascular FSI, lattice Boltzmann, Cu electromigration). The owner asked for this book (December 2026) because equations alone do not show the beauty and meaning of the mathematics; short math videos in the style of the *matheorems* reels do. The aim is **understanding, not code**: no code listings, plain words first, then the formula, then the picture, then where the operator appears in the other books.
- **Parts** (19 chapters, written in reading order so the numbering never shifts): A. Vector calculus seen in motion (1 Integrals, 2 Gradient, divergence and curl, 3 Integral theorems); B. Change, motion and modes (4 Derivatives in motion, 5 ODEs, 6 Model PDEs, 7 Complex numbers, Fourier and Laplace); C. Tensors and energy (8 Matrices as transformations, 9 Tensors in mechanics, 10 Energy and variational principles); D. Chance and scale (11 Probability for statistical mechanics, 12 Dimensions and scaling); E. Numerical methods seen in motion (13 Approximation, 14 Quadrature, 15 Nonlinear equations, 16 Linear systems, 17 Time stepping and stability, 18 Discretising a PDE); F. Synthesis (19 Reading the equations of mechanics; appendix: notation dictionary). The outline came from an audit of the math used by every book of the library (December 2026); Continuum Mechanics ch. 1-4 hold the formal tensor, linear algebra and variational material, and this book links to them.
- **Outline:** `CONTENT-PLAN.md` (not published).

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, chapter order in parts, PDF fonts and sizes.
- `index.qmd`: the Overview: map of the notes, the big picture, how to use, notation, sources.
- `01-…qmd`, …: the chapters. `notation-dictionary.qmd`: Appendix A, the symbols of the whole library (labels `sec-nd-*`, `tbl-nd-*`; "Where" written as "CFD 3, 11", this book as `Maths [-@sec-…]`). `_example-chapter.qmd`: pattern chapter from the template (not part of the book).
- Concept maps: at least one per chapter (the Overview also has `map-big-picture`), showing what the ideas share and where they differ; 3D maps drawn by `sims/lib/map3d.js` from a data list (STYLE.md, section 2), embedded with the sim shortcode, caption starting "Concept map: ...", PNG from `tools/screenshots.py`.
- `sims/lib/reel.js`, `sims/lib/reel.css`: the reel engine and look (player bar, canvas, 3D view, arrows, labels, 2D fields, particles, contours). New reels must use them; add a helper there only when two reels need it.
- `sims/*.html`: the **reels** (dark animated 3D panels, `sims/lib/reel.js` + `reel.css`) and the concept maps `sims/map-*.html` (`sims/lib/map3d.js` + `map3d.css`). The engines are copies of the masters in the repository's `tools/simlib/` (edit the masters, then `bash tools/sync_simlib.sh`). `sims/lib/plot.js`, `sim.css`, `cmap.js` remain only for the template's example page.
- `sims/overview-map.html`: the chapter map on the Overview page (`map3d` data at the top: one column per part, one node per chapter; no source box).
- `tools/tex/render.cjs`: pre-renders every `data-tex` formula in `sims/*.html` to inline SVG with MathJax (TeX fonts). Install once with `npm install --prefix tools/tex`, run `node tools/tex/render.cjs [name]` after editing a formula.
- `tools/screenshots.py`: regenerates the PNGs for the PDF.

## Chapter conventions

- **House style (owner's rule, December 2026):** few, short, plain sentences with details collapsed, 3D concept maps, 3D reels; follow `books/_template/STYLE.md` (text rules, chapter skeleton, maps, reels, checks). Where an older rule below asks for longer prose or another chapter order (visible Summary, Key terms or Check yourself sections), STYLE.md wins: per section one lead sentence, one equation and its reel, the rest in one collapsed Details callout.

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references `@sec-`, `@eq-`, `@tbl-`. Labels inside a chapter carry its prefix: `int` (1), `nab` (2), `thm` (3), `der` (4), `ode` (5), `pde` (6), `four` (7), then `mat`, `ten`, `var`, `prob`, `dim`, `apx`, `quad`, `nl`, `lin`, `ts`, `disc`, `eqs`.
- Chapter order: opening paragraph with the key question in **bold** → concept map → `Same or different?` callout (`callout-tip`) → sections, each built as *words → formula → reel → what to look for → where it appears in the library* → `## How to check it` → `## Summary` table → `Remember` callout (3 ideas) → `## Key terms` → `## Check yourself` with a collapsed answer.
- Several reels per chapter (one per idea) are the point of this book; each is embedded right after the text it illustrates, with a numbered **What to look for** list quoting the checked numbers.
- **In an equation** (owner's request, December 2026): after an operator's own reel, a second 3D reel `sims/<prefix>-eq-<topic>.html` shows the operator at work in an equation of fluid or solid mechanics, as the physical event each term describes (e.g. continuity in a stenosis, the strain of a hanging bar, vorticity born at a wall, a membrane under pressure), in a `### In an equation: ...` subsection. Prefer 3D views that can be dragged.
- **Where it appears:** every operator section ends with a short list of where the operator is used in the other books, linked to the exact chapter page, e.g. `[Fluid Dynamics and CFD, Kinematics of flow](https://tuanvnmebu.github.io/fluid-dynamics/02-kinematics.html)`. Take titles and file names only from the other books' `_quarto.yml` and chapter files. Use the symbols of the other books (velocity $\boldsymbol u$ as in Fluid Dynamics and FSI; say so where Continuum and FEM write $\boldsymbol v$).
- **How to check it:** values to recover by hand (each reel's number), units (each $\nabla$ adds 1/m, each integral multiplies by the measure), sign conventions (outward normal, counter-clockwise loop), typical mistakes and their symptoms.
- **PDF safety** (the CI builds a PDF with xelatex; one error breaks the whole website deploy): math in `$...$` / `$$...$$ {#eq-...}`; `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{...}`, `$$\begin{aligned}...\end{aligned}$$`; no custom macros; no raw HTML in `.qmd` besides the shortcode; no emoji; inside pipe tables write `\vert` instead of `|` in math; sim captions plain text. Inline math: no space right after the opening `$` or before the closing `$`, and the closing `$` never followed by a digit. Check every changed file with `quarto pandoc FILE -f markdown -t latex | grep -c '\\\$'` (must print 0), and test the PDF in a copy of the folder outside the repository.

## Reel conventions

- Look of the *matheorems* reels, in our own drawings: near-black panel (`#131313`), thin near-white lines, teal for the field and its arrows, coral for the highlighted vector or the quantity being added, gold for numbers and exact values; formulas typeset (MathJax TeX font, pre-rendered) in thin rounded boxes; several things move at once; little text on the panel. The page around the reel stays white like the other books.
- Structure: `<div class="ttl">` one-line title in words → canvas rows → formula boxes (`.fx` with a `.tex` formula and a live `.val` readout) → `<div id="bar">` player (Play/Pause, seek bar, scene buttons). Scenes loop with a period of about 20–30 s. 3D views can be dragged to rotate.
- Canvas math labels come from hidden `<span class="lbl" data-key=".." data-tex=".." data-inline>` elements drawn with `lbl()`.
- Every reel computes its numbers (sums, fluxes, circulations) live and states the exact value it converges to in a comment at the top; the chapter quotes the same numbers.
- Text at least 14 px, near-white ink on the dark panel (no pale grey). Pause when hidden or scrolled away (`run()` does this). Offline: no external JS libraries (Google Fonts for STIX Two Text is fine).
- PDF: `player({ shot: t })` picks the moment shown in the screenshot (headless browsers jump there). Run `~/.venvs/viscotools/bin/python tools/screenshots.py <name>`.
- Fit the iframe `height` to the content at the column widths 664–741 px.
- When adding a chapter, also add its node to its part in `sims/overview-map.html` (map3d data at the top), refresh `overview-map.png`, and run `python3 tools/make_course_cards.py` at the repository root.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs xelatex and the STIX Two fonts)
node tools/tex/render.cjs      # typeset the reel formulas (after npm install --prefix tools/tex)
~/.venvs/viscotools/bin/python tools/screenshots.py          # refresh all PNGs
~/.venvs/viscotools/bin/python tools/screenshots.py int-double   # one PNG
```
