/* Concept-map helper: draws a static SVG diagram of boxes and connectors in the style of overview-map.html.
   Usage:  cmap('map', { W: 900, nodes: [...], edges: [...], bands: [...] })
   node:  { id, x, y, w, t: ['line 1', 'line 2'], k: style, href: '03-ale.html' or a full https:// URL (other book), n: 'Ch. 3', al: 'l', fs: 17 }
          x, y = top-left corner; the height follows from the number of lines.
          k = 'root' | 'a' | 'b' | 'c' | 'ah' | 'bh' | 'ch' (bold headers) | 'same' | 'diff' | 'warn' | 'link' | 'note'
   edge:  { a: id, b: id, t: 'label', k: 'tree' (elbow, a above b) | 'line' (straight), dash: true, both: true, lx, ly }
   band:  { x, y, w, h, t: 'label', k: 'same' | 'diff' | 'a' | 'b' | 'c' }  background group with a label
   Text may contain I('x') for italics (no combining accents such as an overdot: they render badly; write 'shear rate'), and <tspan baseline-shift="sub" font-size="13">..</tspan>. */
const I = s => `<tspan font-style="italic">${s}</tspan>`;
const SUB = s => `<tspan baseline-shift="sub" font-size="13">${s}</tspan>`;
const SUPx = s => `<tspan baseline-shift="super" font-size="13">${s}</tspan>`;
const CM_STYLE = {
  root: { f: '#eef1f5', s: '#2b4c7e', b: 1, fs: 20 },
  a: { f: '#f1f5fa', s: '#2b4c7e' }, ah: { f: '#dfe7f1', s: '#2b4c7e', b: 1 },
  b: { f: '#fbf4ef', s: '#b5531f' }, bh: { f: '#f6e6dc', s: '#b5531f', b: 1 },
  c: { f: '#f2f7f4', s: '#2f6b4f' }, ch: { f: '#e0ede6', s: '#2f6b4f', b: 1 },
  same: { f: '#e3f0e8', s: '#2f6b4f', b: 1 }, diff: { f: '#f8e8dd', s: '#b5531f', b: 1 },
  warn: { f: '#fbe6e4', s: '#b42318', b: 1 }, link: { f: '#ffffff', s: '#6b7280', d: '5 4' },
  note: { f: 'none', s: 'none' }
};
function cmap(id, M) {
  const LH = 22, PAD = 12, svg = document.getElementById(id), N = {};
  let bg = '', ed = '', bx = '', maxY = 0;
  (M.nodes || []).forEach(n => { const fs = n.fs || (CM_STYLE[n.k] || {}).fs || 17; n.top = n.n ? 13 : 0; n.h = n.h || (PAD + 6 + n.top + n.t.length * Math.max(LH, fs + 4)); n.fs0 = fs; N[n.id] = n; maxY = Math.max(maxY, n.y + n.h); });
  (M.bands || []).forEach(b => { const st = CM_STYLE[b.k] || CM_STYLE.a;
    bg += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="12" fill="${st.f}" fill-opacity=".55" stroke="${st.s}" stroke-width="1.2" stroke-dasharray="6 5"/>`;
    if (b.t) bg += `<text x="${b.x + 12}" y="${b.y + 21}" font-size="15" font-weight="600" fill="${st.s}">${b.t}</text>`;
    maxY = Math.max(maxY, b.y + b.h); });
  const cx = n => n.x + n.w / 2, cy = n => n.y + n.h / 2;
  (M.edges || []).forEach(e => { const a = N[e.a], b = N[e.b]; if (!a || !b) return;
    const col = e.c || '#8a8a8a', dash = e.dash ? ' stroke-dasharray="6 5"' : '', mk = ` marker-end="url(#ar${id})"` + (e.both ? ` marker-start="url(#al${id})"` : '');
    let d, lx, ly;
    if ((e.k || 'tree') === 'tree') { const y1 = a.y + a.h, y2 = b.y, my = e.my ?? (y1 + y2) / 2;
      d = `M${cx(a)} ${y1}V${my}H${cx(b)}V${y2 - 2}`; lx = cx(b); ly = my + (y2 - my) / 2 + 5; }
    else { let x1, y1, x2, y2;
      if (b.x >= a.x + a.w - 1) { x1 = a.x + a.w; x2 = b.x; y1 = cy(a); y2 = cy(b); }
      else if (a.x >= b.x + b.w - 1) { x1 = a.x; x2 = b.x + b.w; y1 = cy(a); y2 = cy(b); }
      else if (b.y >= a.y + a.h) { x1 = cx(a); x2 = cx(b); y1 = a.y + a.h; y2 = b.y; }
      else { x1 = cx(a); x2 = cx(b); y1 = a.y; y2 = b.y + b.h; }
      if (e.sx !== undefined) x1 = a.x + e.sx * a.w; if (e.ex !== undefined) x2 = b.x + e.ex * b.w;
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, sh = 3; x2 -= (x2 - x1) / L * sh; y2 -= (y2 - y1) / L * sh;
      d = `M${x1} ${y1}L${x2} ${y2}`; lx = (x1 + x2) / 2; ly = (y1 + y2) / 2 - 7; }
    ed += `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.7"${dash}${mk}/>`;
    if (e.t) ed += `<text x="${lx + (e.lx || 0)}" y="${ly + (e.ly || 0)}" text-anchor="${e.la || 'middle'}" font-size="15" font-style="italic" fill="#333" class="lab">${e.t}</text>`; });
  (M.nodes || []).forEach(n => { const st = CM_STYLE[n.k] || CM_STYLE.a, fs = n.fs0, lh = Math.max(LH, fs + 4);
    let g = n.k === 'note' ? '' : `<rect class="item" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${st.f}" stroke="${st.s}" stroke-width="${st.b ? 1.6 : 1.15}"${st.d ? ` stroke-dasharray="${st.d}"` : ''}/>`;
    const left = n.al === 'l', tx = left ? n.x + 14 : n.x + n.w / 2, y0 = n.y + n.top + (n.h - n.top) / 2 - (n.t.length - 1) * lh / 2 + fs * .34;
    g += n.t.map((l, i) => `<text x="${tx}" y="${y0 + i * lh}" text-anchor="${left ? 'start' : 'middle'}" font-size="${fs}" font-weight="${st.b && i === 0 ? 600 : 400}" fill="#111">${l}</text>`).join('');
    if (n.n) g += `<text x="${n.x + n.w - 8}" y="${n.y + 16}" text-anchor="end" font-size="14" font-weight="600" fill="${st.s === 'none' ? '#555' : st.s}">${n.n}</text>`;
    bx += n.href ? `<a href="${/^https?:/.test(n.href) ? n.href : '../' + n.href}" target="_top">${g}</a>` : `<g>${g}</g>`; });
  const W = M.W || 900, H = Math.max(120, maxY + 8);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<defs><marker id="ar${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#8a8a8a" stroke-width="1.6"/></marker>`
    + `<marker id="al${id}" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M9 1L1 5L9 9" fill="none" stroke="#8a8a8a" stroke-width="1.6"/></marker></defs>` + bg + ed + bx;
}
