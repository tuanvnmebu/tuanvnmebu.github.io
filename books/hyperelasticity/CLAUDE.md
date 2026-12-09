# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded simulations plus a PDF. It is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/hyperelasticity/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **The book content is in English.**

## This project

- **Subject:** *Hyperelasticity: large-deformation elasticity for soft tissue and vessel walls*. Three parts, 7 chapters: A. Large deformation (1–3: why small strain fails, kinematics, stress measures), B. Hyperelastic models (4–6: strain energy and neo-Hookean, incompressibility and closed-form tests, arterial walls and the HGO model), C. Into the simulation (7: tangent, Newton, locking, the wall in FSI, prestress, thick-tube verification, checklist).
- **Reader and purpose:** the owner, a PhD student in computational mechanics (blood clots, cardiovascular FSI with an immersed solver on MFEM). The goal is **understanding, not code**: derive the key equations, explain every term and assumption, and give concrete tests to judge whether a coding assistant's implementation and results are right. No code listings; an algorithm may appear as numbered steps in words and math; a library class or option name may appear inline in backticks only where recognising it matters.
- **Scope:** only what serves vessel walls and clots. No statistical chain theory, no Mullins effect, no long fitting theory, instabilities only as a remark. Rate effects are left to the Viscoelasticity book, small-strain basics to Continuum Mechanics, discretisation to Finite Elements, coupling to FSI (link to the exact chapter, see Chapter conventions).
- **Outline:** `CONTENT-PLAN.md` (file, sections, key equations, concept map, simulation spec, sources per chapter).
- **Status:** all 7 chapters and the Overview are written, each with its concept map and simulation; every `sims/*.html` has its `.png`; `quarto render --to html` runs without warnings.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: title, author, footer, chapter order in parts, PDF fonts and sizes.
- `index.qmd`: the Overview: what and why, the big-picture concept map, the chapter map, parts, how to use, notation, sources.
- `01-…qmd` to `07-…qmd`: the chapters.
- `_example-chapter.qmd`: example chapter showing every building block (not part of the book).
- `CONTENT-PLAN.md`: the outline (not published).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes (Times-style STIX Two). `mathjax-font.html`: matching math font.
- `sims/*.html`: standalone interactive simulations. `sims/example-decay.html` is the reference for the house style.
- `sims/map-*.html`: static concept maps (one per chapter plus `map-big-picture` on the Overview), drawn with `sims/lib/cmap.js`.
- `sims/lib/plot.js`, `sims/lib/sim.css`: shared plotting helper and styles. New simulations must use them. `sims/lib/cmap.js`: boxes, groups and arrows for concept maps (usage notes at the top of the file).
- `sims/*.png`: screenshot of each simulation and map, used in the PDF.
- `sims/overview-map.html`: the chapter map on the Overview page. Edit `ROOT`, `SOURCE` and `COLS` at the top.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `tools/screenshots.py`: regenerates the PNGs (`ACTIONS` for clicks before a shot; maps are shot 1000 px wide).

## Chapter conventions

- Title with a label `{#sec-...}`; numbered display equations `{#eq-...}`; cross-references with `@sec-`, `@eq-`, `@fig-`, `@tbl-` inside this book only. Other books of the site: when a topic is explained in another book, give a short recap and link to the exact chapter page (`https://tuanvnmebu.github.io/<book>/<NN-name>.html`, link text `Book title, Chapter title`); use the book root only when the whole book is meant.
- Order in every chapter: opening line with the key question in **bold** → concept map → a "Same or different?" callout (`callout-tip`) stating the shared core → sections → one interactive simulation (`## Explore: …`, or next to the section it illustrates) → `## How to check it` → `## Summary` with a side-by-side table → `Remember` callout (3 ideas) → `## Key terms` table → `## Check yourself` with a collapsed answer.
- Plain words first, then the equation, then the meaning of every term and the assumptions. Long derivations go in `::: {.callout-note collapse="true"}` titled `## Derivation: …`.
- **`## How to check it`** (just before the Summary) is the most important section for this reader: verification tests, limits that must be recovered, symmetry and conservation checks, convergence checks, expected orders of magnitude, typical mistakes and their symptoms.
- Numbers: only values we are confident of; otherwise qualitative, or marked illustrative. Every number in the text and in a simulation is checked against a hand calculation.
- PDF safety (xelatex): math in `$...$` and `$$...$$ {#eq-...}`; `\boldsymbol` (never `\bm`), `\mathbb`, `\mathrm{d}`, `\operatorname{...}`; multi-line equations as `\begin{aligned}`; no custom macros; no raw HTML in `.qmd` besides the sim shortcode; no exotic Unicode in text (– — · × ° are fine; degrees inside math as `^\circ`); sim captions plain ASCII text without math.
- Notation clashes resolved: $\lambda$ = stretch, $\lambda_{\mathrm L}$ = Lamé's first parameter; $\kappa$ = bulk modulus, $\kappa_{\mathrm f}$ = fibre dispersion; $p$ = hydrostatic pressure, $p_{\mathrm{in}}$ = luminal pressure.

## Concept maps

- Every chapter has at least one concept diagram near its start (a tree or side-by-side comparison) showing how the chapter's ideas descend from a common root, what is shared and what differs, and how it connects to earlier chapters and other books. The Overview has a "The big picture" map. The diagram shows structure; the Summary table shows properties.
- Draw it as a static SVG page `sims/map-<topic>.html` built with `sims/lib/cmap.js` in the style of `sims/overview-map.html` (STIX Two font, the same colours and boxes); short labels, text at least 14 px at the displayed size; boxes may link to chapter pages (`href: 'NN-name.html'`). Embed with the sim shortcode, caption starting "Concept map: ...". No Mermaid, no raw HTML in `.qmd`.
- Take its PNG with `tools/screenshots.py map-<topic>` and look at it: no text overlapping lines or other text.

## Simulation conventions

- Start from `sims/example-decay.html`. Use `plot()` and `legend()` from `sims/lib/plot.js` and the classes in `sims/lib/sim.css`. In `legend()`, wrap text containing `<sub>` in a single `<em style="font-style:normal">…</em>` so the flex layout does not split it.
- Text must be clearly legible: at least 14 px, dark ink, no pale grey labels.
- Animate the physical mechanism when it helps (a drawing that moves together with a graph traced live).
- Physics must be exact for the stated model (closed forms where they exist, otherwise a stated numerical method), and checked against a hand calculation; illustrative parameters are labelled as such in the page and the caption.
- Every simulation needs a PNG: add any clicks it needs to `ACTIONS` in `tools/screenshots.py`, then run it; it must print `ok`.
- Iframe heights in the `.qmd` are set to fit a 664–741 px content column (desktop); narrower screens scroll inside the frame.
- When adding a chapter, also add its box to `COLS` in `sims/overview-map.html` and refresh `overview-map.png`.

## Commands

```bash
quarto preview                 # live preview
quarto render --to html        # quick website build into _book/
quarto render                  # website + PDF (needs: quarto install tinytex)
~/.venvs/viscotools/bin/python tools/screenshots.py            # refresh all PNGs
~/.venvs/viscotools/bin/python tools/screenshots.py test-rig   # one simulation only
```
