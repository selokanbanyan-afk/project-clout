// Mystery Box (content: Unboxing, filmed). Our own game in the package's style: core.js helpers, the rig, the
// package's CSS. Three steps build the suspense: shake it (tap at the end of each swing), peel the tape and lift the
// lid (hold, let go in the gold zone). Then the find comes out of the box.
// The find is given (options.find): it is the one the action opens with the same numbers, so what comes out of the
// box here is what you get. Without one (a test page) it shows a pet. SAFE TO EDIT (it is not the package).
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, { el, clamp, rnd, any } = C;
  const W = 288, H = 216, STRIP = 16, SX = 76, FEET = 206, MID = W / 2, TABLE = 170, INK = '#2d2438';
  const RAYS = { Common: ['#c8cfe6', '#ffffff'], Rare: ['#4686de', '#c0deff'], Epic: ['#8d69d2', '#e2d1ff'], Legendary: ['#f7b92c', '#fff1a6'] };
  const REACT = { Common: ['clap', 'smile'], Rare: ['heart_hands', 'happy'], Epic: ['cheer', 'hyped'], Legendary: ['cheer', 'shocked'] };
  const CHAT = {
    shake: ['what is in there??', 'shake it!!', 'i heard something', 'it rattled 👀'],
    peel: ['slowly…', 'the TAPE', 'peel it peel it', 'my heart'],
    lift: ['OPEN IT', 'i see light!!', 'no way', 'pls be legendary']
  };
  const STEPS = [['shake', 'Shake it', 'Tap at the end of each swing'], ['peel', 'Peel the tape', 'Hold, let go in the gold'], ['lift', 'Lift the lid', 'Hold, let go in the gold']];

  MG.mysteryBox = {
    id: 'unbox', name: 'Mystery Box',
    how: 'Shake it when it rattles, then hold to peel the tape and lift the lid. Let go in the gold zone: suspense is the content.',
    tips: ['Tap at the far end of each swing for the loudest rattle.', 'Hold too long and the tape tears, or the lid flies off.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), S = CT.styles.neon;
      const find = o.find || { name: 'Capybara', rarity: 'Rare', group: 'pet', pet: { species: 'capybara', coat: 'classic' }, duplicate: false, newSkin: false, tokens: 0, box: null };
      const [ray, glow] = RAYS[find.rarity] || RAYS.Common;

      const view = C.canvas(W, H + STRIP, 'px'), g = view.getContext('2d'), buf = C.canvas(S.canvas[0], S.canvas[1]), bg = buf.getContext('2d');
      const word = el('div', { className: 'word top', ariaLive: 'polite' }), flash = el('div', { className: 'flash' }), stage = el('div', { className: 'stage edit' }, view, flash, word);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'Your unboxing, filming.');
      const boxPic = C.canvas(84, 84, 'px'), title = el('b'), hint = el('span', { className: 'cap' }), where = el('span', { className: 'lcd' });
      const sign = el('span', { className: 'sign', ariaLive: 'polite' }), btn = el('button', { className: 'btn pri big hold', id: 'box-act', text: 'Shake' });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief' }, boxPic, el('div', {}, el('span', { className: 'cap', text: find.box ? `Box ${find.box.index} · ${find.box.name}` : 'Mystery box' }), title, hint), where), stage, el('div', { className: 'under split' }, sign, btn)));

      let scene = null, item = null, t = 0, step = -1, state = 'load', v = 0, held = false, zone = { c: .8, w: .16 }, swing = { P: 1, k: 0 }, taps = [], lock = 0, wait = 0, idle = 0, chat = 0, rip = false, lidOff = false, shown = 0;
      const scores = [], kept = new Map();
      const person = (pose, face) => { const k = pose + face; if (!kept.has(k)) kept.set(k, C.person(me, { pose, expression: face })); return kept.get(k); };

      function begin(i) {
        step = i; v = 0; held = false; lock = 0; idle = 0; const [id, name, how] = STEPS[i]; title.textContent = name; hint.textContent = how; where.textContent = `${i + 1}/3`;
        btn.textContent = id === 'shake' ? 'Shake' : 'Hold'; sign.textContent = 'Ready'; sign.className = 'sign warn'; state = 'play'; say(any(CHAT[id]));
        if (id === 'shake') { taps = []; swing = { P: 1.15 - .4 * a, k: 0 }; }
        else zone = id === 'peel' ? { c: rnd(.7, .84), w: .17 - .07 * a } : { c: rnd(.55, .84), w: .15 - .08 * a };
      }
      const say = s => { word.textContent = s; word.className = 'word top show'; chat = 1.6; };
      const swingAt = () => Math.sin(swing.k * Math.PI * 2);

      // ---------- drawing ----------
      function drawBox(x, y, tilt, lift) {
        g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(tilt);
        const bw = 64, bh = 42;
        if (lift > 0 && state !== 'reveal') { g.globalAlpha = clamp(lift * 1.4, 0, 1); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? glow : ray; g.beginPath(); const s = -1.1 + i * .55 + Math.sin(t * 2 + i) * .05; g.moveTo(0, -bh); g.lineTo(Math.sin(s - .1) * 160, -bh - Math.cos(s - .1) * 160); g.lineTo(Math.sin(s + .1) * 160, -bh - Math.cos(s + .1) * 160); g.fill(); } g.globalAlpha = 1; }
        C.box(g, -bw / 2 - 1, -bh - 1, bw + 2, bh + 2, INK); C.box(g, -bw / 2, -bh, bw, bh, '#b9783f'); C.box(g, -bw / 2, -bh, bw, 5, '#d59257'); C.box(g, bw / 2 - 9, -bh, 9, bh, '#8c4e37'); C.box(g, -bw / 2 + 4, -12, 18, 7, '#f6d7b6'); C.box(g, -bw / 2 + 6, -10, 14, 1, '#8a5136'); C.box(g, -bw / 2 + 6, -8, 9, 1, '#8a5136');
        const peeled = step > 1 || state === 'reveal' ? 1 : step === 1 ? v : 0, tapeTop = -bh, tapeLen = bh * (1 - peeled);
        if (tapeLen > 0 && !rip) C.box(g, -7, tapeTop + bh - tapeLen, 14, tapeLen, '#e8d8a0');
        if (step === 1 && !rip && peeled > 0) { g.fillStyle = '#f4e7b8'; g.fillRect(-7, tapeTop + bh - tapeLen - Math.round(peeled * 22), 14, Math.round(peeled * 22)); }
        if (lift > 0) { g.fillStyle = glow; g.globalAlpha = .9; g.fillRect(-bw / 2 + 3, -bh - 3, bw - 6, 4); g.globalAlpha = 1; }
        const off = state === 'reveal', ly = off ? -8 : -bh - 12 - lift * 46, lr = off ? .35 : lidOff ? .5 : lift * .12;
        g.save(); g.translate(off ? bw / 2 + 30 : 0, ly + 6); g.rotate(lr); C.box(g, -bw / 2 - 4, -7, bw + 8, 14, INK); C.box(g, -bw / 2 - 3, -6, bw + 6, 12, '#c98a4b'); C.box(g, -bw / 2 - 3, -6, bw + 6, 3, '#e0a868');
        if (!rip && (step < 1 || (step === 1 && v < .5))) C.box(g, -7, -6, 14, 12, '#e8d8a0'); g.restore();
        g.restore();
      }
      function drawFind(k) {   // k: 0 in the box, 1 risen
        const y = TABLE - 42 - k * 60, x = MID;
        for (let i = 0; i < 10; i++) { const s = t * .7 + i * Math.PI / 5; g.globalAlpha = .4 * k; g.fillStyle = i % 2 ? glow : ray; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(s) * 220, y + Math.sin(s) * 220); g.lineTo(x + Math.cos(s + .18) * 220, y + Math.sin(s + .18) * 220); g.fill(); }
        g.globalAlpha = 1;
        if (find.pet) { const p = C.pet(find.pet, { view: 'front', anim: 'idle', t, mood: 'happy' }); g.drawImage(p, Math.round(x - p.width / 2), Math.round(y - p.height / 2 + 10)); }
        else if (item) { let s = Math.min(72 / item.width, 72 / item.height); if (s >= 1) s = Math.floor(s); const iw = Math.round(item.width * s), ih = Math.round(item.height * s); g.imageSmoothingEnabled = false; g.drawImage(item, Math.round(x - iw / 2), Math.round(y - ih / 2), iw, ih); }
        if (find.pet && find.pet.shiny) for (let i = 0; i < 6; i++) { const s = t * 2 + i; g.fillStyle = '#fff1a6'; g.fillRect(Math.round(x + Math.cos(s) * 40), Math.round(y + Math.sin(s * 1.3) * 30), 2, 2); }
      }
      function strip() {
        g.fillStyle = '#1b1433'; g.fillRect(0, H, W, STRIP); g.fillStyle = '#46527a'; g.fillRect(8, H + 4, W - 16, 8);
        if (state === 'reveal') return; const L = W - 16;
        if (STEPS[step] && STEPS[step][0] === 'shake') { g.fillStyle = '#ffe14d'; g.fillRect(8, H + 4, 26, 8); g.fillRect(W - 34, H + 4, 26, 8); for (let i = 0; i < 3; i++) { g.fillStyle = i < taps.length ? (taps[i] >= .8 ? '#ffe14d' : taps[i] >= .5 ? '#3fce8c' : '#ff5a4a') : '#2e2c4d'; g.fillRect(MID - 16 + i * 12, H + 1, 8, 3); } g.fillStyle = '#fff'; g.fillRect(Math.round(MID + swingAt() * (L / 2 - 3)) - 1, H + 2, 3, 12); return; }
        g.fillStyle = '#ffe14d'; g.fillRect(8 + Math.round((zone.c - zone.w / 2) * L), H + 4, Math.round(zone.w * L), 8);
        g.fillStyle = v >= 1 ? '#ff5a4a' : '#3fce8c'; g.fillRect(8, H + 7, Math.round(Math.min(1, v) * L), 2); g.fillStyle = '#fff'; g.fillRect(8 + Math.round(Math.min(1, v) * L) - 1, H + 2, 3, 12);
      }
      function paint() {
        g.drawImage(scene, -SX, 0);
        const reveal = state === 'reveal', [rp, rf] = find.duplicate ? ['shrug', 'pout'] : REACT[find.rarity] || REACT.Common;
        const id = STEPS[step] ? STEPS[step][0] : 'shake', face = reveal && shown > .4 ? rf : id === 'lift' && held ? 'shocked' : id === 'peel' && held ? 'hyped' : rip ? 'shocked' : 'smile';
        const pose = reveal && shown > .4 ? rp : held ? 'think' : 'hips';
        C.shadow(g, MID, FEET, 22); g.drawImage(person(pose, face), MID - 64, FEET - 186);
        // the table, then the box on it
        C.box(g, 56, TABLE - 1, W - 112, 8, INK); C.box(g, 57, TABLE, W - 114, 3, '#d59257'); C.box(g, 57, TABLE + 3, W - 114, 3, '#8c4e37'); for (const x of [64, W - 72]) { C.box(g, x - 1, TABLE + 7, 10, H - TABLE, INK); C.box(g, x, TABLE + 7, 8, H - TABLE, '#8c4e37'); C.box(g, x, TABLE + 7, 3, H - TABLE, '#b36d42'); }
        const sw = id === 'shake' && state === 'play' ? swingAt() : 0, lift = reveal ? 1 : id === 'lift' ? Math.min(1, v) : 0;
        drawBox(MID + sw * 9, TABLE, sw * .2, lift);
        if (reveal) drawFind(clamp(shown / .8, 0, 1));
        if (reveal && shown > .8) { g.fillStyle = 'rgba(20,12,40,.7)'; g.fillRect(MID - 70, TABLE + 10, 140, 26); g.fillStyle = ray; g.fillRect(MID - 70, TABLE + 10, 140, 2); g.font = '700 10px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = ray; g.fillText(find.rarity.toUpperCase() + (find.pet && find.pet.shiny ? ' · SHINY' : ''), MID, TABLE + 21); g.fillStyle = '#fff'; g.fillText(find.name, MID, TABLE + 32); }
        strip();
      }

      // ---------- input ----------
      function tap() {
        if (state !== 'play' || STEPS[step][0] !== 'shake' || lock > 0) return;
        const s = clamp((Math.abs(swingAt()) - .55) / .4, 0, 1); taps.push(s); lock = .35; C.sfx(s >= .5 ? 'clue' : 'tick');
        sign.textContent = s >= .8 ? 'Loud rattle' : s >= .5 ? 'Rattle' : 'Thud'; sign.className = 'sign ' + (s >= .5 ? 'go' : 'stop'); if (s >= .5) say(any(CHAT.shake));
        if (taps.length >= 3) done(taps.reduce((x, y) => x + y, 0) / 3, null);
      }
      function letGo() {
        if (!held) return; held = false; btn.classList.remove('down'); if (state !== 'play' || STEPS[step][0] === 'shake') return;
        if (v < .04) { v = 0; return; } const d = Math.abs(v - zone.c), q = d <= zone.w / 2 ? 1 : clamp(1 - (d - zone.w / 2) * 4, 0, 1);
        done(q, q >= .8 ? (step === 1 ? 'Clean peel' : 'The chat gasped') : q >= .5 ? 'A polite "ooh"' : v < zone.c ? 'Too soon' : 'Too slow');
      }
      function press(on) {
        if (state !== 'play') return; if (STEPS[step][0] === 'shake') { if (on) tap(); return; }
        if (on && !held) { held = true; btn.classList.add('down'); sign.textContent = step === 1 ? 'Peeling' : 'Lifting'; sign.className = 'sign go'; C.sfx('tick'); } else if (!on) letGo();
      }
      function done(q, said) {
        scores.push(q); state = 'pause'; wait = .9; if (said) { word.textContent = said; word.className = 'word top show ' + (q >= .8 ? 'great' : q >= .5 ? '' : 'poor'); chat = 1.2; } C.sfx(q >= .5 ? 'good' : 'bad');
        sign.textContent = q >= .8 ? 'Great' : q >= .5 ? 'Good' : 'Meh'; sign.className = 'sign ' + (q >= .5 ? 'go' : 'stop');
      }
      function reveal() {
        state = 'reveal'; shown = 0; btn.disabled = true; btn.textContent = 'Revealed'; title.textContent = find.name; hint.textContent = find.duplicate ? `A repeat: ${find.tokens} tokens` : find.pet ? (find.newSkin ? 'A new skin' : 'A new pet') : 'A new find';
        where.textContent = find.rarity; sign.textContent = 'Reveal'; sign.className = 'sign go'; flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); C.sfx(find.rarity === 'Legendary' || find.rarity === 'Epic' ? 'win' : 'good');
        word.textContent = find.duplicate ? 'already got this one 😭' : find.rarity === 'Legendary' ? 'LEGENDARY?!?!' : find.rarity === 'Epic' ? 'EPIC PULL' : find.rarity === 'Rare' ? 'ooh, a rare one' : 'cute!'; word.className = 'word top show ' + (find.rarity === 'Legendary' || find.rarity === 'Epic' ? 'great' : ''); chat = 9;
        const score = scores.reduce((x, y) => x + y, 0) / scores.length; life.after(3.2, () => { state = 'over'; life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), steps: scores, find: find.name }); });
      }

      life.loop(dt => {
        if (!scene || state === 'over' || state === 'load') return; t += dt;
        if (chat > 0 && (chat -= dt) <= 0) word.className = 'word top';
        if (state === 'play') {
          const id = STEPS[step][0]; if (lock > 0) lock -= dt;
          if (!held && (idle += dt) > 10) { done(0, 'Chat got bored'); paint(); return; }   // nobody waits for ever: ten seconds a step
          if (id === 'shake') swing.k += dt / swing.P * (1 + (a > .5 ? Math.sin(t * 1.3) * .25 * a : 0));
          else if (held) { v += dt * (id === 'peel' ? .36 + .32 * a + v * .5 : .44 + .38 * a + v * .6) * (1 + Math.sin(t * 7) * .3 * a); if (v >= 1) { v = 1; held = false; btn.classList.remove('down'); if (id === 'peel') rip = true; else lidOff = true; done(0, id === 'peel' ? 'Ripped the tape!' : 'The lid flew off'); } }
        } else if (state === 'pause' && (wait -= dt) <= 0) { if (step < 2) begin(step + 1); else reveal(); }
        else if (state === 'reveal') shown += dt;
        paint();
      });
      for (const target of [btn, view]) { life.on(target, 'pointerdown', e => { e.preventDefault(); if (e.button) return; btn.focus({ preventScroll: true }); press(true); }); life.on(target, 'contextmenu', e => e.preventDefault()); }
      for (const ev of ['pointerup', 'pointercancel', 'blur']) life.on(root, ev, () => press(false));
      life.on(root, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.target === document.body || host.contains(e.target))) { e.preventDefault(); press(true); } });
      life.on(root, 'keyup', e => { if (e.key === ' ' || e.key === 'Enter') press(false); });

      // the box's own picture on the card
      if (find.box && find.box.picture) { const i = new Image(); i.onload = () => { const q = boxPic.getContext('2d'), s = Math.min(84 / i.width, 84 / i.height); q.imageSmoothingEnabled = false; q.drawImage(i, (84 - i.width * s) / 2, (84 - i.height * s) / 2, i.width * s, i.height * s); }; i.src = find.box.picture; }
      const pics = [C.pic(o.place || 'boutique-day').then(i => { scene = i; })];
      if (find.picture) pics.push(new Promise(ok => { const i = new Image(); i.onload = () => { item = i; ok(); }; i.onerror = () => ok(); i.src = find.picture; }));
      Promise.all(pics).then(() => { begin(0); paint(); }).catch(e => { word.textContent = e.message; word.className = 'word top show poor'; });
      return { stop: () => life.stop(), press, peek: () => ({ state, step, v, zone, swing: swingAt(), scores, find }) };
    }
  };
})(window);
