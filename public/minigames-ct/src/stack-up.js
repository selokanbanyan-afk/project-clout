// Stack Up (job: Charity drive). Donation boxes swing over the pile. Build as high as you can before the clock runs out:
// drop fast, or wait for the perfect swing? Perfect drops in a row pay more and more and straighten the pile; a crooked
// pile sways, and a box that lands half off falls. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, P = MG.props, { rnd, any, clamp, shuffle } = C, BH = 30, GROUND = 200, X = 188;
  K.game('stackUp', {
    id: 'stack', name: TX('Stack Up', 'Susun Tinggi'), time: 32, cap: TX('Charity drive', 'Penggalangan donasi'),
    how: TX('Tap to drop each box, and build the pile as high as you can before time runs out. Perfect drops in a row pay more each time. A box that lands half off falls.', 'Ketuk untuk menjatuhkan kardus, lalu susun setinggi mungkin sebelum waktu habis. Makin banyak yang pas berturut-turut, makin besar poinnya. Kardus yang setengah meleset akan jatuh.'),
    tips: [TX('A quick good drop beats a slow perfect one, unless you’re on a streak.', 'Cepat dan cukup pas lebih menguntungkan daripada sempurna tapi lama, kecuali kamu sedang streak.'), TX('Three crooked drops in a row and the top comes down.', 'Tiga kali miring berturut-turut, dan bagian atasnya roboh.')]
  }, s => {
    const GOAL = 23 - Math.round(3 * s.a), TINT = [['#d59257', '#f0bc7f', '#8c4e37'], ['#e89f49', '#ffd08a', '#9c5222'], ['#b98a5e', '#dcb58a', '#6e4a35']], pile = [], falls = [], queue = shuffle(['bread', 'milk', 'car', 'banana', 'ramen', 'soap', 'chips', 'toast', 'soda', 'cake', 'bread', 'milk', 'car']);
    let wob = 0, cx = 0, squash = 0, end = 0, n = 0, box = null, cam = 0, lean = 0, streak = 0, points = 0, phase = rnd(0, 6), wait = 0;
    const pace = () => 1.9 + .8 * s.a + Math.min(1.4, n * .08);
    const next = () => { box = { w: any([48, 56, 64]) - Math.round(8 * s.a), good: queue[n % queue.length], tint: TINT[n % 3], x: X, y: 22, drop: false, v: 0 }; n++; s.title(streak > 1 ? TX(`Perfect x${streak}! Keep it going`, `Pas x${streak}! Lanjutkan`) : TX('Stack them high!', 'Susun yang tinggi!')); s.lcd(pile.length); };
    const top = () => GROUND - pile.length * BH, sway = i => Math.sin(s.now * 2.2) * Math.min(26, Math.abs(lean)) * .07 * Math.min(i, 9);
    const drop = () => { if (!box || box.drop) return; box.drop = true; C.sfx('tick'); };
    const finish = () => { const score = points / GOAL; box = null; s.end(score, score >= .85 ? TX('Rock solid!', 'Kokoh sekali!') : TX(`${pile.length} boxes high!`, `Setinggi ${pile.length} kardus!`), { stacked: pile.length }); };
    function land() {
      const base = pile[pile.length - 1], bx = base ? base.x + sway(pile.length - 1) : X, off = box.x - bx, reach = base ? (base.w + 10) / 2 : 46;
      if (Math.abs(off) > reach) { falls.push({ ...box, vx: Math.sign(off) * 50, vy: -20, r: 0 }); s.pop(TX('Oops', 'Ups'), box.x, box.y, K.RED); C.sfx('bad'); streak = 0; s.bump(3); wait = .8; }
      else {
        const good = Math.abs(off) <= Math.max(5 - s.a, 66 * pace() * .046), q = good ? 1 : clamp(1.1 - Math.abs(off) / reach, .25, .9); if (good) { streak++; lean *= .6; } else { streak = 0; lean += off; }
        pile.push({ ...box, x: good && base ? base.x : box.x - (base ? sway(pile.length - 1) : 0) }); const pay = good ? Math.min(2, 1 + streak * .25) : q; points += pay; squash = .14; s.bump(good ? 4 : 2); s.burst(box.x - cx, top() + cam + BH - 2, good ? [K.GOLD, '#fff'] : ['#e8d3bb', '#cbb79f'], good ? 14 : 8, good ? 120 : 70); wob = q > .7 ? 0 : wob + 1; if (wob === 2) s.say(TX('It’s wobbling!', 'Goyang!'), 'poor', .9); else if (wob > 2 && pile.length > 4) { wob = 0; lean = 0; for (const i of [1, 2]) { const f = pile.pop(), side = Math.sign(off); falls.push({ ...f, x: f.x, y: top() + cam - BH + (i - 2) * BH, vx: side * (70 + i * 20), vy: -60, r: 0 }); } points -= 1.5; s.bump(7); C.sfx('bad'); s.say(TX('Timber!', 'Awas, roboh!'), 'poor', .9); } if (good) K.note(streak + 1, .2); else C.sfx('clue'); s.pop(good ? streak > 1 ? TX('Perfect x', 'Pas x') + streak : TX('Perfect', 'Pas') : q > .6 ? TX('Good', 'Bagus') : TX('Wobbly', 'Miring'), box.x, box.y - 4, good ? K.GOLD : '#fff');
      }
      box = null; wait = Math.max(wait, .22); s.lcd(pile.length);
    }
    const crate = (g, b, x, y) => { const q = s.keep('crate' + b.good + b.w + b.tint[0], () => { const c = C.canvas(b.w, BH, 'px'), a = c.getContext('2d'), [m, l, d] = b.tint, R = ART.r, w = b.w; ART.block(a, 0, 0, w, BH, [d, d, m, l, '#ffffff']); R(a, d, 3, 8, w - 7, 1); R(a, l, 3, 9, w - 7, 1); for (const X of [5, w - 12]) { R(a, d, X, 2, 6, BH - 4); R(a, l, X, 2, 5, BH - 5); R(a, m, X + 1, 2, 3, BH - 5); } R(a, d, w / 2 - 15, 3, 31, 25); R(a, K.PAPER, w / 2 - 14, 3, 28, 24); R(a, '#e8dcc8', w / 2 - 14, 25, 28, 2); a.imageSmoothingEnabled = false; a.drawImage(P.good(b.good), 4, 4, 32, 32, Math.round(w / 2) - 12, 3, 24, 24); return c; }); g.drawImage(q, Math.round(x - b.w / 2), Math.round(y - BH)); };
    s.button(TX('Drop', 'Jatuhkan'), drop, 'pri big', [' ', 'Enter']); s.tap(drop); next();
    return {
      frame(dt) {
        const want = Math.max(0, pile.length * BH - 96); cam += (want - cam) * Math.min(1, dt * 5);
        for (const f of falls) { f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
        const tx = (pile.length ? pile[pile.length - 1].x : X) - X; cx += (tx - cx) * Math.min(1, dt * 4); squash -= dt; if (s.over) { end = Math.min(1, end + dt * 2.4); return; } if (wait > 0 && (wait -= dt) <= 0) next();
        if (!box) return; phase += dt * pace(); if (!box.drop) box.x = X + cx + Math.sin(phase) * 66;
        else { box.v += 1300 * dt; box.y += box.v * dt; if (box.y + BH >= top() + cam) { box.y = top() + cam - BH; land(); } }
      },
      paint(g) {
        const up = s.over ? 0 : Math.round(cam * .55); if (up > 0) { const c = s.keep('topc', () => { const q = C.canvas(1, 1), z = q.getContext('2d'); z.drawImage(s.scene, 0, 0, s.scene.width, 3, 0, 0, 1, 1); return [...z.getImageData(0, 0, 1, 1).data]; }), wall = c[0] > c[2]; for (let y = up, i = 0; y > -32; y -= 32, i++) { g.fillStyle = `rgb(${[0, 1, 2].map(j => { const a = wall ? [122, 178, 232][j] : c[j]; return Math.round(a + ([190, 222, 248][j] - a) * Math.min(1, i / 8)); }).join()})`; g.fillRect(0, y - 32, 288, 33); } for (let i = 0; i < 6; i++) { const y = up - 60 - i * 74, x = (i * 113 + s.now * (4 + i)) % 340 - 50; if (y > -20 && y < 216) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x, y + 4, 46, 6); g.fillStyle = '#fff'; g.fillRect(x + 4, y, 36, 6); g.fillRect(x + 12, y - 5, 18, 6); } } g.save(); g.translate(0, up); s.bg(); if (wall) { K.panel(g, -4, -8, 300, 11, '#a4aac9', '#fff'); g.fillStyle = '#63668c'; for (let i = 0; i < 288; i += 18) g.fillRect(i, 1, 9, 3); } g.restore(); } else s.bg();
        // the end: step back and look at the whole pile
        if (s.over && pile.length) { const k = Math.min(1, 172 / (pile.length * BH)), mid = pile.reduce((a, b) => a + b.x, 0) / pile.length; s.draw(s.me, 'cheer', 'hyped', 70, 206); g.save(); g.translate(188, 204); g.scale(k, k); pile.forEach((b, i) => crate(g, b, b.x - mid, -i * BH)); g.restore(); return; }
        g.save(); g.translate(-Math.round(cx), 0); g.fillStyle = 'rgba(28,18,52,.28)'; if (cam < 30) { g.beginPath(); g.ellipse(X, GROUND + cam, 40, 4, 0, 0, 7); g.fill(); }
        if (cam > 24) { K.panel(g, 24 + cx, 204, 56, 9, '#f7b92c', '#fff1a6'); g.fillStyle = K.INK; for (let i = 0; i < 5; i++) g.fillRect(Math.round(28 + cx) + i * 11, 207, 5, 3); g.fillRect(Math.round(50 + cx), 213, 4, 4); }
        s.draw(s.me, box && box.drop ? 'clap' : streak > 1 ? 'cheer' : 'hold', streak > 1 ? 'hyped' : 'happy', 52 + cx, 206);
        pile.forEach((b, i) => crate(g, b, b.x + sway(i), GROUND + cam - i * BH + (squash > 0 && i === pile.length - 1 ? 2 : 0))); for (const f of falls) if (f.y < 260) crate(g, f, f.x, f.y + BH);
        if (box) { if (!box.drop) { g.fillStyle = K.INK; g.fillRect(Math.round(box.x) - 1, 0, 3, 24); g.fillRect(Math.round(box.x) - 10, 18, 21, 4); g.fillStyle = '#ffd858'; g.fillRect(Math.round(box.x) - 9, 18, 19, 2); g.fillStyle = '#a4aac9'; g.fillRect(Math.round(box.x), 0, 1, 18); } crate(g, box, box.x, box.y + BH); } g.restore();
      },
      timeout: finish, peek: () => ({ box: box && { x: box.x, drop: box.drop }, target: pile.length ? pile[pile.length - 1].x + sway(pile.length - 1) : X, n, stacked: pile.length, points }), drop
    };
  });
})(window);
