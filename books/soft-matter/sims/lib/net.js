/* net.js: a small 2D elastic network engine shared by the network simulations of this book
   (fibre-network, clot-model, rve-fit). Reduced units: stretching stiffness k ~ 1, lattice spacing ~ 1.
   Energy terms
   - bond (i, j):  E = k/2 (l - L0)^2, with stiffness kc*k when compressed (kc < 1: a slender fibre buckles)
   - bend (i, j, m), j in the middle:  E = kb (1 - cos(theta - th0)), theta = signed turning angle between
     (j - i) and (m - j). For a straight fibre th0 = 0 and kb = kappa_f / l (bending stiffness over segment length).
   - area (closed polygon, counter-clockwise):  E = kA/2 (A - A0)^2 / A0
   Optional periodicity in x with period Lx (each bond and bend stores the image shift of its end nodes).
   Nodes can be clamped: fix = 1 or 2 (two clamp groups, positions set by the caller).
   relax(): FIRE minimisation (Bitzek et al. 2006). stress(): virial stress, tension positive.
   Usage:  const n = new Net({ Lx: 12 }); n.addNode(...); n.addBond(...); n.finalize(); n.relax(500, 1e-6);  */

function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

class Net {
  constructor(o = {}) {
    this.Lx = o.Lx || 0;                 // x-period (0 = not periodic)
    this.X = []; this.Y = []; this.fix = [];
    this.B = []; this.Bd = []; this.Ar = [];
    this.dtMax = o.dtMax ?? 0.25; this.dt0 = o.dt0 ?? 0.05;
  }
  addNode(x, y, fix = 0) { this.X.push(x); this.Y.push(y); this.fix.push(fix); return this.X.length - 1; }
  /* sx: image shift of j relative to i (in periods) */
  addBond(i, j, k = 1, L0 = null, o = {}) { const sx = o.sx || 0;
    if (L0 === null) L0 = Math.hypot(this.X[j] + sx * this.Lx - this.X[i], this.Y[j] - this.Y[i]);
    this.B.push({ i, j, k, L0, sx, kc: o.kc ?? 1, tag: o.tag || 0 }); return this.B.length - 1; }
  /* si, sm: image shifts of i and m relative to the middle node j */
  addBend(i, j, m, kb, th0 = 0, si = 0, sm = 0) { this.Bd.push({ i, j, m, kb, th0, si, sm }); return this.Bd.length - 1; }
  addArea(list, kA, A0 = null) { const a = { list, kA, A0: 0 }; a.A0 = A0 ?? this.polyArea(list); this.Ar.push(a); return this.Ar.length - 1; }
  polyArea(list) { let s = 0; const n = list.length, x = this.x || this.X, y = this.y || this.Y;
    for (let q = 0; q < n; q++) { const a = list[q], b = list[(q + 1) % n]; s += x[a] * y[b] - x[b] * y[a]; } return 0.5 * s; }
  finalize() { const N = this.N = this.X.length;
    this.x = Float64Array.from(this.X); this.y = Float64Array.from(this.Y);
    this.x0 = Float64Array.from(this.X); this.y0 = Float64Array.from(this.Y); this.fx0 = Uint8Array.from(this.fix);
    this.fx = new Float64Array(N); this.fy = new Float64Array(N); this.vx = new Float64Array(N); this.vy = new Float64Array(N);
    this.T = new Float64Array(this.B.length); this.resetFire(); this.forces(); return this; }
  resetFire() { this.dt = this.dt0; this.alpha = 0.1; this.npos = 0; if (this.vx) { this.vx.fill(0); this.vy.fill(0); } }
  /* forces, energy and virial stress (sum over interactions of -(r_rel x f)); tension positive */
  forces() {
    const x = this.x, y = this.y, fx = this.fx, fy = this.fy, L = this.Lx; fx.fill(0); fy.fill(0);
    let Es = 0, Eb = 0, Ea = 0, sxx = 0, sxy = 0, syy = 0;
    for (let b = 0; b < this.B.length; b++) { const B = this.B[b], i = B.i, j = B.j;
      const dx = x[j] + B.sx * L - x[i], dy = y[j] - y[i], l = Math.hypot(dx, dy) || 1e-12, s = l - B.L0, kk = s < 0 ? B.k * B.kc : B.k;
      const T = kk * s; this.T[b] = T; Es += 0.5 * kk * s * s;
      const ux = dx / l, uy = dy / l; fx[i] += T * ux; fy[i] += T * uy; fx[j] -= T * ux; fy[j] -= T * uy;
      sxx += T * ux * dx; sxy += T * ux * dy; syy += T * uy * dy; }
    for (const D of this.Bd) { const i = D.i, j = D.j, m = D.m;
      const ax = x[j] - (x[i] + D.si * L), ay = y[j] - y[i], bx = x[m] + D.sm * L - x[j], by = y[m] - y[j];
      const a2 = ax * ax + ay * ay || 1e-12, b2 = bx * bx + by * by || 1e-12;
      const th = Math.atan2(ax * by - ay * bx, ax * bx + ay * by), d = th - D.th0;
      Eb += D.kb * (1 - Math.cos(d)); const g = D.kb * Math.sin(d);          // dE/dtheta
      const fix_ = g * ay / a2, fiy = -g * ax / a2;                          // force on i = g * dtheta/da
      const fmx = g * by / b2, fmy = -g * bx / b2;                           // force on m = -g * dtheta/db
      fx[i] += fix_; fy[i] += fiy; fx[m] += fmx; fy[m] += fmy; fx[j] -= fix_ + fmx; fy[j] -= fiy + fmy;
      const rix = -ax, riy = -ay;                                            // positions of i and m relative to j
      sxx -= rix * fix_ + bx * fmx; sxy -= (rix * fiy + bx * fmy + riy * fix_ + by * fmx) / 2; syy -= riy * fiy + by * fmy; }
    for (const A of this.Ar) { const n = A.list.length, Acur = this.polyArea(A.list), P = A.kA * (Acur - A.A0) / A.A0; Ea += 0.5 * A.kA * (Acur - A.A0) ** 2 / A.A0;
      A.cur = Acur;
      for (let q = 0; q < n; q++) { const p = A.list[(q + n - 1) % n], c = A.list[q], nx = A.list[(q + 1) % n];
        const dAx = 0.5 * (y[nx] - y[p]), dAy = 0.5 * (x[p] - x[nx]); fx[c] -= P * dAx; fy[c] -= P * dAy;
        sxx += P * dAx * x[c]; sxy += P * (dAx * y[c] + dAy * x[c]) / 2; syy += P * dAy * y[c]; } }
    this.Es = Es; this.Eb = Eb; this.Ea = Ea; this.E = Es + Eb + Ea; this.vir = { xx: sxx, xy: sxy, yy: syy };
    let fm = 0; for (let n = 0; n < this.N; n++) if (!this.fx0[n]) { const f = fx[n] * fx[n] + fy[n] * fy[n]; if (f > fm) fm = f; }
    this.fmax = Math.sqrt(fm); return this.E;
  }
  /* virial stress over an area: tension positive */
  stress(area) { return { xx: this.vir.xx / area, xy: this.vir.xy / area, yy: this.vir.yy / area }; }
  /* force that the network exerts on the clamped nodes of group g (the clamp must apply the opposite) */
  clampForce(g) { let sx = 0, sy = 0; for (let n = 0; n < this.N; n++) if (this.fx0[n] === g) { sx += this.fx[n]; sy += this.fy[n]; } return { x: sx, y: sy }; }
  /* FIRE minimisation; returns the number of iterations used */
  relax(maxIt = 300, ftol = 1e-7) {
    const N = this.N, x = this.x, y = this.y, vx = this.vx, vy = this.vy, fx = this.fx, fy = this.fy, F = this.fx0;
    let it = 0; this.forces();
    for (; it < maxIt && this.fmax > ftol; it++) {
      let P = 0, vn = 0, fn = 0;
      for (let n = 0; n < N; n++) if (!F[n]) { P += fx[n] * vx[n] + fy[n] * vy[n]; vn += vx[n] * vx[n] + vy[n] * vy[n]; fn += fx[n] * fx[n] + fy[n] * fy[n]; }
      vn = Math.sqrt(vn); fn = Math.sqrt(fn) || 1e-30;
      if (P > 0) { const c = this.alpha * vn / fn; for (let n = 0; n < N; n++) { vx[n] = (1 - this.alpha) * vx[n] + c * fx[n]; vy[n] = (1 - this.alpha) * vy[n] + c * fy[n]; }
        if (++this.npos > 5) { this.dt = Math.min(this.dt * 1.1, this.dtMax); this.alpha *= 0.99; } }
      else { vx.fill(0); vy.fill(0); this.dt *= 0.5; this.alpha = 0.1; this.npos = 0; }
      const dt = this.dt;
      for (let n = 0; n < N; n++) if (!F[n]) { vx[n] += dt * fx[n]; vy[n] += dt * fy[n]; x[n] += dt * vx[n]; y[n] += dt * vy[n]; }
      this.forces();
    }
    return it;
  }
  /* mean squared non-affine displacement of the free nodes relative to an affine map (callback returns [x, y]) */
  nonAffinity(aff) { let s = 0, c = 0; for (let n = 0; n < this.N; n++) if (!this.fx0[n]) { const p = aff(this.x0[n], this.y0[n]); s += (this.x[n] - p[0]) ** 2 + (this.y[n] - p[1]) ** 2; c++; } return c ? s / c : 0; }
}

