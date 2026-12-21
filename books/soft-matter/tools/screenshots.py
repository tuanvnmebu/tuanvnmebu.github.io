"""Regenerate the PNG screenshots used in the PDF version.

Usage (from the project folder):
    pip install playwright
    playwright install chromium
    python tools/screenshots.py            # every sims/*.html and every figure source
    python tools/screenshots.py my-sim     # only sims/my-sim.html
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SIMS = ROOT / "sims"

# Live simulations: milliseconds to let them evolve after loading, before any clicks (one line per simulation).
WAIT = {
    "two-state": 6000,
    "brownian": 12000,
    "chain-pull": 3000,
    "fibre-network": 9000,
    "membrane": 9000,
    "bond-rupture": 1000,
    "dpd-flow": 15000,
    "clot-model": 1500,
    "rve-fit": 12000,
}

# Clicks to perform before the screenshot so the picture shows the simulation in action:
#   "sim-name": [("#button-id", milliseconds_to_wait_after_click), ...]   (one line per simulation)
ACTIONS = {
    "chain-pull": [("#bSw", 22000)],
    "bond-rupture": [("#bSw", 20000)],
    "clot-model": [("#bS", 14000)],
}

# Page width per simulation (default 760 px; concept maps sims/map-*.html and the overview map are shot at 1000 px).
WIDTH = {}

# Static figures drawn as HTML/SVG: (source file, output PNG, CSS selector to capture or None for the page).
FIGURES = []   # e.g. [("figures/my-figure-source.html", "figures/my-figure.png", "#fig")]


def width(name):
    if name in WIDTH:
        return WIDTH[name]
    return 1000 if name.startswith("map-") or name == "overview-map" else 760


def shrink(png):
    """Dark reels and 3D maps: 256 colours keep them sharp at a third of the size (needs Pillow)."""
    try:
        from PIL import Image
    except ImportError:
        return
    im = Image.open(png).convert("RGB")
    im.quantize(colors=256, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).save(png, optimize=True)


def shoot_sim(browser, name):
    page = browser.new_page(viewport={"width": width(name), "height": 200}, device_scale_factor=2)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((SIMS / f"{name}.html").as_uri())
    try:   # 3D maps (lib/map3d.js) draw after their web font has loaded
        page.wait_for_function("window.MAP_READY === true || !document.querySelector('canvas#map')", timeout=8000)
    except Exception:
        errors.append("map not ready after 8 s")
    page.wait_for_timeout(800 + WAIT.get(name, 0))
    for selector, wait in ([] if page.evaluate("!!document.getElementById('bar') || !!document.querySelector('canvas#map')") else ACTIONS.get(name, [])):
        try:   # reels have no buttons: clicks listed for an older simulation are skipped
            page.click(selector, timeout=2000)
        except Exception:
            pass
        page.wait_for_timeout(wait)
    page.screenshot(path=str(SIMS / f"{name}.png"), full_page=True)
    shrink(SIMS / f"{name}.png")
    print(f"sims/{name}.png", "errors: " + "; ".join(errors) if errors else "ok")
    page.close()


def main():
    only = sys.argv[1:]
    names = only or sorted(p.stem for p in SIMS.glob("*.html"))
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name in names:
            shoot_sim(browser, name)
        if not only:
            for src, out, sel in FIGURES:
                page = browser.new_page(viewport={"width": 1100, "height": 100}, device_scale_factor=2)
                page.goto((ROOT / src).as_uri())
                page.wait_for_timeout(300)
                (page.locator(sel) if sel else page).screenshot(path=str(ROOT / out), **({} if sel else {"full_page": True}))
                print(out, "ok")
        browser.close()


if __name__ == "__main__":
    main()
