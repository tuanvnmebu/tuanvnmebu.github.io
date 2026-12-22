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
ACTIONS = {}  # reels and maps pick their own still frame (shot:); no clicks needed
WIDTH = {"overview-map": 1000}


def shrink(png):
    """Dark reels and 3D maps: 256 colours keep them sharp at a third of the size (needs Pillow)."""
    try:
        from PIL import Image
    except ImportError:
        return
    from PIL import ImageChops
    im = Image.open(png).convert("RGB")

    def score(q):   # (any visible colour shift?, mean error): max channel error per pixel
        r, g, b = ImageChops.difference(im, q.convert("RGB")).split()
        h = ImageChops.lighter(ImageChops.lighter(r, g), b).histogram()
        n, c, p99 = sum(h), 0, 0
        for i, v in enumerate(h):
            c += v
            if c >= 0.995 * n:
                p99 = i
                break
        return (p99 > 16, sum(i * v for i, v in enumerate(h)) / n)

    # octree keeps large greys and gradients closer; max-coverage keeps small accent colours: take the better one
    qs = [im.quantize(colors=256, method=m, dither=Image.Dither.NONE) for m in (Image.Quantize.FASTOCTREE, Image.Quantize.MAXCOVERAGE)]
    min(qs, key=score).save(png, optimize=True)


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
