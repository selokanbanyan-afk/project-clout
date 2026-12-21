// Shelf Memory (job: Corner shop shift). A customer says what they want, then the bubble closes. Fetch it from memory.
// Now and then they change their mind.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any, shuffle, box } = C, H = 216, COUNTER = 138;

  // what the shop sells: how to say it, and its name. The pictures are in props.js
  const P = MG.props, ITEMS = { milk: ['milk', 'Milk'], bread: ['bread', 'Bread'], banana: ['bananas', 'Bananas'], ramen: ['ramen', 'Ramen'], soda: ['a soda', 'Soda'], chips: ['chips', 'Chips'], soap: ['soap', 'Soap'], car: ['a toy car', 'Toy car'] };
  const list = ids => ids.map(i => ITEMS[i][0]).join(', ').replace(/, ([^,]*)$/, ' and $1');
  const WAIT = ['(they are looking at you)', 'You did get all that, right?', '(hums along to the fridge)', 'No rush. Some rush.'], HAPPY = ['Perfect. You should be famous.', 'Exactly right.', 'Keep the receipt.', 'You remembered!'], WRONG = ['That is not it.', 'I did not say that.', 'Close. Not really.'], LEFT = ['I will try the other shop.', 'I have aged.'], AGAIN = ['One more time, then.', 'As I was saying.'];

  MG.shelfMemory = {
    id: 'memory', name: 'Shelf Memory', icon: P.good,
    how: 'Listen to the order, then tap the same things on the shelf once the bubble closes. Any order is fine.',
    tips: ['Customers sometimes change their mind.', '“Say it again?” helps, but costs a little.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), base = o.character || CT.characters.remi, me = { ...base, apron: { id: 'bib', color: '#1f9d6b', color2: '#ffffff', pattern: 'solid' } }, life = C.life(), W = host.clientWidth > 0 && host.clientWidth < 520 ? 280 : 440, SX = W > 300 ? 0 : 96, MEX = W * .25, HIMX = W * .72, OFF = W + 70, ALL = Object.keys(ITEMS), TOTAL = 5 + Math.round(a * 2), PATIENCE = 14 - 3 * a;
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage cafe shop' }, view, word); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'The corner shop counter.');
      const face = C.canvas(56, 56, 'px'), line = el('b', { ariaLive: 'polite' }), bar = el('i'), where = el('span', { className: 'lcd' });
      const shelf = ALL.map(id => el('button', { className: 'btn dish', on: { click: () => take(id) } }, P.copy(id), el('span', { text: ITEMS[id][1] }))), again = el('button', { className: 'btn', id: 'again-please', text: 'Say it again?', on: { click: () => repeat() } });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, line, el('div', { className: 'film', title: 'Patience' }, bar)), where), stage, el('div', { className: 'pass shelf' }, shelf), el('div', { className: 'under' }, again)));

      const people = shuffle([...Object.values(C.cast), ...Object.values(CT.characters)].filter(c => c.name !== base.name).map(c => ({ name: c.name, look: c.look || c }))).slice(0, TOTAL);
      let scene = null, n = -1, state = 'load', who = null, x = OFF, want = [], got = [], left = 1, show = 0, swap = null, swapped = false, wrong = 0, asks = 0, t = 0, mood = 'smile', wordLeft = 0, floats = []; const rounds = [], kept = new Map();
      const person = (c, pose, expression) => { const k = c.name + pose + expression; if (!kept.has(k)) kept.set(k, C.person(c.look, { pose, expression })); return kept.get(k); }, walk = (dir, i) => { const k = who.name + dir + i; if (!kept.has(k)) kept.set(k, C.walker(who.look, { dir, phase: i / 10 })); return kept.get(k); }, self = { name: '*', look: me };
      const hint = (text, cls = '') => { word.textContent = text; word.className = 'word show ' + cls; wordLeft = 1.3; }, speak = text => { line.textContent = text.charAt(0).toUpperCase() + text.slice(1); }, listen = s => { state = 'show'; show = s; };
      function next() { n++; if (n === TOTAL) return finish(); who = people[n]; x = OFF; mood = 'smile'; got = []; left = 1; wrong = asks = 0; swap = null; swapped = false; const size = clamp(2 + Math.round(a * 1.5) + (n >= 2 ? 1 : 0), 2, 5); want = shuffle(ALL).slice(0, size); state = 'enter'; where.textContent = `${n + 1}/${TOTAL}`; line.textContent = who.name; const f = face.getContext('2d'); f.clearRect(0, 0, 56, 56); f.drawImage(C.head(who.look), 0, 0); }
      const tell = () => { speak(list(want.filter(i => !got.includes(i))) + ', please.'); listen(1 + .55 * (want.length - got.length) - .15 * a); C.sfx('clue'); };
      function take(id) {
        if (state === 'show') return hint('Let them finish.'); if (state !== 'pick') return; if (got.includes(id)) return hint('Already on the counter.');
        if (!want.includes(id)) { wrong++; left = Math.max(.04, left - .12); mood = 'bored'; speak(any(WRONG)); C.sfx('bad'); return; }
        got.push(id); mood = 'smile'; C.sfx('tick'); if (got.length === want.length) return leave(true); const open = want.filter(i => !got.includes(i));
        if (!swapped && n > 0 && Math.random() < .3 + .35 * a) { swapped = true; const out = any(open), inn = any(ALL.filter(i => !want.includes(i))); want[want.indexOf(out)] = inn; swap = [out, inn]; speak(`wait. Not ${ITEMS[out][0]}. ${ITEMS[inn][0].replace(/^./, m => m.toUpperCase())} instead.`); listen(1.9 - .3 * a); C.sfx('call'); }
      }
      function repeat() { if (state !== 'pick') return; asks++; speak(any(AGAIN)); swap = null; listen(.9 + .45 * (want.length - got.length)); line.textContent += ' ' + list(want.filter(i => !got.includes(i))) + '.'; C.sfx('clue'); }
      function leave(served) { const score = served ? clamp(1 - .22 * wrong - .18 * asks, .2, 1) : .4 * got.length / want.length; rounds.push({ score, served, name: who.name }); state = 'bye'; show = 1.1; mood = served ? 'happy' : 'angry'; speak(any(served ? HAPPY : LEFT)); C.sfx(served ? 'good' : 'bad'); if (served) for (let i = 0; i < 8; i++) floats.push({ x: HIMX + rnd(-30, 30), y: 90, v: rnd(22, 46), life: rnd(.6, 1) }); }
      function finish() { const score = rounds.reduce((s, r) => s + r.score, 0) / TOTAL; state = 'over'; const c = C.canvas(240, 180, 'px'), p = c.getContext('2d'); p.drawImage(scene, 100, 36, 240, 180, 0, 0, 240, 180); p.drawImage(person(self, score >= .5 ? 'peace' : 'shrug', score >= .5 ? 'wink' : 'shocked'), 56, 12); P.shopFront(p, 240, 116, 0, shuffle(ALL).slice(0, 4)); life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), served: rounds.filter(r => r.served).length, total: TOTAL, rounds, photo: c }); }

      const bubble = () => { const hidden = state === 'pick', change = swap && !hidden; P.order(g, change ? swap : want.filter(i => !got.includes(i)), HIMX, Math.round(HIMX), W, hidden, change); };      function draw() {
        g.drawImage(scene, -SX, 0); P.shopGlow(g, SX, t); const moving = state === 'enter' || (state === 'bye' && show <= 0), px = Math.round(x), dir = state === 'enter' ? -1 : 1, i = Math.floor((Math.abs(x) / CT.stride % 1) * 10); g.drawImage(moving ? walk(dir, dir > 0 ? i : 9 - i) : person(who, state === 'bye' && mood === 'happy' ? 'clap' : state === 'show' ? 'present' : 'stand', mood), px - 64, 29);
        g.drawImage(person(self, 'stand', state === 'bye' ? (mood === 'happy' ? 'happy' : 'shocked') : 'smile'), Math.round(MEX) - 64, 29);
        P.shopFront(g, W, COUNTER, t, got); if (state === 'show' || state === 'pick') bubble();
        for (const f of floats) { const X = Math.round(f.x), Y = Math.round(f.y); box(g, X, Y, 2, 2, '#ff5f8f'); box(g, X + 3, Y, 2, 2, '#ff5f8f'); box(g, X, Y + 1, 5, 2, '#ff5f8f'); box(g, X + 1, Y + 3, 3, 1, '#ff5f8f'); box(g, X + 2, Y + 4, 1, 1, '#ff5f8f'); }
      }
      life.loop(dt => {
        if (!scene || state === 'over') return; t += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word';
        if (state === 'enter') { x -= 190 * dt; if (x <= HIMX) { x = HIMX; tell(); } } else if (state === 'show') { if ((show -= dt) <= 0) { state = 'pick'; swap = null; speak(any(WAIT)); } }
        else if (state === 'pick') { left -= dt / PATIENCE; if (left < .3 && mood === 'smile') mood = 'bored'; if (left <= 0) { left = 0; leave(false); } } else if (state === 'bye') { show -= dt; if (show <= 0) { x += 240 * dt; if (x > OFF) { next(); if (state === 'over') return; } } }
        bar.style.width = left * 100 + '%'; bar.className = left < .3 ? 'low' : ''; again.disabled = state !== 'pick'; floats = floats.filter(f => (f.life -= dt) > 0); for (const f of floats) f.y -= f.v * dt; draw();
      });
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey || e.repeat) return; const i = '12345678'.indexOf(e.key); if (i >= 0) take(ALL[i]); });
      C.pic('convenience-store-day').then(i => { scene = i; next(); }).catch(e => hint(e.message, 'poor'));
      return { stop: () => life.stop(), take, repeat, peek: () => ({ state, n, want, got, left, swap, wrong, asks, rounds, ALL }) };
    }
  };
})(window);
