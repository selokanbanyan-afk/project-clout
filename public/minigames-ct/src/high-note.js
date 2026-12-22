// High Note (job: Open mic). Your voice is a glowing dot: hold to sing higher, let go to sink. Stay on the melody as it
// comes. The song is written fresh each time (steps, slides, held notes and gaps to breathe in). SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { rnd, any, clamp } = C, X = 176, TOP = 26, BOT = 196;
  K.game('highNote', {
    id: 'note', name: 'High Note', time: 30, wide: true, cap: 'Open mic', place: 'rooftop-evening',
    how: 'Hold to sing higher, let go to sink. Keep the dot on the melody and catch the stars.',
    tips: ['Short taps hold a steady note.', 'Look ahead at the line, not at the dot.']
  }, s => {
    const SPEED = 84 + 40 * s.a, WIDE = 17 - 5 * s.a, line = [], stars = []; let y = 120, v = 0, held = false, d = 0, on = 0, total = 0, streak = 0, got = 0, best = 0, trail = [];
    // the melody: pieces of { x0, x1, y0, y1 }; a gap is silence
    { let x = 190, p = 120; const len = SPEED * 21; while (x < len) { const kind = any(['hold', 'slide', 'step', 'slide', 'hold', 'wave']), l = rnd(55, 100), q = clamp(p + any([-1, 1]) * rnd(26, 58 + 22 * s.a), TOP + 16, BOT - 16); if (kind === 'hold') { line.push({ x0: x, x1: x + l, y0: p, y1: p }); x += l; } else if (kind === 'step') { x += 34 + Math.abs(q - p) * .5; p = q; line.push({ x0: x, x1: x + l, y0: p, y1: p }); x += l; } else { const L = Math.max(l, Math.abs(q - p) * (1.5 + .4 * (1 - s.a))); line.push({ x0: x, x1: x + L, y0: p, y1: q }); x += L; p = q; } if (line.length % 2 === 0) { const e = line[line.length - 1]; stars.push({ x: e.x1 - 6, y: e.y1 }); } if (Math.random() < .25) x += 40; } line.end = x; }
    const at = x => { const p = line.find(p => x >= p.x0 && x <= p.x1); return p ? { p, y: p.y0 + (p.y1 - p.y0) * ((1 - Math.cos((x - p.x0) / (p.x1 - p.x0) * Math.PI)) / 2) } : null; };
    const btn = s.button('Hold to sing higher', null, 'pri big hold'); s.hold(btn, x => { held = x; });
    const finish = () => { const k = total ? on / total : 0, score = .85 * Math.min(1, k / .85) + .15 * got / stars.length; s.end(score, score >= .85 ? 'Standing ovation!' : score >= .5 ? 'A warm hand' : 'Tough crowd', { inTune: k }); };
    let tune = false; s.title('Stay on the melody'); s.lcd('0%');
    return {
      frame(dt) {
        if (s.over) return; d += SPEED * dt; v += ((held ? -300 : 270) - v * 1.8) * dt; y = clamp(y + v * dt, TOP, BOT); if (y === TOP || y === BOT) v = 0;
        const m = at(d); if (m) { total += dt; const off = Math.abs(y - m.y); tune = off < WIDE; if (tune) { on += dt; streak += dt; best = Math.max(best, streak); } else streak = 0; } else tune = false;
        for (const t of stars) if (!t.done && d > t.x - 4) { t.done = true; if (Math.abs(y - t.y) < 24) { got++; t.got = true; C.sfx('clue'); s.pop('+1', X + 10, y - 14); } }
        trail.push(y); if (trail.length > 40) trail.shift(); if (total > .5) s.lcd(Math.round(on / total * 100) + '%'); if (d > line.end + 10) finish();
      },
      paint(g) {
        s.bg(.1); g.fillStyle = 'rgba(20,14,44,.72)'; g.fillRect(116, 8, 316, 200); g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) g.fillRect(120, 28 + i * 33, 308, 1);
        const sing = tune && !s.over; s.draw(s.me, s.over ? 'cheer' : y < 90 ? 'stretch' : tune ? 'vlog' : 'hold', sing ? 'hyped' : total ? 'neutral' : 'calm', 62, 206); K.panel(g, 85, 98, 7, 108, '#747a9d', '#d3d8eb'); C.oval(g, 88, 94, 7, 8, K.INK); C.oval(g, 88, 94, 5, 6, '#a4aac9');
        g.save(); g.beginPath(); g.rect(118, 10, 312, 196); g.clip();
        for (const [w, c] of [[WIDE * 2, 'rgba(255,154,191,.25)'], [7, '#ff9abf'], [2, '#ffeff5']]) for (const p of line) { const a = Math.max(p.x0, d - X + 118), b = Math.min(p.x1, d - X + 430); for (let x = Math.ceil(a); x < b; x += 2) { const q = at(x); if (q) { g.fillStyle = c; g.fillRect(Math.round(x - d + X), Math.round(q.y - w / 2), 2, Math.round(w)); } } }
        for (const t of stars) if (!t.got) { const x = t.x - d + X; if (x > 110 && x < 440) K.shape(g, 1, x, t.y, K.GOLD, 2); }
        trail.forEach((q, i) => { g.fillStyle = `rgba(255,225,77,${i / 60})`; g.fillRect(X - (trail.length - i) * 2, Math.round(q) - 2, 2, 4); });
        C.oval(g, X, Math.round(y), 9, 9, K.INK); C.oval(g, X, Math.round(y), 7, 7, tune ? K.GOLD : '#fff'); C.oval(g, X - 2, Math.round(y) - 2, 2, 2, '#fff'); g.restore();
      },
      timeout: finish, peek: () => ({ y, v, target: (at(d + SPEED * .12) || line.filter(p => p.x0 > d).map(p => ({ y: p.y0 }))[0] || { y: 120 }).y, k: total ? on / total : 0, d }), set: v => { held = v; }
    };
  });
})(window);
