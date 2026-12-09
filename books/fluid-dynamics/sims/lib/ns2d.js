/* ns2d.js: a small 2D incompressible Navier–Stokes solver on a staggered (MAC) grid, projection method (Chorin 1968).
   Used by sims/projection-step.html (Chapter 11) and sims/stenosis.html (Chapter 16).

   Grid: nx × ny square cells of size h. Cell (i, j) has its centre at ((i + 1/2) h, (j + 1/2) h) and holds the pressure.
   u lives on vertical faces (i h, (j + 1/2) h), i = 0..nx;  v on horizontal faces ((i + 1/2) h, j h), j = 0..ny.
   Geometry: fluid(i, j) says whether a cell is fluid; solid cells form stair-step walls (no-slip).
   Boundaries: x = 0 inflow (u given by inlet(j, t), v = 0); x = nx h outflow (zero gradient, then shifted so that the outflow
   equals the inflow); y = 0 and y = ny h no-slip walls.
   One step:  1. predictor  u* = u + dt (−convection + ν Laplacian)     (convection: conservative, van Leer limited upwind)
              2. pressure Poisson  L p = (1/dt) D u*  with dp/dn = 0 where the normal velocity is known (density = 1)
              3. corrector  u = u* − dt G p     ⇒  D u = D u* − dt D G p = D u* − dt L p = 0  (to round-off)
   The Poisson matrix never changes, so it is factored once (banded Cholesky, bandwidth ny) and each step costs two
   triangular solves. */
