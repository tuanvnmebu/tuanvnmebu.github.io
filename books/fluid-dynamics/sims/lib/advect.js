/* 1D linear advection u_t + a u_x = 0 (a > 0) on a periodic grid of N points over [0, 1).
   Shared by sims/advection-schemes.html (chapter 10, finite differences) and sims/limiters.html (chapter 13, finite volumes).
   Courant number C = a dt / dx. Everything is in grid units: one step moves the exact solution by C cells. */
const ADV = (() => {
  const mod = (x, m) => ((x % m) + m) % m;
  /* initial profiles on [0, 1): 'gs' = Gaussian + square pulse (chapter 10); 'sb' = square wave + smooth cos² bump (chapter 13) */
  const prof = {
    gs: x => Math.exp(-(((x - 0.25) / 0.06) ** 2)) + (x >= 0.55 && x < 0.8 ? 1 : 0),
    sb: x => (x >= 0.1 && x < 0.35 ? 1 : 0) + (Math.abs(x - 0.68) < 0.14 ? Math.cos(Math.PI * (x - 0.68) / 0.28) ** 2 : 0)
  };
  /* point values u_j = f(x_j), x_j = j / N  (finite differences) */
  const points = (kind, N, shift = 0) => Float64Array.from({ length: N }, (_, j) => prof[kind](mod(j / N - shift, 1)));
  /* cell averages over [j/N, (j+1)/N) by 16-point midpoint sampling (finite volumes) */
  const cells = (kind, N, shift = 0) => Float64Array.from({ length: N }, (_, j) => { let s = 0; for (let k = 0; k < 16; k++) s += prof[kind](mod((j + (k + .5) / 16) / N - shift, 1)); return s / 16; });

  /* ===== chapter 10: classical explicit finite-difference schemes ===== */
  function fdStep(u, sch, C) { const N = u.length, v = new Float64Array(N);
    for (let j = 0; j < N; j++) { const um = u[(j - 1 + N) % N], u0 = u[j], up = u[(j + 1) % N];
      v[j] = sch === 'ftcs' ? u0 - C / 2 * (up - um)
        : sch === 'up' ? u0 - C * (u0 - um)
        : sch === 'lf' ? (up + um) / 2 - C / 2 * (up - um)
        : u0 - C / 2 * (up - um) + C * C / 2 * (up - 2 * u0 + um); }   /* 'lw' Lax–Wendroff */
    return v; }
  /* amplification factor G(theta) = [re, im] for a Fourier mode u_j = G^n e^{i j theta} */
  function G(sch, C, th) { const c = Math.cos(th), s = Math.sin(th);
    if (sch === 'ftcs') return [1, -C * s];
    if (sch === 'up') return [1 - C + C * c, -C * s];
    if (sch === 'lf') return [c, -C * s];
    return [1 - C * C * (1 - c), -C * s]; }                            /* 'lw' */

  /* ===== chapter 13: finite-volume face values, flux limiters, SSP-RK3 ===== */
  /* face value u_{j+1/2} = u_j + psi(r_j)/2 (u_{j+1} - u_j),  r_j = (u_j - u_{j-1}) / (u_{j+1} - u_j)  (a > 0) */
  const psi = {
    up: r => 0, cd: r => 1, quick: r => (3 + r) / 4, lud: r => r,
    minmod: r => Math.max(0, Math.min(r, 1)),
    vanleer: r => (r + Math.abs(r)) / (1 + Math.abs(r)),
    mc: r => Math.max(0, Math.min(2 * r, (1 + r) / 2, 2)),
    superbee: r => Math.max(0, Math.min(2 * r, 1), Math.min(r, 2))
  };
  function faces(u, lim) { const N = u.length, f = new Float64Array(N), p = psi[lim];
    for (let j = 0; j < N; j++) { const um = u[(j - 1 + N) % N], u0 = u[j], up = u[(j + 1) % N], den = up - u0;
      f[j] = den === 0 ? u0 : u0 + 0.5 * p((u0 - um) / den) * den; }
    return f; }                                                          /* f[j] = value on face j + 1/2 */
  const Lop = (u, lim, C) => { const N = u.length, f = faces(u, lim), d = new Float64Array(N); for (let j = 0; j < N; j++) d[j] = -C * (f[j] - f[(j - 1 + N) % N]); return d; };
  /* Shu–Osher SSP-RK3: TVD for C <= 1/2 with limiters inside the Sweby region */
  function fvStep(u, lim, C) { const N = u.length, a = Lop(u, lim, C), u1 = new Float64Array(N), u2 = new Float64Array(N), v = new Float64Array(N);
    for (let j = 0; j < N; j++) u1[j] = u[j] + a[j];
    const b = Lop(u1, lim, C); for (let j = 0; j < N; j++) u2[j] = 0.75 * u[j] + 0.25 * (u1[j] + b[j]);
    const c = Lop(u2, lim, C); for (let j = 0; j < N; j++) v[j] = u[j] / 3 + 2 / 3 * (u2[j] + c[j]);
    return v; }
  /* diagnostics */
  const tv = u => { let s = 0; for (let j = 0; j < u.length; j++) s += Math.abs(u[(j + 1) % u.length] - u[j]); return s; };
  const sum = u => u.reduce((s, v) => s + v, 0);
  const l1 = (u, e) => { let s = 0; for (let j = 0; j < u.length; j++) s += Math.abs(u[j] - e[j]); return s / u.length; };
  return { mod, prof, points, cells, fdStep, G, psi, faces, fvStep, tv, sum, l1 };
})();
if (typeof module !== 'undefined') module.exports = ADV;
