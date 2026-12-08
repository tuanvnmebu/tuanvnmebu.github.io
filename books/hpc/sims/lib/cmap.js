/* Concept-map helper for the static maps sims/map-*.html (same look as sims/overview-map.html).
   Usage:  cmap('svgId', { W: 900, nodes: [...], edges: [...], texts: [...] });
   node:  { id, x, y, w, t: ['line 1', 'line 2'], k: 'root'|'A'|'a'|'B'|'b'|'C'|'c'|'D'|'d'|'same'|'note',
            n: badge text (e.g. chapter number), href: 'NN-name.html', al: 'l' (left-aligned text), fs: font size, h: fixed height }
           Capital keys (A, B, C, D) are branch heads (bold, darker fill); lower-case keys are items of that branch.
   edge:  { a: fromId, b: toId, type: 'down' (elbow from bottom to top, default) | 'right' (elbow from right side to left side)
            | 'line' (straight, centre to centre, clipped at the boxes) | 'spine' (from the parent's bottom-left down, then right into the child's left side; for lists), arrow: true, dash: true, ym: y of the elbow, ax/bx: x offsets, label }
   text:  { x, y, t, fs, a: 'start'|'middle'|'end', c: colour, b: bold, i: italic }
   Text may contain I('x') for italic letters and <tspan baseline-shift="sub" font-size="13">..</tspan> for subscripts. */
const I = s => `<tspan font-style="italic">${s}</tspan>`;
const SUB = s => `<tspan baseline-shift="sub" font-size="13">${s}</tspan>`;
const PAL = {
  root: { s: '#2b4c7e', f: '#eef1f5', b: 1, fs: 19 },
  A: { s: '#2b4c7e', f: '#dfe7f1', b: 1 }, a: { s: '#2b4c7e', f: '#f1f5fa' },
  B: { s: '#b5531f', f: '#f6e6dc', b: 1 }, b: { s: '#b5531f', f: '#fbf4ef' },
  C: { s: '#2f6b4f', f: '#e0ede6', b: 1 }, c: { s: '#2f6b4f', f: '#f2f7f4' },
  D: { s: '#5b3f8c', f: '#e9e2f3', b: 1 }, d: { s: '#5b3f8c', f: '#f6f2fb' },
  same: { s: '#8a6d00', f: '#fbf3d5', b: 1 },
  note: { s: '#555', f: '#f4f4f4' } };

function cmap(id, S) {
  const W = S.W || 900, LH = 22, B = {};
  let s = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#7d7d7d" stroke-width="1.6"/></marker></defs>`;
  let ed = '', nd = '', tx = '', maxY = 0;
  (S.nodes || []).forEach(n => {
    const p = PAL[n.k || 'a'], fs = n.fs || p.fs || 17, lh = Math.max(LH, fs * 1.28), h = n.h || 14 + n.t.length * lh;
    B[n.id] = { x: n.x, y: n.y, w: n.w, h, cx: n.x + n.w / 2, cy: n.y + h / 2 }; maxY = Math.max(maxY, n.y + h);
    const left = n.al === 'l' || n.n !== undefined, x0 = n.x + (n.n !== undefined ? 34 : 12);
    let g = `<rect class="box" x="${n.x}" y="${n.y}" width="${n.w}" height="${h}" rx="7" fill="${p.f}" stroke="${p.s}" stroke-width="${p.b ? 1.6 : 1.15}"/>`;
    if (n.n !== undefined) g += `<text x="${n.x + 12}" y="${n.y + 7 + lh - 4}" font-size="15" font-weight="600" fill="${p.s}">${n.n}</text>`;
    const top = n.y + (h - n.t.length * lh) / 2;
    g += n.t.map((l, i) => `<text x="${left ? x0 : n.x + n.w / 2}" y="${(top + (i + 1) * lh - lh * .28).toFixed(1)}" text-anchor="${left ? 'start' : 'middle'}" font-size="${fs}"${p.b ? ' font-weight="600"' : ''} fill="#111">${l}</text>`).join('');
    nd += n.href ? `<a href="../${n.href}" target="_top">${g}</a>` : `<g>${g}</g>`;
  });
  const clip = (b, x, y) => { const dx = x - b.cx, dy = y - b.cy; if (!dx && !dy) return [x, y];
    const t = Math.min(dx ? (b.w / 2) / Math.abs(dx) : 1e9, dy ? (b.h / 2) / Math.abs(dy) : 1e9); return [b.cx + dx * t, b.cy + dy * t]; };
  (S.edges || []).forEach(e => {
    const A = B[e.a], C = B[e.b]; if (!A || !C) return;
    const st = `fill="none" stroke="#9a9a9a" stroke-width="1.6"${e.dash ? ' stroke-dasharray="5 4"' : ''}${e.arrow ? ' marker-end="url(#ar)"' : ''}`;
    let d, lx, ly;
    if (e.type === 'spine') { const x = A.x + (e.sx || 16); d = `M${x} ${A.y + A.h}V${C.cy}H${C.x - (e.arrow ? 2 : 0)}`; lx = x; ly = C.cy; }
    else if (e.type === 'right') { const x1 = A.x + A.w, y1 = A.cy + (e.ay || 0), x2 = C.x - (e.arrow ? 2 : 0), y2 = C.cy + (e.by || 0), xm = e.xm ?? (x1 + x2) / 2;
      d = `M${x1} ${y1}H${xm}V${y2}H${x2}`; lx = xm; ly = (y1 + y2) / 2; }
    else if (e.type === 'line') { const p = clip(A, C.cx, C.cy), q = clip(C, A.cx, A.cy); d = `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`; lx = (p[0] + q[0]) / 2; ly = (p[1] + q[1]) / 2; }
    else { const x1 = A.cx + (e.ax || 0), y1 = A.y + A.h, x2 = C.cx + (e.bx || 0), y2 = C.y - (e.arrow ? 2 : 0), ym = e.ym ?? (y1 + y2) / 2;
      d = x1 === x2 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${ym}H${x2}V${y2}`; lx = x2; ly = ym; }
    ed += `<path d="${d}" ${st}/>`;
    if (e.label) tx += `<text x="${lx + (e.lx || 6)}" y="${ly + (e.ly || -6)}" font-size="15.5" font-style="italic" fill="#333" text-anchor="${e.la || 'start'}">${e.label}</text>`;
  });
  (S.texts || []).forEach(t => { tx += `<text x="${t.x}" y="${t.y}" text-anchor="${t.a || 'start'}" font-size="${t.fs || 16}"${t.b ? ' font-weight="600"' : ''}${t.i ? ' font-style="italic"' : ''} fill="${t.c || '#222'}">${t.t}</text>`; maxY = Math.max(maxY, t.y + 6); });
  const svg = document.getElementById(id); svg.setAttribute('viewBox', `0 0 ${W} ${Math.ceil(maxY + 8)}`);
  svg.innerHTML = s + ed + nd + tx;
}
