"""Refresh what the course cards on the website show.

For every book listed in books.yml:
  - images/courses/<book>.webp : the top of the book's overview map (title and parts),
    cropped to the card's shape at twice its display size;
  - chapters: the number of chapter files (NN-name.qmd) in the book's _quarto.yml.

Run from the repository root after adding a book or chapters:
    python3 tools/make_course_cards.py
Needs Pillow with WebP support (python3 -c "from PIL import features; print(features.check('webp'))").
"""
import re
from pathlib import Path

import yaml
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
W, H = 1052, 340          # card image box is about 526 x 170 CSS px
CHAPTER = re.compile(r"^\d\d-.*\.qmd$")


def chapter_count(book: str) -> int:
    conf = yaml.safe_load((ROOT / "books" / book / "_quarto.yml").read_text(encoding="utf-8"))["book"]
    files = []
    for entry in conf["chapters"]:
        files += [entry] if isinstance(entry, str) else entry.get("chapters", [])
    return sum(1 for f in files if CHAPTER.match(Path(f).name))


def thumbnail(book: str) -> Path:
    src = Image.open(ROOT / "books" / book / "sims" / "overview-map.png").convert("RGB")
    w, h = src.size
    crop = src.crop((0, 0, w, min(h, round(w * H / W)))).resize((W, H), Image.LANCZOS)
    out = ROOT / "images" / "courses" / f"{book}.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    crop.save(out, "WEBP", quality=88, method=6)
    return out


def main() -> None:
    path = ROOT / "books.yml"
    text = path.read_text(encoding="utf-8")
    for entry in yaml.safe_load(text):
        book = entry["path"].split("/")[0]
        out = thumbnail(book)
        n = chapter_count(book)
        # update the chapters: line of this entry in place, keeping the file's comments and order
        block = re.compile(r"(path: " + re.escape(entry["path"]) + r"\n(?:  .*\n)*?  chapters: )\d+")
        text, k = block.subn(lambda m: m.group(1) + str(n), text)
        print(f"{book:22s} {n:3d} chapters  {out.relative_to(ROOT)}" + ("" if k else "  (no chapters: line found)"))
    path.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    main()
