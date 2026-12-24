# Project notes for Claude Code

This folder is one **book** ("Viscoelasticity", a Quarto book project) inside the owner's home-page repository `tuanvnmebu/tuanvnmebu.github.io`. It produces a website with interactive simulations plus a PDF. It has no repository or workflow of its own: it is published together with the home page and the other books by the workflow at the repository root (`tools/build_all.sh`), at `https://tuanvnmebu.github.io/viscoelasticity/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **All content in the book itself must be in English.**

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: book settings, chapter order (grouped in parts A, B, C), PDF fonts and sizes.
- `index.qmd`: the Overview (chapter 0) with the clickable map of the notes.
- `00-*.qmd` … `11-*.qmd`: chapters 1–11 (there is no `02-*.qmd`: that chapter was merged into `01-elastic-viscous.qmd`; `11-clot-experiments.qmd` is the blood-clot experiments chapter).
- `authoring-guide.qmd`: appendix with syntax for authors.
- `styles.css`: website fonts and sizes. `mathjax-font.html`: website math font (default LaTeX-style; STIX Two optional).
- `figures/`: static figures. `figures/models-source.html` is the source of `figures/models.png`.
- `sims/*.html`: the **reels** (dark animated 3D panels, `sims/lib/reel.js` + `reel.css`) and the concept maps `sims/map-*.html` (`sims/lib/map3d.js` + `map3d.css`). The engines are copies of the masters in the repository's `tools/simlib/` (edit the masters, then `bash tools/sync_simlib.sh`). `sims/lib/plot.js`, `sim.css`, `cmap.js` remain only for the template's example page.
- `sims/overview-map.html`: the chapter map on the Overview page (`map3d` data at the top: one column per part, one node per chapter; no source box).
- `sims/*.png`: screenshot of each simulation, used in the PDF instead of the interactive version.
- `_extensions/sim/`: the `{{< sim file="name" height="500" caption="..." >}}` shortcode.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Conventions

- **House style (owner's rule, December 2026):** few, short, plain sentences with details collapsed, 3D concept maps, 3D reels; follow `books/_template/STYLE.md` (text rules, chapter skeleton, maps, reels, checks). Where an older rule below asks for longer prose or another chapter order (visible Summary, Key terms or Check yourself sections), STYLE.md wins: per section one lead sentence, one equation and its reel, the rest in one collapsed Details callout.
- Reels (STYLE.md, section 3): a moving 3D scene of the mechanism, formulas in thin boxes with live values, a player with scenes, at most two sliders, smooth motion; numbers computed live, stated in a comment at the top of the script and quoted in the chapter. Formulas: `node tools/tex/render.cjs books/viscoelasticity <page>` from the repository root; check a page with `~/.venvs/viscotools/bin/python tools/sim_check.py books/viscoelasticity/sims/<page>.html --t 3 12 20`.
- Each chapter: label `{#sec-...}` on the title, numbered equations `{#eq-...}`, a "Key terms" table, and a "Check yourself" question with a collapsed answer callout.
- Cross-reference with `@sec-...`, `@eq-...`, `@fig-...`, `@tbl-...`.
- Keep math in `$...$`.
- A new simulation needs both `sims/name.html` and `sims/name.png`. After changing any simulation, the overview map (`sims/overview-map.html`), or `figures/models-source.html`, regenerate the screenshots with `python tools/screenshots.py`.
- Adding a chapter: create the `.qmd`, add it to the right part in `_quarto.yml`, and add its node to its part in `sims/overview-map.html` (map3d data at the top).

## Commands

```bash
quarto preview            # live preview
quarto render --to html   # quick website build into _book/
quarto render             # website + PDF (needs TinyTeX: quarto install tinytex)
python tools/screenshots.py   # refresh PNG fallbacks (needs: pip install playwright && playwright install chromium)
```

## Current state and focus

- Published from `books/viscoelasticity/` of the repo `tuanvnmebu/tuanvnmebu.github.io`, site https://tuanvnmebu.github.io/viscoelasticity/. Every push to `main` rebuilds and redeploys the whole site (about 2 minutes); check the live site after deploy. The old repo `tuanvnmebu/viscoelasticity` is archived and its Pages are turned off.
- The owner's research focus is **blood clots** (and blood flow). Chapters 1–2 use blood-clot examples in text and simulations (`sims/stress-strain.html`, `sims/elastic-viscous-lab.html`); later chapters still follow Roylance's polymer examples. Clot moduli in the simulations are illustrative, not from a specific paper.
- The old molecular chapter (`02-molecular.qmd`) was removed and condensed into the section `#sec-origin` at the end of chapter 2; its figure is `figures/three-regimes.svg` (PNG made by `tools/screenshots.py`).
- Simulation frames get a `?v=<build time>` tag (in `_extensions/sim/sim.lua`) so browsers always load the latest version.
- Concept maps: at least one per chapter (the Overview also has `map-big-picture`), showing what the ideas share and where they differ; 3D maps drawn by `sims/lib/map3d.js` from a data list (STYLE.md, section 2), embedded with the sim shortcode, caption starting "Concept map: ...", PNG from `tools/screenshots.py`.

## Local setup on the owner's machine (WSL, no sudo)

- Quarto: installed in `~/opt/quarto`, linked as `~/.local/bin/quarto`.
- Playwright for screenshots: virtual environment `~/.venvs/viscotools`. Run `~/.venvs/viscotools/bin/python tools/screenshots.py`.
- `gh` is logged in as `tuanvnmebu`. TinyTeX is not installed locally; the PDF is built by GitHub Actions.
