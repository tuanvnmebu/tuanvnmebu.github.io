/* Engine shared by the reels (sims/*.html): the animation clock and player bar, canvas sizing,
   a small 3D view that can be dragged, arrows, little 2D plots, and canvas labels taken from the
   pre-rendered formulas (elements with class "lbl" and a data-key). No external libraries.

   A reel calls
     const P = player({ period: 24, scenes: [[0, 'Surface'], [3, 'Columns'], ...], shot: 15 });
     run(t => { ...draw everything at time t (seconds, 0..period)... });
   and the player bar (Play/Pause, seek bar, scene buttons) is added to the element #bar.
   In a headless browser (screenshots for the PDF) the clock jumps to `shot` and stays there. */

const C = {
  bg: '#131313', ink: '#ededed', ink2: '#d2d2d2', line: 'rgba(237,237,237,.85)', soft: 'rgba(237,237,237,.55)',
  faint: 'rgba(237,237,237,.28)', grid: 'rgba(237,237,237,.14)',
  teal: '#5cd6b4', coral: '#f0605a', gold: '#f4c25b', blue: '#7fb2ff', violet: '#b69cff',
  tealA: a => `rgba(92,214,180,${a})`, coralA: a => `rgba(240,96,90,${a})`, goldA: a => `rgba(244,194,91,${a})`,
  blueA: a => `rgba(127,178,255,${a})`, inkA: a => `rgba(237,237,237,${a})`
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, s) => a + (b - a) * s;
const ease = s => { s = clamp(s); return s * s * (3 - 2 * s); };
const ph = (t, t0, t1) => ease((t - t0) / (t1 - t0));           // 0 before t0, 1 after t1, smooth between
const inn = (t, t0, t1) => t >= t0 && t < t1;
const FONT = '"STIX Two Text", "Times New Roman", Times, serif';

/* ---------- canvas ---------- */
function canvas(id, aspect) {
  const cv = document.getElementById(id), ctx = cv.getContext('2d');
  const o = { cv, ctx, W: 0, H: 0, aspect };
  o.fit = () => {
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = Math.round(W * o.aspect);
    if (W !== o.W || H !== o.H || cv.width !== Math.round(W * dpr)) {
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px'; o.W = W; o.H = H;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    return o;
  };
  return o;
}

/* ---------- drawing helpers ---------- */
function line(ctx, pts, c, w = 1.5, dash) {
  if (pts.length < 2) return;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
}
function poly(ctx, pts, fill, stroke, w = 1) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
function dot(ctx, x, y, r, c) { ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = c; ctx.fill(); }
function arrow(ctx, x1, y1, x2, y2, c, w = 1.8, head = 8) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 0.5) return;
  const ux = dx / L, uy = dy / L, h = Math.min(head, L * 0.6);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * h * 0.6, y2 - uy * h * 0.6);
  ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * h - uy * h * 0.45, y2 - uy * h + ux * h * 0.45);
  ctx.lineTo(x2 - ux * h + uy * h * 0.45, y2 - uy * h - ux * h * 0.45);
  ctx.closePath(); ctx.fillStyle = c; ctx.fill();
}
function text(ctx, s, x, y, c = C.ink, size = 16, align = 'center', base = 'middle', italic = false) {
  ctx.font = `${italic ? 'italic ' : ''}${size}px ${FONT}`; ctx.fillStyle = c; ctx.textAlign = align; ctx.textBaseline = base;
  ctx.fillText(s, x, y);
}

/* ---------- labels from pre-rendered TeX (hidden <span class="lbl" data-key=".." data-tex=".."> ) ---------- */
const _lbl = {};
function lbl(ctx, key, x, y, c = C.ink, scale = 1, ax = 0.5, ay = 0.5) {
  const id = key + '|' + c + '|' + scale;
  let L = _lbl[id];
  if (!L) {
    const el = document.querySelector(`.lbl[data-key="${key}"] svg`); if (!el) return;
    const ex = 8.6 * scale, w = parseFloat(el.getAttribute('width')) * ex, h = parseFloat(el.getAttribute('height')) * ex;
    let s = el.outerHTML.replace(/currentColor/g, c).replace(/width="[^"]*ex"/, `width="${w}"`).replace(/height="[^"]*ex"/, `height="${h}"`);
    if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    L = _lbl[id] = { img, w, h };
  }
  if (L.img.complete && L.img.naturalWidth) ctx.drawImage(L.img, x - ax * L.w, y - ay * L.h, L.w, L.h);
}