function NS2D(o) {
  const nx = o.nx, ny = o.ny, h = o.h, NC = nx * ny, NU = (nx + 1) * ny, NV = nx * (ny + 1);
  const F = new Uint8Array(NC);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) F[i * ny + j] = o.fluid(i, j) ? 1 : 0;
  const S = { nx, ny, h, F, nu: o.nu, t: 0, nstep: 0, cfl: o.cfl || 0.4,
    u: new Float64Array(NU), v: new Float64Array(NV), us: new Float64Array(NU), vs: new Float64Array(NV), p: new Float64Array(NC),
    tu: new Uint8Array(NU), tv: new Uint8Array(NV), divBefore: 0, divAfter: 0, inlet: o.inlet };
  const { u, v, us, vs, p, tu, tv } = S;
  const fl = (i, j) => i >= 0 && i < nx && j >= 0 && j < ny ? F[i * ny + j] : 0;
  /* face types: 0 active (unknown), 1 wall face (value 0), 2 inside solid, 3 inlet, 4 outlet */
  for (let i = 0; i <= nx; i++) for (let j = 0; j < ny; j++) { const L = fl(i - 1, j), R = fl(i, j);
    tu[i * ny + j] = i === 0 ? (R ? 3 : 2) : i === nx ? (L ? 4 : 2) : L && R ? 0 : L || R ? 1 : 2; }
  for (let i = 0; i < nx; i++) for (let j = 0; j <= ny; j++) { const B = fl(i, j - 1), T = fl(i, j);
    tv[i * (ny + 1) + j] = B && T ? 0 : B || T ? 1 : 2; }
  const UI = (i, j) => i * ny + j, VI = (i, j) => i * (ny + 1) + j;
  /* neighbour values with ghost rules. ux: u at (i, j) seen from (i0, j0) in the x direction; uy: in the y direction. NaN = unavailable */
  const ux = (i, j) => (i < 0 || i > nx) ? NaN : u[UI(i, j)];
  const uy = (i, j, P) => { if (j < 0 || j >= ny) return -P; const t = tu[UI(i, j)]; return t === 2 ? -P : t === 1 ? 0 : u[UI(i, j)]; };
  const vy = (i, j) => (j < 0 || j > ny) ? NaN : v[VI(i, j)];
  const vx = (i, j, P) => { if (i < 0) return -P; if (i >= nx) return P; const t = tv[VI(i, j)]; return t === 2 ? -P : t === 1 ? 0 : v[VI(i, j)]; };
  /* van Leer limited value at a face from far-upwind UU, upwind U, downwind D */
  const rec = (UU, U, D) => { const d = D - U; if (!(Math.abs(d) > 1e-14) || UU !== UU) return U; const r = (U - UU) / d, a = Math.abs(r); return U + 0.5 * (r + a) / (1 + a) * d; };
  /* ===== pressure matrix A = −h² L (SPD), banded Cholesky, bandwidth ny ===== */
  const B = ny, N = NC, A = new Float64Array(N * (B + 1));
  let pin = -1; for (let j = ny - 1; j >= 0 && pin < 0; j--) if (F[UI(nx - 1, j)]) pin = UI(nx - 1, j); /* pin p = 0 in one outlet cell */
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = UI(i, j);
    if (!F[k] || k === pin) { A[k * (B + 1)] = 1; continue; }
    let d = 0;
    if (tu[UI(i, j)] === 0) { d++; if (UI(i - 1, j) !== pin) A[k * (B + 1) + B] = -1; }      /* west neighbour, index k − ny */
    if (tu[UI(i + 1, j)] === 0) d++;
    if (tv[VI(i, j)] === 0) { d++; if (k - 1 !== pin) A[k * (B + 1) + 1] = -1; }             /* south neighbour, index k − 1 */
    if (tv[VI(i, j + 1)] === 0) d++;
    A[k * (B + 1)] = d || 1; }
  /* the east/north couplings of the pinned cell's neighbours are removed by symmetry: entries of row 'pin' + ny and pin + 1 */
  if (pin >= 0) { if (pin + B < N) A[(pin + B) * (B + 1) + B] = 0; if (pin + 1 < N) A[(pin + 1) * (B + 1) + 1] = 0; }
  /* factor in place: A[k][k − d] stored at k (B + 1) + d */
  for (let k = 0; k < N; k++) { const j0 = Math.max(0, k - B);
    for (let jj = j0; jj <= k; jj++) { let s = A[k * (B + 1) + (k - jj)]; const m0 = Math.max(j0, jj - B);
      for (let m = m0; m < jj; m++) s -= A[k * (B + 1) + (k - m)] * A[jj * (B + 1) + (jj - m)];
      if (jj === k) A[k * (B + 1)] = Math.sqrt(s); else A[k * (B + 1) + (k - jj)] = s / A[jj * (B + 1)]; } }
  const rhs = new Float64Array(N);
  function solveP() { for (let k = 0; k < N; k++) { let s = rhs[k]; const j0 = Math.max(0, k - B); for (let m = j0; m < k; m++) s -= A[k * (B + 1) + (k - m)] * rhs[m]; rhs[k] = s / A[k * (B + 1)]; }
    for (let k = N - 1; k >= 0; k--) { let s = rhs[k]; const i1 = Math.min(N - 1, k + B); for (let m = k + 1; m <= i1; m++) s -= A[m * (B + 1) + (m - k)] * rhs[m]; rhs[k] = s / A[k * (B + 1)]; } }
  /* ===== boundary values ===== */
  function setBC(arrU, t) { for (let j = 0; j < ny; j++) { const k = UI(0, j); if (tu[k] === 3) arrU[k] = S.inlet(j, t); }
    let qin = 0, qout = 0, nout = 0;
    for (let j = 0; j < ny; j++) { if (tu[UI(0, j)] === 3) qin += arrU[UI(0, j)]; const k = UI(nx, j); if (tu[k] === 4) { arrU[k] = arrU[UI(nx - 1, j)]; qout += arrU[k]; nout++; } }
    const d = nout ? (qin - qout) / nout : 0; for (let j = 0; j < ny; j++) { const k = UI(nx, j); if (tu[k] === 4) arrU[k] += d; } }
  function div(arrU, arrV, i, j) { return (arrU[UI(i + 1, j)] - arrU[UI(i, j)] + arrV[VI(i, j + 1)] - arrV[VI(i, j)]) / h; }
  S.umax = () => { let m = 0; for (let k = 0; k < NU; k++) m = Math.max(m, Math.abs(u[k])); for (let k = 0; k < NV; k++) m = Math.max(m, Math.abs(v[k])); return m; };
  S.dtStable = (uref) => Math.min(S.cfl * h / Math.max(S.umax(), uref || 1e-9), 0.2 * h * h / S.nu);
  S.init = () => { u.fill(0); v.fill(0); p.fill(0); S.t = 0; S.nstep = 0; setBC(u, 0); };
  /* ===== one time step ===== */
  S.step = (dt) => { const nu = S.nu, ih = 1 / h, ih2 = 1 / (h * h);
    for (let i = 1; i < nx; i++) for (let j = 0; j < ny; j++) { const k = UI(i, j); if (tu[k] !== 0) { us[k] = 0; continue; }
      const P = u[k], uE = ux(i + 1, j), uW = ux(i - 1, j), uN = uy(i, j + 1, P), uS = uy(i, j - 1, P);
      const Ue = 0.5 * (P + uE), Uw = 0.5 * (uW + P), Vn = 0.5 * (v[VI(i - 1, j + 1)] + v[VI(i, j + 1)]), Vs = 0.5 * (v[VI(i - 1, j)] + v[VI(i, j)]);
      const fe = Ue > 0 ? rec(ux(i - 1, j), P, uE) : rec(ux(i + 2, j), uE, P), fw = Uw > 0 ? rec(ux(i - 2, j), uW, P) : rec(uE, P, uW);
      const fn = Vn > 0 ? rec(uS, P, uN) : rec(uy(i, j + 2, uN), uN, P), fs = Vs > 0 ? rec(uy(i, j - 2, uS), uS, P) : rec(uN, P, uS);
      us[k] = P + dt * (-((Ue * fe - Uw * fw) + (Vn * fn - Vs * fs)) * ih + nu * (uE + uW + uN + uS - 4 * P) * ih2); }
    for (let i = 0; i < nx; i++) for (let j = 1; j < ny; j++) { const k = VI(i, j); if (tv[k] !== 0) { vs[k] = 0; continue; }
      const P = v[k], vN = vy(i, j + 1), vS = vy(i, j - 1), vE = vx(i + 1, j, P), vW = vx(i - 1, j, P);
      const Vn = 0.5 * (P + vN), Vs = 0.5 * (vS + P), Ue = 0.5 * (u[UI(i + 1, j - 1)] + u[UI(i + 1, j)]), Uw = 0.5 * (u[UI(i, j - 1)] + u[UI(i, j)]);
      const fn = Vn > 0 ? rec(vy(i, j - 1), P, vN) : rec(vy(i, j + 2), vN, P), fs = Vs > 0 ? rec(vy(i, j - 2), vS, P) : rec(vN, P, vS);
      const fe = Ue > 0 ? rec(vW, P, vE) : rec(vx(i + 2, j, vE), vE, P), fw = Uw > 0 ? rec(vx(i - 2, j, vW), vW, P) : rec(vE, P, vW);
      vs[k] = P + dt * (-((Ue * fe - Uw * fw) + (Vn * fn - Vs * fs)) * ih + nu * (vE + vW + vN + vS - 4 * P) * ih2); }
    setBC(us, S.t + dt);
    /* pressure Poisson equation */
    let dmax = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = UI(i, j); if (!F[k] || k === pin) { rhs[k] = 0; if (F[k]) dmax = Math.max(dmax, Math.abs(div(us, vs, i, j))); continue; }
      const d = div(us, vs, i, j); dmax = Math.max(dmax, Math.abs(d)); rhs[k] = -h * h * d / dt; }
    solveP(); p.set(rhs);
    /* corrector */
    for (let i = 1; i < nx; i++) for (let j = 0; j < ny; j++) { const k = UI(i, j); u[k] = tu[k] === 0 ? us[k] - dt * (p[UI(i, j)] - p[UI(i - 1, j)]) * ih : us[k]; }
    for (let i = 0; i < nx; i++) for (let j = 1; j < ny; j++) { const k = VI(i, j); v[k] = tv[k] === 0 ? vs[k] - dt * (p[UI(i, j)] - p[UI(i, j - 1)]) * ih : 0; }
    for (let j = 0; j < ny; j++) { u[UI(0, j)] = us[UI(0, j)]; u[UI(nx, j)] = us[UI(nx, j)]; }
    let amax = 0, vref = 1e-30;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (F[UI(i, j)]) amax = Math.max(amax, Math.abs(div(u, v, i, j)));
    for (let k = 0; k < NU; k++) vref = Math.max(vref, Math.abs(u[k]));
    S.divBefore = dmax * h / vref; S.divAfter = amax * h / vref; S.t += dt; S.nstep++; };
  /* ===== helpers for drawing and measuring ===== */
  /* velocity at a point (bilinear on each staggered lattice; zero inside solid cells) */
  S.vel = (x, y) => { const ci = Math.floor(x / h), cj = Math.floor(y / h); if (ci < 0 || ci >= nx || cj < 0 || cj >= ny || !F[ci * ny + cj]) return [0, 0];
    let a = x / h, b = y / h - .5, i = Math.max(0, Math.min(nx - 1, Math.floor(a))), j = Math.max(0, Math.min(ny - 2, Math.floor(b))), fa = a - i, fb = Math.max(0, Math.min(1, b - j));
    const U = (1 - fa) * ((1 - fb) * u[UI(i, j)] + fb * u[UI(i, j + 1)]) + fa * ((1 - fb) * u[UI(i + 1, j)] + fb * u[UI(i + 1, j + 1)]);
    a = x / h - .5; b = y / h; i = Math.max(0, Math.min(nx - 2, Math.floor(a))); j = Math.max(0, Math.min(ny - 1, Math.floor(b))); const ga = Math.max(0, Math.min(1, a - i)), gb = b - j;
    const V = (1 - ga) * ((1 - gb) * v[VI(i, j)] + gb * v[VI(i, j + 1)]) + ga * ((1 - gb) * v[VI(i + 1, j)] + gb * v[VI(i + 1, j + 1)]);
    return [U, V]; };
  /* stream function at the cell corners (i h, j h): psi = integral of u dy from the bottom */
  S.psi = () => { const q = new Float64Array((nx + 1) * (ny + 1)); for (let i = 0; i <= nx; i++) { let s = 0; for (let j = 0; j < ny; j++) { s += u[UI(i, j)] * h; q[i * (ny + 1) + j + 1] = s; } } return q; };
  /* vorticity at cell centres (average of the four corner values) */
  S.vort = () => { const w = new Float64Array(NC), c = (i, j) => { if (i <= 0 || i >= nx || j <= 0 || j >= ny) return 0; return (v[VI(i, j)] - v[VI(i - 1, j)] - u[UI(i, j)] + u[UI(i, j - 1)]) / h; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) w[UI(i, j)] = F[UI(i, j)] ? (c(i, j) + c(i + 1, j) + c(i, j + 1) + c(i + 1, j + 1)) / 4 : 0; return w; };
  S.speed = () => { const w = new Float64Array(NC); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = UI(i, j); if (!F[k]) continue; const a = (u[k] + u[UI(i + 1, j)]) / 2, b = (v[VI(i, j)] + v[VI(i, j + 1)]) / 2; w[k] = Math.hypot(a, b); } return w; };
  /* centre-of-cell u for wall shear stress: u at the centre of cell (i, j) */
  S.uc = (i, j) => (u[UI(i, j)] + u[UI(i + 1, j)]) / 2;
  S.flux = (i) => { let s = 0; for (let j = 0; j < ny; j++) s += u[UI(i, j)] * h; return s; };
  S.init();
  return S;
}

