// Going Live (content: Livestream). Chat asks for things. One action answers everybody who wants it right now, so waiting a little pays off.
// Trolls want nothing: tap their comment to block them.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any, shuffle } = C, W = 288, H = 216, SX = 76, FEET = 206, MID = W / 2, SLOTS = 5;

  const DO = {
    hi: ['Say hi', 'wave', 'happy', ['say hi to my mum', 'first time here, hiii', 'wave at us!!', 'hello from the bus', 'notice me please', 'greet the new people']],
    dance: ['Dance', 'bopA', 'hyped', ['DANCE', 'do the dance', 'dance break??', 'i was promised dancing', 'one little dance', 'show us the moves']],
    pet: ['Show pet', 'hold', 'love', ['where is the pet', 'pet reveal pls', 'i am here for the animal', 'PET. CAM.', 'less you, more pet', 'is the pet ok']],
    ask: ['Answer', 'think', 'calm', ['what is that jacket?', 'how do i get famous?', 'cereal before milk?', 'do fish know it is wet?', 'is this live?', 'how tall are you online?']]
  };
  const TROLL = ['mid.', 'my nan streams better', 'unfollowing (again)', 'FREE CROWN clik here', 'who asked', 'the wall is more fun'], NAMES = ['bus_window', 'soupfan', 'not_a_bot', 'kevin2', 'moonmoth', 'lil_receipt', 'gran_online', 'tofu.exe', 'beige', 'honkhonk', 'sleepy_mei', 'ok_gary', 'pixelpia', 'wet_sock', 'anon_duck'];
  const AWKWARD = ['Nobody asked for that.', 'Chat has gone quiet.', 'Bold. Unrequested.'];

  MG.goingLive = {
    id: 'live', name: 'Going Live',
    how: 'Give chat what it asks for before the comment runs out. One action answers everyone who wants it, so a short wait can win a combo.',
    tips: ['Tap a troll’s comment to block it.', 'Doing something nobody asked for loses viewers.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, pet = o.pet || { species: 'cat', coat: 'tabby' }, life = C.life(), KINDS = Object.keys(DO), TOTAL = 16 + Math.round(a * 14), LIFE = 10 - 5 * a, EVERY = 2 - 1.1 * a, BUSY = 1;
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage shot' }, view, word), badge = el('span', { className: 'lcd' }), cash = el('b'), cap = el('span', { className: 'cap' }), bar = el('i'); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'You, live on stream.');
      const rows = Array.from({ length: SLOTS }, (_, i) => { const name = el('b'), text = el('span'), left = el('i'), box = el('button', { className: 'msg empty', on: { click: () => tap(i) } }, name, text, left); return { box, name, text, left, m: null }; });
      const thumb = k => { const s = C.person(me, { pose: DO[k][1], expression: 'happy' }), c = C.canvas(80, 62, 'px'), q = c.getContext('2d'); q.drawImage(s, -24, -12); if (k === 'pet') q.drawImage(C.pet(pet, { view: 'front' }), 18, 10, 52, 54); return c; };
      const acts = KINDS.map((k, i) => el('button', { className: 'btn act', id: 'act-' + k, on: { click: () => act(k) } }, thumb(k), el('span', { text: DO[k][0] })));
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief slim' }, el('div', {}, cap, cash, el('div', { className: 'film', title: 'Stream time left' }, bar)), badge), el('div', { className: 'live' }, stage, el('div', { className: 'chat', role: 'group', ariaLabel: 'Chat' }, rows.map(r => r.box))), el('div', { className: 'acts' }, acts)));

      // a deck keeps the kinds even: trolls are one in seven, more later
      const trolls = Math.round(TOTAL * (.14 + .08 * a)), deck = shuffle([...Array(trolls).fill('troll'), ...Array.from({ length: TOTAL - trolls }, (_, i) => KINDS[i % 4])]), names = shuffle(NAMES), texts = {}; for (const k of [...KINDS, 'troll']) texts[k] = shuffle(k === 'troll' ? TROLL : DO[k][3]);
      let scene = null, t = 0, came = 0, gone = 0, next = .6, now = null, queued = null, busy = 0, good = 0, awkward = 0, best = 0, money = 0, viewers = 120, shown = 120, floats = [], wordLeft = 0, over = false, photo = null; const kept = new Map();
      const person = (pose, expression) => { const k = pose + expression; if (!kept.has(k)) kept.set(k, C.person(me, { pose, expression })); return kept.get(k); };
      const say = (text, cls = '') => { word.textContent = text; word.className = 'word show ' + cls; wordLeft = 1.3; };
      function arrive(r) { const kind = deck[came], bank = texts[kind]; r.m = { kind, left: 1, name: names[came % names.length], text: bank[0], end: 0 }; bank.push(bank.shift()); came++; r.name.textContent = r.m.name; r.text.textContent = r.m.text; r.box.className = 'msg'; C.sfx('tick'); }
      function close(r, how) { r.m.end = .55; r.box.className = 'msg ' + how; gone++; if (how !== 'lost') good++; else { viewers = Math.max(3, viewers * .9); } if (how === 'lost') C.sfx('bad'); }
      function act(k) { if (over || !scene) return; if (busy > 0) { queued = k; return; } start(k); }
      function start(k) {
        now = k; busy = BUSY; const hits = rows.filter(r => r.m && !r.m.end && r.m.kind === k); acts.forEach((b, i) => b.classList.toggle('on', KINDS[i] === k));
        if (!hits.length) { awkward++; viewers = Math.max(3, viewers * .88); busy = BUSY + .4; say(any(AWKWARD), 'poor'); C.sfx('bad'); return; }
        hits.forEach(r => close(r, 'yes')); const gift = hits.length * hits.length; money += gift; best = Math.max(best, hits.length); viewers *= 1 + .07 * hits.length; if (hits.length > 1) say(`${hits.length} at once! +$${gift}`, 'great'); C.sfx('good'); for (let i = 0; i < 4 + hits.length * 4; i++) floats.push({ x: rnd(30, W - 30), y: H - rnd(0, 30), v: rnd(50, 95), life: rnd(.9, 1.7), c: any(['#ff5f8f', '#ffe14d', '#5fe0ff']) }); if (!photo || hits.length >= best) life.after(.3, () => { photo = shot(); });
      }
      function tap(i) { const r = rows[i]; if (over || !r.m || r.m.end) return; if (r.m.kind === 'troll') { close(r, 'block'); say('Blocked.'); C.sfx('shutter'); } else say('That one is a fan.'); }
      function shot() { const c = C.canvas(240, 170, 'px'); c.getContext('2d').drawImage(view, -24, -40); return c; }
      function finish() { over = true; const score = clamp(good / TOTAL - .05 * awkward, 0, 1); draw(); const pic = photo || shot(); life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), answered: good, total: TOTAL, best, money, viewers: Math.round(viewers), awkward, photo: pic }); }

      function draw() {
        g.drawImage(scene, -SX, 0); const doing = busy > 0 ? now : null, beat = Math.floor(t * 4) % 2; let pose = 'stand', face = 'smile', dy = 0; if (doing) { pose = doing === 'dance' ? (beat ? 'bopA' : 'bopB') : DO[doing][1]; face = doing === 'pet' ? 'happy' : DO[doing][2]; if (busy > BUSY) face = 'shocked'; if (doing === 'dance') dy = beat ? -3 : 0; } else if (Math.floor(t / 1.6) % 3 === 2) { pose = 'relaxed'; }
        if (doing !== 'pet') { C.shadow(g, MID + 78, FEET, 18); g.drawImage(C.pet(pet, { t, mood: 'calm' }), MID + 78 - 44, FEET - 86); } C.shadow(g, MID, FEET, 22); g.drawImage(person(pose, face), MID - 64, FEET - 186 + dy); if (doing === 'pet') g.drawImage(C.pet(pet, { view: 'front', t, mood: 'happy' }), MID - 44, FEET - 186 + 62 - Math.round(Math.abs(Math.sin(t * 7)) * 4));
        for (const f of floats) { g.fillStyle = f.c; const x = Math.round(f.x + Math.sin(f.y / 14) * 5), y = Math.round(f.y); g.fillRect(x, y, 3, 3); g.fillRect(x + 4, y, 3, 3); g.fillRect(x, y + 2, 7, 3); g.fillRect(x + 1, y + 5, 5, 1); g.fillRect(x + 2, y + 6, 3, 1); g.fillRect(x + 3, y + 7, 1, 1); }
        C.box(g, 8, 8, 8, 8, Math.floor(t * 2) % 2 ? '#ff4a3d' : '#8a1f1a');
      }
      life.loop(dt => {
        if (!scene || over) return; t += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word'; next -= dt; if (busy > 0 && (busy -= dt) <= 0) { acts.forEach(b => b.classList.remove('on')); if (queued) { const q = queued; queued = null; start(q); } }
        if (next <= 0 && came < TOTAL) { const free = rows.find(r => !r.m); if (free) { arrive(free); next = EVERY * rnd(.6, 1.4); } }
        for (const r of rows) if (r.m) { if (r.m.end) { if ((r.m.end -= dt) <= 0) { r.m = null; r.box.className = 'msg empty'; r.name.textContent = r.text.textContent = ''; } } else if ((r.m.left -= dt / LIFE) <= 0) close(r, 'lost'); if (r.m) { r.left.style.width = Math.max(0, r.m.left * 100) + '%'; r.box.classList.toggle('hurry', !r.m.end && r.m.left < .3); } }
        floats = floats.filter(f => (f.life -= dt) > 0); for (const f of floats) f.y -= f.v * dt; shown += (viewers - shown) * Math.min(1, dt * 4); badge.textContent = Math.round(shown) + ' watching'; cap.textContent = `${gone} of ${TOTAL} comments`; cash.textContent = `$${money} in gifts`; bar.style.width = (1 - gone / TOTAL) * 100 + '%'; draw(); if (gone === TOTAL && rows.every(r => !r.m)) finish();
      });
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey || e.repeat) return; const i = '1234'.indexOf(e.key); if (i >= 0) act(KINDS[i]); });
      C.pic(o.place || 'rooftop-evening').then(i => { scene = i; }).catch(e => say(e.message, 'poor'));
      return { stop: () => life.stop(), act, tap, peek: () => ({ t, rows: rows.map(r => r.m), busy, good, gone, came, awkward, best, money, over, TOTAL }) };
    }
  };
})(window);
