# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/molecular-dynamics/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **The book content is in English.**

## This project

- **Subject:** *Molecular Dynamics with LAMMPS: from interatomic potentials to diffusion and electromigration in copper*. Two parts, 7 chapters: A. Fundamentals (1 what MD does, 2 potentials, 3 integration/boundaries/neighbours, 4 temperature, pressure and ensembles), B. LAMMPS and applications (5 anatomy of a LAMMPS run, 6 measuring properties, 7 diffusion and electromigration in Cu).
- **Reader and purpose:** the owner, a PhD student working on electromigration in Cu–Cu hybrid bonds with a multiscale FE + MD (LAMMPS) framework. The goal is **understanding, not code**: the physics and the math, derivations of the basic equations, what each LAMMPS command does and why, so the owner can direct a coding assistant and judge its results. No code listings and no full input scripts in the text; LAMMPS command names appear inline in tables. The only annotated input is inside the chapter-5 simulation (`sims/lammps-input.html`), as a reading exercise.
- **Compact on purpose:** 7 chapters of about 1500–3000 words plus tables. Do not add chapters or long digressions without asking.
- **`## How to check it` convention:** every chapter has this section just before `## Summary`: concrete checks for a real LAMMPS run (energy conservation, size of fluctuations, reference values, convergence), expected orders of magnitude, typical mistakes and their symptoms. It is the most important section for this reader.
- **Outline:** `CONTENT-PLAN.md` (not published).
- **Sources:** standard textbooks and papers listed in `index.qmd` (Sources and further reading). Text is written in our own words. Material constants for Cu are given as rounded or "roughly" values; activation energies for grain-boundary and interface diffusion and $Z^*$ are ranges because the literature scatters.
- **Status:** all 7 chapters, the overview page, 7 simulations and 8 concept maps are written; `quarto render --to html` is clean.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes. Items marked TODO need filling in.
- `index.qmd`: the Overview (chapter 0) with the clickable map of the notes.
- `01-what-is-md.qmd` … `07-electromigration.qmd`: the chapters. `_example-chapter.qmd`: the template's pattern chapter (ignored by Quarto).
- `CONTENT-PLAN.md`: the outline (not published).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: standalone interactive simulations. `sims/example-decay.html` is the reference for the house style.
- `sims/lib/plot.js`, `sims/lib/sim.css`: shared plotting helper and styles. New simulations must use them.
- `sims/lib/md.js`: small 2D Lennard-Jones MD engine (reduced units; velocity Verlet, periodic box, Verlet list with skin built from a cell list, thermostats none/rescale/Berendsen/Nosé–Hoover/Langevin, virial pressure, unwrapped coordinates) plus canvas drawing helpers. Used by `lj-phases`, `nve-timestep`, `thermostats`, `rdf-msd`. Its physics was checked against known limits (forces vs finite differences, energy error ∝ Δt², canonical temperature fluctuations, Maxwell–Boltzmann, MSD = 4Dt).
- `sims/lib/cmap.js`: draws the static concept maps (`sims/map-*.html`) in the style of the overview map.
- `sims/*.png`: screenshot of each simulation, used in the PDF.
- `sims/overview-map.html`: the map on the Overview page. Edit `ROOT`, `SOURCE` and `COLS` at the top.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`.
- Keep math in `$...$`.
- Teach one idea at a time, plain words first, then the equation, then a simulation that shows it working.
- Prefer one combined simulation per chapter that runs the chapter's key experiment, plus a summary table that compares the cases side by side.
- Chapter order: key question in **bold** → sections → concept map → simulation (in `## Explore: ...` or next to the section it illustrates) → `## How to check it` → `## Summary` (table comparing cases side by side) → `Remember` callout with 3 ideas → `## Key terms` → `## Check yourself` with a collapsed answer.
- Long derivations go in `::: {.callout-note collapse="true"}` titled `## Derivation: ...`.
- **Concept maps:** every chapter has at least one concept diagram (tree or side-by-side comparison) near the start or where ideas branch, showing what is shared and what differs, and how it connects to earlier chapters and other books. It is a static SVG page `sims/map-<topic>.html` built with `sims/lib/cmap.js`, embedded with the sim shortcode, caption starting "Concept map: ...", PNG by `tools/screenshots.py` (maps are shot at 1000 px). Where natural, add a one-sentence "Same or different?" callout. The overview page has `## The big picture` with `sims/map-big-picture.html`.
- PDF safety: math only in `$...$` / `$$...$$ {#eq-...}`; `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{...}`; no custom macros; no raw HTML in `.qmd`; avoid exotic Unicode in text and in sim captions (captions become plain PDF text).
- Links to other books: when a topic is explained in another book, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`, link text `Book title, Chapter title`); use the book root only when the whole book is meant.

## Simulation conventions

- Start from `sims/example-decay.html`. Use `plot()` and `legend()` from `sims/lib/plot.js` and the classes in `sims/lib/sim.css`.
- Text must be clearly legible: at least 14 px, dark ink, no pale grey labels.
- Animate the physical mechanism when it helps (a drawing that moves together with a graph traced live).
- Every simulation needs a PNG: add any clicks it needs to `ACTIONS` in `tools/screenshots.py`, then run it (live simulations are given time to evolve before the shot).
- Set the frame height in the shortcode to the page height at the book's column width (about 741 px on a desktop).
- When adding a chapter, also add its box to `COLS` in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs: quarto install tinytex)
~/.venvs/viscotools/bin/python tools/screenshots.py            # refresh all PNGs (about 2 minutes: live sims wait to evolve)
~/.venvs/viscotools/bin/python tools/screenshots.py rdf-msd    # one simulation only
```
