// Shared helpers for the Clout Tycoon mini-games. Needs ct-rig.bundle.js first.
// Every game is MiniGames.<id> = { id, name, how, mount(host, options) }.
// mount() returns { stop() } and calls options.onDone({ score: 0..1, stars: 1..3, ... }) once, when the player finishes.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames = root.MiniGames || {}, C = MG.core = {};

  C.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  C.rnd = (a, b) => a + (b - a) * Math.random();
  C.any = a => a[Math.random() * a.length | 0];
  C.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // same thresholds as the published build
  C.stars = score => score >= .8 ? 3 : score >= .5 ? 2 : 1;

  C.el = (tag, props, ...kids) => {
    const e = document.createElement(tag);
    for (const k in props || {}) { const v = props[k]; if (v == null || v === false) continue; if (k === 'on') for (const n in v) e.addEventListener(n, v[n]); else if (k === 'text') e.textContent = v; else if (k in e && k !== 'style') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
    e.append(...kids.flat().filter(x => x != null)); return e;
  };
  C.canvas = (w, h, cls) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (cls) c.className = cls; return c; };

  // ---------- pictures ----------
  const pics = {};
  C.pic = name => pics[name] || (pics[name] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Missing picture: ' + name)); i.src = (root.MG_ART && root.MG_ART[name]) || 'art/' + name + '.png'; }));

  const toCanvas = r => { const c = C.canvas(r.width, r.height); c.getContext('2d').putImageData(new ImageData(r.data, r.width, r.height), 0, 0); return c; };
  C.person = (ch, o) => toCanvas(CT.render(ch, { style: 'neon', pose: 'stand', expression: 'calm', t: 0, ...o }));
  C.walker = (ch, o) => toCanvas(CT.renderSide(ch, { dir: 1, gait: 1, expression: 'calm', ...o }));
  C.head = ch => { const s = C.person(ch, { expression: 'happy' }), c = C.canvas(56, 56); c.getContext('2d').drawImage(s, 36, 18, 56, 56, 0, 0, 56, 56); return c; };

  // Pet frames are drawn once and kept. 8 walking frames, 12 idle frames.
  const petCache = new Map(); let nextKey = 1; const keys = new WeakMap();
  C.pet = (pet, { view = 'side', anim = 'idle', t = 0, flip = false, mood = 'calm' } = {}) => {
    if (!keys.has(pet)) keys.set(pet, nextKey++);
    const walk = anim === 'walk', len = walk ? CT.PET_WALK_SECONDS : CT.PET_IDLE_SECONDS, n = walk ? 8 : 12, f = Math.floor((t / len % 1) * n), key = [keys.get(pet), view, anim, f, flip, mood].join();
    if (!petCache.has(key)) { if (petCache.size > 900) petCache.clear(); petCache.set(key, toCanvas(CT.renderPet(pet, { view, anim, t: f / n * len, flip, mood, aura: false }))); }
    return petCache.get(key);
  };
  C.shadow = (g, x, y, w) => { g.fillStyle = 'rgba(28,18,52,.28)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), w, 4, 0, 0, 7); g.fill(); };

  // ---------- small things drawn by hand on a 24x24 grid, with an ink outline ----------
  C.box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  C.oval = (g, cx, cy, rx, ry, c) => { g.fillStyle = c; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) { const k = 1 - ((y + .5 - cy) / ry) ** 2; if (k <= 0) continue; const w = Math.round(rx * Math.sqrt(k)); g.fillRect(Math.round(cx) - w, y, w * 2, 1); } };


  // ---------- one clock for everything, so a test can drive it by hand with core.tick(seconds) ----------
  const loops = new Set(); let last = 0;
  C.manual = false;
  C.tick = dt => { for (const f of [...loops]) if (loops.has(f)) f(dt); };
  const frame = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!C.manual) C.tick(dt); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  C.life = () => {
    const off = [], mine = new Set(); let waits = [];
    const add = f => { mine.add(f); loops.add(f); };
    add(dt => { const due = []; waits = waits.filter(w => (w.s -= dt) > 0 || (due.push(w.f), false)); due.forEach(f => f()); });
    return {
      loop: add,
      on: (target, ev, f, opt) => { target.addEventListener(ev, f, opt); off.push(() => target.removeEventListener(ev, f, opt)); },
      after: (s, f) => waits.push({ s, f }),
      stop() { off.forEach(f => f()); off.length = 0; mine.forEach(f => loops.delete(f)); mine.clear(); waits = []; }
    };
  };

  // ---------- sound: short synthesised blips, no files ----------
  let ac = null; C.sound = true;
  const tone = (f0, f1, at, len, type, vol) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
  const SFX = {
    shutter: () => { tone(2400, 300, 0, .04, 'square', .05); tone(1500, 200, .07, .05, 'square', .05); },
    good: () => [660, 880, 1320].forEach((f, i) => tone(f, f, i * .07, .12, 'triangle', .09)),
    bad: () => tone(220, 110, 0, .25, 'sawtooth', .05),
    tick: () => tone(900, 900, 0, .04, 'triangle', .04),
    clue: () => { tone(520, 780, 0, .09, 'triangle', .07); },
    call: () => { tone(980, 1960, 0, .16, 'sine', .08); tone(980, 2300, .2, .2, 'sine', .08); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * .1, .2, 'triangle', .09))
  };
  C.sfx = name => { if (!C.sound) return; try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); SFX[name](); } catch (e) { /* no audio here: the games never depend on it */ } };

  C.starRow = n => C.el('div', { className: 'stars', role: 'img', ariaLabel: n + ' of 3 stars' }, [1, 2, 3].map(i => C.el('i', { className: i <= n ? 'on' : '' })));

  // ---------- people who already exist in the workshop's recurring cast ----------
  const W = '#f7f1ea', INK = '#2d2438', GOLD = '#ffc94d';
  const face = (shape, eyes, brows, nose, iris, o) => ({ shape, eyes, brows, nose, iris, lips: 'natural', marks: 'none', beard: 'none', ...o });
  const hair = (id, color, color2, fx) => ({ id, color, color2: color2 || '#ff8fb8', fx: fx || 'none' });
  const it = (id, color, color2, pattern) => ({ id, color, color2: color2 || '#ffffff', pattern: pattern || 'solid' });
  C.cast = {
    paz: { name: 'Paz', role: 'Playground monitor', look: { build: 'curvy', skin: '#c98558', face: face('round', 'doe', 'soft', 'button', '#6b4226', { marks: 'blush' }), hair: hair('ponytail', '#4a2f2a', GOLD), hat: it('cap', '#ff9a3d', W), top: it('tee', '#ff9a3d', W, 'star'), bottom: it('shorts', '#35407f'), socks: it('crew', W, '#ff9a3d'), shoes: it('sneakers', '#5fc4e8'), neck: it('pendant', '#b9bdd0') } },
    tilda: { name: 'Tilda', role: 'Shopkeeper', look: { build: 'curvy', skin: '#fbe0cc', face: face('round', 'doe', 'soft', 'button', '#8a5fc9', { marks: 'blush' }), hair: hair('buns', '#e8b03c'), glasses: { id: 'round', color: '#c43d5a' }, top: it('sweater', GOLD, '#e8483f', 'stripes'), apron: it('waist', '#4a86d8'), bottom: it('midi', '#6a4bb8'), socks: it('tights', INK), shoes: it('loafers', '#7a4a35') } },
    luc: { name: 'Luc', role: 'Waiter', look: { skin: '#a5673f', face: face('oval', 'cat', 'arched', 'straight', '#6b4226', { beard: 'mustache' }), hair: hair('curls', INK), top: it('shirt', W), outer: it('vest', INK), neck: it('tie', INK), apron: it('waist', INK), bottom: it('straight', INK), shoes: it('loafers', INK) } },
    lulu: { name: 'Lulu', role: 'Boba seller', look: { skin: '#fbe0cc', face: face('round', 'doe', 'soft', 'button', '#8a5fc9', { marks: 'stars' }), hair: hair('buns', '#ff9ac2', '#5fc4e8', 'split'), hat: it('cat_ears', '#ff9ac2', W), top: it('hoodie', '#b48ae0', '#ffffff'), apron: it('bib', '#5fc4e8'), bottom: it('pleated', INK), shoes: it('platforms', W) } },
    dot: { name: 'Dot', role: 'Thrift shop owner', look: { skin: '#e9a981', face: face('oval', 'droopy', 'thin', 'snub', '#4f9a6b', { lipColor: '#c9505f' }), hair: hair('wavy', '#b9bdd0', '#ff9ac2', 'streaks'), glasses: { id: 'heart', color: '#e8483f' }, top: it('sweater', '#3fb5b0', '#ff9a3d', 'checker'), neck: it('pearls', W), ears: it('hoops', GOLD), bottom: it('maxi', '#c43d5a'), shoes: it('boots', INK) } }
  };
  C.places = { 'public-park-day': 'Public park', 'stores-day': 'Stores', 'night-market-evening': 'Night market', 'cafe-terrace-day': 'Café terrace', 'beach-day': 'Beach', 'rooftop-evening': 'Rooftop', 'city-park-afternoon': 'City park', 'boutique-day': 'Boutique' };
})(window);
