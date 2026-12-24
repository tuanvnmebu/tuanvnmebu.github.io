# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/fluid-dynamics/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. The language of the book content is English.

## This project

- **Subject:** *Fluid Dynamics and CFD: from the physics of flow to finite differences and finite volumes*. Three parts, 16 chapters: A. Physics of fluids (1–8), B. Finite differences (9–11), C. Finite volumes and application (12–16). Examples favour blood flow.
- **Reader and purpose:** the owner, a PhD student in computational mechanics (blood clots, cardiovascular FSI with an immersed solver on MFEM, lattice Boltzmann for clots). The aim is **understanding, not code**: no code listings. Derive the key equations (long derivations in collapsed `## Derivation: ...` callouts), explain every term, state assumptions and when they fail, so the owner can direct a coding assistant and judge its results. Algorithms (a projection step, a SIMPLE loop) may appear as numbered steps in words and math.
- **Book idea:** every method discretises the same conservation laws. Finite differences approximate derivatives at points, finite volumes balance fluxes through faces (conservative by construction), finite elements project onto a function space (FEM book), lattice Boltzmann goes through the kinetic level (FSI book, ch. 10); they differ in what is conserved exactly and where the error sits. In the physics part: fluid and solid share the balance laws and differ in the constitutive law. There is no LBM chapter and no compressible-flow chapter, on purpose.
- **Outline:** `CONTENT-PLAN.md` (not published): book-wide notation, and per chapter the sections, key equations, concept map, simulation and links. Deviations are listed at its end.
- **Sources:** standard texts and papers listed in `index.qmd` (Sources and further reading). Write in our own words; cite only works whose authors, title and year are certain; never present invented numbers as benchmark data.
- **Status:** all 16 chapters written (December 2026), each with one simulation and one concept map; Overview with chapter map and big-picture map. HTML render is clean and the PDF compiles (about 215 pages).

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes.
- `index.qmd`: the Overview (chapter 0): map of the notes, the big picture, how to use, notation, sources.
- `01-…qmd` to `16-…qmd`: the chapters. `_example-chapter.qmd`: pattern chapter from the template (not part of the book).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: the **reels** (dark animated 3D panels, `sims/lib/reel.js` + `reel.css`) and the concept maps `sims/map-*.html` (`sims/lib/map3d.js` + `map3d.css`). The engines are copies of the masters in the repository's `tools/simlib/` (edit the masters, then `bash tools/sync_simlib.sh`). `sims/lib/plot.js`, `sim.css`, `cmap.js` remain only for the template's example page.
- `sims/overview-map.html`: the chapter map on the Overview page (`map3d` data at the top: one column per part, one node per chapter; no source box).
- Other `sims/lib/*.js`: solvers shared by two simulations of the same chapter group (see the header of each file).
- `sims/*.png`: screenshot of each simulation and map, used in the PDF.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.

## Chapter conventions

