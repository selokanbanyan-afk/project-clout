// Last Rep (content: Workout challenge). Our own game in the package's style. Hold to push, let go to breathe. Reps
// come fast while you're fresh and slow down as you tire; run out completely and you burn out (a forced rest, and the
// camera sees it). Hit the challenge's number before the clock runs out. The workout (o.topic) sets the moves and the
// number. SAFE TO EDIT (it is not the package).
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, any } = C;
  const W = 288, H = 216, STRIP = 16, SX = 76, FEET = 206, MID = W / 2;
  const WORK = {
    HIIT: { name: 'Jumping jacks', unit: 'reps', poses: ['cheer', 'stand'], goal: 26, hop: 6 },
    Yoga: { name: 'Sun salutations', unit: 'flows', poses: ['stretch', 'power'], goal: 14, hop: 0 },
    Running: { name: 'High knees', unit: 'steps', poses: ['runA', 'runB'], goal: 30, hop: 3 },
    Lifting: { name: 'Curls', unit: 'reps', poses: ['curlA', 'curlB'], goal: 22, hop: 0 },
    'Dance cardio': { name: 'Dance cardio', unit: 'moves', poses: ['bopA', 'bopB'], goal: 28, hop: 4 }
  };
  const CHAT = { push: ['LETS GOOO', 'beast mode', 'form check ✅', 'you got this'], rest: ['breathe…', 'shake it out', 'water break?'], burn: ['she\'s done 💀', 'ambulance emoji', 'that\'s the video'] };

  MG.lastRep = {
    id: 'rep', name: 'Last Rep',
    how: 'Hold to push, let go to breathe. Reps come faster while you\'re fresh. Run out completely and you burn out. Hit the number before the clock runs out.',
    tips: ['Rest before you\'re empty: fresh reps are faster reps.', 'A burnout costs time and looks bad on camera.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), topic = WORK[o.topic] ? o.topic : 'HIIT', K = WORK[topic];
      // Every workout is as hard as the others: the rate follows its number. Harder levels tire you faster.
      const GOAL = K.goal, TIME = 20, RATE = 2.6 * K.goal / 25, DRAIN = .3 + .06 * a, RECOVER = .34;
      const view = C.canvas(W, H + STRIP, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word top', ariaLive: 'polite' }), stage = el('div', { className: 'stage edit' }, view, word);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'Your workout, filming.');
      const title = el('b', { text: `${GOAL} ${K.name.toLowerCase()} in ${TIME} seconds` }), film = el('i'), count = el('span', { className: 'lcd' });
      const sign = el('span', { className: 'sign', ariaLive: 'polite' }), btn = el('button', { className: 'btn pri big hold', id: 'rep-push', text: 'Hold to push' });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief slim' }, el('div', {}, el('span', { className: 'cap', text: 'Workout challenge · ' + topic }), title, el('div', { className: 'film', title: 'Time left' }, film)), count), stage, el('div', { className: 'under split' }, sign, btn)));

      let scene = null, t = 0, held = false, stamina = 1, reps = 0, phase = 0, burnt = 0, burns = 0, chat = 0, over = false, drawn = -1, said = '';
      const kept = new Map(), person = (pose, face) => { const k = pose + face; if (!kept.has(k)) kept.set(k, C.person(me, { pose, expression: face })); return kept.get(k); };
      const say = (list, cls = '') => { const s = any(list); word.textContent = s; word.className = 'word top show ' + cls; chat = 1.4; };

      function paint() {
        g.drawImage(scene, -SX, 0);
        const pushing = held && burnt <= 0, tired = stamina < .3, pose = burnt > 0 ? 'sit' : pushing ? K.poses[Math.floor(phase * 2) % 2] : 'hips', face = burnt > 0 ? 'asleep' : pushing ? (tired ? 'angry' : 'hyped') : tired ? 'sad' : 'smile';
        const dy = pushing && K.hop ? -Math.round(Math.abs(Math.sin(phase * Math.PI)) * K.hop) : 0;
        C.shadow(g, MID, FEET, 22); g.drawImage(person(pose, face), MID - 64, FEET - 186 + dy);
        if (tired && pushing) for (let i = 0; i < 3; i++) { const y = (t * 34 + i * 11) % 26; g.fillStyle = '#7bd3ff'; g.fillRect(MID + (i - 1) * 15, FEET - 168 + y, 2, 3); }
        // the rep counter on screen, as the video will show it
        g.font = '700 22px Silkscreen, monospace'; g.textAlign = 'left'; g.fillStyle = '#1b1433'; g.fillText(`${reps}/${GOAL}`, 9, 31); g.fillStyle = reps >= GOAL ? '#ffe14d' : '#ffffff'; g.fillText(`${reps}/${GOAL}`, 8, 30);
        // stamina, with the burnout line
        g.fillStyle = '#1b1433'; g.fillRect(0, H, W, STRIP); const L = W - 16; g.fillStyle = '#46527a'; g.fillRect(8, H + 4, L, 8);
        const sx = Math.round(stamina * L); g.fillStyle = stamina > .55 ? '#3fce8c' : stamina > .25 ? '#ffe14d' : '#ff5a4a'; g.fillRect(8, H + 4, sx, 8); g.fillStyle = '#fff'; g.fillRect(8 + sx - 1, H + 2, 3, 12);
      }
      function finish(won) {
        if (over) return; over = true; held = false; btn.classList.remove('down'); btn.disabled = true;
        const score = clamp(.8 * Math.min(1, reps / GOAL) + (won ? .2 * (1 - t / TIME) / .35 : 0) - .12 * burns, 0, 1);
        word.textContent = won ? (burns ? 'Done. Barely.' : 'Challenge complete!') : 'Out of time'; word.className = 'word top show ' + (score >= .8 ? 'great' : score >= .5 ? '' : 'poor'); C.sfx(won ? 'win' : 'bad');
        life.after(1.2, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), reps, goal: GOAL, burns, topic }); });
      }

      life.loop(dt => {
        if (!scene || over) return; t += dt; if (chat > 0 && (chat -= dt) <= 0) word.className = 'word top';
        if (burnt > 0) { burnt -= dt; stamina = Math.min(1, stamina + RECOVER * .6 * dt); if (burnt <= 0) { sign.textContent = 'Breathe'; sign.className = 'sign warn'; } }
        else if (held) {
          const before = Math.floor(phase); phase += dt * RATE * (.35 + .85 * stamina); if (Math.floor(phase) > before) { reps++; C.sfx('tick'); if (reps % 6 === 0) say(CHAT.push, 'great'); }
          stamina -= DRAIN * dt; sign.textContent = stamina < .25 ? 'Burning' : 'Pushing'; sign.className = 'sign ' + (stamina < .25 ? 'stop' : 'go');
          if (stamina <= 0) { stamina = 0; burnt = 2; burns++; held = false; btn.classList.remove('down'); sign.textContent = 'Burnt out'; sign.className = 'sign stop'; say(CHAT.burn, 'poor'); C.sfx('bad'); }
        } else { stamina = Math.min(1, stamina + RECOVER * dt); if (said !== 'rest' && t > .5) { said = 'rest'; } sign.textContent = 'Breathe'; sign.className = 'sign warn'; }
        if (held) said = '';
        count.textContent = `${reps}/${GOAL}`; const left = 1 - t / TIME; film.style.width = Math.max(0, left * 100) + '%'; film.className = left < .3 ? 'low' : '';
        if (reps >= GOAL) finish(true); else if (left <= 0) finish(false);
        const f = Math.floor(t * 24); if (f !== drawn) { drawn = f; paint(); }
      });
      const hold = on => { if (over) return; if (on && burnt > 0) return; held = on; btn.classList.toggle('down', on); if (!on && t > 1 && stamina < .5) say(CHAT.rest); };
      for (const target of [btn, view]) { life.on(target, 'pointerdown', e => { e.preventDefault(); if (e.button) return; btn.focus({ preventScroll: true }); hold(true); }); life.on(target, 'contextmenu', e => e.preventDefault()); }
      for (const ev of ['pointerup', 'pointercancel', 'blur']) life.on(root, ev, () => { if (held) hold(false); });
      life.on(root, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.target === document.body || host.contains(e.target))) { e.preventDefault(); hold(true); } });
      life.on(root, 'keyup', e => { if (e.key === ' ' || e.key === 'Enter') hold(false); });
      count.textContent = `0/${GOAL}`; sign.textContent = 'Ready'; sign.className = 'sign warn';
      C.pic(o.place || 'public-park-day').then(i => { scene = i; paint(); }).catch(e => { word.textContent = e.message; word.className = 'word top show poor'; });
      return { stop: () => life.stop(), hold, peek: () => ({ t, reps, goal: GOAL, stamina, burns, burnt, over }) };
    }
  };
})(window);
