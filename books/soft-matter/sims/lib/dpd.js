/* dpd.js: a small 2D dissipative particle dynamics (DPD) engine for sims/dpd-flow.html.
   Reduced units: r_c = 1, m = 1, k_BT = 1 (target). Periodic box Lx x Ly, cell list with cells of size >= r_c.
   Pair forces for r < r_c, with w = 1 - r/r_c and unit vector e from j to i (Groot and Warren 1997):
     conservative  F^C = a w e
     dissipative   F^D = -gamma w^2 (e . v_ij) e
     random        F^R = sigma_R w theta_ij e / sqrt(dt),  theta_ij uniform with zero mean and unit variance,
                   sigma_R^2 = 2 gamma k_BT  (fluctuation-dissipation, Espanol and Warren 1995)
   Integrator: modified velocity Verlet with a predicted velocity v + lambda dt f for the dissipative force.
   mode 'dpd': pairwise friction and noise (momentum conserving).
   mode 'bd':  conservative pair forces plus friction -zeta v and noise to a fixed background (Langevin, momentum NOT conserved).
   External body force g(y) in x: +g in the lower half, -g in the upper half ("reverse Poiseuille" flow). */

function mulberry32(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

class DPD {
  constructor(o = {}) {
    this.Lx = o.Lx ?? 10; this.Ly = o.Ly ?? 14; this.rho = o.rho ?? 3; this.a = o.a ?? 25; this.gamma = o.gamma ?? 4.5;
    this.kT = o.kT ?? 1; this.lambda = o.lambda ?? 0.65; this.g = o.g ?? 0; this.mode = o.mode || 'dpd'; this.zeta = o.zeta ?? 1;
    this.rand = mulberry32(o.seed ?? 1);
    const N = this.N = Math.round(this.rho * this.Lx * this.Ly);
    for (const k of ['x', 'y', 'vx', 'vy', 'fx', 'fy', 'fx0', 'fy0', 'vpx', 'vpy']) this[k] = new Float64Array(N);
    for (let i = 0; i < N; i++) { this.x[i] = this.rand() * this.Lx; this.y[i] = this.rand() * this.Ly; }
    this.ncx = Math.floor(this.Lx); this.ncy = Math.floor(this.Ly);
    this.head = new Int32Array(this.ncx * this.ncy); this.next = new Int32Array(N);
    this.t = 0; this.Pres = 0; this.dt = o.dt ?? 0.04;
    this.relaxStart(); this.velocities(); this.forces(this.dt);
  }
  gauss() { let u = 0; while (u === 0) u = this.rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * this.rand()); }
  velocities() { let sx = 0, sy = 0; const N = this.N, s = Math.sqrt(this.kT);
    for (let i = 0; i < N; i++) { this.vx[i] = s * this.gauss(); this.vy[i] = s * this.gauss(); sx += this.vx[i]; sy += this.vy[i]; }
    for (let i = 0; i < N; i++) { this.vx[i] -= sx / N; this.vy[i] -= sy / N; } }
  /* push overlapping random particles apart with soft steepest descent (only at start) */
  relaxStart() { const save = [this.gamma, this.mode]; this.gamma = 0; this.mode = 'none';
    for (let k = 0; k < 60; k++) { this.forces(0.01); for (let i = 0; i < this.N; i++) { this.x[i] += 0.01 * this.fx[i]; this.y[i] += 0.01 * this.fy[i]; this.wrap(i); } }
    [this.gamma, this.mode] = save; }
  wrap(i) { const Lx = this.Lx, Ly = this.Ly; this.x[i] -= Lx * Math.floor(this.x[i] / Lx); this.y[i] -= Ly * Math.floor(this.y[i] / Ly); }
  body(y) { return y < this.Ly / 2 ? this.g : -this.g; }
  cells() { const { ncx, ncy, Lx, Ly, N } = this; this.head.fill(-1);
    for (let i = 0; i < N; i++) { const cx = Math.min(ncx - 1, Math.floor(this.x[i] / Lx * ncx)), cy = Math.min(ncy - 1, Math.floor(this.y[i] / Ly * ncy)), c = cx + cy * ncx;
      this.next[i] = this.head[c]; this.head[c] = i; } }
  /* forces using velocities (vpx, vpy) for the dissipative part */
  forces(dt, vx = this.vx, vy = this.vy) {
    const { N, Lx, Ly, ncx, ncy, a, gamma, fx, fy, x, y } = this, sR = Math.sqrt(2 * gamma * this.kT), isd = 1 / Math.sqrt(dt), r3 = Math.sqrt(3), pair = this.mode === 'dpd';
    fx.fill(0); fy.fill(0); this.cells(); let vir = 0, vxy = 0;
    const OFF = [[0, 0], [1, 0], [1, 1], [0, 1], [-1, 1]];
    for (let cy = 0; cy < ncy; cy++) for (let cx = 0; cx < ncx; cx++) { const c = cx + cy * ncx;
      for (const [ox, oy] of OFF) { const d = ((cx + ox + ncx) % ncx) + ((cy + oy + ncy) % ncy) * ncx;
        for (let i = this.head[c]; i >= 0; i = this.next[i]) for (let j = (d === c ? this.next[i] : this.head[d]); j >= 0; j = this.next[j]) {
          let dx = x[i] - x[j], dy = y[i] - y[j]; dx -= Lx * Math.round(dx / Lx); dy -= Ly * Math.round(dy / Ly);
          const r2 = dx * dx + dy * dy; if (r2 >= 1 || r2 === 0) continue;
          const r = Math.sqrt(r2), w = 1 - r, ex = dx / r, ey = dy / r;
          let F = a * w;
          if (pair) { const ev = ex * (vx[i] - vx[j]) + ey * (vy[i] - vy[j]);
            F += -gamma * w * w * ev + sR * w * (r3 * (2 * this.rand() - 1)) * isd; }
          fx[i] += F * ex; fy[i] += F * ey; fx[j] -= F * ex; fy[j] -= F * ey; vir += F * r; vxy += F * ex * dy; } } }
    if (this.mode === 'bd') { const z = this.zeta, s = Math.sqrt(2 * z * this.kT) * isd;
      for (let i = 0; i < N; i++) { fx[i] += -z * vx[i] + s * this.gauss(); fy[i] += -z * vy[i] + s * this.gauss(); } }
    for (let i = 0; i < N; i++) fx[i] += this.body(y[i]);
    this.vir = vir; this.virxy = vxy;
  }
  momentum() { let px = 0, py = 0; for (let i = 0; i < this.N; i++) { px += this.vx[i]; py += this.vy[i]; } return [px, py]; }
  bodySum() { let s = 0; for (let i = 0; i < this.N; i++) s += this.body(this.y[i]); return s; }
  step(dt) {
    const { N, x, y, vx, vy, fx, fy, fx0, fy0, vpx, vpy, lambda } = this;
    const p0 = this.momentum()[0], gs0 = this.bodySum();
    for (let i = 0; i < N; i++) { x[i] += dt * vx[i] + 0.5 * dt * dt * fx[i]; y[i] += dt * vy[i] + 0.5 * dt * dt * fy[i]; this.wrap(i);
      fx0[i] = fx[i]; fy0[i] = fy[i]; vpx[i] = vx[i] + lambda * dt * fx[i]; vpy[i] = vy[i] + lambda * dt * fy[i];
      vx[i] += 0.5 * dt * fx[i]; vy[i] += 0.5 * dt * fy[i]; }
    this.forces(dt, vpx, vpy);
    for (let i = 0; i < N; i++) { vx[i] += 0.5 * dt * fx[i]; vy[i] += 0.5 * dt * fy[i]; }
    /* momentum balance residual: change of total x-momentum minus the impulse of the body forces */
    const p1 = this.momentum()[0], gs1 = this.bodySum(); this.Pres += (p1 - p0) - 0.5 * dt * (gs0 + gs1);
    this.t += dt;
  }
}
if (typeof module !== 'undefined') module.exports = { DPD };
