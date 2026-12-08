/* Concept trees: one shared renderer for every "how the ideas connect" diagram.
   Usage in a page sims/map-<topic>.html:
       <svg id="tree" role="img" aria-label="..."></svg>
       <script src="lib/tree.js"></script>
       <script>TREE('tree', { root: {...}, note: '...' });</script>
   A node is { t, s, c, href, tag, kids, items }:
     t     title; '\n' starts a new line. May contain I('x') for italic letters.
     s     optional second, smaller line(s) under the title (an equation or a short phrase); '\n' for more lines.
     c     colour family: 'blue', 'orange', 'green', 'purple', 'red', 'grey' (children inherit it).
     href  optional link to a chapter page, e.g. '05-kinematics.html' (opens in the book, not the frame).
     tag   optional badge on the box: 'same' (green), 'differs' (orange) or any short text.
     kids  child nodes, laid out side by side below the node.
     items leaf lines listed below a node that has no kids (one small box per line).
   note    optional take-home line(s) in a bar under the tree; '\n' for a new line.
   opts.colW  width of one column in px (default 230). The drawing scales to the page width. */
const I = s => `<tspan font-style="italic">${s}</tspan>`;
const TREE_COL = {
  blue:   ['#2b4c7e', '#dfe7f1', '#f1f5fa'],
  orange: ['#b5531f', '#f6e6dc', '#fbf4ef'],
  green:  ['#2f6b4f', '#e0ede6', '#f2f7f4'],
  purple: ['#5b3fa0', '#ebe5f6', '#f6f3fb'],
  red:    ['#9b1c24', '#f5dfe0', '#fbf2f2'],
  grey:   ['#4a5568', '#e6e8ec', '#f5f6f8']
};
function TREE(id, cfg, opts = {}) {
  const svg = document.getElementById(id);
  const CW = opts.colW || 230, GX = 18, GY = 40, PAD = 10, LH = 21, SLH = 19, IH = 19;
  const lines = t => (t || '').split('\n').filter(x => x !== '');
  const boxH = n => PAD * 2 + lines(n.t).length * LH + lines(n.s).length * SLH + (n.tag ? 4 : 0);
  // widths and depths
  const width = n => n.kids && n.kids.length ? n.kids.reduce((a, k) => a + width(k), 0) + GX * (n.kids.length - 1) : CW;
  const depthH = [];
  const itemsH = n => (n.items || []).reduce((a, t) => a + lines(t).length * IH + 12 + 7, 0);
  (function scan(n, d, c) { n._c = n.c || c; depthH[d] = Math.max(depthH[d] || 0, boxH(n)); (n.kids || []).forEach(k => scan(k, d + 1, n._c)); })(cfg.root, 0, 'blue');
  const Ytop = [0]; for (let d = 1; d < depthH.length; d++) Ytop[d] = Ytop[d - 1] + depthH[d - 1] + GY;
  let s = '', maxY = 0;
  const W = width(cfg.root) + 2 * 8;
  function box(n, x, y, w, h, d) {
    const [st, hd, fl] = TREE_COL[n._c] || TREE_COL.blue, isGroup = !(n.kids && n.kids.length) && n.items;
    let g = `<rect class="bx" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${d === 0 ? '#eef1f5' : hd}" stroke="${st}" stroke-width="${d === 0 ? 1.8 : 1.5}"/>`;
    let ty = y + PAD + 16;
    lines(n.t).forEach(l => { g += `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-size="${d === 0 ? 19 : 17}" font-weight="600" fill="#111">${l}</text>`; ty += LH; });
    lines(n.s).forEach(l => { g += `<text x="${x + w / 2}" y="${ty - 1}" text-anchor="middle" font-size="15.5" fill="#1f2937">${l}</text>`; ty += SLH; });
    if (n.tag) { const lab = n.tag === 'same' ? 'same for all' : n.tag === 'differs' ? 'this is what differs' : n.tag, col = n.tag === 'same' ? '#2f6b4f' : n.tag === 'differs' ? '#b5531f' : st;
      const tw = lab.length * 7.4 + 16; g += `<rect x="${x + w - tw - 6}" y="${y - 11}" width="${tw}" height="20" rx="10" fill="${col}"/><text x="${x + w - tw / 2 - 6}" y="${y + 3.5}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff" font-family="system-ui, sans-serif">${lab}</text>`; }
    return n.href ? `<a href="../${n.href}" target="_top">${g}</a>` : `<g>${g}</g>`;
  }
  function place(n, x0, d) {
    const w = width(n), cx = x0 + w / 2, bw = n.kids && n.kids.length ? Math.min(w, Math.max(CW, w * .5)) : CW, h = boxH(n), y = Ytop[d];
    s += box(n, cx - bw / 2, y, bw, h, d);
    maxY = Math.max(maxY, y + h);
    if (n.kids && n.kids.length) {
      let x = x0; const mids = [];
      n.kids.forEach(k => { const kw = width(k); mids.push(x + kw / 2); place(k, x, d + 1); x += kw + GX; });
      const yb = y + h, ym = Ytop[d + 1] - GY / 2;
      s += `<path d="M${cx} ${yb}V${ym}M${mids[0]} ${ym}H${mids[mids.length - 1]}${mids.map(m => `M${m} ${ym}V${Ytop[d + 1]}`).join('')}" fill="none" stroke="#a3a3a3" stroke-width="1.6"/>`;
    } else if (n.items) {
      const [st, , fl] = TREE_COL[n._c] || TREE_COL.blue; let yy = y + h + 9; const rail = cx - CW / 2 + 12, mids = [];
      n.items.forEach(t => { const L = lines(t), ih = L.length * IH + 12, ix = rail + 12, iw = CW - 24;
        s += `<rect x="${ix}" y="${yy}" width="${iw}" height="${ih}" rx="5" fill="${fl}" stroke="${st}" stroke-width="1"/>`;
        L.forEach((l, i) => { s += `<text x="${ix + 9}" y="${yy + 20 + i * IH}" font-size="15.5" fill="#111">${l}</text>`; });
        mids.push(yy + ih / 2); yy += ih + 7; });
      s += `<path d="M${rail} ${y + h}V${mids[mids.length - 1]}${mids.map(m => `M${rail} ${m}H${rail + 12}`).join('')}" fill="none" stroke="#a3a3a3" stroke-width="1.4"/>`;
      maxY = Math.max(maxY, yy);
    }
  }
  place(cfg.root, 8, 0);
  if (cfg.note) { const L = lines(cfg.note), y = maxY + 18, h = 16 + L.length * 22;
    s += `<rect x="8" y="${y}" width="${W - 16}" height="${h}" rx="8" fill="#fff8e6" stroke="#c9a227" stroke-width="1.3"/>`;
    L.forEach((l, i) => { s += `<text x="${W / 2}" y="${y + 27 + i * 22}" text-anchor="middle" font-size="17" fill="#111">${l}</text>`; });
    maxY = y + h; }
  svg.setAttribute('viewBox', `0 -14 ${W} ${maxY + 22}`);
  svg.innerHTML = s;
}
