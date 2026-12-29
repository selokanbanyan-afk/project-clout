// Bead by Bead (content: Couture reveal, Fashion from Influencer). Draw a line through three or more touching beads of one
// colour to sew them on the gown. The gown wants three colours; the fourth is only in the way. Six or more in a line drop a
// pearl, which goes with everything. SAFE TO EDIT: NEED is how many of each colour the gown takes.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, clamp } = C, COLS = 6, ROWS = 5, S = 37, X0 = 10, Y0 = 16, NEED = 18;
  const PEARL = ['#6f6a95', '#b9b4d6', '#e9e6f7', '#ffffff', '#ffffff'], ramp = k => k === 4 ? PEARL : [K.SET[k].d, K.SET[k].d, K.SET[k].c, K.SET[k].l, '#ffffff'];
  const bead = k => ART.keep('bead' + k, 36, 36, g => { ART.ball(g, 18, 18, 14, ramp(k)); if (k < 4) { K.shape(g, k, 20, 20, K.SET[k].d, 2); K.shape(g, k, 19, 19, '#fff', 2); } else { g.fillStyle = '#ffd3e4'; g.fillRect(20, 23, 6, 2); g.fillStyle = '#c0deff'; g.fillRect(10, 21, 4, 3); } });
  const room = () => ART.keep('atelier', 440, 216, g => { const R = ART.r; R(g, '#3a2a63', 0, 0, 440, 216); for (let x = 0; x < 440; x += 22) { R(g, '#43326f', x, 0, 11, 176); } R(g, '#2a1d4d', 0, 176, 440, 40); R(g, '#57438a', 0, 174, 440, 3); g.fillStyle = 'rgba(255,236,190,.13)'; g.beginPath(); g.moveTo(318, 0); g.lineTo(362, 0); g.lineTo(424, 206); g.lineTo(256, 206); g.fill(); C.oval(g, 340, 203, 66, 8, '#1c1338'); K.panel(g, 4, 8, COLS * S + 16, ROWS * S + 16, '#5b2338', '#a14a62'); R(g, '#7a3550', 9, 13, COLS * S + 6, ROWS * S + 6); for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) if ((c + r) % 2) R(g, '#6c2c45', X0 + c * S, Y0 + r * S, S, S); });
  // the gown, sequin by sequin: three bands of 4x4 squares, each filled from the bottom
  const half = y => y < 46 ? 13 : y < 78 ? 20 - (y - 46) * .22 : y < 112 ? 13 + (y - 78) * .62 : 34 + (y - 112) * .46, BAND = [[46, 82], [82, 126], [126, 196]];
  const cells = BAND.map(([a, b]) => { const o = []; for (let y = b - 4; y >= a; y -= 4) for (let x = -Math.round(half(y) / 4) * 4; x < Math.round(half(y) / 4) * 4; x += 4) o.push([340 + x, y]); return o; });
  K.game('beadByBead', {
    id: 'bead', name: TX('Bead by Bead', 'Manik demi Manik'), time: 42, wide: true, cap: TX('Couture reveal', 'Pamer couture'),
    how: TX('Draw a line through three or more touching beads of the same color to sew them on. Finish all three parts of the gown.', 'Tarik garis melalui tiga manik atau lebih yang bersebelahan dan sewarna untuk menjahitnya. Selesaikan ketiga bagian gaun.'),
    tips: [TX('Diagonals count too.', 'Arah miring juga boleh.'), TX('Link six or more and you get a pearl. A pearl matches every color.', 'Sambungkan enam atau lebih untuk mendapat mutiara. Mutiara cocok dengan semua warna.'), TX('Check the numbers by the gown. One color is never needed.', 'Lihat angka di dekat gaun. Ada satu warna yang tidak pernah dibutuhkan.'), TX('Keyboard: arrows move, hold Space to draw the line.', 'Keyboard: panah untuk bergerak, tahan Spasi untuk menarik garis.')]
  }, s => {
    const wants = C.shuffle([0, 1, 2, 3]).slice(0, 3), left = [NEED, NEED, NEED], grid = [], fly = []; let link = [], on = false, cur = [3, 3], keyed = false, sewn = 0, long = 0, pearls = 0;
    const fresh = () => ({ k: C.rnd(0, 1) < .78 ? any(wants) : any([0, 1, 2, 3]), y: -40 }); for (let c = 0; c < COLS; c++) { grid[c] = []; for (let r = 0; r < ROWS; r++) grid[c][r] = { ...fresh(), y: -20 - (ROWS - r) * 12 }; }
    const at = (x, y) => { const c = Math.floor((x - X0) / S), r = Math.floor((y - Y0) / S); if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return null; const dx = x - X0 - c * S - S / 2, dy = y - Y0 - r * S - S / 2; return Math.hypot(dx, dy) < 17.5 ? [c, r] : null; };
    const colour = () => { const o = link.map(([c, r]) => grid[c][r].k).find(k => k < 4); return o ?? 4; };
    function add(p) { if (!p || s.over) return; const i = link.findIndex(q => q[0] === p[0] && q[1] === p[1]); if (i >= 0) { if (i === link.length - 2) { link.pop(); C.sfx('tick'); } return; } const l = link[link.length - 1], k = grid[p[0]][p[1]].k; if (l && (Math.abs(l[0] - p[0]) > 1 || Math.abs(l[1] - p[1]) > 1)) return; if (link.length && k < 4 && colour() < 4 && k !== colour()) return; link.push(p); K.note(link.length - 1, .1); }
    function sew() {
      const n = link.length, k = colour(); on = false; if (n < 3) { link = []; return; }
      let band = wants.indexOf(k); if (k === 4) band = left.findIndex(v => v > 0); const use = band >= 0 ? Math.min(n, left[band]) : 0;
      link.forEach(([c, r], i) => { fly.push({ x: X0 + c * S + S / 2, y: Y0 + r * S + S / 2, k: grid[c][r].k, t: -i * .03, band: i < use ? band : -1 }); grid[c][r] = null; });
      if (use) { left[band] -= use; sewn += use; s.pop(n >= 6 ? TX(`Long line! ${n}`, `Panjang! ${n}`) : '+' + use, X0 + link[n - 1][0] * S + 16, Y0 + link[n - 1][1] * S, n >= 6 ? K.GOLD : '#fff'); C.sfx(left[band] ? 'clue' : 'good'); if (!left[band]) { s.say(TX('Sewn!', 'Terjahit!'), 'great', .8); s.burst(340, (BAND[band][0] + BAND[band][1]) / 2, [K.SET[wants[band]].l, '#fff', K.GOLD], 20, 130); } } else C.sfx('tick');
      const end = link[n - 1]; link = []; for (let c = 0; c < COLS; c++) { const keep = grid[c].map((b, r) => b && { b, r }).filter(Boolean), gap = ROWS - keep.length; for (let r = ROWS - 1; r >= 0; r--) { const q = keep[r - gap]; if (q) { q.b.y -= (r - q.r) * S; grid[c][r] = q.b; } else grid[c][r] = { ...fresh(), y: -(gap - r) * S - r * S - 6 }; } }
      if (n >= 6) { long++; pearls++; grid[end[0]][0].k = 4; } if (!moves()) mix(); s.lcd(`${sewn}/${NEED * 3}`); if (sewn >= NEED * 3) finish();
    }
    // is there a line of three anywhere? if not, the beads are mixed again
    const near = (c, r) => { const o = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if ((i || j) && grid[c + i]?.[r + j]) o.push([c + i, r + j]); return o; }, fits = (a, b) => a === b || a === 4 || b === 4;
    const moves = () => { for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const k = grid[c][r].k; if (near(c, r).filter(([a, b]) => fits(grid[a][b].k, k)).length >= 2) return true; } return false; };
    const mix = () => { do for (const col of grid) for (const b of col) b.k = any([...wants, ...wants, 0, 1, 2, 3]); while (!moves()); };
    const finish = () => s.end(sewn / (NEED * 3), sewn >= NEED * 3 ? TX('A masterpiece!', 'Mahakarya!') : sewn > NEED * 2 ? TX('Almost couture', 'Hampir couture') : TX('Still in pieces', 'Belum jadi'), { sewn, long });
    s.drag((x, y) => { keyed = false; on = true; link = []; add(at(x, y)); }, (x, y) => { if (on) add(at(x, y)); }, (x, y, off) => { if (off) { link = []; on = false; } else if (on) sew(); });
    s.key(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], k => { keyed = true; cur = [clamp(cur[0] + (k === 'ArrowRight') - (k === 'ArrowLeft'), 0, COLS - 1), clamp(cur[1] + (k === 'ArrowDown') - (k === 'ArrowUp'), 0, ROWS - 1)]; if (on) add([...cur]); }); s.key(' ', () => { keyed = true; on = true; link = []; add([...cur]); }, () => { if (on) sew(); });
    if (!moves()) mix(); s.title(TX('Link beads of one color', 'Sambungkan manik sewarna')); s.lcd(`0/${NEED * 3}`);
    return {
      frame(dt) { for (const col of grid) for (const b of col) if (b.y < 0) b.y = Math.min(0, b.y + dt * 420); for (const f of fly) f.t += dt * 2.4; while (fly.length && fly[0].t > 1) fly.shift(); },
      paint(g) {
        g.drawImage(room(), 0, 0); const k0 = colour();
        g.save(); g.beginPath(); g.rect(6, 10, COLS * S + 12, ROWS * S + 12); g.clip();
        for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const b = grid[c][r], hot = link.some(q => q[0] === c && q[1] === r), x = X0 + c * S, y = Math.round(Y0 + r * S + b.y); if (on && link.length && !hot && !fits(b.k, k0)) g.globalAlpha = .35; g.drawImage(bead(b.k), x, y - (hot ? 2 : 0)); g.globalAlpha = 1; }
        if (link.length > 1) for (const [w, col] of [[8, K.INK], [4, '#fffaf0']]) for (let i = 1; i < link.length; i++) { const [a, b] = [link[i - 1], link[i]].map(q => [X0 + q[0] * S + 18, Y0 + q[1] * S + 16]); g.fillStyle = col; for (let t = 0; t <= 1; t += .04) g.fillRect(Math.round(a[0] + (b[0] - a[0]) * t - w / 2), Math.round(a[1] + (b[1] - a[1]) * t - w / 2), w, w); }
        g.restore(); if (keyed) { g.strokeStyle = K.GOLD; g.lineWidth = 2; g.strokeRect(X0 + cur[0] * S, Y0 + cur[1] * S, S - 1, S - 1); }
        // the mannequin, then the gown
        const R = ART.r; ART.block(g, 336, 190, 8, 14, ART.STEEL); ART.block(g, 330, 26, 20, 20, ART.PALE); C.oval(g, 340, 22, 9, 6, K.INK); C.oval(g, 340, 22, 7, 4, '#f2cda6'); for (let y = 44; y < 198; y += 2) { const h = Math.round(half(Math.min(y, 194)) / 4) * 4 + 2; R(g, K.INK, 340 - h, y, h * 2, 2); }
        cells.forEach((list, i) => { const n = Math.round(list.length * (NEED - left[i]) / NEED), q = K.SET[wants[i]]; list.forEach(([x, y], j) => { const done = j < n, tw = done && Math.sin(s.now * 3 + x * 7 + y * 13) > .93; R(g, done ? (tw ? '#fff' : (x + y) % 8 ? q.c : q.l) : (x + y) % 8 ? '#d9d2ea' : '#cbc2e0', x, y, 4, 4); if (done) R(g, q.d, x + 3, y + 3, 1, 1); }); });
        for (const i of [0, 1]) R(g, K.GOLD, 340 - Math.round(half(BAND[i][1]) / 4) * 4, BAND[i][1] - 1, Math.round(half(BAND[i][1]) / 4) * 8, 2);
        BAND.forEach(([a, b], i) => { const y = Math.round([54, 96, 146][i]), q = K.SET[wants[i]]; K.panel(g, 240, y, 44, 22, left[i] ? '#fffaf0' : '#8fe3c8', '#ffffff'); K.shape(g, wants[i], 254, y + 11, q.c, 1); g.font = '700 12px Silkscreen, monospace'; g.fillStyle = K.INK; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (left[i]) g.fillText(String(left[i]), 263, y + 16); else { g.fillRect(265, y + 11, 3, 3); g.fillRect(268, y + 13, 3, 3); g.fillRect(271, y + 9, 3, 4); g.fillRect(274, y + 6, 3, 4); } });
        for (const f of fly) { const t = clamp(f.t, 0, 1), e = t * t, ty = f.band >= 0 ? (BAND[f.band][0] + BAND[f.band][1]) / 2 : f.y + 40, tx = f.band >= 0 ? 340 : f.x; if (f.band < 0) g.globalAlpha = 1 - t; g.drawImage(bead(f.k), Math.round(f.x + (tx - f.x) * e - 18), Math.round(f.y + (ty - f.y) * e - Math.sin(t * 3.14) * 24 - 18)); g.globalAlpha = 1; }
      },
      timeout: finish, play: list => { link = []; on = true; list.forEach(add); sew(); }, peek: () => ({ grid: grid.map(c => c.map(b => b.k)), wants, left: [...left], sewn, busy: grid.some(c => c.some(b => b.y < 0)), COLS, ROWS })
    };
  });
})(window);
