// Damage Control (special: Damage-control livestream). A stand-off with your own comment section. Moods pile up in front of
// you; one answer a turn calms one of them. Leave a mood alone and it grows: bigger ones hurt more every turn, but calming a
// big one wins far more people back. At full size it blows up next turn. Each answer also feeds another mood. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, clamp } = C, FEET = 208;
  const MOOD = { angry: { n: 'Angry', c: '#d33344', l: '#ff9d92' }, rumour: { n: 'Rumour', c: '#6545aa', l: '#b898ee' }, mocking: { n: 'Mocking', c: '#d98a1c', l: '#ffd858' } }, WIN = [0, 4, 11, 21];
  const MOVES = [{ id: 'sorry', n: 'Own it', hit: 'angry', feeds: 'rumour', pose: 'chin_up', face: 'sad' }, { id: 'proof', n: 'Show proof', hit: 'rumour', feeds: 'mocking', pose: 'present', face: 'neutral' }, { id: 'joke', n: 'Laugh along', hit: 'mocking', feeds: 'angry', pose: 'shrug', face: 'silly' }];
  const FACE = { angry: '1.....1|.1...1.|..1.1..|.......|.11111.|1.....1', rumour: '.11111.|1.....1|.....1.|...11..|.......|...1...', mocking: '1.1.1.1|.......|1.....1|.11111.|..111..|.......' };
  const px0 = (g, m, x, y, k = 2) => FACE[m].split('|').forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') g.fillRect(x + i * k, y + j * k, k, k); }));
  const icon = (g, m, x, y, k = 2) => { const M = MOOD[m], w = 7 * k + 12, h = 6 * k + 12; K.panel(g, x, y, w, h, M.c, M.l); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 3, y + 3, 5, 1); g.fillStyle = 'rgba(27,16,58,.35)'; px0(g, m, x + 7, y + 7, k); g.fillStyle = '#fff'; px0(g, m, x + 6, y + 6, k); };
  const hud = () => ART.keep('hud', 288, 33, g => { const R = ART.r; R(g, '#1d1a33', 0, 0, 288, 30); R(g, '#2e2c4d', 0, 0, 288, 2); R(g, '#454569', 0, 28, 288, 1); R(g, K.INK, 0, 29, 288, 2); R(g, 'rgba(20,14,44,.3)', 0, 31, 288, 2); });
  K.game('damageControl', {
    id: 'damage', name: 'Damage Control', time: 45, cap: 'Damage-control livestream', place: 'rooftop-evening',
    how: 'One answer a turn: each calms one mood. A mood you leave grows. Big ones cost trust but win back far more when you calm them. Don’t let one blow up!',
    tips: ['From the third turn, an answer also feeds the mood by the red arrow.', 'Three bars, or a burning fuse, means it blows up next turn.', 'Letting one grow on purpose is the fastest way to win.']
  }, s => {
    const kinds = Object.keys(MOOD), foe = s.cast[0].look, TURN = 6 - 1.6 * s.a; let told = false, wall = [], coming = [], rage = 100, trust = 100, turn = 0, wait = 0, move = null, shake = 0, left = 0, was = '';
    const fresh = () => { const n = Math.random() < .12 + .3 * s.a + turn * .02 ? 2 : 1, o = []; while (o.length < n) { const m = any(kinds); if (!o.includes(m) && (o.length || m !== was || Math.random() < .3)) o.push(m); } was = o[0]; return o; }, arrive = l => { for (const m of l) { if (!wall.some(w => w.m === m)) wall.push({ m, k: 1, pop: .3, x: 144, fuse: turn > 3 && !wall.some(w => w.fuse) && Math.random() < .25 + .2 * s.a }); } };
    arrive(['angry', any(['rumour', 'mocking'])]); coming = fresh();
    const row = s.el('div', { className: 'acts ct-moves ct-three' }); s.under.append(row); const arrows = [], btns = MOVES.map((m, i) => { const c = C.canvas(60, 28, 'px'), q = c.getContext('2d'); icon(q, m.hit, 2, 2); arrows.push(() => { q.fillStyle = '#e03a2a'; for (let j = 0; j < 5; j++) q.fillRect(41 - j, 7 + j, 1 + j * 2, 1); q.fillRect(40, 12, 3, 5); q.fillStyle = MOOD[m.feeds].c; q.fillRect(47, 6, 11, 11); q.fillStyle = '#fff'; px0(q, m.feeds, 49, 8, 1); }); const b = s.el('button', { className: 'btn ct-answer', type: 'button', ariaLabel: `${m.n}: calms ${MOOD[m.hit].n}, feeds ${MOOD[m.feeds].n}` }, c, s.el('span', { text: m.n })); b.onclick = () => play(i); row.append(b); s.key(String(i + 1), () => play(i)); return b; });
    const cost = () => wall.reduce((q, w) => q + [0, 3, 7, 13][w.k], 0), open = () => { left = TURN; move = null; s.title(wall.some(w => w.fuse) ? 'That one has a fuse!' : wall.some(w => w.k === 3) ? 'One is about to blow!' : 'Which one first?'); s.lcd(`-${cost()}`); btns.forEach((b, i) => { b.disabled = false;  }); };
    function settle() { // after your answer: what is left hurts, full ones blow, the rest grow, and the next comments arrive
      const hurt = cost(); trust = Math.max(0, trust - hurt); for (const w of [...wall]) if ((w.k === 3 && !w.new) || w.fuse) { trust = Math.max(0, trust - 16); wall.splice(wall.indexOf(w), 1); s.burst(w.x, 96, [MOOD[w.m].c, MOOD[w.m].l, '#fff'], 24, 170); s.bump(7); C.sfx('bad'); s.say('It blew up!', 'poor', .8); } else { if (w.k < 3) w.k++; w.new = false; w.pop = .25; } arrive(coming); coming = fresh();
    }
    function play(i) {
      if (wait > 0 || s.over) return; const m = MOVES[i], w = wall.find(w => w.m === m.hit); move = m; turn++; btns.forEach(b => { b.disabled = true; });
      if (w) { const win = WIN[w.k]; rage = Math.max(0, rage - win); wall.splice(wall.indexOf(w), 1); shake = .15 + w.k * .12; s.bump(w.k * 2); s.burst(w.x, 96, [MOOD[w.m].l, '#fff', K.GOLD], 8 + w.k * 8, 90 + w.k * 30); K.note(w.k * 3, .25); if (w.k > 1) C.sfx('good'); s.pop((w.k === 3 ? 'Huge! -' : '-') + win, w.x, 70, w.k > 1 ? K.GOLD : '#fff'); } else { trust = Math.max(0, trust - 6); C.sfx('bad'); s.pop('Nobody asked', 144, 70, K.RED); }
      const f = turn > 2 && wall.find(w => w.m === m.feeds); if (turn >= 2) arrows.splice(0).forEach(f => f()); if (turn > 2 && !told) { told = true; s.say('Now answers feed moods too!', '', 1.2); } if (f && f.k < 3) { f.k++; if (f.k === 3) f.new = true; f.pop = .3; } wait = .85;
    }
    const finish = () => { const won = rage <= 0; s.end(won ? .5 + .42 * trust / 100 + .22 * clamp((19 - turn) / 8, 0, 1) : trust <= 0 ? .42 * (100 - rage) / 100 : .55 * (100 - rage) / 100, won ? trust > 60 ? 'They love you again' : 'It blew over' : 'It’s trending. Badly.', { turns: turn, trust }); };
    open();
    return {
      frame(dt) { shake -= dt; const n = wall.length; wall.forEach((w, i) => { w.pop = Math.max(0, w.pop - dt); w.x += (144 + (i - (n - 1) / 2) * 56 - w.x) * Math.min(1, dt * 12); }); if (s.over) return; if (wait > 0) { if ((wait -= dt) <= 0) { if (rage <= 0) return finish(); settle(); if (trust <= 0) return finish(); open(); } } else if ((left -= dt) <= 0) { s.pop('Dead air', 144, 70, K.RED); C.sfx('bad'); turn++; btns.forEach(b => { b.disabled = true; }); wait = .6; } },
      paint(g) {
        s.bg(.32); const top = [...wall].sort((a, b) => b.k - a.k)[0], m = top ? top.m : 'angry', jig = shake > 0 ? Math.round(Math.sin(shake * 60) * 3) : 0; s.draw(s.me, s.over ? (rage <= 0 ? 'cheer' : 'shrug') : move ? move.pose : 'stand', s.over ? (rage <= 0 ? 'hyped' : 'sad') : move ? move.face : trust < 35 ? 'shocked' : 'neutral', 44, FEET); s.draw(foe, rage <= 0 ? 'clap' : m === 'mocking' ? 'point' : m === 'angry' ? 'crossed' : 'think', rage <= 0 ? 'happy' : m === 'mocking' ? 'silly' : m === 'angry' ? 'angry' : 'smug', 246 + jig, FEET);
        g.drawImage(hud(), 0, 0); s.bar(12, 18, 108, 7, trust / 100, trust > 35 ? K.GREEN : K.RED); s.bar(168, 18, 108, 7, rage / 100, '#ff7a5a'); g.font = '700 10px Silkscreen, monospace'; g.fillStyle = '#fff'; g.fillText('TRUST', 11, 12); g.textAlign = 'right'; g.fillText('OUTRAGE', 277, 12); g.textAlign = 'left';
        for (const w of wall) { const k = w.k + 1, W = 7 * k + 12, H = 6 * k + 12, z = 1 + w.pop * .7, hot = w.k === 3 || w.fuse, x = w.x + (hot ? Math.sin(s.now * 38) * 1.5 : 0); g.save(); g.translate(Math.round(x), 98); g.scale(z, z); if (hot) { g.globalAlpha = .4 + .25 * Math.sin(s.now * 10); C.oval(g, 0, 0, W * .8, H * .85, '#ff5a4a'); g.globalAlpha = 1; } icon(g, w.m, -Math.round(W / 2), -Math.round(H / 2), k); if (w.fuse) { g.fillStyle = K.INK; g.fillRect(W / 2 - 6, -H / 2 - 9, 3, 10); g.fillRect(W / 2 - 4, -H / 2 - 11, 6, 3); const z = 3 + Math.floor(s.now * 12) % 3; C.oval(g, W / 2 + 4, -H / 2 - 10, z, z, K.GOLD); C.oval(g, W / 2 + 4, -H / 2 - 10, 2, 2, '#fff'); } g.restore(); for (let i = 0; i < 3; i++) { K.panel(g, Math.round(w.x) - 17 + i * 12, 126, 10, 7, i < w.k ? (hot ? K.RED : K.GOLD) : '#454569'); } }
        s.bar(100, 142, 88, 5, wait > 0 ? 0 : left / TURN, left > 2 ? K.GOLD : K.RED);
        // who is typing next
        const w0 = coming.length * 24 + 44; K.panel(g, 144 - w0 / 2, 160, w0, 30, '#fffaf0', '#fff'); g.fillStyle = K.INK; g.font = '700 10px Silkscreen, monospace'; g.fillText('NEXT', Math.round(144 - w0 / 2) + 6, 179); coming.forEach((q, i) => icon(g, q, Math.round(144 - w0 / 2) + 42 + i * 22, 166, 1));
      },
      timeout: finish, play, peek: () => ({ wall: wall.map(w => ({ m: w.m, k: w.k })), coming, rage, trust, wait, turn })
    };
  });
})(window);
