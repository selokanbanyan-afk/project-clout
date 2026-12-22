// Towel Toss (job: Gym front desk). Pull back and let go to throw a towel to whoever is waving for one. Members work out
// at different distances and soon start moving. A gold bubble is a member in a hurry: worth two, gone in a blink. Not everyone wants a towel to the face. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { rnd, any, clamp } = C, X0 = 62, Y0 = 122, G = 420, FEET = 206;
  // the front desk: a pale stone top over ribbed blue panels, with a brass plate
  const desk = () => ART.keep('desk', 108, 68, g => { const R = ART.r; ART.block(g, -4, 8, 104, 62, ['#12275c', '#1b3777', '#2b5cb0', '#4686de', '#7bb3f5']); for (let x = 6; x < 96; x += 9) { R(g, '#1b3777', x, 17, 1, 48); R(g, '#3a70c8', x + 1, 17, 1, 48); } R(g, '#12275c', 0, 13, 97, 4); ART.block(g, -4, 1, 110, 12, ART.STONE); ART.speck(g, 2, 4, 98, 5, ['#8b90b8', '#ffffff'], 26, 3); ART.block(g, 30, 26, 38, 20, ['#a85a10', '#d98a1c', '#f7b92c', '#ffd858', '#fff1a6']); K.shape(g, 0, 49.5, 36, '#a85a10', 1); for (const x of [36, 57]) R(g, '#a85a10', x, 35, 6, 1); R(g, '#1b3777', 0, 60, 97, 6); });
  K.game('towelToss', {
    id: 'towel', name: 'Towel Toss', time: 32, wide: true, cap: 'Gym front desk',
    how: 'Pull back anywhere on the picture, aim with the dotted line, and let go. Throw a towel to whoever has a towel bubble.',
    tips: ['Pull further to throw further. They move: throw where they will be.', 'A gold towel counts double, but they won’t wait.', 'Quick, clean catches in a row score more.', 'Keyboard: arrows aim, Space throws.']
  }, s => {
    const GOAL = 16, towels = [], POSE = [['curlA', 'curlB'], ['bopA', 'bopB'], ['stretch', 'hips']]; let hits = 0, points = 0, streak = 0, aim = null, power = { x: 250, y: -190 }, thrown = 0, cool = 0, ask = 0;
    const folk = [215, 305, 392].map((x, i) => ({ look: s.cast[i].look, x, x0: x, move: 0, to: 0, ph: rnd(0, 6), pose: POSE[i], want: 0, happy: 0, sad: 0, gold: false, towel: 0 }));
    const call = () => { const free = folk.filter(f => f.want <= 0 && f.happy <= 0); if (!free.length) return; const f = any(free); f.gold = ask > 3 && ask % 3 === 1; f.want = f.max = f.gold ? 3.6 - .8 * s.a : 6.5 - 2 * s.a; f.to = ask < 2 ? 0 : 20 + 6 * s.a; ask++; C.sfx('clue'); };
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
        for (const f of folk) { f.ph += dt * (1.2 + s.a); f.move += clamp(f.to - f.move, -50 * dt, 50 * dt); f.x = f.x0 + Math.sin(f.ph) * f.move; f.happy -= dt; f.sad -= dt; f.towel -= dt; if (f.want > 0 && (f.want -= dt) <= 0) { f.sad = 1; f.gold = false; streak = 0; s.pop('Too slow', f.x, 60, K.RED); } }
        const asking = folk.filter(f => f.want > 0).length; if (asking < (s.t > 12 ? 2 : 1) && Math.random() < dt * 3) call();
        for (const w of towels) {
          w.vy += G * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.r += dt * 6;
          for (const f of folk) if (!w.gone && Math.abs(w.x - f.x) < 16 && w.y > FEET - (f.want > 0 ? 176 : 95) && w.y < FEET - 50) {
            w.gone = true;
            if (f.want > 0) { hits += f.gold ? 2 : 1; streak++; f.towel = 1.3; K.note(streak); s.burst(f.x, 76, f.gold ? [K.GOLD, '#fff1a6'] : ['#c0deff', '#fff', '#4686de'], f.gold ? 18 : 10, 110); const q = clamp(.75 + .35 * f.want / f.max + (streak > 2 ? .05 : 0), 0, 1.1); points += q * (f.gold ? 2 : 1); f.want = 0; f.happy = 1.1; f.to = 0; s.pop(f.gold ? 'Double!' : streak > 2 ? 'Streak x' + streak : 'Caught!', f.x, 50, f.gold ? K.GOLD : '#fff'); if (f.gold) C.sfx('good'); s.lcd(`${hits}/${GOAL}`); if (hits >= GOAL) finish(); }
            else { f.sad = 1; streak = 0; points = Math.max(0, points - .3); s.pop('Hey!', f.x, 50, K.RED); C.sfx('bad'); }
          }
          if (w.y > 212 && !w.gone) { w.gone = true; streak = 0; }
        }
        while (towels.length && towels[0].gone) towels.shift();
      },
      paint(g) {
        s.bg();
        for (const f of folk) { const beat = Math.floor(s.now * 2.5 + f.x0) % 2; s.draw(f.look, f.happy > 0 ? 'cheer' : f.want > 0 ? 'wave' : f.sad > 0 ? 'crossed' : f.pose[beat], f.happy > 0 ? 'happy' : f.sad > 0 ? 'angry' : 'calm', f.x, FEET); if (f.towel > 0) { const x = Math.round(f.x), y = FEET - 160; K.panel(g, x - 15, y - 8, 30, 9, '#f4f6fc', '#ffffff'); K.panel(g, x - 17, y - 2, 9, 24, '#f4f6fc', '#ffffff'); K.panel(g, x + 8, y - 2, 9, 24, '#f4f6fc', '#ffffff'); g.fillStyle = '#4686de'; g.fillRect(x - 15, y + 15, 5, 2); g.fillRect(x + 10, y + 15, 5, 2); } }
        for (const f of folk) if (f.want > 0) { const x = Math.round(clamp(f.x, 24, 412)), low = f.want < 2.2; MG.props.bubble(g, x - 17, 4, 34, 24, x); g.fillStyle = f.gold ? '#d98a1c' : low ? '#e03a2a' : '#4686de'; g.fillRect(x - 11, 8, 22, 10); g.fillStyle = f.gold ? '#ffd858' : low ? '#ff9d92' : '#c0deff'; g.fillRect(x - 11, 8, 22, 3); g.fillRect(x - 11, 14, 22, 1); g.fillStyle = '#d3d8eb'; g.fillRect(x - 13, 23, 26, 3); g.fillStyle = low ? '#e03a2a' : '#2fae74'; g.fillRect(x - 13, 23, Math.round(26 * f.want / f.max), 3); }
        // the desk, with a pile of towels
        s.draw(s.me, aim ? 'point' : cool > 0 ? 'fist_pump' : 'hold', streak > 2 ? 'hyped' : 'happy', 44, 206);
        g.drawImage(desk(), 0, 150); for (let i = 0; i < 4; i++) { const x = 72 + i % 2, y = 146 - i * 7; K.panel(g, x, y, 28, 9, ['#c0deff', '#f4f6fc', '#ff9abf', '#f4f6fc'][i], '#ffffff'); g.fillStyle = ['#7bb3f5', '#4686de', '#cc4179', '#289c85'][i]; g.fillRect(x + 20, y + 2, 2, 5); g.fillStyle = 'rgba(27,16,58,.2)'; g.fillRect(x + 3, y + 5, 15, 1); }
        if (aim || !towels.length) { g.fillStyle = '#fff'; for (let i = 1; i < (hits > 3 ? 7 : 9); i++) { const t = i * .07, x = X0 + 12 + power.x * t, y = Y0 + power.y * t + G * t * t / 2; if (y > 210 || x > 436) break; g.fillStyle = K.INK; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 6, 6); g.fillStyle = aim ? K.GOLD : 'rgba(255,255,255,.8)'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); } }
        for (const w of towels) if (!w.gone) { g.save(); g.translate(Math.round(w.x), Math.round(w.y)); g.rotate(Math.round(w.r * 2) / 2); K.panel(g, -10, -7, 20, 14, '#f4f6fc', '#ffffff'); g.fillStyle = '#4686de'; g.fillRect(-8, 1, 16, 2); g.fillStyle = '#c0deff'; g.fillRect(-8, -2, 11, 1); g.restore(); }
      },
      timeout: finish, toss, peek: () => ({ folk: folk.map(f => ({ x: f.x, want: f.want })), hits, points, thrown, cool, X0: X0 + 12, Y0, G })
    };
  });
})(window);
