# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository `tuanvnmebu/tuanvnmebu.github.io`. It produces a website with embedded simulations plus a PDF. It has no repository or workflow of its own: it is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/continuum-elasticity/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **The book content is in English.**

## This project

- **Subject:** *Continuum Mechanics: Foundations and Linear Elasticity*. Four parts, 20 chapters: A. Mathematical toolkit (1–4), B. The continuum framework (5–8), C. Linear elasticity (9–14), D. Further solid mechanics (15–20: plates and shells, waves, contact, fracture, plasticity, poroelasticity; source `main.pdf` only). Hyperelasticity and viscoelasticity are in the owner's other notes.
- **Running example:** blood, clots and vessels. Every simulation is staged in a blood-and-clot scene (see `CONTENT-PLAN.md`, *Running example*).
- **Source:** the owner's own book, LaTeX in `_source/` (`_source/chapters/*.tex`, macros in `_source/main.tex`, figures visible in `_source/main.pdf`). `_source/` is git-ignored and never published (names starting with `_` are skipped by Quarto). The owner holds the copyright, so rewording and reusing it is fine.
- **What each chapter contains:** `CONTENT-PLAN.md`. It is the approved outline: sections, key equations, the simulation spec, summary table, key terms and check-yourself question. Follow it; propose changes to the owner instead of silently departing from it.
- **Status (2026-12-08):** all 20 chapters are written, each with its simulation, concept tree, "How to check it" section and PNGs; the website and the PDF build without warnings. Further changes are revisions requested by the owner.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Work chapter by chapter. After each chapter: build the simulation, take its screenshot, run `quarto render --to html`, and show the owner before going on.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes. The `repo-url` lines are commented out; uncomment them for "Edit this page" links.
- `index.qmd`: the Overview (chapter 0) with the clickable map, the four ingredients, notation and source.
- `01-…qmd` to `14-…qmd`: chapters (stubs until written).
- `_example-chapter.qmd`: example chapter showing every building block. Use it as the pattern. Not part of the book.
- `CONTENT-PLAN.md`: the approved outline (not published).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: standalone interactive simulations. `sims/example-decay.html` is the reference for the house style.
- `sims/lib/plot.js`, `sims/lib/sim.css`: shared plotting helper and styles. New simulations must use them.
- `sims/lib/bio.js`: shared drawings for the blood-and-clot scenes (clot, fibrin network and fibres, red cells, platelets, vessel walls, arrows, steel coil springs, supports). `sims/tensor-map.html` is the reference for a scene.
- `sims/lib/tree.js` and `sims/map-*.html`: concept trees ("how the ideas connect"), drawn in the style of the overview map. `sims/map-tensors.html` is the reference.
- `references.bib`, `references.qmd`: verified bibliography and the References page. Cite with `@key`; only keys that exist in the file.
- `sims/*.png`: screenshot of each simulation, used in the PDF.
- `sims/overview-map.html`: the map on the Overview page (`ROOT`, `SOURCE`, `COLS` at the top). Already filled in and linked to every chapter.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `figures/`: static figures (PNG). Figure sources drawn as HTML/SVG go in `figures/src/` and are listed in `FIGURES` in `tools/screenshots.py`.
- `tools/screenshots.py`: regenerates the PNGs.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Chapter conventions

- Title with a label `{#sec-...}` (already in each stub); numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-`. Cross-reference only chapters that exist on this site (see the table in `CONTENT-PLAN.md`); anything else in the source book is "further reading", without a link.
- Keep math in `$...$`. Teach one idea at a time: plain words first, then the equation, then a simulation that shows it working.
- One combined simulation per chapter, in the `## Explore: …` section (move it earlier if it fits better next to one section), plus a summary table that compares the cases side by side.
- Remove the "Draft" callout and the stub comments when a chapter is written.
- One concept tree per chapter (`sims/map-<topic>.html`, embedded with the `sim` shortcode at the start of `## Summary`): show how the chapter's ideas connect and what is the same or different between the cases (tags `same` / `differs` or a short custom tag). A second tree may go inside the chapter when a comparison is the point of a section. Keep trees to at most 4 columns and lines short, so text stays at least 14 px.
- Before `## Summary`, a `## How to check it` section (4–6 bullets): limits the result must recover, balance or convergence checks, expected magnitudes with numbers, typical mistakes and their symptoms.
- End every chapter with a "Remember" callout (3 ideas), a "Key terms" table, a short "Further reading" paragraph citing `references.bib`, and a "Check yourself" question with a collapsed answer callout.
- Box key equations with `\boxed{...}`, and give the symbolic and index forms side by side where both help, as in `main.pdf`.

