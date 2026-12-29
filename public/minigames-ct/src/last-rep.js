// Last Rep (content: Workout challenge). Hold to do reps, let go to bank the set and breathe. The longer you hold, the
// faster you go; in the red zone every rep counts double. But run out completely and you drop: the whole set is lost.
// One more, or let go? The workout (o.topic) sets the moves. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { clamp, any, rnd } = C;
  const WORK = {
    HIIT: [TX('jumping jacks', 'jumping jack'), 'cheer', 'stand', 7], Yoga: [TX('sun salutations', 'sun salutation'), 'stretch', 'power', 2], Running: [TX('high knees', 'high knees'), 'runA', 'runB', 4],
    Lifting: [TX('curls', 'curl'), 'curlA', 'curlB', 1], 'Dance cardio': [TX('dance moves', 'gerakan dance'), 'bopA', 'bopB', 5]
  };
  K.game('lastRep', {
    id: 'rep', name: TX('Last Rep', 'Repetisi Terakhir'), time: 24, cap: TX('Workout challenge', 'Tantangan olahraga'),
    how: TX('Hold to do reps, let go to bank them and rest. In the red zone reps count double, but if you run out of energy you lose the whole set.', 'Tahan untuk melakukan repetisi, lepaskan untuk menyimpannya dan beristirahat. Di zona merah nilainya dobel, tapi jika tenaga habis, satu set hangus.'),
    tips: [TX('Let go at the very last moment and you get some energy back.', 'Lepaskan di detik terakhir untuk memulihkan sebagian tenagamu.'), TX('The red zone changes size after every set.', 'Ukuran zona merah berubah setiap set.'), TX('Only banked reps count.', 'Hanya repetisi yang sudah disimpan yang dihitung.')]
  }, s => {
    const g = s.g, topic = WORK[s.o.topic] ? s.o.topic : 'HIIT', [name, up, down, hop] = WORK[topic], RED0 = .3 - .06 * s.a, GOAL = 58 - Math.round(4 * s.a), DRAIN = .2 + .05 * s.a, REST = .42;
    let keen = false, RED = RED0, held = false, air = 1, banked = 0, set = 0, reps = 0, phase = 0, down0 = 0, burns = 0, hit = 0, bank = 0, best = 0;
    const btn = s.button(TX('Hold to push', 'Tahan untuk latihan'), null, 'pri big hold'), lcd = () => s.lcd(`${banked}/${GOAL}`);
    s.cap(TX('Workout challenge · ', 'Tantangan olahraga · ') + K.topic(topic)); s.title(TX(`Bank ${GOAL} ${name}`, `Kumpulkan ${GOAL} ${name}`)); lcd();
    function letGo() { if (!set) return; const c = set, brave = air < .09; if (brave) { air += .35; K.note(9, .4); s.burst(144, 90, ['#7bd3ff', '#fff', K.GOLD], 20, 150); s.pop(TX('Second wind!', 'Tenaga pulih!'), 144, 62, '#7bd3ff'); } RED = RED0 + rnd(-.09, .1); banked += c; best = Math.max(best, c); set = 0; reps = 0; bank = 1; lcd(); C.sfx(c >= 16 ? 'win' : 'good'); s.pop('+' + c, 200, 92, c >= 16 ? K.GOLD : '#fff'); if (c >= 24) s.say(TX('Monster set!', 'Set monster!'), 'great', .9); else if (c >= 16) s.say(TX('Big set!', 'Set besar!'), 'great', .8); if (banked >= GOAL) done(); }
    const done = () => s.end(clamp(banked / GOAL * .85 + (banked >= GOAL ? .15 : 0) - .03 * burns, 0, 1), banked >= GOAL ? TX('Challenge complete!', 'Tantangan selesai!') : banked > GOAL * .6 ? TX('So close!', 'Hampir!') : TX('Out of time', 'Waktu habis'), { reps: banked, burns, topic });
    s.hold(btn, on => { keen = on; if (on === held || down0 > 0) { if (!on) held = false; return; } held = on; if (!on && !s.over) letGo(); });
    return {
      frame(dt) {
        hit = Math.max(0, hit - dt * 7); bank = Math.max(0, bank - dt * 1.6); if (s.over) return;
        if (down0 > 0) { down0 -= dt; air = Math.min(1, air + .3 * dt); if (down0 <= 0 && keen) held = true; return; }
        if (!held) { air = Math.min(1, air + REST * dt); return; }
        const before = Math.floor(phase); phase += dt * (1.9 + Math.min(4.2, reps * .3)); air -= DRAIN * (1 + Math.min(.9, reps * .035)) * dt;
        if (Math.floor(phase) > before) { const red = air < RED; reps++; set += red ? 2 : 1; hit = 1; C.sfx(red ? 'clue' : 'tick'); if (red) s.pop('x2', 74, reps % 2 ? 96 : 84, '#ff9d92'); }
        if (air <= 0) { air = 0; down0 = 1.5; held = false; burns++; btn.classList.remove('down'); s.say(set ? TX(`Lost ${set} reps!`, `${set} repetisi hangus!`) : TX('Out of energy', 'Tenaga habis'), 'poor', 1.3); C.sfx('bad'); set = 0; reps = 0; }
      },
      paint() {
        const red = held && air < RED, heat = Math.min(1, reps / 14), sh = red ? Math.round(Math.sin(s.now * 70) * 2) : 0; g.save(); g.translate(sh, 0); s.bg(held ? .1 + heat * .3 : 0);
        // the camera's spotlight and speed lines grow with the set
        if (held && reps > 3) { g.globalAlpha = .12 + .2 * heat; g.fillStyle = red ? '#ff5a4a' : K.GOLD; for (let i = 0; i < 12; i++) { const q = i * .524 + s.now * .8; g.beginPath(); g.moveTo(144, 120); g.lineTo(144 + Math.cos(q) * 260, 120 + Math.sin(q) * 260); g.lineTo(144 + Math.cos(q + .2) * 260, 120 + Math.sin(q + .2) * 260); g.fill(); } g.globalAlpha = 1; }
        const top = held && Math.floor(phase * 2) % 2 === 0, pose = down0 > 0 ? 'sit' : s.over ? (banked >= GOAL ? 'flex' : 'hips') : held ? (top ? up : down) : bank > 0 ? 'fist_pump' : 'hips', face = down0 > 0 ? 'sad' : s.over ? 'happy' : red ? 'angry' : held ? 'hyped' : air < .4 ? 'shocked' : 'smile';
        const dy = held ? -Math.round(Math.abs(Math.sin(phase * Math.PI)) * hop) : 0, k = held ? hit * .05 : 0, img = s.person(s.me, pose, face); C.shadow(g, 144, 196, 22);
        g.drawImage(img, Math.round(144 - 64 * (1 + k)), Math.round(196 + dy - 186 * (1 - k)), Math.round(128 * (1 + k)), Math.round(192 * (1 - k)));
        if (red || down0 > 0) for (let i = 0; i < 5; i++) { const q = (s.now * 1.4 + i / 5) % 1, x = 144 + (i - 2) * 13 * (1 + q), y = 40 + q * 34; g.fillStyle = K.INK; g.fillRect(x - 1, y - 1, 4, 6); g.fillStyle = '#7bd3ff'; g.fillRect(x, y, 2, 4); }
        g.restore();
        if (set) s.text(String(set), 224, 84 - Math.round(hit * 5), 32, red ? '#ff9d92' : reps > 9 ? K.GOLD : '#fff');
        // breath: the red end is where reps count double
        const x = 14, w = 260, y = 201, rz = Math.round(w * RED); K.panel(g, x - 5, y - 5, w + 10, 18, '#2a2550', '#5a5494'); g.fillStyle = '#17132e'; g.fillRect(x, y, w, 8); g.fillStyle = '#7a1f35'; g.fillRect(x, y, rz, 8); for (let i = 0; i < rz; i += 6) { g.fillStyle = '#a12b41'; g.fillRect(x + i, y, 3, 8); }
        const v = Math.round(w * air); g.fillStyle = air < RED ? '#ff5a4a' : '#3fce8c'; g.fillRect(x, y, v, 8); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x, y, v, 2); g.fillStyle = K.GOLD; g.fillRect(x + rz - 1, y - 3, 2, 14); g.fillStyle = '#fff'; g.fillRect(x + v - 1, y - 2, 3, 12); s.text('x2', x + 6, 192, 12, '#ff9d92', 'left');
      },
      timeout() { if (set) letGo(); if (!s.over) done(); },
      hold: on => { if (on !== held && down0 <= 0) { held = on; if (!on) letGo(); } }, peek: () => ({ air, red: RED, set, banked, goal: GOAL, down: down0, held, burns })
    };
  });
})(window);
