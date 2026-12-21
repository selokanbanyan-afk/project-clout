// Gotcha (content: Prank video). Our own game in the package's style. Someone walks towards the setup. Spring the prank
// when they stand on the X, never while they're looking at the camera. Then shout "It's a prank!" when their reaction
// peaks: too soon spoils it, too late and the joke goes sour. Three people. The prank (o.topic) sets the setup; harsh
// pranks leave less time to make it right. SAFE TO EDIT (it is not the package).
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any, shuffle } = C;
  const W = 288, H = 216, SX = 76, FEET = 204, MX = 176, INK = '#2d2438';
  const PRANK = {
    Wholesome: { name: 'Surprise gift', react: ['happy', 'cheer'], sour: 'bored' },
    'Fake-out': { name: 'Fake spider', react: ['shocked', 'shrug'], sour: 'angry' },
    Food: { name: 'Sponge cake', react: ['shocked', 'hold'], sour: 'pout' },
    Scare: { name: 'Jump scare', react: ['shocked', 'cheer'], sour: 'angry' },
    Harsh: { name: 'Water bucket', react: ['shocked', 'shrug'], sour: 'sad' }
  };

  MG.gotcha = {
    id: 'prank', name: 'Gotcha',
    how: 'Spring the prank when they stand on the X, never while they look at the camera. Then reveal it while their reaction peaks.',
    tips: ['They stop, look around, sometimes straight at you. Wait.', 'Reveal too late and it isn\'t funny any more.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), topic = PRANK[o.topic] ? o.topic : 'Fake-out', K = PRANK[topic], N = 3;
      const PEAK = .5, WIN = (topic === 'Harsh' ? .75 : 1.1) - .35 * a;
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word top', ariaLive: 'polite' }), stage = el('div', { className: 'stage edit' }, view, word);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'The hidden camera.');
      const title = el('b', { text: K.name }), who = el('span', { className: 'cap' }), where = el('span', { className: 'lcd' }), sign = el('span', { className: 'sign', ariaLive: 'polite' });
      const btn = el('button', { className: 'btn pri big', id: 'prank-go', text: 'Go!' });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief slim' }, el('div', {}, el('span', { className: 'cap', text: 'Prank video · hidden camera' }), title, who), where), stage, el('div', { className: 'under split' }, sign, btn)));

      const people = shuffle(Object.values(C.cast)); let scene = null, n = -1, t = 0, plan = [], state = 'load', sprung = null, revealed = null, q = 0, wait = 0; const rounds = [], kept = new Map();
      const walker = (look, dir, i) => { const k = look.skin + dir + i; if (!kept.has(k)) kept.set(k, C.walker(look, { dir, phase: i / 10 })); return kept.get(k); };
      const person = (look, pose, face) => { const k = look.skin + JSON.stringify(look.hair) + pose + face; if (!kept.has(k)) kept.set(k, C.person(look, { pose, expression: face })); return kept.get(k); };

      // Their walk as pieces: walk from x0 to x1, look around (side to side), or glance at the camera.
      function next() {
        n++; if (n >= N) return finish(); const target = people[n % people.length]; who.textContent = 'Here comes ' + target.name; where.textContent = `${n + 1}/${N}`;
        t = 0; sprung = revealed = null; q = 0; state = 'play'; btn.textContent = 'Go!'; sign.textContent = 'Wait…'; sign.className = 'sign warn'; word.className = 'word top';
        plan = []; let at = 0, x = -50; const v = rnd(48, 70) + 20 * a, add = (mode, len, x1 = x, dir = 1) => { plan.push({ mode, t0: at, t1: at + len, x0: x, x1, dir }); at += len; x = x1; };
        const stops = [rnd(40, 90), MX - rnd(28, 46)]; if (Math.random() < .5 + .3 * a) stops.push(MX + rnd(-3, 3));
        for (const s of stops) { add('walk', Math.abs(s - x) / v, s); const r = Math.random(); if (r < .3 + .4 * a) { add('look', rnd(.4, .8), x, -1); add('glance', rnd(.5, .9) - .2 * a); } else add('look', rnd(.6, 1.1), x, Math.random() < .5 ? -1 : 1); }
        add('walk', (W + 60 - x) / v, W + 60); plan.target = target; plan.end = at;
      }
      const seg = s => plan.find(p => s < p.t1) || plan[plan.length - 1];
      const xAt = s => { const p = seg(s); return p.x0 + (p.x1 - p.x0) * clamp((s - p.t0) / Math.max(.001, p.t1 - p.t0), 0, 1); };

      function drawSetup(k) {   // k: seconds since the prank was sprung (or null)
        g.fillStyle = 'rgba(255,90,74,.75)'; for (let i = -6; i <= 6; i++) { g.fillRect(MX + i - 1, FEET + 2 + i * .5, 3, 2); g.fillRect(MX + i - 1, FEET + 2 - i * .5, 3, 2); }
        const s = k ?? -1;
        if (topic === 'Wholesome') { if (s < 0) { C.box(g, MX + 20, FEET - 22, 22, 22, INK); C.box(g, MX + 21, FEET - 21, 20, 20, '#ff9abf'); C.box(g, MX + 29, FEET - 21, 4, 20, '#ffd858'); } else for (let i = 0; i < 18; i++) { const c = ['#ffd858', '#ff9abf', '#5bcaa9', '#7bb3f5'][i % 4]; g.fillStyle = c; g.fillRect(Math.round(MX + 30 + Math.cos(i * 1.7) * s * 70), Math.round(FEET - 30 - Math.sin(i * 2.3) * s * 60 + s * s * 40), 3, 3); } }
        if (topic === 'Fake-out') { const y = s < 0 ? 0 : Math.min(FEET - 150, s * 500); g.fillStyle = '#cfd6ea'; g.fillRect(MX, 0, 1, y); if (s >= 0) { C.oval(g, MX, y + 4, 7, 6, INK); for (let i = -1; i <= 1; i += 2) for (let j = 0; j < 3; j++) g.fillRect(MX + i * (6 + j), y + j * 3, 5 * i, 1); } }
        if (topic === 'Food') { C.box(g, MX + 16, FEET - 30, 30, 4, INK); C.box(g, MX + 18, FEET - 26, 3, 26, INK); C.box(g, MX + 41, FEET - 26, 3, 26, INK); const sq = s < 0 ? 0 : Math.min(1, s * 5); C.box(g, MX + 20, FEET - 44 + sq * 8, 22, 14 - sq * 8, '#fae3bf'); C.box(g, MX + 20, FEET - 44 + sq * 8, 22, 4, '#ff9abf'); if (sq >= 1) for (let i = 0; i < 6; i++) { g.fillStyle = '#fff6e2'; g.fillRect(MX + 18 + i * 5, FEET - 40 + Math.sin(i) * 4 - s * 8, 3, 3); } }
        if (topic === 'Scare') { C.box(g, MX + 18, FEET - 34, 34, 34, INK); C.box(g, MX + 19, FEET - 33, 32, 32, '#b9783f'); C.box(g, MX + 19, FEET - 33, 32, 4, '#d59257'); }
        if (topic === 'Harsh') { const k2 = s < 0 ? 0 : Math.min(1, s * 4); g.save(); g.translate(MX - 4, 20); g.rotate(k2 * 2.2); C.box(g, -12, -10, 24, 20, INK); C.box(g, -11, -9, 22, 18, '#747a9d'); g.restore(); if (s > .15 && s < 1) { g.fillStyle = 'rgba(123,179,245,.8)'; g.fillRect(MX - 16, 30, 32, Math.min(FEET - 40, (s - .15) * 600)); } }
      }
      function paint() {
        g.drawImage(scene, -SX, 0); const target = plan.target.look, k = sprung == null ? null : t - sprung;
        drawSetup(k);
        let x = sprung == null ? xAt(t) : xAt(sprung); const p = seg(sprung ?? t);
        if (k != null) {
          const late = k > PEAK + WIN, sour = revealed == null ? late : revealed > PEAK + WIN, ok = revealed != null && !sour;
          const [face, pose] = ok && t - sprung > revealed + .2 ? ['happy', 'clap'] : sour && k > PEAK + WIN ? [K.sour, 'crossed'] : k > .08 ? K.react : ['calm', 'stand'], hop = k > .05 && k < .4 ? Math.round(-14 * Math.sin((k - .05) / .35 * Math.PI)) : 0;
          C.shadow(g, x, FEET, 22); g.drawImage(person(target, pose, face), Math.round(x) - 64, FEET - 186 + hop);
          if (topic === 'Scare' && k > 0) { const up = Math.min(1, k * 6); g.save(); g.beginPath(); g.rect(0, 0, W, FEET - 33); g.clip(); g.drawImage(person(me, 'cheer', 'hyped'), MX + 35 - 64, FEET - 186 + 120 - up * 110); g.restore(); }
          if (revealed != null && k > revealed) { const s2 = Math.min(1, (k - revealed) * 4); g.drawImage(person(me, 'point', 'happy'), Math.round(W + 40 - s2 * 90) - 64, FEET - 186); }
        } else if (p.mode === 'walk') { C.shadow(g, x, FEET, 22); const i = Math.floor(((t * 60 / CT.stride) % 1) * 10); g.drawImage(walker(target, p.x1 >= p.x0 ? 1 : -1, i), Math.round(x) - 64, FEET - 187); }
        else if (p.mode === 'look') { C.shadow(g, x, FEET, 22); g.drawImage(walker(target, p.dir, 0), Math.round(x) - 64, FEET - 187); }
        else { C.shadow(g, x, FEET, 22); g.drawImage(person(target, 'think', 'bored'), Math.round(x) - 64, FEET - 186); g.fillStyle = '#ffe14d'; g.font = '700 16px Silkscreen, monospace'; g.textAlign = 'center'; g.fillText('?', Math.round(x) + 2, FEET - 176); }
        // the camera's own frame: you are filming from a hiding place
        g.fillStyle = 'rgba(20,12,40,.35)'; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10); g.fillStyle = '#ff5a4a'; if (t % 1 < .6) g.fillRect(8, 2, 6, 6);
      }
      function press() {
        if (state !== 'play') return;
        if (sprung == null) {
          const p = seg(t), x = xAt(t), d = Math.abs(x - MX); sprung = t; C.sfx('call');
          if (p.mode === 'glance') { q = 0; return settle(0, 'They saw the camera'); }
          q = clamp(1 - (d - 5) / (24 - 8 * a), 0, 1); if (q < .2) return settle(q * .6, x < MX ? 'Way too early' : 'They were already past it');
          btn.textContent = 'It\'s a prank!'; sign.textContent = 'Now reveal'; sign.className = 'sign go';
        } else if (revealed == null) {
          revealed = t - sprung; const early = revealed < PEAK - .1, r = early ? clamp(1 - (PEAK - revealed) * 3, 0, .5) : revealed <= PEAK + WIN ? 1 : clamp(1 - (revealed - PEAK - WIN) * 2, 0, .4);
          settle(.6 * q + .4 * r, early ? 'You spoiled the reaction' : r >= 1 ? (q >= .8 ? 'GOTCHA!' : 'Got them') : 'Not funny any more');
        }
      }
      function settle(score, say) { rounds.push({ score, say }); word.textContent = say; word.className = 'word top show ' + (score >= .8 ? 'great' : score >= .5 ? '' : 'poor'); C.sfx(score >= .5 ? 'good' : 'bad'); sign.textContent = score >= .8 ? 'Viral' : score >= .5 ? 'Funny' : 'Flop'; sign.className = 'sign ' + (score >= .5 ? 'go' : 'stop'); state = 'after'; wait = 1.8; if (sprung == null) sprung = t; }
      function finish() { state = 'over'; const score = rounds.reduce((s, r) => s + r.score, 0) / N; life.after(.2, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), rounds, prank: topic }); }); }

      life.loop(dt => {
        if (!scene || state === 'over' || state === 'load') return; t += dt;
        if (state === 'after') { if ((wait -= dt) <= 0) { next(); return; } }
        else if (sprung == null && t > plan.end - .5) settle(0, 'They walked right past');
        else if (sprung != null && revealed == null && t - sprung > PEAK + WIN + .9) settle(.6 * q, 'You never revealed it');
        paint();
      });
      life.on(btn, 'click', press); life.on(view, 'pointerdown', e => { e.preventDefault(); press(); });
      life.on(root, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.target === document.body || host.contains(e.target))) { e.preventDefault(); press(); } });
      C.pic(o.place || 'stores-day').then(i => { scene = i; next(); paint(); }).catch(e => { word.textContent = e.message; word.className = 'word top show poor'; });
      return { stop: () => life.stop(), press, peek: () => ({ state, n, t, x: plan.length ? xAt(t) : 0, mode: plan.length ? seg(t).mode : '', mx: MX, sprung, peak: PEAK, win: WIN, rounds }) };
    }
  };
})(window);
