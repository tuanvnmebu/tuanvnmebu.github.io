# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/<folder-name>/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. The language of the book content is set per project (ask if unclear; default English).

## This project

- **Subject:** *Fluid–Structure Interaction: ALE, coupling strategies, added mass and immersed methods*. Three parts, 12 chapters: A. The problem (1–4), B. Coupling (5–9), C. Beyond body-fitted meshes (10–12). Book content in English.
- **Reader and purpose:** the owner, a PhD student building an immersed FSI solver on MFEM for heart valves and studying blood clots in flow (also with lattice Boltzmann). The aim is **understanding, not code**: no code listings. Derive the key equations (long derivations in collapsed `## Derivation: ...` callouts), explain every term, state assumptions, so the owner can direct a coding assistant and judge whether its results are right. Algorithms may appear as short numbered steps in words and math.
- **`## How to check it`:** every chapter has this section just before the Summary: verification tests, limits to recover, interface energy and momentum balance, convergence of interface iterations, time-step and mesh convergence, orders of magnitude, typical mistakes and their symptoms. It matters most to this reader.
- **Outline:** `CONTENT-PLAN.md` (not published): file, sections, key equations, concept map, simulation spec and sources per chapter.
- **Sources:** standard texts and papers listed in `index.qmd` (Sources and further reading). Write in our own words; cite only works whose authors, title and year are certain; never present invented numbers as benchmark data.
- **Status:** all 12 chapters written (December 2026), each with one simulation and one concept map; Overview with chapter map and big-picture map. Deviations from the outline are listed at the end of `CONTENT-PLAN.md`. HTML render is clean and the PDF compiles.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes. Items marked TODO need filling in.
- `index.qmd`: the Overview (chapter 0) with the clickable map of the notes.
- `01-…qmd` to `12-…qmd`: the chapters. `_example-chapter.qmd`: pattern chapter from the template (not part of the book).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: standalone interactive simulations. `sims/example-decay.html` is the reference for the house style.
- `sims/lib/plot.js`, `sims/lib/sim.css`: shared plotting helper and styles. New simulations must use them.
- `sims/lib/cmap.js`, `sims/lib/cmap.css`: concept-map helper (boxes and connectors from a data list) used by `sims/map-*.html`.
- `sims/*.png`: screenshot of each simulation, used in the PDF.
- `sims/overview-map.html`: the map on the Overview page. Edit `ROOT`, `SOURCE` and `COLS` at the top.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`.
- Keep math in `$...$`.
- Teach one idea at a time, plain words first, then the equation, then a simulation that shows it working.
- Chapter order: opening key question in **bold** → concept map → sections → one combined interactive simulation (`## Explore: ...`) → `## How to check it` → `## Summary` table comparing cases side by side → `Remember` callout (3 ideas) → `## Key terms` → `## Check yourself` with a collapsed answer.
- **Concept maps:** at least one per chapter, near the start or where ideas branch: a tree or side-by-side comparison showing the common root, what is shared and what differs, and links to earlier chapters (and other books). Static SVG in `sims/map-<topic>.html`, drawn with `sims/lib/cmap.js` + `sims/lib/cmap.css` (same fonts and colours as the overview map), embedded with the sim shortcode, caption starting "Concept map: ...". Boxes may link to chapter pages (`href: 'NN-name.html'`). Where natural, add a one-sentence "Same or different?" callout (`callout-tip`) stating the shared core. The overview has a `## The big picture` map (`map-big-picture`).
- PDF safety: math in `$...$` / `$$...$$ {#eq-...}`, `\boldsymbol` (never `\bm`), `\mathrm{d}`, `\operatorname{tr}`; no custom macros, no raw HTML in `.qmd`; inside pipe tables write `\vert` instead of `|` in math. Links to other books: when a topic is explained in another book, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`, link text `Book title, Chapter title`); use the book root only when the whole book is meant.

## Simulation conventions

- Start from `sims/example-decay.html`. Use `plot()` and `legend()` from `sims/lib/plot.js` and the classes in `sims/lib/sim.css`.
- Text must be clearly legible: at least 14 px, dark ink, no pale grey labels.
- Animate the physical mechanism when it helps (a drawing that moves together with a graph traced live).
- Every simulation needs a PNG: add any clicks it needs to `ACTIONS` in `tools/screenshots.py`, then run it (concept maps `map-*` are shot at 920 px wide).
- Check the physics against a hand calculation or a known limit (the chapter text quotes these checks); say in the caption when a model is reduced or illustrative.
- Animations use `requestAnimationFrame` and pause when the page is hidden; keep grids small.
- When adding a chapter, also add its box to `COLS` in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs: quarto install tinytex)
python tools/screenshots.py    # refresh PNGs (needs: pip install playwright && playwright install chromium)
```
