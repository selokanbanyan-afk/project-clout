// Pitch Perfect (content: Brand deal). The brand's brief names three voices it wants and one it never wants.
// For each line of the sponsored post, pick the caption that sounds like the brief. The brands and captions are the workshop's.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, P = MG.props, { el, clamp, rnd, any, shuffle } = C, H = 216;
  const BRANDS = [
    { n: 'Sunny Soda', item: () => P.good('soda'), brief: ['bright', 'friendly', 'honest'], never: 'edgy' },
    { n: 'Edgewave Energy', item: () => P.fault('soda', 'recolor'), brief: ['loud', 'edgy', 'fast'], never: 'friendly' },
    { n: 'Glow Theory', item: () => P.good('soap'), brief: ['bright', 'honest', 'clean'], never: 'edgy' },
    { n: 'ThreadBare', item: () => P.garment('teal', 24, 0), brief: ['effortless', 'clean', 'everyday'], never: 'loud' },
    { n: 'Maison Lune', item: () => P.garment('pink', 24, 3), brief: ['luxurious', 'clean', 'effortless'], never: 'loud' }
  ];
  const VOICE = {
    bright: ['Sunshine in a can, basically.', 'Colour everywhere, mood lifted.', 'This one made my morning sparkle.'], friendly: ['Bring a friend, bring three.', 'Sharing mine with the neighbours.', 'It feels like a hug from an old pal.'],
    honest: ['I tried it for a week. Here is the truth.', 'No filter, no script, just my take.', 'Two things I love and one I would change.'], edgy: ['Not for the faint of heart.', 'Your group chat is not ready.', 'I dare you to keep scrolling.'],
    loud: ['VOLUME UP. ALL THE WAY UP.', 'The whole street heard me open it.', 'Subtle is cancelled.'], fast: ['Zero to done in ten seconds.', 'Blink and you will miss it.', 'Built for people who are already late.'],
    effortless: ['I threw it on and left.', 'It just works, quietly.', 'Looks planned. Was not.'], clean: ['Simple lines, nothing extra.', 'Three ingredients, no noise.', 'Minimal, tidy, done.'],
    everyday: ['Monday to Sunday, same favourite.', 'It lives in my bag now.', 'For errands and everything after.'], luxurious: ['Silk-level soft. I mean it.', 'This is what the good hotels use.', 'A little too nice for me, and I kept it.']
  };
  // the filming kit: a ring light and a phone on a tripod
  function kit(g, x, t, live) {
    const box = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }; g.fillStyle = 'rgba(255,244,214,.1)'; g.beginPath(); g.moveTo(x - 6, 62); g.lineTo(x - 150, 20); g.lineTo(x - 150, 210); g.lineTo(x - 6, 96); g.fill(); C.shadow(g, x, 204, 20);
    for (const d of [-1, 1]) for (let i = 0; i < 26; i++) box(i % 2 ? '#3d3a5c' : '#2d2438', x + d * Math.round(i * .7) - 1, 178 + i, 3, 1); box('#1b1433', x - 2, 100, 5, 82); box('#5a5680', x - 1, 100, 2, 82);
    g.strokeStyle = '#1b1433'; g.lineWidth = 9; g.beginPath(); g.arc(x, 78, 21, 0, 7); g.stroke(); g.strokeStyle = '#fff8e0'; g.lineWidth = 5; g.beginPath(); g.arc(x, 78, 21, 0, 7); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.arc(x, 78, 22, 3.4, 5.2); g.stroke(); g.globalAlpha = .16 + .04 * Math.sin(t * 3); C.oval(g, x, 78, 34, 34, '#fff3c0'); g.globalAlpha = 1;
    box('#1b1433', x - 8, 64, 16, 28); box('#3b4a7a', x - 6, 66, 12, 24); box('#7fb0ea', x - 6, 66, 12, 8); box('#1b1433', x - 2, 88, 4, 1); if (live && Math.floor(t * 2) % 2) { C.oval(g, x + 3, 69, 2, 2, '#ff3b4f'); }
  }

  MG.pitchPerfect = {
    id: 'pitch', name: 'Pitch Perfect', kit, brands: BRANDS,
    how: 'Read the brief. For every line of the post, pick the caption that sounds like one of the voices the brand wants.',
    tips: ['Only one caption is on brief each time.', 'The “never” voice costs you.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, B = BRANDS.find(b => b.n === o.brand) || any(BRANDS), life = C.life(), W = host.clientWidth > 0 && host.clientWidth < 520 ? 280 : 440, SX = (440 - W) / 2, ROUNDS = 5 + Math.round(a), EXTRA = a < .34 ? 1 : 2, TIME = 11 - 4 * a, MEX = Math.round(W * .3), SHELF = Math.round(W * .52), KIT = Math.round(W * .8), voices = Object.keys(VOICE), item = B.item();
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage cafe pitch' }, view, word); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'You filming a sponsored post.');
      const face = C.canvas(56, 56, 'px'), line = el('b'), cap = el('span', { className: 'cap' }), bar = el('i'), where = el('span', { className: 'lcd' }), list = el('div', { className: 'lines' }); { const f = face.getContext('2d'); f.drawImage(item, Math.round(28 - item.width / 2), Math.round(28 - item.height / 2)); }
      line.append('Wants ', el('span', { className: 'yes', text: B.brief.join(', ') }), '. Never ', el('span', { className: 'no', text: B.never }), '.');
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, cap, line, el('div', { className: 'film', title: 'Time left' }, bar)), where), stage, list));
      const kept = new Map(), self = (pose, expression) => { const k = pose + expression; if (!kept.has(k)) kept.set(k, C.person(me, { pose, expression })); return kept.get(k); };
      let scene = null, r = -1, state = 'load', k = 0, t = 0, left = 1, opts = [], last = 0, pts = 0, wordLeft = 0, floats = []; const results = [];
      const say = (text, cls = '') => { word.textContent = text; word.className = 'word show top ' + cls; wordLeft = 1.5; };
      function next() {
        r++; if (r === ROUNDS) return finish(); const want = B.brief[r % B.brief.length], others = shuffle(voices.filter(v => !B.brief.includes(v) && v !== B.never)).slice(0, EXTRA); opts = shuffle([[want, 1], [B.never, -1], ...others.map(v => [v, 0])]).map(([voice, sc], i) => ({ voice, sc, text: VOICE[voice][(r + i) % 3] }));
        list.replaceChildren(...opts.map((q, i) => el('button', { className: 'btn line', on: { click: () => choose(i) } }, el('kbd', { text: i + 1 }), el('span', { text: `“${q.text}”` })))); state = 'pick'; k = 0; left = 1; cap.textContent = `${B.n}: line ${r + 1} of ${ROUNDS}`; where.textContent = `${results.filter(x => x.sc > 0).length}/${ROUNDS}`;
      }
      function settle(q) {
        const sc = q ? q.sc : 0, score = sc > 0 ? (left > .35 ? 1 : .8) : sc < 0 ? -.5 : 0; pts += score; last = q ? sc : -2; results.push({ sc, voice: q ? q.voice : null }); state = 'said'; k = 0; where.textContent = `${results.filter(x => x.sc > 0).length}/${ROUNDS}`;
        [...list.children].forEach((b, i) => { b.disabled = true; b.classList.add(opts[i].sc > 0 ? 'right' : opts[i] === q ? 'wrong' : 'off'); });
        if (!q) say('Too slow. The moment passed.', 'poor'); else if (sc > 0) say(`On brief: ${q.voice}.`, 'great'); else if (sc < 0) say(`That was ${q.voice}. The one thing they said never.`, 'poor'); else say(`Off brief. That read as ${q.voice}.`);
        C.sfx(sc > 0 ? 'good' : 'bad'); if (sc > 0) for (let i = 0; i < 7; i++) floats.push({ x: MEX + rnd(-30, 40), y: rnd(70, 110), v: rnd(24, 50), life: rnd(.6, 1) });
      }
      const choose = i => { if (state === 'pick' && opts[i]) settle(opts[i]); };
      const set = (p, x, y, big) => { p.drawImage(P.stool(), x - 17, y - 40); if (big && item.height < 46) p.drawImage(item, x - item.width, y - 37 - item.height * 2 + 4, item.width * 2, item.height * 2); else p.drawImage(item, x - Math.round(item.width / 2), y - 37 - item.height + 2); };
      function finish() {
        state = 'over'; const score = clamp(pts / ROUNDS, 0, 1), c = C.canvas(240, 180, 'px'), p = c.getContext('2d'), good = score >= .5; p.drawImage(scene, 100, 36, 240, 180, 0, 0, 240, 180); kit(p, 200, 0, false); C.shadow(p, 84, 168, 22); p.drawImage(self(good ? 'peace' : 'shrug', good ? 'wink' : 'shocked'), 20, -18); set(p, 142, 170, false);
        life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), right: results.filter(x => x.sc > 0).length, total: ROUNDS, brand: B.n, results, photo: c });
      }
      function draw() {
        g.drawImage(scene, -SX, 0); const said = state === 'said'; kit(g, KIT, t, true); C.shadow(g, MEX, 204, 22); g.drawImage(self(said && last > 0 ? 'present' : 'stand', said ? (last > 0 ? 'happy' : last < 0 ? 'shocked' : 'bored') : left < .3 ? 'shocked' : 'smile'), MEX - 64, 18); C.shadow(g, SHELF, 205, 16); set(g, SHELF, 206, false);
        if (Math.floor(t * 1.3) % 3 === 0) { const X = SHELF + 12, Y = 150 - item.height; g.fillStyle = '#fff'; g.fillRect(X - 2, Y, 5, 1); g.fillRect(X, Y - 2, 1, 5); }
        // how the client feels so far: one pip per line
        const x0 = Math.round(W / 2 - ROUNDS * 9); g.fillStyle = 'rgba(27,20,51,.72)'; g.fillRect(x0 - 5, 5, ROUNDS * 18 + 8, 20); for (let i = 0; i < ROUNDS; i++) { const q = results[i], cx = x0 + 8 + i * 18; C.oval(g, cx, 15, 6, 6, '#1b1433'); C.oval(g, cx, 15, 5, 5, !q ? '#4a456b' : q.sc > 0 ? '#3fce8c' : q.sc < 0 ? '#ff4f5e' : '#c9cbe0'); if (q) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(cx - 3, 12, 2, 1); } if (i === r && state === 'pick') { g.strokeStyle = '#ffe14d'; g.lineWidth = 1; g.strokeRect(cx - 7.5, 7.5, 15, 15); } }
        for (const f of floats) { const X = Math.round(f.x), Y = Math.round(f.y); g.fillStyle = '#ff5f8f'; g.fillRect(X, Y, 2, 2); g.fillRect(X + 3, Y, 2, 2); g.fillRect(X, Y + 1, 5, 2); g.fillRect(X + 1, Y + 3, 3, 1); g.fillRect(X + 2, Y + 4, 1, 1); }
      }
      life.loop(dt => {
        if (!scene || state === 'load' || state === 'over') return; t += dt; k += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word';
        if (state === 'pick') { left -= dt / TIME; if (left <= 0) { left = 0; settle(null); } } else if (state === 'said' && k >= 1.5) { next(); if (state === 'over') return; }
        floats = floats.filter(f => (f.life -= dt) > 0); for (const f of floats) f.y -= f.v * dt; bar.style.width = left * 100 + '%'; bar.className = left < .3 ? 'low' : ''; draw();
      });
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey || e.repeat) return; const i = '1234'.indexOf(e.key); if (i >= 0) choose(i); });
      C.pic(o.place || 'city-park-afternoon').then(i => { scene = i; next(); }).catch(e => say(e.message, 'poor'));
      return { stop: () => life.stop(), choose, peek: () => ({ state, r, left, opts, results, brand: B.n }) };
    }
  };
})(window);