/* Colour a cell field into an offscreen canvas (nx × ny pixels, y up), solid cells grey. pal(t) with t in [−1, 1] → [r, g, b]. */
function ns2dImage(S, field, scale, pal, off) { const { nx, ny, F } = S; off.width = nx; off.height = ny; const c = off.getContext('2d'), img = c.createImageData(nx, ny);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = i * ny + j, q = ((ny - 1 - j) * nx + i) * 4;
    if (!F[k]) { img.data[q] = 150; img.data[q + 1] = 156; img.data[q + 2] = 166; img.data[q + 3] = 255; continue; }
    const t = Math.max(-1, Math.min(1, field[k] / scale)), col = pal(t); img.data[q] = col[0]; img.data[q + 1] = col[1]; img.data[q + 2] = col[2]; img.data[q + 3] = 255; }
  c.putImageData(img, 0, 0); return off; }
/* diverging blue–white–red and sequential white–blue palettes */
const PAL_DIV = t => { const a = Math.abs(t) ** .75; return t > 0 ? [255, 255 * (1 - .78 * a), 255 * (1 - .85 * a)] : [255 * (1 - .85 * a), 255 * (1 - .65 * a), 255]; };
const PAL_SEQ = t => { const a = Math.max(0, t); return [255 * (1 - .88 * a), 255 * (1 - .7 * a), 255 * (1 - .25 * a)]; };
/* Contour lines of a corner field q ((nx + 1) × (ny + 1)) at level c: returns segments [[x1, y1, x2, y2], ...] in grid units (marching squares). */
function ns2dContour(S, q, c) { const { nx, ny } = S, seg = [], Q = (i, j) => q[i * (ny + 1) + j];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if (!S.F[i * ny + j]) continue;
    const a = Q(i, j) - c, b = Q(i + 1, j) - c, d = Q(i + 1, j + 1) - c, e = Q(i, j + 1) - c, pts = [];
    const edge = (p0, p1, x0, y0, x1, y1) => { if ((p0 < 0) !== (p1 < 0)) { const s = p0 / (p0 - p1); pts.push([x0 + s * (x1 - x0), y0 + s * (y1 - y0)]); } };
    edge(a, b, i, j, i + 1, j); edge(b, d, i + 1, j, i + 1, j + 1); edge(d, e, i + 1, j + 1, i, j + 1); edge(e, a, i, j + 1, i, j);
    if (pts.length === 2) seg.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
    else if (pts.length === 4) { seg.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]); seg.push([pts[2][0], pts[2][1], pts[3][0], pts[3][1]]); } }
  return seg; }

