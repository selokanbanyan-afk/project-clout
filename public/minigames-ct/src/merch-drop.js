// Merch Drop (weekly: Merch drop). Parcels slide down the chutes to four vans. Tap a switch to send the next one the other
// way. Several are on their way at once, so set the switches for the parcel that gets there first. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { shuffle, clamp } = C, TOP = [144, 12], A = [144, 58], B = [78, 112], CC = [210, 112], BIN = [39, 109, 179, 249], BY = 164;
  // a taped parcel with its mark, and the back of a van: doors, a window, lights, a step
  const parcel = v => ART.keep('parcel' + v, 24, 22, g => { const c = K.SET[v], R = ART.r; ART.block(g, 0, 0, 24, 22, [c.d, c.d, c.c, c.l, '#fff']); R(g, c.l, 3, 5, 18, 1); K.shape(g, v, 12.5, 12, c.d, 2); K.shape(g, v, 12.5, 11, '#fff', 2); });
  const van = v => ART.keep('van' + v, 66, 52, g => { const c = K.SET[v], R = ART.r, q = [c.d, c.d, c.c, c.l, '#fff']; for (const x of [8, 48]) { R(g, K.INK, x, 40, 11, 12); R(g, '#454569', x + 2, 47, 7, 3); } ART.block(g, 2, 1, 62, 43, q); R(g, c.d, 8, 6, 50, 32); R(g, c.c, 9, 7, 23, 30); R(g, c.c, 34, 7, 23, 30); R(g, c.l, 9, 7, 23, 1); R(g, c.l, 34, 7, 23, 1); R(g, c.l, 9, 7, 1, 30); R(g, c.l, 34, 7, 1, 30); C.oval(g, 33, 21, 15, 14, c.d); K.shape(g, v, 33.5, 21, '#fff', 3); for (const x of [4, 57]) { R(g, K.INK, x, 27, 5, 9); R(g, '#ff5a4a', x + 1, 28, 3, 4); R(g, '#ffd3c9', x + 1, 28, 1, 2); R(g, '#ffd858', x + 1, 33, 3, 2); } ART.block(g, 0, 39, 66, 7, ART.STEEL); K.panel(g, 25, 38, 17, 8, '#fffaf0'); R(g, '#454569', 29, 41, 9, 2); });
  K.game('merchDrop', {
    id: 'merch', name: 'Merch Drop', time: 40, cap: 'Merch drop', place: 'stores-day',
    how: 'Tap a switch to turn it. Send every parcel to the van with its colour and shape.',
    tips: ['Set the top switch first, then the one below while the parcel slides.', 'Three switches, so three keys: 1, 2 and 3.']
  }, s => {
    const N = 16 + Math.round(4 * s.a), sw = [0, 0, 0], list = [], vans = shuffle([0, 1, 2, 3]), bag = []; let made = 0, done = 0, ok = 0, streak = 0, next = .3, glow = [0, 0, 0, 0], turn = [1, 1, 1];
    const SPOT = [A, B, CC], flip = i => { if (s.over) return; sw[i] ^= 1; turn[i] = 0; C.sfx('tick'); }; s.tap((x, y) => { let b = -1, d = 40; SPOT.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; b = i; } }); if (b >= 0) flip(b); }); s.key(['1', '2', '3'], k => flip([1, 0, 2][+k - 1]));
    for (const [t, i] of [['Left switch', 1], ['Top switch', 0], ['Right switch', 2]]) s.button(t, () => flip(i), 'ct-switch');
    const color = () => { if (!bag.length) bag.push(...shuffle([0, 1, 2, 3, 0, 1, 2, 3])); return bag.pop(); };
    const finish = () => s.end((ok - .25 * (done - ok)) / N, ok === N ? 'Every single one!' : `${ok} of ${N} on the right van`, { sent: ok, of: N }); s.lcd(`0/${N}`); s.title('Send each parcel to its van');
    const path = p => p.leg === 0 ? [TOP, A] : p.leg === 1 ? [A, p.side ? CC : B] : [p.side ? CC : B, [BIN[p.side * 2 + p.end], BY]];
    return {
      frame(dt) {
        for (let i = 0; i < 4; i++) { glow[i] -= dt; if (i < 3) turn[i] = Math.min(1, turn[i] + dt * 9); } if (s.over) return; const v = (56 + 22 * s.a) * (1 + .35 * done / N);
        if (made < N && (next -= dt) <= 0) { list.push({ c: color(), leg: 0, k: 0, x: 144, y: 0 }); made++; next = (1.75 - .45 * s.a) * (1 - .3 * made / N); }
        for (const p of list) { const [a, b] = path(p); p.k += v * dt / Math.hypot(b[0] - a[0], b[1] - a[1]); if (p.k >= 1) { p.k = 0; p.leg++; if (p.leg === 1) p.side = sw[0]; else if (p.leg === 2) p.end = sw[1 + p.side]; else { p.done = true; done++; const i = p.side * 2 + p.end, good = vans[i] === p.c; glow[i] = .4; if (good) { ok++; streak++; C.sfx('clue'); if (streak % 5 === 0) s.pop('Streak x' + streak, BIN[i], BY - 8); } else { streak = 0; C.sfx('bad'); s.pop('Wrong van', BIN[i], BY - 8, K.RED); } glow['ok' + i] = good; s.lcd(`${ok}/${N}`); continue; } } const [c, d] = path(p); p.x = c[0] + (d[0] - c[0]) * p.k; p.y = c[1] + (d[1] - c[1]) * p.k; }
        for (let i = list.length - 1; i >= 0; i--) if (list[i].done) list.splice(i, 1); if (done >= N) finish();
      },
      paint(g) {
        s.bg(.5); const line = (a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }, legs = [[[144, -10], A], [A, B], [A, CC], [B, [BIN[0], BY + 10]], [B, [BIN[1], BY + 10]], [CC, [BIN[2], BY + 10]], [CC, [BIN[3], BY + 10]]];
        for (const [w, c] of [[26, K.INK], [22, '#9197ba'], [15, '#63668c']]) for (const [a, b] of legs) line(a, b, w, c);
        for (const [a, b] of legs) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; for (let q = (s.now * 26) % 9 + 14; q < L - 12; q += 9) { const cx = a[0] + ux * q, cy = a[1] + uy * q; g.lineCap = 'butt'; for (const [o, c] of [[0, '#454569'], [1.6, '#8287ab']]) { g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - uy * 7 - ux * o, cy + ux * 7 - uy * o); g.lineTo(cx + uy * 7 - ux * o, cy - ux * 7 - uy * o); g.stroke(); } } }
        // the way that is open now, lit up
        const lit = (i, a) => { const t = i === 0 ? (sw[0] ? CC : B) : [BIN[(i - 1) * 2 + sw[i]], BY + 6]; line(a, [a[0] + (t[0] - a[0]) * .62, a[1] + (t[1] - a[1]) * .62], 5, K.GOLD); }; SPOT.forEach((p, i) => lit(i, p));
        for (const p of list) { const c = K.SET[p.c], x = Math.round(p.x), y = Math.round(p.y); g.fillStyle = 'rgba(20,14,44,.4)'; g.fillRect(x - 10, y + 10, 24, 4); g.drawImage(parcel(p.c), x - 12, y - 11); }
        SPOT.forEach((p, i) => { C.oval(g, p[0], p[1], 15, 15, K.INK); C.oval(g, p[0], p[1], 13, 13, '#a4aac9'); C.oval(g, p[0] - 1, p[1] - 1, 12, 12, '#fffaf0'); const t = i === 0 ? (sw[0] ? CC : B) : [BIN[(i - 1) * 2 + sw[i]], BY], o = i === 0 ? (sw[0] ? B : CC) : [BIN[(i - 1) * 2 + 1 - sw[i]], BY], an = Math.atan2(t[1] - p[1], t[0] - p[0]), ao = Math.atan2(o[1] - p[1], o[0] - p[0]); g.save(); g.translate(p[0], p[1]); g.rotate(ao + (an - ao) * turn[i]); g.fillStyle = '#cf1762'; g.fillRect(-8, -3, 12, 6); g.beginPath(); g.moveTo(3, -8); g.lineTo(11, 0); g.lineTo(3, 8); g.fill(); g.restore(); });
        BIN.forEach((x, i) => { const c = K.SET[vans[i]]; if (glow[i] > 0) { g.fillStyle = glow['ok' + i] ? 'rgba(255,225,77,.6)' : 'rgba(255,90,74,.6)'; g.fillRect(x - 34, BY - 2, 68, 50); } g.drawImage(van(vans[i]), x - 33, BY); });
      },
      timeout: finish, flip, peek: () => ({ sw: [...sw], list: list.map(p => ({ ...p })), vans, ok, done, N })
    };
  });
})(window);
