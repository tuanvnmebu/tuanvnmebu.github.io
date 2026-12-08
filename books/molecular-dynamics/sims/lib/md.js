/* md.js: a small 2D molecular dynamics engine shared by the simulations of this book.
   Reduced Lennard-Jones units: sigma = epsilon = m = kB = 1, time unit tau = sigma*sqrt(m/epsilon).
   Pair potential U(r) = 4 (r^-12 - r^-6), cut at rc and (by default) shifted so that U(rc) = 0.
   - velocity Verlet in a periodic rectangular box Lx x Ly (minimum image convention)
   - Verlet neighbour list with a skin, built with a cell list (all pairs if the box is small)
   - thermostats: 'none' (NVE), 'rescale', 'berendsen', 'nh' (Nose-Hoover), 'langevin'
   - virial pressure, unwrapped coordinates (for the MSD), energy taken by the thermostat (ecouple)
   Usage:  const md = new MD({ nx: 14, ny: 16, rho: 0.8, T: 1, seed: 3 });  md.step(0.005);  */

function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

class MD {
  /* o: nx, ny (triangular lattice, ny even) and rho;  or N, Lx, Ly with layout 'cluster' (hexagonal patch in the middle).
        rc, shift, skin, every, check (neighbour list policy), T (initial temperature), seed, coord (count neighbours within 1.5) */
  constructor(o = {}) {
    this.rc = o.rc ?? 2.5; this.shift = o.shift !== false; this.skin = o.skin ?? 0.3;
    this.every = o.every ?? 1; this.check = o.check !== false; this.wantCoord = !!o.coord;
    this.rand = mulberry(o.seed ?? 1); this._g = null;
    this.th = { type: 'none', T: 1, tau: 0.5 }; this.xi = 0;
    if (o.layout === 'cluster') this.cluster(o); else this.lattice(o);
    const N = this.N;
    for (const k of ['vx', 'vy', 'fx', 'fy', 'ux', 'uy', 'bx', 'by']) this[k] = new Float64Array(N);
    this.coord = new Int32Array(N); this.nbStart = new Int32Array(N + 1); this.nb = new Int32Array(N * 16);
    this.ux.set(this.x); this.uy.set(this.y);
    this.t = 0; this.nstep = 0; this.builds = 0; this.dangerous = 0; this.ecouple = 0; this.blown = false;
    this.velocities(o.T ?? 1); this.build(); this.forces();
  }
  /* triangular lattice that tiles the periodic box exactly */
  lattice(o) { const nx = o.nx || 14, ny = o.ny || 16, rho = o.rho || 0.8, a = Math.sqrt(2 / (Math.sqrt(3) * rho));
    this.N = nx * ny; this.Lx = nx * a; this.Ly = ny * a * Math.sqrt(3) / 2; this.a = a;
    this.x = new Float64Array(this.N); this.y = new Float64Array(this.N);
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) { this.x[k] = (i + 0.25 + (j % 2) * 0.5) * a; this.y[k] = (j + 0.5) * a * Math.sqrt(3) / 2; } }
  /* compact hexagonal cluster (spacing 1.12) in the middle of a larger box: for solid / liquid / gas */
  cluster(o) { const N = o.N || 180; this.N = N; this.Lx = o.Lx || 26; this.Ly = o.Ly || this.Lx; const a = 1.12;
    this.x = new Float64Array(N); this.y = new Float64Array(N);
    const pts = []; const R = Math.ceil(Math.sqrt(N)) + 2;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const px = (i + 0.5 * j) * a, py = j * a * Math.sqrt(3) / 2; pts.push([px, py, px * px + py * py]); }
    pts.sort((p, q) => p[2] - q[2]);
    for (let k = 0; k < N; k++) { this.x[k] = this.Lx / 2 + pts[k][0]; this.y[k] = this.Ly / 2 + pts[k][1]; } }
  gauss() { if (this._g !== null) { const g = this._g; this._g = null; return g; }
    let u = 0, v = 0; while (u === 0) u = this.rand(); v = this.rand();
    const r = Math.sqrt(-2 * Math.log(u)); this._g = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v); }
  /* Gaussian velocities, zero total momentum, scaled to temperature T exactly */
  velocities(T) { const N = this.N; let sx = 0, sy = 0;
    for (let i = 0; i < N; i++) { this.vx[i] = this.gauss(); this.vy[i] = this.gauss(); sx += this.vx[i]; sy += this.vy[i]; }
    for (let i = 0; i < N; i++) { this.vx[i] -= sx / N; this.vy[i] -= sy / N; }
    const T0 = this.temp(); const s = T0 > 0 ? Math.sqrt(T / T0) : 0; for (let i = 0; i < N; i++) { this.vx[i] *= s; this.vy[i] *= s; } }
  nf() { return 2 * this.N - 2; }                    // degrees of freedom (total momentum is conserved)
  kinetic() { let k = 0; for (let i = 0; i < this.N; i++) k += this.vx[i] * this.vx[i] + this.vy[i] * this.vy[i]; return 0.5 * k; }
  temp() { return 2 * this.kinetic() / this.nf(); }  // equipartition: K = (1/2) N_f kB T
  pressure() { return (this.kinetic() + 0.5 * this.vir) / (this.Lx * this.Ly); }   // 2D virial: P A = N_f kB T / 2 + (1/2) sum r.f
  etot() { return this.kinetic() + this.pe; }
  mi(d, L) { return d - L * Math.round(d / L); }     // minimum image
  maxDisp2() { let m = 0; for (let i = 0; i < this.N; i++) { const dx = this.ux[i] - this.bx[i], dy = this.uy[i] - this.by[i], d = dx * dx + dy * dy; if (d > m) m = d; } return m; }
  /* Verlet list: every pair closer than rc + skin, each pair stored once (half list) */
  build() {
    const N = this.N, x = this.x, y = this.y, Lx = this.Lx, Ly = this.Ly, rl = this.rc + this.skin, rl2 = rl * rl;
    for (let i = 0; i < N; i++) if (!isFinite(x[i]) || !isFinite(y[i])) { this.blown = true; return; }
    const ncx = Math.floor(Lx / rl), ncy = Math.floor(Ly / rl);
    let list = []; for (let i = 0; i < N; i++) list.push([]);
    const add = (i, j) => { let dx = this.mi(x[i] - x[j], Lx), dy = this.mi(y[i] - y[j], Ly); if (dx * dx + dy * dy < rl2) list[i].push(j); };
    if (ncx < 3 || ncy < 3) { for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) add(i, j); }
    else { const head = new Int32Array(ncx * ncy).fill(-1), next = new Int32Array(N), cell = new Int32Array(N);
      for (let i = 0; i < N; i++) { const cx = Math.min(ncx - 1, Math.floor(x[i] / Lx * ncx)), cy = Math.min(ncy - 1, Math.floor(y[i] / Ly * ncy)); cell[i] = cx + cy * ncx; next[i] = head[cell[i]]; head[cell[i]] = i; }
      const OFF = [[0, 0], [1, 0], [1, 1], [0, 1], [-1, 1]];          // half of the 9 surrounding cells: each pair once
      for (let cy = 0; cy < ncy; cy++) for (let cx = 0; cx < ncx; cx++) { const c = cx + cy * ncx;
        for (const [ox, oy] of OFF) { const d = ((cx + ox + ncx) % ncx) + ((cy + oy + ncy) % ncy) * ncx;
          for (let i = head[c]; i >= 0; i = next[i]) for (let j = (d === c ? next[i] : head[d]); j >= 0; j = next[j]) add(i, j); } } }
    let tot = 0; for (let i = 0; i < N; i++) tot += list[i].length;
    if (this.nb.length < tot) this.nb = new Int32Array(tot * 2);
    let k = 0; for (let i = 0; i < N; i++) { this.nbStart[i] = k; for (const j of list[i]) this.nb[k++] = j; } this.nbStart[N] = k;
    this.bx.set(this.ux); this.by.set(this.uy); this.builds++; this.sinceBuild = 0;
  }
  forces() {
    const N = this.N, x = this.x, y = this.y, fx = this.fx, fy = this.fy, Lx = this.Lx, Ly = this.Ly, rc2 = this.rc * this.rc;
    const ic6 = 1 / (rc2 * rc2 * rc2), ecut = this.shift ? 4 * ic6 * (ic6 - 1) : 0, wc = this.wantCoord;
    fx.fill(0); fy.fill(0); if (wc) this.coord.fill(0);
    let pe = 0, vir = 0;
    for (let i = 0; i < N; i++) { const xi = x[i], yi = y[i];
      for (let k = this.nbStart[i], e = this.nbStart[i + 1]; k < e; k++) { const j = this.nb[k];
        let dx = xi - x[j], dy = yi - y[j]; dx -= Lx * Math.round(dx / Lx); dy -= Ly * Math.round(dy / Ly);
        const r2 = dx * dx + dy * dy;
        if (wc && r2 < 2.25) { this.coord[i]++; this.coord[j]++; }
        if (r2 < rc2) { const ir2 = 1 / r2, ir6 = ir2 * ir2 * ir2, ff = 24 * ir6 * (2 * ir6 - 1) * ir2;   // |F|/r
          fx[i] += ff * dx; fy[i] += ff * dy; fx[j] -= ff * dx; fy[j] -= ff * dy;
          pe += 4 * ir6 * (ir6 - 1) - ecut; vir += ff * r2; } } }
    this.pe = pe; this.vir = vir; if (!isFinite(pe)) this.blown = true;
  }
  _scale(s) { const K = this.kinetic(); for (let i = 0; i < this.N; i++) { this.vx[i] *= s; this.vy[i] *= s; } this.ecouple += K * (1 - s * s); }
  _ostep(h) { const c = Math.exp(-h / this.th.tau), a = Math.sqrt((1 - c * c) * this.th.T), K = this.kinetic();   // Langevin: friction 1/tau plus matching noise
    for (let i = 0; i < this.N; i++) { this.vx[i] = c * this.vx[i] + a * this.gauss(); this.vy[i] = c * this.vy[i] + a * this.gauss(); }
    this.ecouple += K - this.kinetic(); }
  _nhXi(h) { const Nf = this.nf(), T0 = this.th.T, Q = Nf * T0 * this.th.tau * this.th.tau; this.xi += h * (2 * this.kinetic() - Nf * T0) / Q; }
  /* one time step of length dt */
  step(dt) {
    if (this.blown) return;
    const N = this.N, th = this.th, x = this.x, y = this.y, vx = this.vx, vy = this.vy, fx = this.fx, fy = this.fy, Lx = this.Lx, Ly = this.Ly;
    if (th.type === 'langevin') this._ostep(dt / 2);
    if (th.type === 'nh') { this._nhXi(dt / 2); this._scale(Math.exp(-this.xi * dt / 2)); }
    for (let i = 0; i < N; i++) { vx[i] += 0.5 * dt * fx[i]; vy[i] += 0.5 * dt * fy[i];
      const ddx = dt * vx[i], ddy = dt * vy[i]; this.ux[i] += ddx; this.uy[i] += ddy;
      x[i] += ddx; y[i] += ddy; x[i] -= Lx * Math.floor(x[i] / Lx); y[i] -= Ly * Math.floor(y[i] / Ly); }
    this.nstep++; this.sinceBuild++;
    if (this.sinceBuild % this.every === 0) { const d2 = this.maxDisp2(), half2 = this.skin * this.skin / 4;
      if (!this.check || d2 > half2) { if (d2 > half2 && (!this.check || this.sinceBuild === this.every) && this.nstep > 1) this.dangerous++; this.build(); } }
    if (this.blown) return;
    this.forces();
    for (let i = 0; i < N; i++) { vx[i] += 0.5 * dt * fx[i]; vy[i] += 0.5 * dt * fy[i]; }
    if (th.type === 'nh') { this._scale(Math.exp(-this.xi * dt / 2)); this._nhXi(dt / 2); }
    if (th.type === 'langevin') this._ostep(dt / 2);
    if (th.type === 'berendsen') { const T = this.temp(); if (T > 0) this._scale(Math.sqrt(Math.max(0.64, Math.min(1.56, 1 + dt / th.tau * (th.T / T - 1))))); }
    if (th.type === 'rescale') { const T = this.temp(); if (T > 0) this._scale(Math.sqrt(th.T / T)); }
    this.t += dt;
  }
  setThermostat(type, T, tau) { if (type !== this.th.type) this.xi = 0; this.th = { type, T: T ?? this.th.T, tau: tau ?? this.th.tau }; }
}

