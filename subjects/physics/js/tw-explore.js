/* Twistor — a topic's 3D scene, and its Revise step.
   The scene (js/explore/map.js) sits faintly behind the topic's title, drawn by the engine Twistor shares with Elements
   (../../fresh-explore.js, ../../fresh-explore-kinds.js; Twistor's own kinds in js/explore/). It is still until the
   student turns it, and is drawn again only on a turn, a resize or a screen change.
   Revise: study methods and practice games (../../fresh-revise.js), from the topic's own key terms, equations, summary,
   worked examples and derivation; Flashcards opens Twistor's own spaced-repetition cards (#cards-<topic>). */
(function () {
  'use strict';
  const WL = (window.WL = window.WL || {});
  const V = '2';
  /* which file holds each kind of scene (0: the shared kinds) */
  const FILE = { vec: 0, mech: 0, wave: 'waves', ray: 'waves', spectrum: 'waves', circ: 'elec', field: 'elec', emi: 'elec', iv: 'elec', mains: 'elec', cap: 'elec', gas: 'matter', states: 'matter', expand: 'matter', heatcurve: 'matter', transfer: 'matter', depth: 'matter', float: 'matter', planets: 'matter', hooke: 'matter', coaster: 'matter', drag: 'matter', stress: 'matter', circle: 'matter', shm: 'matter', sankey: 'matter', meas: 'matter', med: 'matter', orbit: 'space', sky: 'space', cosmo: 'space', earth: 'space', climate: 'space', nuc: 'space' };
  const got = {};
  const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const once = (src) => got[src] || (got[src] = script(src).catch((e) => { delete got[src]; throw e; }));
  const engine = () => once(`../../fresh-explore.js?v=${V}`).then(() => Promise.all([once(`../../fresh-explore-kinds.js?v=${V}`), once(`js/explore/map.js?v=${V}`)]));
  /* the colours of a scene, from the page's own: lines on the night sky, ink on the white screen */
  const PAL = { dark: { a: '#8fb8ff', b: '#6fd6c8', c: '#ffc46b', d: '#b9a3ff', e: '#ff8f85', f: '#8fdc95' } };
  /* the way each topic's scene was last turned, kept while the page is open */
  const cams = {};

  WL.x3 = {
    /* topic id's scene in host, behind its title; returns the function that stops it */
    back(host, id) {
      let h = null, dead = false;
      if (!host) return () => {};
      engine()
        .then(() => { const sc = (window.TW_EXPLORE || {})[id]; if (!sc) throw new Error('no scene'); const f = FILE[sc.k]; return (f ? once(`js/explore/${f}.js?v=${V}`) : Promise.resolve()).then(() => sc); })
        .then((sc) => { if (dead || !host.isConnected) return; h = window.FreshExplore.mount(host, sc, { pal: PAL, bg: true, cam: (cams[id] = cams[id] || {}) }); host.classList.add('on'); })
        .catch(() => {});
      return () => { dead = true; if (h) h.destroy(); };
    },
    loadRevise: () => once(`../../fresh-revise.js?v=${V}`),
    /* the study methods for a topic; d is built by the topic page (it knows the notes) */
    revise(host, d) {
      host.innerHTML = '<p class="muted">Getting the methods ready…</p>';
      let h = null, dead = false;
      WL.x3.loadRevise().then(() => { if (!dead && host.isConnected) h = window.FreshRevise.mount(host, d); }).catch(() => { if (host.isConnected) host.innerHTML = '<p class="muted">The study methods could not be loaded. Check your connection, then reload the page.</p>'; });
      return () => { dead = true; if (h) h.destroy(); };
    }
  };
  /* a focus timer left running shows again after a reload */
  document.addEventListener('DOMContentLoaded', () => { try { if (sessionStorage.getItem('fresh-focus')) WL.x3.loadRevise(); } catch (e) {} });
})();
