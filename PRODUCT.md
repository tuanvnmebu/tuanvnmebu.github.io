# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Academic visitors: professors, potential collaborators, admissions and hiring committees, conference contacts and fellow researchers. They arrive from an email signature, a paper, a talk or a search, and want to learn quickly who Anh Tuan Le is, what he works on, how deep his knowledge goes, and how to contact him.

Secondary: students and researchers who come to use the interactive course books to learn a topic (finite elements, FSI, molecular dynamics, soft matter and others).

## Product Purpose

Personal academic website of Anh Tuan Le, Ph.D. candidate in Mechanical Engineering at Binghamton University, in the TanX Lab under the supervision of Dr. Jifu Tan. It presents who he is, his research (fluid–structure interaction, multiphysics and multiscale modelling, blood clot mechanics, electromigration in electronic packaging, microfluidics) and a library of interactive course books he wrote.

Success: within the first screen an academic visitor knows who he is, what he works on and how to reach him; within one scroll they see the research projects and the courses that show the depth behind them.

## Positioning

The site backs a short research profile with a linked library of interactive course books (Continuum Mechanics, Viscoelasticity, Hyperelasticity, Numerical Methods and Finite Elements, HPC, Fluid–Structure Interaction, Molecular Dynamics with LAMMPS, Fluid Dynamics and CFD, Heat and Mass Transfer, Soft Matter and Statistical Physics). Each book derives the equations, runs simulations in the page and is written around his own research problems (blood clots, cardiovascular FSI, Cu–Cu electromigration).

## Operating Context

- Static Quarto website at https://tuanvnmebu.github.io/, published to GitHub Pages by `.github/workflows/publish.yml`, which runs `tools/build_all.sh` on every push to `main` (HTML plus a PDF of every book, built with xelatex).
- Site pages: `index.qmd` (Home and About in one), `research.qmd`, `notes.qmd` (the Courses page; its URL stays `notes.html` so old links work; `about.html` redirects to Home). Course cards come from `books.yml` through `_books.ejs`.
- Books live in `books/<name>/`, each its own Quarto book with its own stylesheet and a breadcrumb navbar back to the site.
- The owner edits in VS Code and works with Claude Code; site content is in English, the owner reads Vietnamese.

## Capabilities and Constraints

- Styling of the site pages: Quarto `cosmo` theme, `styles.css` (fonts shared with the books' look) and `site.css` (site pages only). Small inline scripts only (panel reveal in `index.qmd`, background switch in `site-background.html`); no front-end framework or build step beyond Quarto.
- The redesign covers the three site pages. The books keep their reading design and must keep building (including the PDF in CI).
- URLs stay stable: `notes.html`, `about.html` alias, `/<book>/`.
- Deferred, to be added later from real material only: Publications and Experience sections, a profile photo (Home shows "AL" initials for now), images for the research projects.

## Brand Commitments

- Name and identity: Anh Tuan Le; Ph.D. candidate, Mechanical Engineering, Binghamton University; TanX Lab (https://tanx-lab.github.io/); supervisor Dr. Jifu Tan. Contact: ltuan@binghamton.edu; GitHub: tuanvnmebu.
- Two aerial photos of the Binghamton University campus are binding imagery and both must be used: `images/campus-fall.jpg` (autumn, 1439×809) and `images/campus-winter.jpg` (winter, Bartle Library tower, 1200×674). Both are low resolution; higher-resolution replacements are expected later under the same file names.
- Typeface for the site pages: delegated by the owner to the design work ("choose a proper, standard font"). The books currently use STIX Two Text (Times-style).

## Evidence on Hand

- Bio, research interests and education: `index.qmd`. Four research projects and methods: `research.qmd`. Ten course books with descriptions, overview-map images and PDFs: `books.yml`, `books/*/`.
- Absent and not to be fabricated: publications list, CV or experience, awards, profile photo, project images, testimonials, visitor numbers.

## Product Principles

1. Credibility first: every fact is accurate and nothing is invented; an academic, plain tone.
2. The first screen answers who, what and how to make contact.
3. The courses are the proof of depth: one step from anywhere on the site.
4. Restraint: polished and modern, never flashy; motion is subtle and switched off for readers who prefer reduced motion.
5. The books are reading surfaces: changes to the site pages must not degrade them.

## Accessibility & Inclusion

- Text over the campus photos meets WCAG AA contrast (4.5:1 body, 3:1 large text).
- Works from a 390 px phone to a large desktop; nothing overflows.
- Motion respects `prefers-reduced-motion`; all links and buttons are keyboard reachable with a visible focus state.
