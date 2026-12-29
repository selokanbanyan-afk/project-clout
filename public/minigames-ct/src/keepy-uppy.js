// Keepy-Uppy (content: Keepy-uppy challenge, Sport from Rising). Tap the ball to keep it in the air. Where you touch it
// decides where it goes: on its left it flies right. Send it through the stars. A second ball joins later. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { clamp, rnd } = C, R0 = 15, GROUND = 192, G = 300, TOUCH = 54; // TOUCH: how near the ball a finger must land;
  const ball = i => ART.keep('football' + i, 38, 38, g => { ART.ball(g, 19, 19, R0, i ? ['#a85a10', '#d98a1c', '#f7b92c', '#ffd858', '#fff'] : ['#5b5f8c', '#b9c0dc', '#f3f4fb', '#ffffff', '#ffffff']); for (const [x, y, r] of [[19, 19, 4], [8, 13, 3], [30, 13, 3], [12, 30, 3], [27, 30, 3]]) C.oval(g, x, y, r, r, i ? '#a85a10' : '#2e2c4d'); });
  K.game('keepyUppy', {
    id: 'keepy', name: TX('Keepy-Uppy', 'Juggling Bola'), time: 32, cap: TX('Keepy-uppy challenge', 'Tantangan juggling'),
    how: TX('Tap the ball before it lands. Hit its left side and it flies right. Hit its right side and it flies left. Aim for the stars.', 'Ketuk bola sebelum menyentuh tanah. Kena sisi kiri, bola terbang ke kanan. Kena sisi kanan, bola terbang ke kiri. Incar bintangnya.'),
    tips: [TX('Tap it low, near the ground. A clean kick flies higher and scores more.', 'Ketuk saat bola sudah rendah. Bola yang ditendang dengan pas terbang lebih tinggi dan bernilai lebih besar.'), TX('A star is worth three kicks.', 'Satu bintang senilai tiga tendangan.'), TX('When the second ball joins, watch the lower one.', 'Saat bola kedua masuk, perhatikan yang lebih rendah.'), TX('Keyboard: up kicks straight, left and right kick that way.', 'Keyboard: atas menendang lurus, kiri dan kanan menendang ke arah itu.')]
  }, s => {
    const balls = [], GOAL = 40; let pts = 0, kicks = 0, streak = 0, best = 0, drops = 0, star = null, mx = 144, kick = 0, face = 1, starIn = 2, walk = 0, two = false;
    const serve = i => ({ i, x: 144 + (i ? -50 : 20), y: 40, vx: rnd(-20, 20), vy: -40, r: 0, down: 0 }); balls.push({ ...serve(0), hang: 1 }); // the first ball waits a second in the air, so nobody is caught off guard
    function hit(b, tx) { if (b.down > 0) return; const low = b.y > 126; b.vy = -(low ? 300 : 245) - 18 * s.a; b.vx = clamp((b.x - tx) * 7 + b.vx * .25, -150, 150); kicks++; streak++; best = Math.max(best, streak); pts += low ? 1.5 : 1; kick = .25; face = b.x < mx ? -1 : 1; K.note(streak % 12, .1); K.drum('kick'); s.burst(b.x, b.y + 10, low ? [K.GOLD, '#fff'] : ['#fff', '#dbe0f0'], low ? 8 : 4, 70); if (low && streak % 3 === 0) s.pop(TX('Clean!', 'Pas!'), b.x, b.y - 24); if (streak % 10 === 0) s.pop(TX('Streak x', 'Streak x') + streak, 144, 70); show(); }
    const show = () => { s.lcd(`${Math.min(GOAL, Math.floor(pts))}/${GOAL}`); if (pts >= GOAL) finish(); };
    function tap(x, y) { if (s.over) return; let b = null, d = TOUCH; for (const q of balls) if (q.down <= 0) { const k = Math.hypot(q.x - x, q.y - y); if (k < d) { d = k; b = q; } } if (b) hit(b, clamp(x, b.x - 17, b.x + 17)); else C.sfx('tick'); }
    const finish = () => s.end(pts / GOAL - drops * .02, pts >= GOAL ? TX('Glued to your foot!', 'Bolanya menempel di kaki!') : pts > GOAL * .5 ? TX('Good touch', 'Sentuhanmu bagus') : TX('Two left feet', 'Kakinya kaku'), { kicks, best, drops });
    s.tap(tap); s.key(['ArrowUp', 'ArrowLeft', 'ArrowRight', ' '], k => { const b = balls.filter(q => q.down <= 0 && q.y > 78).sort((p, q) => q.y - p.y)[0]; if (b) hit(b, b.x + (k === 'ArrowLeft' ? 12 : k === 'ArrowRight' ? -12 : 0)); }); s.title(TX('Keep it up!', 'Jangan sampai jatuh!')); s.lcd('0/' + GOAL);
    return {
      frame(dt) {
        kick -= dt; if (s.over) return; if (!two && s.t > 16) { two = true; balls.push(serve(1)); s.say(TX('Two balls!', 'Dua bola!'), 'great', .9); C.sfx('clue'); }
        if (!star && (starIn -= dt) <= 0) star = { x: C.any([44, 92, 196, 244]), y: rnd(44, 86), t: 0 }; if (star && (star.t += dt) > 7) { star = null; starIn = 1; }
        for (const b of balls) { if (b.down > 0) { if ((b.down -= dt) <= 0) Object.assign(b, serve(b.i)); continue; } if (b.hang > 0) { b.hang -= dt; continue; } b.vy += G * (1 + .12 * s.a) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vx * dt * .05; if (b.x < R0 + 3 || b.x > 285 - R0) { b.x = clamp(b.x, R0 + 3, 285 - R0); b.vx *= -.8; } if (b.y < R0 + 4) { b.y = R0 + 4; b.vy = Math.abs(b.vy) * .4; }
          if (star && Math.hypot(b.x - star.x, b.y - star.y) < 27) { pts += 3; s.burst(star.x, star.y, [K.GOLD, '#fff', '#ff9abf'], 18, 140); s.pop(TX('Star! +3', 'Bintang! +3'), star.x, star.y - 14); C.sfx('good'); star = null; starIn = 1.4; show(); if (s.over) return; }
          if (b.y > GROUND) { b.y = GROUND; b.down = .7; drops++; streak = 0; s.bump(3); C.sfx('bad'); s.burst(b.x, GROUND + 8, ['#dbe0f0', '#a4aac9'], 9, 80); s.pop(TX('Dropped!', 'Jatuh!'), b.x, 150, K.RED); } }
        const low = balls.filter(b => b.down <= 0).sort((p, q) => (q.y + q.vy * .2) - (p.y + p.vy * .2))[0], tx = low ? clamp(low.x, 40, 248) : mx; walk = Math.abs(tx - mx) > 5 ? walk + dt * 1.4 : 0; if (kick <= 0 && Math.abs(tx - mx) > 5) face = Math.sign(tx - mx); mx += clamp(tx - mx, -150 * dt, 150 * dt);
      },
      paint(g) {
        s.bg(.22); if (walk > 0 && kick <= 0) { C.shadow(g, mx, 204, 22); const w = s.walker(s.me, face, Math.floor(walk * 10) % 10, 'happy'); g.drawImage(w, Math.round(mx - w.width / 2), 204 - 186); } else s.draw(s.me, kick > 0 ? 'runB' : balls.some(b => b.down > 0) ? 'shrug' : 'stand', kick > 0 ? 'hyped' : balls.some(b => b.down > 0) ? 'shocked' : 'happy', mx, 204, kick > 0 ? -3 : 0);
        if (star) { const y = star.y + Math.sin(s.now * 4) * 3, z = star.t > 5.5 && star.t % .3 < .12 ? 0 : 1; if (z) { K.shape(g, 1, star.x + 1, y + 1, K.INK, 5); K.shape(g, 1, star.x - 1, y - 1, K.INK, 5); K.shape(g, 1, star.x, y, K.GOLD, 4); K.shape(g, 1, star.x - 1, y - 2, '#fff6b8', 2); } }
        for (const b of balls) { g.fillStyle = `rgba(20,14,44,${clamp((b.y - 20) / 420, .08, .4).toFixed(2)})`; const w = Math.round(8 + b.y / 18); g.fillRect(Math.round(b.x - w), 206, w * 2, 3); if (b.down > 0 && b.down < .3) continue; const low = b.vy > 0 && b.y > 126 && b.down <= 0; if (low) { C.oval(g, b.x, b.y, R0 + 6, R0 + 6, 'rgba(255,225,77,.55)'); } g.save(); g.translate(Math.round(b.x), Math.round(b.y)); g.rotate(Math.round(b.r * 3) / 3); g.drawImage(ball(b.i), -19, -19); g.restore(); }
      },
      timeout: finish, tapAt: tap, peek: () => ({ balls: balls.map(b => ({ ...b })), star: star && { ...star }, pts, kicks, drops, goal: GOAL })
    };
  });
})(window);
