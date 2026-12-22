// Exact Change (weekly: Pop-up stall). Add up what is on the counter, look at what they paid, and count out the change.
// It takes itself the moment it is exact. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, P = MG.props, { rnd, any, clamp, shuffle } = C, GOODS = ['banana', 'boba', 'bread', 'cake', 'car', 'chips', 'croissant', 'donut', 'latte', 'milk', 'ramen', 'soap', 'soda', 'toast'], COIN = [1, 2, 5, 10];
  // the counter: a waxed plank top with the sun across it, and a felt tray for the change
  const counter = () => ART.keep('counter', 288, 104, g => { const R = ART.r; ART.planks(g, 0, 0, 288, 53, ['#8c4e37', '#b36d42', '#d59257', '#e6ac70', '#f0bc7f'], 18, 7); ART.shine(g, 0, 2, 288, 50, [[96, 40], [146, 10]], '#ffe6c8', .28); R(g, K.INK, 0, 0, 288, 2); R(g, '#ffdca8', 0, 2, 288, 2); R(g, '#5e2f2a', 0, 53, 288, 3); ART.planks(g, 0, 56, 288, 48, ART.WOOD, 48, 9); R(g, '#5e2f2a', 0, 56, 288, 2); ART.block(g, 94, 57, 136, 42, ART.WOOD); R(g, '#0d4f4c', 98, 61, 128, 34); R(g, '#177266', 99, 63, 126, 31); ART.speck(g, 100, 64, 124, 29, ['#1f8574', '#13605a'], 70, 5); });
  const note = () => ART.keep('note', 108, 43, g => { const R = ART.r; g.globalAlpha = .3; R(g, '#3a1c20', 3, 4, 105, 39); g.globalAlpha = 1; K.panel(g, 0, 0, 106, 40, '#a1d765', '#d3f2a0'); g.strokeStyle = '#42893b'; g.lineWidth = 1; g.strokeRect(4.5, 4.5, 96, 30); g.strokeStyle = '#7fbf50'; g.strokeRect(6.5, 6.5, 92, 26); for (const x of [9, 89]) { C.oval(g, x + 4, 20, 6, 8, '#6fb54a'); C.oval(g, x + 4, 20, 4, 6, '#c4eb92'); K.shape(g, 1, x + 4.5, 20, '#42893b', 1); } C.oval(g, 53, 20, 26, 13, '#c4eb92'); for (let x = 20; x < 86; x += 3) { R(g, '#6fb54a', x, 7, 1, 2); R(g, '#6fb54a', x, 30, 1, 2); } });
  const tag = () => ART.keep('tag', 36, 20, g => { const R = ART.r; R(g, '#8c4e37', 17, 0, 1, 4); K.panel(g, 1, 2, 34, 17, K.PAPER, '#fff'); R(g, '#ff9abf', 3, 4, 2, 13); });
  K.game('exactChange', {
    id: 'change', name: 'Exact Change', time: 40, cap: 'Pop-up stall', place: 'stores-day',
    how: 'Add up the price tags, look at what they paid, and count out the difference. Exact change is handed over by itself.',
    tips: ['Count up from the total to what they paid.', 'Fewer coins and a quick hand score more.']
  }, s => {
    const N = 6 + Math.round(2 * s.a); let n = 0, items = [], paid = 0, due = 0, given = 0, coins = [], since = 0, points = 0, ok = 0, wait = 0, mood = 'calm', slip = 0, look = null;
    const row = s.el('div', { className: 'pass' }); s.under.append(row); const face = (v, big) => s.keep('coin' + v + big, () => { const c = C.canvas(36, 36, 'px'), q = c.getContext('2d'), [d, m, l] = v < 5 ? ['#747a9d', '#d3d8eb', '#ffffff'] : v < 10 ? ['#a85a10', '#ffd858', '#fff1a6'] : ['#245c2c', '#a1d765', '#d3f2a0']; if (v < 10) { C.oval(q, 18, 18, 17, 17, K.INK); C.oval(q, 18, 18, 15, 15, d); C.oval(q, 18, 17, 14, 14, m); C.oval(q, 14, 12, 4, 3, l); } else { K.panel(q, 0, 6, 36, 24, m, l); q.strokeStyle = d; q.strokeRect(4.5, 10.5, 27, 15); } if (v < 10) { q.fillStyle = d; for (let i = 0; i < 12; i++) q.fillRect(Math.round(17 + Math.cos(i * .5236) * 12), Math.round(16 + Math.sin(i * .5236) * 12), 2, 2); } q.font = '700 14px Silkscreen, monospace'; q.textAlign = 'center'; q.fillStyle = K.INK; q.fillText(v, 18.5, 23); return c; });
    COIN.forEach((v, i) => { const c = C.canvas(36, 36, 'px'); c.getContext('2d').drawImage(face(v), 0, 0); const b = s.el('button', { className: 'btn dish ct-coin', type: 'button' }, c, s.el('span', { text: '$' + v })); b.onclick = () => give(v); row.append(b); s.key(String(i + 1), () => give(v)); });
    const back = s.el('button', { className: 'btn', type: 'button', text: 'Take back' }); back.onclick = () => { if (wait > 0 || s.over || !coins.length) return; given -= coins.pop(); C.sfx('tick'); }; row.append(back); s.key('Backspace', () => back.click());
    const fewest = d => { let c = 0; for (const v of [10, 5, 2, 1]) { c += Math.floor(d / v); d %= v; } return c; };
    function next() { if (n >= N) return finish(); n++; look = s.cast[n % 5]; s.icon(s.head(look.look)); const k = Math.min(3, 1 + (n > 2) + (s.a > .4 && n > 4)); items = shuffle(GOODS).slice(0, k).map(id => ({ id, p: Math.floor(rnd(2, k > 1 ? 8 : 9)) })); const sum = items.reduce((a, b) => a + b.p, 0), notes = [5, 10, 20, 50].filter(v => v > sum); paid = notes[Math.random() < .25 + .4 * s.a && notes[1] && notes[1] < 50 ? 1 : 0]; due = paid - sum; given = 0; coins = []; since = 0; mood = 'calm'; s.title(`${look.name} pays $${paid}`); s.lcd(`${ok}/${N}`); }
    function give(v) {
      if (wait > 0 || s.over) return; given += v; coins.push(v); C.sfx('tick');
      if (given === due) { ok++; const extra = coins.length - fewest(due), q = clamp(1.12 - Math.max(0, since - 3.2 - items.length) * .11 - extra * .05, .5, 1); points += q; mood = 'happy'; wait = .6; C.sfx('good'); s.pop(q >= .95 ? 'Spot on!' : 'Thanks!', 222, 64); s.lcd(`${ok}/${N}`); }
      else if (given > due) { mood = 'shocked'; slip++; points -= .2; C.sfx('bad'); s.pop('Too much', 222, 64, K.RED); given = 0; coins = []; }
    }
    const finish = () => s.end(points / N, points / N >= .85 ? 'Human calculator!' : `${ok} of ${N} served`, { served: ok, slips: slip }); next();
    return {
      frame(dt) { since += dt; if (!s.over && wait > 0 && (wait -= dt) <= 0) next(); },
      paint(g) {
        s.bg(); s.draw(s.me, 'hold', mood === 'happy' ? 'happy' : 'calm', 62, 200); s.draw(look.look, mood === 'happy' ? 'clap' : mood === 'shocked' ? 'shrug' : 'stand', mood, 222, 200);
        g.drawImage(counter(), 0, 112);
        items.forEach((it, i) => { const x = 14 + i * 46; g.fillStyle = 'rgba(60,20,20,.25)'; g.beginPath(); g.ellipse(x + 20, 151, 17, 4, 0, 0, 7); g.fill(); g.drawImage(P.good(it.id), x, 113); g.drawImage(tag(), x + 3, 147); g.font = '700 12px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = K.INK; g.fillText('$' + it.p, x + 21, 162); g.textAlign = 'left'; });
        g.drawImage(note(), 170, 118); g.font = '700 20px Silkscreen, monospace'; g.textAlign = 'center'; g.fillStyle = '#245c2c'; g.fillText('$' + paid, 223, 145); g.textAlign = 'left';
        s.text('Change', 14, 193, 14, '#fff', 'left'); s.text('$' + given, 272, 194, 18, given ? K.GOLD : '#fff', 'right'); const shown = coins.slice(-6); shown.forEach((v, i) => g.drawImage(face(v), 99 + i * 18, 173));
      },
      timeout: finish, give, peek: () => ({ n, due, given, wait, points })
    };
  });
})(window);
