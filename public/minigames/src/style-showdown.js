// Style Showdown (event: the weekly outfit competition). Each look has a theme of two styles. Dress from the wardrobe so that every
// piece fits the theme, then walk. A piece the judges saw in your last look scores less. Nothing is hidden and nothing is random in the scoring.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, shuffle } = C, W = 200, H = 216;
  const SLOTS = [['top', 'Top'], ['bottom', 'Bottom'], ['shoes', 'Shoes'], ['outer', 'Layer']], TAGS = ['sporty', 'cosy', 'glam', 'street', 'cute', 'smart'];
  // id in the art rig, name, colour, second colour, pattern, the two styles it counts as
  const WEAR = {
    top: [['hoodie', 'Hoodie', '#8d69d2', '#ffffff', 'solid', 'cosy street'], ['jersey', 'Team jersey', '#2b5cb0', '#ffffff', 'solid', 'sporty street'], ['blouse', 'Silk blouse', '#f8f1e4', '#e6c98a', 'solid', 'smart glam'], ['sweater', 'Fair isle jumper', '#d33344', '#fff6e2', 'fairisle', 'cosy cute'], ['polo', 'Polo shirt', '#289c85', '#ffffff', 'solid', 'sporty smart'], ['corset', 'Sparkle corset', '#cc4179', '#ffd858', 'sparkle', 'glam cute'], ['crop_tee', 'Heart tee', '#f7f1ea', '#e0457b', 'heart', 'cute street']],
    bottom: [['joggers', 'Joggers', '#8f96b5', '#ffffff', 'solid', 'sporty cosy'], ['cargo', 'Cargo trousers', '#6b7a45', '#3d4a26', 'solid', 'street cosy'], ['pencil', 'Pencil skirt', '#2d2438', '#ffffff', 'solid', 'smart glam'], ['pleated', 'Plaid skirt', '#3b3550', '#e0457b', 'plaid', 'cute smart'], ['gym_shorts', 'Gym shorts', '#e8483f', '#ffffff', 'solid', 'sporty street'], ['tiered', 'Tiered skirt', '#ff9abf', '#ffffff', 'solid', 'cute glam']],
    shoes: [['sneakers', 'Trainers', '#f7f1ea', '#e8483f', 'solid', 'sporty street'], ['heels', 'Heels', '#d33344', '#ffffff', 'solid', 'glam smart'], ['loafers', 'Loafers', '#7a4a35', '#ffffff', 'solid', 'smart cosy'], ['mary_janes', 'Mary Janes', '#2d2438', '#ffffff', 'solid', 'cute smart'], ['shearling', 'Fluffy boots', '#d9a066', '#fff6e2', 'solid', 'cosy cute'], ['platforms', 'Platforms', '#3a3145', '#ffffff', 'solid', 'street glam']],
    outer: [['blazer', 'Blazer', '#2e2c4d', '#ffffff', 'solid', 'smart glam'], ['puffer', 'Puffer', '#ef7f2d', '#ffffff', 'solid', 'cosy street'], ['track', 'Track jacket', '#2b5cb0', '#ffffff', 'solid', 'sporty street'], ['fur', 'Faux fur', '#f0d9c0', '#ffffff', 'solid', 'glam cosy'], ['knit_cardigan', 'Cardigan', '#b0714c', '#fff6e2', 'solid', 'cosy cute'], ['varsity', 'Varsity jacket', '#a31b38', '#f7f1ea', 'solid', 'sporty cute'], ['biker', 'Biker jacket', '#1d1a33', '#b9bdd0', 'solid', 'street glam']]
  };
  const VERDICT = [[.99, 'Perfectly on theme!', 'great'], [.7, 'The judges approve.', 'great'], [.4, 'A mixed look.', ''], [0, 'Off theme.', 'poor']];

  function catwalk(g, t) {
    g.fillStyle = 'rgba(40,10,60,.3)'; g.fillRect(0, 0, W, H); g.fillStyle = '#2a1030'; g.beginPath(); g.moveTo(18, H); g.lineTo(182, H); g.lineTo(150, 170); g.lineTo(50, 170); g.fill(); g.fillStyle = '#b3203f'; g.beginPath(); g.moveTo(22, H); g.lineTo(178, H); g.lineTo(147, 172); g.lineTo(53, 172); g.fill();
    g.fillStyle = '#d6405a'; g.beginPath(); g.moveTo(22, H); g.lineTo(30, H); g.lineTo(58, 172); g.lineTo(53, 172); g.fill(); g.fillStyle = '#7d1430'; g.beginPath(); g.moveTo(170, H); g.lineTo(178, H); g.lineTo(147, 172); g.lineTo(142, 172); g.fill();
    for (const [x, d] of [[30, 1], [170, -1]]) { g.fillStyle = `rgba(255,244,200,${.1 + .03 * Math.sin(t * 2 + x)})`; g.beginPath(); g.moveTo(x - 6, 0); g.lineTo(x + 6, 0); g.lineTo(100 + d * 10, 200); g.lineTo(100 - d * 60, 200); g.fill(); }
  }
  // the judges' marks: big pixel digits drawn dot by dot, so they stay sharp at any size
  const DIGIT = ['01110|10001|10011|10101|11001|10001|01110', '00100|01100|00100|00100|00100|00100|01110', '01110|10001|00001|00010|00100|01000|11111', '11110|00001|00001|01110|00001|00001|11110', '00010|00110|01010|10010|11111|00010|00010', '11111|10000|11110|00001|00001|10001|01110', '00110|01000|10000|11110|10001|10001|01110', '11111|00001|00010|00100|01000|01000|01000', '01110|10001|10001|01110|10001|10001|01110', '01110|10001|10001|01111|00001|00010|01100'].map(d => d.split('|'));
  function paddle(g, x, y, n) {
    const text = String(n), w = text.length * 10 + (text.length - 1) * 2, ring = n >= 8 ? '#f2a900' : n >= 5 ? '#4686de' : '#d3321f'; g.fillStyle = '#1b1433'; g.fillRect(x - 4, y + 12, 8, 18); g.fillStyle = '#b36d42'; g.fillRect(x - 3, y + 12, 6, 17); g.fillStyle = '#d59257'; g.fillRect(x - 3, y + 12, 2, 17);
    C.oval(g, x, y, 17, 17, '#1b1433'); C.oval(g, x, y, 16, 16, ring); C.oval(g, x, y, 13, 13, '#1b1433'); C.oval(g, x, y, 12, 12, '#ffffff'); g.fillStyle = '#1b1433';
    [...text].forEach((ch, i) => DIGIT[+ch].forEach((row, j) => [...row].forEach((on, k) => { if (on === '1') g.fillRect(x - Math.round(w / 2) + i * 12 + k * 2, y - 7 + j * 2, 2, 2); })));
  }

  MG.styleShowdown = {
    id: 'showdown', name: 'Style Showdown', catwalk, paddle,
    how: 'Each look has a theme of two styles. Pick the top, bottom, shoes and layer that fit it best, then walk the runway.',
    tips: ['Every piece counts as two styles. Both on theme is best.', 'A piece the judges saw in your last look scores less.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), LOOKS = 3 + Math.round(a), TIME = 24 - 8 * a, judges = ['dot', 'luc', 'tilda'].map(id => C.head(C.cast[id].look));
      const wardrobe = {}; for (const [slot] of SLOTS) wardrobe[slot] = shuffle(WEAR[slot]).slice(0, 3).map(([id, name, color, color2, pattern, tags]) => ({ id, name, color, color2, pattern, tags: tags.split(' ') }));
      const value = (slot, i, theme, prev) => i == null ? 0 : Math.max(0, wardrobe[slot][i].tags.filter(x => theme.includes(x)).length / 2 - (prev && prev[slot] === i ? .25 : 0)), most = (theme, prev) => SLOTS.reduce((s, [slot]) => s + Math.max(...[0, 1, 2].map(i => value(slot, i, theme, prev))), 0);
      const pairs = shuffle(TAGS.flatMap((x, i) => TAGS.slice(i + 1).map(y => [x, y]))).sort((p, q) => (most(q, null) >= 2.5) - (most(p, null) >= 2.5)), themes = []; for (const p of pairs) if (themes.length < LOOKS && !themes.some(q => q.includes(p[0]) && q.includes(p[1]))) themes.push(p);
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage' }, view, word); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'You on the runway in the outfit you picked.');
      const face = C.canvas(56, 56, 'px'), line = el('b'), cap = el('span', { className: 'cap' }), bar = el('i'), where = el('span', { className: 'lcd' }), rack = el('div', { className: 'rack' }), go = el('button', { className: 'btn pri big', id: 'walk', text: 'Walk the runway', on: { click: () => walk() } }); face.getContext('2d').drawImage(C.head(me), 0, 0);
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, cap, line, el('div', { className: 'film', title: 'Time left' }, bar)), where), el('div', { className: 'show' }, stage, el('div', { className: 'rack-side' }, rack, go))));
      const kept = new Map(); let scene = null, r = -1, state = 'load', k = 0, t = 0, left = 1, theme = [], sel = {}, prev = null, norm = 0, marks = [], wordLeft = 0; const results = [];
      const say = (text, cls = '') => { word.textContent = text; word.className = 'word show top ' + cls; wordLeft = 1.8; };
      const self = (pose, expression) => { const key = SLOTS.map(([s]) => sel[s]).join() + pose + expression; if (!kept.has(key)) { if (kept.size > 60) kept.clear(); const look = { ...me }; for (const [slot] of SLOTS) if (sel[slot] != null) { const w = wardrobe[slot][sel[slot]]; look[slot] = { id: w.id, color: w.color, color2: w.color2, pattern: w.pattern }; } kept.set(key, C.person(look, { pose, expression })); } return kept.get(key); };
      function racks() {
        rack.replaceChildren(...SLOTS.map(([slot, label]) => el('div', { className: 'slot' }, el('span', { text: label }), wardrobe[slot].map((w, i) => el('button', { className: 'btn piece' + (sel[slot] === i ? ' on' : ''), ariaPressed: String(sel[slot] === i), disabled: state !== 'pick', on: { click: () => pick(slot, i) } }, el('i', { style: `background:${w.color}` }), el('span', { text: w.name }), el('small', { text: w.tags.join(' · ') + (prev && prev[slot] === i ? ' · seen' : '') }))))));
      }
      function pick(slot, i) { if (state !== 'pick' || !wardrobe[slot] || !wardrobe[slot][i]) return; sel[slot] = i; C.sfx('tick'); racks(); }
      function next() {
        r++; if (r === LOOKS) return finish(); theme = themes[r]; state = 'pick'; k = 0; left = 1; go.disabled = false; cap.textContent = `Look ${r + 1} of ${LOOKS}`; line.replaceChildren('Theme: ', el('span', { className: 'yes', text: theme[0] }), ' × ', el('span', { className: 'yes', text: theme[1] })); where.textContent = `${results.filter(x => x >= .99).length}/${LOOKS}`; racks();
      }
      function walk() {
        if (state !== 'pick') return; const got = SLOTS.reduce((s, [slot]) => s + value(slot, sel[slot], theme, prev), 0), best = most(theme, prev) || 1; norm = clamp(got / best, 0, 1); results.push(norm); state = 'judge'; k = 0; go.disabled = true; racks();
        const cover = tag => { const can = SLOTS.filter(([slot]) => wardrobe[slot].some(w => w.tags.includes(tag))).length || 1, has = SLOTS.filter(([slot]) => sel[slot] != null && wardrobe[slot][sel[slot]].tags.includes(tag)).length; return Math.min(1, has / can); };
        marks = [cover(theme[0]), norm, cover(theme[1])].map(v => Math.max(1, Math.round((v * .5 + norm * .5) * 10))); prev = { ...sel }; const v = VERDICT.find(x => norm >= x[0]); say(v[1], v[2]); C.sfx(norm >= .7 ? 'good' : norm >= .4 ? 'tick' : 'bad'); where.textContent = `${results.filter(x => x >= .99).length}/${LOOKS}`;
      }
      function draw() {
        g.drawImage(scene, 120, 0, W, H, 0, 0, W, H); catwalk(g, t); const judge = state === 'judge'; C.shadow(g, 100, 204, 22);
        g.drawImage(judge ? self(k < .5 ? 'strut' : norm >= .7 ? 'hips' : norm >= .4 ? 'model' : 'shrug', norm >= .7 ? 'smug' : norm >= .4 ? 'smile' : 'sad') : self('stand', left < .3 ? 'shocked' : 'smile'), 36, 18);
        if (judge) { const up = Math.round((1 - Math.min(1, k / .3)) ** 2 * 60); g.fillStyle = '#1b1433'; g.fillRect(0, 196 + up, W, 20); g.fillStyle = '#3d2f5e'; g.fillRect(0, 196 + up, W, 3); judges.forEach((j, i) => { const x = 8 + i * 64; g.drawImage(j, x, 150 + up); if (k > .5 + i * .25) paddle(g, x + 28, 132 - Math.round(Math.max(0, .15 - (k - .5 - i * .25)) * 40), marks[i]); }); }
      }
      function finish() {
        state = 'over'; const score = results.reduce((s, x) => s + x ** 1.5, 0) / LOOKS, good = score >= .5, c = C.canvas(240, 180, 'px'), p = c.getContext('2d'); p.drawImage(scene, 100, 36, 240, 180, 0, 0, 240, 180); p.fillStyle = 'rgba(40,10,60,.25)'; p.fillRect(0, 0, 240, 180); C.shadow(p, 84, 168, 22); p.drawImage(self(good ? 'peace' : 'shrug', good ? 'wink' : 'sad'), 20, -18);
        p.fillStyle = '#1b1433'; p.fillRect(118, 168, 122, 12); judges.forEach((j, i) => { p.drawImage(j, 116 + i * 40, 122); paddle(p, 144 + i * 40, 100, marks[i]); });
        life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), perfect: results.filter(x => x >= .99).length, total: LOOKS, results, photo: c });
      }
      life.loop(dt => {
        if (!scene || state === 'load' || state === 'over') return; t += dt; k += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word';
        if (state === 'pick') { left -= dt / TIME; if (left <= 0) { left = 0; walk(); } } else if (state === 'judge' && k >= 2.6) { next(); if (state === 'over') return; }
        bar.style.width = left * 100 + '%'; bar.className = left < .3 ? 'low' : ''; draw();
      });
      C.pic('boutique-day').then(im => { scene = im; next(); }).catch(e => say(e.message, 'poor'));
      return { stop: () => life.stop(), pick, walk, peek: () => ({ state, r, left, theme, sel: { ...sel }, prev, results, slots: SLOTS.map(s => s[0]), wardrobe: Object.fromEntries(SLOTS.map(([s]) => [s, wardrobe[s].map(w => w.tags)])) }) };
    }
  };
})(window);
