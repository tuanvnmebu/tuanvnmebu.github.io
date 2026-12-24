# Project notes for Claude Code

This folder is one **book** (Quarto book project) inside the owner's home-page repository. It produces a website with embedded 3D concept maps and a few reels, plus a PDF. It is published with the home page and the other books by `tools/build_all.sh` at `https://tuanvnmebu.github.io/scientific-writing/`. See the root `CLAUDE.md`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. **The book content is in English.**

## This project

- **Subject:** *Writing a Research Paper*: structure, sentences, words, figures, tables, units, revision, submission, rebuttal and the NIH Specific Aims page, for computational-mechanics papers. Five parts, 12 chapters and two appendices: A. The paper as an argument (1 one message, 2 title and abstract); B. Section by section (3 introduction, 4 methods, 5 results, 6 discussion); C. Sentences and words (7 sentences and paragraphs, 8 words and grammar for a non-native writer); D. Figures, tables and units (9 figures, 10 tables, units, LaTeX); E. Revising, submitting, funding (11 revise, submit, respond; 12 Specific Aims). Appendix A: the **writing agent** (every rule of the book as one numbered rule set an AI assistant can follow); Appendix B: the **phrase bank** (sentence frames by section and function).
- **Reader and purpose:** the owner (PhD student in computational biomechanics; non-native English writer) and any AI writing assistant he gives the book to. Requested December 2026: "condensed and essential, so I can look at it later or hand it to an AI to follow from A to Z, like building my own writing agent".
- **Sources:** distilled notes in the owner's private toolkit `~/Paper_Writing_Toolkit/00_Distilled/` (01 structure and story; 02 sentences and paragraphs; 03 language of introduction and methods; 04 language of results, discussion and abstract; 05 figures, tables, units and submission), made from the PDFs and notes in `~/Paper_Writing_Toolkit/` (Whitesides 2004; Mensh and Kording 2017; Nature summary paragraph; Swales CARS; BioScience Writers Specific Aims; Gopen and Swan 1990; Strunk 1918; notes on Schimel 2012 and Pinker 2014; Glasman-Deal 2010; Rougier et al. 2014; Wilke; Tufte; NIST SP 811; booktabs; Nature and Elsevier artwork guides). That folder is private and never copied into this public repository.
- **Copyright:** everything in our own words; example sentences are original, about the owner's topics (platelet contraction, clots, FSI, lattice Boltzmann, MD of Cu electromigration); at most one very short quotation per source, attributed. The private notes about the owner's own manuscript (`01_structure_and_story.md`, section 7) are **not** published.
- **Style:** `books/_template/STYLE.md` (few, short, plain sentences with details collapsed, 3D maps with `sims/lib/map3d.js`). Each chapter: key question, short answer, concept map, `Same or different?`, then per section one lead sentence with its W-rule numbers, at most one before/after example or frame, and one collapsed `Details` callout; `Remember`; collapsed comparison table, key terms and `Check yourself`; then `## Rules for the writing agent` (numbered `W<chapter>.<n>`, imperative, checkable) in collapsed callouts titled `## Rules W4.1–W4.4: topic`; `tools/agent/extract.py` reads these. Tables of sentence frames are collapsed. Reels only where motion teaches: chapter 1 (the hourglass of a paper), chapter 7 (topic and stress positions), chapter 9 (a figure made over into the house style).
- **House figure style:** `~/Paper_Writing_Toolkit/06_Templates_&_Snippets/matlab_figure_style/` (MATLAB core `figure_style.m` + per-paper `paper_profile.m`) and `paper_style.mplstyle`; chapter 9 explains them.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: chapters in parts, appendices, PDF fonts (the header maps → ← ≈ ≤ … to math glyphs).
- `index.qmd`: Overview with the chapter map, the big picture, how to use the book and the writing agent, sources.
- `01-…qmd` to `12-…qmd`; `writing-agent.qmd`, `phrase-bank.qmd`.
- `sims/overview-map.html`, `sims/map-*.html` (map3d), reels `sims/<name>.html` (reel.js); `tools/screenshots.py` makes the PNGs for the PDF.
- `writing-agent.qmd` and `agent/WRITING-AGENT.md` are **generated** from the `## Rules for the writing agent` sections of the chapters: after changing a rule, run `python3 tools/agent/extract.py && python3 tools/agent/build.py && python3 tools/agent/check.py` (templates `tools/agent/*.tpl`, hard constraints `tools/agent/hard.md`, repeats marked `(= W…)` in `build.py`). Then copy `agent/WRITING-AGENT.md` to the owner's private skill `~/Paper_Writing_Toolkit/06_Templates_&_Snippets/AI_writing_agent/references/`.

## Commands

```bash
quarto render --to html        # website into _book/
quarto render                  # website + PDF (test in a scratch copy first)
node ../../tools/tex/render.cjs . <page>            # typeset map / reel formulas (run from the repo root: node tools/tex/render.cjs books/scientific-writing <page>)
~/.venvs/viscotools/bin/python tools/screenshots.py <page>
```
