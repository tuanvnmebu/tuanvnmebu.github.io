# tuanvnmebu.github.io

Personal website and interactive study notes, built with [Quarto](https://quarto.org).

- Home page: `index.qmd` (lists the books in `books.yml`), `about.qmd`
- Books: one folder per topic in `books/`; start a new one from `books/_template/`
- Build everything: `bash tools/build_all.sh` (add `--html` to skip PDFs)

Every push to `main` rebuilds the site and publishes it to GitHub Pages.
