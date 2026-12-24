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
- `sims/*.html`: the **reels** (dark animated 3D panels, `sims/lib/reel.js` + `reel.css`) and the concept maps `sims/map-*.html` (`sims/lib/map3d.js` + `map3d.css`). The engines are copies of the masters in the repository's `tools/simlib/` (edit the masters, then `bash tools/sync_simlib.sh`). `sims/lib/plot.js`, `sim.css`, `cmap.js` remain only for the template's example page.
- `sims/overview-map.html`: the chapter map on the Overview page (`map3d` data at the top: one column per part, one node per chapter; no source box).
- `sims/lib/md.js`: small Lennard-Jones MD engine (reduced units; velocity Verlet, periodic box, Verlet list with skin built from a cell list, thermostats none/rescale/Berendsen/Nosé–Hoover/Langevin, virial pressure, unwrapped coordinates) plus canvas drawing helpers. Used by the reels `lj-phases` and `thermostats`; `nve-timestep`, `rdf-msd` and `vacancy-walk` carry their own 3D models inline. Its physics was checked against known limits (forces vs finite differences, energy error ∝ Δt², canonical temperature fluctuations, Maxwell–Boltzmann, MSD = 4Dt).
- `sims/*.png`: screenshot of each simulation, used in the PDF.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- **House style (owner's rule, December 2026):** few, short, plain sentences with details collapsed, 3D concept maps, 3D reels; follow `books/_template/STYLE.md` (text rules, chapter skeleton, maps, reels, checks). Where an older rule below asks for longer prose or another chapter order (visible Summary, Key terms or Check yourself sections), STYLE.md wins: per section one lead sentence, one equation and its reel, the rest in one collapsed Details callout.

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`.
- Keep math in `$...$`.
- Teach one idea at a time, plain words first, then the equation, then a simulation that shows it working.
- Prefer one combined simulation per chapter that runs the chapter's key experiment, plus a summary table that compares the cases side by side.
- Chapter order: key question in **bold** → sections → concept map → simulation (in `## Explore: ...` or next to the section it illustrates) → `## How to check it` → `## Summary` (table comparing cases side by side) → `Remember` callout with 3 ideas → `## Key terms` → `## Check yourself` with a collapsed answer.
- Long derivations go in `::: {.callout-note collapse="true"}` titled `## Derivation: ...`.
- Concept maps: at least one per chapter (the Overview also has `map-big-picture`), showing what the ideas share and where they differ; 3D maps drawn by `sims/lib/map3d.js` from a data list (STYLE.md, section 2), embedded with the sim shortcode, caption starting "Concept map: ...", PNG from `tools/screenshots.py`.
- PDF safety: math only in `$...$` / `$$...$$ {#eq-...}`; `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{...}`; no custom macros; no raw HTML in `.qmd`; avoid exotic Unicode in text and in sim captions (captions become plain PDF text).
- Links to other books: when a topic is explained in another book, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`, link text `Book title, Chapter title`); use the book root only when the whole book is meant.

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
~/.venvs/viscotools/bin/python tools/screenshots.py            # refresh all PNGs (about 2 minutes: live sims wait to evolve)
~/.venvs/viscotools/bin/python tools/screenshots.py rdf-msd    # one page only
```
