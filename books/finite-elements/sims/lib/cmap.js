/* Concept maps: static SVG diagrams in the style of overview-map.html (same fonts, colours, boxes, arrows).
   Usage in sims/map-<topic>.html:
     <svg id="map" role="img" aria-label="..."></svg>
     <script src="lib/cmap.js"></script>
     <script> cmap('map', { nodes: {...}, edges: [...], bands: [...], notes: [...] }); </script>
   Coordinates are in a viewBox W units wide (default 700, matching the ~600-700 px text column of the book,
   so that font sizes 16-20 stay legible); the height is found automatically. Keep at most 3 boxes per row
   (5 narrow ones at most) and lines under ~26 characters.
   node   id: { x: centre x, y: top, w: width, t: ['line 1', 'line 2'], c: colour, k: kind, href: 'NN-name.html' }
            colours: blue, orange, green, purple, red, grey.  kinds: 'root' (bold, large), 'head' (bold), 'item' (default), 'soft' (dashed, no fill).
            al: 'start' left-aligns the lines (default centred).
   edge   { a: from id, b: to id, r: route, t: label, dash: true, both: true, c: colour, ym: elbow height, tx, ty: label offset }
            routes: 'v' down from a to b with an elbow (default), 'h' side to side, 's' straight between the box edges.
   band   { x, y, w, h, t: label, c: colour, at: 'tl' | 'bl' | 'tr' | 'br' }   a tinted region drawn behind the boxes.
   note   { x, y, t: text, a: 'start' | 'middle' | 'end', c: colour, b: bold, i: italic, s: font size }
   Text may contain I('x') for italic letters, sub('2') and sup('2'). */
const I = s => `<tspan font-style="italic">${s}</tspan>`;
const sub = s => `<tspan baseline-shift="sub" font-size="13">${s}</tspan>`;
const sup = s => `<tspan baseline-shift="super" font-size="13">${s}</tspan>`;
const PAL = {
  blue:   { s: '#2b4c7e', h: '#dfe7f1', f: '#f1f5fa' },
  orange: { s: '#b5531f', h: '#f6e6dc', f: '#fbf4ef' },
  green:  { s: '#2f6b4f', h: '#e0ede6', f: '#f2f7f4' },
  purple: { s: '#5b3f8c', h: '#e8e1f3', f: '#f6f3fa' },
  red:    { s: '#a3262a', h: '#f5dedf', f: '#fbf2f2' },
  grey:   { s: '#555b66', h: '#e9ebef', f: '#f6f7f9' } };
(() => { const st = document.createElement('style');
  st.textContent = `body{margin:0;padding:6px 4px;background:#fff}
  svg{display:block;width:100%;height:auto;font-family:"STIX Two Text","Times New Roman",Times,serif}
  a .bx{transition:stroke-width .15s} a:hover .bx{stroke-width:2.4} a{cursor:pointer}
  .el{paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}`;
  document.head.appendChild(st); })();

