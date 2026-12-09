# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/<folder-name>/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. The language of the book content is set per project (ask if unclear; default English).

## This project

- **Subject:** *Numerical Methods and Finite Elements: From floating point to nonlinear solids and incompressible flow*. Three parts, 14 chapters: A. Numerical foundations (1–5), B. Finite element fundamentals (6–10), C. Advanced topics (11–14). Published at `https://tuanvnmebu.github.io/finite-elements/`.
- **Reader and purpose:** the owner, a PhD student in computational mechanics (blood clots, cardiovascular FSI with an immersed solver on MFEM, electromigration). The goal is **understanding, not code**: derive the key equations, know what each term and each algorithm does and why, and be able to judge whether a code or a coding assistant gives right or wrong results. **No code listings.** An algorithm may appear as short numbered steps in words and math; a command or option name only inline, where recognising it matters.
- **Outline:** `CONTENT-PLAN.md` (not published) holds the chapter table (sections, key equations, simulation spec, sources), the label prefixes for equations and tables (`eq-fp-...`, `tbl-fp-...`, one prefix per chapter), the shared notation, the concept-map specs and the hand values used to check each simulation.
- **"How to check it":** every chapter has a section `## How to check it` just before the Summary: verification tests, limits that must be recovered, conservation or symmetry checks, convergence checks, expected orders of magnitude, typical mistakes and their symptoms. This is the section that matters most to the reader; keep it concrete.
- **Concept maps:** the Overview has a `## The big picture` diagram (`sims/map-big-picture.html`) and every chapter has at least one concept map (`sims/map-<topic>.html`) near the start or where the ideas branch: a common root, what is shared, what differs, links to earlier chapters. They are static SVG drawn with `sims/lib/cmap.js` (same fonts, colours and boxes as `sims/overview-map.html`), embedded with the sim shortcode and a caption starting "Concept map: ...", with a PNG like any simulation. No Mermaid, no raw HTML. Next to the map, one sentence or a small `Same or different?` callout states the shared core. The map shows structure; the summary table compares properties.
- **Other books of the series:** when a topic is explained in another book, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`, link text `Book title, Chapter title`); use the book root only when the whole book is meant. Do not repeat their content: hyperelastic models, parallel solvers and FSI coupling live there.
- **PDF safety:** GitHub Actions builds the PDF with xelatex, and one LaTeX error stops the deploy of the whole site. Use `\boldsymbol` (never `\bm`), `\mathbb`, `\mathrm{d}`, `\operatorname{tr}`; multi-line equations as `aligned`; no `\newcommand`; no raw HTML in `.qmd` except the sim shortcode; no emoji.
- **Status:** all 14 chapters written, each with a concept map, one interactive simulation and its PNG. Simulation values are checked against hand calculations listed in `CONTENT-PLAN.md`; where a value is illustrative the caption says so. The full PDF was test-built locally with the system TeX Live xelatex (`/usr/bin/xelatex`, 171 pages, no errors) in a copy of this folder.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes. Items marked TODO need filling in.
- `index.qmd`: the Overview (chapter 0) with the clickable map of the notes.
- `01-…qmd` to `14-…qmd`: the chapters. `_example-chapter.qmd`: the template's example chapter (not part of the book).
- `CONTENT-PLAN.md`: the outline (not published).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: standalone interactive simulations. `sims/example-decay.html` is the reference for the house style.
- `sims/lib/plot.js`, `sims/lib/sim.css`: shared plotting helper and styles. New simulations must use them.
- `sims/*.png`: screenshot of each simulation, used in the PDF.
- `sims/overview-map.html`: the map on the Overview page. Edit `ROOT`, `SOURCE` and `COLS` at the top.
- `sims/map-*.html`: concept maps (static SVG) drawn with `sims/lib/cmap.js`; `sims/map-big-picture.html` is the one on the Overview.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`.
- Keep math in `$...$`.
- Teach one idea at a time, plain words first, then the equation, then a simulation that shows it working.
- Prefer one combined simulation per chapter that runs the chapter's key experiment, plus a summary table that compares the cases side by side.
- Open with the key question in **bold**; then a concept map (see above); long derivations in a collapsed `callout-note` titled `## Derivation: ...`.
- Before the Summary: `## How to check it`. Then `## Summary` with a side-by-side table and a `Remember` callout (3 ideas).
- End every chapter with a "Key terms" table and a "Check yourself" question with a collapsed answer callout.

## Simulation conventions

- Start from `sims/example-decay.html`. Use `plot()` and `legend()` from `sims/lib/plot.js` and the classes in `sims/lib/sim.css`.
- Text must be clearly legible: at least 14 px, dark ink, no pale grey labels.
- Animate the physical mechanism when it helps (a drawing that moves together with a graph traced live).
- Every simulation needs a PNG: add any clicks it needs to `ACTIONS` in `tools/screenshots.py`, then run it.
- When adding a chapter, also add its box to `COLS` in `sims/overview-map.html` and refresh `overview-map.png`.
- Concept maps: copy `sims/map-errors.html`, edit the `nodes`, `edges`, `bands` and `notes` lists (the format is described at the top of `sims/lib/cmap.js`).
- Iframe width in the book: 535 px (1024-px screen), 664 px (1280), at most 741 px. Sims must work across that range; set the shortcode height to the page height at 664 px plus about 10 px. Concept maps (700-unit viewBox, they scale) get the page height at 741 px.
- Screenshots on the owner's machine: `~/.venvs/viscotools/bin/python tools/screenshots.py <name>` must print `ok`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs: quarto install tinytex)
python tools/screenshots.py    # refresh PNGs (needs: pip install playwright && playwright install chromium)
```
