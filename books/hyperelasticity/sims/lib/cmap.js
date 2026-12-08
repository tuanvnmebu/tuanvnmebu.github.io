/* Concept maps in the style of sims/overview-map.html: boxes, groups and arrows in one SVG.
   Usage in a page:  <svg id="map"></svg>  then  cmap('map', { W: 900, groups: [...], nodes: [...], edges: [...] });
   group: { x, y, w, h, t: 'title', k: 'a', tb: true }             dashed frame behind the boxes; tb = title centred at the bottom
   node:  { id, x, y, w, t: ['line 1', 'line 2'], k: 'root'|'a'|'b'|'c'|'d'|'grey'|'none', href, fs, h }  ('none' = invisible anchor for an arrow)
          x, y = top-left corner; the height follows the number of lines unless h is given.
          href = chapter page, e.g. '04-neo-hookean.html' (opens in the whole window).
   edge:  { f: 'from id', t: 'to id', k: 'v'|'h'|'s', l: 'label', dash: true, lx, ly, a: 'start'|'middle'|'end' }
          or { k: 'bus', from: ['id1', 'id2', ...], t: 'to id', ym } : several boxes joined by a bar at height ym, one arrow down.
          v = down from the bottom of f to the top of t (elbow if needed); h = sideways; s = straight line.
   Text may contain I('x') for italic math letters, sub('0') and sup('T') for indices. */
const I = s => `<tspan font-style="italic">${s}</tspan>`;
const B = s => `<tspan font-weight="700">${s}</tspan>`;
const sub = s => `<tspan baseline-shift="sub" font-size="72%">${s}</tspan>`;
const sup = s => `<tspan baseline-shift="super" font-size="72%">${s}</tspan>`;
const CM_STYLE = {
  root: { s: '#2b4c7e', f: '#eef1f5', ink: '#111', fw: 600 },
  a:    { s: '#2b4c7e', f: '#f1f5fa', h: '#dfe7f1', ink: '#111' },
  b:    { s: '#b5531f', f: '#fbf4ef', h: '#f6e6dc', ink: '#111' },
  c:    { s: '#2f6b4f', f: '#f2f7f4', h: '#e0ede6', ink: '#111' },
  d:    { s: '#6b3fa0', f: '#f7f2fc', h: '#ebe0f6', ink: '#111' },
  grey: { s: '#555',    f: '#f4f4f4', h: '#e9e9e9', ink: '#222' } };