- **House style (owner's rule, December 2026):** few, short, plain sentences with details collapsed, 3D concept maps, 3D reels; follow `books/_template/STYLE.md` (text rules, chapter skeleton, maps, reels, checks). Where an older rule below asks for longer prose or another chapter order (visible Summary, Key terms or Check yourself sections), STYLE.md wins: per section one lead sentence, one equation and its reel, the rest in one collapsed Details callout.

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@tbl-`. Labels inside a chapter carry a chapter prefix (`kin`, `cons`, `dim`, `ex`, `inv`, `bl`, `turb`, `fd`, `stab`, `proj`, `fv`, `conv`, `pv`, `ver`, `bf`; chapter 1 has none) so that they stay unique across the book.
- Chapter order: opening paragraph with the key question in **bold** → concept map → `Same or different?` callout (`callout-tip`, one or two sentences on the shared core) → sections → one combined simulation (`## Explore: ...` with a numbered "What to look for" list quoting checked numbers) → `## How to check it` → `## Summary` table comparing cases side by side → `Remember` callout (3 ideas) → `## Key terms` → `## Check yourself` with a collapsed answer.
- **How to check it** (most important section for this reader): verification tests, limits to recover (Poiseuille, Blasius, mass conservation to round-off, order of accuracy from a grid study, CFL behaviour), expected magnitudes, typical mistakes and their symptoms (a symptom table works well).
- Concept maps: at least one per chapter (the Overview also has `map-big-picture`), showing what the ideas share and where they differ; 3D maps drawn by `sims/lib/map3d.js` from a data list (STYLE.md, section 2), embedded with the sim shortcode, caption starting "Concept map: ...", PNG from `tools/screenshots.py`.
- **Cross-book links:** when another book of the library already explains something, give a short recap (a few sentences and the key equation) and link to the chapter page, written `[Book title, Chapter title](https://tuanvnmebu.github.io/<book>/<file>.html)`. Take titles and URLs only from the library index (or the other book's `_quarto.yml` and chapter files). Main overlaps: balance laws and stress → Continuum Mechanics; viscosity and the dashpot → Viscoelasticity; Navier–Stokes in Eulerian form, ALE, LBM, benchmarks, blood rheology, Womersley, Windkessel → FSI (ch. 2, 3, 10, 11, 12); floating point, time integration, convergence, inf–sup, incompressible FE flow, SUPG → Numerical Methods and Finite Elements (ch. 1, 5, 9, 12, 13, 14); multigrid and scaling → HPC (ch. 7, 10); diffusion, convection, transport in blood → Heat and Mass Transfer; red cells and mesoscale blood → Soft Matter.
- **Notation:** the book-wide table is in `index.qmd` (and `CONTENT-PLAN.md`). Velocity $\boldsymbol u$ (as in FSI; Continuum and FEM write $\boldsymbol v$), rate of deformation $\boldsymbol D$, vorticity $\boldsymbol\omega$, Womersley number $\mathrm{Wo}$ (written $\alpha$ in the FSI and FEM books), dimensionless numbers upright.
- **PDF safety** (the CI builds a PDF with xelatex; one error breaks the whole website deploy): math in `$...$` / `$$...$$ {#eq-...}`; `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{...}`, `$$\begin{aligned}...\end{aligned}$$`; no custom macros; no raw HTML in `.qmd` besides the shortcode; no emoji; inside pipe tables write `\vert` instead of `|` in math; sim captions plain text. Inline math: no space right after the opening `$` or before the closing `$`, and the closing `$` never followed by a digit. Check every changed file with `quarto pandoc FILE -f markdown -t latex | grep -c '\\\$'` (must print 0), and test the PDF in a copy of the folder outside the repository (`quarto render --to pdf`, no "Missing character").

## Simulation conventions

- Reels (STYLE.md, section 3): a moving 3D scene of the mechanism, formulas in thin boxes with live values, a player with scenes, at most two sliders, smooth motion; numbers computed live, stated in a comment at the top of the script and quoted in the chapter. Examples: `books/fsi/sims/added-mass.html`, `books/fsi/sims/mesh-motion.html` and the Mathematics book's reels.
- Text at least 14 px, near-white or accent colours on the dark panel.
- Formulas: `node tools/tex/render.cjs books/<name> <page>` from the repository root. Check a page with `~/.venvs/viscotools/bin/python tools/sim_check.py books/<name>/sims/<page>.html --t 3 12 20` (heights at 664 and 741 px, console errors, frames to look at).
- Every reel and map needs a PNG: `tools/screenshots.py <page>` (the reel's `shot:` picks the moment; PNGs are reduced to 256 colours).
- When adding a chapter, also add its node to its part in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs xelatex and the STIX Two fonts)
~/.venvs/viscotools/bin/python tools/screenshots.py          # refresh all PNGs
~/.venvs/viscotools/bin/python tools/screenshots.py my-sim   # one PNG
```