/* ---------- a small 3D view: orthographic, rotate by dragging ---------- */
function view3d(o) {
  const v = Object.assign({ az: -0.7, el: 0.5, s: 100, cx: 0, cy: 0, c: [0, 0, 0] }, o);
  v.p = (x, y, z) => {
    x -= v.c[0]; y -= v.c[1]; z -= v.c[2];
    const ca = Math.cos(v.az), sa = Math.sin(v.az), ce = Math.cos(v.el), se = Math.sin(v.el);
    const x1 = x * ca - y * sa, y1 = x * sa + y * ca;                 // y1: into the screen before tilting
    return [v.cx + v.s * x1, v.cy - v.s * (z * ce + y1 * se), y1 * ce - z * se];   // [sx, sy, depth]
  };
  v.drag = (cv, lim = [0.08, 1.45]) => {
    let d = null;
    cv.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY, v.az, v.el]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!d) return; v.az = d[2] + (e.clientX - d[0]) * 0.008; v.el = clamp(d[3] + (e.clientY - d[1]) * 0.006, lim[0], lim[1]); v.touched = true; });
    cv.addEventListener('pointerup', () => { d = null; });
  };
  return v;
}
/* faces: [{pts:[[x,y,z],...], fill, stroke, w}] drawn far to near (painter's algorithm) */
function faces(ctx, v, F) {
  F.forEach(f => { f.q = f.pts.map(p => v.p(p[0], p[1], p[2])); f.d = f.q.reduce((s, q) => s + q[2], 0) / f.q.length + (f.bias || 0); });
  F.sort((a, b) => b.d - a.d).forEach(f => poly(ctx, f.q, f.fill, f.stroke, f.w || 1));
}
function line3(ctx, v, P, c, w = 1.5, dash) { line(ctx, P.map(p => v.p(p[0], p[1], p[2])), c, w, dash); }
function arrow3(ctx, v, a, b, c, w = 1.8, head = 8) { const p = v.p(...a), q = v.p(...b); arrow(ctx, p[0], p[1], q[0], q[1], c, w, head); }

/* ---------- a little 2D plot inside a canvas ---------- */
function plot2(ctx, box, xr, yr) {           // box = [x, y, w, h] in px; returns mapping functions
  const X = x => box[0] + (x - xr[0]) / (xr[1] - xr[0]) * box[2];
  const Y = y => box[1] + box[3] - (y - yr[0]) / (yr[1] - yr[0]) * box[3];
  const axes = (lx, ly) => {
    arrow(ctx, X(xr[0]), Y(Math.max(0, yr[0])), box[0] + box[2] + 8, Y(Math.max(0, yr[0])), C.soft, 1.3, 7);
    arrow(ctx, X(Math.max(0, xr[0])), Y(yr[0]), X(Math.max(0, xr[0])), box[1] - 8, C.soft, 1.3, 7);
    if (lx) lbl(ctx, lx, box[0] + box[2] + 12, Y(Math.max(0, yr[0])), C.ink2, 1, 0, 0.5);
    if (ly) lbl(ctx, ly, X(Math.max(0, xr[0])) + 6, box[1] - 10, C.ink2, 1, 0, 0.5);
  };
  const curve = (f, x0, x1, c, w = 2, n = 120) => { const P = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); P.push([X(x), Y(f(x))]); } line(ctx, P, c, w); };
  const area = (f, x0, x1, fill, n = 120) => { const P = [[X(x0), Y(0)]]; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); P.push([X(x), Y(f(x))]); } P.push([X(x1), Y(0)]); poly(ctx, P, fill); };
  return { X, Y, axes, curve, area };
}

