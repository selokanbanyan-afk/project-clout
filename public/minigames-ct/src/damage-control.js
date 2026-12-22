// Damage Control (special: Damage-control livestream). A turn-based stand-off with your own comment section. Each wave of
// comments has a mood or two; every answer is strong against one mood and weak against another, and saying the same thing
// twice sounds scripted. The next waves are shown, so you can plan. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, clamp, shuffle } = C, FEET = 208;
  const MOOD = { angry: { n: 'Angry', c: '#d33344', l: '#ff9d92' }, rumour: { n: 'Rumour', c: '#6545aa', l: '#b898ee' }, mocking: { n: 'Mocking', c: '#d98a1c', l: '#ffd858' } };
  const SAY = { angry: ['“Unfollowed.”', '“Explain yourself.”', '“I had your poster!”'], rumour: ['“My cousin was there.”', '“There’s a video.”', '“It’s all fake.”'], mocking: ['“lol. lmao, even.”', '“New sound just dropped.”', '“Someone draw this.”'] };
  const MOVES = [{ id: 'sorry', n: 'Own it', hit: 'angry', weak: 'rumour', pose: 'chin_up', face: 'sad' }, { id: 'proof', n: 'Show proof', hit: 'rumour', weak: 'mocking', pose: 'present', face: 'neutral' }, { id: 'joke', n: 'Laugh along', hit: 'mocking', weak: 'angry', pose: 'shrug', face: 'silly' }, { id: 'breathe', n: 'Breathe', pose: 'relaxed', face: 'asleep' }];
  const FACE = { angry: '1.....1|.1...1.|..1.1..|.......|.11111.|1.....1', rumour: '.11111.|1.....1|.....1.|...11..|.......|...1...', mocking: '1.1.1.1|.......|1.....1|.11111.|..111..|.......' }, px0 = (g, m, x, y) => FACE[m].split('|').forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') g.fillRect(x + i * 2, y + j * 2, 2, 2); }));
  // the bars' dark strip, and a phone that shows what is coming
  const hud = () => ART.keep('hud', 288, 33, g => { const R = ART.r; R(g, '#1d1a33', 0, 0, 288, 30); R(g, '#2e2c4d', 0, 0, 288, 2); R(g, '#454569', 0, 28, 288, 1); R(g, K.INK, 0, 29, 288, 2); R(g, 'rgba(20,14,44,.3)', 0, 31, 288, 2); });
  const phone = () => ART.keep('phone', 70, 92, g => { const R = ART.r; ART.block(g, 0, 0, 70, 90, ART.NIGHT); R(g, '#120e24', 4, 4, 62, 78); R(g, '#2a2a55', 5, 5, 60, 76); R(g, '#353670', 5, 5, 60, 14); R(g, '#4a4b8a', 5, 19, 60, 1); R(g, '#63668c', 28, 84, 14, 2); ART.shine(g, 5, 5, 60, 76, [[44, 12]], '#ffffff', .08); });
  const icon = (g, m, x, y) => { const M = MOOD[m]; K.panel(g, x, y, 26, 24, M.c, M.l); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + 3, y + 3, 5, 1); g.fillStyle = 'rgba(27,16,58,.35)'; px0(g, m, x + 7, y + 7); g.fillStyle = '#fff'; px0(g, m, x + 6, y + 6); };
  K.game('damageControl', {
    id: 'damage', name: 'Damage Control', time: 45, cap: 'Damage-control livestream', place: 'rooftop-evening',
    how: 'Calm the comments before they finish you. Own it calms Angry, proof ends a Rumour, laughing along disarms Mocking. Each one makes another mood worse.',
    tips: ['The same answer twice in a row sounds scripted: half as strong.', 'Breathe makes your next answer twice as strong.', 'The strip shows the next two waves.']
  }, s => {
    const queue = []; let rage = 100, trust = 100, last = '', charge = false, turn = 0, wait = 0, move = null, shake = 0, tell = 0, left = 0; const TURN = 6.5 - 2 * s.a, moods = Object.keys(MOOD), foe = s.cast[0].look;
    const wave = () => { const two = Math.random() < .35 + .35 * s.a, a = any(moods); return two ? shuffle([a, any(moods.filter(m => m !== a))]) : [a]; }; while (queue.length < 3) queue.push(wave());
    const row = s.el('div', { className: 'acts ct-moves' }); s.under.append(row); const btns = MOVES.map((m, i) => { const c = C.canvas(30, 28, 'px'), q = c.getContext('2d'); if (m.hit) icon(q, m.hit, 2, 2); else { K.panel(q, 2, 2, 26, 24, '#289c85', '#8fe3c8'); K.shape(q, 2, 15.5, 14, '#fff', 2); } const b = s.el('button', { className: 'btn ct-answer', type: 'button' }, c, s.el('span', { text: m.n })); b.onclick = () => play(i); row.append(b); s.key(String(i + 1), () => play(i)); return b; });
    const power = m => { let k = 1; for (const w of queue[0]) k *= w === m.hit ? 2 : w === m.weak ? .5 : 1; if (m.id === last) k *= .5; if (charge) k *= 2; return k; };
    const open = () => { left = TURN; s.title(any(SAY[queue[0][0]])); s.lcd(`Turn ${turn + 1}`); btns.forEach((b, i) => { b.disabled = false; b.classList.toggle('ct-stale', MOVES[i].id === last); }); };
    function play(i) {
      if (wait > 0 || s.over) return; const m = MOVES[i]; move = m; turn++; btns.forEach(b => { b.disabled = true; });
      if (m.id === 'breathe') { charge = true; trust -= 5 + 3 * s.a; tell = 0; s.pop('Focused x2', 144, 72, '#8fe3c8'); C.sfx('clue'); }
      else { const k = power(m), hit = Math.round(11 * k); rage = Math.max(0, rage - hit); trust = clamp(trust - (k >= 2 ? 0 : k >= 1 ? 13 + 5 * s.a : 24 + 6 * s.a), 0, 100); charge = false; shake = k >= 2 ? .4 : 0; C.sfx(k >= 2 ? 'good' : k >= 1 ? 'tick' : 'bad'); s.pop(k >= 2 ? 'It landed! -' + hit : k >= 1 ? 'Meh -' + hit : 'Backfired', 144, 72, k >= 2 ? K.GOLD : k >= 1 ? '#fff' : K.RED); }
      last = m.id; wait = .95;
    }
    const finish = () => { const won = rage <= 0; s.end(won ? .62 + .4 * trust / 100 : trust <= 0 ? .4 * (100 - rage) / 100 : .55 * (100 - rage) / 100, won ? trust > 70 ? 'They love you again' : 'It blew over' : 'It’s trending. Badly.', { turns: turn, trust }); };
    open();
    return {
      frame(dt) { shake -= dt; if (s.over) return; if (wait > 0) { if ((wait -= dt) <= 0) { if (rage <= 0 || trust <= 0) return finish(); queue.shift(); queue.push(wave()); move = null; open(); } } else if ((left -= dt) <= 0) { trust = Math.max(0, trust - 18); s.pop('Dead air', 144, 72, K.RED); C.sfx('bad'); wait = .7; last = ''; } },
      paint(g) {
        s.bg(.3); const m = queue[0]; s.draw(s.me, move ? move.pose : charge ? 'power' : 'stand', move ? move.face : charge ? 'smug' : 'neutral', 68, FEET); s.draw(foe, rage <= 0 ? 'clap' : m[0] === 'mocking' ? 'point' : m[0] === 'angry' ? 'crossed' : 'think', rage <= 0 ? 'happy' : m[0] === 'mocking' ? 'silly' : m[0] === 'angry' ? 'angry' : 'smug', 222 + (shake > 0 ? Math.round(Math.sin(shake * 60) * 3) : 0), FEET);
        g.drawImage(hud(), 0, 0); s.bar(12, 18, 108, 7, trust / 100, trust > 35 ? K.GREEN : K.RED); s.bar(168, 18, 108, 7, rage / 100, '#ff7a5a'); g.font = '700 10px Silkscreen, monospace'; g.fillStyle = '#fff'; g.fillText('TRUST', 11, 12); g.textAlign = 'right'; g.fillText('OUTRAGE', 277, 12); g.textAlign = 'left';
        // this wave (big), then the next two (dimmed)
        const box = (w, x, y, a) => { g.globalAlpha = a; w.forEach((q, i) => icon(g, q, x + i * 28, y)); g.globalAlpha = 1; }; const w0 = m.length * 28; K.panel(g, 144 - w0 / 2 - 4, 72, w0 + 6, 34, K.PAPER, '#fff'); box(m, 144 - w0 / 2, 77, 1); s.bar(120, 110, 48, 4, left / TURN, left > 2 ? K.GOLD : K.RED);
        g.drawImage(phone(), 109, 122); g.fillStyle = '#cfd6ea'; g.textAlign = 'center'; g.fillText('NEXT', 144.5, 138); g.textAlign = 'left'; [1, 2].forEach(i => box(queue[i], 144 - queue[i].length * 14 + 1, 114 + i * 29, i === 1 ? .95 : .7));
      },
      timeout: finish, play, peek: () => ({ power: MOVES.map((m, i) => i < 3 ? power(m) : 0), charge, last, rage, trust, wait, queue, next: MOVES.slice(0, 3).map(m => queue[1].reduce((k, w) => k * (w === m.hit ? 2 : w === m.weak ? .5 : 1), 1)) })
    };
  });
})(window);
