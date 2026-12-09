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
- `sims/*.html`: standalone interactive simulations; `sims/example-decay.html` is the reference for the house style, `sims/fluid-shear.html` a full chapter simulation.
- `sims/lib/plot.js`, `sims/lib/sim.css`: shared plotting helper and styles. New simulations must use them.
- `sims/lib/cmap.js`, `sims/lib/cmap.css`: concept-map helper (boxes and connectors from a data list) used by `sims/map-*.html`; a box `href` may be a chapter of this book (`'05-exact-solutions.html'`) or a full `https://` URL of another book's chapter.
- Other `sims/lib/*.js`: solvers shared by two simulations of the same chapter group (see the header of each file).
- `sims/*.png`: screenshot of each simulation and map, used in the PDF.
- `sims/overview-map.html`: the chapter map on the Overview page (`ROOT`, `SOURCE`, `COLS` at the top). `sims/map-big-picture.html`: the big-picture map.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.

## Chapter conventions

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@tbl-`. Labels inside a chapter carry a chapter prefix (`kin`, `cons`, `dim`, `ex`, `inv`, `bl`, `turb`, `fd`, `stab`, `proj`, `fv`, `conv`, `pv`, `ver`, `bf`; chapter 1 has none) so that they stay unique across the book.
- Chapter order: opening paragraph with the key question in **bold** → concept map → `Same or different?` callout (`callout-tip`, one or two sentences on the shared core) → sections → one combined simulation (`## Explore: ...` with a numbered "What to look for" list quoting checked numbers) → `## How to check it` → `## Summary` table comparing cases side by side → `Remember` callout (3 ideas) → `## Key terms` → `## Check yourself` with a collapsed answer.
- **How to check it** (most important section for this reader): verification tests, limits to recover (Poiseuille, Blasius, mass conservation to round-off, order of accuracy from a grid study, CFL behaviour), expected magnitudes, typical mistakes and their symptoms (a symptom table works well).
- **Concept maps:** at least one per chapter, near its start: a tree or side-by-side comparison showing the common root, what is shared and what differs, with links to chapters and to other books. Static SVG in `sims/map-<topic>.html` drawn with `sims/lib/cmap.js` (W: 960), embedded with the sim shortcode, caption starting "Concept map: ...". No combining accents (γ̇) in SVG text: write words. The Overview has `## The big picture` (`map-big-picture`); chapter 12 has the book-level FD/FV/FE/LBM comparison (`map-fd-fv-fe`) and chapter 14 the checkerboard-and-cures map across methods.
- **Cross-book links:** when another book of the library already explains something, give a short recap (a few sentences and the key equation) and link to the chapter page, written `[Book title, Chapter title](https://tuanvnmebu.github.io/<book>/<file>.html)`. Take titles and URLs only from the library index (or the other book's `_quarto.yml` and chapter files). Main overlaps: balance laws and stress → Continuum Mechanics; viscosity and the dashpot → Viscoelasticity; Navier–Stokes in Eulerian form, ALE, LBM, benchmarks, blood rheology, Womersley, Windkessel → FSI (ch. 2, 3, 10, 11, 12); floating point, time integration, convergence, inf–sup, incompressible FE flow, SUPG → Numerical Methods and Finite Elements (ch. 1, 5, 9, 12, 13, 14); multigrid and scaling → HPC (ch. 7, 10); diffusion, convection, transport in blood → Heat and Mass Transfer; red cells and mesoscale blood → Soft Matter.
- **Notation:** the book-wide table is in `index.qmd` (and `CONTENT-PLAN.md`). Velocity $\boldsymbol u$ (as in FSI; Continuum and FEM write $\boldsymbol v$), rate of deformation $\boldsymbol D$, vorticity $\boldsymbol\omega$, Womersley number $\mathrm{Wo}$ (written $\alpha$ in the FSI and FEM books), dimensionless numbers upright.
- **PDF safety** (the CI builds a PDF with xelatex; one error breaks the whole website deploy): math in `$...$` / `$$...$$ {#eq-...}`; `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{...}`, `$$\begin{aligned}...\end{aligned}$$`; no custom macros; no raw HTML in `.qmd` besides the shortcode; no emoji; inside pipe tables write `\vert` instead of `|` in math; sim captions plain text. Inline math: no space right after the opening `$` or before the closing `$`, and the closing `$` never followed by a digit. Check every changed file with `quarto pandoc FILE -f markdown -t latex | grep -c '\\\$'` (must print 0), and test the PDF in a copy of the folder outside the repository (`quarto render --to pdf`, no "Missing character").

## Simulation conventions

- Start from `sims/example-decay.html` (or `sims/fluid-shear.html`). Use `plot()` and `legend()` from `sims/lib/plot.js` and the classes in `sims/lib/sim.css`.
- Text must be clearly legible: at least 14 px, dark ink, no pale grey labels. Canvas drawings are sized with `devicePixelRatio`.
- Animate the physical mechanism (a drawing that moves together with a graph traced live); `requestAnimationFrame`, pause when the page is hidden or scrolled away; small grids; offline, no external JS libraries.
- Check the physics against a hand calculation or a known limit and quote the check in the chapter text; say in the caption when a model is reduced or illustrative.
- Every simulation needs a PNG: clicks and waits before the picture go into the simulation itself as `window.SHOT = [["#id", ms], [null, ms]]` (read by `tools/screenshots.py`) or into `ACTIONS` in that script. Concept maps are shot at 1000 px wide.
- Fit the iframe `height` to the content at the column widths 664–741 px.
- When adding a chapter, also add its box to `COLS` in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs xelatex and the STIX Two fonts)
~/.venvs/viscotools/bin/python tools/screenshots.py          # refresh all PNGs
~/.venvs/viscotools/bin/python tools/screenshots.py my-sim   # one PNG
```