/* ===== Drawing helpers for the particle box (canvas) ===== */
function fitCanvas(cv) { const r = window.devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const ctx = cv.getContext('2d'); ctx.setTransform(r, 0, 0, r, 0, 0); return { ctx, w, h }; }
/* Draw the atoms of md into the canvas. o: color(i) -> css colour, rad (in sigma), pad (px), images (draw the 8 periodic copies, faded).
   Returns the mapping { X(x), Y(y), s (px per sigma), ox, oy } so callers can draw overlays. */
function drawAtoms(cv, md, o = {}) {
  const { ctx, w, h } = fitCanvas(cv), pad = o.pad ?? 6, img = !!o.images, mg = img ? (o.margin ?? 3.6) : 0;   // images: show a margin mg (sigma) of the periodic copies
  const s = Math.min((w - 2 * pad) / (md.Lx + 2 * mg), (h - 2 * pad) / (md.Ly + 2 * mg));
  const ox = (w - (md.Lx + 2 * mg) * s) / 2 + mg * s, oy = (h - (md.Ly + 2 * mg) * s) / 2 + mg * s;
  const X = v => ox + v * s, Y = v => oy + (md.Ly - v) * s, rad = (o.rad ?? 0.5) * s;
  ctx.clearRect(0, 0, w, h);
  if (img) { ctx.fillStyle = '#fbfbfd'; ctx.fillRect(X(-mg), Y(md.Ly + mg), (md.Lx + 2 * mg) * s, (md.Ly + 2 * mg) * s); }
  ctx.fillStyle = '#f2f4f9'; ctx.fillRect(X(0), Y(md.Ly), md.Lx * s, md.Ly * s);
  const col = o.color || (() => '#2f6fd6');
  const pass = (dx, dy, alpha) => { ctx.globalAlpha = alpha;
    for (let i = 0; i < md.N; i++) { const px = X(md.x[i] + dx), py = Y(md.y[i] + dy);
      if (px < -rad || px > w + rad || py < -rad || py > h + rad) continue;
      ctx.beginPath(); ctx.arc(px, py, rad, 0, 2 * Math.PI); ctx.fillStyle = col(i); ctx.fill(); ctx.lineWidth = Math.max(0.6, s * 0.06); ctx.strokeStyle = 'rgba(20,25,35,.55)'; ctx.stroke(); } };
  ctx.save(); ctx.beginPath(); ctx.rect(X(-mg), Y(md.Ly + mg), (md.Lx + 2 * mg) * s, (md.Ly + 2 * mg) * s); ctx.clip();
  if (img) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (a || b) pass(a * md.Lx, b * md.Ly, 0.33);
  pass(0, 0, 1); ctx.globalAlpha = 1; ctx.restore();
  /* wrap-around: atoms near an edge are also drawn on the opposite side (only when images are not shown) */
  if (!img) { ctx.save(); ctx.beginPath(); ctx.rect(X(0), Y(md.Ly), md.Lx * s, md.Ly * s); ctx.clip();
    for (let i = 0; i < md.N; i++) { const xi = md.x[i], yi = md.y[i], sx = xi < 0.6 ? md.Lx : xi > md.Lx - 0.6 ? -md.Lx : 0, sy = yi < 0.6 ? md.Ly : yi > md.Ly - 0.6 ? -md.Ly : 0;
      for (const [ddx, ddy] of [[sx, 0], [0, sy], [sx, sy]]) if (ddx || ddy) { ctx.beginPath(); ctx.arc(X(xi + ddx), Y(yi + ddy), rad, 0, 2 * Math.PI); ctx.fillStyle = col(i); ctx.fill(); ctx.strokeStyle = 'rgba(20,25,35,.55)'; ctx.stroke(); } }
    ctx.restore(); }
  ctx.lineWidth = 2; ctx.strokeStyle = '#1a1a1a'; ctx.strokeRect(X(0), Y(md.Ly), md.Lx * s, md.Ly * s);
  return { ctx, X, Y, s, w, h };
}
/* Colour scale from blue (0) through amber to red (1) */
function heat(t) { t = Math.max(0, Math.min(1, t)); const c = [[29, 78, 216], [70, 160, 210], [240, 180, 40], [217, 72, 31]];
  const k = Math.min(2, Math.floor(t * 3)), u = t * 3 - k, a = c[k], b = c[k + 1]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',')})`; }
/* Run the animation only while the frame is on screen */
function whenVisible(el, cb) { if (!('IntersectionObserver' in window)) { cb(true); return; }
  new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { threshold: 0.05 }).observe(el); }
if (typeof module !== 'undefined') module.exports = { MD, mulberry };
