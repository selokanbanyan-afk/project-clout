// Cut Along (content: Thrift flip, Fashion from Rising). Hold to cut; slide up and down to keep the scissors on the
// chalk line. The bends get tighter with every piece. Gold buttons sit on the line: a clean cut there pays extra.
// SAFE TO EDIT: PIECES holds the three garments and the shape of their lines.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { clamp, rnd } = C, SX = 128, TOP = 20, LONG = 700;
  // waves: [height, length] pairs that are added up; speed in pixels a second
  const PIECES = [
    { name: 'Sleeve', waves: [[30, 330]], speed: 82, cloth: ['#1b3777', '#2b5cb0', '#4686de', '#7bb3f5'], ramp: 'blue', print: 'denim' },
    { name: 'Hem', waves: [[26, 230], [9, 105]], speed: 94, cloth: ['#7a1f52', '#b83a72', '#e0588f', '#ff9abf'], ramp: 'pink', print: 'dots' },
    { name: 'Collar', waves: [[34, 250], [12, 92]], speed: 104, cloth: ['#0d4f4c', '#177266', '#289c85', '#8fe3c8'], ramp: 'teal', print: 'check' }
  ];
  const table = () => ART.keep('cutTable', 440, 216, g => { ART.planks(g, 0, 0, 440, 216, ART.WOOD, 24, 8); ART.shine(g, 0, 0, 440, 216, [[150, 46], [214, 12]], '#ffe9c0', .12); });
  const cloth = i => ART.keep('cloth' + i, LONG + 120, 176, (g, w, h) => {
    const [d, s, b, l] = PIECES[i].cloth, R = ART.r; R(g, K.INK, 0, 0, w, h); R(g, b, 2, 2, w - 4, h - 4);
    if (PIECES[i].print === 'denim') { g.globalAlpha = .35; for (let y = 4; y < h - 4; y += 4) for (let x = 2 + (y % 8); x < w - 4; x += 8) R(g, s, x, y, 4, 1); g.globalAlpha = 1; }
    if (PIECES[i].print === 'dots') for (let y = 14; y < h - 8; y += 18) for (let x = 12 + (y % 36 > 17 ? 12 : 0); x < w - 8; x += 24) { R(g, l, x, y, 4, 4); R(g, s, x, y + 4, 4, 1); }
    if (PIECES[i].print === 'check') { g.globalAlpha = .3; for (let x = 6; x < w - 14; x += 32) R(g, d, x, 2, 12, h - 4); for (let y = 8; y < h - 14; y += 32) R(g, d, 2, y, w - 4, 12); g.globalAlpha = 1; }
    R(g, l, 2, 2, w - 4, 2); R(g, s, 2, h - 5, w - 4, 3); for (let x = 8; x < w - 8; x += 9) { R(g, '#fffaf0', x, 7, 5, 1); R(g, '#fffaf0', x, h - 10, 5, 1); }
  });
  K.game('cutAlong', {
    id: 'cut', name: 'Cut Along', time: 40, wide: true, cap: 'Thrift flip',
    how: 'Hold to cut and slide up or down to steer. Keep the scissors on the chalk line, through all three pieces.',
    tips: ['Look ahead of the scissors, not at them.', 'Let go for a moment to stop and line up again.', 'Cut right through a gold button for extra points.', 'Keyboard: hold Space to cut, up and down to steer.']
  }, s => {
    let n = 0, off = 0, y = 108, aim = 108, cutting = false, keys = 0, wait = 0, got = 0, all = 0, last = 'none', good = 0, buttons = 0, snip = 0, angle = 0, off0 = 0, trail = [], cuts = [], pieces = [];
    const phase = PIECES.map(() => rnd(0, 6.28)), P = () => PIECES[n], TOTAL = PIECES.length * LONG;
    const line = x => { let v = 108, k = clamp(x / 70, 0, 1); for (const [h, w] of P().waves) v += k * (h + 3 * s.a) * Math.sin(x / w * 6.283 + phase[n]); return clamp(v, 48, 168); };
    const begin = () => { off = 0; trail = []; y = aim = 108; cuts = [150, 290, 430, 570].map(x => ({ x: x + rnd(-20, 20) })); s.title(`${P().name}: follow the chalk`); };
    s.drag((x, q) => { cutting = true; aim = q; }, (x, q) => { aim = q; }, () => { cutting = false; });
    s.key(' ', () => { cutting = true; }, () => { cutting = false; }); s.key(['ArrowUp', 'ArrowDown'], k => { keys = k === 'ArrowUp' ? -1 : 1; }, () => { keys = 0; });
    const quality = () => all ? got / all : 0, finish = () => s.end(clamp(got / TOTAL * 1.02 + buttons * .012, 0, 1), n >= PIECES.length || pieces.length === 3 ? 'From rags to runway!' : 'Out of time', { pieces: pieces.length, buttons });
    begin(); s.lcd('0/3');
    return {
      frame(dt) {
        if (s.over) return; if (wait > 0) { if ((wait -= dt) <= 0) { n++; if (n >= PIECES.length) { n = PIECES.length - 1; finish(); } else begin(); } return; }
        aim = clamp(aim + keys * 190 * dt, 30, 186); if (!cutting) return;
        const v = (P().speed + 16 * s.a) * (s.rush ? 1.1 : 1), before = y, step = v * dt; y += clamp((aim - y) * 12, -250, 250) * dt; off += step; angle += (Math.atan2(y - before, step) - angle) * Math.min(1, dt * 12); snip += dt;
        const d = Math.abs(y - line(off)), k = d < 4 ? 1 : d < 8 ? .75 : d < 14 ? .3 : 0; got += step * k; all += step; if (!trail.length || off - trail[trail.length - 1][0] > 3) trail.push([off, y]);
        if (d > 18) { if (!off0) { off0 = 1; s.pop('Off the line!', SX + 30, y - 16, K.RED); C.sfx('bad'); s.bump(3); } } else if (d < 10) off0 = 0;
        for (const b of cuts) if (!b.done && off >= b.x) { b.done = true; if (d < 6) { b.got = true; buttons++; good++; K.note(good); s.pop('Clean!', SX, y - 18); s.burst(SX, y, [K.GOLD, '#fff'], 8); } else good = 0; }
        if (off >= LONG) { pieces.push(quality()); wait = 1.3; cutting = cutting && true; C.sfx('good'); s.lcd(`${pieces.length}/3`); s.pop(quality() > .85 ? 'Perfect cut!' : quality() > .6 ? 'Good cut' : 'A bit wonky', 220, 50); }
      },
      paint(g) {
        g.drawImage(table(), 0, 0); const x0 = Math.round(SX - off); g.fillStyle = 'rgba(20,14,44,.35)'; g.fillRect(Math.max(0, x0 - 34), TOP + 6, 440, 176); g.drawImage(cloth(n), x0 - 40, TOP);
        // the cut behind the scissors: the table shows through
        for (const [c, h] of [[K.INK, 5], ['#5e2f2a', 3]]) { g.fillStyle = c; let p = null; for (const [q, v] of trail) { if (p && x0 + q > -8) for (let x = p[0]; x < q + 1; x += 2) g.fillRect(Math.round(x0 + x), Math.round(p[1] + (v - p[1]) * (x - p[0]) / (q - p[0]) - h / 2), 2, h); p = [q, v]; } }
        // the chalk line ahead, in dashes with a dark edge
        for (const [c, o, h] of [['rgba(20,14,44,.6)', 1, 5], ['#fffaf0', 0, 3]]) { g.fillStyle = c; for (let x = Math.ceil(off / 2) * 2; x < LONG && x0 + x < 440; x += 2) if (x % 14 < 9) g.fillRect(x0 + x + o, Math.round(line(x) - h / 2) + o, 2, h); }
        for (const b of cuts) if (!b.got) { const x = x0 + b.x, v = line(b.x); if (x > -10 && x < 450) { g.globalAlpha = b.done ? .4 : 1; ART.ball(g, x, v, 6, ['#6b3a08', '#d98a1c', '#f7b92c', '#ffd858', '#fff1a6']); g.fillStyle = '#6b3a08'; for (const [i, j] of [[-3, -2], [1, -2], [-3, 1], [1, 1]]) g.fillRect(Math.round(x) + i, Math.round(v) + j, 2, 2); g.globalAlpha = 1; } }
        // the scissors, seen from above
        const open = cutting && !s.over ? .1 + .3 * Math.abs(Math.sin(snip * 11)) : .4; g.save(); g.translate(SX, Math.round(y)); g.rotate(clamp(angle, -.9, .9)); for (const q of [-1, 1]) { g.save(); g.rotate(q * open); for (const [m, c] of [[2, K.INK], [0, '#e6eaf6']]) { g.fillStyle = c; g.beginPath(); g.moveTo(-16 - m, -3 - m); g.lineTo(18, -4 - m); g.lineTo(36 + m * 2, 0); g.lineTo(18, 4 + m); g.lineTo(-16 - m, 3 + m); g.closePath(); g.fill(); } g.fillStyle = '#a4aac9'; g.fillRect(-14, q > 0 ? 0 : -3, 36, 3); C.oval(g, -27, -q * 3, 13, 9, K.INK); C.oval(g, -27, -q * 3, 11, 7, '#f25d5a'); C.oval(g, -28, -q * 3 - 1, 9, 4, '#ff9d92'); C.oval(g, -27, -q * 3, 6, 3, '#5e2f2a'); g.restore(); } C.oval(g, 0, 0, 4, 4, K.INK); C.oval(g, 0, 0, 2, 2, K.GOLD); g.restore();
        if (!cutting && wait <= 0 && !s.over && Math.sin(s.now * 6) > -.4) s.text('Hold and slide', 250, 204, 12);
        // the finished piece
        if (wait > 0) { const w = MG.props.garment(P().ramp, 54, n), k = Math.min(1, (1.3 - wait) * 5), v = Math.round(118 - 60 * k); K.panel(g, 184, v - 6, 72, 92, '#fffaf0', '#ffffff'); g.drawImage(w, 220 - Math.round(w.width / 2), v + 4); }
      },
      timeout: finish, set: (on, q) => { cutting = on; if (q != null) aim = q; }, peek: () => ({ off, y, want: line(off + 12), n, got, all, buttons, wait })
    };
  });
})(window);
