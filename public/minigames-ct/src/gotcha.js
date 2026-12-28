// Gotcha (content: Prank video). Bait on a string. Someone spots it: reel it along so they follow, close enough to stay
// curious, far enough that they don't grab it, and keep it still when they look around. The nearer their
// fingers, the faster they get hooked: how close do you dare? Lead them onto the X and the prank springs. Three people,
// each faster than the last. The prank (o.topic) sets the bait and the setup. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, P = MG.props, { clamp, rnd } = C, FEET = 200, MX = 176, INK = K.INK, NEAR = 24, FAR = 104, TELL = 1.05, GRACE = .85; // TELL: seconds a "!" shows before the lunge. GRACE: how long you may keep pulling after a "?"
  const PRANK = {
    Wholesome: { name: TX('Surprise gift', 'Kado kejutan'), bait: 'cake', react: ['happy', 'cheer'] },
    'Fake-out': { name: TX('Fake spider', 'Laba-laba palsu'), bait: 'note', react: ['shocked', 'shrug'] },
    Food: { name: TX('Cake made of sponge', 'Kue dari spons'), bait: 'donut', react: ['shocked', 'hold'] },
    Scare: { name: TX('Jump scare', 'Jump scare'), bait: 'boba', react: ['shocked', 'cheer'] },
    Harsh: { name: TX('Water bucket', 'Ember air'), bait: 'note', react: ['shocked', 'shrug'] }
  };
  // the hedge you hide behind: round masses, then small leaves lit from the top left
  const hedge = () => ART.keep('hedge', 76, 50, g => { const R = ART.r, q = ART.rng(31), F = [[22, 32, 17], [48, 26, 20], [72, 32, 17]]; for (const [x, y, r] of F) C.oval(g, x, y, r + 1, r + 1, '#1d3a22'); R(g, '#1d3a22', 5, 34, 71, 16); for (const [x, y, r] of F) C.oval(g, x, y, r, r, '#2f6e35'); R(g, '#2f6e35', 6, 34, 70, 16); for (const [x, y, r] of F) C.oval(g, x - 1, y - 2, r - 2, r - 3, '#42893b'); for (const [x, y, r] of F) for (let i = 0; i < 34; i++) { const a = q() * 6.28, m = q() * (r - 3), dy = Math.sin(a) * m, X = x + Math.cos(a) * m, up = dy < -1; if (X > 73) continue; R(g, up ? '#6fb54a' : q() < .5 ? '#2f6e35' : '#5aa044', X, y + dy, 4, 2); if (up && q() < .6) R(g, '#b4e276', X, y + dy, 2, 1); } });
  K.game('gotcha', {
    id: 'prank', name: TX('Gotcha', 'Kena Deh'), time: 42, low: true, cap: TX('Prank video · hidden camera', 'Video prank · kamera tersembunyi'), place: 'stores-day',
    how: TX('Hold to reel the bait in so they follow it onto the X. Let go when it gets too far away, or they lose interest. ? means they look: let go. ! means they grab: hold.', 'Tahan untuk menarik umpan supaya mereka mengikuti sampai ke X. Lepas kalau umpannya kejauhan, nanti mereka bosan. ? artinya mereka curiga: lepas. ! artinya mereka mau ambil: tahan.'),
    tips: [TX('A “?” means they’re looking around. Keep the bait still.', 'Tanda “?” artinya mereka lagi lihat-lihat. Jangan gerakkan umpannya.'), TX('A “!” means they’re about to jump at it. Reel fast.', 'Tanda “!” artinya mereka mau menerkam. Tarik cepat.'), TX('The bait sparkles when it’s really close. The bar fills twice as fast then.', 'Umpannya berkilau kalau sudah dekat banget. Saat itu bar terisi dua kali lebih cepat.')]
  }, s => {
    const topic = PRANK[s.o.topic] ? s.o.topic : 'Fake-out', PR = PRANK[topic], N = 3; let n = 0, x, b, mind, mode, clock, held = false, sprung = null, wait = 0, points = 0, streak = 0, plan = [], who, walkT = 0, spooked = 0, dare = false, spark = 0, lookT = 0, calm = 0, mark = '', markT = 0; const results = [];
    const btn = s.button(TX('Hold to reel', 'Tahan untuk tarik'), null, 'pri big hold'); s.hold(btn, v => { held = v; });
    // the sign over their head, said again on the button and by the picture's edge
    const sign = q => { if (q === mark) return; mark = q; markT = 0; btn.textContent = q === '?' ? TX('Stop! Let go', 'Stop! Lepas') : q === '!' ? TX('Hold! Reel fast', 'Tahan! Tarik cepat') : q === 'far' ? TX('Too far! Let go', 'Kejauhan! Lepas') : TX('Hold to reel', 'Tahan untuk tarik'); s.stage.style.borderColor = q === '?' ? '#7b4fd0' : q === '!' ? K.RED : ''; };
    // each person looks around and lunges on the way; the first one at an easy level does it twice, not three times
    function next() { if (n >= N) return finish(); who = s.cast[n % 5]; n++; x = -14; b = 66; mind = .6; mode = 'walk'; clock = 0; calm = 0; sprung = null; spooked = 0; sign(''); const third = Math.random() < .15 + .5 * s.a ? 'lunge' : 'look', acts = n === 1 && s.a < .35 ? ['look', 'lunge'] : C.shuffle(['look', 'lunge', third]); plan = acts.map((m, i) => ({ m, x: (acts.length < 3 ? [48, 108] : [38, 82, 126])[i] + rnd(-8, 10) })); s.icon(s.head(who.look)); s.title(TX(`Here comes ${who.name}`, `${who.name} datang`)); s.lcd(`${n}/${N}`); }
    const settle = (q, say) => { sign(''); results.push({ who: who.name, score: q }); points += q; wait = q > 0 ? 1.7 : 1.2; s.say(say, q >= .85 ? 'great' : q > 0 ? '' : 'poor', 1.1); C.sfx(q > 0 ? 'good' : 'bad'); };
    const finish = late => { sign(''); if (late === true && wait <= 0 && x > 60) points += .4 * x / MX; s.end(points / N, points / N >= .85 ? TX('Going viral!', 'Bakal viral!') : points / N >= .5 ? TX('Good enough to post', 'Layak diposting') : TX('This one stays in drafts', 'Disimpan di draft aja'), { rounds: results, prank: topic }); };
    next();
    function setup(g, k) {   // k: seconds since it sprang, or null
      g.fillStyle = 'rgba(255,90,74,.85)'; for (let i = -7; i <= 7; i++) { g.fillRect(MX + i - 1, FEET + 2 + Math.round(i * .5), 3, 2); g.fillRect(MX + i - 1, FEET + 2 - Math.round(i * .5), 3, 2); } if (sprung == null) prank(g, null);
    }
    function prank(g, k) {   // in front of them, once it springs
      const q = k ?? -1;
      if (topic === 'Wholesome' && q >= 0) for (let i = 0; i < 22; i++) { g.fillStyle = ['#ffd858', '#ff9abf', '#5bcaa9', '#7bb3f5'][i % 4]; g.fillRect(Math.round(MX + Math.cos(i * 1.7) * q * 70), Math.round(FEET - 110 - Math.sin(i * 2.3) * q * 60 + q * q * 70), 4, 4); }
      if (topic === 'Fake-out' || topic === 'Scare') { const y = q < 0 ? 4 : Math.min(FEET - 176, 4 + q * 500); g.fillStyle = '#e6eaf6'; g.fillRect(MX, 0, 1, y); C.oval(g, MX, y + 5, 10, 8, INK); g.fillStyle = INK; for (const i of [-1, 1]) for (let j = 0; j < 3; j++) { g.fillRect(MX + (i > 0 ? 8 : -16), y + j * 4, 8, 2); g.fillRect(MX + (i > 0 ? 14 : -16), y + j * 4, 2, 5); } g.fillStyle = K.RED; g.fillRect(MX - 5, y + 5, 3, 3); g.fillRect(MX + 3, y + 5, 3, 3); }
      if (topic === 'Food') { const y = q < 0 ? 0 : Math.min(FEET - 172, q * 380); if (q < .4) { K.panel(g, MX - 16, y, 32, 18, '#fae3bf', '#ff9abf'); } else for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#ff9abf' : '#fff6e2'; g.fillRect(Math.round(MX - 20 + i * 5), Math.round(FEET - 168 + Math.sin(i * 2) * 6 + (q - .4) * 60), 5, 5); } }
      if (topic === 'Harsh') { g.save(); g.translate(MX - 4, 16); g.rotate(q < 0 ? 0 : Math.min(1, q * 4) * 2.2); K.panel(g, -13, -11, 26, 21, '#747a9d', '#d3d8eb'); g.restore(); if (q > .15 && q < 1) { g.fillStyle = 'rgba(123,179,245,.8)'; g.fillRect(MX - 16, 26, 32, Math.min(FEET - 40, (q - .15) * 600)); } }
    }
    return {
      frame(dt) {
        markT += dt; if (s.over) return; if (sprung != null) sprung += dt; if (wait > 0) { if ((wait -= dt) <= 0) next(); else if (sprung == null) x -= 60 * dt; return; }
        const pull = held && b < 238; if (pull) b = Math.min(238, b + (72 + 14 * s.a) * dt); clock -= dt; calm -= dt; const gap = b - x;
        // They only ever grab after a "!": a plain walk stops short of the bait, shows the sign, then lunges.
        const warn = (m, sec) => { mode = m; lookT = 0; spooked = 0; clock = sec; sign(m === 'look' ? '?' : '!'); C.sfx(m === 'look' ? 'tick' : 'call'); }, back = sec => { mode = 'walk'; calm = sec; sign(''); };
        if (mode === 'walk') { const e = plan[0]; if (e && x >= e.x && calm <= 0) { plan.shift(); warn(e.m, e.m === 'look' ? rnd(1.4, 1.8) : TELL - .4 * s.a); } else if (gap < NEAR + 10) { if (calm <= 0) warn('lunge', TELL - .4 * s.a); } else { x += clamp(gap * .55, 22, 38 + 8 * s.a) * (.88 + .1 * n) * dt; walkT += dt; } }
        else if (mode === 'look') { lookT += dt; if (held && lookT > GRACE - .3 * s.a + spooked * .7) { spooked++; mind -= .2; s.pop(TX('It moved?!', 'Kok gerak?!'), x + 40, 110, K.RED); C.sfx('bad'); } if (clock <= 0) back(.8); }
        else if (mode === 'lunge') { if (clock <= 0) { mode = 'dash'; clock = .34; } } else { x += (104 + 24 * s.a) * dt; walkT += dt * 2.2; if (clock <= 0) back(.8); }
        // interest: only counted while they walk, so doing what a sign asks never costs any
        const g2 = b - x; dare = false; if (mode === 'walk') { if (g2 <= FAR) { dare = g2 < 52; if (dare) { mind = Math.min(1, mind + (.32 - .05 * s.a) * dt); if ((spark -= dt) <= 0) { spark = .16; s.burst(b, FEET - 14, [K.GOLD, '#fff'], 3, 50); } } else mind = Math.min(1, mind + (.12 - .04 * s.a) * dt); } else mind -= Math.min(.45, .16 + (g2 - FAR) * .005) * dt; if (mark === '' && g2 > FAR - 8) sign('far'); else if (mark === 'far' && g2 < FAR - 26) sign(''); }
        if (mode === 'dash' && g2 < NEAR && x < MX - 4) return settle(0, TX('They grabbed it and left', 'Umpannya dibawa kabur')); if (mind <= 0) return settle(0, TX('They lost interest', 'Mereka bosan'));
        if (x >= MX - 1) { x = MX; sprung = 0; streak++; s.bump(6); s.burst(MX, FEET - 90, [K.GOLD, '#fff', '#ff9abf'], 24, 170); K.note(streak * 3, .3); const q = clamp(.6 + .45 * mind, 0, 1); settle(q, q >= .85 ? TX('GOTCHA!', 'KENA DEH!') : TX('Got them', 'Kena')); }
      },
      paint(g) {
        s.bg(); setup(g, null); const lost = wait > 0 && sprung == null, i = Math.floor(walkT * 11) % 10;
        // the string and the bait, unless they ran off with it
        if (sprung == null && !lost) { const y = FEET - 6 - (held ? Math.abs(Math.sin(s.now * 18)) * 3 : 0); for (let q = Math.max(4, x + NEAR); q < Math.min(b, x + FAR); q += 4) { g.fillStyle = q - x < 52 ? K.GOLD : '#6fdc9a'; g.fillRect(Math.round(q), FEET + 3, 3, 3); } g.fillStyle = '#fff'; for (let q = b + 10; q < 262; q += 4) g.fillRect(Math.round(q), Math.round(y - 6 - (q - b) * .22), 3, 1); if (PR.bait === 'note') { K.panel(g, b - 15, y - 10, 30, 16, '#a1d765', '#d3f2a0'); C.oval(g, b, y - 2, 4, 4, '#42893b'); } else g.drawImage(P.good(PR.bait), Math.round(b) - 20, Math.round(y) - 32); }
        C.shadow(g, x, FEET, 22);
        if (sprung != null && sprung > .12) { const h = sprung < .5 ? Math.round(-14 * Math.sin((sprung - .12) / .38 * Math.PI)) : 0; g.drawImage(s.person(who.look, sprung > .95 ? 'clap' : PR.react[1], sprung > .95 ? 'happy' : PR.react[0]), Math.round(x) - 64, FEET - 186 + h); }
        else if (lost) g.drawImage(s.walker(who.look, -1, Math.floor(s.now * 11) % 10, 'calm'), Math.round(x) - 64, FEET - 187); else if (mode === 'look') g.drawImage(s.person(who.look, 'think', 'neutral'), Math.round(x) - 64, FEET - 186); else g.drawImage(s.walker(who.look, 1, mode === 'lunge' ? 0 : i, mode === 'lunge' || mode === 'dash' ? 'happy' : 'calm'), Math.round(x) - 64, FEET - 187);
        if (mark === '?' || mark === '!') K.mark(g, mark, x + (mark === '!' ? Math.round(Math.sin(s.now * 40) * 1.5) : 0), 54, markT);
        // reaching for it: the arm goes out when the bait is nearly theirs
        if (sprung == null && !lost && mode !== 'look' && b - x < 48) { const skin = who.look.skin || '#e9a981', y = FEET - 92, L = 14 + Math.round((48 - (b - x)) * .4); K.panel(g, x + 6, y, L, 8, who.look.top?.color || '#63668c'); K.panel(g, x + 4 + L, y - 1, 8, 9, skin); }
        // you, behind the hedge
        if (sprung != null) prank(g, sprung); const up = sprung != null && sprung > .7; g.drawImage(s.person(s.me, up ? 'cheer' : 'hold', up ? 'hyped' : held ? 'silly' : 'smile'), 254 - 64, (up ? FEET : FEET + 46) - 186); g.drawImage(hedge(), 234, 166);
        if (sprung == null && !lost) { s.bar(202, 10, 76, 6, mind, mind > .35 ? K.GREEN : K.RED); s.text(TX('Interest', 'Penasaran'), 279, 31, 10, '#fff', 'right'); }
      },
      timeout: () => finish(true), set: v => { held = v; }, peek: () => ({ n, x, b, gap: b - x, mark, mode, clock, mind, wait, points, results })
    };
  });
})(window);
