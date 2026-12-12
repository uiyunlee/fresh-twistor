/* Elements — a lesson's 3D scene, and its Revise step.
   The scene (js/explore/map.js) sits faintly behind the lesson's title, drawn by the engine Elements shares with Twistor
   (../../fresh-explore.js, ../../fresh-explore-kinds.js; Elements' own kinds in js/explore/). It is still until the
   student turns it, and stops when they leave the page.
   Revise: study methods and practice games (../../fresh-revise.js) built from the lesson's own material: its key ideas,
   Formulas taken apart, Think first, Solved in full and its practice generator.
   Revise counts as done once it has been used (el-xr: { v: revised }; x is from the Explore step there used to be). */
(function () {
  'use strict';
  /* which file holds each kind of scene (0: the shared kinds) */
  const FILE = { plot: 0, vec: 0, mech: 0, shape: 'shapes', blocks: 'shapes', geo: 'shapes', helix: 'curves', surf: 'curves', de: 'curves', seq: 'curves', cplx: 'curves', mat: 'curves', conic: 'curves', linz: 'curves', dist: 'data', curve: 'data', data: 'data', net: 'dec', lamina: 'dec' };
  const got = {};
  const once = (src) => got[src] || (got[src] = EL.script(src).catch((e) => { delete got[src]; throw e; }));
  const v = () => EL.V || '1';
  const engine = () => once(`../../fresh-explore.js?v=${v()}`).then(() => Promise.all([once(`../../fresh-explore-kinds.js?v=${v()}`), once(`js/explore/map.js?v=${v()}`)]));

  const used = () => EL.get('el-xr', {});
  EL.xr = {
    has: (k, id) => !!(used()[k] || {})[id],
    mark(k, id) { const s = used(); s[k] = s[k] || {}; if (s[k][id]) return false; s[k][id] = 1; EL.put('el-xr', s); return true; }
  };

  /* the way each lesson's scene was last turned, kept while the page is open */
  const cams = {};
  EL.explore = {
    /* lesson id's scene in host, behind its title; returns the function that stops it */
    back(host, id) {
      let h = null, dead = false;
      if (!host) return () => {};
      engine()
        .then(() => { const sc = (window.EL_EXPLORE || {})[id]; if (!sc) throw new Error('no scene'); const f = FILE[sc.k]; return (f ? once(`js/explore/${f}.js?v=${v()}`) : Promise.resolve()).then(() => sc); })
        .then((sc) => { if (dead || !host.isConnected) return; h = window.FreshExplore.mount(host, sc, { bg: true, cam: (cams[id] = cams[id] || {}) }); host.classList.add('on'); })
        .catch(() => {});
      return () => { dead = true; if (h) h.destroy(); };
    }
  };

  /* ---------- Revise: the lesson's material, as the methods and games use it ---------- */
  const plainTex = (s) => String(s || '').replace(/\\p[a-d]\{/g, '{');
  const plainLen = (s) => String(s || '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[${}\\^_]/g, '').length;
  const tryGen = (id, seed) => { try { return EL.gens[id](EL.rng(seed)); } catch (e) { return null; } };
  /* a generated question asks to be typed; here it is read, so "Type p then q." is left off */
  const said = (q) => String(q || '').replace(/\s*Type [^.]*\.\s*$/, '');
  const small = (h) => `<p style="margin:.6em 0 0;font-size:.86em;opacity:.78">${h}</p>`;
  function material(t, dz) {
    const id = t.id, mt = EL.mtext, fs = dz.f || [], gen = EL.gens[id];
    const ideas = t.k.map((k) => mt(k));
    const cards = [], pairs = [], orders = [];
    fs.forEach((f, i) => cards.push({ id: `f:${id}:${i}`, kind: 'Formula', f: `<p style="margin:0;font-weight:600">${EL.esc(f.n)}</p>${small('Write it down, and say when you would use it.')}`, b: EL.tex(plainTex(f.f), true) + (f.u ? small(mt(f.u)) : '') }));
    ['tw', 'tl'].forEach((k) => { const q = dz[k]; if (q && q.q) cards.push({ id: `${k}:${id}`, kind: 'Think it through', f: mt(q.q), b: (q.a ? `<p style="margin:0;font-weight:600">${EL.tex(q.a)}</p>` : '') + (q.y ? small(mt(q.y)) : '') }); });
    const qs = [];
    if (gen) for (let s = 1; s <= 40 && qs.length < 24; s++) { const q = tryGen(id, 9000 + s); if (q && q.q && q.a) qs.push(Object.assign(q, { seed: 9000 + s })); }
    qs.slice(0, 6).forEach((q) => cards.push({ id: `g:${id}:${q.seed}`, kind: 'Quick question', f: mt(said(q.q)) + (q.how ? small(EL.esc(q.how)) : ''), b: `<p style="margin:0;font-weight:600">${EL.tex(q.a)}</p>${(q.sol || []).length ? `<div style="margin-top:.6em;font-size:.86em;text-align:left;overflow-x:auto">${q.sol.map((x) => EL.tex(x, true)).join('')}</div>` : ''}` }));
    /* Match: short questions with their answers, each answer different; formulas and their names if there are too few */
    const seenA = new Set(), seenQ = new Set();
    qs.filter((q) => plainLen(q.q) <= 120 && plainLen(q.a) <= 40).forEach((q) => { const a = String(q.a).replace(/\s+/g, ''); if (pairs.length >= 8 || seenA.has(a) || seenQ.has(q.q)) return; seenA.add(a); seenQ.add(q.q); pairs.push([mt(said(q.q)), EL.tex(q.a)]); });
    /* too few short questions: each symbol in Formulas taken apart with what it stands for, then each formula with its name */
    const seenS = new Set(); if (pairs.length < 4) fs.forEach((f) => (f.p || []).forEach(([sym, mean]) => { const k = String(sym).trim(); if (pairs.length < 8 && !seenS.has(k)) { seenS.add(k); pairs.push([EL.tex(plainTex(sym)), mt(mean)]); } }));
    if (pairs.length < 4) fs.forEach((f) => { if (pairs.length < 8) pairs.push([EL.esc(f.n), EL.tex(plainTex(f.f))]); });
    /* Order: Solved in full, then generated solutions with three steps or more (no two steps the same) */
    [].concat(dz.s || []).forEach((x) => { if (x && x.st && x.st.length >= 3) orders.push({ q: mt(x.q), st: x.st.map(([m, w]) => [EL.tex('\\displaystyle ' + plainTex(m)), w ? mt(w) : '']) }); });
    qs.filter((q) => (q.sol || []).length >= 3 && new Set(q.sol).size === q.sol.length).slice(0, 3).forEach((q) => orders.push({ q: mt(said(q.q)), st: q.sol.map((x) => [EL.tex('\\displaystyle ' + x), '']) }));
    return { id, title: t.title, store: 'el-rv', ideas, cards, pairs, orders };
  }
  EL.revise = {
    material,
    load: () => once(`../../fresh-revise.js?v=${v()}`),
    pane(pane, t, mode, after, onDone) {
      pane.innerHTML = `<div class="rv-host"><p class="loading">Getting the methods ready…</p></div>${after}`;
      const host = pane.querySelector('.rv-host');
      let h = null, dead = false;
      Promise.all([EL.revise.load(), EL.deep.load(t.id)])
        .then(([, dz]) => {
          if (dead || !host.isConnected) return;
          h = window.FreshRevise.mount(host, Object.assign(material(t, dz || {}), {
            mode,
            onMode: (m) => { try { history.replaceState(null, '', `#t/${t.id}/revise${m ? '/' + m : ''}`); } catch (e) {} },
            onDone
          }));
        })
        .catch(() => { if (host.isConnected) host.innerHTML = '<p class="loading">The study methods could not be loaded. Check your connection and reload the page.</p>'; });
      return () => { dead = true; if (h) h.destroy(); };
    }
  };
  /* a focus timer left running shows again after a reload */
  document.addEventListener('DOMContentLoaded', () => { try { if (sessionStorage.getItem('fresh-focus')) EL.revise.load(); } catch (e) {} });
})();
