# House style of the books (December 2026)

The owner's rules for every book of the library: **few, short, plain sentences**, **3D concept maps**,
**3D animated reels**. Reference chapter for the text: `books/mathematics/03-integral-theorems.qmd`.
Reference for maps and reels: `books/fsi/sims/map-added-mass.html`, `sims/added-mass.html`.

## 1. Text: say less, and say it in plain words

The reader must understand a chapter's main ideas in about three minutes, without decoding anything.
(24 December 2026: this replaces the earlier rule "keywords with arrows". Chains of fragments were
short but unreadable, and chapters still held too much.)

**Two layers.** The page shows only the main line of thought. Everything else is one click away in a
collapsed callout: `::: {.callout-note collapse="true"}` with a title that says what is inside
(`## More: ...`, `## Derivation: ...`, `## Reference: ...`).

- **Visible text: about 300 to 450 words per chapter** (measured by `tools/text_check.py`, which also
  counts headings and inline math; no visible tables). A chapter with ten or more sections or reels
  may reach 600.
- **One idea, one sentence, one equation, one picture.** Each section shows only: a lead sentence
  that states the idea (`**In a volume:** what the sources inside produce must leave through the skin.`,
  at most two sentences), the one main equation, and its reel if it has one. Everything else of the
  section goes into **one** collapsed callout titled `## Details: <what is inside>`: other equations,
  conditions, derivation (bold line + numbered steps), numbers of the reel, where it appears.
- **Plain sentences**, usually 8 to 20 words, with a subject and a verb. Say what happens and why, in
  the order it happens. The first sentence of a section states its point.
- **Explain a term the first time**, in half a sentence. Explain what an equation says in words,
  and define its new symbols, next to the equation.
- **Arrows** only for a simple cause and effect or a limit (`$\Delta x \to 0$`), at most one per line and
  never as a replacement for a verb. No `A -> B -> C` chains, also not in collapsed parts you rewrite.
- **Say each fact once.** If it is in a section, it is not repeated in a table, a list and a summary.
- One concrete number or example is better than five. Side cases, history, variants, extra numbers
  and lists of links go into a collapsed callout.
- Short paragraphs (1 to 3 sentences) are the default. Bullets only for real lists, at most 5 items.
- Do not simplify until it is wrong: keep the condition under which a statement holds.
- **Never lose**: equations, labels (`{#sec-...}`, `{#eq-...}`, `{#tbl-...}`), simulations, links to other
  books, figures. They may move into a collapsed callout. A labelled heading stays a normal visible
  heading. **Never invent** a number, a result or a citation: only use what the chapter already says.

Before and after (CFL condition):

> Three-point stencil sees only $[x_{j-1}, x_{j+1}]$ → foot outside → information missing → no weights fix it.

> In one step the wave travels $a\Delta t$, but the scheme only looks one cell away. If the wave crosses
> more than one cell, the scheme misses it and the solution blows up.

### Chapter skeleton (keep the order)

1. `# Title {#sec-...}`
2. `**Key question: ...?**` (short)
3. `**Short answer.**` two or three sentences that a newcomer understands
4. Concept map, then the `Same or different?` callout (one short line each)
5. The sections: lead sentence, main equation, reel, then one collapsed `Details: ...` callout.
   Merge small sections that carry no label. A reel needs no visible "What to look for" list: its
   caption says what to watch, and the numbers go into Details.
6. `Remember` callout (`callout-important`): 2 or 3 short sentences. It is the summary.
7. `## How to check it`: two or three plain sentences with the checks that matter most
8. Collapsed callouts, no headings: `All checks, with numbers`, `Reference: symptoms and likely causes`,
   `Reference: comparison table`, `Reference: key terms`, `Check yourself: <topic>` (question,
   `**Answer**`, answer)

Check with `python3 tools/text_check.py books/<book>/<chapter>.qmd` (compares with the version in git).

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
- Text: `python3 tools/text_check.py books/<book>/*.qmd` (word counts, lost labels, equations, links, new numbers).
