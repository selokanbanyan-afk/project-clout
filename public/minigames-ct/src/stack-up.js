// Stack Up (job: Charity drive). Donation boxes swing over the pile. Drop each one square on the last: a crooked pile
// sways, and a box that lands more than half off falls. Boxes differ in width, so the target changes. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, P = MG.props, { rnd, any, clamp, shuffle } = C, BH = 30, GROUND = 200, X = 188;
  K.game('stackUp', {
    id: 'stack', name: 'Stack Up', time: 36, cap: 'Charity drive',
    how: 'Drop each donation box square on the pile. Crooked boxes make the pile sway; one that lands half off falls.',
    tips: ['Boxes come in different widths: aim for the middle.', 'Perfect drops in a row steady the pile.']
  }, s => {
    const N = 8 + Math.round(s.a * 2), TINT = [['#d59257', '#f0bc7f', '#8c4e37'], ['#e89f49', '#ffd08a', '#9c5222'], ['#b98a5e', '#dcb58a', '#6e4a35']], pile = [], falls = [], queue = shuffle(['bread', 'milk', 'car', 'banana', 'ramen', 'soap', 'chips', 'toast', 'soda', 'cake', 'bread', 'milk', 'car']);
    let n = 0, box = null, cam = 0, lean = 0, streak = 0, points = 0, phase = rnd(0, 6), wait = 0;
    const next = () => { if (n >= N) return finish(); box = { w: any([48, 56, 64]) - Math.round(8 * s.a), good: queue[n % queue.length], tint: TINT[n % 3], x: X, y: 22, drop: false, v: 0 }; n++; s.title(`Box ${n} of ${N}`); s.lcd(`${pile.length}/${N}`); };
    const top = () => GROUND - pile.length * BH, sway = i => Math.sin(s.now * 2.2) * Math.abs(lean) * .12 * i;
    const drop = () => { if (!box || box.drop) return; box.drop = true; C.sfx('tick'); };
    const finish = () => { const score = points / N; s.end(score, pile.length === N ? score >= .85 ? 'Rock solid!' : 'All stacked!' : `${pile.length} of ${N} stacked`, { stacked: pile.length, of: N }); };
    function land() {
      const base = pile[pile.length - 1], bx = base ? base.x + sway(pile.length - 1) : X, off = box.x - bx, reach = base ? (base.w + 10) / 2 : 46;
      if (Math.abs(off) > reach) { falls.push({ ...box, vx: Math.sign(off) * 50, vy: -20, r: 0 }); s.pop('Oops', box.x, box.y, K.RED); C.sfx('bad'); streak = 0; }
      else {
        const good = Math.abs(off) <= 4 - s.a, q = good ? 1 : clamp(1.1 - Math.abs(off) / reach, .25, .9); if (good) { streak++; lean *= .6; } else { streak = 0; lean += off; }
        pile.push({ ...box, x: good && base ? base.x : box.x - (base ? sway(pile.length - 1) : 0) }); points += q; C.sfx(good ? 'good' : 'clue'); s.pop(good ? streak > 1 ? 'Perfect x' + streak : 'Perfect' : q > .6 ? 'Good' : 'Wobbly', box.x, box.y - 4, good ? K.GOLD : '#fff');
      }
      box = null; wait = .28; s.lcd(`${pile.length}/${N}`);
    }
    const crate = (g, b, x, y) => { const q = s.keep('crate' + b.good + b.w + b.tint[0], () => { const c = C.canvas(b.w, BH, 'px'), a = c.getContext('2d'), [m, l, d] = b.tint, R = ART.r, w = b.w; ART.block(a, 0, 0, w, BH, [d, d, m, l, '#ffffff']); R(a, d, 3, 8, w - 7, 1); R(a, l, 3, 9, w - 7, 1); for (const X of [5, w - 12]) { R(a, d, X, 2, 6, BH - 4); R(a, l, X, 2, 5, BH - 5); R(a, m, X + 1, 2, 3, BH - 5); } R(a, d, w / 2 - 15, 3, 31, 25); R(a, K.PAPER, w / 2 - 14, 3, 28, 24); R(a, '#e8dcc8', w / 2 - 14, 25, 28, 2); a.imageSmoothingEnabled = false; a.drawImage(P.good(b.good), 4, 4, 32, 32, Math.round(w / 2) - 12, 3, 24, 24); return c; }); g.drawImage(q, Math.round(x - b.w / 2), Math.round(y - BH)); };
    s.button('Drop', drop, 'pri big', [' ', 'Enter']); s.tap(drop); next();
    return {
      frame(dt) {
        const want = Math.max(0, pile.length * BH - 96); cam += (want - cam) * Math.min(1, dt * 5);
        for (const f of falls) { f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
        if (s.over) return; if (wait > 0 && (wait -= dt) <= 0) next();
        if (!box) return; phase += dt * (1.7 + 1.1 * s.a + n * .07); if (!box.drop) box.x = X + Math.sin(phase) * 66;
        else { box.v += 1300 * dt; box.y += box.v * dt; if (box.y + BH >= top() + cam) { box.y = top() + cam - BH; land(); } }
      },
      paint(g) {
        s.bg(); g.fillStyle = 'rgba(28,18,52,.28)'; if (cam < 30) { g.beginPath(); g.ellipse(X, GROUND + cam, 40, 4, 0, 0, 7); g.fill(); }
        s.draw(s.me, box && box.drop ? 'clap' : streak > 1 ? 'cheer' : 'hold', streak > 1 ? 'hyped' : 'happy', 52, 206);
        pile.forEach((b, i) => crate(g, b, b.x + sway(i), GROUND + cam - i * BH)); for (const f of falls) if (f.y < 260) crate(g, f, f.x, f.y + BH);
        if (box) { if (!box.drop) { g.fillStyle = K.INK; g.fillRect(Math.round(box.x) - 1, 0, 3, 24); g.fillRect(Math.round(box.x) - 10, 18, 21, 4); g.fillStyle = '#ffd858'; g.fillRect(Math.round(box.x) - 9, 18, 19, 2); g.fillStyle = '#a4aac9'; g.fillRect(Math.round(box.x), 0, 1, 18); } crate(g, box, box.x, box.y + BH); }
      },
      timeout: finish, peek: () => ({ box: box && { x: box.x, drop: box.drop }, target: pile.length ? pile[pile.length - 1].x + sway(pile.length - 1) : X, n, stacked: pile.length, points }), drop
    };
  });
})(window);