/* ===== Drawing helper shared by both simulations =====
   ns2dDraw(ctx, S, o): o = { W, H: canvas size in CSS px; x0, x1: visible range of x; field, scale, pal: colour field;
   off: an offscreen canvas; psi: corner stream function (from S.psi()); levels: streamline levels;
   lo, hi: psi values on the bottom and top walls (cells with psi < lo or psi > hi are shaded as recirculation);
   parts: particles [{x, y, ox, oy, age}]; pcol(p): particle colour } */
function ns2dDraw(ctx, S, o) {
  const { nx, ny, h, F } = S, sx = o.W / (o.x1 - o.x0), sy = o.H / (ny * h), X = x => (x - o.x0) * sx, Y = y => o.H - y * sy;
  ctx.clearRect(0, 0, o.W, o.H);
  ns2dImage(S, o.field, o.scale, o.pal, o.off); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(o.off, X(0), 0, nx * h * sx, o.H);
  /* recirculation: psi outside the range carried by the main stream */
  if (o.psi) { const q = o.psi, Q = (i, j) => q[i * (ny + 1) + j]; ctx.fillStyle = '#f5b301'; ctx.globalAlpha = .33;
    ctx.beginPath();
    for (let i = 0; i < nx; i++) { const xa = X(i * h); if (xa > o.W || xa + h * sx < 0) continue;
      for (let j = 0; j < ny; j++) { if (!F[i * ny + j]) continue; const c = (Q(i, j) + Q(i + 1, j) + Q(i, j + 1) + Q(i + 1, j + 1)) / 4;
        if (c < o.lo - 1e-9 || c > o.hi + 1e-9) ctx.rect(Math.floor(xa), Math.floor(Y((j + 1) * h)), Math.ceil(h * sx) + 1, Math.ceil(h * sy) + 1); } }
    ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#2b2f38'; ctx.lineWidth = 1.1; ctx.beginPath();
    (o.levels || []).forEach(c => ns2dContour(S, q, c).forEach(s => { ctx.moveTo(X(s[0] * h), Y(s[1] * h)); ctx.lineTo(X(s[2] * h), Y(s[3] * h)); }));
    ctx.stroke(); }
  /* solid cells, crisp */
  ctx.fillStyle = '#8f96a3';
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (!F[i * ny + j]) ctx.fillRect(X(i * h) - .3, Y((j + 1) * h) - .3, h * sx + .6, h * sy + .6);
  ctx.fillStyle = '#4b5260'; ctx.fillRect(0, 0, o.W, 3); ctx.fillRect(0, o.H - 3, o.W, 3);
  /* particles with short tails */
  (o.parts || []).forEach(p => { const c = o.pcol ? o.pcol(p) : '#111'; ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(X(p.ox), Y(p.oy)); ctx.lineTo(X(p.x), Y(p.y)); ctx.stroke(); ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 2.1, 0, 2 * Math.PI); ctx.fill(); });
}
/* move particles by dt with the current velocity (midpoint rule); drop those that leave the fluid */
function ns2dAdvect(S, parts, dt, Lx) { for (let k = parts.length - 1; k >= 0; k--) { const p = parts[k];
    const a = S.vel(p.x, p.y), b = S.vel(p.x + .5 * dt * a[0], p.y + .5 * dt * a[1]); p.x += dt * b[0]; p.y += dt * b[1]; p.age += dt;
    const ci = Math.floor(p.x / S.h), cj = Math.floor(p.y / S.h);
    if (p.x <= 0 || p.x >= Lx || cj < 0 || cj >= S.ny || !S.F[ci * S.ny + cj]) parts.splice(k, 1); } }
