// Here, Kitty (special: Find the runaway pet). The pet hides in one of the bushes. Looking in the wrong one tells you how
// many steps away it is, so three good looks can pin it down. It bolts to a new bush twice. SAFE TO EDIT.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, K = MG.kit, { any, clamp } = C, CO = 6, RO = 4, ZX = 46, ZY = 44, OX = 6, OY = 36;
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
    const bush = (g, x, y, i, open) => { const z = sprout[i], w = rustle > 0 ? Math.round(Math.sin(s.now * 30 + i)) : 0; g.fillStyle = 'rgba(20,40,20,.3)'; g.beginPath(); g.ellipse(x, y + 14, 19, 5, 0, 0, 7); g.fill(); const dk = open ? '#5d7a4a' : '#42893b', md = open ? '#7d9a62' : '#6fb54a', lt = open ? '#9ab37e' : '#a1d765'; for (const [dx, dy, r] of [[-9, 3, 11], [9, 3, 11], [0, -4, 13]]) C.oval(g, x + dx + w, y + dy, r + 1, r, '#1d3a22'); for (const [dx, dy, r] of [[-9, 3, 10], [9, 3, 10], [0, -4, 12]]) C.oval(g, x + dx + w, y + dy, r, r - 1, dk); for (const [dx, dy, r] of [[-10, 0, 7], [8, 0, 7], [-1, -7, 9]]) C.oval(g, x + dx + w, y + dy, r, r - 2, md); C.oval(g, x - 4 + w, y - 10, 5, 3, lt); if (z.f && !open) for (const [dx, dy] of [[-11, -1], [6, -8], [11, 4]]) { g.fillStyle = z.f; g.fillRect(x + dx + w, y + dy, 3, 3); } };
    return {
      frame(dt) { rustle -= dt; if (s.over) return; for (const l of looks) l.t += dt; if (wait > 0 && (wait -= dt) <= 0) { if (found >= FINDS) finish(); else hide(); } },
      paint(g) {
        s.bg(); g.fillStyle = 'rgba(111,181,74,.92)'; g.fillRect(0, 28, 288, 188); g.fillStyle = 'rgba(161,215,101,.9)'; for (let y = 0; y < RO; y++) for (let x = 0; x < CO; x++) if ((x + y) % 2) g.fillRect(OX + x * ZX, OY + y * ZY, ZX, ZY); g.fillStyle = '#42893b'; g.fillRect(0, 28, 288, 2);
        for (let i = 0; i < CO * RO; i++) { const x = OX + i % CO * ZX + ZX / 2, y = OY + Math.floor(i / CO) * ZY + 23, l = looks.find(l => l.i === i); if (wait > 0 && i === at) continue; bush(g, x, y, i, !!l); if (l) s.text(l.d, x, y + 8, 20, l.d <= 2 ? K.GOLD : '#fff'); if (keys && i === sel) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x - 22, y - 21, 44, 42); } }
        if (wait > 0) { const p = C.pet(pet, { view: 'front', mood: 'happy' }), x = OX + at % CO * ZX + ZX / 2, y = OY + Math.floor(at / CO) * ZY + 40; bush(g, x, y - 17, at, true); g.drawImage(p, Math.round(clamp(x - p.width / 2, 0, 288 - p.width)), Math.round(clamp(y - p.height + 6 - Math.abs(Math.sin(s.now * 9)) * 6, 0, 216 - p.height))); }
      },
      timeout: finish, look, peek: () => ({ at, looks: looks.map(l => ({ ...l })), fit: Array.from({ length: CO * RO }, (_, i) => i).filter(fits), found, wait })
    };
  });
})(window);
