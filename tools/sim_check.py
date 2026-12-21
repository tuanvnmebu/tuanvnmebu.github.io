"""Check a reel or a concept map before it goes into a chapter.

    ~/.venvs/viscotools/bin/python tools/sim_check.py books/fsi/sims/added-mass.html --t 3 12 20
    ~/.venvs/viscotools/bin/python tools/sim_check.py books/fsi/sims/map-added-mass.html

Prints the page height at the book column widths 664 and 741 px (use the larger + 4 as the
shortcode height) and any console errors, and writes PNG frames for looking at:
  maps:  <out>/<name>-741.png
  reels: <out>/<name>-t<time>.png for each --t (default: the reel's own still frame)
Default <out>: /tmp/claude-1000/sim_check (created if missing).
"""
import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pages", nargs="+")
    ap.add_argument("--t", nargs="*", default=[], help="reel times in seconds")
    ap.add_argument("--out", default="/tmp/claude-1000/sim_check")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for page_path in a.pages:
            f = Path(page_path).resolve()
            name, report = f.stem, []
            heights = []
            for w in (664, 741):
                pg = browser.new_page(viewport={"width": w, "height": 400})
                errs = []
                pg.on("pageerror", lambda e, errs=errs: errs.append(str(e)))
                pg.on("console", lambda m, errs=errs: errs.append(m.text) if m.type == "error" else None)
                pg.goto(f.as_uri())
                try:
                    pg.wait_for_function("window.MAP_READY === true || !document.querySelector('canvas#map')", timeout=8000)
                except Exception:
                    errs.append("map not ready after 8 s")
                pg.wait_for_timeout(900)
                heights.append(pg.evaluate("Math.ceil(document.body.offsetHeight)"))
                if w == 741 and not a.t:
                    pg.screenshot(path=str(out / f"{name}-741.png"), full_page=True)
                    report.append(str(out / f"{name}-741.png"))
                report += [f"error ({w} px): {e}" for e in errs]
                pg.close()
            for t in a.t:
                pg = browser.new_page(viewport={"width": 741, "height": 400}, device_scale_factor=1.25)
                errs = []
                pg.on("pageerror", lambda e, errs=errs: errs.append(str(e)))
                pg.goto(f.as_uri() + f"?t={t}")
                pg.wait_for_timeout(1500)
                o = out / f"{name}-t{t}.png"
                pg.screenshot(path=str(o), full_page=True)
                report.append(str(o))
                report += [f"error (t={t}): {e}" for e in errs]
                pg.close()
            print(f"{name}: height 664 px -> {heights[0]}, 741 px -> {heights[1]}; shortcode height={max(heights) + 4}")
            for r in report:
                print("   ", r)
        browser.close()


if __name__ == "__main__":
    main()
