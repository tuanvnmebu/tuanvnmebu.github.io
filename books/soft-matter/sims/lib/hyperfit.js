/* hyperfit.js: least-squares fits of incompressible uniaxial nominal stress P(lambda) (used by rve-fit.html).
   Models (I1 = lambda^2 + 2/lambda, g = lambda - 1/lambda^2):
   - neo-Hookean:   P = mu g                                              (one parameter)
   - 8-chain:       P = mu (sqrt(N)/(3 lc)) Linv(lc/sqrt(N)) g,  lc = sqrt(I1/3)   (mu, N; locks at lc = sqrt(N))
   - exponential:   W = a/(2b) (exp(b (I1 - 3)) - 1)  ->  P = a exp(b (I1 - 3)) g   (a, b >= 0)
   For a fixed shape parameter (N or b) the amplitude is linear, so it has a closed-form least-squares value;
   the shape parameter is found by a log grid search refined by golden sections. All models give mu = initial shear modulus. */

function invLangevin(y) {                              // inverse of L(x) = coth x - 1/x, for 0 <= y < 1
  if (y < 1e-6) return 3 * y;
  let b = y * (3 - y * y) / (1 - y * y);              // Cohen (1991) Pade approximant as the starting value
  for (let k = 0; k < 30; k++) {
    const cb = 1 / Math.tanh(b), L = cb - 1 / b, dL = 1 / (b * b) - (cb * cb - 1), d = (L - y) / dL;
    b -= d; if (Math.abs(d) < 1e-13 * b) break; }
  return b;
}
const I1u = l => l * l + 2 / l, gU = l => l - 1 / (l * l), lcU = l => Math.sqrt(I1u(l) / 3);
const shapeNH = () => l => gU(l);
const shape8 = N => l => { const y = lcU(l) / Math.sqrt(N); return y >= 1 ? Infinity : Math.sqrt(N) / (3 * lcU(l)) * invLangevin(y) * gU(l); };
const shapeExp = b => l => Math.exp(b * (I1u(l) - 3)) * gU(l);

/* amplitude by linear least squares and the sum of squared residuals */
function amp(data, sh) { let sq = 0, sp = 0; for (const [l, P] of data) { const h = sh(l); if (!isFinite(h)) return { A: NaN, sse: Infinity }; sq += h * h; sp += h * P; }
  const A = sq > 0 ? sp / sq : 0; let sse = 0; for (const [l, P] of data) sse += (A * sh(l) - P) ** 2; return { A, sse }; }
/* minimise sse over a log grid of the shape parameter s in [lo, hi], then golden-section refinement */
function search(data, mk, lo, hi, n = 160) {
  let best = { s: NaN, sse: Infinity, A: NaN }, k0 = -1; const grid = [];
  for (let k = 0; k <= n; k++) { const s = lo * Math.pow(hi / lo, k / n); grid.push(s); const r = amp(data, mk(s)); if (r.sse < best.sse) { best = { s, ...r }; k0 = k; } }
  if (k0 < 0) return best;
  let a = Math.log(grid[Math.max(0, k0 - 1)]), b = Math.log(grid[Math.min(n, k0 + 1)]); const gr = (Math.sqrt(5) - 1) / 2;
  const f = x => amp(data, mk(Math.exp(x))).sse;
  let c = b - gr * (b - a), d = a + gr * (b - a), fc = f(c), fd = f(d);
  for (let it = 0; it < 60; it++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = f(d); } }
  const s = Math.exp((a + b) / 2), r = amp(data, mk(s)); return r.sse <= best.sse ? { s, ...r } : best;
}
function fitNH(data) { const r = amp(data, shapeNH()); return { mu: r.A, sse: r.sse, f: l => r.A * gU(l) }; }
function fit8(data) { const lmax = Math.max(...data.map(d => d[0])), Nmin = lcU(lmax) ** 2 * (1 + 1e-6);
  const r = search(data, shape8, Nmin, 1e5); const N = r.s, mu = r.A; return { mu, N, sse: r.sse, f: l => mu * shape8(N)(l), lock: lockStretch(N) }; }
function fitExp(data) { const r0 = amp(data, shapeExp(0)), r = search(data, shapeExp, 1e-4, 200);
  const best = r0.sse <= r.sse ? { s: 0, ...r0 } : r; const a = best.A, b = best.s; return { a, b, sse: best.sse, f: l => a * shapeExp(b)(l) }; }
/* uniaxial stretch at which the 8-chain locks: lambda^2 + 2/lambda = 3N */
function lockStretch(N) { let l = Math.sqrt(3 * N); for (let k = 0; k < 50; k++) { const r = l * l + 2 / l - 3 * N, d = 2 * l - 2 / (l * l); l -= r / d; } return l; }

if (typeof module !== 'undefined') module.exports = { invLangevin, fitNH, fit8, fitExp, shape8, shapeExp, lockStretch, gU, I1u };