/* ---------- player and clock ---------- */
let _P = null;
function player(o) {
  const P = _P = Object.assign({ t: 0, play: true, period: 20, scenes: [], shot: null }, o);
  const bar = document.getElementById('bar');
  if (bar) {
    bar.innerHTML = `<div class="bar"><button id="pp" aria-label="Pause or play">Pause</button><input id="seek" type="range" min="0" max="${P.period}" step="0.01" value="0" aria-label="Time"></div><div class="chips" id="chips"></div>`;
    const pp = bar.querySelector('#pp'), seek = bar.querySelector('#seek'), chips = bar.querySelector('#chips');
    P.setPlay = on => { P.play = on; pp.textContent = on ? 'Pause' : 'Play'; };
    pp.onclick = () => P.setPlay(!P.play);
    seek.oninput = () => { P.t = Math.min(+seek.value, P.period - 1e-3); };
    P.scenes.forEach(([t0, name], i) => {
      const b = document.createElement('button'); b.textContent = (i + 1) + '  ' + name;
      b.onclick = () => { P.t = t0 + 0.001; }; chips.appendChild(b);
    });
    P.sync = () => {
      seek.value = P.t;
      let k = 0; P.scenes.forEach(([t0], i) => { if (P.t >= t0) k = i; });
      [...chips.children].forEach((b, i) => b.classList.toggle('on', i === k));
    };
  } else { P.setPlay = on => { P.play = on; }; P.sync = () => {}; }
  const q = new URLSearchParams(location.search).get('t');          // ?t=12 picks the still frame (for reviewing a scene)
  if (q !== null && q !== '') P.shot = +q;
  if (navigator.webdriver && P.shot !== null) { P.t = P.shot; P.setPlay(false); }
  return P;
}
/* on the website (same origin) the frame follows the height of its content; checked when the content resizes */
let _fh = 0;
function fitFrame() { try { const fe = window.frameElement, h = Math.ceil(document.body.offsetHeight);
  if (fe && h > 50 && Math.abs(h - _fh) > 2) { _fh = h; fe.style.height = h + 'px'; } } catch (_) {} }
if ('ResizeObserver' in window) window.addEventListener('load', () => new ResizeObserver(fitFrame).observe(document.body));
function run(draw) {
  let last = null, vis = true, failed = false, nf = 0;
  document.addEventListener('visibilitychange', () => { vis = !document.hidden; });
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { vis = e[0].isIntersecting && !document.hidden; }).observe(document.body);
  const loop = now => {
    requestAnimationFrame(loop);                                   // schedule first: one bad frame must not stop the reel
    const dt = last === null ? 0 : clamp((now - last) / 1000, 0, 0.05);   // the first frame stamp can be earlier than the start
    last = now;
    if (!vis) return;
    if (_P) {
      if (_P.play) _P.t += dt;
      _P.t = ((_P.t % _P.period) + _P.period) % _P.period;          // always inside [0, period)
      _P.sync();
    }
    try { draw(_P ? _P.t : now / 1000, _P && !_P.play ? 0 : dt); }  // paused: particles stand still
    catch (e) { if (!failed) { failed = true; console.error(e); } }
    if (nf++ === 5) fitFrame();
  };
  requestAnimationFrame(loop);
}

