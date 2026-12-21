// Table Service. Tap dishes to load the tray (two at most, balanced on your head), then tap the customer who ordered them.
// Some customers are pets. Quick service scores more.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any, shuffle } = C, H = 216, SEATS = 4, FLOOR = 203, TOP = 160;

  // what is on the menu: how to say it, and its name. The pictures are in props.js
  const P = MG.props, FOOD = { latte: ['a latte', 'Latte'], cake: ['a slice of cake', 'Cake'], croissant: ['a croissant', 'Croissant'], donut: ['a donut', 'Donut'], boba: ['a boba', 'Boba'], toast: ['avocado toast', 'Avo toast'] };
  const PETS = [['capybara', 'classic', 'Capybara', ['beret']], ['duck', 'pekin', 'Duck', ['bowtie']], ['corgi', 'pembroke', 'Corgi', ['bandana']], ['cat', 'tuxedo', 'Cat', ['round']], ['frog', 'leaf', 'Frog', ['crown']], ['redpanda', 'russet', 'Red panda', ['scarf']], ['bunny', 'honey', 'Bunny', ['flower_crown']]].map(([species, coat, name, ids]) => ({ name, pet: { species, coat, accessories: ids.map(id => ({ id })) } }));
  const ASK = ['%, please.', '%. I am reviewing it for my followers.', 'Just %. It has been a day.', '% and a quiet life, please.', 'Can I get %? My horoscope said yes.', '%. Make it photogenic.'], PET_ASK = ['(points at %)', '(stares at you, then at %)', '(has clearly ordered % before)', '(puts a small coin down for %)'];
  const HAPPY = ['Five stars.', 'Exactly as my horoscope said.', 'I am posting this.', 'Oh, that is lovely.', 'You are wasted on fame.'], PET_HAPPY = ['(happy noises)', '(tips you one leaf)', '(bows politely)'], WRONG = ['That is not mine.', 'Lovely, but no.', 'I did not order that. I respect it, though.'], PET_WRONG = ['(slides it back to you)', '(looks at it. Looks at you.)'], LEFT = ['I have written a thread about this.', 'I will be leaving a review.', 'I grew old here.'], PET_LEFT = ['(leaves with great dignity)', '(takes its coin back)'];

  MG.tableService = {
    id: 'tables', name: 'Table Service', food: P.good,
    how: 'Tap a dish to put it on your tray, then tap the customer who ordered it. You can carry two at once.',
    tips: ['Quick service scores more.', 'Wrong dish? Tap the tray to empty it.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), base = o.character || CT.characters.remi, me = { ...base, apron: { id: 'waist', color: '#cf1762', color2: '#ffffff', pattern: 'solid' } }, life = C.life(), W = host.clientWidth > 0 && host.clientWidth < 520 ? 280 : 440, SX = (440 - W) / 2, MENU = Object.keys(FOOD).slice(0, 4 + Math.round(a * 2)), TOTAL = 8 + Math.round(a * 8), PATIENCE = 18 - 7 * a, EVERY = 3.6 - 2.2 * a, SPEED = W * .36, WIDE = W > 300, CLOTH = WIDE ? 88 : 62, HOME = W / 2, seatX = i => W * (i + .5) / SEATS;
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage cafe' }, view, word); view.tabIndex = 0; view.setAttribute('role', 'application'); view.setAttribute('aria-label', 'The café. Keys 1 to 6 pick up a dish, A S D F serve the four tables, Backspace empties the tray.');
      const face = C.canvas(56, 56, 'px'), line = el('b', { ariaLive: 'polite' }), tally = el('span', { className: 'cap' }), where = el('span', { className: 'lcd' }), slots = [C.canvas(40, 40, 'px'), C.canvas(40, 40, 'px')], tray = el('button', { className: 'btn tray-btn', id: 'tray', ariaLabel: 'Your tray. Tap to empty it.' }, el('span', { text: 'Tray' }), slots);
      const menu = MENU.map((id, i) => el('button', { className: 'btn dish', ariaLabel: FOOD[id][1] }, P.copy(id), el('span', { text: FOOD[id][1] })));
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, tally, line), where), stage, el('div', { className: 'pass' }, menu, tray)));

      const names = new Set([base.name]), people = [...Object.values(C.cast), ...Object.values(CT.characters)].filter(c => !names.has(c.name)).map(c => ({ name: c.name, look: c.look || c })), queue = []; { const A = shuffle(people), B = shuffle(PETS); while (queue.length < TOTAL) { for (let i = 0; i < 3 && queue.length < TOTAL; i++) queue.push((i < 2 ? A : B)[0] || B[0]), (i < 2 ? A : B).push((i < 2 ? A : B).shift()); } }
      let scene = null, t = 0, next = .4, came = 0, x = HOME, dir = 1, steps = 0, jobs = [], load = [], over = false, floats = [], wordLeft = 0; const seats = Array(SEATS).fill(null), results = [], sheets = new Map(), walk = {};
      const sheet = (c, mood) => { const k = c.name + mood; if (!sheets.has(k)) sheets.set(k, C.person(c.look, { pose: mood === 'happy' ? 'clap' : 'stand', expression: mood === 'happy' ? 'happy' : mood === 'angry' ? 'angry' : mood === 'bored' ? 'bored' : 'smile' })); return sheets.get(k); };
      const heads = new Map(), headOf = c => { if (!heads.has(c.name)) { if (c.pet) { const k = C.canvas(56, 56); k.getContext('2d').drawImage(C.pet(c.pet, { view: 'front' }), 16, 26, 56, 56, 0, 0, 56, 56); heads.set(c.name, k); } else heads.set(c.name, C.head(c.look)); } return heads.get(c.name); };
      const talk = (c, text) => { const f = face.getContext('2d'); f.clearRect(0, 0, 56, 56); f.drawImage(headOf(c), 0, 0); line.textContent = text.replace(/^[a-z]/, m => m.toUpperCase()); }, hint = text => { word.textContent = text; word.className = 'word show top'; wordLeft = 1.6; };
      const count = () => { const served = results.filter(r => r.served).length; tally.textContent = `Served ${served} of ${TOTAL}`; where.textContent = `${results.length}/${TOTAL}`; };
      const showTray = () => { const all = [...load, ...jobs.filter(j => j.dish).map(j => j.dish)]; slots.forEach((c, i) => { const s = c.getContext('2d'); s.clearRect(0, 0, 40, 40); s.globalAlpha = i < load.length ? 1 : .45; if (all[i]) s.drawImage(P.good(all[i]), 0, 0); s.globalAlpha = 1; }); };

      function arrive(i) { const c = queue[came++], two = Math.random() < .1 + .3 * a && came > 2, want = shuffle(MENU).slice(0, two ? 2 : 1); seats[i] = { c, want, all: want.slice(), got: [], left: 1, wrong: 0, state: 'wait', t0: t, up: 0 }; const what = want.map(d => FOOD[d][0]).join(' and '); talk(c, any(c.pet ? PET_ASK : ASK).replace('%', what)); C.sfx('clue'); }
      function leave(s, served) { const score = served ? clamp(.5 + .5 * Math.min(1, s.left / .55) - .15 * s.wrong, .2, 1) : 0; results.push({ served, score, name: s.c.name }); s.state = served ? 'happy' : 'angry'; s.t1 = t; talk(s.c, any(served ? (s.c.pet ? PET_HAPPY : HAPPY) : (s.c.pet ? PET_LEFT : LEFT))); C.sfx(served ? 'good' : 'bad'); count(); }
      function pick(id) { if (over || !MENU.includes(id)) return; if (load.length + jobs.filter(j => j.dish).length >= 2) return hint('Two at a time. You only have one head.'); jobs.push({ dish: id, x: HOME }); C.sfx('tick'); showTray(); }
      function serve(i) { const s = seats[i]; if (over || !s || s.state !== 'wait' || jobs.some(j => j.seat === i)) return; if (!load.length && !jobs.some(j => j.dish)) return hint('Pick up a dish first.'); jobs.push({ seat: i, guest: s, x: seatX(i) }); }
      function empty() { load = []; jobs = jobs.filter(j => !j.dish); C.sfx('tick'); showTray(); }
      function arriveAt(j) {
        if (j.dish) { load.push(j.dish); C.sfx('tick'); return showTray(); } const s = j.guest; if (seats[j.seat] !== s || s.state !== 'wait') return; const hits = s.want.filter(d => load.includes(d));
        if (!hits.length) { if (load.length) { s.wrong++; s.left = Math.max(.05, s.left - .2); talk(s.c, any(s.c.pet ? PET_WRONG : WRONG)); C.sfx('bad'); } return; }
        for (const d of hits) { load.splice(load.indexOf(d), 1); s.want.splice(s.want.indexOf(d), 1); s.got.push(d); } for (let i = 0; i < 6; i++) floats.push({ x: seatX(j.seat) + rnd(-18, 18), y: 110, v: rnd(22, 46), life: rnd(.6, 1) }); if (!s.want.length) leave(s, true); else { s.left = Math.min(1, s.left + .25); C.sfx('tick'); } showTray();
      }
      function finish() {
        over = true; const score = results.reduce((s, r) => s + r.score, 0) / TOTAL, served = results.filter(r => r.served).length, c = C.canvas(240, 180, 'px'), p = c.getContext('2d'); p.drawImage(scene, 100, 36, 240, 180, 0, 0, 240, 180); P.lamps(p, [97, 155, 212]); P.seat(p, 164, 124); C.shadow(p, 70, 168, 22); p.drawImage(C.person(me, { pose: 'tray', expression: served > TOTAL / 2 ? 'happy' : 'shocked' }), 6, -18); p.drawImage(C.pet(o.pet || PETS[0].pet, { view: 'front', mood: 'happy' }), 120, 20); P.dress(p, 164, 124, 0, 88, ['cake', 'latte'], 1);
        life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), served, total: TOTAL, photo: c, results });
      }

      function table(i, s) {
        const cx = Math.round(seatX(i)); P.dress(g, cx, TOP, i, CLOTH, s ? s.got : [], t); if (!s || s.state !== 'wait' || s.up < 1) return;
        const two = s.want.length > 1, gap = WIDE ? 38 : 29, w = two ? gap + 40 : 46, hurry = s.left < .3, jig = hurry ? Math.round(Math.sin(t * 22)) : 0; P.slip(g, cx + jig, TOP + 6, w, s.left, hurry); s.want.forEach((d, k) => g.drawImage(P.good(d), Math.round(cx + jig - 20 + (two ? (k - .5) * gap : 0)), TOP + 7));
      }
      function draw() {
        g.drawImage(scene, -SX, 0); P.lamps(g, [197, 255, 312, 370].map(v => v - SX)); const moving = jobs.length && Math.abs(jobs[0].x - x) > 1, px = Math.round(x), key = dir > 0 ? 'r' : 'l', i = Math.floor((steps / CT.stride % 1) * 10), bob = moving ? Math.round(Math.abs(Math.sin(steps / CT.stride * Math.PI * 2))) : 0; for (let n = 0; n < SEATS; n++) P.seat(g, Math.round(seatX(n)), TOP); C.shadow(g, px, FLOOR, 22);
        g.drawImage(moving ? (walk[key + i] || (walk[key + i] = C.walker(me, { dir, phase: i / 10 }))) : sheet({ name: '*', look: me }, 'calm'), px - 64, FLOOR - 186); if (load.length) P.carry(g, px, 35 - bob, load, t);
        seats.forEach((s, n) => { if (!s) return; const drop = Math.round((1 - s.up) * 120), cx = Math.round(seatX(n)), hop = s.state === 'happy' ? Math.round(Math.abs(Math.sin((t - s.t1) * 8)) * 4) : 0, mood = s.state === 'happy' ? 'happy' : s.state === 'angry' ? 'angry' : s.left < .3 ? 'bored' : 'smile'; if (s.c.pet) g.drawImage(C.pet(s.c.pet, { view: 'front', t: t + n, mood: s.state === 'happy' ? 'happy' : 'calm' }), cx - 44, TOP - 88 + drop - hop); else g.drawImage(sheet(s.c, mood), cx - 64, TOP - 106 + drop - hop); });
        P.sun(g, 80 - SX, t); seats.forEach((s, n) => table(n, s)); for (const f of floats) { g.fillStyle = '#ff5f8f'; const X = Math.round(f.x), Y = Math.round(f.y); g.fillRect(X, Y, 2, 2); g.fillRect(X + 3, Y, 2, 2); g.fillRect(X, Y + 1, 5, 2); g.fillRect(X + 1, Y + 3, 3, 1); g.fillRect(X + 2, Y + 4, 1, 1); }
      }
      life.loop(dt => {
        if (!scene || over) return; t += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word'; next -= dt;
        if (next <= 0 && came < TOTAL) { const free = seats.map((s, i) => s ? -1 : i).filter(i => i >= 0); if (free.length) { arrive(any(free)); next = EVERY * rnd(.85, 1.15); } }
        if (jobs.length) { const j = jobs[0], d = j.x - x, s = SPEED * dt; if (Math.abs(d) <= s) { x = j.x; jobs.shift(); arriveAt(j); } else { dir = Math.sign(d); x += dir * s; steps += dir > 0 ? s * .6 : -s * .6; if (steps < 0) steps += CT.stride * 100; } }
        seats.forEach((s, i) => { if (!s) return; const gone = s.state !== 'wait' && t - s.t1 > 1.3; s.up = gone ? s.up - dt * 4 : Math.min(1, s.up + dt * 4); if (gone && s.up <= 0) { seats[i] = null; return; } if (s.state === 'wait' && s.up >= 1) { s.left -= dt / (PATIENCE * (s.all.length > 1 ? 1.25 : 1)); if (s.left <= 0) { s.left = 0; leave(s, false); } } });
        floats = floats.filter(f => (f.life -= dt) > 0); for (const f of floats) f.y -= f.v * dt; draw(); if (results.length === TOTAL && seats.every(s => !s)) finish();
      });
      menu.forEach((b, i) => life.on(b, 'click', () => pick(MENU[i]))); life.on(tray, 'click', empty);
      const at = e => { const r = view.getBoundingClientRect(); return clamp(Math.floor((e.clientX - r.left) / r.width * SEATS), 0, SEATS - 1); }; life.on(view, 'pointerdown', e => { e.preventDefault(); view.focus({ preventScroll: true }); serve(at(e)); });
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey || e.repeat) return; const n = '123456'.indexOf(e.key), s = 'asdf'.indexOf(e.key.toLowerCase()); if (n >= 0 && n < MENU.length) pick(MENU[n]); else if (s >= 0) serve(s); else if (e.key === 'Backspace') { e.preventDefault(); empty(); } });
      count(); line.textContent = 'The café is open.'; C.pic('cafe-day').then(i => { scene = i; }).catch(e => hint(e.message));
      return { stop: () => life.stop(), pick, serve, empty, peek: () => ({ t, seats, load, jobs, results, over, came, MENU }) };
    }
  };
})(window);
