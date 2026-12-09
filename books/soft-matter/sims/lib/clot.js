/* clot.js: builds the illustrative 2D clot model of sims/clot-model.html on top of net.js.
   - fibrin: diluted triangular lattice of straight fibres (triNetwork), left and right columns clamped to two walls;
     fibres resist bending (kb) and buckle easily in compression (stiffness kc*k when shortened)
   - red cells: rings of nR nodes with stretching, bending (th0 = 2 pi / nR) and an area term (nearly constant area),
     the fibres inside each ring removed, ring nodes tied to nearby fibre nodes by soft links (cells trapped in the mesh)
   - platelets: single nodes linked to nearby fibre nodes by contractile links whose rest length is (1 - c) times the
     initial length; c = platelet activity (0 = resting, 0.6 = strongly contracted)
   Reduced units: lattice spacing 1, fibre stretching stiffness 1. */

function buildClot(o) {
  const nx = o.nx ?? 24, ny = o.ny ?? 17, R = o.R ?? 1.6, nRing = o.nRing ?? 14, rnd = mulberry((o.seed ?? 1) * 7919 + 13);
  const h = Math.sqrt(3) / 2, W = (nx - 1) + 0.5, H = (ny - 1) * h;
  /* platelet positions first (so their number does not depend on the red cells), away from the walls */
  const plts = [];
  for (let t = 0; t < 4000 && plts.length < (o.nPlt ?? 0); t++) {
    const px = 3.5 + rnd() * (W - 7), py = 2.5 + rnd() * (H - 5);
    if (plts.every(q => Math.hypot(q[0] - px, q[1] - py) > 3.4)) plts.push([px, py]); }
  /* red-cell centres: random, not overlapping each other or the platelets, away from the walls */
  const cells = [], rnd2 = mulberry((o.seed ?? 1) * 104729 + 7);
  for (let t = 0; t < 6000 && cells.length < (o.nRBC ?? 0); t++) {
    const cx = 3.0 + rnd2() * (W - 6.0), cy = 2.3 + rnd2() * (H - 4.6);
    if (cells.every(c => Math.hypot(c[0] - cx, c[1] - cy) > 2 * R + 1.1) && plts.every(q => Math.hypot(q[0] - cx, q[1] - cy) > R + 1.5)) cells.push([cx, cy]); }
  let X0 = null;
  const inside = (x, y, m) => cells.some(c => Math.hypot(c[0] - x, c[1] - y) < R + m);
  const keep = (n1, n2) => { const x1 = X0(n1), x2 = X0(n2);
    return !(inside(x1[0], x1[1], 0.15) || inside(x2[0], x2[1], 0.15) || inside((x1[0] + x2[0]) / 2, (x1[1] + x2[1]) / 2, 0.35)); };
  X0 = n => { const i = n % nx, j = Math.floor(n / nx); return [(i + (j % 2) * 0.5), j * h]; };
  const { net } = triNetwork({ nx, ny, p: o.p ?? 0.72, kb: o.kb ?? 0.01, kc: o.kc ?? 0.05, clampCols: true, seed: o.seed ?? 1, keep });
  const nLat = net.X.length, nFib = net.B.length;
  const deg = new Int32Array(nLat); net.B.forEach(b => { deg[b.i]++; deg[b.j]++; });
  const latNodes = []; for (let n = 0; n < nLat; n++) if (deg[n] > 0) latNodes.push(n);
  /* red cells */
  const rings = [];
  cells.forEach(([cx, cy]) => { const ids = [];
    for (let q = 0; q < nRing; q++) { const a = 2 * Math.PI * q / nRing; ids.push(net.addNode(cx + R * Math.cos(a), cy + R * Math.sin(a), 0)); }
    for (let q = 0; q < nRing; q++) net.addBond(ids[q], ids[(q + 1) % nRing], 1, null, { tag: 2 });
    for (let q = 0; q < nRing; q++) net.addBend(ids[q], ids[(q + 1) % nRing], ids[(q + 2) % nRing], o.kbRing ?? 0.4, 2 * Math.PI / nRing);
    net.addArea(ids, o.kA ?? 4);
    /* tie each ring node to the nearest fibre node within reach */
    ids.forEach(r => { let best = -1, bd = 1.25; for (const n of latNodes) { const d = Math.hypot(net.X[n] - net.X[r], net.Y[n] - net.Y[r]); if (d < bd) { bd = d; best = n; } }
      if (best >= 0) net.addBond(r, best, 0.3, null, { tag: 3 }); });
    rings.push({ ids, c: [cx, cy] }); });
  /* platelets */
  const plates = [];
  plts.forEach(([px, py]) => { const id = net.addNode(px, py, 0), links = [];
    const near = latNodes.filter(n => deg[n] >= 2 && !net.fix[n]).map(n => [n, Math.hypot(net.X[n] - px, net.Y[n] - py)]).filter(q => q[1] < (o.Rp ?? 2.8)).sort((a, b) => a[1] - b[1]).slice(0, o.nLinks ?? 9);
    near.forEach(([n, d]) => { links.push(net.addBond(id, n, o.kp ?? 0.5, d, { tag: 4 })); });
    plates.push({ id, links, L0: near.map(q => q[1]) }); });
  net.finalize();
  const top = [], bot = []; for (let i = 0; i < nx; i++) { if (deg[(ny - 1) * nx + i] > 0) top.push((ny - 1) * nx + i); if (deg[i] > 0) bot.push(i); }
  return { net, nLat, nFib, deg, rings, plates, W, H, top, bot, latNodes };
}
function setContraction(C, c) { C.plates.forEach(p => p.links.forEach((b, k) => { C.net.B[b].L0 = (1 - c) * p.L0[k]; })); }
/* clot area: polygon bottom boundary (left to right) + right wall + top boundary (right to left) */
function clotArea(C) { const x = C.net.x, y = C.net.y, poly = [...C.bot, ...C.top.slice().reverse()]; let s = 0;
  for (let q = 0; q < poly.length; q++) { const a = poly[q], b = poly[(q + 1) % poly.length]; s += x[a] * y[b] - x[b] * y[a]; } return Math.abs(0.5 * s); }
function wallForce(C) { return -C.net.clampForce(2).x; }   // > 0: the clot pulls the right wall inward
/* tangent stiffness: extra stretch of the right wall by eps (relative), relax, restore. Returns 2D modulus dF/(eps H). */
function probeStiffness(C, eps = 0.01, maxIt = 6000) { const n = C.net, sx = Float64Array.from(n.x), sy = Float64Array.from(n.y), F0 = wallForce(C);
  const d = eps * C.W; for (let k = 0; k < n.N; k++) if (n.fx0[k] === 2) n.x[k] += d;
  n.resetFire(); n.relax(maxIt, 1e-6); const F1 = wallForce(C);
  n.x.set(sx); n.y.set(sy); n.resetFire(); n.forces(); return (F1 - F0) / eps / C.H; }
function fibresInTension(C, thr = 2e-3) { let c = 0; for (let b = 0; b < C.nFib; b++) if (C.net.T[b] > thr) c++; return c / C.nFib; }
if (typeof module !== 'undefined') module.exports = { buildClot, setContraction, clotArea, wallForce, probeStiffness, fibresInTension };
