// New art for the shops: four Van pets (front, side, skins, shinies) and the clothes the game had no drawing for.
(function (root) {
  const CT = root.CTRig, { at, sit, front, side, up, quad, blush, addPet } = CT._petKit, INK = '#2a1538', g = s => s.trim().split(/\s+/);
  const cheeks = (X, dx, y, n = 3) => X.sym(s => { for (let i = 0; i < n; i++) X.put(44 + s * (dx + i) - (s < 0 ? 1 : 0), y, '#ff9d8a'); });
  const mouth = (X, x, y, gr = 'M..M .MM.') => X.F.grid(g(gr), x, y, { M: [X.F.ramp(INK), 3] }, 'pet');
  const dim = (X, L) => L.each((x, y, i) => { if (L.lv[i] > 2) L.lv[i] = 2; });

  // ---------- Mini pig: round, snub, floppy ears, curly tail ----------
  const curl = (X, x, y) => X.part(X.c.main, L => L.limb([[x, y], [x + 4, y - 3], [x + 6 + X.A.wag * .5, y - 7], [x + 2, y - 8], [x + 2, y - 4]], [1.5, 1.4, 1.3, 1.2, 1], 0, 2), 1, null, { cast: 0 });
  addPet('minipig', {
    name: 'Mini pig', rarity: 'epic', parts: { main: 'Skin', second: 'Ears and trotters', belly: 'Snout' },
    skins: { blossom: ['#f9a8bd', '#d95f86', '#ffd0d8'], oreo: ['#fff0ea', '#3f3058', '#ffc2cc', 'patches', { pat2: '#3f3058', name: 'Cookie' }], cocoa: ['#8f5a50', '#57303f', '#d99a8a'], ginger: ['#e8934f', '#a8553a', '#ffd0a8', 'spots'], truffle: ['#4f4468', '#2b2140', '#a58fb8'], strawberry: ['#ff8f9f', '#c93a5f', '#ffe0dc', 'freckles', { pat: '#fff3d0' }] },
    front: {
      anchors: front(41, 14, 48, 5, 2), draw(X) {
        const { c, A } = X, b = A.br; curl(X, 57, 76);
        sit(X, { top: 59, sh: 11, hip: 15, main: c.main, belly: c.belly, bw: 7, bh: 11, sock: c.second });
        return () => {
          X.part(c.main, L => L.poly(up([[28.5, 52], [31, 44], [37, 40], [51, 40], [57, 44], [59.5, 52], [56, 59], [49, 62.5], [39, 62.5], [32, 59]], b)), 4);
          X.sym(s => X.part(c.second, L => L.poly(up(at(s, [[5.5, 41], [10, 35 + A.ear], [17, 36 + A.ear], [18.5, 43 + A.ear], [15.5, 48.5 + A.ear], [12, 44]]), b)), 1, L => X.tint(L, '#f58fa5', X.oval(44 + s * 13.6, 41.5 + b + A.ear, 2, 2.6)), { cast: 1 }));
          X.eyes('dot', 6, 47 + b);
          X.part(c.belly, L => L.poly(up([[37.5, 54], [39.5, 51.5], [48.5, 51.5], [50.5, 54], [50, 57.5], [47.5, 59], [40.5, 59], [38, 57.5]], b)), 1, null, { cast: 1 });
          for (const x of [41, 46]) for (const y of [54, 55, 56]) X.put(x, y + b, c.second, 1); mouth(X, 42, 60 + b); cheeks(X, 10, 54 + b);
        };
      }
    },
    side: {
      anchors: side(34, 42, 7, 24, 49, { p: [[28, 64], [35, 68], [44, 60]], d: [33, 69] }, 55, 59, 12, 74), draw(X) {
        const { c, A } = X, b = A.br; curl(X, 70, 65);
        quad(X, { main: c.main, belly: c.belly, body: [[30, 65], [36, 58.5], [48, 56.5], [62, 57.5], [70, 63], [71, 71], [65, 78], [48, 79.5], [36, 79], [30, 74]], f: 34, h: 60, sock: c.second });
        return () => {
          X.part(c.main, L => L.poly(up([[18, 57], [19, 50], [23, 44.5], [30, 41], [38, 41.5], [44.5, 47], [45.5, 55], [41, 61.5], [30, 64], [21, 62]], b)), 4);
          X.part(c.belly, L => L.poly(up([[13.5, 53], [16, 51.5], [20.5, 52], [21, 59.5], [15.5, 60], [13.5, 58.5]], b)), 1, null, { cast: 1 }); X.put(15, 55 + b, c.second, 1); X.put(15, 56 + b, c.second, 1);
          X.part(c.second, L => L.poly(up([[32, 42], [36, 36 + A.ear], [43, 37 + A.ear], [46, 45 + A.ear], [43.5, 51 + A.ear], [38, 46]], b)), 1, L => X.tint(L, '#f58fa5', X.oval(41, 43.5 + b + A.ear, 2, 3)), { cast: 1 });
          X.eye('dot', 24, 48 + b); mouth(X, 18, 61 + b); blush(X, 28, 55 + b);
        };
      }
    }
  });

  // ---------- Pixel dragon: stair-stepped wings and spikes, as if it fell out of an old cartridge ----------
  const step = (X, s, x, y, f) => X.part(X.c.second, L => { for (const [a, b, w, h] of [[0, 0, 5, 12], [5, -5 - f, 5, 15], [10, -10 - f * 2, 5, 17], [15, -13 - f * 2, 5, 13], [20, -13 - f * 2, 3, 7]]) L.rect(s > 0 ? x + a : x - a - w, y + b, w, h); }, 2, L => { for (const a of [5, 10, 15]) L.each((p, q, i) => { if (Math.floor(Math.abs(p + .5 - x)) === a) L.lv[i] = 2; }); }, { cast: 0 });
  addPet('pixeldragon', {
    name: 'Pixel dragon', rarity: 'legendary', aura: '#8dff9a', iris: 1, parts: { main: 'Scales', second: 'Wings and spikes', belly: 'Belly plates', iris: 'Eyes' },
    skins: { cartridge: ['#4fbf5f', '#e84f6a', '#ffe9a0', 'solid', { iris: '#ffd34d' }], boss: ['#d8404f', '#3f3058', '#ffc27a', 'solid', { iris: '#ffe98c', name: 'Final boss' }], ice: ['#5fb8f0', '#3f5fc8', '#e8fbff', 'solid', { iris: '#ffffff', name: 'Ice level' }], handheld: ['#8fae3a', '#3f5f2f', '#d8e88a', 'solid', { iris: '#e8f5a0', name: 'Green screen' }], lava: ['#4a3550', '#ff7a3d', '#ffc94d', 'solid', { iris: '#ff9a3d', name: 'Lava level' }], bonus: ['#b47af0', '#ffc94d', '#ffe6fa', 'solid', { iris: '#5ff0d0', name: 'Bonus stage' }] },
    front: {
      anchors: front(36, 13, 46, 4, 3, { head: { x: 44, y: 37, w: 6 } }),
      pre(X) { const f = Math.abs(X.A.wag); step(X, 1, 53, 60, f); step(X, -1, 35, 60, f); },
      draw(X) {
        const { c, A } = X, b = A.br, w = A.wag;
        X.part(c.main, L => L.limb([[54, 82], [65, 82], [71 + w * .5, 76]], [4.2, 3.2, 2], 0, 2), 1); X.part(c.second, L => { L.rect(69 + w * .5, 69, 6, 6); L.rect(71 + w * .5, 66, 2, 3); }, 1, null, { cast: 0 });
        sit(X, { top: 57, sh: 9, hip: 13, main: c.main, belly: c.belly, bw: 6.5, bh: 13, after: L => { for (const y of [63, 67, 71, 75]) L.each((x, q, i) => { if (q === y && Math.abs(x + .5 - 44) < 5.5) L.lv[i] = 2; }); } });
        return () => {
          X.sym(s => { const r = (a, y, q, h) => [44 + (s > 0 ? a : -a - q), y + b, q, h]; X.part('#fff0c8', L => { L.rect(...r(6, 33, 4, 8)); L.rect(...r(8, 29, 4, 6)); }, 1, null, { cast: 0 }); X.part(c.second, L => { L.rect(...r(13, 42 + A.ear, 4, 8)); L.rect(...r(16, 40 + A.ear, 3, 7)); }, 1, null, { cast: 0 }); });
          X.part(c.main, L => { L.rect(34, 39 + b, 20, 3); L.rect(31, 41 + b, 26, 14); L.rect(33, 55 + b, 22, 3); L.rect(36, 58 + b, 16, 2); }, 4, L => { X.tint(L, c.belly, (x, y) => y > 51.5 + b && Math.abs(x - 44) < 9); X.tint(L, c.second, (x, y) => Math.abs(x - 44) < 2 && y < 43.5 + b); });
          X.part(c.second, L => { L.rect(42, 35 + b, 4, 5); L.rect(43, 32 + b, 2, 4); }, 1, null, { cast: 0 });
          X.eyes('big', 4, 45 + b); X.put(41, 53 + b, INK); X.put(46, 53 + b, INK); mouth(X, 40, 56 + b, 'M......M .MMMMMM.'); X.put(41, 58 + b, '#ffffff', 4); X.put(46, 58 + b, '#ffffff', 4); cheeks(X, 9, 52 + b, 2);
        };
      }
    },
    side: {
      anchors: side(33, 38, 6, 24, 47, { p: [[29, 62], [36, 66], [44, 58]], d: [34, 67] }, 55, 59, 11, 73), draw(X) {
        const { c, A } = X, b = A.br, w = A.wag, f = Math.abs(w);
        X.part(c.main, L => L.limb([[64, 70], [73, 74], [80, 67 + w * .5], [80, 59 + w]], [5, 3.6, 2.6, 1.8], 0, 2), 2); X.part(c.second, L => { L.rect(77, 51 + w, 6, 6); L.rect(79, 48 + w, 2, 3); }, 1, null, { cast: 0 });
        X.part(c.second, L => { for (const [x, y] of [[49, 54], [56, 53], [63, 56]]) { L.rect(x, y, 5, 5); L.rect(x + 2, y - 3, 2, 4); } }, 1, null, { cast: 0 });
        quad(X, { main: c.main, belly: c.belly, body: [[30, 64], [36, 59], [48, 57.5], [61, 58.5], [68, 63], [69, 71], [63, 77], [48, 77.5], [36, 78], [30, 73]], f: 33, h: 60, sock: c.second });
        step(X, 1, 48, 59, f);
        return () => {
          X.part('#fff0c8', L => { L.rect(35, 33 + b, 4, 8); L.rect(38, 29 + b, 5, 5); }, 1, null, { cast: 0 }); X.part(c.second, L => { L.rect(42, 43 + b + A.ear, 5, 6); L.rect(46, 41 + b + A.ear, 3, 5); }, 1, null, { cast: 0 });
          X.part(c.main, L => { L.rect(24, 39 + b, 16, 3); L.rect(20, 42 + b, 23, 15); L.rect(13, 48 + b, 10, 10); L.rect(18, 57 + b, 21, 3); }, 4, L => X.tint(L, c.belly, (x, y) => y > 54 + b && x < 32));
          X.eye('big', 23, 45 + b); X.put(14, 49 + b, INK); X.put(15, 49 + b, INK); for (let i = 0; i < 11; i++) X.put(14 + i, 55 + b, INK); X.put(16, 56 + b, '#ffffff', 4); X.put(20, 56 + b, '#ffffff', 4); blush(X, 30, 53 + b);
        };
      }
    }
  });

  // ---------- Robot dog: panels, bolts, a screen for a face ----------
  const bolt = (X, x, y) => { X.put(x, y, '#ffffff', 4); X.put(x + 1, y + 1, INK, 2); };
  const leds = (X, x, y, mir) => { const i = X.c.iris || '#3fe0e8'; if (X.A.shut) { for (let k = 0; k < 4; k++) X.put(x + k, y + 2 - (X.A.happy && (k === 1 || k === 2) ? 1 : 0), i, 5); return; } for (let a = 0; a < 4; a++) for (let q = 0; q < 4; q++) X.put(x + a, y + q, i, q === 0 ? 5 : 4); X.put(x + (mir ? 2 : 1), y + 1, '#ffffff', 5); };
  addPet('robotdog', {
    name: 'Robot dog', rarity: 'legendary', aura: '#5fe8ff', iris: 1, parts: { main: 'Shell', second: 'Joints', belly: 'Lights', iris: 'Screen eyes' },
    skins: { chrome: ['#c3cbe0', '#65709a', '#5fe8ff', 'solid', { iris: '#5fe8ff' }], rescue: ['#f2683f', '#4a4a68', '#ffe14d', 'solid', { iris: '#ffe98c' }], stealth: ['#3a3a58', '#22203a', '#ff4f6d', 'solid', { iris: '#ff5f7a' }], mint: ['#a0e8cc', '#3f8f88', '#ffffff', 'solid', { iris: '#d0fff0' }], bubblegum: ['#ffa8cc', '#b0509a', '#fff3a0', 'solid', { iris: '#ffe98c' }], gold: ['#f0bf4a', '#9a6030', '#fff8d8', 'solid', { iris: '#8ff0ff' }] },
    front: {
      anchors: front(37, 14, 45, 4, 4), draw(X) {
        const { c, A } = X, b = A.br, w = A.wag;
        X.part(c.second, L => L.limb([[54, 79], [62, 76], [66 + w, 66]], [1.6, 1.5, 1.3], 0, 2), 0, null, { cast: 0 }); X.part(c.belly, L => L.circle(66 + w, 63, 2.8), 1, null, { cast: 0 });
        X.part(c.second, L => L.rect(40, 57, 8, 5), 1);
        X.sym(s => X.part(c.main, L => L.poly(at(s, [[7, 72], [14, 72], [15.5, 75], [15.5, 86], [7, 86]]), false), 2, L => X.tint(L, c.second, (x, y) => y > 82.5)));
        X.part(c.main, L => L.poly([[35, 61], [53, 61], [55, 64], [55, 79], [53, 82], [35, 82], [33, 79], [33, 64]], false), 4, L => { L.each((x, y, i) => { if (y === 74) L.lv[i] = 2; }); });
        X.part(INK, L => L.rect(38, 64, 12, 7), 0, null, { cast: 0 }); for (let i = 0; i < 4; i++) for (let j = 0; j < [2, 4, 3, 4][(i + Math.floor(A.t * 2)) % 4]; j++) { X.put(40 + i * 2 + (i > 1 ? 1 : 0), 69 - j, c.belly, 4); }
        X.sym(s => { const u = Math.round(A.lf(s > 0 ? .5 : 0) * 3); X.part(c.second, L => L.circle(44 + s * 5.5, 77, 2.6), 1); X.part(c.main, L => L.rect(44 + s * 5.5 - 2.5, 78, 5, 7 - u), 1); X.part(c.second, L => L.rect(44 + s * 5.5 - 3.5, 83 - u, 7, 3), 1); });
        return () => {
          X.part(c.second, L => L.rect(43, 32 + b, 2, 8), 0, null, { cast: 0 }); X.part(c.belly, L => L.circle(44, 31 + b, 2.6), 1, null, { cast: 0 });
          X.sym(s => X.part(c.second, L => L.poly(up(at(s, [[10, 41], [13, 33 + A.ear], [19, 33 + A.ear], [19, 42 + A.ear], [16, 47]]), b), false), 1, L => X.tint(L, c.belly, X.oval(44 + s * 15.5, 39 + b + A.ear, 1.6, 3))));
          X.part(c.main, L => L.poly(up([[32, 39], [56, 39], [59, 42], [59, 55], [56, 59], [32, 59], [29, 55], [29, 42]], b), false), 4);
          X.part(INK, L => L.poly(up([[33.5, 42], [54.5, 42], [56, 43.5], [56, 54], [54.5, 56], [33.5, 56], [32, 54], [32, 43.5]], b), false), 0, null, { cast: 0 });
          leds(X, 36, 45 + b); leds(X, 48, 45 + b, 1); for (const [x, y] of [[41, 52], [42, 53], [43, 53], [44, 53], [45, 53], [46, 52]]) X.put(x, y + b, c.belly, 4); X.put(43, 50 + b, c.belly, 3); X.put(44, 50 + b, c.belly, 3); bolt(X, 30, 56 + b); bolt(X, 57, 56 + b);
        };
      }
    },
    side: {
      anchors: side(32, 38, 7, 21, 46, { p: [[30, 61], [37, 64], [43, 59]], d: [35, 65] }, 54, 58, 12, 73), draw(X) {
        const { c, A } = X, b = A.br, w = A.wag;
        X.part(c.second, L => L.limb([[65, 63], [73, 60], [77 + w, 51]], [1.6, 1.5, 1.2], 0, 2), 0, null, { cast: 0 }); X.part(c.belly, L => L.circle(77 + w, 48, 2.8), 1, null, { cast: 0 });
        for (const [x, q] of [[41, .5], [64, 0]]) X.leg(c.main, x, 5, 74, q, { far: 1, toe: c.second });
        X.part(c.second, L => L.rect(34, 55, 8, 7), 1);
        X.part(c.main, L => L.poly([[34, 60], [66, 60], [70, 63], [70, 74], [66, 77], [34, 77], [31, 74], [31, 63]], false), 4, L => L.each((x, y, i) => { if (x === 47 || (y === 72 && x > 47)) L.lv[i] = 2; }));
        for (let i = 0; i < 3; i++) for (const k of [0, 1]) X.put(52 + i * 4 + k, 66, c.belly, (Math.floor(A.t * 2) + i) % 3 ? 3 : 5); bolt(X, 34, 63); bolt(X, 66, 63);
        for (const [x, q] of [[35, 0], [59, .5]]) { X.part(c.second, L => L.circle(x + 3, 74, 3.6), 1); X.leg(c.main, x, 6, 76, q, { toe: c.second }); }
        return () => {
          X.part(c.second, L => L.rect(34, 31 + b, 2, 8), 0, null, { cast: 0 }); X.part(c.belly, L => L.circle(35, 30 + b, 2.6), 1, null, { cast: 0 });
          X.part(c.main, L => { L.poly(up([[20, 39], [42, 39], [45, 42], [45, 56], [42, 59], [20, 59], [18, 56], [18, 42]], b), false); L.rect(13, 51 + b, 8, 7); }, 4);
          X.part(INK, L => L.rect(18, 42 + b, 15, 9), 0, null, { cast: 0 }); leds(X, 22, 44 + b); X.part(c.second, L => L.rect(12, 50 + b, 4, 4), 1, null, { cast: 0 }); for (let i = 0; i < 6; i++) X.put(15 + i, 56 + b, INK);
          X.part(c.second, L => L.poly(up([[36, 43], [37, 35 + A.ear], [44, 35 + A.ear], [46, 47 + A.ear], [40, 50]], b), false), 1, L => X.tint(L, c.belly, X.oval(41, 42 + b + A.ear, 1.6, 3.4))); bolt(X, 41, 54 + b);
        };
      }
    }
  });

  // ---------- Alien cat: three big eyes, glowing feelers, two tails ----------
  const tail2 = (X, x, y) => { const w = X.A.wag; for (const [a, h] of [[7, 25], [13, 17]]) { X.part(X.c.main, L => L.limb([[x, y], [x + a, y - 2], [x + a + 3 + w, y - h * .6], [x + a - 1 + w * 2, y - h]], [3, 2.8, 2.3, 1.8], 0, 2), 1); X.part(X.c.belly, L => L.circle(x + a - 1 + w * 2, y - h - 1, 2.8), 1, null, { cast: 0 }); } };
  const feeler = (X, pts) => { X.part(X.c.second, L => L.limb(pts, pts.map(() => 1), 0, 2), 0, null, { cast: 0 }); const e = pts[pts.length - 1]; X.part(X.c.belly, L => L.circle(e[0], e[1] - 1, 2.7), 1, null, { cast: 0 }); };
  const glow = (X, l) => { for (const [x, y, r] of l) X.part(X.c.belly, L => L.circle(x, y, r), 0, null, { cast: 0 }); };
  addPet('aliencat', {
    name: 'Alien cat', rarity: 'legendary', aura: '#c08fff', iris: 1, parts: { main: 'Fur', second: 'Inner ears', belly: 'Glow', iris: 'Eyes' },
    skins: { abduction: ['#5fcf8f', '#2f7f78', '#d8ff7a', 'solid', { iris: '#c9a0ff' }], nebula: ['#5a3fa8', '#e05fc0', '#8ff0ff', 'freckles', { iris: '#ffe14d' }], moonrock: ['#b5b5cc', '#6a6a90', '#fff3b0', 'spots', { iris: '#7ad0ff' }], mars: ['#e8684a', '#8f2f4a', '#ffd88a', 'solid', { iris: '#8ff0c8' }], void: ['#2f2850', '#6a4ad0', '#ff7fe0', 'solid', { iris: '#ff9ae8' }], comet: ['#7ad8f0', '#3f7fd0', '#ffffff', 'stripes', { iris: '#ffb84d' }] },
    front: {
      anchors: front(38, 14, 47, 5, 5), draw(X) {
        const { c, A } = X, b = A.br; tail2(X, 54, 82); sit(X, { top: 58, sh: 7, hip: 12, main: c.main, belly: null, sock: c.second }); glow(X, [[44, 66, 2], [44, 72, 1.5], [33.5, 79, 1.4], [54.5, 79, 1.4]]);
        return () => {
          X.sym(s => feeler(X, [[44 + s * 4, 40 + b], [44 + s * 6, 33 + b], [44 + s * (9 + A.ear), 27 + b]]));
          X.sym(s => X.part(c.main, L => L.poly(up(at(s, [[7, 42], [15, 31 + A.ear], [19.5, 29.5 + A.ear], [18, 47]]), b), false), 1, L => X.tint(L, c.second, X.oval(44 + s * 15, 40 + b, 2.2, 5))));
          X.part(c.main, L => L.poly(up([[27, 48], [30, 41], [37, 37.5], [51, 37.5], [58, 41], [61, 48], [56, 56], [48, 61.5], [40, 61.5], [32, 56]], b)), 4);
          X.eyes('owl', 5, 47 + b); X.eye('big', 41.5, 40 + b); X.put(43, 54 + b, c.second); X.put(44, 54 + b, c.second); mouth(X, 41, 55 + b, 'M.MM.M .M..M.'); glow(X, [[34, 56 + b, 1], [54, 56 + b, 1]]);
        };
      }
    },
    side: {
      anchors: side(32, 39, 7, 22, 46, { p: [[28, 62], [35, 66], [42, 59]], d: [33, 67] }, 54, 60, 11, 73), draw(X) {
        const { c, A } = X, b = A.br; tail2(X, 65, 67);
        quad(X, { main: c.main, belly: c.main, body: [[31, 64], [37, 59], [48, 59], [61, 59.5], [67, 63], [68, 70], [62, 75.5], [48, 75], [37, 77], [32, 73]], f: 33, h: 60, sock: c.second }); glow(X, [[46, 65, 1.8], [53, 67, 1.4], [59, 64, 1.8]]);
        return () => {
          feeler(X, [[27, 42 + b], [24, 34 + b], [19 - A.ear, 29 + b]]); feeler(X, [[32, 41 + b], [32, 33 + b], [30 - A.ear, 27 + b]]);
          X.part(c.main, L => L.poly(up([[15.5, 55], [17, 48], [22, 42], [30, 39], [38, 40.5], [44, 46], [45, 54], [40, 61], [30, 63], [20, 61]], b)), 4);
          X.part(c.main, L => L.poly(up([[33, 44], [38, 32 + A.ear], [42.5, 30 + A.ear], [45, 49]], b), false), 1, L => X.tint(L, c.second, X.oval(40, 41 + b, 1.9, 5)), { cast: 0 });
          X.eye('owl', 20, 48 + b); X.eye('cat', 24, 42 + b); X.put(15, 54 + b, c.second); X.put(16, 54 + b, c.second); mouth(X, 18, 58 + b); glow(X, [[31, 56 + b, 1.2]]);
        };
      }
    }
  });

  // ---------- clothes: details painted on the finished sprite, keeping the light of the cloth underneath ----------
  const S = CT.styles.neon, rampOf = {}, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const ramp = h => rampOf[h] || (rampOf[h] = CT.ramp(h, 'neon').map(v => typeof v === 'string' ? rgb(v) : Array.isArray(v) ? v.slice(0, 3) : [v & 255, v >> 8 & 255, v >> 16 & 255]));
  function brush(r, slot, it) {
    const { width: W, height: H, data: D, slots: Z } = r, on = []; let x0 = 1e3, y0 = 1e3, x1 = 0, y1 = 0, sx = 0;
    for (let i = 0; i < W * H; i++) if (Z[i] === slot && D[i * 4 + 3]) { const x = i % W, y = i / W | 0; on.push(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); sx += x; }
    if (!on.length) return null; const bases = [ramp(it.color), ramp(it.color2 || it.color)], lv = new Map();
    for (const i of on) { let m = 1e9, q = 3; bases.forEach(R => R.slice(0, 6).forEach((c, k) => { const d = (c[0] - D[i * 4]) ** 2 + (c[1] - D[i * 4 + 1]) ** 2 + (c[2] - D[i * 4 + 2]) ** 2; if (d < m) { m = d; q = k; } })); lv.set(i, q); }
    const B = { r, x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1, cx: Math.round(sx / on.length), in: (x, y) => lv.has(y * W + x),
      set(x, y, hex, l, over) { x = Math.round(x); y = Math.round(y); const i = y * W + x; if (!over && !lv.has(i)) return; const R = ramp(hex), c = R[Math.min(R.length - 1, l === undefined ? lv.get(i) ?? 3 : l)]; D[i * 4] = c[0]; D[i * 4 + 1] = c[1]; D[i * 4 + 2] = c[2]; D[i * 4 + 3] = 255; if (!Z[i]) Z[i] = slot; },
      where(test, hex, l) { for (const i of on) { const x = i % W, y = i / W | 0; if (test(x, y, lv.get(i))) B.set(x, y, hex, l); } },
      line(a, b, c, d, hex, l, over) { const n = Math.max(Math.abs(c - a), Math.abs(d - b), 1); for (let k = 0; k <= n; k++) B.set(a + (c - a) * k / n, b + (d - b) * k / n, hex, l, over); },
      stamp(x, y, rows, pal, over) { rows.forEach((q, j) => { for (let k = 0; k < q.length; k++) if (pal[q[k]]) B.set(x + k - (q.length >> 1), y + j, pal[q[k]][0], pal[q[k]][1], over); }); },
      legs() { const y = Math.round(y0 + (y1 - y0) * .7), run = []; let s = -1; for (let x = x0; x <= x1 + 1; x++) { const q = B.in(x, y); if (q && s < 0) s = x; if (!q && s >= 0) { run.push([s, x - 1]); s = -1; } } return run.filter(q => q[1] - q[0] > 2); } };
    return B;
  }
  const BOW = ['X...X', 'XXoXX', 'X...X'], W1 = '#ffffff', STEEL = '#e9e6f2';
  const ART = {
    tee_oversized_sunset: B => { const R = Math.min(11, B.w * .24), x = B.cx, y = B.y0 + B.h * .5; B.where((a, b) => Math.hypot(a - x, b - y) < R && !(b > y && (b - Math.round(y)) % 3 === 1), '#ffd34d'); B.where((a, b) => Math.hypot(a - x, b - y) < R && b > y - 1 && b <= y + 3 && (b - Math.round(y)) % 3 !== 1, '#ff8a3d'); B.where((a, b) => Math.hypot(a - x, b - y) < R && b > y + 3 && (b - Math.round(y)) % 3 !== 1, '#ff4d7d'); },
    sneakers_glitter: B => { B.where((x, y, l) => l > 1 && (x * 7 + y * 13) % 5 === 0, '#ffffff', 5); B.where((x, y, l) => l > 1 && (x * 5 + y * 11) % 7 === 0, '#ff8fd0', 4); B.where((x, y, l) => l > 1 && (x * 3 + y * 5) % 11 === 0, '#8fe8ff', 4); },
    socks_patterned: B => { B.where((x, y) => { const q = (y - B.y0) % 10; return q < 5 && Math.abs((x - B.x0) % 6 - 2.5) + Math.abs(q - 2) < 2.4; }, '#ffd34d'); B.where((x, y) => (y - B.y0) % 10 === 7, '#5fc4e8'); B.where((x, y) => y < B.y0 + 3, '#fff4ea'); },
    pants_bondage_tartan: B => { for (const [a, b] of B.legs()) { for (const f of [.42, .66]) { const y = Math.round(B.y0 + B.h * f); B.where((x, q) => x >= a - 2 && x <= b + 2 && (q === y || q === y + 1), '#2b2433', 2); B.set((a + b) / 2, y, STEEL, 4); B.set((a + b) / 2 + 1, y, STEEL, 3); } } const L = B.legs(), y = B.y0 + B.h * .52; if (L.length > 1) for (let k = 0; k <= 16; k++) { const t = k / 16, x = L[0][1] + (L[1][0] - L[0][1]) * t, q = y + (1 - (2 * t - 1) ** 2) * 6; B.set(x, q, '#2b2433', 2, 1); B.set(x, q + 1, '#2b2433', 1, 1); } B.line(B.cx - 8, B.y0 + 9, B.cx - 13, B.y0 + 17, STEEL, 4); B.line(B.cx + 8, B.y0 + 9, B.cx + 13, B.y0 + 17, STEEL, 4); },
    pants_pleated_cream: B => { for (const [a, b] of B.legs()) { const m = Math.round((a + b) / 2); B.where((x, y) => x === m && y > B.y0 + 5, '#b99a6a', 3); B.where((x, y) => x === m + 1 && y > B.y0 + 5, '#fffaf0', 5); } for (const s of [-1, 1]) for (const d of [5, 8]) B.line(B.cx + s * d, B.y0 + 4, B.cx + s * (d + 1), B.y0 + 12, '#b99a6a', 3); B.where((x, y) => y === B.y0 + 3, '#b99a6a', 3); B.set(B.cx, B.y0 + 1, '#8a5a35', 2); },
    dress_tartan_punk: B => { const y = Math.round(B.y0 + B.h * .46); B.where((x, q) => q >= y && q < y + 4, '#2b2433'); B.where((x, q) => q === y + 1 && x % 3 === 0, STEEL, 4); for (let i = 0; i < 4; i++) { B.set(B.cx - 2 + i, y, STEEL, 4); B.set(B.cx - 2 + i, y + 3, STEEL, 3); } for (let q = y - 2; q > B.y0 + 3; q--) B.set(B.cx, q, q % 2 ? STEEL : '#2b2433', 3); B.where((x, q) => q > B.y1 - 2, '#2b2433', 2); B.stamp(B.cx + 7, B.y0 + 9, ['X.X', '.X.', 'X.X'], { X: [STEEL, 4] }); },
    cardigan_cropped_pink: B => { for (const f of [.28, .52, .76]) B.stamp(B.cx, Math.round(B.y0 + B.h * f), BOW, { X: [W1, 4], o: ['#e0457b', 3] }); B.where((x, y) => y > B.y1 - 2 || ((x * 3 + y * 5) % 17 === 0 && y > B.y0 + 6), '#ffd9e8', 4); },
    jacket_shell_tech: B => { const c = B.cx; for (const s of [-1, 1]) { B.line(c + s * 3, B.y0 + 22, c + s * 15, B.y0 + 10, '#c8ff4a', 4); B.line(c + s * 3, B.y0 + 23, c + s * 15, B.y0 + 11, '#c8ff4a', 3); } B.where((x, y) => x === c && y > B.y0 + 5, '#c8ff4a', 4); B.where((x, y) => x === c + 1 && y > B.y0 + 5, '#2b2433', 1); B.stamp(c + 8, B.y0 + 16, ['XXX', 'X.X'], { X: [W1, 4] }); for (const s of [-1, 1]) B.line(c + s * 5, B.y1 - 9, c + s * 11, B.y1 - 12, '#1d2748', 1); },
    vest_battle_denim: B => { const c = B.cx; B.where((x, y) => y < B.y0 + 9 && (x + y) % 3 === 0, STEEL, 5); B.where((x, y) => y > B.y1 - 3 && x % 3 === 0, STEEL, 4); B.stamp(c - 11, B.y0 + 14, ['XXXXX', 'XoXoX', 'XXXXX', '.XXX.'], { X: ['#e8483f', 3], o: [W1, 5] }); B.stamp(c + 11, B.y0 + 13, ['..X..', '.XX..', 'XXXX.', '..XX.', '..X..'], { X: ['#ffd34d', 4] }); B.stamp(c + 11, B.y0 + 22, ['XXXXX', 'XXXXX', 'XXXXX'], { X: ['#4fb57a', 3] }); B.stamp(c - 11, B.y0 + 23, ['.X.X.', 'XXXXX', '.XXX.', '..X..'], { X: ['#ff6fa8', 4] }); },
    vest_suit_grey: B => { const c = B.cx; for (const f of [.45, .58, .71, .84]) { B.set(c, B.y0 + B.h * f, '#2b2433', 1); B.set(c, B.y0 + B.h * f + 1, '#d9d4e0', 4); } for (const s of [-1, 1]) { B.line(c + s * 5, B.y0 + B.h * .68, c + s * 10, B.y0 + B.h * .66, '#4a4658', 1); B.line(c, B.y0 + B.h * .4, c + s * 7, B.y0 + 3, '#4a4658', 2); } B.line(c + 2, B.y0 + B.h * .58, c + 8, B.y0 + B.h * .65, '#ffc94d', 4); },
    flats_bow_pink: B => { const f = B.legs(); const m = Math.round(B.cx); for (const s of [-1, 1]) { const xs = []; for (let y = B.y0; y <= B.y1; y++) for (let x = B.x0; x <= B.x1; x++) if (B.in(x, y) && (x - m) * s > 0) xs.push(x); if (!xs.length) continue; const x = Math.round((Math.min(...xs) + Math.max(...xs)) / 2); B.stamp(x, B.y0 - 1, BOW, { X: ['#fff3f8', 4], o: ['#e0457b', 2] }, 1); } void f; },
    shirt_white_tie: B => { const c = B.cx, y = B.y0 + 6; B.stamp(c, y, ['XXX', '.X.'], { X: ['#b02a3c', 3] }); for (let j = 0; j < 22; j++) { const w = j < 17 ? 1 + (j > 6) : 21 - j > 2 ? 1 : 0; for (let k = -w; k <= w; k++) B.set(c + k, y + 2 + j, (j + k + 9) % 5 < 2 ? '#ffc94d' : '#b02a3c', k === w ? 2 : 3); } B.stamp(c + 9, B.y0 + 14, ['XXXXX', 'X...X'], { X: ['#b5aec8', 3] }); },
    vest_utility_tech: B => { const c = B.cx; for (const s of [-1, 1]) for (const f of [.34, .64]) { const x = c + s * 10, y = Math.round(B.y0 + B.h * f); B.stamp(x, y, ['XXXXXXX', 'ooooooo', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', 'ooooooo'], { X: ['#869650', 4], o: ['#2b2f1a', 1] }); B.set(x, y + 1, '#ff9a3d', 4); } B.where((x, y) => y === Math.round(B.y0 + B.h * .22), '#2b2433', 2); B.line(c + 5, B.y0 + 4, c + 5, B.y0 + 13, '#ff9a3d', 4); },
    pants_leather_black: B => { for (const [a, b] of B.legs()) { const m = a + Math.round((b - a) * .35); B.where((x, y) => x >= a && x <= b && x === m && y > B.y0 + 8 && y % 19 < 13, '#b5aed8', 4); B.where((x, y) => x === m + 1 && y > B.y0 + 10 && y % 19 < 7, '#e6e0ff', 5); const k = Math.round(B.y0 + B.h * .56); for (const d of [0, 3]) B.where((x, y) => x >= a && x <= b && y === k + d && x > m, '#6b6190', 3); } B.where((x, y) => y === B.y0 + 3, '#6b6190', 3); B.set(B.cx, B.y0 + 1, STEEL, 5); },
    jacket_racer_red: B => { const y = Math.round(B.y0 + B.h * .36); B.where((x, q) => q >= y && q < y + 5, '#fff4ea'); B.where((x, q) => q === y + 5 || q === y - 1, '#2b2433', 2); B.where((x, q) => q >= B.y0 + B.h * .6 && q < B.y0 + B.h * .6 + 2 && Math.abs(x - B.cx) > 13, '#fff4ea'); B.stamp(B.cx + 10, y + 8, ['XXX', '..X', '.XX', '..X', 'XXX'], { X: ['#fff4ea', 4] }); },
    pin_pocketpixel: B => { const x = B.cx, y = B.y0 - 2; B.stamp(x, y, ['KKKKKKK', 'KccccoK', 'KcsssoK', 'KcsssoK', 'KccccoK', 'KxccrcK', 'KcccccK', 'KKKKKKK'], { K: [INK, 2], c: ['#5fd0ff', 3], o: ['#5fd0ff', 2], s: ['#c8f56a', 4], x: ['#ffffff', 5], r: ['#ff4d7d', 3] }, 1); }
  };
  // barefoot sandals: a beaded anklet and toe loop on bare feet
  const anklet = (r, it) => { const { width: W, data: D } = r, R = ramp(it.color), g0 = S.ground; const row = (y, f) => { let s = -1; for (let x = 0; x <= W; x++) { const on = x < W && D[(y * W + x) * 4 + 3]; if (on && s < 0) s = x; if (!on && s >= 0) { if (x - s > 3 && x - s < 26) f(s, x - 1); s = -1; } } }, put = (x, y, c) => { const i = (y * W + x) * 4; if (D[i + 3]) { D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; r.slots[i / 4] = 'shoes'; } };
    row(g0 - 12, (a, b) => { const m = (a + b) >> 1; for (let x = a + 1; x < b; x++) { const d = Math.abs(x - m) < 2 ? 1 : 0; put(x, g0 - 12 + d, R[x % 2 ? 4 : 2]); put(x, g0 - 11 + d, x % 3 ? R[3] : [255, 211, 77]); } for (let k = 0; k < 6; k++) put(m + (k & 1), g0 - 9 + k, k % 2 ? [255, 211, 77] : R[4]); }); };
  const norm = CT.normalize2, render = CT.render;
  CT.normalize2 = c => { const n = norm(c); if (c.art) n.art = c.art; return n; };
  CT.render = (c, o) => { const r = render(c, o); if (c.art) for (const slot in c.art) { const id = c.art[slot]; if (id === 'anklet') anklet(r, c.shoes); else if (ART[id]) { const B = brush(r, slot, c[slot]); if (B) ART[id](B); } } return r; };
  root.NEW_ART = Object.keys(ART);
})(typeof globalThis !== 'undefined' ? globalThis : window);

// Yin and Yang Van clothes: a rig piece in its own colours, some with details painted on. [name, rarity, piece, colour, second colour, pattern, painted detail]
CTRig.vanWear = {
  top: { basic_shirt: ['Basic shirt', 'Common', 'tee', '#f7f6f8'] },
  socks: { patterned_socks: ['Patterned socks', 'Common', 'knee', '#e0457b', '#f4efe8', '', 'socks_patterned'] },
  hat: { bucket_hat: ['Bucket hat', 'Common', 'bucket', '#e3d4bd', '#d6cce9'], used_crown: ['Slightly used crown', 'Van Special', 'crown', '#ecc762', '#d55763'] },
  glasses: { statement: ['Statement sunglasses', 'Rare', 'heart', '#f2487a'] },
  neck: { silk_scarf: ['Silk scarf', 'Rare', 'silk', '#5ab1bc', '#f7f1ea'], gold_chain: ['Gold chain', 'Rare', 'chain', '#ecc762'] },
  outer: { velvet_blazer: ['Velvet blazer', 'Epic', 'blazer', '#7b2d52'], holographic: ['Holographic jacket', 'Legendary', 'bomber', '#b8f0e0', '#f7f1ea', 'sparkle'] },
  shoes: { glitter: ['Glitter sneakers', 'Epic', 'sneakers', '#e86fb8', '#f4efe8', '', 'sneakers_glitter'] },
  wings: { angel: ['Angel wings', 'Legendary', 'angel', '#e8e5ee'] },
  bag: { fake_designer: ['Suspiciously cheap designer bag', 'Van Special', 'purse', '#c87b54', '#ecc762'] }
};
