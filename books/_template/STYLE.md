# House style of the books (December 2026)

The owner's rules for every book of the library: **keyword text with arrows**, **3D concept maps**,
**3D animated reels**. Reference implementation: FSI chapter 6
(`books/fsi/06-added-mass.qmd`, `sims/map-added-mass.html`, `sims/added-mass.html`) and the
reels of the Mathematics book. Read those three files before changing a chapter.

## 1. Text: keywords and arrows, not prose

The owner reads to grasp the key idea at a glance. Long explanatory sentences are out.

- Every statement is a **bullet of keywords**: `cause → consequence`, `A + B`, `A vs B`. Fragments,
  not sentences. Drop articles and filler ("note that", "it is important", "in other words",
  "we now", "this means that"). Use symbols and numbers instead of words where clear.
- One idea per bullet, about 12 words or fewer. Bold the one or two key words of a section.
- `→` is typed as the Unicode arrow. The PDF header maps the symbols the text font lacks to math glyphs: → ← ↔ ⇒ ⇔ ∝ ≠ ≈ ≪ ≫ ≤ ≥ ∼ ∞ ≡ ∂ ∇ (these may appear in running text; anything else outside `$...$` must be in STIX Two Text). Never `-->`.
- Keep **every equation** (`$$ ... $$ {#eq-...}`), every label (`{#sec-...}`, `{#eq-...}`,
  `{#tbl-...}`), every cross-reference (`@sec-...`, `@eq-...`) and every link to another book. Other
  chapters and books point to these labels: never rename or delete one.
- Keep derivations, but as **numbered steps** inside the collapsed callout (one line + equation each).
- Remove: narrative openings, history, repeated explanations of what an equation already says,
  paragraphs that restate the previous bullet, long citations in running text (keep
  "Author et al. year" in brackets where a result is attributed).
- Target: visible text (outside equations, tables, collapsed callouts) about **40–45 %** of the old
  chapter. Count with the snippet in section 5.

Before → after (FSI chapter 6):

> When a body accelerates in a fluid at rest, the surrounding fluid must accelerate too. The fluid
> pushes back with a pressure force proportional to the body's acceleration:

> - Body accelerates → fluid around it too → force ∝ acceleration:

> Two features stand out: the sign is negative, so the error flips sign every step. This is the
> fingerprint of the added-mass instability ...

> - **Minus** → error flips every step → sawtooth, period $2\Delta t$ = **fingerprint**.

### Chapter skeleton (keep the order)

