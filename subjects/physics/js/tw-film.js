/* Twistor — the start screen film: modern physics in nine ideas, drawn with tens of thousands of points of light.
   Each idea flows into the next and the film loops; the last one falls to a point and bursts out as the first.
     1 Fields     quantum field theory: empty space is full of fields; a particle is a field, ringing (two wave packets
                  pass through each other; pairs flicker in and out of the vacuum). The packets keep to the Klein-Gordon
                  dispersion of the caption: the crests outrun the packet, v_phase · v_group = c² (c = 2 drawing units/s).
     2 Paths      Feynman's sum over histories. Each path's colour is its phase S/ħ, worked out exactly for these paths:
                  for a path that differs from the thrown stone's arc by Σ aₙ sin(nπs), ΔS ∝ Σ n² aₙ². As ħ is made
                  smaller the phases of far-off paths spin and cancel; the arc, where the phases agree, survives.
     3 Symmetry   Noether's theorem. Gravity has no preferred direction, so the planet's angular momentum (the arrow,
                  r × p) never changes, and slices swept in equal times (equal steps of the mean anomaly, solved with
                  Kepler's equation) have equal areas: equal numbers of points at equal density.
     4 Light      the gauge principle on a lattice. Arrows are the phases of a matter field; a front turns each one
                  once round, the links turn with them (a pure gauge), and the little squares stay dark because the
                  sum round a square cancels. Then light: a twist round the squares that no turning of arrows removes.
     5 Mass       the Higgs potential V = λ(|φ|² − v²)². The field rolls off the top into the valley and picks a
                  direction; the particles crossing above, at light speed until then, move slower: they have mass.
     6 Spacetime  two black holes spiral in (separation ∝ (t_c − t)^¼, orbital phase ∝ (t_c − t)^⅝, as in the
                  leading-order inspiral), merge and ring down; the two-armed spiral is the retarded quadrupole wave
                  cos(2θ − 2Φ(t − r/c)). About 5% of the mass is carried away, as in GW150914.
     7 Black hole a disc around a black hole: Keplerian speeds, temperature ∝ r^(−¾), Doppler beaming; the far side's
                  light bent over and under the shadow is an approximation; background stars are bent by the exact
                  weak-field point-lens equation. Faint pairs at the edge stand for Hawking radiation (drawn far too bright).
     8 Strings    one closed string playing three notes; its history is a tube; then two strings joining into one, a
                  "pair of pants" surface built from Cassini ovals, with no point where the joining happens.
     9 One line   the core theory (Carroll's form), over a spiral galaxy whose flat rotation curve it cannot explain.
   The pointer bends the light behind it with the point-lens equation; a tap sends a ripple; the dots jump between ideas.
   WebGL2. One frame's worth of particle positions is computed in the vertex shader from the particle's index alone,
   so there are no buffers. Additive points in a half-float target, a small bloom, a soft tone curve. The detail drops
   if frames are slow. Reduced motion: no autoplay; one still per idea, chosen with the dots.
   API: WL.film.start(canvas, opts) → { stop(), outro(done), supported, detail, renderAt(T), go(i) } — like WL.twistor.
   opts: intro (fade in), box / dots (where the words and the dots go; the start screen's by default), at (the idea to
   fly in to), points (how many points, at most what the device allows), note(i) (more words under idea i),
   layout(aspect) (where the picture sits: { sx, sy, win }, or nothing for the usual place). */
