// Outrun (special: Hide from the haters). Run for the exit with a hater on your heels. Tap to jump, hold to jump further.
// Low things need a hop, puddles a long jump, and birds mean stay down. Every stumble lets them close in. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, P = MG.props, { rnd, any, clamp } = C, X = 150, FEET = 202;
  // the pavement slab (it repeats every 120), a ribbed litter bin, and the taxi that gets you out
  const slab = () => ART.keep('slab', 120, 30, g => { const R = ART.r; R(g, '#8b8aa8', 0, 0, 120, 30); R(g, '#d6d5e6', 0, 0, 120, 2); R(g, '#a9a8c2', 0, 2, 120, 3); R(g, '#6a698a', 0, 5, 120, 1); for (const x of [0, 40, 80]) { R(g, '#747394', x, 6, 1, 24); R(g, '#9d9cb8', x + 1, 6, 1, 24); } R(g, '#747394', 0, 18, 120, 1); R(g, '#9d9cb8', 0, 19, 120, 1); ART.speck(g, 2, 7, 114, 22, ['#7f7e9d', '#9796b2'], 26, 7, 3, 1); });
  const bin = () => ART.keep('bin', 28, 36, g => { const R = ART.r; ART.block(g, 3, 6, 22, 30, ['#1a4526', '#2c6a33', '#42893b', '#6fb54a', '#a1d765']); for (const x of [7, 11, 15, 19]) { R(g, '#245c2c', x, 13, 2, 17); R(g, '#6fb54a', x + 2, 13, 1, 17); } R(g, '#245c2c', 5, 30, 18, 2); ART.block(g, 0, 1, 28, 8, ['#245c2c', '#42893b', '#6fb54a', '#a1d765', '#d3f2a0']); R(g, '#1a4526', 8, 4, 12, 2); });
  const taxi = () => ART.keep('taxi', 122, 98, g => { const R = ART.r, Y = ['#a85a10', '#d98a1c', '#f7c43c', '#ffe27a', '#fff6c0']; ART.block(g, 46, 0, 26, 8, ['#a4aac9', '#d3d8eb', '#fffaf0', '#ffffff', '#ffffff']); ART.block(g, 0, 6, 120, 74, Y); for (const x of [9, 60]) { ART.block(g, x, 12, 46, 28, ['#2b5cb0', '#5b9be8', '#a6d1f8', '#c4e3fb', '#ffffff']); ART.shine(g, x + 2, 14, 41, 23, [[22, 8], [35, 3]], '#ffffff', .5); } R(g, '#a85a10', 57, 10, 1, 60); R(g, '#a85a10', 62, 46, 8, 2); R(g, '#a85a10', 14, 46, 8, 2); for (let i = 0; i < 28; i++) R(g, i % 2 ? K.INK : '#fffaf0', 3 + i * 4, 62, 4, 4), R(g, i % 2 ? '#fffaf0' : K.INK, 3 + i * 4, 66, 4, 4); R(g, '#ff5a4a', 2, 50, 4, 8); R(g, '#fffbe0', 113, 50, 4, 8); ART.block(g, 0, 74, 120, 7, ART.STEEL); for (const x of [26, 94]) { C.oval(g, x, 82, 14, 14, K.INK); C.oval(g, x, 82, 11, 11, '#2e2c4d'); C.oval(g, x, 82, 7, 7, '#a4aac9'); C.oval(g, x - 1, 81, 4, 4, '#e6eaf6'); R(g, '#454569', x - 1, 81, 2, 2); } g.font = '700 14px Silkscreen, monospace'; g.fillStyle = K.INK; g.fillText('TAXI', 38, 59); });
  K.game('outrun', {
    id: 'outrun', name: 'Outrun', time: 30, wide: true, cap: 'Hide from the haters', place: 'city-park-afternoon',
    how: 'Tap to jump, hold to jump further. Clear the bins and puddles, stay low under the birds, and reach your ride before they catch you.',
    tips: ['Each stumble lets them close in; clean running pulls you away.', 'Catch the hearts for extra points.']
  }, s => {
    const BASE = 168 + 50 * s.a, LEN = BASE * 22, things = [], hearts = []; let d = 0, y = 0, vy = 0, held = false, gap = 92, hurt = 0, hits = 0, got = 0, boost = 0, said = 0;
    { let x = 380, last = ''; while (x < LEN - 220) { const k = any(['bin', 'bin', 'puddle', 'bird', 'cone', 'pair'].filter(q => q !== last)); last = k; things.push({ k: k === 'pair' ? 'cone' : k, x, w: k === 'puddle' ? 62 : k === 'bird' ? 26 : 20 }); if (k === 'pair') things.push({ k: 'cone', x: x + 26, w: 20 }); if (Math.random() < .55) hearts.push({ x: x + (k === 'bird' ? 0 : 12), y: k === 'bird' ? 28 : 116 }); x += rnd(200, 300) - 40 * s.a + (k === 'puddle' ? 30 : 0); } }
    const jump = () => { if (y <= 0 && !s.over) { vy = 330; y = .1; C.sfx('tick'); } }, set = v => { if (v && !held) jump(); held = v; }, btn = s.button('Jump', null, 'pri big hold'); s.hold(btn, set); s.key('ArrowUp', () => set(true), () => set(false));
    const end = won => { const score = won ? .7 + .3 * clamp((gap - 40) / 80, 0, 1) * .7 + .09 * got / Math.max(1, hearts.length) - .06 * hits : .45 * d / LEN; s.end(score, won ? 'Lost them!' : 'Caught on camera', { hits, hearts: got }); };
    s.title('Reach your ride'); s.lcd('0%'); const foe = s.cast[2].look;
    return {
      frame(dt) {
        if (s.over) return; hurt -= dt; const sp = BASE * (1 + .18 * d / LEN) * (hurt > 0 ? .55 : 1); d += sp * dt; gap = clamp(gap + (hurt > 0 ? -44 : 4.5) * dt, 0, 125);
        if (y > 0 || vy > 0) { vy -= (held && vy > 0 ? 640 : 1250) * dt; y += vy * dt; if (y <= 0) { y = 0; vy = 0; } }
        for (const o of things) { if (o.done) continue; const x = o.x - d; if (x < -o.w - 24) { o.done = true; continue; } if (hurt > 0 || Math.abs(x + (o.k === 'puddle' ? o.w / 2 - 10 : 0)) > (o.k === 'puddle' ? o.w / 2 - 6 : 19)) continue; const hit = o.k === 'bird' ? y > 14 : o.k === 'puddle' ? y < 3 : y < 23; if (hit) { o.done = o.hit = true; hurt = .85; hits++; gap -= 8; C.sfx('bad'); s.pop(o.k === 'puddle' ? 'Splash' : 'Oof', X + 50, 90, K.RED); } }
        for (const h of hearts) if (!h.done && Math.abs(h.x - d) < 24 && Math.abs(h.y - 80 - y) < 62 && !(h.y > 100 && y < 12)) { h.done = true; got++; C.sfx('clue'); s.pop('+1', X + 44, 90); }
        s.lcd(Math.min(99, Math.floor(d / LEN * 100)) + '%'); if (gap <= 0) end(false); else if (d >= LEN) end(true); else if (gap < 34 && s.now - said > 3) { said = s.now; s.say('They’re right behind you!', 'poor', .8); }
      },
      paint(g) {
        // the place repeats, mirrored each time, so the edges always meet
        const off = d * .55; for (let i = Math.floor(off / 440); i * 440 - off < 440; i++) { const x = Math.round(i * 440 - off); if (i % 2) { g.save(); g.translate(x + 440, 0); g.scale(-1, 1); g.drawImage(s.scene, 0, 0); g.restore(); } else g.drawImage(s.scene, x, 0); }
        for (let x = -Math.round(d % 120); x < 440; x += 120) g.drawImage(slab(), x, 186);
        const at = o => Math.round(X + o.x - d);
        for (const o of things) { const x = at(o); if (x < -80 || x > 500) continue; if (o.k === 'puddle') { g.fillStyle = '#2b5cb0'; g.beginPath(); g.ellipse(x + o.w / 2 - 10, 204, o.w / 2, 6, 0, 0, 7); g.fill(); g.fillStyle = '#7bb3f5'; g.beginPath(); g.ellipse(x + o.w / 2 - 12, 203, o.w / 2 - 5, 4, 0, 0, 7); g.fill(); } if (o.k === 'bin') { C.shadow(g, x, FEET + 2, 14); g.drawImage(bin(), x - 14, 169); } if (o.k === 'cone') { C.shadow(g, x, FEET + 2, 13); K.panel(g, x - 12, 199, 24, 5, '#c65616'); for (let i = 0; i < 24; i++) { const w = 3 + i * .55; g.fillStyle = K.INK; g.fillRect(Math.round(x - w - 1), 176 + i, Math.round(w * 2 + 2), 1); g.fillStyle = i > 8 && i < 15 ? '#fff' : '#ef7f2d'; g.fillRect(Math.round(x - w), 176 + i, Math.round(w * 2), 1); g.fillStyle = i > 8 && i < 15 ? '#c8cfe6' : '#c65616'; g.fillRect(Math.round(x + w * .35), 176 + i, Math.round(w * .65), 1); g.fillStyle = i > 8 && i < 15 ? '#fff' : '#ffb870'; g.fillRect(Math.round(x - w * .7), 176 + i, 1, 1); } } }
        for (const h of hearts) if (!h.done) { const x = at(h); if (x > -10 && x < 450) { K.shape(g, 0, x, FEET - h.y + Math.sin(s.now * 5 + h.x) * 3, K.INK, 3); K.shape(g, 0, x, FEET - h.y + Math.sin(s.now * 5 + h.x) * 3, '#ff5a8a', 2); } }
        const door = X + LEN - d + 40; if (door < 500) { g.drawImage(taxi(), Math.round(door), 118); }
        const leg = Math.floor(s.now * 13) % 10; C.shadow(g, X - gap - 10, FEET, 22); g.drawImage(s.walker(foe, 1, (leg + 4) % 10, 'angry'), Math.round(X - gap - 10) - 64, FEET - 187); C.shadow(g, X, FEET, 22 - y * .1); g.globalAlpha = hurt > 0 && Math.floor(s.now * 14) % 2 ? .5 : 1; g.drawImage(s.walker(s.me, 1, y > 0 ? 2 : leg, hurt > 0 ? 'shocked' : 'calm'), X - 64, Math.round(FEET - 187 - y)); g.globalAlpha = 1;
        for (const o of things) if (o.k === 'bird') { const x = at(o); if (x < -40 || x > 480) continue; const f = Math.floor(s.now * 7) % 2, by = 9; g.fillStyle = K.INK; C.oval(g, x, by + 8, 12, 6, K.INK); C.oval(g, x, by + 8, 10, 4, '#a4aac9'); C.oval(g, x - 11, by + 5, 5, 5, K.INK); C.oval(g, x - 11, by + 5, 4, 4, '#d3d8eb'); g.fillStyle = '#f7b92c'; g.fillRect(x - 19, by + 5, 5, 3); g.fillStyle = '#63668c'; g.fillRect(x - 4, f ? by - 4 : by + 10, 11, 8); }
        s.bar(150, 208, 140, 4, d / LEN, K.GREEN);
      },
      timeout: () => end(d > LEN * .97), set, jump, peek: () => ({ d, y, gap, hits, things: things.filter(o => !o.done).map(o => ({ k: o.k, x: o.x - d, w: o.w })) })
    };
  });
})(window);
