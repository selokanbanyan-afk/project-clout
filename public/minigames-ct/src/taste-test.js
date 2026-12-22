// Too Hot to Handle (content: Taste test). Our own game in the package's style. Every dish comes with the house chilli
// sauce. Bite through the dishes on camera and keep the heat in the gold band: that is good TV. Too little is boring,
// too much and you can't talk. A bite's heat arrives a moment later; hold Sip to cool down, but the milk runs out.
// The topic (o.topic) sets the dishes and how hot the sauce is. SAFE TO EDIT (it is not the package).
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, P = MG.props, { el, clamp, rnd, any } = C;
  const W = 288, H = 216, STRIP = 16, SX = 76, FEET = 206, MID = W / 2, TABLE = 172;
  const MENU = {
    'Spicy challenge': [['ramen', 'Fire noodles'], ['chips', 'Ghost chips'], ['ramen', 'Lava ramen']],
    'Street food': [['chips', 'Chilli fries'], ['ramen', 'Street noodles'], ['bread', 'Hot bun']],
    'Night market': [['ramen', 'Dumpling soup'], ['boba', 'Chilli boba'], ['donut', 'Fried dough']],
    'Hidden gem': [['croissant', 'Spiced croissant'], ['cake', 'Pepper cake'], ['toast', 'Chilli toast']],
    'Landmark tour': [['donut', 'Tourist donut'], ['latte', 'Spiced latte'], ['croissant', 'Café croissant']],
    'Home cooking': [['ramen', 'Grandma\'s soup'], ['bread', 'Fresh bread'], ['toast', 'Toast and sauce']]
  };
  const HEAT = { 'Spicy challenge': .3 };
  const CHAT = { low: ['boring…', 'is it even spicy', 'mild 🥱'], good: ['SHE\'S SWEATING', 'drink the milk!!', 'this is cinema', '🔥🔥🔥'], high: ['are you ok??', 'call someone', 'she can\'t talk 😭'] };

  MG.tasteTest = {
    id: 'taste', name: 'Too Hot to Handle',
    how: 'Bite through every dish and keep the heat in the gold band. A bite\'s heat comes a moment later; hold Sip to cool down, but the milk runs out.',
    tips: ['Too mild is boring. Too hot and you can\'t talk.', 'The glass refills slowly while you\'re not sipping.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), topic = MENU[o.topic] ? o.topic : 'Street food';
      const dishes = MENU[topic], BITES = dishes.length * 2, TIME = 26 - 4 * a, SPICE = (HEAT[topic] || .2) + .05 * a, LO = .42 + .04 * a, HI = .74 - .05 * a;
      const view = C.canvas(W, H + STRIP, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word top', ariaLive: 'polite' }), stage = el('div', { className: 'stage edit' }, view, word);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'Your taste test, filming.');
      const pic = C.canvas(84, 84, 'px'), title = el('b'), cap = el('span', { className: 'cap', text: 'Taste test · ' + topic }), film = el('i'), count = el('span', { className: 'lcd' });
      const sip = el('button', { className: 'btn big hold', id: 'taste-sip', text: 'Hold to sip' }), bite = el('button', { className: 'btn pri big', id: 'taste-bite', text: 'Bite' });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief' }, pic, el('div', {}, cap, title, el('div', { className: 'film', title: 'Time left' }, film)), count), stage, el('div', { className: 'under' }, sip, bite)));

      let scene = null, t = 0, heat = .2, glass = 1, pending = [], sipping = false, eaten = 0, chew = 0, inBand = 0, cried = 0, chat = 0, mood = '', over = false;
      const kept = new Map(), person = (pose, face) => { const k = pose + face; if (!kept.has(k)) kept.set(k, C.person(me, { pose, expression: face })); return kept.get(k); };
      const dish = () => dishes[Math.min(dishes.length - 1, Math.floor(eaten / 2))];
      function card() { const [id, name] = dish(), q = pic.getContext('2d'); q.clearRect(0, 0, 84, 84); q.drawImage(P.copy(id, 80), 2, 2); title.textContent = eaten >= BITES ? 'All gone' : name; count.textContent = `${Math.min(eaten, BITES)}/${BITES}`; }
      const say = (s, cls = '') => { word.textContent = s; word.className = 'word top show ' + cls; chat = 1.5; };

      function doBite() {
        if (over || !scene || chew > 0 || eaten >= BITES) return; eaten++; chew = .9; C.sfx('tick');
        pending.push({ at: t + .7, amount: SPICE * rnd(.8, 1.2) }); card(); if (eaten >= BITES) life.after(2.4, finish);
      }
      function finish() {
        if (over) return; over = true; const score = clamp(.6 * Math.min(1, inBand / Math.max(1, t * .8)) + .4 * eaten / BITES - .1 * cried, 0, 1);
        say(score >= .85 ? 'Ten out of ten. Crying.' : score >= .5 ? 'Solid review' : 'Nobody finished the video', score >= .8 ? 'great' : score >= .5 ? '' : 'poor'); C.sfx(score >= .5 ? 'win' : 'bad');
        life.after(1.2, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), bites: eaten, cried, topic }); });
      }
      function paint() {
        g.drawImage(scene, -SX, 0);
        const zone = heat < LO ? 'low' : heat > HI ? 'high' : 'good', face = chew > .45 ? 'happy' : zone === 'low' ? 'bored' : zone === 'good' ? (sipping ? 'shocked' : 'hyped') : 'angry', pose = chew > 0 || sipping ? 'hold' : zone === 'high' ? 'shrug' : 'hips';
        const dx = zone === 'high' ? Math.round(Math.sin(t * 40)) : 0;
        C.shadow(g, MID + dx, FEET, 22); g.drawImage(person(pose, face), MID - 64 + dx, FEET - 186);
        if (heat > LO) { g.globalAlpha = clamp((heat - LO) * 1.4, 0, .45); C.oval(g, MID - 1 + dx, FEET - 152, 11, 4, '#ff4d5e'); g.globalAlpha = 1; }   // the flush
        if (heat > HI - .08) for (let i = 0; i < 3; i++) { const y = (t * 30 + i * 13) % 30; g.fillStyle = '#7bd3ff'; g.fillRect(MID + dx + (i - 1) * 13, FEET - 166 + y, 2, 3); }   // sweat
        // the table, the dish and the milk
        g.drawImage(P.table(150, 'blue'), MID - 78, TABLE - 9); const [id] = dish(); if (eaten < BITES) { const d = P.good(id); g.drawImage(d, MID - 34, TABLE - 36); if (P.HOT[id]) P.steam(g, MID - 14, TABLE - 36, t); }
        const m = P.good('milk'); g.drawImage(m, MID + 18, TABLE - 38); g.fillStyle = '#1b1433'; g.fillRect(MID + 54, TABLE - 34, 5, 28); g.fillStyle = '#f8f9fe'; const gl = Math.round(26 * glass); g.fillRect(MID + 55, TABLE - 7 - gl, 3, gl);
        // the heat meter
        g.fillStyle = '#1b1433'; g.fillRect(0, H, W, STRIP); const L = W - 16; g.fillStyle = '#46527a'; g.fillRect(8, H + 4, L, 8); g.fillStyle = '#ffe14d'; g.fillRect(8 + Math.round(LO * L), H + 4, Math.round((HI - LO) * L), 8);
        const hx = Math.round(Math.min(1, heat) * L); g.fillStyle = zone === 'high' ? '#ff5a4a' : zone === 'good' ? '#ff9a3d' : '#7bb3f5'; g.fillRect(8, H + 7, hx, 2); g.fillStyle = '#fff'; g.fillRect(8 + hx - 1, H + 2, 3, 12);
        let ahead = hx; for (const p of pending) { const w = Math.round(p.amount * L); g.fillStyle = '#ff5a4a'; g.globalAlpha = .4 + .5 * Math.abs(Math.sin(t * 10)); g.fillRect(8 + ahead + 2, H + 10, w, 2); g.globalAlpha = 1; ahead += w; }   // heat on its way
      }

      life.loop(dt => {
        if (!scene || over) return; t += dt; if (chew > 0) chew -= dt; if (chat > 0 && (chat -= dt) <= 0) word.className = 'word top';
        pending = pending.filter(p => { if (t >= p.at) { heat += p.amount; return false; } return true; });
        if (sipping && glass > 0) { heat -= .5 * dt; glass = Math.max(0, glass - .32 * dt); } else if (!sipping) glass = Math.min(1, glass + .07 * dt);
        heat = Math.max(0, heat - .035 * dt);
        if (heat >= 1) { heat = .72; cried++; say('Tears. Actual tears.', 'poor'); C.sfx('bad'); }
        if (heat >= LO && heat <= HI) inBand += dt;
        const zone = heat < LO ? 'low' : heat > HI ? 'high' : 'good'; if (zone !== mood) { mood = zone; if (t > 1) say(any(CHAT[zone]), zone === 'good' ? 'great' : zone === 'high' ? 'poor' : ''); }
        const left = 1 - t / TIME; film.style.width = Math.max(0, left * 100) + '%'; film.className = left < .3 ? 'low' : ''; if (left <= 0) finish();
        sip.disabled = glass <= 0 && !sipping; paint();
      });
      const hold = on => { sipping = on && glass > 0; sip.classList.toggle('down', on); };
      life.on(bite, 'click', doBite); life.on(view, 'pointerdown', e => { e.preventDefault(); doBite(); });
      life.on(sip, 'pointerdown', e => { e.preventDefault(); if (!e.button) hold(true); }); life.on(sip, 'contextmenu', e => e.preventDefault());
      for (const ev of ['pointerup', 'pointercancel', 'blur']) life.on(root, ev, () => hold(false));
      life.on(root, 'keydown', e => { if (!(e.target === document.body || host.contains(e.target))) return; if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); doBite(); } if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') { e.preventDefault(); hold(true); } });
      life.on(root, 'keyup', e => { if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') hold(false); });
      card(); C.pic(o.place || 'night-market-evening').then(i => { scene = i; paint(); }).catch(e => { word.textContent = e.message; word.className = 'word top show poor'; });
      return { stop: () => life.stop(), bite: doBite, hold, peek: () => ({ t, heat, glass, eaten, inBand, cried, LO, HI, over, BITES }) };
    }
  };
})(window);