(function () {
  'use strict';
  const WL = (window.WL = window.WL || {});
  const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let FROZEN = null;
  try { const q = new URLSearchParams(location.search); if (q.has('filmT')) FROZEN = parseFloat(q.get('filmT')) || 0; } catch (e) {}
  const TR = 2.2;    // seconds each idea takes to flow into the next

  const I = (s) => '<i>' + s + '</i>', SB = (s) => '<sub>' + s + '</sub>', SP = (s) => '<sup>' + s + '</sup>', T_ = '&#8201;';
  const OV = (s) => '<span class="ov">' + s + '</span>', K = (c, s) => '<span class="' + c + '">' + s + '</span>';
  // cam: e eye, a target, f vertical field of view (framed for a 16:10 screen), d how fast it turns
  const CH = [
    { name: 'Fields', hold: 6.0, acc: '127,220,255', cam: { e: [0.3, 1.6, -7.6], a: [0.6, -0.35, 1.8], f: 0.74 },
      eq: ['(∂' + SB(I('μ')) + '∂' + SP(I('μ')), T_ + '+' + T_ + I('m') + SP('2') + ')', I('φ'), T_ + '=' + T_ + '0'],
      line: 'Space is never empty. It is filled with fields that never fall quite still, and a particle is a field, ringing.',
      who: 'Quantum field theory, from Dirac (1927) to today' },
    { name: 'Paths', hold: 6.6, acc: '160,205,255', cam: { e: [0.6, 1.3, -9.2], a: [0, 0.45, 0], f: 0.78 },
      eq: ['⟨' + I('b') + '|' + I('a') + '⟩', T_ + '=' + T_ + '∫', '𝒟' + I('x'), T_ + I('e') + SP(I('iS') + '[' + I('x') + ']/' + I('ħ'))],
      line: 'A particle takes every path at once. Their phases cancel, except where they agree: along the path we see.',
      who: 'Richard Feynman, 1948' },
    { name: 'Symmetry', hold: 7.2, acc: '255,210,122', cam: { e: [-1.2, 5.8, -5.9], a: [-1.35, -0.3, 0.15], f: 0.8 },
      eq: ['∂' + SB(I('μ')), I('j') + SP(I('μ')), T_ + '=' + T_ + '0'],
      line: 'Every continuous symmetry keeps a promise. The Sun pulls the same way in every direction, so its planet sweeps out equal areas in equal times.',
      who: 'Emmy Noether, 1918. Kepler found the equal areas in 1609.' },
    { name: 'Light', hold: 6.6, acc: '201,162,255', cam: { e: [-2.6, 0.9, -9.4], a: [0.1, -0.25, 0], f: 0.76 },
      eq: [I('D') + SB(I('μ')), T_ + '=' + T_ + '∂' + SB(I('μ')), T_ + '−' + T_ + I('ie'), I('A') + SB(I('μ'))],
      line: 'Let every point choose its own phase, and the laws survive only with a field that connects them. Light is the twist no choice of phase can undo.',
      who: 'Hermann Weyl, 1929; Yang and Mills, 1954' },
    { name: 'Mass', hold: 6.4, acc: '255,192,106', cam: { e: [0.2, 3.9, -8.4], a: [0, 0.1, 0.2], f: 0.8 },
      eq: [I('V') + '(' + I('φ') + ')', T_ + '=' + T_ + I('λ') + '(', '|' + I('φ') + '|' + SP('2'), T_ + '−' + T_ + I('v') + SP('2'), ')' + SP('2')],
      line: 'The law is perfectly round; the world it settled into is not. In choosing a direction, the field gave particles their mass.',
      who: 'Brout, Englert, Higgs and others, 1964; found at CERN, 2012' },
    { name: 'Spacetime', hold: 7.2, acc: '169,193,255', cam: { e: [0, 5.2, -8.2], a: [0, -0.7, 0.7], f: 0.82 },
      eq: [I('G') + SB(I('μν')), T_ + '=' + T_ + '8' + I('πG'), T_ + I('T') + SB(I('μν'))],
      line: 'Mass bends spacetime, and bent spacetime tells mass how to move. In 2015 we felt it ring as two black holes merged.',
      who: 'Albert Einstein, 1915; LIGO, 2015' },
    { name: 'Black holes', hold: 6.4, acc: '255,176,112', cam: { e: [0, 1.25, -10.6], a: [0, 0.05, 0], f: 0.7, d: 0.018 },
      eq: [I('T'), T_ + '=' + T_ + I('ħc') + SP('3'), T_ + '/' + T_ + '8' + I('πGMk') + SB('B')],
      line: 'Even a black hole glows, faintly. Quantum theory, gravity and heat meet in one line, now carved on a stone beside Newton’s.',
      who: 'Stephen Hawking, 1974' },
    { name: 'Strings', hold: 7.2, acc: '255,154,216', cam: { e: [0.2, 1.9, -8.6], a: [0, 0.4, 0], f: 0.8 },
      eq: [I('S'), T_ + '=' + T_ + '−' + I('T') + SB('0'), T_ + '∫', T_ + 'd' + I('A')],
      line: 'Perhaps every particle is one tiny string, playing a different note. Its history is a surface, and where strings meet there is no sharp point.',
      who: 'String theory, since 1968: beautiful, and not yet tested by experiment' },
    { name: 'One line', hold: 7.6, acc: '226,232,255', long: true, cam: { e: [0, 3.5, -6.9], a: [0, -0.15, 0], f: 0.8, d: 0.04 },
      eq: [K('k-p', I('W') + T_ + '=' + T_ + '∫' + SB(I('k') + '&lt;Λ') + T_ + '𝒟' + I('g') + T_ + '𝒟' + I('A') + T_ + '𝒟' + I('ψ') + T_ + '𝒟' + I('Φ')),
        K('k-p', T_ + 'exp{' + I('i') + '∫' + 'd' + SP('4') + I('x') + T_ + '√' + '−' + I('g') + T_ + '['),
        K('k-g', T_ + I('R') + '/16' + I('πG')),
        K('k-l', T_ + '−' + T_ + '¼' + I('F') + SP('2')),
        K('k-f', T_ + '+' + T_ + I('i') + OV(I('ψ')) + I('γ') + SP(I('μ')) + I('D') + SB(I('μ')) + I('ψ')),
        K('k-h', T_ + '+' + T_ + '(' + OV(I('ψ')) + I('V') + I('Φ') + I('ψ') + T_ + '+' + T_ + 'h.c.)'),
        K('k-h', T_ + '−' + T_ + '|' + I('D') + I('Φ') + '|' + SP('2') + T_ + '−' + T_ + I('V') + '(' + I('Φ') + ')'),
        K('k-p', T_ + ']}')],
      line: 'Everything you have ever touched obeys this one line. How the galaxy behind it turns is still a mystery.',
      who: 'The core theory: the Standard Model with gravity' }
  ];

  /* ---------- the particles: every position is a function of the particle's index and the time ---------- */
  const VS = `#version 300 es
precision highp float;
precision highp int;
uniform float uN, uTA, uTB, uMix, uTime, uPx, uAsp, uWarp, uFade, uMaxPx;
uniform int uA, uB;
uniform mat4 uVP;
uniform vec3 uEye, uCR, uCU, uCF;
uniform vec4 uPtr, uPulse;
out vec3 vCol;
const float PI = 3.14159265, TAU = 6.28318531;
struct F { vec3 p; vec3 c; float s; };
uint hs(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; x ^= x >> 16; return x; }
float rn(uint i, uint s) { return float(hs(i * 0x9e3779b1u + hs(s + 0x632be5abu)) >> 8) * (1.0 / 16777216.0); }
float gs(uint i, uint s) { return sqrt(-2.0 * log(max(rn(i, s), 1e-7))) * cos(TAU * rn(i, s + 1u)); }
vec3 ball(uint i, uint s) { return vec3(gs(i, s), gs(i, s + 2u), gs(i, s + 4u)); }
vec3 hsv(float h, float s, float v) { vec3 k = clamp(abs(fract(h + vec3(0.0, 2.0, 1.0) / 3.0) * 6.0 - 3.0) - 1.0, 0.0, 1.0); return v * mix(vec3(1.0), k, s); }

F stars(uint id) {
  F f;
  float z = rn(id, 1u) * 2.0 - 1.0, ph = TAU * rn(id, 2u), r = sqrt(max(0.0, 1.0 - z * z));
  f.p = vec3(r * cos(ph), z * 0.8, r * sin(ph)) * (24.0 + 16.0 * rn(id, 3u));
  float m = pow(rn(id, 4u), 8.0), tw = 0.75 + 0.25 * sin(uTime * (0.6 + 1.7 * rn(id, 5u)) + TAU * rn(id, 6u));
  f.c = mix(vec3(0.55, 0.65, 1.0), vec3(1.0, 0.85, 0.68), rn(id, 7u)) * (0.035 + 1.1 * m) * tw;
  f.s = 0.07 + 0.2 * m;
  return f;
}

/* 1 fields */
F sField(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float S = floor(sqrt(n * 0.8)), nP = floor(n * 0.08);
  if (fi < S * S) {
    vec2 q = (vec2(mod(fi, S), floor(fi / S)) / (S - 1.0) - 0.5) * 13.0 + vec2(0.0, 1.5);
    float h = 0.055 * sin(1.2 * q.x + 0.8 * t) * sin(1.05 * q.y - 0.65 * t) + 0.03 * sin(2.2 * q.x - 1.6 * q.y + 1.5 * t)
            + 0.02 * sin(t * (4.0 + 3.0 * rn(id, 11u)) + TAU * rn(id, 12u));
    vec2 d1 = normalize(vec2(1.0, 0.32)), e1 = q - (vec2(-7.6, -1.9) + d1 * 1.5 * t);
    float a1 = dot(e1, d1), p1 = dot(e1, vec2(-d1.y, d1.x)), en1 = exp(-a1 * a1 / 1.1 - p1 * p1 / 0.55), ph1 = 6.5 * a1 - 17.3 * t;
    vec2 d2 = normalize(vec2(-1.0, 0.5)), e2 = q - (vec2(7.4, -3.4) + d2 * 1.25 * (t - 1.0));
    float a2 = dot(e2, d2), p2 = dot(e2, vec2(-d2.y, d2.x)), en2 = exp(-a2 * a2 / 0.8 - p2 * p2 / 0.45), ph2 = 8.0 * a2 - 25.6 * t;
    h += 0.5 * en1 * cos(ph1) + 0.36 * en2 * cos(ph2);
    float g1 = en1 * (0.5 + 0.5 * cos(ph1) * cos(ph1)), g2 = en2 * (0.5 + 0.5 * cos(ph2) * cos(ph2));
    float edge = smoothstep(6.5, 4.2, max(abs(q.x), abs(q.y - 1.5)));
    f.p = vec3(q.x, h, q.y);
    f.c = (vec3(0.25, 0.36, 1.0) * (0.5 + 3.0 * max(h, 0.0)) + vec3(0.45, 0.95, 1.9) * g1 * 1.5 + vec3(1.7, 0.5, 1.4) * g2 * 1.3) * edge;
    f.s = 0.02 + 0.03 * (g1 + g2);
    return f;
  }
  fi -= S * S;
  if (fi < nP) {          // pairs that appear together, part, and meet again
    uint pid = uint(fi * 0.5); float sg = mod(fi, 2.0) < 1.0 ? 1.0 : -1.0;
    float life = 1.4 + 1.2 * rn(pid, 21u), u = max(t, 0.0) / life + rn(pid, 22u), ph = fract(u);
    uint cy = uint(floor(u)) * 7919u + pid;
    vec2 at = (vec2(rn(cy, 23u), rn(cy, 24u)) - 0.5) * 11.0;
    float an = TAU * rn(cy, 25u), sep = 0.26 * sin(PI * ph), b = pow(sin(PI * ph), 3.0);
    f.p = vec3(at.x + sg * cos(an) * sep, 0.08 + 0.1 * sin(PI * ph), at.y + sg * sin(an) * sep);
    f.c = (sg > 0.0 ? vec3(0.5, 0.95, 1.8) : vec3(1.8, 0.55, 1.3)) * b * 0.9;
    f.s = 0.022;
    return f;
  }
  return stars(id);
}

/* 2 paths: a thrown stone's arc from A to B, and every other path, each coloured by its phase */
F sPaths(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float M = 128.0, K = floor(n * 0.78 / M);
  vec3 A = vec3(-3.3, -0.55, 0.0), B = vec3(3.3, -0.55, 0.0);
  if (fi < K * M) {
    float k = floor(fi / M), s = mod(fi, M) / (M - 1.0);
    uint pk = uint(k);
    float amp = 2.2 * pow(rn(pk, 31u), 1.3);
    vec2 dv = vec2(0.0); float act = 0.0;
    for (int j = 1; j <= 5; j++) {
      float fj = float(j);
      vec2 cf = (vec2(rn(pk, uint(31 + j)), rn(pk, uint(41 + j))) * 2.0 - 1.0) / fj;
      dv += cf * sin(fj * PI * s); act += fj * fj * dot(cf, cf);
    }
    dv *= amp; act *= amp * amp;                    // ΔS ∝ Σ n² aₙ²: the exact extra action of these paths
    f.p = mix(A, B, s) + vec3(0.0, 8.8 * s * (1.0 - s) + 0.6 * dv.x, 0.9 * dv.y);
    float kap = 0.35 + 14.0 * smoothstep(2.4, 6.8, t);     // 1/ħ, made larger as the idea goes on
    float phs = act * kap, w = exp(-0.5 * phs * phs / 2.2);
    float grow = smoothstep(0.0, 0.05, (t - 0.25) / 1.7 - s);
    float bright = mix(0.5, 0.05 + 1.15 * w, smoothstep(2.4, 6.0, t));
    f.c = hsv(fract(0.55 + phs / TAU), 0.7, 1.0) * bright * grow * 1.05;
    f.s = 0.019 + 0.01 * w;
    return f;
  }
  fi -= K * M;
  if (fi < 700.0) {       // the stone, thrown again and again along the path where the phases agree
    float tr = fi / 700.0, ph = fract((t - 3.2) / 2.2), s = clamp(ph - tr * 0.3, 0.0, 1.0);
    f.p = mix(A, B, s) + vec3(0.0, 8.8 * s * (1.0 - s), 0.0) + ball(id, 61u) * 0.03 * (1.0 - tr);
    f.c = vec3(1.7, 1.8, 2.0) * pow(1.0 - tr, 2.0) * smoothstep(3.2, 4.2, t) * step(tr * 0.3, ph) * 0.8;
    f.s = 0.02;
    return f;
  }
  fi -= 700.0;
  if (fi < 800.0) {
    f.p = (fi < 400.0 ? A : B) + ball(id, 71u) * 0.05;
    f.c = vec3(1.5, 1.6, 2.0) * 0.5 * smoothstep(0.0, 0.8, t);
    f.s = 0.02;
    return f;
  }
  return stars(id);
}

/* 3 symmetry: Kepler's orbit, equal areas in equal times, and the angular momentum that never changes */
const float OA = 2.65, OE = 0.6;
float kepE(float M) { float E = M + OE * sin(M); for (int i = 0; i < 7; i++) E -= (E - OE * sin(E) - M) / (1.0 - OE * cos(E)); return E; }
vec3 orb(float E) { return vec3(OA * (cos(E) - OE), 0.0, -OA * 0.8 * sin(E)); }   // b = a√(1 − e²) = 0.8a; the Sun at the focus
F sOrbit(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float P = 6.6, M0 = 2.3, sw = TAU * max(t - 0.9, 0.0) / P, Mp = M0 + sw;
  float nW = floor(n * 0.5), nO = floor(n * 0.08), nS = floor(n * 0.05), nPl = floor(n * 0.012), nL = floor(n * 0.03);
  if (fi < nW) {
    float rel = TAU * (fi + 0.5) / nW;            // time since the start, as mean anomaly: equal steps are equal times
    f.p = orb(kepE(M0 + rel)) * sqrt(rn(id, 51u));  // uniform over the area swept, since dA/dM is constant
    float since = sw - rel, wedge = floor(rel / (TAU / 8.0));
    vec3 col = mod(wedge, 2.0) < 0.5 ? vec3(1.55, 1.0, 0.35) : vec3(0.78, 0.46, 1.5);
    f.c = col * smoothstep(0.0, 0.1, since) * (0.5 + 1.1 * exp(-max(since, 0.0) * 2.0));
    f.s = 0.021;
    return f;
  }
  fi -= nW;
  if (fi < nO) { f.p = orb(TAU * fi / nO); f.c = vec3(1.0, 0.8, 0.5) * 0.6; f.s = 0.016; return f; }
  fi -= nO;
  if (fi < nS) { f.p = ball(id, 53u) * 0.07 * (rn(id, 59u) < 0.12 ? 2.6 : 1.0); f.c = vec3(2.2, 1.55, 0.8) * 0.5; f.s = 0.03; return f; }
  fi -= nS;
  if (fi < nPl) { f.p = orb(kepE(Mp)) + ball(id, 61u) * 0.03; f.c = vec3(1.0, 1.6, 2.0) * 0.8; f.s = 0.022; return f; }
  fi -= nPl;
  if (fi < nL) {          // r × p: the same at every moment
    float s = fi / nL; vec3 p;
    if (s < 0.8) p = vec3(0.0, 2.0 * s / 0.8, 0.0) + ball(id, 67u) * 0.006;
    else { float h = (s - 0.8) / 0.2, a = TAU * rn(id, 68u), rr = 0.13 * (1.0 - h) * sqrt(rn(id, 69u)); p = vec3(rr * cos(a), 2.0 + 0.36 * h, rr * sin(a)); }
    f.p = p; f.c = vec3(0.6, 1.0, 1.7) * 0.6 * smoothstep(1.4, 2.6, t); f.s = 0.014;
    return f;
  }
  return stars(id);
}

/* 4 light: phases on a lattice, the links that connect them, and the twist round each square */
float galpha(vec2 x, float X) { return TAU * smoothstep(X - 0.8, X + 0.8, x.x + 0.3 * x.y); }
F sGauge(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float sites = floor(n * 0.6 / 64.0), Gy = floor(sqrt(sites / 1.8)), Gx = floor(Gy * 1.8), sp = 5.6 / (Gx - 1.0), nS = Gx * Gy;
  vec2 org = -0.5 * vec2(Gx - 1.0, Gy - 1.0) * sp;
  float X = -4.6 + 2.4 * (t - 0.8), lt = t - 4.0, lon = smoothstep(3.6, 4.8, t), kk = 2.9, om = 5.2;
  if (fi < nS * 14.0) {
    float site = floor(fi / 14.0), s = mod(fi, 14.0) / 13.0;
    vec2 x = org + vec2(mod(site, Gx), floor(site / Gx)) * sp;
    float al = galpha(x, X);
    f.p = vec3(x + vec2(sin(al), cos(al)) * (s * 0.4 * sp), 0.0);
    f.c = vec3(0.95, 0.9, 1.4) * (s > 0.78 ? 2.0 : 0.9);
    f.s = 0.018;
    return f;
  }
  fi -= nS * 14.0;
  if (fi < nS * 24.0) {
    float site = floor(fi / 24.0), s = mod(fi, 24.0);
    vec2 ij = vec2(mod(site, Gx), floor(site / Gx));
    bool hz = s < 12.0;
    if ((hz && ij.x > Gx - 1.5) || (!hz && ij.y > Gy - 1.5)) return stars(id);
    vec2 a = org + ij * sp, b = a + (hz ? vec2(sp, 0.0) : vec2(0.0, sp));
    vec2 x = mix(a, b, mix(0.16, 0.84, (mod(s, 12.0) + 0.5) / 12.0));
    float Av = galpha(b, X) - galpha(a, X);       // the link turns as much as its ends do: a pure gauge
    if (!hz) Av += lon * 0.6 * (0.7 + 0.3 * cos(1.1 * x.y)) * cos(kk * x.x - om * lt);
    f.p = vec3(x, 0.0);
    f.c = vec3(0.4, 0.6, 1.4) * (0.2 + 1.5 * min(abs(Av), 1.6));
    f.s = 0.018;
    return f;
  }
  fi -= nS * 24.0;
  if (fi < nS * 26.0) {
    float site = floor(fi / 26.0);
    vec2 ij = vec2(mod(site, Gx), floor(site / Gx));
    if (ij.x > Gx - 1.5 || ij.y > Gy - 1.5) return stars(id);
    vec2 c = org + (ij + 0.5) * sp;
    // the sum of the links round the square: zero for any turning of the arrows, and not zero for light
    float Fv = -lon * 0.6 * kk * (0.7 + 0.3 * cos(1.1 * c.y)) * sin(kk * c.x - om * lt);
    f.p = vec3(c + (vec2(rn(id, 101u), rn(id, 102u)) - 0.5) * sp * 0.7, 0.0);
    f.c = (Fv > 0.0 ? vec3(1.5, 0.5, 1.7) : vec3(0.45, 1.15, 1.9)) * min(abs(Fv), 1.4) * 1.1;
    f.s = 0.022;
    return f;
  }
  return stars(id);
}

/* 5 mass: the Higgs potential, the field rolling into its valley, and particles that slow down */
float hatY(float r) { float q = r / 1.55; q *= q; return 0.6 * (q - 1.0) * (q - 1.0) - 0.3; }
float hb(float t, out float th) {
  float t0 = 2.6, x = max(t - t0, 0.0);
  th = 0.75 + 0.14 * max(x - 1.4, 0.0);           // once settled it can drift round the valley: that costs nothing
  return t < t0 ? 0.04 * abs(sin(8.0 * t)) : 1.55 * (1.0 - exp(-1.15 * x) * cos(3.4 * x));
}
F sHiggs(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float nH = floor(n * 0.6), nB = floor(n * 0.025), nT = floor(n * 0.035), nS = floor(n * 0.014);
  float th; float rb = hb(t, th); vec2 bp = rb * vec2(cos(th), sin(th));
  if (fi < nH) {
    float k = fi + 0.5, r = 2.45 * sqrt(k / nH), a = k * 2.39996323;
    float y = hatY(r);
    vec2 xz = r * vec2(cos(a), sin(a));
    float lv = fract((y + 0.3) * 6.0), con = exp(-pow(min(lv, 1.0 - lv) * 10.0, 2.0));
    float val = exp(-pow((r - 1.55) / 0.2, 2.0)), lit = smoothstep(3.0, 4.6, t);
    float dl = length(xz - bp), rip = exp(-dl * dl / 0.5) * smoothstep(2.6, 3.2, t) * 0.07 * sin(9.0 * dl - 10.0 * t);
    f.p = vec3(xz.x, y + rip, xz.y);
    f.c = (vec3(0.95, 0.6, 0.22) * (0.38 + 1.1 * con) + vec3(1.9, 1.2, 0.45) * val * (0.25 + 0.9 * lit)) * smoothstep(2.5, 1.9, r);
    f.s = 0.018;
    return f;
  }
  fi -= nH;
  if (fi < nB) { f.p = vec3(bp.x, hatY(rb) + 0.16, bp.y) + ball(id, 131u) * 0.06; f.c = vec3(2.1, 1.8, 1.2) * 0.7; f.s = 0.024; return f; }
  fi -= nB;
  if (fi < nT) {
    float s = fi / nT, tt = t - s * 1.6, th2; float r2 = hb(tt, th2);
    f.p = vec3(r2 * cos(th2), hatY(r2) + 0.14, r2 * sin(th2)) + ball(id, 141u) * 0.012;
    f.c = vec3(1.8, 1.3, 0.6) * 0.35 * (1.0 - s) * step(2.6, tt);
    f.s = 0.014;
    return f;
  }
  fi -= nT;
  if (fi < nS) {          // crossing above: at light speed until the field settles, then slower, because now they have mass
    float zz = (rn(id, 151u) - 0.5) * 3.0, yy = 1.0 + 0.5 * rn(id, 152u), x0 = 9.0 * rn(id, 153u);
    float tb = 3.4, vs = 0.6 + 0.5 * rn(id, 154u), m = smoothstep(tb - 0.2, tb + 0.6, t);
    float dist = t < tb ? 3.4 * t : 3.4 * tb + vs * (t - tb);
    float x = mod(x0 + dist, 9.0) - 4.5;
    f.p = vec3(x, yy, zz);
    f.c = mix(vec3(0.6, 0.95, 1.8), vec3(1.8, 1.3, 0.7), m) * 1.3 * smoothstep(4.5, 3.2, abs(x));
    f.s = mix(0.02, 0.03, m);
    return f;
  }
  return stars(id);
}

/* 6 spacetime: two black holes spiral together, merge and ring; the waves spread out as a two-armed spiral */
float bSep(float t) { return 2.3 * pow(max(5.6 - t, 0.0) / 5.6, 0.25); }
float bPh(float t) { return -3.9 * pow(max(5.6 - t, 0.0), 0.625); }
float depth(vec2 q, float t) {
  float m = smoothstep(5.54, 5.72, t), ph = bPh(t), sep = bSep(t);
  vec2 u = 0.5 * sep * vec2(cos(ph), sin(ph)), d1 = q - u, d2 = q + u;
  float two = -0.85 / sqrt(dot(d1, d1) + 0.3) - 0.85 / sqrt(dot(d2, d2) + 0.3);
  return mix(two, -1.62 / sqrt(dot(q, q) + 0.36), m);   // about 5% of the mass leaves as waves
}
float gw(vec2 q, float t) {
  float r = length(q), th = atan(q.y, q.x), tr = t - r / 2.4;
  if (tr < 0.0) return 0.0;
  float tau = max(5.6 - tr, 0.03), x = max(tr - 5.6, 0.0);
  float ins = 0.07 * pow(1.2 / tau, 0.25) * step(tr, 5.6) * cos(2.0 * th - 2.0 * bPh(tr));
  float rd = step(5.6, tr) * 0.24 * exp(-x / 0.5) * cos(2.0 * th - 2.0 * (bPh(5.57) + 11.0 * x));
  return (ins + rd) * smoothstep(0.3, 1.4, r) / sqrt(1.0 + 0.3 * r);
}
F sSpace(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float L = n > 40000.0 ? 45.0 : 31.0, per = floor(n * 0.86 / (2.0 * L));
  if (fi < 2.0 * L * per) {
    float line = floor(fi / per), s = mod(fi, per) / (per - 1.0);
    float a = (mod(line, L) / (L - 1.0) - 0.5) * 13.0, b = (s - 0.5) * 13.0;
    vec2 q = line < L ? vec2(b, a) : vec2(a, b);
    float d = depth(q, t), w = gw(q, t), edge = smoothstep(6.5, 4.0, max(abs(q.x), abs(q.y)));
    f.p = vec3(q.x, d + w, q.y);
    f.c = (vec3(0.4, 0.52, 1.1) * (0.7 - 0.16 * d) + vec3(0.6, 0.85, 1.7) * max(w, 0.0) * 7.0) * edge;
    f.s = 0.016;
    return f;
  }
  fi -= 2.0 * L * per;
  float nR = floor(n * 0.05);
  if (fi < nR) {
    float m = smoothstep(5.54, 5.72, t), side = mod(fi, 2.0) < 1.0 ? 1.0 : -1.0, a = TAU * rn(id, 111u), ph = bPh(t);
    vec2 c = mix(side * 0.5 * bSep(t) * vec2(cos(ph), sin(ph)), vec2(0.0), m), q = c + mix(0.2, 0.3, m) * vec2(cos(a), sin(a));
    f.p = vec3(q.x, depth(c, t) + 0.06, q.y); f.c = vec3(1.4, 1.5, 1.9) * 0.55; f.s = 0.018;
    return f;
  }
  fi -= nR;
  if (fi < 1500.0) {
    float x = t - 5.6;
    f.p = vec3(0.0, depth(vec2(0.0), t) + 0.1, 0.0) + normalize(ball(id, 121u)) * max(x, 0.0) * 2.4;
    f.c = vec3(1.6, 1.7, 2.0) * step(0.0, x) * exp(-max(x, 0.0) * 2.2) * 1.2; f.s = 0.02;
    return f;
  }
  return stars(id);
}

/* 7 a black hole: its disc, the disc's far side bent over and under the shadow, the photon ring, and bent starlight */
F sBH(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float nD = floor(n * 0.55), nL = floor(n * 0.2), nR = floor(n * 0.05), nH = floor(n * 0.024);
  const float RIN = 1.6, ROUT = 5.8, RSH = 1.05;
  float D = length(uEye);
  vec3 fh = normalize(vec3(uCF.x, 0.0, uCF.z) + vec3(0.0, 0.0, 1e-4)), rh = vec3(fh.z, 0.0, -fh.x);
  if (fi < nD + nL) {
    bool lensed = fi >= nD;
    uint pid = lensed ? id + 7919u : id;
    float r = RIN + (ROUT - RIN) * pow(rn(pid, 161u), 1.8);
    float phi = TAU * rn(pid, 162u) + 1.9 * pow(RIN / r, 1.5) * t;
    vec3 p = vec3(r * cos(phi), (rn(pid, 163u) - 0.5) * 0.035 * r, r * sin(phi));
    float beam = pow(clamp(1.0 + 0.6 * sqrt(RIN / r) * dot(vec3(-sin(phi), 0.0, cos(phi)), -uCF), 0.25, 2.0), 3.0);
    float T = pow(RIN / r, 0.75);
    vec3 col = mix(vec3(0.7, 0.14, 0.05), vec3(1.6, 0.72, 0.25), smoothstep(0.3, 0.62, T));
    col = mix(col, vec3(1.75, 1.6, 1.45), smoothstep(0.72, 1.0, T)) * beam * (0.3 + 0.7 * T) * 0.55;
    float psi = atan(dot(p, fh), dot(p, rh));     // 0 on the right, +90° behind the hole, −90° in front
    if (!lensed) {
      float along = dot(p, uCF), off = length(vec2(dot(p, uCR), dot(p, uCU))) / max(D + along, 0.1);
      float hide = along > 0.0 ? smoothstep(RSH / D * 1.04, RSH / D * 0.96, off) : 0.0;
      f.p = p; f.c = col * (1.0 - hide); f.s = 0.016;
      return f;
    }
    bool under = rn(pid, 164u) < 0.3;
    float x = (r - RIN) / (ROUT - RIN), rho = RSH * (under ? 1.07 + 0.14 * x : 1.08 + 0.34 * x), ang = under ? -psi : psi;
    f.p = uCR * rho * cos(ang) + uCU * rho * sin(ang);
    f.c = col * max(sin(psi), 0.0) * (under ? 0.5 : 0.95);
    f.s = 0.016;
    return f;
  }
  fi -= nD + nL;
  if (fi < nR) {
    float a = TAU * rn(id, 171u), rho = RSH * (1.0 + 0.012 * gs(id, 172u));
    f.p = uCR * rho * cos(a) + uCU * rho * sin(a);
    f.c = vec3(1.8, 1.45, 1.15) * 0.5 * (1.0 - 0.45 * cos(a)); f.s = 0.012;
    return f;
  }
  fi -= nR;
  if (fi < nH) {          // Hawking radiation, drawn far brighter than it is: one of a pair falls in, the other escapes
    uint pid = uint(fi * 0.5); bool esc = mod(fi, 2.0) < 1.0;
    float u = max(t, 0.0) / 2.2 + rn(pid, 181u), ph = fract(u);
    uint cy = uint(floor(u)) * 7919u + pid;
    float a = TAU * rn(cy, 182u), rho = esc ? RSH * (1.1 + 1.6 * ph) : RSH * (1.1 - 0.1 * ph);
    f.p = uCR * rho * cos(a) + uCU * rho * sin(a) - uCF * 0.05;
    f.c = vec3(0.7, 0.9, 1.7) * (esc ? 0.45 * sin(PI * ph) : 0.45 * (1.0 - ph) * (1.0 - ph)) * smoothstep(1.0, 2.0, t); f.s = 0.014;
    return f;
  }
  F s = stars(id);        // starlight passing the hole, bent by the point-lens equation θ = (β + √(β² + 4θ_E²))/2
  float along = dot(s.p, uCF);
  if (along > 0.0) {
    vec2 pc = vec2(dot(s.p, uCR), dot(s.p, uCU));
    float L = D + along, b = length(pc) / L, tE = 1.5 * RSH / D, im = 0.5 * (b + sqrt(b * b + 4.0 * tE * tE)), u = b / tE;
    vec2 dir = pc / max(length(pc), 1e-4);
    s.p += uCR * (dir.x * im * L - pc.x) + uCU * (dir.y * im * L - pc.y);
    s.c *= min(0.5 * ((u * u + 2.0) / (u * sqrt(u * u + 4.0)) + 1.0), 4.0);
  }
  return s;
}

/* 8 strings: a closed string playing notes, its history, and two strings joining into one */
float nw(float t, float a, float b) { return smoothstep(a, a + 0.6, t) * (1.0 - smoothstep(b, b + 0.6, t)); }
vec3 loopAt(float sg, float t) {
  float a2 = nw(t, 0.1, 1.7), a3 = nw(t, 1.7, 3.1), a5 = smoothstep(3.1, 3.7, t);
  float R = 1.5 * (1.0 + 0.12 * (a2 * cos(2.0 * sg - 4.4 * t) + a3 * cos(3.0 * sg - 6.6 * t) + a5 * cos(5.0 * sg - 11.0 * t)));
  float y = 0.34 * (a2 * sin(2.0 * sg + 3.2 * t) + 0.8 * a3 * sin(3.0 * sg + 4.8 * t) + 0.55 * a5 * sin(5.0 * sg + 8.0 * t));
  float tl = 0.32 * sin(0.45 * t);
  vec3 p = vec3(R * cos(sg), y, R * sin(sg));
  return vec3(p.x, p.y * cos(tl) - p.z * sin(tl), p.y * sin(tl) + p.z * cos(tl));
}
vec3 noteCol(float t) {
  float a2 = nw(t, 0.1, 1.7), a3 = nw(t, 1.7, 3.1), a5 = smoothstep(3.1, 3.7, t);
  return (vec3(0.4, 1.1, 1.9) * a2 + vec3(1.7, 0.45, 1.5) * a3 + vec3(1.8, 1.25, 0.45) * a5) / max(a2 + a3 + a5, 0.25);
}
vec3 pants(float yv, float s) {      // cross-sections are Cassini ovals: two loops below, one above
  float b = mix(0.8, 1.22, smoothstep(-0.7, 0.7, yv)), b4 = b * b * b * b;
  vec2 xz;
  if (b >= 1.0) {
    float th = TAU * s, s2 = sin(2.0 * th);
    xz = sqrt(max(cos(2.0 * th) + sqrt(max(b4 - s2 * s2, 0.0)), 0.0)) * vec2(cos(th), sin(th));
  } else {
    float s1 = fract(s * 2.0), tm = 0.5 * asin(min(b * b, 1.0)), th, sg;
    if (s1 < 0.5) { th = mix(-tm, tm, s1 * 2.0); sg = 1.0; } else { th = mix(tm, -tm, s1 * 2.0 - 1.0); sg = -1.0; }
    float s2 = sin(2.0 * th);
    xz = sqrt(max(cos(2.0 * th) + sg * sqrt(max(b4 - s2 * s2, 0.0)), 0.0)) * vec2(cos(th), sin(th));
    if (s >= 0.5) xz = -xz;
  }
  float c = smoothstep(0.3, 1.0, yv), a = atan(xz.y, xz.x);
  xz = mix(xz, 1.05 * vec2(cos(a), sin(a)), c);
  return vec3(1.3 * xz.x, 2.3 * yv, 1.3 * xz.y);
}
F sStrings(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float nNow = floor(n * 0.1), nHis = floor(n * 0.6);
  if (fi >= nNow + nHis) return stars(id);
  bool now = fi < nNow;
  float u = now ? fi / nNow : (fi - nNow) / nHis;
  float sg = TAU * (now ? u : rn(id, 191u)), dl = now ? 0.0 : 1.3 * pow(rn(id, 192u), 1.3);
  vec3 pa = loopAt(sg, t - dl) - vec3(0.0, dl * 1.35, 0.0);           // time runs upward: the history hangs below
  vec3 ca = noteCol(t - dl) * (now ? 0.75 : 0.36 * (1.0 - dl / 1.3));
  float ynow = mix(-1.0, 1.0, clamp((t - 4.8) / 3.8, 0.0, 1.0));
  float yv = now ? ynow : rn(id, 193u) * 2.0 - 1.0;
  vec3 pb = pants(yv, now ? u : rn(id, 194u));
  float ro = 0.22 * (t - 4.0);
  pb = vec3(pb.x * cos(ro) - pb.z * sin(ro), pb.y, pb.x * sin(ro) + pb.z * cos(ro));
  vec3 gr = mix(vec3(0.4, 1.0, 1.9), vec3(1.7, 0.5, 1.5), smoothstep(-0.8, 0.2, yv));
  gr = mix(gr, vec3(1.8, 1.25, 0.5), smoothstep(0.2, 1.0, yv));
  vec3 cb = gr * (now ? 0.8 : (yv < ynow ? 0.38 : 0.1));
  float d = rn(id, 195u), e = smoothstep(4.2 + 0.7 * d, 5.2 + 0.7 * d, t);
  f.p = mix(pa, pb, e) + ball(id, 196u) * 0.25 * sin(PI * e);
  f.c = mix(ca, cb, e);
  f.s = now ? 0.016 : 0.014;
  return f;
}

/* 9 one line: a spiral galaxy with a flat rotation curve */
F sGalaxy(uint id, float t) {
  F f; float n = uN, fi = float(id);
  float nD = floor(n * 0.74), nB = floor(n * 0.1), nK = floor(n * 0.03);
  vec3 p, c;
  if (fi < nD) {
    float r = min(0.2 + 1.15 * -log(1.0 - 0.985 * rn(id, 201u)), 5.4);
    bool arm = rn(id, 202u) < 0.66;
    float k = floor(rn(id, 203u) * 2.0);
    float th = arm ? log(r) / 0.3 + k * PI + gs(id, 204u) * (0.2 + 0.035 * r) : TAU * rn(id, 205u);
    th -= 0.3 * (1.0 - exp(-r / 0.6)) / r * t;     // v(r) rises, then stays flat: outer stars go round too fast
    p = vec3(r * cos(th), gs(id, 206u) * 0.05 * (1.0 + 0.3 * r), r * sin(th));
    c = (arm ? vec3(0.62, 0.78, 1.6) * 0.5 : vec3(1.3, 1.05, 0.75) * 0.3) * (0.6 + 0.4 * exp(-r * 0.25));
    f.s = 0.013;
  } else if (fi < nD + nB) {
    p = ball(id, 211u) * vec3(0.38, 0.18, 0.38); c = vec3(1.6, 1.25, 0.8) * 0.4; f.s = 0.016;
  } else if (fi < nD + nB + nK) {
    uint kn = uint(rn(id, 221u) * 90.0);
    float r = 0.8 + 3.6 * rn(kn, 222u), k = floor(rn(kn, 223u) * 2.0);
    float th = log(r) / 0.3 + k * PI + 0.15 * gs(kn, 224u) - 0.3 * (1.0 - exp(-r / 0.6)) / r * t;
    p = vec3(r * cos(th), 0.0, r * sin(th)) + ball(id, 225u) * 0.06; c = vec3(1.8, 0.6, 1.0) * 0.35; f.s = 0.014;
  } else return stars(id);
  float ct = cos(0.55), st = -sin(0.55);
  f.p = vec3(p.x, p.y * ct - p.z * st, p.y * st + p.z * ct);
  f.c = c;
  return f;
}

F form(int k, uint id, float t) {
  if (k == 0) return sField(id, t);
  if (k == 1) return sPaths(id, t);
  if (k == 2) return sOrbit(id, t);
  if (k == 3) return sGauge(id, t);
  if (k == 4) return sHiggs(id, t);
  if (k == 5) return sSpace(id, t);
  if (k == 6) return sBH(id, t);
  if (k == 7) return sStrings(id, t);
  if (k == 8) return sGalaxy(id, t);
  return stars(id);
}

void main() {
  uint id = uint(gl_VertexID);
  F a = form(uA, id, uTA), r = a;
  if (uMix > 0.0) {
    F b = form(uB, id, uTB);
    float d = rn(id, 250u);
    if (uA == 8 && uB == 0) {   // the end is a beginning: everything falls to a point and bursts out again
      float fall = smoothstep(0.0, 0.42, uMix - 0.05 * d), out1 = smoothstep(0.48, 1.0, uMix - 0.1 * d + 0.05);
      r.p = mix(mix(a.p, ball(id, 251u) * 0.14, fall * fall), b.p, out1);
      r.c = mix(a.c * (1.0 - 0.55 * fall), b.c, out1);
      r.s = mix(a.s, b.s, out1);
    } else {
      float e = clamp((uMix - d * 0.45) / 0.55, 0.0, 1.0); e = e * e * (3.0 - 2.0 * e);
      r.p = mix(a.p, b.p, e) + ball(id, 252u) * (0.3 + 0.08 * length(a.p - b.p)) * sin(PI * e);
      r.c = mix(a.c, b.c, e) * (1.0 + 0.6 * sin(PI * e));
      r.s = mix(a.s, b.s, e);
    }
  }
  vec4 cl = uVP * vec4(r.p, 1.0);
  if (cl.w < 0.05) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vCol = vec3(0.0); return; }
  vec2 nd = cl.xy / cl.w;
  float gain = uFade, size = 1.0;
  if (uPtr.z > 0.001) {     // the pointer: a small mass bending the light behind it (the point-lens equation)
    vec2 q = vec2(nd.x * uAsp, nd.y), bv = q - uPtr.xy; float bl = length(bv) + 1e-5, te = uPtr.w;
    float im = 0.5 * (bl + sqrt(bl * bl + 4.0 * te * te)), u = bl / te;
    q = uPtr.xy + bv / bl * mix(bl, im, uPtr.z);
    nd = vec2(q.x / uAsp, q.y);
    gain *= mix(1.0, min(0.5 * ((u * u + 2.0) / (u * sqrt(u * u + 4.0)) + 1.0), 3.0), uPtr.z);
  }
  if (uPulse.w > 0.0) {
    vec2 q = vec2(nd.x * uAsp, nd.y), dq = q - uPulse.xy; float dl = length(dq) + 1e-5;
    float ring = exp(-pow((dl - uPulse.z * 1.2) / 0.07, 2.0)) * uPulse.w;
    q += dq / dl * ring * 0.035;
    nd = vec2(q.x / uAsp, q.y);
    gain *= 1.0 + ring * 1.2;
  }
  if (uWarp > 0.0) { float w = uWarp * uWarp; nd *= 1.0 + 2.6 * w; size *= 1.0 + 2.2 * w; gain *= 1.0 + 1.2 * uWarp; }
  gl_Position = vec4(nd * cl.w, cl.z, cl.w);
  float px = r.s * uPx / cl.w * size;
  if (px < 1.4) { gain *= (px / 1.4) * (px / 1.4); px = 1.4; }
  gl_PointSize = min(px, uMaxPx);
  vCol = r.c * gain * pow(65536.0 / uN, 0.7);
}`;

  const FS = `#version 300 es
precision mediump float;
in vec3 vCol; uniform float uDirect; out vec4 o;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0; float d = dot(q, q);
  if (d > 1.0) discard;
  vec3 c = vCol * max(exp(-d * 4.0) - 0.0183, 0.0);
  o = vec4(c, uDirect * max(c.r, max(c.g, c.b)));
}`;
  const QV = `#version 300 es
out vec2 v;
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); v = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const DOWN = `#version 300 es
precision mediump float;
uniform sampler2D uT; uniform vec2 uTx; uniform float uKnee; in vec2 v; out vec4 o;
void main() {
  vec3 c = (texture(uT, v + uTx * vec2(-1.0, -1.0)).rgb + texture(uT, v + uTx * vec2(1.0, -1.0)).rgb + texture(uT, v + uTx * vec2(-1.0, 1.0)).rgb + texture(uT, v + uTx).rgb) * 0.25;
  o = vec4(max(c - uKnee, 0.0), 1.0);
}`;
  const UP = `#version 300 es
precision mediump float;
uniform sampler2D uT, uAdd; uniform vec2 uTx; in vec2 v; out vec4 o;
void main() {
  vec3 c = texture(uT, v).rgb * 4.0
    + (texture(uT, v + vec2(uTx.x, 0.0)).rgb + texture(uT, v - vec2(uTx.x, 0.0)).rgb + texture(uT, v + vec2(0.0, uTx.y)).rgb + texture(uT, v - vec2(0.0, uTx.y)).rgb) * 2.0
    + texture(uT, v + uTx).rgb + texture(uT, v - uTx).rgb + texture(uT, v + vec2(uTx.x, -uTx.y)).rgb + texture(uT, v + vec2(-uTx.x, uTx.y)).rgb;
  o = vec4(c / 16.0 + texture(uAdd, v).rgb, 1.0);
}`;
  const COMP = `#version 300 es
precision mediump float;
uniform sampler2D uS, uBl; uniform float uExpo, uBloom, uFlash, uSeed; in vec2 v; out vec4 o;
void main() {
  vec3 c = texture(uS, v).rgb + texture(uBl, v).rgb * uBloom + uFlash;
  c = vec3(1.0) - exp(-c * uExpo);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uSeed) * 43758.5453) - 0.5) * 0.01;
  c = max(c, 0.0);
  o = vec4(c, clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0));
}`;

  /* ---------- small vector helpers ---------- */
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

  function start(cv, opts) {
    const o = Object.assign({ intro: true }, opts || {});
    const no = { supported: false, detail: null, stop() {}, outro(d) { d(); } };
    let gl = null;
    try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) return no;
    function shader(type, src) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) { console.warn('[film] shader:', gl.getShaderInfoLog(s)); return null; }
      return s;
    }
    function program(vs, fs) {
      const a = shader(gl.VERTEX_SHADER, vs), b = shader(gl.FRAGMENT_SHADER, fs); if (!a || !b) return null;
      const p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('[film] link:', gl.getProgramInfoLog(p)); return null; }
      const u = {}, nu = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < nu; i++) { const inf = gl.getActiveUniform(p, i); u[inf.name] = gl.getUniformLocation(p, inf.name); }
      return { p, u };
    }
    const PP = program(VS, FS), PD = program(QV, DOWN), PU = program(QV, UP), PC = program(QV, COMP);
    if (!PP || !PD || !PU || !PC) return no;
    const vao = gl.createVertexArray();
    const maxPx = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) || [1, 64])[1] || 64;
    const hasF = !!gl.getExtension('EXT_color_buffer_float');
    let IF = hasF ? gl.RGBA16F : gl.RGBA8, TY = hasF ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, direct = false;

    let W = 2, H = 2, dpr = 1, scale = 1, N = 65536, rtS = null, lv = [];
    if (Math.min(innerWidth, innerHeight) < 700 || (navigator.hardwareConcurrency || 8) <= 4) N = 32768;
    if (o.points) N = Math.max(16384, Math.min(N, Math.round(o.points)));
    function target(w, h) {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, IF, w, h, 0, gl.RGBA, TY, null);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (!ok) { gl.deleteFramebuffer(fb); gl.deleteTexture(tex); return null; }
      return { tex, fb, w, h };
    }
    const drop = (t) => { if (t) { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); } };
    function targets() {
      drop(rtS); lv.forEach((l) => { drop(l.d); drop(l.u); }); rtS = null; lv = [];
      if (direct) return;
      rtS = target(W, H);
      if (!rtS && IF !== gl.RGBA8) { IF = gl.RGBA8; TY = gl.UNSIGNED_BYTE; rtS = target(W, H); }
      if (!rtS) { direct = true; return; }
      let w = W, h = H;
      for (let i = 0; i < 4; i++) { w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); const d = target(w, h), u = target(w, h); if (!d || !u) { direct = true; return; } lv.push({ d, u }); }
    }
    function resize() {
      const zm = cv.currentCSSZoom || 1;                                                // a zoomed page (the text-size setting) shows the canvas larger: draw it at that size
      const cw = (cv.clientWidth || innerWidth) * zm, ch = (cv.clientHeight || innerHeight) * zm;
      dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / Math.max(1, cw * ch))) * scale;
      const nw = Math.max(2, Math.round(cw * dpr)), nh = Math.max(2, Math.round(ch * dpr));
      if (nw === W && nh === H && (rtS || direct)) return;
      W = cv.width = nw; H = cv.height = nh; targets();
      if (REDUCED) draw(performance.now());
    }

    /* ---------- the timeline ---------- */
    const M = [0]; CH.forEach((c, i) => M.push(M[i] + TR + c.hold));
    const CYCLE = M[CH.length];
    let T = 0, jump = null;
    const AT = o.at > 0 && o.at < CH.length ? o.at | 0 : 0;
    if (AT) { T = M[AT]; jump = { from: 9, fromT: 0, at: T }; }                     // fly in out of the stars to a chosen idea
    const T0 = T;
    function state(Tf) {
      const cyc = Math.floor(Tf / CYCLE), t = Tf - cyc * CYCLE;
      let i = 0; while (i < CH.length - 1 && t >= M[i + 1]) i++;
      const loc = t - M[i], s = { i, loc, a: i, ta: loc, b: i, tb: loc, mix: 0 };
      if (loc < TR) {
        let from, fromT;
        if (jump && Tf >= jump.at && Tf < jump.at + TR) { from = jump.from; fromT = jump.fromT + (Tf - jump.at); }
        else if (i === 0 && cyc === 0) { from = 9; fromT = 0; }                       // the very start: out of the stars
        else { from = (i + CH.length - 1) % CH.length; fromT = loc + TR + CH[from].hold; }
        Object.assign(s, { a: from, ta: fromT, mix: loc / TR });
      }
      return s;
    }
    function camOf(k, t) {
      const c = CH[k === 9 ? 0 : k].cam, a = c.a;
      let e = c.e;
      if (k === 9) e = lerp3(a, e, 2.4);                                              // the opening: from far out
      const dx = e[0] - a[0], dz = e[2] - a[2], ang = (c.d == null ? 0.025 : c.d) * (t - 4);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      return { e: [a[0] + dx * ca - dz * sa, e[1] + 0.06 * Math.sin(t * 0.37), a[2] + dx * sa + dz * ca], a, f: c.f };
    }
    function layout() {
      const as = W / H, own = o.layout && o.layout(as);
      if (own) return own;
      if (as >= 1.25) return { sx: 0.36, sy: -0.1, win: 0.6 };
      if (as >= 0.85) return { sx: 0.18, sy: 0.02, win: 0.76 };
      return { sx: 0, sy: 0.2, win: 0.94 };
    }

    /* ---------- the words and the dots ---------- */
    const box = o.box !== undefined ? o.box : document.getElementById('tw-film'), dotsEl = o.dots !== undefined ? o.dots : document.getElementById('tw-film-dots');
    if (box) { box.classList.add('tw-film', 'out'); box.innerHTML = ''; }
    const capHTML = (i) => {
      const c = CH[i], eq = c.eq.map((h, k) => '<span style="--i:' + k + '">' + h + '</span>').join('');
      return '<div><p class="tw-film-eq' + (c.long ? ' long' : '') + '">' + eq + '</p><p class="tw-film-line">' + c.line + '</p><p class="tw-film-who">' + c.who + '</p>' + (o.note ? o.note(i) || '' : '') + '</div>';
    };
    let capNow = -2, capTimer = 0, dotNow = -1;
    function caption(i) {
      if (!box || i === capNow) return;
      const prev = capNow; capNow = i; clearTimeout(capTimer);
      if (i < 0) { box.classList.add('out'); return; }
      const put = () => { if (capNow !== i) return; box.style.setProperty('--acc', CH[i].acc); box.innerHTML = capHTML(i); box.classList.remove('out'); };
      if (prev < 0) put(); else { box.classList.add('out'); capTimer = setTimeout(put, 650); }
    }
    function dots(i) {
      if (!dotsEl || i === dotNow) return; dotNow = i;
      dotsEl.style.setProperty('--acc', CH[i].acc);
      dotsEl.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    }
    let still = AT;
    function go(j) {
      j = Math.max(0, Math.min(CH.length - 1, j | 0));
      if (REDUCED) { still = j; draw(performance.now()); return; }
      const s = state(T), from = s.mix > 0 ? s.b : s.i, fromT = s.mix > 0 ? s.tb : s.loc;
      if (from === j && s.mix === 0) return;
      const at = Math.floor(T / CYCLE) * CYCLE + M[j];
      jump = { from, fromT, at }; T = at;
      if (FROZEN != null) FROZEN = at + TR + CH[j].hold * 0.5;
    }
    if (dotsEl) {
      dotsEl.innerHTML = CH.map((c, i) => '<button type="button" data-i="' + i + '" aria-label="' + (i + 1) + '. ' + c.name + '" title="' + c.name + '"></button>').join('');
      dotsEl.onclick = (e) => { const b = e.target.closest && e.target.closest('button[data-i]'); if (b) go(+b.dataset.i); };
      dotsEl.hidden = false;
    }

    /* ---------- the pointer: a small lens; a tap: a ripple ---------- */
    const ptr = { x: 0, y: 0, s: 0, last: -1e9 }; let pulse = null;
    const toN = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 2 - 1) * (r.width / r.height), 1 - (e.clientY - r.top) / r.height * 2]; };
    const onMove = (e) => { if (REDUCED || outroAt) return; const q = toN(e); ptr.x = q[0]; ptr.y = q[1]; ptr.last = performance.now(); };
    const onDown = (e) => { if (REDUCED || outroAt) return; onMove(e); pulse = { x: ptr.x, y: ptr.y, t0: performance.now() }; };
    const onLeave = () => { ptr.last = -1e9; };
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerleave', onLeave);

    /* ---------- drawing ---------- */
    let outroAt = 0, outroDone = null, alive = true, raf = 0, last = -1, visible = true, inView = true, lastDraw = performance.now();
    function draw(now) {
      const dt = Math.min(0.1, Math.max(0, (now - lastDraw) / 1000)); lastDraw = now;
      let Tf = typeof window.__filmT === 'number' ? window.__filmT : FROZEN != null ? FROZEN : T;
      if (REDUCED) Tf = M[still] + TR + CH[still].hold * 0.55;
      const s = state(Tf);
      if (jump && Tf >= jump.at + TR) jump = null;
      const m = ease(s.mix), ca = camOf(s.a, s.ta), cb = camOf(s.b, s.tb);
      let eye = lerp3(ca.e, cb.e, m); const at = lerp3(ca.a, cb.a, m); let f0 = ca.f + (cb.f - ca.f) * m;
      // frame it: the idea was composed for a 16:10 screen, in a window `win` wide; on narrower screens widen, then step back
      const L = layout(), as = W / H, want = 0.6 * Math.tan(f0 / 2) * 1.6;
      let ty = Math.tan(f0 / 2);
      if (L.win * ty * as < want) {
        const need = want / (L.win * as), cap = Math.tan(f0 / 2) * 1.4;
        ty = Math.min(need, cap);
        if (need > cap) eye = lerp3(at, eye, need / cap);
      }
      const fov = 2 * Math.atan(ty);
      const zf = norm([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]), xr = norm(cross([0, 1, 0], zf)), yu = cross(zf, xr);
      const V = [xr[0], yu[0], zf[0], 0, xr[1], yu[1], zf[1], 0, xr[2], yu[2], zf[2], 0, -dot(xr, eye), -dot(yu, eye), -dot(zf, eye), 1];
      const fy = 1 / ty, nr = 0.05, fr = 200, P = [fy / as, 0, 0, 0, 0, fy, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, (2 * fr * nr) / (nr - fr), 0];
      const VP = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let x = 0; for (let k = 0; k < 4; k++) x += P[k * 4 + r] * V[c * 4 + k]; VP[c * 4 + r] = x; }
      for (let c = 0; c < 4; c++) { VP[c * 4] += L.sx * VP[c * 4 + 3]; VP[c * 4 + 1] += L.sy * VP[c * 4 + 3]; }   // move the picture off-centre
      // the pointer and the tap
      const pOn = !REDUCED && now - ptr.last < 1600 ? 1 : 0; ptr.s += (pOn - ptr.s) * Math.min(1, dt * 4);
      let pu = [0, 0, 0, 0];
      if (pulse) { const age = (now - pulse.t0) / 1000; if (age > 1.4) pulse = null; else pu = [pulse.x, pulse.y, age, 1 - age / 1.4]; }
      // the outro: everything rushes past
      let warp = 0, fade = o.intro && !REDUCED && FROZEN == null ? ease((Tf - T0) / 1.2) : 1;
      if (outroAt) { const q = Math.min(1, (now - outroAt) / 1800); warp = q * q * (3 - 2 * q); fade *= 1 - ease((q - 0.5) / 0.5); }
      const flash = s.a === 8 && s.b === 0 ? 0.09 * Math.exp(-Math.pow((s.mix - 0.47) / 0.05, 2)) : 0;

      gl.bindVertexArray(vao);
      gl.useProgram(PP.p); const u = PP.u;
      gl.uniform1f(u.uN, N); gl.uniform1i(u.uA, s.a); gl.uniform1i(u.uB, s.b); gl.uniform1f(u.uTA, s.ta); gl.uniform1f(u.uTB, s.tb);
      gl.uniform1f(u.uMix, s.mix); gl.uniform1f(u.uTime, Tf); gl.uniform1f(u.uPx, H / (2 * ty)); gl.uniform1f(u.uAsp, as);
      gl.uniform1f(u.uWarp, warp); gl.uniform1f(u.uFade, fade); gl.uniform1f(u.uMaxPx, maxPx); gl.uniformMatrix4fv(u.uVP, false, VP);
      gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uCR, xr); gl.uniform3fv(u.uCU, yu); gl.uniform3fv(u.uCF, [-zf[0], -zf[1], -zf[2]]);
      gl.uniform4f(u.uPtr, ptr.x, ptr.y, ptr.s, 0.075); gl.uniform4fv(u.uPulse, pu);
      gl.uniform1f(u.uDirect, direct ? 1 : 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, direct ? null : rtS.fb); gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawArrays(gl.POINTS, 0, N);
      gl.disable(gl.BLEND);
      if (!direct) {
        let src = rtS;                                                                   // bloom: down four times, then back up
        gl.useProgram(PD.p);
        lv.forEach((l, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, l.d.fb); gl.viewport(0, 0, l.d.w, l.d.h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.tex); gl.uniform1i(PD.u.uT, 0); gl.uniform2f(PD.u.uTx, 1 / src.w, 1 / src.h); gl.uniform1f(PD.u.uKnee, i ? 0 : 0.08); gl.drawArrays(gl.TRIANGLES, 0, 3); src = l.d; });
        gl.useProgram(PU.p);
        for (let i = lv.length - 2; i >= 0; i--) {
          const lo = i === lv.length - 2 ? lv[i + 1].d : lv[i + 1].u, dst = lv[i].u;
          gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb); gl.viewport(0, 0, dst.w, dst.h);
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lo.tex); gl.uniform1i(PU.u.uT, 0);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lv[i].d.tex); gl.uniform1i(PU.u.uAdd, 1);
          gl.uniform2f(PU.u.uTx, 1 / lo.w, 1 / lo.h); gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
        gl.useProgram(PC.p);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, rtS.tex); gl.uniform1i(PC.u.uS, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lv[0].u.tex); gl.uniform1i(PC.u.uBl, 1);
        gl.uniform1f(PC.u.uExpo, hasF && IF !== gl.RGBA8 ? 1.15 : 1.6); gl.uniform1f(PC.u.uBloom, 0.9); gl.uniform1f(PC.u.uFlash, flash * fade);
        gl.uniform1f(PC.u.uSeed, (now % 1000) * 0.001);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.activeTexture(gl.TEXTURE0);
      }
      caption(REDUCED ? still : s.mix === 0 || s.loc >= TR * 0.45 ? s.i : -1);
      dots(REDUCED ? still : s.b);
    }

    /* ---------- running ---------- */
    let frames = 0, sum = 0, cuts = 0, ms = null;
    function loop() {
      if (!alive) return;
      raf = requestAnimationFrame(loop);
      const now = performance.now(), dt = last < 0 ? 0 : now - last; last = now;
      if (!visible) return;
      if (FROZEN == null) T += typeof window.__filmDT === 'number' ? window.__filmDT : Math.min(dt, 50) / 1000;   // (__filmDT: a fixed step, for filming)
      draw(now);
      if (outroAt && outroDone && now - outroAt > 1800 * 0.7) { const f = outroDone; outroDone = null; f(); }
      // slow frames: fewer points, fewer pixels (twice at most)
      if (FROZEN == null && cuts < 2 && !outroAt && !window.__filmNoCut) {
        frames++; if (frames > 30 && frames <= 90) sum += dt;
        if (frames === 90) {
          ms = Math.round(sum / 60 * 10) / 10;
          if (ms > 26) { cuts++; N = Math.max(16384, N >> 1); scale *= 0.82; W = H = 0; resize(); frames = 0; sum = 0; }
          else cuts = 2;
        }
      }
    }
    const onVis = () => { visible = !document.hidden && inView; };
    let io = null;
    if ('IntersectionObserver' in window) { io = new IntersectionObserver((es) => { inView = es[0].isIntersecting; onVis(); }); io.observe(cv); }
    document.addEventListener('visibilitychange', onVis);
    addEventListener('resize', resize);
    const onLost = (e) => { e.preventDefault(); alive = false; cancelAnimationFrame(raf); };
    cv.addEventListener('webglcontextlost', onLost);
    resize();
    if (REDUCED) draw(performance.now()); else raf = requestAnimationFrame(loop);

    return {
      supported: true,
      get detail() { return { points: N, scale: Math.round(scale * 100) / 100, dpr: Math.round(dpr * 100) / 100, bloom: !direct, float: IF !== gl.RGBA8, ms }; },
      stop() {
        alive = false; cancelAnimationFrame(raf); clearTimeout(capTimer);
        removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVis); if (io) io.disconnect();
        cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointerleave', onLeave); cv.removeEventListener('webglcontextlost', onLost);
        if (dotsEl) dotsEl.onclick = null;
        try { drop(rtS); lv.forEach((l) => { drop(l.d); drop(l.u); }); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) {}
      },
      outro(done) {
        if (REDUCED || !alive) { done(); return; }
        outroDone = done; outroAt = performance.now();
        setTimeout(() => { if (outroDone) { const f = outroDone; outroDone = null; f(); } }, 3200);
      },
      renderAt(t) { const keep = FROZEN; FROZEN = t; draw(performance.now()); FROZEN = keep; },
      go
    };
  }
  WL.film = { start, chapters: CH.map((c) => c.name) };
})();
