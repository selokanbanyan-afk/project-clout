// Flat Lay (content: Gifted post). Our own game in the package's style. The brand sent its product: lay it out on the
// table with your props, seen from above, and meet the brand's three asks before the light goes. Tap a piece, then a
// spot (tap a placed piece to pick it up again). Two photos. The brand (o.brand = { id, name }) sets the product and
// its colour. SAFE TO EDIT (it is not the package).
(function (root) {
  const MG = root.MiniGames, C = MG.core, ART = MG.art, P = MG.props, { el, clamp, any, shuffle } = C;
  const W = 288, H = 216, COLS = 5, ROWS = 3, CW = 48, CH = 56, X0 = (W - COLS * CW) / 2, Y0 = (H - ROWS * CH) / 2, INK = '#2d2438';
  const POWER = [[1, 0], [3, 0], [1, 2], [3, 2]].map(([c, r]) => r * COLS + c);
  const HUE = ['yellow', 'purple', 'teal', 'pink', 'blue', 'green'];
  const BRAND = { 'sunny-soda': ['can', 'yellow'], edgewave: ['can', 'purple'], threadbare: ['tote', 'teal'], luxelane: ['perfume', 'pink'], 'pocket-pixel': ['console', 'blue'] };

  // the pieces themselves are painted in art.js (ART.prop): the product and four props, some in the brand's colour
  const FIXED = { latte: 'cream', croissant: 'orange', donut: 'pink-iced' };
  const RULES = {
    power: ['On a + mark', 'The product sits on a + mark', (L, pr) => POWER.includes(L.indexOf(pr))],
    colour: c => ['A ' + c + ' prop', 'At least one prop in the brand\'s colour', L => L.some(p => p && !p.product && p.hue === c)],
    room: ['Room to breathe', 'Nothing right next to the product', (L, pr) => { const i = L.indexOf(pr); if (i < 0) return false; const c = i % COLS, r = Math.floor(i / COLS); return L.every((p, j) => !p || p === pr || Math.max(Math.abs(j % COLS - c), Math.abs(Math.floor(j / COLS) - r)) > 1); }],
    balance: ['Balanced', 'As many props left of the product as right', (L, pr) => { const i = L.indexOf(pr); if (i < 0) return false; let l = 0, r = 0; L.forEach((p, j) => { if (p && p !== pr) { if (j % COLS < i % COLS) l++; else if (j % COLS > i % COLS) r++; } }); return l === r && l > 0; }],
    corners: ['Clear corners', 'Nothing in the four corners', L => [0, COLS - 1, COLS * (ROWS - 1), COLS * ROWS - 1].every(i => !L[i])],
    all: ['Use every prop', 'Every piece is on the table', (L, pr, pieces) => pieces.every(p => L.includes(p))]
  };

  MG.flatLay = {
    id: 'flat', name: 'Flat Lay',
    how: 'Lay the brand\'s product out with your props, seen from above. Meet the brand\'s three asks before the light goes, then take the photo.',
    tips: ['Tap a piece, then a spot. Tap a placed piece to pick it up.', 'The + marks are where the eye goes first.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), life = C.life(), brand = o.brand && BRAND[o.brand.id] ? o.brand : { id: 'sunny-soda', name: 'Sunny Soda' }, [shape, colour] = BRAND[brand.id], N = 2, TIME = 21 - 5 * a;
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word top', ariaLive: 'polite' }), flash = el('div', { className: 'flash' }), stage = el('div', { className: 'stage edit' }, view, flash, word);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'The table, from above.');
      const title = el('b', { text: brand.name + ' sent you something' }), film = el('i'), count = el('span', { className: 'lcd' }), asks = el('ul', { className: 'ct-asks' });
      const pass = el('div', { className: 'pass' }), btn = el('button', { className: 'btn pri big', id: 'flat-shoot', text: 'Take the photo' }), tray = el('div', { className: 'tray' }, Array.from({ length: N }, (_, i) => el('div', { className: 'polaroid empty' }, el('span', { text: i + 1 }))));
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief slim' }, el('div', {}, el('span', { className: 'cap', text: 'Gifted post · #ad' }), title, asks, el('div', { className: 'film', title: 'Daylight left' }, film)), count), stage, pass, el('div', { className: 'under' }, tray, btn)));

      let n = -1, t = 0, layout = [], pieces = [], rules = [], held = null, state = 'play', wait = 0; const results = [];
      const pic = p => ART.prop(p.shape, p.hue);

      function next() {
        n++; if (n >= N) return finish(); t = 0; held = null; state = 'play'; layout = Array(COLS * ROWS).fill(null); count.textContent = `${n + 1}/${N}`; word.className = 'word top';
        const others = shuffle(HUE.filter(h => h !== colour)), product = { shape, hue: colour, product: true, name: brand.name };
        const kinds = shuffle(['shades', 'notebook', 'phone', 'flower', 'latte', 'croissant', 'donut']).slice(0, 4);
        const tinted = kinds.filter(k => !FIXED[k]); const match = tinted.length ? any(tinted) : null;
        pieces = [product, ...kinds.map((k, i) => ({ shape: k, hue: FIXED[k] || (k === match ? colour : others[i % others.length]), name: k }))];
        rules = [RULES.power, RULES.colour(colour), ...shuffle([RULES.room, RULES.balance, RULES.corners, RULES.all]).slice(0, 1 + (a > .5 ? 1 : 0))].slice(0, 3 + (a > .5 ? 1 : 0));
        title.textContent = n ? 'Another angle for ' + brand.name : brand.name + ' sent you something'; tray0(); check();
      }
      function tray0() {
        pass.replaceChildren(...pieces.map(p => { const b = el('button', { className: 'btn dish' + (held === p ? ' ct-held' : ''), disabled: layout.includes(p) || state !== 'play', title: p.product ? brand.name : p.name }, copy(p), el('span', { text: p.product ? brand.name : p.name })); life.on(b, 'click', () => { held = held === p ? null : p; C.sfx('tick'); tray0(); }); return b; }));
      }
      const copy = p => { const c = C.canvas(40, 40, 'px'); c.getContext('2d').drawImage(pic(p), 0, 0); return c; };
      function check() { asks.replaceChildren(...rules.map(([name, why, ok]) => el('li', { className: ok(layout, pieces[0], pieces) ? 'ok' : '', title: why, text: name }))); }
      function spotAt(e) { const r = view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, c = Math.floor((x - X0) / CW), w = Math.floor((y - Y0) / CH); return c >= 0 && c < COLS && w >= 0 && w < ROWS ? w * COLS + c : -1; }
      function tapSpot(i) {
        if (state !== 'play' || i < 0) return;
        if (layout[i] && !held) { held = layout[i]; layout[i] = null; } else if (held) { const from = layout.indexOf(held); if (from >= 0) layout[from] = null; const there = layout[i]; layout[i] = held; held = there || null; } else return;
        C.sfx('clue'); tray0(); check();
      }
      // the table from above: pale planks, a hemmed linen cloth, the window's light lying across it
      const cloth = () => ART.keep('cloth', W, H, g => { const R = ART.r, x = X0 - 6, y = Y0 - 6, w = COLS * CW + 12, h = ROWS * CH + 12; ART.planks(g, 0, 0, W, H, ART.PALE, 24, 14); g.globalAlpha = .26; R(g, '#5e2f2a', x + 3, y + 4, w, h); g.globalAlpha = 1; R(g, '#d8bfa6', x, y, w, h); R(g, '#fdf4e6', x, y, w - 1, h - 1); g.globalAlpha = .5; for (let i = 0; i < w; i += 3) R(g, '#f3e5d2', x + i, y, 1, h); for (let j = 0; j < h; j += 3) R(g, '#f3e5d2', x, y + j, w, 1); g.globalAlpha = 1; for (let i = 3; i < w - 4; i += 5) { R(g, '#e8a58c', x + i, y + 2, 3, 1); R(g, '#e8a58c', x + i, y + h - 4, 3, 1); } for (let j = 3; j < h - 4; j += 5) { R(g, '#e8a58c', x + 2, y + j, 1, 3); R(g, '#e8a58c', x + w - 4, y + j, 1, 3); } ART.shine(g, 0, 0, W, H, [[150, 62], [226, 18]], '#fff6d8', .34); });
      function paint() {
        g.drawImage(cloth(), 0, 0);
        for (let i = 0; i < COLS * ROWS; i++) { const x = X0 + (i % COLS) * CW, y = Y0 + Math.floor(i / COLS) * CH; g.fillStyle = 'rgba(120,80,70,.42)'; for (const [a, b] of [[0, 0], [CW, 0], [0, CH], [CW, CH]]) { g.fillRect(x + a - 2, y + b, 5, 1); g.fillRect(x + a, y + b - 2, 1, 5); } if (POWER.includes(i)) { g.fillStyle = 'rgba(207,23,98,.55)'; g.fillRect(x + CW / 2 - 5, y + CH / 2, 11, 1); g.fillRect(x + CW / 2, y + CH / 2 - 5, 1, 11); } }
        layout.forEach((p, i) => { if (!p) return; const x = X0 + (i % COLS) * CW + 4, y = Y0 + Math.floor(i / COLS) * CH + 8; g.globalAlpha = .22; g.filter = 'brightness(0)'; g.drawImage(pic(p), x + 2, y + 3); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(pic(p), x, y); });
        if (held) { g.font = '700 10px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText('Tap a spot', W / 2, H - 4); }
        const light = clamp(t / TIME, 0, 1); if (light > .6) { g.fillStyle = `rgba(27,20,51,${(light - .6) * .8})`; g.fillRect(0, 0, W, H); }
      }
      function shoot() {
        if (state !== 'play') return; C.sfx('shutter'); flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
        const met = rules.filter(r => r[2](layout, pieces[0], pieces)).length, onTable = layout.includes(pieces[0]), score = onTable ? clamp(.85 * met / rules.length + .15 * (1 - t / TIME), 0, 1) : 0;
        const say = !onTable ? 'Where\'s the product?' : met === rules.length ? brand.name + ' loves it' : met >= rules.length - 1 ? 'Nearly on brief' : 'Off brief';
        paint(); const c = C.canvas(96, 72, 'px'); c.getContext('2d').drawImage(view, 0, 0, W, H, 0, 0, 96, 72);
        results.push({ score, met, of: rules.length }); const slot = tray.children[n]; slot.className = 'polaroid' + (score >= .8 ? ' great' : ''); slot.replaceChildren(c, el('span', { text: say }));
        word.textContent = say; word.className = 'word top show ' + (score >= .8 ? 'great' : score >= .5 ? '' : 'poor'); C.sfx(score >= .5 ? 'good' : 'bad'); state = 'after'; wait = 1.6; held = null; tray0();
      }
      function finish() { state = 'over'; const score = results.reduce((s, r) => s + r.score, 0) / N; life.after(.2, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), photos: results, brand: brand.name }); }); }

      life.loop(dt => {
        if (state === 'over') return; if (state === 'after') { if ((wait -= dt) <= 0) next(); return; }
        t += dt; const left = 1 - t / TIME; film.style.width = Math.max(0, left * 100) + '%'; film.className = left < .3 ? 'low' : ''; if (left <= 0) { shoot(); return; } paint();
      });
      life.on(btn, 'click', shoot); life.on(view, 'pointerdown', e => { e.preventDefault(); tapSpot(spotAt(e)); });
      next();
      return { stop: () => life.stop(), shoot, place: (pieceIndex, spot) => { held = pieces[pieceIndex]; tapSpot(spot); }, peek: () => ({ state, n, t, rules: rules.map(r => [r[0], r[2](layout, pieces[0], pieces)]), layout: layout.map(p => p && (p.product ? 'product' : p.shape + ':' + p.hue)), pieces: pieces.map(p => p.shape + ':' + p.hue), colour, results }) };
    }
  };
})(window);
