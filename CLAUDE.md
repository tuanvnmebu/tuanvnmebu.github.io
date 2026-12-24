# Project notes for Claude Code

This repository is the owner's **personal website** at `https://tuanvnmebu.github.io/`. It holds three website pages (Home, Research, Notes) plus several **books** (interactive study notes), each in its own folder under `books/`.

The owner reads Vietnamese and prefers explanations in Vietnamese, with technical terms kept in English. Book content is in English.

## Working rules

- Make only the changes asked for. For anything larger than a small edit, propose a plan first and wait for approval.
- Commit and push after each finished task, without asking.
- Still ask first before: deleting or archiving a repository, or changing GitHub settings; adding files that `.gitignore` excludes; rewriting git history (force push).
- Only one Claude Code session works in this repository at a time.
- Never overwrite the owner's own edits without showing them first.

## Layout

- `_quarto.yml`: the website (a Quarto website with 3 pages, navbar Research · Courses · email · GitHub).
- `index.qmd`: home page and About in one (banner photo, initials, interests, education, the two latest courses). The old `about.html` redirects here (alias).
- `research.qmd`: research projects and methods.
- `notes.qmd`: the Courses page (URL kept as `notes.html` so old links work), which lists every book from `books.yml` as cards in six groups (field `group`: mathematics, solid, fluids, computation, molecular, writing). `404.qmd`: the not-found page.
- `_books.ejs`: the card template used by `index.qmd` (books with `featured: "yes"`) and `notes.qmd`. Card images are crops in `images/courses/`; refresh them and the chapter counts with `python3 tools/make_course_cards.py`.
- Look of the site pages: `DESIGN.md` (visual system) and `PRODUCT.md` (audience, purpose); `styles.css` (self-hosted fonts in `assets/fonts`: Source Serif 4 and Source Sans 3; type scale), `site.css` (tokens and components), `site-head.html` (preloads), `site-background.html` (autumn photo `images/campus-fall.jpg`, winter photo `images/campus-winter.jpg` after the cover, and the winter window on Home). Check design changes with the Impeccable skill (`/impeccable critique`, `npx impeccable detect`).
- `books.yml`: one entry per book shown on the Courses page (title, description, path, image, optional `pdf` and `status`, categories). The home page shows the first two.
- `books/<name>/`: one Quarto **book** project per topic, published at `/<name>/`. Each has its own `_quarto.yml`, chapters, `sims/` and `CLAUDE.md` with the chapter and simulation conventions.
- `books/_template/`: empty book to copy when starting a new topic. Folders starting with `_` are not built.
- `tools/build_all.sh`: renders the home page, then each book, and copies every `books/<name>/_book/` into `_site/<name>/`.
- `books/_template/STYLE.md`: the house style of all books (December 2026): few, short, plain sentences with details collapsed, 3D concept maps (`map3d.js`), 3D animated reels (`reel.js`), and the checks before a chapter is done.
- `tools/simlib/`: masters of the shared engines (`reel.js`, `reel.css`, `map3d.js`, `map3d.css`); copy them into every `books/*/sims/lib/` with `bash tools/sync_simlib.sh`. `tools/tex/render.cjs`: typesets the formulas of reels and maps (`npm install --prefix tools/tex` once). `tools/sim_check.py`: heights, console errors and frames of a reel or map.
- `.github/workflows/publish.yml`: runs `tools/build_all.sh` on every push to `main` and deploys `_site/` to GitHub Pages.
- `_HUONG-DAN-VI.md`: the owner's working guide in Vietnamese (not published).

## Common tasks

**Start a new book called `<name>`** (lowercase, hyphens, no spaces; it becomes the URL):
1. `cp -r books/_template books/<name>`
2. Fill in the TODO items in `books/<name>/_quarto.yml` and `books/<name>/index.qmd`, and the map in `books/<name>/sims/overview-map.html`.
3. Add an entry to `books.yml` with `path: <name>/index.html`, `image: <name>/sims/overview-map.png`, `pdf: <name>/<output-file>.pdf` (the `output-file` in the book's `_quarto.yml`) and, while it is being written, `status: "In progress"`.

**Bring in an existing book folder**: move it to `books/<name>/`, delete its own `.git/` and `.github/` folders (the root repository and workflow take over), and copy the breadcrumb navbar (Anh Tuan Le › Courses › book title) from `books/_template/_quarto.yml` plus its CSS from the end of `books/_template/styles.css`.

**Build locally**: `bash tools/build_all.sh --html` (fast) or `bash tools/build_all.sh` (with PDFs), then open `_site/index.html`. For one book only: `cd books/<name> && quarto preview`.

## First-time publishing

1. `gh repo create tuanvnmebu.github.io --public --source=. --push`
2. `gh api -X POST repos/tuanvnmebu/tuanvnmebu.github.io/pages -f build_type=workflow`
3. `gh workflow run publish.yml` and `gh run watch`.
