// Edit Bay (content: Short video). The raw footage plays once. Hold to cut while something goes wrong, let go when it is good again.
// After each clip you see your cut played back fast.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any, shuffle } = C, W = 288, H = 216, STRIP = 16, SX = 76, FEET = 206, MID = W / 2;

  const CLIPS = [
    { name: 'Outfit check', beat: .95, poses: [['model', 'smug'], ['hips', 'smile'], ['over_shoulder', 'wink'], ['strut', 'smug'], ['collar', 'smile']] },
    { name: 'Dance trend', beat: .3, poses: [['bopA', 'happy'], ['bopB', 'happy'], ['bopA', 'smile'], ['bopB', 'smile']] },
    { name: 'Life advice', beat: 1.1, poses: [['present', 'smile'], ['point', 'happy'], ['think', 'calm'], ['finger_guns', 'wink'], ['shrug', 'smile']] },
    { name: 'New haircut', beat: .9, poses: [['hair_flip', 'smug'], ['peace', 'wink'], ['chin_up', 'smug'], ['blow_kiss', 'kiss']] },
    { name: 'Morning routine', beat: 1, poses: [['stretch', 'smile'], ['wave', 'happy'], ['heart_hands', 'happy'], ['flex', 'smug']] }
  ];
  // things that go wrong: seconds it lasts, what is heard
  const BAD = { passer: [1.7, ['Sorry! Sorry.', 'Is this being filmed?', 'Do not mind me.']], thumb: [1.5, ['(that is your thumb)']], pet: [1.7, ['(sniffs the lens)', '(licks the lens)']], blank: [1.6, ['Line?', 'Wait. What was I saying?']], sneeze: [1.3, ['Achoo!']], tilt: [1.6, ['(the tripod gives up)']], call: [1.7, ['Hi, Mum. No, I am working.', 'Yes, Mum. I ate.']] };

  MG.editBay = {
    id: 'edit', name: 'Edit Bay',
    how: 'Your footage plays once. Hold to cut while something goes wrong, and let go when it is good again.',
    tips: ['Cut the bloopers, keep the rest.', 'A pet in the background is good content. A pet on the lens is not.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, pet = o.pet || { species: 'cat', coat: 'tabby' }, life = C.life(), GRACE = .55 - .15 * a, people = shuffle(Object.values(C.cast));
      const view = C.canvas(W, H + STRIP, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word top', ariaLive: 'polite' }), stage = el('div', { className: 'stage edit' }, view, word); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'Your raw footage.');
      const title = el('b'), cap = el('span', { className: 'cap', text: 'Short video' }), where = el('span', { className: 'lcd' }), sign = el('span', { className: 'sign', ariaLive: 'polite' }), btn = el('button', { className: 'btn pri big hold', id: 'edit-cut', text: 'Hold to cut' });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief slim' }, el('div', {}, cap, title), where), stage, el('div', { className: 'under split' }, sign, btn)));

      const bads = shuffle(Object.keys(BAD)); let used = 0;
      const clips = shuffle(CLIPS).slice(0, 3).map((c, n) => { const segs = [], count = 2 + Math.round(a) + (n === 2 ? 1 : 0), treat = n > 0 ? 1 + Math.floor(Math.random() * count) : -1; let at = 0; const add = (kind, len, extra) => { segs.push({ kind, at, len, ...extra }); at += len; };
        for (let i = 0; i < count; i++) { add('good', rnd(1.5, 2.6) - .4 * a); if (i === treat) { add('treat', 1.7); add('good', .8); } const kind = bads[used++ % bads.length]; add(kind, BAD[kind][0] * (1 - .12 * a), { line: any(BAD[kind][1]), who: people[used % people.length], dir: Math.random() < .5 ? 1 : -1 }); } add('good', 1.5); return { ...c, segs, total: at }; });

      let scene = null, n = -1, state = 'load', at = 0, held = false, cut = [], play = [], head = 0, sum = null, result = 0, wait = 0; const rounds = [], kept = new Map(), STEP = 1 / 30;
      const person = (look, pose, expression) => { const k = look === me ? pose + expression : look.skin + pose + expression; if (!kept.has(k)) kept.set(k, C.person(look, { pose, expression })); return kept.get(k); };
      const walker = (who, dir, i) => { const k = who.name + dir + i; if (!kept.has(k)) kept.set(k, C.walker(who.look, { dir, phase: i / 10 })); return kept.get(k); };
      const segAt = (c, t) => c.segs.find(s => t < s.at + s.len) || c.segs[c.segs.length - 1], isBad = s => s.kind !== 'good' && s.kind !== 'treat';

      // the footage is a pure function of time, so the replay can jump around in it
      function paint(c, t) {
        const s = segAt(c, t), p = clamp((t - s.at) / s.len, 0, 1), u = t - s.at; let [pose, face] = c.poses[Math.floor(t / c.beat) % c.poses.length], dx = 0, dy = 0; g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.fillStyle = '#1b1433'; g.fillRect(0, 0, W, H);
        if (s.kind === 'tilt') { const k = Math.min(1, u * 5); g.translate(W / 2, H); g.rotate(-.42 * k); g.translate(-W / 2, -H + 10 * k); face = 'shocked'; pose = 'stand'; } else if (s.kind === 'sneeze') { if (u < .45) { pose = 'stand'; face = 'shocked'; } else { pose = 'clap'; face = 'asleep'; dx = Math.round(Math.sin(u * 60) * 3); dy = 4; } } else if (s.kind === 'blank') { pose = 'think'; face = 'shocked'; } else if (s.kind === 'call') { pose = 'phone'; face = 'bored'; } else if (s.kind === 'passer' || s.kind === 'pet' || s.kind === 'thumb') { pose = 'stand'; face = 'bored'; }
        g.drawImage(scene, -SX + dx, 0);
        if (s.kind === 'treat') { const x = s.at % 2 < 1 ? -50 + p * (W + 100) : W + 50 - p * (W + 100), right = s.at % 2 < 1; C.shadow(g, x, FEET - 18, 18); g.drawImage(C.pet(pet, { anim: 'walk', t: u, flip: right, mood: 'happy' }), Math.round(x) - 44, FEET - 18 - 86); }
        C.shadow(g, MID + dx, FEET, 22); g.drawImage(person(me, pose, face), MID - 64 + dx, FEET - 186 + dy);
        if (s.kind === 'passer') { const x = s.dir > 0 ? -50 + p * (W + 100) : W + 50 - p * (W + 100), i = Math.floor((p * (W + 100) / CT.stride % 1) * 10); g.drawImage(walker(s.who, s.dir, i), Math.round(x) - 88, -38, 176, 264); }
        if (s.kind === 'pet') { const y = Math.round(H - 8 - 168 * Math.min(1, u * 5, (s.len - u) * 5)); g.drawImage(C.pet(pet, { view: 'front', t: u, mood: 'happy' }), MID - 100, y, 264, 276); }
        if (s.kind === 'thumb') { const k = Math.min(1, u * 6, (s.len - u) * 6), x = W - 70 * k + 40, y = H - 90 * k + 40; C.oval(g, x, y, 112, 92, '#b9605a'); C.oval(g, x + 3, y + 3, 108, 88, '#f0a58a'); C.oval(g, x - 26, y - 26, 46, 34, '#f8c3ad'); }
        g.restore();
      }
      function strip() {
        const c = clips[n], k = W / c.total; g.fillStyle = '#1b1433'; g.fillRect(0, H, W, STRIP); g.fillStyle = '#46527a'; g.fillRect(0, H + 4, W, 9);
        for (let i = 0; i < cut.length; i++) { const x = Math.floor(i * STEP * k), bad = isBad(segAt(c, i * STEP)), missed = state !== 'play' && bad !== cut[i] && !forgiven(c, i * STEP); g.fillStyle = cut[i] ? '#a9aecb' : '#3fce8c'; if (missed) g.fillStyle = '#ff5a4a'; g.fillRect(x, H + 4 + (cut[i] ? 3 : 0), Math.ceil(STEP * k) + 1, cut[i] ? 3 : 9); }
        g.fillStyle = '#ffe14d'; g.fillRect(Math.round((state === 'play' ? at : head) * k) - 1, H + 1, 3, 14);
      }
      // a short moment after each change is not counted: nobody reacts instantly
      const forgiven = (c, t) => { const s = segAt(c, t); return s.at > 0 && t - s.at < GRACE && (isBad(s) || isBad(c.segs[c.segs.indexOf(s) - 1])); };

      function next() {
        n++; if (n === clips.length) return finish(); at = head = 0; cut = []; state = 'ready'; wait = 1; sum = { bad: 0, left: 0, good: 0, lost: 0 }; title.textContent = clips[n].name; where.textContent = `${n + 1}/${clips.length}`; word.className = 'word top'; sign.textContent = 'Ready'; sign.className = 'sign warn';
      }
      function endClip() {
        const score = clamp(1.05 - sum.left / (sum.bad || 1) - 1.6 * sum.lost / (sum.good || 1), 0, 1); result = score; state = 'replay'; stage.classList.remove('cutting'); play = cut.map((c, i) => c ? -1 : i * STEP).filter(t => t >= 0); wait = Math.max(1.5, Math.min(2.6, play.length * STEP / 4)); head = 0;
        const photo = C.canvas(150, 150, 'px'); paint(clips[n], clips[n].segs[0].len * .6); photo.getContext('2d').drawImage(view, -(MID - 75), -14); rounds.push({ name: clips[n].name, score, photo, left: sum.left, lost: sum.lost });
        word.textContent = score >= .8 ? 'Clean cut!' : score >= .5 ? 'It will do' : !play.length ? 'You cut the whole video' : sum.left / sum.bad > sum.lost / sum.good ? 'The bloopers are the video now' : 'You cut the good part'; word.className = 'word top show ' + (score >= .8 ? 'great' : score >= .5 ? '' : 'poor'); C.sfx(score >= .5 ? 'good' : 'bad'); sign.textContent = 'Your cut'; sign.className = 'sign go';
      }
      function finish() { const score = rounds.reduce((s, r) => s + r.score, 0) / rounds.length; state = 'over'; life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), rounds }); }

      life.loop(dt => {
        if (!scene || state === 'over') return; const c = clips[n];
        if (state === 'ready') { paint(c, 0); strip(); if ((wait -= dt) <= 0) { state = 'play'; C.sfx('tick'); } return; }
        if (state === 'replay') { wait -= dt; const span = Math.max(1.5, Math.min(2.6, play.length * STEP / 4)), i = Math.min(play.length - 1, Math.floor((1 - Math.max(0, wait) / span) * play.length)); head = play.length ? play[Math.max(0, i)] : 0; paint(c, head); if (!play.length) { g.fillStyle = '#1b1433'; g.fillRect(0, 0, W, H); } strip(); if (wait <= -.5) next(); return; }
        at += dt; while (cut.length * STEP < at) cut.push(held); const s = segAt(c, at), bad = isBad(s);
        if (!forgiven(c, at)) { if (bad) { sum.bad += dt; if (!held) sum.left += dt; } else { sum.good += dt; if (held) sum.lost += dt; } }
        stage.classList.toggle('cutting', held); const say = bad ? s.line : s.kind === 'treat' ? '(good pet)' : ''; if (say) word.textContent = say; word.className = 'word top' + (say ? ' show' : ''); sign.textContent = held ? 'Cutting' : 'Keeping'; sign.className = 'sign ' + (held ? 'stop' : 'go'); paint(c, at); strip(); if (at >= c.total) endClip();
      });
      const hold = on => { if (on && !held && state === 'play') C.sfx('tick'); held = on; btn.classList.toggle('down', on); };
      for (const target of [btn, view]) { life.on(target, 'pointerdown', e => { e.preventDefault(); if (e.button) return; btn.focus({ preventScroll: true }); hold(true); }); life.on(target, 'contextmenu', e => e.preventDefault()); }
      for (const ev of ['pointerup', 'pointercancel', 'blur']) life.on(root, ev, () => hold(false));
      life.on(root, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && (e.target === document.body || host.contains(e.target))) { e.preventDefault(); hold(true); } }); life.on(root, 'keyup', e => { if (e.key === ' ' || e.key === 'Enter') hold(false); });
      next(); C.pic(o.place || 'city-park-afternoon').then(i => { scene = i; }).catch(e => { word.textContent = e.message; word.className = 'word top show poor'; });
      return { stop: () => life.stop(), hold, peek: () => ({ state, n, at, bad: state === 'play' && isBad(segAt(clips[n], at)), kind: segAt(clips[Math.min(n, 2)], at).kind, clips, rounds, sum }) };
    }
  };
})(window);
