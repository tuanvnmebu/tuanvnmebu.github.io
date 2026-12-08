/* Shared drawing helpers for the blood-and-clot scenes. Every helper returns an SVG string.
   Load after plot.js:
       <script src="lib/plot.js"></script><script src="lib/bio.js"></script>
   Call bioDefs() once at start: it adds the shared gradients, patterns and the soft shadow
   (filter="url(#sh)") to the page, so every <svg> on the page can use them.

   Palette (BIO.*): clot dark red, fibrin cream, red blood cells, vessel-wall pink, plasma straw,
   platelets amber, steel grey; forces orange-red (BIO.force), velocities blue (BIO.flow).
   Look of the house style: realistic gradients, a soft drop shadow under solid objects,
   dark ink outlines, labels at least 14 px (the class "tl" is bold ink, "tk" is regular ink). */
const BIO = {
  clot: '#7a111b', clotDark: '#4a070d', fibrin: '#f6e3c8', fibrinEdge: '#b98a5c',
  rbc: '#c62828', wall: '#d98c8c', wallDark: '#a85656', plasma: '#fdf3e6',
  platelet: '#e3b54f', force: '#d9481f', flow: '#1d4ed8', ink: '#1a1a1a', steel: '#8f98a3'
};

/* ---------- shared <defs> ---------- */
function bioDefs() {
  if (document.getElementById('bio-defs')) return;
  document.body.insertAdjacentHTML('afterbegin', `<svg id="bio-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="clotg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a51d27"/><stop offset=".55" stop-color="#6d0d15"/><stop offset="1" stop-color="#4a070d"/></linearGradient>
  <radialGradient id="clotr" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#b3262f"/><stop offset=".6" stop-color="#76111a"/><stop offset="1" stop-color="#4a070d"/></radialGradient>
  <radialGradient id="rbcg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e98080"/><stop offset=".45" stop-color="#d23a3a"/><stop offset=".8" stop-color="#b01d1d"/><stop offset="1" stop-color="#7f1010"/></radialGradient>
  <radialGradient id="platg" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fbe3a2"/><stop offset=".6" stop-color="#e3b54f"/><stop offset="1" stop-color="#a87a1c"/></radialGradient>
  <linearGradient id="plasmag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf6ec"/><stop offset=".5" stop-color="#fbe9d8"/><stop offset="1" stop-color="#fdf6ec"/></linearGradient>
  <linearGradient id="vwallT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c47474"/><stop offset=".6" stop-color="#e3a0a0"/><stop offset="1" stop-color="#f2c4c4"/></linearGradient>
  <linearGradient id="vwallB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c47474"/><stop offset=".6" stop-color="#e3a0a0"/><stop offset="1" stop-color="#f2c4c4"/></linearGradient>
  <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f6"/><stop offset=".5" stop-color="#a9b1bb"/><stop offset="1" stop-color="#5c6470"/></linearGradient>
  <linearGradient id="steelH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b737e"/><stop offset=".45" stop-color="#eef1f4"/><stop offset="1" stop-color="#7c8591"/></linearGradient>
  <linearGradient id="honey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fad57a"/><stop offset=".45" stop-color="#eda42a"/><stop offset="1" stop-color="#b8620a"/></linearGradient>
  <linearGradient id="bone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6ea"/><stop offset=".55" stop-color="#e6dcc3"/><stop offset="1" stop-color="#bfb08c"/></linearGradient>
  <linearGradient id="wallg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b3ada2"/><stop offset="1" stop-color="#ddd8ce"/></linearGradient>
  <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ddd8ce"/><line x1="0" y1="0" x2="0" y2="8" stroke="#8d877c" stroke-width="2"/></pattern>
  <filter id="sh" x="-15%" y="-30%" width="130%" height="170%"><feDropShadow dx="0" dy="2.5" stdDeviation="1.8" flood-color="#000" flood-opacity=".28"/></filter>
  <marker id="ahF" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${BIO.force}"/></marker>
  <marker id="ahV" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${BIO.flow}"/></marker>
  <marker id="ahK" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${BIO.ink}"/></marker>
</defs></svg>`);
}

/* ---------- small utilities ---------- */
/* Deterministic random numbers, so textures do not flicker between frames: const r = bioRng(7); r() in [0, 1). */
function bioRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f1 = v => (+v).toFixed(1);
const pathOf = (pts, close) => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + (close ? 'Z' : '');

