# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/heat-mass-transfer/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **The book content is in English.**

## This project

- **Subject:** *Heat and Mass Transfer: conduction, convection, Joule heating, diffusion and mixing for electronics, microfluidics and blood*. Three parts, 10 chapters: A. Foundations (1 energy, entropy and the laws; 2 fluxes and forces), B. Heat (3 conduction; 4 convection; 5 Joule heating and thermal management in electronics), C. Mass (6 diffusion; 7 advection, diffusion and reaction; 8 mixing in microfluidics; 9 transport in blood and clots; 10 coupled heat, mass, charge and mechanics).
- **Book-level idea:** heat, species and charge obey the same balance law (accumulation + advection = diffusion + source) with a flux equal to a coefficient times a gradient (Fourier, Fick, Ohm); they differ in the coefficient and the source; coupled fluxes (Seebeck/Peltier, Soret/thermomigration, electromigration) are off-diagonal Onsager terms. Chapter 2 is the hub; the overview's big-picture map shows this structure.
- **Reader and purpose:** the owner, a PhD student in computational mechanics (cardiovascular FSI on MFEM, blood clots, passive micromixers, electromigration in Cu–Cu hybrid bonds with coupled FE and MD). The aim is **understanding, not code**: no code listings. Derive the key equations (long derivations in collapsed `## Derivation: ...` callouts), explain every term, state assumptions and when they fail, so the owner can direct a coding assistant and judge its results. Algorithms may appear as numbered steps in words and math.
- **`## How to check it`:** every chapter has this section just before the Summary: limits to recover, energy and mass balances, dimensionless-number sanity checks, expected magnitudes, typical mistakes and their symptoms. It is the most important section for this reader.
- **Outline:** `CONTENT-PLAN.md` (not published): file, sections, key equations, concept map, simulation spec, links and sources per chapter, plus the notation decisions and the deviations.
- **Sources:** standard texts and papers listed in `index.qmd` (Sources and further reading). Written in our own words; cite only works whose authors, title and year are certain. Material properties are rounded; uncertain values are given as "roughly" ranges; parameters chosen for illustration are labelled as such in the text and in sim captions.
- **Status:** all 10 chapters and the Overview written (December 2026), each chapter with one simulation and one concept map; HTML render is clean, the PDF compiles, frame heights fit the 664–741 px column. Deviations from the outline are listed at the end of `CONTENT-PLAN.md`.
- **Notation:** follows the library; where a symbol must differ it is said in the notation table of `index.qmd` (temperature $T$, not $\theta$; thermal diffusivity $\alpha$, thermal expansion $\alpha_{\mathrm{CTE}}$; heat source $\dot q$; per-mass quantities with a hat, $\hat U$, $\hat H$, $\hat S$, because $h$ is the heat transfer coefficient; velocity $\boldsymbol u$ as in FSI and Fluid Dynamics; $D$ is a diffusivity, diameters are $d$, $d_h$).

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes. Items marked TODO need filling in.
- `index.qmd`: the Overview (chapter 0) with the clickable map of the notes and the big-picture concept map.
- `01-energy-entropy.qmd` … `10-coupled-transport.qmd`: the chapters. `_example-chapter.qmd`: the template's pattern chapter (ignored by Quarto).
- `CONTENT-PLAN.md`: the outline (not published).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: standalone interactive simulations. `sims/example-decay.html` is the reference for the house style.
- `sims/lib/plot.js`, `sims/lib/sim.css`: shared plotting helper and styles. New simulations must use them.
- `sims/lib/cmap.js`, `sims/lib/cmap.css`: concept-map helper (boxes and connectors from a data list, copied from the FSI book; `href` may be a chapter file or a full https link to another book) used by `sims/map-*.html`.
- `sims/*.png`: screenshot of each simulation, used in the PDF.
- `sims/overview-map.html`: the map on the Overview page. Edit `ROOT`, `SOURCE` and `COLS` at the top.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs. A live simulation declares its screenshot timing on its own `<body>` tag (`data-shot-wait="ms"`, optional `data-shot-click="#id,#id"`), so the script needs no per-sim edits; concept maps are shot at 1000 px.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`.
- Keep math in `$...$`.
- Teach one idea at a time, plain words first, then the equation, then a simulation that shows it working.
- Prefer one combined simulation per chapter that runs the chapter's key experiment, plus a summary table that compares the cases side by side.
- Chapter order: key question in **bold** → concept map → "Same or different?" callout (`callout-tip`, one sentence) → sections → one combined simulation (`## Explore: ...`) → `## How to check it` → `## Summary` with a side-by-side table → `Remember` callout (3 ideas) → `## Key terms` → `## Check yourself` with a collapsed answer. 1500–3000 words of prose per chapter plus tables.
- Concept maps: the Overview has `## The big picture` (`sims/map-big-picture.html`), and every chapter has at least one concept tree or side-by-side comparison near its start showing what the ideas share and where they differ. Static SVG pages `sims/map-<topic>.html` drawn with `sims/lib/cmap.js`, embedded with the sim shortcode, caption starting "Concept map: ...", PNG via `tools/screenshots.py`.
- Before the Summary, a "How to check it" section: limits to recover, balance and convergence checks, expected magnitudes, typical mistakes and their symptoms.
- The books form one linked library. When a topic is already explained in another book, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`, with the chapter title as link text) instead of deriving it again; check that the file exists in `books/<book>/`. Main overlaps: thermodynamics and the thermomechanical heat equation (Continuum Mechanics ch. 8), thermal stress (ch. 10), Darcy and poroelastic clots (ch. 20); temperature and equipartition (Molecular Dynamics ch. 4), vacancy diffusion, Black, Korhonen, electron wind (ch. 7); Navier–Stokes, boundary layers, stability, finite volumes, blood flow (Fluid Dynamics ch. 3, 7, 10, 12, 16); stabilization (FEM ch. 14); coupling strategies (FSI ch. 5, 7, 8), blood rheology and Windkessel (FSI ch. 12); Brownian motion and clot models (Soft Matter ch. 2, 4, 8). Use the same symbols as the other books and say so if a symbol must differ.
- Cross-references inside the book: `@sec-`, `@eq-`, `@tbl-`; equation labels carry a chapter prefix (`eq-cond-…`, `eq-adr-…`) to avoid collisions.
- PDF safety (CI builds the PDF with xelatex; one error breaks the whole site deploy): math only in `$...$` and `$$...$$ {#eq-...}`; `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{...}`; multi-line equations in `\begin{aligned}`; no custom macros; no raw HTML in `.qmd` besides the shortcode; no emoji; in pipe tables write `\vert` instead of `|` inside math; sim captions plain text. Inline math must have no space right after the opening `$` or right before the closing `$`, and the closing `$` must not be followed by a digit. Check every chapter with `quarto pandoc FILE -f markdown -t latex | grep -c '\\\$'` (must print 0), and build the PDF in a scratch copy of the folder, never inside it.
- End every chapter with a "Key terms" table and a "Check yourself" question with a collapsed answer callout.

## Simulation conventions

- Start from `sims/example-decay.html`. Use `plot()` and `legend()` from `sims/lib/plot.js` and the classes in `sims/lib/sim.css`.
- Text must be clearly legible: at least 14 px, dark ink, no pale grey labels.
- Animate the physical mechanism when it helps (a drawing that moves together with a graph traced live).
- Every simulation needs a PNG: declare its timing with `data-shot-wait` / `data-shot-click` on `<body>` (or add it to `ACTIONS` in `tools/screenshots.py`), then run the script and look at the picture.
- Check the physics against a closed-form solution or a known limit and quote the check in the chapter text; say in the caption when parameters are illustrative.
- Animations use `requestAnimationFrame` and pause when the page is hidden; keep grids small; no external libraries.
- Set the frame height in the shortcode to the page height at the desktop column width (741 px); measure it after rendering.
- When adding a chapter, also add its box to `COLS` in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs: quarto install tinytex)
~/.venvs/viscotools/bin/python tools/screenshots.py            # refresh all PNGs
~/.venvs/viscotools/bin/python tools/screenshots.py two-blocks # one simulation only
```
