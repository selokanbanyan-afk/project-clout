// Double Act (special: Expansion). Two audiences, two hands. Each side is its own little road: tap a side to change its
// lane. Catch every heart, dodge every storm cloud. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { rnd, clamp } = C, LX = [36, 108, 180, 252], Y = 168, SIDE = [['#2b5cb0', '#4686de', '#7bb3f5'], ['#98285a', '#cc4179', '#ff9abf']];
  K.game('doubleAct', {
    id: 'double', name: 'Double Act', time: 30, cap: 'Expansion',
    how: 'You post for two audiences now. Tap the left or right side to change that side’s lane. Catch the hearts, dodge the storm clouds.',
    tips: ['Watch the space between the two roads, not one of them.', 'A missed heart and a cloud both break your streak.', 'Keyboard: left and right arrows.']
  }, s => {
    const me = [0, 1], xs = [LX[0], LX[3]], things = []; let made = 0, caught = 0, hurt = 0, missed = 0, streak = 0, best = 0, hearts = 0, next = [.4, 1], bump = [0, 0], last = [0, 0]; const LAST = s.limit - 3.2;
    const flip = i => { if (s.over) return; me[i] ^= 1; C.sfx('tick'); }; s.tap(x => flip(x < 144 ? 0 : 1)); const L = s.button('Left road', () => flip(0), 'big', 'ArrowLeft'), R = s.button('Right road', () => flip(1), 'big pri', 'ArrowRight');
    for (const b of [L, R]) b.style.flex = '1 1 120px';
    const finish = () => s.end(clamp((caught - hurt * 1.2) / Math.max(1, hearts), 0, 1), caught / Math.max(1, hearts) > .9 && !hurt ? 'They all love you!' : 'Two audiences, one you', { caught, hearts, hurt }); s.title('Catch ♥, dodge the clouds'); s.lcd('x0');
    return {
      frame(dt) {
        if (s.over) return; const sp = 104 + 46 * s.a + 58 * s.t / s.limit;
        for (let i = 0; i < 2; i++) { xs[i] += (LX[i * 2 + me[i]] - xs[i]) * Math.min(1, dt * 16); bump[i] -= dt; if ((next[i] -= dt) <= 0 && s.t < LAST) { const heart = Math.random() < .58, lane = Math.random() < .68 ? 1 - last[i] : last[i]; last[i] = lane; things.push({ i, lane, heart, y: -16 }); if (heart) hearts++; made++; next[i] = (rnd(78, 118) - 14 * s.a) / sp; } }
        for (const o of things) { o.y += sp * dt; if (o.done) continue; if (Math.abs(o.y - Y) < 20 && Math.abs(LX[o.i * 2 + o.lane] - xs[o.i]) < 30) { o.done = o.gone = true; if (o.heart) { caught++; streak++; best = Math.max(best, streak); C.sfx('clue'); if (streak % 10 === 0) s.pop('Streak x' + streak, xs[o.i], Y - 34); } else { hurt++; streak = 0; bump[o.i] = .4; C.sfx('bad'); s.pop('Ouch', xs[o.i], Y - 34, K.RED); } s.lcd('x' + streak); } else if (o.y > Y + 26) { o.done = true; if (o.heart) { missed++; streak = 0; s.pop('Missed', LX[o.i * 2 + o.lane], Y, '#fff'); s.lcd('x0'); } } }
        while (things.length && things[0].y > 240) things.shift(); if (s.t > LAST && !things.some(o => !o.done)) finish();
      },
      paint(g) {
        const roll = Math.round(s.t * 104) % 28; for (let i = 0; i < 2; i++) { const [d, m, l] = SIDE[i], x = i * 144; g.fillStyle = d; g.fillRect(x, 0, 144, 216); g.fillStyle = m; g.fillRect(x + 6, 0, 60, 216); g.fillRect(x + 78, 0, 60, 216); g.fillStyle = l; g.globalAlpha = .5; for (let y = -28 + roll; y < 216; y += 28) g.fillRect(x + 70, y, 4, 14); g.globalAlpha = 1; } g.fillStyle = K.INK; g.fillRect(142, 0, 4, 216);
        for (const o of things) if (!o.gone) { const x = LX[o.i * 2 + o.lane], y = Math.round(o.y); g.globalAlpha = o.done ? .35 : 1; if (o.heart) { K.shape(g, 0, x + 1, y + 1, K.INK, 5); K.shape(g, 0, x, y, '#ffe9f1', 4); K.shape(g, 0, x, y, '#ff5a8a', 3); } else { for (const [dx, dy, r] of [[-9, 2, 9], [9, 2, 9], [0, -4, 11]]) C.oval(g, x + dx, y + dy, r + 2, r, K.INK); for (const [dx, dy, r] of [[-9, 2, 7], [9, 2, 7], [0, -4, 9]]) C.oval(g, x + dx, y + dy, r + 1, r, '#63668c'); g.fillStyle = K.GOLD; g.fillRect(x, y + 6, 5, 5); g.fillRect(x - 3, y + 10, 5, 6); } g.globalAlpha = 1; }
        for (let i = 0; i < 2; i++) { const x = Math.round(xs[i] + (bump[i] > 0 ? Math.sin(bump[i] * 50) * 3 : 0)); C.oval(g, x, Y, 23, 23, K.INK); C.oval(g, x, Y, 21, 21, i ? '#ffc6db' : '#c0deff'); g.drawImage(s.head(s.me), 6, 2, 44, 44, x - 20, Y - 21, 40, 40); }
      },
      timeout: finish, flip, peek: () => ({ me: [...me], things: things.filter(o => !o.done).map(o => ({ ...o })), Y, caught, hearts, hurt })
    };
  });
})(window);
