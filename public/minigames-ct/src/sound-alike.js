// Sound-Alike (special: Copyright appeal). They say it's their song. Tune your recording until its wave sits on top of the
// evidence: across is pitch, up and down is volume, and from the third track the shape matters too and
// the evidence starts to drift. You hear both tones: when they stop beating against each other, you have it. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { rnd, any, clamp } = C, X0 = 14, X1 = 274, MID = 92, SHAPES = [TX('Round', 'Bulat'), TX('Square', 'Kotak'), TX('Spiky', 'Tajam')], HOLD = .7;
  const wave = (k, p) => k === 0 ? Math.sin(p) : k === 1 ? clamp(Math.sin(p) * 4, -1, 1) * .85 : 2 / Math.PI * Math.asin(Math.sin(p));
  // the lab scope: a bolted steel face round a curved green screen, a slant of light over the glass
  const scope = () => ART.keep('scope', 288, 216, g => { const R = ART.r; ART.block(g, 0, 0, 288, 216, ['#1d1a33', '#2e2c4d', '#454569', '#63668c', '#a4aac9']); ART.speck(g, 4, 4, 280, 208, ['#4e4e74', '#3d3d60'], 160, 5, 14, 1); for (const [x, y] of [[3, 3], [281, 3], [3, 208], [281, 208]]) ART.bolt(g, x, y); R(g, '#120e24', 7, 7, 274, 170); R(g, '#747a9d', 9, 175, 270, 2); R(g, '#0b1d14', 10, 10, 268, 164); R(g, '#12301f', 13, 13, 262, 158); R(g, '#173c27', 24, 26, 240, 132); for (let x = 14; x < 276; x += 26) R(g, '#235338', x, 13, 1, 158); for (let y = 14; y < 172; y += 26) R(g, '#235338', 13, y, 262, 1); R(g, '#347a50', 13, 92, 262, 1); for (let x = 14; x < 276; x += 13) R(g, '#347a50', x, 90, 1, 5); });
  const glass = () => ART.keep('scopeglass', 264, 160, g => { ART.shine(g, 0, 0, 264, 160, [[200, 26], [234, 7]], '#d8ffe8', .09); ART.r(g, 'rgba(216,255,232,.3)', 3, 2, 60, 1); ART.r(g, 'rgba(216,255,232,.3)', 2, 3, 1, 34); });
  K.game('soundAlike', {
    id: 'wave', name: TX('Sound-Alike', 'Mirip Suaranya'), time: 38, cap: TX('Copyright appeal', 'Banding hak cipta'), place: 'rooftop-evening',
    how: TX('Drag on the screen to match your track to the evidence: sideways for pitch, up and down for volume. Hold it there until it locks.', 'Geser di layar untuk mencocokkan lagumu dengan bukti: ke samping untuk nada, ke atas dan bawah untuk volume. Tahan hingga terkunci.'),
    tips: [TX('Get the pitch first. Count the waves, or listen.', 'Cari nadanya dulu. Hitung gelombangnya, atau dengarkan.'), TX('From the third track on, the evidence moves. Follow it.', 'Mulai lagu ketiga, buktinya bergerak. Ikuti.'), TX('Later tracks also need the right shape. The last one changes shape halfway.', 'Di lagu-lagu berikutnya, bentuk gelombangnya juga harus cocok. Di lagu terakhir, bentuknya berubah di tengah.'), TX('Keyboard: arrows tune, 1 to 3 pick the shape.', 'Keyboard: panah untuk menggeser, 1 sampai 3 untuk memilih bentuk.')]
  }, s => {
    const N = 4, hear = s.voice('sine'), proof = s.voice('triangle'), hz = f => 110 * f / 1.6, bars = Array.from({ length: 9 }, () => rnd(0, 6)); let twist = false, n = 0, goal, mine = { f: 3, a: .5, k: 0 }, lock = 0, wait = 0, points = 0, since = 0, from = null, held = {}, quiet = 0, ph = rnd(0, 6);
    const row = s.el('div', { className: 'pass' }), btns = SHAPES.map((x, i) => { const c = C.canvas(44, 24, 'px'), q = c.getContext('2d'); q.fillStyle = '#152a1c'; q.fillRect(0, 0, 44, 24); q.fillStyle = '#8dffb0'; for (let j = 2; j < 42; j++) q.fillRect(j, Math.round(12 - 8 * wave(i, j / 40 * 12.6)) - 1, 1, 3); const b = s.el('button', { className: 'btn ct-wave', type: 'button' }, c, s.el('span', { text: x })); b.onclick = () => pick(i); row.append(b); s.key(String(i + 1), () => pick(i)); return b; }); s.under.append(row);
    const pick = i => { if (s.over) return; mine.k = i; C.sfx('tick'); btns.forEach((b, j) => { b.classList.toggle('ct-on', j === i); b.setAttribute('aria-pressed', j === i); }); };
    function next() { if (n >= N) return finish(); n++; const old = goal; do { goal = { f: rnd(1.6, 5.6 + s.a), a: rnd(.3, .95), k: n > 2 || s.a > .5 && n > 1 ? any([0, 1, 2]) : 0 }; } while (Math.abs(goal.f - mine.f) < .8 || (old && Math.abs(goal.f - old.f) < .7)); if (n === 1) pick(0); if (n === 3 && goal.k === mine.k) goal.k = (goal.k + 1) % 3; lock = 0; since = 0; s.title(TX(`Track ${n} of ${N}`, `Lagu ${n} dari ${N}`)); s.lcd(`${n - 1}/${N}`); }
    const near = () => { const f = Math.abs(goal.f - mine.f) / (.17 - .05 * s.a), a = Math.abs(goal.a - mine.a) / (.1 - .02 * s.a); return { f: f < 1, a: a < 1, k: goal.k === mine.k, all: f < 1 && a < 1 && goal.k === mine.k }; };
    const tune = (df, da) => { mine.f = clamp(mine.f + df, 1.2, 7); mine.a = clamp(mine.a + da, .15, 1); };
    s.drag((x, y) => { from = { x, y }; }, (x, y) => { if (from) { tune((x - from.x) * .02, (from.y - y) * .008); from = { x, y }; } }, () => { from = null; });
    s.key(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], k => { held[k] = true; }, k => { held[k] = false; });
    const finish = () => { const done = points; s.end(done / N, done / N >= .85 ? TX('Case dismissed!', 'Kasus ditutup!') : done / N >= .45 ? TX('They kept your video up', 'Videomu tetap tayang') : TX('The claim stands', 'Klaimnya tetap berlaku'), { tracks: n - (wait > 0 ? 0 : 1) }); };
    s.icon(s.head(s.cast[2].look)); next();
    return {
      frame(dt) {
        if (s.over) return; since += dt; quiet = from || held.ArrowRight || held.ArrowLeft || held.ArrowUp || held.ArrowDown ? .5 : quiet - dt; const on = wait <= 0 && quiet > 0; hear.set(hz(mine.f), on ? mine.a * .8 : 0); proof.set(hz(goal.f), on ? goal.a * .5 : 0);
        if (wait <= 0 && n > 2) { goal.f = clamp(goal.f + Math.sin(since * .9 + ph) * dt * (.22 + .12 * s.a), 1.5, 6.6); goal.a = clamp(goal.a + Math.cos(since * .7 + ph) * dt * .05, .25, .98); } tune(((held.ArrowRight || 0) - (held.ArrowLeft || 0)) * dt * 1.3, ((held.ArrowUp || 0) - (held.ArrowDown || 0)) * dt * .6);
        if (wait > 0) { if ((wait -= dt) <= 0) next(); return; } if (near().all) { if (!lock) C.sfx('clue'); lock += dt; if (n === N && !twist && lock > HOLD * .5) { twist = true; lock = HOLD * .5; goal.k = (goal.k + 1) % 3; C.sfx('call'); s.bump(4); s.pop(TX('New shape!', 'Bentuk baru!'), 144, 60, '#ff9abf'); } if (lock > HOLD) { const q = clamp(1.1 - Math.max(0, since - 3) * .07, .6, 1); points += q; wait = .7; for (let i = 0; i < 9; i++) s.burst(30 + i * 28, MID - 40 * goal.a * wave(goal.k, i * 2), [K.GOLD, '#8dffb0', '#fff'], 4, 90); K.note(n * 2, .4); s.bump(3); C.sfx('good'); s.pop(q >= .95 ? TX('Locked, fast!', 'Terkunci, cepat!') : TX('Locked', 'Terkunci'), 144, 60); s.lcd(`${n}/${N}`); } } else lock = Math.max(twist ? HOLD * .5 : 0, lock - dt * 2);
      },
      paint(g) {
        g.drawImage(scope(), 0, 0);
        const n0 = near(), draw = (w, c, th, move) => { let py = null; g.fillStyle = c; for (let x = X0; x <= X1; x++) { const y = Math.round(MID - 68 * w.a * wave(w.k, (x - X0) / (X1 - X0) * w.f * 6.283)); const a = py === null ? y : Math.min(y, py), b = py === null ? y : Math.max(y, py); g.fillRect(x, a - th / 2, 1, b - a + th); py = y; } };
        draw(goal, 'rgba(255,90,138,.35)', 12); draw(goal, '#ff9abf', 2); draw(mine, wait > 0 || n0.all ? K.GOLD : '#8dffb0', 4);
        // three small lights: which parts already match
        [[TX('PITCH', 'NADA'), n0.f], [TX('VOLUME', 'VOLUME'), n0.a], [TX('SHAPE', 'BENTUK'), n0.k]].forEach(([t, ok], i) => { const x = 14 + i * 90; K.panel(g, x, 182, 80, 22, '#1d1a33', '#454569'); C.oval(g, x + 11, 193, 6, 6, '#120e24'); C.oval(g, x + 11, 193, 5, 5, ok ? K.GREEN : '#454569'); g.fillStyle = ok ? '#eafff4' : '#747a9d'; g.fillRect(x + 8, 190, 3, 2); g.font = '700 10px Silkscreen, monospace'; g.fillStyle = ok ? '#fff' : '#9197ba'; g.fillText(t, x + 21, 197); });
        g.drawImage(glass(), 12, 12); if (lock > 0 && wait <= 0) s.bar(94, 160, 100, 6, lock / HOLD, K.GOLD);
      },
      timeout: finish, tune, pick, peek: () => ({ goal, mine, n, wait, points })
    };
  });
})(window);
