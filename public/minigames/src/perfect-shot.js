// Perfect Shot. Still one tap, as in the build. New: the client asks for a pose, the model keeps changing pose on a beat,
// the camera sways so they cross the frame once per beat, passers-by ruin photos and pets improve them.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any } = C;
  const VW = 240, VH = 180, SX = 220, FEET = 204, SWAY = 62, FRAME = { x: 54, y: 12, w: 132, h: 162 };

  const POSES = { heart_hands: ['Heart hands', 'happy'], peace: ['Peace sign', 'wink'], cheer: ['Cheer', 'hyped'], flex: ['Flex', 'smug'], finger_guns: ['Finger guns', 'wink'], hair_flip: ['Hair flip', 'smug'], blow_kiss: ['Blow a kiss', 'kiss'], point: ['Point', 'hyped'], salute: ['Salute', 'calm'], shrug: ['Shrug', 'silly'], wave: ['Wave', 'smile'], crossed: ['Arms crossed', 'pout'], hips: ['Hands on hips', 'smile'], think: ['Deep in thought', 'bored'], clap: ['Clap', 'happy'], double_peace: ['Double peace', 'silly'] };
  // pairs that are easy to mix up; used as decoys when the level is high
  const NEAR = { peace: ['double_peace', 'salute'], double_peace: ['peace', 'cheer'], heart_hands: ['clap', 'crossed'], clap: ['heart_hands', 'think'], hips: ['crossed', 'shrug'], crossed: ['hips', 'think'], cheer: ['double_peace', 'flex'], flex: ['cheer', 'hips'], salute: ['hair_flip', 'peace'], hair_flip: ['salute', 'think'], think: ['blow_kiss', 'crossed'], blow_kiss: ['think', 'wave'], wave: ['salute', 'blow_kiss'], point: ['finger_guns', 'wave'], finger_guns: ['point', 'clap'], shrug: ['hips', 'wave'] };
  const PETS = [['capybara', 'classic', 'capybara'], ['duck', 'pekin', 'duck'], ['corgi', 'pembroke', 'corgi'], ['cat', 'tuxedo', 'cat'], ['penguin', null, 'penguin'], ['raccoon', null, 'raccoon']].map(([species, coat, n]) => ({ pet: coat ? { species, coat } : { species }, n }));

  MG.perfectShot = {
    id: 'shot', name: 'Perfect Shot',
    how: 'The client wants one pose per photo. Wait until the model strikes it in the middle of the frame, then tap once.',
    tips: ['A person in front spoils the photo.', 'A pet in the photo is a bonus.'],
    poses: POSES,
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), model = o.character || CT.characters.remi, place = o.place || 'city-park-afternoon', N = o.shots || 3, BEAT = 1.7 - .5 * a, LIMIT = 11, life = C.life(), S = CT.styles.neon;
      const view = C.canvas(VW, VH, 'px'), g = view.getContext('2d', { willReadFrequently: true }), clean = C.canvas(VW, VH), cg = clean.getContext('2d'), buf = C.canvas(S.canvas[0], S.canvas[1]), bg = buf.getContext('2d');
      const word = el('div', { className: 'word', ariaLive: 'polite' }), flash = el('div', { className: 'flash' }), stage = el('div', { className: 'stage shot' }, view, flash, word);
      const want = C.canvas(84, 84, 'px'), wantName = el('b'), count = el('span', { className: 'lcd' }), film = el('i'), tray = el('div', { className: 'tray' }, Array.from({ length: N }, (_, i) => el('div', { className: 'polaroid empty' }, el('span', { text: i + 1 })))), btn = el('button', { className: 'btn pri big', id: 'shot-take', text: 'Take the photo' });
      const card = el('div', { className: 'brief' }, want, el('div', {}, el('span', { className: 'cap', text: 'The client wants' }), wantName, el('div', { className: 'film', title: 'Daylight left for this photo' }, film)), count);
      host.replaceChildren(el('div', { className: 'game' }, card, stage, el('div', { className: 'under' }, tray, btn)));

      let scene = null, t = 0, shot = 0, start = 0, target = null, hold = 0, over = false, plan = [], bombers = [], spoiled = false, shown = null, from = null, t0 = 0, skel = null, drawn = -1; const results = [], used = [];
      const beatAt = s => Math.floor(s / BEAT), mid = n => (n + .5) * BEAT;
      // flat around the middle, so the model lingers in the frame at the top of each pose
      const sway = s => { const c = Math.cos(Math.PI * s / BEAT); return Math.sign(c) * Math.pow(Math.abs(c), 2.2) * SWAY + (a > .3 ? Math.sin(s * 2.3) * 5 * a : 0); };
      const decoy = prev => { const near = NEAR[target] || [], pool = Math.random() < a * .7 ? near : Object.keys(POSES); let p; do p = any(pool.length ? pool : Object.keys(POSES)); while (p === target || (p === prev && pool.length > 1)); return p; };

      function brief() {
        const now = beatAt(t); start = t; target = any(Object.keys(POSES).filter(p => !used.includes(p) && p !== plan[now])); used.push(target); plan.length = now + 1; spoiled = false;
        let next = now + 3 + (Math.random() * 2 | 0);
        for (let n = now + 1; n < now + LIMIT + 3; n++) { if (n === next) { plan[n] = target; next += 2 + (Math.random() * 2 | 0); visitor(n, true); } else { plan[n] = decoy(plan[n - 1]); if (Math.random() < .12) visitor(n, false); } }
        wantName.textContent = POSES[target][0]; count.textContent = `${shot + 1}/${N}`; const w = want.getContext('2d'); w.clearRect(0, 0, 84, 84); w.drawImage(C.person(model, { pose: target, expression: POSES[target][1] }), 22, 22, 84, 84, 0, 0, 84, 84); C.sfx('clue');
      }
      // someone crosses in front around beat n. Never twice in a row on the wanted pose, so every photo can be clean.
      function visitor(n, wanted) {
        const r = Math.random(), person = r < (wanted ? .2 + .3 * a : .5) && !(wanted && spoiled), pet = !person && Math.random() < .28; if (wanted) spoiled = person; if (!person && !pet) return;
        const v = person ? 78 : 56, tc = mid(n) + rnd(-.15, .15), lead = 215 / v; if (tc - lead < t) { if (wanted && person) spoiled = false; return; }
        const who = person ? any(Object.values(C.cast)) : any(PETS); bombers.push({ person, who, v, tc, dir: Math.random() < .5 ? 1 : -1, sheet: person ? [] : null });
      }
      const bx = b => SX + b.dir * b.v * (t - b.tc);

      function drawModel(ctx, x, y) {
        const p = plan[beatAt(t)] || 'stand', f = Math.floor(t * 20);
        if (f !== drawn) { drawn = f; let s = CT.solve(S, model, p, t); if (p !== shown) { from = skel; t0 = t; shown = p; } const k = (t - t0) / .2; if (from && k < 1) s = CT.mix(from, s, k * k * (3 - 2 * k)); skel = s; const r = CT.render(model, { style: 'neon', skeleton: s, expression: POSES[p] ? POSES[p][1] : 'calm', blink: t % 3.9 < .12 }); bg.putImageData(new ImageData(r.data, r.width, r.height), 0, 0); }
        C.shadow(ctx, x, y, 22); ctx.drawImage(buf, Math.round(x) - S.cx, Math.round(y) - S.ground);
      }
      function drawVisitor(ctx, b, ox, oy) {
        const x = bx(b) - ox; if (b.person) { const i = Math.floor(((t * b.v / CT.stride) % 1 + 1) % 1 * 10); const s = b.sheet[i] || (b.sheet[i] = C.walker(b.who.look, { dir: b.dir, phase: i / 10 })); ctx.drawImage(s, Math.round(x) - 77, Math.round(226 - oy) - 223, 154, 230); }
        else { C.shadow(ctx, x, 212 - oy, 20); ctx.drawImage(C.pet(b.who.pet, { anim: 'walk', t, flip: b.dir > 0 }), Math.round(x) - 44, Math.round(212 - oy) - 86); }
      }
      function draw() {
        const off = sway(t), ox = Math.round(SX - VW / 2 - off), oy = Math.round(33 + Math.sin(t * 1.7) * 2);
        cg.drawImage(scene, ox, oy, VW, VH, 0, 0, VW, VH); drawModel(cg, SX - ox, FEET - oy); for (const b of bombers) if (Math.abs(bx(b) - SX) < 220) drawVisitor(cg, b, ox, oy);
        g.drawImage(clean, 0, 0); const good = Math.abs(off) < 9; g.fillStyle = 'rgba(20,12,40,.42)'; g.fillRect(0, 0, VW, FRAME.y); g.fillRect(0, FRAME.y + FRAME.h, VW, VH); g.fillRect(0, FRAME.y, FRAME.x, FRAME.h); g.fillRect(FRAME.x + FRAME.w, FRAME.y, VW, FRAME.h);
        g.fillStyle = good ? '#ffe14d' : '#ffffff'; for (const [x, y, sx, sy] of [[FRAME.x, FRAME.y, 1, 1], [FRAME.x + FRAME.w, FRAME.y, -1, 1], [FRAME.x, FRAME.y + FRAME.h, 1, -1], [FRAME.x + FRAME.w, FRAME.y + FRAME.h, -1, -1]]) { g.fillRect(sx > 0 ? x : x - 14, sy > 0 ? y : y - 2, 14, 2); g.fillRect(sx > 0 ? x : x - 2, sy > 0 ? y : y - 14, 2, 14); }
      }
      function photo() { const c = C.canvas(FRAME.w, FRAME.h, 'px'); c.getContext('2d').drawImage(clean, -FRAME.x, -FRAME.y); return c; }
      function keep(r) {
        results.push(r); const slot = tray.children[shot]; slot.className = 'polaroid' + (r.score >= .8 ? ' great' : ''); slot.replaceChildren(r.photo, el('span', { text: r.say })); word.textContent = r.say; word.className = 'word show ' + (r.score >= .8 ? 'great' : r.score >= .5 ? 'ok' : 'poor'); shot++; hold = 1.25; C.sfx(r.score >= .5 ? 'good' : 'bad');
      }
      function take() {
        if (hold > 0 || over || !scene || !target) return; const off = Math.abs(sway(t)), framed = clamp(1 - Math.max(0, off - 7) / (42 - 10 * a), 0, 1), match = plan[beatAt(t)] === target, inFront = bombers.filter(b => Math.abs(bx(b) - SX) < (b.person ? 30 : 46)), person = inFront.find(b => b.person), pet = inFront.find(b => !b.person);
        C.sfx('shutter'); flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); draw();
        const score = clamp((match ? .4 + .6 * framed : .25 * framed) - (person ? .4 : 0) + (pet && match ? .15 : 0), 0, 1);
        const say = person ? `${person.who.name} walked in` : !match ? 'Wrong pose' : framed < .35 ? 'Mostly scenery' : pet ? `With a ${pet.who.n}!` : framed > .9 ? 'Perfect' : framed > .6 ? 'Good frame' : 'A bit off-centre';
        keep({ score, say, pose: target, match, framed, pet: !!pet, photo: photo() });
      }
      function finish() { over = true; const score = results.reduce((s, r) => s + r.score, 0) / N; life.after(.2, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), shots: results, place }); }); }

      life.loop(dt => {
        if (!scene || over) return;
        if (hold > 0) { hold -= dt; if (hold <= 0) { word.className = 'word'; if (shot >= N) finish(); else brief(); } return; }   // the picture freezes while the photo develops
        t += dt; bombers = bombers.filter(b => t - b.tc < 4); const left = 1 - (t - start) / (LIMIT * BEAT); film.style.width = Math.max(0, left * 100) + '%'; film.className = left < .3 ? 'low' : '';
        draw(); if (left <= 0) keep({ score: 0, say: 'Lost the light', pose: target, match: false, framed: 0, pet: false, photo: photo() });
      });
      life.on(btn, 'click', take); life.on(view, 'pointerdown', e => { e.preventDefault(); take(); });
      life.on(root, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.target === document.body || host.contains(e.target))) { e.preventDefault(); take(); } });
      C.pic(place).then(i => { scene = i; brief(); draw(); }).catch(e => { word.textContent = e.message; word.className = 'word show poor'; });
      return { stop: () => life.stop(), peek: () => ({ t, shot, target, pose: plan[beatAt(t)], off: sway(t), hold, over, results, ready: !!scene, person: bombers.some(b => b.person && Math.abs(bx(b) - SX) < 30) }), take };
    }
  };
})(window);
