// Keep It Spinning (content: Comedy special, Comedy from Influencer). Plates on sticks: each slows down, wobbles, then falls.
// Tap a wobbling plate to set it spinning again; a tap too early does nothing and costs a little. More plates join as the show goes on.
// SAFE TO EDIT: SIZE holds the three plates (how fast each slows down).
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { clamp, rnd } = C, X = [112, 162, 212, 262, 312, 362, 412], TOPS = [92, 66, 98, 58, 94, 68, 90];
  const SIZE = [{ r: 22, slow: .135, c: ['#1b3777', '#2b5cb0', '#4686de', '#7bb3f5', '#ffffff'] }, { r: 19, slow: .17, c: ['#7a1f52', '#b83a72', '#e0588f', '#ff9abf', '#ffffff'] }, { r: 16, slow: .205, c: ['#a85a10', '#d98a1c', '#f7b92c', '#ffd858', '#ffffff'] }], EDGE = .34;
  const stage = () => ART.keep('stage', 440, 216, g => {
    const R = ART.r; for (let x = 0; x < 440; x += 20) { R(g, '#6d102c', x, 0, 20, 168); R(g, '#8a1a35', x + 3, 0, 11, 168); R(g, '#a92842', x + 5, 0, 4, 168); R(g, '#4d0a20', x + 18, 0, 2, 168); } for (let x = 0; x < 440; x += 40) { for (let i = 0; i < 6; i++) R(g, i < 5 ? '#d33344' : '#f7b92c', x + i * 3, i * 3, 40 - i * 6, 3); R(g, '#a31b38', x + 38, 0, 2, 12); }
    ART.planks(g, 0, 168, 440, 48, ART.WOOD, 16, 3); R(g, K.INK, 0, 166, 440, 2); for (let x = 10; x < 440; x += 28) { C.oval(g, x, 211, 6, 4, K.INK); C.oval(g, x, 210, 4, 3, '#ffe58a'); }
    g.fillStyle = 'rgba(255,236,190,.10)'; for (const x of [150, 330]) { g.beginPath(); g.moveTo(x - 12, 0); g.lineTo(x + 12, 0); g.lineTo(x + 88, 180); g.lineTo(x - 88, 180); g.fill(); }
  });
  K.game('keepItSpinning', {
    id: 'plates', name: TX('Keep It Spinning', 'Putar Terus'), time: 38, wide: true, cap: TX('Comedy special', 'Komedi spesial'),
    how: TX('Tap a plate when it starts to wobble to spin it up again. Don’t let any fall. More plates join as you go.', 'Ketuk piring yang mulai goyang agar berputar lagi. Jangan sampai ada yang jatuh. Piringnya akan terus bertambah.'),
    tips: [TX('Wait for the wobble. Tapping too early costs you points.', 'Tunggu hingga goyang. Mengetuk terlalu cepat mengurangi poin.'), TX('Small gold plates slow down first, big blue ones last.', 'Piring emas kecil melambat lebih dulu, yang biru besar paling akhir.'), TX('An empty stick? Tap it to put up a new plate.', 'Ada tongkat kosong? Ketuk untuk memasang piring baru.'), TX('Keyboard: keys 1 to 7.', 'Keyboard: tombol 1 sampai 7.')]
  }, s => {
    const ps = X.map((x, i) => ({ i, x, y: TOPS[i], z: [0, 1, 2, 1, 0, 2, 1][i], e: 0, on: false, open: false, ang: rnd(0, 6), fall: 0 })), ORDER = [3, 1, 5, 2, 4, 0, 6], bits = []; let up = 0, could = 0, saves = 0, breaks = 0, early = 0, joined = 0, streak = 0, laugh = 0, next = 0;
    const join = () => { const p = ps[ORDER[joined++]]; p.open = p.on = true; p.e = 1; s.burst(p.x, p.y, [K.GOLD, '#fff'], 8); C.sfx('clue'); s.lcd(joined + TX(' up', ' piring')); };
    for (let i = 0; i < 3; i++) join(); ps[3].e = .8; ps[1].e = .95;
    function tap(i) { const p = ps[i]; if (s.over || !p.open) return; p.poke = .15; if (!p.on) { p.on = true; p.e = .75; p.fall = 0; C.sfx('tick'); return; } if (p.e < EDGE) { const close = p.e < .14; p.e = 1; saves++; streak++; laugh = 1; K.note(streak); s.burst(p.x, p.y, [SIZE[p.z].c[3], '#fff'], close ? 14 : 7); s.pop(close ? TX('Last second!', 'Nyaris!') : streak % 5 === 0 ? TX('Streak x', 'Streak x') + streak : TX('Ha!', 'Ha!'), p.x, p.y - 20, close || streak % 5 === 0 ? K.GOLD : '#fff'); } else { early++; s.pop(TX('Too early', 'Belum!'), p.x, p.y - 20, '#fff'); C.sfx('tick'); } }
    const score = () => clamp((could ? up / could : 0) * .6 + .45 * Math.min(1, saves / Math.max(12, SAVES())) - breaks * .015 - Math.min(.45, Math.max(0, early - 4) * .012), 0, 1), SAVES = () => 17 + 3 * s.a, finish = () => s.end(saves ? score() : 0, breaks === 0 ? TX('Standing ovation!', 'Semua berdiri!') : breaks < 4 ? TX('They loved it', 'Penonton suka') : TX('Watch your step', 'Awas beling'), { saves, breaks });
    s.tap((x, y) => { let b = null, d = 34; for (const p of ps) if (p.open) { const q = Math.abs(x - p.x); if (q < d) { d = q; b = p; } } if (b) tap(b.i); }); s.key(['1', '2', '3', '4', '5', '6', '7'], k => tap(+k - 1)); s.title(TX('Tap the plates that wobble', 'Ketuk piring yang goyang'));
    return {
      frame(dt) {
        laugh = Math.max(0, laugh - dt); for (const b of bits) { b.t += dt; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } while (bits.length && bits[0].t > .9) bits.shift(); if (s.over) return;
        if (joined < 7 && s.t > [0, 0, 0, 5, 11, 18, 26][joined]) join(); const hot = 1 + .25 * s.a + .15 * s.t / s.limit;
        for (const p of ps) { if (!p.open) continue; could += dt; p.poke = Math.max(0, (p.poke || 0) - dt); if (!p.on) { p.fall += dt; continue; } up += dt; p.e -= SIZE[p.z].slow * hot * dt; p.ang += dt * (4 + p.e * 16); if (p.e < EDGE && !p.warn) p.warn = true; if (p.e > EDGE) p.warn = false; if (p.e <= 0) { p.on = false; p.fall = 0; breaks++; streak = 0; s.bump(4); C.sfx('bad'); s.pop(TX('Crash!', 'Prang!'), p.x, 150, K.RED); for (let i = 0; i < 12; i++) bits.push({ x: p.x + rnd(-10, 10), y: 180, vx: rnd(-90, 90), vy: rnd(-190, -60), t: 0, c: SIZE[p.z].c[1 + i % 4], w: 3 + i % 4 }); } }
      },
      paint(g) {
        g.drawImage(stage(), 0, 0); s.draw(s.me, laugh > .3 ? 'cheer' : 'present', ps.some(p => p.on && p.e < .16) ? 'shocked' : 'happy', 46, 204);
        for (const p of ps) { if (!p.open) continue; const z = SIZE[p.z], weak = p.on && p.e < EDGE, k = weak ? (EDGE - p.e) / EDGE : 0, sway = weak ? Math.sin(s.now * (9 + 6 * k) + p.i) * (3 + 9 * k) : Math.sin(s.now * 3 + p.i) * .6, tx = p.x + sway, ty = p.y + (p.poke > 0 ? 3 : 0);
          // the stick bends towards the plate
          C.oval(g, p.x, 190, 11, 4, K.INK); C.oval(g, p.x, 188, 9, 3, '#8b90b8'); for (const [w, c] of [[6, K.INK], [3, '#e6b68c']]) { g.fillStyle = c; for (let y = ty; y < 188; y += 2) { const q = (188 - y) / (188 - ty); g.fillRect(Math.round(p.x + sway * q * q - w / 2), Math.round(y), w, 2); } }
          if (!p.on) { if (Math.sin(s.now * 7) > 0) { const y = p.y - 6; g.fillStyle = K.INK; g.fillRect(p.x - 9, y - 4, 18, 8); g.fillRect(p.x - 4, y - 9, 8, 18); g.fillStyle = K.GOLD; g.fillRect(p.x - 7, y - 2, 14, 4); g.fillRect(p.x - 2, y - 7, 4, 14); } continue; }
          // the plate, seen from the side: tilts more as it slows
          const tilt = weak ? Math.sin(s.now * (10 + 5 * k) + p.i) * (.15 + .45 * k) : 0, [d, sh, b, l] = z.c; g.save(); g.translate(Math.round(tx), Math.round(ty)); g.rotate(tilt); C.oval(g, 0, 0, z.r + 2, 8, K.INK); C.oval(g, 0, 0, z.r, 6, b); C.oval(g, 0, 1, z.r - 1, 4, sh); C.oval(g, 0, -1, z.r - 5, 3, '#fffaf0'); C.oval(g, 0, -1, z.r - 9, 2, l); for (let i = 0; i < 4; i++) { const q = p.ang + i * 1.571, c = Math.cos(q), v = Math.sin(q); g.fillStyle = v > 0 ? '#fff' : d; g.fillRect(Math.round(c * (z.r - 3)) - 1, Math.round(v * 4) - 1, 3, 2); } if (p.e > .6) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-z.r - 5, -1, 4, 1); g.fillRect(z.r + 2, 1, 4, 1); } g.restore();
          if (weak) { const y = Math.round(ty - 24 + Math.sin(s.now * 12) * 2); K.panel(g, p.x - 8, y - 9, 16, 18, k > .6 ? K.RED : '#f7b92c', '#fff1a6'); g.fillStyle = '#fff'; g.fillRect(p.x - 2, y - 5, 4, 6); g.fillRect(p.x - 2, y + 3, 4, 3); } }
        for (const b of bits) { g.fillStyle = K.INK; g.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, b.w + 2, 5); g.fillStyle = b.c; g.fillRect(Math.round(b.x), Math.round(b.y), b.w, 3); }
      },
      timeout: finish, tapPlate: tap, peek: () => ({ plates: ps.map(p => ({ on: p.on, open: p.open, e: p.e, i: p.i })), EDGE, saves, breaks })
    };
  });
})(window);
