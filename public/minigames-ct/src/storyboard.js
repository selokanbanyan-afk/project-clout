// Storyboard (content: Brand deal). The brand's ad, as a handful of shuffled pictures: tap them in the order the story
// goes, then watch your ad play. Nothing to read: every story is told by pictures alone. From the second ad on, one
// picture shows some other brand's product and has to stay out. SAFE TO EDIT.
//
// To add a story: write its beats in order in STORY. A beat is [what a screen reader says, picture, shows the product?].
// Every beat must clearly follow the one before it, because the game leaves some out.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { any, shuffle, clamp } = C, R = (g, c, x, y, w, h) => ART.r(g, c, x, y, w, h);
  // product shape, its colour, and the brand's own story
  const BRAND = { 'sunny-soda': ['can', 'yellow', 'thirst', 'Sunny Soda'], edgewave: ['can', 'purple', 'tired', 'Edgewave Energy'], threadbare: ['tote', 'teal', 'bag', 'ThreadBare'], luxelane: ['perfume', 'pink', 'scent', 'LuxeLane Couture'], 'pocket-pixel': ['console', 'blue', 'boss', 'Pocket Pixel'] };
  const CX = 144, HX = 178, HY = 98, T = { x: 88, y: 34, w: 112, h: 88 }; // you, your open hand, and the part a small picture shows

  K.game('storyboard', {
    id: 'story', name: TX('Storyboard', 'Storyboard'), time: 36, cap: TX('Brand deal', 'Brand deal'),
    how: TX('The pictures for the brand’s ad got mixed up. Tap them in the order the story happens, then watch your ad.', 'Gambar iklan dari brand ini teracak. Ketuk sesuai urutan cerita, lalu tonton iklanmu.'),
    tips: [TX('Find the start first: who has a problem?', 'Cari awalnya dulu: siapa yang punya masalah?'), TX('Tapped the wrong one? Tap it again to take it back.', 'Salah ketuk? Ketuk lagi untuk membatalkan.'), TX('Leave out any picture with a different product.', 'Jangan pakai gambar dengan produk lain.'), TX('One of the three ads runs backward. Start with how it ends.', 'Satu dari tiga iklan ceritanya mundur. Mulai dari akhirnya.')]
  }, s => {
    const id = s.o.brand && BRAND[s.o.brand.id] ? s.o.brand.id : any(Object.keys(BRAND)), [shape, hue, own, brandName] = BRAND[id], pal = s.cast[0].look, pals = s.cast.map(c => c.look), rival = (() => { const [a, b] = any(Object.entries(BRAND).filter(([k, v]) => v[0] !== shape)).slice(1)[0]; return [a, b]; })();
    let item = [shape, hue], g = s.g; s.now = s.now || .7; // the small pictures are drawn before the clock starts
    // ---------- what a picture is made of ----------
    const sky = (a, b, c, floor, lip) => { [a, b, c].forEach((q, i) => R(g, q, 0, i * 50, 288, 50)); R(g, floor, 0, 150, 288, 66); R(g, lip, 0, 150, 288, 3); }, SKY = { hot: ['#ff9d5c', '#ffb870', '#ffd08a', '#e0905a', '#ffe2b0'], day: ['#7bb3f5', '#9cc9f8', '#c0deff', '#8fcf6a', '#c4eb92'], cool: ['#5aa8e8', '#86c5f3', '#b8e2fb', '#dcefff', '#ffffff'], room: ['#e9c8b4', '#f1d6c4', '#f7e3d4', '#b3785a', '#d8a07c'], dim: ['#4a4c78', '#565a8a', '#64699a', '#3a3a5e', '#7a80ae'], night: ['#1f1b46', '#2a2560', '#3a3378', '#241f4e', '#5b4f94'], pop: ['#ff7fa8', '#ff9abf', '#ffb8d1', '#cc4179', '#ffd3e2'], dusk: ['#8d4f9e', '#e0708a', '#ffb06a', '#6b3f74', '#ffd8a5'], dawn: ['#9db8ec', '#f3c1cf', '#ffe3b0', '#7fae72', '#e6f0b8'] }, set = k => sky(...SKY[k]);
    const rays = (x, y, c, a = .35) => { g.globalAlpha = a; g.fillStyle = c; for (let i = 0; i < 12; i++) { const q = i * .5236 + s.now * .25; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * 260, y + Math.sin(q) * 260); g.lineTo(x + Math.cos(q + .24) * 260, y + Math.sin(q + .24) * 260); g.fill(); } g.globalAlpha = 1; };
    const me = (pose, face, x = CX, look = s.me) => g.drawImage(s.person(look, pose, face), Math.round(x) - 64, 18), thing = (x = HX, y = HY, turn = 0, k = 1) => { const p = ART.prop(...item); g.save(); g.translate(Math.round(x), Math.round(y)); if (turn) g.rotate(turn); g.drawImage(p, -20 * k, -20 * k, 40 * k, 40 * k); g.restore(); };
    const sun = (x, y, r = 15) => { g.globalAlpha = .3; C.oval(g, x, y, r + 7, r + 7, '#fff1a6'); g.globalAlpha = 1; C.oval(g, x, y, r, r, '#ffd858'); C.oval(g, x - 2, y - 2, r - 3, r - 3, '#fff1a6'); }, moon = (x, y) => { C.oval(g, x, y, 13, 13, '#fff6d0'); C.oval(g, x + 6, y - 4, 11, 11, SKY.night[0]); };
    const spark = (x, y, c = '#fff', k = 2) => { R(g, c, x - k, y, k * 2 + 1, 1); R(g, c, x, y - k, 1, k * 2 + 1); R(g, c, x - 1, y - 1, 3, 3); }, heart = (x, y, k = 2) => { K.shape(g, 0, x, y + 1, K.INK, k + 1); K.shape(g, 0, x, y, '#ff5a8a', k); R(g, '#ffd3e2', x - 3 * k, y - 2 * k, k, k); }, drop = (x, y, c = '#4686de') => { y = Math.round(y); C.oval(g, x, y + 3, 5, 5, K.INK); R(g, K.INK, x - 2, y - 4, 4, 5); R(g, K.INK, x - 3, y - 2, 6, 3); C.oval(g, x, y + 3, 4, 4, c); R(g, c, x - 1, y - 3, 2, 4); R(g, c, x - 2, y - 1, 4, 2); R(g, '#c0deff', x - 2, y + 2, 1, 3); }, zed = (x, y, k = 2) => { for (const [c, d] of [[K.INK, 1], ['#fff', 0]]) { R(g, c, x + d, y + d, 5 * k, k); R(g, c, x + d, y + 4 * k + d, 5 * k, k); for (let i = 0; i < 3; i++) R(g, c, x + (3 - i) * k + d, y + (1 + i) * k + d, k, k); } };
    const bob = (k = 4, w = 2) => Math.round(Math.sin(s.now * k) * w), bolt = (x, y, c = K.GOLD) => { for (const [q, d] of [[K.INK, 2], [c, 0]]) { g.fillStyle = q; g.beginPath(); g.moveTo(x + 5 + d, y - 12 - d); g.lineTo(x - 7 - d, y + 3 + d); g.lineTo(x - d, y + 3 + d); g.lineTo(x - 5 - d, y + 14 + d); g.lineTo(x + 8 + d, y - 3 - d); g.lineTo(x + 1 + d, y - 3 - d); g.fill(); } };
    const box = (x, y, open) => { ART.block(g, x - 23, y - 14, 46, 34, ['#6b3a26', '#8c4e37', '#c98a4b', '#e0a868', '#ffd9a4']); if (!open) { R(g, '#e8d8a0', x - 4, y - 12, 8, 30); R(g, '#fff6d0', x - 4, y - 12, 1, 30); R(g, '#fff4e2', x + 7, y + 6, 12, 9); R(g, '#8a5136', x + 9, y + 9, 8, 1); } else { ART.block(g, x - 36, y - 22, 17, 11, ['#6b3a26', '#8c4e37', '#d59257', '#f0bc7f', '#ffd9a4']); ART.block(g, x + 19, y - 22, 17, 11, ['#6b3a26', '#8c4e37', '#d59257', '#f0bc7f', '#ffd9a4']); } };
    const food = (n, x, y) => g.drawImage(MG.props.good(n), 0, 0, 40, 40, Math.round(x) - 15, Math.round(y) - 15, 30, 30), beast = (x, y, hit) => { for (const [d, c] of [[2, K.INK], [0, hit ? '#ffb0a8' : '#8d69d2']]) { C.oval(g, x, y, 24 + d, 20 + d, c); R(g, c, x - 24 - d, y, 48 + d * 2, 18 + d); } for (const q of [-18, 12]) { R(g, K.INK, x + q - 1, y - 27, 8, 12); R(g, '#ffd858', x + q, y - 26, 6, 12); } if (hit) for (const q of [-9, 9]) for (let i = 0; i < 8; i++) { R(g, K.INK, x + q - 4 + i, y - 6 + i, 2, 2); R(g, K.INK, x + q + 3 - i, y - 6 + i, 2, 2); } else for (const q of [-13, 5]) { R(g, '#fff', x + q, y - 6, 9, 9); R(g, K.INK, x + q + 3, y - 3, 4, 5); R(g, K.INK, x + q - 1, y - 9, 11, 3); } R(g, K.INK, x - 10, y + 7, 20, 6); if (!hit) for (const q of [-8, -2, 4]) R(g, '#fff', x + q, y + 7, 3, 3); };
    // the sun's road over the day: a dotted arc from left to right, so morning and evening can't be mixed up
    const day = (k, k2) => { set(k2); for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12); R(g, 'rgba(255,255,255,.75)', CX + Math.cos(a) * 46, 92 - Math.sin(a) * 48, 2, 2); } const a = Math.PI * (1 - k); sun(CX + Math.cos(a) * 46, 92 - Math.sin(a) * 48, 9); };
    const STORY = {
      thirst: [
        [TX('A hot day', 'Hari yang panas'), () => { set('hot'); rays(188, 50, '#fff1a6'); sun(188, 50, 16); me('neck', 'sad', 136); for (const [x, i] of [[112, 0], [160, .5], [118, .8]]) drop(x, 58 + (s.now * 22 + i * 40) % 34); }],
        [TX('A cold can', 'Sekaleng minuman dingin'), () => { set('cool'); me('hold', 'smile'); thing(HX, HY + bob()); for (const [x, y] of [[156, 72], [196, 84], [194, 118]]) spark(x, y); }, 1],
        [TX('It opens with a hiss', 'Kalengnya dibuka, cess'), () => { set('cool'); me('hold', 'shocked'); thing(); for (let i = 0; i < 14; i++) { const k = (s.now * 1.4 + i / 14) % 1, x = HX + Math.sin(i * 5) * 22 * k, y = HY - 20 - 38 * k; C.oval(g, x, y, 4 - 2 * k, 4 - 2 * k, i % 3 ? '#fffaf0' : K.GOLD); } }, 1],
        [TX('Drinking it', 'Diminum'), () => { set('cool'); me('think', 'asleep'); thing(172, 66 + bob(8, 1), -1.05); for (let i = 0; i < 3; i++) C.oval(g, 116 - i * 7, 78 - ((s.now * 18 + i * 9) % 30), 3, 3, '#fff'); }, 1],
        [TX('So refreshing', 'Segar sekali'), () => { set('pop'); rays(CX, 80, '#fff1a6', .5); me('cheer', 'hyped', CX, s.me); thing(CX - 1, 108, 0); for (const [x, y] of [[98, 52], [190, 62], [102, 104], [188, 108]]) spark(x, y + bob(5), K.GOLD, 4); }, 1]
      ],
      tired: [
        [TX('Worn out at night', 'Kelelahan di malam hari'), () => { set('night'); moon(184, 54); me('neck', 'asleep', 136); zed(166, 72 + bob(2)); zed(178, 88 + bob(2, 1), 1); }],
        [TX('An energy drink', 'Sekaleng minuman energi'), () => { set('night'); me('hold', 'smile'); thing(HX, HY + bob()); for (const [x, y] of [[156, 72], [196, 82]]) spark(x, y, K.GOLD); }, 1],
        [TX('It opens with a bang', 'Dibuka, meledak'), () => { set('night'); rays(HX, HY - 20, '#8d69d2', .5); me('hold', 'shocked'); thing(HX, HY + 6); bolt(HX - 12, 66 + bob(12, 1)); bolt(HX + 12, 60 + bob(11, 1)); }, 1],
        [TX('Drinking it', 'Diminum'), () => { set('night'); me('think', 'asleep'); thing(172, 66 + bob(8, 1), -1.05); bolt(104, 84 + bob(9, 1)); }, 1],
        [TX('Full of energy', 'Penuh tenaga'), () => { set('pop'); rays(CX, 80, '#fff1a6', .6); me('flex', 'hyped'); thing(CX - 1, 108); bolt(100, 58 + bob(12, 1)); bolt(188, 58 + bob(11, 1)); }, 1]
      ],
      bag: [
        [TX('A paper bag of groceries', 'Kantong kertas belanjaan'), () => { set('day'); me('hold', 'calm'); food('bread', HX + 6, HY - 17); food('banana', HX - 7, HY - 15); ART.block(g, HX - 17, HY - 10, 34, 34, ['#8c5a34', '#a8704a', '#cf9468', '#e6b68c', '#f6d7b6']); }],
        [TX('The bag rips', 'Kantongnya sobek'), () => { set('dim'); me('shrug', 'shocked'); for (const [x, q] of [[162, -1], [186, 1]]) { ART.block(g, x, 76, 13, 22, ['#8c5a34', '#a8704a', '#cf9468', '#e6b68c', '#f6d7b6']); for (let i = 0; i < 4; i++) R(g, SKY.dim[1], x + (q < 0 ? 10 : 0) + (i % 2) * 1, 78 + i * 5, 3, 3); } food('bread', 168, 104 + bob(6, 3)); food('banana', 188, 110 + bob(7, 3)); }],
        [TX('A new tote bag', 'Tote bag baru'), () => { set('day'); rays(HX, HY, '#fff', .4); me('hold', 'happy'); thing(HX, HY + bob()); for (const [x, y] of [[156, 74], [196, 74]]) spark(x, y, K.GOLD, 3); }, 1],
        [TX('The groceries go in', 'Belanjaan masuk tas'), () => { set('day'); me('hold', 'smile'); food('bread', HX + 9, 62 + bob(4, 5)); food('banana', HX - 9, 72 + bob(4, 5)); thing(HX, HY + 6); for (const y of [80]) for (let i = 0; i < 4; i++) R(g, '#fff', HX - 4 + i, y + i, 9 - i * 2, 1); }, 1],
        [TX('Friends love the bag', 'Teman-teman suka tasnya'), () => { set('dusk'); me('clap', 'hyped', 112, pal); me('hold', 'happy', 150); thing(HX + 4, HY); heart(136, 50 + bob()); heart(188, 58 + bob(5)); }, 1]
      ],
      scent: [
        [TX('Something smells', 'Ada yang bau'), () => { sky('#9db06a', '#b0c07a', '#c4d090', '#7d8a52', '#dbe6a8'); me('crossed', 'pout'); g.fillStyle = '#5d7a2a'; for (const x of [104, 118, 170, 184]) for (let y = 44; y < 100; y++) R(g, '#5d7a2a', x + Math.round(Math.sin(y * .22 + s.now * 5) * 3), y, 3, 1); for (let i = 0; i < 3; i++) { const x = 128 + i * 26 + bob(9 + i, 5), y = 44 + bob(7 + i, 4) + i * 6; R(g, K.INK, x, y, 4, 3); R(g, '#fff', x - 1, y - 2, 2, 2); R(g, '#fff', x + 3, y - 2, 2, 2); } }],
        [TX('A bottle of perfume', 'Sebotol parfum'), () => { set('room'); me('hold', 'smile'); thing(HX, HY + bob()); for (const [x, y] of [[156, 76], [196, 82]]) spark(x, y, '#fff', 3); }, 1],
        [TX('One spray', 'Satu semprotan'), () => { set('room'); me('hold', 'asleep'); thing(HX + 4, HY); for (let i = 0; i < 16; i++) { const k = (s.now * .8 + i / 16) % 1; g.globalAlpha = 1 - k * .7; C.oval(g, HX - 8 - k * 62, HY - 24 - Math.sin(i * 3) * 22 * k, 3 + 4 * k, 3 + 4 * k, i % 2 ? '#ffc6db' : '#fff'); } g.globalAlpha = 1; }, 1],
        [TX('Smelling of flowers', 'Wangi bunga'), () => { set('pop'); me('hair_flip', 'smug'); for (const [x, y, c] of [[102, 54, '#fff'], [186, 50, '#ffd858'], [98, 92, '#ffd858'], [170, 74, '#fff']]) { const Y = y + bob(3); for (const [i, j] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) C.oval(g, x + i, Y + j, 4, 4, c); C.oval(g, x, Y, 2, 2, '#e0447a'); } thing(184, 104); }, 1],
        [TX('Everyone falls in love', 'Semua jatuh cinta'), () => { set('dusk'); me('clap', 'hyped', 112, pal); me('hold', 'smug', 150); thing(HX + 4, HY); heart(118, 48 + bob()); heart(136, 60 + bob(5), 1); heart(188, 58 + bob(4)); }, 1]
      ],
      boss: [
        [TX('A boring rainy day', 'Hari hujan yang membosankan'), () => { set('dim'); me('think', 'bored', 126); ART.block(g, 156, 44, 42, 50, ART.STONE); R(g, '#7f8fc0', 161, 49, 32, 40); R(g, '#e6eaf6', 176, 49, 2, 40); for (let i = 0; i < 9; i++) R(g, '#dbe8ff', 163 + i * 3.4, 50 + (s.now * 60 + i * 17) % 34, 1, 5); }],
        [TX('A new console', 'Konsol baru'), () => { set('room'); me('hold', 'smile'); thing(HX, HY + bob()); for (const [x, y] of [[156, 74], [196, 74]]) spark(x, y, K.GOLD, 3); }, 1],
        [TX('The monster attacks', 'Monster menyerang'), () => { set('night'); me('hold', 'shocked', 116); beast(174, 68 + bob(6, 3)); thing(162, 110 + bob(14, 1)); }, 1],
        [TX('The monster is beaten', 'Monsternya kalah'), () => { set('night'); rays(174, 68, '#ff9d5c', .6); me('hold', 'hyped', 116); beast(174, 70, true); thing(162, 110 + bob(14, 1)); for (const [x, y] of [[146, 48], [196, 50], [192, 96]]) spark(x, y, K.GOLD, 4); }, 1],
        [TX('The trophy', 'Dapat piala'), () => { set('pop'); rays(CX, 70, '#fff1a6', .6); me('cheer', 'hyped'); const y = 46 + bob(5); R(g, K.INK, 101, y - 7, 26, 20); R(g, K.INK, 109, y + 10, 10, 18); R(g, '#f7b92c', 107, y - 5, 14, 16); R(g, '#fff1a6', 108, y - 5, 3, 13); R(g, '#ffd858', 103, y - 4, 3, 9); R(g, '#d98a1c', 122, y - 4, 3, 9); R(g, '#d98a1c', 112, y + 11, 4, 9); R(g, '#f7b92c', 107, y + 20, 14, 6); thing(CX - 1, 108); }, 1]
      ],
      parcel: [
        [TX('A package arrives', 'Paket datang'), () => { set('room'); me('hold', 'smile'); box(HX - 8, HY + 2); }],
        [TX('Opening it', 'Dibuka'), () => { set('room'); rays(HX - 14, HY - 12, '#fff1a6', .7); me('hold', 'shocked'); box(HX - 14, HY + 4, true); for (const [x, y] of [[150, 60], [170, 50], [190, 62]]) spark(x, y + bob(6), K.GOLD, 3); }],
        [TX('The product comes out', 'Produknya keluar'), () => { set('room'); me('hold', 'hyped'); thing(HX - 14, HY - 28 + bob(4, 3)); box(HX - 14, HY + 10, true); }, 1],
        [TX('A selfie with it', 'Selfie bersama produknya'), () => { set('day'); me('selfie', 'wink', 134); thing(112, 104); const f = Math.sin(s.now * 5) > .3; if (f) { g.globalAlpha = .8; spark(180, 64, '#fff', 12); g.globalAlpha = 1; } }, 1],
        [TX('The likes pour in', 'Like berdatangan'), () => { set('pop'); me('heart_hands', 'hyped'); for (let i = 0; i < 7; i++) heart(96 + i * 16 + (i % 2) * 3, 116 - (s.now * 26 + i * 23) % 76, 1 + i % 2); thing(CX - 1, 108); }, 1]
      ],
      crowd: [
        [TX('You have one', 'Kamu punya satu'), () => { set('day'); me('hold', 'smile'); thing(); }, 1],
        [TX('One friend joins', 'Satu teman ikut'), () => { set('day'); me('point', 'shocked', 110, pals[0]); me('hold', 'smile', 150); thing(HX + 4, HY); }, 1],
        [TX('Then two friends', 'Lalu dua teman'), () => { set('dusk'); me('stand', 'hyped', 102, pals[0]); me('stand', 'happy', 188, pals[1]); me('hold', 'happy', 145); thing(CX, 108); }, 1],
        [TX('The whole street', 'Lalu satu jalan'), () => { set('pop'); for (const [x, i] of [[92, 2], [196, 3]]) g.drawImage(s.person(pals[i], 'cheer', 'hyped'), x - 64, 6 + bob(9, 2)); for (const [x, i] of [[118, 0], [172, 1]]) g.drawImage(s.person(pals[i], 'cheer', 'hyped'), x - 64, 2 - bob(8, 2)); me('cheer', 'hyped', 145); thing(CX, 108); for (const x of [104, 184]) heart(x, 46 + bob(5)); }, 1]
      ],
      allday: [
        [TX('Sunrise', 'Matahari terbit'), () => { day(.04, 'dawn'); me('stretch', 'bored', CX); thing(184, 106); }, 1],
        [TX('Noon', 'Siang'), () => { day(.5, 'day'); me('hold', 'happy', CX, s.me); thing(); }, 1],
        [TX('Sunset', 'Matahari terbenam'), () => { day(.97, 'dusk'); me('hips', 'smile', CX); thing(116, 106); }, 1],
        [TX('Night', 'Malam'), () => { set('night'); moon(112, 54); for (const [x, y] of [[134, 44], [176, 50], [192, 68], [98, 78]]) R(g, '#fff6d0', x, y, 2, 2); me('hold', 'smile'); thing(); }, 1],
        [TX('Asleep', 'Tidur'), () => { set('night'); moon(112, 54); me('think', 'asleep', 140); thing(180, 106); zed(166, 62 + bob(2)); zed(182, 50 + bob(2, 1), 3); }, 1]
      ]
    };

    // ---------- the rules ----------
    const ADS = 3, LEN = [3, 4, 4 + (s.a > .45 ? 1 : 0)], order = (() => { const o = shuffle(['parcel', 'crowd', 'allday']).slice(0, 2); o.splice(Math.floor(Math.random() * 3), 0, own); return o; })(), BACK = 1 + Math.floor(Math.random() * 2); let ad = 0, back = false, cards = [], picks = [], take = 1, state = 'pick', k = 0, points = 0, show = null, showT = 0, badges = [], fixed = 0;
    const row = s.el('div', { className: 'ct-shots' }); s.under.append(row); s.icon(ART.prop(shape, hue)); s.cap(TX('Brand deal · ', 'Brand deal · ') + brandName);
    /** A shot at full size; `other` puts another brand's product in it. */
    const paintShot = (c, to) => { const was = g; if (to) g = to; item = c.fake ? rival : [shape, hue]; c.draw(); g = was; };
    const need = () => cards.filter(c => !c.fake).length, title = () => s.title(back ? TX('This ad runs backward: the end comes first', 'Iklan ini mundur: akhirnya duluan') : cards.some(c => c.fake) ? TX(`Put the story in order. One isn’t ${brandName}!`, `Urutkan ceritanya. Ada yang bukan ${brandName}!`) : TX('Tap the pictures in story order', 'Ketuk gambar sesuai urutan cerita'));
    function make() {
      const all = STORY[order[ad]].map(([name, draw, has], i) => ({ name, draw, has, i })), n = Math.min(LEN[ad], all.length), beats = shuffle(all.slice(1, -1)).slice(0, n - 2); // the first and the last beat always stay
      const list = [all[0], ...beats, all[all.length - 1]].sort((a, b) => a.i - b.i); back = ad === BACK; list.forEach((c, i) => { c.at = back ? list.length - 1 - i : i; });
      if (ad > 0) { const c = any(list.filter(c => c.has)); list.push({ ...c, fake: true, at: -1 }); }
      do cards = shuffle(list); while (cards.every((c, i) => c.at === i)); picks = []; fixed = 0; take = 1; state = 'pick'; show = null; title(); s.lcd(`${ad + 1}/${ADS}`);
      row.style.setProperty('--n', cards.length); badges = []; row.replaceChildren(...cards.map((c, i) => { const big = C.canvas(288, 216, 'px'), b = big.getContext('2d'), t = C.canvas(T.w, T.h, 'px'); b.imageSmoothingEnabled = false; paintShot(c, b); t.getContext('2d').drawImage(big, -T.x, -T.y); const n = s.el('span', { className: 'ct-num' }), e = s.el('button', { className: 'btn ct-shot', type: 'button', ariaLabel: TX(`Picture ${i + 1}: ${c.name}${c.fake ? ', with another product' : ''}`, `Gambar ${i + 1}: ${c.name}${c.fake ? ', dengan produk lain' : ''}`) }, t, n); e.onclick = () => tap(i); badges.push([e, n]); return e; })); face();
    }
    const face = () => cards.forEach((c, i) => { const [e, n] = badges[i], p = picks.indexOf(c); n.textContent = c.out ? '✕' : p < 0 ? '' : p + 1; e.className = 'btn ct-shot' + (c.out ? ' out' : p < 0 ? '' : c.lock ? ' lock' : ' on'); e.disabled = !!c.out || !!c.lock || state !== 'pick'; });
    function tap(i) {
      const c = cards[i]; if (!c || state !== 'pick' || s.over || c.out || c.lock) return; const p = picks.indexOf(c); show = c; showT = 0;
      if (p >= 0) { picks[p] = undefined; while (picks.length && !picks[picks.length - 1]) picks.pop(); show = null; C.sfx('tick'); return face(); }
      if (c.fake) { c.out = true; points -= .12; C.sfx('bad'); s.say(TX('Wrong product!', 'Produknya salah!'), 'poor', 1); return face(); }
      let q = 0; while (picks[q]) q++; picks[q] = c; C.sfx('shutter'); if (picks.filter(Boolean).length === need()) { state = 'roll'; k = 0; s.run(false); s.say(take > 1 ? TX('Take ', 'Take ') + take + '!' : TX('Action!', 'Action!'), '', .5); } face();
    }
    cards.length = 0; s.key(['1', '2', '3', '4', '5', '6'], q => tap(+q - 1)); s.tap(() => { if (state === 'pick' && show) show = null; });
    const STEP = .55, right = () => picks.every((c, i) => c && c.at === i);
    function cut() {
      if (right()) { points += take === 1 ? 1 : take === 2 ? .7 : .45; state = 'wrap'; k = 0; s.run(false); C.sfx('good'); s.burst(144, 110, [K.GOLD, '#fff', '#ff9abf'], 24, 160); s.say(take === 1 ? TX('One take! They love it', 'Sekali take! Mereka suka') : TX('That’s the one', 'Nah, yang ini'), 'great', 1.1); show = null; return; }
      // the right ones stay; the rest go back
      take++; C.sfx('bad'); s.say(TX('Cut! Fix the order', 'Cut! Betulkan urutannya'), 'poor', 1); picks = picks.map((c, i) => { if (c.at === i) { c.lock = true; return c; } return undefined; }); while (picks.length && !picks[picks.length - 1]) picks.pop(); state = 'pick'; s.run(true); show = null; face();
    }
    const finish = () => { const n = clamp(points / ADS, 0, 1); s.end(ad >= ADS ? n * (.85 + .15 * Math.min(1, s.left / (s.limit * .4))) : n * .85, ad >= ADS ? n > .9 ? TX('They want to sign you again!', 'Mereka ingin mengontrakmu lagi!') : TX('The client is happy', 'Kliennya senang') : TX(`${ad} of ${ADS} ads made`, `${ad} dari ${ADS} iklan jadi`), { ads: ad }); };
    const setUp = () => { // between pictures: you, the client and the star of the ad
      s.bg(.12); const won = state === 'wrap' || ad >= ADS; s.draw(s.me, won ? 'cheer' : 'think', won ? 'hyped' : 'calm', 74, 200); s.draw(pal, won ? 'clap' : 'crossed', won ? 'happy' : 'smug', 214, 200); g.fillStyle = 'rgba(28,18,52,.28)'; g.beginPath(); g.ellipse(144, 200, 24, 4, 0, 0, 7); g.fill(); g.drawImage(MG.props.stool(), 144 - 17, 200 - 40); item = [shape, hue]; thing(144, 146 + (won ? -Math.abs(bob(8, 6)) : 0)); spark(162, 128, '#fff', Math.floor(s.now * 2) % 3 ? 1 : 3);
      if (!won) { MG.props.bubble(g, 176, 6, 52, 34, 212); for (let i = 0; i < 3; i++) { R(g, i === 0 ? '#ff9d5c' : i === 1 ? '#86c5f3' : '#ff9abf', 182 + i * 14, 13, 11, 18); R(g, '#fff', 185 + i * 14, 18 - (i === 2 ? 2 : 0), 5, 5); R(g, '#454569', 185 + i * 14, 24, 5, 7); } }
    };
    make();
    return {
      frame(dt) { showT += dt; if (s.over) return; if (state === 'roll') { k += dt; const i = Math.floor((k - .35) / STEP); if (i >= picks.length) cut(); else if (i >= 0 && show !== picks[i]) { show = picks[i]; showT = 0; if (picks[i].at === i) K.note(i * 2 + (back ? 0 : 2), .3); else { C.sfx('bad'); s.bump(4); } K.drum('kick'); } } else if (state === 'wrap' && (k += dt) > 1.1) { ad++; if (ad >= ADS) finish(); else { s.run(true); make(); } } },
      paint(g0) {
        g = g0; if (!show) setUp(); else { paintShot(show); // the picture, in a viewfinder
          g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, a, b] of [[8, 8, 1, 1], [280, 8, -1, 1], [8, 194, 1, -1], [280, 194, -1, -1]]) { g.fillRect(x - (a < 0 ? 14 : 0), y - (b < 0 ? 2 : 0), 14, 2); g.fillRect(x - (a < 0 ? 2 : 0), y - (b < 0 ? 14 : 0), 2, 14); } if (Math.floor(s.now * 2) % 2 && state === 'roll') C.oval(g, 22, 22, 4, 4, '#ff5a4a');
          if (show.fake) { for (let i = 0; i < 44; i++) for (const q of [i, 43 - i]) { R(g, K.INK, HX - 24 + q, HY - 23 + i, 7, 3); } for (let i = 0; i < 44; i++) for (const q of [i, 43 - i]) R(g, '#ff5a4a', HX - 23 + q, HY - 23 + i, 5, 2); } }
        if (back && state !== 'wrap') { K.panel(g, 8, 8, 40, 20, '#cf1762', '#ff9abf'); for (const q of [14, 28]) { for (let i = 0; i < 6; i++) R(g, '#fff', q + i * 2, 18 - i, 2, i * 2 + 1); } }
        const n = need(), w = n * 22 + 6, x = Math.round(144 - w / 2); K.panel(g, x, 199, w, 15, '#1d1a33', '#454569'); for (let i = 0; i < n; i++) { const c = picks[i], at = state === 'roll' ? Math.floor((k - .35) / STEP) : -1, ok = c && (c.lock || state === 'wrap' || (state === 'roll' && i <= at && c.at === i)), no = c && state === 'roll' && i <= at && c.at !== i; R(g, ok ? K.GREEN : no ? K.RED : c ? K.GOLD : '#454569', x + 6 + i * 22, 203, 16, 7); if (c) R(g, 'rgba(255,255,255,.5)', x + 6 + i * 22, 203, 16, 1); }
      },
      /** Every picture of this brand's stories, for a test sheet. */
      all: () => Object.fromEntries(order.map(n => [n, STORY[n].map(([, draw]) => { const big = C.canvas(288, 216, 'px'), c = C.canvas(T.w, T.h, 'px'); big.getContext('2d').imageSmoothingEnabled = false; paintShot({ draw }, big.getContext('2d')); c.getContext('2d').drawImage(big, -T.x, -T.y); return c; })])),
      timeout: finish, tap, peek: () => ({ ad, state, take, points, story: order[ad], cards: cards.map(c => ({ at: c.at, fake: !!c.fake, out: !!c.out, lock: !!c.lock, picked: picks.includes(c) })) })
    };
  });
})(window);
