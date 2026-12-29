// Towel Toss (job: Gym front desk). Laundry sorting: pull back and let go to throw the top towel into the basket of its own colour.
// Colour is never alone: every colour has a shape, on the towel and on its basket. Later the baskets roll and swap places.
// A gold towel counts double and fits any basket. A towel only goes in from above, so nothing in front is ever in the way. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { rnd, clamp } = C, X0 = 88, Y0 = 112, G = 420, FEET = 204;
  // dark to light, and the shape (kit.js K.shape) of each colour; the last is the gold towel
  const KIND = [{ c: ['#1b3777', '#2b5cb0', '#4686de', '#7bb3f5', '#c0deff'], i: 2 }, { c: ['#7a1f52', '#cc4179', '#f2659c', '#ff9abf', '#ffd3e4'], i: 0 }, { c: ['#13605a', '#1f8a5c', '#3fce8c', '#8ceab8', '#d3f7e3'], i: 3 }];
  const GOLDEN = { c: ['#a85a10', '#d98a1c', '#f7b92c', '#ffd858', '#fff1a6'], i: 1 };
  const kind = k => KIND[k] || GOLDEN;
  // where each basket stands, and how high its opening is
  const SPOT = [{ x: 194, top: 158 }, { x: 292, top: 132 }, { x: 388, top: 150 }], HALF = 25;
  // the front desk: a pale stone top over ribbed blue panels, with a brass plate
  const desk = () => ART.keep('desk', 108, 68, g => { const R = ART.r; ART.block(g, -4, 8, 104, 62, ['#12275c', '#1b3777', '#2b5cb0', '#4686de', '#7bb3f5']); for (let x = 6; x < 96; x += 9) { R(g, '#1b3777', x, 17, 1, 48); R(g, '#3a70c8', x + 1, 17, 1, 48); } R(g, '#12275c', 0, 13, 97, 4); ART.block(g, -4, 1, 110, 12, ART.STONE); ART.speck(g, 2, 4, 98, 5, ['#8b90b8', '#ffffff'], 26, 3); ART.block(g, 30, 26, 38, 20, ['#a85a10', '#d98a1c', '#f7b92c', '#ffd858', '#fff1a6']); K.shape(g, 0, 49.5, 36, '#a85a10', 1); for (const x of [36, 57]) R(g, '#a85a10', x, 35, 6, 1); R(g, '#1b3777', 0, 60, 97, 6); });
  // a laundry cart: the front only (the opening behind it is painted first, so towels drop in between)
  const cart = (k, h) => ART.keep(`cart${k}-${h}`, 60, h + 12, g => {
    const R = ART.r, [d, s, b, l, hi] = KIND[k].c; ART.block(g, 4, 5, 52, h - 5, [d, s, b, l, hi]);
    for (let x = 12; x < 52; x += 8) { R(g, s, x, 14, 1, h - 20); R(g, l, x + 1, 14, 1, h - 20); } // the cloth's folds
    R(g, d, 7, h - 6, 46, 3); ART.block(g, 1, 0, 58, 9, ART.STONE); // steel rim
    const y = Math.round(h / 2) + 3; ART.block(g, 18, y - 11, 24, 22, ['#b9c0dc', '#dbe0f0', '#fffaf0', '#ffffff', '#ffffff']); K.shape(g, KIND[k].i, 30, y, s, 2);
    for (const x of [8, 44]) { R(g, K.INK, x, h - 1, 9, 11); R(g, '#8b90b8', x + 2, h + 2, 5, 5); R(g, '#dbe0f0', x + 2, h + 2, 2, 2); }
  });
  // a folded towel, its middle at 0, 0
  const towel = (g, k, big = 1) => { const { c: [d, s, b, l, hi], i } = kind(k), w = 28 * big, h = 18 * big; K.panel(g, -w / 2, -h / 2, w, h, b, l); g.fillStyle = hi; g.fillRect(-w / 2 + 3, -h / 2 + 2, w - 6, 2); g.fillStyle = s; g.fillRect(-w / 2 + 2, h / 2 - 5, w - 4, 2); K.shape(g, i, 0, 0, '#fff', big > 1 ? 2 : 1); };
  K.game('towelToss', {
    id: 'towel', name: TX('Towel Toss', 'Lempar Handuk'), time: 36, wide: true, cap: TX('Gym front desk', 'Resepsionis gym'),
    how: TX('Pull back anywhere on the picture, aim with the dots, and let go. Throw each towel into the basket of its color.', 'Tarik di mana saja pada gambar, bidik dengan bantuan titik-titik, lalu lepaskan. Lempar setiap handuk ke keranjang yang warnanya sama.'),
    tips: [TX('Pull farther to throw farther. Towels drop in from above.', 'Tarik lebih jauh untuk melempar lebih jauh. Handuk masuk dari atas.'), TX('Later the baskets roll and swap places. Check before you throw.', 'Nanti keranjang bergerak dan bertukar tempat. Periksa dulu sebelum melempar.'), TX('A gold towel counts double and fits any basket.', 'Handuk emas bernilai dobel dan cocok di keranjang mana saja.'), TX('Keyboard: arrows aim, Space throws.', 'Keyboard: panah untuk membidik, Spasi untuk melempar.')]
  }, s => {
    const GOAL = 14, towels = [], baskets = C.shuffle ? C.shuffle([0, 1, 2]).map((k, i) => ({ k, i })) : [0, 1, 2].sort(() => Math.random() - .5).map((k, i) => ({ k, i }));
    let hits = 0, points = 0, streak = 0, aim = null, power = { x: 210, y: -170 }, thrown = 0, cool = 0, focus = 0, dealt = 0, swaps = 0, swap = 0, order = null, bag = [];
    for (const b of baskets) Object.assign(b, { ...SPOT[b.i], x0: SPOT[b.i].x, ph: rnd(0, 6), move: 0, hop: 0, glow: 0, shake: 0 });
    // every three towels hold each colour once, so no colour runs dry; now and then a gold one
    const deal = () => { dealt++; if (dealt > 4 && dealt % 5 === 0) return 3; if (!bag.length) bag = [0, 1, 2].sort(() => Math.random() - .5); return bag.pop(); };
    const pile = [deal(), deal(), deal(), deal()];
    const vel = p => { const dx = clamp(p.x0 - p.x, 0, 90), dy = clamp(p.y - p.y0, -30, 90); return { x: 60 + dx * 4.2, y: -60 - dy * 3.4 }; };
    function toss(v) { if (cool > 0 || swap > 0 || s.over) return; towels.push({ x: X0, y: Y0, vx: v.x, vy: v.y, r: 0, k: pile.shift() }); pile.push(deal()); thrown++; cool = .35; C.sfx('tick'); }
    // The path the towel will take: beads the same distance apart in the towel's colour, dark rim outside, so they show on any background.
    // They run towards the end, where an arrowhead shows the way it is falling.
    const REACH = () => hits > 4 ? .72 : 1.3, GAP = 15;
    function path(g) {
      const at = t => [X0 + power.x * t, Y0 + power.y * t + G * t * t / 2], beads = []; let left = GAP * (1 + s.now * 1.6 % 1), [px, py] = at(0), end = null;
      for (let t = .005; t < REACH(); t += .005) { const [x, y] = at(t); if (y > 196 || x > 430) break; const d = Math.hypot(x - px, y - py); left -= d; if (left <= 0) { if (y > 6) beads.push([x, y]); left += GAP; } end = [x, y, Math.atan2(y - py, x - px)]; px = x; py = y; }
      if (!end) return;
      const col = kind(pile[0]).c, fill = aim ? col[3] : '#fff', near = beads.filter(b => Math.hypot(b[0] - end[0], b[1] - end[1]) > 13), bead = (c, n) => { g.fillStyle = c; for (const [x, y] of near) { const X = Math.round(x), Y = Math.round(y); g.fillRect(X - n, Y - n + 1, n * 2, n * 2 - 2); g.fillRect(X - n + 1, Y - n, n * 2 - 2, n * 2); } };
      bead(K.INK, 6); bead(fill, 4); g.fillStyle = '#fff'; for (const [x, y] of near) g.fillRect(Math.round(x) - 2, Math.round(y) - 3, 3, 2);
      g.save(); g.translate(Math.round(end[0]), Math.round(clamp(end[1], 10, 206))); g.rotate(end[2]);
      for (const [c, m] of [[K.INK, 3], [fill, 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(14 + m * 2, 0); g.lineTo(-8 - m, -9 - m * 1.4); g.lineTo(-4 - m, 0); g.lineTo(-8 - m, 9 + m * 1.4); g.closePath(); g.fill(); }
      g.restore();
    }
    s.drag((x, y) => { aim = { x0: x, y0: y, x, y }; }, (x, y) => { if (aim) { aim.x = x; aim.y = y; power = vel(aim); } }, (x, y, off) => { if (aim && !off && Math.hypot(aim.x - aim.x0, aim.y - aim.y0) > 6) toss(power); aim = null; });
    s.key(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], k => { power = { x: clamp(power.x + (k === 'ArrowRight' ? 12 : k === 'ArrowLeft' ? -12 : 0), 60, 440), y: clamp(power.y + (k === 'ArrowUp' ? -15 : k === 'ArrowDown' ? 15 : 0), -366, 30) }; }); s.key([' ', 'Enter'], () => toss(power));
    s.under.append(s.el('span', { className: 'cap', text: TX('Pull back on the picture and let go to throw', 'Tarik di gambar, lepas untuk melempar') }));
    const finish = () => s.end(points / GOAL, hits >= GOAL ? TX('All sorted!', 'Beres semua!') : TX(`${hits} of ${GOAL} sorted`, `${hits} dari ${GOAL} beres`), { hits, thrown });
    function land(w, b) {
      w.gone = true; w.in = b; const gold = w.k === 3;
      if (gold || w.k === b.k) { hits += gold ? 2 : 1; points += (gold ? 2 : 1) * (streak > 2 ? 1.05 : 1); streak++; b.glow = .5; K.note(streak); s.burst(b.x, b.top - 4, [kind(w.k).c[3], '#fff', kind(w.k).c[2]], gold ? 18 : 10, 110); s.pop(gold ? TX('Double!', 'Dobel!') : streak > 2 ? TX('Streak x', 'Streak x') + streak : TX('In!', 'Masuk!'), b.x, b.top - 26, gold ? K.GOLD : '#fff'); if (gold) C.sfx('good'); s.lcd(`${Math.min(hits, GOAL)}/${GOAL}`); if (hits >= GOAL) finish(); }
      else { streak = 0; points = Math.max(0, points - .5); b.shake = .4; s.pop(TX('Wrong color', 'Salah warna'), b.x, b.top - 26, K.RED); C.sfx('bad'); }
    }
    s.lcd(`0/${GOAL}`); s.title(TX('Match the towel to its basket', 'Cocokkan handuk dan keranjang'));
    return {
      frame(dt) {
        cool -= dt; focus = clamp(focus + (aim ? dt : -dt) * 5, 0, 1); if (s.over) return;
        // from the fifth towel the baskets roll a little; they swap colours twice, only while nothing is in the air or being aimed
        const roll = hits < 4 ? 0 : 12 + 8 * s.a;
        for (const b of baskets) { b.ph += dt * (1 + .8 * s.a); b.move += clamp(roll - b.move, -20 * dt, 20 * dt); b.x = b.x0 + Math.sin(b.ph) * b.move; b.glow -= dt; b.shake -= dt; }
        if (swap <= 0 && swaps < 2 && hits >= [6, 10][swaps] && !towels.length && !aim) { swaps++; swap = .7; const ks = baskets.map(b => b.k), d = Math.random() < .5 ? 1 : 2; order = ks.map((_, i) => ks[(i + d) % 3]); s.title(TX('The baskets swapped!', 'Keranjangnya bertukar!')); C.sfx('clue'); }
        if (swap > 0) { swap -= dt; if (order && swap < .35) { baskets.forEach((b, i) => { b.k = order[i]; }); order = null; } }
        for (const w of towels) {
          const y = w.y; w.vy += G * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.r += dt * 6;
          if (w.in) { w.x += (w.in.x - w.x) * Math.min(1, dt * 14); if (w.y > w.in.top + 26) w.out = true; continue; }
          for (const b of baskets) if (!w.in && w.vy > 0 && y <= b.top && w.y > b.top) { const d = w.x - b.x; if (Math.abs(d) < HALF) { w.vx = 0; w.vy = 60; land(w, b); } else if (Math.abs(d) < HALF + 7 && !w.rim) { w.rim = true; w.y = b.top - 1; w.vy = -110; w.vx = d > 0 ? 45 : -45; b.shake = .2; C.sfx('tick'); } }
          if (w.y > 212 || w.x > 456) { w.out = true; if (!w.in) { streak = 0; s.pop(TX('Missed', 'Meleset'), clamp(w.x, 60, 390), 150, K.RED); } }
        }
        for (let i = towels.length - 1; i >= 0; i--) if (towels[i].out) towels.splice(i, 1);
      },
      paint(g) {
        s.bg(.2 + .3 * focus); // the place steps back, more while you aim, so baskets, towels and the path stand out
        const hop = swap > 0 ? Math.round(Math.sin(swap / .7 * Math.PI) * 14) : 0, place = b => [Math.round(b.x + (b.shake > 0 ? Math.sin(s.now * 60) * 2 : 0)), b.top - hop];
        const flying = (w, a = 1) => { g.save(); g.translate(Math.round(w.x), Math.round(w.y)); g.rotate(Math.round(w.r * a * 2) / 2); towel(g, w.k); g.restore(); };
        for (const b of baskets) { const [x, y] = place(b); g.fillStyle = 'rgba(20,14,44,.35)'; g.fillRect(x - 30, FEET + 1, 60, 4); g.fillStyle = K.INK; g.fillRect(x - 28, y - 13, 56, 18); g.fillStyle = '#b9c0dc'; g.fillRect(x - 26, y - 11, 52, 2); g.fillStyle = KIND[b.k].c[0]; g.fillRect(x - 26, y - 9, 52, 12); g.fillStyle = KIND[b.k].c[1]; g.fillRect(x - 24, y - 8, 48, 3); }
        for (const w of towels) if (w.in) flying(w, 0);
        for (const b of baskets) { const [x, y] = place(b); g.drawImage(cart(b.k, FEET - b.top - 6), x - 30, y); if (b.glow > 0) { g.fillStyle = `rgba(255,255,255,${b.glow * .7})`; g.fillRect(x - 28, y + 2, 56, FEET - b.top - 8); } }
        // for the first towels an arrow hops over the right basket
        if (hits < 3 && pile[0] < 3) { const b = baskets.find(q => q.k === pile[0]), x = Math.round(b.x), y = b.top - 26 + Math.round(Math.sin(s.now * 7) * 3); for (const [c, m] of [[K.INK, 3], [KIND[b.k].c[3], 0]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - 9 - m * 1.4, y - 6 - m); g.lineTo(x + 9 + m * 1.4, y - 6 - m); g.lineTo(x, y + 8 + m * 1.4); g.closePath(); g.fill(); } }
        // the desk: the next towels in a pile, the one to throw large on top
        s.draw(s.me, aim ? 'point' : cool > 0 ? 'fist_pump' : 'hold', streak > 2 ? 'hyped' : 'happy', 34, 206);
        g.drawImage(desk(), 0, 150); for (let i = 3; i > 0; i--) { const [, st, b, l] = kind(pile[i]).c, y = 153 - (4 - i) * 9; K.panel(g, X0 - 16 + i % 2, y, 32, 10, b, l); g.fillStyle = st; g.fillRect(X0 - 12 + i % 2, y + 6, 24, 1); }
        if (aim || !towels.some(w => !w.in)) path(g);
        if (cool < .15) { g.save(); g.translate(X0, Y0 + Math.round(clamp(cool, 0, .15) * 40)); towel(g, pile[0], 1.35); g.restore(); }
        for (const w of towels) if (!w.in) flying(w);
      },
      timeout: finish, toss, peek: () => ({ baskets: baskets.map(b => ({ k: b.k, x: b.x, top: b.top })), now: pile[0], hits, points, thrown, cool, swap, flying: towels.length, X0, Y0, G })
    };
  });
})(window);
