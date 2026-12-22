// Here, Kitty (special: Find the runaway pet). The pet hides in one of the bushes. Looking in the wrong one tells you how
// many steps away it is, so three good looks can pin it down. It bolts to a new bush twice. SAFE TO EDIT.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, clamp } = C, CO = 6, RO = 4, ZX = 46, ZY = 44, OX = 6, OY = 36;
  // the lawn, mown in squares, with tufts and a few daisies between the bushes
  const lawn = () => ART.keep('lawn', 288, 188, g => { const R = ART.r, q = ART.rng(4); R(g, '#6fb54a', 0, 0, 288, 188); for (let y = 0; y < RO; y++) for (let x = 0; x < CO; x++) if ((x + y) % 2) { R(g, '#84c457', OX + x * ZX, OY - 28 + y * ZY, ZX, ZY); R(g, '#97d267', OX + x * ZX, OY - 28 + y * ZY, ZX, 1); } for (let i = 0; i < 150; i++) { const x = Math.floor(q() * 284), y = Math.floor(5 + q() * 178), c = q() < .55 ? '#559c40' : '#a9dd74'; R(g, c, x, y, 1, 3); R(g, c, x + 2, y + 1, 1, 2); } for (let i = 1; i < CO; i++) for (let j = 1; j < RO; j++) if (q() < .35) { const x = OX + i * ZX, y = OY - 28 + j * ZY; R(g, '#fff', x - 1, y, 3, 1); R(g, '#fff', x, y - 1, 1, 3); R(g, '#ffd858', x, y, 1, 1); } R(g, '#2c6a33', 0, 0, 288, 3); for (let x = 0; x < 288; x += 5) R(g, '#42893b', x, 1 + x % 3, 3, 4); });
  // a bush: three round masses, then clusters of small leaves lit from the top left
  const leafy = (v, f) => ART.keep('bush' + v + f, 48, 42, g => {
    const R = ART.r, q = ART.rng(20 + v), open = v === 3, [k, d, b, l, hi] = open ? ['#33472c', '#4d673e', '#64804f', '#7d9a62', '#98b27c'] : ['#1d3a22', '#2f6e35', '#42893b', '#6fb54a', '#b4e276'], form = [[[-9, 3, 11], [9, 3, 11], [0, -4, 13]], [[-10, 4, 10], [8, 1, 12], [-3, -3, 12]], [[-8, 1, 12], [10, 4, 10], [2, -5, 12]], [[-9, 3, 11], [9, 3, 11], [0, -4, 13]]][v], X = 24, Y = 22;
    g.globalAlpha = .3; C.oval(g, X + 1, Y + 15, 20, 5, '#14281a'); g.globalAlpha = 1; for (const [x, y, r] of form) C.oval(g, X + x, Y + y, r + 1, r, k); for (const [x, y, r] of form) C.oval(g, X + x, Y + y, r, r - 1, d); for (const [x, y, r] of form) C.oval(g, X + x - 1, Y + y - 2, r - 2, r - 3, b);
    for (const [x, y, r] of form) for (let i = 0; i < 16; i++) { const a = q() * 6.28, m = q() * (r - 4), px = X + x + Math.cos(a) * m, py = Y + y + Math.sin(a) * m, up = (px - X) * .5 + (py - Y) < -2; R(g, up ? l : q() < .5 ? d : l, px, py, 3, 2); if (up && q() < .6) R(g, hi, px, py, 2, 1); }
    if (f) for (const [x, y] of [[-12, -1], [5, -9], [11, 4]]) { R(g, k, X + x - 1, Y + y - 1, 6, 6); R(g, f, X + x, Y + y - 1, 4, 6); R(g, f, X + x - 1, Y + y, 6, 4); R(g, f === '#ffd858' ? '#d98a1c' : '#ffd858', X + x + 1, Y + y + 1, 2, 2); }
  });
  K.game('hereKitty', {
    id: 'kitty', name: 'Here, Kitty', time: 45, cap: 'Find the runaway pet',
    how: 'Look in a bush. A wrong one shows how many steps away your pet is (across plus up or down). Find it three times.',
    tips: ['A bush that fits every number is the one.', 'Start near the middle of one side: the number says more there.', 'Each find with three looks or fewer is perfect.']
  }, s => {
    const pet = s.o.pet || { species: 'cat', coat: Object.keys(CT.pets.cat.coats)[0] }, FINDS = 3; let at = -1, looks = [], found = 0, points = 0, wait = 0, sel = 14, keys = false, rustle = 0;
    const sprout = Array.from({ length: CO * RO }, () => ({ f: any(['#ff9abf', '#ffd858', '#ffffff', '']), k: Math.random() })), dist = (a, b) => Math.abs(a % CO - b % CO) + Math.abs(Math.floor(a / CO) - Math.floor(b / CO));
    const fits = i => !looks.some(l => l.i === i) && looks.every(l => dist(l.i, i) === l.d);
    function hide() { const old = at; do { at = Math.floor(Math.random() * CO * RO); } while (old >= 0 && dist(old, at) < 3); looks = []; s.title(found ? 'It bolted! Look again' : 'It’s in here somewhere'); s.lcd(`${found}/${FINDS}`); rustle = 1.2; }
    function look(i) {
      if (wait > 0 || s.over || looks.some(l => l.i === i)) return;
      if (i === at) { found++; const n = looks.length + 1, q = n <= 3 ? 1 : clamp(1 - (n - 3) * .16, .3, 1); points += q; wait = 1.1; C.sfx('good'); s.pop(n === 1 ? 'Lucky!' : n <= 3 ? 'Good nose!' : 'Found you!', OX + i % CO * ZX + 22, 36); s.lcd(`${found}/${FINDS}`); return; }
      looks.push({ i, d: dist(i, at), t: 0 }); C.sfx('tick'); s.title(looks.length === 1 ? `${dist(i, at)} ${dist(i, at) === 1 ? 'step' : 'steps'} away` : 'Narrow it down');
    }
    s.tap((x, y) => { keys = false; const X = Math.floor((x - OX) / ZX), Y = Math.floor((y - OY) / ZY); if (X >= 0 && Y >= 0 && X < CO && Y < RO) look(Y * CO + X); }); s.key(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], k => { keys = true; const x = clamp(sel % CO + (k === 'ArrowRight') - (k === 'ArrowLeft'), 0, CO - 1), y = clamp(Math.floor(sel / CO) + (k === 'ArrowDown') - (k === 'ArrowUp'), 0, RO - 1); sel = y * CO + x; }); s.key([' ', 'Enter'], () => { keys = true; look(sel); });
    s.under.append(s.el('span', { className: 'cap', text: 'The number is how many steps away it is' })); s.icon(C.pet(pet, { view: 'front', mood: 'happy' }));
    const finish = () => s.end(points / FINDS, found >= FINDS ? points / FINDS >= .85 ? 'Home in no time!' : 'Safe and sound' : 'Still out there…', { found }); hide();
    const bush = (g, x, y, i, open) => { const z = sprout[i], w = rustle > 0 ? Math.round(Math.sin(s.now * 30 + i)) : 0; g.drawImage(leafy(open ? 3 : i % 3, open ? '' : z.f), Math.round(x) - 24 + w, Math.round(y) - 22); };
    return {
      frame(dt) { rustle -= dt; if (s.over) return; for (const l of looks) l.t += dt; if (wait > 0 && (wait -= dt) <= 0) { if (found >= FINDS) finish(); else hide(); } },
      paint(g) {
        s.bg(); g.drawImage(lawn(), 0, 28);
        for (let i = 0; i < CO * RO; i++) { const x = OX + i % CO * ZX + ZX / 2, y = OY + Math.floor(i / CO) * ZY + 23, l = looks.find(l => l.i === i); if (wait > 0 && i === at) continue; bush(g, x, y, i, !!l); if (l) s.text(l.d, x, y + 8, 20, l.d <= 2 ? K.GOLD : '#fff'); if (keys && i === sel) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x - 22, y - 21, 44, 42); } }
        if (wait > 0) { const p = C.pet(pet, { view: 'front', mood: 'happy' }), x = OX + at % CO * ZX + ZX / 2, y = OY + Math.floor(at / CO) * ZY + 40; bush(g, x, y - 17, at, true); g.drawImage(p, Math.round(clamp(x - p.width / 2, 0, 288 - p.width)), Math.round(clamp(y - p.height + 6 - Math.abs(Math.sin(s.now * 9)) * 6, 0, 216 - p.height))); }
      },
      timeout: finish, look, peek: () => ({ at, looks: looks.map(l => ({ ...l })), fit: Array.from({ length: CO * RO }, (_, i) => i).filter(fits), found, wait })
    };
  });
})(window);
