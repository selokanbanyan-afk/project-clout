// Returns Rail (job: Boutique shift). The returns come back in a mess. Tap two garments to swap them until the rail matches the card:
// by colour, or from shortest to longest. Three rails per shift. Fewer swaps and a quicker finish score more.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, P = MG.props, { el, clamp, rnd, any, shuffle } = C, H = 216, BAR = 92;
  const RAINBOW = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink'], MODES = { colour: 'Sort by colour, in the order on the card.', length: 'Shortest on the left, longest on the right.' };
  const DONE = ['Tidy. Odile would weep.', 'A rail to be proud of.', 'That is a boutique now.'], LATE = ['Closing time. It will have to do.', 'The customers saw that rail.'];

  // the rail itself: a chrome bar on two stands with wheels
  function rail(g, W, shift = 0) {
    const box = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }; for (const x of [8 + shift, W - 12 + shift]) { box('#2a2340', x - 1, BAR - 6, 6, 118); box('#aab2d2', x, BAR - 6, 4, 116); box('#ffffff', x, BAR - 6, 1, 116); box('#6f779c', x + 3, BAR - 6, 1, 116); box('#2a2340', x - 7, 206, 18, 4); box('#8f96b5', x - 6, 205, 16, 2); C.oval(g, x - 4, 211, 3, 3, '#2a2340'); C.oval(g, x + 8, 211, 3, 3, '#2a2340'); C.oval(g, x + 2, BAR - 8, 4, 4, '#2a2340'); C.oval(g, x + 2, BAR - 8, 3, 3, '#ffd858'); }
    box('#2a2340', 4 + shift, BAR - 1, W - 8, 6); box('#c9d0ea', 5 + shift, BAR, W - 10, 4); box('#ffffff', 5 + shift, BAR, W - 10, 1); box('#7f87ad', 5 + shift, BAR + 3, W - 10, 1);
  }
  // the card that says what order to hang things in
  function card(g, W, mode, items, n) {
    const box = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }, w = n * 16 + 14, x0 = Math.round(W / 2 - w / 2); P.bubble(g, x0, 5, w, 24, -99);
    [...items].sort((a, b) => a.key - b.key).forEach((it, i) => { const x = x0 + 8 + i * 16, R = P.ramps[it.ramp]; if (mode === 'colour') { box('#3a2440', x - 1, 10, 14, 14); box(R[2], x, 11, 12, 12); box(R[3], x, 11, 12, 3); box(R[1], x, 21, 12, 2); } else { const h = 4 + Math.round(i * 11 / (n - 1)); box('#3a2440', x + 1, 24 - h - 1, 10, h + 1); box('#8d69d2', x + 2, 24 - h, 8, h); box('#b898ee', x + 2, 24 - h, 2, h); } });
  }

  MG.returnsRail = {
    id: 'rail', name: 'Returns Rail', rail,
    how: 'Tap one garment, then another, to swap them. Match the order on the card.',
    tips: ['Three rails per shift: colour, length, colour.', 'Fewer swaps and a faster finish score more.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), base = o.character || CT.characters.remi, me = { ...base, apron: { id: 'waist', color: '#2d2438', color2: '#ffc94d', pattern: 'solid' } }, life = C.life(), W = host.clientWidth > 0 && host.clientWidth < 520 ? 280 : 440, SX = (440 - W) / 2, BASE = 5 + Math.round(a * 2), PLAN = [['colour', BASE], ['length', BASE], ['colour', Math.min(8, BASE + 1)]], TIME = 26 - 8 * a;
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage cafe' }, view, word); view.tabIndex = 0; view.setAttribute('role', 'application'); view.setAttribute('aria-label', 'The returns rail. Number keys pick a garment, counted from the left.');
      const face = C.canvas(56, 56, 'px'), line = el('b', { ariaLive: 'polite' }), cap = el('span', { className: 'cap' }), bar = el('i'), where = el('span', { className: 'lcd' }); face.getContext('2d').drawImage(C.head(C.cast.dot.look), 0, 0);
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, cap, line, el('div', { className: 'film', title: 'Time left' }, bar)), where), stage));
      const kept = new Map(), self = expression => { if (!kept.has(expression)) kept.set(expression, C.person(me, { pose: 'stand', expression })); return kept.get(expression); };
      let scene = null, r = -1, state = 'load', k = 0, t = 0, mode = 'colour', n = 5, items = [], sel = -1, swaps = 0, left = 1, wordLeft = 0, sparks = []; const results = [];
      const slotX = i => Math.round(16 + (W - 32) * (i + .5) / n), right = () => items.filter((it, i) => it.key === i).length, hint = (text, cls = '') => { word.textContent = text; word.className = 'word show ' + cls; wordLeft = 1.3; };
      const show = () => { where.textContent = `${right()}/${n}`; };
      function next() {
        r++; if (r === PLAN.length) return finish(); [mode, n] = PLAN[r]; sel = -1; swaps = 0; left = 1; state = 'in'; k = 0; const ramps = mode === 'colour' ? shuffle(RAINBOW.map((x, i) => i)).slice(0, n).sort((x, y) => x - y).map(i => RAINBOW[i]) : shuffle(RAINBOW).slice(0, n);
        const made = ramps.map((ramp, i) => ({ key: i, ramp, len: mode === 'length' ? 26 + Math.round(i * 58 / (n - 1)) : 54, style: Math.random() * 4 | 0, x: 0 })); do { items = shuffle(made); } while (right() > 1); items.forEach((it, i) => { it.x = slotX(i); });
        cap.textContent = `Rail ${r + 1} of ${PLAN.length}`; line.textContent = MODES[mode]; show();
      }
      function close(sorted) {
        const score = sorted ? clamp(.7 + .5 * left - .03 * Math.max(0, swaps - n), .5, 1) : .5 * right() / n; results.push({ sorted, score, swaps, mode }); state = 'done'; k = 0; sel = -1; line.textContent = any(sorted ? DONE : LATE); C.sfx(sorted ? 'good' : 'bad');
        if (sorted) { hint('Sorted!', 'great'); for (let i = 0; i < 26; i++) sparks.push({ x: rnd(16, W - 16), y: rnd(96, 180), v: rnd(10, 34), life: rnd(.5, 1.1) }); }
      }
      function tap(i) {
        if (state !== 'sort' || i < 0 || i >= n) return; if (sel < 0) { sel = i; C.sfx('tick'); return; } if (sel !== i) { [items[sel], items[i]] = [items[i], items[sel]]; swaps++; C.sfx('clue'); show(); } sel = -1; if (right() === n) close(true);
      }
      function finish() {
        state = 'over'; const score = results.reduce((s, x) => s + x.score, 0) / PLAN.length, c = C.canvas(240, 180, 'px'), p = c.getContext('2d'); p.drawImage(scene, 100, 36, 240, 180, 0, 0, 240, 180); p.save(); p.translate(0, -36); rail(p, 240);
        ['red', 'yellow', 'green', 'blue', 'purple'].forEach((R, i) => p.drawImage(P.garment(R, 54, i % 4), 28 + i * 44, BAR - 6)); p.restore(); C.shadow(p, 190, 170, 20); p.drawImage(C.person(me, { pose: score >= .5 ? 'peace' : 'shrug', expression: score >= .5 ? 'happy' : 'shocked' }), 126, -16); life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), sorted: results.filter(x => x.sorted).length, total: PLAN.length, swaps: results.reduce((s, x) => s + x.swaps, 0), results, photo: c });
      }
      function draw() {
        g.drawImage(scene, -SX, 0); g.fillStyle = 'rgba(70,20,70,.2)'; g.fillRect(0, 0, W, H); const shift = state === 'in' ? Math.round((1 - (1 - (1 - Math.min(1, k / .5)) ** 3)) * (W + 20)) : state === 'done' && k > 1 ? -Math.round(((k - 1) / .5) ** 2 * (W + 20)) : 0, happy = state === 'done' && results[results.length - 1].sorted;
        C.shadow(g, W / 2, 200, 22); g.drawImage(self(happy ? 'happy' : state === 'done' ? 'shocked' : left < .3 ? 'shocked' : 'smile'), Math.round(W / 2) - 64, 12); card(g, W, mode, items, n); g.fillStyle = 'rgba(40,10,40,.22)'; g.beginPath(); g.ellipse(W / 2 + shift, 208, W / 2 - 20, 5, 0, 0, 7); g.fill(); rail(g, W, shift);
        items.forEach((it, i) => { if (i !== sel) hang(it, i, shift); }); if (sel >= 0) hang(items[sel], sel, shift);
        for (const s of sparks) { const X = Math.round(s.x), Y = Math.round(s.y); g.fillStyle = '#fff6c9'; g.fillRect(X - 2, Y, 5, 1); g.fillRect(X, Y - 2, 1, 5); }
      }
      function hang(it, i, shift) {
        const up = i === sel ? 9 : 0, hop = state === 'done' && results[results.length - 1].sorted ? Math.round(Math.abs(Math.sin(k * 9 + i * .6)) * 3 * Math.max(0, 1 - k)) : 0, x = Math.round(it.x) + shift, c = P.garment(it.ramp, it.len, it.style);
        if (i === sel) { g.fillStyle = '#ffe14d'; for (let j = 0; j < 5; j++) g.fillRect(x - 4 + j, BAR - 24 + j + Math.round(Math.sin(t * 8)), 9 - 2 * j, 1); g.globalAlpha = .35; g.fillStyle = '#fff'; g.fillRect(x - 21, BAR - 8 - up, 42, it.len + 20); g.globalAlpha = 1; }
        g.drawImage(c, x - 20, BAR - 6 - up - hop);
      }
      life.loop(dt => {
        if (!scene || state === 'load' || state === 'over') return; t += dt; k += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word';
        if (state === 'in' && k >= .5) { state = 'sort'; k = 0; } else if (state === 'sort') { left -= dt / TIME; if (left <= 0) { left = 0; close(false); } } else if (state === 'done' && k >= 1.5) { next(); if (state === 'over') return; }
        items.forEach((it, i) => { it.x += (slotX(i) - it.x) * Math.min(1, dt * 16); }); sparks = sparks.filter(s => (s.life -= dt) > 0); for (const s of sparks) s.y -= s.v * dt; bar.style.width = left * 100 + '%'; bar.className = left < .3 ? 'low' : ''; draw();
      });
      life.on(view, 'pointerdown', e => { e.preventDefault(); view.focus({ preventScroll: true }); const b = view.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H; if (y > 70) tap(clamp(Math.floor((x - 16) / ((W - 32) / n)), 0, n - 1)); });
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey || e.repeat) return; const i = '12345678'.indexOf(e.key); if (i >= 0) tap(i); });
      C.pic('boutique-day').then(i => { scene = i; next(); }).catch(e => hint(e.message, 'poor'));
      return { stop: () => life.stop(), tap, peek: () => ({ state, r, n, mode, sel, left, swaps, order: items.map(it => it.key), results }) };
    }
  };
})(window);
