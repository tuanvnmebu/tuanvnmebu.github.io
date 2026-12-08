# Project notes for Claude Code

This folder is a **Quarto book** ("Viscoelasticity"): a website with interactive simulations, plus a PDF version. It is published to GitHub Pages by `.github/workflows/publish.yml` on every push to `main`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **All content in the book itself must be in English.**

## Layout

- `_quarto.yml`: book settings, chapter order (grouped in parts A, B, C), PDF fonts and sizes.
- `index.qmd`: the Overview (chapter 0) with the clickable map of the notes.
- `00-*.qmd` … `10-*.qmd`: chapters 1–10 (there is no `02-*.qmd`: that chapter was merged into `01-elastic-viscous.qmd`).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes. `mathjax-font.html`: website math font (default LaTeX-style; STIX Two optional).
- `figures/`: static figures. `figures/models-source.html` is the source of `figures/models.png`.
- `sims/*.html`: standalone interactive simulations; `sims/lib/plot.js` and `sims/lib/sim.css` are shared by them.
- `sims/*.png`: screenshot of each simulation, used in the PDF instead of the interactive version.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Conventions

- Each chapter: label `{#sec-...}` on the title, numbered equations `{#eq-...}`, a "Key terms" table, and a "Check yourself" question with a collapsed answer callout.
- Cross-reference with `@sec-...`, `@eq-...`, `@fig-...`, `@tbl-...`.
- Keep math in `$...$`.
- A new simulation needs both `sims/name.html` and `sims/name.png`. After changing any simulation, the overview map (`sims/overview-map.html`), or `figures/models-source.html`, regenerate the screenshots with `python tools/screenshots.py`.
- Adding a chapter: create the `.qmd`, add it to the right part in `_quarto.yml`, and add a box to the `COLS` list in `sims/overview-map.html`.

## Commands

```bash
quarto preview            # live preview
quarto render --to html   # quick website build into _book/
quarto render             # website + PDF (needs TinyTeX: quarto install tinytex)
python tools/screenshots.py   # refresh PNG fallbacks (needs: pip install playwright && playwright install chromium)
```

## Current state and focus

- Published: repo `tuanvnmebu/viscoelasticity`, site https://tuanvnmebu.github.io/viscoelasticity/. Every push to `main` redeploys (about 2 minutes).
- The owner's research focus is **blood clots** (and blood flow). Chapters 1–2 use blood-clot examples in text and simulations (`sims/stress-strain.html`, `sims/elastic-viscous-lab.html`); later chapters still follow Roylance's polymer examples. Clot moduli in the simulations are illustrative, not from a specific paper.
- The old molecular chapter (`02-molecular.qmd`) was removed and condensed into the section `#sec-origin` at the end of chapter 2; its figure is `figures/three-regimes.svg` (PNG made by `tools/screenshots.py`).
- Simulation frames get a `?v=<build time>` tag (in `_extensions/sim/sim.lua`) so browsers always load the latest version.
- Workflow: commit and push after each finished task, without asking, with a short commit message in English; verify the live site after deploy. Still ask first before: deleting files or repositories, archiving a repository or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push). Only one Claude Code session works in this repository at a time.

## Local setup on the owner's machine (WSL, no sudo)

- Quarto: installed in `~/opt/quarto`, linked as `~/.local/bin/quarto`.
- Playwright for screenshots: virtual environment `~/.venvs/viscotools`. Run `~/.venvs/viscotools/bin/python tools/screenshots.py`.
- `gh` is logged in as `tuanvnmebu`. TinyTeX is not installed locally; the PDF is built by GitHub Actions.