/* Diluted triangular lattice of straight fibres (Broedersz et al. 2011 style).
   nx columns, ny rows (spacing a), each bond present with probability p; consecutive collinear bonds
   along a lattice line form a fibre and get a bending term kb (th0 = 0).
   o.periodic: x-periodic (shear tests); otherwise open in x.  o.clampRows: rows 0 and ny-1 clamped (groups 1, 2).
   o.clampCols: first and last columns clamped (groups 1, 2).  o.keep(i, j): optional filter to drop bonds.
   Returns { net, H, W }. */
function triNetwork(o) {
  const nx = o.nx, ny = o.ny, a = o.a || 1, p = o.p ?? 0.6, rnd = mulberry(o.seed ?? 1), per = !!o.periodic;
  const h = a * Math.sqrt(3) / 2, Lx = per ? nx * a : 0, net = new Net({ Lx, dtMax: o.dtMax });
  const id = (i, j) => j * nx + i;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const fix = o.clampRows ? (j === 0 ? 1 : j === ny - 1 ? 2 : 0) : o.clampCols ? (i === 0 ? 1 : i === nx - 1 ? 2 : 0) : 0;
    net.addNode((i + (j % 2) * 0.5) * a, j * h, fix); }
  /* three lattice directions: 0 = along x, 1 = up-right, 2 = up-left */
  const nb = (i, j, d) => { if (d === 0) return [i + 1, j]; const odd = j % 2; if (d === 1) return [i + (odd ? 1 : 0), j + 1]; return [i - (odd ? 0 : 1), j + 1]; };
  const bondAt = new Map(), key = (n, d) => n * 3 + d;
  const kc = o.kc ?? 1;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let d = 0; d < 3; d++) {
    let [i2, j2] = nb(i, j, d); if (j2 >= ny) continue; let sx = 0;
    if (i2 >= nx) { if (!per) continue; i2 -= nx; sx = 1; } if (i2 < 0) { if (!per) continue; i2 += nx; sx = -1; }
    const n1 = id(i, j), n2 = id(i2, j2);
    if (net.fix[n1] && net.fix[n1] === net.fix[n2]) continue;                                    // no bonds inside a clamp
    if (rnd() > p) continue; if (o.keep && !o.keep(n1, n2)) continue;
    const L0 = o.slack ? a * (1 + o.slack * rnd()) : a;
    bondAt.set(key(n1, d), net.addBond(n1, n2, o.k ?? 1, L0, { sx, kc })); }
  /* bends along each lattice line */
  if ((o.kb ?? 0) > 0) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let d = 0; d < 3; d++) {
    const n = id(i, j), b2 = bondAt.get(key(n, d)); if (b2 === undefined) continue;
    /* previous node on the same line: the node whose d-neighbour is n */
    let pi, pj; if (d === 0) { pi = i - 1; pj = j; } else { const pj_ = j - 1; if (pj_ < 0) continue; pj = pj_; const odd = pj % 2; pi = d === 1 ? i - (odd ? 1 : 0) : i + (odd ? 0 : 1); }
    let si = 0; if (pi < 0) { if (!per) continue; pi += nx; si = -1; } if (pi >= nx) { if (!per) continue; pi -= nx; si = 1; }
    const b1 = bondAt.get(key(id(pi, pj), d)); if (b1 === undefined) continue;
    const B2 = net.B[b2]; net.addBend(id(pi, pj), n, B2.j, o.kb, 0, si, B2.sx); }
  return { net, H: (ny - 1) * h, W: per ? nx * a : (nx - 1) * a + 0.5 * a, h };
}

/* ===== Drawing helpers ===== */
function fitCanvas(cv) { const r = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const ctx = cv.getContext('2d'); ctx.setTransform(r, 0, 0, r, 0, 0); return { ctx, w, h }; }
/* tension colour: compression blue, slack grey, tension red; t in units of a reference tension */
function tensionColor(t) { const u = Math.max(-1, Math.min(1, t));
  if (u >= 0) { const c = [[120, 124, 135], [240, 150, 40], [200, 40, 25]], k = u < 0.5 ? 0 : 1, v = u < 0.5 ? u * 2 : u * 2 - 1, A = c[k], B = c[k + 1];
    return `rgb(${A.map((q, i) => Math.round(q + (B[i] - q) * v)).join(',')})`; }
  const v = -u; return `rgb(${Math.round(120 - 90 * v)},${Math.round(124 - 40 * v)},${Math.round(135 + 85 * v)})`; }
/* Run the animation only while the frame is on screen */
function whenVisible(el, cb) { if (!('IntersectionObserver' in window)) { cb(true); return; }
  new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { threshold: 0.05 }).observe(el); }
if (typeof module !== 'undefined') module.exports = { Net, triNetwork, mulberry };
