// On the Grill (job: Street food stall). Several things cook at once, each at its own speed. Tap an empty spot to put
// the next one on, tap when golden to turn it, tap when golden again to serve. Pale is raw, black is a review.
// The last moment of golden is crispy: the ring sparkles, and it pays half as much again. Wait for it, or play safe with
// more on the grill? You cook until the time is up. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, clamp } = C;
  const FOOD = { corn: { t: 2.6, raw: '#ffe58a', done: '#f0a020' }, skewer: { t: 3.4, raw: '#ffb0a8', done: '#b3522f' }, burger: { t: 4.3, raw: '#e58a80', done: '#7d4526' }, squid: { t: 2, raw: '#ffe3ea', done: '#e8904a' } };
  const mix = (a, b, k) => { const p = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k))})`; };
  // the stove: a steel tray of coals, then the bars that lie over the glow
  const stove = () => ART.keep('stove', 288, 116, g => { const R = ART.r, q = ART.rng(6); ART.block(g, 0, 0, 288, 116, ART.STEEL); R(g, '#a4aac9', 3, 4, 282, 2); for (const x of [3, 281]) for (const y of [14, 58, 104]) ART.bolt(g, x, y); R(g, K.INK, 6, 9, 276, 101); R(g, '#1c1016', 8, 11, 272, 97); for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) { const X = 11 + x * 21 + (y % 2) * 9 + q() * 3, Y = 15 + y * 18 + q() * 3, w = Math.min(17, 278 - X); R(g, '#2c161b', X, Y, w, 12); R(g, '#3d1c1e', X + 1, Y, w - 3, 9); R(g, '#6b2c22', X + 2, Y, w - 6, 1); if (q() < .22) { R(g, '#b8481f', X + 3, Y + 3, 7, 3); R(g, '#ef7f2d', X + 4, Y + 3, 4, 1); } } });
  const bars = () => ART.keep('bars', 272, 96, g => { const R = ART.r; for (let x = 5; x < 270; x += 11) { R(g, '#120a12', x + 3, 0, 2, 96); R(g, '#747a9d', x, 0, 4, 96); R(g, '#c8cfe6', x, 0, 1, 96); R(g, '#454569', x + 3, 0, 1, 96); } for (const y of [2, 90]) { R(g, '#120a12', 0, y + 4, 272, 1); R(g, '#747a9d', 0, y, 272, 4); R(g, '#c8cfe6', 0, y, 272, 1); } });
  K.game('onTheGrill', {
    id: 'grill', name: TX('On the Grill', 'Bakar-Bakar'), time: 36, cap: TX('Street food stall', 'Lapak jajanan'), place: 'night-market-evening',
    how: TX('Tap an empty spot to start cooking. When the ring turns gold, tap to flip. When it’s gold again, tap to serve. Wait for the sparkle to get it crispy, but don’t let it burn.', 'Ketuk tempat kosong untuk mulai memasak. Saat cincinnya emas, ketuk untuk membalik. Saat emas lagi, ketuk untuk menyajikan. Ingin renyah? Tunggu hingga berkilau, tapi jangan sampai gosong.'),
    tips: [TX('Each food cooks at its own speed.', 'Setiap makanan punya waktu matang sendiri.'), TX('Crispy pays 50% more. Burnt food costs points, so tap it off the grill.', 'Makanan renyah dibayar 50% lebih mahal. Yang gosong mengurangi poin, jadi ketuk untuk membuangnya.')]
  }, s => {
    const COLS = 3, ROWS = 2, GOAL = 17, PACE = 1 + .35 * s.a, spots = Array(COLS * ROWS).fill(null), bag = []; let served = 0, points = 0, burnt = 0, mood = 0, streak = 0; const plates = [];
    const pos = i => ({ x: 52 + i % COLS * 92, y: 135 + Math.floor(i / COLS) * 46 }), draw = () => { if (!bag.length) bag.push(...C.shuffle(['corn', 'skewer', 'burger', 'squid', any(['corn', 'skewer', 'burger'])])); return bag.pop(); };
    // k: how cooked the side is. .8 to 1.2 is golden, 1.65 is burnt
    const GOLD0 = .8, GOLD1 = 1.22 - .08 * s.a, CRISP = GOLD1 - .13 + .02 * s.a, BURN = 1.7 - .1 * s.a;
    function tap(i) {
      const f = spots[i]; if (s.over) return; if (!f) { spots[i] = { id: draw(), k: 0, side: 0, q: 0, flip: 0 }; C.sfx('tick'); return; } const p = pos(i);
      if (f.k >= BURN) { spots[i] = null; C.sfx('tick'); return; } if (f.k < .35) return;
      const q = f.k < GOLD0 ? clamp(f.k / GOLD0 - .3, .1, .6) : f.k <= GOLD1 ? f.k >= CRISP ? 1.5 : 1 : .5; f.q += q / 2;
      if (!f.side) { f.side = 1; f.k = 0; f.flip = .2; if (q >= 1) K.note(q > 1 ? 6 : 3); else C.sfx('tick'); if (q > 1) s.burst(p.x, p.y, [K.GOLD, '#fff'], 10, 90); s.pop(q > 1 ? TX('Crispy!', 'Renyah!') : q === 1 ? TX('Golden', 'Pas') : f.k > 1 ? TX('Dark', 'Kematangan') : q < .5 ? TX('Pale', 'Mentah') : 'OK', p.x, p.y + 6, q >= 1 ? K.GOLD : '#fff'); }
      else { served++; points += f.q; streak = f.q > .95 ? streak + 1 : 0; mood = 1; spots[i] = null; plates.push({ f: { ...f, flip: 0 }, x: p.x, y: p.y, t: 0 }); if (f.q > .95) { K.note(5 + streak); s.burst(p.x, p.y, [K.GOLD, '#fff1a6', '#ff9a3c'], f.q > 1.2 ? 18 : 10, 120); } C.sfx(f.q > .7 ? 'good' : 'clue'); s.pop(f.q > 1.2 ? TX('Crispy! x1.5', 'Renyah! x1.5') : f.q > .95 ? streak > 1 ? 'x' + streak + '!' : TX('Perfect', 'Sempurna') : f.q > .6 ? TX('Tasty', 'Enak') : TX('Chewy', 'Alot'), p.x, p.y + 6, f.q > .95 ? K.GOLD : '#fff'); s.lcd(`${Math.round(points * 10)}`); }
    }
    const finish = () => s.end(points / GOAL - .04 * burnt, points / GOAL >= .85 ? TX('Sold out!', 'Ludes!') : TX(`${served} plates served`, `${served} piring disajikan`), { served, burnt });
    s.tap((x, y) => { if (y < 112) return; let best = 0, d = 1e9; spots.forEach((_, i) => { const p = pos(i), q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; best = i; } }); if (d < 48) tap(best); });
    s.key(['1', '2', '3', '4', '5', '6'], k => tap(+k - 1)); s.lcd('0'); s.title(TX('Serve at gold, or wait for crispy', 'Angkat saat emas, atau tunggu hingga renyah')); s.under.append(s.el('span', { className: 'cap', text: TX('Tap a spot: put on, flip, serve', 'Ketuk: taruh, balik, sajikan') }));
    const food = (g, f, x, y) => {
      const F = FOOD[f.id], k = f.k, col = k > 1.2 ? mix(F.done, '#2b1c22', clamp((k - 1.2) / .5, 0, 1)) : mix(f.side ? F.raw : F.raw, F.done, clamp(k, 0, 1)), o = (rx, ry, dx = 0, dy = 0) => { C.oval(g, x + dx, y + dy, rx + 2, ry + 2, K.INK); C.oval(g, x + dx, y + dy, rx, ry, col); }, lift = f.flip > 0 ? Math.sin(f.flip / .2 * Math.PI) * 9 : 0; y = Math.round(y - lift);
      if (f.id === 'corn') { K.panel(g, x - 25, y - 2, 50, 5, '#d59257'); o(17, 7); for (let j = -5; j < 6; j += 3) for (let i = -14 + (j & 1); i < 14; i += 4) { g.fillStyle = 'rgba(80,30,0,.32)'; g.fillRect(x + i + 2, y + j, 1, 3); g.fillRect(x + i, y + j + 2, 3, 1); g.fillStyle = 'rgba(255,255,255,.38)'; if (j < 1) g.fillRect(x + i, y + j, 2, 1); } K.panel(g, x + 15, y - 4, 8, 9, '#a1d765', '#d3f2a0'); }
      if (f.id === 'skewer') { K.panel(g, x - 27, y - 2, 54, 5, '#f0bc7f'); for (const i of [-14, 0, 14]) { K.panel(g, x + i - 7, y - 8, 14, 16, col, 'rgba(255,255,255,.35)'); g.fillStyle = 'rgba(60,20,10,.35)'; g.fillRect(x + i - 4, y - 3, 7, 2); g.fillRect(x + i - 4, y + 2, 7, 2); } for (const i of [-7, 7]) { g.fillStyle = '#245c2c'; g.fillRect(x + i - 2, y - 6, 4, 12); g.fillStyle = '#6fb54a'; g.fillRect(x + i - 1, y - 5, 2, 10); } }
      if (f.id === 'burger') { o(17, 10); g.fillStyle = 'rgba(40,10,10,.4)'; for (const i of [-8, 0, 8]) g.fillRect(x + i - 1, y - 7, 3, 14); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 11, y - 7, 6, 1); g.fillRect(x - 14, y - 4, 2, 2); if (f.side) { C.oval(g, x, y - 5, 17, 8, K.INK); C.oval(g, x, y - 6, 16, 7, '#e0a04a'); C.oval(g, x - 2, y - 8, 12, 4, '#f4c57a'); g.fillStyle = '#fff4d0'; for (const [a, b] of [[-8, -9], [-1, -11], [6, -8], [1, -6]]) g.fillRect(x + a, y + b, 2, 1); g.fillStyle = '#6fb54a'; g.fillRect(x - 15, y + 2, 30, 2); } }
      if (f.id === 'squid') { for (const i of [-10, -5, 0, 5]) K.panel(g, x + 6 + (i & 1), y + i, 18, 5, col); o(11, 9, -6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x - 12, y - 6, 7, 2); g.fillStyle = 'rgba(120,30,40,.28)'; for (const i of [-12, -7, -2]) g.fillRect(x + i, y - 2, 2, 6); }
    };
    return {
      frame(dt) { mood = Math.max(0, mood - dt); for (const p of plates) p.t += dt; while (plates.length && plates[0].t > .45) plates.shift(); if (s.over) return; for (let i = 0; i < spots.length; i++) { const f = spots[i]; if (!f) continue; if (f.flip > 0) f.flip -= dt; const was = f.k; f.k += dt * PACE / FOOD[f.id].t; if (was < GOLD0 && f.k >= GOLD0) C.sfx('tick'); if (was < BURN && f.k >= BURN) { burnt++; streak = 0; C.sfx('bad'); s.pop(TX('Burnt', 'Gosong'), pos(i).x, pos(i).y + 6, K.RED); } } },
      paint(g) {
        s.bg(); s.draw(s.me, mood > 0 ? 'cheer' : 'hips', mood > 0 ? 'hyped' : 'happy', 144, 196);
        g.drawImage(stove(), 0, 100); const glow = .5 + .15 * Math.sin(s.now * 4); g.fillStyle = `rgba(255,96,40,${glow * .45})`; g.fillRect(8, 112, 272, 96); g.drawImage(bars(), 8, 112);
        spots.forEach((f, i) => {
          const { x, y } = pos(i); if (!f) { C.oval(g, x, y, 25, 15, 'rgba(18,10,18,.55)'); g.fillStyle = K.INK; g.fillRect(x - 7, y - 3, 15, 7); g.fillRect(x - 3, y - 7, 7, 15); g.fillStyle = '#fff'; g.fillRect(x - 5, y - 1, 11, 3); g.fillRect(x - 1, y - 5, 3, 11); return; }
          const c = f.k >= BURN ? '#000' : f.k > GOLD1 ? K.RED : f.k >= GOLD0 ? K.GOLD : '#d3d8eb'; const crisp = f.k >= CRISP && f.k <= GOLD1; if (crisp) { g.fillStyle = `rgba(255,241,166,${.35 + .25 * Math.sin(s.now * 26)})`; g.beginPath(); g.ellipse(x, y, 38, 23, 0, 0, 7); g.fill(); } g.lineWidth = 7; g.strokeStyle = K.INK; g.beginPath(); g.ellipse(x, y, 34, 19, 0, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = crisp ? '#fff' : c; g.beginPath(); g.ellipse(x, y, 34, 19, 0, -1.57, -1.57 + 6.29 * Math.min(1, f.k / GOLD0)); g.stroke(); food(g, f, x, y);
          for (let d = 0; d < 2; d++) { g.fillStyle = K.INK; g.fillRect(x - 8 + d * 9, y + 13, 7, 7); g.fillStyle = d < f.side ? K.GOLD : '#63668c'; g.fillRect(x - 7 + d * 9, y + 14, 5, 5); } if (crisp) for (let q = 0; q < 5; q++) { const a = s.now * 5 + q * 1.257; g.fillStyle = K.GOLD; g.fillRect(Math.round(x + Math.cos(a) * 36) - 1, Math.round(y + Math.sin(a) * 20) - 1, 3, 3); } MG.props.steam(g, x + 6, y - 9, s.now + i);
        });
        // what you served flies to the counter
        for (const p of plates) { const k = p.t / .45, x = p.x + (250 - p.x) * k, y = p.y + (84 - p.y) * k - Math.sin(k * Math.PI) * 40; C.oval(g, x, y + 8, 26, 6, K.INK); C.oval(g, x, y + 7, 24, 5, '#f4f6fc'); food(g, p.f, Math.round(x), Math.round(y)); }
      },
      timeout: finish, tap, peek: () => ({ spots: spots.map(f => f && { ...f }), GOLD0, GOLD1, CRISP, BURN, served, points, burnt })
    };
  });
})(window);
