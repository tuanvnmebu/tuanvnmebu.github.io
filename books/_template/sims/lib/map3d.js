/* map3d.js: concept maps and chapter maps drawn as a 3D tree of lit slabs on the dark reel panel.
   Shared by every book (master copy in tools/simlib/, copied to books/<name>/sims/lib/ by tools/sync_simlib.sh).
   No external libraries.

   A map page holds   <canvas id="map"></canvas>   and calls

     map3d('map', {
       root: { t: 'Added mass', s: ['body accelerates → fluid must too'], kids: [
         { id: 'ph', t: 'Physical', k: 'teal', s: ['force $-m_a\\ddot x$', 'lowers frequencies'], kids: [...] },
         { id: 'nu', t: 'Numerical', k: 'coral', href: '07-strong-coupling.html', n: 'Ch. 7' } ] },
       links: [ { a: 'ph', b: 'nu', t: 'same quantity' } ]
     });

   node   t      title: a few keywords (bold)
          s      lines under the title: keyword → consequence (array of strings)
          k      accent: 'teal' | 'coral' | 'gold' | 'blue' | 'violet' | 'ink' (children inherit it)
          href   chapter page of this book ('07-strong-coupling.html') or a full https:// URL (other book)
          n      small tag at the top right ('Ch. 7', '6', 'A')
          kids   children; laid out side by side, or under each other with  stack: true
          wrap   (root only) put the children in rows of this many (e.g. 3)
          w      relative width among siblings (default: number of leaves)
          plan   true: drawn dashed (a chapter not written yet)
          id     needed only for links
   link   { a, b, t: 'label', k: accent }   a dashed arc between any two nodes
   Text: '→' is drawn in the accent colour; **bold**; $TeX$ is typeset from the hidden
   <div class="texlib"> block, which `node tools/tex/render.cjs books/<name>` writes from the strings
   (in a JS string write a backslash twice: '$\\rho_f$'). Unrendered TeX falls back to italic text.

   The layout is computed in a design width of 700 px and scaled to the frame, so the picture keeps
   its proportions; fonts are 18 / 16 / 14 px at that width (14 px or more at the 664–741 px columns).
   The map faces the viewer (depth from the slab thickness and the lit top faces), tilts slightly toward
   the pointer and can be dragged, builds itself level by level when first seen, light pulses run from
   parent to child, and hovering a box lights its path to the root. Headless browsers (the PDF
   screenshots) get the still, fully built picture. */
