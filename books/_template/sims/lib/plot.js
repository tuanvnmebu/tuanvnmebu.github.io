/* Small SVG plotting helper shared by all simulations.
   Usage:  const redraw = plot('svgId', () => ({ x:{min,max,log}, y:{min,max,log}, xl:'x label', yl:'y label',
                                                series:[{d:[[x,y],...], c:'#1d4ed8', w:2.5, dash:'6 4'}], ... }));
   Call redraw() after changing your state. */
const C1 = '#1d4ed8', C2 = '#d9481f', C3 = '#8a8f9c', INK = '#1a1a1a';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => SUP[d]);
const pw = n => '10' + sup(n);
const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
const lin = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const lsp = (a, b, n) => lin(Math.log10(a), Math.log10(b), n).map(v => 10 ** v);
const nice = (a, b, n) => { const r = (b - a) / n, p = 10 ** Math.floor(Math.log10(r)), f = r / p, s = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p, o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) o.push(+v.toFixed(10)); return o; };
const fn = v => { const a = Math.abs(v); return a >= 1e4 ? v.toExponential(0) : String(+v.toPrecision(4)); };
const fT = v => v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v.toPrecision(2);
const mix = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

function legend(id, items) {
  const e = document.getElementById(id); if (!e) return;
  e.innerHTML = items.map(i => `<span><svg width="24" height="12" aria-hidden="true">${
    i.dot ? `<circle cx="12" cy="6" r="4" fill="${i.c}"/>`
    : i.fill ? `<rect x="2" y="1" width="20" height="10" rx="2" fill="${i.c}" opacity=".25"/>`
    : `<line x1="1" x2="23" y1="6" y2="6" stroke="${i.c}" stroke-width="${i.w || 2.5}" stroke-dasharray="${i.dash || 'none'}"/>`
  }</svg>${i.t}</span>`).join('');
}

function plot(id, opt) {
  const s = document.getElementById(id); if (!s) return () => {};
  const draw = () => {
    const o = opt(), W = s.clientWidth, H = s.clientHeight; if (!W || !H) return;
    const sm = W < 420, m = { l: o.ml ?? (sm ? 44 : 56), r: o.mr ?? 14, t: o.mt ?? 14, b: o.xl ? 44 : 24 };
    const tx = v => o.x.log ? Math.log10(v) : v, ty = v => o.y.log ? Math.log10(v) : v;
    const x0 = tx(o.x.min), x1 = tx(o.x.max), y0 = ty(o.y.min), y1 = ty(o.y.max);
    const X = v => m.l + (tx(v) - x0) / (x1 - x0) * (W - m.l - m.r);
    const Y = v => H - m.b - (ty(v) - y0) / (y1 - y0) * (H - m.t - m.b);
    let g = '', k = '', a = '';
    (o.bands || []).forEach(b => { const p = X(b.x0), q = X(b.x1); g += `<rect x="${p}" y="${m.t}" width="${q - p}" height="${H - m.t - m.b}" fill="${b.c}" opacity="${b.o ?? .08}"/>`; if (b.t && (q - p) > 50) g += `<text x="${(p + q) / 2}" y="${m.t + 16}" text-anchor="middle" class="tl">${b.t}</text>`; });
    const yt = o.y.ticks || (o.y.log ? range(Math.ceil(y0 - 1e-9), Math.floor(y1 + 1e-9)).map(v => 10 ** v) : nice(o.y.min, o.y.max, H < 200 ? 3 : 5));
    yt.forEach((v, i) => { const y = Y(v); g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" class="gl"/>`; if (!(o.y.log && yt.length > 6 && i % 2)) g += `<text x="${m.l - 7}" y="${y + 4}" text-anchor="end" class="tk">${o.y.fmt ? o.y.fmt(v) : o.y.log ? pw(Math.round(Math.log10(v))) : fn(v)}</text>`; });
    const xt = o.x.ticks || (o.x.log ? range(Math.ceil(x0 - 1e-9), Math.floor(x1 + 1e-9)).map(v => 10 ** v) : nice(o.x.min, o.x.max, sm ? 4 : 7));
    const skip = xt.length > (sm ? 5 : 9);
    xt.forEach((v, i) => { const x = X(v); g += `<line x1="${x}" x2="${x}" y1="${H - m.b}" y2="${H - m.b + 5}" class="ax"/>`; if (!(skip && i % 2)) g += `<text x="${x}" y="${H - m.b + 19}" text-anchor="middle" class="tk">${o.x.fmt ? o.x.fmt(v) : o.x.log ? pw(Math.round(Math.log10(v))) : fn(v)}</text>`; });
    g += `<line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}" class="ax"/>`;
    if (o.xl) g += `<text x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle" class="tk">${o.xl}</text>`;
    if (o.yl) g += `<text transform="translate(12 ${(m.t + H - m.b) / 2}) rotate(-90)" text-anchor="middle" class="tk">${o.yl}</text>`;
    const ok = p => isFinite(p[0]) && isFinite(p[1]) && (!o.x.log || p[0] > 0) && (!o.y.log || p[1] > 0);
    (o.series || []).forEach(q => { const pts = q.d.filter(ok); if (pts.length < 2) return; let d = 'M' + pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L'); if (q.close) d += 'Z'; k += `<path d="${d}" fill="${q.fill || 'none'}" fill-opacity="${q.fo ?? .15}" stroke="${q.c}" stroke-width="${q.w || 2.5}" stroke-dasharray="${q.dash || 'none'}" stroke-linejoin="round" stroke-linecap="round" opacity="${q.op ?? 1}"/>`; });
    (o.pts || []).forEach(q => q.d.filter(ok).forEach(p => { k += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${q.r || 4.5}" fill="${q.c}" stroke="#fff" stroke-width="1.5"/>`; }));
    (o.vl || []).forEach(v => { const x = X(v.x); if (x < m.l - 1 || x > W - m.r + 1) return; a += `<line x1="${x}" x2="${x}" y1="${m.t}" y2="${H - m.b}" stroke="${v.c || C3}" stroke-dasharray="3 4" stroke-width="1.5"/><text x="${x + (v.left ? -5 : 5)}" y="${m.t + (v.dy || 14)}" text-anchor="${v.left ? 'end' : 'start'}" class="tl">${v.t}</text>`; });
    (o.hl || []).forEach(v => { const y = Y(v.y); a += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="${v.c || C3}" stroke-dasharray="3 4" stroke-width="1.5"/>${v.t ? `<text x="${W - m.r - 4}" y="${y - 6}" text-anchor="end" class="tk">${v.t}</text>` : ''}`; });
    (o.notes || []).forEach(n => { a += `<text x="${X(n.x) + (n.dx || 0)}" y="${Y(n.y) + (n.dy || 0)}" text-anchor="${n.a || 'start'}" class="${n.cl || 'tk'}">${n.t}</text>`; });
    if (o.extra) a += o.extra(X, Y, W, H, m);
    s.innerHTML = `<defs><clipPath id="k${id}"><rect x="${m.l}" y="${m.t - 2}" width="${W - m.l - m.r}" height="${H - m.t - m.b + 4}"/></clipPath></defs>${g}<g clip-path="url(#k${id})">${k}</g>${a}`;
  };
  const observer = new ResizeObserver(draw); observer.observe(s);
  return draw;
}
