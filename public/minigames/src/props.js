// Props for the job games: food, shop goods, tables and counters. Everything is shaded from a top-left light on colour ramps
// (dark to light) and gets an outline tinted by the colour next to it. Nothing here is a picture file.
(function (root) {
  const MG = root.MiniGames, C = MG.core, P = MG.props = {}, INK = [38, 24, 48];
  const K = {
    china: ['#7d83ad', '#a9aecf', '#d0d5ea', '#eceffa', '#ffffff'], coffee: ['#3d1c14', '#5d2f1c', '#7d4526', '#a06236'], cream: ['#cf9b68', '#ecc795', '#fae3bf', '#fff6e2'], crust: ['#6e3418', '#9c5222', '#c97830', '#e89f49', '#f8c675', '#ffe6ae'],
    pink: ['#98285a', '#cc4179', '#f06c9d', '#ff9abf', '#ffc6db', '#ffeff5'], red: ['#6d102c', '#a31b38', '#d33344', '#f25d5a', '#ff9d92'], green: ['#245c2c', '#42893b', '#6fb54a', '#a1d765', '#d3f2a0'], yellow: ['#a85a10', '#d98a1c', '#f7b92c', '#ffd858', '#fff1a6'],
    steel: ['#444966', '#747a9d', '#a4aac9', '#d3d8eb', '#ffffff'], blue: ['#1b3777', '#2b5cb0', '#4686de', '#7bb3f5', '#c0deff'], teal: ['#0d4f4c', '#177266', '#289c85', '#5bcaa9', '#aaf0d5'], orange: ['#8f360e', '#c65616', '#ef7f2d', '#ffa95a', '#ffd8a5'],
    purple: ['#432a7a', '#6545aa', '#8d69d2', '#b898ee', '#e2d1ff'], wood: ['#43222c', '#673631', '#8c4e37', '#b36d42', '#d59257', '#f0bc7f'], slate: ['#1d1a33', '#2e2c4d', '#454569', '#63668c', '#9197ba'], tea: ['#8a5136', '#b0714c', '#cf9468', '#e6b68c', '#f6d7b6'], white: ['#9fa8cc', '#c8cfe6', '#e6eaf6', '#f8f9fe', '#ffffff']
  };
  P.ramps = K; const rgb = {}, hex = c => rgb[c] || (rgb[c] = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)));
  const lightOf = (x, y) => -.46 * x - .66 * y + .62 * Math.sqrt(Math.max(0, 1 - x * x - y * y));

  P.paint = (w, h, draw, edge = true) => {
    const buf = new Array(w * h).fill(null), at = (x, y) => x >= 0 && y >= 0 && x < w && y < h ? buf[y * w + x] : null;
    const set = (x, y, R, l) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; buf[y * w + x] = typeof R === 'string' ? R : R[C.clamp(Math.round(l), 0, R.length - 1)]; };
    const each = (x0, y0, x1, y1, f) => { for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(w - 1, x1); x++) f(x, y); };
    const p = {
      w, h, set, at, each, all: () => buf.slice(), put: a => a.forEach((c, i) => { buf[i] = c; }), clear: (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) buf[y * w + x] = null; },
      ball: (cx, cy, rx, ry, R, o = {}) => each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny <= 1 && (!o.if || o.if(x, y))) set(x, y, R, (lightOf(nx, ny) + .4) / 1.4 * (R.length - 1) + (o.add || 0)); }),
      disc: (cx, cy, rx, ry, R, l = 3) => each(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny <= 1) set(x, y, R, l - nx * .7); }),
      // a round thing standing up: half-width goes from h0 at the top to h1 at the bottom
      cup: (cx, y0, y1, h0, h1, R, o = {}) => each(0, y0, w, y1, (x, y) => { const k = (y - y0) / (y1 - y0 || 1), half = h1 + (h0 - h1) * Math.pow(1 - k, o.curve || 1), u = (x + .5 - cx) / half; if (Math.abs(u) > 1 || (o.if && !o.if(x, y, u, k))) return; set(x, y, o.ramp ? o.ramp(u, k, x, y) || R : R, (1 - Math.pow(Math.abs(u + .42) / 1.42, 1.25)) * (R.length - .6) + (u > .86 ? .9 : 0) + (o.add || 0)); }),
      // a bent round bar: f(s) gives the middle line, r(s) the thickness, s from 0 to 1
      tube: (f, r, R, o = {}) => { const pts = Array.from({ length: 41 }, (_, i) => [...f(i / 40), r(i / 40)]); each(0, 0, w, h, (x, y) => { let best = 9, v = null; for (const [a, b, q] of pts) { const dx = (x + .5 - a) / q, dy = (y + .5 - b) / q, d = dx * dx + dy * dy; if (d < best) { best = d; v = [dx, dy]; } } if (best <= 1) set(x, y, R, (lightOf(v[0], v[1]) + .4) / 1.4 * (R.length - 1) + (o.add || 0)); }); },
      poly: (pts, R, l = 2) => { const f = typeof l === 'function' ? l : () => l; each(Math.min(...pts.map(q => q[0])), Math.min(...pts.map(q => q[1])), Math.max(...pts.map(q => q[0])), Math.max(...pts.map(q => q[1])), (x, y) => { let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y + .5) !== (yj > y + .5) && x + .5 < (xj - xi) * (y + .5 - yi) / (yj - yi) + xi) on = !on; } if (on) set(x, y, R, f(x, y)); }); },
      rect: (x, y, a, b, R, l = 2) => each(x, y, x + a - 1, y + b - 1, (i, j) => set(i, j, R, l)),
      tone: (test, d) => { each(0, 0, w, h, (x, y) => { const c = at(x, y); if (!c || !test(x, y)) return; for (const k in K) { const i = K[k].indexOf(c); if (i >= 0) { set(x, y, K[k], i + d); return; } } }); }
    };
    draw(p); const c = C.canvas(w, h, 'px'), g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let q = at(x, y), v = q && hex(q), al = 255; if (!v && edge) { const n = at(x, y + 1) || at(x + 1, y) || at(x - 1, y) || at(x, y - 1); if (n) { const m = hex(n); v = INK.map((k, i) => k * .76 + m[i] * .24); } } if (!v) al = 0; const i = (y * w + x) * 4; if (v) { im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; } im.data[i + 3] = al; }
    g.putImageData(im, 0, 0); return c;
  };

  // ---------- 40x40 goods, standing on y 37 ----------
  const plate = p => { p.disc(20, 33.5, 18, 4.5, K.china, 2); p.disc(20, 32.5, 18, 4.2, K.china, 4); p.disc(20, 32.8, 12.5, 2.6, K.china, 2.4); };
  const quad = (a, b, c) => s => [(1 - s) ** 2 * a[0] + 2 * s * (1 - s) * b[0] + s * s * c[0], (1 - s) ** 2 * a[1] + 2 * s * (1 - s) * b[1] + s * s * c[1]];
  const GOODS = {
    latte: p => {
      plate(p); p.tube(quad([29, 16], [39, 16], [27, 27]), () => 1.8, K.china); p.cup(19, 14, 32, 12.5, 6, K.china, { curve: .62 }); p.disc(19, 14, 12.5, 4, K.china, 4); p.disc(19, 14.4, 10.8, 3, K.coffee, 2.2);
      p.ball(17, 14, 3.2, 1.5, K.cream, { add: 1 }); p.ball(21, 14, 3.2, 1.5, K.cream, { add: 1 }); p.rect(17, 15, 5, 1, K.cream, 3); p.rect(19, 16, 1, 1, K.cream, 2);
      p.tube(s => [30 + s * 7, 34 - s * 2.5], s => s < .25 ? 1.8 : .9, K.steel);
    },
    cake: p => {
      plate(p); const top = [[4, 18], [27, 8], [36, 17]];
      p.poly([[4, 18], [36, 17], [36, 31], [4, 32]], K.cream, (x, y) => { const k = (y - 17.5) / 14; return k < .34 ? 2.2 : k < .44 ? 3 : 2; }); p.each(4, 17, 35, 32, (x, y) => { if (!p.at(x, y) || y < 18) return; const k = y - 17 - (36 - x) * .03; if (k > 5 && k < 7.5) p.set(x, y, K.red, k < 6.4 ? 3 : 2); else if (k >= 7.5 && k < 9) p.set(x, y, K.cream, 3); else if (k >= 9 && k < 15 || k < 5) p.set(x, y, K.crust, (x * 7 + y * 5) % 11 === 0 ? 3 : 4.4 - (x > 30 ? 1 : 0)); });
      p.poly(top, K.pink, (x, y) => 4 - (x - 4) / 22); for (const [x, d] of [[6, 2], [10, 4], [15, 3], [20, 5], [25, 3], [30, 4], [34, 2]]) p.cup(x, 17, 18 + d, 2.8, 1.6, K.pink, { add: -.6 }); p.poly([[4, 17], [36, 16], [36, 18], [4, 19]], K.pink, 4);
      p.ball(27, 12, 5.5, 3, K.white, { add: .4 }); p.ball(25, 10, 3, 2, K.white); p.ball(27, 6.5, 4.6, 5, K.red, { add: .4 }); for (const [x, y] of [[25, 5], [28, 5], [26, 8], [29, 8], [24, 7]]) p.set(x, y, K.yellow, 4); p.poly([[23, 3], [27, 0.5], [32, 3], [27, 4]], K.green, 2.5); p.set(26, 2, K.green, 4);
      p.set(12, 16, K.white, 4); p.set(16, 13, K.yellow, 3); p.set(20, 15, K.blue, 3); p.set(14, 15, K.red, 3);
    },
    croissant: p => {
      plate(p); p.disc(20, 34.2, 16, 2.8, K.china, 1.2); const N = 9, seg = i => { const a = Math.PI * (1.08 - 1.16 * i / (N - 1)); return [20 + 14.5 * Math.cos(a), 29.5 - 5 * Math.sin(a), 3 + 5.2 * Math.sin(Math.PI * (i + .6) / (N + .2))]; };
      for (let k = 0; k < N; k++) { const i = k % 2 ? N - 1 - (k >> 1) : k >> 1, [x, y, r] = seg(i); p.ball(x, y, r, r * 1.06, K.crust); p.tube(quad([x - r * .55, y - r * .55], [x, y - r * .95], [x + r * .2, y - r * .7]), () => .7, K.crust, { add: 2.4 }); }
      for (const [x, y] of [[13, 23], [20, 20], [27, 24], [17, 22], [23, 19]]) p.set(x, y, K.cream, 3); p.set(7, 33, K.crust, 2); p.set(31, 34, K.crust, 2); p.set(33, 32, K.crust, 3);
    },
    donut: p => {
      plate(p); p.disc(20, 34.4, 16.5, 2.8, K.china, 1.2); p.ball(20, 26, 16, 9.6, K.crust, { add: -.6 }); const cx = 20, cy = 22, rx = 16, ry = 11.5;
      p.each(0, 0, 39, 39, (x, y) => { const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, r = Math.hypot(nx, ny); if (r > 1) return; if (r < .25) { p.set(x, y, K.crust, ny > .02 ? 1.6 : 0); return; } const t = (r - .62) / .38, a = Math.atan2(ny, nx), up = Math.sqrt(Math.max(0, 1 - t * t)), l = (-.46 * nx / r * t - .66 * ny / r * t + .62 * up + .4) / 1.4, ice = r < .9 + .07 * Math.sin(a * 6 + 1) && r > .3; p.set(x, y, ice ? K.pink : K.crust, l * 5.2 - (ice ? 0 : .3)); });
      [[9, 17, 0], [13, 12, 1], [19, 10, 2], [26, 12, 3], [31, 17, 0], [30, 23, 1], [24, 27, 2], [16, 27, 3], [10, 23, 1], [16, 13, 3], [28, 15, 2], [12, 20, 2], [21, 13, 0], [27, 25, 3]].forEach(([x, y, c], i) => { const R = [K.yellow, K.blue, K.white, K.teal][c]; p.set(x, y + 2, R, 3.4); p.set(x + (i % 2 ? 1 : 0), y + 2 + (i % 2 ? 0 : 1), R, 2.4); }); p.rect(11, 16, 3, 1, K.pink, 5); p.rect(10, 17, 2, 1, K.pink, 5);
    },
    boba: p => {
      p.tube(s => [27 - s * 6, 0 + s * 16], () => 2, K.pink); p.cup(20, 13, 37, 12, 8.5, K.tea, { ramp: (u, k) => k < .2 ? K.cream : null }); p.each(0, 0, 39, 39, (x, y) => { if (y === 18 && p.at(x, y)) p.set(x, y, K.cream, x % 3 ? 2 : 1); });
      for (const [x, y] of [[13, 34], [17, 35], [21, 34], [25, 35], [15, 31], [19, 31.5], [24, 31], [27, 31.5], [12.5, 29], [21.5, 28.5], [17, 27.5]]) { p.ball(x, y, 2.1, 2.1, K.coffee, { add: -.8 }); p.set(x - 1, y - 1, K.cream, 1); } p.poly([[15, 20], [19, 20], [19, 24], [15, 24]], K.cream, 3); p.poly([[22, 21], [26, 20], [27, 23], [23, 24]], K.cream, 2.4);
      p.ball(20, 12, 13, 7, K.white, { if: (x, y) => y < 12 && !(x > 20 && x < 26 && y < 7) }); p.rect(7, 11, 26, 3, K.white, 3); p.rect(7, 13, 26, 1, K.white, 1); p.rect(9, 11, 8, 1, K.white, 4); p.tube(s => [27 - s * 4, 0 + s * 8], () => 2, K.pink); for (let y = 16; y < 35; y++) p.set(11 + (y > 26 ? 1 : 0), y, K.cream, 3); p.tube(s => [12 + s * 5, 8 - s * 2], () => .8, K.white, { add: 3 });
    },
    toast: p => {
      plate(p); p.poly([[5, 16], [33, 12], [36, 30], [8, 34]], K.crust, 1.4); p.ball(11, 14.5, 7, 6, K.crust, { add: -.8 }); p.ball(27, 12, 7, 6, K.crust, { add: -.8 }); p.poly([[5, 14], [33, 10], [36, 28], [8, 32]], K.crust, (x, y) => 3 - (x - 5) / 30); p.ball(11, 12.5, 6.5, 5.5, K.crust); p.ball(27, 10.5, 6.5, 5.5, K.crust);
      p.poly([[8, 13], [31, 9.5], [33.5, 26], [10.5, 29.5]], K.green, (x, y) => 3.2 - (x + y - 20) / 26 + ((x * 5 + y * 3) % 7 === 0 ? -1 : 0)); p.ball(12, 13, 4.5, 3.5, K.green, { add: .5 }); p.ball(27, 11, 4.5, 3.5, K.green, { add: .5 });
      p.ball(21, 20, 9, 6.6, K.white, { add: .6 }); p.ball(15.5, 22, 4, 3.4, K.white); p.ball(27, 17, 3.6, 3, K.white, { add: .5 }); p.ball(21, 19, 4.6, 4, K.yellow, { add: .5 }); p.set(19, 17, K.white, 4); p.set(20, 17, K.white, 4); for (const [x, y] of [[12, 18], [29, 22], [17, 26], [25, 24], [15, 15]]) p.set(x, y, K.slate, 1); for (const [x, y] of [[29, 14], [13, 25], [24, 11]]) { p.set(x, y, K.red, 3); p.set(x + 1, y, K.red, 2); }
    },

    milk: p => {
      p.poly([[7, 13], [25, 13], [25, 37], [7, 37]], K.white, 3.4); p.poly([[25, 13], [33, 10], [33, 33], [25, 37]], K.white, 1.2); p.poly([[7, 13], [11, 5], [27, 5], [25, 13]], K.blue, 3); p.poly([[25, 13], [27, 5], [33, 10]], K.blue, 1); p.rect(11, 2, 17, 4, K.blue, 2); p.rect(11, 2, 17, 1, K.blue, 4); p.rect(8, 14, 1, 22, K.white, 4);
      p.poly([[7, 28], [25, 28], [25, 37], [7, 37]], K.blue, 2.4); p.poly([[25, 28], [33, 25], [33, 33], [25, 37]], K.blue, 1); for (let x = 7; x < 25; x++) p.rect(x, 27 + Math.round(Math.sin(x * .7)), 1, 2, K.blue, 3); p.ball(16, 21, 5.5, 4.6, K.white, { add: 1 }); p.ball(12, 18, 2.6, 2.2, K.slate); p.ball(20.5, 22, 2, 2.2, K.slate); p.ball(16, 23, 3, 2, K.pink, { add: 1 }); p.set(14, 20, K.slate, 0); p.set(18, 20, K.slate, 0); p.set(15, 23, K.pink, 0); p.set(17, 23, K.pink, 0); p.ball(21, 8.5, 2.6, 2.2, K.red);
    },
    bread: p => {
      p.poly([[13, 15], [35, 11], [38, 30], [17, 36]], K.crust, (x, y) => 2.6 - (x - 14) / 20 - (y - 12) / 26); for (const [x, y, r] of [[18, 14, 6], [24, 12.5, 6.2], [30, 11.5, 6], [34, 13, 4.5]]) p.ball(x, y, r, 5.4, K.crust, { add: .2 }); for (const x of [22, 27, 32]) p.tube(quad([x - 2, 8], [x + 1, 11], [x + 1, 16]), () => .8, K.crust, { add: -1 });
      p.poly([[3, 18], [19, 17], [20, 36], [5, 37]], K.crust, 2); p.ball(7.5, 16, 5.6, 5.4, K.crust); p.ball(15, 15.5, 5.8, 5.4, K.crust); p.poly([[5, 17], [17, 16.5], [18, 34], [7, 35]], K.cream, (x, y) => 3 - (x + y - 24) / 28); p.ball(8, 16.5, 3.8, 3.6, K.cream, { add: .8 }); p.ball(14.5, 16, 4, 3.6, K.cream, { add: .8 }); for (const [x, y] of [[9, 21], [14, 24], [10, 28], [15, 30], [12, 19], [8, 32]]) { p.set(x, y, K.cream, 1); p.set(x + 1, y, K.cream, 1); } p.rect(26, 21, 8, 7, K.red, 2.6); p.rect(26, 21, 8, 1, K.red, 4); p.rect(28, 23, 4, 1, K.white, 4); p.rect(28, 25, 3, 1, K.white, 4);
    },
    banana: p => {
      const one = (a, b, c, k) => { p.tube(quad(a, b, c), s => 1.5 + 3.5 * Math.pow(Math.sin(Math.PI * (.1 + s * .84)), .7), K.yellow, { add: k }); p.tube(quad([a[0] + 1, a[1] + 2], [b[0] + 1.5, b[1] + 1.5], [c[0] + .5, c[1] + 1.5]), () => .55, K.yellow, { add: -1 }); p.ball(c[0], c[1], 1.5, 1.5, K.coffee); };
      one([25, 6], [38, 22], [32, 36], -.5); one([23, 6], [27, 26], [17, 36], 0); one([21, 6], [15, 22], [4, 27], .3); p.ball(23, 5, 3.4, 3.8, K.coffee, { add: 1 }); p.rect(21, 1, 4, 4, K.coffee, 2); p.rect(21, 1, 2, 4, K.coffee, 3); p.ball(22, 21, 2.8, 2.2, K.blue, { add: .6 }); p.set(21, 20, K.white, 4); p.set(22, 20, K.white, 4);
    },
    ramen: p => {
      p.tube(s => [31 + s * 5, 18 - s * 17], () => 1.1, K.wood, { add: 1 }); p.tube(s => [27 + s * 5, 18 - s * 17], () => 1.1, K.wood, { add: 1.5 }); p.cup(20, 15, 37, 14, 9.5, K.red); p.disc(20, 15, 14.5, 4.5, K.white, 3.4); p.disc(20, 15.4, 12.6, 3.3, K.orange, 2); for (let i = 0; i < 5; i++) p.tube(quad([10 + i * 4, 16], [13 + i * 4, 11], [16 + i * 3.4, 16]), () => 1, K.yellow, { add: .6 });
      p.ball(14, 14, 3.4, 2.6, K.white, { add: 1 }); p.ball(14, 14, 1.7, 1.5, K.yellow); p.ball(26, 15, 2.8, 1.8, K.pink, { add: 1 }); p.set(20, 14, K.green, 2); p.set(22, 15, K.green, 3); p.set(19, 16, K.green, 2); p.cup(20, 22, 31, 12.4, 10.8, K.white, { if: (x, y, u) => Math.abs(u) < .72 }); p.ball(20, 26.5, 4, 3.6, K.red, { add: .4 }); p.tube(quad([18, 27], [20, 23.5], [22, 27]), () => .8, K.white, { add: 2 }); for (let x = 9; x < 32; x++) if (x % 4 < 2 && p.at(x, 35)) p.set(x, 34, K.yellow, 3);
    },
    soda: p => {
      p.cup(20, 6, 37, 10.5, 10.5, K.teal, { if: (x, y) => y > 8 && y < 35 }); p.cup(20, 5, 9, 8.4, 10.5, K.steel); p.cup(20, 34, 38, 10.5, 8.5, K.steel); p.disc(20, 5, 8.6, 2.6, K.steel, 3.6); p.disc(20, 5.3, 6.6, 1.7, K.steel, 1.6); p.ball(21, 4.6, 2.6, 1.2, K.steel, { add: 1 });
      p.ball(20, 21, 7.6, 7.6, K.orange, { add: .4 }); p.ball(20, 21, 5.6, 5.6, K.yellow, { add: .5 }); for (let a = 0; a < 6; a++) p.tube(s => [20 + Math.cos(a * Math.PI / 3) * 5 * s, 21 + Math.sin(a * Math.PI / 3) * 5 * s], () => .55, K.white, { add: 2 }); for (const [x, y] of [[12, 12], [26, 13], [28, 30], [13, 31], [25, 32], [16, 11]]) { p.ball(x, y, 1.5, 1.5, K.teal, { add: 2 }); } for (let y = 10; y < 34; y++) p.set(13, y, K.white, y % 9 === 0 ? 2 : 4); p.ball(29, 18, 1.2, 1.8, K.blue, { add: 2 }); p.ball(10, 25, 1.1, 1.7, K.blue, { add: 2 });
    },
    chips: p => {
      p.each(0, 0, 39, 39, (x, y) => { const half = 13 - Math.pow(Math.abs(y - 20) / 17, 4) * -1.2 - Math.pow(1 - Math.abs(y - 20) / 18, 3) * .8, u = (x + .5 - 20) / half; if (y < 3 || y > 37 || Math.abs(u) > 1) return; const fold = Math.sin(x * .9 + (y < 20 ? 0 : 2)) * Math.max(0, Math.abs(y - 20) - 10) * .11; p.set(x, y, K.orange, 3 - Math.abs(u + .35) * 1.9 + fold); });
      for (let x = 7; x < 34; x++) { p.set(x, 3, K.orange, x % 2 ? 4 : 1); p.set(x, 5, K.orange, 1); p.set(x, 37, K.orange, x % 2 ? 3 : 1); p.set(x, 35, K.orange, 0); } p.ball(20, 14, 9.5, 5, K.red, { add: .3 }); p.rect(14, 12, 12, 1, K.white, 4); p.rect(14, 14, 9, 1, K.white, 4); p.rect(14, 16, 11, 1, K.white, 3); p.ball(16, 26, 6.4, 4.4, K.yellow); p.ball(24, 28, 6.4, 4.2, K.yellow, { add: .3 }); p.ball(21, 23.5, 5.4, 3.6, K.yellow, { add: .5 }); for (const [x, y] of [[14, 25], [18, 27], [23, 28], [26, 27], [21, 23], [19, 24]]) p.set(x, y, K.orange, 1); p.tube(quad([9, 8], [7.6, 20], [9, 32]), () => .8, K.orange, { add: 2 });
    },
    soap: p => {
      p.rect(16, 1, 13, 4, K.white, 3); p.rect(16, 1, 13, 1, K.white, 4); p.rect(27, 4, 3, 4, K.white, 1.6); p.rect(18, 5, 4, 6, K.steel, 3); p.rect(21, 5, 1, 6, K.steel, 1); p.cup(20, 10, 15, 5, 6, K.white); p.cup(20, 15, 37, 11.5, 11.5, K.purple, { curve: 1, if: (x, y, u, k) => !(k < .12 && Math.abs(u) > .8) }); p.poly([[12, 21], [28, 21], [28, 33], [12, 33]], K.white, (x) => 3.6 - (x - 12) / 12); p.ball(17, 26, 3.4, 3.4, K.blue, { add: 1 }); p.ball(23, 28, 2.4, 2.4, K.blue, { add: 1.4 }); p.ball(22.5, 23.6, 1.5, 1.5, K.pink, { add: 1 }); p.set(16, 24, K.white, 4); p.set(22, 27, K.white, 4); for (let y = 18; y < 35; y++) p.set(11, y, K.purple, 4);
      for (const [x, y, r] of [[34, 12, 3.4], [6, 8, 2.8], [36, 20, 1.8], [4, 15, 1.6]]) { p.ball(x, y, r, r, K.blue, { add: 2 }); p.set(x - 1, y - 1, K.white, 4); }
    },
    car: p => {
      p.disc(20, 35.5, 18, 2, K.slate, 1); p.poly([[9, 19], [13, 9], [27, 9], [32, 19]], K.red, (x, y) => 3.6 - (y - 9) / 8 - (x > 26 ? 1 : 0)); p.rect(13, 9, 14, 1, K.red, 4); p.poly([[12, 18], [14.5, 11], [19, 11], [19, 18]], K.blue, (x, y) => 3.6 - (x - 12) / 5); p.poly([[21, 18], [21, 11], [25.5, 11], [29, 18]], K.blue, (x, y) => 3 - (x - 21) / 5); p.set(14, 13, K.white, 4); p.set(15, 12, K.white, 4); p.set(22, 13, K.white, 4);
      p.poly([[2, 21], [5, 18], [35, 18], [38, 22], [38, 30], [2, 30]], K.red, (x, y) => 3.4 - (y - 18) / 5 - (x > 33 ? .8 : 0)); p.rect(5, 18, 30, 1, K.red, 4); p.rect(3, 24, 34, 1, K.red, 1); p.rect(20, 19, 1, 10, K.red, 1); p.rect(15, 21, 3, 1, K.red, 0); p.rect(23, 21, 3, 1, K.red, 0); p.rect(2, 28, 36, 3, K.steel, 2); p.rect(2, 28, 36, 1, K.steel, 4); p.ball(36.5, 23, 1.8, 2, K.yellow, { add: 1 }); p.ball(3.5, 23, 1.5, 1.8, K.orange);
      p.rect(10, 20, 20, 2, K.white, 3.4); p.rect(10, 22, 20, 1, K.yellow, 3);
      for (const x of [11, 29]) { p.ball(x, 30.5, 6, 6, K.slate, { add: -.6 }); p.ball(x, 30.5, 3, 3, K.steel, { add: .6 }); p.set(x, 30, K.slate, 1); }
    }
  };
  const made = {}; P.good = id => made[id] || (made[id] = P.paint(40, 40, p => GOODS[id](p)));
  P.copy = (id, size = 40) => { const c = C.canvas(size, size, 'px'); c.getContext('2d').drawImage(P.good(id), (size - 40) / 2, (size - 40) / 2); return c; };
  const keep = (key, make) => made[key] || (made[key] = make());
  P.clone = c => { const k = C.canvas(c.width, c.height, 'px'); k.getContext('2d').drawImage(c, 0, 0); return k; };

  // ---------- factory rejects: the same product with one thing wrong ----------
  const SWAP = { car: ['red', 'blue'], soda: ['teal', 'purple'], chips: ['orange', 'green'], soap: ['purple', 'orange'], milk: ['blue', 'red'], ramen: ['red', 'teal'] };
  const bite = r => p => { let x = 39, y = 0; while (x > 20 && !p.at(Math.round(x), Math.round(y))) { x -= 1; y += 1; } p.each(x - r, y - r, x + r, y + r, (i, j) => { if ((i - x) ** 2 + (j - y) ** 2 <= r * r) p.clear(i, j); }); };
  const turn = fy => p => { const a = p.all(), out = a.map(() => null); let top = 40, low = 0; a.forEach((c, i) => { if (c) { top = Math.min(top, i / 40 | 0); low = Math.max(low, i / 40 | 0); } }); a.forEach((c, i) => { if (!c) return; const x = i % 40, y = i / 40 | 0; out[(fy ? top + low - y + (37 - low) : y) * 40 + x] = c; }); p.put(out); };
  const FAULT = {
    recolor: (p, id) => { const [from, to] = SWAP[id]; p.each(0, 0, 39, 39, (x, y) => { const i = K[from].indexOf(p.at(x, y)); if (i >= 0) p.set(x, y, K[to], i); }); },
    bite: bite(8), nick: bite(4.5), dark: p => p.tone(() => true, -2), pale: p => p.tone(() => true, 2), upside: turn(true),
    small: p => { const a = p.all(), out = a.map(() => null); a.forEach((c, i) => { if (c) out[Math.round(37 - (37 - (i / 40 | 0)) * .76) * 40 + Math.round(20 + (i % 40 - 20) * .76)] = c; }); p.put(out); },
    crack: p => { const pts = [[17, 6], [21, 12], [16, 17], [22, 23], [18, 28], [21, 33]]; for (let s = 0; s < pts.length - 1; s++) for (let k = 0; k <= 8; k++) { const x = Math.round(pts[s][0] + (pts[s + 1][0] - pts[s][0]) * k / 8), y = Math.round(pts[s][1] + (pts[s + 1][1] - pts[s][1]) * k / 8); if (p.at(x, y)) { p.set(x, y, K.slate, 0); if (p.at(x + 1, y)) p.set(x + 1, y, K.white, 3); } } }
  };
  P.fault = (id, kind) => keep('bad' + id + kind, () => P.paint(40, 40, p => { GOODS[id](p); FAULT[kind](p, id); }));

  // ---------- clothes on hangers, and a stool to show a product on ----------
  P.garment = (R, len = 54, style = 0) => keep('wear' + R + len + style, () => P.paint(40, len + 16, p => {
    const top = 12, low = top + len; p.tube(quad([20, 11], [25, 4], [19, 1]), () => .9, K.steel, { add: 1 }); p.tube(s => [5 + s * 30, 13 - Math.sin(s * Math.PI) * 3.5], () => 1.1, K.wood, { add: 1 });
    p.each(0, top, 39, low, (x, y) => { const d = y - top, k = d / len, sleeve = d < 11 ? 5 - d * .3 : 0, half = 12 + k * 5 + sleeve, dx = x + .5 - 20, u = dx / half; if (Math.abs(u) > 1 || (d < 4 && Math.abs(dx) < 5 - d)) return; p.set(x, y, K[R], 3.3 - Math.abs(u + .3) * 1.9 + Math.sin(x * 1.3 + 1) * .5 * k - (y > low - 2 ? 1 : 0) - (sleeve && Math.abs(dx) > 12 ? .7 : 0) + (d < 2 ? .6 : 0)); });
    const on = (x, y, ramp, l) => { if (p.at(x, y)) p.set(x, y, ramp, l); };
    if (style === 1) for (let x = 0; x < 40; x++) { on(x, low - 7, K.white, 4); on(x, low - 6, K.white, 3); } else if (style === 2) for (let y = top + 7; y < low - 3; y += 7) { on(20, y, K.white, 4); on(21, y, K.white, 3); on(20, y + 1, K.white, 2); }
    else if (style === 3 && len > 34) { const y = top + Math.round(len * .42); for (let x = 0; x < 40; x++) { on(x, y, K.slate, 2); on(x, y + 1, K.slate, 1); } on(19, y, K.yellow, 3); on(20, y, K.yellow, 4); on(19, y + 1, K.yellow, 2); on(20, y + 1, K.yellow, 3); }
    else if (style === 0 && len > 30) for (let x = 24; x < 30; x++) { on(x, top + 14, K[R], 1); on(x, top + 19, K[R], 1); }
  }));
  P.stool = () => keep('stool', () => P.paint(34, 40, p => { for (const [x, d] of [[7, -3], [27, 3], [17, 0]]) p.tube(s => [x + d * s, 6 + s * 32], () => 1.6, K.wood, { add: d ? 0 : -1 }); p.tube(s => [7 + s * 20, 24], () => 1, K.wood, { add: -1 }); p.disc(17, 6.5, 16, 4.5, K.wood, 2); p.disc(17, 5, 16, 4.2, K.wood, 4.4); p.disc(17, 5, 11, 2.4, K.wood, 3.6); }));

  // ---------- dance-move tokens ----------
  const TOKEN = {
    bop: ['pink', '....111..|....1.11.|....1..1.|....1....|....1....|.1111....|11111....|11111....|.111.....'],
    wave: ['teal', '.1.1.1...|.1.1.1.1.|.1.1.1.1.|.1.1.1.1.|.1111111.|11111111.|.1111111.|..11111..|..1111...'],
    heart: ['yellow', '.11...11.|1111.1111|111111111|111111111|.1111111.|..11111..|...111...|....1....|.........'],
    peace: ['purple', '1.....1..|1.....1..|.1...1...|.1...1...|..1.1....|..111....|.11111...|.11111...|..111....']
  };
  P.token = id => keep('token' + id, () => P.paint(30, 30, p => { const [R, rows] = TOKEN[id], put = (dx, dy, ramp, l) => rows.split('|').forEach((row, y) => [...row].forEach((c, x) => { if (c === '1') p.set(11 + x + dx, 10 + y + dy, ramp, l); })); p.ball(15, 15, 14, 14, K[R]); p.ball(15, 15, 11.5, 11.5, K[R], { add: -.7 }); put(1, 1, K[R], 0); put(0, 0, K.white, 4); }));

  // ---------- café ----------
  P.HOT = { latte: 1, croissant: 1, toast: 1, ramen: 1 };
  P.steam = (g, x, y, t) => { for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; g.fillStyle = `rgba(255,255,255,${(.5 * Math.sin(k * Math.PI)).toFixed(2)})`; const sx = Math.round(x + (i - 1) * 5 + Math.sin(k * 6 + i * 2) * 2), sy = Math.round(y - k * 15); g.fillRect(sx, sy, 2, 4); g.fillRect(sx + (Math.sin(k * 6 + i) > 0 ? 1 : -1), sy - 3, 2, 3); } };
  P.chair = () => keep('chair', () => P.paint(66, 60, p => { p.tube(s => [33 - 27 * Math.cos(s * Math.PI), 34 - 30 * Math.pow(Math.sin(s * Math.PI), .55) + (s < .06 || s > .94 ? 20 : 0)], () => 2.6, K.wood, { add: .4 }); p.rect(4, 32, 5, 28, K.wood, 3); p.rect(8, 32, 1, 28, K.wood, 1); p.rect(57, 32, 5, 28, K.wood, 2); p.rect(61, 32, 1, 28, K.wood, 0); p.tube(s => [33 - 18 * Math.cos(s * Math.PI), 36 - 20 * Math.pow(Math.sin(s * Math.PI), .6)], () => 1.6, K.wood); p.rect(8, 44, 50, 4, K.wood, 3); p.rect(8, 47, 50, 1, K.wood, 1); }));
  // a round table with a checked cloth; colour differs from table to table
  P.table = (w, tint = 'red') => keep('table' + w + tint, () => P.paint(w + 6, 64, p => {
    const cx = (w + 6) / 2, rx = w / 2, ry = 7, R = K[tint], check = (a, b) => (Math.floor(a / 5) & 1) + (Math.floor(b / 5) & 1), col = (x, y, n, l) => n === 0 ? p.set(x, y, K.white, 3.4 + l) : n === 1 ? p.set(x, y, R, 3.9 + l) : p.set(x, y, R, 2.7 + l);
    p.each(0, 8, w + 6, 63, (x, y) => { const u = (x + .5 - cx) / (rx + 1.5 * (y - 8) / 56); if (Math.abs(u) > 1) return; const lip = 8 + ry * Math.sqrt(1 - u * u); if (y < lip - 1) return; const fold = Math.sin(u * 13) * .75 + Math.sin(u * 5 + 1) * .3, hang = Math.min(1, (y - lip) / 14); col(x, y, check(Math.asin(u) * rx * .75 + fold * hang * 2 + 100, y - lip), -Math.abs(u + .2) * .9 + fold * hang - (y - lip < 2 ? .9 : 0) - .2); });
    p.each(0, 0, w + 6, 16, (x, y) => { const u = (x + .5 - cx) / rx, v = (y + .5 - 8) / ry; if (u * u + v * v <= 1) col(x, y, check(x - cx + 100, (y - 8) * 2.4 + 100), .3 - u * .3); });
  }));
  P.vase = () => keep('vase', () => P.paint(18, 34, p => { p.tube(quad([9, 22], [8, 14], [5, 9]), () => .9, K.green); p.tube(quad([9, 22], [10, 14], [13, 11]), () => .9, K.green, { add: -.6 }); p.ball(12, 17, 2.6, 1.6, K.green); for (const [x, y, R] of [[5, 6, K.pink], [13, 9, K.yellow]]) { for (let a = 0; a < 5; a++) p.ball(x + 2.6 * Math.cos(a * 1.257 - 1.5), y + 2.6 * Math.sin(a * 1.257 - 1.5), 1.9, 1.9, R, { add: .4 }); p.ball(x, y, 1.4, 1.4, K.orange, { add: 1 }); } p.cup(9, 20, 33, 3.2, 5, K.blue, { curve: 1.6 }); p.rect(6, 20, 7, 1, K.blue, 4); }));
  P.shaker = () => keep('shaker', () => P.paint(20, 18, p => { p.cup(5, 6, 17, 3.2, 4, K.white); p.cup(5, 2, 6, 2.4, 3.2, K.steel); p.cup(14, 6, 17, 3.2, 4, K.slate, { add: 1 }); p.cup(14, 2, 6, 2.4, 3.2, K.steel); }));
  P.tray = () => keep('tray', () => P.paint(82, 13, p => { p.disc(41, 7.5, 39, 4.6, K.steel, 1.3); p.disc(41, 6, 39, 4.6, K.steel, 3.4); p.disc(41, 6.2, 35, 3.2, K.steel, 2.3); p.tube(s => [14 + s * 22, 5], () => .7, K.steel, { add: 2 }); }));
  // an order slip on a clip: what they want, and how long they will wait
  P.slip = (g, cx, y, w, left, hurry) => {
    const x = Math.round(cx - w / 2), h = 50, box = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }; box('rgba(38,24,48,.35)', x + 2, y + 3, w, h); box('#3a2440', x - 1, y, w + 2, h); box('#fffaf0', x, y + 1, w, h - 2); box('#f0e3cf', x, y + h - 10, w, 9); box('#e3d2b8', x + w - 2, y + 1, 2, h - 2); for (let i = 0; i < w; i += 4) box('#3a2440', x + i, y + h - 1, 2, 1);
    box('#3a2440', cx - 9, y - 4, 18, 7); box('#a4aac9', cx - 8, y - 3, 16, 5); box('#ffffff', cx - 8, y - 3, 16, 1); box('#747a9d', cx - 8, y + 1, 16, 1); const bw = w - 8; box('#3a2440', x + 3, y + h - 8, bw + 2, 5); box('#d9c8b0', x + 4, y + h - 7, bw, 3); box(hurry ? '#e03a2a' : left < .6 ? '#f0a020' : '#2fae74', x + 4, y + h - 7, Math.max(1, Math.round(bw * left)), 3); box(hurry ? '#ff8a78' : left < .6 ? '#ffd070' : '#7fe0ae', x + 4, y + h - 7, Math.max(1, Math.round(bw * left)), 1);
  };
  P.sun = (g, x, t) => { for (const [a, w] of [[.1, 58], [.08, 34]]) { g.fillStyle = `rgba(255,236,170,${a})`; g.beginPath(); g.moveTo(x, 30); g.lineTo(x + w, 30); g.lineTo(x + w + 120, 216); g.lineTo(x + 60, 216); g.fill(); } g.fillStyle = 'rgba(255,248,214,.75)'; for (let i = 0; i < 12; i++) { const k = (t * .03 + i * .137) % 1; g.fillRect(Math.round(x + 20 + i * 9 + k * 60 + Math.sin(t * .6 + i) * 4), Math.round(50 + (i * 47 % 90) + k * 40), 1, 1); } };
  P.lamps = (g, xs) => { for (const x of xs) for (const [r, a] of [[30, .07], [18, .1]]) { g.fillStyle = `rgba(255,214,120,${a})`; g.beginPath(); g.ellipse(x, 14, r, r * .8, 0, 0, 7); g.fill(); } };

  // ---------- corner shop ----------
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return v - Math.floor(v); };
  P.counter = W => keep('counter' + W, () => { const c = C.canvas(W, 78, 'px'), g = c.getContext('2d'), box = (col, ...r) => { g.fillStyle = col; g.fillRect(...r); }, pick = (a, k) => a[Math.floor(k * a.length)];
    // worktop, seen a little from above
    K.wood.slice().reverse().slice(0, 3).forEach((col, i) => box(col, 0, 2 + i * 7, W, 8)); for (let i = 0; i < 46; i++) { const y = 3 + Math.floor(hash(i, 1) * 17), x = Math.floor(hash(i, 2) * W); box(hash(i, 3) > .5 ? 'rgba(103,54,49,.22)' : 'rgba(255,236,200,.3)', x, y, 14 + Math.floor(hash(i, 4) * 46), 1); } box('#2a1a34', 0, 0, W, 1); box('#ffe2b4', 0, 1, W, 1); box('#d3d8eb', 0, 21, W, 4); box('#ffffff', 0, 21, W, 1); box('#747a9d', 0, 24, W, 1); box('#2a1a34', 0, 25, W, 1);
    // lit display case under the glass: two shelves of sweets with price strips
    box('#3a2348', 0, 26, W, 52); box('#54335e', 0, 26, W, 3); for (const [y, h] of [[28, 19], [52, 20]]) { const G = [['#ffe7b8', '#f5c987'], ['#ffd9b0', '#e9ab7c']][y > 40 ? 1 : 0]; box(G[1], 0, y, W, h); box(G[0], 0, y, W, 7); for (let x = 3, n = 0; x < W - 6; n++) { const k = hash(n, y), R = pick([K.red, K.blue, K.purple, K.teal, K.orange, K.pink, K.yellow, K.green], hash(n, y + 9)), kind = k < .42 ? 0 : k < .62 ? 1 : k < .82 ? 2 : 3;
        if (kind === 0) { const w = 9, bh = 12 + Math.floor(hash(n, 5) * 4); for (let q = 0; q < 3 && x < W - 10; q++, x += w + 1) { const t = y + h - bh; box('#2a1a34', x, t - 1, w, bh + 1); box(R[2], x + 1, t, w - 2, bh); box(R[4], x + 1, t, 1, bh); box(R[1], x + w - 2, t, 1, bh); box(R[3], x + 1, t, w - 2, 2); box('#fff6e2', x + 2, t + 4, w - 4, 4); box(R[1], x + 3, t + 5, w - 6, 1); } x += 3; }
        else if (kind === 1) { const t = y + h - 15; box('#2a1a34', x, t, 17, 15); box('#e8f4ff', x + 1, t + 1, 15, 13); for (let i = 0; i < 12; i++) { const Q = pick([K.red, K.yellow, K.green, K.pink, K.blue], hash(i, n)); box(Q[2], x + 2 + (i % 4) * 3 + (Math.floor(i / 4) % 2), t + 4 + Math.floor(i / 4) * 3, 3, 3); box(Q[4], x + 2 + (i % 4) * 3 + (Math.floor(i / 4) % 2), t + 4 + Math.floor(i / 4) * 3, 1, 1); } box(R[2], x - 1, t - 2, 19, 4); box(R[4], x - 1, t - 2, 19, 1); box('#ffffff', x + 2, t + 3, 1, 10); x += 21; }
        else if (kind === 2) { for (let q = 0; q < 2; q++, x += 15) { const t = y + h - 12; for (let i = 0; i < 12; i++) box('#2a1a34', x + 6 - Math.round(i / 2) - 1, t + i, Math.round(i / 2) * 2 + 4, 1); for (let i = 0; i < 11; i++) { box('#f8f9fe', x + 7 - Math.round(i / 2) - 1, t + i + 1, Math.round(i / 2) * 2 + 2, 1); } box('#1f3a33', x + 4, t + 7, 7, 5); box('#f25d5a', x + 6, t + 4, 2, 2); } x += 3; }
        else { const Q = R; for (let q = 0; q < 3; q++, x += 8) { const t = y + h - 15 + (q % 2) * 2; box('#fff6e2', x + 3, t + 6, 1, 10); C.oval(g, x + 3, t + 4, 4, 4, '#2a1a34'); C.oval(g, x + 3, t + 4, 3, 3, Q[2]); box(Q[4], x + 2, t + 2, 2, 1); box('#ffffff', x + 3, t + 5, 2, 1); } x += 4; } }
      box('rgba(38,24,48,.28)', 0, y + h - 1, W, 1); box('#f8f9fe', 0, y + h, W, 5); box('#a9aecf', 0, y + h + 4, W, 1); for (let x = 5; x < W; x += 21) { const hot = hash(x, y) > .75; box(hot ? '#e03a2a' : '#ffd858', x, y + h + 1, 10, 3); box(hot ? '#ffffff' : '#673631', x + 2, y + h + 2, 4, 1); } }
    g.fillStyle = 'rgba(255,255,255,.14)'; for (let x = 30; x < W; x += 112) { g.beginPath(); g.moveTo(x + 24, 26); g.lineTo(x + 42, 26); g.lineTo(x + 16, 78); g.lineTo(x - 2, 78); g.fill(); g.beginPath(); g.moveTo(x + 48, 26); g.lineTo(x + 53, 26); g.lineTo(x + 27, 78); g.lineTo(x + 22, 78); g.fill(); } for (let x = 0; x < W; x += W > 300 ? 110 : 93) { box('#2a1a34', x - 2, 26, 4, 52); box('#a4aac9', x - 1, 26, 2, 52); box('#ffffff', x - 1, 26, 1, 52); } return c; });
  P.mat = w => keep('mat' + w, () => P.paint(w, 14, p => { p.poly([[6, 1], [w - 6, 1], [w - 1, 12], [1, 12]], K.slate, 2); p.poly([[8, 2], [w - 8, 2], [w - 4, 10], [4, 10]], K.slate, 1.4); p.rect(2, 11, w - 4, 1, K.slate, 3); for (let x = 12; x < w - 12; x += 5) p.set(x, 4, K.slate, 3), p.set(x - 2, 8, K.slate, 3); }));
  P.till = () => keep('till', () => P.paint(62, 52, p => {
    p.rect(6, 1, 34, 20, K.slate, 2); p.rect(6, 1, 34, 1, K.slate, 4); p.rect(39, 1, 2, 20, K.slate, 0); p.rect(9, 4, 28, 13, K.teal, 0); p.rect(9, 4, 28, 1, K.teal, 1); for (const [x, s] of [[13, '111101111'], [18, '010010010'], [25, '111011111'], [30, '101111001']]) [...s].forEach((c, i) => { if (c === '1') p.rect(x + i % 3, 7 + Math.floor(i / 3) * 2, 1, 2, K.teal, 4); }); p.rect(21, 21, 5, 4, K.steel, 2); p.poly([[8, 24], [50, 24], [57, 38], [2, 38]], K.slate, 3); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) p.rect(11 - j * 2 + i * 5.6 + i * j * .3, 26 + j * 4, 4, 2, i === 5 ? (j ? K.green : K.red) : K.white, i === 5 ? 2.6 : 3.4); p.rect(44 + 1, 27, 7, 7, K.slate, 1);
    p.rect(2, 38, 56, 13, K.slate, 2); p.rect(2, 38, 56, 1, K.slate, 4); p.rect(5, 41, 50, 8, K.slate, 1); p.rect(5, 41, 50, 1, K.slate, 0); p.rect(25, 44, 10, 2, K.steel, 3); p.rect(45, 8, 11, 18, K.white, 3.4); p.rect(45, 8, 2, 18, K.white, 4); for (let y = 11; y < 24; y += 3) p.rect(48, y, 4 + y % 4, 1, K.slate, 3); for (let x = 45; x < 56; x += 2) p.clear(x, 8);
  }));
  P.luckyCat = up => keep('lucky' + up, () => P.paint(40, 48, p => {
    const y = up ? 0 : 5; p.ball(20, 36, 14, 12, K.white); p.poly([[8, 17], [9, 5], [18, 12]], K.white, 3); p.poly([[32, 17], [31, 5], [22, 12]], K.white, 2); p.poly([[11, 14], [11, 9], [15, 12]], K.pink, 3); p.poly([[29, 14], [29, 9], [25, 12]], K.pink, 2); p.ball(20, 20, 13.5, 11, K.white, { add: .3 }); p.ball(34, 13 + y, 3.8, 4.6, K.white); p.tube(s => [33.5 - s * 3, 15 + y + s * (17 - y)], () => 3.2, K.white); p.ball(34, 11 + y, 2, 1.6, K.pink, { add: 1 });
    p.tube(quad([12, 19], [14.5, 16.5], [17, 19]), () => .8, K.slate, { add: -2 }); p.tube(quad([23, 19], [25.5, 16.5], [28, 19]), () => .8, K.slate, { add: -2 }); p.ball(20, 22, 1.6, 1.1, K.pink); p.tube(quad([17, 24], [18.5, 26], [20, 24]), () => .6, K.slate, { add: -2 }); p.tube(quad([20, 24], [21.5, 26], [23, 24]), () => .6, K.slate, { add: -2 }); p.ball(11.5, 23.5, 2, 1.2, K.pink, { add: 1.4 }); p.ball(28.5, 23.5, 2, 1.2, K.pink, { add: 1.4 }); p.tube(quad([9, 29], [20, 34], [31, 29]), () => 1.8, K.red); p.ball(20, 33, 2.6, 2.6, K.yellow, { add: .4 }); p.ball(19, 41, 7, 5.4, K.yellow); p.rect(18, 38, 2, 6, K.yellow, 0); p.rect(16, 40, 6, 1, K.yellow, 0); p.ball(9, 45, 4, 2.6, K.white, { add: .4 }); p.ball(30, 45, 4, 2.6, K.white);
  }));
  P.jar = () => keep('jar', () => P.paint(34, 48, p => { for (const [x, y, R] of [[9, 10, K.red], [17, 5, K.yellow], [25, 9, K.purple], [13, 14, K.teal], [21, 15, K.pink]]) { p.tube(s => [x + s * (17 - x) * .4, y + s * 22], () => .9, K.white, { add: 1 }); p.ball(x, y, 4.8, 4.8, R, { add: .3 }); p.tube(quad([x - 2.4, y], [x, y - 3], [x + 2.2, y + .5]), () => .7, K.white, { add: 2 }); } p.cup(17, 23, 47, 12, 11, K.blue, { add: .8 }); p.rect(5, 22, 24, 3, K.white, 3); p.rect(5, 24, 24, 1, K.white, 1); p.poly([[9, 31], [25, 31], [25, 41], [9, 41]], K.white, 3.6); p.rect(12, 34, 10, 1, K.red, 2); p.rect(12, 37, 7, 1, K.slate, 3); for (let y = 27; y < 45; y++) p.set(7, y, K.white, 4); }));
  // a speech bubble with round corners and a tail
  P.bubble = (g, x, y, w, h, tail) => { const box = (c, a, b, i, j) => { g.fillStyle = c; g.fillRect(a, b, i, j); }, blob = (c, o) => { box(c, x + 4 - o, y - o, w - 8 + 2 * o, h + 2 * o); box(c, x - o, y + 4 - o, w + 2 * o, h - 8 + 2 * o); box(c, x + 1 - o, y + 2 - o, w - 2 + 2 * o, h - 4 + 2 * o); box(c, x + 2 - o, y + 1 - o, w - 4 + 2 * o, h - 2 + 2 * o); for (let i = 0; i < 7; i++) box(c, tail - 4 + i - o, y + h + i - 1, 9 - i + 2 * o - 1, 1 + o); }; g.save(); g.globalAlpha = .3; g.translate(2, 3); blob('#26182f', 1); g.restore(); blob('#3a2440', 1); blob('#fffdf8', 0); box('#efe4d6', x + 4, y + h - 3, w - 8, 2); };
  // one café table: chair first (behind the guest), then the cloth, the plates and the little things on top
  P.seat = (g, cx, y) => g.drawImage(P.chair(), cx - 34, y - 46);
  P.dress = (g, cx, y, i, w, dishes = [], t = 0) => { const tb = P.table(w); g.drawImage(tb, Math.round(cx - tb.width / 2), y - 9); const n = dishes.length, gap = w > 70 ? 36 : 28; if (n < 2 && (w > 70 || !n)) g.drawImage(P.vase(), cx - Math.round(w / 2) + 3, y - 34); if (n < 2 && w > 70) g.drawImage(P.shaker(), cx + 21, y - 19); dishes.forEach((d, k) => { const x = Math.round(cx + (n > 1 ? (k - .5) * gap : 0)); g.fillStyle = 'rgba(60,20,40,.28)'; g.beginPath(); g.ellipse(x + 2, y + 2, 18, 4, 0, 0, 7); g.fill(); if (P.HOT[d]) P.steam(g, x - 1, y - 27, t + k); g.drawImage(P.good(d), x - 20, y - 35); }); };
  P.carry = (g, x, y, dishes, t = 0, spread = 19) => { g.drawImage(P.tray(), x - 41, y); dishes.forEach((d, k) => { const dx = Math.round(dishes.length > 1 ? (k ? spread : -spread) : 0); g.fillStyle = 'rgba(40,40,70,.35)'; g.beginPath(); g.ellipse(x + dx + 1, y + 7, 15, 2.5, 0, 0, 7); g.fill(); g.drawImage(P.good(d), x + dx - 20, y - 31); }); };
  // the shop counter with everything that lives on it; y is the back edge of the worktop
  P.shopFront = (g, W, y, t = 0, goods = []) => {
    const wide = W > 300, pitch = wide ? 40 : 32, put = (c, x, b) => { g.fillStyle = 'rgba(50,20,30,.3)'; g.beginPath(); g.ellipse(x + c.width / 2 + 3, b - 1, c.width * .46, 3, 0, 0, 7); g.fill(); g.drawImage(c, x, b - c.height); }; g.drawImage(P.counter(W), 0, y); const mw = wide ? 212 : 148; g.drawImage(P.mat(mw), Math.round(W / 2 - mw / 2), y + 6);
    put(P.till(), wide ? 8 : -18, y + 14); if (wide) put(P.jar(), W - 82, y + 13); put(P.luckyCat(Math.sin(t * 4) > 0 ? 1 : 0), W - (wide ? 46 : 38), y + 15);
    goods.forEach((id, k) => { const x = Math.round(W / 2 - goods.length * pitch / 2 + k * pitch + pitch / 2 - 20); g.fillStyle = 'rgba(20,10,30,.4)'; g.beginPath(); g.ellipse(x + 22, y + 15, 15, 3, 0, 0, 7); g.fill(); if (P.HOT[id]) P.steam(g, x + 17, y - 10, t); g.drawImage(P.good(id), x, y - 22); });
  };
  // what the customer is asking for; hidden shows one question mark per thing
  P.order = (g, ids, cx, tail, W, hidden, swap) => {
    const step = swap ? 58 : 40, w = ids.length * step + (swap ? -10 : 8), x0 = Math.round(C.clamp(cx, w / 2 + 4, W - w / 2 - 4) - w / 2), box = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }; P.bubble(g, x0, 4, w, 46, tail);
    ids.forEach((id, i) => { const x = x0 + 4 + i * step; if (!hidden) return g.drawImage(P.good(id), x, 6); box('#f1e6f7', x + 6, 10, 28, 32); box('#e0cfec', x + 6, 40, 28, 2); for (const [c, d] of [['#5b3a78', 1], ['#a878d0', 0]]) { for (const r of [[14, 15, 12, 4], [12, 17, 4, 5], [23, 17, 5, 8], [18, 24, 8, 4], [18, 27, 4, 4], [18, 34, 4, 4]]) box(c, x + r[0] + d, r[1] + d, r[2], r[3]); } box('#d9b8f0', x + 14, 15, 10, 1); });
    if (swap) { for (let i = 0; i < 32; i++) { box('#6d102c', x0 + 7 + i, 10 + i, 5, 3); box('#f25d5a', x0 + 8 + i, 10 + i, 3, 2); } for (let i = 0; i < 7; i++) box('#3a2440', x0 + 53 + i, 20 + i, 1, 13 - 2 * i); box('#3a2440', x0 + 46, 24, 8, 5); }
  };
  P.shopGlow = (g, sx, t) => { for (const [x, i] of [[58, 0], [104, 1], [150, 2], [196, 3]]) { const a = i === 2 && Math.sin(t * 23) > .7 && t % 5 < .6 ? .02 : .1 + .02 * Math.sin(t * 1.4 + i); g.fillStyle = `rgba(190,240,255,${a.toFixed(3)})`; g.fillRect(x - sx, 42, 42, 92); } g.fillStyle = `rgba(255,90,70,${(.12 + .06 * Math.sin(t * 3)).toFixed(3)})`; g.beginPath(); g.ellipse(328 - sx, 23, 26, 13, 0, 0, 7); g.fill(); };
})(window);
