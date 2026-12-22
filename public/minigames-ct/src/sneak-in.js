// Sneak In (special: Sneak into the landmark). A board-game heist: every step you take, the guards take one too. Their
// torches show exactly what they see. Reach the exit of three rooms. Rooms are made fresh and always checked to have a way
// through. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { any, shuffle } = C, CO = 7, RO = 5, Z = 40, OX = 4, OY = 8, D = { ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowLeft: [-1, 0] };
  K.game('sneakIn', {
    id: 'sneak', name: 'Sneak In', time: 45, cap: 'Sneak into the landmark', place: 'rooftop-evening',
    how: 'Every step you take, the guards take one too. Stay out of their torchlight and reach the door. Three rooms.',
    tips: ['Tap a square next to you, or use the arrows. Tap yourself to wait a turn.', 'Arrows on the floor show where a guard goes next.', 'Torches don’t shine through pillars.']
  }, s => {
    const ROOMS = 3; let r = 0, me, walls, guards, turn = 0, seen = 0, state = 'play', wait = 0, gem = null, gems = 0, steps = 0; const foes = [s.cast[2].look, s.cast[0].look], wall = (x, y) => x < 0 || y < 0 || x >= CO || y >= RO || walls.has(y * CO + x);
    // a guard walks up and down a straight path; its place and heading only depend on the turn
    const guardAt = (g, t) => { const L = g.path.length - 1, k = t % (2 * L), fwd = k < L, i = fwd ? k : 2 * L - k, [x, y] = g.path[i], j = fwd ? i + 1 : i - 1, [nx, ny] = g.path[j]; return { x, y, dx: nx - x, dy: ny - y }; };
    const light = t => { const out = new Set(); for (const g of guards) { const p = guardAt(g, t); out.add(p.y * CO + p.x); for (let i = 1; i <= 2; i++) { const x = p.x + p.dx * i, y = p.y + p.dy * i; if (wall(x, y)) break; out.add(y * CO + x); } } return out; };
    const bad = (x, y, X, Y, t) => light(t + 1).has(Y * CO + X) || guards.some(g => { const a = guardAt(g, t), b = guardAt(g, t + 1); return a.x === X && a.y === Y && b.x === x && b.y === y; });
    function path() { const P = 24, start = [0, 2, turn % P], seenAt = new Set([start.join()]), q = [{ s: start, way: [] }]; me = { x: 0, y: 2 }; return solve(q, seenAt, P); }
    function solve(q, seenAt, P) { while (q.length) { const { s: [x, y, t], way } = q.shift(); if (x === CO - 1 && y === 2) return way; for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0], [0, 0]]) { const X = x + dx, Y = y + dy, T = (t + 1) % P; if (wall(X, Y) || bad(x, y, X, Y, t)) continue; const k = [X, Y, T].join(); if (!seenAt.has(k)) { seenAt.add(k); q.push({ s: [X, Y, T], way: [...way, [dx, dy]] }); } } } return null; }
    function make() {
      for (let tries = 0; ; tries++) {
        walls = new Set(); guards = []; turn = 0; const G = Math.min(2 + (s.a > .6 ? 1 : 0), 1 + r); for (let i = 0; i < 6 - (tries > 200 ? 3 : 0); i++) { const x = 1 + Math.floor(Math.random() * (CO - 2)), y = Math.floor(Math.random() * RO); walls.add(y * CO + x); }
        for (const x of shuffle([2, 3, 4, 5]).slice(0, G)) { const vertical = Math.random() < .65, y = Math.floor(Math.random() * RO), cells = []; if (vertical) { for (let j = 0; j < RO; j++) if (!walls.has(j * CO + x)) cells.push([x, j]); else if (cells.length < 3) cells.length = 0; else break; } else for (let i = 1; i < CO; i++) if (!walls.has(y * CO + i)) cells.push([i, y]); else if (cells.length < 3) cells.length = 0; else break; const len = any([3, 4]); if (cells.length >= 3) guards.push({ path: Math.random() < .5 ? cells.slice(0, len) : cells.slice(0, len).reverse() }); }
        if (guards.length < G || light(0).has(2 * CO) || light(0).has(2 * CO + 1)) continue; const way = path(); if (!way || way.length < 7 || way.length > 14) continue; const cells = []; for (let i = 0; i < CO * RO; i++) if (!walls.has(i) && i !== 2 * CO && i !== 2 * CO + CO - 1) cells.push(i); gem = any(cells); break;
      }
      me = { x: 0, y: 2, px: 0, py: 2 }; state = 'play'; s.title(`Room ${r + 1} of ${ROOMS}`); s.lcd(seen ? `Seen ${seen}` : 'Unseen');
    }
    function step(dx, dy) {
      if (state !== 'play' || s.over) return; const X = me.x + dx, Y = me.y + dy; if (wall(X, Y)) return; const caught = bad(me.x, me.y, X, Y, turn); me = { x: X, y: Y, px: me.x, py: me.y, t: 0 }; turn++; steps++; C.sfx('tick');
      if (caught) { seen++; state = 'seen'; wait = .8; s.say('Hey! You!', 'poor', .8); C.sfx('bad'); s.lcd(`Seen ${seen}`); return; }
      if (Y * CO + X === gem) { gem = null; gems++; C.sfx('clue'); s.pop('Selfie!', OX + X * Z + 20, OY + Y * Z); } if (X === CO - 1 && Y === 2) { r++; state = 'won'; wait = .55; C.sfx('good'); }
    }
    s.tap((x, y) => { const X = Math.floor((x - OX) / Z), Y = Math.floor((y - OY) / Z), dx = X - me.x, dy = Y - me.y; if (Math.abs(dx) + Math.abs(dy) <= 1) step(dx, dy); else step(...(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])); }); s.key(Object.keys(D), k => step(...D[k])); s.key([' ', 'Enter'], () => step(0, 0));
    const pad = s.el('div', { className: 'pad ct-pad' }); s.under.append(pad); for (const [t, l, d] of [['◀', 'Left', [-1, 0]], ['▲', 'Up', [0, -1]], ['▼', 'Down', [0, 1]], ['▶', 'Right', [1, 0]], ['Wait', 'Wait a turn', [0, 0]]]) { const b = s.el('button', { className: 'btn', type: 'button', text: t, ariaLabel: l }); b.onclick = () => step(...d); pad.append(b); }
    const finish = () => { const base = r >= ROOMS ? .82 : .75 * r / ROOMS; s.end(base + .06 * gems - .12 * seen, r >= ROOMS ? seen ? 'You made it' : 'Like a ghost!' : `${r} of ${ROOMS} rooms`, { rooms: r, seen }); };
    make();
    return {
      frame(dt) { me.t = Math.min(1, (me.t ?? 1) + dt * 8); if (!s.over && wait > 0 && (wait -= dt) <= 0) { if (state === 'won') { if (r >= ROOMS) finish(); else make(); } else { turn = 0; me = { x: 0, y: 2, px: 0, py: 2 }; state = 'play'; } } },
      paint(g) {
        g.fillStyle = '#1d1a33'; g.fillRect(0, 0, 288, 216); const lit = light(turn), cell = (x, y) => [OX + x * Z, OY + y * Z];
        for (let y = 0; y < RO; y++) for (let x = 0; x < CO; x++) { const [X, Y] = cell(x, y); g.fillStyle = (x + y) % 2 ? '#4a4f86' : '#565c98'; g.fillRect(X, Y, Z, Z); g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(X, Y, Z, 1); g.fillRect(X, Y, 1, Z); if (lit.has(y * CO + x)) { g.fillStyle = 'rgba(255,214,90,.62)'; g.fillRect(X + 1, Y + 1, Z - 2, Z - 2); } }
        { const [X, Y] = cell(CO - 1, 2); K.panel(g, X + 6, Y + 2, 28, 36, '#8c4e37', '#d59257'); K.panel(g, X + 10, Y + 6, 20, 32, '#ffd858', '#fff1a6'); g.fillStyle = '#8c4e37'; g.fillRect(X + 24, Y + 21, 3, 4); const [A, B] = cell(0, 2); g.fillStyle = 'rgba(141,255,176,.35)'; g.fillRect(A + 3, B + 3, Z - 6, Z - 6); }
        if (gem != null) { const [X, Y] = cell(gem % CO, Math.floor(gem / CO)); K.panel(g, X + 11, Y + 14, 18, 14, '#ff9abf', '#ffeff5'); C.oval(g, X + 20, Y + 21, 4, 4, K.INK); C.oval(g, X + 20, Y + 21, 2, 2, '#c0deff'); }
        for (const w of walls) { const [X, Y] = cell(w % CO, Math.floor(w / CO)); g.fillStyle = 'rgba(20,14,44,.4)'; g.fillRect(X + 4, Y + 33, 34, 5); K.panel(g, X + 6, Y + 6, 28, 30, '#c8cfe6', '#fff'); K.panel(g, X + 3, Y + 2, 34, 8, '#e6eaf6', '#fff'); g.fillStyle = '#9fa8cc'; for (const i of [13, 19, 25]) g.fillRect(X + i, Y + 13, 2, 20); }
        guards.forEach((q, i) => { const p = guardAt(q, turn), was = guardAt(q, Math.max(0, turn - 1)), t = me.t ?? 1, X = OX + (was.x + (p.x - was.x) * t) * Z, Y = OY + (was.y + (p.y - was.y) * t) * Z; g.fillStyle = K.INK; const ax = X + 20 + p.dx * 19, ay = Y + 20 + p.dy * 19; for (let j = 0; j < 7; j++) { const w = 7 - j; if (p.dx) g.fillRect(Math.round(ax + p.dx * j), Math.round(ay - w), 1, w * 2); else g.fillRect(Math.round(ax - w), Math.round(ay + p.dy * j), w * 2, 1); } C.oval(g, X + 20, Y + 20, 18, 18, K.INK); C.oval(g, X + 20, Y + 20, 16, 16, '#d33344'); g.drawImage(s.head(foes[i % 2]), 8, 4, 40, 40, Math.round(X) + 5, Math.round(Y) + 4, 30, 30); });
        const t = me.t ?? 1, X = OX + (me.px + (me.x - me.px) * t) * Z, Y = OY + (me.py + (me.y - me.py) * t) * Z - Math.sin(t * Math.PI) * 5; C.oval(g, X + 20, Y + 20, 18, 18, K.INK); C.oval(g, X + 20, Y + 20, 16, 16, state === 'seen' ? '#ff9d92' : '#5bcaa9'); g.drawImage(s.head(s.me), 8, 4, 40, 40, Math.round(X) + 5, Math.round(Y) + 4, 30, 30);
      },
      timeout: finish, step, peek: () => { const q = [{ s: [me.x, me.y, turn % 24], way: [] }]; return { r, seen, gems, state, way: state === 'play' ? solve(q, new Set(), 24) : null }; }
    };
  });
})(window);