function map3d(id, M) {
  const go = () => map3dBuild(id, M);
  if (document.fonts && document.fonts.load) {
    const F = '"STIX Two Text"', wait = Promise.all([document.fonts.load(`16px ${F}`), document.fonts.load(`600 18px ${F}`), document.fonts.load(`italic 16px ${F}`)]);
    Promise.race([wait, new Promise(r => setTimeout(r, 2500))]).then(go, go);
  } else go();
}
function map3dBuild(id, M) {
  const W0 = 700, PADX = 12, PADY = 10, LT = 24, LS = 21, VG = 46, HG = 16, IND = 20, SG = 10, DEP = 16, CH = 6;
  const FT = 18, FS = 16, FG = 14;
  const SERIF = '"STIX Two Text", "Times New Roman", Times, serif', MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
  const BG = [19, 19, 19];
  const ACC = { teal: [92, 214, 180], coral: [240, 96, 90], gold: [244, 194, 91], blue: [127, 178, 255], violet: [182, 156, 255], ink: [237, 237, 237],
    same: [92, 214, 180], diff: [244, 194, 91], warn: [240, 96, 90] };
  const CYCLE = ['blue', 'coral', 'teal', 'gold', 'violet'];
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (c, a) => `rgb(${Math.round(BG[0] + (c[0] - BG[0]) * a)},${Math.round(BG[1] + (c[1] - BG[1]) * a)},${Math.round(BG[2] + (c[2] - BG[2]) * a)})`;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = s => { s = clamp(s); return s * s * (3 - 2 * s); };

  const cv = document.getElementById(id), ctx = cv.getContext('2d');
  const still = !!navigator.webdriver, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- TeX pieces pre-rendered into <div class="texlib"> ---------- */
  const TEX = new Map();
  document.querySelectorAll('.texlib .lbl').forEach(el => {
    const svg = el.querySelector('svg'); if (!svg) return;
    const w = parseFloat(svg.getAttribute('width')), h = parseFloat(svg.getAttribute('height'));
    const va = parseFloat(((svg.getAttribute('style') || '').match(/vertical-align:\s*(-?[\d.]+)ex/) || [0, 0])[1]);
    let s = svg.outerHTML; if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    TEX.set(el.getAttribute('data-tex'), { s, w, h, va, img: {} });
  });
  const texImg = (T, col) => {
    if (!T.img[col]) { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(T.s.replace(/currentColor/g, col)); T.img[col] = im; }
    return T.img[col];
  };
  const EX = fs => fs * 0.46;

  /* ---------- rich text: words, spaces, arrows, **bold**, $tex$ ---------- */
  function tokens(str, bold) {
    const out = [];
    String(str).split(/(\$[^$]+\$|\*\*[^*]+\*\*)/).forEach(part => {
      if (!part) return;
      if (part[0] === '$' && part.length > 2) { out.push({ k: 'tex', s: part.slice(1, -1) }); return; }
      const b = part.startsWith('**') ? (part = part.slice(2, -2), true) : bold;
      part.split(/( +)/).forEach(w => { if (!w) return; out.push(w.trim() === '' ? { k: 'sp', s: ' ' } : { k: 'w', s: w, b, arr: /^[→←↔⇒]$/.test(w) }); });
    });
    return out;
  }
  function tw(t, fs) {
    if (t.k === 'tex') { const T = TEX.get(t.s); if (T) return T.w * EX(fs); ctx.font = `italic ${fs}px ${SERIF}`; return ctx.measureText(t.s).width; }
    ctx.font = `${t.b ? '600 ' : ''}${fs}px ${SERIF}`; return ctx.measureText(t.s).width;
  }
  function wrap(str, fs, maxw, bold) {
    const rows = []; let row = [], w = 0;
    tokens(str, bold).forEach(t => {
      const ww = tw(t, fs);
      if (t.k === 'sp') { if (row.length) { row.push({ ...t, w: ww }); w += ww; } return; }
      if (w + ww > maxw && row.length) { while (row.length && row[row.length - 1].k === 'sp') w -= row.pop().w; rows.push({ t: row, w }); row = []; w = 0; }
      row.push({ ...t, w: ww }); w += ww;
    });
    while (row.length && row[row.length - 1].k === 'sp') w -= row.pop().w;
    if (row.length) rows.push({ t: row, w });
    return rows;
  }
  const natural = (str, fs, bold) => tokens(str, bold).reduce((s, t) => s + tw(t, fs), 0);

  /* ---------- layout in design pixels (x right, y down) ---------- */
  const NODES = [], EDGES = [];
  const leaves = n => n.w || (n.kids && n.kids.length && !n.stack ? n.kids.reduce((s, c) => s + leaves(c), 0) : 1);
  function prep(n, depth, parent, ci) {
    n.depth = depth; n.parent = parent; n.kids = n.kids || []; n.s = n.s ? [].concat(n.s) : [];
    n.k = n.k || (parent ? (depth === 1 && parent.k === 'ink' ? CYCLE[ci % CYCLE.length] : parent.k) : 'ink');
    n.c = ACC[n.k] || ACC.ink; n.idx = NODES.length; NODES.push(n);
    n.kids.forEach((c, i) => prep(c, depth + 1, n, i));
  }
  function size(n, w) {
    const root = !n.parent, tag = n.n ? String(n.n).toUpperCase() : '';
    n.left = tag && tag.length <= 3;                   // a short tag (chapter number) stands left of the text
    ctx.font = `600 ${n.left ? 15 : FG}px ${MONO}`; const tagw = tag ? ctx.measureText(tag).width + (n.left ? 10 : 12) : 0;
    n.tagw = tagw; n.ind = n.left ? tagw : 0;
    n.ft = root ? FT + 2 : n.stackKid ? FT - 1 : FT; n.fs = n.stackKid ? FS - 1 : FS; n.lt = n.stackKid ? LT - 1 : LT; n.ls = n.stackKid ? LS - 1 : LS;
    const nat = Math.max(natural(n.t, n.ft, true) + tagw, ...n.s.map(l => natural(l, n.fs) + n.ind)) + 2 * PADX + 6;
    n.bw = n.stackKid || n.stack ? w : Math.min(w, Math.max(root ? 220 : 120, nat));
    const inner = n.bw - 2 * PADX - 6 - n.ind;
    n.rt = wrap(n.t, n.ft, inner - (n.left ? 0 : tagw), true); n.rs = [];
    n.s.forEach(l => n.rs.push(...wrap(l, n.fs, inner)));
    n.bh = PADY * 2 + n.rt.length * n.lt + n.rs.length * n.ls + (n.rs.length ? 3 : 0);
    if (!n.kids.length) return;
    if (n.stack) { n.kids.forEach(c => { c.stackKid = true; size(c, w - IND); }); return; }
    const rows = n.wrap ? chunk(n.kids, n.wrap) : [n.kids];
    rows.forEach(r => { const tot = r.reduce((s, c) => s + leaves(c), 0), free = w - HG * (r.length - 1);
      r.forEach(c => { c.aw = n.wrap ? (w - HG * (n.wrap - 1)) / n.wrap : free * leaves(c) / tot; size(c, c.aw); });
      const hmax = Math.max(...r.map(c => c.bh)); r.forEach(c => { c.bh = hmax; }); });
    n.rows = rows;
  }
  const chunk = (a, k) => { const r = []; for (let i = 0; i < a.length; i += k) r.push(a.slice(i, i + k)); return r; };
  function place(n, x, w, y) {                       // returns the bottom of the subtree
    n.x = n.stackKid ? x : x + (w - n.bw) / 2; n.y = y; let bottom = y + n.bh;
    if (!n.kids.length) return bottom;
    if (n.stack) {
      let yy = y + n.bh + 14;
      n.kids.forEach(c => { const b = place(c, x + IND, w - IND, yy); EDGES.push({ a: n, b: c, kind: 'stack' }); yy = b + SG; bottom = b; });
      return bottom;
    }
    let yy = y + n.bh + VG;
    n.rows.forEach((r, ri) => {
      const tot = r.reduce((s, c) => s + leaves(c), 0), free = w - HG * (r.length - 1);
      let xx = x, rb = yy;
      r.forEach(c => { const cw = c.aw; c.colx = xx;
        rb = Math.max(rb, place(c, xx, cw, yy)); EDGES.push({ a: n, b: c, kind: ri ? 'bus' : 'tree', row: ri, rowTop: yy }); xx += cw + HG; });
      bottom = rb; yy = rb + VG;
    });
    return bottom;
  }
  prep(M.root, 0, null, 0);
  ctx.font = `${FS}px ${SERIF}`;
  size(M.root, W0);
  const H0 = place(M.root, 0, W0, 4) + 6;
  const BYID = {}; NODES.forEach(n => { if (n.id) BYID[n.id] = n; });
  (M.links || []).forEach(l => { const a = BYID[l.a], b = BYID[l.b]; if (a && b) EDGES.push({ a, b, kind: 'link', t: l.t, c: ACC[l.k] || ACC.gold }); });
  /* gutters between columns for edges to the second row of a wrapped root */
  const gutters = M.root.rows && M.root.rows.length > 1 ? M.root.rows[0].slice(1).map(c => c.colx - HG / 2) : [];

  /* edge paths as point lists in design pixels */
  function bez(p0, p1, p2, p3, n = 22) { const P = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u;
    P.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]); } return P; }
  function rounded(pts, r = 10) {                     // polyline with rounded corners
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const rr = Math.min(r, l1 / 2, l2 / 2); if (rr < 1) { out.push(b); continue; }
      const p = [b[0] + (a[0] - b[0]) * rr / l1, b[1] + (a[1] - b[1]) * rr / l1], q = [b[0] + (c[0] - b[0]) * rr / l2, b[1] + (c[1] - b[1]) * rr / l2];
      for (let k = 0; k <= 6; k++) { const u = k / 6, v = 1 - u; out.push([v * v * p[0] + 2 * v * u * b[0] + u * u * q[0], v * v * p[1] + 2 * v * u * b[1] + u * u * q[1]]); }
    }
    out.push(pts[pts.length - 1]); return out;
  }
  const cxN = n => n.x + n.bw / 2;
  EDGES.forEach(e => {
    const a = e.a, b = e.b;
    if (e.kind === 'tree') { const y1 = a.y + a.bh, y2 = b.y, m = (y2 - y1) * 0.55; e.P = bez([cxN(a), y1], [cxN(a), y1 + m], [cxN(b), y2 - m], [cxN(b), y2]); }
    else if (e.kind === 'stack') { const sx = a.x + 14; e.P = rounded([[sx, a.y + a.bh], [sx, b.y + Math.min(b.bh / 2, 22)], [b.x, b.y + Math.min(b.bh / 2, 22)]], 8); }
    else if (e.kind === 'bus') {
      const y1 = a.y + a.bh, bus0 = M.root.rows[0][0].y - VG / 2, busr = b.y - VG / 2;
      const g = gutters.length ? gutters.reduce((best, x) => Math.abs(x - cxN(b)) < Math.abs(best - cxN(b)) ? x : best, gutters[0]) : W0 - 4;
      e.P = rounded([[cxN(a), y1], [cxN(a), bus0], [g, bus0], [g, busr], [cxN(b), busr], [cxN(b), b.y]], 12);
    } else {                                           // link: an arc between the nearest sides
      let p0, p3, d0, d3;
      if (b.x >= a.x + a.bw - 2) { p0 = [a.x + a.bw, a.y + a.bh / 2]; p3 = [b.x, b.y + b.bh / 2]; d0 = [1, 0]; d3 = [-1, 0]; }
      else if (a.x >= b.x + b.bw - 2) { p0 = [a.x, a.y + a.bh / 2]; p3 = [b.x + b.bw, b.y + b.bh / 2]; d0 = [-1, 0]; d3 = [1, 0]; }
      else if (b.y >= a.y + a.bh) { p0 = [cxN(a), a.y + a.bh]; p3 = [cxN(b), b.y]; d0 = [0, 1]; d3 = [0, -1]; }
      else { p0 = [cxN(a), a.y]; p3 = [cxN(b), b.y + b.bh]; d0 = [0, -1]; d3 = [0, 1]; }
      const L = Math.max(30, Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) * 0.4);
      e.P = bez(p0, [p0[0] + d0[0] * L, p0[1] + d0[1] * L], [p3[0] + d3[0] * L, p3[1] + d3[1] * L], p3);
    }
    let s = 0; e.S = [0]; for (let i = 1; i < e.P.length; i++) { s += Math.hypot(e.P[i][0] - e.P[i - 1][0], e.P[i][1] - e.P[i - 1][1]); e.S.push(s); } e.len = s;
  });
  /* chamfered outline of a box (design px) */
  const outline = n => { const x0 = n.x, y0 = n.y, x1 = n.x + n.bw, y1 = n.y + n.bh, c = CH;
    return [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]]; };
  NODES.forEach(n => { n.O = outline(n); });

  /* ---------- camera: square-on, nearly orthographic, small tilt toward the pointer, drag to turn ---------- */
  const cam = { az0: M.az ?? 0, el0: M.el ?? 0.13, az: 0, el: 0, daz: 0, del: 0, f: 9000, S: 1, cx: 0, cy: 0, tx: 0, ty: 0, px: 0, py: 0 };
  const XC = W0 / 2, YC = H0 / 2;
  function proj(X, Y, depth) {                          // design point on the slab at the given depth -> screen
    const x = X - XC, z = YC - Y, y = depth, ca = Math.cos(cam.az), sa = Math.sin(cam.az), ce = Math.cos(cam.el), se = Math.sin(cam.el);
    const x1 = x * ca + y * sa, y1 = -x * sa + y * ca, up = z * ce + y1 * se, d = y1 * ce - z * se, k = cam.f / (cam.f + d);
    return [cam.cx + cam.S * k * x1, cam.cy - cam.S * k * up, d, k];
  }
  let Wpx = 0, Hpx = 0, ASP = 1;
  function measureAspect() {                            // the still picture's bounding box decides the frame's height
    cam.az = cam.az0; cam.el = cam.el0; cam.S = 1; cam.cx = 0; cam.cy = 0;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    NODES.forEach(n => [[n.x, n.y], [n.x + n.bw, n.y], [n.x, n.y + n.bh], [n.x + n.bw, n.y + n.bh]].forEach(([X, Y]) => [0, DEP].forEach(d => {
      const p = proj(X, Y, d); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); })));
    cam.bb = [x0, y0, x1, y1]; ASP = (y1 - y0 + 26) / (x1 - x0 + 26);
  }
  measureAspect();
  function fit() {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth || W0, H = Math.round(W * ASP);
    if (W !== Wpx || H !== Hpx) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; Wpx = W; Hpx = H;
      try { const fe = window.frameElement; if (fe && Math.abs(fe.clientHeight - H) > 2) fe.style.height = H + 'px'; } catch (_) {} }   /* the frame follows the map (website) */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bw = cam.bb[2] - cam.bb[0] + 26; cam.S = W / bw;
    cam.cx = W / 2 - cam.S * (cam.bb[0] + cam.bb[2]) / 2; cam.cy = H / 2 - cam.S * (cam.bb[1] + cam.bb[3]) / 2;
  }

  /* ---------- drawing ---------- */
  function path(P) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); }
  const area = Q => { let s = 0; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  function backdrop(T) {
    const g = ctx.createRadialGradient(Wpx * 0.5, Hpx * 0.35, 10, Wpx * 0.5, Hpx * 0.5, Math.max(Wpx, Hpx) * 0.75);
    g.addColorStop(0, '#1b1e22'); g.addColorStop(1, '#121212'); ctx.fillStyle = g; ctx.fillRect(0, 0, Wpx, Hpx);
    const step = 35, D = 240;                          // a blueprint grid on a plane behind the tree: it slides as the view turns
    ctx.lineWidth = 1;
    for (let X = -140; X <= W0 + 140; X += step) { const a = proj(X, -60, D), b = proj(X, H0 + 60, D); ctx.strokeStyle = 'rgba(237,237,237,0.045)'; path([a, b]); ctx.stroke(); }
    for (let Y = -60; Y <= H0 + 60; Y += step) { const a = proj(-140, Y, D), b = proj(W0 + 140, Y, D); ctx.strokeStyle = 'rgba(237,237,237,0.045)'; path([a, b]); ctx.stroke(); }
    ctx.fillStyle = 'rgba(237,237,237,0.10)';
    for (let X = -140; X <= W0 + 140; X += step * 2) for (let Y = -60; Y <= H0 + 60; Y += step * 2) { const p = proj(X, Y, D); ctx.fillRect(p[0] - 1, p[1] - 1, 2, 2); }
  }
  function edge(e, T, lit, dim) {
    const show = Math.min(e.a.app, e.b.app); if (show <= 0) return;
    const depth = e.kind === 'link' ? DEP * 0.5 : DEP * 0.5, col = e.kind === 'link' ? e.c : e.b.c;
    const n = Math.max(2, Math.ceil(e.P.length * show)), Q = e.P.slice(0, n).map(p => proj(p[0], p[1], depth));
    const al = dim ? 0.25 : 1;
    path(Q); ctx.strokeStyle = rgba(col, 0.10 * al); ctx.lineWidth = (lit ? 9 : 6) * cam.S; ctx.setLineDash([]); ctx.stroke();
    path(Q); ctx.strokeStyle = rgba(col, (lit ? 0.95 : 0.55) * al); ctx.lineWidth = (lit ? 2.2 : 1.5) * cam.S;
    ctx.setLineDash(e.kind === 'link' ? [6 * cam.S, 5 * cam.S] : []); ctx.stroke(); ctx.setLineDash([]);
    if (show < 1 || calm) { if (e.kind === 'link' && e.t && show >= 1) CHIPS.push([e, col, al]); return; }
    const per = e.kind === 'link' ? 3.2 : 2.4, ph = ((T / per) + e.a.idx * 0.137 + e.b.idx * 0.071) % 1;   // a light pulse runs from parent to child
    const s = ph * e.len; let i = 1; while (i < e.S.length - 1 && e.S[i] < s) i++;
    const u = (s - e.S[i - 1]) / ((e.S[i] - e.S[i - 1]) || 1), X = e.P[i - 1][0] + (e.P[i][0] - e.P[i - 1][0]) * u, Y = e.P[i - 1][1] + (e.P[i][1] - e.P[i - 1][1]) * u;
    const p = proj(X, Y, depth), r = (lit ? 7 : 5) * cam.S, g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    g.addColorStop(0, rgba([255, 255, 255], 0.95 * al)); g.addColorStop(0.35, rgba(col, 0.8 * al)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 2 * Math.PI); ctx.fill();
    if (e.kind === 'link' && e.t) CHIPS.push([e, col, al]);
  }
  const CHIPS = [];                                     // link labels: drawn last, on top of the boxes
  function chip(e, col, al) {
    const m = e.P[Math.floor(e.P.length / 2)], p = proj(m[0], m[1], DEP * 0.5), fs = 15 * cam.S * p[3];
    ctx.font = `italic ${fs}px ${SERIF}`; const w = ctx.measureText(e.t).width + 14 * cam.S, h = fs + 8 * cam.S;
    ctx.fillStyle = 'rgba(19,19,19,0.92)'; ctx.strokeStyle = rgba(col, 0.8 * al); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(p[0] - w / 2, p[1] - h / 2, w, h, h / 2) : ctx.rect(p[0] - w / 2, p[1] - h / 2, w, h); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(ACC.ink, al); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.t, p[0], p[1] + 0.5);
  }
  function slab(n, lit, dim) {
    const a = n.app; if (a <= 0) return;
    const lift = (1 - a) * 18, O = n.O.map(([X, Y]) => [X, Y + lift]);
    const F = O.map(([X, Y]) => proj(X, Y, 0)), B = O.map(([X, Y]) => proj(X, Y, DEP));
    ctx.globalAlpha = a * (dim ? 0.38 : 1);
    const c = n.c, dash = n.plan ? [5 * cam.S, 4 * cam.S] : [];
    /* the sides: each edge of the outline extruded backwards; draw those that face the viewer */
    for (let i = 0; i < O.length; i++) { const j = (i + 1) % O.length, Q = [F[i], F[j], B[j], B[i]];
      if (area(Q) >= 0) continue;
      const ny = O[j][0] - O[i][0], top = ny > 0.5 && Math.abs(O[j][1] - O[i][1]) < 0.5;   // the top edge gets the light
      ctx.fillStyle = mix(c, top ? 0.36 : 0.2); path(Q); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rgba(c, 0.35); ctx.lineWidth = 0.8; ctx.stroke(); }
    /* the front face: a dark glass card with a lit top */
    const g = ctx.createLinearGradient(0, F[0][1], 0, F[4][1]);
    g.addColorStop(0, mix(c, n.parent ? 0.2 : 0.16)); g.addColorStop(1, mix(c, n.parent ? 0.08 : 0.07));
    path(F); ctx.closePath(); ctx.fillStyle = n.plan ? 'rgba(19,19,19,0.9)' : g; ctx.fill();
    if (lit) { ctx.shadowColor = rgba(c, 0.9); ctx.shadowBlur = 16 * cam.S; }
    ctx.setLineDash(dash); ctx.strokeStyle = rgba(c, lit ? 1 : 0.85); ctx.lineWidth = (lit ? 2 : 1.3) * cam.S; ctx.stroke(); ctx.setLineDash([]);
    ctx.shadowBlur = 0;
    /* everything printed on the face is drawn in the face's own plane: an affine map from box coordinates */
    const o = proj(n.x, n.y + lift, 0), pa = proj(n.x + n.bw, n.y + lift, 0), pb = proj(n.x, n.y + lift + n.bh, 0), dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr * (pa[0] - o[0]) / n.bw, dpr * (pa[1] - o[1]) / n.bw, dpr * (pb[0] - o[0]) / n.bh, dpr * (pb[1] - o[1]) / n.bh, dpr * o[0], dpr * o[1]);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    if (n.parent) { ctx.strokeStyle = rgba(c, 0.95); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4.5, CH + 3); ctx.lineTo(4.5, n.bh - CH - 3); ctx.stroke(); }
    const root = !n.parent, centre = root || n.center, x0 = PADX + 6 + n.ind;
    let Y = PADY;
    const rowsDraw = (rows, fs, lh, col, bold) => rows.forEach(r => {
      let X = centre ? (n.bw - r.w) / 2 : x0; const base = Y + lh * 0.73;
      r.t.forEach(t => {
        if (t.k === 'tex') { const T = TEX.get(t.s);
          if (T) { const im = texImg(T, col), ex = EX(fs); if (im.complete && im.naturalWidth) ctx.drawImage(im, X, base - (T.h + T.va) * ex, T.w * ex, T.h * ex); }
          else { ctx.font = `italic ${fs}px ${SERIF}`; ctx.fillStyle = col; ctx.fillText(t.s, X, base); } }
        else if (t.k === 'w') { ctx.font = `${t.b || bold ? '600 ' : ''}${fs}px ${SERIF}`; ctx.fillStyle = t.arr ? rgba(c, 1) : col; ctx.fillText(t.s, X, base); }
        X += t.w;
      });
      Y += lh;
    });
    rowsDraw(n.rt, n.ft, n.lt, '#f4f4f4', true);
    if (n.rs.length) Y += 3;
    rowsDraw(n.rs, n.fs, n.ls, '#d6d6d6', false);
    if (n.n) { ctx.font = `600 ${n.left ? 15 : FG}px ${MONO}`; ctx.fillStyle = rgba(c, 1);
      if (n.left) ctx.fillText(String(n.n).toUpperCase(), PADX + 6, PADY + LT * 0.72);
      else { ctx.textAlign = 'right'; ctx.fillText(String(n.n).toUpperCase(), n.bw - PADX + 2, PADY + LT * 0.7); } }
    if (n.href && lit) { ctx.font = `600 13px ${MONO}`; ctx.fillStyle = rgba(c, 1); ctx.textAlign = 'right'; ctx.fillText('OPEN ↗', n.bw - 9, n.bh - 7); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
  }

  /* ---------- interaction ---------- */
  let hover = null, drag = null, moved = 0;
  const inPoly = (x, y, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) {
    if ((Q[i][1] > y) !== (Q[j][1] > y) && x < (Q[j][0] - Q[i][0]) * (y - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; } return c; };
  function pick(ev) { const r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    for (let i = NODES.length - 1; i >= 0; i--) { const n = NODES[i]; if (inPoly(x, y, n.O.map(([X, Y]) => proj(X, Y, 0)))) return n; } return null; }
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, cam.daz, cam.del]; moved = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (drag) { moved = Math.max(moved, Math.hypot(e.clientX - drag[0], e.clientY - drag[1]));
      cam.daz = clamp(drag[2] + (e.clientX - drag[0]) * 0.003, -0.35, 0.35); cam.del = clamp(drag[3] + (e.clientY - drag[1]) * 0.002, -0.12, 0.25); }
    const r = cv.getBoundingClientRect();                 /* a small tilt toward the pointer: the map stays square-on */
    cam.tx = ((e.clientX - r.left) / r.width - 0.5) * 0.06; cam.ty = -((e.clientY - r.top) / r.height - 0.5) * 0.04;
    hover = pick(e); cv.style.cursor = drag && moved > 4 ? 'grabbing' : hover && hover.href ? 'pointer' : 'default'; });
  cv.addEventListener('pointerup', e => { const n = pick(e);
    if (moved < 5 && n && n.href) { const url = /^https?:/.test(n.href) ? n.href : '../' + n.href; try { window.top.location.href = new URL(url, location.href).href; } catch (_) { window.open(url, '_top'); } }
    drag = null; });
  cv.addEventListener('pointerleave', () => { hover = null; cam.tx = 0; cam.ty = 0; });

  /* ---------- clock ---------- */
  let T = 0, T0 = null, last = null, vis = true, seen = still || calm;
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; });
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { vis = e[0].isIntersecting && !document.hidden; if (vis) seen = true; }).observe(cv);
  else seen = true;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = last === null ? 0 : clamp((now - last) / 1000, 0, 0.05); last = now;
    if (!vis && Wpx) return;
    if (seen) { if (T0 === null) T0 = T; T += dt; }
    const sway = still || calm ? 0 : 1;                   /* pointer tilt off in screenshots and reduced motion */
    cam.px += (cam.tx - cam.px) * Math.min(1, dt * 6); cam.py += (cam.ty - cam.py) * Math.min(1, dt * 6);   /* eased pointer tilt */
    cam.az = cam.az0 + cam.daz + sway * cam.px;
    cam.el = cam.el0 + cam.del + sway * cam.py;
    fit();
    const build = still || calm ? 99 : T - (T0 ?? 0);
    NODES.forEach(n => { n.app = ease((build - 0.12 - n.depth * 0.32 - n.idx * 0.035) / 0.55); });
    const path2root = new Set(); for (let n = hover; n; n = n.parent) path2root.add(n);
    const sub = new Set(); const walk = n => { sub.add(n); n.kids.forEach(walk); }; if (hover) walk(hover);
    const focus = n => !hover || path2root.has(n) || sub.has(n);
    backdrop(T);
    CHIPS.length = 0;
    EDGES.forEach(e => edge(e, still ? 0.35 : T, hover && path2root.has(e.b) && path2root.has(e.a), hover && !(focus(e.a) && focus(e.b))));
    NODES.slice().sort((a, b) => proj(cxN(b), b.y + b.bh / 2, DEP / 2)[2] - proj(cxN(a), a.y + a.bh / 2, DEP / 2)[2])
      .forEach(n => slab(n, hover && path2root.has(n), hover && !focus(n)));
    CHIPS.forEach(c => chip(c[0], c[1], c[2]));
  }
  requestAnimationFrame(t => { frame(t); window.MAP_READY = true; });
}
