"""Regenerate the PNG screenshots used in the PDF version.

Usage (from the project folder):
    pip install playwright
    playwright install chromium
    python tools/screenshots.py            # all simulations and figures
    python tools/screenshots.py linearity  # only sims/linearity.html
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SIMS = ROOT / "sims"

# Clicks to perform before the screenshot, so the picture shows the simulation in action.
ACTIONS = {
    "pulling-spring-dashpot": [("#bs", 7200), ("#bf", 4300)],
    "time-temperature": [("#shift", 1600)],
    "creep-relaxation": [("#bb", 300)],
    "stress-strain": [("#mSoft", 300)],
    "elastic-viscous-lab": [("#go1", 6600)],
}
WIDTH = {"overview-map": 1000}


def shrink(png):
    """Dark reels and 3D maps: 256 colours keep them sharp at a third of the size (needs Pillow)."""
    try:
        from PIL import Image
    except ImportError:
        return
    im = Image.open(png).convert("RGB")
    im.quantize(colors=256, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).save(png, optimize=True)


def shoot_sim(browser, name):
    page = browser.new_page(viewport={"width": WIDTH.get(name, 760), "height": 200}, device_scale_factor=2)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((SIMS / f"{name}.html").as_uri())
    try:   # 3D maps (lib/map3d.js) draw after their web font has loaded
        page.wait_for_function("window.MAP_READY === true || !document.querySelector('canvas#map')", timeout=8000)
    except Exception:
        errors.append("map not ready after 8 s")
    page.wait_for_timeout(800)
    if name == "model-fits":
        page.fill("#n", "6")
        page.dispatch_event("#n", "input")
        page.wait_for_timeout(200)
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
            page = browser.new_page(viewport={"width": 1100, "height": 100}, device_scale_factor=2)
            page.goto((ROOT / "figures" / "models-source.html").as_uri())
            page.wait_for_timeout(300)
            page.locator("#g").screenshot(path=str(ROOT / "figures" / "models.png"))
            print("figures/models.png ok")
            page = browser.new_page(viewport={"width": 680, "height": 305}, device_scale_factor=2)
            page.goto((ROOT / "figures" / "three-regimes.svg").as_uri())
            page.screenshot(path=str(ROOT / "figures" / "three-regimes.png"))
            print("figures/three-regimes.png ok")
        browser.close()


if __name__ == "__main__":
    main()
