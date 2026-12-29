// High Note (job: Open mic). Your voice is a glowing dot: hold to sing higher, let go to sink. Stay on the melody as it
// comes. The song is written fresh each time (steps, slides, held notes and gaps to breathe in). SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { rnd, any, clamp } = C, X = 176, TOP = 26, BOT = 196;
  // the karaoke screen: a dark set with rivets, a calm dusk in it; and a microphone with a woven grille
  const tv = () => ART.keep('tv', 324, 208, g => { const R = ART.r; ART.block(g, 0, 0, 324, 208, ART.NIGHT); for (const x of [2, 318]) for (const y of [2, 202]) ART.bolt(g, x, y); R(g, '#120e24', 5, 5, 314, 198); ['#1c1840', '#211c4a', '#272054', '#2e245e', '#362868'].forEach((c, i) => R(g, c, 7, 7 + i * 39, 310, 39)); g.globalAlpha = .1; for (let i = 0; i < 6; i++) R(g, '#ffffff', 8, 24 + i * 33, 308, 1); g.globalAlpha = 1; ART.speck(g, 10, 10, 300, 110, ['#5b4f94', '#453b78'], 30, 5, 1, 1); let q = ART.rng(3); for (let x = 7; x < 317; x += 13) { const h = 10 + Math.floor(q() * 5) * 4; R(g, '#251c4c', x, 201 - h, 11, h); R(g, '#443579', x, 201 - h, 11, 1); } ART.shine(g, 7, 7, 310, 194, [[250, 26], [284, 6]], '#ffffff', .045); R(g, '#5b4f94', 7, 7, 80, 1); R(g, '#5b4f94', 7, 7, 1, 40); });
  const mic = () => ART.keep('mic', 26, 124, g => { const R = ART.r; ART.block(g, 9, 26, 7, 96, ART.STEEL); ART.block(g, 3, 117, 20, 7, ART.NIGHT); ART.block(g, 7, 17, 11, 12, ART.NIGHT); R(g, K.GOLD, 9, 19, 7, 2); ART.ball(g, 12, 10, 8, ART.STEEL); for (let y = 3; y < 18; y += 3) for (let x = 6 + y % 2; x < 19; x += 3) R(g, '#454569', x, y, 1, 1); });
  K.game('highNote', {
    id: 'note', name: TX('High Note', 'Nada Tinggi'), time: 30, wide: true, cap: TX('Open mic', 'Open mic'), place: 'rooftop-evening',
    how: TX('Hold to sing higher, let go to go lower. Keep the dot on the melody and catch the stars.', 'Tahan untuk menaikkan nada, lepaskan untuk menurunkannya. Jaga titiknya tetap di melodi dan tangkap bintangnya.'),
    tips: [TX('Short taps keep the note steady.', 'Ketukan pendek menjaga nadanya stabil.'), TX('Stay in tune for three seconds and everything counts double until you slip.', 'Jika nadamu pas selama tiga detik, nilainya dobel sampai kamu meleset.'), TX('The golden note at the end gets narrower and counts double.', 'Nada emas di akhir makin sempit dan bernilai dobel.')]
  }, s => {
    const SPEED = 84 + 40 * s.a, WIDE = 18 - 4.5 * s.a, line = [], stars = []; let y = 120, v = 0, held = false, d = 0, on = 0, total = 0, streak = 0, got = 0, best = 0, trail = [], zone = 0, song = null;
    // the melody: pieces of { x0, x1, y0, y1 }; a gap is silence
    { let x = 190, p = 120; const len = SPEED * Math.min(20, s.limit - 7); while (x < len) { const kind = any(['hold', 'slide', 'step', 'slide', 'hold', 'wave']), l = rnd(55, 100), q = clamp(p + any([-1, 1]) * rnd(26, 58 + 22 * s.a), TOP + WIDE + 14, BOT - WIDE - 14); if (kind === 'hold') { line.push({ x0: x, x1: x + l, y0: p, y1: p }); x += l; } else if (kind === 'step') { x += 34 + Math.abs(q - p) * .5; p = q; line.push({ x0: x, x1: x + l, y0: p, y1: p }); x += l; } else { const L = Math.max(l, Math.abs(q - p) * (1.5 + .4 * (1 - s.a))); line.push({ x0: x, x1: x + L, y0: p, y1: q }); x += L; p = q; } if (line.length % 2 === 0) { const e = line[line.length - 1]; stars.push({ x: e.x1 - 6, y: e.y1 }); } if (Math.random() < .25) x += 40; } x += 30; const fy = clamp(p - 40, TOP + 40, 110); line.push({ x0: x, x1: x + SPEED * 3, y0: fy, y1: fy, big: true }); x += SPEED * 3; stars.push({ x: x - 8, y: fy }); line.end = x; }
    const wide = (p, x) => p.big ? WIDE * (1.25 - .7 * (x - p.x0) / (p.x1 - p.x0)) : WIDE;
    const at = x => { const p = line.find(p => x >= p.x0 && x <= p.x1); return p ? { p, y: p.y0 + (p.y1 - p.y0) * ((1 - Math.cos((x - p.x0) / (p.x1 - p.x0) * Math.PI)) / 2) } : null; };
    song = s.voice('triangle'); const hz = q => 220 * 2 ** ((BOT - q) / (BOT - TOP) * 1.6);
    const btn = s.button(TX('Hold to sing higher', 'Tahan untuk menaikkan nada'), null, 'pri big hold'); s.hold(btn, x => { held = x; });
    const finish = () => { const k = total ? on / total : 0, score = .85 * Math.min(1, k / .85) + .15 * got / stars.length; s.end(score, score >= .85 ? TX('Standing ovation!', 'Semua berdiri tepuk tangan!') : score >= .5 ? TX('A nice round of applause', 'Tepuk tangan yang hangat') : TX('One person clapped', 'Hanya satu yang tepuk tangan'), { inTune: k }); };
    let tune = false, big = false; s.title(TX('Stay on the melody', 'Ikuti melodinya')); s.lcd('0%');
    return {
      frame(dt) {
        if (s.over) return; d += SPEED * dt; v += ((held ? -300 : 270) - v * 1.8) * dt; y = clamp(y + v * dt, TOP, BOT); if (y === TOP || y === BOT) v = 0;
        const m = at(d); if (m) { total += dt; const off = Math.abs(y - m.y); tune = off < wide(m.p, d); const w = (zone ? 2 : 1) * (m.p.big ? 2 : 1); if (m.p.big && !big) { big = true; s.title(TX('The big finish: hold it!', 'Nada penutup: tahan!')); s.say(TX('Hold it!', 'Tahan!'), 'great', .8); } total += dt * (w - 1) * (tune ? 1 : 0); if (tune) { on += dt * w; streak += dt; if (!zone && streak > 3) { zone = 1; s.say(TX('In the zone! x2', 'Merdu! x2'), 'great', .9); C.sfx('win'); } best = Math.max(best, streak); } else { if (zone && off > WIDE * 1.4) { zone = 0; s.pop(TX('Slipped', 'Meleset'), X, y - 16, '#fff'); } streak = Math.max(0, streak - dt * 6); } song.set(hz(tune ? m.y : y + Math.sin(s.now * 34) * 5), tune ? .9 : .5); } else { tune = false; song.set(hz(y), .12); }
        for (const t of stars) if (!t.done && d > t.x - 4) { t.done = true; if (Math.abs(y - t.y) < 24) { got++; t.got = true; K.note(got + 2); s.burst(X, t.y, [K.GOLD, '#fff'], 10); s.pop('+1', X + 10, y - 14); } }
        trail.push(y); if (trail.length > 40) trail.shift(); if (total > .5) s.lcd(Math.round(on / total * 100) + '%'); if (d > line.end + 10) finish();
      },
      paint(g) {
        s.bg(.1); g.drawImage(tv(), 112, 4);
        const sing = tune && !s.over; s.draw(s.me, s.over ? (total && on / total > .45 ? 'cheer' : 'shrug') : y < 90 ? 'stretch' : tune ? 'vlog' : 'hold', sing ? 'hyped' : total ? 'neutral' : 'calm', 62, 206); g.drawImage(mic(), 76, 84);
        g.save(); g.beginPath(); g.rect(118, 10, 312, 196); g.clip();
        for (const [w, c] of [[WIDE * 2, 'rgba(255,154,191,.25)'], [7, '#ff9abf'], [2, '#ffeff5']]) for (const p of line) { const a = Math.max(p.x0, d - X + 118), b = Math.min(p.x1, d - X + 430); for (let x = Math.ceil(a); x < b; x += 2) { const q = at(x); if (q) { const h = w > 10 ? wide(p, x) * 2 : w; g.fillStyle = p.big && w > 2 ? w > 10 ? 'rgba(255,225,77,.28)' : K.GOLD : c; g.fillRect(Math.round(x - d + X), Math.round(q.y - h / 2), 2, Math.round(h)); } } }
        for (const t of stars) if (!t.got) { const x = t.x - d + X; if (x > 110 && x < 440) K.shape(g, 1, x, t.y, K.GOLD, 2); }
        if (zone) { g.fillStyle = 'rgba(255,225,77,.10)'; g.fillRect(118, 10, 312, 196); }
        // the front row: phones light up as you hold the tune
        for (let i = 0; i < 12; i++) { const x = 126 + i * 26, up = tune && streak > i * .35 ? 4 + Math.round(Math.sin(s.now * 6 + i) * 2) : 0; g.fillStyle = '#120e24'; C.oval(g, x, 208 - up * .4, 9, 9, '#120e24'); if (up) { g.fillStyle = '#120e24'; g.fillRect(x + 7, 194 - up, 3, 14); g.fillStyle = zone ? K.GOLD : '#c0deff'; g.fillRect(x + 6, 188 - up, 5, 7); } }
        trail.forEach((q, i) => { g.fillStyle = `rgba(255,225,77,${i / 60})`; g.fillRect(X - (trail.length - i) * 2, Math.round(q) - 2, 2, 4); });
        C.oval(g, X, Math.round(y), 9, 9, K.INK); C.oval(g, X, Math.round(y), 7, 7, tune ? K.GOLD : '#fff'); C.oval(g, X - 2, Math.round(y) - 2, 2, 2, '#fff'); g.restore();
      },
      timeout: finish, peek: () => ({ y, v, target: (at(d + SPEED * .12) || line.filter(p => p.x0 > d).map(p => ({ y: p.y0 }))[0] || { y: 120 }).y, k: total ? on / total : 0, d }), set: v => { held = v; }
    };
  });
})(window);
