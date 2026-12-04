// Timeline authoring helpers. Each section file calls TL.add(fn) and fn pushes
// shots with TL.shot / stage factories. timeline.js assembles everything.
(function (G) {
  'use strict';
  const T = (G.TL = { shots: [], spk: [], sections: [] });
  T.add = (fn) => T.sections.push(fn);
  T.shot = (s) => { T.shots.push(s); return s; };

  // ---- word lookup (times from the voiceover transcript)
  const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
  // the occurrence of `word` nearest to time `near` (within 8 s)
  function find(word, near) {
    const W = G.WORDS || [];
    const n = norm(word);
    let best = null;
    for (const x of W) {
      if (norm(x.w) !== n) continue;
      const d = Math.abs(x.s - near);
      if (d <= 8 && (!best || d < best.d)) best = { d, x };
    }
    if (!best) throw new Error('word not found: ' + word + ' near ' + near);
    return best.x;
  }
  T.at = (word, near) => find(word, near).s;
  T.end = (word, near) => find(word, near).e;

  // ---- who is talking (drives mouth movement)
  T.say = (id, t0, t1) => T.spk.push([t0, t1, id]);

  // ---- camera shorthands
  T.C = (on, size, o) => Object.assign({ on, size }, o || {});
  T.Z = (z, u, v, o) => Object.assign({ z, u, v }, o || {});

  // ---- stage: an environment + base character blocking.
  // st(t, view, cam, mods, extra): mods[id] = overrides | null (remove) | {...} (add)
  T.stage = function (env, base, def) {
    return function (t, view, cam, mods, extra) {
      mods = mods || {};
      const chars = [];
      const ids = Object.keys(base).concat(Object.keys(mods).filter((k) => !(k in base)));
      for (const id of ids) {
        const m = mods[id];
        if (m === null || m === false) continue;
        const b = base[id];
        if (b === null && !m) continue;
        const o = Object.assign({ id: (m && m.as) || (b && b.as) || id }, b || {}, m === true ? {} : m || {});
        delete o.as;
        chars.push(o);
      }
      return T.shot(Object.assign({ t, v: env + '.' + view, cam, chars }, def || {}, extra || {}));
    };
  };

  // ---- outfits
  const C = G.CAST;
  const dup = (o) => JSON.parse(JSON.stringify(o));
  const S = (T.spec = {});
  S.youGray = dup(C.you); S.youGray.top = { type: 'hoodieOpen', color: '#9aa0a8', inner: '#ffffff', star: true };
  S.youTee = dup(C.you); S.youTee.top = { type: 'tee', color: '#cf1b22' };
  S.avaHoodie = dup(C.ava); S.avaHoodie.top = { type: 'hoodie', color: '#cf1b22' };
  S.youSuit = dup(C.you); S.youSuit.top = { type: 'hoodieOpen', color: '#cf1b22', inner: '#ffffff', star: true };
  S.ivyHoodie = dup(C.ivy); S.ivyHoodie.top = { type: 'hoodie', color: '#9aa0a8' };
  S.ivyPJ = dup(C.ivy); S.ivyPJ.top = { type: 'tee', color: '#f6b9cf' }; S.ivyPJ.legs = { type: 'pants', color: '#f6b9cf' };
  S.ivyPJ.hair = { style: 'bun', color: '#7b4a2e' }; S.ivyPJ.shoes = { color: '#ffffff', sole: '#f6b9cf' }; S.ivyPJ.earring = false;
  S.avaPJ = dup(C.ava); S.avaPJ.top = { type: 'tee', color: '#bfe3f2' }; S.avaPJ.legs = { type: 'pants', color: '#bfe3f2' };
  S.avaBakery = dup(C.ava); S.avaBakery.top = { type: 'tee', color: '#f4e3c8' }; S.avaBakery.hair = { style: 'ponytail', color: '#7b4a2e' };
  S.avaDress = dup(C.ava); S.avaDress.top = { type: 'tee', color: '#d7263d' }; S.avaDress.legs = { type: 'skirt', color: '#d7263d' };
  S.avaDress.shoes = { color: '#d7263d', sole: '#2b2b2b' };
  S.ivyDress = dup(S.avaDress);
  S.ivyCoat = dup(S.avaDress); S.ivyCoat.top = { type: 'jacket', color: '#2b2b33', inner: '#d7263d' };
  S.ethanCar = dup(C.ethan);
  S.waiter = dup(C.ethan); S.waiter.skin = '#f6d2b8'; S.waiter.hair = { style: 'short', color: '#2a2220' };
  S.waiter.top = { type: 'tee', color: '#f4f4f4' }; S.waiter.legs = { type: 'pants', color: '#1f1f24' }; S.waiter.glasses = false; S.waiter.eye = 'dot';
})(window);
