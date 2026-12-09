/* chain3d.js: Monte Carlo sampling of M independent bead chains in 3D (used by chain-pull.html).
   Reduced units: bond (segment) length b = 1, kBT = 1.
   Each chain has N rigid bonds u_1..u_N (unit vectors); bead 0 is pinned at the origin, bead N carries
   a constant force f along +x. Energy of one chain:
       E = -f * sum_i u_i,x  -  K * sum_i u_i . u_{i+1}
   K = 0 is the freely jointed chain; K > 0 a discrete worm-like chain with <u_i . u_{i+1}> = L(K) = coth K - 1/K
   and persistence length lp = -b / ln L(K).
   Metropolis moves: turn one bond by a small random rotation (u' = (u + eps*xi)/|u + eps*xi|, xi uniform in the
   unit ball, which is symmetric on the sphere) and accept with probability min(1, exp(-dE/kBT)).
   Because the energy is a sum over bonds, a move costs O(1); the sampled shapes follow the Boltzmann distribution. */
function mulberry32(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

class Chains {
  constructor(o = {}) {
    this.M = o.M || 8; this.N = o.N || 20; this.K = o.K ?? 0; this.rand = mulberry32(o.seed ?? 7); this.eps = 0.5;
    const n = this.M * this.N; this.ux = new Float64Array(n); this.uy = new Float64Array(n); this.uz = new Float64Array(n);
    this.acc = 0; this.tried = 0; this.randomise();
  }
  randomise() { for (let j = 0; j < this.M * this.N; j++) { const c = 2 * this.rand() - 1, ph = 6.283185307 * this.rand(), s = Math.sqrt(1 - c * c);
    this.ux[j] = s * Math.cos(ph); this.uy[j] = s * Math.sin(ph); this.uz[j] = c; } }
  /* nsw sweeps (N attempted moves per chain per sweep) at force f */
  sweep(nsw, f) {
    const N = this.N, K = this.K, ux = this.ux, uy = this.uy, uz = this.uz, r = this.rand, eps = this.eps; let acc = 0, tried = 0;
    for (let s = 0; s < nsw; s++) for (let m = 0; m < this.M; m++) { const o = m * N;
      for (let k = 0; k < N; k++) { const i = o + Math.floor(r() * N);
        let a, b, c; do { a = 2 * r() - 1; b = 2 * r() - 1; c = 2 * r() - 1; } while (a * a + b * b + c * c > 1);
        let nx = ux[i] + eps * a, ny = uy[i] + eps * b, nz = uz[i] + eps * c; const l = Math.sqrt(nx * nx + ny * ny + nz * nz); nx /= l; ny /= l; nz /= l;
        let hx = f, hy = 0, hz = 0;                                    // local field: force plus bending coupling to neighbours
        if (K > 0) { if (i > o) { hx += K * ux[i - 1]; hy += K * uy[i - 1]; hz += K * uz[i - 1]; } if (i < o + N - 1) { hx += K * ux[i + 1]; hy += K * uy[i + 1]; hz += K * uz[i + 1]; } }
        const dE = -(hx * (nx - ux[i]) + hy * (ny - uy[i]) + hz * (nz - uz[i])); tried++;
        if (dE <= 0 || r() < Math.exp(-dE)) { ux[i] = nx; uy[i] = ny; uz[i] = nz; acc++; } } }
    this.acc += acc; this.tried += tried; return tried ? acc / tried : 0;
  }
  /* adjust the step to keep the acceptance near one half (call between sampling blocks) */
  tune() { if (this.tried > 2000) { const a = this.acc / this.tried; this.eps = Math.max(0.03, Math.min(2.5, this.eps * (a > 0.5 ? 1.15 : 0.87))); this.acc = this.tried = 0; } }
  end(m) { let x = 0, y = 0, z = 0; const o = m * this.N; for (let i = 0; i < this.N; i++) { x += this.ux[o + i]; y += this.uy[o + i]; z += this.uz[o + i]; } return [x, y, z]; }
  beads(m) { const o = m * this.N, p = [[0, 0, 0]]; let x = 0, y = 0, z = 0; for (let i = 0; i < this.N; i++) { x += this.ux[o + i]; y += this.uy[o + i]; z += this.uz[o + i]; p.push([x, y, z]); } return p; }
}

/* ===== Theory ===== */
const langevinL = u => Math.abs(u) < 1e-4 ? u / 3 : 1 / Math.tanh(u) - 1 / u;          // Langevin function L(u) = coth u - 1/u
/* Marko-Siggia: f lp / kBT = 1/(4(1-z)^2) - 1/4 + z ; returns z = x/Lc for given g = f lp / kBT (bisection) */
function marko(g) { if (g <= 0) return 0; let lo = 0, hi = 1 - 1e-12;
  for (let k = 0; k < 80; k++) { const z = (lo + hi) / 2, v = 1 / (4 * (1 - z) * (1 - z)) - 0.25 + z; if (v > g) hi = z; else lo = z; } return (lo + hi) / 2; }
/* bending parameter K of the discrete chain from the persistence length lp (in bond lengths): L(K) = exp(-1/lp) */
function kFromLp(lp) { if (lp <= 0) return 0; const c = Math.exp(-1 / lp); let lo = 1e-6, hi = 1e4;
  for (let k = 0; k < 200; k++) { const K = Math.sqrt(lo * hi); if (langevinL(K) > c) hi = K; else lo = K; } return Math.sqrt(lo * hi); }
/* <R^2>/(N b^2) of a discrete chain with <u_i . u_j> = c^|i-j| */
function r2Discrete(N, c) { if (Math.abs(c) < 1e-12) return 1; return (1 + c) / (1 - c) - 2 * c * (1 - Math.pow(c, N)) / (N * (1 - c) * (1 - c)); }
if (typeof module !== 'undefined') module.exports = { Chains, langevinL, marko, kFromLp, r2Discrete };