/* Arrow from (x1,y1) to (x2,y2). kind: 'F' force (orange-red), 'V' velocity (blue), 'K' ink. */
function bioArrow(x1, y1, x2, y2, kind = 'F', w = 2.8) {
  const c = kind === 'V' ? BIO.flow : kind === 'K' ? BIO.ink : BIO.force, L = Math.hypot(x2 - x1, y2 - y1);
  if (L < 2) return '';
  const h = Math.min(11, .45 * L) + w, ux = (x2 - x1) / L, uy = (y2 - y1) / L, bx = x2 - ux * h, by = y2 - uy * h, nx = -uy * h * .45, ny = ux * h * .45;
  return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(bx)}" y2="${f1(by)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${f1(x2)} ${f1(y2)}L${f1(bx + nx)} ${f1(by + ny)}L${f1(bx - nx)} ${f1(by - ny)}Z" fill="${c}"/>`;
}

/* Text label; cls 'tl' = bold ink, 'tk' = regular ink. Extra attributes in a (e.g. 'text-anchor="middle" fill="#d9481f"').
   A fill="..." attribute is turned into style="fill:..." so that it wins over the .tl/.tk colour in sim.css. */
const bioText = (x, y, t, cls = 'tl', a = '') => `<text x="${f1(x)}" y="${f1(y)}" class="${cls}" ${a.replace(/fill="([^"]*)"/, 'style="fill:$1"')}>${t}</text>`;

/* ---------- blood ---------- */
/* Red blood cell seen at an angle: a biconcave disc, r = radius in px, rot in degrees. */
function bioRBC(x, y, r = 5, rot = 0, op = 1) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})" opacity="${op}"><ellipse rx="${f1(r)}" ry="${f1(r * .66)}" fill="url(#rbcg)" stroke="#6e0d0d" stroke-width=".5"/><ellipse rx="${f1(r * .42)}" ry="${f1(r * .24)}" fill="#ef9a9a" opacity=".55"/></g>`;
}
/* Platelet: a small amber disc with granules; active = true adds pseudopods (spread, activated platelet). */
function bioPlatelet(x, y, r = 4.5, active = false, rot = 0) {
  let s = '';
  if (active) for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * Math.PI + rot * Math.PI / 180, L = r * (1.9 + .35 * Math.sin(3 * i + 1));
    s += `<path d="M${f1(x + .6 * r * Math.cos(a - .35))} ${f1(y + .6 * r * Math.sin(a - .35))}L${f1(x + L * Math.cos(a))} ${f1(y + L * Math.sin(a))}L${f1(x + .6 * r * Math.cos(a + .35))} ${f1(y + .6 * r * Math.sin(a + .35))}Z" fill="#d9a43c" stroke="#8a6113" stroke-width=".5"/>`; }
  s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#platg)" stroke="#8a6113" stroke-width=".7"/>`;
  [[-.3, -.2], [.25, .15], [-.05, .35], [.3, -.3]].forEach(g => { s += `<circle cx="${f1(x + g[0] * r)}" cy="${f1(y + g[1] * r)}" r="${f1(r * .16)}" fill="#8a5a12" opacity=".7"/>`; });
  return s;
}
/* Blood vessel along x from x1 to x2: lumen (plasma) between yT and yB, walls of thickness t outside.
   opts.lumen = false to draw only the walls; opts.cut = true draws the walls as a cut (hatched edge). */
function bioVessel(x1, x2, yT, yB, t = 10, opts = {}) {
  let s = '';
  if (opts.lumen !== false) s += `<rect x="${f1(x1)}" y="${f1(yT)}" width="${f1(x2 - x1)}" height="${f1(yB - yT)}" fill="url(#plasmag)"/>`;
  s += `<rect x="${f1(x1)}" y="${f1(yT - t)}" width="${f1(x2 - x1)}" height="${f1(t)}" fill="url(#vwallT)"/>`;
  s += `<rect x="${f1(x1)}" y="${f1(yB)}" width="${f1(x2 - x1)}" height="${f1(t)}" fill="url(#vwallB)"/>`;
  s += `<line x1="${f1(x1)}" y1="${f1(yT)}" x2="${f1(x2)}" y2="${f1(yT)}" stroke="${BIO.wallDark}" stroke-width="1.2"/><line x1="${f1(x1)}" y1="${f1(yB)}" x2="${f1(x2)}" y2="${f1(yB)}" stroke="${BIO.wallDark}" stroke-width="1.2"/>`;
  return s;
}
/* Red cells scattered in a box (x, y, w, h), drifting by `shift` px along x (wraps around). */
function bioCells(x, y, w, h, n = 12, seed = 3, shift = 0, r = 4.5) {
  const R = bioRng(seed); let s = '';
  for (let i = 0; i < n; i++) { const u = R(), v = R(), sp = .7 + .6 * R(), rot = 360 * R();
    const xx = x + r + (((u * (w - 2 * r) + shift * sp) % (w - 2 * r)) + (w - 2 * r)) % (w - 2 * r), yy = y + r + v * (h - 2 * r);
    s += bioRBC(xx, yy, r, rot, .92); }
  return s;
}

