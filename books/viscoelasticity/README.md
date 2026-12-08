# Viscoelasticity

Study notes on linear viscoelasticity with interactive simulations, built with [Quarto](https://quarto.org).
Every push to `main` rebuilds the website and the PDF and publishes them to GitHub Pages.

## Structure

```
_quarto.yml               book settings, chapter order, PDF fonts
index.qmd                 Overview (chapter 0) with the map of the notes
00-…10-*.qmd              Chapters 1–10, grouped in Parts A, B, C
authoring-guide.qmd       Appendix: how to write chapters
styles.css                website fonts and sizes
mathjax-font.html         website math font
figures/                  static figures
sims/                     interactive simulations (.html) + screenshots for the PDF (.png)
sims/lib/                 shared plotting code and styles for the simulations
_extensions/sim/          the {{< sim >}} shortcode
.github/workflows/        automatic build and publish
```

## Work locally

```bash
quarto preview            # live preview in the browser
quarto render             # build website + PDF into _book/
```

See the authoring guide appendix for Markdown, math, figures and simulations.

## Source and copyright

- **Source:** D. Roylance, *Engineering Viscoelasticity*, Department of Materials Science and Engineering, Massachusetts Institute of Technology, 2001. Copyright of the original material remains with its author.
- **These notes:** © 2026 Anh Tuan Le, Department of Mechanical Engineering, Binghamton University, Binghamton, NY, USA. All rights reserved.
