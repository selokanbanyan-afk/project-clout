// Strike a Pose (job: Paid photoshoot). A shadow falls on the studio paper: pick the pose that makes it. Sometimes the
// photographer wants it mirrored. Ten photos, a little faster each time. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, shuffle } = C, FEET = 204;
  const POSES = ['wave', 'peace', 'selfie', 'shrug', 'cheer', 'crossed', 'think', 'hair_flip', 'flex', 'vlog', 'finger_guns', 'point', 'stretch', 'neck', 'fist_pump', 'power', 'shades', 'double_peace', 'lean', 'heart_hands'];
  const POSE = { wave: TX('wave', 'melambai'), peace: TX('peace sign', 'peace'), selfie: 'selfie', shrug: TX('shrug', 'angkat bahu'), cheer: TX('cheer', 'bersorak'), crossed: TX('arms crossed', 'tangan bersilang'), think: TX('thinking', 'berpikir'), hair_flip: TX('hair flip', 'kibas rambut'), flex: TX('flex', 'pamer otot'), vlog: 'vlog', finger_guns: TX('finger guns', 'pistol jari'), point: TX('point', 'menunjuk'), stretch: TX('stretch', 'peregangan'), neck: TX('hand on neck', 'tangan di leher'), fist_pump: TX('fist pump', 'kepal ke atas'), power: TX('power pose', 'pose kuat'), shades: TX('sunglasses', 'kacamata hitam'), double_peace: TX('double peace', 'peace dua tangan'), lean: TX('lean', 'bersandar'), heart_hands: TX('heart hands', 'tangan hati') };
  const PAPER = ['#ff9abf', '#7bb3f5', '#ffd858', '#5bcaa9', '#b898ee', '#ffa95a'];
  // the paper sweep: it hangs off a steel roll, bends at the floor, and the softbox throws a hard-edged shape on it
  const sweep = c => ART.keep('sweep' + c, 228, 210, g => { const R = ART.r; R(g, K.INK, 12, 8, 204, 200); R(g, c, 14, 10, 200, 196); ART.shine(g, 14, 14, 200, 160, [[96, 74], [180, 14]], '#ffffff', .24); g.globalAlpha = .1; for (const x of [50, 104, 172]) R(g, '#26184a', x, 14, 1, 156); g.globalAlpha = .16; R(g, '#ffffff', 14, 172, 200, 3); g.globalAlpha = .13; R(g, '#26184a', 14, 176, 200, 30); g.globalAlpha = .12; R(g, '#26184a', 14, 192, 200, 14); R(g, '#26184a', 206, 14, 8, 192); g.globalAlpha = .4; R(g, '#ffffff', 14, 14, 2, 192); g.globalAlpha = .22; R(g, '#26184a', 14, 13, 200, 4); g.globalAlpha = 1; ART.block(g, 4, 2, 220, 12, ART.STEEL); for (const x of [0, 216]) ART.block(g, x, 0, 12, 16, ART.NIGHT); for (const x of [24, 194]) { ART.block(g, x, 9, 10, 12, ['#a85a10', '#d98a1c', '#f7b92c', '#ffd858', '#fff1a6']); } for (const x of [16, 196]) { R(g, '#f0e6c8', x, 198, 16, 6); R(g, '#fffbe8', x, 198, 16, 1); } });
  K.game('strikeAPose', {
    id: 'pose', name: TX('Strike a Pose', 'Tiru Posenya'), time: 36, cap: TX('Paid photoshoot', 'Photoshoot berbayar'),
    how: TX('A shadow falls on the backdrop. Tap the pose that matches it before the camera clicks.', 'Sebuah bayangan jatuh di latar. Ketuk pose yang cocok sebelum kamera menjepret.'),
    tips: [TX('Look at the hands first. For the last photos the shadow fades, so remember it.', 'Lihat tangannya dulu. Pada foto-foto terakhir bayangannya memudar, jadi ingat baik-baik.'), TX('When it says “Mirror it!”, pick the pose facing the other way.', 'Jika muncul “Balik arah!”, pilih pose yang menghadap sebaliknya.')]
  }, s => {
    const N = 10, acts = s.el('div', { className: 'acts ct-poses' }); s.under.append(acts); let n = 0, pick = null, want = null, left = 0, max = 1, wait = 0, points = 0, streak = 0, last = '', paper = PAPER[0], swing = 0, swing2 = 0; const shots = [];
    const small = (pose, flip) => { const c = C.canvas(100, 96, 'px'), q = c.getContext('2d'); if (flip) { q.translate(100, 0); q.scale(-1, 1); } q.drawImage(s.person(s.me, pose, 'happy'), 14, 14, 100, 96, 0, 0, 100, 96); return c; };
    const shadow = pose => s.keep('sh' + pose, () => { const c = C.canvas(128, 192), q = c.getContext('2d'); q.drawImage(s.person(s.me, pose, 'calm'), 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = 'rgba(38,24,70,.78)'; q.fillRect(0, 0, 128, 192); return c; });
    function next() {
      if (n >= N) return finish(); n++; pick = null; const mirror = n > 4 && Math.random() < .2 + .3 * s.a, pose = any(POSES.filter(p => p !== last)); last = pose; paper = PAPER[n % PAPER.length]; const flip = Math.random() < .5; swing = 0;
      want = { pose, flip, mirror }; const ALIKE = ['crossed', 'think'], others = shuffle(POSES.filter(p => p !== pose && !(ALIKE.includes(p) && ALIKE.includes(pose)))).filter((p, i, l) => p !== 'think' || !l.slice(0, i).includes('crossed')).slice(0, 2), right = { pose, flip: flip !== mirror }, list = shuffle([right, { pose, flip: !right.flip }, ...others.map(p => ({ pose: p, flip: Math.random() < .5 }))]);
      // "power", "shrug" and the like look the same both ways, so their mirror image can't be a wrong answer
      if (['heart_hands', 'power', 'flex', 'cheer', 'double_peace', 'crossed', 'stretch', 'shrug', 'think'].includes(pose)) list.splice(list.findIndex(x => x.pose === pose && x.flip !== right.flip), 1, { pose: any(POSES.filter(p => p !== pose && !others.includes(p) && !(ALIKE.includes(p) && [pose, ...others].some(q => ALIKE.includes(q))))), flip });
      max = left = Math.max(2.4, 4.2 - 1.1 * s.a - n * .06); s.title(mirror ? TX('Mirror it!', 'Balik arah!') : TX('Match the shadow', 'Cocokkan bayangannya')); s.lcd(`${n}/${N}`);
      acts.replaceChildren(...list.map((x, i) => { const b = s.el('button', { className: 'btn act', type: 'button', ariaLabel: `Pose ${i + 1}: ${POSE[x.pose]}` }, small(x.pose, x.flip)); b.onclick = () => choose(x, b); return b; })); want.list = list; want.right = right;
    }
    function choose(x, b) {
      if (pick || s.over || !want) return; pick = x; const ok = x.pose === want.pose && x.flip === want.right.flip; if (b) b.classList.add('on'); s.flash(); swing2 = .09; C.sfx('shutter');
      if (ok) { streak++; const q = .72 + .38 * Math.min(1, left / max / .55); points += q; shots.push({ pose: x.pose, flip: x.flip, paper }); K.note(streak); s.burst(144, 90, [K.GOLD, '#fff', paper], 12, 110); s.pop(left / max > .5 ? streak > 2 ? TX('On a roll x', 'Hebat x') + streak : TX('Instant!', 'Langsung!') : TX('Got it', 'Dapat'), 144, 52); s.life.after(.1, () => C.sfx('good')); } else { streak = 0; s.pop(x.pose === want.pose ? TX('Other way!', 'Balik!') : TX('Not that one', 'Bukan itu'), 144, 52, K.RED); }
      wait = ok ? .5 : .8;
    }
    const finish = () => s.end(points / N, points / N >= .85 ? TX('Cover material!', 'Layak jadi sampul!') : points / N >= .5 ? TX('That’s a wrap', 'Selesai, terima kasih semua') : TX('They’ll have to edit these', 'Harus diedit dulu, nih'), { photos: n });
    s.key(['1', '2', '3', '4'], k => { const i = +k - 1; if (want && want.list[i]) choose(want.list[i], acts.children[i]); }); next();
    return {
      frame(dt) { swing2 -= dt; if (s.over) return; swing += dt; if (wait > 0) { if ((wait -= dt) <= 0) next(); } else if ((left -= dt) <= 0) { pick = { pose: 'shrug', flip: false }; streak = 0; s.pop(TX('Too slow', 'Telat'), 144, 52, K.RED); C.sfx('bad'); wait = .7; } },
      paint(g) {
        s.bg(.25); g.drawImage(sweep(paper), 30, 2);
        const who = pick ? s.person(s.me, pick.pose, 'happy') : want && shadow(want.pose), flip = pick ? pick.flip : want && want.flip; if (who) { g.save(); if (flip) { g.translate(288, 0); g.scale(-1, 1); } if (pick) C.shadow(g, 144, FEET, 22); const dark = !pick && n > N - 3 ? Math.max(.06, Math.min(1, (1.6 - (max - left)) * 4)) : 1, z = pick && swing2 > 0 ? 1.08 : 1; g.globalAlpha = dark; g.drawImage(who, Math.round(144 - 64 * z), Math.round(FEET - 186 * z), Math.round(128 * z), Math.round(192 * z)); g.globalAlpha = 1; g.restore(); }
        // every photo you nailed hangs at the sides
        shots.forEach((q, i) => { const x = i % 2 ? 256 : 6, y = 14 + Math.floor(i / 2) * 37; g.fillStyle = 'rgba(20,14,44,.35)'; g.fillRect(x + 2, y + 2, 26, 34); g.fillStyle = '#fff'; g.fillRect(x, y, 26, 34); g.drawImage(s.keep('mini' + i, () => { const c = C.canvas(22, 26), k = c.getContext('2d'); k.imageSmoothingEnabled = false; k.fillStyle = q.paper; k.fillRect(0, 0, 22, 26); if (q.flip) { k.translate(22, 0); k.scale(-1, 1); } k.drawImage(s.person(s.me, q.pose, 'happy'), 20, 26, 88, 104, 0, 0, 22, 26); return c; }), x + 2, y + 2); });
        s.bar(54, 200, 180, 5, left / max, left / max > .4 ? K.GREEN : K.RED);
      },
      timeout: finish, choose, peek: () => ({ n, want, pick, points, streak })
    };
  });
})(window);