/* ---------- clot ---------- */
/* Organic closed outline around (cx, cy) with radii rx, ry; wob = waviness (0.05-0.15).
   map(x, y) -> [x', y'] optionally deforms every point (use it to draw a strained clot). */
function bioBlobPts(cx, cy, rx, ry, seed = 1, wob = .08, n = 48) {
  const R = bioRng(seed), ph = [R() * 6.3, R() * 6.3, R() * 6.3], pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, k = 1 + wob * (.55 * Math.sin(3 * a + ph[0]) + .3 * Math.sin(5 * a + ph[1]) + .15 * Math.sin(8 * a + ph[2]));
    pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]); }
  return pts;
}
/* A fibrin network: nodes on a jittered grid inside (x, y, w, h), joined to near neighbours.
   Returns {nodes:[[x,y]], edges:[[i,j]]} in reference coordinates; draw it with bioFibres. */
function bioNetwork(x, y, w, h, spacing = 22, seed = 5) {
  const R = bioRng(seed), nodes = [], edges = [], nx = Math.max(2, Math.round(w / spacing)), ny = Math.max(2, Math.round(h / spacing));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) nodes.push([x + w * (i + (R() - .5) * .7) / nx, y + h * (j + (R() - .5) * .7) / ny]);
  const id = (i, j) => j * (nx + 1) + i;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    if (i < nx && R() < .8) edges.push([id(i, j), id(i + 1, j)]);
    if (j < ny && R() < .8) edges.push([id(i, j), id(i, j + 1)]);
    if (i < nx && j < ny && R() < .35) edges.push(R() < .5 ? [id(i, j), id(i + 1, j + 1)] : [id(i + 1, j), id(i, j + 1)]);
  }
  return { nodes, edges };
}
/* Draw fibres (cream with a darker edge). map deforms node positions; keep(p) can hide nodes outside a shape. */
function bioFibres(net, map = (x, y) => [x, y], w = 1.3, op = .9, keep = null) {
  const P = net.nodes.map(p => map(p[0], p[1])); let d = '';
  net.edges.forEach(([a, b]) => { if (keep && !(keep(net.nodes[a]) && keep(net.nodes[b]))) return; d += `M${f1(P[a][0])} ${f1(P[a][1])}L${f1(P[b][0])} ${f1(P[b][1])}`; });
  return `<g opacity="${op}"><path d="${d}" stroke="${BIO.fibrinEdge}" stroke-width="${w + 1}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${BIO.fibrin}" stroke-width="${w}" fill="none" stroke-linecap="round"/></g>`;
}
/* One fibrin fibre (or bundle) from (x1,y1) to (x2,y2), optionally with sideways waviness amp (px). */
function bioFibre(x1, y1, x2, y2, w = 3, amp = 0, waves = 3) {
  let d;
  if (!amp) d = `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
  else { const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, pts = [];
    for (let i = 0; i <= 40; i++) { const s = i / 40, o = amp * Math.sin(waves * Math.PI * s); pts.push([x1 + ux * L * s - uy * o, y1 + uy * L * s + ux * o]); }
    d = pathOf(pts); }
  return `<path d="${d}" stroke="${BIO.fibrinEdge}" stroke-width="${w + 1.4}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${BIO.fibrin}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fffaf2" stroke-width="${f1(w * .3)}" fill="none" stroke-linecap="round" opacity=".7" transform="translate(0 -${f1(w * .2)})"/>`;
}
/* A whole piece of clot: dark-red body (outline pts), fibrin network inside, red cells trapped in it.
   pts: outline from bioBlobPts (already mapped if deformed); net + map: the network and the same map;
   cells: list of [x, y] reference positions of red cells (mapped with map). */
function bioClot(pts, net, map = (x, y) => [x, y], cells = [], opts = {}) {
  const id = 'cc' + Math.round(Math.abs(pts[0][0] * 7 + pts[0][1] * 13)) + (opts.id || '');
  let s = `<g ${opts.shadow === false ? '' : 'filter="url(#sh)"'}><path d="${pathOf(pts, true)}" fill="url(#${opts.fill || 'clotr'})" stroke="#3d050a" stroke-width="1"/></g>`;
  s += `<clipPath id="${id}"><path d="${pathOf(pts, true)}"/></clipPath><g clip-path="url(#${id})">`;
  cells.forEach((c, i) => { const p = map(c[0], c[1]); s += bioRBC(p[0], p[1], opts.r || 4.6, (i * 47) % 180, .9); });
  if (net) s += bioFibres(net, map, opts.fw || 1.2, .85);
  return s + '</g>';
}

/* ---------- mechanical parts (as in the viscoelasticity notes) ---------- */
/* Steel coil spring along x from x1 to x2 at height y: n half-turns, amplitude a. */
function bioCoil(x1, x2, y, n = 10, a = 8, w = 2.4) {
  const L = 5, s = x1 + L, e = x2 - L, h = (e - s) / n, P = [[s, y]];
  for (let i = 0; i < n; i++) P.push([s + h * (i + .5), y + (i % 2 ? -a : a)]);
  P.push([e, y]);
  let back = '', front = '';
  for (let i = 0; i < P.length - 1; i++) { const d = `M${f1(P[i][0])} ${f1(P[i][1])}L${f1(P[i + 1][0])} ${f1(P[i + 1][1])}`; if (i % 2) back += d; else front += d; }
  return `<path d="M${f1(x1)} ${f1(y)}H${f1(s)}M${f1(e)} ${f1(y)}H${f1(x2)}" stroke="#4b5563" stroke-width="${w}" stroke-linecap="round"/>`
    + `<path d="${back}" fill="none" stroke="#4b5563" stroke-width="${w}" stroke-linecap="round"/>`
    + `<path d="${front}" fill="none" stroke="#8f98a3" stroke-width="${w + .7}" stroke-linecap="round"/>`
    + `<path d="${front}" fill="none" stroke="#f4f6f8" stroke-width="${f1(w * .35)}" stroke-linecap="round" transform="translate(0 -${f1(w * .28)})"/>`;
}
/* Fixed support (hatched block). side: 'L' wall on the left of x, 'R' on the right, 'T' ceiling above y, 'B' floor below y. */
function bioSupport(x, y, len, side = 'L', t = 12) {
  if (side === 'L') return `<rect x="${f1(x - t)}" y="${f1(y - len / 2)}" width="${t}" height="${f1(len)}" fill="url(#hatch)"/><line x1="${f1(x)}" y1="${f1(y - len / 2)}" x2="${f1(x)}" y2="${f1(y + len / 2)}" stroke="${BIO.ink}" stroke-width="2.4"/>`;
  if (side === 'R') return `<rect x="${f1(x)}" y="${f1(y - len / 2)}" width="${t}" height="${f1(len)}" fill="url(#hatch)"/><line x1="${f1(x)}" y1="${f1(y - len / 2)}" x2="${f1(x)}" y2="${f1(y + len / 2)}" stroke="${BIO.ink}" stroke-width="2.4"/>`;
  if (side === 'T') return `<rect x="${f1(x - len / 2)}" y="${f1(y - t)}" width="${f1(len)}" height="${t}" fill="url(#hatch)"/><line x1="${f1(x - len / 2)}" y1="${f1(y)}" x2="${f1(x + len / 2)}" y2="${f1(y)}" stroke="${BIO.ink}" stroke-width="2.4"/>`;
  return `<rect x="${f1(x - len / 2)}" y="${f1(y)}" width="${f1(len)}" height="${t}" fill="url(#hatch)"/><line x1="${f1(x - len / 2)}" y1="${f1(y)}" x2="${f1(x + len / 2)}" y2="${f1(y)}" stroke="${BIO.ink}" stroke-width="2.4"/>`;
}