function cmap(id, spec) {
  const LH = spec.lh || 22, FS = spec.fs || 17, W = spec.W || 900;
  const N = {};
  (spec.nodes || []).forEach(n => { n.h = n.h || 16 + n.t.length * LH; N[n.id] = n; });
  let g = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#7d7d7d" stroke-width="1.6"/></marker></defs>`;
  let maxY = 0;
  (spec.groups || []).forEach(q => { const st = CM_STYLE[q.k || 'grey'];
    g += `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="10" fill="${st.f}" fill-opacity=".55" stroke="${st.s}" stroke-width="1.3" stroke-dasharray="6 5"/>`;
    if (q.t) g += `<text x="${q.tb ? q.x + q.w / 2 : q.x + 12}" y="${q.tb ? q.y + q.h - 12 : q.y + 21}" text-anchor="${q.tb ? 'middle' : 'start'}" font-size="${q.fs || 16}" font-weight="600" fill="${st.s}">${q.t}</text>`;
    maxY = Math.max(maxY, q.y + q.h); });
  /* edges first, so the boxes sit on top of the line ends */
  const cx = n => n.x + n.w / 2, cy = n => n.y + n.h / 2;
  let e = '';
  (spec.edges || []).filter(d => d.k === 'bus').forEach(d => { const b = N[d.t], src = d.from.map(i => N[i]);
    const xs = src.map(cx), x2 = d.x2 ?? cx(b), lo = Math.min(...xs, x2), hi = Math.max(...xs, x2);
    let p = src.map(n => `M${cx(n)} ${n.y + n.h}V${d.ym}`).join('') + `M${lo} ${d.ym}H${hi}`;
    e += `<path d="${p}" fill="none" stroke="#8a8a8a" stroke-width="1.7"/><path d="M${x2} ${d.ym}V${b.y - 1}" fill="none" stroke="#8a8a8a" stroke-width="1.7" marker-end="url(#ar)"/>`;
    if (d.l) e += `<text x="${x2 + (d.lx ?? 8)}" y="${(d.ym + b.y) / 2 + 5}" text-anchor="${d.a || 'start'}" font-size="${d.fs || 15.5}" font-style="italic" fill="#333">${d.l}</text>`; });
  (spec.edges || []).filter(d => d.k !== 'bus').forEach(d => { const a = N[d.f], b = N[d.t]; if (!a || !b) return;
    let p, mx, my;
    if ((d.k || 'v') === 'v') {
      const x1 = d.x1 ?? cx(a), x2 = d.x2 ?? cx(b), y1 = a.y + a.h, y2 = b.y - 1, ym = d.ym ?? (y1 + y2) / 2;
      p = Math.abs(x1 - x2) < 1 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${ym}H${x2}V${y2}`; mx = (x1 + x2) / 2; my = ym;
    } else if (d.k === 'h') {
      const right = cx(b) > cx(a), x1 = right ? a.x + a.w : a.x, x2 = right ? b.x - 1 : b.x + b.w + 1;
      const y1 = d.y1 ?? cy(a), y2 = d.y2 ?? cy(b), xm = d.xm ?? (x1 + x2) / 2;
      p = Math.abs(y1 - y2) < 1 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${xm}V${y2}H${x2}`; mx = xm; my = (y1 + y2) / 2;
    } else {
      const clip = (n, ux, uy) => { const tx = ux ? (n.w / 2) / Math.abs(ux) : 1e9, ty = uy ? (n.h / 2) / Math.abs(uy) : 1e9, t = Math.min(tx, ty); return [cx(n) + ux * t, cy(n) + uy * t]; };
      const dx = cx(b) - cx(a), dy = cy(b) - cy(a), L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const [x1, y1] = clip(a, ux, uy), [x2, y2] = clip(b, -ux, -uy);
      p = `M${x1} ${y1}L${x2 - ux} ${y2 - uy}`; mx = (x1 + x2) / 2; my = (y1 + y2) / 2;
    }
    e += `<path d="${p}" fill="none" stroke="#8a8a8a" stroke-width="1.7" ${d.dash ? 'stroke-dasharray="5 4"' : ''} ${d.noarrow ? '' : 'marker-end="url(#ar)"'}/>`;
    if (d.l) e += `<text x="${mx + (d.lx || 0)}" y="${my + (d.ly ?? -6)}" text-anchor="${d.a || 'middle'}" font-size="${d.fs || 15.5}" font-style="italic" fill="#333" class="halo">${d.l}</text>`;
  });
  let n = '';
  (spec.nodes || []).filter(q => q.k !== 'none').forEach(q => { const st = CM_STYLE[q.k || 'a'], fs = q.fs || (q.k === 'root' ? FS + 3 : FS);
    const fill = q.head ? st.h : st.f;
    let o = `<rect class="item" x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" rx="8" fill="${fill}" stroke="${st.s}" stroke-width="${q.k === 'root' ? 1.8 : 1.3}"/>`;
    const y0 = q.y + q.h / 2 - (q.t.length - 1) * LH / 2 + fs * 0.34;
    o += q.t.map((l, i) => `<text x="${q.x + q.w / 2}" y="${(y0 + i * LH).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="${(q.bold || q.head || q.k === 'root') && i === 0 ? 600 : 400}" fill="${st.ink}">${l}</text>`).join('');
    n += q.href ? `<a href="../${q.href}" target="_top">${o}</a>` : `<g>${o}</g>`;
    maxY = Math.max(maxY, q.y + q.h); });
  (spec.notes || []).forEach(t => { n += `<text x="${t.x}" y="${t.y}" text-anchor="${t.a || 'start'}" font-size="${t.fs || 15.5}" font-style="${t.it === false ? 'normal' : 'italic'}" fill="${t.c || '#333'}">${t.t}</text>`; maxY = Math.max(maxY, t.y + 6); });
  const s = document.getElementById(id);
  s.setAttribute('viewBox', `0 0 ${W} ${Math.ceil(maxY + 8)}`);
  s.innerHTML = g + e + n;
}
