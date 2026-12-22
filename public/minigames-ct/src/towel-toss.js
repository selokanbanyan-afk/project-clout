// Towel Toss (job: Gym front desk). Pull back and let go to throw a towel to whoever is waving for one. Members work out
// at different distances and some keep moving. Not everyone wants a towel to the face. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { rnd, any, clamp } = C, X0 = 62, Y0 = 122, G = 420, FEET = 206;
  K.game('towelToss', {
    id: 'towel', name: 'Towel Toss', time: 32, wide: true, cap: 'Gym front desk',
    how: 'Pull back anywhere on the picture, aim with the dotted line, and let go. Throw a towel to whoever has a towel bubble.',
    tips: ['Pull further to throw further.', 'Quick, clean catches in a row score more.', 'Keyboard: arrows aim, Space throws.']
  }, s => {
    const GOAL = 8 + Math.round(2 * s.a), towels = [], POSE = [['curlA', 'curlB'], ['bopA', 'bopB'], ['stretch', 'hips']]; let hits = 0, points = 0, streak = 0, aim = null, power = { x: 250, y: -190 }, thrown = 0, cool = 0, ask = 0;
    const folk = [215, 305, 392].map((x, i) => ({ look: s.cast[i].look, x, x0: x, move: 0, ph: rnd(0, 6), pose: POSE[i], want: 0, happy: 0, sad: 0 }));
    const call = () => { const free = folk.filter(f => f.want <= 0 && f.happy <= 0); if (!free.length) return; const f = any(free); f.want = f.max = 7 - 2.5 * s.a; f.move = Math.random() < .25 + .5 * s.a ? 16 : 0; ask++; C.sfx('clue'); };
    const vel = p => { const dx = clamp(p.x0 - p.x, 0, 90), dy = clamp(p.y - p.y0, -30, 90); return { x: 70 + dx * 4.2, y: -60 - dy * 3.4 }; };
    function toss(v) { if (cool > 0 || s.over) return; towels.push({ x: X0 + 12, y: Y0, vx: v.x, vy: v.y, r: 0 }); thrown++; cool = .35; C.sfx('tick'); }
    s.drag((x, y) => { aim = { x0: x, y0: y, x, y }; }, (x, y) => { if (aim) { aim.x = x; aim.y = y; power = vel(aim); } }, (x, y, off) => { if (aim && !off && Math.hypot(aim.x - aim.x0, aim.y - aim.y0) > 6) toss(power); aim = null; });
    s.key(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], k => { power = { x: clamp(power.x + (k === 'ArrowRight' ? 20 : k === 'ArrowLeft' ? -20 : 0), 70, 450), y: clamp(power.y + (k === 'ArrowUp' ? -20 : k === 'ArrowDown' ? 20 : 0), -366, 30) }; }); s.key([' ', 'Enter'], () => toss(power));
    s.under.append(s.el('span', { className: 'cap', text: 'Pull back on the picture and let go to throw' }));
    const finish = () => s.end(points / GOAL, hits >= GOAL ? 'Front desk legend!' : `${hits} of ${GOAL} caught`, { hits, thrown });
    call(); s.lcd(`0/${GOAL}`); s.title('Someone needs a towel');
    return {
      frame(dt) {
        cool -= dt; if (s.over) return;
        for (const f of folk) { f.ph += dt * (1.2 + s.a); f.x = f.x0 + Math.sin(f.ph) * f.move; f.happy -= dt; f.sad -= dt; if (f.want > 0 && (f.want -= dt) <= 0) { f.sad = 1; streak = 0; s.pop('Too slow', f.x, 60, K.RED); } }
        const asking = folk.filter(f => f.want > 0).length; if (asking < (s.t > 12 ? 2 : 1) && Math.random() < dt * 3) call();
        for (const w of towels) {
          w.vy += G * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.r += dt * 6;
          for (const f of folk) if (!w.gone && Math.abs(w.x - f.x) < 20 && w.y > FEET - (f.want > 0 ? 176 : 95) && w.y < FEET - 50) {
            w.gone = true;
            if (f.want > 0) { hits++; streak++; const q = clamp(.75 + .35 * f.want / f.max + (streak > 2 ? .05 : 0), 0, 1.1); points += q; f.want = 0; f.happy = 1.1; f.move = 0; s.pop(streak > 2 ? 'Streak x' + streak : 'Caught!', f.x, 50); C.sfx('good'); s.lcd(`${hits}/${GOAL}`); if (hits >= GOAL) finish(); }
            else { f.sad = 1; streak = 0; points = Math.max(0, points - .3); s.pop('Hey!', f.x, 50, K.RED); C.sfx('bad'); }
          }
          if (w.y > 212 && !w.gone) { w.gone = true; streak = 0; }
        }
        while (towels.length && towels[0].gone) towels.shift();
      },
      paint(g) {
        s.bg();
        for (const f of folk) { const beat = Math.floor(s.now * 2.5 + f.x0) % 2; s.draw(f.look, f.happy > 0 ? 'cheer' : f.want > 0 ? 'wave' : f.sad > 0 ? 'crossed' : f.pose[beat], f.happy > 0 ? 'happy' : f.sad > 0 ? 'angry' : 'calm', f.x, FEET); }
        for (const f of folk) if (f.want > 0) { const x = Math.round(clamp(f.x, 24, 412)), low = f.want < 2.2; MG.props.bubble(g, x - 17, 4, 34, 24, x); g.fillStyle = low ? '#e03a2a' : '#4686de'; g.fillRect(x - 11, 8, 22, 10); g.fillStyle = low ? '#ff9d92' : '#c0deff'; g.fillRect(x - 11, 8, 22, 3); g.fillRect(x - 11, 14, 22, 1); g.fillStyle = '#d3d8eb'; g.fillRect(x - 13, 23, 26, 3); g.fillStyle = low ? '#e03a2a' : '#2fae74'; g.fillRect(x - 13, 23, Math.round(26 * f.want / f.max), 3); }
        // the desk, with a pile of towels
        s.draw(s.me, aim ? 'point' : cool > 0 ? 'fist_pump' : 'hold', streak > 2 ? 'hyped' : 'happy', 44, 206);
        K.panel(g, -4, 158, 104, 62, '#2b5cb0', '#7bb3f5'); K.panel(g, -4, 152, 110, 11, '#d3d8eb', '#ffffff'); g.fillStyle = '#1b3777'; g.fillRect(6, 172, 86, 3); for (let i = 0; i < 4; i++) K.panel(g, 72 + i % 2, 146 - i * 7, 28, 9, ['#c0deff', '#ffffff', '#ff9abf', '#ffffff'][i], '#ffffff');
        if (aim || !towels.length) { g.fillStyle = '#fff'; for (let i = 1; i < 9; i++) { const t = i * .07, x = X0 + 12 + power.x * t, y = Y0 + power.y * t + G * t * t / 2; if (y > 210 || x > 436) break; g.fillStyle = K.INK; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 6, 6); g.fillStyle = aim ? K.GOLD : 'rgba(255,255,255,.8)'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); } }
        for (const w of towels) if (!w.gone) { g.save(); g.translate(Math.round(w.x), Math.round(w.y)); g.rotate(Math.round(w.r * 2) / 2); K.panel(g, -10, -7, 20, 14, '#ffffff', '#c0deff'); g.restore(); }
      },
      timeout: finish, toss, peek: () => ({ folk: folk.map(f => ({ x: f.x, want: f.want })), hits, points, thrown, cool, X0: X0 + 12, Y0, G })
    };
  });
})(window);
