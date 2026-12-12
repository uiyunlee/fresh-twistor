/* Fresh — Explore: a small 3D scene for each topic, drawn in fine lines.
   Shared by Elements (subjects/elements/js/el-explore.js, mathematics) and Twistor (subjects/physics/js/tw-explore.js,
   physics), in the look of Elements' opening film: thin anti-aliased lines on the page's own ground, depth shown by
   fading, no glow and no flashes.
   FX.mount(host, scene, { bg: true }) is how the sites use it: the scene sits faintly behind a lesson's title, still and
   without words. The student turns it by dragging; a scene that moves with time plays while they hold it and for a
   moment after, then rests (never for reduced motion). It is drawn again only on a turn, a resize or a screen change.
   Without bg, the scene comes with its sliders, choices and live line, and turns gently until it is touched.
   A kind of scene, FX.def(name, kind):
     p      sliders [[key, label, min, max, step, value, unit, show]]; show(v) writes the value (default: a trimmed number)
     ch     choices [[key, label, [[value, text], …], value]]
     init(S)       once, before the first frame (S.P values, S.o options, S.mem is the kind's own)
     build(g, S)   draws one frame with the helpers of g (below); S.t is the time in seconds
     read(S)       the live line under the scene (HTML)
     anim          true if it moves with time; view: { yaw, pitch, dist, at: [x, y, z], r }
   A topic's scene: { k: kind, t: title, tip: what to try, p: { key: value | [min, max, step, value] | { label } },
     o: options for the kind }. FX.mount(host, scene, { pal, bg }) draws it into host; it returns { destroy() }.
   A kind that moves with time may give t0, the moment its still picture shows (default 1.6 s). */
