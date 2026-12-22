// Pop-Up Panic (job: Internet café). A customer's upload crawls while pop-ups cover the screen. Close them by their X,
// never by the big button they want you to press. A few hop away; one kind is real and wants an OK. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { rnd, any, clamp } = C;
  const AD = [['YOU WON', 'CLAIM'], ['HOT DEAL', 'BUY'], ['VIRUS?!', 'FIX NOW'], ['FREE PC', 'YES!!'], ['1M FANS', 'GET']], TINT = [['#e0447a', '#ffc6db'], ['#ef7f2d', '#ffd8a5'], ['#8d69d2', '#e2d1ff'], ['#d33344', '#ffd3c9'], ['#289c85', '#c5f5e2']], W = 112, H = 68, X = 24, SX = 14, SY = 40, SW = 260, SH = 156;
  // the café's old monitor: a moulded case, a wallpaper of hills under a banded sky
  const screen = () => ART.keep('monitor', 288, 216, g => {
    const R = ART.r, HX = 236, HY = 78; ART.planks(g, 0, 0, 288, 216, ART.WOOD, 24, 12); ART.block(g, 110, 200, 68, 16, ART.STEEL); ART.block(g, 4, 3, 280, 203, ART.STONE); R(g, '#8b90b8', 9, 9, 270, 191); R(g, K.INK, 11, 11, 266, 188); for (let i = 0; i < 5; i++) R(g, '#8b90b8', 20 + i * 5, 201, 3, 2); R(g, '#2fae74', 266, 201, 6, 2);
    g.save(); g.beginPath(); g.rect(SX, SY, SW, SH); g.clip(); ['#5b9be8', '#72aef0', '#8ac0f5', '#a6d1f8', '#c4e3fb'].forEach((c, i) => R(g, c, SX, SY + i * 24, SW, 60)); C.oval(g, HX, HY, 15, 15, '#fff1a6'); C.oval(g, HX, HY, 12, 12, '#fffbe0');
    for (const [x, y] of [[62, 66], [168, 92]]) { for (const [a, b, w, h, c] of [[0, 4, 46, 8, '#d9ecfb'], [8, -3, 24, 9, '#ffffff'], [2, 3, 40, 6, '#ffffff']]) R(g, c, x + a, y + b, w, h); }
    for (const [x, y, rx, ry, c, l] of [[240, 214, 120, 66, '#559c40', '#7fbf50'], [80, 222, 150, 70, '#6fb54a', '#a1d765']]) { C.oval(g, x, y, rx, ry, l); C.oval(g, x + 2, y + 3, rx, ry, c); } ART.speck(g, SX, 164, SW, 32, ['#97d267', '#42893b'], 70, 6, 3, 1); g.restore();
    R(g, '#ffffff', SX, 14, SW, 26); R(g, '#e6eaf6', SX, 34, SW, 5); R(g, '#a4aac9', SX, 39, SW, 1); R(g, '#454569', SX, SY + SH, SW, 3);
  });
  K.game('popUpPanic', {
    id: 'popup', name: 'Pop-Up Panic', time: 34, cap: 'Internet café',
    how: 'Close the pop-ups by their X so the customer’s upload can finish. Never press the big button. The green window is real: press its OK.',
    tips: ['The upload is fastest on a clean screen.', 'Some pop-ups hop away once.']
  }, s => {
    const wins = [], NEED = 17; let up = 0, next = .5, mistakes = 0, closed = 0, nth = 0; const who = s.cast[1]; s.icon(s.head(who.look)); s.title(any(['“It’s due in five minutes.”', '“I only clicked one thing.”', '“Is it meant to do that?”'])); s.lcd('0%');
    const spawn = (x, y) => { nth++; const real = nth > 3 && nth % 6 === 0, i = Math.floor(Math.random() * 5); wins.push({ x: x ?? Math.round(rnd(SX + 4, SX + SW - W - 4)), y: y ?? Math.round(rnd(SY + 4, SY + SH - H - 4)), i, real, side: Math.random() < .3 + .3 * s.a ? 0 : 1, hop: !real && Math.random() < .12 + .3 * s.a, t: 0 }); if (wins.length > 7) wins.shift(); };
    const drop = (w, ok) => { wins.splice(wins.indexOf(w), 1); if (ok) { closed++; C.sfx('clue'); } };
    function tap(x, y) {
      for (let i = wins.length - 1; i >= 0; i--) {
        const w = wins[i]; if (x < w.x || y < w.y || x > w.x + W || y > w.y + H) continue; const onX = !w.real && y < w.y + X && (w.side ? x > w.x + W - X - 3 : x < w.x + X + 3), onBtn = y > w.y + 38;
        if (onX) { if (w.hop) { w.hop = false; const X1 = rnd(SX + 4, SX + SW - W - 4), Y1 = rnd(SY + 4, SY + SH - H - 4); w.x = Math.round(X1); w.y = Math.round(Y1); w.t = 0; C.sfx('tick'); wins.splice(i, 1); wins.push(w); } else { drop(w, true); } }
        else if (onBtn) { if (w.real) { C.sfx('good'); up = Math.min(NEED, up + 1.2); drop(w, true); } else { mistakes++; C.sfx('bad'); s.say('That was an ad', 'poor', .8); drop(w); spawn(); spawn(); } }
        else { wins.splice(i, 1); wins.push(w); } return;
      }
    }
    s.tap(tap); s.under.append(s.el('span', { className: 'cap', text: 'Tap the X on each pop-up' }));
    const finish = () => { const k = up / NEED; s.end((k >= 1 ? .82 + .3 * clamp(s.left / s.limit, 0, .6) : .7 * k * k) - .06 * mistakes, k >= 1 ? 'Uploaded!' : `Stuck at ${Math.round(k * 100)}%`, { closed, mistakes }); };
    return {
      frame(dt) { if (s.over) return; for (const w of wins) w.t += dt; up += dt * [1, .85, .65, .42, .15][Math.min(4, wins.length)]; s.lcd(Math.floor(up / NEED * 100) + '%'); if (up >= NEED) return finish(); if ((next -= dt) <= 0) { spawn(); next = rnd(.95, 1.45) - .3 * s.a - .15 * Math.min(1, s.t / 20); if (Math.random() < .12) spawn(); } },
      paint(g) {
        g.drawImage(screen(), 0, 0); s.bar(60, 22, 160, 10, up / NEED, wins.length > 3 ? K.RED : K.GREEN); g.drawImage(MG.props.good('car'), 4, 4, 32, 32, 22, 15, 24, 24); g.fillStyle = K.INK; g.font = '700 12px Silkscreen, monospace'; g.textAlign = 'right'; g.fillText(Math.floor(up / NEED * 100) + '%', 266, 32); g.textAlign = 'left';
        for (const w of wins) {
          const k = Math.min(1, w.t * 8), [d, l] = w.real ? ['#2fae74', '#d3f2e0'] : TINT[w.i]; g.save(); g.translate(w.x + W / 2, w.y + H / 2); g.scale(.6 + .4 * k, .6 + .4 * k); g.translate(-W / 2, -H / 2); g.fillStyle = 'rgba(20,14,44,.3)'; g.fillRect(4, 5, W, H); K.panel(g, 0, 0, W, H, l, '#fff'); g.fillStyle = d; g.fillRect(2, 2, W - 4, 20); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(2, 2, W - 4, 2); g.fillStyle = 'rgba(20,14,44,.2)'; g.fillRect(2, 19, W - 4, 3); if (!w.real) { const q = w.side ? 7 : 28; g.fillStyle = 'rgba(255,255,255,.32)'; for (let i = 0; i < 4; i++) g.fillRect(q, 6 + i * 3, W - 35, 1); }
          g.font = '700 12px Silkscreen, monospace'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; if (w.real) g.fillText('SAVE FILE?', W / 2, 16); else { const bx = w.side ? W - X + 1 : 3; K.panel(g, bx, 2, 20, 20, '#fff', '#fff'); g.fillStyle = '#b3261a'; for (let i = 0; i < 10; i++) { g.fillRect(bx + 4 + i, 6 + i, 3, 2); g.fillRect(bx + 13 - i, 6 + i, 3, 2); } g.fillStyle = K.INK; g.fillText(AD[w.i][0], W / 2, 35); }
          K.panel(g, 16, 41, W - 32, 21, w.real ? '#2fae74' : '#ffd858', w.real ? '#8fe3b8' : '#fff1a6'); g.fillStyle = w.real ? '#fff' : K.INK; g.fillText(w.real ? 'OK' : AD[w.i][1], W / 2, 56); g.textAlign = 'left'; g.restore();
        }
      },
      timeout: finish, tap, peek: () => ({ wins: wins.map(w => ({ ...w, tx: w.real ? w.x + W / 2 : w.side ? w.x + W - 12 : w.x + 12, ty: w.real ? w.y + 50 : w.y + 12 })), up: up / NEED, mistakes })
    };
  });
})(window);
