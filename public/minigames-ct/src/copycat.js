// Copycat (special: Festival dance-off). Your rival adds a move to the routine; you dance the whole thing back and add one
// of your own. The routine grows from both sides. Press on the beat of the lights and the crowd
// joins in: a steady rhythm is worth as much as a good memory. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { any, clamp } = C, FEET = 208;
  const MOVE = [{ n: TX('Up', 'Atas'), pose: 'cheer' }, { n: TX('Point', 'Dor'), pose: 'finger_guns' }, { n: TX('Flip', 'Kibas'), pose: 'hair_flip' }, { n: TX('Flex', 'Otot'), pose: 'flex' }];
  K.game('copycat', {
    id: 'copycat', name: TX('Copycat', 'Ikuti Gayanya'), time: 45, cap: TX('Dance-off', 'Dance-off'), place: 'night-market-evening',
    how: TX('Watch the routine, dance it back to the same beat, then add one move of your own. It gets longer every round.', 'Perhatikan gerakannya, ulangi sesuai ketukan, lalu tambahkan satu gerakanmu sendiri. Setiap ronde makin panjang.'),
    tips: [TX('The floor flashes on every beat. Press with it.', 'Lantai menyala di setiap ketukan. Tekan bersamaan.'), TX('Say the moves out loud. It helps.', 'Sebutkan gerakannya keras-keras. Sangat membantu, loh.'), TX('Your own move is worth more if it’s different from the last one.', 'Gerakanmu bernilai lebih besar jika berbeda dari yang sebelumnya.'), TX('A slip costs you the rhythm, but the routine carries on.', 'Jika salah, ritmemu putus, tapi gerakannya tetap berlanjut.')]
  }, s => {
    const foe = s.o.partner || s.cast[3].look, ROUNDS = 4, B0 = .54 - .12 * s.a; let BEAT = B0, seq = [any([0, 1, 2, 3])], round = 0, state = 'wait', at = 0, clock = .9, me = null, them = null, slips = 0, points = 0, own = 0, patience = 0, right = 0, total = 0, beat = 0, groove = 0, run = 0, last = 0, hype = 0, won = false;
    const acts = s.el('div', { className: 'acts ct-poses' }); s.under.append(acts); const btns = MOVE.map((m, i) => { const c = C.canvas(100, 96, 'px'); c.getContext('2d').drawImage(s.person(s.me, m.pose, 'happy'), 14, 14, 100, 96, 0, 0, 100, 96); const b = s.el('button', { className: 'btn act', type: 'button' }, c, s.el('span', { text: m.n })); b.onclick = () => press(i); acts.append(b); s.key(String(i + 1), () => press(i)); return b; });
    const ready = on => btns.forEach(b => { b.disabled = !on; });
    function start() { round++; if (round > ROUNDS) return finish(); let m; do { m = Math.floor(Math.random() * 4); } while (seq.length > 1 && m === seq[seq.length - 1] && m === seq[seq.length - 2]); seq.push(m); state = 'show'; at = 0; if (round === ROUNDS) BEAT = B0 * .84; beat = 0; clock = BEAT; K.drum('hat'); them = me = null; ready(false); s.title(round === ROUNDS ? TX('Last one, faster!', 'Terakhir, lebih cepat!') : TX('Watch…', 'Lihat…')); s.lcd(`${round}/${ROUNDS}`); }
    function press(i) {
      if (s.over || (state !== 'copy' && state !== 'own')) return; me = { i, t: 0 }; patience = 4; const off = Math.abs(beat / BEAT - Math.round(beat / BEAT)) * BEAT, tight = off < .13 - .03 * s.a && s.now - last > BEAT * .6; last = s.now;
      if (state === 'own') { own += i === seq[seq.length - 1] ? .4 : 1; seq.push(i); C.sfx('good'); hype = Math.min(1, hype + .1); s.burst(82, 90, [K.GOLD, '#ff9abf', '#fff'], 14, 120); s.pop(i === seq[seq.length - 2] ? TX('Again?', 'Itu lagi?') : TX('Fresh!', 'Baru!'), 82, 58, i === seq[seq.length - 2] ? '#fff' : K.GOLD); state = 'wait'; clock = .7; ready(false); return; }
      total++; if (i === seq[at]) { right++; at++; if (tight) { groove++; run++; hype = Math.min(1, hype + .07); K.note(run); K.drum('kick'); s.burst(82, 202, [K.GOLD, '#fff'], 8, 80); if (run > 1) s.pop(TX('On beat x', 'Pas x') + run, 82, 58, K.GOLD); } else { run = 0; K.note(0); } } else { slips++; run = 0; hype *= .6; s.bump(3); C.sfx('bad'); s.pop(TX('It was ', 'Harusnya ') + MOVE[seq[at]].n, 82, 58, K.RED); at++; } s.title(at < seq.length ? TX(`Your turn: ${at}/${seq.length}`, `Giliranmu: ${at}/${seq.length}`) : TX('Now add your own!', 'Tambah gerakanmu!')); if (at >= seq.length) state = 'own';
    }
    const finish = () => { s.title(TX('And that’s the song', 'Lagunya selesai')); let need = 0; for (let k = 2; k < 2 + ROUNDS * 2; k += 2) need += k; const score = .58 * right / need * Math.max(.7, 1 - .02 * slips) + .3 * Math.min(1, groove / need * 1.2) + .12 * own / ROUNDS; won = score >= .5; s.end(score, score >= .85 ? TX('The floor is yours!', 'Panggung ini milikmu!') : score >= .5 ? TX('The crowd is into it', 'Penonton suka') : TX('They’re cheering for your rival', 'Penonton mendukung rivalmu'), { slips, length: seq.length }); };
    ready(false); s.title(TX('Your rival starts', 'Rivalmu mulai duluan'));
    return {
      frame(dt) {
        if ((beat += dt) >= BEAT) { beat -= BEAT; if (!s.over && state !== 'wait') K.drum('hat'); } if (me) me.t += dt; if (them) them.t += dt; if (s.over) return;
        if (state === 'wait') { if ((clock -= dt) <= 0) start(); } else if (state === 'show') { if ((clock -= dt) <= 0) { if (at < seq.length) { them = { i: seq[at], t: 0 }; C.sfx('tick'); at++; clock += BEAT; } else { state = 'copy'; at = 0; them = null; patience = 5; ready(true); s.title(TX(`Your turn: 0/${seq.length}`, `Giliranmu: 0/${seq.length}`)); } } } else if ((patience -= dt) <= 0) { if (state === 'copy') { total++; slips++; at++; s.pop(TX('Too slow', 'Telat'), 82, 58, K.RED); C.sfx('bad'); if (at >= seq.length) { state = 'own'; s.title(TX('Now add your own!', 'Tambah gerakanmu!')); } } else { seq.push(any([0, 1, 2, 3])); state = 'wait'; clock = .5; ready(false); } patience = 3; }
      },
      paint(g) {
        const mine = state === 'copy' || state === 'own', pulse = Math.max(0, 1 - beat / BEAT * 2); s.bg(.45);
        // the crowd behind: more hands go up the better you keep the beat
        for (let i = 0; i < 13; i++) { const x = 6 + i * 23, up = i / 13 < hype * 1.05 ? 1 : 0, y = 148 + (i % 3) * 5 - Math.round(pulse * (up ? 5 : 2)); g.fillStyle = '#1a1233'; C.oval(g, x, y, 8, 9, '#1a1233'); g.fillRect(x - 11, y + 8, 22, 60); if (up) { g.fillRect(x - 11, y - 16, 4, 26); g.fillRect(x + 7, y - 16, 4, 26); g.fillStyle = ['#ff9abf', '#ffe14d', '#7bdcff'][i % 3]; g.fillRect(x + (i % 2 ? -11 : 7), y - 21, 4, 5); } }
        for (const y of [204, 211]) for (let i = 0; i < 12; i++) { g.fillStyle = (i + (y > 205)) % 2 ? `rgba(255,154,191,${.12 + pulse * .5})` : `rgba(123,220,255,${.12 + pulse * .4})`; g.fillRect(i * 24, y, 23, 6); } for (const [x, on, c] of [[82, mine, '255,225,77'], [208, !mine, '255,154,191']]) { g.fillStyle = `rgba(${c},${on ? .3 : .08})`; g.beginPath(); g.moveTo(x - 16, 0); g.lineTo(x + 16, 0); g.lineTo(x + 60, 208); g.lineTo(x - 60, 208); g.fill(); g.beginPath(); g.ellipse(x, 206, 58, 8, 0, 0, 7); g.fill(); }
        if (s.over) { s.draw(foe, won ? 'clap' : 'cheer', won ? 'pout' : 'hyped', 208, FEET); s.draw(s.me, won ? 'cheer' : 'shrug', won ? 'hyped' : 'sad', 82, FEET, won ? -Math.abs(Math.sin(s.now * 7)) * 8 : 0); return; } const hop = p => p && p.t < .2 ? -Math.sin(p.t / .2 * Math.PI) * 7 : 0, bop = Math.floor(s.now * 2) % 2 ? 'hips' : 'stand'; s.draw(foe, them && them.t < BEAT * .82 ? MOVE[them.i].pose : bop, them ? 'smug' : 'calm', 208, FEET, hop(them)); s.draw(s.me, me && me.t < .42 ? MOVE[me.i].pose : bop, me && me.t < .42 ? 'hyped' : 'calm', 82, FEET, hop(me));
        // the routine as dots: how long it is and where you are, never which move
        const n = seq.length + (mine ? 1 : 0), w = n * 14; for (let i = 0; i < n; i++) { const x = 144 - w / 2 + i * 14 + 7, own = i === seq.length, done = mine ? i < at : i < at && state === 'show'; C.oval(g, x, 14, 6, 6, K.INK); C.oval(g, x, 14, 4, 4, own ? state === 'own' ? K.GOLD : '#8d69d2' : done ? K.GREEN : '#cfd6ea'); }
      },
      timeout: finish, press, peek: () => ({ state, at, seq: [...seq], round, slips, beat, BEAT })
    };
  });
})(window);
