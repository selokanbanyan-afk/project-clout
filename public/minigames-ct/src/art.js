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

  // ── Products and props (Gifted post, Brand deal): 40x40, standing on y 37, painted with the package's own brush (P.paint) so
  //    they sit beside its food: light from the top left, five-step colour ramps, an outline tinted by the object.
  //    ART.prop('can', 'yellow') gives one. `hue` is a ramp name: yellow, purple, teal, pink, blue, green, red, orange.
  const PROP = {
    can: (p, R, K, hue) => {
      p.disc(20, 34.5, 9.5, 3, R, .6); p.cup(20, 9, 34.5, 10.5, 10.5, R); p.cup(20, 6, 9, 8, 10.5, K.steel, { add: .2 }); p.cup(20, 34, 36, 10, 8.6, K.steel, { add: -.6 });
      p.disc(20, 6, 8.5, 2.8, K.steel, 4); p.disc(20, 6.3, 7, 2, K.steel, 1.8); p.disc(21, 6.2, 3, 1.1, K.steel, 4); p.set(21, 6, K.slate, 1);
      p.each(9, 14, 31, 29, (x, y) => { const k = y - 21.5 + (x - 20) * .28; if (p.at(x, y) && Math.abs(k) < 5.6) p.set(x, y, K.white, x < 12 ? 3 : x > 27 ? 1.4 : x > 24 ? 2.6 : 4); });
      if (hue === 'purple') { p.poly([[22, 15], [15, 23], [19, 23], [17, 29], [25, 20], [21, 20], [24, 15]], R, 1); } else { p.ball(20, 21.5, 4, 4, K.orange, { add: .8 }); for (let i = 0; i < 8; i++) p.set(20 + 6 * Math.cos(i * .785), 21.5 + 6 * Math.sin(i * .785), K.orange, 2.6); }
      for (let y = 11; y < 33; y++) p.set(12, y, y > 15 && y < 28 ? K.white : R, 4); for (const [x, y] of [[15, 12], [27, 12], [24, 31], [14, 31]]) { p.set(x, y, K.white, 4); p.set(x, y + 1, R, 1); }
    },
    tote: (p, R, K) => {
      for (const [y, l] of [[2, -1], [5, .6]]) p.tube(s => [12 + 16 * s, 16 - Math.sin(Math.PI * s) * (15 - y)], () => 1.3, R, { add: l });
      p.poly([[7, 14], [33, 14], [36, 36], [4, 36]], R, (x, y) => 2.7 - (x - 8) / 20 + (Math.sin(x * .8 + y * .12) > .82 ? -.8 : 0) - (y > 32 ? .7 : 0)); p.poly([[7, 13], [33, 13], [33.4, 16.5], [6.6, 16.5]], R, 3.6); p.rect(7, 17, 26, 1, R, 1);
      for (let y = 18; y < 35; y++) p.set(7 - (y > 25 ? 1 : 0), y, R, 4); for (const x of [12, 27]) { p.rect(x - 1, 13, 3, 4, R, 1.2); p.set(x, 14, K.white, 4); }
      p.ball(20, 26, 6.8, 6.2, K.white, { add: 1.6 }); p.poly([[16, 24], [19, 23], [20, 25], [21, 23], [24, 24], [24, 27], [20, 31], [16, 27]], K.pink, 1.6); p.set(18, 25, K.pink, 4); p.each(6, 34, 34, 34, (x, y) => { if (x % 3) p.set(x, y, R, 3.6); });
    },
    perfume: (p, R, K) => {
      p.poly([[9, 17], [31, 17], [33, 20], [33, 34], [30, 37], [10, 37], [7, 34], [7, 20]], R, (x, y) => x < 11 ? 4 : x > 29 ? 1.4 : y < 22 ? 4.4 : 3 - (y - 22) / 12); p.rect(11, 22, 18, 1, K.white, 4); p.rect(10, 34, 20, 1, R, 1); p.rect(31, 20, 1, 13, R, 4);
      p.rect(16, 12, 8, 5, K.yellow, 2); p.rect(16, 12, 8, 1, K.yellow, 4); p.rect(16, 12, 2, 5, K.yellow, 4); p.rect(22, 13, 2, 4, K.yellow, 1); p.ball(20, 7, 6, 5.4, R, { add: .9 }); p.set(17, 4, K.white, 4); p.set(18, 4, K.white, 4); p.set(17, 5, K.white, 4);
      p.rect(14, 25, 12, 8, K.white, 3.6); p.rect(14, 25, 12, 1, K.yellow, 3); p.rect(14, 32, 12, 1, K.yellow, 2); p.poly([[20, 26], [23, 29], [20, 32], [17, 29]], R, 2); p.set(19, 28, R, 4); for (let i = 0; i < 9; i++) p.set(9 + (i < 3 ? 0 : 0), 21 + i, K.white, 4);
    },
    console: (p, R, K) => {
      p.poly([[5, 13], [35, 13], [38, 17], [38, 31], [34, 35], [6, 35], [2, 31], [2, 17]], R, 1); p.poly([[5, 11], [35, 11], [38, 15], [38, 29], [34, 32], [6, 32], [2, 29], [2, 15]], R, (x, y) => y < 13 ? 4 : x < 4 ? 3.6 : 2.4 - x / 60); p.rect(6, 10, 7, 1, K.slate, 3); p.rect(27, 10, 7, 1, K.slate, 3);
      p.rect(10, 14, 20, 16, K.slate, 0); p.rect(11, 15, 18, 14, K.blue, 4); p.rect(11, 15, 18, 5, K.blue, 3.2); p.ball(25, 18, 2, 2, K.yellow, { add: 1.4 }); p.ball(15, 27, 5, 4, K.green, { if: (x, y) => y < 27 }); p.rect(11, 26, 18, 3, K.green, 1); p.rect(11, 26, 18, 1, K.green, 3.2); p.rect(18, 21, 4, 5, K.red, 2); p.rect(18, 21, 4, 1, K.red, 4); p.set(20, 23, K.slate, 0); p.set(21, 23, K.white, 4); p.rect(24, 22, 3, 1, K.yellow, 3);
      for (let i = 0; i < 5; i++) p.set(26 - i, 15 + i, K.white, 4); p.rect(4, 20, 5, 2, K.slate, 1); p.rect(5, 18, 2, 6, K.slate, 1); p.set(4, 20, K.slate, 4); p.set(5, 18, K.slate, 4); p.ball(35, 18.5, 1.8, 1.8, K.red, { add: .8 }); p.ball(33.6, 23, 1.8, 1.8, K.yellow, { add: .8 }); p.rect(5, 27, 3, 1, R, 1); p.rect(32, 27, 4, 1, R, 1); p.rect(32, 29, 4, 1, R, 1);
    },
    shades: (p, R, K) => {
      p.tube(s => [6 + s * 4, 21 - s * 10], () => 1.3, K.slate, { add: .4 }); p.tube(s => [34 - s * 4, 21 - s * 10], () => 1.3, K.slate); p.tube(s => [10 + s * 8, 11 - s * 1.5], () => 1.1, K.slate, { add: .8 }); p.tube(s => [30 - s * 8, 11 - s * 1.5], () => 1.1, K.slate, { add: .2 });
      for (const x of [11, 29]) { p.ball(x, 26, 9.6, 8.6, K.slate, { add: .2 }); p.each(x - 8, 18, x + 8, 34, (i, j) => { const u = (i + .5 - x) / 7.4, v = (j + .5 - 26) / 6.6; if (u * u + v * v < 1) p.set(i, j, R, 1 + (v + 1) * 1.35 + (Math.abs(u + v * .5 + .35) < .16 ? 1.6 : 0)); }); p.set(x - 4, 21, K.white, 4); p.set(x - 3, 21, K.white, 4); p.set(x - 5, 22, K.white, 4); }
      p.tube(s => [17 + 6 * s, 23 - Math.sin(Math.PI * s) * 1.6], () => 1.5, K.yellow, { add: .6 }); p.set(3, 22, K.yellow, 4); p.set(36, 22, K.yellow, 3);
    },
    notebook: (p, R, K) => {
      p.poly([[7, 11], [29, 8], [35, 33], [12, 37]], K.white, 1.6); for (let i = 0; i < 3; i++) p.tube(s => [12 + 23 * s, 36.4 - i * .9 - 3.7 * s], () => .5, K.white, { add: i % 2 ? 2 : -2 }); p.poly([[6, 8], [28, 5], [34, 29], [11, 33]], R, (x, y) => 2.7 - (x - 8) / 26); p.poly([[6, 8], [9.5, 7.5], [15, 32.4], [11, 33]], R, 1); p.poly([[9.5, 7.5], [10.5, 7.4], [16, 32.2], [15, 32.4]], R, 4); p.poly([[10, 7.4], [28, 5], [28.3, 6], [10.2, 8.4]], R, 4);
      p.poly([[14, 12], [26, 10.4], [27.8, 18], [16, 19.6]], K.white, 4); p.poly([[16, 13.8], [23, 12.8], [23.3, 14], [16.3, 15]], K.slate, 3); p.poly([[16.6, 16.4], [21, 15.8], [21.3, 17], [17, 17.6]], K.slate, 4); p.poly([[24, 5.6], [26, 5.3], [32, 29.3], [30, 29.7]], K.slate, 1.4); p.poly([[17, 32], [19.4, 31.7], [20.6, 38], [19, 36.8], [17.8, 38.4]], K.red, 2.6);
    },
    phone: (p, R, K) => {
      p.poly([[11, 5], [26, 3], [32, 33], [17, 36]], R, 1); p.poly([[9, 4], [24, 2], [30, 31], [15, 34]], R, 3.4); p.poly([[10.4, 5], [23.4, 3.3], [28.7, 30], [15.8, 32.6]], K.slate, 0); const at = (u, v) => [11.4 + 11.2 * u + 5 * v, 6.2 - 1.5 * u + 24.4 * v], tile = (u, v, a, b, Q, l) => p.poly([at(u, v), at(u + a, v), at(u + a, v + b), at(u, v + b)], Q, l);
      tile(0, 0, 1, .56, K.purple, 3); tile(0, .3, 1, .26, K.pink, 3); tile(.32, .1, .4, .3, K.yellow, 3); tile(.24, .36, .6, .2, K.slate, 2); tile(0, .58, 1, .4, K.white, 4); tile(.08, .63, .2, .11, K.red, 3); tile(.4, .64, .5, .05, K.slate, 3.6); tile(.08, .82, .8, .05, K.slate, 4); tile(.08, .91, .55, .05, K.slate, 4);
      for (let i = 0; i < 9; i++) p.set(23 - i * .9 + 3, 5 + i, K.white, 4); p.set(17, 4, K.slate, 3);
    },
    flower: (p, R, K, hue) => {
      if (hue === 'green') R = K.white; // green flowers read as salad: white ones, with a green ribbon
      for (const [x, y] of [[9, 13], [31, 13], [14, 6], [27, 5]]) p.ball(x, y, 4, 2.6, K.green, { add: .2 }); p.poly([[8, 17], [32, 17], [24, 37], [16, 37]], K.tea, (x, y) => 3.4 - (x - 10) / 12 + ((x - y * .4) % 7 < 1 ? -1 : 0)); p.poly([[8, 17], [13, 15], [20, 28], [17, 37], [16, 37]], K.tea, 4); p.poly([[32, 17], [27, 15], [20, 28], [23, 37], [24, 37]], K.tea, 2);
for (const [x, y, r] of [[10.5, 13, 6.6], [29.5, 13, 6.6], [20, 8, 7], [20, 18, 6.4]]) { p.ball(x, y, r, r * .95, R, { add: -1.6 }); for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; p.ball(x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .56, r * .4, r * .4, R, { add: Math.sin(a) < 0 ? .3 : -.4 }); } p.ball(x, y, 2.1, 2.1, hue === 'yellow' ? K.coffee : K.yellow, { add: .8 }); }
      const Q = K[hue]; p.rect(15, 28, 10, 3, Q, 1.4); p.rect(15, 28, 10, 1, Q, 3.6); p.ball(16.5, 31, 2.6, 1.8, Q, { add: .8 }); p.ball(23.5, 31, 2.6, 1.8, Q); p.rect(19, 28, 3, 4, Q, 4);
    }
  };
  A.prop = (shape, hue) => { const P = MG.props; if (!PROP[shape]) return P.good(shape); const k = 'prop' + shape + hue; if (!kept.has(k)) kept.set(k, P.paint(40, 40, p => PROP[shape](p, P.ramps[hue], P.ramps, hue))); return kept.get(k); };

  // ── Small fixes to the package's own drawing (its files are never edited). Its shop glow was made for its old picture:
  //    the red neon in it hung in the air as a pink circle over the customer. Only the fridges flicker now.
  const P = MG.props; if (P && P.shopGlow) P.shopGlow = (g, sx, t) => { for (let i = 0; i < 4; i++) { const a = i === 2 && Math.sin(t * 23) > .7 && t % 5 < .6 ? 0 : .07 + .02 * Math.sin(t * 1.4 + i); g.fillStyle = `rgba(225,255,246,${a.toFixed(3)})`; g.fillRect(58 + i * 46 - sx, 42, 42, 104); } };
})(window);
