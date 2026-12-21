#!/usr/bin/env bash
# Copy the shared reel and map engines (tools/simlib/) into every book's sims/lib/.
# Edit the masters in tools/simlib/ only, then run from the repository root:
#     bash tools/sync_simlib.sh
set -euo pipefail
cd "$(dirname "$0")/.."
for d in books/*/sims/lib; do
  cp tools/simlib/reel.js tools/simlib/reel.css tools/simlib/map3d.js tools/simlib/map3d.css "$d/"
  echo "updated $d"
done