1. `# Title {#sec-...}`
2. `**Key question: ...?**` (one bold line; at most one short bullet of context before it)
3. Concept map(s): `{{< sim file="map-..." height="..." caption="Concept map: ..." >}}`
4. `Same or different?` callout (`callout-tip`): two bullets **Same:** / **Different:**
5. Sections in keyword style; equations; collapsed `Derivation:` callouts as numbered steps
6. Reel(s) with `What to look for:` (numbered, one line each, quoting the reel's checked numbers)
7. `## How to check it`: bullets `**check** → expected → symptom if wrong`
8. `## Summary` table (short cells), `Remember` callout (3 one-line ideas), `## Key terms` table
   (meaning in 8 words or fewer), `## Check yourself` (short question, answer as an arrow chain)

Captions: one or two short lines, plain text (no TeX, no `$`), start with `Concept map:` or `Reel:`.

## 2. Concept maps: `lib/map3d.js`

Dark panel, 3D lit slabs facing the viewer, light pulses parent → child, hover lights the path,
click opens a chapter. Data only, no coordinates: the engine lays out the tree.

```html
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Concept map: ...</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=STIX+Two+Text:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="lib/map3d.css"></head>
<body>
<canvas id="map" role="img" aria-label="Concept map: ..."></canvas>
<script src="lib/map3d.js"></script>
<script>
map3d('map', {
  root: { t: 'Added mass', s: ['accelerate the body → accelerate the fluid'], kids: [
    { id: 'ph', t: 'Physical', k: 'teal', s: ['force $-m_a\\ddot x$', '→ lower natural frequency'], kids: [
      { t: 'Applied on time', s: ['monolithic, strong coupling', '→ just physics'] } ] },
    { id: 'nu', t: 'Numerical', k: 'coral', w: 2, s: ['explicit → one step late'], kids: [ ... ] } ] },
  links: [ { a: 'ph', b: 'nu', t: 'same quantity', k: 'gold' } ]
});
</script></body></html>
```

- Node: `t` title (2–4 keywords), `s` lines (keywords with `→`, 2–3 lines, each under ~35 characters),
  `k` accent `teal | coral | gold | blue | violet | ink` (children inherit), `href` chapter page
  (`'07-strong-coupling.html'`, or a full `https://tuanvnmebu.github.io/<book>/<file>.html`), `n` tag
  (`'Ch. 7'`; a number of up to 3 characters is drawn left of the title), `kids`, `stack: true`
  (children listed under the node), `wrap: 3` (root only: children in rows of 3), `w` width weight,
  `plan: true` (dashed), `id` (for links).
- Links: `{ a, b, t, k }` dashed arc between two nodes; use for "same" / "differs" relations.
- Colours carry meaning: teal = shared / works, coral = differs / fails / warning, gold = key result
  or remedy, blue / violet = categories.
- Size: about 6–12 boxes. More than 3 children side by side → `stack: true` or `wrap: 3`.
- TeX: write `$...$` inside the strings with doubled backslashes (`'$\\rho_f$'`), then run the TeX tool
  (section 5); it writes the hidden `texlib` block. Unicode Greek (ρ, Δ) is fine for simple symbols.
- Same file names as the old maps (`sims/map-<topic>.html`), so the shortcodes stay.

## 3. Reels: `lib/reel.js` + `lib/reel.css` (the Mathematics-book engine)

Every simulation becomes a dark **reel**: a moving 3D scene of the mechanism, formulas in thin boxes
with live values, a player bar with scenes. Read `books/mathematics/CLAUDE.md` (section "Reel
conventions") and two Mathematics reels (e.g. `books/mathematics/sims/nab-eq-divergence.html`,
`books/mathematics/sims/ts-eq-stability.html`) plus `books/fsi/sims/added-mass.html`.

- Structure: `<div class="ttl"><b>Short title:</b> one line in words</div>` → canvas row(s) →
  optional `.ctls` with **at most two sliders** (only when sweeping that parameter is the experiment)
  → formula boxes `.fx` (`.tex` formula + `.val` live readout) → `<div id="bar">` player.
- `const P = player({ period: 24..32, scenes: [[0, 'Name'], [8, 'Name'], ...], shot: t });`
  then `run((t, dt) => { ... })`. Highlight the formula box of the current scene (`.fx.on`).
- **3D**: use `view3d({...})` with `v.drag(canvas)`; draw the physical object (channel, vessel,
  beam, lattice, cell, mesh, GPU grid...) with `faces`, `line3`, `arrow3`; particles or fields move.
  A 2D plot (`plot2`) may sit beside the 3D scene for the curve that matters.
- **Smooth motion**: no jumps between steps or scenes; interpolate between computed states (ease),
  blend colours. Nothing should shake or flicker. Pause when hidden (`run` does it).
- **Numbers**: computed live by the reel; the exact checked values are stated in a comment at the
  top of the script, and the chapter's `What to look for` quotes the same numbers. Keep the physics
  and parameters of the old simulation unless they were wrong; say so in the comment if changed.
- Text on the panel at least 14 px, near-white or the accent colours; little text.
- Formulas: `data-tex="..."` on `.tex` and on hidden `<span class="lbl" data-key=".." data-tex=".." data-inline>`
  for canvas labels (`lbl(ctx, key, x, y, colour)`); run the TeX tool after editing.
- `shot:` = the time of the still picture used in the PDF: pick a moment that shows the key result.
- Keep the old file name (`sims/<name>.html`); only the qmd caption and height change.

## 4. What not to touch

Only the files of your chapter: its `.qmd`, its `sims/map-*.html`, its simulations and their PNGs.
Do **not** edit `_quarto.yml`, `index.qmd`, `sims/overview-map.html`, `sims/lib/*`,
`tools/screenshots.py`, other chapters, or anything outside the book. Do not run git. If a shared file
needs a change, say so in your report.

## 5. Tools and checks (run all before reporting)

From the repository root (`/home/ltuan/tuanvnmebu.github.io`):

```bash
node tools/tex/render.cjs books/<book> <page> [<page> ...]       # typeset formulas (maps: also texlib)
~/.venvs/viscotools/bin/python tools/sim_check.py books/<book>/sims/<page>.html --t 3 12 20
#   -> frame heights at 664 and 741 px, console errors, PNG frames at the given times (to look at)
cd books/<book> && ~/.venvs/viscotools/bin/python tools/screenshots.py <page> [<page> ...]   # PDF pictures
quarto pandoc <chapter>.qmd -f markdown -t latex | grep -c '\\\$'      # must print 0
```

- Set each shortcode `height` to the larger measured height (741 px column) + 4.
- **Look at the PNGs** (read them as images): text legible, nothing overlapping, no blank band.
- No console errors. Reels: check two or three scene times with `--t`.
- PDF safety (one error breaks the whole deploy): math in `$...$`; `\boldsymbol` (never `\bm`),
  `\mathrm{d}`, `\operatorname{...}`; no custom macros; no raw HTML in `.qmd` besides shortcodes;
  no emoji; inside pipe tables `\vert` for `|`; inline math with no space after the opening `$` or
  before the closing `$`, and no digit right after the closing `$`.
- Word count of visible text, before and after:

```bash
python3 - <<'EOF'
import re, sys
def visible(s):
    s = re.sub(r'::: \{\.callout-[a-z]+ collapse="true"\}.*?\n:::\n', '', s, flags=re.S)
    s = re.sub(r'\$\$.*?\$\$', '', s, flags=re.S); s = re.sub(r'\{\{<.*?>\}\}', '', s)
    s = re.sub(r'^\|.*$', '', s, flags=re.M); return len(s.split())
print(visible(open(sys.argv[1]).read()))
EOF
```
