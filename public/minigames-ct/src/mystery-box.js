// Mystery Box (content: Unboxing, filmed). Our own game in the package's style: core.js helpers, the rig, the
// package's CSS. Three steps build the suspense: shake it (tap at the end of each swing, faster each time), peel the
// tape (hold, let go in the gold zone), then lift the lid: the longer you keep them waiting the better, but at a hidden
// point the lid flies off. It creaks just before. Then the find comes out of the box.
// The find is given (options.find): it is the one the action opens with the same numbers, so what comes out of the
// box here is what you get. Without one (a test page) it shows a pet. SAFE TO EDIT (it is not the package).
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, ART = MG.art, K = MG.kit, { el, clamp, rnd, any } = C;
  const W = 288, H = 216, STRIP = 16, SX = 76, FEET = 206, MID = W / 2, TABLE = 170, INK = '#2d2438';
  const RARITY = id => TX(id, { Common: 'Umum', Uncommon: 'Lumayan', Rare: 'Langka', Epic: 'Epik', Legendary: 'Legendaris' }[id] || id); // the rarity is an id: only shown through this
  const RAYS = { Common: ['#c8cfe6', '#ffffff'], Rare: ['#4686de', '#c0deff'], Epic: ['#8d69d2', '#e2d1ff'], Legendary: ['#f7b92c', '#fff1a6'] };
  const REACT = { Common: ['clap', 'smile'], Rare: ['heart_hands', 'happy'], Epic: ['cheer', 'hyped'], Legendary: ['cheer', 'shocked'] };
  const CHAT = {
    shake: [TX('what is in there??', 'isinya apaan??'), TX('shake it!!', 'kocok kak!!'), TX('i heard something', 'gue denger sesuatu'), TX('it rattled 👀', 'bunyi woi 👀')],
    peel: [TX('slowwwly', 'pelan pelannn'), TX('the tape sound yesss', 'suara lakbannya enak'), TX('peel it peel it', 'kupas kupas'), TX('i can\'t watch', 'deg-degan gue')],
    lift: [TX('OPEN IT', 'BUKA WOI'), TX('i see light!!', 'ada cahayanya!!'), TX('no way', 'demi apa'), TX('pls be legendary', 'legendaris plis')]
  };
  const STEPS = [['shake', TX('Shake it', 'Kocok kotaknya'), TX('Tap at the end of each swing', 'Ketuk di ujung tiap ayunan')], ['peel', TX('Peel the tape', 'Kupas lakbannya'), TX('Hold, let go in the gold', 'Tahan, lepas di emas')], ['lift', TX('Lift the lid', 'Angkat tutupnya'), TX('Hold as long as you dare. It creaks before it flies off', 'Tahan lama-lama. Lepas kalau berderit')]];

  MG.mysteryBox = {
    id: 'unbox', name: TX('Mystery Box', 'Kotak Misteri'),
    how: TX('Shake it, peel the tape, then lift the lid as slowly as you dare. Longer pays more, but let go when it creaks or the lid flies off.', 'Kocok, kupas lakbannya, lalu angkat tutupnya sepelan mungkin. Makin lama makin bagus, tapi lepas saat berderit atau tutupnya terlempar.'),
    tips: [TX('Tap at the far end of each swing for the loudest rattle.', 'Ketuk di ujung ayunan supaya bunyinya paling keras.'), TX('The lid creaks and shakes just before it flies off. A soft bump is nothing to worry about.', 'Tutupnya berderit dan bergetar sebelum terlempar. Getaran kecil nggak apa-apa.'), TX('A good shake and a clean peel make the warning come earlier.', 'Kocokan dan kupasan yang bagus bikin peringatannya datang lebih awal.')],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), S = CT.styles.neon;
      const find = o.find || { name: 'Capybara', rarity: 'Rare', group: 'pet', pet: { species: 'capybara', coat: 'classic' }, duplicate: false, newSkin: false, tokens: 0, box: null };
      const [ray, glow] = RAYS[find.rarity] || RAYS.Common;

      const view = C.canvas(W, H + STRIP, 'px'), g = view.getContext('2d'), buf = C.canvas(S.canvas[0], S.canvas[1]), bg = buf.getContext('2d');
      const word = el('div', { className: 'word top', ariaLive: 'polite' }), flash = el('div', { className: 'flash' }), stage = el('div', { className: 'stage edit' }, view, flash, word);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', TX('Your unboxing, being filmed', 'Unboxing-mu, sedang direkam'));
      const boxPic = C.canvas(84, 84, 'px'), title = el('b'), hint = el('span', { className: 'cap' }), where = el('span', { className: 'lcd' });
      const sign = el('span', { className: 'sign', ariaLive: 'polite' }), btn = el('button', { className: 'btn pri big hold', id: 'box-act', text: TX('Shake', 'Kocok') });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief' }, boxPic, el('div', {}, el('span', { className: 'cap', text: find.box ? TX(`Box ${find.box.index} · ${find.box.name}`, `Kotak ${find.box.index} · ${find.box.name}`) : TX('Mystery box', 'Kotak misteri') }), title, hint), where), stage, el('div', { className: 'under split' }, sign, btn)));

      let bumpT = 0, scene = null, item = null, t = 0, step = -1, state = 'load', v = 0, held = false, zone = { c: .8, w: .16 }, swing = { P: 1, k: 0 }, taps = [], lock = 0, wait = 0, idle = 0, chat = 0, rip = false, creaked = false, lidOff = false, shown = 0;
      const scores = [], kept = new Map();
      const person = (pose, face) => { const k = pose + face; if (!kept.has(k)) kept.set(k, C.person(me, { pose, expression: face })); return kept.get(k); };

      function begin(i) {
        step = i; v = 0; held = false; lock = 0; idle = 0; const [id, name, how] = STEPS[i]; title.textContent = name; hint.textContent = how; where.textContent = `${i + 1}/3`;
        btn.textContent = id === 'shake' ? TX('Shake', 'Kocok') : TX('Hold', 'Tahan'); sign.textContent = TX('Ready', 'Siap'); sign.className = 'sign warn'; state = 'play'; say(any(CHAT[id]));
        if (id === 'shake') { taps = []; swing = { P: 1.15 - .4 * a, k: 0 }; }
        else if (id === 'lift') { zone = { pop: rnd(.66, 1), creak: (.3 + .16 * a) * (1 + .15 * a) * (.32 + .22 * scores.reduce((x, y) => x + y, 0) / Math.max(1, scores.length)), fake: a > .3 ? rnd(.2, .5) : 2, c: 2, w: 0 }; creaked = false; } else zone = id === 'peel' ? { c: rnd(.7, .84), w: .17 - .07 * a } : { c: rnd(.55, .84), w: .15 - .08 * a };
      }
      const say = s => { word.textContent = s; word.className = 'word top show'; chat = 1.6; };
      const swingAt = () => Math.sin(swing.k * Math.PI * 2);

      // ---------- drawing ----------
      // the parcel, its lid and the table: painted once, with corrugated edges, a printed label and the "this way up" arrows
      const CARD = ['#6b3a26', '#8c4e37', '#b9783f', '#d59257', '#f0bc7f'];
      const carton = () => ART.keep('carton', 66, 44, g => { const R = ART.r; ART.block(g, 0, 0, 66, 44, CARD, INK); ART.speck(g, 3, 6, 58, 34, ['#c98a4b', '#a86a38'], 46, 6, 4, 1); R(g, '#a5653a', 52, 2, 1, 40); g.globalAlpha = .4; R(g, '#8c4e37', 53, 2, 11, 40); g.globalAlpha = 1; for (let y = 5; y < 42; y += 3) R(g, '#c98a4b', 62, y, 2, 1); R(g, '#8c4e37', 4, 27, 21, 13); R(g, '#fff4e2', 4, 26, 20, 13); R(g, '#e05a4a', 4, 26, 20, 3); for (const [y, w] of [[31, 13], [33, 9]]) R(g, '#8a5136', 6, y, w, 1); for (let i = 0; i < 9; i++) if (i % 3 !== 1) R(g, INK, 6 + i * 2, 35, 1, 3); for (const x of [43, 48]) { R(g, '#8c4e37', x + 1, 29, 1, 8); R(g, '#8c4e37', x, 30, 3, 1); R(g, '#8c4e37', x - 1, 31, 5, 1); } R(g, '#8c4e37', 42, 38, 10, 1); });
      const lidPic = () => ART.keep('lid', 72, 14, g => { const R = ART.r; ART.block(g, 0, 0, 72, 14, ['#8c4e37', '#a5653a', '#c98a4b', '#e0a868', '#ffd9a4'], INK); for (let x = 5; x < 68; x += 4) R(g, '#b9783f', x, 9, 2, 1); });
      const bench = () => ART.keep('bench', W - 104, H - TABLE + 4, (g, w, h) => { const R = ART.r; for (const x of [12, w - 24]) ART.block(g, x, 6, 12, h, ART.WOOD); g.globalAlpha = .45; R(g, '#3a1c20', 13, 9, 10, 5); R(g, '#3a1c20', w - 23, 9, 10, 5); g.globalAlpha = 1; ART.block(g, 0, 0, w, 11, ART.WOOD); R(g, ART.WOOD[4], 3, 2, w - 7, 1); ART.speck(g, 4, 4, w - 10, 4, [ART.WOOD[1], ART.WOOD[3]], 18, 5, 12, 1); });
      function drawBox(x, y, tilt, lift) {
        g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(tilt);
        const bw = 64, bh = 42;
        if (lift > 0 && state !== 'reveal') { g.globalAlpha = clamp(lift * 1.4, 0, 1); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? glow : ray; g.beginPath(); const s = -1.1 + i * .55 + Math.sin(t * 2 + i) * .05; g.moveTo(0, -bh); g.lineTo(Math.sin(s - .1) * 160, -bh - Math.cos(s - .1) * 160); g.lineTo(Math.sin(s + .1) * 160, -bh - Math.cos(s + .1) * 160); g.fill(); } g.globalAlpha = 1; }
        g.drawImage(carton(), -bw / 2 - 1, -bh - 1);
        const peeled = step > 1 || state === 'reveal' ? 1 : step === 1 ? v : 0, tapeTop = -bh, tapeLen = bh * (1 - peeled);
        if (tapeLen > 0 && !rip) { C.box(g, -7, tapeTop + bh - tapeLen, 14, tapeLen, '#e8d8a0'); C.box(g, -7, tapeTop + bh - tapeLen, 1, tapeLen, '#fff6d0'); C.box(g, 5, tapeTop + bh - tapeLen, 2, tapeLen, '#c9b67c'); }
        if (step === 1 && !rip && peeled > 0) { g.fillStyle = '#f4e7b8'; g.fillRect(-7, tapeTop + bh - tapeLen - Math.round(peeled * 22), 14, Math.round(peeled * 22)); }
        if (lift > 0) { g.fillStyle = glow; g.globalAlpha = .9; g.fillRect(-bw / 2 + 3, -bh - 3, bw - 6, 4); g.globalAlpha = 1; }
        const off = state === 'reveal', ly = off ? -8 : -bh - 12 - lift * 46, lr = off ? .35 : lidOff ? .5 : lift * .12;
        g.save(); g.translate(off ? bw / 2 + 30 : 0, ly + 6); g.rotate(lr); g.drawImage(lidPic(), -bw / 2 - 4, -7);
        if (!rip && (step < 1 || (step === 1 && v < .5))) { C.box(g, -7, -6, 14, 12, '#e8d8a0'); C.box(g, -7, -6, 14, 1, '#fff6d0'); C.box(g, 5, -6, 2, 12, '#c9b67c'); } g.restore();
        g.restore();
      }
      function drawFind(k) {   // k: 0 in the box, 1 risen
        const y = TABLE - 42 - k * 60, x = MID;
        for (let i = 0; i < 10; i++) { const s = t * .7 + i * Math.PI / 5; g.globalAlpha = .4 * k; g.fillStyle = i % 2 ? glow : ray; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(s) * 220, y + Math.sin(s) * 220); g.lineTo(x + Math.cos(s + .18) * 220, y + Math.sin(s + .18) * 220); g.fill(); }
        g.globalAlpha = 1;
        const dark = shown < .85, shade = c => { if (!dark) return c; const q = C.canvas(c.width, c.height), z = q.getContext('2d'); z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#1b103a'; z.fillRect(0, 0, c.width, c.height); return q; };
        if (find.pet) { const p = shade(C.pet(find.pet, { view: 'front', anim: 'idle', t, mood: 'happy' })); g.drawImage(p, Math.round(x - p.width / 2), Math.round(y - p.height / 2 + 10)); }
        else if (item) { let s = Math.min(72 / item.width, 72 / item.height); if (s >= 1) s = Math.floor(s); const iw = Math.round(item.width * s), ih = Math.round(item.height * s); g.imageSmoothingEnabled = false; g.drawImage(shade(item), Math.round(x - iw / 2), Math.round(y - ih / 2), iw, ih); }
        if (find.pet && find.pet.shiny) for (let i = 0; i < 6; i++) { const s = t * 2 + i; g.fillStyle = '#fff1a6'; g.fillRect(Math.round(x + Math.cos(s) * 40), Math.round(y + Math.sin(s * 1.3) * 30), 2, 2); }
      }
      function strip() {
        g.fillStyle = '#1b1433'; g.fillRect(0, H, W, STRIP); g.fillStyle = '#46527a'; g.fillRect(8, H + 4, W - 16, 8);
        if (state === 'reveal') return; const L = W - 16;
        if (STEPS[step] && STEPS[step][0] === 'shake') { g.fillStyle = '#ffe14d'; g.fillRect(8, H + 4, 26, 8); g.fillRect(W - 34, H + 4, 26, 8); for (let i = 0; i < 3; i++) { g.fillStyle = i < taps.length ? (taps[i] >= .8 ? '#ffe14d' : taps[i] >= .5 ? '#3fce8c' : '#ff5a4a') : '#2e2c4d'; g.fillRect(MID - 16 + i * 12, H + 1, 8, 3); } g.fillStyle = '#fff'; g.fillRect(Math.round(MID + swingAt() * (L / 2 - 3)) - 1, H + 2, 3, 12); return; }
        if (STEPS[step] && STEPS[step][0] === 'lift') { const n = Math.round(Math.min(1, v) * L); for (let i = 0; i < L; i += 4) { const k = i / L; g.fillStyle = i < n ? (k < .4 ? '#3fce8c' : k < .7 ? '#ffe14d' : '#ff9a3c') : '#2e2c4d'; g.fillRect(8 + i, H + 4, 3, 8); } g.fillStyle = '#fff'; g.fillRect(8 + n - 1, H + 2, 3, 12); return; }
        g.fillStyle = '#ffe14d'; g.fillRect(8 + Math.round((zone.c - zone.w / 2) * L), H + 4, Math.round(zone.w * L), 8);
        g.fillStyle = v >= 1 ? '#ff5a4a' : '#3fce8c'; g.fillRect(8, H + 7, Math.round(Math.min(1, v) * L), 2); g.fillStyle = '#fff'; g.fillRect(8 + Math.round(Math.min(1, v) * L) - 1, H + 2, 3, 12);
      }
      function paint() {
        g.drawImage(scene, -SX, 0);
        const reveal = state === 'reveal', [rp, rf] = find.duplicate ? ['shrug', 'pout'] : REACT[find.rarity] || REACT.Common;
        const id = STEPS[step] ? STEPS[step][0] : 'shake', face = reveal && shown > .4 ? rf : id === 'lift' && held ? 'shocked' : id === 'peel' && held ? 'hyped' : rip ? 'shocked' : 'smile';
        const pose = reveal && shown > .4 ? rp : held ? 'think' : 'hips';
        const aside = reveal ? Math.round(74 * clamp(shown / .35, 0, 1)) : 0; C.shadow(g, MID - aside, FEET, 22); g.drawImage(person(pose, face), MID - 64 - aside, FEET - 186);
        // the lights go down as the lid goes up: all eyes on the box
        const dim = id === 'lift' && !reveal ? .55 * clamp(v * 1.5, 0, 1) : reveal ? .55 * clamp(1 - (shown - .9) * 2, .35, 1) : 0; if (dim > 0) { g.fillStyle = `rgba(20,12,40,${dim})`; g.fillRect(0, 0, W, H); }
        // the table, then the box on it
        g.drawImage(bench(), 52, TABLE - 2);
        const sw = id === 'shake' && state === 'play' ? swingAt() : 0, lift = reveal ? 1 : id === 'lift' ? Math.min(1, v) : 0;
        const nerves = creaked && held ? Math.sin(t * 70) * 2 : bumpT > 0 ? Math.sin(t * 30) : 0; drawBox(MID + sw * 9 + nerves, TABLE, sw * .2, lift);
        if (reveal) drawFind(clamp(shown / .8, 0, 1));
        if (reveal && shown > .8) { g.fillStyle = 'rgba(20,12,40,.7)'; g.fillRect(MID - 70, TABLE + 10, 140, 26); g.fillStyle = ray; g.fillRect(MID - 70, TABLE + 10, 140, 2); g.font = '700 10px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = ray; g.fillText(RARITY(find.rarity).toUpperCase() + (find.pet && find.pet.shiny ? TX(' · SHINY', ' · SHINY') : ''), MID, TABLE + 21); g.fillStyle = '#fff'; g.fillText(find.name, MID, TABLE + 32); }
        strip();
      }

      // ---------- input ----------
      function tap() {
        if (state !== 'play' || STEPS[step][0] !== 'shake' || lock > 0) return;
        const s = clamp((Math.abs(swingAt()) - .55) / .4, 0, 1); taps.push(s); lock = .3; swing.P *= .84; K.drum(s >= .8 ? 'kick' : 'hat'); C.sfx(s >= .5 ? 'clue' : 'tick');
        sign.textContent = s >= .8 ? TX('Loud rattle', 'Keras') : s >= .5 ? TX('Rattle', 'Bunyi') : TX('Thud', 'Pelan'); sign.className = 'sign ' + (s >= .5 ? 'go' : 'stop'); if (s >= .5) say(any(CHAT.shake));
        if (taps.length >= 3) done(taps.reduce((x, y) => x + y, 0) / 3, null);
      }
      function letGo() {
        if (!held) return; held = false; btn.classList.remove('down'); if (state !== 'play' || STEPS[step][0] === 'shake') return;
        if (v < .04) { v = 0; return; } if (STEPS[step][0] === 'lift') { const q = clamp(.06 + v / Math.min(1, zone.pop) * .97, 0, 1); done(q, q >= .8 ? TX('The chat gasped', 'Chat langsung heboh') : q >= .5 ? TX('A polite “ooh”', 'Chat: “ooh” doang') : TX('Too soon!', 'Kecepetan!')); return; } const d = Math.abs(v - zone.c), q = d <= zone.w / 2 ? 1 : clamp(1 - (d - zone.w / 2) * 4, 0, 1);
        done(q, q >= .8 ? (step === 1 ? TX('Clean peel', 'Kupasan rapi') : TX('The chat gasped', 'Chat langsung heboh')) : q >= .5 ? TX('A polite “ooh”', 'Chat: “ooh” doang') : v < zone.c ? TX('Too soon', 'Kecepetan') : TX('Too slow', 'Kelamaan'));
      }
      function press(on) {
        if (state !== 'play') return; if (STEPS[step][0] === 'shake') { if (on) tap(); return; }
        if (on && !held) { held = true; btn.classList.add('down'); sign.textContent = step === 1 ? TX('Peeling', 'Kupas') : TX('Lifting', 'Angkat'); sign.className = 'sign go'; C.sfx('tick'); } else if (!on) letGo();
      }
      function done(q, said) {
        scores.push(q); state = 'pause'; wait = .9; if (said) { word.textContent = said; word.className = 'word top show ' + (q >= .8 ? 'great' : q >= .5 ? '' : 'poor'); chat = 1.2; } C.sfx(q >= .5 ? 'good' : 'bad');
        sign.textContent = q >= .8 ? TX('Great', 'Mantap') : q >= .5 ? TX('Good', 'Bagus') : TX('Meh', 'Biasa'); sign.className = 'sign ' + (q >= .5 ? 'go' : 'stop');
      }
      function reveal() {
        state = 'reveal'; shown = 0; btn.disabled = true; btn.textContent = TX('Revealed', 'Terbuka'); title.textContent = find.name; hint.textContent = find.duplicate ? TX(`You had this one: ${find.tokens} tokens`, `Sudah punya: ${find.tokens} token`) : find.pet ? (find.newSkin ? TX('A new skin', 'Skin baru') : TX('A new pet', 'Peliharaan baru')) : TX('A new find', 'Barang baru');
        where.textContent = RARITY(find.rarity); sign.textContent = TX('Reveal', 'Isinya'); sign.className = 'sign go'; flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); C.sfx(find.rarity === 'Legendary' || find.rarity === 'Epic' ? 'win' : 'good');
        word.textContent = find.duplicate ? TX('already got this one 😭', 'yah udah punya 😭') : find.rarity === 'Legendary' ? TX('LEGENDARY?!?!', 'LEGENDARIS?!?!') : find.rarity === 'Epic' ? TX('EPIC PULL', 'EPIK WOI') : find.rarity === 'Rare' ? TX('ooh a rare one', 'wih langka nih') : TX('aw cute', 'lucu bangett'); word.className = 'word top show ' + (find.rarity === 'Legendary' || find.rarity === 'Epic' ? 'great' : ''); chat = 9;
        const score = scores.reduce((x, y) => x + y, 0) / scores.length; life.after(3.2, () => { state = 'over'; life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), steps: scores, find: find.name }); });
      }

      life.loop(dt => {
        if (!scene || state === 'over' || state === 'load') return; t += dt;
        if (chat > 0 && (chat -= dt) <= 0) word.className = 'word top';
        if (state === 'play') {
          const id = STEPS[step][0]; if (lock > 0) lock -= dt;
          if (!held && (idle += dt) > 10) { done(0, TX('Chat got bored', 'Chat bosan')); paint(); return; }   // nobody waits for ever: ten seconds a step
          if (id === 'shake') swing.k += dt / swing.P * (1 + (a > .5 ? Math.sin(t * 1.3) * .25 * a : 0));
          else if (held) { v += dt * (id === 'peel' ? .36 + .32 * a + v * .5 : .3 + .16 * a) * (1 + Math.sin(t * 7) * .3 * a); if (id === 'lift' && v > zone.fake && v < zone.pop - zone.creak - .06) { zone.fake = 2; bumpT = .3; C.sfx('tick'); K.drum('hat'); } bumpT -= dt; if (id === 'lift' && !creaked && v > zone.pop - zone.creak) { creaked = true; sign.textContent = TX('Creak!', 'Kreek!'); sign.className = 'sign stop'; C.sfx('tick'); K.drum('snare'); } if (v >= (id === 'lift' ? zone.pop : 1)) { if (id !== 'lift') v = 1; held = false; btn.classList.remove('down'); if (id === 'peel') rip = true; else lidOff = true; done(id === 'peel' ? 0 : .3, id === 'peel' ? TX('Ripped the tape!', 'Lakbannya sobek!') : TX('The lid flew off!', 'Tutupnya terlempar!')); } }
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
