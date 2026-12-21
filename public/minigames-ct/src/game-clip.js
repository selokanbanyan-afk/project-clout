// Clip That (content: Funny game clip). Our own game in the package's style. You're streaming a game with your face
// in the corner. Something funny happens when nobody expects it. The Clip button saves the last few seconds, so clip
// AFTER the moment: wait for your reaction to finish, but not so long that the moment slides out of the replay.
// Near-misses that nobody reacts to are not the moment. The genre (o.topic) sets the game's look and its moments.
// SAFE TO EDIT (it is not the package).
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any } = C;
  const W = 288, H = 216, STRIP = 18, GROUND = 168, HERO = 70, INK = '#2d2438';
  // sky, far, ground, hero, hazard; the moments the genre has
  const GENRE = {
    Horror: { sky: '#120c22', far: '#2a2147', ground: '#3b3355', hero: '#e6eaf6', hazard: '#6d102c', moments: ['ghost', 'pit'], say: 'JUMP SCARE' },
    Cozy: { sky: '#bfe0fb', far: '#a1d765', ground: '#6fb54a', hero: '#ff9abf', hazard: '#f7b92c', moments: ['chickens', 'pit'], say: 'CHICKEN STAMPEDE' },
    Shooter: { sky: '#8fa4c4', far: '#63668c', ground: '#454569', hero: '#5bcaa9', hazard: '#d33344', moments: ['multi', 'pit'], say: 'TRIPLE KILL' },
    Speedrun: { sky: '#2b5cb0', far: '#4686de', ground: '#245c2c', hero: '#ffd858', hazard: '#d33344', moments: ['glitch', 'pit'], say: 'WALL CLIP' },
    Retro: { sky: '#0d2a16', far: '#1c4d2a', ground: '#2e7a3f', hero: '#a8f0b0', hazard: '#d3f2a0', moments: ['pit', 'glitch'], say: 'GAME OVER' },
    'Rage game': { sky: '#f25d5a', far: '#a31b38', ground: '#6d102c', hero: '#ffffff', hazard: '#1d1a33', moments: ['pit', 'pit'], say: 'RAGE QUIT' }
  };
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
        for (let s = 1.2; s < at + 6; s += rnd(1.1, 1.8)) if (Math.abs(s - at) > .9) hops.push(s);
        for (let i = 0; i < 1 + Math.round(a); i++) { const f = rnd(1.5, at + 4); if (Math.abs(f - at) > 1.6) fakes.push(f); }
        plan = { kind, at, hops, fakes };
      }
      const ev = s => plan.at <= s && s < plan.at + 1;

      function paintGame(s, gx) {   // the game screen at time s (pure: the replay draws the past)
        const k = s - plan.at, dead = plan.kind === 'pit' && k > .3 && k < 1.8, run = s * 60;
        g.fillStyle = G.sky; g.fillRect(0, 0, W, H); g.fillStyle = G.far; for (let i = -1; i < 6; i++) { const bx = Math.round(i * 64 - (run * .3) % 64); g.fillRect(bx, GROUND - 46 - (i * 37 % 3) * 10, 40, 60); }
        g.fillStyle = G.ground; g.fillRect(0, GROUND, W, H - GROUND); g.fillStyle = INK; g.fillRect(0, GROUND, W, 2);
        for (let i = -1; i < 12; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(Math.round(i * 28 - run % 28), GROUND + 8, 12, 3); }
        let hy = 0; for (const h of plan.hops) { const d = s - h; if (d > -.35 && d < .35) hy = Math.max(hy, 30 * (1 - (d / .35) ** 2)); const ox = HERO + (h - s) * 60; if (ox > -20 && ox < W + 20) { g.fillStyle = G.hazard; g.fillRect(Math.round(ox) - 5, GROUND - 12, 10, 12); g.fillStyle = INK; g.fillRect(Math.round(ox) - 5, GROUND - 12, 10, 2); } }
        let nearMiss = false; for (const f of plan.fakes) { const d = s - f; if (d > -.3 && d < .4) { nearMiss = true; hy = Math.max(hy, 18 * (1 - (d / .35) ** 2)); const ox = HERO + (f - s) * 60; g.fillStyle = G.hazard; g.fillRect(Math.round(ox) - 7, GROUND - 22, 14, 22); } }
        let heroX = HERO, heroY = GROUND - hy, hero = G.hero, flick = false;
        if (plan.kind === 'pit') { const ox = HERO + (plan.at + .3 - s) * 60; g.fillStyle = G.sky; g.fillRect(Math.round(ox) - 14, GROUND, 28, H - GROUND); if (k > .3) { heroX = Math.round(ox); heroY = GROUND + Math.min(60, (k - .3) * 90); } }
        if (plan.kind === 'ghost' && k > 0 && k < 1.2) { const z = Math.min(1, k * 4); C.oval(g, W / 2, H / 2 - 10, 70 * z, 80 * z, '#f8f9fe'); C.oval(g, W / 2 - 22 * z, H / 2 - 24, 10 * z, 14 * z, INK); C.oval(g, W / 2 + 22 * z, H / 2 - 24, 10 * z, 14 * z, INK); C.oval(g, W / 2, H / 2 + 20, 18 * z, 22 * z, INK); }
        if (plan.kind === 'chickens' && k > -.4 && k < 2.4) for (let i = 0; i < 9; i++) { const cx = W + 30 - (k + .4) * 190 + i * 22, cy = GROUND - 10 - Math.abs(Math.sin(s * 12 + i)) * 8; C.oval(g, cx, cy, 8, 7, '#ffffff'); g.fillStyle = '#d33344'; g.fillRect(Math.round(cx) - 2, Math.round(cy) - 10, 4, 3); g.fillStyle = '#f7b92c'; g.fillRect(Math.round(cx) - 10, Math.round(cy) - 2, 3, 2); }
        if (plan.kind === 'multi' && k > 0 && k < 1.6) for (let i = 0; i < 3; i++) { const bx = 150 + i * 40, kk = clamp((k - i * .18) * 3, 0, 1); C.oval(g, bx, GROUND - 16, 6 + 16 * kk, 6 + 16 * kk, kk < 1 ? '#ffd858' : 'rgba(0,0,0,0)'); }
        if (plan.kind === 'glitch' && k > 0 && k < 1) { flick = Math.floor(s * 30) % 2 === 0; g.fillStyle = G.far; g.fillRect(HERO + 6, GROUND - 60, 16, 60); heroX = HERO + 14 + k * 30; }
        if (!dead || heroY < H) { const hx = Math.round(heroX), hyy = Math.round(heroY); if (!flick) { g.fillStyle = INK; g.fillRect(hx - 7, hyy - 23, 14, 23); g.fillStyle = hero; g.fillRect(hx - 6, hyy - 22, 12, 21); g.fillStyle = INK; g.fillRect(hx + 1, hyy - 18, 2, 3); } }
        if (k > .1 && k < 1.6) { g.font = '700 14px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText(G.say, W / 2 + 1, 37); g.fillStyle = '#ffe14d'; g.fillText(G.say, W / 2, 36); }
        // the facecam: you react a moment after the moment, never to a near-miss
        const r = s - plan.at - .15, ex = r > 0 && r < REACTION ? REACT[plan.kind][0] : nearMiss ? 'smile' : 'calm';
        g.fillStyle = INK; g.fillRect(W - 66, H - 66, 62, 62); g.fillStyle = '#bfe0fb'; g.fillRect(W - 63, H - 63, 56, 56); g.drawImage(face(ex), W - 63, H - 63); g.fillStyle = '#ff5a4a'; g.fillRect(W - 62, H - 62, 5, 5);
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
        const c = C.canvas(96, 72, 'px'); paintGame(plan.at + .5, 0); c.getContext('2d').drawImage(view, 0, 0, W, H, 0, 0, 96, 72);
        const slot = tray.children[n]; slot.className = 'polaroid' + (score >= .8 ? ' great' : ''); slot.replaceChildren(c, el('span', { text: say }));
      }
      function finish() { state = 'over'; const score = rounds.reduce((s, r) => s + r.score, 0) / N; life.after(.2, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), rounds, genre }); }); }

      life.loop(dt => {
        if (state === 'over' || state === 'load') return;
        if (state === 'after') { if ((wait -= dt) <= 0) next(); return; }
        t += dt; if (t > plan.at + 1 + REACTION + SPAN + .6) { settle(0, 'Missed the moment'); return; }
        paintGame(t, 0); strip();
      });
      life.on(btn, 'click', clip); life.on(view, 'pointerdown', e => { e.preventDefault(); clip(); });
      life.on(root, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.target === document.body || host.contains(e.target))) { e.preventDefault(); clip(); } });
      document.fonts && document.fonts.load ? document.fonts.load('700 14px Silkscreen').finally(() => { next(); }) : next();
      return { stop: () => life.stop(), clip, peek: () => ({ state, n, t, at: plan && plan.at, span: SPAN, reaction: REACTION, rounds }) };
    }
  };
})(window);