/* ---------- 2D fields: a frame, arrows on a grid, contour lines, moving particles ---------- */
function frame2(box, xr, yr) {                     // box = [x, y, w, h] px; equal scales are up to the caller
  const X = x => box[0] + (x - xr[0]) / (xr[1] - xr[0]) * box[2];
  const Y = y => box[1] + box[3] - (y - yr[0]) / (yr[1] - yr[0]) * box[3];
  const ix = px => xr[0] + (px - box[0]) / box[2] * (xr[1] - xr[0]);
  const iy = py => yr[0] + (box[1] + box[3] - py) / box[3] * (yr[1] - yr[0]);
  return { X, Y, ix, iy, box, xr, yr, sx: box[2] / (xr[1] - xr[0]) };
}
/* arrows of field F(x, y) -> [u, v] on an nx x ny grid; scale: px per unit of |F|; cap: longest arrow in px */
function arrows(ctx, fr, F, nx, ny, scale, c, cap = 26, w = 1.4) {
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = lerp(fr.xr[0], fr.xr[1], (i + .5) / nx), y = lerp(fr.yr[0], fr.yr[1], (j + .5) / ny), q = F(x, y);
    let L = Math.hypot(q[0], q[1]) * scale; if (L < 1.5) continue;
    const k = Math.min(L, cap) / L, px = fr.X(x), py = fr.Y(y), dx = q[0] * scale * k, dy = -q[1] * scale * k;
    arrow(ctx, px - dx / 2, py - dy / 2, px + dx / 2, py + dy / 2, typeof c === 'function' ? c(x, y, q) : c, w, 6);
  }
}
/* contour lines of phi(x, y) at the given levels (marching squares on an n x n grid) */
function contours(ctx, fr, phi, levels, n, c, w = 1.2) {
  const xs = [], ys = [], V = [];
  for (let i = 0; i <= n; i++) { xs.push(lerp(fr.xr[0], fr.xr[1], i / n)); ys.push(lerp(fr.yr[0], fr.yr[1], i / n)); }
  for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= n; j++) V[i].push(phi(xs[i], ys[j])); }
  levels.forEach((lv, li) => {
    ctx.beginPath();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const a = V[i][j] - lv, b = V[i + 1][j] - lv, cc = V[i + 1][j + 1] - lv, d = V[i][j + 1] - lv, P = [];
      const e = (p, q, xa, ya, xb, yb) => { if ((p < 0) !== (q < 0)) { const s = p / (p - q); P.push([fr.X(lerp(xa, xb, s)), fr.Y(lerp(ya, yb, s))]); } };
      e(a, b, xs[i], ys[j], xs[i + 1], ys[j]); e(b, cc, xs[i + 1], ys[j], xs[i + 1], ys[j + 1]);
      e(cc, d, xs[i + 1], ys[j + 1], xs[i], ys[j + 1]); e(d, a, xs[i], ys[j + 1], xs[i], ys[j]);
      if (P.length >= 2) { ctx.moveTo(P[0][0], P[0][1]); ctx.lineTo(P[1][0], P[1][1]); }
      if (P.length === 4) { ctx.moveTo(P[2][0], P[2][1]); ctx.lineTo(P[3][0], P[3][1]); }
    }
    ctx.strokeStyle = typeof c === 'function' ? c(lv, li) : c; ctx.lineWidth = w; ctx.stroke();
  });
}
/* particles carried by F(x, y, t) -> [u, v] inside the frame; respawned at random when they leave or age.
   seed(): optional function returning [x, y] for a new particle (default: anywhere in the frame). */
function particles(n, fr, o = {}) {
  const S = { p: [], fr, o };
  const rnd = () => o.seed ? o.seed() : [lerp(fr.xr[0], fr.xr[1], Math.random()), lerp(fr.yr[0], fr.yr[1], Math.random())];
  for (let k = 0; k < n; k++) { const q = rnd(); S.p.push({ x: q[0], y: q[1], a: Math.random() * (o.life || 6) }); }
  S.step = (F, t, dt) => S.p.forEach(p => {
    const k1 = F(p.x, p.y, t), xm = p.x + 0.5 * dt * k1[0], ym = p.y + 0.5 * dt * k1[1], k2 = F(xm, ym, t + dt / 2);
    p.x += dt * k2[0]; p.y += dt * k2[1]; p.a += dt;
    const out = p.x < fr.xr[0] || p.x > fr.xr[1] || p.y < fr.yr[0] || p.y > fr.yr[1] || (o.kill && o.kill(p.x, p.y));
    if (out || p.a > (o.life || 6)) { const q = rnd(); p.x = q[0]; p.y = q[1]; p.a = 0; }
  });
  S.draw = (ctx, c = C.teal, r = 1.7) => S.p.forEach(p => {
    const fade = Math.min(1, p.a / 0.4, ((o.life || 6) - p.a) / 0.4);
    ctx.globalAlpha = clamp(fade); dot(ctx, fr.X(p.x), fr.Y(p.y), r, c); ctx.globalAlpha = 1;
  });
  return S;
}
