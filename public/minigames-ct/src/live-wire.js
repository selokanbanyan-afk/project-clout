// Live Wire (job: Festival crew). Turn the cable tiles until power runs from the generator to every stage light. Three
// boards, each made fresh from a random cable tree, so there is always an answer. From the second board there are
// loose cables too, that lead nowhere. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, shuffle } = C, SZ = 38, OX = 44, OY = 14, D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  // the board: a bolted steel frame round dark plates, each with a lit edge
  const board = () => ART.keep('board', CO5 * SZ + 18, CO5 * SZ + 18, (g, w, h) => { const R = ART.r; ART.block(g, 0, 0, w, h, ART.STEEL); R(g, '#120e24', 7, 7, w - 14, h - 14); for (let y = 0; y < CO5; y++) for (let x = 0; x < CO5; x++) { const X = 9 + x * SZ, Y = 9 + y * SZ, [b, l, d] = (x + y) % 2 ? ['#2e2c4d', '#3d3b62', '#232140'] : ['#353359', '#474570', '#292746']; R(g, d, X + 1, Y + 1, SZ - 2, SZ - 2); R(g, b, X + 1, Y + 1, SZ - 4, SZ - 4); R(g, l, X + 1, Y + 1, SZ - 2, 1); R(g, l, X + 1, Y + 1, 1, SZ - 2); for (const [i, j] of [[4, 4], [SZ - 7, 4], [4, SZ - 7], [SZ - 7, SZ - 7]]) { R(g, '#120e24', X + i, Y + j, 3, 3); R(g, l, X + i, Y + j, 2, 1); } } for (const [x, y] of [[2, 2], [w - 6, 2], [2, h - 6], [w - 6, h - 6]]) ART.bolt(g, x, y); }), CO5 = 5;
  const genny = () => ART.keep('genny', 38, 38, g => { const R = ART.r; ART.block(g, 5, 32, 8, 6, ART.NIGHT); ART.block(g, 25, 32, 8, 6, ART.NIGHT); ART.block(g, 0, 2, 37, 33, ART.RED); for (let i = 0; i < 3; i++) { R(g, '#6d102c', 4, 13 + i * 5, 9, 2); R(g, '#ff9d92', 4, 15 + i * 5, 9, 1); } ART.block(g, 9, 0, 19, 5, ART.STEEL); R(g, '#6d102c', 15, 7, 15, 23); R(g, '#a31b38', 16, 8, 13, 21); });
  const lamp = on => ART.keep('lamp' + on, 38, 34, g => { const R = ART.r; ART.block(g, 5, 3, 11, 28, ART.NIGHT); R(g, '#63668c', 8, 8, 3, 2); R(g, '#63668c', 8, 13, 3, 2); C.oval(g, 20, 17, 15, 15, K.INK); C.oval(g, 20, 17, 13, 13, '#747a9d'); C.oval(g, 19, 16, 12, 12, '#a4aac9'); C.oval(g, 20, 17, 10, 10, on ? '#f7b92c' : '#454569'); C.oval(g, 20, 17, 9, 9, on ? '#ffe58a' : '#565a80'); if (on) C.oval(g, 20, 17, 5, 5, '#fffbe0'); for (let i = 0; i < 6; i++) R(g, '#ffffff', 13 + i, 15 - i, 2, 1); R(g, '#ffffff', 18, 22, 1, 1); });
  K.game('liveWire', {
    id: 'wire', name: TX('Live Wire', 'Sambung Kabel'), time: 42, cap: TX('Festival crew', 'Kru festival'),
    how: TX('Tap a cable to turn it. Connect the generator on the left to every stage light on the right before the headliner goes on.', 'Ketuk kabel untuk memutarnya. Sambungkan genset di kiri ke semua lampu panggung di kanan sebelum bintang utama tampil.'),
    tips: [TX('Glowing cables have power.', 'Kabel yang menyala berarti dialiri listrik.'), TX('Work back from the lights. They only take a cable from the left.', 'Mulailah dari lampu. Lampu hanya menerima kabel dari kiri.'), TX('You don’t need every cable.', 'Tidak semua kabel harus dipakai.')]
  }, s => {
    const BOARDS = 3, CO = 5, RO = 5; let tries = 0, b = 0, cells = [], src = 2, lamps = [], live = new Set(), far = new Map(), lead = 0, done = 0, turns = 0, wait = 0, spin = null, sel = 0, keys = false;
    const idx = (x, y) => y * CO + x, rot = m => ((m << 1) | (m >> 3)) & 15;
    function make() {
      // grow a tree from the generator's row until every lamp row is reached, then cut the branches that lead nowhere
      src = 1 + Math.floor(Math.random() * 3); lamps = shuffle([0, 1, 2, 3, 4]).slice(0, Math.min(3, 1 + b + (s.a > .6 ? 1 : 0))).sort(); const m = Array(CO * RO).fill(0), seen = new Set([idx(0, src)]), stack = [[0, src]];
      while (stack.length) { const i = Math.random() < .7 ? stack.length - 1 : Math.floor(Math.random() * stack.length), [x, y] = stack[i], open = shuffle([0, 1, 2, 3]).filter(d => { const X = x + D[d][0], Y = y + D[d][1]; return X >= 0 && Y >= 0 && X < CO && Y < RO && !seen.has(idx(X, Y)); }); if (!open.length) { stack.splice(i, 1); continue; } const d = open[0], X = x + D[d][0], Y = y + D[d][1]; m[idx(x, y)] |= 1 << d; m[idx(X, Y)] |= 1 << (d + 2) % 4; seen.add(idx(X, Y)); stack.push([X, Y]); }
      m[idx(0, src)] |= 8; for (const y of lamps) m[idx(CO - 1, y)] |= 2;
      for (let again = true; again;) { again = false; m.forEach((v, i) => { if (v && (v & (v - 1)) === 0) { const d = Math.log2(v), x = i % CO + D[d][0], y = Math.floor(i / CO) + D[d][1]; m[i] = 0; m[idx(x, y)] &= ~(1 << (d + 2) % 4); again = true; } }); }
      const tree = m.map(v => !!v); m.forEach((v, i) => { if (!v && b && Math.random() < .22 + .2 * b + .2 * s.a) m[i] = any([3, 5, 7, 6]); }); cells = m.map((v, at) => { let r = v; const k = Math.floor(Math.random() * 4); for (let i = 0; i < k; i++) r = rot(r); return { m: r, want: v, tree: tree[at] }; });
      power(); if (lit() === lamps.length || tries++ < 60 && m.filter((v, i) => v && cells[i].tree).length > [9, 13, 17][b]) return make(); tries = 0; s.title(TX(`Board ${b + 1} of ${BOARDS}: light ${lamps.length === 1 ? 'the lamp' : lamps.length === 2 ? 'both lamps' : `all ${lamps.length} lamps`}`, `Papan ${b + 1} dari ${BOARDS}: nyalakan ${lamps.length === 1 ? 'lampunya' : lamps.length === 2 ? 'dua lampu' : `${lamps.length} lampu`}`)); s.lcd(`${done}/${BOARDS}`);
    }
    const lit = () => lamps.filter(y => live.has(idx(CO - 1, y)) && cells[idx(CO - 1, y)].m & 2).length;
    function power() { const old = live; live = new Set(); far = new Map(); if (!(cells[idx(0, src)].m & 8)) return; const q = [idx(0, src)]; live.add(q[0]); far.set(q[0], 0); let n = 0; while (q.length) { const i = q.shift(), x = i % CO, y = Math.floor(i / CO); for (let d = 0; d < 4; d++) { if (!(cells[i].m & 1 << d)) continue; const X = x + D[d][0], Y = y + D[d][1]; if (X < 0 || Y < 0 || X >= CO || Y >= RO) continue; const j = idx(X, Y); if (cells[j].m & 1 << (d + 2) % 4 && !live.has(j)) { live.add(j); far.set(j, old.has(j) ? 0 : ++n); q.push(j); } } } }
    function turn(i) {
      if (wait > 0 || s.over || !cells[i] || !cells[i].m) return; const before = lit(); cells[i].m = rot(cells[i].m); turns++; spin = { i, t: 0 }; const was = live.size; power(); lead = 0; if (lit() > before) { C.sfx('clue'); for (const y of lamps) if (live.has(idx(CO - 1, y))) s.burst(OX + CO * SZ + 24, OY + y * SZ + 19, [K.GOLD, '#fffbe0'], 10, 100); } else if (live.size > was) K.note(Math.min(12, live.size >> 1), .12); else C.sfx('tick');
      if (lit() === lamps.length) { done++; s.lcd(`${done}/${BOARDS}`); C.sfx('good'); s.flash(); s.say(TX('Lights on!', 'Nyala!'), 'great', .8); wait = .9; }
    }
    s.tap((x, y) => { keys = false; const X = Math.floor((x - OX) / SZ), Y = Math.floor((y - OY) / SZ); if (X >= 0 && Y >= 0 && X < CO && Y < RO) turn(idx(X, Y)); });
    s.key(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], k => { keys = true; const x = sel % CO + (k === 'ArrowRight') - (k === 'ArrowLeft'), y = Math.floor(sel / CO) + (k === 'ArrowDown') - (k === 'ArrowUp'); if (x >= 0 && y >= 0 && x < CO && y < RO) sel = idx(x, y); }); s.key([' ', 'Enter'], () => { keys = true; turn(sel); });
    const finish = () => { const part = done >= BOARDS ? 0 : lit() / lamps.length * .5; s.end(done >= BOARDS ? .8 + .2 * Math.min(1, s.left / (s.limit * .3)) : (done + part) / BOARDS * .8, done >= BOARDS ? TX('The show is on!', 'Pertunjukan dimulai!') : TX(`${done} of ${BOARDS} boards lit`, `${done} dari ${BOARDS} papan menyala`), { boards: done, turns }); };
    make();
    return {
      frame(dt) { lead += dt * 34; if (spin && (spin.t += dt) > .1) spin = null; if (wait > 0 && (wait -= dt) <= 0) { b++; if (b >= BOARDS) finish(); else make(); } },
      paint(g) {
        s.bg(.55); g.drawImage(board(), OX - 9, OY - 9);
        cells.forEach((c, i) => {
          const x = OX + i % CO * SZ, y = OY + Math.floor(i / CO) * SZ, on = live.has(i) && far.get(i) <= lead, cx = x + SZ / 2, cy = y + SZ / 2; 
          if (keys && i === sel) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x + 2, y + 2, SZ - 4, SZ - 4); } if (!c.m) return;
          g.save(); g.translate(cx, cy); if (spin && spin.i === i) g.rotate(-(1 - spin.t / .1) * Math.PI / 2);
          for (const [w, col] of [[12, '#120e24'], [8, on ? '#f7b92c' : '#63668c'], [3, on ? '#fff6c0' : '#9197ba']]) { g.fillStyle = col; for (let d = 0; d < 4; d++) if (c.m & 1 << d) { const L = SZ / 2; if (d === 0) g.fillRect(-w / 2, -L, w, L); if (d === 1) g.fillRect(0, -w / 2, L, w); if (d === 2) g.fillRect(-w / 2, 0, w, L); if (d === 3) g.fillRect(-L, -w / 2, L, w); } g.fillRect(-w / 2 - 1, -w / 2 - 1, w + 2, w + 2); }
          g.fillStyle = on ? '#d98a1c' : '#454569'; for (let d = 0; d < 4; d++) if (c.m & 1 << d) { const q = d === 0 || d === 3 ? -13 : 11; if (d % 2) g.fillRect(q, -5, 2, 10); else g.fillRect(-5, q, 10, 2); } g.fillStyle = on ? '#fff' : '#cfd6ea'; g.fillRect(-2, -2, 2, 2);
          g.restore();
        });
        const gy = OY + src * SZ + SZ / 2; g.drawImage(genny(), 2, gy - 19); g.fillStyle = K.GOLD; for (const [x, y, w, h] of [[21, -9, 5, 6], [17, -4, 9, 4], [18, 0, 5, 8]]) g.fillRect(x, gy + y, w, h);
        g.fillStyle = '#120e24'; g.fillRect(37, gy - 6, 7, 12); g.fillStyle = '#f7b92c'; g.fillRect(37, gy - 4, 7, 8);
        for (const y of lamps) { const on = live.has(idx(CO - 1, y)) && cells[idx(CO - 1, y)].m & 2, ly = OY + y * SZ + SZ / 2, lx = OX + CO * SZ + 5; if (on) { g.fillStyle = 'rgba(255,235,140,.35)'; g.beginPath(); g.arc(lx + 18, ly, 25, 0, 7); g.fill(); } g.fillStyle = K.INK; g.fillRect(lx - 1, ly - 6, 9, 12); g.drawImage(lamp(on), lx + 1, ly - 17); }
      },
      timeout: finish, turn, peek: () => ({ b, done, cells: cells.map(c => ({ ...c })), wait })
    };
  });
})(window);
