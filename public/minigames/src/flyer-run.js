// Flyer Run (job: Flyer promo). Seen from above: put a flyer on each of the three boards, then get to the door,
// stepping between the people who walk across. Bump into someone and you start again from the bottom. Three bumps end the shift.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, P = MG.props, K = P.ramps, { el, clamp, rnd } = C, H = 216, RH = 30, TOP = 8, LANES = [1, 2, 4, 5], feet = r => TOP + r * RH + 25, HIT = .46, HAND = [9, -63];
  const grid = W => { const COLS = W > 300 ? 9 : 7, CW = W > 300 ? 48 : 40, X0 = (W - COLS * CW) / 2; return { COLS, CW, X0, MID: (COLS - 1) / 2, cx: x => Math.round(X0 + (x + .5) * CW) }; };

  // Everyone on the street is the real character at half size, so head and body always match. Each 2x2 block of the big drawing
  // becomes one pixel in the colour most of the block has (the darker one on a tie), which keeps the outlines whole.
  const made = new Map(), keep = (k, make) => { if (!made.has(k)) made.set(k, make()); return made.get(k); };
  function half(src) {
    const w = src.width >> 1, h = src.height >> 1, d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, c = C.canvas(w, h, 'px'), g = c.getContext('2d'), im = g.createImageData(w, h), o = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const seen = []; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const i = ((y * 2 + dy) * src.width + x * 2 + dx) * 4; if (d[i + 3] < 128) continue; const q = seen.find(v => v[0] === d[i] && v[1] === d[i + 1] && v[2] === d[i + 2]); if (q) q[3]++; else seen.push([d[i], d[i + 1], d[i + 2], 1]); }
      if (seen.reduce((n, v) => n + v[3], 0) < 2) continue; seen.sort((p, q) => q[3] - p[3] || p[0] + p[1] + p[2] - q[0] - q[1] - q[2]); const j = (y * w + x) * 4; o[j] = seen[0][0]; o[j + 1] = seen[0][1]; o[j + 2] = seen[0][2]; o[j + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }
  // 64x96, feet at y 93. token: standing, facing you. walker: one of ten frames of the side-on walk.
  const token = (key, look, expression = 'calm', pose = 'stand') => keep(key + expression + pose, () => half(C.person(look, { expression, pose })));
  const walker = (key, look, dir, frame) => keep(key + dir + 'f' + frame, () => half(C.walker(look, { dir, phase: frame / 10 })));
  // the stack of flyers in your hand: the same flyer that goes on the boards, shaded, with one more sheet peeking out behind
  let stack = null; const flyers = () => stack || (stack = P.paint(14, 17, p => { p.rect(4, 1, 9, 13, K.cream, 1); p.rect(4, 1, 9, 1, K.cream, 3); p.rect(1, 3, 10, 13, K.pink, 2); p.rect(1, 3, 10, 1, K.pink, 4); p.rect(1, 3, 1, 13, K.pink, 3); p.rect(10, 4, 1, 12, K.pink, 1); p.rect(1, 15, 10, 1, K.pink, 1); p.rect(3, 5, 6, 2, K.white, 4); p.rect(3, 7, 6, 1, K.white, 2); p.rect(3, 9, 5, 1, K.yellow, 3); p.rect(3, 11, 6, 1, K.yellow, 3); p.rect(3, 13, 3, 1, K.yellow, 2); p.rect(8, 12, 2, 2, K.teal, 3); }));
  const boards = {}, board = done => boards[done] || (boards[done] = P.paint(24, 40, p => { p.rect(11, 16, 2, 24, K.wood, 2); p.rect(12, 16, 1, 24, K.wood, 1); p.rect(1, 1, 22, 17, K.wood, 3); p.rect(1, 1, 22, 1, K.wood, 5); p.rect(1, 17, 22, 1, K.wood, 1); p.rect(3, 3, 18, 13, K.cream, 2); if (done) { p.rect(5, 4, 14, 11, K.pink, 2); p.rect(5, 4, 14, 1, K.pink, 4); p.rect(8, 6, 8, 2, K.white, 4); p.rect(7, 10, 10, 1, K.yellow, 3); p.rect(7, 12, 7, 1, K.yellow, 3); p.rect(11, 3, 2, 2, K.red, 3); } else for (let x = 6; x < 18; x += 3) { p.rect(x, 6, 2, 1, K.cream, 0); p.rect(x, 12, 2, 1, K.cream, 0); } }));

  // the street, drawn in code: a wall with the door at the top, two crossings and three pavements
  function backdrop(W) {
    const { COLS, CW, X0, MID, cx } = grid(W), c = C.canvas(W, H, 'px'), g = c.getContext('2d'), box = (col, ...r) => { g.fillStyle = col; g.fillRect(...r); };
    for (let r = 0; r < 7; r++) {
      const y = TOP + r * RH, lane = LANES.includes(r), d = r % 2 ? 1 : -1; box(lane ? (r % 2 ? '#39335d' : '#342e55') : '#6a628e', 0, y, W, RH);
      if (lane) { for (let x = 18; x < W; x += 46) for (let i = 0; i < 7; i++) box('#4a4474', x + d * (3 - Math.abs(3 - i)) * 2, y + 8 + i * 2, 5, 2); for (let x = 6; x < W; x += 31) box('#2c2749', (x * 7 + r * 13) % W, y + 4 + (x * 5) % 22, 3, 1); }
      else { for (let x = (r % 2) * 14 - 6; x < W; x += 28) { box('#5b547f', x, y, 1, RH); box('#7b739f', x + 1, y, 1, RH); } box('#5b547f', 0, y + 15, W, 1); box('#8a82ad', 0, y, W, 2); box('#4f4873', 0, y + RH - 2, W, 2); for (let x = 9; x < W; x += 53) box('#7f77a3', (x * 3 + r * 29) % W, y + 6 + (x % 3) * 7, 4, 1); }
    }
    // the wall: brick courses, posters and the door
    box('#4a3a63', 0, 0, W, TOP + 6); for (let y = 0; y < TOP + 6; y += 5) { box('#3a2c52', 0, y + 4, W, 1); for (let x = (y / 5 % 2) * 8; x < W; x += 16) box('#3a2c52', x, y, 1, 4); } box('#2a2140', 0, TOP + 6, W, 2);
    [[.1, '#e9407a'], [.24, '#3fb5b0'], [.74, '#ffcf4a'], [.9, '#8d69d2']].forEach(([f, col], i) => { const x = Math.round(W * f); box('#2a2140', x - 1, 1, 12, 12); box(col, x, 2, 10, 10); box('#fff3e4', x + 2, 4, 6, 2); box('#2a2140', x + 2, 8, 4 + i % 2 * 2, 1); });
    const dx = cx(MID); box('#170f1f', dx - 16, 0, 32, TOP + 24); box('#ffcf4a', dx - 14, 0, 28, TOP + 22); box('#241a33', dx - 11, 0, 22, TOP + 22); box('#3a2c52', dx - 11, 0, 10, TOP + 22); box('#ffcf4a', dx + 5, 16, 3, 3); box('#8a82ad', dx - 16, TOP + 22, 32, 2);
    // lamps at the kerb, with a pool of light
    for (const [f, r] of [[.04, 3], [.96, 3], [.5, 6]]) { const x = Math.round(W * f), y = feet(r) - 12, lg = g.createRadialGradient(x, y, 2, x, y, 58); lg.addColorStop(0, 'rgba(255,226,150,.34)'); lg.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = lg; g.fillRect(x - 60, y - 60, 120, 120); if (r === 3) { box('#1b1433', x - 2, y - 14, 5, 22); box('#8f96b5', x - 1, y - 14, 3, 21); box('#1b1433', x - 5, y - 20, 11, 7); box('#fff1a6', x - 4, y - 19, 9, 5); } }
    return c;
  }

  MG.flyerRun = {
    id: 'dodge', name: 'Flyer Run', backdrop, token, walker, board, flyers, feet, grid, HAND,
    how: 'Step to each board to put up a flyer, then reach the door. Do not bump into the people walking past.',
    tips: ['Arrow keys, the buttons, or tap the side you want to step to.', 'The pavements are safe. A bump sends you back to the start.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), W = host.clientWidth > 0 && host.clientWidth < 520 ? 280 : 440, { COLS, CW, X0, MID, cx } = grid(W), DUR = 45 - 4 * a, ground = backdrop(W);
      const crowd = [...Object.values(C.cast).map(c => c.look), ...Object.values(CT.characters).filter(c => c !== me)], rows = LANES.map((y, ri) => { const dirn = y % 2 ? 1 : -1, sp = 1 + .45 * a + rnd(0, .4), cnt = COLS === 9 || a >= .67 || y % 2 ? 3 : 2; return { y, dirn, sp, obs: Array.from({ length: cnt }, (_, k) => k * (COLS + 2) / cnt + rnd(0, 1.2)), who: Array.from({ length: cnt }, (_, k) => (ri * 2 + k) % crowd.length) }; });
      const spots = (COLS === 9 ? [[1, 4], [7, 2], [4, 3]] : [[1, 4], [5, 2], [3, 3]]).map(([x, y]) => ({ x, y, got: false }));
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage one' }, view, word); view.tabIndex = 0; view.setAttribute('role', 'application'); view.setAttribute('aria-label', 'The street from above. Arrow keys move you one step.');
      const face = C.canvas(56, 56, 'px'), line = el('b', { ariaLive: 'polite' }), cap = el('span', { className: 'cap' }), bar = el('i'), where = el('span', { className: 'lcd' }); face.getContext('2d').drawImage(C.head(me), 0, 0);
      const key = (label, name, dx, dy) => el('button', { className: 'btn', ariaLabel: name, text: label, on: { click: () => move(dx, dy) } }), pad = el('div', { className: 'pad' }, key('◀', 'Left', -1, 0), key('▲', 'Up', 0, -1), key('▼', 'Down', 0, 1), key('▶', 'Right', 1, 0));
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, cap, line, el('div', { className: 'film', title: 'Time left' }, bar)), where), stage, pad));
      let scene = null, state = 'load', px = MID, py = 6, fx = MID, fy = 6, lives = 3, got = 0, t = 0, inv = 0, wordLeft = 0, bumped = -1, sparks = [];
      const hint = (text, cls = '') => { word.textContent = text; word.className = 'word show top ' + cls; wordLeft = 1.2; };
      const show = () => { cap.textContent = `Flyers ${got} of 3`; line.textContent = got < 3 ? 'Put a flyer on every board.' : 'All up. Now get to the door!'; where.textContent = '♥'.repeat(lives) + '·'.repeat(3 - lives); };
      function move(dx, dy) { if (state !== 'run') return; const nx = clamp(px + dx, 0, COLS - 1), ny = clamp(py + dy, 0, 6); if (nx === px && ny === py) return; px = nx; py = ny; C.sfx('tick'); }
      function end(win) {
        state = 'over'; const score = win ? clamp(1 - (3 - lives) * .25 - (t / DUR > .8 ? .1 : 0), .5, 1) : clamp(.1 + got * .1 + (6 - py) * .02, 0, .45), c = C.canvas(240, 180, 'px'), p = c.getContext('2d'); p.drawImage(scene, 100, 36, 240, 180, 0, 0, 240, 180);
        C.shadow(p, 96, 168, 22); p.drawImage(C.person(me, { pose: win ? 'peace' : 'shrug', expression: win ? 'happy' : 'shocked' }), 32, -18); p.drawImage(board(got > 0), 150, 80, 48, 80); p.drawImage(board(got > 1), 186, 96, 36, 60);
        life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), win, flyers: got, bumps: 3 - lives, seconds: Math.round(t), photo: c });
      }
      function draw() {
        g.drawImage(ground, 0, 0); const dx = cx(MID), open = got === 3;
        if (open) { g.fillStyle = '#ffe9a0'; g.fillRect(dx - 11, 0, 22, TOP + 22); g.fillStyle = '#fff8d8'; g.fillRect(dx - 7, 0, 14, TOP + 22); g.globalAlpha = .22 + .06 * Math.sin(t * 5); g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(dx - 11, TOP + 22); g.lineTo(dx + 11, TOP + 22); g.lineTo(dx + 26, TOP + 44); g.lineTo(dx - 26, TOP + 44); g.fill(); g.globalAlpha = 1; }
        for (const s of spots) if (!s.got) { const x = cx(s.x), y = feet(s.y); g.fillStyle = '#ffe14d'; for (const [ax, ay] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.fillRect(x + ax * 15 - (ax > 0 ? 5 : 0), y - 8 + ay * 9, 6, 2); g.fillRect(x + ax * 15 - (ax > 0 ? 1 : 0), y - 8 + ay * 9 - (ay > 0 ? 4 : 0), 2, 6); } }
        // everything standing on the street, back row first
        for (let r = 0; r < 7; r++) {
          for (const s of spots) if (s.y === r) g.drawImage(board(s.got), cx(s.x) + 8, feet(r) - 40);
          const row = rows.find(q => q.y === r); if (row) row.obs.forEach((ob, k) => { const x = Math.round(X0 + (ob + .5) * CW), id = row.who[k]; C.shadow(g, x, feet(r) - 1, 11); g.drawImage(bumped === r * 10 + k && inv > .4 ? token('w' + id, crowd[id], 'angry') : walker('w' + id, crowd[id], row.dirn, Math.floor(((t * row.sp * 1.5 + k * .37) % 1) * 10)), x - 32, feet(r) - 93); });
          if (r === py && (inv <= 0 || Math.floor(t * 12) % 2)) { const x = Math.round(X0 + (fx + .5) * CW), y = Math.round(TOP + fy * RH + 25); C.shadow(g, x, y - 1, 13); g.drawImage(token('me', me, inv > 0 ? 'shocked' : 'smile', 'hold'), x - 32, y - 93); g.drawImage(flyers(), x + HAND[0], y + HAND[1]); }
        }
        // an arrow over where to go next
        const goal = spots.filter(s => !s.got).sort((p, q) => Math.abs(p.x - px) + Math.abs(p.y - py) - Math.abs(q.x - px) - Math.abs(q.y - py))[0], ax = goal ? cx(goal.x) + 20 : dx, ay = (goal ? feet(goal.y) - 52 : TOP + 30) + Math.round(Math.sin(t * 6) * 2); g.fillStyle = '#1b1433'; for (let j = 0; j < 6; j++) g.fillRect(ax - 6 + j, ay + j, 13 - 2 * j, 1); g.fillStyle = '#ffe14d'; for (let j = 0; j < 4; j++) g.fillRect(ax - 4 + j, ay + 1 + j, 9 - 2 * j, 1);
        for (const s of sparks) { const X = Math.round(s.x), Y = Math.round(s.y); g.fillStyle = '#fff6c9'; g.fillRect(X - 2, Y, 5, 1); g.fillRect(X, Y - 2, 1, 5); }
      }
      life.loop(dt => {
        if (state !== 'run') return; t += dt; inv -= dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word'; fx += (px - fx) * Math.min(1, dt * 22); fy += (py - fy) * Math.min(1, dt * 22);
        for (const r of rows) for (let k = 0; k < r.obs.length; k++) { r.obs[k] += r.dirn * r.sp * dt; if (r.obs[k] > COLS + 1) r.obs[k] -= COLS + 2; if (r.obs[k] < -1) r.obs[k] += COLS + 2; }
        const row = rows.find(r => r.y === py), k = row && inv <= 0 ? row.obs.findIndex(ob => Math.abs(ob - px) < HIT) : -1;
        if (k >= 0) { lives--; inv = 1.2; bumped = py * 10 + k; px = fx = MID; py = fy = 6; C.sfx('bad'); hint(lives ? 'Bumped! Back to the start.' : 'Three bumps. Shift over.', 'poor'); show(); }
        for (const s of spots) if (!s.got && s.x === px && s.y === py) { s.got = true; got++; C.sfx('good'); hint(got < 3 ? 'Flyer up!' : 'All three up!', 'great'); show(); for (let j = 0; j < 10; j++) sparks.push({ x: cx(s.x) + rnd(-4, 32), y: feet(s.y) - rnd(14, 44), v: rnd(8, 26), life: rnd(.4, .9) }); }
        sparks = sparks.filter(s => (s.life -= dt) > 0); for (const s of sparks) s.y -= s.v * dt; const left = Math.max(0, 1 - t / DUR); bar.style.width = left * 100 + '%'; bar.className = left < .3 ? 'low' : ''; draw();
        if (py === 0 && px === MID && got === 3) return end(true); if (lives <= 0 || t >= DUR) end(false);
      });
      life.on(view, 'pointerdown', e => { e.preventDefault(); view.focus({ preventScroll: true }); const b = view.getBoundingClientRect(), dx = (e.clientX - b.left) / b.width * W - (X0 + (px + .5) * CW), dy = (e.clientY - b.top) / b.height * H - (feet(py) - 14); if (Math.abs(dx) > Math.abs(dy) * 1.2) move(Math.sign(dx), 0); else move(0, Math.sign(dy)); });
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey) return; const m = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }[e.key.toLowerCase()]; if (m) { e.preventDefault(); if (!e.repeat) move(m[0], m[1]); } });
      C.pic('night-market-evening').then(im => { scene = im; state = 'run'; show(); draw(); }).catch(e => hint(e.message, 'poor'));
      return { stop: () => life.stop(), move, peek: () => ({ state, px, py, lives, got, t, COLS, MID, HIT, spots, rows: rows.map(r => ({ y: r.y, dirn: r.dirn, sp: r.sp, obs: r.obs.slice() })) }) };
    }
  };
})(window);
