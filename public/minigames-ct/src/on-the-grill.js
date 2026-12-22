// On the Grill (job: Street food stall). Several things cook at once, each at its own speed. Tap an empty spot to put
// the next one on, tap when golden to turn it, tap when golden again to serve. Pale is raw, black is a review.
// SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { any, clamp } = C;
  const FOOD = { corn: { t: 2.6, raw: '#ffe58a', done: '#f0a020' }, skewer: { t: 3.4, raw: '#ffb0a8', done: '#b3522f' }, burger: { t: 4.3, raw: '#e58a80', done: '#7d4526' }, squid: { t: 2, raw: '#ffe3ea', done: '#e8904a' } };
  const mix = (a, b, k) => { const p = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k))})`; };
  K.game('onTheGrill', {
    id: 'grill', name: 'On the Grill', time: 40, cap: 'Street food stall', place: 'night-market-evening',
    how: 'Tap an empty spot to start cooking. When the ring turns gold, tap to flip. Gold again, tap to serve. Don’t let anything burn.',
    tips: ['Each food cooks at its own speed.', 'More on the grill earns more, if you can watch it all.']
  }, s => {
    const COLS = 3, ROWS = 2, GOAL = 9 + Math.round(3 * s.a), PACE = 1 + .35 * s.a, spots = Array(COLS * ROWS).fill(null), bag = []; let served = 0, points = 0, burnt = 0, mood = 0, streak = 0;
    const pos = i => ({ x: 52 + i % COLS * 92, y: 135 + Math.floor(i / COLS) * 46 }), draw = () => { if (!bag.length) bag.push(...C.shuffle(['corn', 'skewer', 'burger', 'squid', any(['corn', 'skewer', 'burger'])])); return bag.pop(); };
    // k: how cooked the side is. .8 to 1.2 is golden, 1.65 is burnt
    const GOLD0 = .8, GOLD1 = 1.18 - .08 * s.a, BURN = 1.7 - .1 * s.a;
    function tap(i) {
      const f = spots[i]; if (s.over) return; if (!f) { spots[i] = { id: draw(), k: 0, side: 0, q: 0, flip: 0 }; C.sfx('tick'); return; } const p = pos(i);
      if (f.k >= BURN) { spots[i] = null; C.sfx('tick'); return; } if (f.k < .35) return;
      const q = f.k < GOLD0 ? clamp(f.k / GOLD0 - .3, .1, .6) : f.k <= GOLD1 ? 1 : .55; f.q += q / 2;
      if (!f.side) { f.side = 1; f.k = 0; f.flip = .2; C.sfx(q === 1 ? 'clue' : 'tick'); s.pop(q === 1 ? 'Golden' : f.k > 1 ? 'Dark' : q < .5 ? 'Pale' : 'OK', p.x, p.y + 6, q === 1 ? K.GOLD : '#fff'); }
      else { served++; points += f.q; streak = f.q > .95 ? streak + 1 : 0; mood = 1; spots[i] = null; C.sfx(f.q > .7 ? 'good' : 'clue'); s.pop(f.q > .95 ? streak > 1 ? 'x' + streak + '!' : 'Perfect' : f.q > .6 ? 'Tasty' : 'Chewy', p.x, p.y + 6, f.q > .95 ? K.GOLD : '#fff'); s.lcd(`${served}/${GOAL}`); if (served >= GOAL) finish(); }
    }
    const finish = () => s.end(points / GOAL - .04 * burnt, served >= GOAL ? 'Sold out!' : `${served} of ${GOAL} served`, { served, burnt });
    s.tap((x, y) => { if (y < 112) return; let best = 0, d = 1e9; spots.forEach((_, i) => { const p = pos(i), q = Math.hypot(p.x - x, p.y - y); if (q < d) { d = q; best = i; } }); if (d < 48) tap(best); });
    s.key(['1', '2', '3', '4', '5', '6'], k => tap(+k - 1)); s.lcd(`0/${GOAL}`); s.title('Serve them golden on both sides'); s.under.append(s.el('span', { className: 'cap', text: 'Tap a spot: put on, flip, serve' }));
    const food = (g, f, x, y) => {
      const F = FOOD[f.id], k = f.k, col = k > 1.2 ? mix(F.done, '#2b1c22', clamp((k - 1.2) / .5, 0, 1)) : mix(f.side ? F.raw : F.raw, F.done, clamp(k, 0, 1)), o = (rx, ry, dx = 0, dy = 0) => { C.oval(g, x + dx, y + dy, rx + 2, ry + 2, K.INK); C.oval(g, x + dx, y + dy, rx, ry, col); }, lift = f.flip > 0 ? Math.sin(f.flip / .2 * Math.PI) * 9 : 0; y = Math.round(y - lift);
      if (f.id === 'corn') { K.panel(g, x - 25, y - 2, 50, 5, '#d59257'); o(17, 7); g.fillStyle = 'rgba(80,30,0,.3)'; for (let i = -14; i < 14; i += 4) for (let j = -4; j < 5; j += 4) g.fillRect(x + i, y + j, 2, 2); }
      if (f.id === 'skewer') { K.panel(g, x - 27, y - 2, 54, 5, '#f0bc7f'); for (const i of [-14, 0, 14]) { K.panel(g, x + i - 7, y - 8, 14, 16, col, 'rgba(255,255,255,.35)'); } }
      if (f.id === 'burger') { o(17, 10); g.fillStyle = 'rgba(40,10,10,.4)'; for (const i of [-8, 0, 8]) g.fillRect(x + i - 1, y - 7, 3, 14); }
      if (f.id === 'squid') { for (const i of [-10, -5, 0, 5]) K.panel(g, x + 6 + (i & 1), y + i, 18, 5, col); o(11, 9, -6); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 12, y - 6, 7, 2); }
    };
    return {
      frame(dt) { mood = Math.max(0, mood - dt); if (s.over) return; for (let i = 0; i < spots.length; i++) { const f = spots[i]; if (!f) continue; if (f.flip > 0) f.flip -= dt; const was = f.k; f.k += dt * PACE / FOOD[f.id].t; if (was < GOLD0 && f.k >= GOLD0) C.sfx('tick'); if (was < BURN && f.k >= BURN) { burnt++; streak = 0; C.sfx('bad'); s.pop('Burnt', pos(i).x, pos(i).y + 6, K.RED); } } },
      paint(g) {
        s.bg(); s.draw(s.me, mood > 0 ? 'cheer' : 'hips', mood > 0 ? 'hyped' : 'happy', 144, 196);
        K.panel(g, 0, 102, 288, 114, '#454569', '#9197ba'); K.panel(g, 6, 110, 276, 100, '#2b1c22'); const glow = .5 + .15 * Math.sin(s.now * 4); g.fillStyle = `rgba(255,96,40,${glow * .45})`; g.fillRect(8, 112, 272, 96); g.fillStyle = '#747a9d'; for (let x = 14; x < 280; x += 11) g.fillRect(x, 112, 3, 96);
        spots.forEach((f, i) => {
          const { x, y } = pos(i); if (!f) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.ellipse(x, y, 25, 15, 0, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 5, y - 1, 11, 3); g.fillRect(x - 1, y - 5, 3, 11); return; }
          const c = f.k >= BURN ? '#000' : f.k > GOLD1 ? K.RED : f.k >= GOLD0 ? K.GOLD : '#d3d8eb'; g.lineWidth = 6; g.strokeStyle = K.INK; g.beginPath(); g.ellipse(x, y, 34, 19, 0, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = c; g.beginPath(); g.ellipse(x, y, 34, 19, 0, -1.57, -1.57 + 6.29 * Math.min(1, f.k / GOLD0)); g.stroke(); food(g, f, x, y);
          for (let d = 0; d < 2; d++) { g.fillStyle = K.INK; g.fillRect(x - 8 + d * 9, y + 13, 7, 7); g.fillStyle = d < f.side ? K.GOLD : '#63668c'; g.fillRect(x - 7 + d * 9, y + 14, 5, 5); } MG.props.steam(g, x + 6, y - 9, s.now + i);
        });
      },
      timeout: finish, tap, peek: () => ({ spots: spots.map(f => f && { ...f }), GOLD0, GOLD1, BURN, served, points, burnt })
    };
  });
})(window);
