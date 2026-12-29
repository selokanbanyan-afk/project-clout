// Final Boss (content: Boss fight, Gaming from Influencer). Steer a little ship through the boss's shots; it fires by
// itself. Being level with the boss hurts it most, and is the most dangerous place to be. Shots that just miss charge a
// super shot. SAFE TO EDIT: PHASE holds the boss's patterns.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { clamp, rnd } = C, HP = 100, PHASE = ['fan', 'aim', 'wall', 'spiral'];
  const space = () => ART.keep('space', 440, 216, g => { const R = ART.r; R(g, '#14102e', 0, 0, 440, 216); for (const [x, y, r, c] of [[90, 60, 70, '#1c1642'], [300, 150, 90, '#1f1846'], [190, 190, 60, '#1b1540'], [400, 30, 60, '#251a4e']]) C.oval(g, x, y, r * 1.6, r * .6, c); ART.ball(g, 60, 178, 20, ['#2a1d4d', '#43326f', '#57438a', '#7a63b0', '#9b86cf']); for (let i = -30; i < 31; i++) R(g, '#7a63b0', 60 + i, 178 + i * .25, 1, 2); });
  const ship = () => ART.keep('ship', 38, 28, g => { const R = ART.r; for (const y of [3, 19]) { ART.block(g, 4, y, 20, 7, ['#1b3777', '#2b5cb0', '#4686de', '#7bb3f5', '#fff']); R(g, K.GOLD, 23, y + 2, 5, 3); } ART.block(g, 2, 8, 30, 12, ART.STONE); R(g, K.INK, 32, 10, 4, 8); R(g, '#f25d5a', 31, 11, 4, 6); ART.block(g, 14, 9, 12, 9, ['#13605a', '#1f8574', '#5bcaa9', '#8fe3c8', '#fff']); R(g, '#a31b38', 3, 12, 6, 4); });
  const boss = hurt => ART.keep('boss' + hurt, 104, 104, g => {
    const c = hurt ? ['#a31b38', '#f25d5a', '#ff9d92', '#ffd3c9', '#ffffff'] : ['#2a1350', '#5b2f9a', '#8d5ad2', '#b48ae0', '#ead6ff'], R = ART.r;
    for (const q of [-1, 1]) for (let i = 0; i < 20; i++) { const w = Math.round(8 - i * .35), x = 52 + q * (20 + i * .8), y = 26 - i; R(g, K.INK, x - w / 2 - 2, y, w + 4, 2); } for (const q of [-1, 1]) for (let i = 0; i < 18; i++) { const w = Math.round(7 - i * .35), x = 52 + q * (20 + i * .8), y = 26 - i; R(g, i % 5 < 3 ? '#f7b92c' : '#d98a1c', x - w / 2, y, w, 1); }
    for (const [x, y] of [[14, 60], [20, 84], [42, 95], [64, 95], [86, 84], [92, 60]]) { C.oval(g, x, y, 11, 9, K.INK); C.oval(g, x, y, 9, 7, c[1]); C.oval(g, x - 1, y - 2, 6, 4, c[2]); }
    ART.ball(g, 52, 56, 34, c); for (const [x, y] of [[70, 40], [76, 52], [30, 76], [72, 72]]) { C.oval(g, x, y, 4, 3, c[1]); }
    R(g, K.INK, 27, 70, 44, 14); R(g, '#6d102c', 29, 72, 40, 10); for (let i = 0; i < 5; i++) { R(g, '#fffaf0', 30 + i * 8, 72, 5, 4); R(g, '#fffaf0', 34 + i * 7, 79, 4, 3); }
  });
  K.game('finalBoss', {
    id: 'boss', name: TX('Final Boss', 'Bos Terakhir'), time: 42, wide: true, cap: TX('Boss fight', 'Lawan bos'),
    how: TX('Drag anywhere to steer your ship. It fires by itself. Dodge the pink shots, and stay level with the boss to hurt it.', 'Geser di mana saja untuk mengarahkan pesawat. Tembakannya otomatis. Hindari peluru pink, dan sejajarkan pesawat dengan bos untuk melukainya.'),
    tips: [TX('Only the glowing dot in the middle of your ship can be hit.', 'Hanya titik menyala di tengah pesawatmu yang bisa terkena.'), TX('Let shots barely miss you. That charges a super shot.', 'Biarkan peluru nyaris mengenaimu untuk mengisi tembakan super.'), TX('A red line means a beam is coming. Move!', 'Garis merah berarti laser akan datang. Minggir!'), TX('Keyboard: arrow keys.', 'Keyboard: tombol panah.')]
  }, s => {
    const me = { x: 70, y: 108 }, b = { x: 356, y: 108, t: 0 }, shots = [], fire = [], beams = [], stars = Array.from({ length: 40 }, () => ({ x: rnd(0, 440), y: rnd(0, 216), v: rnd(14, 60) })), held = {}; let hp = HP, hearts = 3, safe = 0, gun = 0, atk = 1.2, phase = 0, burst = 0, turn = 0, charge = 0, grazes = 0, hurt = 0, tilt = 0, supers = 0, p0 = null, wave = 0, dead = 0;
    s.drag((x, y) => { p0 = [x, y, me.x, me.y]; }, (x, y) => { if (p0) { me.x = clamp(p0[2] + (x - p0[0]) * 1.15, 16, 250); me.y = clamp(p0[3] + (y - p0[1]) * 1.15, 26, 202); } }, () => { p0 = null; }); s.key(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], k => { held[k] = 1; }, k => { held[k] = 0; });
    const put = (a, v, x = b.x - 26, y = b.y) => shots.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }), speed = () => (84 + 32 * s.a + 24 * (1 - hp / HP)) * (s.rush ? 1.08 : 1);
    function attack() {
      const kind = PHASE[phase % PHASE.length], v = speed(); C.sfx('tick');
      if (kind === 'fan') { for (let i = -3; i <= 3; i++) put(Math.PI + i * .2 + (burst % 2) * .1, v); atk = .8; if (++burst > 3) next(); }
      else if (kind === 'aim') { const a = Math.atan2(me.y - b.y, me.x - b.x + 26); for (const i of [-.07, .07]) put(a + i, v * 1.3); atk = .34; if (++burst > 7) next(); }
      else if (kind === 'wall') { const gap = clamp(me.y + rnd(-60, 60), 50, 176), half = 32 - 5 * s.a; for (let y = 24; y < 212; y += 15) if (Math.abs(y - gap) > half) shots.push({ x: 408, y, vx: -v * .95, vy: 0 }); atk = 1.25; if (++burst > 2) next(); }
      else { for (const q of [0, 2.09, 4.19]) put(turn + q, v * .85); turn += .37; atk = .15; if (++burst > 22) next(); }
    }
    const next = () => { phase++; burst = 0; atk = 1.1; if (phase > 1) beams.push({ y: me.y, t: 0 }); };
    function hit() { if (safe > 0 || s.over) return; hearts--; safe = 1.5; s.bump(6); C.sfx('bad'); s.burst(me.x, me.y, ['#ff9abf', '#fff', K.GOLD], 18, 150); s.pop(TX('Ouch', 'Aduh'), me.x, me.y - 20, K.RED); shots.length = 0; if (hearts <= 0) end(); }
    const end = () => { const d = 1 - Math.max(0, hp) / HP; s.end(hp <= 0 ? .8 + hearts / 3 * .2 : d * .75, hp <= 0 ? TX('Boss defeated!', 'Bos kalah!') : d > .7 ? TX('So close!', 'Hampir!') : TX('Game over', 'Game over'), { hearts, damage: Math.round(d * 100), grazes }); };
    s.title(TX('Beat the boss', 'Kalahkan bosnya')); s.lcd('♥♥♥');
    return {
      frame(dt) {
        for (const q of stars) { q.x -= q.v * dt; if (q.x < 0) { q.x = 440; q.y = rnd(0, 216); } } hurt = Math.max(0, hurt - dt); if (s.over) { if (hp <= 0) { dead += dt; if (Math.random() < .3) s.burst(b.x + rnd(-36, 36), b.y + rnd(-36, 36), [K.GOLD, '#ff9d92', '#fff'], 8, 120); } return; }
        safe -= dt; const oy = me.y; me.x = clamp(me.x + ((held.ArrowRight || 0) - (held.ArrowLeft || 0)) * 150 * dt, 16, 250); me.y = clamp(me.y + ((held.ArrowDown || 0) - (held.ArrowUp || 0)) * 150 * dt, 26, 202); tilt += (clamp((me.y - oy) * .06, -.3, .3) - tilt) * .2;
        b.t += dt; b.y = 112 + Math.sin(b.t * .9) * 46; if ((atk -= dt) <= 0) attack();
        if ((gun -= dt) <= 0) { gun = .13; fire.push({ x: me.x + 18, y: me.y, p: .62 }); } if (charge >= 1) { charge = 0; supers++; fire.push({ x: me.x + 20, y: me.y, p: 9, big: true }); C.sfx('good'); s.pop(TX('Super!', 'Super!'), me.x + 20, me.y - 22, '#7bd3ff'); }
        for (const f of fire) { f.x += (f.big ? 300 : 380) * dt; if (f.big) f.y += clamp(b.y - f.y, -120 * dt, 120 * dt); if (Math.hypot(f.x - b.x, f.y - b.y) < 36) { f.off = true; hp -= f.p; hurt = .06; if (f.big) { s.bump(5); s.burst(f.x, f.y, ['#7bd3ff', '#fff', K.GOLD], 20, 160); s.pop('-9', b.x, b.y - 40, '#7bd3ff'); } if (hp <= 0) { shots.length = 0; beams.length = 0; s.bump(8); end(); return; } } else if (f.x > 446) f.off = true; }
        for (const q of shots) { q.x += q.vx * dt; q.y += q.vy * dt; const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < 5.5) { hit(); break; } if (d < 19 && !q.near && safe <= 0) { q.near = true; grazes++; charge = Math.min(1, charge + .085); K.note(grazes % 10, .06); } if (q.x < -8 || q.x > 450 || q.y < 8 || q.y > 224) q.off = true; }
        for (const w of beams) { w.t += dt; if (w.t > 1 && w.t < 1.35 && Math.abs(me.y - w.y) < 14) hit(); if (w.t > 1 && !w.on) { w.on = true; s.bump(4); C.sfx('bad'); } }
        for (const l of [fire, shots]) for (let i = l.length - 1; i >= 0; i--) if (l[i].off) l.splice(i, 1); while (beams.length && beams[0].t > 1.45) beams.shift(); s.lcd('♥'.repeat(Math.max(0, hearts)) || '0');
      },
      paint(g) {
        g.drawImage(space(), 0, 0); for (const q of stars) { g.fillStyle = q.v > 44 ? '#cfd6ff' : q.v > 28 ? '#8f8bd0' : '#4c4688'; g.fillRect(Math.round(q.x), Math.round(q.y), q.v > 44 ? 3 : 2, 1); }
        for (const w of beams) if (w.t < 1) { if (w.t % .2 < .12) { g.fillStyle = '#ff5a4a'; for (let x = 0; x < 330; x += 12) g.fillRect(x, Math.round(w.y), 7, 2); } } else { const h = Math.round(24 * clamp((1.45 - w.t) * 5, 0, 1)); g.fillStyle = '#a31b38'; g.fillRect(0, w.y - h / 2, 336, h); g.fillStyle = '#ff9d92'; g.fillRect(0, w.y - h / 4, 336, h / 2); g.fillStyle = '#fff'; g.fillRect(0, w.y - 2, 336, 4); }
        for (const f of fire) if (f.big) { ART.ball(g, f.x, f.y, 9, ['#1b3777', '#2b5cb0', '#7bd3ff', '#d5f2ff', '#fff']); } else { g.fillStyle = '#8fe3c8'; g.fillRect(Math.round(f.x) - 6, Math.round(f.y) - 1, 12, 3); g.fillStyle = '#fff'; g.fillRect(Math.round(f.x), Math.round(f.y), 6, 1); }
        if (dead < 1) { const x = Math.round(b.x - 52 + (hurt > 0 || s.over && hp <= 0 ? Math.sin(s.now * 80) * 2 : 0)), y = Math.round(b.y - 56); g.drawImage(boss(hurt > 0 ? 1 : 0), x, y); const a = Math.atan2(me.y - b.y, me.x - b.x); for (const e of [38, 62]) { C.oval(g, x + e, y + 50, 11, 11, K.INK); C.oval(g, x + e, y + 50, 9, 9, '#fffaf0'); C.oval(g, x + e + Math.cos(a) * 4, y + 50 + Math.sin(a) * 4, 4, 5, hp < 35 ? '#d33344' : K.INK); ART.r(g, K.INK, x + e - 11, y + 38, 22, hp < 35 ? 7 : 4); } }
        for (const q of shots) { const x = Math.round(q.x), y = Math.round(q.y); C.oval(g, x, y, 6, 6, '#7a1f52'); C.oval(g, x, y, 5, 5, '#ff5a9c'); C.oval(g, x, y, 2, 2, '#fff'); }
        if (hearts > 0 && !(safe > 0 && s.now % .2 < .08)) { g.save(); g.translate(Math.round(me.x), Math.round(me.y)); g.rotate(tilt); g.fillStyle = Math.sin(s.now * 40) > 0 ? K.GOLD : '#ff9d92'; g.fillRect(-26, -3, 8, 6); g.drawImage(ship(), -19, -14); g.restore(); C.oval(g, me.x, me.y, 4, 4, '#fff'); C.oval(g, me.x, me.y, 2, 2, '#ff5a9c'); }
        s.bar(120, 8, 200, 7, hp / HP, hp < 35 ? K.RED : '#b48ae0'); K.panel(g, me.x - 17, me.y + 17, 34, 6, '#2a2550'); g.fillStyle = '#7bd3ff'; g.fillRect(Math.round(me.x) - 15, Math.round(me.y) + 19, Math.round(30 * charge), 2);
      },
      timeout: end, move: (x, y) => { me.x = clamp(x, 16, 250); me.y = clamp(y, 26, 202); }, peek: () => ({ me: { ...me }, boss: { ...b }, shots: shots.map(q => ({ ...q })), beams: beams.map(q => ({ ...q })), hp, hearts, grazes })
    };
  });
})(window);
