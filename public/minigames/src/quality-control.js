// Quality Control (job: Factory shift). A batch rolls in on two belts. One product is faulty: tap it before the timer runs out.
// One guess per batch. Faster catches score more.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, P = MG.props, { el, clamp, any, shuffle } = C, H = 216, BELT = [106, 178];
  const GOODS = { car: 'toy cars', soda: 'soda cans', chips: 'chips', soap: 'soap', milk: 'milk', ramen: 'ramen cups' };
  const FAULTS = { recolor: 'the wrong colour', upside: 'upside down', bite: 'missing a piece', nick: 'chipped', dark: 'too dark', pale: 'too pale', crack: 'cracked', small: 'too small' };
  const POOL = [['recolor', 'upside', 'bite', 'dark'], ['recolor', 'bite', 'dark', 'crack', 'pale', 'small'], ['nick', 'crack', 'pale', 'small', 'dark', 'nick']];
  const GOOD = ['Good eye.', 'Caught it.', 'Nothing gets past you.', 'The line thanks you.'], ease = k => 1 - (1 - k) ** 3;

  // ---------- the factory floor, painted once per width ----------
  const walls = {};
  function backdrop(W) {
    if (walls[W]) return walls[W]; const c = C.canvas(W, H, 'px'), g = c.getContext('2d'), box = (col, ...r) => { g.fillStyle = col; g.fillRect(...r); };
    box('#4b5a88', 0, 0, W, 66); box('#3f4c78', 0, 66, W, 54); box('#566699', 0, 0, W, 3); for (let x = 0; x < W; x += 4) if ((x >> 2) % 2) box('#465582', x, 64, 4, 2);
    for (let x = 43; x < W; x += 44) { box('#35416a', x, 0, 1, 120); box('#5c6c9e', x + 1, 0, 1, 120); for (const y of [6, 60, 72, 112]) { box('#2c3559', x - 3, y, 2, 2); box('#7c8cba', x - 3, y, 1, 1); } }
    // windows with a skyline
    for (let x = W > 300 ? 152 : 74, n = 0; x + 70 < W; x += 96, n++) {
      box('#232a48', x - 3, 5, 76, 50); box('#8fd0ee', x, 8, 70, 44); box('#b9e6f6', x, 24, 70, 14); box('#dcf3f8', x, 38, 70, 14);
      [[4, 20], [14, 12], [27, 17], [40, 8], [52, 15], [62, 21]].forEach(([dx, h], i) => { box('#7fb2d3', x + dx, 52 - h - (n * 3 + i) % 5, 9, h + (n * 3 + i) % 5); box('#9cc8e2', x + dx, 52 - h - (n * 3 + i) % 5, 2, h + (n * 3 + i) % 5); });
      box('#f4fbff', x + 8 + n * 17 % 30, 13, 14, 3); box('#f4fbff', x + 12 + n * 17 % 30, 11, 8, 2); for (const dx of [22, 46]) box('#232a48', x + dx, 8, 2, 44); box('#232a48', x, 29, 70, 2); box('#3a456f', x - 3, 55, 76, 3); box('#6d7db0', x - 3, 55, 76, 1); box('rgba(255,255,255,.35)', x + 3, 10, 3, 16);
    }
    // copper pipe with brackets and a valve
    box('#8a3f22', 0, 80, W, 7); box('#c96a3a', 0, 80, W, 4); box('#f0a070', 0, 81, W, 1); box('rgba(20,20,50,.25)', 0, 87, W, 2); for (let x = 30; x < W; x += 88) { box('#2c3559', x, 78, 4, 11); box('#8f9bc4', x, 78, 1, 11); }
    const vx = W - 60; box('#2c3559', vx - 1, 70, 3, 10); C.oval(g, vx, 70, 7, 7, '#7d1b2c'); C.oval(g, vx, 70, 6, 6, '#e0453d'); C.oval(g, vx, 70, 3, 3, '#3f4c78'); box('#e0453d', vx - 6, 69, 12, 2); box('#e0453d', vx - 1, 64, 2, 12); box('#ff9d92', vx - 4, 65, 3, 1);
    // control cabinet on the left
    box('#232a48', 3, 34, 40, 86); box('#5d6a94', 4, 35, 38, 84); box('#7887b5', 4, 35, 38, 2); box('#46527c', 38, 35, 4, 84); box('#12202a', 8, 40, 28, 18); box('#1f7d6a', 9, 41, 26, 16); for (let i = 0; i < 6; i++) box('#7dffc8', 11 + i * 4, 53 - [3, 6, 4, 9, 7, 11][i], 2, [3, 6, 4, 9, 7, 11][i]); box('#aaf0d5', 9, 41, 26, 1);
    [['#e0453d', 10], ['#ffd858', 20], ['#3fce8c', 30]].forEach(([col, x]) => { C.oval(g, x, 67, 4, 4, '#232a48'); C.oval(g, x, 67, 3, 3, col); box('rgba(255,255,255,.6)', x - 2, 65, 2, 1); }); for (let y = 78; y < 112; y += 5) box('#46527c', 9, y, 26, 2); box('#ffd858', 4, 112, 38, 7); for (let x = 4; x < 42; x += 8) { g.fillStyle = '#232a48'; g.beginPath(); g.moveTo(x, 119); g.lineTo(x + 4, 112); g.lineTo(x + 8, 112); g.lineTo(x + 4, 119); g.fill(); }
    // sign, in a 3x5 pixel alphabet
    const F = { Q: '111101101111001', C: '111100100100111', L: '100100100100111', I: '111010010010111', N: '101111111111101', E: '111100110100111', '3': '111001011001111', ' ': '000000000000000' }, write = (s, x, y, col) => [...s].forEach((ch, k) => [...F[ch]].forEach((b, i) => { if (b === '1') box(col, x + k * 8 + (i % 3) * 2, y + Math.floor(i / 3) * 2, 2, 2); }));
    const sx = 82; if (W > 300) { box('#232a48', sx, 10, 62, 18); box('#ffd858', sx + 1, 11, 60, 16); box('#fff1a6', sx + 1, 11, 60, 1); write('QC LINE', sx + 4, 14, '#232a48'); box('#232a48', sx + 8, 2, 2, 8); box('#232a48', sx + 52, 2, 2, 8); }
    // stacked boxes behind the far belt
    for (const [x, y, w] of [[W - 40, 70, 30], [W - 34, 50, 24]]) { box('#5a3420', x - 1, y - 1, w + 2, 24); box('#c48a52', x, y, w, 22); box('#e2ad74', x, y, w, 3); box('#9a6638', x + w - 4, y, 4, 22); box('#f5e2bd', x + (w >> 1) - 3, y, 6, 22); box('#9a6638', x + 3, y + 12, 7, 6); }
    // floor
    box('#6c7597', 0, 120, W, 96); box('#7f89ab', 0, 120, W, 2); box('#2a3050', 0, 119, W, 1); for (let x = -40; x < W + 40; x += 56) { g.fillStyle = 'rgba(40,46,80,.22)'; g.beginPath(); g.moveTo(x + 28, 122); g.lineTo(x + 29, 122); g.lineTo(x + 1 - 20, 216); g.lineTo(x - 20, 216); g.fill(); } for (const y of [140, 166, 198]) box('rgba(40,46,80,.2)', 0, y, W, 1);
    box('#f2b233', 0, 128, W, 3); box('#ffd858', 0, 128, W, 1); box('#232a48', 0, 208, W, 8); for (let x = -8; x < W; x += 16) { g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(x, 216); g.lineTo(x + 8, 208); g.lineTo(x + 16, 208); g.lineTo(x + 8, 216); g.fill(); }
    return walls[W] = c;
  }
  // a conveyor: y is where the products stand; phase moves the treads and turns the rollers
  function belt(g, W, y, phase) {
    const box = (col, ...r) => { g.fillStyle = col; g.fillRect(...r); }, top = y - 11, p = ((phase % 12) + 12) % 12; box('rgba(20,22,50,.3)', 0, y + 15, W, 4);
    for (let x = 26; x < W; x += 104) { box('#232a48', x - 1, y + 8, 8, H); box('#59638c', x, y + 8, 6, H); box('#8f9bc4', x, y + 8, 1, H); }
    box('#1c1d30', 0, top - 1, W, 18); box('#2d3048', 0, top, W, 15); box('#383c58', 0, top, W, 5); for (let x = -p; x < W; x += 12) { box('#22243a', Math.round(x), top, 2, 15); box('#474b6b', Math.round(x) + 2, top, 1, 15); }
    box('#c6cde6', 0, top - 3, W, 2); box('#ffffff', 0, top - 3, W, 1); box('#232a48', 0, top - 1, W, 1); box('#232a48', 0, y + 4, W, 1); box('#8b95bd', 0, y + 5, W, 9); box('#b4bddd', 0, y + 5, W, 2); box('#646e98', 0, y + 12, W, 2); box('#232a48', 0, y + 14, W, 1);
    for (let x = 11, n = 0; x < W; x += 22, n++) { C.oval(g, x, y + 9, 4, 4, '#232a48'); C.oval(g, x, y + 9, 3, 3, '#d3d8eb'); const a = phase / 4 + n; box('#59638c', Math.round(x + Math.cos(a) * 2) - 1, Math.round(y + 9 + Math.sin(a) * 2) - 1, 2, 2); }
  }
  const stamp = (g, x, y, ok) => { C.oval(g, x, y, 8, 8, '#232a48'); C.oval(g, x, y, 7, 7, ok ? '#2fae74' : '#e0453d'); g.fillStyle = '#fff'; if (ok) { for (let i = 0; i < 3; i++) g.fillRect(x - 4 + i, y + i - 1, 2, 2); for (let i = 0; i < 6; i++) g.fillRect(x - 2 + i, y + 2 - i, 2, 2); } else for (let i = 0; i < 8; i++) { g.fillRect(x - 4 + i, y - 4 + i, 2, 2); g.fillRect(x + 3 - i, y - 4 + i, 2, 2); } };

  MG.qualityControl = {
    id: 'qc', name: 'Quality Control', backdrop, belt,
    how: 'A batch rolls in. One product is not like the others: tap it before the time runs out.',
    tips: ['You get one guess per batch.', 'Faster catches score more.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), base = o.character || CT.characters.remi, me = { ...base, hat: { id: 'cap', color: '#ffc94d', color2: '#ffffff', pattern: 'solid' }, apron: { id: 'bib', color: '#ff9a3d', color2: '#ffffff', pattern: 'solid' } }, life = C.life(), W = host.clientWidth > 0 && host.clientWidth < 520 ? 280 : 440, WIDE = W > 300, PER = 3 + Math.round(a * 2), N = PER * 2, TOTAL = 6 + Math.round(a * 2), TIME = 9 - 3.5 * a, L = WIDE ? 104 : 62, MEX = WIDE ? 62 : 26, pool = POOL[a < .34 ? 0 : a < .75 ? 1 : 2], order = shuffle(Object.keys(GOODS));
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage cafe' }, view, word); view.tabIndex = 0; view.setAttribute('role', 'application'); view.setAttribute('aria-label', 'The factory line. Number keys pick a product, counted from the far belt, left to right.');
      const face = C.canvas(56, 56, 'px'), line = el('b', { ariaLive: 'polite' }), cap = el('span', { className: 'cap' }), bar = el('i'), where = el('span', { className: 'lcd' });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, cap, line, el('div', { className: 'film', title: 'Time left' }, bar)), where), stage));
      const wall = backdrop(W), slotX = i => Math.round(L + (W - L - 16) * ((i % PER) + .5) / PER), kept = new Map(), self = (pose, expression) => { const k = pose + expression; if (!kept.has(k)) kept.set(k, C.person(me, { pose, expression })); return kept.get(k); };
      let r = -1, state = 'load', k = 0, t = 0, kind = 'car', fault = 'bite', odd = 0, picked = -1, left = 1, ok = false, phase = 0, wordLeft = 0; const results = [];
      const hint = (text, cls = '') => { word.textContent = text; word.className = 'word show top ' + cls; wordLeft = 1.2; };
      function next() {
        r++; if (r === TOTAL) return finish(); kind = order[r % order.length]; let f = any(pool); if (results.length && results[results.length - 1].fault === f) f = any(pool); fault = f; odd = Math.random() * N | 0; picked = -1; left = 1; ok = false; state = 'in'; k = 0;
        const f2 = face.getContext('2d'); f2.clearRect(0, 0, 56, 56); f2.drawImage(P.good(kind), 8, 8); cap.textContent = `Batch ${r + 1} of ${TOTAL}: ${GOODS[kind]}`; line.textContent = 'Find the faulty one.'; where.textContent = `${results.filter(x => x.ok).length}/${TOTAL}`;
      }
      function settle(i) {
        picked = i; ok = i === odd; const score = ok ? clamp(.55 + .45 * Math.min(1, left / .5), 0, 1) : 0; results.push({ ok, score, kind, fault }); state = 'out'; k = 0; where.textContent = `${results.filter(x => x.ok).length}/${TOTAL}`;
        line.textContent = ok ? `${any(GOOD)} It was ${FAULTS[fault]}.` : i < 0 ? `Too slow. One was ${FAULTS[fault]}.` : `That one was fine. The bad one was ${FAULTS[fault]}.`; C.sfx(ok ? 'good' : 'bad'); if (ok && left > .5) hint('Quick catch!', 'great');
      }
      const tap = i => { if (state === 'look' && i >= 0 && i < N) settle(i); };
      function finish() {
        state = 'over'; const score = results.reduce((s, x) => s + x.score, 0) / TOTAL, caught = results.filter(x => x.ok).length, c = C.canvas(240, 180, 'px'), p = c.getContext('2d'); p.drawImage(backdrop(440), 0, 30, 240, 180, 0, 0, 240, 180); p.drawImage(self(score >= .5 ? 'peace' : 'shrug', score >= .5 ? 'happy' : 'shocked'), 6, -30); belt(p, 240, 150, 0);
        ['car', 'soda', 'soap', 'milk'].forEach((id, i) => { p.drawImage(P.good(id), 82 + i * 38, 113); stamp(p, 102 + i * 38, 106, i < Math.round(score * 4)); }); life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), caught, total: TOTAL, results, photo: c });
      }
      function draw() {
        g.drawImage(wall, 0, 0); const moving = state === 'in' || (state === 'out' && k > 1), shift = state === 'in' ? Math.round((1 - ease(Math.min(1, k / .7))) * (W + 30)) : moving ? -Math.round(((k - 1) / .5) ** 2 * (W + 40)) : 0, flash = Math.floor(t * 6) % 2, good = P.good(kind), bad = P.fault(kind, fault);
        // light from the windows, and the beacon on the cabinet
        g.fillStyle = 'rgba(255,244,200,.07)'; for (let x = WIDE ? 152 : 74; x + 70 < W; x += 96) { g.beginPath(); g.moveTo(x, 52); g.lineTo(x + 70, 52); g.lineTo(x + 30, 216); g.lineTo(x - 70, 216); g.fill(); }
        const lamp = state === 'out' ? (ok ? '#3fce8c' : '#e0453d') : left < .3 && flash ? '#ffd858' : '#8f9bc4'; C.oval(g, 23, 28, 7, 7, '#232a48'); C.oval(g, 23, 28, 6, 6, lamp); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(20, 24, 3, 2); if (lamp !== '#8f9bc4') { g.globalAlpha = .18; C.oval(g, 23, 28, 16, 16, lamp); g.globalAlpha = 1; }
        for (let b = 0; b < 2; b++) {
          if (b) { C.shadow(g, MEX, 152, 20); g.drawImage(self('stand', state === 'out' ? (ok ? 'happy' : 'shocked') : left < .3 ? 'shocked' : 'calm'), MEX - 64, -34); }
          belt(g, W, BELT[b], phase);
          for (let i = b * PER; i < (b + 1) * PER; i++) {
            const x = slotX(i) + shift, y = BELT[b] - 37, mine = i === odd, taken = mine && ok && state === 'out', up = taken ? Math.round(ease(clamp((k - .2) / .6, 0, 1)) * (y + 60)) : 0;
            if (!taken || up < 2) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 2, BELT[b] + 1, 15, 3, 0, 0, 7); g.fill(); }
            if (taken) { const cy = y - up; g.fillStyle = '#232a48'; g.fillRect(x - 2, 0, 4, cy + 2); g.fillStyle = '#8f9bc4'; g.fillRect(x - 1, 0, 2, cy + 2); g.fillStyle = '#232a48'; g.fillRect(x - 12, cy - 2, 24, 7); g.fillStyle = '#ffd24a'; g.fillRect(x - 11, cy - 1, 22, 5); g.fillStyle = '#fff1a6'; g.fillRect(x - 11, cy - 1, 22, 1); g.fillStyle = '#232a48'; g.fillRect(x - 13, cy + 4, 4, 10); g.fillRect(x + 9, cy + 4, 4, 10); g.fillStyle = '#c6cde6'; g.fillRect(x - 12, cy + 4, 2, 9); g.fillRect(x + 10, cy + 4, 2, 9); }
            g.drawImage(mine ? bad : good, x - 20, y - up);
            if (state === 'out' && k > .15) { if (mine && !ok && flash) { g.strokeStyle = '#ffd858'; g.lineWidth = 2; g.strokeRect(x - 21, y - 2, 42, 42); } if (i === picked && !ok) stamp(g, x + 10, y + 6, false); else if (ok && !mine && k > .25 + (i % PER) * .06) stamp(g, x + 11, y + 4, true); }
          }
        }
      }
      life.loop(dt => {
        if (state === 'load' || state === 'over') return; t += dt; k += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word';
        if (state === 'in') { phase += dt * 260; if (k >= .7) { state = 'look'; k = 0; } } else if (state === 'look') { left -= dt / TIME; if (left <= 0) { left = 0; settle(-1); } } else if (state === 'out') { if (k > 1) phase += dt * 420; if (k >= 1.5) { next(); if (state === 'over') return; } }
        bar.style.width = left * 100 + '%'; bar.className = left < .3 ? 'low' : ''; draw();
      });
      life.on(view, 'pointerdown', e => { e.preventDefault(); view.focus({ preventScroll: true }); const b = view.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H, row = y < 132 ? 0 : 1; let best = -1, d = 30; for (let i = row * PER; i < (row + 1) * PER; i++) if (Math.abs(slotX(i) - x) < d) { d = Math.abs(slotX(i) - x); best = i; } if (y > 56) tap(best); });
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey || e.repeat) return; const i = '1234567890'.indexOf(e.key); if (i >= 0) tap(i); });
      next(); return { stop: () => life.stop(), tap, peek: () => ({ state, r, odd, N, left, kind, fault, results }) };
    }
  };
})(window);
