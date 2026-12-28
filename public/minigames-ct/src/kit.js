// The shared frame of our own mini-games: the card on top, the stage, the clock, the end. Each game in this folder that
// starts with MG.kit.game(...) only writes its own rules and drawing. Loaded before every game of ours. SAFE TO EDIT.
//
//   MG.kit.game('stackUp', { id, name, how, tips, time, wide, place, cap }, s => {
//     // s: the session. Set the game up here, then return what the kit calls:
//     return { frame(dt) {}, paint(g) {}, timeout() {}, peek() {} };
//   });
//
// `low` puts the big words at the bottom (when a face is at the top). `time` is the most seconds a round may take (45 at most: a mini-game is a bite, not a meal; a test checks it).
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp } = C, K = MG.kit = {};
  K.MAX = 45;
  /** Rush hour: how much of the time is left, and how much harder it gets. SAFE TO EDIT. */
  K.RUSH = { time: .88, level: .12 };
  /** A post's topic as shown to the player (the topic itself is an id: never translate it in place). */
  const TOPIC = { 'Rage game': 'Game bikin emosi', Horror: 'Horor', Cozy: 'Santai', 'Spicy challenge': 'Tantangan pedas', 'Street food': 'Jajanan', 'Night market': 'Pasar malam', 'Hidden gem': 'Tempat tersembunyi', 'Landmark tour': 'Tur landmark', 'Home cooking': 'Masakan rumah', Running: 'Lari', Lifting: 'Angkat beban', 'Dance cardio': 'Kardio dansa' };
  K.topic = id => TX(id, TOPIC[id] || id);
  K.INK = '#1b1433'; K.GOLD = '#ffe14d'; K.RED = '#ff5a4a'; K.GREEN = '#3fce8c'; K.PAPER = '#fffaf0';
  // four colours that never rely on colour alone: each has a shape too
  K.SET = [{ id: 'berry', c: '#e0447a', d: '#98285a', l: '#ff9abf' }, { id: 'gold', c: '#f7b92c', d: '#a85a10', l: '#ffe58a' }, { id: 'teal', c: '#289c85', d: '#0d4f4c', l: '#8fe3c8' }, { id: 'violet', c: '#8d69d2', d: '#432a7a', l: '#cfb8fb' }];
  const SHAPE = ['..11.11..|.1111111.|.1111111.|.1111111.|..11111..|...111...|....1....', '....1....|....1....|.1111111.|..11111..|..11111..|.111.111.|.1.....1.', '....1....|...111...|..11111..|.1111111.|.1111111.|.1111111.|..11111..', '....1....|...111...|..11111..|.1111111.|..11111..|...111...|....1....'];
  /** A small picture for colour i (heart, star, drop, diamond) centred on x, y. */
  K.shape = (g, i, x, y, c = '#fff', k = 1) => { g.fillStyle = c; SHAPE[i].split('|').forEach((row, j) => [...row].forEach((b, q) => { if (b === '1') g.fillRect(Math.round(x + (q - 4.5) * k), Math.round(y + (j - 3.5) * k), k, k); })); };
  /** A rounded pixel box with an ink edge and a light top. */
  K.panel = (g, x, y, w, h, c, light, edge = K.INK) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); g.fillStyle = edge; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2); g.fillStyle = c; g.fillRect(x + 2, y + 2, w - 4, h - 4); if (w > 9 && h > 9) { g.fillStyle = 'rgba(27,16,58,.17)'; g.fillRect(x + w - 4, y + 2, 2, h - 4); g.fillRect(x + 2, y + h - 4, w - 6, 2); } if (light) { g.fillStyle = light; g.fillRect(x + 2, y + 2, w - 4, 2); if (h > 9) g.fillRect(x + 2, y + 4, 1, h - 8); } };

  const MARK = { '?': '.#####.|##...##|.....##|....##.|...##..|...##..|.......|...##..|...##..', '!': '..###..|..###..|..###..|..###..|..###..|...#...|.......|..###..|..###..' };
  /** A big "?" or "!" in a speech box whose tip points at x, y (a head). Drawn from squares, never from a font, so it always shows. `age` (seconds) makes it pop in. */
  K.mark = (g, q, x, y, age = 1, W = 288) => { const k = age < .12 ? 4 : 3, w = 7 * k + 14, h = 9 * k + 12, X = Math.round(clamp(x - w / 2, 3, W - w - 3)), Y = Math.max(3, Math.round(y - h - 8)), c = q === '?' ? '#7b4fd0' : K.RED; g.fillStyle = K.INK; g.fillRect(X - 2, Y - 2, w + 4, h + 4); for (let i = 0; i < 6; i++) g.fillRect(Math.round(x) - 7 + i, Y + h + 2 + i, 14 - i * 2, 1); g.fillStyle = '#fff'; g.fillRect(X, Y, w, h); g.fillStyle = c; g.fillRect(X + 3, Y + 3, w - 6, h - 6); g.fillStyle = '#fff'; MARK[q].split('|').forEach((row, j) => [...row].forEach((b, i) => { if (b === '#') g.fillRect(X + 7 + i * k, Y + 6 + j * k, k, k); })); };

  // ---------- sound: single notes (so a streak can climb a scale) and one held voice. Both follow the game's Effects setting.
  let ac = null; const audio = () => { if (!C.sound) return null; try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }, SCALE = [0, 2, 4, 7, 9];
  /** A note `n` steps up a scale that can't sound wrong (0 is A4). */
  K.note = (n, len = .14, type = 'triangle', vol = .07) => { const a = audio(); if (!a) return; n = Math.min(n, 14); const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type; o.frequency.value = 440 * 2 ** ((SCALE[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len); };
  /** A drum: 'kick', 'hat' or 'snare'. */
  K.drum = kind => { const a = audio(); if (!a) return; const t = a.currentTime, g = a.createGain(), o = a.createOscillator(), [f0, f1, len, v, type] = { kick: [150, 45, .14, .16, 'sine'], hat: [6200, 5200, .03, .02, 'square'], snare: [330, 120, .1, .09, 'triangle'] }[kind]; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len); };
  /** One voice that holds: set(hertz, loudness 0 to 1), stop(). */
  K.voice = (type = 'triangle') => { let o = null, g = null; return { set(f, v) { const a = audio(); if (!a) return; if (!o) { o = a.createOscillator(); g = a.createGain(); o.type = type; g.gain.value = 0; o.connect(g).connect(a.destination); o.start(); } o.frequency.setTargetAtTime(f, a.currentTime, .02); g.gain.setTargetAtTime(v * .06, a.currentTime, .03); }, stop() { if (o) { g.gain.setTargetAtTime(0, ac.currentTime, .03); o.stop(ac.currentTime + .2); o = null; } } }; };

  K.game = (name, spec, start) => {
    const { id, how, tips, time, wide = false, low = false, place = 'public-park-day', cap = '' } = spec, W = wide ? 440 : 288, H = 216, TOP = low ? 'word' : 'word top';
    MG[name] = {
      id, name: spec.name, how, tips, time,
      mount(host, o = {}) {
        const rush = o.twist === 'rush', life = C.life(), kept = new Map(), keep = (k, f) => { if (!kept.has(k)) kept.set(k, f()); return kept.get(k); };
        const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: TOP, ariaLive: 'polite' }), flash = el('div', { className: 'flash' }), stage = el('div', { className: 'stage ' + (wide ? 'one' : 'edit') }, view, flash, word);
        view.setAttribute('role', 'img'); view.setAttribute('aria-label', spec.name);
        const capEl = el('span', { className: 'cap', text: cap }), title = el('b', { text: spec.name }), film = el('i'), lcd = el('span', { className: 'lcd' }), icon = C.canvas(56, 56, 'px'), under = el('div', { className: 'under' });
        host.replaceChildren(el('div', { className: 'game ct-game' }, el('div', { className: 'brief talk slim' }, icon, el('div', {}, capEl, title, el('div', { className: 'film', title: TX('Time left', 'Sisa waktu') }, film)), lcd), stage, under));
        const pops = [], bits = [], voices = [], calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches; let bump = 0, bumped = false; let scene = null, wordFor = 0, clock = false, over = false, last = -1, game = null; const limit = Math.min(K.MAX, time) * (rush ? K.RUSH.time : 1);
        g.imageSmoothingEnabled = false;

        const s = {
          W, H, o, g, life, keep, el, view, stage, under, rush, limit, t: 0, get scene() { return scene; }, get over() { return over; }, get left() { return Math.max(0, limit - s.t); },
          a: clamp((o.level ?? 0) + (rush ? K.RUSH.level : 0), 0, 1), me: o.character || CT.characters.remi, cast: C.shuffle(Object.values(C.cast)),
          cap: x => { if (capEl.textContent !== x) capEl.textContent = x; }, title: x => { if (title.textContent !== x) title.textContent = x; }, lcd: x => { x = String(x); if (lcd.textContent !== x) lcd.textContent = x; },
          icon: c => { const q = icon.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 56, 56); const k = Math.max(1, Math.floor(56 / Math.max(c.width, c.height))), f = Math.min(k, 56 / Math.max(c.width, c.height)); q.drawImage(c, Math.round(28 - c.width * f / 2), Math.round(28 - c.height * f / 2), c.width * f, c.height * f); },
          say: (x, cls = '', sec = 1) => { word.textContent = x; word.className = TOP + ' show ' + cls; wordFor = sec; },
          flash: () => { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); },
          run: on => { clock = on; },
          button: (text, f, cls = '', key) => { const b = el('button', { className: 'btn ' + cls, type: 'button', text }); if (f) life.on(b, 'click', () => { if (!over) f(b); }); if (key) s.key(key, () => { if (!b.disabled) f(b); }, null, b); under.append(b); return b; },
          /** Keys work when the page or the game has focus. `up` runs on release (for holding). */
          key: (keys, down, up, own) => { keys = [].concat(keys); life.on(root, 'keydown', e => { const at = e.composedPath()[0]; if ((e.key === ' ' || e.key === 'Enter') && at.tagName === 'BUTTON' && at !== own && !at.classList.contains('hold') && at.matches(':focus-visible')) return; if (!keys.includes(e.key) || e.repeat || over || !(e.target === document.body || host.contains(e.target) || (host.getRootNode().host === e.target))) return; e.preventDefault(); down(e.key); }); if (up) life.on(root, 'keyup', e => { if (keys.includes(e.key)) up(e.key); }); },
          at: e => { const r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; },
          tap: f => { view.style.touchAction = 'none'; life.on(view, 'pointerdown', e => { if (e.button || over || !scene) return; e.preventDefault(); const p = s.at(e); f(p.x, p.y, e); }); },
          drag: (down, move, up) => { let on = null; s.tap((x, y, e) => { on = e.pointerId; try { view.setPointerCapture(on); } catch (x) { /* a test's pointer */ } down(x, y); }); life.on(root, 'pointermove', e => { if (e.pointerId === on && !over) { const p = s.at(e); move(p.x, p.y); } }); for (const ev of ['pointerup', 'pointercancel']) life.on(root, ev, e => { if (e.pointerId === on) { on = null; const p = s.at(e); up(p.x, p.y, ev === 'pointercancel'); } }); },
          /** Press and hold: the button, the stage and Space or Enter all do the same. */
          hold: (btn, set) => { let finger = null; const go = v => { if (over && v) return; if (!v) finger = null; btn.classList.toggle('down', v); set(v); }; for (const x of [btn, view]) { life.on(x, 'pointerdown', e => { if (e.button) return; e.preventDefault(); finger = e.pointerId; go(true); }); life.on(x, 'contextmenu', e => e.preventDefault()); } view.style.touchAction = 'none'; for (const ev of ['pointerup', 'pointercancel', 'blur']) life.on(root, ev, e => { if (ev === 'blur' || finger === null || e.pointerId === finger) go(false); }); s.key([' ', 'Enter'], () => go(true), () => go(false)); return go; },

          bg: (dim = 0) => { g.drawImage(scene, wide ? 0 : -76, 0); if (dim) { g.fillStyle = `rgba(20,14,44,${dim})`; g.fillRect(0, 0, W, H); } },
          person: (look, pose = 'stand', face = 'calm') => keep('p' + s.idOf(look) + pose + face, () => C.person(look, { pose, expression: face })),
          walker: (look, dir, i, face = 'calm') => keep('w' + s.idOf(look) + dir + i + face, () => C.walker(look, { dir, phase: i / 10, expression: face })),
          head: look => keep('h' + s.idOf(look), () => C.head(look)),
          idOf: (() => { const ids = new WeakMap(); let n = 1; return x => { if (!ids.has(x)) ids.set(x, n++); return ids.get(x) + '|'; }; })(),
          /** Someone standing with their feet at x, y (whole pixels, natural size). */
          draw: (look, pose, face, x, y, dy = 0) => { C.shadow(g, x, y, 22); g.drawImage(s.person(look, pose, face), Math.round(x) - 64, Math.round(y + dy) - 186); },
          /** Text with an ink edge that always stays inside the picture. */
          text: (x, px, py, size = 16, color = '#fff', align = 'center') => { g.font = `700 ${size}px Silkscreen, monospace`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const w = g.measureText(x).width; let q = align === 'center' ? px - w / 2 : align === 'right' ? px - w : px; q = Math.round(clamp(q, 4, Math.max(4, W - w - 4))); py = Math.round(clamp(py, size, H - 5)); g.fillStyle = K.INK; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [2, 2]]) g.fillText(x, q + i, py + j); g.fillStyle = color; g.fillText(x, q, py); },
          /** A short score that floats up from x, y. A new one replaces an old one it would cover. */
          pop: (x, px, py, color = K.GOLD) => { for (let i = pops.length - 1; i >= 0; i--) if (Math.abs(pops[i].px - px) < 90 && Math.abs(Math.max(36, py) - (pops[i].py - pops[i].t * 26)) < 22) pops.splice(i, 1); pops.push({ x, px, py: Math.max(36, py), color, t: 0 }); if (pops.length > 4) pops.shift(); },
          /** Sparks or dust from x, y: little squares that fly out and fall. */
          burst: (x, y, colors = [K.GOLD, '#fff'], n = 10, speed = 90) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .5, v = speed * (.5 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * .35, c: colors[i % colors.length], t: 0, k: .35 + Math.random() * .25, z: i % 3 ? 2 : 3 }); } if (bits.length > 90) bits.splice(0, bits.length - 90); },
          /** The whole picture jolts down for an instant: something heavy landed. */
          bump: (px = 3) => { if (!calm) bump = px; },
          voice: type => { const v = K.voice(type); voices.push(v); return v; },
          bar: (x, y, w, h, k, c) => { g.fillStyle = K.INK; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = '#46527a'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, Math.round(w * clamp(k, 0, 1)), h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, Math.round(w * clamp(k, 0, 1)), 2); if (h > 5) { g.fillStyle = 'rgba(27,16,58,.22)'; g.fillRect(x, y + h - 1, w, 1); } },
          /** The round is over: a last word, then the score (0 to 1) goes to the game. */
          end: (score, text, more = {}) => { if (over) return; over = true; clock = false; voices.forEach(v => v.stop()); score = clamp(score, 0, 1); word.textContent = text; word.className = TOP + ' show ' + (score >= .85 ? 'great' : score >= .5 ? '' : 'poor'); wordFor = 9; C.sfx(score >= .5 ? 'win' : 'bad'); for (const b of under.querySelectorAll('button')) b.disabled = true; life.after(1.4, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), ...more }); }); }
        };
        s.icon(s.head(s.me));

        life.loop(dt => {
          if (!scene) return;
          if (wordFor > 0 && !over && (wordFor -= dt) <= 0) word.className = TOP;
          for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > b.k) bits.splice(i, 1); }
          if (bump > .3) { bump *= Math.exp(-dt * 14); bumped = true; view.style.transform = `translateY(${bump.toFixed(1)}px)`; } else if (bumped) { bumped = false; view.style.transform = ''; }
          for (const p of pops) p.t += dt; while (pops.length && pops[0].t > .9) pops.shift();
          if (!over && clock) { s.t += dt; if (s.t >= limit) { s.t = limit; game.timeout(); } }
          const k = clock || s.t > 0 ? 1 - s.t / limit : 1; film.style.width = Math.max(0, k * 100) + '%'; film.className = k < .3 ? 'low' : '';
          s.now = (s.now || 0) + dt; if (game.frame) game.frame(dt);
          const f = Math.floor(s.now * 30); if (f !== last) { last = f; game.paint(g); for (const b of bits) { g.fillStyle = b.c; g.fillRect(Math.round(b.x), Math.round(b.y), b.z, b.z); } pops.forEach((p, i) => { const y = q => Math.max(16, q.py - q.t * 26); if (!pops.some((q, j) => j > i && Math.abs(q.px - p.px) < 120 && Math.abs(y(q) - y(p)) < 18)) s.text(p.x, p.px, y(p), 16, p.color); }); }
        });
        C.pic(o.place || place).then(i => { scene = i; game = start(s); if (clock === false && !game.waits) clock = true; }).catch(e => { word.textContent = e.message; word.className = 'word top show poor'; });
        return { stop: () => { voices.forEach(v => v.stop()); life.stop(); }, peek: () => game && game.peek ? { t: s.t, over, ...game.peek() } : null, get play() { return game; } };
      }
    };
  };
})(window);
