// Strike a Pose (job: Paid photoshoot). A shadow falls on the studio paper: pick the pose that makes it. Sometimes the
// photographer wants it mirrored. Ten photos, a little faster each time. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { any, shuffle } = C, FEET = 204;
  const POSES = ['wave', 'peace', 'selfie', 'shrug', 'cheer', 'crossed', 'think', 'hair_flip', 'flex', 'vlog', 'finger_guns', 'point', 'stretch', 'neck', 'fist_pump', 'power', 'shades', 'double_peace', 'lean', 'heart_hands'];
  const PAPER = ['#ff9abf', '#7bb3f5', '#ffd858', '#5bcaa9', '#b898ee', '#ffa95a'];
  K.game('strikeAPose', {
    id: 'pose', name: 'Strike a Pose', time: 36, cap: 'Paid photoshoot',
    how: 'A shadow falls on the paper. Tap the pose that makes it before the shutter goes.',
    tips: ['Look at the hands first.', 'On “Mirror it”, pick the pose facing the other way.']
  }, s => {
    const N = 10, acts = s.el('div', { className: 'acts ct-poses' }); s.under.append(acts); let n = 0, pick = null, want = null, left = 0, max = 1, wait = 0, points = 0, streak = 0, last = '', paper = PAPER[0], swing = 0;
    const small = (pose, flip) => { const c = C.canvas(100, 96, 'px'), q = c.getContext('2d'); if (flip) { q.translate(100, 0); q.scale(-1, 1); } q.drawImage(s.person(s.me, pose, 'happy'), 14, 14, 100, 96, 0, 0, 100, 96); return c; };
    const shadow = pose => s.keep('sh' + pose, () => { const c = C.canvas(128, 192), q = c.getContext('2d'); q.drawImage(s.person(s.me, pose, 'calm'), 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = 'rgba(38,24,70,.78)'; q.fillRect(0, 0, 128, 192); return c; });
    function next() {
      if (n >= N) return finish(); n++; pick = null; const mirror = n > 3 && Math.random() < .3 + .3 * s.a, pose = any(POSES.filter(p => p !== last)); last = pose; paper = PAPER[n % PAPER.length]; const flip = Math.random() < .5; swing = 0;
      want = { pose, flip, mirror }; const others = shuffle(POSES.filter(p => p !== pose)).slice(0, 2), right = { pose, flip: flip !== mirror }, list = shuffle([right, { pose, flip: !right.flip }, ...others.map(p => ({ pose: p, flip: Math.random() < .5 }))]);
      // "power" and "heart hands" look the same both ways, so their mirror image can't be a wrong answer
      if (['heart_hands', 'power', 'flex', 'cheer', 'double_peace', 'crossed', 'stretch'].includes(pose)) list.splice(list.findIndex(x => x.pose === pose && x.flip !== right.flip), 1, { pose: any(POSES.filter(p => p !== pose && !others.includes(p))), flip });
      max = left = Math.max(2, 3.4 - .9 * s.a - n * .08); s.title(mirror ? 'Mirror it!' : 'Match the shadow'); s.lcd(`${n}/${N}`);
      acts.replaceChildren(...list.map((x, i) => { const b = s.el('button', { className: 'btn act', type: 'button', ariaLabel: `Pose ${i + 1}: ${x.pose.replace('_', ' ')}` }, small(x.pose, x.flip)); b.onclick = () => choose(x, b); return b; })); want.list = list; want.right = right;
    }
    function choose(x, b) {
      if (pick || s.over || !want) return; pick = x; const ok = x.pose === want.pose && x.flip === want.right.flip; if (b) b.classList.add('on'); s.flash(); C.sfx('shutter');
      if (ok) { streak++; const q = .72 + .38 * Math.min(1, left / max / .55); points += q; s.pop(left / max > .5 ? streak > 2 ? 'Fire x' + streak : 'Instant!' : 'Got it', 144, 52); s.life.after(.1, () => C.sfx('good')); } else { streak = 0; s.pop(x.pose === want.pose ? 'Other way!' : 'Not that one', 144, 52, K.RED); }
      wait = ok ? .5 : .8;
    }
    const finish = () => s.end(points / N, points / N >= .85 ? 'Cover material!' : points / N >= .5 ? 'That’s a wrap' : 'We’ll fix it in post', { photos: n });
    s.key(['1', '2', '3', '4'], k => { const i = +k - 1; if (want && want.list[i]) choose(want.list[i], acts.children[i]); }); next();
    return {
      frame(dt) { if (s.over) return; swing += dt; if (wait > 0) { if ((wait -= dt) <= 0) next(); } else if ((left -= dt) <= 0) { pick = { pose: 'shrug', flip: false }; streak = 0; s.pop('Too slow', 144, 52, K.RED); C.sfx('bad'); wait = .7; } },
      paint(g) {
        s.bg(.25); g.fillStyle = K.INK; g.fillRect(42, 8, 204, 200); g.fillStyle = paper; g.fillRect(44, 12, 200, 190); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(144, 100, 84, 88, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(38,24,70,.12)'; g.fillRect(44, 176, 200, 26); K.panel(g, 36, 6, 216, 9, '#d3d8eb', '#fff');
        const who = pick ? s.person(s.me, pick.pose, 'happy') : want && shadow(want.pose), flip = pick ? pick.flip : want && want.flip; if (who) { g.save(); if (flip) { g.translate(288, 0); g.scale(-1, 1); } if (pick) C.shadow(g, 144, FEET, 22); g.drawImage(who, 80, FEET - 186); g.restore(); }
        s.bar(54, 200, 180, 5, left / max, left / max > .4 ? K.GREEN : K.RED);
      },
      timeout: finish, choose, peek: () => ({ n, want, pick, points, streak })
    };
  });
})(window);
