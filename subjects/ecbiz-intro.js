/* EcBiz — the opening film for Economics and Business. Load it in <head> (not deferred) with data-subject="economics"
   or data-subject="business". It covers the page at once, so the site never flashes before it, plays once per visit
   (sessionStorage), and does not play for people who ask for reduced motion. ?intro plays it again; Skip, Escape or
   Enter leave it at any time.
   A title card; then six people whose ideas run through the course, each as an engraved oval plate (an emblem of the
   idea, not a likeness), their name, dates and work, a diagram that draws itself, and one line; then a gallery of all six
   and "Enter". Economics is ivory paper, navy ink and gold, with a banknote's guilloché rosette; Business is green
   leather, ivory and brass. Canvas 2D: the paper, the border and the rosette are drawn once per size, the rest each frame.
   The figures in the diagrams are the authors' own (Smith's pins, Ricardo's England and Portugal, Taylor's pig iron);
   the multiplier and MV = PY are worked examples, not data. ?introT=12.5 (or window.__introT) holds one moment. */
(function () {
  'use strict';
  const S = document.currentScript, SUBJECT = (S && S.dataset.subject) === 'business' ? 'business' : 'economics';
  const KEY = 'ecbiz.intro.' + SUBJECT;
  const q = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new Map(); } })();
  const FORCE = q.has('intro') || q.has('introT');
  const HOLD = q.has('introT') ? parseFloat(q.get('introT')) || 0 : null;
  const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let seen = false; try { seen = !!sessionStorage.getItem(KEY); } catch (e) {}
  if (!FORCE && (seen || REDUCED)) return;
  const root = document.documentElement;
  root.classList.add('ecbiz-intro', 'ecbiz-intro-' + SUBJECT);

  const TAU = Math.PI * 2, SERIF = '"Source Serif 4", Georgia, "Times New Roman", serif', SANS = 'Jost, "Helvetica Neue", Arial, sans-serif';
  const seg = (t, a, b) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

  const THEMES = {
    economics: {
      dark: false, title: 'Economics', course: 'Cambridge IGCSE Economics 0455',
      sub: 'How people, firms and governments choose, when there is never enough of everything',
      paper: '#f0e8d5', edge: '#d9cba9', ink: '#1c2a48', soft: 'rgba(28,42,72,0.64)', faint: 'rgba(28,42,72,0.16)',
      gold: '#a07d34', goldHi: '#dcc184', goldLo: '#6f5320', field: '#e8dec6', engrave: '#1c2a48', accent: '#8e2f2a', enter: 'Enter Economics'
    },
    business: {
      dark: true, title: 'Business', course: 'Cambridge IGCSE Business Studies 0450',
      sub: 'How organisations are led, people are motivated and customers are won',
      paper: '#13281f', edge: '#081510', ink: '#efe6cf', soft: 'rgba(239,230,207,0.68)', faint: 'rgba(239,230,207,0.15)',
      gold: '#c6a259', goldHi: '#ecd59c', goldLo: '#7c6230', field: '#1a3529', engrave: '#e9d7a6', accent: '#c0634a', enter: 'Enter Business'
    }
  };
  const T = THEMES[SUBJECT];

  /* ---------- drawing helpers ---------- */
  function wrap(c, text, maxW) {
    const words = text.split(' '), lines = []; let line = '';
    for (const w of words) { const tryL = line ? line + ' ' + w : w; if (c.measureText(tryL).width > maxW && line) { lines.push(line); line = w; } else line = tryL; }
    if (line) lines.push(line); return lines;
  }
  function text(c, str, x, y, o) {
    o = o || {};
    c.save(); c.globalAlpha *= o.a == null ? 1 : o.a;
    c.font = (o.it ? 'italic ' : '') + (o.w || 400) + ' ' + Math.round(o.px || 16) + 'px ' + (o.f || SERIF);
    c.fillStyle = o.col || T.ink; c.textAlign = o.al || 'left'; c.textBaseline = o.bl || 'alphabetic';
    let h = 0;
    if (o.max) { const ls = wrap(c, str, o.max), lh = (o.px || 16) * (o.lh || 1.35); ls.forEach((l, i) => c.fillText(l, x, y + i * lh)); h = ls.length * lh; }
    else { c.fillText(str, x, y); h = (o.px || 16) * (o.lh || 1.35); }
    c.restore(); return h;
  }
  function goldGrad(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, T.goldHi); g.addColorStop(0.35, T.gold); g.addColorStop(0.55, T.goldLo); g.addColorStop(0.8, T.goldHi); g.addColorStop(1, T.gold); return g;
  }
  function hatch(c, path, ang, gap, col, lw, ext) {
    c.save(); path(); c.clip(); c.strokeStyle = col; c.lineWidth = lw || 0.8; c.beginPath();
    const e = ext || 400, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let d = -e; d <= e; d += gap) { c.moveTo(-e * ca - d * sa, -e * sa + d * ca); c.lineTo(e * ca - d * sa, e * sa + d * ca); }
    c.stroke(); c.restore();
  }
  function arrow(c, x0, y0, x1, y1, col, lw, head) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = head || 8;
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw || 1.4;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - h * Math.cos(a - 0.38), y1 - h * Math.sin(a - 0.38)); c.lineTo(x1 - h * Math.cos(a + 0.38), y1 - h * Math.sin(a + 0.38)); c.closePath(); c.fill();
  }
  function corner(c, x, y, sx, sy, s, col) {
    c.save(); c.translate(x, y); c.scale(sx, sy); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1;
    c.beginPath(); c.moveTo(s * 0.3, s * 1.9); c.bezierCurveTo(s * 0.3, s * 0.7, s * 0.7, s * 0.3, s * 1.9, s * 0.3); c.stroke();
    c.beginPath(); c.moveTo(s * 0.55, s * 2.6); c.bezierCurveTo(s * 0.6, s * 1.4, s * 1.4, s * 0.6, s * 2.6, s * 0.55); c.stroke();
    c.beginPath(); c.arc(s * 0.62, s * 0.62, s * 0.2, 0, TAU); c.stroke();
    c.beginPath(); c.arc(s * 0.62, s * 0.62, s * 0.06, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(s * 1.9, s * 0.3); c.quadraticCurveTo(s * 2.3, s * 0.05, s * 2.2, s * 0.42); c.stroke();
    c.beginPath(); c.moveTo(s * 0.3, s * 1.9); c.quadraticCurveTo(s * 0.05, s * 2.3, s * 0.42, s * 2.2); c.stroke();
    c.restore();
  }

  /* ---------- emblems: what each person's idea looks like, engraved (not their likeness) ---------- */
  const E = {
    pin(c, s, col) {
      for (const [ang, k] of [[-0.75, 1], [-0.45, 0.85], [-1.05, 0.85]]) {
        c.save(); c.rotate(ang + Math.PI / 2 - 0.0); c.scale(k, k);
        c.strokeStyle = col; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -0.82 * s); c.lineTo(0, 0.7 * s); c.stroke();
        c.beginPath(); c.moveTo(0, 0.7 * s); c.lineTo(0, 0.82 * s); c.lineWidth = 0.8; c.stroke();
        const head = () => { c.beginPath(); c.arc(0, -0.82 * s, 0.09 * s, 0, TAU); };
        head(); c.lineWidth = 1.2; c.stroke(); hatch(c, head, 0.8, 2.2, col, 0.7, s);
        c.restore();
      }
    },
    ship(c, s, col) {
      c.strokeStyle = col; c.lineWidth = 1.4;
      const hull = () => { c.beginPath(); c.moveTo(-0.78 * s, 0.18 * s); c.lineTo(0.8 * s, 0.18 * s); c.quadraticCurveTo(0.62 * s, 0.46 * s, 0.4 * s, 0.48 * s); c.lineTo(-0.5 * s, 0.48 * s); c.quadraticCurveTo(-0.7 * s, 0.4 * s, -0.78 * s, 0.18 * s); c.closePath(); };
      hull(); c.stroke(); hatch(c, hull, 0.15, 2.6, col, 0.7, s);
      for (const [x, top] of [[-0.2, -0.72], [0.28, -0.6]]) { c.beginPath(); c.moveTo(x * s, 0.18 * s); c.lineTo(x * s, top * s); c.stroke(); }
      const sail = (x, y0, y1, w) => () => { c.beginPath(); c.moveTo(x * s - w * s, y0 * s); c.lineTo(x * s + w * s, y0 * s); c.lineTo(x * s + w * 1.15 * s, y1 * s); c.lineTo(x * s - w * 1.15 * s, y1 * s); c.closePath(); };
      for (const p of [sail(-0.2, -0.66, -0.36, 0.22), sail(-0.2, -0.3, 0.06, 0.27), sail(0.28, -0.55, -0.28, 0.18), sail(0.28, -0.22, 0.08, 0.22)]) { p(); c.stroke(); hatch(c, p, 1.4, 3.2, col, 0.6, s); }
      c.lineWidth = 1; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = -0.85; x <= 0.85; x += 0.02) { const y = 0.6 + k * 0.1 + 0.025 * Math.sin(x * 18 + k); x === -0.85 ? c.moveTo(x * s, y * s) : c.lineTo(x * s, y * s); } c.stroke(); }
    },
    scissors(c, s, col) {
      c.strokeStyle = col; c.lineWidth = 1.4;
      for (const sg of [1, -1]) {
        c.save(); c.rotate(sg * 0.3);
        const blade = () => { c.beginPath(); c.moveTo(-0.05 * s, 0.1 * s); c.lineTo(0.04 * s, -0.86 * s); c.lineTo(0.11 * s, 0.1 * s); c.closePath(); };
        blade(); c.stroke(); hatch(c, blade, 1.2, 2.4, col, 0.6, s);
        c.beginPath(); c.ellipse(0.02 * s, 0.48 * s, 0.17 * s, 0.24 * s, 0, 0, TAU); c.lineWidth = 2.2; c.stroke(); c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(0.03 * s, 0.1 * s); c.lineTo(0.02 * s, 0.24 * s); c.stroke();
        c.restore();
      }
      c.beginPath(); c.arc(0, 0.1 * s, 0.045 * s, 0, TAU); c.fillStyle = col; c.fill();
    },
    ripples(c, s, col) {
      c.strokeStyle = col;
      for (let k = 1; k <= 6; k++) { c.lineWidth = 1.6 - k * 0.18; c.beginPath(); c.ellipse(0, 0.3 * s, 0.13 * s * k, 0.045 * s * k, 0, 0, TAU); c.stroke(); }
      const drop = () => { c.beginPath(); c.moveTo(0, -0.62 * s); c.bezierCurveTo(0.16 * s, -0.36 * s, 0.17 * s, -0.18 * s, 0, -0.14 * s); c.bezierCurveTo(-0.17 * s, -0.18 * s, -0.16 * s, -0.36 * s, 0, -0.62 * s); };
      drop(); c.lineWidth = 1.4; c.stroke(); hatch(c, drop, 0.9, 2.2, col, 0.6, s);
    },
    network(c, s, col) {
      const P = [[0, 0], [0.5, -0.3], [-0.45, -0.38], [0.15, 0.55], [-0.55, 0.3], [0.62, 0.28], [0.02, -0.7], [-0.25, 0.12], [0.3, -0.02]];
      c.strokeStyle = col; c.lineWidth = 0.9;
      const L = [[0, 7], [0, 8], [0, 6], [1, 8], [1, 6], [2, 6], [2, 7], [3, 7], [3, 5], [4, 7], [5, 8], [4, 2], [3, 8]];
      c.beginPath(); for (const [a, b] of L) { c.moveTo(P[a][0] * s, P[a][1] * s); c.lineTo(P[b][0] * s, P[b][1] * s); } c.stroke();
      P.forEach(([x, y], i) => { c.beginPath(); c.arc(x * s, y * s, (i ? 0.055 : 0.09) * s, 0, TAU); c.fillStyle = i ? (T.dark ? T.field : T.field) : col; c.fill(); c.lineWidth = 1.3; c.stroke(); });
    },
    coin(c, s, col) {
      c.strokeStyle = col; c.lineWidth = 1.5;
      c.beginPath(); c.arc(0, 0, 0.66 * s, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 0.54 * s, 0, TAU); c.lineWidth = 0.9; c.stroke();
      c.beginPath(); for (let k = 0; k < 90; k++) { const a = k / 90 * TAU; c.moveTo(Math.cos(a) * 0.58 * s, Math.sin(a) * 0.58 * s); c.lineTo(Math.cos(a) * 0.65 * s, Math.sin(a) * 0.65 * s); } c.lineWidth = 0.7; c.stroke();
      text(c, 'MV = PY', 0, 0.08 * s, { px: 0.24 * s, it: true, al: 'center', col, w: 400 });
      c.beginPath(); c.moveTo(-0.34 * s, 0.2 * s); c.lineTo(0.34 * s, 0.2 * s); c.lineWidth = 0.7; c.stroke();
    },
    stopwatch(c, s, col, t) {
      c.strokeStyle = col; c.lineWidth = 1.6;
      c.beginPath(); c.arc(0, 0.08 * s, 0.6 * s, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0.08 * s, 0.53 * s, 0, TAU); c.lineWidth = 0.8; c.stroke();
      c.strokeRect(-0.07 * s, -0.68 * s, 0.14 * s, 0.14 * s); c.beginPath(); c.arc(0, -0.74 * s, 0.07 * s, 0, TAU); c.stroke();
      c.beginPath(); for (let k = 0; k < 60; k++) { const a = k / 60 * TAU, r0 = k % 5 ? 0.47 : 0.42; c.moveTo(Math.sin(a) * r0 * s, 0.08 * s - Math.cos(a) * r0 * s); c.lineTo(Math.sin(a) * 0.52 * s, 0.08 * s - Math.cos(a) * 0.52 * s); } c.stroke();
      const a = (t || 0) * 1.3; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0.08 * s); c.lineTo(Math.sin(a) * 0.4 * s, 0.08 * s - Math.cos(a) * 0.4 * s); c.stroke();
      c.beginPath(); c.arc(0, 0.08 * s, 0.035 * s, 0, TAU); c.fillStyle = col; c.fill();
    },
    quill(c, s, col) {
      c.strokeStyle = col; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(-0.5 * s, 0.62 * s); c.quadraticCurveTo(0.05 * s, 0.0, 0.55 * s, -0.7 * s); c.stroke();
      c.lineWidth = 0.7; c.beginPath();
      for (let u = 0.25; u < 1; u += 0.03) {
        const x = (1 - u) * (1 - u) * -0.5 + 2 * u * (1 - u) * 0.05 + u * u * 0.55, y = (1 - u) * (1 - u) * 0.62 + u * u * -0.7;
        const w = 0.22 * Math.sin(Math.PI * Math.min(1, (u - 0.25) / 0.75));
        c.moveTo(x * s, y * s); c.lineTo((x - w * 0.9) * s, (y - w * 0.35) * s); c.moveTo(x * s, y * s); c.lineTo((x + w * 0.4) * s, (y + w * 0.75) * s);
      }
      c.stroke();
      const well = () => { c.beginPath(); c.rect(-0.72 * s, 0.5 * s, 0.4 * s, 0.24 * s); };
      well(); c.lineWidth = 1.3; c.stroke(); hatch(c, well, 0.3, 2.4, col, 0.6, s);
    },
    ladder(c, s, col) {
      c.strokeStyle = col; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-0.34 * s, 0.75 * s); c.lineTo(-0.2 * s, -0.75 * s); c.moveTo(0.34 * s, 0.75 * s); c.lineTo(0.2 * s, -0.75 * s); c.stroke();
      c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k < 6; k++) { const y = 0.6 - k * 0.25, x = 0.32 - k * 0.022; c.moveTo(-x * s, y * s); c.lineTo(x * s, y * s); } c.stroke();
      c.beginPath(); c.arc(0, -0.84 * s, 0.07 * s, 0, TAU); c.fillStyle = col; c.fill();
    },
    scales(c, s, col) {
      c.strokeStyle = col; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, -0.62 * s); c.lineTo(0, 0.6 * s); c.moveTo(-0.3 * s, 0.68 * s); c.lineTo(0.3 * s, 0.68 * s); c.moveTo(-0.62 * s, -0.46 * s); c.lineTo(0.62 * s, -0.46 * s); c.stroke();
      for (const sx of [-1, 1]) {
        c.lineWidth = 0.9; c.beginPath(); c.moveTo(sx * 0.62 * s, -0.46 * s); c.lineTo(sx * 0.42 * s, 0.05 * s); c.moveTo(sx * 0.62 * s, -0.46 * s); c.lineTo(sx * 0.82 * s, 0.05 * s); c.stroke();
        const pan = () => { c.beginPath(); c.moveTo(sx * 0.4 * s, 0.05 * s); c.quadraticCurveTo(sx * 0.62 * s, 0.32 * s, sx * 0.84 * s, 0.05 * s); c.closePath(); };
        pan(); c.lineWidth = 1.3; c.stroke(); hatch(c, pan, 0.2, 2.2, col, 0.6, s);
      }
      c.beginPath(); c.arc(0, -0.66 * s, 0.06 * s, 0, TAU); c.fillStyle = col; c.fill();
    },
    tag(c, s, col) {
      c.save(); c.rotate(-0.35); c.strokeStyle = col; c.lineWidth = 1.5;
      const tag = () => { c.beginPath(); c.moveTo(-0.55 * s, -0.3 * s); c.lineTo(0.3 * s, -0.3 * s); c.lineTo(0.62 * s, 0); c.lineTo(0.3 * s, 0.3 * s); c.lineTo(-0.55 * s, 0.3 * s); c.closePath(); };
      tag(); c.stroke(); c.beginPath(); c.arc(0.32 * s, 0, 0.07 * s, 0, TAU); c.stroke();
      hatch(c, () => { c.beginPath(); c.rect(-0.55 * s, 0.14 * s, 0.85 * s, 0.16 * s); }, 0.4, 2.2, col, 0.6, s);
      text(c, '4 P', -0.15 * s, 0.07 * s, { px: 0.24 * s, it: true, al: 'center', col });
      c.beginPath(); c.moveTo(0.39 * s, 0); c.bezierCurveTo(0.7 * s, -0.2 * s, 0.6 * s, -0.6 * s, 0.85 * s, -0.7 * s); c.lineWidth = 0.9; c.stroke();
      c.restore();
    },
    compass(c, s, col) {
      c.strokeStyle = col; c.lineWidth = 1.2;
      c.beginPath(); c.arc(0, 0, 0.66 * s, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 0.6 * s, 0, TAU); c.lineWidth = 0.7; c.stroke();
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * TAU - Math.PI / 2, L = k % 2 ? 0.36 : 0.58, w = k % 2 ? 0.07 : 0.11;
        for (const side of [1, -1]) {
          const tri = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * L * s, Math.sin(a) * L * s); c.lineTo(Math.cos(a + side * 1.2) * w * s, Math.sin(a + side * 1.2) * w * s); c.closePath(); };
          tri(); c.lineWidth = 0.9; c.stroke(); if (side > 0) hatch(c, tri, a + 1.2, 2, col, 0.5, s);
        }
      }
      text(c, 'N', 0, -0.68 * s, { px: 0.16 * s, al: 'center', col, w: 600 });
    }
  };

  /* ---------- diagrams: each draws itself as p goes from 0 to 1; b = {x, y, w, h} ---------- */
  const lab = (c, s, x, y, o) => text(c, s, x, y, Object.assign({ px: 13, f: SANS, col: T.soft }, o || {}));
  function axes(c, b, p, xl, yl) {
    const x0 = b.x + 34, y0 = b.y + b.h - 30;
    c.strokeStyle = T.ink; c.lineWidth = 1.2; c.beginPath();
    c.moveTo(x0, y0); c.lineTo(x0, y0 - (b.h - 50) * seg(p, 0, 0.15)); c.moveTo(x0, y0); c.lineTo(x0 + (b.w - 50) * seg(p, 0, 0.15), y0); c.stroke();
    lab(c, yl, x0 - 8, b.y + 12, { a: seg(p, 0.1, 0.2), al: 'left', it: true, f: SERIF, px: 15, col: T.ink });
    lab(c, xl, b.x + b.w - 10, y0 + 22, { a: seg(p, 0.1, 0.2), al: 'right', it: true, f: SERIF, px: 15, col: T.ink });
    return { x0, y0, W: b.w - 60, H: b.h - 60 };
  }
  function bar(c, x, yb, w, h, col) {
    if (h < 0.5) return;
    c.save(); c.translate(x + w / 2, yb - h / 2);
    const r = () => { c.beginPath(); c.rect(-w / 2, -h / 2, w, h); };
    r(); c.strokeStyle = col; c.lineWidth = 1.3; c.stroke(); hatch(c, r, -0.8, 4, col, 0.7, Math.max(w, h) + 20); c.restore();
  }
  const D = {
    smith(c, b, p) {
      const yb = b.y + b.h - 40, mh = b.h - 90, w = Math.min(90, b.w * 0.2);
      c.strokeStyle = T.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(b.x, yb); c.lineTo(b.x + b.w * seg(p, 0, 0.12), yb); c.stroke();
      const x1 = b.x + b.w * 0.22, x2 = b.x + b.w * 0.62, g = ease(seg(p, 0.2, 0.75));
      bar(c, x1, yb, w, Math.max(2, mh * 20 / 4800) * seg(p, 0.15, 0.25), T.soft);
      bar(c, x2, yb, w, mh * g, T.accent);
      lab(c, 'under 20', x1 + w / 2, yb - 12, { al: 'center', a: seg(p, 0.2, 0.3), px: 15, f: SERIF, col: T.ink });
      lab(c, Math.round(4800 * g).toLocaleString('en-GB'), x2 + w / 2, yb - mh * g - 10, { al: 'center', px: 22, f: SERIF, w: 600, col: T.ink, a: seg(p, 0.2, 0.3) });
      lab(c, 'one worker alone', x1 + w / 2, yb + 22, { al: 'center', a: seg(p, 0.12, 0.25) });
      lab(c, 'each of ten, the work divided', x2 + w / 2, yb + 22, { al: 'center', a: seg(p, 0.25, 0.4) });
      lab(c, 'Pins made per worker per day, in Smith’s own figures', b.x, b.y + 4, { a: seg(p, 0.05, 0.2), it: true, f: SERIF, px: 15 });
      c.globalAlpha = seg(p, 0.7, 0.95);
      for (let k = 0; k < 18; k++) { const x = x2 + w + 18 + (k % 6) * 13, y = yb - 12 - Math.floor(k / 6) * 22; c.strokeStyle = T.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 15); c.stroke(); c.beginPath(); c.arc(x, y - 16, 1.8, 0, TAU); c.fillStyle = T.ink; c.fill(); }
      lab(c, '18 operations', x2 + w + 18, yb - 82, { a: 1, px: 12 }); c.globalAlpha = 1;
    },
    ricardo(c, b, p) {
      const cx = [b.x + b.w * 0.42, b.x + b.w * 0.7], ry = [b.y + 70, b.y + 112], hx = b.x + 4;
      lab(c, 'People working for a year to make one unit', b.x, b.y + 4, { a: seg(p, 0, 0.12), it: true, f: SERIF, px: 15 });
      lab(c, 'Cloth', cx[0], b.y + 36, { al: 'center', a: seg(p, 0.05, 0.15), f: SERIF, px: 17, col: T.ink });
      lab(c, 'Wine', cx[1], b.y + 36, { al: 'center', a: seg(p, 0.05, 0.15), f: SERIF, px: 17, col: T.ink });
      const rows = [['England', 100, 120], ['Portugal', 90, 80]];
      rows.forEach((r, i) => {
        const a = seg(p, 0.12 + i * 0.08, 0.22 + i * 0.08);
        lab(c, r[0], hx, ry[i], { a, f: SERIF, px: 17, col: T.ink });
        lab(c, String(r[1]), cx[0], ry[i], { a, al: 'center', f: SERIF, px: 21, col: T.ink });
        lab(c, String(r[2]), cx[1], ry[i], { a, al: 'center', f: SERIF, px: 21, col: T.ink });
      });
      c.strokeStyle = T.faint; c.lineWidth = 1; c.beginPath(); c.moveTo(b.x, b.y + 46); c.lineTo(b.x + b.w * seg(p, 0.05, 0.2), b.y + 46); c.stroke();
      const ring = (x, y, q) => { if (q <= 0) return; c.strokeStyle = T.gold; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - 7, 30, 20, 0, -Math.PI / 2, -Math.PI / 2 + TAU * q); c.stroke(); };
      ring(cx[0], ry[0], seg(p, 0.35, 0.48)); ring(cx[1], ry[1], seg(p, 0.42, 0.55));
      lab(c, 'Cost of one cloth, in wine given up:  England 0.83,  Portugal 1.13', b.x, b.y + 150, { a: seg(p, 0.48, 0.6), px: 14 });
      const yA = b.y + b.h - 52, eX = b.x + b.w * 0.12, pX = b.x + b.w * 0.88, q1 = seg(p, 0.62, 0.8), q2 = seg(p, 0.72, 0.9);
      lab(c, 'England', eX, yA + 6, { al: 'center', f: SERIF, px: 18, col: T.ink, a: seg(p, 0.6, 0.7) });
      lab(c, 'Portugal', pX, yA + 6, { al: 'center', f: SERIF, px: 18, col: T.ink, a: seg(p, 0.6, 0.7) });
      if (q1 > 0) { arrow(c, eX + 48, yA - 14, eX + 48 + (pX - eX - 110) * q1, yA - 14, T.accent, 1.6); lab(c, 'cloth', (eX + pX) / 2, yA - 22, { al: 'center', a: q1, it: true, f: SERIF, px: 15, col: T.accent }); }
      if (q2 > 0) { arrow(c, pX - 52, yA + 18, pX - 52 - (pX - eX - 110) * q2, yA + 18, T.gold, 1.6); lab(c, 'wine', (eX + pX) / 2, yA + 38, { al: 'center', a: q2, it: true, f: SERIF, px: 15, col: T.gold }); }
    },
    marshall(c, b, p) {
      const A = axes(c, b, p, 'Quantity', 'Price'), X = (u) => A.x0 + u * A.W, Y = (v) => A.y0 - v * A.H;
      const line = (x0, y0, x1, y1, q, col, dash) => { if (q <= 0) return; c.save(); c.setLineDash(dash || []); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x0 + (x1 - x0) * q), Y(y0 + (y1 - y0) * q)); c.stroke(); c.restore(); };
      line(0.08, 0.9, 0.9, 0.12, ease(seg(p, 0.15, 0.4)), T.ink); line(0.08, 0.1, 0.9, 0.88, ease(seg(p, 0.25, 0.5)), T.accent);
      lab(c, 'D', X(0.92), Y(0.1), { f: SERIF, px: 17, col: T.ink, a: seg(p, 0.35, 0.45), it: true });
      lab(c, 'S', X(0.92), Y(0.9), { f: SERIF, px: 17, col: T.accent, a: seg(p, 0.45, 0.55), it: true });
      const ex = 0.49, ey = 0.5, q = seg(p, 0.5, 0.62);
      if (q > 0) {
        c.save(); c.setLineDash([4, 5]); c.strokeStyle = T.soft; c.lineWidth = 1; c.beginPath(); c.moveTo(X(ex), Y(ey)); c.lineTo(X(ex), Y(ey) + (A.y0 - Y(ey)) * q); c.moveTo(X(ex), Y(ey)); c.lineTo(X(ex) - (X(ex) - A.x0) * q, Y(ey)); c.stroke(); c.restore();
        c.beginPath(); c.arc(X(ex), Y(ey), 5, 0, TAU); c.fillStyle = T.gold; c.fill();
        lab(c, 'P*', A.x0 - 10, Y(ey) + 5, { al: 'right', f: SERIF, it: true, px: 15, col: T.ink, a: q }); lab(c, 'Q*', X(ex), A.y0 + 20, { al: 'center', f: SERIF, it: true, px: 15, col: T.ink, a: q });
      }
      const s2 = ease(seg(p, 0.68, 0.88));
      if (s2 > 0) {
        line(0.2, 0.98, 1.0, 0.24, s2, T.ink, [6, 5]);
        lab(c, 'D′', X(1.0), Y(0.22), { f: SERIF, px: 17, col: T.ink, a: s2, it: true });
        const nx = 0.584, ny = 0.6;
        c.globalAlpha = seg(p, 0.86, 0.95); c.beginPath(); c.arc(X(nx), Y(ny), 5, 0, TAU); c.fillStyle = T.gold; c.fill();
        lab(c, 'demand rises: price and quantity rise', X(nx) + 10, Y(ny) - 12, { px: 13 }); c.globalAlpha = 1;
      }
    },
    keynes(c, b, p) {
      const A = axes(c, b, p, 'Round of spending', '£'), n = 10, bw = A.W / n * 0.55;
      let cum = 0; const pts = [];
      for (let k = 0; k < n; k++) {
        const v = 100 * Math.pow(0.8, k); cum += v;
        const q = ease(seg(p, 0.15 + k * 0.05, 0.25 + k * 0.05)), x = A.x0 + (k + 0.25) * A.W / n;
        bar(c, x, A.y0, bw, (v / 500) * A.H * q, T.accent);
        if (q > 0) pts.push([x + bw / 2, A.y0 - (cum / 500) * A.H * 0.98]);
      }
      if (pts.length > 1) { c.strokeStyle = T.ink; c.lineWidth = 2; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); pts.forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fillStyle = T.ink; c.fill(); }); }
      const q = seg(p, 0.72, 0.85);
      if (q > 0) {
        c.save(); c.setLineDash([5, 5]); c.strokeStyle = T.gold; c.lineWidth = 1.3; c.beginPath(); c.moveTo(A.x0, A.y0 - A.H * 0.98); c.lineTo(A.x0 + A.W * q, A.y0 - A.H * 0.98); c.stroke(); c.restore();
        lab(c, '£500  =  £100 ÷ (1 − 0.8)', A.x0 + A.W, A.y0 - A.H * 0.98 - 10, { al: 'right', f: SERIF, px: 17, col: T.ink, a: q });
      }
      lab(c, 'Each round, 80p of every £1 received is spent again (MPC = 0.8)', A.x0 + 10, A.y0 - A.H * 0.98 + 26, { a: seg(p, 0.1, 0.2), px: 13 });
      lab(c, 'Total income so far', pts.length ? pts[pts.length - 1][0] - 4 : 0, pts.length ? pts[pts.length - 1][1] - 12 : 0, { al: 'right', a: seg(p, 0.4, 0.5) * (pts.length > 3 ? 1 : 0), px: 12, col: T.ink });
    },
    hayek(c, b, p) {
      const P = [[0.06, 0.55], [0.22, 0.25], [0.25, 0.78], [0.4, 0.5], [0.45, 0.15], [0.52, 0.85], [0.62, 0.35], [0.66, 0.65], [0.8, 0.2], [0.82, 0.5], [0.85, 0.85], [0.96, 0.38], [0.35, 0.95], [0.72, 0.02]];
      const L = [[0, 1], [0, 2], [0, 3], [1, 3], [1, 4], [2, 3], [2, 12], [12, 5], [3, 6], [3, 5], [4, 6], [4, 13], [13, 8], [5, 7], [6, 7], [6, 8], [7, 9], [8, 9], [8, 11], [9, 11], [9, 10], [7, 10]];
      const X = (u) => b.x + 10 + u * (b.w - 20), Y = (v) => b.y + 34 + v * (b.h - 84);
      const dist = P.map(([x, y]) => Math.hypot(x - P[0][0], (y - P[0][1]) * 0.7));
      const front = seg(p, 0.3, 0.9) * 1.05;
      c.lineWidth = 1; c.strokeStyle = T.faint; c.globalAlpha = seg(p, 0, 0.2); c.beginPath(); for (const [i, j] of L) { c.moveTo(X(P[i][0]), Y(P[i][1])); c.lineTo(X(P[j][0]), Y(P[j][1])); } c.stroke(); c.globalAlpha = 1;
      c.strokeStyle = T.accent; c.lineWidth = 1.8; c.beginPath();
      for (const [i, j] of L) { const a = Math.min(dist[i], dist[j]), d = Math.max(dist[i], dist[j]), u = (front - a) / Math.max(0.01, d - a); if (u <= 0) continue; const [s, e] = dist[i] < dist[j] ? [i, j] : [j, i], k = Math.min(1, u); c.moveTo(X(P[s][0]), Y(P[s][1])); c.lineTo(X(P[s][0] + (P[e][0] - P[s][0]) * k), Y(P[s][1] + (P[e][1] - P[s][1]) * k)); }
      c.stroke();
      P.forEach(([x, y], i) => {
        const lit = front >= dist[i], r = i ? 6 : 9;
        c.beginPath(); c.arc(X(x), Y(y), r, 0, TAU); c.fillStyle = lit ? (i ? T.gold : T.accent) : (T.dark ? T.field : T.paper); c.fill();
        c.strokeStyle = T.ink; c.lineWidth = 1.2; c.globalAlpha = seg(p, 0, 0.2); c.stroke(); c.globalAlpha = 1;
        if (lit && i) lab(c, '↑', X(x) + 9, Y(y) - 6, { px: 13, col: T.accent, f: SERIF, a: Math.min(1, (front - dist[i]) * 6) });
      });
      lab(c, 'tin grows scarce', X(P[0][0]), Y(P[0][1]) + 26, { al: 'left', a: seg(p, 0.15, 0.3), it: true, f: SERIF, px: 15, col: T.ink });
      lab(c, 'The price rises everywhere; each user economises, without needing to know why', b.x, b.y + b.h - 4, { a: seg(p, 0.8, 0.95), px: 13 });
      lab(c, 'Users of tin, and of things made with it', b.x, b.y + 6, { a: seg(p, 0.05, 0.2), it: true, f: SERIF, px: 15 });
    },
    friedman(c, b, p) {
      text(c, 'M × V = P × Y', b.x + b.w / 2, b.y + 34, { px: 30, al: 'center', it: true, a: seg(p, 0, 0.15) });
      const names = [['M', 'money'], ['V', 'how often it changes hands'], ['P', 'price level'], ['Y', 'real output']];
      const yb = b.y + b.h - 44, mh = b.h - 140, bw = Math.min(64, b.w * 0.13);
      const g1 = ease(seg(p, 0.35, 0.6)), g2 = ease(seg(p, 0.6, 0.82));
      const hs = [0.4 * (1 + g1), 0.5, 0.4 * (1 + g2), 0.5];
      names.forEach(([k, n], i) => {
        const x = b.x + b.w * (0.1 + i * 0.23), a = seg(p, 0.12 + i * 0.04, 0.22 + i * 0.04);
        c.globalAlpha = a; bar(c, x, yb, bw, mh * hs[i] * 0.95, i === 0 ? T.accent : i === 2 ? T.gold : T.soft); c.globalAlpha = 1;
        lab(c, k, x + bw / 2, yb + 24, { al: 'center', f: SERIF, it: true, px: 20, col: T.ink, a });
        lab(c, n, x + bw / 2, yb + 42, { al: 'center', px: 12, a });
      });
      lab(c, 'If V and Y hold steady, doubling M doubles P', b.x + b.w / 2, b.y + 70, { al: 'center', it: true, f: SERIF, px: 16, a: seg(p, 0.3, 0.45), col: T.ink });
      if (g1 > 0.98) lab(c, '× 2', b.x + b.w * 0.1 + bw / 2, yb - mh * 0.76 - 10, { al: 'center', f: SERIF, px: 16, col: T.accent });
      if (g2 > 0.98) lab(c, '× 2', b.x + b.w * 0.56 + bw / 2, yb - mh * 0.76 - 10, { al: 'center', f: SERIF, px: 16, col: T.gold });
    },
    taylor(c, b, p) {
      const yb = b.y + b.h - 40, mh = b.h - 100, w = Math.min(90, b.w * 0.2), x1 = b.x + b.w * 0.2, x2 = b.x + b.w * 0.6;
      c.strokeStyle = T.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(b.x, yb); c.lineTo(b.x + b.w * seg(p, 0, 0.12), yb); c.stroke();
      const g1 = ease(seg(p, 0.15, 0.4)), g2 = ease(seg(p, 0.4, 0.8));
      bar(c, x1, yb, w, mh * 12.5 / 47 * g1, T.soft); bar(c, x2, yb, w, mh * g2, T.accent);
      lab(c, (12.5 * g1).toFixed(1), x1 + w / 2, yb - mh * 12.5 / 47 * g1 - 10, { al: 'center', f: SERIF, w: 600, px: 20, col: T.ink, a: seg(p, 0.15, 0.25) });
      lab(c, String(Math.round(47 * g2)), x2 + w / 2, yb - mh * g2 - 10, { al: 'center', f: SERIF, w: 600, px: 22, col: T.ink, a: seg(p, 0.4, 0.5) });
      lab(c, 'before', x1 + w / 2, yb + 22, { al: 'center', a: seg(p, 0.15, 0.25) });
      lab(c, 'timed, taught, paid by results', x2 + w / 2, yb + 22, { al: 'center', a: seg(p, 0.4, 0.5) });
      lab(c, 'Tons of pig iron loaded per man per day, Bethlehem Steel, in Taylor’s account', b.x, b.y + 4, { a: seg(p, 0.05, 0.2), it: true, f: SERIF, px: 15 });
    },
    fayol(c, b, p) {
      const names = ['Plan', 'Organise', 'Command', 'Coordinate', 'Control'];
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2 + 8, R = Math.min(b.w, b.h) * 0.36;
      const pos = names.map((_, i) => { const a = -Math.PI / 2 + i * TAU / 5; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R, a]; });
      names.forEach((n, i) => {
        const q = seg(p, 0.1 + i * 0.13, 0.25 + i * 0.13); if (q <= 0) return;
        const [x, y] = pos[i];
        c.globalAlpha = q; c.beginPath(); c.arc(x, y, 44, 0, TAU); c.fillStyle = T.dark ? T.field : T.paper; c.fill(); c.strokeStyle = T.gold; c.lineWidth = 1.6; c.stroke();
        c.beginPath(); c.arc(x, y, 39, 0, TAU); c.lineWidth = 0.7; c.stroke();
        lab(c, String(i + 1), x, y - 6, { al: 'center', f: SERIF, px: 13, col: T.gold });
        lab(c, n, x, y + 12, { al: 'center', f: SERIF, px: 14, col: T.ink }); c.globalAlpha = 1;
        const q2 = seg(p, 0.2 + i * 0.13, 0.32 + i * 0.13); if (q2 <= 0) return;
        const a0 = pos[i][2] + 0.5, a1 = pos[i][2] + TAU / 5 - 0.5, aa = a0 + (a1 - a0) * q2;
        c.strokeStyle = T.ink; c.lineWidth = 1.3; c.beginPath(); c.arc(cx, cy, R, a0, aa); c.stroke();
        if (q2 >= 1) arrow(c, cx + Math.cos(a1 - 0.05) * R, cy + Math.sin(a1 - 0.05) * R, cx + Math.cos(a1) * R, cy + Math.sin(a1) * R, T.ink, 1.3, 8);
      });
      lab(c, 'The five functions', cx, cy + 2, { al: 'center', it: true, f: SERIF, px: 15, col: T.ink, a: seg(p, 0.75, 0.9) });
      lab(c, 'of management', cx, cy + 20, { al: 'center', it: true, f: SERIF, px: 15, col: T.ink, a: seg(p, 0.75, 0.9) });
    },
    maslow(c, b, p) {
      const L = ['Physiological', 'Safety', 'Love and belonging', 'Esteem', 'Self-actualisation'];
      const base = b.y + b.h - 26, top = b.y + 16, cx = b.x + b.w / 2, W = Math.min(b.w * 0.92, (base - top) * 1.5), h = (base - top) / 5;
      L.forEach((n, i) => {
        const q = ease(seg(p, 0.1 + i * 0.14, 0.26 + i * 0.14)); if (q <= 0) return;
        const yb = base - i * h, yt = yb - h, wb = W * (1 - i / 5), wt = W * (1 - (i + 1) / 5);
        const tr = () => { c.beginPath(); c.moveTo(cx - wb / 2, yb); c.lineTo(cx + wb / 2, yb); c.lineTo(cx + wt / 2, yt); c.lineTo(cx - wt / 2, yt); c.closePath(); };
        c.globalAlpha = q; tr(); c.fillStyle = T.dark ? 'rgba(198,162,89,' + (0.08 + i * 0.05) + ')' : 'rgba(160,125,52,' + (0.06 + i * 0.05) + ')'; c.fill(); c.strokeStyle = T.gold; c.lineWidth = 1.5; c.stroke();
        lab(c, n, cx, yb - h / 2 + 5, { al: 'center', f: SERIF, px: Math.min(16, h * 0.4), col: T.ink }); c.globalAlpha = 1;
      });
      lab(c, 'Maslow described a hierarchy; the pyramid was drawn later', b.x + b.w, b.y + b.h + 4, { al: 'right', a: seg(p, 0.85, 0.98), px: 12 });
    },
    herzberg(c, b, p) {
      const H = ['Pay', 'Working conditions', 'Company policy', 'Supervision', 'Job security'], M = ['Achievement', 'Recognition', 'The work itself', 'Responsibility', 'Advancement'];
      const cx = b.x + b.w / 2, yt = b.y + 64, step = Math.min(34, (b.h - 90) / 5);
      c.strokeStyle = T.gold; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, b.y + 20); c.lineTo(cx, b.y + 20 + (b.h - 30) * seg(p, 0, 0.2)); c.stroke();
      lab(c, 'Hygiene factors', cx - 24, b.y + 30, { al: 'right', f: SERIF, w: 600, px: 18, col: T.ink, a: seg(p, 0.05, 0.15) });
      lab(c, 'stop dissatisfaction', cx - 24, b.y + 48, { al: 'right', it: true, f: SERIF, px: 14, a: seg(p, 0.1, 0.2) });
      lab(c, 'Motivators', cx + 24, b.y + 30, { f: SERIF, w: 600, px: 18, col: T.ink, a: seg(p, 0.45, 0.55) });
      lab(c, 'create satisfaction', cx + 24, b.y + 48, { it: true, f: SERIF, px: 14, a: seg(p, 0.5, 0.6) });
      H.forEach((n, i) => lab(c, n, cx - 24, yt + 14 + i * step, { al: 'right', f: SERIF, px: 16, col: T.ink, a: seg(p, 0.15 + i * 0.05, 0.25 + i * 0.05) }));
      M.forEach((n, i) => lab(c, n, cx + 24, yt + 14 + i * step, { f: SERIF, px: 16, col: T.accent, a: seg(p, 0.55 + i * 0.06, 0.65 + i * 0.06) }));
    },
    mccarthy(c, b, p) {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2 + 6, R = Math.min(b.w, b.h) * 0.42, r = R * 0.34, N = ['Product', 'Price', 'Place', 'Promotion'];
      N.forEach((n, i) => {
        const q = ease(seg(p, 0.12 + i * 0.14, 0.3 + i * 0.14)); if (q <= 0) return;
        const a0 = -Math.PI / 2 + i * TAU / 4 + 0.05, a1 = a0 + (TAU / 4 - 0.1) * q;
        const w = () => { c.beginPath(); c.arc(cx, cy, R, a0, a1); c.arc(cx, cy, r + 8, a1, a0, true); c.closePath(); };
        w(); c.fillStyle = i % 2 ? (T.dark ? 'rgba(198,162,89,0.14)' : 'rgba(160,125,52,0.1)') : (T.dark ? 'rgba(198,162,89,0.07)' : 'rgba(28,42,72,0.05)'); c.fill(); c.strokeStyle = T.gold; c.lineWidth = 1.4; c.stroke();
        const am = a0 + (TAU / 4 - 0.1) / 2;
        lab(c, n, cx + Math.cos(am) * (R + r) / 2, cy + Math.sin(am) * (R + r) / 2 + 6, { al: 'center', f: SERIF, px: 18, col: T.ink, a: seg(q, 0.6, 1) });
      });
      const q = seg(p, 0.75, 0.9); c.globalAlpha = q;
      c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = T.dark ? T.field : T.paper; c.fill(); c.strokeStyle = T.accent; c.lineWidth = 2; c.stroke();
      lab(c, 'The customer', cx, cy + 6, { al: 'center', it: true, f: SERIF, px: 16, col: T.ink }); c.globalAlpha = 1;
    },
    ansoff(c, b, p) {
      const x0 = b.x + 110, y0 = b.y + 40, W = b.w - 120, H = b.h - 70, cw = W / 2, ch = H / 2;
      const cells = [['Market penetration', 'lowest risk'], ['Product development', ''], ['Market development', ''], ['Diversification', 'highest risk']];
      lab(c, 'Existing products', x0 + cw / 2, y0 - 12, { al: 'center', f: SERIF, it: true, px: 15, a: seg(p, 0.05, 0.15), col: T.ink });
      lab(c, 'New products', x0 + cw * 1.5, y0 - 12, { al: 'center', f: SERIF, it: true, px: 15, a: seg(p, 0.05, 0.15), col: T.ink });
      lab(c, 'Existing', x0 - 12, y0 + ch / 2, { al: 'right', f: SERIF, it: true, px: 15, a: seg(p, 0.1, 0.2), col: T.ink });
      lab(c, 'markets', x0 - 12, y0 + ch / 2 + 18, { al: 'right', f: SERIF, it: true, px: 15, a: seg(p, 0.1, 0.2), col: T.ink });
      lab(c, 'New', x0 - 12, y0 + ch * 1.5, { al: 'right', f: SERIF, it: true, px: 15, a: seg(p, 0.1, 0.2), col: T.ink });
      lab(c, 'markets', x0 - 12, y0 + ch * 1.5 + 18, { al: 'right', f: SERIF, it: true, px: 15, a: seg(p, 0.1, 0.2), col: T.ink });
      cells.forEach(([n, r], i) => {
        const q = seg(p, 0.15 + i * 0.12, 0.3 + i * 0.12); if (q <= 0) return;
        const cx = x0 + (i % 2) * cw, cy = y0 + Math.floor(i / 2) * ch;
        c.globalAlpha = q; c.fillStyle = T.dark ? 'rgba(198,162,89,' + (0.04 + i * 0.04) + ')' : 'rgba(160,125,52,' + (0.03 + i * 0.035) + ')'; c.fillRect(cx + 3, cy + 3, cw - 6, ch - 6);
        c.strokeStyle = T.gold; c.lineWidth = 1.4; c.strokeRect(cx + 3, cy + 3, cw - 6, ch - 6);
        lab(c, n, cx + cw / 2, cy + ch / 2 + 4, { al: 'center', f: SERIF, px: 17, col: T.ink, max: cw - 30 });
        if (r) lab(c, r, cx + cw / 2, cy + ch / 2 + 28, { al: 'center', it: true, px: 12 });
        c.globalAlpha = 1;
      });
    }
  };

  const PEOPLE = {
    economics: [
      { name: 'Adam Smith', years: '1723–1790', work: 'The Wealth of Nations, 1776', em: 'pin', dg: 'smith', line: 'Split pin-making into eighteen steps and ten workers make over 48,000 pins a day; working alone, each could hardly make twenty.' },
      { name: 'David Ricardo', years: '1772–1823', work: 'Principles of Political Economy and Taxation, 1817', em: 'ship', dg: 'ricardo', line: 'Portugal makes both goods with less labour, yet both countries gain when each makes the good it gives up least to make.' },
      { name: 'Alfred Marshall', years: '1842–1924', work: 'Principles of Economics, 1890', em: 'scissors', dg: 'marshall', line: 'Like the two blades of a pair of scissors, supply and demand set the price together.' },
      { name: 'John Maynard Keynes', years: '1883–1946', work: 'The General Theory, 1936', em: 'ripples', dg: 'keynes', line: 'One person’s spending is another’s income, so new spending can raise total income by several times its size.' },
      { name: 'Friedrich Hayek', years: '1899–1992', work: '“The Use of Knowledge in Society”, 1945', em: 'network', dg: 'hayek', line: 'A price carries knowledge no planner could gather: when tin grows scarce, its price tells everyone to save it.' },
      { name: 'Milton Friedman', years: '1912–2006', work: 'A Monetary History of the United States, 1963', em: 'coin', dg: 'friedman', line: 'Let money grow faster than output and prices rise; with Anna Schwartz he traced this through a century of American history.' }
    ],
    business: [
      { name: 'Frederick Winslow Taylor', years: '1856–1915', work: 'The Principles of Scientific Management, 1911', em: 'stopwatch', dg: 'taylor', line: 'Time every task, find the one best way and pay by results. Output rose, and so did the charge that workers were treated as machines.' },
      { name: 'Henri Fayol', years: '1841–1925', work: 'Administration industrielle et générale, 1916', em: 'quill', dg: 'fayol', line: 'Management is a skill that can be taught: to plan, organise, command, coordinate and control.' },
      { name: 'Abraham Maslow', years: '1908–1970', work: '“A Theory of Human Motivation”, 1943', em: 'ladder', dg: 'maslow', line: 'People meet their basic needs first, then seek safety, belonging and esteem, and at the top, to become what they can be.' },
      { name: 'Igor Ansoff', years: '1918–2002', work: '“Strategies for Diversification”, 1957', em: 'compass', dg: 'ansoff', line: 'Grow by selling more of what you have, new products, new markets, or both; the further from home, the greater the risk.' },
      { name: 'Frederick Herzberg', years: '1923–2000', work: 'The Motivation to Work, 1959', em: 'scales', dg: 'herzberg', line: 'Good pay and conditions stop people being unhappy; only achievement, recognition and the work itself make them want to do more.' },
      { name: 'E. Jerome McCarthy', years: '1928–2015', work: 'Basic Marketing, 1960', em: 'tag', dg: 'mccarthy', line: 'Product, price, place and promotion: four decisions a business makes for every customer it hopes to win.' }
    ]
  }[SUBJECT];

  /* ---------- the timeline ---------- */
  const TITLE = 4.4, STEP = 6.4, LEN = 7.0, FIRST = 3.8;
  const FINAL = FIRST + (PEOPLE.length - 1) * STEP + LEN - 0.6;

  function mount() {
    const el = document.createElement('div');
    el.className = 'ecbiz-film ecbiz-film-' + SUBJECT;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Introduction to ' + T.title);
    el.innerHTML = '<canvas aria-hidden="true"></canvas>' +
      '<p class="ecbiz-film-sr">' + T.title + ': ' + T.sub + '. ' + PEOPLE.map((x) => x.name + ' (' + x.years + '), ' + x.work + ': ' + x.line).join(' ') + '</p>' +
      '<button type="button" class="ecbiz-film-skip">Skip introduction</button>' +
      '<button type="button" class="ecbiz-film-enter" hidden>' + T.enter + '</button>';
    document.body.appendChild(el); root.classList.add('ecbiz-mounted');
    const cv = el.querySelector('canvas'), c = cv.getContext('2d'), skipB = el.querySelector('.ecbiz-film-skip'), enterB = el.querySelector('.ecbiz-film-enter');
    let W = 0, H = 0, dpr = 1, bg = null, ros = null, alive = true, t0 = performance.now(), paused = 0, hiddenAt = 0;

    function finish() {
      if (!alive) return; alive = false;
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      el.classList.add('done'); root.classList.remove('ecbiz-intro', 'ecbiz-intro-' + SUBJECT);
      removeEventListener('keydown', onKey); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis);
      setTimeout(() => { el.remove(); root.classList.remove('ecbiz-mounted'); }, 950);
    }
    const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); finish(); } };
    const onVis = () => { if (document.hidden) hiddenAt = performance.now(); else if (hiddenAt) { paused += performance.now() - hiddenAt; hiddenAt = 0; } };
    skipB.addEventListener('click', finish); enterB.addEventListener('click', finish);
    addEventListener('keydown', onKey); document.addEventListener('visibilitychange', onVis);
    setTimeout(() => { try { skipB.focus({ preventScroll: true }); } catch (e) {} }, 50);

    function rosette(size) {
      const g = document.createElement('canvas'); g.width = g.height = Math.round(size * dpr);
      const x = g.getContext('2d'); x.scale(dpr, dpr); x.translate(size / 2, size / 2);
      const R = size * 0.47; x.lineWidth = 0.6; x.strokeStyle = T.gold;
      for (let k = 0; k < 30; k++) {
        const ph = k / 30 * TAU / 12; x.globalAlpha = 0.55; x.beginPath();
        for (let i = 0; i <= 1440; i++) {
          const th = i / 1440 * TAU, r = R * (0.66 + 0.16 * Math.cos(12 * th + ph * 12) + 0.07 * Math.cos(36 * th - ph * 24) + 0.04 * Math.sin(5 * th));
          i ? x.lineTo(r * Math.cos(th), r * Math.sin(th)) : x.moveTo(r * Math.cos(th), r * Math.sin(th));
        }
        x.stroke();
      }
      x.globalAlpha = 0.8; for (const r of [0.34, 0.36, 0.95, 0.97]) { x.beginPath(); x.arc(0, 0, R * r, 0, TAU); x.stroke(); }
      x.globalAlpha = 0.45; x.beginPath();
      for (let i = 0; i <= 720; i++) { const th = i / 720 * TAU, r = R * (0.2 + 0.1 * Math.cos(8 * th)); i ? x.lineTo(r * Math.cos(th), r * Math.sin(th)) : x.moveTo(r * Math.cos(th), r * Math.sin(th)); }
      x.stroke(); return g;
    }
    function resize() {
      W = Math.max(320, innerWidth); H = Math.max(320, innerHeight); dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
      const x = bg.getContext('2d'); x.scale(dpr, dpr);
      const g = x.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.1, W / 2, H / 2, Math.max(W, H) * 0.75);
      g.addColorStop(0, T.paper); g.addColorStop(1, T.edge); x.fillStyle = g; x.fillRect(0, 0, W, H);
      let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      x.globalAlpha = T.dark ? 0.05 : 0.07; x.strokeStyle = T.dark ? '#000' : '#7a6a48'; x.lineWidth = 0.6;
      for (let i = 0; i < (W * H) / 900; i++) { const px = rnd() * W, py = rnd() * H, a = rnd() * TAU, l = 2 + rnd() * 7; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
      x.globalAlpha = 1;
      const m = Math.max(14, Math.min(W, H) * 0.028), cs = Math.max(10, Math.min(W, H) * 0.02);
      x.strokeStyle = T.gold; x.lineWidth = 1.2; x.strokeRect(m, m, W - 2 * m, H - 2 * m);
      x.lineWidth = 0.6; x.strokeRect(m + 6, m + 6, W - 2 * m - 12, H - 2 * m - 12);
      corner(x, m + 6, m + 6, 1, 1, cs, T.gold); corner(x, W - m - 6, m + 6, -1, 1, cs, T.gold); corner(x, m + 6, H - m - 6, 1, -1, cs, T.gold); corner(x, W - m - 6, H - m - 6, -1, -1, cs, T.gold);
      ros = rosette(Math.min(W, H) * 0.92);
    }
    resize(); addEventListener('resize', resize);

    function layout() {
      const wide = W / H >= 1.15, m = Math.max(14, Math.min(W, H) * 0.028);
      if (wide) {
        const rx = Math.min(W * 0.115, H * 0.21);
        return { wide, m, px: W * 0.27, py: H * 0.43, rx, ry: rx * 1.3, dg: { x: W * 0.47, y: H * 0.25, w: Math.min(W * 0.43, 640), h: H * 0.46 }, tx: W * 0.47, tw: Math.min(W * 0.43, 640) };
      }
      const rx = Math.min(W * 0.19, H * 0.074);
      return { wide, m, px: W * 0.5, py: H * 0.225, rx, ry: rx * 1.3, dg: { x: W * 0.07, y: H * 0.47, w: W * 0.86, h: H * 0.3 }, tx: W * 0.07, tw: W * 0.86 };
    }

    function plate(cx, cy, rx, ry, p, em, t, n, small) {
      const ring = ease(seg(p, 0, 0.45)), eng = seg(p, 0.3, 0.9);
      c.save();
      c.shadowColor = T.dark ? 'rgba(0,0,0,0.55)' : 'rgba(60,40,10,0.28)'; c.shadowBlur = small ? 10 : 26; c.shadowOffsetY = small ? 4 : 10;
      c.globalAlpha = seg(p, 0, 0.3); c.beginPath(); c.ellipse(cx, cy, rx + 12, ry + 12, 0, 0, TAU); c.fillStyle = T.dark ? '#0f2119' : '#e3d6b6'; c.fill(); c.restore();
      c.save(); c.globalAlpha = seg(p, 0, 0.3);
      const fg = c.createRadialGradient(cx - rx * 0.3, cy - ry * 0.35, rx * 0.1, cx, cy, ry * 1.1);
      fg.addColorStop(0, T.dark ? '#24463a' : '#f4ecda'); fg.addColorStop(1, T.field);
      c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.fillStyle = fg; c.fill(); c.restore();
      if (eng > 0) {
        c.save(); c.beginPath(); c.ellipse(cx, cy, rx - 4, ry - 4, 0, 0, TAU); c.clip();
        c.beginPath(); c.rect(cx - rx, cy - ry, 2 * rx * eng, 2 * ry); c.clip();
        c.translate(cx, cy); E[em](c, rx * 0.86, T.engrave, t); c.restore();
      }
      const gg = goldGrad(c, cx - rx, cy - ry, cx + rx, cy + ry);
      c.save(); c.strokeStyle = gg;
      c.lineWidth = small ? 3 : 5; c.beginPath(); c.ellipse(cx, cy, rx + 3, ry + 3, 0, -Math.PI / 2, -Math.PI / 2 + TAU * ring); c.stroke();
      c.lineWidth = 1; c.beginPath(); c.ellipse(cx, cy, rx + 9, ry + 9, 0, -Math.PI / 2, -Math.PI / 2 + TAU * ring); c.stroke();
      c.beginPath(); c.ellipse(cx, cy, rx - 2, ry - 2, 0, -Math.PI / 2, -Math.PI / 2 + TAU * ring); c.stroke();
      if (!small) {
        c.fillStyle = gg; const nb = 64;
        for (let k = 0; k < nb * ring; k++) { const a = -Math.PI / 2 + k / nb * TAU; c.beginPath(); c.arc(cx + Math.cos(a) * (rx + 15), cy + Math.sin(a) * (ry + 15), 1.7, 0, TAU); c.fill(); }
        // laurel at the foot
        const lq = seg(p, 0.35, 0.8);
        for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) {
          if (k / 9 > lq) break;
          const a = Math.PI / 2 + sd * (0.18 + k * 0.1), r1 = rx + 24, x = cx + Math.cos(a) * r1, y = cy + Math.sin(a) * (ry + 24);
          c.save(); c.translate(x, y); c.rotate(a + sd * 0.9); c.beginPath(); c.ellipse(0, 0, 8, 3.2, 0, 0, TAU); c.fillStyle = gg; c.fill(); c.restore();
        }
        if (n != null) {   // a roundel with the plate's number, at the top
          c.globalAlpha = seg(p, 0.4, 0.7); c.beginPath(); c.arc(cx, cy - ry - 17, 15, 0, TAU); c.fillStyle = T.dark ? '#13281f' : '#efe6d0'; c.fill(); c.lineWidth = 1.3; c.stroke();
          text(c, ROMAN[n], cx, cy - ry - 12, { px: 13, al: 'center', col: T.gold, w: 600 }); c.globalAlpha = 1;
        }
      }
      c.restore();
    }

    function chapter(i, u, L) {
      const P = PEOPLE[i], a = seg(u, 0, 0.7) * (1 - seg(u, LEN - 0.7, LEN));
      if (a <= 0) return;
      c.save(); c.globalAlpha = a;
      const z = 1 + 0.012 * u; c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
      c.save(); c.globalAlpha = a * 0.07; c.translate(L.px, L.py); c.rotate(u * 0.03 + i); c.drawImage(ros, -L.ry * 1.6, -L.ry * 1.6, L.ry * 3.2, L.ry * 3.2); c.restore();
      plate(L.px, L.py, L.rx, L.ry, seg(u, 0.1, 2.4), P.em, u, i);
      const nameY = L.py + L.ry + (L.wide ? 64 : 52), np = seg(u, 0.9, 1.7);
      text(c, P.name, L.px, nameY, { px: Math.min(32, Math.max(20, W * 0.021)), al: 'center', w: 600, a: np, col: T.ink });
      text(c, P.years, L.px, nameY + (L.wide ? 26 : 22), { px: 15, al: 'center', it: true, a: np, col: T.soft });
      const gx = L.px, gy = nameY + (L.wide ? 40 : 34), gw = 90 * np;
      c.strokeStyle = T.gold; c.lineWidth = 1; c.beginPath(); c.moveTo(gx - gw, gy); c.lineTo(gx + gw, gy); c.stroke();
      c.beginPath(); c.save(); c.translate(gx, gy); c.rotate(Math.PI / 4); c.rect(-2.5, -2.5, 5, 5); c.restore(); c.fillStyle = T.gold; c.fill();
      if (L.wide) {
        text(c, P.work, L.tx, L.dg.y - 38, { px: Math.min(24, W * 0.017), it: true, a: seg(u, 0.6, 1.3), col: T.ink, max: L.tw });
        c.strokeStyle = T.gold; c.lineWidth = 1; c.beginPath(); c.moveTo(L.tx, L.dg.y - 20); c.lineTo(L.tx + L.tw * ease(seg(u, 0.7, 1.6)), L.dg.y - 20); c.stroke();
      } else {
        text(c, P.work, W / 2, nameY + 62, { px: P.work.length > 40 ? 13 : 15, it: true, al: 'center', a: seg(u, 0.6, 1.3), col: T.ink, max: W * 0.9, lh: 1.2 });
      }
      { // diagrams are composed for a box at least 560 wide; on narrow screens the whole box is scaled down
        const k = Math.min(1, L.dg.w / 560);
        c.save(); c.translate(L.dg.x, L.dg.y); c.scale(k, k);
        D[P.dg](c, { x: 0, y: 0, w: L.dg.w / k, h: L.dg.h / k }, seg(u, 1.1, 4.6), u); c.restore();
      }
      const ly = L.wide ? L.dg.y + L.dg.h + 46 : L.dg.y + L.dg.h + 42;
      text(c, P.line, L.wide ? L.tx : W / 2, ly, { px: L.wide ? Math.min(22, W * 0.0155) : 16, a: seg(u, 2.2, 3.1), col: T.ink, max: L.tw, al: L.wide ? 'left' : 'center', lh: 1.4 });
      c.restore();
    }

    function title(t) {
      const a = seg(t, 0.2, 1.2) * (1 - seg(t, TITLE - 0.7, TITLE));
      if (a <= 0) return;
      const s = Math.min(W, H) * 0.86, cy = H * 0.46;
      c.save(); c.globalAlpha = a * 0.5;
      c.save(); c.translate(W / 2, cy); c.rotate(t * 0.04); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s, -Math.PI / 2, -Math.PI / 2 + TAU * ease(seg(t, 0.1, 2.4))); c.closePath(); c.clip(); c.drawImage(ros, -s / 2, -s / 2, s, s); c.restore();
      c.globalAlpha = a;
      c.fillStyle = T.dark ? 'rgba(19,40,31,0.82)' : 'rgba(240,232,213,0.84)'; c.beginPath(); c.ellipse(W / 2, cy, s * 0.3, s * 0.17, 0, 0, TAU); c.fill();
      text(c, 'EcBiz', W / 2, cy - s * 0.085, { px: Math.max(15, s * 0.024), al: 'center', it: true, col: T.gold, a: seg(t, 0.6, 1.4) });
      text(c, T.title, W / 2, cy + s * 0.03, { px: Math.max(44, s * 0.095), al: 'center', w: 400, col: T.ink, a: seg(t, 0.8, 1.8) });
      text(c, T.course, W / 2, cy + s * 0.085, { px: Math.max(13, s * 0.018), al: 'center', f: SANS, col: T.soft, a: seg(t, 1.4, 2.2) });
      text(c, T.sub, W / 2, Math.min(H - 70, cy + s * 0.36), { px: Math.max(16, Math.min(22, W * 0.018)), al: 'center', it: true, col: T.ink, a: seg(t, 1.8, 2.8), max: Math.min(W * 0.8, 760) });
      c.restore();
    }

    function gallery(t) {
      const a = seg(t, FINAL, FINAL + 1.4); if (a <= 0) return;
      c.save(); c.globalAlpha = a;
      const wide = W / H >= 1.15, n = PEOPLE.length, cols = wide ? n : 3, rows = Math.ceil(n / cols);
      const cellW = (W - 140) / cols, rx = Math.min(cellW * 0.3, wide ? H * 0.1 : H * 0.068), ry = rx * 1.3;
      const top = wide ? H * 0.42 : H * 0.36;
      text(c, T.title, W / 2, wide ? H * 0.2 : H * 0.15, { px: Math.max(40, Math.min(W, H) * 0.08), al: 'center', col: T.ink });
      text(c, 'Six thinkers whose ideas run through this course', W / 2, (wide ? H * 0.2 : H * 0.15) + Math.max(28, Math.min(W, H) * 0.045), { px: Math.max(15, Math.min(20, W * 0.016)), al: 'center', it: true, col: T.soft });
      PEOPLE.forEach((P, i) => {
        const col = i % cols, row = Math.floor(i / cols), cx = 70 + cellW * (col + 0.5), cy = top + row * (ry * 2 + 86) + ry;
        const q = seg(t, FINAL + 0.2 + i * 0.15, FINAL + 1.6 + i * 0.15);
        plate(cx, cy, rx, ry, q, P.em, t, null, true);
        const nh = text(c, P.name, cx, cy + ry + 30, { px: Math.max(13, Math.min(17, cellW * 0.085)), al: 'center', w: 600, col: T.ink, a: q, max: cellW - 10, lh: 1.2 });
        text(c, P.years, cx, cy + ry + 30 + nh, { px: 13, al: 'center', it: true, col: T.soft, a: q });
      });
      c.restore();
      if (enterB.hidden && t > FINAL + 1.2) { enterB.hidden = false; skipB.hidden = true; try { enterB.focus({ preventScroll: true }); } catch (e) {} }
    }

    function frame(now) {
      if (!alive) return;
      requestAnimationFrame(frame);
      if (hiddenAt) return;
      const t = typeof window.__introT === 'number' ? window.__introT : HOLD != null ? HOLD : (now - t0 - paused) / 1000;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
      c.drawImage(bg, 0, 0, W, H);
      const L = layout();
      title(t);
      PEOPLE.forEach((_, i) => { const u = t - (FIRST + i * STEP); if (u > -0.1 && u < LEN + 0.1) chapter(i, u, L); });
      gallery(t);
    }
    const go = () => { t0 = performance.now(); requestAnimationFrame(frame); };
    if (document.fonts && document.fonts.load) Promise.race([Promise.all([document.fonts.load('400 40px "Source Serif 4"'), document.fonts.load('italic 400 20px "Source Serif 4"'), document.fonts.load('600 20px "Source Serif 4"')]), new Promise((r) => setTimeout(r, 1200))]).then(go, go);
    else go();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
