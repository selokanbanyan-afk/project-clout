// Damage Control (special: Damage-control livestream). Mean comments drift towards you. One rule: tap a face and EVERY comment
// with that face goes. More at once wins back far more people, so waiting pays, until one reaches you. The buttons are drawn by
// the same code as the comments, so they always look the same. SAFE TO EDIT: the numbers are in the block marked NUMBERS.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, clamp } = C, FEET = 208;
  const MOOD = {
    angry: { n: TX('Angry', 'Marah'), c: '#d33344', l: '#ff9d92', pose: 'chin_up', face: 'sad' },
    rumour: { n: TX('Rumor', 'Gosip'), c: '#6545aa', l: '#b898ee', pose: 'present', face: 'neutral' },
    mocking: { n: TX('Mocking', 'Ejekan'), c: '#d98a1c', l: '#ffd858', pose: 'shrug', face: 'silly' }
  }, KINDS = Object.keys(MOOD);
  const FACE = { angry: '1.....1|.1...1.|..1.1..|.......|.11111.|1.....1', rumour: '.11111.|1.....1|.....1.|...11..|.......|...1...', mocking: '1.1.1.1|.......|1.....1|.11111.|..111..|.......' };
  const HEART = '.11.11.|1111111|1111111|.11111.|..111..|...1...';
  const dots = (g, map, x, y, k) => map.split('|').forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') g.fillRect(x + i * k, y + j * k, k, k); }));
  /** A comment, 34 wide and 32 high with its tail: a speech bubble in one colour with one big face. */
  const bubble = m => ART.keep('dc-' + m, 36, 36, g => {
    const M = MOOD[m]; g.fillStyle = K.INK; g.fillRect(20, 26, 10, 5); g.fillRect(24, 31, 6, 3); K.panel(g, 1, 1, 34, 28, M.c, M.l);
    g.fillStyle = M.c; g.fillRect(22, 25, 6, 4); g.fillRect(25, 29, 3, 3); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(4, 4, 7, 2); g.fillRect(4, 4, 2, 5);
    g.fillStyle = 'rgba(27,16,58,.4)'; dots(g, FACE[m], 9, 8, 3); g.fillStyle = '#fff'; dots(g, FACE[m], 8, 7, 3);
  });
  const hud = () => ART.keep('dc-hud', 288, 27, g => { const R = ART.r; R(g, '#1d1a33', 0, 0, 288, 24); R(g, '#2e2c4d', 0, 0, 288, 2); R(g, '#454569', 0, 22, 288, 1); R(g, K.INK, 0, 23, 288, 2); R(g, 'rgba(20,14,44,.3)', 0, 25, 288, 2); });
  K.game('damageControl', {
    id: 'damage', name: TX('Damage Control', 'Redam Masalah'), time: 40, cap: TX('Damage-control livestream', 'Livestream klarifikasi'), place: 'rooftop-evening',
    how: TX('Mean comments are coming. Tap a face to clear every comment with that face. The more you clear at once, the more people you win back.', 'Komentar jahat berdatangan. Ketuk satu wajah untuk menghapus semua komentar dengan wajah itu. Makin banyak yang hilang sekaligus, makin banyak orang yang kembali menyukaimu.'),
    tips: [TX('Wait for a few of the same face, then clear them together.', 'Tunggu hingga wajah yang sama terkumpul, lalu hapus sekaligus.'), TX('If a comment reaches you, you lose a heart.', 'Jika ada komentar yang mencapaimu, hatimu berkurang satu.'), TX('Keyboard: 1, 2 and 3.', 'Keyboard: 1, 2, dan 3.')]
  }, s => {
    // NUMBERS: seconds for a comment to reach you, seconds between comments, points to win, points for 1, 2, 3… at once
    const CROSS = 7.6 - 1.8 * s.a, EVERY = .95 - .2 * s.a, GOAL = Math.round(82 + 24 * s.a), PAY = [0, 1, 3, 7, 12, 18], TALK = .65;
    const LINE = 82, LANES = [62, 106, 150], order = C.shuffle([...KINDS]); let list = [], hearts = 3, points = 0, shown = 0, talk = 0, move = null, hurt = 0, next = 0, best = 0, lesson = 0, lane = 0;
    const live = m => list.filter(q => q.gone == null && (!m || q.m === m)), pay = n => PAY[Math.min(n, 5)] + Math.max(0, n - 5) * 5;
    const add = (m, y, x = 306) => list.push({ m, x, y, gone: null, ph: Math.random() * 6 });
    // The lesson: one comment, then two alike. They stop and wait until the glowing button is pressed.
    const teach = () => { if (lesson === 0) { add(order[0], LANES[1], 215); s.title(TX('Tap the same face', 'Ketuk wajah yang sama')); } else if (lesson === 1) { add(order[1], LANES[0], 210); add(order[1], LANES[2], 240); s.title(TX('One tap, all gone', 'Sekali ketuk, hilang semua')); } else { s.title(TX('Clear many at once', 'Hapus banyak sekaligus')); next = .2; } };
    const row = s.el('div', { className: 'acts ct-moves ct-three' }); s.under.append(row);
    const btns = KINDS.map((m, i) => {
      const c = C.canvas(36, 34, 'px'), n0 = s.el('span', { text: 'x0' }), b = s.el('button', { className: 'btn ct-answer ct-face', type: 'button' }, c, n0); let was = -1; c.getContext('2d').drawImage(bubble(m), 0, 0);
      b.onclick = () => play(i); row.append(b); s.key(String(i + 1), () => play(i));
      return { b, set: n => { if (n === was) return; was = n; b.setAttribute('aria-label', TX(`${MOOD[m].n}: ${n} on screen`, `${MOOD[m].n}: ${n} di layar`)); n0.textContent = 'x' + n; b.classList.toggle('none', !n); } };
    });
    function play(i) {
      if (s.over || talk > 0) return; const m = KINDS[i], hit = live(m).sort((a, b) => a.x - b.x);
      if (lesson < 2 && m !== order[lesson]) { C.sfx('tick'); return; }
      talk = TALK; move = m; if (!hit.length) { C.sfx('bad'); return; }
      const n = hit.length, win = pay(n); points += win; best = Math.max(best, n); hit.forEach((q, j) => { q.gone = -j * .07; q.note = j; });
      const x = hit.reduce((t, q) => t + q.x, 0) / n, y = hit.reduce((t, q) => t + q.y, 0) / n; s.pop('+' + win, clamp(x, 110, 250), y, n > 2 ? K.GOLD : '#fff'); if (n > 2) { s.bump(n); C.sfx('good'); }
      if (lesson < 2) { lesson++; teach(); }
    }
    const finish = () => { const won = points >= GOAL; s.end(won ? .62 + .1 * hearts + .16 * clamp(s.left / 14, 0, 1) : .6 * points / GOAL, won ? hearts > 1 ? TX('They love you again', 'Mereka menyukaimu lagi') : TX('It blew over', 'Sudah mereda') : TX('Now it’s trending', 'Malah jadi trending'), { best, hearts }); };
    teach();
    return {
      frame(dt) {
        talk -= dt; hurt -= dt; shown += (Math.min(points, GOAL) - shown) * Math.min(1, dt * 8);
        for (let i = list.length - 1; i >= 0; i--) { const q = list[i]; if (q.gone == null) continue; const b = q.gone; q.gone += dt; if (b < .01 && q.gone >= .01) { s.burst(q.x, q.y, [MOOD[q.m].l, '#fff', '#ff8fb0'], 8, 90); K.note(q.note, .16); } if (q.gone > .5) list.splice(i, 1); }
        btns.forEach((b, i) => { const n = live(KINDS[i]).length; b.set(n); b.b.classList.toggle('ct-glow', !s.over && lesson < 2 && KINDS[i] === order[lesson]); });
        if (s.over) return; s.lcd(`${Math.min(points, GOAL)}/${GOAL}`); if (points >= GOAL) return finish(); if (lesson < 2) return;
        const fast = 1 + .35 * s.t / s.limit, v = (300 - LINE) / CROSS * fast;
        if ((next -= dt * fast) <= 0) { next = EVERY * C.rnd(.75, 1.25); lane = (lane + any([1, 2])) % 3; add(any(KINDS), LANES[lane]); }
        for (const q of live()) { q.x -= v * dt; if (q.x <= LINE) { q.gone = 1; hearts--; hurt = .6; s.bump(6); s.burst(q.x, q.y, [MOOD[q.m].c, K.INK], 12, 130); C.sfx('bad'); if (hearts <= 0) return finish(); } }
      },
      paint(g) {
        s.bg(.3); const won = s.over && points >= GOAL, near = live().some(q => q.x < LINE + 45);
        s.draw(s.me, s.over ? (won ? 'cheer' : 'shrug') : talk > 0 && move ? MOOD[move].pose : 'stand', s.over ? (won ? 'hyped' : 'sad') : hurt > 0 || near ? 'shocked' : talk > 0 && move ? MOOD[move].face : 'neutral', 40 + (hurt > 0 ? Math.round(Math.sin(hurt * 50) * 2) : 0), FEET);
        for (const q of [...list].sort((a, b) => b.x - a.x)) {
          const y = q.y + Math.round(Math.sin(s.now * 3 + q.ph) * 2), x = Math.round(q.x);
          if (q.gone != null && q.gone >= .01) { if (q.gone < 1) { g.fillStyle = K.INK; dots(g, HEART, x - 8, Math.round(y - 7 - q.gone * 40), 2); g.fillStyle = '#ff8fb0'; dots(g, HEART, x - 7, Math.round(y - 6 - q.gone * 40), 2); } continue; }
          const hot = q.x < LINE + 45; if (hot) { g.globalAlpha = .45 + .3 * Math.sin(s.now * 16); C.oval(g, x, y - 1, 25, 21, '#ff5a4a'); g.globalAlpha = 1; } g.drawImage(bubble(q.m), x - 18 + (hot ? Math.round(Math.sin(s.now * 40)) : 0), y - 16);
        }
        g.drawImage(hud(), 0, 0); for (let i = 0; i < 3; i++) { g.fillStyle = i < hearts ? '#ff5a78' : '#454569'; dots(g, HEART, 10 + i * 19, 5, 2); }
        s.bar(92, 8, 184, 8, shown / GOAL, K.GREEN);
      },
      timeout: finish, play, peek: () => ({ list: live().map(q => ({ m: q.m, x: q.x })), hearts, points, goal: GOAL, talk, lesson, order, line: LINE, best })
    };
  });
})(window);
