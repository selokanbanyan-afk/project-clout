// Sneak In (special: Sneak into the landmark). A board-game heist: every step you take, the guards take one too. Their
// torches show exactly what they see. Reach the exit of three rooms. Rooms are made fresh and always checked to have a way
// through. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, shuffle } = C, CO = 7, RO = 5, Z = 40, OX = 4, OY = 8, D = { ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0] };
  // the museum floor: polished stone, a gold-edged runner across the middle, the way in and the door
  const floor = () => ART.keep('museum', 288, 216, g => {
    const R = ART.r, q = ART.rng(9); R(g, '#1d1a33', 0, 0, 288, 216); for (let y = 0; y < RO; y++) for (let x = 0; x < CO; x++) { const X = OX + x * Z, Y = OY + y * Z, [d, b, l] = (x + y) % 2 ? ['#3d4176', '#484d84', '#5a6099'] : ['#484d88', '#555b96', '#6a70ac']; R(g, d, X, Y, Z, Z); R(g, b, X + 1, Y + 1, Z - 2, Z - 2); R(g, l, X + 1, Y + 1, Z - 2, 1); R(g, l, X + 1, Y + 1, 1, Z - 2); let vx = X + 6 + q() * 20, vy = Y + 6; for (let i = 0; i < 7; i++) { R(g, q() < .5 ? l : d, vx, vy, 3, 1); vx += q() * 6 - 2; vy += 3 + q() * 2; if (vx > X + Z - 5 || vx < X + 3) break; } }
    const ry = OY + 2 * Z; g.globalAlpha = .62; R(g, '#8a2747', OX, ry + 6, CO * Z, Z - 12); g.globalAlpha = 1; for (const y of [ry + 6, ry + Z - 8]) { R(g, '#d98a1c', OX, y, CO * Z, 2); R(g, '#ffd858', OX, y, CO * Z, 1); }
    g.globalAlpha = .4; R(g, '#8dffb0', OX + 4, ry + 9, Z - 9, Z - 18); g.globalAlpha = 1; for (const [x, y] of [[4, 9], [Z - 12, 9], [4, Z - 12], [Z - 12, Z - 12]]) R(g, '#8dffb0', OX + x, ry + y, 7, 2);
    const X = OX + (CO - 1) * Z, Y = ry; ART.block(g, X + 3, Y, 34, 39, ART.WOOD); ART.block(g, X + 7, Y + 4, 26, 35, ['#a85a10', '#d98a1c', '#f7b92c', '#ffd858', '#fff1a6']); for (const [a, b] of [[11, 9], [21, 9], [11, 24], [21, 24]]) { R(g, '#a85a10', X + a, Y + b, 8, 11); R(g, '#ffe58a', X + a + 1, Y + b + 1, 7, 10); R(g, '#f7b92c', X + a + 1, Y + b + 1, 6, 9); } R(g, K.INK, X + 19, Y + 5, 1, 32); R(g, '#8c4e37', X + 16, Y + 21, 2, 4); R(g, '#8c4e37', X + 21, Y + 21, 2, 4);
  });
  const pillar = () => ART.keep('pillar', 40, 40, g => { const R = ART.r; g.globalAlpha = .4; R(g, '#120e24', 5, 34, 35, 5); R(g, '#120e24', 33, 10, 6, 26); g.globalAlpha = 1; ART.block(g, 6, 6, 28, 29, ART.STONE); for (let i = 0; i < 5; i++) { R(g, '#8b90b8', 10 + i * 4, 12, 2, 18); R(g, '#ffffff', 12 + i * 4, 12, 1, 18); } g.globalAlpha = .3; R(g, '#5b5f8c', 25, 9, 7, 23); g.globalAlpha = 1; ART.block(g, 3, 1, 34, 9, ART.STONE); ART.block(g, 4, 30, 32, 7, ART.STONE); });
  K.game('sneakIn', {
    id: 'sneak', name: TX('Sneak In', 'Menyusup'), time: 45, cap: TX('Sneak into the landmark', 'Menyusup ke landmark'), place: 'rooftop-evening',
    how: TX('The guards move each time you move. Stay off the squares with red outlines and reach the door.', 'Penjaga bergerak setiap kali kamu bergerak. Jangan injak kotak bergaris merah, dan capai pintunya.'),
    tips: [TX('Tap a square next to you, or use the arrows. Tap yourself to wait a turn.', 'Ketuk kotak di sebelahmu, atau pakai panah. Ketuk dirimu untuk menunggu satu giliran.'), TX('You get bonus points for fewer steps and for the pink camera.', 'Langkah yang sedikit dan kamera pink memberi poin bonus.'), TX('Flashlights don’t shine through pillars.', 'Cahaya senter tidak menembus pilar.')]
  }, s => {
    const ROOMS = 3; let r = 0, me, walls, guards, turn = 0, seen = 0, state = 'play', wait = 0, gem = null, gems = 0, steps = 0, short = 0, ghost = 0; const foes = [s.cast[2].look, s.cast[0].look], wall = (x, y) => x < 0 || y < 0 || x >= CO || y >= RO || walls.has(y * CO + x);
    // a guard walks up and down a straight path; its place and heading only depend on the turn
    const guardAt = (g, t) => { const L = g.path.length - 1, k = t % (2 * L), fwd = k < L, i = fwd ? k : 2 * L - k, [x, y] = g.path[i], j = fwd ? i + 1 : i - 1, [nx, ny] = g.path[j]; return { x, y, dx: nx - x, dy: ny - y }; };
    const light = t => { const out = new Set(); for (const g of guards) { const p = guardAt(g, t); out.add(p.y * CO + p.x); for (let i = 1; i <= 2; i++) { const x = p.x + p.dx * i, y = p.y + p.dy * i; if (wall(x, y)) break; out.add(y * CO + x); } } return out; };
    const bad = (x, y, X, Y, t) => light(t + 1).has(Y * CO + X) || guards.some(g => { const a = guardAt(g, t), b = guardAt(g, t + 1); return a.x === X && a.y === Y && b.x === x && b.y === y; });
    function path() { const P = 24, start = [0, 2, turn % P], seenAt = new Set([start.join()]), q = [{ s: start, way: [] }]; me = { x: 0, y: 2 }; return solve(q, seenAt, P); }
    function solve(q, seenAt, P, gx = CO - 1, gy = 2) { while (q.length) { const { s: [x, y, t], way } = q.shift(); if (x === gx && y === gy) return way; for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0], [0, 0]]) { const X = x + dx, Y = y + dy, T = (t + 1) % P; if (wall(X, Y) || bad(x, y, X, Y, t)) continue; const k = [X, Y, T].join(); if (!seenAt.has(k)) { seenAt.add(k); q.push({ s: [X, Y, T], way: [...way, [dx, dy]] }); } } } return null; }
    function make() {
      for (let tries = 0; ; tries++) {
        walls = new Set(); guards = []; turn = 0; const G = Math.min(2 + (s.a > .6 ? 1 : 0), 1 + r); for (let i = 0; i < 6 - (tries > 200 ? 3 : 0); i++) { const x = 1 + Math.floor(Math.random() * (CO - 2)), y = Math.floor(Math.random() * RO); walls.add(y * CO + x); }
        for (const x of shuffle([2, 3, 4, 5]).slice(0, G)) { const vertical = Math.random() < .65, y = Math.floor(Math.random() * RO), cells = []; if (vertical) { for (let j = 0; j < RO; j++) if (!walls.has(j * CO + x)) cells.push([x, j]); else if (cells.length < 3) cells.length = 0; else break; } else for (let i = 1; i < CO; i++) if (!walls.has(y * CO + i)) cells.push([i, y]); else if (cells.length < 3) cells.length = 0; else break; const len = any([3, 4]); if (cells.length >= 3) guards.push({ path: Math.random() < .5 ? cells.slice(0, len) : cells.slice(0, len).reverse() }); }
        if (guards.length < G || light(0).has(2 * CO) || light(0).has(2 * CO + 1)) continue; const way = path(); if (!way || way.length < 7 || way.length > 14) continue; const cells = []; for (let i = 0; i < CO * RO; i++) if (!walls.has(i) && i !== 2 * CO && i !== 2 * CO + CO - 1) cells.push(i); const spots = shuffle(cells).find(i => { const q = [{ s: [0, 2, 0], way: [] }], a = solve(q, new Set(['0,2,0']), 24, i % CO, Math.floor(i / CO)); return a && a.length > 3; }); gem = spots ?? null; short = way.length; steps = 0; break;
      }
      me = { x: 0, y: 2, px: 0, py: 2 }; state = 'play'; s.title(TX(`Room ${r + 1} of ${ROOMS}`, `Ruang ${r + 1} dari ${ROOMS}`)); s.lcd(seen ? TX(`Seen ${seen}`, `Ketahuan ${seen}`) : TX('Unseen', 'Aman'));
    }
    function step(dx, dy) {
      if (state !== 'play' || s.over) return; const X = me.x + dx, Y = me.y + dy; if (wall(X, Y)) return; const caught = bad(me.x, me.y, X, Y, turn); me = { x: X, y: Y, px: me.x, py: me.y, t: 0 }; turn++; steps++; C.sfx('tick');
      if (caught) { seen++; state = 'seen'; wait = .8; s.say(TX('Hey! You!', 'Hei! Siapa itu?!'), 'poor', .8); s.bump(5); C.sfx('bad'); s.lcd(TX(`Seen ${seen}`, `Ketahuan ${seen}`)); return; }
      if (Y * CO + X === gem) { gem = null; gems++; C.sfx('good'); s.burst(OX + X * Z + 20, OY + Y * Z + 20, ['#ff9abf', '#fff', K.GOLD], 14); s.flash(); s.pop(TX('Selfie!', 'Selfie!'), OX + X * Z + 20, OY + Y * Z); } if (X === CO - 1 && Y === 2) { if (steps <= short + 2) { ghost++; s.pop(TX('Nobody saw you!', 'Tidak ketahuan!'), OX + X * Z, OY + Y * Z - 8, '#8dffb0'); } r++; state = 'won'; wait = .55; C.sfx('good'); s.burst(OX + X * Z + 20, OY + Y * Z + 20, [K.GOLD, '#8dffb0', '#fff'], 18, 120); }
    }
    s.tap((x, y) => { const X = Math.floor((x - OX) / Z), Y = Math.floor((y - OY) / Z), dx = X - me.x, dy = Y - me.y; if (Math.abs(dx) + Math.abs(dy) <= 1) step(dx, dy); else step(...(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])); }); s.key(Object.keys(D), k => step(...D[k])); s.key([' ', 'Enter'], () => step(0, 0));
    const pad = s.el('div', { className: 'pad ct-pad' }); s.under.append(pad); for (const [t, l, d] of [['◀', TX('Left', 'Kiri'), [-1, 0]], ['▲', TX('Up', 'Atas'), [0, -1]], ['▼', TX('Down', 'Bawah'), [0, 1]], ['▶', TX('Right', 'Kanan'), [1, 0]], [TX('Wait', 'Diam'), TX('Wait a turn', 'Tunggu satu giliran'), [0, 0]]]) { const b = s.el('button', { className: 'btn', type: 'button', text: t, ariaLabel: l }); b.onclick = () => step(...d); pad.append(b); }
    const finish = () => { const base = r >= ROOMS ? .7 : .65 * r / ROOMS; s.end(base + .06 * ghost + .06 * gems - .12 * seen, r >= ROOMS ? seen ? TX('You made it', 'Kamu berhasil') : TX('Nobody saw a thing!', 'Tidak ada yang lihat!') : TX(`${r} of ${ROOMS} rooms`, `${r} dari ${ROOMS} ruang`), { rooms: r, seen }); };
    make();
    return {
      frame(dt) { me.t = Math.min(1, (me.t ?? 1) + dt * 8); if (!s.over && wait > 0 && (wait -= dt) <= 0) { if (state === 'won') { if (r >= ROOMS) finish(); else make(); } else { turn = 0; steps = 0; me = { x: 0, y: 2, px: 0, py: 2 }; state = 'play'; } } },
      paint(g) {
        const lit = light(turn), soon = state === 'play' ? light(turn + 1) : new Set(), cell = (x, y) => [OX + x * Z, OY + y * Z]; g.drawImage(floor(), 0, 0);
        for (const i of lit) { const [X, Y] = cell(i % CO, Math.floor(i / CO)); g.fillStyle = 'rgba(255,214,90,.6)'; g.fillRect(X + 1, Y + 1, Z - 2, Z - 2); g.fillStyle = 'rgba(255,246,192,.55)'; g.fillRect(X + 1, Y + 1, Z - 2, 1); g.fillRect(X + 1, Y + 1, 1, Z - 2); }
        // where the light falls after your next step: a red outline
        for (const i of soon) { const [X, Y] = cell(i % CO, Math.floor(i / CO)); g.fillStyle = '#ff5a4a'; for (let q = 3; q < Z - 6; q += 8) { g.fillRect(X + q, Y + 3, 5, 2); g.fillRect(X + q, Y + Z - 6, 5, 2); g.fillRect(X + 3, Y + q, 2, 5); g.fillRect(X + Z - 6, Y + q, 2, 5); } }
        if (gem != null) { const [X, Y] = cell(gem % CO, Math.floor(gem / CO)); g.fillStyle = 'rgba(20,14,44,.35)'; g.fillRect(X + 13, Y + 28, 18, 3); K.panel(g, X + 14, Y + 11, 8, 5, '#cc4179'); K.panel(g, X + 11, Y + 14, 18, 14, '#ff9abf', '#ffeff5'); g.fillStyle = '#ffd858'; g.fillRect(X + 25, Y + 17, 2, 2); C.oval(g, X + 20, Y + 21, 4, 4, K.INK); C.oval(g, X + 20, Y + 21, 2, 2, '#c0deff'); }
        for (const w of walls) { const [X, Y] = cell(w % CO, Math.floor(w / CO)); g.drawImage(pillar(), X, Y); }
        guards.forEach((q, i) => { const p = guardAt(q, turn), was = guardAt(q, Math.max(0, turn - 1)), t = me.t ?? 1, X = OX + (was.x + (p.x - was.x) * t) * Z, Y = OY + (was.y + (p.y - was.y) * t) * Z; g.fillStyle = K.INK; const ax = X + 20 + p.dx * 19, ay = Y + 20 + p.dy * 19; for (let j = 0; j < 7; j++) { const w = 7 - j; if (p.dx) g.fillRect(Math.round(ax + p.dx * j), Math.round(ay - w), 1, w * 2); else g.fillRect(Math.round(ax - w), Math.round(ay + p.dy * j), w * 2, 1); } C.oval(g, X + 20, Y + 20, 18, 18, K.INK); C.oval(g, X + 20, Y + 20, 16, 16, '#d33344'); g.drawImage(s.head(foes[i % 2]), 8, 4, 40, 40, Math.round(X) + 5, Math.round(Y) + 4, 30, 30); });
        const t = me.t ?? 1, X = OX + (me.px + (me.x - me.px) * t) * Z, Y = OY + (me.py + (me.y - me.py) * t) * Z - Math.sin(t * Math.PI) * 5; C.oval(g, X + 20, Y + 20, 18, 18, K.INK); C.oval(g, X + 20, Y + 20, 16, 16, state === 'seen' ? '#ff9d92' : '#5bcaa9'); g.drawImage(s.head(s.me), 8, 4, 40, 40, Math.round(X) + 5, Math.round(Y) + 4, 30, 30);
      },
      timeout: finish, step, peek: () => { const q = [{ s: [me.x, me.y, turn % 24], way: [] }]; return { r, seen, gems, state, way: state === 'play' ? solve(q, new Set(), 24) : null }; }
    };
  });
})(window);
