// Too Hot to Handle (content: Taste test). Every bite adds heat a moment later. Hotter is better TV: the gold band pays x1,
// x2 and, right at the edge of tears, x3. Bite to climb, hold the milk to cool down. The dishes get hotter as you go.
// The topic (o.topic) sets the menu. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, P = MG.props, { clamp, rnd, any } = C;
  const MENU = {
    'Spicy challenge': [['ramen', TX('Fire noodles', 'Mi api')], ['chips', TX('Ghost chips', 'Keripik setan')], ['ramen', TX('Lava ramen', 'Ramen lava')]],
    'Street food': [['chips', TX('Chili chips', 'Keripik cabai')], ['ramen', TX('Street noodles', 'Mi kaki lima')], ['bread', TX('Spicy bun', 'Roti pedas')]],
    'Night market': [['ramen', TX('Dumpling soup', 'Sup pangsit')], ['boba', TX('Chili boba', 'Boba cabai')], ['donut', TX('Fried dough', 'Cakwe pedas')]],
    'Hidden gem': [['croissant', TX('Spiced croissant', 'Croissant rempah')], ['cake', TX('Pepper cake', 'Kue lada')], ['toast', TX('Chili toast', 'Roti bakar cabai')]],
    'Landmark tour': [['donut', TX('Tourist donut', 'Donat turis')], ['latte', TX('Spiced latte', 'Latte rempah')], ['croissant', TX('Café croissant', 'Croissant kafe')]],
    'Home cooking': [['ramen', TX('Grandma\'s soup', 'Sup buatan nenek')], ['bread', TX('Chili bread', 'Roti sambal')], ['toast', TX('Toast and hot sauce', 'Roti bakar saus pedas')]]
  };
  const CHAT = { low: [TX('boring', 'kurang pedes'), TX('is that even hot', 'segitu doang?')], x3: [TX('THIS IS CINEMA', 'KONTEN BANGET INI'), TX('your FACE omg', 'mukanya WKWK')], high: [TX('drink the milk!!', 'minum susunya!!'), TX('someone help', 'tolongin woi')] };
  K.game('tasteTest', {
    id: 'taste', name: TX('Too Hot to Handle', 'Kepedasan'), time: 24, place: 'night-market-evening', cap: TX('Taste test', 'Tes rasa'),
    how: TX('Bite to heat up, hold the milk to cool down. The hotter it gets, the more views you get, up to x3. Go past that and you cry.', 'Gigit agar makin pedas, tahan susu untuk meredakannya. Makin pedas, makin banyak views, hingga x3. Lewat dari itu, kamu menangis.'),
    tips: [TX('A bite takes a moment to burn. The faint red bar shows how much is coming.', 'Pedasnya baru terasa sesaat setelah digigit. Bar merah samar menunjukkan pedas yang akan datang.'), TX('Every new dish is hotter than the last.', 'Setiap makanan baru lebih pedas dari sebelumnya.')]
  }, s => {
    const g = s.g, topic = MENU[s.o.topic] ? s.o.topic : 'Street food', dishes = MENU[topic], LO = .36, X2 = .58, X3 = .8 + .03 * s.a, SPICE = .15 + .03 * s.a + (topic === 'Spicy challenge' ? .02 : 0), GOAL = 50 - 3 * s.a, PER = 4;
    let heat = .2, glass = 1, pending = [], sip = false, eaten = 0, chew = 0, views = 0, cried = 0, tears = 0, mood = '', burst = 0, x3 = 0;
    const milk = s.button(TX('Hold for milk', 'Tahan: susu'), null, 'big hold'), bite = s.button(TX('Bite', 'Gigit'), () => eat(), 'pri big'), dish = () => dishes[Math.min(dishes.length - 1, Math.floor(eaten / PER))], hot = () => [1, 1.35, 1.75][Math.min(2, Math.floor(eaten / PER))];
    const card = () => { const [id, name] = dish(); s.icon(P.good(id)); s.title(name); }; s.cap(TX('Taste test · ', 'Tes rasa · ') + K.topic(topic)); card(); s.lcd('0');
    const drink = on => { sip = on && glass > 0 && tears <= 0; milk.classList.toggle('down', sip); };
    s.life.on(milk, 'pointerdown', e => { if (e.button) return; e.preventDefault(); drink(true); }); s.life.on(milk, 'contextmenu', e => e.preventDefault()); for (const ev of ['pointerup', 'pointercancel', 'blur']) s.life.on(root, ev, () => drink(false));
    s.key(['s', 'S', 'ArrowDown'], () => drink(true), () => drink(false)); s.key([' ', 'Enter'], () => eat()); s.tap(() => eat());
    function eat() { if (s.over || chew > 0 || tears > 0) return; const was = dish(); pending.push({ at: s.now + .6, a: SPICE * hot() * rnd(.75, 1.3) }); eaten++; chew = .45; C.sfx('tick'); if (dish() !== was) { card(); s.say(dish()[1] + '!', '', .9); } }
    const zone = () => heat < LO ? 0 : heat < X2 ? 1 : heat < X3 ? 2 : 3, COL = ['#7bb3f5', '#ffd858', '#ff9a3d', '#ff5a4a'];
    const finish = () => { const k = views / GOAL; s.end(clamp(k, 0, 1), k >= .85 ? TX('Ten out of ten, crying', '10/10, sampai menangis') : k >= .5 ? TX('Solid review', 'Review yang bagus') : TX('Nobody watched to the end', 'Tidak ada yang menonton sampai habis'), { views: Math.round(views), cried, topic }); };
    return {
      frame(dt) {
        chew = Math.max(0, chew - dt); burst = Math.max(0, burst - dt); if (s.over) return;
        if (tears > 0) { tears -= dt; heat = Math.max(.3, heat - .35 * dt); pending = []; return; }
        pending = pending.filter(p => { if (s.now < p.at) return true; heat += p.a; burst = .3; return false; });
        if (sip && glass > 0) { heat -= .42 * dt; glass = Math.max(0, glass - .3 * dt); if (!glass) drink(false); } else glass = Math.min(1, glass + .1 * dt); heat = Math.max(0, heat - (.07 + .02 * Math.min(2, Math.floor(eaten / PER))) * dt);
        if (heat >= 1) { tears = 1.7; cried++; x3 = 0; views = Math.max(0, views - 2); drink(false); C.sfx('bad'); s.say(TX('You’re crying on camera', 'Menangis di kamera!'), 'poor', 1.5); s.lcd(Math.round(views * 10) + 'k'); return; }
        const z = zone(); views += [0, .8, 1.7, 3][z] * dt; x3 = z === 3 ? x3 + dt : 0; s.lcd(Math.round(views * 10) + 'k'); const m = z === 3 ? 'x3' : z ? 'ok' : 'low'; if (m !== mood) { mood = m; if (CHAT[m] && s.t > 1) s.say(any(CHAT[m]), m === 'x3' ? 'great' : '', .9); if (m === 'x3') C.sfx('good'); }
        if (views >= GOAL * 1.05) finish();
      },
      paint() {
        const z = zone(), cry = tears > 0, sh = cry ? 0 : z === 3 ? Math.round(Math.sin(s.now * 45)) : 0, X = 112, F = 206; s.bg(.12);
        const pose = cry ? 'shrug' : sip || chew > 0 ? 'hold' : z === 3 ? 'power' : z === 2 ? 'fist_pump' : 'hips', face = cry ? 'sad' : chew > .15 ? 'happy' : sip ? 'calm' : ['bored', 'smile', 'hyped', 'shocked'][z]; if (z === 3 || cry) { g.globalAlpha = .16; g.fillStyle = cry ? '#4686de' : '#ff5a4a'; g.fillRect(0, 0, 288, 216); g.globalAlpha = 1; }
        const px = s.person(s.me, pose, face); C.shadow(g, X, F, 22); g.drawImage(px, X - 64 + sh, F - 186);
        // the heat climbs the face: a tint on the head only
        if (heat > LO && !cry) { const lv = Math.round(clamp((heat - LO) / (1 - LO), 0, 1) * 30), red = s.keep('red' + pose + face, () => { const c = C.canvas(128, 192), q = c.getContext('2d'); q.drawImage(px, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ff3d2e'; q.fillRect(0, 0, 128, 192); return c; }); g.globalAlpha = .16 + .3 * heat; g.drawImage(red, 46, 64 - lv, 36, lv, X - 18 + sh, F - 122 - lv, 36, lv); g.globalAlpha = 1; }
        if (z >= 2 && !cry) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (s.now * 1.6 + i / 3) % 1; g.globalAlpha = .85 * (1 - q); C.oval(g, X + sh + d * (18 + q * 20), F - 142 - q * 16, 2 + q * 5, 2 + q * 4, '#fff'); } g.globalAlpha = 1;
        if (z === 3 && !cry) for (let i = 0; i < 9; i++) { const q = (s.now * 2 + i / 9) % 1, x = X + sh + 6 + q * 46, y = F - 132 + Math.sin(i * 4 + s.now * 9) * 7 * q; C.oval(g, x, y, 3 + q * 6, 2 + q * 5, q < .35 ? '#fff1a6' : q < .7 ? '#ff9a3d' : '#ff5a4a'); }
        if (cry) for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const q = (s.now * 1.8 + i / 6) % 1; g.fillStyle = '#7bd3ff'; g.fillRect(X + d * (8 + q * 26) - 1, F - 136 - Math.sin(q * 3.1) * 14 + q * 44, 3, 4); }
        g.drawImage(P.table(150, 'blue'), 33, 163); const [id] = dish(), d = P.good(id), by = chew > .25 ? -4 : 0; g.drawImage(d, 74, 136 + by); if (P.HOT[id]) P.steam(g, 94, 136, s.now); g.save(); g.translate(150, 154); if (sip) g.rotate(-.5); g.drawImage(P.good('milk'), -20, -20 + (sip ? -8 : 0)); g.restore(); s.bar(131, 187, 38, 5, glass, '#5b9be8');
        // the thermometer
        const x = 236, y = 34, h = 150, at = v => y + h - Math.round(h * clamp(v, 0, 1)); K.panel(g, x - 9, y - 9, 36, h + 26, '#2a2550', '#5a5494'); for (const [a, b, c] of [[0, LO, '#46527a'], [LO, X2, '#8a7a34'], [X2, X3, '#98591f'], [X3, 1, '#8c2334']]) { g.fillStyle = c; g.fillRect(x, at(b), 18, at(a) - at(b)); } const f = at(heat); g.fillStyle = COL[z]; g.fillRect(x, f, 18, y + h - f); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x + 2, f, 3, y + h - f);
        let up = heat; for (const p of pending) { g.globalAlpha = .45 + .4 * Math.abs(Math.sin(s.now * 11)); g.fillStyle = '#ff9d92'; g.fillRect(x, at(up + p.a), 18, at(up) - at(up + p.a)); up += p.a; g.globalAlpha = 1; } g.fillStyle = K.INK; for (const v of [LO, X2, X3]) g.fillRect(x, at(v) - 1, 18, 2); g.fillStyle = '#fff'; g.fillRect(x - 4, f - 1, 26, 3); for (const [n, v] of [[1, (LO + X2) / 2], [2, (X2 + X3) / 2], [3, (X3 + 1) / 2]]) s.text('x' + n, x - 12, at(v) + 5, z === n && !cry ? 16 : 11, z === n ? K.GOLD : '#fff', 'right');
      },
      timeout: finish, bite: eat, hold: drink, peek: () => ({ heat, glass, LO, X2, X3, eaten, views, cried, tears, next: pending.reduce((a, p) => a + p.a, 0), spice: SPICE * hot() })
    };
  });
})(window);
