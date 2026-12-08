/* Static concept maps in the style of the overview map (boxes, tree connectors, arrows).
   Usage:  <svg id="map" role="img" aria-label="..."></svg>
           cmap('map', 900, [ items ]);
   Items (drawn in order):
     { id:'a', x, y, w, t:'Bold title', l:['line', 'line'], tone:'blue', head:true, href:'03-integration.html', h, al:'start' }
     { from:'a', to:'b', fs:'b', ts:'t', kind:'elbow'|'line', ym, lab:'label', dash:true, noarrow:true }
     { band:[x, y, w, h], tone:'blue', lab:'label at top-left (lb:true puts it at the bottom-left)' }
     { text:'...', x, y, size:17, bold:true, a:'middle', c:'#111' }
   Sides for anchors: t (top), b (bottom), l (left), r (right); add a number to shift along the side, e.g. fs:'b', fdx:-40.
   Text may contain I('x') for italic and SUB('x') / SUP('x') for sub- and superscripts. */
const I = s => `<tspan font-style="italic">${s}</tspan>`;
const SUB = s => `<tspan baseline-shift="sub" font-size="13">${s}</tspan>`;
const SUP = s => `<tspan baseline-shift="super" font-size="13">${s}</tspan>`;
const TONES = {
  blue:   { s: '#2b4c7e', h: '#dfe7f1', f: '#f1f5fa' },
  orange: { s: '#b5531f', h: '#f6e6dc', f: '#fbf4ef' },
  green:  { s: '#2f6b4f', h: '#e0ede6', f: '#f2f7f4' },
  purple: { s: '#6a3d8a', h: '#ebe2f2', f: '#f7f3fa' },
  red:    { s: '#a12a2a', h: '#f6dede', f: '#fcf4f4' },
  grey:   { s: '#4a4f59', h: '#ebecef', f: '#f6f6f7' } };

function cmap(id, W, items) {
  const FS = 17.5, TS = 19, LH = 22, B = {};
  let s = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L9 5L1 9" fill="none" stroke="#7d8189" stroke-width="1.6"/></marker></defs>`;
  let maxY = 0;
  const anchor = (b, side, d = 0) => side === 't' ? [b.x + b.w / 2 + d, b.y] : side === 'b' ? [b.x + b.w / 2 + d, b.y + b.h]
    : side === 'l' ? [b.x, b.y + b.h / 2 + d] : [b.x + b.w, b.y + b.h / 2 + d];
  items.forEach(it => {
    if (it.band) { const [x, y, w, h] = it.band, T = TONES[it.tone || 'grey'];
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${T.f}" stroke="${T.s}" stroke-width="1" stroke-dasharray="5 4" opacity=".9"/>`;
      if (it.lab) s += `<text x="${it.lx ?? x + 12}" y="${it.lb ? y + h - 12 : y + 22}" font-size="16" font-weight="600" fill="${T.s}">${it.lab}</text>`;
      maxY = Math.max(maxY, y + h); return; }
    if (it.text !== undefined) { s += `<text x="${it.x}" y="${it.y}" text-anchor="${it.a || 'middle'}" font-size="${it.size || FS}" font-weight="${it.bold ? 600 : 400}" fill="${it.c || '#111'}" ${it.italic ? 'font-style="italic"' : ''}>${it.text}</text>`; maxY = Math.max(maxY, it.y + 8); return; }
    if (it.from) { const a = B[it.from], b = B[it.to];
      const [x1, y1] = anchor(a, it.fs || 'b', it.fdx || 0), [x2, y2] = anchor(b, it.ts || 't', it.tdx || 0);
      let d;
      if ((it.kind || 'elbow') === 'elbow' && (it.fs || 'b') === 'b' && (it.ts || 't') === 't') { const ym = it.ym ?? (y1 + y2) / 2; d = `M${x1} ${y1}V${ym}H${x2}V${y2 - 1}`; }
      else if ((it.kind || 'elbow') === 'elbow' && (it.fs === 'r' || it.fs === 'l') && (it.ts === 'l' || it.ts === 'r')) { const xm = it.xm ?? (x1 + x2) / 2; d = `M${x1} ${y1}H${xm}V${y2}H${x2 + (it.ts === 'l' ? -1 : 1)}`; }
      else d = `M${x1} ${y1}L${x2} ${y2}`;
      s += `<path d="${d}" fill="none" stroke="#8e929b" stroke-width="1.7" ${it.dash ? 'stroke-dasharray="6 5"' : ''} ${it.noarrow ? '' : 'marker-end="url(#ar)"'} ${it.both ? 'marker-start="url(#ar)"' : ''}/>`;
      if (it.lab) { const lx = it.lx ?? (it.kind === 'line' ? (x1 + x2) / 2 : x2), ly = it.ly ?? (it.kind === 'line' ? (y1 + y2) / 2 : (it.ym ?? (y1 + y2) / 2) - 6);
        s += `<text x="${lx + (it.ldx || 0)}" y="${ly + (it.ldy || 0)}" text-anchor="${it.la || 'middle'}" font-size="15.5" font-style="italic" fill="#2f3340" stroke="#fff" stroke-width="5" paint-order="stroke">${it.lab}</text>`; }
      return; }
    /* a box */
    const T = TONES[it.tone || 'blue'], ls = it.l || [], al = it.al || 'middle';
    const top = it.t ? 27 : 0, h = it.h || (it.t ? (ls.length ? 27 + ls.length * LH + 12 : 40) : 12 + ls.length * LH + 8);
    const b = { x: it.x, y: it.y, w: it.w, h }; if (it.id) B[it.id] = b;
    const tx = al === 'middle' ? it.x + it.w / 2 : it.x + 14;
    let g = `<rect class="item" x="${it.x}" y="${it.y}" width="${it.w}" height="${h}" rx="7" fill="${it.head ? T.h : T.f}" stroke="${T.s}" stroke-width="${it.head ? 1.7 : 1.2}"/>`;
    if (it.t) g += `<text x="${tx}" y="${it.y + 27}" text-anchor="${al}" font-size="${it.ts || TS}" font-weight="600" fill="#111">${it.t}</text>`;
    ls.forEach((l, i) => { g += `<text x="${tx}" y="${it.y + (it.t ? top + 4 : 8) + (i + 1) * LH - 4}" text-anchor="${al}" font-size="${it.fs || FS}" fill="#1a1a1a">${l}</text>`; });
    s += it.href ? `<a href="${/^https?:/.test(it.href) ? it.href : '../' + it.href}" target="_top">${g}</a>` : g;
    maxY = Math.max(maxY, it.y + h);
  });
  const svg = document.getElementById(id);
  svg.setAttribute('viewBox', `0 0 ${W} ${Math.ceil(maxY + 6)}`);
  svg.innerHTML = s;
}
