/* Fresh Economics and Business: the entrance film. About half a minute, in 3D, once a visit.
   A long gallery hall: polished floor, panelled walls, gilt frames under picture lights, three chandeliers. The camera
   walks the hall and stops at six people whose ideas built the subject. Each has a gilt oval frame holding a carved
   cameo (a laurel wreath round their initials: their faces are not drawn), a brass name plate, and beside it a framed
   sheet on which their idea draws itself in ink. At the end of the hall the subject's name hangs in a great frame.
     Economics: a marble gallery with oxblood damask. Smith, Ricardo, Marshall, Keynes, Nash, Solow.
     Business:  a walnut-panelled hall with a parquet floor. Pacioli, Taylor, Ford, Schumpeter, Henderson, Porter.
   The numbers on the sheets are the published ones (Smith's pins, Ricardo's hours, Taylor's tons, Ford's minutes);
   the sheets for Marshall, Keynes, Solow, Schumpeter and the growth-share matrix are textbook shapes, and Schumpeter's
   waves are marked as illustrative.
   Drawing: WebGL2, 4x multisampling into a half-float target, picture lights as spotlights, the floor reflects the
   hall (drawn a second time, mirrored), dust in the light, bloom, a filmic tone curve, vignette and grain. Every
   texture is painted at load on 2D canvases: there are no image files. Without WebGL2, or for people who ask for
   reduced motion, the page simply opens. Click, tap or press a key to skip.
   Testing: ?salonT=12.5 holds one moment; window.__salonDT sets a fixed time step (for filming).
   The page adds the class "salon-on" to <html> in its <head> when the film should play; salon.css then hides the
   page behind a dark cover until the film starts or a timeout passes. */
