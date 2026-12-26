// Double Act (special: Expansion). Two audiences, two hands. Each side is its own little road: tap a side to change its
// lane. Catch every heart, dodge every storm cloud. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { rnd, clamp } = C, LX = [36, 108, 180, 252], Y = 168, SIDE = [['#2c4a80', '#41659f', '#7f9fcd'], ['#6f3a63', '#92507f', '#c98bb3']];
  // the two roads, painted once and rolled past: worn tarmac, a lit kerb, lane dashes
  const road = () => ART.keep('roads', 288, 272, g => SIDE.forEach(([d, m, l], i) => {
    const x = i * 144, R = ART.r; R(g, m, x, 0, 144, 272); for (let y = 0; y < 272; y += 56) ART.speck(g, x + 8, y, 128, 56, [d, d, l], 26, 4 + i, 3, 1); g.globalAlpha = .1; for (const q of [24, 44, 96, 116]) R(g, '#120e24', x + q, 0, 5, 272); g.globalAlpha = 1;
    for (const [q, w] of [[0, 6], [138, 6]]) for (let y = 0; y < 272; y += 14) { R(g, d, x + q, y, w, 14); R(g, (y / 14) % 2 ? l : '#fff', x + q + 1, y, w - 2, 13); R(g, d, x + q + 1, y + 11, w - 2, 2); } for (let y = 0; y < 272; y += 28) { R(g, d, x + 71, y + 1, 4, 14); R(g, '#fffaf0', x + 70, y, 4, 14); } R(g, K.INK, i ? x : x + 142, 0, 2, 272);
  }));
  // a bumper car seen from behind and above
  const car = i => ART.keep('car' + i, 54, 40, g => { const [d, m, l] = i ? ['#98285a', '#e0447a', '#ffb3cd'] : ['#1b3777', '#4686de', '#c0deff'], R = ART.r; ART.block(g, 0, 8, 54, 30, ['#120e24', '#1d1a33', '#2e2c4d', '#454569', '#63668c']); ART.block(g, 5, 2, 44, 34, [d, d, m, l, '#fff']); R(g, d, 12, 7, 30, 16); R(g, '#120e24', 13, 8, 28, 14); R(g, l, 22, 27, 10, 7); R(g, '#fffaf0', 23, 28, 8, 5); R(g, d, 25, 30, 4, 1); for (const x of [8, 40]) { R(g, K.INK, x, 28, 7, 5); R(g, '#ff5a4a', x + 1, 29, 5, 3); R(g, '#ffd3c9', x + 1, 29, 2, 1); } });
  K.game('doubleAct', {
    id: 'double', name: TX('Double Act', 'Dua Jalur'), time: 30, cap: TX('Expansion', 'Ekspansi'),
    how: TX('You post for two audiences now. Tap a side to switch its lane. Catch the hearts, dodge the storm clouds.', 'Sekarang penontonmu ada dua. Ketuk kiri atau kanan untuk pindah jalur di sisi itu. Tangkap hatinya, hindari awan badai.'),
    tips: [TX('Gold hearts come in pairs, one on each road. Catch both for a big bonus.', 'Hati emas datang berpasangan, satu di tiap jalan. Tangkap dua-duanya buat bonus besar.'), TX('Look between the two roads, not at one of them.', 'Lihat ke tengah, di antara dua jalan. Jangan ke satu sisi.'), TX('A missed heart or a cloud breaks your streak.', 'Hati yang lolos atau kena awan bikin streak-mu putus.'), TX('Keyboard: left and right arrows.', 'Keyboard: panah kiri dan kanan.')]
  }, s => {
    const me = [0, 1], xs = [LX[0], LX[3]], things = []; let made = 0, caught = 0, hurt = 0, missed = 0, streak = 0, best = 0, hearts = 0, bonus = 0, next = [.4, 1], bump = [0, 0], last = [0, 0], roll = 0, pair = 0, both = 0; const LAST = s.limit - 3.2;
    const flip = i => { if (s.over) return; me[i] ^= 1; C.sfx('tick'); }; s.tap(x => flip(x < 144 ? 0 : 1)); const L = s.button(TX('Left road', 'Jalan kiri'), () => flip(0), 'big', 'ArrowLeft'), R = s.button(TX('Right road', 'Jalan kanan'), () => flip(1), 'big pri', 'ArrowRight');
    for (const b of [L, R]) b.style.flex = '1 1 120px';
    const finish = () => s.end(clamp((caught + bonus * 3 - hurt * 1.4) / Math.max(1, hearts * 1.12), 0, 1), caught / Math.max(1, hearts) > .9 && !hurt ? TX('They all love you!', 'Semuanya suka kamu!') : TX('Both sides are watching', 'Dua-duanya nonton'), { caught, hearts, hurt }); s.title(TX('Catch ♥, dodge the clouds', 'Tangkap ♥, hindari awan')); s.lcd('x0');
    return {
      frame(dt) {
        if (s.over) return; const sp = 104 + 46 * s.a + 58 * s.t / s.limit;
        for (let i = 0; i < 2; i++) { xs[i] += (LX[i * 2 + me[i]] - xs[i]) * Math.min(1, dt * 16); bump[i] -= dt; if ((next[i] -= dt) <= 0 && s.t < LAST) { const heart = Math.random() < .58, lane = Math.random() < .68 ? 1 - last[i] : last[i]; last[i] = lane; things.push({ i, lane, heart, y: -16 }); if (heart) hearts++; made++; next[i] = (rnd(78, 118) - 14 * s.a) / sp; } }
        roll += sp * dt; if (s.t > 7 && s.t > pair && s.t < LAST && !things.some(o => !o.gone && o.y < 62)) { pair = s.t + 5.2; for (const i of [0, 1]) { last[i] = 1 - me[i]; things.push({ i, lane: 1 - me[i], heart: true, gold: pair, y: -16 }); hearts++; next[i] = Math.max(next[i], 112 / sp); } }
        for (const o of things) { o.y += sp * dt; if (o.done) continue; if (Math.abs(o.y - Y) < 20 && Math.abs(LX[o.i * 2 + o.lane] - xs[o.i]) < 30) { o.done = o.gone = true; if (o.heart) { caught++; streak++; best = Math.max(best, streak); K.note(streak % 15); s.burst(xs[o.i], Y - 16, o.gold ? [K.GOLD, '#fff'] : ['#ff5a8a', '#ffd3e2'], o.gold ? 16 : 8); if (o.gold) { if (both === o.gold) { bonus++; s.pop(TX('Both! +3', 'Dua-duanya! +3'), 144, Y - 50); C.sfx('good'); s.bump(3); } both = o.gold; } if (streak % 10 === 0) s.pop(TX('Streak x', 'Streak x') + streak, xs[o.i], Y - 34); } else { hurt++; streak = 0; bump[o.i] = .4; s.bump(5); s.burst(xs[o.i], Y - 10, ['#7d82a8', '#b4b9d6', K.GOLD], 12, 120); C.sfx('bad'); s.pop(TX('Ouch', 'Aduh'), xs[o.i], Y - 34, K.RED); } s.lcd('x' + streak); } else if (o.y > Y + 26) { o.done = true; if (o.heart) { missed++; streak = 0; s.pop(TX('Missed', 'Lolos'), LX[o.i * 2 + o.lane], Y, '#fff'); s.lcd('x0'); } } }
        while (things.length && things[0].y > 240) things.shift(); if (s.t > LAST && !things.some(o => !o.done)) finish();
      },
      paint(g) {
        g.drawImage(road(), 0, Math.round(roll) % 56 - 56);
        const P0 = things.filter(o => o.gold && !o.done); if (P0.length === 2 && Math.abs(P0[0].y - P0[1].y) < 2) { const [a, b] = P0.map(o => LX[o.i * 2 + o.lane]).sort((p, q) => p - q), y = Math.round(P0[0].y); for (let x = a + 14; x < b - 12; x += 7) { g.fillStyle = K.INK; g.fillRect(x, y - 1, 5, 4); g.fillStyle = K.GOLD; g.fillRect(x + 1, y, 3, 2); } }
        for (const o of things) if (!o.gone) { const x = LX[o.i * 2 + o.lane], y = Math.round(o.y); g.globalAlpha = o.done ? .35 : 1; if (o.heart) { K.shape(g, 0, x + 1, y + 1, K.INK, 5); K.shape(g, 0, x, y, '#ffe9f1', 4); K.shape(g, 0, x, y, o.gold ? '#f7b92c' : '#ff5a8a', 3); g.fillStyle = o.gold ? '#d98a1c' : '#d63a72'; g.fillRect(x - 5, y + 4, 9, 3); g.fillRect(x - 2, y + 7, 3, 3); g.fillStyle = '#ffd3e2'; g.fillRect(x - 10, y - 7, 5, 2); g.fillRect(x - 11, y - 5, 2, 4); } else { for (const [dx, dy, r] of [[-9, 2, 9], [9, 2, 9], [0, -4, 11]]) C.oval(g, x + dx, y + dy, r + 2, r, K.INK); for (const [dx, dy, r] of [[-9, 2, 7], [9, 2, 7], [0, -4, 9]]) C.oval(g, x + dx, y + dy, r + 1, r, '#565a80'); for (const [dx, dy, r] of [[-10, 0, 5], [8, 0, 5], [-1, -6, 7]]) C.oval(g, x + dx, y + dy, r + 1, r, '#7d82a8'); C.oval(g, x - 4, y - 9, 4, 2, '#b4b9d6'); g.fillStyle = K.GOLD; g.fillRect(x, y + 6, 5, 5); g.fillRect(x - 3, y + 10, 5, 6); } g.globalAlpha = 1; }
        for (let i = 0; i < 2; i++) { const x = Math.round(xs[i] + (bump[i] > 0 ? Math.sin(bump[i] * 50) * 3 : 0)); g.fillStyle = 'rgba(20,14,44,.35)'; g.fillRect(x - 24, Y + 20, 50, 8); g.drawImage(car(i), x - 27, Y - 12); g.drawImage(s.head(s.me), 6, 2, 44, 44, x - 20, Y - 27, 40, 40); g.drawImage(car(i), 0, 26, 54, 12, x - 27, Y + 14, 54, 12); }
      },
      timeout: finish, flip, peek: () => ({ me: [...me], things: things.filter(o => !o.done).map(o => ({ ...o })), Y, caught, hearts, hurt })
    };
  });
})(window);
