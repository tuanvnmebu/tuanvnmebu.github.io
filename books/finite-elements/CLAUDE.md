# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/<folder-name>/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. The language of the book content is set per project (ask if unclear; default English).

## This project

- **Subject:** *Numerical Methods and Finite Elements: From floating point to nonlinear solids and incompressible flow*. Three parts, 14 chapters: A. Numerical foundations (1–5), B. Finite element fundamentals (6–10), C. Advanced topics (11–14). Published at `https://tuanvnmebu.github.io/finite-elements/`.
- **Reader and purpose:** the owner, a PhD student in computational mechanics (blood clots, cardiovascular FSI with an immersed solver on MFEM, electromigration). The goal is **understanding, not code**: derive the key equations, know what each term and each algorithm does and why, and be able to judge whether a code or a coding assistant gives right or wrong results. **No code listings.** An algorithm may appear as short numbered steps in words and math; a command or option name only inline, where recognising it matters.
- **Outline:** `CONTENT-PLAN.md` (not published) holds the chapter table (sections, key equations, simulation spec, sources), the label prefixes for equations and tables (`eq-fp-...`, `tbl-fp-...`, one prefix per chapter), the shared notation, the concept-map specs and the hand values used to check each simulation.
- **"How to check it":** every chapter has a section `## How to check it` just before the Summary: verification tests, limits that must be recovered, conservation or symmetry checks, convergence checks, expected orders of magnitude, typical mistakes and their symptoms. This is the section that matters most to the reader; keep it concrete.
- Concept maps: at least one per chapter (the Overview also has `map-big-picture`), showing what the ideas share and where they differ; 3D maps drawn by `sims/lib/map3d.js` from a data list (STYLE.md, section 2), embedded with the sim shortcode, caption starting "Concept map: ...", PNG from `tools/screenshots.py`.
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
- `sims/*.html`: the **reels** (dark animated 3D panels, `sims/lib/reel.js` + `reel.css`) and the concept maps `sims/map-*.html` (`sims/lib/map3d.js` + `map3d.css`). The engines are copies of the masters in the repository's `tools/simlib/` (edit the masters, then `bash tools/sync_simlib.sh`). `sims/lib/plot.js`, `sim.css`, `cmap.js` remain only for the template's example page.
- `sims/overview-map.html`: the chapter map on the Overview page (`map3d` data at the top: one column per part, one node per chapter; no source box).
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
- Open with the key question in **bold**; then a concept map (see above); long derivations in a collapsed `callout-note` titled `## Derivation: ...`.
- Before the Summary: `## How to check it`. Then `## Summary` with a side-by-side table and a `Remember` callout (3 ideas).
- End every chapter with a "Key terms" table and a "Check yourself" question with a collapsed answer callout.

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
python tools/screenshots.py    # refresh PNGs (needs: pip install playwright pillow && playwright install chromium)
```
