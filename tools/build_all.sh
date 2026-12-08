#!/usr/bin/env bash
# Build the home page and every book, then put them together in _site/.
#   bash tools/build_all.sh          website + PDF for every book
#   bash tools/build_all.sh --html   website only (faster, for a quick local check)
set -euo pipefail
cd "$(dirname "$0")/.."
TO=""
[[ "${1:-}" == "--html" ]] && TO="--to html"

rm -rf _site
echo "== Home page"
quarto render

for dir in books/*/; do
  name="$(basename "$dir")"
  [[ "$name" == _* ]] && continue            # skip books/_template and other _folders
  echo "== Book: $name"
  (cd "$dir" && quarto render $TO)
  rm -rf "_site/$name"
  cp -r "$dir/_book" "_site/$name"
done
echo "Done. Open _site/index.html"