function cmap(id, o) {
  const W = o.W || 700, LH = 22, N = o.nodes || {};
  const FS = { root: 20, head: 18, item: 17, soft: 17 }, FW = { root: 600, head: 600, item: 400, soft: 400 };
  Object.values(N).forEach(n => { n.k = n.k || 'item'; n.t = [].concat(n.t); n.h = n.h || (16 + n.t.length * LH + (n.k === 'root' ? 4 : 0)); });
  let maxY = 0, s = `<defs>${Object.entries(PAL).concat([['def', { s: '#8f8f8f' }]]).map(([k, p]) =>
    `<marker id="ar-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9" fill="none" stroke="${p.s}" stroke-width="1.6"/></marker>`).join('')}</defs>`;
  /* bands behind everything */
  (o.bands || []).forEach(b => { const p = PAL[b.c || 'grey'], at = b.at || 'tl';
    s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${p.f}" stroke="${p.s}" stroke-width="1" stroke-dasharray="5 4"/>`;
    if (b.t) { const tx = at[1] === 'l' ? b.x + 12 : b.x + b.w - 12, ty = at[0] === 't' ? b.y + 21 : b.y + b.h - 9;
      s += `<text x="${tx}" y="${ty}" text-anchor="${at[1] === 'l' ? 'start' : 'end'}" font-size="16" font-style="italic" font-weight="600" fill="${p.s}">${b.t}</text>`; }
    maxY = Math.max(maxY, b.y + b.h); });
  /* edges */
  const box = n => ({ l: n.x - n.w / 2, r: n.x + n.w / 2, t: n.y, b: n.y + n.h, cx: n.x, cy: n.y + n.h / 2 });
  const clip = (B, dx, dy) => { const tx = dx ? (B.r - B.l) / 2 / Math.abs(dx) : 1e9, ty = dy ? (B.b - B.t) / 2 / Math.abs(dy) : 1e9, t = Math.min(tx, ty); return [B.cx + dx * t, B.cy + dy * t]; };
  (o.edges || []).forEach(e => { const A = box(N[e.a]), B = box(N[e.b]), col = e.c ? PAL[e.c].s : '#8f8f8f', mk = e.c || 'def';
    let d, lx, ly;
    if ((e.r || 'v') === 'v') { const down = B.t >= A.b, y1 = down ? A.b : A.t, y2 = down ? B.t : B.b, ym = e.ym ?? (y1 + y2) / 2;
      d = Math.abs(A.cx - B.cx) < 1 ? `M${A.cx} ${y1}V${y2}` : `M${A.cx} ${y1}V${ym}H${B.cx}V${y2}`; lx = B.cx; ly = Math.abs(A.cx - B.cx) < 1 ? (y1 + y2) / 2 + 5 : ym - 6; }
    else if (e.r === 'h') { const right = B.l >= A.r, x1 = right ? A.r : A.l, x2 = right ? B.l : B.r, xm = (x1 + x2) / 2;
      d = Math.abs(A.cy - B.cy) < 1 ? `M${x1} ${A.cy}H${x2}` : `M${x1} ${A.cy}H${xm}V${B.cy}H${x2}`; lx = xm; ly = Math.min(A.cy, B.cy) - 7; }
    else { const dx = B.cx - A.cx, dy = B.cy - A.cy, p = clip(A, dx, dy), q = clip(B, -dx, -dy); d = `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; lx = (p[0] + q[0]) / 2 + 6; ly = (p[1] + q[1]) / 2; }
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.6" ${e.dash ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#ar-${mk})" ${e.both ? `marker-start="url(#ar-${mk})"` : ''}/>`;
    if (e.t) s += `<text class="el" x="${lx + (e.tx || 0)}" y="${ly + (e.ty || 0)}" text-anchor="${e.ta || 'middle'}" font-size="16" font-style="italic" fill="${e.c ? col : '#333'}">${e.t}</text>`; });
  /* boxes */
  Object.values(N).forEach(n => { const p = PAL[n.c || 'grey'], B = box(n), fs = FS[n.k], left = n.al === 'start';
    const fill = n.k === 'root' || n.k === 'head' ? p.h : n.k === 'soft' ? '#fff' : p.f;
    let g = `<rect class="bx" x="${B.l}" y="${B.t}" width="${n.w}" height="${n.h}" rx="7" fill="${fill}" stroke="${p.s}" stroke-width="${n.k === 'root' ? 1.8 : n.k === 'head' ? 1.6 : 1.2}" ${n.k === 'soft' ? 'stroke-dasharray="5 4"' : ''}/>`;
    const y0 = B.t + 8 + (n.h - 16 - n.t.length * LH) / 2 + LH * 0.74;
    n.t.forEach((l, i) => { g += `<text x="${left ? B.l + 12 : n.x}" y="${(y0 + i * LH).toFixed(1)}" text-anchor="${left ? 'start' : 'middle'}" font-size="${i && n.k !== 'item' && n.k !== 'soft' ? 17 : fs}" font-weight="${i ? 400 : FW[n.k]}" fill="#111">${l}</text>`; });
    s += n.href ? `<a href="../${n.href}" target="_top">${g}</a>` : `<g>${g}</g>`;
    maxY = Math.max(maxY, B.b); });
  /* free notes */
  (o.notes || []).forEach(t => { const col = t.c ? PAL[t.c].s : '#222';
    s += `<text x="${t.x}" y="${t.y}" text-anchor="${t.a || 'start'}" font-size="${t.s || 16.5}" ${t.b ? 'font-weight="600"' : ''} ${t.i ? 'font-style="italic"' : ''} fill="${col}">${t.t}</text>`;
    maxY = Math.max(maxY, t.y + 6); });
  const svg = document.getElementById(id); svg.setAttribute('viewBox', `0 0 ${W} ${Math.ceil(maxY + 8)}`); svg.innerHTML = s;
}
