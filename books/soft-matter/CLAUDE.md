# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/soft-matter/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **The book content is in English.**

## This project

- **Subject:** *Soft Matter and Statistical Physics: from partition functions to polymers, membranes and mesoscale models of blood clots*. Three parts, 9 chapters: A. Statistical physics (1 microstates, partition function, free energy; 2 fluctuations and Brownian motion), B. Soft matter (3 polymers, 4 networks and gels, 5 membranes and red blood cells, 6 adhesion and bond kinetics), C. Mesoscale modelling (7 coarse-graining, BD and DPD; 8 mesoscale models of blood and clots; 9 from networks to continuum).
- **Reader and purpose:** the owner, a PhD student in computational mechanics whose main project is a mesoscale blood-clot model (red cells, contractile platelets, fibrin network, plasma) predicting how composition sets clot stiffness and viscoelasticity; also cardiovascular FSI on MFEM and electromigration with MD. The goal is **understanding, not code**: the physics and the math, derivations, what each model assumes, and checks to judge a coding assistant's results. No code listings; algorithms only as numbered steps in words and math.
- **Book-level idea:** soft matter is where $k_BT$ competes with the energies that hold structures together. One root (equilibrium minimises $F = U - TS$; fluctuations sized by $k_BT$; friction and noise tied by fluctuation–dissipation) branches into polymers, networks, membranes, adhesion and mesoscale methods. Keep this thread visible in every chapter.
- **Scope:** only what serves the clot project and its links to MD and continuum models. Statistical physics is a compact foundation, not a full course. Do not add chapters or long digressions without asking.
- **Outline:** `CONTENT-PLAN.md` (not published): file, sections, key equations and labels, concept map, simulation spec, links, sources per chapter; deviations at the end.
- **Sources:** standard texts and papers listed in `index.qmd` (Sources and further reading). Written in our own words. Biological numbers (persistence lengths, moduli, bond parameters, RBC and platelet values) are given only as rounded or "roughly" ranges; never present invented numbers as data.
- **Status (December 2026):** the Overview and all 9 chapters are written, each with one simulation and one concept map (plus the big-picture and chapter maps on the Overview); every `sims/*.html` has its PNG; `quarto render --to html` is clean and the PDF compiles in a scratch copy with no missing characters. Deviations from the outline are listed at the end of `CONTENT-PLAN.md`.
- **Notation:** follows the library (Hyperelasticity for continuum symbols, MD for atomistic ones). Deliberate differences, stated in the notation table: $\eta$ for viscosity (Fluid Dynamics/FSI write $\mu$; here $\mu$ is the shear modulus), $\kappa_b$ for the membrane bending modulus (Hyperelasticity's $\kappa$ is the bulk modulus), $f$ (lower case) for molecular forces, $F$ (italic) for free energy versus bold $\boldsymbol F$ for the deformation gradient, $\sigma_R$ for the DPD noise amplitude, $\sigma_m$ for membrane tension.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes. Items marked TODO need filling in.
- `index.qmd`: the Overview (chapter 0): two paragraphs, chapter map, big picture, parts, how to use, notation, sources.
- `01-…qmd` to `09-…qmd`: the chapters. `_example-chapter.qmd`: the template's pattern chapter (ignored by Quarto).
- `CONTENT-PLAN.md`: the outline (not published).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: the **reels** (dark animated 3D panels, `sims/lib/reel.js` + `reel.css`) and the concept maps `sims/map-*.html` (`sims/lib/map3d.js` + `map3d.css`). The engines are copies of the masters in the repository's `tools/simlib/` (edit the masters, then `bash tools/sync_simlib.sh`). `sims/lib/plot.js`, `sim.css`, `cmap.js` remain only for the template's example page.
- `sims/overview-map.html`: the chapter map on the Overview page (`map3d` data at the top: one column per part, one node per chapter; no source box).
- `sims/lib/net.js`: 2D elastic network engine (bonds with optional compression softening, signed-angle bending, polygon area terms, optional x-periodicity, two clamp groups, FIRE minimisation, virial stress with tension positive, diluted triangular fibre network generator `triNetwork`). Used by `clot-model` and `rve-fit` (2D); the `fibre-network` reel of chapter 4 carries its own 3D network engine inline (diluted fcc lattice, FIRE, virial stress). Verified: forces against finite differences, virial stress against dE/dF, full triangular lattice shear modulus $\sqrt3 k/4$.
- `sims/lib/chain3d.js` (Monte Carlo chain for `chain-pull`); `dpd-flow` has its own inline 3D DPD engine; `sims/lib/clot.js` (clot builder on `net.js` for `clot-model`), `sims/lib/hyperfit.js` (neo-Hookean, 8-chain and exponential least-squares fits and an exact inverse Langevin function for `rve-fit`).
- `sims/*.png`: screenshot of each simulation, used in the PDF.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- **House style (owner's rule, December 2026):** few, short, plain sentences with details collapsed, 3D concept maps, 3D reels; follow `books/_template/STYLE.md` (text rules, chapter skeleton, maps, reels, checks). Where an older rule below asks for longer prose or another chapter order (visible Summary, Key terms or Check yourself sections), STYLE.md wins: per section one lead sentence, one equation and its reel, the rest in one collapsed Details callout.

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`.
- Keep math in `$...$`.
- Teach one idea at a time, plain words first, then the equation, then the meaning of every term and the assumptions, then a simulation that shows it working.
- **Chapter order:** opening paragraph with the key question in **bold** → concept map → "Same or different?" callout (`callout-tip`, one or two sentences on the shared core and the difference) → sections → one combined simulation (`## Explore: ...`) → `## How to check it` → `## Summary` with a side-by-side table → `Remember` callout (3 ideas) → `## Key terms` table → `## Check yourself` with a collapsed answer. 1500–3000 words of prose plus tables.
- Long derivations go in `::: {.callout-note collapse="true"}` titled `## Derivation: ...`.
- Concept maps: at least one per chapter (the Overview also has `map-big-picture`), showing what the ideas share and where they differ; 3D maps drawn by `sims/lib/map3d.js` from a data list (STYLE.md, section 2), embedded with the sim shortcode, caption starting "Concept map: ...", PNG from `tools/screenshots.py`.
- **`## How to check it`** (just before the Summary) is the most important section for this reader: limits to recover (equipartition, Boltzmann occupancy, Einstein relation, $\langle R^2\rangle = Nb^2$, Gaussian limit of the WLC, $\mu = nk_BT$, sphere bending energy $8\pi\kappa_b$, Evans–Ritchie slope, DPD temperature), the energy unit $k_BT \approx 4.1$ pN·nm at 25 °C and 4.3 pN·nm at 37 °C, expected magnitudes, typical mistakes and their symptoms.
- **Cross-book links:** the books form one linked library. When a topic is already explained in another book, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`), taking titles and file names only from existing files. Inside this book use `@sec-`, `@eq-`, `@tbl-`.
- **PDF safety (xelatex; one error breaks the whole site deploy):** math in `$...$` and `$$...$$ {#eq-...}`; `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{...}`; multi-line equations in `\begin{aligned}`; no custom macros; no raw HTML in `.qmd` besides the shortcode; no emoji; in pipe tables write `\vert` instead of `|` inside math; sim captions plain text. Inline math must have no space right after the opening `$` or right before the closing `$`, and the closing `$` must not be followed by a digit. Check every chapter with `quarto pandoc FILE -f markdown -t latex | grep -c '\\\$'` (must print 0), and compile the PDF in a scratch copy of the book (never inside this folder): no error and no "Missing character".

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
quarto render                  # website + PDF (needs: quarto install tinytex)
~/.venvs/viscotools/bin/python tools/screenshots.py              # refresh all PNGs (live sims wait to evolve)
~/.venvs/viscotools/bin/python tools/screenshots.py brownian     # one simulation only
```