(function () {
  'use strict';
  const FX = (window.FreshExplore = window.FreshExplore || {});
  const K = (FX.kinds = FX.kinds || {});
  FX.def = (name, kind) => { K[name] = kind; };
  const PI = Math.PI, TAU = PI * 2;
  const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- numbers and vectors ---------- */
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]), norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  /* turn p about the axis through o with direction u by angle th (Rodrigues) */
  const rot = (p, u, th, o) => { o = o || [0, 0, 0]; u = norm(u); const v = sub(p, o), c = Math.cos(th), s = Math.sin(th);
    return add(o, add(add(scl(v, c), scl(cross(u, v), s)), scl(u, dot(u, v) * (1 - c)))); };
  /* two unit vectors at right angles to u */
  const perp = (u) => { u = norm(u); const a = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], x = norm(cross(a, u)); return [x, cross(u, x)]; };
  FX.v = { add, sub, scl, dot, cross, len, norm, mix3, rot, perp };
  FX.m = { clamp, lerp, ease, PI, TAU };

  const trim = (s) => (s.indexOf('.') < 0 ? s : s.replace(/0+$/, '').replace(/\.$/, ''));
  /* a number for reading: trimmed, a real minus sign, never "-0" */
  FX.n = (x, dp = 2) => { if (x == null || Number.isNaN(x)) return '–'; if (!isFinite(x)) return x > 0 ? '∞' : '−∞'; let s = trim((+x).toFixed(dp)); if (/^-0$/.test(s)) s = '0'; return s.replace('-', '−'); };
  /* to k significant figures, in standard form when very large or small */
  FX.sf = (x, k = 3) => {
    if (x == null || Number.isNaN(x)) return '–'; if (!isFinite(x)) return x > 0 ? '∞' : '−∞'; if (x === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= 6 || e <= -4) { let m = x / Math.pow(10, e); if (Math.abs(+m.toFixed(k - 1)) >= 10) { m /= 10; return `${FX.n(m, k - 1)} × 10<sup>${String(e + 1).replace('-', '−')}</sup>`; } return `${FX.n(m, k - 1)} × 10<sup>${String(e).replace('-', '−')}</sup>`; }
    return FX.n(+x.toPrecision(k), Math.max(0, k - 1 - e));
  };
  FX.deg = (r) => FX.n((r * 180) / PI, 1) + '°';
  FX.rng = (seed) => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  /* special functions for the statistics scenes */
  const erf = (x) => { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  const lgamma = (z) => { const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(PI / Math.abs(Math.sin(PI * z))) - lgamma(1 - z); z -= 1; let x = c[0]; for (let i = 1; i < g + 2; i++) x += c[i] / (z + i); const t = z + g + 0.5; return 0.5 * Math.log(TAU) + (z + 0.5) * Math.log(t) - t + Math.log(x); };
  const nCr = (n, r) => { if (r < 0 || r > n) return 0; r = Math.min(r, n - r); let v = 1; for (let i = 1; i <= r; i++) v = (v * (n - r + i)) / i; return Math.round(v); };
  FX.s = { erf, Phi, lgamma, nCr, npdf: (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(TAU)) };

  /* ---------- colours: keys a–f are soft hues, g grey, h faint, ink the page's text ---------- */
  const DEF = {
    dark: { a: '#7fb2ff', b: '#62d6c4', c: '#ffc46b', d: '#b49cff', e: '#ff8f85', f: '#8fdc95', g: '#8e95a7', h: '#4a5163', ink: '#e9ecf3' },
    light: { a: '#1f62d6', b: '#0e8b7b', c: '#b86a00', d: '#6a47cf', e: '#c8412f', f: '#2c8a3a', g: '#6c7280', h: '#c3c8d2', ink: '#1d1d1f' }
  };
  const hexRGB = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return [0, 2, 4].map((k) => parseInt(h.slice(k, k + 2), 16)); };

  /* ---------- the drawing: lines, faces, dots and words, in world coordinates ---------- */
  function G(S) { this.S = S; this.L = []; this.F = []; this.D = []; this.T = []; }
  const styles = [], styleKey = new Map();
  const sty = (c, o) => { const a = o && o.a != null ? o.a : 1, w = (o && o.w) || 1, d = o && o.d ? o.d : 0, key = c + '|' + a + '|' + w + '|' + d;
    let i = styleKey.get(key); if (i == null) { i = styles.length; styles.push({ c, a, w, d }); styleKey.set(key, i); } return i; };
  const ok3 = (p) => p && isFinite(p[0]) && isFinite(p[1]) && isFinite(p[2]);
  G.prototype = {
    /* a segment from a to b in colour c; o: { a: opacity, w: width, d: dashed } */
    l(a, b, c = 'a', o) { if (ok3(a) && ok3(b)) this.L.push(a[0], a[1], a[2], b[0], b[1], b[2], sty(c, o)); return this; },
    pl(pts, c = 'a', o) { for (let i = 1; i < pts.length; i++) if (pts[i - 1] && pts[i]) this.l(pts[i - 1], pts[i], c, o); if (o && o.close && pts.length > 2) this.l(pts[pts.length - 1], pts[0], c, o); return this; },
    /* a curve t ↦ f(t) from t0 to t1 in n steps; it lifts the pen where f gives nothing or jumps more than o.jump */
    cv(f, t0, t1, n, c = 'a', o) {
      let prev = null; const jump = (o && o.jump) || Infinity;
      for (let i = 0; i <= n; i++) { const p = f(t0 + ((t1 - t0) * i) / n); if (!ok3(p)) { prev = null; continue; } if (prev && len(sub(p, prev)) < jump) this.l(prev, p, c, o); prev = p; }
      return this;
    },
    /* a surface (u, v) ↦ f(u, v) as lines of constant u and of constant v */
    surf(f, u0, u1, nu, v0, v1, nv, c = 'a', o) {
      const m = (o && o.m) || 40;
      for (let i = 0; i <= nu; i++) { const u = u0 + ((u1 - u0) * i) / nu; this.cv((v) => f(u, v), v0, v1, m, c, o); }
      for (let j = 0; j <= nv; j++) { const v = v0 + ((v1 - v0) * j) / nv; this.cv((u) => f(u, v), u0, u1, m, (o && o.c2) || c, o); }
      return this;
    },
    /* an arrow from a to b with a small cone for its head */
    ar(a, b, c = 'a', o) {
      if (!ok3(a) || !ok3(b)) return this; const d = sub(b, a), L = len(d); if (L < 1e-6) return this;
      const u = scl(d, 1 / L), h = Math.min((o && o.h) || 0.26, L * 0.4), r = h * 0.36, base = sub(b, scl(u, h)), [x, y] = perp(u), n = 6;
      this.l(a, base, c, o); let first = null, prev = null;
      for (let k = 0; k < n; k++) { const q = add(base, add(scl(x, r * Math.cos((k * TAU) / n)), scl(y, r * Math.sin((k * TAU) / n)))); this.l(q, b, c, o); if (prev) this.l(prev, q, c, o); else first = q; prev = q; }
      this.l(prev, first, c, o); return this;
    },
    /* a dot (r in pixels) and words placed at a point */
    pt(p, c = 'a', r = 3.2, o) { if (ok3(p)) this.D.push({ p, c, r, o: o || {} }); return this; },
    tx(p, s, c = 'ink', o) { if (ok3(p)) this.T.push({ p, s: String(s), c, o: o || {} }); return this; },
    /* a circle about cen, at right angles to nrm */
    ring(cen, nrm, r, c = 'a', o, n = 72, th0 = 0, th1 = TAU) { const [x, y] = perp(nrm); return this.cv((t) => add(cen, add(scl(x, r * Math.cos(t)), scl(y, r * Math.sin(t)))), th0, th1, n, c, o); },
    box(a, b, c = 'a', o) { const P = (i, j, k) => [i ? b[0] : a[0], j ? b[1] : a[1], k ? b[2] : a[2]];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { this.l(P(0, i, j), P(1, i, j), c, o); this.l(P(i, 0, j), P(i, 1, j), c, o); this.l(P(i, j, 0), P(i, j, 1), c, o); } return this; },
    /* a filled polygon, drawn faintly behind the lines */
    face(pts, c = 'a', a = 0.12) { if (pts.every(ok3)) this.F.push({ pts, c, a }); return this; },
    /* a wire sphere */
    sph(cen, r, c = 'a', o, nl = 8, nm = 12) {
      for (let i = 1; i < nl; i++) { const th = (i * PI) / nl; this.ring(add(cen, [0, r * Math.cos(th), 0]), [0, 1, 0], r * Math.sin(th), c, o, 60); }
      for (let j = 0; j < nm; j++) { const ph = (j * PI) / nm; this.ring(cen, [Math.cos(ph), 0, Math.sin(ph)], r, c, o, 60); }
      return this;
    },
    /* a frame's axes: lines through the origin (or the low edge), ticks, numbers and names */
    axes(F, o = {}) {
      const ax = [['x', 0], ['y', 1], ['z', 2]], col = o.c || 'g', al = o.a == null ? 0.7 : o.a;
      ax.forEach(([k, i]) => {
        const r = F[k]; if (!r || o['no' + k]) return;
        const at = (v) => { const q = [F.x ? clamp(0, F.x[0], F.x[1]) : 0, F.y ? clamp(0, F.y[0], F.y[1]) : 0, F.z ? clamp(0, F.z[0], F.z[1]) : 0]; q[i] = v; return F.M(q[0], q[1], q[2]); };
        this.ar(at(r[0]), at(r[1] + (r[1] - r[0]) * 0.06), col, { a: al, h: 0.16 });
        const st = o['t' + k] === undefined ? niceStep(r[1] - r[0]) : o['t' + k];
        if (st) {
          const other = i === 1 ? [1, 0, 0] : [0, 1, 0], tk = 0.07;
          for (let v = Math.ceil(r[0] / st - 1e-9) * st; v <= r[1] + 1e-9; v += st) {
            if (Math.abs(v) < st * 1e-6 && !o.zero) continue;
            const p = at(v); this.l(sub(p, scl(other, tk)), add(p, scl(other, tk)), col, { a: al });
            if (o.num !== false) this.tx(add(p, i === 1 ? [-0.12, 0, 0] : [0, -0.2, 0]), o['f' + k] ? o['f' + k](v) : FX.n(v, 3), col, { size: 11, al: i === 1 ? 'r' : 'c', mid: true });
          }
        }
        const name = (o.lab || {})[k] != null ? o.lab[k] : k; if (name) this.tx(add(at(r[1] + (r[1] - r[0]) * 0.1), [0, 0.12, 0]), name, 'ink', { size: 13, it: !(o.lab && o.lab[k] && o.lab[k].length > 2) });
      });
      return this;
    },
    /* a faint grid on the plane through F's origin: 'xy', 'xz' or 'yz' */
    grid(F, plane = 'xy', step, o = {}) {
      const [p, q] = plane.split(''), rp = F[p], rq = F[q]; if (!rp || !rq) return this;
      const s1 = step || niceStep(rp[1] - rp[0]), s2 = step || niceStep(rq[1] - rq[0]), at = (a, b) => { const v = { x: 0, y: 0, z: 0 }; v[p] = a; v[q] = b; return F.M(v.x, v.y, v.z); };
      const st = { a: o.a == null ? 0.5 : o.a };
      for (let a = Math.ceil(rp[0] / s1) * s1; a <= rp[1] + 1e-9; a += s1) this.l(at(a, rq[0]), at(a, rq[1]), 'h', st);
      for (let b = Math.ceil(rq[0] / s2) * s2; b <= rq[1] + 1e-9; b += s2) this.l(at(rp[0], b), at(rp[1], b), 'h', st);
      return this;
    }
  };
  function niceStep(span) { const raw = span / 6, e = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; }
  FX.niceStep = niceStep;
  /* a frame: data ranges x, y, z drawn w, h, d wide in the world, centred on c (data) or on the middle of each range */
  FX.frame = (o) => {
    const F = { x: o.x, y: o.y, z: o.z || null };
    const k = (r, size) => (r ? size / (r[1] - r[0]) : 1), sx = k(o.x, o.w || 6), sy = k(o.y, o.h || 4), sz = o.z ? k(o.z, o.d || 3) : sx;
    const mid = (r) => (r ? (r[0] + r[1]) / 2 : 0), c = o.c || [mid(o.x), mid(o.y), mid(o.z)], at = o.at || [0, 0, 0];
    F.sx = sx; F.sy = sy; F.sz = sz;
    F.M = (x, y, z = 0) => [at[0] + (x - c[0]) * sx, at[1] + (y - c[1]) * sy, at[2] + (z - (o.z ? c[2] : 0)) * sz];
    return F;
  };

  /* ---------- the stylesheet (each site sets the --fx- colours) ---------- */
  const CSS = `.fe{margin:0}.fe-h{margin:0 0 6px;font-size:clamp(19px,2.2vw,24px);font-weight:650;letter-spacing:-.01em}
.fe-what{margin:0 0 14px;opacity:.78;max-width:46em;line-height:1.5}
.fe-stage{position:relative;border-radius:18px;overflow:hidden;background:var(--fx-stage,transparent);border:1px solid var(--fx-line,rgba(128,128,128,.25));aspect-ratio:16/10;max-height:72vh}
.fe-cv{display:block;width:100%;height:100%;cursor:grab;outline:none;touch-action:none}.fe-cv:active{cursor:grabbing}
.fe-cv:focus-visible{box-shadow:inset 0 0 0 2px var(--fx-acc,#6aa8ff)}
.fe-tools{position:absolute;right:10px;top:10px;display:flex;gap:6px}
.fe-tools button{font:inherit;font-size:13px;line-height:1;padding:8px 13px;border-radius:999px;border:1px solid var(--fx-line,rgba(128,128,128,.3));background:var(--fx-btn,rgba(128,128,128,.14));color:inherit;cursor:pointer}
.fe-hint{position:absolute;left:14px;bottom:10px;margin:0;font-size:12px;opacity:.55;pointer-events:none}
.fe-tip{margin:14px 0 10px;line-height:1.5}.fe-tip b{font-weight:650}
.fe-ctl{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px 22px;margin:0}
.fe-s{display:grid;grid-template-columns:minmax(4.5em,auto) 1fr minmax(4.2em,auto);align-items:center;gap:10px;font-size:14px}
.fe-s input{width:100%;accent-color:var(--fx-acc,#6aa8ff);margin:0}.fe-s output{font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.fe-c{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:14px}.fe-c>span{margin-right:4px}
.fe-c button{font:inherit;font-size:13px;padding:6px 12px;border-radius:999px;border:1px solid var(--fx-line,rgba(128,128,128,.3));background:none;color:inherit;cursor:pointer}
.fe-c button[aria-pressed="true"]{background:var(--fx-on,#e9ecf3);color:var(--fx-on-ink,#111);border-color:transparent}
.fe-read{margin:14px 0 0;padding:12px 14px;border-radius:14px;background:var(--fx-read,rgba(128,128,128,.1));font-variant-numeric:tabular-nums;line-height:1.6;min-height:1.6em}
.fe-read i{font-family:'Times New Roman',serif;font-size:1.08em}
@media (max-width:640px){.fe-stage{aspect-ratio:1/1.02;border-radius:14px}.fe-hint{display:none}.fe-ctl{grid-template-columns:1fr}}
.fe-bgv{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}.fe-bgv:active{cursor:grabbing}`;
  const addCss = () => { if (document.getElementById('fe-css')) return; const s = document.createElement('style'); s.id = 'fe-css'; s.textContent = CSS; document.head.appendChild(s); };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- a scene on the page ---------- */
  FX.mount = function (host, scene, opts = {}) {
    const kind = K[scene.k], bg = !!opts.bg;
    if (!kind) { if (!bg) host.innerHTML = '<p class="fe-what">This scene is still being made.</p>'; return { destroy() {} }; }
    addCss();
    /* the sliders and choices, with the topic's own ranges and values */
    const kp = typeof kind.p === 'function' ? kind.p(scene) : kind.p || [], kc = typeof kind.ch === 'function' ? kind.ch(scene) : kind.ch || [];
    const ps = kp.map((d) => {
      const [key, label, min, max, step, value, unit, show] = d, ov = (scene.p || {})[key];
      const s = { key, label, min, max, step, value, unit: unit || '', show };
      if (Array.isArray(ov)) Object.assign(s, { min: ov[0], max: ov[1], step: ov[2], value: ov[3] });
      else if (typeof ov === 'number') s.value = ov; else if (ov && typeof ov === 'object') Object.assign(s, ov);
      return s;
    }).filter((s) => !s.hide);
    const cs = kc.map(([key, label, opts_, value]) => { const ov = (scene.p || {})[key]; return { key, label, opts: (ov && ov.opts) || opts_, value: ov && ov.value != null ? ov.value : typeof ov === 'string' ? ov : value, hide: ov && ov.hide }; });
    const S = { P: {}, o: Object.assign({}, kind.o || {}, scene.o || {}), mem: {}, t: 0, kind, scene };
    const defaults = () => { ps.forEach((s) => (S.P[s.key] = s.value)); cs.forEach((c) => (S.P[c.key] = c.value)); };
    defaults();
    const view0 = Object.assign({ yaw: 0.55, pitch: 0.32, at: [0, 0, 0], r: 4, fov: 0.62 }, typeof kind.view === 'function' ? kind.view(scene) : kind.view || {}, scene.view || {});
    if (!view0.dist) view0.dist = (1.18 * view0.r) / Math.tan(view0.fov / 2);
    /* opts.cam, if given, keeps the student's turn (and the moment shown) when the scene is drawn again later */
    const z0 = bg ? 1.15 : 1, cam = opts.cam || {}; if (cam.yaw == null) Object.assign(cam, { yaw: view0.yaw, pitch: view0.pitch, zoom: z0 });
    const show = (s, v) => (s.show ? s.show(v) : FX.n(v, Math.max(0, -Math.floor(Math.log10(s.step) + 1e-9)))) + (s.unit ? (s.unit[0] === '°' || s.unit[0] === '%' ? '' : ' ') + s.unit : '');
    host.innerHTML = bg ? '<canvas class="fe-bgv" aria-hidden="true"></canvas>' : `<figure class="fe">
      ${scene.t ? `<h3 class="fe-h">${esc(scene.t)}</h3>` : ''}${scene.what ? `<p class="fe-what">${scene.what}</p>` : ''}
      <div class="fe-stage"><canvas class="fe-cv" tabindex="0" role="img" aria-label="${esc((scene.t || 'Scene') + '. Drag to turn it; the controls below change it.')}"></canvas>
        <div class="fe-tools"><button type="button" class="fe-play" aria-pressed="false">Pause</button><button type="button" class="fe-reset">Reset</button></div>
        <p class="fe-hint">Drag to turn · pinch or Ctrl + scroll to zoom</p></div>
      ${scene.tip ? `<p class="fe-tip"><b>Try this:</b> ${scene.tip}</p>` : ''}
      <div class="fe-ctl">${cs.filter((c) => !c.hide).map((c) => `<div class="fe-c" role="group" aria-label="${esc(c.label)}"><span>${esc(c.label)}</span>${c.opts.map(([v, txt]) => `<button type="button" data-ck="${esc(c.key)}" data-cv="${esc(v)}" aria-pressed="${v === S.P[c.key]}">${txt}</button>`).join('')}</div>`).join('')}
        ${ps.map((s) => `<label class="fe-s"><span>${s.label}</span><input type="range" data-k="${esc(s.key)}" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.value}"><output>${show(s, s.value)}</output></label>`).join('')}</div>
      <p class="fe-read" aria-live="polite"></p></figure>`;
    const cv = host.querySelector(bg ? '.fe-bgv' : '.fe-cv'), ctx = cv.getContext('2d'), stage = bg ? host : host.querySelector('.fe-stage'), readEl = host.querySelector('.fe-read'), playB = host.querySelector('.fe-play');
    let dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 700 ? 1.6 : 2), W = 1, H = 1, alive = true, raf = 0, last = 0, visible = true, geo = null, dirty = true, spin = !bg && !REDUCED && !scene.still, slowT = 0, sway = 0;
    S.playing = !bg && !REDUCED;
    /* behind a title the scene rests at one moment, and moves only while the student holds it (and a moment after) */
    if (bg && kind.anim) S.t = cam.t != null ? cam.t : kind.t0 != null ? kind.t0 : 1.6;
    let sleepT = 0;
    const wake = () => { if (!bg || REDUCED || !kind.anim) return; clearTimeout(sleepT); if (!S.playing) { S.playing = true; last = 0; } sleepT = setTimeout(() => { S.playing = false; }, 2600); };
    const pal = () => { const light = document.documentElement.dataset.theme === 'light', P = Object.assign({}, DEF[light ? 'light' : 'dark'], ((opts.pal || {})[light ? 'light' : 'dark']) || {}); const out = {}; for (const k in P) out[k] = hexRGB(P[k]); return out; };
    let COL = pal(), BG = [0, 0, 0];
    const bgOf = () => { let el = stage; while (el && el !== document.documentElement) { const c = getComputedStyle(el).backgroundColor, m = c && c.match(/rgba?\(([^)]+)\)/); if (m) { const v = m[1].split(',').map(parseFloat); if (v.length < 4 || v[3] > 0.5) return v.slice(0, 3); } el = el.parentElement; } return document.documentElement.dataset.theme === 'light' ? [255, 255, 255] : [0, 0, 0]; };
    const rgb = (c) => COL[c] || (c && c[0] === '#' ? hexRGB(c) : COL.a);
    if (kind.init) kind.init(S);
    const setRead = () => { if (!readEl) return; if (dirty || !geo) build(); if (kind.read) { const h = kind.read(S); if (h !== readEl._h) { readEl._h = h; readEl.innerHTML = h; } } else readEl.hidden = true; };
    const build = () => { const g = new G(S); kind.build(g, S); geo = g; dirty = false; };
    function resize() { const w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr)); if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; } }

    /* ---------- one frame ---------- */
    function draw() {
      if (!geo || dirty) build();
      resize(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const back = [cp * sy, sp, cp * cy], right = [cy, 0, -sy], up = cross(back, right), at = view0.at, dist = view0.dist / cam.zoom, R = view0.r;
      /* behind a title the scene stands a little right of the middle and a little high, clear of the words and the steps */
      const f = (0.5 * Math.min(W, H * 1.25)) / Math.tan(view0.fov / 2), ox = W * (bg ? 0.58 : 0.5), oy = H * (bg ? 0.44 : 0.5) + (view0.lift || 0) * H;
      const near = 0.25;
      const pr = (p) => { const d = sub(p, at); return [dot(d, right), dot(d, up), dist - dot(d, back)]; };
      const scr = (v) => [ox + (f * v[0]) / v[2], oy - (f * v[1]) / v[2]];
      const fade = (z) => clamp(1.22 - (0.42 * (z - dist)) / R, 0.28, 1);
      /* faces, far first */
      const faces = geo.F.map((F) => { const vs = F.pts.map(pr); return { F, vs, z: vs.reduce((s, v) => s + v[2], 0) / vs.length }; }).filter((x) => x.vs.every((v) => v[2] > near)).sort((a, b) => b.z - a.z);
      faces.forEach(({ F, vs, z }) => { const c = rgb(F.c); ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(F.a * fade(z)).toFixed(3)})`; ctx.beginPath(); vs.forEach((v, i) => { const s = scr(v); if (i) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); }); ctx.closePath(); ctx.fill(); });
      /* lines, gathered by style and depth so that each group is one stroke */
      const B = new Map(), L = geo.L;
      for (let i = 0; i < L.length; i += 7) {
        let a = pr([L[i], L[i + 1], L[i + 2]]), b = pr([L[i + 3], L[i + 4], L[i + 5]]);
        if (a[2] < near && b[2] < near) continue;
        if (a[2] < near) { const t = (near - a[2]) / (b[2] - a[2]); a = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), near]; }
        else if (b[2] < near) { const t = (near - b[2]) / (a[2] - b[2]); b = [lerp(b[0], a[0], t), lerp(b[1], a[1], t), near]; }
        const lv = Math.round(fade((a[2] + b[2]) / 2) * 6), key = L[i + 6] * 8 + lv;
        let path = B.get(key); if (!path) { path = new Path2D(); B.set(key, path); }
        const sa = scr(a), sb = scr(b); path.moveTo(sa[0], sa[1]); path.lineTo(sb[0], sb[1]);
      }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      B.forEach((path, key) => { const st = styles[(key / 8) | 0], lv = key % 8, c = rgb(st.c); ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${Math.min(1, (st.a * lv) / 6).toFixed(3)})`; ctx.lineWidth = 1.15 * st.w * dpr; ctx.setLineDash(st.d ? [4 * dpr, 4 * dpr] : []); ctx.stroke(path); });
      ctx.setLineDash([]);
      /* dots */
      geo.D.forEach((D) => { const v = pr(D.p); if (v[2] < near) return; const s = scr(v), c = rgb(D.c), k = fade(v[2]); ctx.beginPath(); ctx.arc(s[0], s[1], D.r * dpr * clamp(dist / v[2], 0.7, 1.4), 0, TAU); if (D.o.ring) { ctx.lineWidth = 1.4 * dpr; ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${k})`; ctx.stroke(); } else { ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(D.o.a == null ? 1 : D.o.a) * k})`; ctx.fill(); } });
      /* words, with a thin edge of the ground behind them so lines never run through them (none behind a title) */
      if (bg) return;
      const fam = getComputedStyle(host).fontFamily || 'system-ui, sans-serif';
      ctx.lineJoin = 'round';
      geo.T.forEach((T) => {
        const v = pr(T.p); if (v[2] < near) return; const s = scr(v), c = rgb(T.c), size = (T.o.size || 13) * dpr;
        ctx.font = `${T.o.it ? 'italic ' : ''}${T.o.bold ? 600 : 500} ${size}px ${T.o.it ? "'Times New Roman', serif" : fam}`;
        ctx.textAlign = T.o.al === 'l' ? 'left' : T.o.al === 'r' ? 'right' : 'center'; ctx.textBaseline = T.o.mid === false ? 'alphabetic' : 'middle';
        const x = s[0] + (T.o.dx || 0) * dpr, y = s[1] + (T.o.dy || 0) * dpr;
        ctx.lineWidth = 3.2 * dpr; ctx.strokeStyle = `rgba(${BG[0]},${BG[1]},${BG[2]},0.85)`; ctx.strokeText(T.s, x, y);
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(T.o.a == null ? 1 : T.o.a) * clamp(fade(v[2]) + 0.25, 0, 1)})`; ctx.fillText(T.s, x, y);
      });
    }

    /* ---------- running: only while playing, on screen and with the page visible ---------- */
    function tick(now) {
      raf = 0; if (!alive) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      /* until the student turns it, the scene sways a little either side of its best view, so its depth shows */
      if (S.playing) { if (kind.anim) { S.t += dt * (S.speed || 1); dirty = true; if (bg) cam.t = S.t; } if (spin) { sway += dt; cam.yaw = view0.yaw + 0.16 * Math.sin(sway * 0.42); cam.pitch = view0.pitch + 0.04 * Math.sin(sway * 0.29); } }
      const t0 = performance.now(); draw(); const ms = performance.now() - t0;
      if (ms > 24 && dpr > 1) { slowT += ms; if (slowT > 400) { dpr = Math.max(1, dpr * 0.8); slowT = 0; } }
      if (kind.anim && S.playing) throttleRead();
      if (S.playing && (kind.anim || spin) && visible && !document.hidden) raf = requestAnimationFrame(tick); else last = 0;
    }
    let readT = 0; const throttleRead = () => { const n = performance.now(); if (n - readT > 160) { readT = n; setRead(); } };
    const kick = () => { if (!raf && alive) raf = requestAnimationFrame(tick); };
    const setPlay = (on) => { S.playing = on; if (playB) { playB.textContent = on ? 'Pause' : 'Play'; playB.setAttribute('aria-pressed', String(!on)); } if (on) { last = 0; kick(); } };
    if (!bg) setPlay(S.playing);
    if (playB && !kind.anim && !spin) playB.hidden = true;

    /* ---------- the controls ---------- */
    const onInput = (e) => {
      const r = e.target.closest('input[data-k]'); if (!r) return;
      const s = ps.find((x) => x.key === r.dataset.k); S.P[s.key] = +r.value; r.nextElementSibling.textContent = show(s, S.P[s.key]);
      if (kind.onP && kind.onP(S, s.key)) sync(); dirty = true; setRead(); kick();
    };
    const onClick = (e) => {
      const b = e.target.closest('button[data-ck]');
      if (b) { const c = cs.find((x) => x.key === b.dataset.ck), raw = b.dataset.cv, v = typeof c.value === 'number' ? +raw : raw; S.P[c.key] = v; if (kind.onP) kind.onP(S, c.key); sync(); dirty = true; setRead(); kick(); return; }
      if (e.target.closest('.fe-play')) { setPlay(!S.playing); return; }
      if (e.target.closest('.fe-reset')) {
        defaults(); S.t = 0; S.mem = {}; if (kind.init) kind.init(S); cam.yaw = view0.yaw; cam.pitch = view0.pitch; cam.zoom = 1; sway = 0;
        sync();
        dirty = true; setRead(); kick();
      }
    };
    /* put every control back in step with S.P (a choice can move sliders) */
    function sync() {
      host.querySelectorAll('input[data-k]').forEach((r) => { const s = ps.find((x) => x.key === r.dataset.k); if (+r.value !== S.P[s.key]) r.value = S.P[s.key]; r.nextElementSibling.textContent = show(s, S.P[s.key]); });
      host.querySelectorAll('button[data-ck]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cv === String(S.P[x.dataset.ck]))));
      /* a kind may show only the sliders that matter for its current choice */
      if (kind.vis) { const on = kind.vis(S); host.querySelectorAll('input[data-k]').forEach((r) => { r.closest('.fe-s').hidden = !on.includes(r.dataset.k); }); }
    }
    host.addEventListener('input', onInput); host.addEventListener('click', onClick);
    /* turning and zooming */
    const ptrs = new Map(); let pinch0 = 0, zoom0 = 1;
    const down = (e) => { if (bg && e.button > 0) return; cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); wake(); kick(); if (ptrs.size === 2 && !bg) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = cam.zoom; } };
    const move = (e) => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      if (ptrs.size === 1) { cam.yaw -= (e.clientX - p[0]) * 0.0085; cam.pitch = clamp(cam.pitch + (e.clientY - p[1]) * 0.0085, -1.45, 1.45); spin = false; }
      ptrs.set(e.pointerId, [e.clientX, e.clientY]); wake();
      if (ptrs.size === 2 && pinch0) { const [a, b] = [...ptrs.values()]; cam.zoom = clamp((zoom0 * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch0, 0.45, 3.2); }
      kick();
    };
    const up_ = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; };
    const wheel = (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(-e.deltaY * 0.0022), 0.45, 3.2); kick(); };
    const key = (e) => {
      const k = e.key; let used = true;
      if (k === 'ArrowLeft') cam.yaw += 0.12; else if (k === 'ArrowRight') cam.yaw -= 0.12; else if (k === 'ArrowUp') cam.pitch = clamp(cam.pitch + 0.1, -1.45, 1.45); else if (k === 'ArrowDown') cam.pitch = clamp(cam.pitch - 0.1, -1.45, 1.45);
      else if (k === '+' || k === '=') cam.zoom = clamp(cam.zoom * 1.12, 0.45, 3.2); else if (k === '-') cam.zoom = clamp(cam.zoom / 1.12, 0.45, 3.2); else if (k === ' ') setPlay(!S.playing); else used = false;
      if (used) { e.preventDefault(); spin = false; kick(); }
    };
    const dbl = () => { cam.yaw = view0.yaw; cam.pitch = view0.pitch; cam.zoom = z0; kick(); };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up_); cv.addEventListener('pointercancel', up_);
    if (!bg) { cv.addEventListener('wheel', wheel, { passive: false }); cv.addEventListener('keydown', key); }
    cv.addEventListener('dblclick', dbl);
    /* the screen colours, the size, and whether it can be seen */
    const onTheme = () => { COL = pal(); BG = bgOf(); kick(); };
    document.addEventListener('el-theme', onTheme); window.addEventListener('wl-theme', onTheme);
    const ro = window.ResizeObserver ? new ResizeObserver(() => kick()) : null; if (ro) ro.observe(stage);
    const io = window.IntersectionObserver ? new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); }) : null; if (io) io.observe(stage);
    const onVis = () => { if (!document.hidden) kick(); }; document.addEventListener('visibilitychange', onVis);
    BG = bgOf(); sync(); setRead(); kick();
    return {
      S,
      redraw: kick,
      destroy() {
        alive = false; if (raf) cancelAnimationFrame(raf); raf = 0; clearTimeout(sleepT);
        host.removeEventListener('input', onInput); host.removeEventListener('click', onClick);
        document.removeEventListener('el-theme', onTheme); window.removeEventListener('wl-theme', onTheme); document.removeEventListener('visibilitychange', onVis);
        if (ro) ro.disconnect(); if (io) io.disconnect();
      },
      /* for checks: draw one frame at time t with every change applied */
      frame(t) { if (t != null) { S.t = t; dirty = true; } draw(); }
    };
  };
})();
