# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/<folder-name>/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **The book content is in English.**

## This project

- **Subject:** *High-Performance Computing for Simulation: CPUs, GPUs, parallel programming and solvers at scale*. Three parts, 10 chapters: A. Hardware and performance (1–3), B. Parallel programming (4–6), C. Solvers and practice (7–10). Serves the owner's FSI work (MFEM + hypre/PETSc on CPU and GPU) and MD work (LAMMPS GPU/KOKKOS).
- **Reader and purpose:** the owner, a PhD student in computational mechanics. **Understanding, not code**: no code listings (no C/C++/CUDA/MPI/OpenMP programs, no shell or Slurm scripts, no CMake files). A directive, function or option name may appear inline in backticks only where recognising it is part of understanding, preferably in a table that explains it. Derive the key formulas step by step and state when they fail. The aim is that the owner can direct a coding assistant to build and run MFEM, PETSc, hypre and LAMMPS, and judge whether its results and performance numbers are right.
- **How to check it:** every chapter has a section `## How to check it` just before the Summary: concrete checks, expected orders of magnitude, typical mistakes and their symptoms. This section matters most to the reader.
- **Outline:** `CONTENT-PLAN.md` (not published): sections, equations and simulation spec per chapter. Finite element and solver basics live in the Numerical Methods and Finite Elements book: link to the exact chapter, do not repeat.
- **Hardware numbers** in text and sims are labelled "typical" or "illustrative" unless they are a well-known specification. The illustrative machines shared by the sims: CPU node 3 TFLOP/s FP64 and 300 GB/s; GPU 10 TFLOP/s FP64 and 2 TB/s; PCIe-class link 25 GB/s; network latency 2 µs and 10 GB/s.
- **Status:** all ten chapters, the overview, the simulations and the concept maps are written; a clean `quarto render --to html` has no warnings.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes. Items marked TODO need filling in.
- `index.qmd`: the Overview (chapter 0) with the clickable map of the notes.
- `01-performance.qmd` … `10-scaling.qmd`: the chapters. `_example-chapter.qmd`: pattern chapter from the template (ignored by Quarto).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: standalone interactive simulations. `sims/example-decay.html` is the reference for the house style.
- `sims/lib/plot.js`, `sims/lib/sim.css`: shared plotting helper and styles. New simulations must use them.
- `sims/*.png`: screenshot of each simulation, used in the PDF.
- `sims/overview-map.html`: the map on the Overview page. Edit `ROOT`, `SOURCE` and `COLS` at the top.
- `sims/map-*.html`: static concept maps drawn with `sims/lib/cmap.js` (boxes, trees, side-by-side comparisons).
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`.
- Keep math in `$...$`.
- Teach one idea at a time, plain words first, then the equation, then a simulation that shows it working.
- Prefer one combined simulation per chapter that runs the chapter's key experiment, plus a summary table that compares the cases side by side.
- Chapter order: bold key question → concept map → sections → one combined simulation (`## Explore: ...` or next to its section) → `## How to check it` → `## Summary` (comparison table) → `Remember` callout (3 ideas) → `## Key terms` → `## Check yourself` with a collapsed answer callout.
- **Concept maps:** every chapter has at least one static concept diagram (tree or side-by-side comparison) near the start or where ideas branch, showing what descends from a common root, what is shared and what differs, and how it connects to earlier chapters. It is a small page `sims/map-<topic>.html` drawn with `sims/lib/cmap.js` in the style of the overview map, embedded with the sim shortcode, caption starting "Concept map: ...". Boxes may link to chapter pages (`href: 'NN-name.html'`). Add a one-sentence "Same or different?" statement where natural. The Overview has a `## The big picture` map. Keep the summary table: the map shows structure, the table properties.
- PDF safety (xelatex builds the PDF on every push): `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{...}`; multi-line equations in `\begin{aligned}`; no `\newcommand`; no raw HTML in `.qmd`; no emoji. Cross-reference only inside this book; for other books, when a topic is explained there, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`, link text `Book title, Chapter title`); use the book root only when the whole book is meant.

## Simulation conventions

- Start from `sims/example-decay.html`. Use `plot()` and `legend()` from `sims/lib/plot.js` and the classes in `sims/lib/sim.css`.
- Text must be clearly legible: at least 14 px, dark ink, no pale grey labels.
- Animate the physical mechanism when it helps (a drawing that moves together with a graph traced live).
- Every simulation and concept map needs a PNG: add any clicks it needs to `ACTIONS` (and a page width to `WIDTH` for wide maps) in `tools/screenshots.py`, then run `~/.venvs/viscotools/bin/python tools/screenshots.py <name>`; it must print `ok`.
- When adding a chapter, also add its box to `COLS` in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs: quarto install tinytex)
python tools/screenshots.py    # refresh PNGs (needs: pip install playwright && playwright install chromium)
```