(function () {
  'use strict';
  const root = document.documentElement, me = document.currentScript;
  const SUBJ = me && me.dataset.subject === 'business' ? 'business' : 'economics';
  const BASE = me && me.src ? new URL('.', me.src).href : '../salon/';
  const FREEZE = /[?&]salonT=([\d.]+)/.exec(location.search);
  window.SalonIntro = { subject: SUBJ, playing: false, done: false };
  if (!root.classList.contains('salon-on') && !FREEZE) { window.SalonIntro.done = true; return; }
  const KEY = 'salon.' + SUBJ;
  try { sessionStorage.setItem(KEY, '1'); } catch (e) {}

  /* ---------------- who hangs on the walls ---------------- */
  const PEOPLE = {
    economics: {
      title: 'Economics', kicker: 'EcBiz', motto: 'How people, firms and nations choose',
      people: [
        { name: 'Adam Smith', years: '1723 – 1790', work: 'The Wealth of Nations, 1776', mono: 'AS', draw: dSmith,
          line: 'Ten workers who divide the work make about 48,000 pins a day; one alone could hardly make twenty.' },
        { name: 'David Ricardo', years: '1772 – 1823', work: 'Principles of Political Economy and Taxation, 1817', mono: 'DR', draw: dRicardo,
          line: 'A country that is better at everything still gains by trading what it is relatively best at.' },
        { name: 'Alfred Marshall', years: '1842 – 1924', work: 'Principles of Economics, 1890', mono: 'AM', draw: dMarshall,
          line: 'Price is set where supply meets demand, like the two blades of a pair of scissors.' },
        { name: 'John Maynard Keynes', years: '1883 – 1946', work: 'The General Theory of Employment, Interest and Money, 1936', mono: 'JMK', draw: dKeynes,
          line: 'When spending falls short, output falls with it; new spending can raise income several times over.' },
        { name: 'John Nash', years: '1928 – 2015', work: 'Equilibrium Points in n-Person Games, 1950', mono: 'JN', draw: dNash,
          line: 'In equilibrium no one gains by changing only their own choice, even when all would gain together.' },
        { name: 'Robert Solow', years: '1924 – 2023', work: 'A Contribution to the Theory of Economic Growth, 1956', mono: 'RS', draw: dSolow,
          line: 'Saving builds capital, but capital wears out; lasting growth has to come from better technology.' }
      ]
    },
    business: {
      title: 'Business', kicker: 'EcBiz', motto: 'How enterprises are counted, run and led',
      people: [
        { name: 'Luca Pacioli', years: 'c. 1447 – 1517', work: 'Summa de arithmetica, 1494', mono: 'LP', draw: dPacioli,
          line: 'The first printed account of double entry: every amount is written twice, so the books always balance.' },
        { name: 'Frederick Winslow Taylor', years: '1856 – 1915', work: 'The Principles of Scientific Management, 1911', mono: 'FWT', draw: dTaylor,
          line: 'Time each task with a stopwatch and find one best way; he claimed output per worker nearly quadrupled.' },
        { name: 'Henry Ford', years: '1863 – 1947', work: 'The moving assembly line, Highland Park, 1913', mono: 'HF', draw: dFord,
          line: 'A moving line cut the time to assemble a Model T chassis from about twelve and a half hours to about an hour and a half.' },
        { name: 'Joseph Schumpeter', years: '1883 – 1950', work: 'Capitalism, Socialism and Democracy, 1942', mono: 'JS', draw: dSchumpeter,
          line: 'Innovation destroys old industries as it builds new ones: creative destruction.' },
        { name: 'Bruce Henderson', years: '1915 – 1992', work: 'The growth-share matrix, Boston Consulting Group, 1970', mono: 'BH', draw: dBCG,
          line: 'Place each business by how fast its market grows and how much of it the firm holds, then decide where to invest.' },
        { name: 'Michael Porter', years: 'born 1947', work: 'How Competitive Forces Shape Strategy, 1979', mono: 'MP', draw: dPorter,
          line: 'An industry’s profits are shaped by five forces, not by its rivals alone.' }
      ]
    }
  }[SUBJ];

  /* ---------------- the overlay ---------------- */
  const el = document.createElement('div');
  el.id = 'salon'; el.className = 'salon salon-' + SUBJ;
  el.innerHTML = '<canvas class="salon-gl" aria-hidden="true"></canvas>' +
    '<div class="salon-title" aria-hidden="true"><p class="salon-kicker"></p><p class="salon-h"></p><p class="salon-motto"></p></div>' +
    '<div class="salon-cap" aria-hidden="true"><p class="salon-name"></p><p class="salon-work"></p><p class="salon-line"></p></div>' +
    '<button type="button" class="salon-skip">Skip introduction</button>';
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), titleEl = el.querySelector('.salon-title'), capEl = el.querySelector('.salon-cap');
  titleEl.querySelector('.salon-kicker').textContent = PEOPLE.kicker;
  titleEl.querySelector('.salon-h').textContent = PEOPLE.title;
  titleEl.querySelector('.salon-motto').textContent = PEOPLE.motto;
  window.SalonIntro.playing = true;
  let ended = false, alive = true, gl = null, raf = 0;
  function finish(fast) {
    if (ended) return; ended = true; alive = false; cancelAnimationFrame(raf);
    el.classList.add('salon-out'); root.classList.remove('salon-on');
    removeEventListener('keydown', onKey, true);
    setTimeout(() => {
      try { const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {}
      el.remove(); window.SalonIntro.playing = false; window.SalonIntro.done = true; window.dispatchEvent(new Event('salon-done'));
    }, fast ? 260 : 1000);
  }
  const onKey = (e) => { if (e.key === 'Tab') return; e.preventDefault(); e.stopPropagation(); finish(true); };
  el.addEventListener('pointerdown', (e) => { if (!e.target.closest('.salon-skip')) finish(true); });
  el.querySelector('.salon-skip').addEventListener('click', () => finish(true));
  if (!FREEZE) addEventListener('keydown', onKey, true);
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !FREEZE) { finish(true); return; }
  try { gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  if (!gl) { finish(true); return; }
  cv.addEventListener('webglcontextlost', () => finish(true));

  /* ---------------- fonts, then everything else ---------------- */
  const SERIF = '"Salon Cormorant", "Cormorant Garamond", Georgia, "Times New Roman", serif', CAPS = '"Salon Cinzel", Cinzel, "Trajan Pro", Georgia, serif';
  const faces = [['Salon Cormorant', 'cormorant-garamond-latin-500-normal.woff2', { weight: '500' }], ['Salon Cormorant', 'cormorant-garamond-latin-600-normal.woff2', { weight: '600' }],
    ['Salon Cormorant', 'cormorant-garamond-latin-500-italic.woff2', { weight: '500', style: 'italic' }], ['Salon Cinzel', 'cinzel-latin-500-normal.woff2', { weight: '500' }], ['Salon Cinzel', 'cinzel-latin-600-normal.woff2', { weight: '600' }]];
  const loads = faces.map(([fam, file, d]) => { try { const f = new FontFace(fam, 'url(' + BASE + 'fonts/' + file + ')', d); document.fonts.add(f); return f.load().catch(() => null); } catch (e) { return Promise.resolve(null); } });
  Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 2500))]).then(() => { if (!ended) { try { build(); } catch (e) { console.warn('[salon]', e); finish(true); } } });

  /* ---------------- painting helpers (2D canvas) ---------------- */
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const st = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
  const INK = '#2c1f14', INK2 = 'rgba(44,31,20,0.5)', GILT = '#94681d', RED = '#8b2b1d', BLUE = '#2a4767';
  function font(x, size, kind, weight, italic) { x.font = (italic ? 'italic ' : '') + (weight || 500) + ' ' + size + 'px ' + (kind === 'caps' ? CAPS : SERIF); }
  function text(x, s, px, py, size, o) {
    o = o || {}; font(x, size, o.caps ? 'caps' : 'serif', o.weight, o.italic);
    x.textAlign = o.align || 'left'; x.textBaseline = o.base || 'alphabetic'; x.fillStyle = o.color || INK; x.globalAlpha = o.alpha == null ? 1 : o.alpha;
    x.fillText(s, px, py); x.globalAlpha = 1;
  }
  function path(x, pts, p, w, color, dash) {      // a polyline drawn up to the fraction p of its length
    if (p <= 0) return;
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let left = L * Math.min(1, p);
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && left > 0; i++) {
      const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), f = Math.min(1, left / d);
      x.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); left -= d;
    }
    x.lineWidth = (w || 3) * 1.7; x.strokeStyle = color || INK; x.lineCap = 'round'; x.lineJoin = 'round'; x.setLineDash(dash || []); x.stroke(); x.setLineDash([]);
  }
  function arrow(x, a, b, p, w, color) {
    if (p <= 0) return;
    const e = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p]; path(x, [a, e], 1, w, color);
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 24;
    x.beginPath(); x.moveTo(e[0], e[1]); x.lineTo(e[0] - h * Math.cos(an - 0.4), e[1] - h * Math.sin(an - 0.4)); x.lineTo(e[0] - h * Math.cos(an + 0.4), e[1] - h * Math.sin(an + 0.4)); x.closePath(); x.fillStyle = color || INK; x.fill();
  }
  const fn = (f, a, b, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; o.push(f(t)); } return o; };
  function axes(x, B, p, xl, yl) {   // B = [x0, y0 (top), w, h]
    arrow(x, [B[0], B[1] + B[3]], [B[0] + B[2] + 30, B[1] + B[3]], st(p, 0, 0.2), 3);
    arrow(x, [B[0], B[1] + B[3]], [B[0], B[1] - 30], st(p, 0, 0.2), 3);
    text(x, xl, B[0] + B[2] + 26, B[1] + B[3] + 46, 34, { italic: true, align: 'right', alpha: st(p, 0.1, 0.25) });
    text(x, yl, B[0] - 18, B[1] - 40, 34, { italic: true, align: 'left', alpha: st(p, 0.1, 0.25) });
  }
  function heading(x, s, p) { text(x, s, 600, 92, 46, { italic: true, align: 'center', color: '#3a2716', alpha: st(p, 0, 0.15) }); path(x, [[420, 116], [780, 116]], st(p, 0.02, 0.2), 1.5, GILT); }
  function ring(x, cx, cy, r, p, color, w) { if (p <= 0) return; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); x.lineWidth = (w || 3) * 1.6; x.strokeStyle = color || GILT; x.stroke(); }

  /* ---------------- the six sheets for each subject ---------------- */
  function dSmith(x, p) {
    heading(x, 'The pin factory, by Smith’s own count', p);
    const x0 = 360, w = 700, L = (v) => x0 + w * Math.log10(v) / 4;
    path(x, [[x0, 660], [x0 + w, 660]], st(p, 0.05, 0.25), 2.5);
    [1, 10, 100, 1000, 10000].forEach((v, i) => { path(x, [[L(v), 660], [L(v), 676]], st(p, 0.1, 0.25), 2); text(x, v.toLocaleString('en-GB'), L(v), 712, 30, { align: 'center', alpha: st(p, 0.15, 0.3) }); });
    const bar = (y, v, a, b, col, lab, val) => {
      const f = st(p, a, b), e = x0 + (L(v) - x0) * f;
      text(x, lab, x0 - 24, y + 52, 38, { align: 'right', alpha: st(p, a - 0.1, a) });
      if (f > 0) { x.fillStyle = col; x.globalAlpha = 0.85; x.fillRect(x0, y, Math.max(3, e - x0), 76); x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = 1.5; x.strokeRect(x0, y, Math.max(3, e - x0), 76); }
      text(x, val, e + 18, y + 50, 36, { italic: true, alpha: st(p, b - 0.05, b + 0.1) });
    };
    bar(250, 18, 0.25, 0.45, '#b59a6a', 'Working alone', 'fewer than 20');
    bar(430, 4800, 0.4, 0.8, GILT, 'In a team of ten', '4,800 each');
    text(x, 'Pins made per worker in a day (each step is ten times the last)', 600, 790, 31, { italic: true, align: 'center', color: '#5b4632', alpha: st(p, 0.75, 0.95) });
  }
  function dRicardo(x, p) {
    heading(x, 'Ricardo’s example: hours of labour for one unit', p);
    const cx = [420, 640, 860], cy = [300, 430, 560];
    path(x, [[300, 360], [950, 360]], st(p, 0.05, 0.2), 2); path(x, [[300, 490], [950, 490]], st(p, 0.08, 0.22), 1.2, INK2);
    path(x, [[530, 250], [530, 620]], st(p, 0.05, 0.2), 2); path(x, [[750, 250], [750, 620]], st(p, 0.08, 0.22), 1.2, INK2);
    text(x, 'Cloth', cx[1], cy[0] + 20, 42, { align: 'center', caps: false, weight: 600, alpha: st(p, 0.12, 0.25) });
    text(x, 'Wine', cx[2], cy[0] + 20, 42, { align: 'center', weight: 600, alpha: st(p, 0.12, 0.25) });
    text(x, 'England', cx[0] - 10, cy[1] + 14, 42, { align: 'center', weight: 600, alpha: st(p, 0.15, 0.28) });
    text(x, 'Portugal', cx[0] - 10, cy[2] + 14, 42, { align: 'center', weight: 600, alpha: st(p, 0.15, 0.28) });
    [[100, 120], [90, 80]].forEach((r, i) => r.forEach((v, j) => text(x, String(v), cx[j + 1], cy[i + 1] + 16, 52, { align: 'center', alpha: st(p, 0.25 + 0.05 * (i * 2 + j), 0.4 + 0.05 * (i * 2 + j)) })));
    ring(x, cx[1], cy[1], 52, st(p, 0.5, 0.65), GILT, 4); ring(x, cx[2], cy[2], 52, st(p, 0.55, 0.7), GILT, 4);
    arrow(x, [1000, 420], [1000, 560], st(p, 0.68, 0.82), 3, RED); text(x, 'cloth', 1020, 500, 32, { italic: true, color: RED, alpha: st(p, 0.75, 0.85) });
    arrow(x, [1080, 560], [1080, 420], st(p, 0.72, 0.86), 3, BLUE); text(x, 'wine', 1100, 500, 32, { italic: true, color: BLUE, alpha: st(p, 0.78, 0.88) });
    text(x, 'Portugal is better at both, yet each gains by making what it gives up least for.', 600, 720, 31, { italic: true, align: 'center', color: '#5b4632', alpha: st(p, 0.8, 0.98) });
  }
  function dMarshall(x, p) {
    heading(x, 'Supply and demand', p);
    const B = [250, 190, 700, 480], P = (u, v) => [B[0] + u * B[2], B[1] + (1 - v) * B[3]];
    axes(x, B, p, 'Quantity', 'Price');
    path(x, fn((u) => P(u, 0.92 - 0.82 * u), 0.05, 0.95, 30), st(p, 0.2, 0.5), 4, BLUE);
    path(x, fn((u) => P(u, 0.1 + 0.82 * u), 0.05, 0.95, 30), st(p, 0.35, 0.65), 4, RED);
    text(x, 'Demand', P(0.95, 0.12)[0] + 12, P(0.95, 0.12)[1] + 8, 36, { italic: true, color: BLUE, alpha: st(p, 0.45, 0.55) });
    text(x, 'Supply', P(0.95, 0.88)[0] + 12, P(0.95, 0.88)[1] + 8, 36, { italic: true, color: RED, alpha: st(p, 0.6, 0.7) });
    const E = P(0.5, 0.51);
    path(x, [[E[0], E[1]], [B[0], E[1]]], st(p, 0.68, 0.8), 2, INK2, [10, 8]); path(x, [[E[0], E[1]], [E[0], B[1] + B[3]]], st(p, 0.68, 0.8), 2, INK2, [10, 8]);
    if (p > 0.66) { x.beginPath(); x.arc(E[0], E[1], 10, 0, 7); x.fillStyle = GILT; x.fill(); }
    text(x, 'P*', B[0] - 20, E[1] + 12, 36, { align: 'right', italic: true, alpha: st(p, 0.75, 0.85) });
    text(x, 'Q*', E[0], B[1] + B[3] + 42, 36, { align: 'center', italic: true, alpha: st(p, 0.75, 0.85) });
    text(x, 'equilibrium', E[0] + 22, E[1] - 18, 32, { italic: true, color: GILT, alpha: st(p, 0.8, 0.95) });
  }
  function dKeynes(x, p) {
    heading(x, 'The Keynesian cross', p);
    const B = [250, 170, 640, 500], P = (Y, E) => [B[0] + Y / 800 * B[2], B[1] + B[3] - E / 800 * B[3]];
    axes(x, B, p, 'Income, Y', 'Planned spending');
    path(x, [P(0, 0), P(760, 760)], st(p, 0.15, 0.4), 2.5, INK2); text(x, 'spending = income', P(700, 760)[0] - 10, P(700, 760)[1] - 6, 28, { italic: true, align: 'right', color: '#5b4632', alpha: st(p, 0.35, 0.45) });
    path(x, [P(0, 100), P(780, 685)], st(p, 0.3, 0.52), 4, BLUE); path(x, [P(0, 150), P(780, 735)], st(p, 0.55, 0.75), 4, RED);
    text(x, 'C + I + G', P(780, 685)[0] + 10, P(780, 685)[1] + 30, 30, { italic: true, color: BLUE, alpha: st(p, 0.45, 0.55) });
    text(x, '+ 50', P(0, 150)[0] + 14, P(0, 150)[1] - 10, 30, { italic: true, color: RED, alpha: st(p, 0.6, 0.7) });
    [[400, 0.5], [600, 0.78]].forEach(([Y, a]) => { path(x, [P(Y, Y), P(Y, 0)], st(p, a, a + 0.1), 2, INK2, [10, 8]); if (p > a) { const q = P(Y, Y); x.beginPath(); x.arc(q[0], q[1], 9, 0, 7); x.fillStyle = GILT; x.fill(); } text(x, String(Y), P(Y, 0)[0], B[1] + B[3] + 40, 30, { align: 'center', alpha: st(p, a + 0.05, a + 0.15) }); });
    text(x, 'Spending up 50, income up 200: the multiplier 1 ÷ (1 − 0.75) = 4', 600, 760, 31, { italic: true, align: 'center', color: '#5b4632', alpha: st(p, 0.85, 0.99) });
  }
  function dNash(x, p) {
    heading(x, 'The prisoner’s dilemma (years in prison: A, B)', p);
    const X = [480, 760], Y = [330, 520], w = 260, h = 170;
    text(x, 'B stays silent', X[0], 220, 32, { align: 'center', italic: true, alpha: st(p, 0.08, 0.2) }); text(x, 'B confesses', X[1], 220, 32, { align: 'center', italic: true, alpha: st(p, 0.08, 0.2) });
    text(x, 'A silent', 330, Y[0] + 10, 32, { align: 'right', italic: true, alpha: st(p, 0.1, 0.22) }); text(x, 'A confesses', 330, Y[1] + 10, 32, { align: 'right', italic: true, alpha: st(p, 0.1, 0.22) });
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const a = st(p, 0.05 + 0.04 * (i + j), 0.25 + 0.04 * (i + j)); if (a > 0) { x.globalAlpha = a; x.strokeStyle = INK; x.lineWidth = 2; x.strokeRect(X[j] - w / 2, Y[i] - h / 2, w, h); x.globalAlpha = 1; } }
    const pay = [[[1, 1], [3, 0]], [[0, 3], [2, 2]]];
    pay.forEach((r, i) => r.forEach((v, j) => text(x, v[0] + ',  ' + v[1], X[j], Y[i] + 18, 50, { align: 'center', alpha: st(p, 0.28 + 0.05 * (i * 2 + j), 0.42 + 0.05 * (i * 2 + j)) })));
    arrow(x, [X[0], Y[0] + 50], [X[0], Y[1] - 50], st(p, 0.55, 0.68), 3, RED); arrow(x, [X[1], Y[0] + 50], [X[1], Y[1] - 50], st(p, 0.58, 0.7), 3, RED);
    arrow(x, [X[0] + 80, Y[0] - 40], [X[1] - 80, Y[0] - 40], st(p, 0.62, 0.74), 3, BLUE); arrow(x, [X[0] + 80, Y[1] - 40], [X[1] - 80, Y[1] - 40], st(p, 0.64, 0.76), 3, BLUE);
    ring(x, X[1], Y[1], 112, st(p, 0.76, 0.9), GILT, 5);
    text(x, 'Each does better by confessing, whatever the other does, so both confess, though both would rather stay silent.', 600, 730, 28, { italic: true, align: 'center', color: '#5b4632', alpha: st(p, 0.85, 0.99) });
  }
  function dSolow(x, p) {
    heading(x, 'The Solow model', p);
    const B = [250, 170, 680, 500], P = (k, y) => [B[0] + k / 100 * B[2], B[1] + B[3] - y / 14 * B[3]];
    axes(x, B, p, 'Capital per worker, k', 'Per worker');
    path(x, fn((k) => P(k, 2.2 * Math.pow(k, 0.4)), 0.5, 100, 60), st(p, 0.2, 0.45), 4, INK); text(x, 'output', P(100, 13.9)[0] - 6, P(100, 13.9)[1] - 14, 30, { italic: true, align: 'right', alpha: st(p, 0.4, 0.5) });
    path(x, fn((k) => P(k, 0.66 * Math.pow(k, 0.4)), 0.5, 100, 60), st(p, 0.4, 0.62), 4, BLUE); text(x, 'saving', P(100, 4.2)[0] + 8, P(100, 4.2)[1] + 10, 30, { italic: true, color: BLUE, alpha: st(p, 0.58, 0.68) });
    path(x, [P(0, 0), P(100, 6.31)], st(p, 0.55, 0.75), 4, RED); text(x, 'wear and growth', P(100, 6.31)[0] + 8, P(100, 6.31)[1] - 6, 30, { italic: true, color: RED, alpha: st(p, 0.7, 0.8) });
    const k = 50, q = P(k, 0.0631 * k);
    path(x, [q, P(k, 0)], st(p, 0.75, 0.85), 2, INK2, [10, 8]); if (p > 0.74) { x.beginPath(); x.arc(q[0], q[1], 10, 0, 7); x.fillStyle = GILT; x.fill(); }
    text(x, 'k*, the steady state', P(k, 0)[0], B[1] + B[3] + 42, 32, { italic: true, align: 'center', color: GILT, alpha: st(p, 0.82, 0.95) });
  }
  function dPacioli(x, p) {
    heading(x, 'Double entry: each amount written twice', p);
    const T = (cx, name, dr, cr, a) => {
      text(x, name, cx, 230, 40, { align: 'center', weight: 600, alpha: st(p, a, a + 0.1) });
      path(x, [[cx - 150, 250], [cx + 150, 250]], st(p, a, a + 0.12), 3); path(x, [[cx, 250], [cx, 470]], st(p, a + 0.05, a + 0.17), 3);
      text(x, 'Dr', cx - 75, 290, 28, { align: 'center', italic: true, color: '#6b5640', alpha: st(p, a + 0.08, a + 0.15) }); text(x, 'Cr', cx + 75, 290, 28, { align: 'center', italic: true, color: '#6b5640', alpha: st(p, a + 0.08, a + 0.15) });
      dr.forEach((s, i) => text(x, s[0], cx - 75, 350 + i * 56, 38, { align: 'center', color: s[1] || INK, alpha: st(p, s[2], s[2] + 0.1) }));
      cr.forEach((s, i) => text(x, s[0], cx + 75, 350 + i * 56, 38, { align: 'center', color: s[1] || INK, alpha: st(p, s[2], s[2] + 0.1) }));
    };
    T(250, 'Cash', [['1,000', BLUE, 0.3]], [['400', RED, 0.55]], 0.08);
    T(600, 'Capital', [], [['1,000', BLUE, 0.32]], 0.12);
    T(950, 'Equipment', [['400', RED, 0.57]], [], 0.16);
    text(x, 'The owner puts in 1,000 cash; 400 of it buys equipment.', 600, 560, 31, { italic: true, align: 'center', color: '#5b4632', alpha: st(p, 0.62, 0.75) });
    text(x, 'Assets 600 + 400  =  Liabilities 0  +  Equity 1,000', 600, 660, 44, { align: 'center', weight: 600, color: GILT, alpha: st(p, 0.78, 0.95) });
  }
  function dTaylor(x, p) {
    heading(x, 'Scientific management: the stopwatch', p);
    const cx = 290, cy = 430, r = 150;
    ring(x, cx, cy, r, st(p, 0, 0.2), INK, 5); path(x, [[cx, cy - r - 4], [cx, cy - r - 36]], st(p, 0.1, 0.2), 8); path(x, [[cx - 30, cy - r - 40], [cx + 30, cy - r - 40]], st(p, 0.12, 0.22), 8);
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, l = i % 5 ? 10 : 22; path(x, [[cx + Math.sin(a) * (r - 8), cy - Math.cos(a) * (r - 8)], [cx + Math.sin(a) * (r - 8 - l), cy - Math.cos(a) * (r - 8 - l)]], st(p, 0.15, 0.3), i % 5 ? 1.5 : 3); }
    const a = p * Math.PI * 2 * 1.5; path(x, [[cx, cy], [cx + Math.sin(a) * (r - 30), cy - Math.cos(a) * (r - 30)]], st(p, 0.15, 0.2), 4, RED);
    const bar = (y, v, lab, a0, col) => { const f = st(p, a0, a0 + 0.3), w = v / 50 * 420 * f; text(x, lab, 520, y - 14, 34, { italic: true, alpha: st(p, a0 - 0.05, a0 + 0.05) }); if (f > 0) { x.fillStyle = col; x.globalAlpha = 0.85; x.fillRect(520, y, w, 64); x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = 1.5; x.strokeRect(520, y, w, 64); } text(x, v === 12.5 ? '12½ tons' : '47½ tons', 520 + w + 14, y + 44, 36, { alpha: st(p, a0 + 0.25, a0 + 0.35) }); };
    bar(320, 12.5, 'Before', 0.35, '#b59a6a'); bar(480, 47.5, 'After his methods', 0.5, GILT);
    text(x, 'Pig iron loaded per man per day, as Taylor reported it (1899)', 600, 700, 31, { italic: true, align: 'center', color: '#5b4632', alpha: st(p, 0.82, 0.98) });
  }
  function dFord(x, p) {
    heading(x, 'The moving assembly line', p);
    path(x, [[140, 360], [1060, 360]], st(p, 0, 0.15), 5); path(x, [[140, 380], [1060, 380]], st(p, 0, 0.15), 2, INK2);
    for (let i = 0; i < 7; i++) { const sx = 200 + i * 135; path(x, [[sx, 280], [sx, 345]], st(p, 0.08 + i * 0.02, 0.15 + i * 0.02), 2, INK2); text(x, String(i + 1), sx, 268, 28, { align: 'center', italic: true, color: '#6b5640', alpha: st(p, 0.1 + i * 0.02, 0.2 + i * 0.02) }); }
    const cx = 160 + 850 * st(p, 0.15, 0.85), parts = Math.floor(st(p, 0.15, 0.85) * 7);
    if (p > 0.12) { x.fillStyle = '#3d3026'; x.fillRect(cx, 318, 120, 30); for (let i = 0; i < parts; i++) { x.fillStyle = i % 2 ? GILT : '#6b4d2c'; x.fillRect(cx + 8 + i * 15, 300 - (i % 3) * 6, 12, 18 + (i % 3) * 6); } x.beginPath(); x.arc(cx + 22, 352, 13, 0, 7); x.arc(cx + 98, 352, 13, 0, 7); x.fillStyle = INK; x.fill(); }
    const bar = (y, mins, lab, a0, col, val) => { const f = st(p, a0, a0 + 0.3), w = mins / 750 * 760 * f; text(x, lab, 140, y - 14, 32, { italic: true, alpha: st(p, a0 - 0.05, a0 + 0.05) }); if (f > 0) { x.fillStyle = col; x.globalAlpha = 0.85; x.fillRect(140, y, w, 54); x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = 1.5; x.strokeRect(140, y, w, 54); } text(x, val, 140 + w + 14, y + 38, 34, { alpha: st(p, a0 + 0.25, a0 + 0.35) }); };
    bar(500, 750, 'Chassis at fixed stands, 1913', 0.3, '#b59a6a', '12 h 30 min'); bar(640, 93, 'On the moving line, 1914', 0.5, GILT, '1 h 33 min');
    text(x, 'Time to assemble one Model T chassis', 600, 780, 31, { italic: true, align: 'center', color: '#5b4632', alpha: st(p, 0.85, 0.99) });
  }
  function dSchumpeter(x, p) {
    heading(x, 'Creative destruction (illustrative)', p);
    const B = [180, 180, 840, 470], P = (u, v) => [B[0] + u * B[2], B[1] + B[3] - v * B[3]];
    axes(x, B, p, 'Time', 'Size of each industry');
    const waves = [['Water and textiles', 0.0, '#7a5a35'], ['Steam and railways', 0.22, BLUE], ['Electricity', 0.44, RED], ['Cars and oil', 0.66, GILT]];
    waves.forEach(([lab, c, col], i) => {
      const f = (u) => { const z = (u - c - 0.16) / 0.11; return 0.85 * Math.exp(-z * z / 2) / (1 + Math.exp(-(u - c - 0.08) * 30)) * 1.15; };
      path(x, fn((u) => P(u, f(u)), Math.max(0.01, c - 0.02), Math.min(1, c + 0.45), 50), st(p, 0.15 + i * 0.14, 0.4 + i * 0.14), 4, col);
      text(x, lab, P(c + 0.17, 0.92)[0], P(c + 0.17, 0.92)[1] - 4 - (i % 2) * 34, 28, { italic: true, align: 'center', color: col, alpha: st(p, 0.3 + i * 0.14, 0.4 + i * 0.14) });
    });
    text(x, 'Each new wave of innovation grows as it drains the one before.', 600, 760, 31, { italic: true, align: 'center', color: '#5b4632', alpha: st(p, 0.82, 0.98) });
  }
  function dBCG(x, p) {
    heading(x, 'The growth-share matrix', p);
    const X0 = 300, Y0 = 170, W = 640, H = 500;
    path(x, [[X0, Y0], [X0 + W, Y0], [X0 + W, Y0 + H], [X0, Y0 + H], [X0, Y0]], st(p, 0, 0.25), 3);
    path(x, [[X0 + W / 2, Y0], [X0 + W / 2, Y0 + H]], st(p, 0.1, 0.25), 2, INK2); path(x, [[X0, Y0 + H / 2], [X0 + W, Y0 + H / 2]], st(p, 0.1, 0.25), 2, INK2);
    const q = [['Stars', 0, 0, GILT], ['Question marks', 1, 0, BLUE], ['Cash cows', 0, 1, '#4f6b3a'], ['Dogs', 1, 1, '#7a5a35']];
    q.forEach(([s, i, j, col], k) => { text(x, s, X0 + W / 4 + i * W / 2, Y0 + 62 + j * H / 2, 42, { align: 'center', weight: 600, color: col, alpha: st(p, 0.25 + k * 0.07, 0.38 + k * 0.07) }); });
    [[0.18, 0.28, 46, GILT], [0.33, 0.36, 30, GILT], [0.68, 0.22, 34, BLUE], [0.8, 0.38, 22, BLUE], [0.22, 0.72, 58, '#4f6b3a'], [0.7, 0.78, 30, '#7a5a35']].forEach(([u, v, r, col], k) => {
      const a = st(p, 0.55 + k * 0.05, 0.65 + k * 0.05); if (a <= 0) return;
      x.globalAlpha = a * 0.75; x.beginPath(); x.arc(X0 + u * W, Y0 + v * H + 30, r * a, 0, 7); x.fillStyle = col; x.fill(); x.globalAlpha = 1;
    });
    text(x, 'Market share: high  ←  → low', X0 + W / 2, Y0 + H + 52, 32, { italic: true, align: 'center', alpha: st(p, 0.2, 0.35) });
    x.save(); x.translate(X0 - 40, Y0 + H / 2); x.rotate(-Math.PI / 2); text(x, 'Market growth', 0, 0, 32, { italic: true, align: 'center', alpha: st(p, 0.2, 0.35) }); x.restore();
  }
  function dPorter(x, p) {
    heading(x, 'Five competitive forces', p);
    const box = (cx, cy, w, h, l1, l2, a, col) => { const f = st(p, a, a + 0.15); if (f <= 0) return; x.globalAlpha = f; x.fillStyle = 'rgba(148,104,29,0.10)'; x.fillRect(cx - w / 2, cy - h / 2, w, h); x.strokeStyle = col || INK; x.lineWidth = 2.5; x.strokeRect(cx - w / 2, cy - h / 2, w, h); x.globalAlpha = 1; text(x, l1, cx, cy - 4, 32, { align: 'center', weight: 600, alpha: f }); text(x, l2, cx, cy + 34, 30, { align: 'center', italic: true, alpha: f }); };
    box(600, 440, 330, 130, 'Rivalry among', 'existing firms', 0.05, GILT);
    box(600, 215, 330, 100, 'Threat of', 'new entrants', 0.25); box(600, 665, 330, 100, 'Threat of', 'substitutes', 0.35);
    box(200, 440, 270, 110, 'Power of', 'suppliers', 0.45); box(1000, 440, 270, 110, 'Power of', 'buyers', 0.55);
    arrow(x, [600, 266], [600, 372], st(p, 0.4, 0.5), 3, RED); arrow(x, [600, 614], [600, 508], st(p, 0.5, 0.6), 3, RED);
    arrow(x, [336, 440], [432, 440], st(p, 0.6, 0.7), 3, RED); arrow(x, [864, 440], [768, 440], st(p, 0.68, 0.78), 3, RED);
  }

  /* ---------------- textures painted at load ---------------- */
  const ECON = SUBJ === 'economics';
  function noiseStrokes(x, w, h, n, cols, len, wid, alpha) {
    for (let i = 0; i < n; i++) { const px = rand() * w, py = rand() * h, a = rand() * Math.PI * 2, l = len * (0.4 + rand()); x.strokeStyle = cols[(rand() * cols.length) | 0]; x.globalAlpha = alpha * (0.3 + rand() * 0.7); x.lineWidth = wid * (0.5 + rand()); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 0.6) * l * 0.5, py + Math.sin(a + 0.6) * l * 0.5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    x.globalAlpha = 1;
  }
  function texWall() {      // economics: oxblood damask; business: walnut with green leather panels
    const c = canvas(512, 512), x = c.getContext('2d');
    if (ECON) {
      x.fillStyle = '#4d0f14'; x.fillRect(0, 0, 512, 512);
      const motif = (ox, oy, s, col, a) => {
        x.save(); x.translate(ox, oy); x.scale(s, s); x.globalAlpha = a; x.fillStyle = col;
        for (const m of [1, -1]) { x.save(); x.scale(m, 1); x.beginPath(); x.moveTo(0, -120); x.bezierCurveTo(40, -100, 70, -60, 40, -20); x.bezierCurveTo(90, -30, 110, 20, 70, 50); x.bezierCurveTo(50, 70, 20, 60, 12, 40); x.bezierCurveTo(30, 80, 20, 110, 0, 128); x.lineTo(0, -120); x.fill(); x.beginPath(); x.ellipse(70, -70, 14, 26, -0.6, 0, 7); x.fill(); x.beginPath(); x.ellipse(95, 85, 10, 20, 0.8, 0, 7); x.fill(); x.restore(); }
        x.restore(); x.globalAlpha = 1;
      };
      for (const [ox, oy] of [[128, 128], [384, 384], [384, -128], [-128, 384], [640, 384], [384, 640], [128, 640], [640, 128], [-128, 128], [128, -128]]) motif(ox, oy, 0.95, '#6a1a20', 0.95);
      for (const [ox, oy] of [[384, 128], [128, 384], [-128, -128], [640, 640], [640, -128], [-128, 640]]) motif(ox, oy, 0.55, '#5c151b', 0.9);
      noiseStrokes(x, 512, 512, 900, ['#3a0a0e', '#6e1d24'], 14, 1, 0.25);
    } else {
      const g = x.createLinearGradient(0, 0, 512, 0); g.addColorStop(0, '#3a2414'); g.addColorStop(0.5, '#4a2e19'); g.addColorStop(1, '#3a2414'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
      noiseStrokes(x, 512, 512, 1600, ['#2a170c', '#5a3820', '#6a4426'], 160, 1.2, 0.3);
      x.fillStyle = '#17321f'; x.fillRect(64, 64, 384, 384);                      // a green leather panel inside walnut stiles
      const lg = x.createRadialGradient(256, 200, 20, 256, 256, 300); lg.addColorStop(0, 'rgba(60,110,70,0.25)'); lg.addColorStop(1, 'rgba(0,0,0,0.25)'); x.fillStyle = lg; x.fillRect(64, 64, 384, 384);
      x.strokeStyle = '#a07a3a'; x.lineWidth = 3; x.strokeRect(76, 76, 360, 360); x.strokeStyle = 'rgba(0,0,0,0.5)'; x.lineWidth = 8; x.strokeRect(60, 60, 392, 392);
    }
    return c;
  }
  function texWainscot() {
    const c = canvas(512, 256), x = c.getContext('2d');
    const base = ECON ? ['#2b160c', '#3b2112', '#4a2b17'] : ['#2a180c', '#3a2312', '#4c2f18'];
    x.fillStyle = base[1]; x.fillRect(0, 0, 512, 256); noiseStrokes(x, 512, 256, 1400, base, 140, 1.2, 0.35);
    const p = (x0, y0, w, h) => { const g = x.createLinearGradient(x0, y0, x0, y0 + h); g.addColorStop(0, 'rgba(255,220,170,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); x.fillStyle = g; x.fillRect(x0, y0, w, h); x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = 6; x.strokeRect(x0, y0, w, h); x.strokeStyle = 'rgba(214,170,90,0.55)'; x.lineWidth = 2; x.strokeRect(x0 + 10, y0 + 10, w - 20, h - 20); };
    p(36, 40, 440, 176);
    return c;
  }
  function texFloor() {
    const c = canvas(1024, 1024), x = c.getContext('2d');
    if (ECON) {                     // marble chequer, two tiles each way
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const dark = (i + j) % 2 === 1, x0 = i * 512, y0 = j * 512;
        x.fillStyle = dark ? '#151213' : '#e9e2d4'; x.fillRect(x0, y0, 512, 512);
        x.save(); x.beginPath(); x.rect(x0, y0, 512, 512); x.clip();
        for (let v = 0; v < 26; v++) {              // veins
          let px = x0 + rand() * 512, py = y0 + rand() * 512, a = rand() * 6.28; x.beginPath(); x.moveTo(px, py);
          for (let s = 0; s < 30; s++) { a += (rand() - 0.5) * 0.6; px += Math.cos(a) * 18; py += Math.sin(a) * 18; x.lineTo(px, py); }
          x.strokeStyle = dark ? 'rgba(200,190,175,' + (0.05 + rand() * 0.15) + ')' : 'rgba(90,80,70,' + (0.05 + rand() * 0.18) + ')'; x.lineWidth = 0.6 + rand() * 2.2; x.stroke();
        }
        x.restore();
        x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3; x.strokeRect(x0 + 1.5, y0 + 1.5, 509, 509);
      }
    } else {                        // herringbone oak parquet
      x.fillStyle = '#5b3a1e'; x.fillRect(0, 0, 1024, 1024);
      const L = 256, Wd = 64;
      for (let k = -8; k < 24; k++) for (let m = -4; m < 12; m++) {
        for (const dir of [0, 1]) {
          x.save(); x.translate(m * 2 * Wd * 2 + k * Wd + (dir ? Wd : 0), k * Wd + m * 0); x.rotate(dir ? -Math.PI / 4 : Math.PI / 4);
          const tone = 40 + rand() * 30, g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `hsl(28,45%,${tone * 0.55}%)`); g.addColorStop(1, `hsl(30,42%,${tone * 0.62}%)`);
          x.fillStyle = g; x.fillRect(0, 0, L, Wd); x.strokeStyle = 'rgba(20,10,4,0.6)'; x.lineWidth = 2; x.strokeRect(0, 0, L, Wd);
          x.globalAlpha = 0.25; for (let s = 0; s < 6; s++) { x.strokeStyle = rand() < 0.5 ? '#2a170b' : '#8a5b31'; x.beginPath(); const yy = rand() * Wd; x.moveTo(0, yy); x.bezierCurveTo(L * 0.3, yy + rand() * 6 - 3, L * 0.6, yy + rand() * 6 - 3, L, yy); x.stroke(); } x.globalAlpha = 1;
          x.restore();
        }
      }
    }
    return c;
  }
  function texCeiling() {
    const c = canvas(512, 512), x = c.getContext('2d');
    x.fillStyle = ECON ? '#d8cbb0' : '#2d1b0e'; x.fillRect(0, 0, 512, 512);
    if (!ECON) noiseStrokes(x, 512, 512, 900, ['#24150a', '#3d2614'], 120, 1.2, 0.3);
    const g = x.createLinearGradient(0, 60, 0, 452); g.addColorStop(0, ECON ? '#b8a787' : '#1a0f07'); g.addColorStop(1, ECON ? '#e2d6bd' : '#3a2414');
    x.fillStyle = g; x.fillRect(60, 60, 392, 392); x.strokeStyle = ECON ? '#a88a46' : '#8a6a30'; x.lineWidth = 6; x.strokeRect(60, 60, 392, 392); x.lineWidth = 2; x.strokeRect(90, 90, 332, 332);
    x.beginPath(); x.arc(256, 256, 60, 0, 7); x.strokeStyle = ECON ? '#b79a52' : '#8a6a30'; x.lineWidth = 4; x.stroke();
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; x.beginPath(); x.ellipse(256 + Math.cos(a) * 82, 256 + Math.sin(a) * 82, 16, 7, a, 0, 7); x.fillStyle = ECON ? '#c4a865' : '#7a5a2a'; x.fill(); }
    return c;
  }
  function texMarblePilaster() {
    const c = canvas(256, 1024), x = c.getContext('2d');
    if (ECON) { x.fillStyle = '#ece4d3'; x.fillRect(0, 0, 256, 1024); for (let v = 0; v < 18; v++) { let px = rand() * 256, py = rand() * 1024, a = 1.57 + (rand() - 0.5); x.beginPath(); x.moveTo(px, py); for (let s = 0; s < 30; s++) { a += (rand() - 0.5) * 0.5; px += Math.cos(a) * 20; py += Math.sin(a) * 20; x.lineTo(px, py); } x.strokeStyle = 'rgba(120,100,80,' + (0.05 + rand() * 0.15) + ')'; x.lineWidth = 1 + rand() * 2; x.stroke(); } }
    else { x.fillStyle = '#3e2616'; x.fillRect(0, 0, 256, 1024); noiseStrokes(x, 256, 1024, 900, ['#2a170b', '#5a3820'], 200, 1.2, 0.3); }
    x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 4; for (const xx of [56, 100, 156, 200]) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, 1024); x.stroke(); }   // flutes
    return c;
  }
  function texCameo(person, i) {          // the portrait: a carved cameo in an oval, on a dark painted ground
    const c = canvas(768, 1024), x = c.getContext('2d');
    x.save(); x.beginPath(); x.ellipse(384, 512, 384, 512, 0, 0, 7); x.clip();
    const grounds = ECON ? [['#1b2a22', '#0b1410'], ['#2a1d12', '#120b06'], ['#1d2230', '#0b0d14']] : [['#1a2620', '#0a120e'], ['#2b1a10', '#120a05'], ['#262019', '#0e0b08']];
    const gc = grounds[i % 3], g = x.createRadialGradient(300, 330, 40, 384, 512, 600); g.addColorStop(0, gc[0]); g.addColorStop(1, gc[1]); x.fillStyle = g; x.fillRect(0, 0, 768, 1024);
    noiseStrokes(x, 768, 1024, 1500, ['rgba(255,240,210,0.6)', 'rgba(0,0,0,0.8)', gc[0]], 60, 6, 0.07);
    // the cameo: a sardonyx oval with an ivory relief
    x.shadowColor = 'rgba(0,0,0,0.7)'; x.shadowBlur = 40; x.shadowOffsetY = 18;
    const sg = x.createRadialGradient(340, 420, 30, 384, 520, 300); sg.addColorStop(0, '#9a4a2c'); sg.addColorStop(1, '#4a1a10'); x.fillStyle = sg;
    x.beginPath(); x.ellipse(384, 520, 250, 320, 0, 0, 7); x.fill(); x.shadowColor = 'transparent';
    x.lineWidth = 14; x.strokeStyle = '#c99a45'; x.stroke(); x.lineWidth = 3; x.strokeStyle = '#f3d88f'; x.beginPath(); x.ellipse(384, 520, 238, 308, 0, 0, 7); x.stroke();
    const ivory = (fn2) => { x.save(); x.shadowColor = 'rgba(40,10,0,0.75)'; x.shadowBlur = 6; x.shadowOffsetX = 3; x.shadowOffsetY = 5; x.fillStyle = '#efe4cc'; fn2(); x.restore(); };
    // a laurel wreath
    for (const side of [-1, 1]) for (let k = 0; k < 13; k++) {
      const a = Math.PI * (0.62 + 0.055 * k), px = 384 + side * Math.cos(a) * 190, py = 560 + Math.sin(a) * -230 + 40;
      ivory(() => { x.translate(px, py); x.rotate(side * (a - Math.PI / 2) + (side > 0 ? 0.5 : -0.5)); x.beginPath(); x.ellipse(0, 0, 11, 28, 0, 0, 7); x.fill(); });
    }
    ivory(() => { x.beginPath(); x.arc(384, 760, 12, 0, 7); x.fill(); });
    // the monogram
    ivory(() => { font(x, person.mono.length > 2 ? 132 : 170, 'caps', 600); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(person.mono, 384, 500); });
    ivory(() => { font(x, 40, 'caps', 500); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(person.years.replace('c. ', 'c. '), 384, 650); });
    // varnish: a soft light from the upper left
    const v = x.createRadialGradient(250, 260, 10, 384, 512, 700); v.addColorStop(0, 'rgba(255,240,210,0.10)'); v.addColorStop(0.6, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)'); x.fillStyle = v; x.fillRect(0, 0, 768, 1024);
    x.restore();
    return c;
  }
  function texPlaque(person) {
    const c = canvas(1024, 300), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#d9b46a'); g.addColorStop(0.45, '#b48a3e'); g.addColorStop(1, '#7a5a24'); x.fillStyle = g; x.fillRect(0, 0, 1024, 300);
    noiseStrokes(x, 1024, 300, 600, ['rgba(255,240,200,0.5)', 'rgba(60,40,10,0.5)'], 300, 0.8, 0.15);
    x.strokeStyle = 'rgba(60,40,10,0.7)'; x.lineWidth = 6; x.strokeRect(14, 14, 996, 272);
    const eng = (s, y, size, kind, italic) => { font(x, size, kind, 600, italic); x.textAlign = 'center'; x.fillStyle = 'rgba(255,240,200,0.55)'; x.fillText(s, 512, y + 2); x.fillStyle = '#2d1e0b'; x.fillText(s, 512, y); };
    eng(person.name.toUpperCase(), 112, person.name.length > 18 ? 50 : 60, 'caps');
    eng(person.years, 172, 40, 'serif');
    eng(person.work.length > 52 ? person.work.replace(/^(.{0,50}\S*)\s.*?(\d{4})$/, '$1 …, $2') : person.work, 236, 36, 'serif', true);
    return c;
  }
  function texCrest() {
    const c = canvas(1600, 1000), x = c.getContext('2d');
    const g = x.createRadialGradient(800, 420, 50, 800, 500, 900); g.addColorStop(0, ECON ? '#5e1219' : '#173424'); g.addColorStop(1, ECON ? '#24060a' : '#08140d'); x.fillStyle = g; x.fillRect(0, 0, 1600, 1000);
    noiseStrokes(x, 1600, 1000, 2000, ['rgba(0,0,0,0.6)', 'rgba(255,220,180,0.25)'], 40, 3, 0.08);
    x.strokeStyle = '#c99a45'; x.lineWidth = 6; x.strokeRect(70, 70, 1460, 860); x.lineWidth = 2; x.strokeRect(96, 96, 1408, 808);
    const gold = (s, y, size, kind, italic, w) => { font(x, size, kind, w || 600, italic); x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 12; x.shadowOffsetY = 6; const gg = x.createLinearGradient(0, y - size, 0, y); gg.addColorStop(0, '#f6dc94'); gg.addColorStop(0.55, '#c99a45'); gg.addColorStop(1, '#8a6422'); x.fillStyle = gg; x.fillText(s, 800, y); x.shadowColor = 'transparent'; };
    gold(PEOPLE.kicker.toUpperCase(), 300, 64, 'caps', false, 500);
    gold(PEOPLE.title.toUpperCase(), 520, 190, 'caps');
    x.strokeStyle = '#c99a45'; x.lineWidth = 2; x.beginPath(); x.moveTo(520, 600); x.lineTo(1080, 600); x.stroke();
    gold(PEOPLE.motto, 700, 64, 'serif', true, 500);
    return c;
  }
  const parchment = (() => {
    const c = canvas(1200, 860), x = c.getContext('2d');
    const g = x.createRadialGradient(600, 380, 80, 600, 430, 800); g.addColorStop(0, '#e9dab8'); g.addColorStop(1, '#cdb88c'); x.fillStyle = g; x.fillRect(0, 0, 1200, 860);
    noiseStrokes(x, 1200, 860, 2500, ['rgba(120,90,40,0.5)', 'rgba(255,250,235,0.7)'], 30, 2, 0.08);
    x.strokeStyle = 'rgba(120,80,30,0.55)'; x.lineWidth = 3; x.strokeRect(36, 36, 1128, 788); x.lineWidth = 1; x.strokeRect(48, 48, 1104, 764);
    const v = x.createRadialGradient(600, 430, 300, 600, 430, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(70,40,10,0.35)'); x.fillStyle = v; x.fillRect(0, 0, 1200, 860);
    return c;
  })();
  function paintSheet(cnv, person, p) { const x = cnv.getContext('2d'); x.drawImage(parchment, 0, 0); person.draw(x, p); }

  /* ---------------- geometry ---------------- */
  function Mesh() { return { v: [], i: [] }; }
  function quad(m, o, ax, ay, n, w, h, uv) {   // centre o, unit axes, size w × h; uv = [u0, v0, u1, v1]
    const b = m.v.length / 8, U = uv || [0, 0, 1, 1];
    [[-0.5, -0.5, U[0], U[1]], [0.5, -0.5, U[2], U[1]], [0.5, 0.5, U[2], U[3]], [-0.5, 0.5, U[0], U[3]]].forEach(([sx, sy, u, v]) => m.v.push(o[0] + ax[0] * sx * w + ay[0] * sy * h, o[1] + ax[1] * sx * w + ay[1] * sy * h, o[2] + ax[2] * sx * w + ay[2] * sy * h, n[0], n[1], n[2], u, v));
    m.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  function box(m, c, s, k) {   // centre, size; uv in metres × k
    k = k || 1;
    const F = [[[1, 0, 0], [0, 0, -1], [0, 1, 0], s[2], s[1], s[0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], s[2], s[1], s[0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1], s[0], s[2], s[1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1], s[0], s[2], s[1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0], s[0], s[1], s[2]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], s[0], s[1], s[2]]];
    F.forEach(([n, ax, ay, w, h, d]) => quad(m, [c[0] + n[0] * d / 2, c[1] + n[1] * d / 2, c[2] + n[2] * d / 2], ax, ay, n, w, h, [0, 0, w * k, h * k]));
  }
  function sweep(m, pathPts, prof, o, R, U, N) {   // a profile swept round a closed path in the plane (R, U), standing out along N
    const P = pathPts.length, Q = prof.length, b = m.v.length / 8;
    let acc = 0;
    for (let i = 0; i <= P; i++) {
      const a = pathPts[(i - 1 + P) % P], p = pathPts[i % P], q = pathPts[(i + 1) % P];
      let tx = q[0] - a[0], ty = q[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const nx = ty, ny = -tx;                                   // outward, for an anticlockwise path
      if (i > 0) acc += Math.hypot(p[0] - pathPts[(i - 1) % P][0], p[1] - pathPts[(i - 1) % P][1]);
      for (let j = 0; j < Q; j++) {
        const [r, d] = prof[j], pa = prof[Math.max(0, j - 1)], pb = prof[Math.min(Q - 1, j + 1)];
        let dr = pb[0] - pa[0], dd = pb[1] - pa[1]; const l = Math.hypot(dr, dd) || 1; dr /= l; dd /= l;
        const er = -dd, ed = dr;                                  // the profile's normal, in (outward, depth)
        const X = p[0] + nx * r, Y = p[1] + ny * r;
        m.v.push(o[0] + R[0] * X + U[0] * Y + N[0] * d, o[1] + R[1] * X + U[1] * Y + N[1] * d, o[2] + R[2] * X + U[2] * Y + N[2] * d,
          R[0] * nx * er + U[0] * ny * er + N[0] * ed, R[1] * nx * er + U[1] * ny * er + N[1] * ed, R[2] * nx * er + U[2] * ny * er + N[2] * ed, acc * 8, j / (Q - 1));
      }
    }
    for (let i = 0; i < P; i++) for (let j = 0; j < Q - 1; j++) { const a = b + i * Q + j, c2 = a + Q; m.i.push(a, c2, a + 1, a + 1, c2, c2 + 1); }
  }
  const ellipse = (rx, ry, n) => fn((t) => [Math.cos(t) * rx, Math.sin(t) * ry], 0, Math.PI * 2 * (n - 1) / n, n - 1);
  function rrect(w, h, r, n) { const o = []; const cs = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 0.5], [-w / 2 + r, -h / 2 + r, 1], [w / 2 - r, -h / 2 + r, 1.5]]; cs.forEach(([cx, cy, a0]) => { for (let i = 0; i <= n; i++) { const a = (a0 + 0.5 * i / n) * Math.PI; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }); return o; }
  // a gilt frame's cross-section: (outward offset, depth) from the inner lip to the outer edge, in metres
  const GILT_PROFILE = [[-0.02, 0.0], [-0.02, 0.025], [0.0, 0.04], [0.02, 0.06], [0.035, 0.075], [0.05, 0.07], [0.065, 0.085], [0.085, 0.11], [0.11, 0.125], [0.135, 0.115], [0.155, 0.1], [0.17, 0.11], [0.19, 0.12], [0.21, 0.105], [0.23, 0.075], [0.245, 0.06], [0.26, 0.04], [0.27, 0.0]];
  function sphere(m, c, r, n) {
    const b = m.v.length / 8;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n * 2; j++) { const th = Math.PI * i / n, ph = Math.PI * 2 * j / (n * 2), nx = Math.sin(th) * Math.cos(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.sin(ph); m.v.push(c[0] + nx * r, c[1] + ny * r, c[2] + nz * r, nx, ny, nz, j / (n * 2), i / n); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { const a = b + i * (n * 2 + 1) + j, d = a + n * 2 + 1; m.i.push(a, d, a + 1, a + 1, d, d + 1); }
  }

  /* ---------------- the hall ---------------- */
  const HW = 4.0, HH = 6.2, Z0 = -3, ZS = 5.2, DZ = 6.2, N6 = PEOPLE.people.length, ZE = ZS + DZ * (N6 - 1) + 6.4;
  const stations = PEOPLE.people.map((pp, i) => { const side = i % 2 ? 1 : -1; return { side, z: ZS + DZ * i, x: side * (HW - 0.02) }; });

  function build() {
    if (ended) return;
    seed = SUBJ === 'economics' ? 11 : 23;
    const progs = setupGL(); if (!progs) { finish(true); return; }
    const T = makeTextures();
    const meshes = makeMeshes(T);
    const lights = makeLights();
    run(progs, meshes, lights, T);
  }

  /* ---------------- WebGL ---------------- */
  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT;
uniform mat4 uVP; uniform float uMirror;
out vec3 vW; out vec3 vN; out vec2 vT; out float vY;
void main() {
  vW = aP; vN = aN; vT = aT;
  vec3 p = aP; p.y *= uMirror; vY = p.y;
  gl_Position = uVP * vec4(p, 1.0);
}`;
  const FS = `#version 300 es
precision highp float;
in vec3 vW; in vec3 vN; in vec2 vT; in float vY;
uniform sampler2D uTex; uniform int uKind; uniform vec3 uTint; uniform vec2 uUV; uniform float uSpec, uShin, uAlpha, uMirror, uFog, uEmit;
uniform vec3 uEye; uniform vec4 uLP[16]; uniform vec3 uLC[16]; uniform vec4 uLD[16]; uniform int uNL; uniform vec3 uAmbA, uAmbB;
out vec4 o;
void main() {
  if (uMirror < 0.0 && vY > 0.002) discard;
  vec3 N = normalize(vN), V = normalize(uEye - vW);
  vec4 tx = uKind == 1 || uKind == 3 ? vec4(1.0) : texture(uTex, vT * uUV);
  if (tx.a < 0.5) discard;
  vec3 alb = tx.rgb * uTint;
  if (uKind == 3) { o = vec4(alb * uEmit, 1.0); return; }
  float metal = 0.0;
  if (uKind == 1) {                       // gilding: carved beads and leaves picked out along the moulding, a little wear
    float band = vT.y;
    float bead = smoothstep(0.25, 0.3, band) * (1.0 - smoothstep(0.38, 0.43, band)) * (0.5 + 0.5 * sin(vT.x * 26.0));
    float leaf = smoothstep(0.5, 0.55, band) * (1.0 - smoothstep(0.75, 0.8, band)) * (0.5 + 0.5 * sin(vT.x * 13.0 + sin(vT.x * 6.5) * 2.0)) * (0.5 + 0.5 * sin(band * 60.0));
    alb = uTint * (0.72 + 0.35 * bead + 0.25 * leaf) * (0.92 + 0.08 * sin(vT.x * 3.1 + band * 9.0));
    N = normalize(N + 0.18 * vec3(sin(vT.x * 26.0), cos(vT.x * 13.0), 0.0) * (bead + leaf));
    metal = 1.0;
  }
  vec3 diff = vec3(0.0), spec = vec3(0.0);
  for (int i = 0; i < 16; i++) {
    if (i >= uNL) break;
    vec3 L = uLP[i].xyz - vW; float d = length(L); L /= d;
    float att = 1.0 / (1.0 + d * d / (uLP[i].w * uLP[i].w));
    float cone = uLD[i].w < -0.5 ? 1.0 : smoothstep(uLD[i].w, uLD[i].w + 0.18, dot(-L, uLD[i].xyz));
    float nl = max(dot(N, L), 0.0) * att * cone;
    diff += uLC[i] * nl;
    vec3 H = normalize(L + V);
    spec += uLC[i] * pow(max(dot(N, H), 0.0), uShin) * att * cone * (uShin + 8.0) / 25.0;
  }
  vec3 amb = mix(uAmbA, uAmbB, N.y * 0.5 + 0.5);
  vec3 col;
  if (metal > 0.5) {
    vec3 R = reflect(-V, N);
    vec3 env = mix(vec3(0.04, 0.025, 0.012), vec3(0.7, 0.5, 0.28), smoothstep(-0.3, 0.9, R.y)) * 0.32;
    col = alb * (diff * 0.35 + amb * 1.2) + alb * (spec * uSpec + env);
  } else {
    col = alb * (diff + amb) + spec * uSpec;
  }
  float dist = length(uEye - vW);
  col = mix(col, vec3(0.02, 0.012, 0.008), 1.0 - exp(-dist * uFog));
  if (uMirror < 0.0) col *= 0.62;
  o = vec4(col, uAlpha);
}`;
  const VSD = `#version 300 es
precision highp float;
uniform mat4 uVP; uniform float uTime, uPx; uniform vec4 uLP[16]; uniform vec3 uLC[16]; uniform int uNL;
out vec3 vC;
uint hs(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float rn(uint i, uint s) { return float(hs(i * 0x9e3779b1u + hs(s)) >> 8) * (1.0 / 16777216.0); }
void main() {
  uint id = uint(gl_VertexID);
  int li = int(id % uint(max(uNL, 1)));
  vec3 c = uLP[li].xyz;
  vec3 p = c + vec3(rn(id, 1u) - 0.5, -rn(id, 2u) * 2.6, rn(id, 3u) - 0.5) * vec3(1.6, 1.0, 1.6);
  p += vec3(sin(uTime * 0.21 + rn(id, 4u) * 9.0), sin(uTime * 0.13 + rn(id, 5u) * 9.0) * 0.6, cos(uTime * 0.17 + rn(id, 6u) * 9.0)) * 0.18;
  vec4 cl = uVP * vec4(p, 1.0);
  gl_Position = cl;
  float d = max(cl.w, 0.1);
  gl_PointSize = clamp(0.012 * uPx / d, 1.0, 6.0);
  float tw = 0.5 + 0.5 * sin(uTime * (0.8 + rn(id, 7u)) + rn(id, 8u) * 6.28);
  vC = uLC[li] * 0.05 * tw / (1.0 + length(p - c));
}`;
  const FSD = `#version 300 es
precision mediump float;
in vec3 vC; out vec4 o;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q); if (d > 1.0) discard; o = vec4(vC * exp(-d * 3.0), 0.0); }`;
  const QV = `#version 300 es
out vec2 v;
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); v = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const DOWN = `#version 300 es
precision mediump float;
uniform sampler2D uT; uniform vec2 uTx; uniform float uKnee; in vec2 v; out vec4 o;
void main() { vec3 c = (texture(uT, v + uTx * vec2(-1.0, -1.0)).rgb + texture(uT, v + uTx * vec2(1.0, -1.0)).rgb + texture(uT, v + uTx * vec2(-1.0, 1.0)).rgb + texture(uT, v + uTx).rgb) * 0.25; o = vec4(max(c - uKnee, 0.0), 1.0); }`;
  const UP = `#version 300 es
precision mediump float;
uniform sampler2D uT, uAdd; uniform vec2 uTx; in vec2 v; out vec4 o;
void main() {
  vec3 c = texture(uT, v).rgb * 4.0 + (texture(uT, v + vec2(uTx.x, 0.0)).rgb + texture(uT, v - vec2(uTx.x, 0.0)).rgb + texture(uT, v + vec2(0.0, uTx.y)).rgb + texture(uT, v - vec2(0.0, uTx.y)).rgb) * 2.0
    + texture(uT, v + uTx).rgb + texture(uT, v - uTx).rgb + texture(uT, v + vec2(uTx.x, -uTx.y)).rgb + texture(uT, v + vec2(-uTx.x, uTx.y)).rgb;
  o = vec4(c / 16.0 + texture(uAdd, v).rgb, 1.0);
}`;
  const COMP = `#version 300 es
precision mediump float;
uniform sampler2D uS, uBl; uniform float uExpo, uBloom, uFade, uSeed; uniform vec2 uRes; in vec2 v; out vec4 o;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec3 c = texture(uS, v).rgb + texture(uBl, v).rgb * uBloom;
  c = aces(c * uExpo);
  c = pow(c, vec3(0.94, 0.97, 1.03));                    // a warm grade
  vec2 q = v - 0.5; q.x *= uRes.x / uRes.y;
  c *= 1.0 - 0.55 * smoothstep(0.35, 1.05, length(q));    // vignette
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uSeed) * 43758.5453) - 0.5) * 0.018;
  o = vec4(c * uFade, 1.0);
}`;

  function setupGL() {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn('[salon] shader', gl.getShaderInfoLog(o)); return null; } return o; };
    const pr = (a, b) => { const x = sh(gl.VERTEX_SHADER, a), y = sh(gl.FRAGMENT_SHADER, b); if (!x || !y) return null; const p = gl.createProgram(); gl.attachShader(p, x); gl.attachShader(p, y); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('[salon] link', gl.getProgramInfoLog(p)); return null; } const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(p, i); u[f.name.replace(/\[0\]$/, '')] = gl.getUniformLocation(p, f.name); } return { p, u }; };
    const S = pr(VS, FS), D = pr(VSD, FSD), PD = pr(QV, DOWN), PU = pr(QV, UP), PC = pr(QV, COMP);
    return S && D && PD && PU && PC ? { S, D, PD, PU, PC } : null;
  }
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
  function tex(c, repeat) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  function makeTextures() {
    const T = { wall: tex(texWall(), true), wains: tex(texWainscot(), true), floor: tex(texFloor(), true), ceil: tex(texCeiling(), true), pil: tex(texMarblePilaster(), true), crest: tex(texCrest()), white: tex(canvas(4, 4)) };
    T.cameo = PEOPLE.people.map((pp, i) => tex(texCameo(pp, i)));
    T.plaque = PEOPLE.people.map((pp) => tex(texPlaque(pp)));
    T.sheetCanvas = PEOPLE.people.map(() => canvas(1200, 860));
    T.sheet = PEOPLE.people.map((pp, i) => { paintSheet(T.sheetCanvas[i], pp, 0); return tex(T.sheetCanvas[i]); });
    T.sheetP = PEOPLE.people.map(() => 0);
    return T;
  }
  function upload(m) {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW);
    for (const [loc, n, off] of [[0, 3, 0], [1, 3, 12], [2, 2, 24]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 32, off); }
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(m.i), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, n: m.i.length };
  }
  function makeMeshes(T) {
    const L = [], add = (m, mat) => L.push(Object.assign(upload(m), mat));
    const len = ZE - Z0, zc = (ZE + Z0) / 2;
    const GOLD = ECON ? [1.0, 0.74, 0.34] : [0.95, 0.7, 0.33];
    // floor (drawn last, over its reflection), ceiling, walls
    const floor = Mesh(); quad(floor, [0, 0, zc], [1, 0, 0], [0, 0, -1], [0, 1, 0], HW * 2, len, [0, 0, HW, len / 2]);
    const ceil = Mesh(); quad(ceil, [0, HH, zc], [1, 0, 0], [0, 0, 1], [0, -1, 0], HW * 2, len, [0, 0, HW * 2 / 2.4, len / 2.4]);
    add(ceil, { kind: 0, tex: T.ceil, tint: [1, 1, 1], uv: [1, 1], spec: 0.05, shin: 10 });
    const walls = Mesh(), wains = Mesh();
    for (const s of [-1, 1]) {
      quad(walls, [s * HW, (HH + 1.2) / 2, zc], [0, 0, -s], [0, 1, 0], [-s, 0, 0], len, HH - 1.2, [0, 0, len / 1.4, (HH - 1.2) / 1.4]);
      quad(wains, [s * HW, 0.6, zc], [0, 0, -s], [0, 1, 0], [-s, 0, 0], len, 1.2, [0, 0, len / 2.4, 1]);
    }
    quad(walls, [0, (HH + 1.2) / 2, ZE], [-1, 0, 0], [0, 1, 0], [0, 0, -1], HW * 2, HH - 1.2, [0, 0, HW * 2 / 1.4, (HH - 1.2) / 1.4]);
    quad(wains, [0, 0.6, ZE], [-1, 0, 0], [0, 1, 0], [0, 0, -1], HW * 2, 1.2, [0, 0, HW * 2 / 2.4, 1]);
    quad(walls, [0, HH / 2, Z0], [1, 0, 0], [0, 1, 0], [0, 0, 1], HW * 2, HH, [0, 0, HW * 2 / 1.4, HH / 1.4]);
    add(walls, { kind: 0, tex: T.wall, tint: [1, 1, 1], uv: [1, 1], spec: ECON ? 0.12 : 0.2, shin: 18 });
    add(wains, { kind: 0, tex: T.wains, tint: [1, 1, 1], uv: [1, 1], spec: 0.3, shin: 30 });
    // gilt: chair rail, cornice, skirting, pilaster capitals, frames, chandeliers, picture lights
    const gilt = Mesh();
    for (const s of [-1, 1]) {
      box(gilt, [s * (HW - 0.03), 1.2, zc], [0.08, 0.07, len], 2); box(gilt, [s * (HW - 0.05), HH - 0.12, zc], [0.14, 0.18, len], 2); box(gilt, [s * (HW - 0.06), HH - 0.32, zc], [0.06, 0.05, len], 2);
      box(gilt, [s * (HW - 0.02), 0.08, zc], [0.06, 0.16, len], 2);
    }
    box(gilt, [0, 1.2, ZE - 0.03], [HW * 2, 0.07, 0.08], 2); box(gilt, [0, HH - 0.12, ZE - 0.05], [HW * 2, 0.18, 0.14], 2);
    const pil = Mesh();
    const pz = [Z0 + 1.6]; for (let i = -1; i < N6; i++) pz.push(ZS + DZ * i + 4.35); pz.push(ZE - 1.0);
    for (const z of pz) for (const s of [-1, 1]) {
      box(pil, [s * (HW - 0.08), HH / 2, z], [0.16, HH, 0.5], 1);
      box(gilt, [s * (HW - 0.12), HH - 0.5, z], [0.22, 0.26, 0.6], 3); box(gilt, [s * (HW - 0.12), 0.25, z], [0.22, 0.3, 0.6], 3);
    }
    add(pil, { kind: 0, tex: T.pil, tint: [1, 1, 1], uv: [1, 0.3], spec: ECON ? 0.5 : 0.3, shin: 50 });
    const canv = [];
    stations.forEach((s, i) => {
      const N = [-s.side, 0, 0], R = [0, 0, s.side], U = [0, 1, 0];          // facing into the hall; R runs along the wall
      const oP = [s.x - 0.03 * s.side, 2.95, s.z], oD = [s.x - 0.03 * s.side, 2.8, s.z + 2.3];
      // the portrait: an oval gilt frame
      sweep(gilt, ellipse(0.66, 0.88, 120), GILT_PROFILE, [oP[0] - N[0] * 0.0, oP[1], oP[2]], R, U, N);
      const cm = Mesh(); quad(cm, [oP[0] + N[0] * 0.02, oP[1], oP[2]], R, U, N, 1.36, 1.8); canv.push([cm, { kind: 2, tex: T.cameo[i], tint: [1, 1, 1], uv: [1, 1], spec: 0.35, shin: 40 }]);
      // its plaque
      const pm = Mesh(); box(pm, [oP[0] + N[0] * 0.015, 1.62, oP[2]], [Math.abs(N[0]) > 0 ? 0.03 : 0.66, 0.2, Math.abs(N[0]) > 0 ? 0.66 : 0.03]);
      add(pm, { kind: 1, tex: T.white, tint: GOLD, uv: [1, 1], spec: 1.2, shin: 60 });
      const pq = Mesh(); quad(pq, [oP[0] + N[0] * 0.032, 1.62, oP[2]], R, U, N, 0.62, 0.18); canv.push([pq, { kind: 2, tex: T.plaque[i], tint: [1, 1, 1], uv: [1, 1], spec: 0.9, shin: 60 }]);
      // the sheet beside it, in a rectangular gilt frame
      sweep(gilt, rrect(2.0, 1.44, 0.04, 4), GILT_PROFILE.map(([r, d]) => [r * 0.75, d * 0.8]), oD, R, U, N);
      const sm = Mesh(); quad(sm, [oD[0] + N[0] * 0.02, oD[1], oD[2]], R, U, N, 2.04, 1.48); canv.push([sm, { kind: 2, tex: T.sheet[i], tint: [1, 1, 1], uv: [1, 1], spec: 0.15, shin: 20, sheet: i }]);
      // picture lights: brass bars above each frame
      for (const [o, w] of [[oP, 0.7], [oD, 1.3]]) { box(gilt, [o[0] + N[0] * 0.18, o[1] + (o === oP ? 1.12 : 1.0), o[2]], [Math.abs(N[0]) > 0 ? 0.08 : w, 0.07, Math.abs(N[0]) > 0 ? w : 0.08], 2); box(gilt, [o[0] + N[0] * 0.08, o[1] + (o === oP ? 1.12 : 1.0), o[2]], [0.16, 0.025, 0.03], 2); }
    });
    // the great frame at the end of the hall
    sweep(gilt, rrect(4.2, 2.6, 0.06, 4), GILT_PROFILE.map(([r, d]) => [r * 1.4, d * 1.4]), [0, 3.15, ZE - 0.03], [-1, 0, 0], [0, 1, 0], [0, 0, -1]);
    const cr = Mesh(); quad(cr, [0, 3.15, ZE - 0.05], [-1, 0, 0], [0, 1, 0], [0, 0, -1], 4.24, 2.64); canv.push([cr, { kind: 2, tex: T.crest, tint: [1, 1, 1], uv: [1, 1], spec: 0.3, shin: 30 }]);
    // chandeliers: gilt rings and arms, with glowing candles
    const bulbs = Mesh();
    for (const z of [ZS + DZ * 0.5, ZS + DZ * 2.5, ZS + DZ * 4.5]) {
      for (const [r, y] of [[0.75, 4.6], [0.45, 4.95]]) { sweep(gilt, ellipse(r, r, 48), [[-0.04, 0], [-0.03, 0.03], [0, 0.035], [0.03, 0.03], [0.04, 0], [0.03, -0.03], [0.0, -0.035], [-0.03, -0.03], [-0.04, 0]], [0, y, z], [1, 0, 0], [0, 0, 1], [0, 1, 0]); }
      box(gilt, [0, 5.55, z], [0.05, 1.3, 0.05], 2); sphere(gilt, [0, 4.75, z], 0.12, 10);
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = k % 2 ? 0.45 : 0.75, y = k % 2 ? 4.95 : 4.6; sphere(bulbs, [Math.cos(a) * r, y + 0.13, z + Math.sin(a) * r], 0.035, 6); box(gilt, [Math.cos(a) * r, y + 0.05, z + Math.sin(a) * r], [0.03, 0.1, 0.03], 2); }
    }
    add(gilt, { kind: 1, tex: T.white, tint: GOLD, uv: [1, 1], spec: 1.4, shin: 70 });
    add(bulbs, { kind: 3, tex: T.white, tint: [1.0, 0.78, 0.48], uv: [1, 1], emit: 9 });
    canv.forEach(([m, mat]) => add(m, mat));
    return { list: L, floor: upload(floor), floorMat: { kind: 0, tex: T.floor, tint: [1, 1, 1], uv: [1, 1], spec: ECON ? 1.1 : 0.55, shin: ECON ? 90 : 40 } };
  }
  function makeLights() {
    const L = [];   // [pos(4: xyz + range), colour, dir(4: xyz + cos of the cone's edge, or -1)]
    const warm = ECON ? [1.0, 0.8, 0.55] : [1.0, 0.76, 0.5];
    stations.forEach((s, i) => {
      const n = -s.side;
      L.push([[s.x + n * 0.75, 4.25, s.z], warm.map((c) => c * 1.7), [-n * 0.55, -0.83, 0, 0.78]]);
      L.push([[s.x + n * 0.8, 4.05, s.z + 2.3], warm.map((c) => c * 0.85), [-n * 0.45, -0.89, 0, 0.66]]);
    });
    for (const z of [ZS + DZ * 0.5, ZS + DZ * 2.5]) L.push([[0, 4.9, z], [1.0, 0.75, 0.45].map((c) => c * 1.5), [0, -1, 0, -1]]);
    L.push([[0, 5.0, ZE - 2.2], warm.map((c) => c * 2.6), [0, -0.3, 0.95, 0.55]]);
    return L.slice(0, 16);
  }

  /* ---------------- the walk: where the camera is at each moment ---------------- */
  const OPEN = 3.6, TRAV = 1.5, HOLD = 2.9, ENDT = 4.4;
  const TOTAL = OPEN + N6 * (TRAV + HOLD) + TRAV + ENDT;
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  function holdPose(i, u, aspect) {      // looking at the wall, midway between the portrait and its sheet
    const s = stations[i], mid = s.z + 1.2;
    const tx = Math.tan(fovFor(aspect) / 2) * aspect, d = Math.max(4.4, Math.min(7.3, 2.5 / tx));
    return { e: [s.x - s.side * (d - 0.3 * u), 1.8 + 0.04 * u, mid - 0.15 + 0.3 * u], a: [s.x, 2.72, mid + 0.05 * u] };
  }
  const fovFor = (aspect) => (aspect < 1 ? 1.15 : 0.84);
  function pose(t, aspect) {
    if (t < OPEN) { const u = ease(t / OPEN); return { e: [0, 1.6 + 0.2 * u, Z0 + 0.6 + 3.2 * u], a: [0, 2.6 - 0.2 * u, ZE] }; }
    t -= OPEN;
    for (let i = 0; i <= N6; i++) {
      const prev = i === 0 ? { e: [0, 1.8, Z0 + 3.8], a: [0, 2.4, ZE] } : holdPose(i - 1, 1, aspect);
      if (i === N6) {           // the end: turn to the great frame
        if (t < TRAV) { const u = ease(t / TRAV), mid = { e: [0, 1.85, ZE - 9.2], a: [0, 3.0, ZE] }; return bez(prev, mid, mid, u); }
        t -= TRAV; const u = ease(Math.min(1, t / ENDT)); return { e: [0, 1.85 + 0.25 * u, ZE - 9.2 + 2.6 * u], a: [0, 3.0 + 0.1 * u, ZE] };
      }
      const next = holdPose(i, 0, aspect);
      if (t < TRAV) { const u = ease(t / TRAV), z0 = prev.e[2], z1 = next.e[2], mid = { e: [0, 1.78, (z0 + z1) / 2], a: [stations[i].side * 1.6, 2.4, z1 + 6] }; return bez(prev, mid, next, u); }
      t -= TRAV;
      if (t < HOLD) return holdPose(i, t / HOLD, aspect);
      t -= HOLD;
    }
    return holdPose(N6 - 1, 1, aspect);
  }
  function bez(a, m, b, u) { const q = (k) => lerp(lerp(a[k], m[k], u), lerp(m[k], b[k], u), u); return { e: q('e'), a: q('a') }; }
  function moment(t) {      // which caption, which sheet is drawing
    if (t < OPEN) return { title: t > 0.4 && t < OPEN - 0.2, cap: -1, sheet: -1 };
    let r = t - OPEN;
    for (let i = 0; i < N6; i++) {
      if (r < TRAV + HOLD) { const h = r - TRAV; return { title: false, cap: h > -0.2 && h < HOLD - 0.15 ? i : -1, sheet: i, p: Math.max(0, Math.min(1, (h + 0.5) / 2.6)) }; }
      r -= TRAV + HOLD;
    }
    return { title: false, cap: -1, sheet: -1, end: true };
  }

  /* ---------------- running ---------------- */
  function run(P, M, LIGHTS, T) {
    const hasF = !!gl.getExtension('EXT_color_buffer_float');
    const IF = hasF ? gl.RGBA16F : gl.RGBA8, TY = hasF ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const maxS = gl.getParameter(gl.MAX_SAMPLES) || 0;
    let W = 2, H = 2, scale = 1, msFB = null, msRB = null, dRB = null, rt = null, lv = [];
    function target(w, h) {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, IF, w, h, 0, gl.RGBA, TY, null);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, fb, w, h };
    }
    function targets() {
      [rt, ...lv.flatMap((l) => [l.d, l.u])].forEach((x) => { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.fb); } });
      if (msFB) { gl.deleteFramebuffer(msFB); gl.deleteRenderbuffer(msRB); gl.deleteRenderbuffer(dRB); }
      const samples = Math.min(4, maxS);
      msFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, msFB);
      msRB = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, msRB); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, IF, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msRB);
      dRB = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, dRB); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, dRB);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
      rt = target(W, H); lv = [];
      let w = W, h = H; for (let i = 0; i < 4; i++) { w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); lv.push({ d: target(w, h), u: target(w, h) }); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return true;
    }
    function resize() {
      const cw = cv.clientWidth || innerWidth, ch = cv.clientHeight || innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.3e6 / Math.max(1, cw * ch))) * scale;
      const nw = Math.max(2, Math.round(cw * dpr)), nh = Math.max(2, Math.round(ch * dpr));
      if (nw === W && nh === H && rt) return true;
      W = cv.width = nw; H = cv.height = nh;
      return targets();
    }
    if (!resize()) { finish(true); return; }
    addEventListener('resize', resize);
    const name = capEl.querySelector('.salon-name'), work = capEl.querySelector('.salon-work'), line = capEl.querySelector('.salon-line');
    let capNow = -2;
    function caption(m) {
      titleEl.classList.toggle('on', !!m.title); titleEl.classList.toggle('end', !!m.end);
      if (m.cap === capNow) return; capNow = m.cap;
      if (m.cap < 0) { capEl.classList.remove('on'); return; }
      const pp = PEOPLE.people[m.cap]; name.textContent = pp.name; work.textContent = pp.years + '. ' + pp.work; line.textContent = pp.line;
      capEl.classList.remove('on'); void capEl.offsetWidth; capEl.classList.add('on');
    }
    const flat = (L, k) => { const a = []; L.forEach((l) => a.push(...l[k])); return a; };
    const LP = new Float32Array(flat(LIGHTS.map((l) => [[...l[0], 4.2]]).map((x) => x), 0)), LC = new Float32Array(flat(LIGHTS, 1)), LD = new Float32Array(flat(LIGHTS, 2));
    for (let i = 0; i < LIGHTS.length; i++) { const d = LD.subarray(i * 4, i * 4 + 3), l = Math.hypot(d[0], d[1], d[2]) || 1; d[0] /= l; d[1] /= l; d[2] /= l; }
    const motesVao = gl.createVertexArray();
    let t = 0, last = -1, frames = 0, sum = 0, cut = false, started = performance.now();
    el.classList.add('salon-live');
    function draw() {
      const tt = FREEZE ? (typeof window.__salonT === 'number' ? window.__salonT : +FREEZE[1]) : t;
      const asp = W / H, pz = pose(tt, asp), fov = fovFor(asp);
      const e = pz.e, a = pz.a, zf = norm3([e[0] - a[0], e[1] - a[1], e[2] - a[2]]), xr = norm3(cross3([0, 1, 0], zf)), yu = cross3(zf, xr);
      const V = [xr[0], yu[0], zf[0], 0, xr[1], yu[1], zf[1], 0, xr[2], yu[2], zf[2], 0, -dot3(xr, e), -dot3(yu, e), -dot3(zf, e), 1];
      const f = 1 / Math.tan(fov / 2), nr = 0.05, fr = 120, Pm = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, (2 * fr * nr) / (nr - fr), 0];
      const VP = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += Pm[k * 4 + r] * V[c * 4 + k]; VP[c * 4 + r] = s; }
      const m = moment(tt);
      // the sheet that is drawing itself
      if (m.sheet >= 0 && Math.abs(T.sheetP[m.sheet] - m.p) > 0.004) { T.sheetP[m.sheet] = m.p; paintSheet(T.sheetCanvas[m.sheet], PEOPLE.people[m.sheet], m.p); gl.bindTexture(gl.TEXTURE_2D, T.sheet[m.sheet]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T.sheetCanvas[m.sheet]); gl.generateMipmap(gl.TEXTURE_2D); }
      for (let i = 0; i < N6; i++) if (i < (m.sheet < 0 ? (m.end ? N6 : 0) : m.sheet) && T.sheetP[i] < 1) { T.sheetP[i] = 1; paintSheet(T.sheetCanvas[i], PEOPLE.people[i], 1); gl.bindTexture(gl.TEXTURE_2D, T.sheet[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T.sheetCanvas[i]); gl.generateMipmap(gl.TEXTURE_2D); }
      caption(m);

      gl.bindFramebuffer(gl.FRAMEBUFFER, msFB); gl.viewport(0, 0, W, H);
      gl.clearColor(0.01, 0.006, 0.004, 1); gl.clearDepth(1); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const S = P.S, u = S.u;
      gl.useProgram(S.p);
      gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1i(u.uNL, LIGHTS.length);
      gl.uniform3fv(u.uAmbA, ECON ? [0.05, 0.03, 0.022] : [0.045, 0.03, 0.02]); gl.uniform3fv(u.uAmbB, ECON ? [0.1, 0.075, 0.055] : [0.08, 0.06, 0.04]);
      gl.uniform1f(u.uFog, 0.022); gl.uniform1i(u.uTex, 0); gl.activeTexture(gl.TEXTURE0);
      const drawAll = (mirror) => {
        gl.uniform1f(u.uMirror, mirror); gl.uniform3fv(u.uEye, mirror < 0 ? [e[0], -e[1], e[2]] : e);
        gl.uniform4fv(u.uLP, LP); gl.uniform3fv(u.uLC, LC); gl.uniform4fv(u.uLD, LD);
        for (const ms of M.list) {
          gl.uniform1i(u.uKind, ms.kind); gl.uniform3fv(u.uTint, ms.tint); gl.uniform2fv(u.uUV, ms.uv); gl.uniform1f(u.uSpec, ms.spec || 0); gl.uniform1f(u.uShin, ms.shin || 16); gl.uniform1f(u.uAlpha, 1); gl.uniform1f(u.uEmit, ms.emit || 1);
          gl.bindTexture(gl.TEXTURE_2D, ms.tex); gl.bindVertexArray(ms.vao); gl.drawElements(gl.TRIANGLES, ms.n, gl.UNSIGNED_INT, 0);
        }
      };
      drawAll(-1);                                                       // the hall again, upside down, under the floor
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(u.uMirror, 1); gl.uniform3fv(u.uEye, e); gl.uniform4fv(u.uLP, LP); gl.uniform4fv(u.uLD, LD);
      const fm = M.floorMat; gl.uniform1i(u.uKind, 0); gl.uniform3fv(u.uTint, fm.tint); gl.uniform2fv(u.uUV, fm.uv); gl.uniform1f(u.uSpec, fm.spec); gl.uniform1f(u.uShin, fm.shin); gl.uniform1f(u.uAlpha, ECON ? 0.8 : 0.88);
      gl.bindTexture(gl.TEXTURE_2D, fm.tex); gl.bindVertexArray(M.floor.vao); gl.drawElements(gl.TRIANGLES, M.floor.n, gl.UNSIGNED_INT, 0);
      gl.disable(gl.BLEND);
      drawAll(1);
      // dust in the light
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
      gl.useProgram(P.D.p); gl.uniformMatrix4fv(P.D.u.uVP, false, VP); gl.uniform1f(P.D.u.uTime, tt); gl.uniform1f(P.D.u.uPx, H / (2 * Math.tan(fov / 2)));
      gl.uniform4fv(P.D.u.uLP, LP); gl.uniform3fv(P.D.u.uLC, LC); gl.uniform1i(P.D.u.uNL, LIGHTS.length);
      gl.bindVertexArray(motesVao); gl.drawArrays(gl.POINTS, 0, 2400);
      gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      // resolve the multisampled picture, then bloom and finish it
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msFB); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, rt.fb);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindVertexArray(motesVao);
      let src = rt; gl.useProgram(P.PD.p);
      lv.forEach((l, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, l.d.fb); gl.viewport(0, 0, l.d.w, l.d.h); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform1i(P.PD.u.uT, 0); gl.uniform2f(P.PD.u.uTx, 1 / src.w, 1 / src.h); gl.uniform1f(P.PD.u.uKnee, i ? 0 : 0.55); gl.drawArrays(gl.TRIANGLES, 0, 3); src = l.d; });
      gl.useProgram(P.PU.p);
      for (let i = lv.length - 2; i >= 0; i--) { const lo = i === lv.length - 2 ? lv[i + 1].d : lv[i + 1].u, dst = lv[i].u; gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.viewport(0, 0, dst.w, dst.h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lo.t); gl.uniform1i(P.PU.u.uT, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lv[i].d.t); gl.uniform1i(P.PU.u.uAdd, 1); gl.uniform2f(P.PU.u.uTx, 1 / lo.w, 1 / lo.h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(P.PC.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rt.t); gl.uniform1i(P.PC.u.uS, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lv[0].u.t); gl.uniform1i(P.PC.u.uBl, 1); gl.activeTexture(gl.TEXTURE0);
      const fade = Math.min(1, tt / 1.2) * (1 - Math.max(0, (tt - (TOTAL - 1.1)) / 1.1));
      gl.uniform1f(P.PC.u.uExpo, hasF ? 1.05 : 0.9); gl.uniform1f(P.PC.u.uBloom, 0.55); gl.uniform1f(P.PC.u.uFade, Math.max(0, fade)); gl.uniform1f(P.PC.u.uSeed, (tt * 37) % 100); gl.uniform2f(P.PC.u.uRes, W, H);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    }
    function loop() {
      if (!alive) return;
      raf = requestAnimationFrame(loop);
      const now = performance.now(), dt = last < 0 ? 0 : now - last; last = now;
      if (!FREEZE) t += typeof window.__salonDT === 'number' ? window.__salonDT : Math.min(dt, 50) / 1000;
      draw();
      if (!FREEZE && t >= TOTAL) { finish(false); return; }
      if (!FREEZE && !cut && typeof window.__salonDT !== 'number') { frames++; if (frames > 20 && frames <= 70) sum += dt; if (frames === 70) { cut = true; if (sum / 50 > 30) { scale = 0.72; W = 0; resize(); } } }
    }
    window.SalonIntro.length = TOTAL;
    raf = requestAnimationFrame(loop);
    void started;
  }
  const norm3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
})();
