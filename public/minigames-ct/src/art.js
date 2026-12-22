// The drawing kit of our own mini-games (ADR-072): materials and objects, built the way the lead's references are.
// Big calm shapes in a few related colours first; the detail goes INSIDE each object (a light edge on top and left, a
// shadow side, grain, bolts, labels, a hard-edged band of light), never as more objects. Everything that doesn't move is
// painted once and kept (A.keep). Loaded before kit.js. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, A = MG.art = {}, INK = '#1b1433', kept = new Map();
  /** A picture painted once: A.keep('grass', 288, 216, g => …) */
  A.keep = (key, w, h, draw) => { if (!kept.has(key)) { const c = C.canvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; draw(g, w, h); kept.set(key, c); } return kept.get(key); };
  /** Numbers that look random but are the same every time (0 to 1), so textures never flicker. */
  A.rng = seed => { let s = seed * 7919 + 17; return () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; };
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  A.r = R;
  // ramps: [dark, shade, base, light, shine]
  A.WOOD = ['#5e2f2a', '#8c4e37', '#b36d42', '#d59257', '#f0bc7f']; A.PALE = ['#a8704a', '#cf9468', '#e6b68c', '#f2cda6', '#ffe6c8']; A.STEEL = ['#2e2c4d', '#454569', '#747a9d', '#a4aac9', '#e6eaf6']; A.NIGHT = ['#120e24', '#1d1a33', '#2e2c4d', '#454569', '#63668c'];
  A.FELT = ['#0d4f4c', '#13605a', '#177266', '#1f8574', '#5bcaa9']; A.RED = ['#6d102c', '#a31b38', '#d33344', '#f25d5a', '#ff9d92']; A.MINT = ['#5fa39a', '#8cc7b8', '#b5e0cf', '#d3f0e0', '#f3fff6']; A.STONE = ['#5b5f8c', '#8b90b8', '#b9c0dc', '#dbe0f0', '#ffffff'];

  /** A solid thing: ink edge, light on top and left, shadow on the right and bottom. */
  A.block = (g, x, y, w, h, [d, s, b, l, hi], edge = INK) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); R(g, edge, x + 1, y, w - 2, h); R(g, edge, x, y + 1, w, h - 2); R(g, b, x + 2, y + 2, w - 4, h - 4); R(g, s, x + w - 4, y + 3, 2, h - 5); R(g, s, x + 2, y + h - 4, w - 4, 2); R(g, l, x + 2, y + 2, w - 4, 2); R(g, l, x + 2, y + 2, 1, h - 5); R(g, hi, x + 3, y + 2, Math.max(2, w * .3), 1); if (h > 16) R(g, d, x + 3, y + h - 3, w - 6, 1); };
  A.bolt = (g, x, y, r = A.STEEL) => { R(g, r[0], x, y, 4, 4); R(g, r[3], x, y, 3, 3); R(g, r[4], x, y, 1, 1); R(g, r[1], x + 1, y + 2, 2, 1); };
  /** Planks lying across: a light top edge, a dark joint, grain that follows the board, a knot now and then. */
  A.planks = (g, x, y, w, h, r, size = 18, seed = 1) => {
    const q = A.rng(seed); for (let j = 0, n = 0; j < h; j += size, n++) {
      const H = Math.min(size, h - j), joint = Math.round(w * (.2 + q() * .6)); R(g, r[2], x, y + j, w, H); if (n % 3 === 1) { g.globalAlpha = .35; R(g, r[3], x, y + j, joint, H); g.globalAlpha = 1; } R(g, r[3], x, y + j, w, 1); R(g, r[1], x, y + j + H - 1, w, 1);
      g.globalAlpha = .4; for (let i = 0; i < w / 26; i++) { const L = 10 + q() * 34, X = q() * (w - L), Y = 3 + q() * Math.max(1, H - 6); R(g, q() < .6 ? r[1] : r[3], x + X, y + j + Y, L, 1); if (q() < .4) R(g, r[1], x + X + 4, y + j + Y + 1, L * .4, 1); } g.globalAlpha = 1;
      if (H > 9) { R(g, r[1], x + joint, y + j, 1, H); R(g, r[0], x + joint - 4, y + j + H / 2, 1, 1); R(g, r[0], x + joint + 4, y + j + H / 2, 1, 1); if (q() < .3) { const X = x + q() * (w - 12) + 4, Y = y + j + H / 2; R(g, r[1], X, Y - 1, 6, 3); R(g, r[0], X + 2, Y, 2, 1); } }
    }
  };
  /** Tiles with a glazed light edge; each a hair different, like a real wall. */
  A.tiles = (g, x, y, w, h, size, r, seed = 1, vary = .3) => { const q = A.rng(seed); R(g, r[1], x, y, w, h); for (let j = 0; j < h; j += size) for (let i = 0; i < w; i += size) { const W = Math.min(size, w - i) - 1, H = Math.min(size, h - j) - 1, k = q(); R(g, r[2], x + i, y + j, W, H); if (k < vary) { g.globalAlpha = .55; R(g, k < vary * .5 ? r[3] : r[1], x + i, y + j, W, H); g.globalAlpha = 1; } R(g, r[3], x + i, y + j, W, 1); if (k > .86) R(g, r[4], x + i + 1, y + j + 1, 2, 1); } };
  /** Slanted bands of light: a window's sun on a table (soft) or the shine on glass. Hard edges, no blur. */
  A.shine = (g, x, y, w, h, bands, color = '#ffffff', alpha = .16) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = color; g.globalAlpha = alpha; for (const [at, wide] of bands) for (let j = 0; j < h; j++) g.fillRect(Math.round(x + at - j * .6), y + j, wide, 1); g.restore(); };
  /** Tiny marks scattered over a surface. */
  A.speck = (g, x, y, w, h, colors, n, seed = 1, sw = 2, sh = 1) => { const q = A.rng(seed); for (let i = 0; i < n; i++) R(g, colors[Math.floor(q() * colors.length)], x + q() * (w - sw), y + q() * (h - sh), sw, sh); };
  /** A shaded ball or bulb. */
  A.ball = (g, x, y, r, [d, s, b, l, hi]) => { C.oval(g, x, y, r + 2, r + 2, INK); C.oval(g, x, y, r, r, s); C.oval(g, x - 1, y - 1, r - 1.5, r - 1.5, b); C.oval(g, x - r * .3, y - r * .35, r * .45, r * .4, l); C.oval(g, x - r * .4, y - r * .5, Math.max(1, r * .18), Math.max(1, r * .16), hi); };

  // ── The corner shop (convenience store shift): a calm wall for a game about looking at the shelf. The fridge doors sit
  //    exactly where the package's fluorescent flicker falls (x 58, 104, 150, 196; see polish below).
  A.shop = () => A.keep('shop', 440, 216, g => {
    A.tiles(g, 0, 0, 440, 216, 12, A.MINT, 3, .34); R(g, '#8cc7b8', 0, 0, 440, 10); R(g, '#5fa39a', 0, 10, 440, 2); R(g, '#f3fff6', 0, 12, 440, 1); // the ceiling's edge
    for (const x of [22, 300]) { R(g, '#5fa39a', x, 4, 110, 5); R(g, '#ffffff', x + 2, 5, 106, 3); }
    // fridge
    A.block(g, 50, 24, 196, 130, ['#1f5a63', '#2c7580', '#3f939a', '#7cc7c4', '#d5fff2']); R(g, '#e9fff6', 56, 29, 184, 9); R(g, '#8fd6cc', 56, 36, 184, 2); for (let i = 0; i < 4; i++) { R(g, '#3f939a', 78 + i * 46, 32, 16, 3); }
    const soft = [['#7fb6c4', '#a5d3da'], ['#8cc3a4', '#b2dcc0'], ['#c9b48e', '#e0cfae'], ['#b59ab8', '#d0bad2']]; let q = A.rng(5);
    for (let d = 0; d < 4; d++) { const x = 58 + d * 46; R(g, '#1f5a63', x - 1, 41, 44, 106); R(g, '#4c8d97', x, 42, 42, 104); for (let s = 0; s < 4; s++) { const y = 42 + s * 26, [a, b] = soft[(s + d) % 4]; R(g, '#5da2a8', x, y, 42, 24); for (let k = 0; k < 5; k++) { const h = s % 2 ? 13 : 16, X = x + 2 + k * 8; if (q() < .12) continue; R(g, a, X, y + 23 - h, 6, h); R(g, b, X, y + 23 - h, 2, h); R(g, b, X + 1, y + 20 - h, 4, 3); R(g, '#e4f5ee', X, y + 28 - h, 6, 4); } R(g, '#cdeee4', x, y + 23, 42, 2); R(g, '#2c7580', x, y + 25, 42, 1); } A.shine(g, x, 42, 42, 104, [[34, 9], [48, 3]], '#ffffff', .2); R(g, '#d5fff2', x, 42, 1, 104); R(g, '#e9fff6', x + 37, 82, 3, 24); R(g, '#1f5a63', x + 40, 83, 1, 24); }
    // a quiet stretch of wall behind the customer: a strip of colour, one notice, the window's light
    R(g, '#3f939a', 256, 60, 184, 3); R(g, '#f7b98a', 256, 63, 184, 7); R(g, '#3f939a', 256, 70, 184, 2);
    A.block(g, 382, 82, 40, 52, ['#a8704a', '#e2d3b4', '#fff8e6', '#ffffff', '#ffffff'], '#5fa39a'); R(g, '#f7b98a', 387, 88, 30, 18); R(g, '#ffe0c2', 387, 88, 30, 2); R(g, '#e8795f', 396, 92, 12, 9); R(g, '#fff8e6', 399, 94, 6, 2); for (const [y, w] of [[111, 26], [116, 30], [121, 18]]) R(g, '#8cc7b8', 387, y, w, 2);
    A.shine(g, 252, 12, 188, 144, [[120, 34], [164, 10]], '#fffbe0', .3);
    R(g, '#8cc7b8', 0, 152, 440, 64); R(g, '#5fa39a', 0, 152, 440, 2);
  });

  // ── Small fixes to the package's own drawing (its files are never edited). Its shop glow was made for its old picture:
  //    the red neon in it hung in the air as a pink circle over the customer. Only the fridges flicker now.
  const P = MG.props; if (P && P.shopGlow) P.shopGlow = (g, sx, t) => { for (let i = 0; i < 4; i++) { const a = i === 2 && Math.sin(t * 23) > .7 && t % 5 < .6 ? 0 : .07 + .02 * Math.sin(t * 1.4 + i); g.fillStyle = `rgba(225,255,246,${a.toFixed(3)})`; g.fillRect(58 + i * 46 - sx, 42, 42, 104); } };
})(window);