### Translating the LaTeX source

Expand the book's macros to plain LaTeX that works in both MathJax and the PDF:

| Book macro | Write |
|---|---|
| `\vv{u}`, `\ten{\sigma}` | `\boldsymbol{u}`, `\boldsymbol{\sigma}` (not `\bm`) |
| `\tenfour{C}` | `\mathbb{C}` |
| `\mat{K}` | `\mathbf{K}` |
| `\dd` | `\mathrm{d}` |
| `\pd{a}{b}`, `\pdt{a}`, `\Dt{a}` | `\frac{\partial a}{\partial b}`, `\frac{\partial a}{\partial t}`, `\frac{D a}{D t}` |
| `\divg`, `\grd`, `\lap` | `\nabla\cdot`, `\nabla`, `\nabla^2` |
| `\tr`, `\dev`, `\sym` | `\operatorname{tr}`, `\operatorname{dev}`, `\operatorname{sym}` |
| `\si{\micro\meter}`, `\,MPa` | `$\mu$m` in text; `\,\text{MPa}` inside math |

Map the book's boxes to Quarto callouts:

| Book box | Quarto |
|---|---|
| `keybox` (key result) | `::: {.callout-important}` with title `## Key result` (or the box's own title) |
| `derivbox` (derivation) | `::: {.callout-note collapse="true"}` with title `## Derivation: …` |
| `intbox` (physical meaning) | `::: {.callout-tip}` with title `## Physical meaning` (or the box's title) |
| `appbox` (application) | `::: {.callout-note .app}` with title `## Application: …` (green) |
| `warnbox` (pitfall) | `::: {.callout-warning}` with title `## Pitfall: …` |
| `exbox` + `\exstep` (worked example) | `## Worked example: …` section; problem statement in a `::: {.callout-note .example}` (purple); each step as a bold lead-in paragraph (**Set-up.** …) |
| `concepts` list | pick one for "Check yourself"; others may become extra questions in a collapsed callout |
| answer to "Check yourself" | `::: {.callout-tip .answer collapse="true"}` with title `## Show answer` |

The colours (set in `styles.css`) follow `main.pdf`: key result navy, derivation grey, physical meaning orange, pitfall red, application green, worked example and answer purple.

Tables: use Markdown pipe tables with a caption `: … {#tbl-…}`. Skip TikZ figures unless a figure is essential; then redraw it as a small HTML/SVG page in `figures/src/`, add it to `FIGURES` in `tools/screenshots.py`, and include the PNG. At most one or two static figures per chapter; the simulation is the main picture.

## Simulation conventions

- Start from `sims/example-decay.html`. Use `plot()` and `legend()` from `sims/lib/plot.js` and the classes in `sims/lib/sim.css`. Drawings of the mechanism (beam, bar, element, grid) may be plain SVG, or drawn with the `extra` hook of `plot()`.
- Draw the blood-and-clot scene with `sims/lib/bio.js` (call `bioDefs()` once), so every simulation shares the same realistic look as the viscoelasticity notes.
- Text must be clearly legible: at least 14 px, dark ink, no pale grey labels.
- Animate the physical mechanism when it helps (a drawing that moves together with a graph traced live).
- The spec of each simulation (controls, readouts, formulas) is in `CONTENT-PLAN.md`. Check the numbers against a hand calculation before showing the owner.
- Every simulation needs a PNG: add any clicks it needs to `ACTIONS` in `tools/screenshots.py`, then run it.
- If a chapter is added later, also add its box to `COLS` in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs: quarto install tinytex)
python tools/screenshots.py    # refresh PNGs (needs: pip install playwright && playwright install chromium)
python tools/screenshots.py mohr-circle   # one simulation only
```

## Publishing

- Nothing to set up: every push to `main` of `tuanvnmebu/tuanvnmebu.github.io` runs the root workflow, which builds the home page and every book with `tools/build_all.sh` and deploys them (about 2 minutes). Check the live site after deploy.
- To check the whole site locally, from the repository root: `bash tools/build_all.sh --html`, then open `_site/index.html`.
- `_source/` is ignored by this folder's `.gitignore` and must never be committed.
