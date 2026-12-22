// Clip That (content: Funny game clip). Our own game in the package's style. You're streaming a game with your face
// in the corner. Something funny happens when nobody expects it. The Clip button saves the last few seconds, so clip
// AFTER the moment: wait for your reaction to finish, but not so long that the moment slides out of the replay.
// Near-misses that nobody reacts to are not the moment. The genre (o.topic) sets the game's look and its moments.
// SAFE TO EDIT (it is not the package).
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any } = C;
  const W = 288, H = 216, STRIP = 18, GROUND = 164, HERO = 76, SPEED = 110, INK = '#2d2438';
  // sky, far, ground, hero, hazard; the moments the genre has
  const GENRE = {
    Horror: { glow: '#e6eaf6', top: '#8d69d2', sky: '#120c22', far: '#2a2147', ground: '#3b3355', hazard: '#6d102c', moments: ['ghost', 'pit'], say: 'JUMP SCARE' },
    Cozy: { glow: '#fff1a6', top: '#d3f2a0', round: true, sky: '#bfe0fb', far: '#a1d765', ground: '#6fb54a', hazard: '#f7b92c', moments: ['chickens', 'pit'], say: 'CHICKEN STAMPEDE' },
    Shooter: { glow: '#ffd8a5', top: '#9197ba', sky: '#8fa4c4', far: '#63668c', ground: '#454569', hazard: '#d33344', moments: ['multi', 'pit'], say: 'TRIPLE KILL' },
    Speedrun: { glow: '#c0deff', top: '#6fb54a', round: true, sky: '#2b5cb0', far: '#4686de', ground: '#245c2c', hazard: '#d33344', moments: ['glitch', 'pit'], say: 'WALL CLIP' },
    Retro: { glow: '#a8f0b0', top: '#a1d765', sky: '#0d2a16', far: '#1c4d2a', ground: '#2e7a3f', hazard: '#d3f2a0', moments: ['pit', 'glitch'], say: 'GAME OVER' },
    'Rage game': { glow: '#ffd858', top: '#ff9d92', sky: '#f25d5a', far: '#a31b38', ground: '#6d102c', hazard: '#1d1a33', moments: ['pit', 'pit'], say: 'RAGE QUIT' }
  };
  const SAY = { pit: 'GAME OVER', glitch: 'WALL CLIP' };
  const REACT = { ghost: ['shocked', 'Your scream'], pit: ['angry', 'Your rage'], chickens: ['silly', 'Your laugh'], multi: ['hyped', 'Your hype'], glitch: ['shocked', 'Your disbelief'] };

  MG.gameClip = {
    id: 'clip', name: 'Clip That',
    how: 'Something funny will happen. The Clip button saves the last few seconds, so clip after the moment and your reaction, before they slide out of the replay.',
    tips: ['A near-miss nobody reacts to is not the moment.', 'Your face in the corner tells you when it happened.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), genre = GENRE[o.topic] ? o.topic : 'Retro', G = GENRE[genre], N = 3;
      const SPAN = 4.6 - 1.1 * a, BUFFER = 10, REACTION = 1.3, MARKS = a < .5;
      const view = C.canvas(W, H + STRIP, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word top', ariaLive: 'polite' }), flash = el('div', { className: 'flash' }), stage = el('div', { className: 'stage edit' }, view, flash, word);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'Your stream: the game, and your face in the corner.');
      const title = el('b', { text: 'Clip the funny moment' }), where = el('span', { className: 'lcd' });
      const tray = el('div', { className: 'tray' }, Array.from({ length: N }, (_, i) => el('div', { className: 'polaroid empty' }, el('span', { text: i + 1 })))), btn = el('button', { className: 'btn pri big', id: 'clip-it', text: 'Clip it' });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief slim' }, el('div', {}, el('span', { className: 'cap', text: 'Funny game clip · ' + genre }), title), where), stage, el('div', { className: 'under' }, tray, btn)));

      let n = -1, t = 0, state = 'load', plan = null, wait = 0, x = 0; const rounds = [], faces = new Map();
      const face = ex => { if (!faces.has(ex)) { const s = C.person(me, { expression: ex }), c = C.canvas(56, 56); c.getContext('2d').drawImage(s, 36, 18, 56, 56, 0, 0, 56, 56); faces.set(ex, c); } return faces.get(ex); };

      // A round: obstacles to hop, one or two near-misses, and the moment at a time nobody can guess.
      function next() {
        n++; if (n >= N) return finish(); t = 0; x = 0; state = 'play'; where.textContent = `${n + 1}/${N}`; word.className = 'word top';
        const kind = G.moments[n % G.moments.length], at = rnd(4.5, 8.5 - a), hops = [], fakes = [];
        for (let s = 1.2; s < at + 6; s += rnd(1.1, 1.8)) if (Math.abs(s - at) > 1.2) hops.push(s);
        for (let i = 0; i < 1 + Math.round(a); i++) { const f = rnd(1.5, at + 4); if (Math.abs(f - at) > 1.6 && hops.every(h => Math.abs(h - f) > .8)) fakes.push(f); }
        plan = { kind, at, hops, fakes };
      }
      const ev = s => plan.at <= s && s < plan.at + 1;

      const pet = o.pet || { species: 'cat', coat: Object.keys(CT.pets.cat.coats)[0] };
      function paintGame(s) {   // the game screen at time s (pure: the replay draws the past)
        const k = s - plan.at, run = s * SPEED, box = MG.kit.panel;
        // sky, a moon or sun, two rows of scenery, then blocks to run on
        g.fillStyle = G.sky; g.fillRect(0, 0, W, H); C.oval(g, 214, 44, 17, 17, G.glow); g.fillStyle = G.far; for (let i = -1; i < 6; i++) { const bx = Math.round(i * 70 - (run * .2) % 70), h = 34 + (((i + Math.floor(run * .2 / 70)) * 37 % 5 + 5) % 5) * 9; if (G.round) C.oval(g, bx + 30, GROUND + 6, 46, h + 8, G.far); else { g.fillRect(bx, GROUND - h, 42, h); g.fillRect(bx + 14, GROUND - h - 8, 14, 8); } }
        for (let i = -1; i < 12; i++) { const bx = Math.round(i * 32 - run % 32); g.fillStyle = INK; g.fillRect(bx, GROUND, 32, H - GROUND); g.fillStyle = G.ground; g.fillRect(bx + 1, GROUND + 9, 30, 16); g.fillRect(bx - 15, GROUND + 26, 30, 16); g.fillRect(bx + 17, GROUND + 26, 14, 16); g.fillStyle = G.top; g.fillRect(bx, GROUND + 1, 32, 7); }
        let hy = 0; const hop = (d, h) => { if (d > -.38 && d < .38) hy = Math.max(hy, h * (1 - (d / .38) ** 2)); }, spike = (ox, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < h; j++) { const w = Math.ceil((j + 1) / h * 7); g.fillStyle = INK; g.fillRect(Math.round(ox) - 14 + i * 14 + 7 - w, GROUND - h + j, w * 2, 1); if (w > 1) { g.fillStyle = G.hazard; g.fillRect(Math.round(ox) - 14 + i * 14 + 8 - w, GROUND - h + j, w * 2 - 2, 1); } } };
        for (const h of plan.hops) { hop(s - h, 40); const ox = HERO + (h - s) * SPEED; if (ox > -20 && ox < W + 20) spike(ox, 15); }
        let nearMiss = false; for (const f of plan.fakes) { const d = s - f; hop(d, 34); if (d > -.3 && d < .45) nearMiss = true; const ox = HERO + (f - s) * SPEED; if (ox > -20 && ox < W + 20) spike(ox, 27); if (d > 0 && d < .5) { g.fillStyle = '#fff'; for (const [i, j] of [[-34, -50], [-38, -40], [30, -52]]) g.fillRect(HERO + i, GROUND + j - 20, 6, 3); } }
        let hx = HERO, y = GROUND - hy, gone = false;
        if (plan.kind === 'pit') { const ox = HERO + (plan.at + .3 - s) * SPEED; g.fillStyle = INK; g.fillRect(Math.round(ox) - 34, GROUND, 68, H - GROUND); g.fillStyle = G.sky; g.fillRect(Math.round(ox) - 31, GROUND, 62, H - GROUND); if (k > .3) { hx = Math.round(ox); y = GROUND + (k - .3) * (k - .3) * 420 - 24 * Math.sin(Math.min(1, (k - .3) * 4) * Math.PI); gone = y > H + 70; } }
        if (plan.kind === 'glitch' && k > 0) { const w = HERO + 44 - k * SPEED * (k < 1.2 ? .3 : 1); if (w > -40) { box(g, w, GROUND - 66, 30, 66, G.far, G.top); g.fillStyle = INK; for (const j of [16, 32, 48]) g.fillRect(Math.round(w) + 2, GROUND - 66 + j, 26, 2); } if (k < 1.3) { hx = HERO + 10; y -= Math.floor(s * 20) % 4 * 13; } }
        if (!gone) { const sprite = C.pet(pet, { anim: 'walk', t: s * 1.6, flip: true, mood: plan.kind === 'glitch' && k > 0 && k < 1.3 ? 'happy' : 'calm' }); if (plan.kind === 'glitch' && k > 0 && k < 1.3) for (let j = 0; j < sprite.height; j += 8) g.drawImage(sprite, 0, j, sprite.width, 8, Math.round(hx - sprite.width / 2 + Math.sin(j + Math.floor(s * 24)) * 7), Math.round(y - sprite.height + 6 + j), sprite.width, 8); else g.drawImage(sprite, Math.round(hx - sprite.width / 2), Math.round(y - sprite.height + 6)); }
        if (plan.kind === 'ghost' && k > 0 && k < 1.3) { const z = Math.min(1, k * 5), cx = 132, cy = 104 + Math.round((1 - z) * 90); g.save(); g.beginPath(); g.rect(0, 0, W, GROUND); g.clip(); C.oval(g, cx, cy, 45, 47, INK); g.fillStyle = INK; g.fillRect(cx - 45, cy, 90, 54); C.oval(g, cx, cy, 43, 45, '#f8f9fe'); g.fillStyle = '#f8f9fe'; g.fillRect(cx - 43, cy, 86, 50); for (let i = 0; i < 4; i++) C.oval(g, cx - 33 + i * 22, cy + 52, 8, 7, i % 2 ? INK : '#f8f9fe'); C.oval(g, cx - 17, cy - 8, 8, 11, INK); C.oval(g, cx + 17, cy - 8, 8, 11, INK); C.oval(g, cx, cy + 20, 12, 14, '#a31b38'); C.oval(g, cx - 15, cy - 12, 2, 3, '#fff'); C.oval(g, cx + 19, cy - 12, 2, 3, '#fff'); g.restore(); }
        if (plan.kind === 'chickens' && k > -.3 && k < 2.6) for (let i = 0; i < 8; i++) { const cx = Math.round(W + 30 - (k + .3) * 210 + i * 34), cy = Math.round(GROUND - 13 - Math.abs(Math.sin(s * 12 + i)) * 12); C.oval(g, cx, cy, 14, 11, INK); C.oval(g, cx, cy, 12, 9, '#fff'); C.oval(g, cx - 10, cy - 10, 8, 8, INK); C.oval(g, cx - 10, cy - 10, 6, 6, '#fff'); g.fillStyle = '#d33344'; g.fillRect(cx - 13, cy - 20, 7, 5); g.fillStyle = '#f7b92c'; g.fillRect(cx - 21, cy - 11, 6, 4); g.fillRect(cx - 4, cy + 9, 3, 6); g.fillRect(cx + 3, cy + 9, 3, 6); g.fillStyle = INK; g.fillRect(cx - 13, cy - 12, 2, 3); }
        if (plan.kind === 'multi' && k > -1.2 && k < 1.8) for (let i = 0; i < 3; i++) { const bx = 136 + i * 28, kk = (k - i * .18) * 3; if (kk < 0) { C.oval(g, bx, GROUND - 14, 13, 14, INK); C.oval(g, bx, GROUND - 14, 11, 12, G.hazard); g.fillStyle = '#fff'; g.fillRect(bx - 6, GROUND - 19, 4, 5); g.fillRect(bx + 2, GROUND - 19, 4, 5); } else if (kk < 1) { C.oval(g, bx, GROUND - 16, 9 + 11 * kk, 9 + 11 * kk, '#ef7f2d'); C.oval(g, bx, GROUND - 16, 5 + 9 * kk, 5 + 9 * kk, '#ffd858'); } }
        if (k > .15 && k < 1.7) { g.font = '700 14px Silkscreen, monospace'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const w = Math.ceil(g.measureText(G.moments[0] === plan.kind ? G.say : SAY[plan.kind]).width) + 20; box(g, 10, 10, w, 26, '#ffe14d', '#fff'); g.fillStyle = INK; g.fillText(G.moments[0] === plan.kind ? G.say : SAY[plan.kind], 20, 28); }
        // the facecam: you react a moment after the moment, never to a near-miss
        const r = s - plan.at - .15, ex = r > 0 && r < REACTION ? REACT[plan.kind][0] : nearMiss ? 'smile' : 'calm', shake = r > 0 && r < .5 ? Math.round(Math.sin(r * 60) * 2) : 0;
        box(g, W - 70 + shake, H - 70, 64, 64, '#bfe0fb', '#fff'); g.drawImage(face(ex), W - 66 + shake, H - 66); g.fillStyle = '#ff5a4a'; g.fillRect(W - 64 + shake, H - 64, 6, 6);
      }
      function strip() {   // the replay buffer: the last few seconds the Clip button keeps
        const k = W / BUFFER, now = t; g.fillStyle = '#1b1433'; g.fillRect(0, H, W, STRIP); g.fillStyle = '#46527a'; g.fillRect(0, H + 5, W, 8);
        g.fillStyle = 'rgba(255,225,77,.35)'; g.fillRect(W - Math.round(SPAN * k), H + 3, Math.round(SPAN * k), 12); g.fillStyle = '#ffe14d'; g.fillRect(W - Math.round(SPAN * k), H + 2, 2, 14);
        if (MARKS && now > plan.at) { const mx = Math.round(W - (now - plan.at) * k); g.fillStyle = '#ff5a4a'; g.fillRect(mx, H + 5, Math.round((1 + REACTION) * k), 8); }
        g.fillStyle = '#fff'; g.fillRect(W - 2, H + 2, 2, 14);
      }
      function clip() {
        if (state !== 'play') return; C.sfx('shutter'); flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
        const from = t - SPAN, s0 = plan.at, s1 = plan.at + 1 + REACTION, got = clamp((Math.min(t, s1) - Math.max(from, s0)) / (s1 - s0), 0, 1);
        settle(got, got >= .95 ? 'Clipped it all' : got >= .6 ? (t < s1 ? 'Cut off the reaction' : 'Cut off the start') : t < s0 ? 'Nothing happened yet' : t < s1 ? 'Too soon' : 'It slid out of the replay');
      }
      function settle(score, say) {
        state = 'after'; wait = 1.6; rounds.push({ kind: plan.kind, score, say }); word.textContent = say; word.className = 'word top show ' + (score >= .8 ? 'great' : score >= .5 ? '' : 'poor'); C.sfx(score >= .5 ? 'good' : 'bad');
        const c = C.canvas(96, 72, 'px'); paintGame(plan.at + .5); c.getContext('2d').drawImage(view, 0, 0, W, H, 0, 0, 96, 72);
        const slot = tray.children[n]; slot.className = 'polaroid' + (score >= .8 ? ' great' : ''); slot.replaceChildren(c, el('span', { text: say }));
      }
      function finish() { state = 'over'; const score = rounds.reduce((s, r) => s + r.score, 0) / N; life.after(.2, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), rounds, genre }); }); }

      life.loop(dt => {
        if (state === 'over' || state === 'load') return;
        if (state === 'after') { if ((wait -= dt) <= 0) next(); return; }
        t += dt; if (t > plan.at + 1 + REACTION + SPAN + .6) { settle(0, 'Missed the moment'); return; }
        paintGame(t); strip();
      });
      life.on(btn, 'click', clip); life.on(view, 'pointerdown', e => { e.preventDefault(); clip(); });
      life.on(root, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.target === document.body || host.contains(e.target))) { e.preventDefault(); clip(); } });
      document.fonts && document.fonts.load ? document.fonts.load('700 14px Silkscreen').finally(() => { next(); }) : next();
      return { stop: () => life.stop(), clip, peek: () => ({ state, n, t, at: plan && plan.at, span: SPAN, reaction: REACTION, rounds }) };
    }
  };
})(window);
