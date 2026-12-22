// Fresh Coat (special: Rebrand reveal). Paint the billboard one colour, starting from the top-left corner: pick a colour
// and your patch takes every neighbour that has it. Finish within the paint you have, and the new you appears underneath.
// SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { clamp, any } = C, SZ = 24, COLS = 9, ROWS = 7, OX = 36, OY = 14, PAL = [...K.SET, { id: 'sky', c: '#4686de', d: '#1b3777', l: '#c0deff' }], NAMES = ['Pink', 'Gold', 'Teal', 'Violet', 'Blue'];
  K.game('freshCoat', {
    id: 'paint', name: 'Fresh Coat', time: 45, cap: 'Rebrand reveal', place: 'stores-day',
    how: 'Your patch starts in the top-left corner. Pick a colour and it takes every neighbour of that colour. Cover the whole billboard before the paint runs out.',
    tips: ['Reach for the far corner early, then sweep the sides.', 'The number on a pot is how many tiles it would take right now.']
  }, s => {
    const BOARDS = 2; let b = 0, grid = [], used = 0, max = 0, points = 0, wait = 0, wave = null, mood = 0; const row = s.el('div', { className: 'pass ct-pots' }); s.under.append(row);
    const near = i => { const x = i % COLS, y = Math.floor(i / COLS), o = []; if (x) o.push(i - 1); if (x < COLS - 1) o.push(i + 1); if (y) o.push(i - COLS); if (y < ROWS - 1) o.push(i + COLS); return o; };
    const patch = q => { const c = q[0], seen = new Map([[0, 0]]), l = [0]; for (let k = 0; k < l.length; k++) for (const j of near(l[k])) if (q[j] === c && !seen.has(j)) { seen.set(j, seen.get(l[k]) + 1); l.push(j); } return seen; };
    const paint = (q, c) => { const p = patch(q), n = [...q]; for (const i of p.keys()) n[i] = c; return n; }, gain = (q, c) => c === q[0] ? 0 : patch(paint(q, c)).size - patch(q).size;
    // a player who looks one move ahead sets the paint you get, plus a little to spare
    const par = q => { let n = 0; while (patch(q).size < COLS * ROWS) { let best = 0, g = -1; for (let c = 0; c < NC; c++) { if (c === q[0]) continue; const w = paint(q, c), k = patch(w).size + .5 * Math.max(...PAL.slice(0, NC).map((_, d) => gain(w, d))); if (k > g) { g = k; best = c; } } q = paint(q, best); n++; } return n; }, NC = s.a > .5 ? 5 : 4;
    const pots = PAL.slice(0, NC).map((p, i) => { const c = C.canvas(40, 40, 'px'), l = s.el('span', { text: '' }), bt = s.el('button', { className: 'btn dish ct-pot', type: 'button' }, c, l), q = c.getContext('2d'); K.panel(q, 4, 8, 32, 30, '#d3d8eb', '#fff'); K.panel(q, 2, 4, 36, 14, p.c, p.l); q.fillStyle = p.c; q.fillRect(9, 16, 6, 12); if (i < 4) K.shape(q, i, 24.5, 28, p.d, 1); else { q.fillStyle = p.d; q.fillRect(20, 24, 8, 8); } bt.onclick = () => pick(i); row.append(bt); s.key(String(i + 1), () => pick(i)); return { l, bt }; });
    const face = () => { pots.forEach(({ l, bt }, i) => { const k = gain(grid, i); l.textContent = grid[0] === i ? '–' : '+' + k; bt.disabled = grid[0] === i || wait > 0; bt.ariaLabel = `${NAMES[i]}: takes ${k} tiles`; }); s.lcd(`${max - used} left`); };
    function make() { grid = Array.from({ length: COLS * ROWS }, () => Math.floor(Math.random() * NC)); for (let k = 0; k < 26; k++) { const i = Math.floor(Math.random() * grid.length); grid[any(near(i))] = grid[i]; } max = par(grid) + (s.a > .5 ? 1 : 2); used = 0; wave = null; wait = 0; s.title(`Billboard ${b + 1} of ${BOARDS}`); face(); }
    function pick(c) { if (wait > 0 || s.over || c === grid[0]) return; const g0 = gain(grid, c), old = [...grid]; grid = paint(grid, c); used++; wave = { old, dist: patch(old), t: 0 }; C.sfx(g0 > 5 ? 'clue' : 'tick'); if (g0 >= 8) s.pop('+' + g0, 144, 60); const n = patch(grid).size; if (n === grid.length) { points += clamp(1 - Math.max(0, used - max + 1) * .15, .6, 1); mood = 1; wait = 1.4; C.sfx('good'); s.say('Ta-da!', 'great', 1.2); } else if (used >= max) { points += .55 * n / grid.length; wait = 1.2; C.sfx('bad'); s.say('Out of paint', 'poor', 1.1); } face(); }
    const finish = () => { const part = wait > 0 || b >= BOARDS ? 0 : .5 * patch(grid).size / grid.length; const k = (points + part) / BOARDS; s.end(k, k >= .85 ? 'A whole new you!' : k >= .5 ? 'Fresh enough' : 'Paint’s still wet', { boards: b }); }; make();
    return {
      frame(dt) { if (wave) wave.t += dt * 26; if (!s.over && wait > 0 && (wait -= dt) <= 0) { b++; mood = 0; if (b >= BOARDS) finish(); else make(); } },
      paint(g) {
        s.bg(); g.fillStyle = K.INK; g.fillRect(70, 180, 10, 36); g.fillRect(208, 180, 10, 36); g.fillStyle = '#747a9d'; g.fillRect(72, 180, 5, 36); g.fillRect(210, 180, 5, 36); K.panel(g, OX - 6, OY - 6, COLS * SZ + 12, ROWS * SZ + 12, '#454569', '#d3d8eb');
        if (mood) { const p = PAL[grid[0]]; g.fillStyle = p.c; g.fillRect(OX, OY, COLS * SZ, ROWS * SZ); g.save(); g.beginPath(); g.rect(OX, OY, COLS * SZ, ROWS * SZ); g.clip(); g.fillStyle = p.l; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(144, 110); g.arc(144, 110, 170, i * .5236 + s.now * .3, i * .5236 + .26 + s.now * .3); g.fill(); } g.drawImage(s.person(s.me, 'model', 'smug'), 80, OY + 12); g.restore(); return; }
        const mine = patch(grid); grid.forEach((c, i) => { const x = OX + i % COLS * SZ, y = OY + Math.floor(i / COLS) * SZ, late = wave && wave.dist.has(i) && wave.dist.get(i) > wave.t, v = late ? wave.old[i] : c, p = PAL[v]; g.fillStyle = p.c; g.fillRect(x, y, SZ, SZ); if (mine.has(i)) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, y, SZ, SZ); } else { g.fillStyle = 'rgba(20,14,44,.16)'; g.fillRect(x, y + SZ - 1, SZ, 1); g.fillRect(x + SZ - 1, y, 1, SZ); if (v < 4) K.shape(g, v, x + 12.5, y + 12, p.d, 1); else { g.fillStyle = p.d; g.fillRect(x + 9, y + 9, 6, 6); } } });
        g.fillStyle = '#fff'; for (const i of mine.keys()) { const x = i % COLS, y = Math.floor(i / COLS), X = OX + x * SZ, Y = OY + y * SZ; if (x === COLS - 1 || !mine.has(i + 1)) g.fillRect(X + SZ - 2, Y, 2, SZ); if (y === ROWS - 1 || !mine.has(i + COLS)) g.fillRect(X, Y + SZ - 2, SZ, 2); if (!x || !mine.has(i - 1)) g.fillRect(X, Y, 2, SZ); if (!y || !mine.has(i - COLS)) g.fillRect(X, Y, SZ, 2); }
      },
      timeout: finish, pick, peek: () => ({ b, used, max, wait, points, gains: PAL.slice(0, NC).map((_, i) => { const w = paint(grid, i); return i === grid[0] ? -1 : patch(w).size + .5 * Math.max(...PAL.slice(0, NC).map((_, d) => gain(w, d))); }) })
    };
  });
})(window);
