// Push Your Luck (job: Casino promo). Turn prize cards for the crowd's pot. The first trouble card is a warning, the
// second takes the pot. Bank whenever you like. You always see what is left in the deck. SAFE TO EDIT.
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const MG = root.MiniGames, C = MG.core, K = MG.kit, ART = MG.art, { shuffle, clamp } = C, CW = 34, CH = 48;
  // the table: a padded wooden rail with brass studs round green felt, and one gold line
  const felt = () => ART.keep('felt', 284, 126, g => { const R = ART.r; ART.block(g, 0, 0, 284, 126, ART.WOOD); ART.speck(g, 4, 3, 276, 5, [ART.WOOD[1], ART.WOOD[4]], 26, 3, 9, 1); R(g, K.INK, 8, 8, 268, 110); R(g, '#177266', 9, 9, 266, 108); R(g, '#0d4f4c', 9, 9, 266, 4); R(g, '#13605a', 9, 13, 266, 2); ART.speck(g, 10, 15, 264, 100, ['#1f8574', '#13605a'], 420, 8, 2, 1); g.fillStyle = '#d9b45a'; for (const [x, y, w, h] of [[16, 19, 252, 1], [16, 92, 252, 1], [14, 21, 1, 70], [269, 21, 1, 70]]) g.fillRect(x, y, w, h); for (const [x, y] of [[15, 20], [268, 20], [15, 91], [268, 91]]) g.fillRect(x, y, 1, 1); for (let x = 20; x < 270; x += 27) { R(g, '#8c4e37', x, 4, 3, 3); R(g, '#ffd858', x, 3, 3, 3); R(g, '#fff1a6', x, 3, 1, 1); } });
  const back = () => ART.keep('back', CW, CH, g => { const R = ART.r; K.panel(g, 0, 0, CW, CH, '#fffaf0', '#fff'); R(g, '#6d102c', 4, 4, CW - 8, CH - 8); R(g, '#a31b38', 5, 5, CW - 10, CH - 10); for (let y = 0; y < CH - 12; y++) for (let x = 0; x < CW - 12; x++) if ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) R(g, '#d33344', 6 + x, 6 + y, 1, 1); C.oval(g, 17, 24, 8, 8, '#6d102c'); C.oval(g, 17, 24, 7, 7, '#f7b92c'); K.shape(g, 1, 17.5, 24, '#a85a10', 1); });
  K.game('pushYourLuck', {
    id: 'luck', name: TX('Push Your Luck', 'Adu Nasib'), time: 40, cap: TX('Casino promo', 'Promo kasino'),
    how: TX('Turn cards to grow the pot, and bank it before you lose it. The first trouble card is a warning. The second takes most of the pot.', 'Buka kartu untuk menambah pot, lalu simpan sebelum hilang. Kartu sial pertama hanya peringatan. Yang kedua mengambil hampir seluruh pot.'),
    tips: [TX('The strip shows what’s still in the deck.', 'Strip di bawah menunjukkan kartu yang masih ada di tumpukan.'), TX('After a warning, every card pays 2 extra.', 'Setelah peringatan, setiap kartu memberi tambahan 2.'), TX('A ×2 doubles the pot, so it’s worth more late in a hand.', '×2 menggandakan pot, jadi makin akhir makin menguntungkan.')]
  }, s => {
    const HANDS = 3, PAR = 46; let hand = 0, deck = [], table = [], pot = 0, bad = 0, total = 0, wait = 0, flip = 0, lost = 0, state = 'play';
    const draw = s.button(TX('Turn a card', 'Buka kartu'), turn, 'pri big', [' ', 'Enter']), bank = s.button(TX('Bank it', 'Simpan'), cash, 'big', ['b', 'B']);
    const deal = () => { hand++; deck = shuffle([1, 2, 2, 3, 3, 4, 5, 'x2', 'x2', 'bad', 'bad', ...(s.a > .4 ? ['bad'] : [3, 'bad'])]); while (typeof deck[deck.length - 1] !== 'number') deck = shuffle(deck); table = []; pot = bad = 0; state = 'play'; s.title(TX(`Hand ${hand} of ${HANDS}`, `Ronde ${hand} dari ${HANDS}`)); face(); };
    const face = () => { bank.textContent = pot ? TX(`Bank ${pot}`, `Simpan ${pot}`) : TX('Bank it', 'Simpan'); bank.disabled = !pot || state !== 'play'; draw.disabled = state !== 'play' || !deck.length; s.lcd(total); };
    function turn() {
      if (state !== 'play' || wait > 0 || !deck.length) return; const c = deck.pop(); table.push(c); flip = 0; C.sfx('shutter'); const x = 40 + (table.length - 1) % 7 * 36;
      if (c === 'bad') { bad++; if (bad > 1) { const kept = Math.floor(pot / 4); total += kept; lost = pot; pot = 0; state = 'lost'; wait = 1.3; C.sfx('bad'); s.bump(6); s.burst(144, 150, ['#ffd858', '#f7b92c', '#a4aac9'], 26, 150); s.say(kept ? TX(`Busted! You keep ${kept}`, `Hangus! Sisa ${kept}`) : TX('Busted!', 'Hangus!'), 'poor', 1.2); } else { C.sfx('call'); s.say(TX('First warning', 'Peringatan pertama'), '', .9); } } else if (c === 'x2') { pot = pot * 2 + (bad ? 2 : 0); C.sfx('good'); s.pop(TX('x2!', 'x2!'), x, 184); } else { const up = c + (bad ? 2 : 0); pot += up; K.note(table.length); s.pop('+' + up, x, 184, bad ? K.GOLD : '#fff'); }
      if (!deck.some(x => x !== 'bad') && state === 'play') cash(); face();
    }
    function cash() { if (state !== 'play' || !pot) return; total += pot; state = 'banked'; wait = .9; C.sfx('good'); s.burst(72, 60, [K.GOLD, '#fff1a6', '#f7b92c'], 20, 120); s.say(TX(`+${pot} banked`, `+${pot} disimpan`), pot >= 14 ? 'great' : '', .9); face(); }
    const finish = () => { if (state === 'play') total += pot; const k = total / PAR; s.end(k < .5 ? k : Math.min(1, .5 + (k - .5) * .8), k >= .9 ? TX('High roller!', 'Sultan!') : k >= .5 ? TX('You left with more than you came with', 'Pulang membawa untung') : TX('The house wins', 'Bandar yang menang'), { total }); };
    const card = (g, c, x, y, open = 1) => {
      const w = Math.max(2, Math.round(CW * open)); x = Math.round(x + (CW - w) / 2); if (c === null) { g.drawImage(back(), x, y, w, CH); return; }
      g.fillStyle = 'rgba(8,30,34,.45)'; g.fillRect(x + 3, y + 4, w, CH - 1); K.panel(g, x, y, w, CH, c === 'bad' ? '#2e2c4d' : c === 'x2' ? '#ffd858' : '#fffaf0', '#fff'); if (open < .8) return; g.fillStyle = c === 'bad' ? '#63668c' : c === 'x2' ? '#d98a1c' : '#e8b9a0'; g.fillRect(x + 4, y + 5, w - 9, 1); g.fillRect(x + 4, y + CH - 7, w - 9, 1); g.fillRect(x + 4, y + 5, 1, CH - 12); g.fillRect(x + w - 6, y + 5, 1, CH - 12);
      if (c === 'bad') { C.oval(g, x + 17, y + 21, 10, 9, '#a4aac9'); C.oval(g, x + 16, y + 20, 9, 8, '#f0f3fb'); g.fillStyle = '#e6eaf6'; g.fillRect(x + 11, y + 28, 12, 7); g.fillStyle = '#a4aac9'; g.fillRect(x + 21, y + 28, 2, 7); g.fillStyle = K.INK; g.fillRect(x + 11, y + 19, 4, 5); g.fillRect(x + 19, y + 19, 4, 5); g.fillRect(x + 14, y + 31, 1, 4); g.fillRect(x + 18, y + 31, 1, 4); }
      else { g.font = '700 16px Silkscreen, monospace'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = K.INK; g.fillText(c === 'x2' ? '×2' : c, x + 18, y + 21); g.textAlign = 'left'; if (c !== 'x2') for (let i = 0; i < c; i++) { const cx = x + 17 + (i % 3 - (Math.min(3, c - (i > 2 ? 3 : 0)) - 1) / 2) * 8, cy = y + 30 + Math.floor(i / 3) * 8; g.fillStyle = '#d98a1c'; g.fillRect(cx - 3, cy - 3, 6, 6); g.fillStyle = '#ffd858'; g.fillRect(cx - 2, cy - 2, 4, 4); g.fillStyle = '#fffbe0'; g.fillRect(cx - 2, cy - 2, 2, 1); } else K.shape(g, 1, x + 17, y + 33, '#a85a10', 1); }
    };
    deal();
    return {
      frame(dt) { flip = Math.min(1, flip + dt * (bad && flip < .5 ? 2.6 : 7)); if (!s.over && wait > 0 && (wait -= dt) <= 0) { if (hand >= HANDS) finish(); else deal(); } },
      paint(g) {
        s.bg(.1); const x0 = 18; s.draw(s.me, state === 'lost' ? 'shrug' : state === 'banked' ? 'cheer' : bad ? 'think' : 'present', state === 'lost' ? 'shocked' : state === 'banked' ? 'hyped' : bad ? 'neutral' : 'happy', 72, 202); s.draw(s.cast[0].look, state === 'lost' ? 'clap' : 'crossed', state === 'lost' ? 'smug' : 'calm', 216, 202);
        g.drawImage(felt(), 2, 90);
        table.forEach((c, i) => { const k = i === table.length - 1 ? flip : 1; card(g, k < .5 ? null : c, x0 + i % 7 * 36, 104 + Math.floor(i / 7) * 34, k < .5 ? 1 - k * 2 : k * 2 - 1); });
        // the pot, as a pile of coins that grows on the felt
        const coins = Math.min(30, state === 'lost' ? 0 : pot); for (let i = 0; i < coins; i++) { const col = i % 10, x = 250 - (col % 5) * 12 - (col > 4 ? 6 : 0), y = 180 - Math.floor(i / 10) * 4 - (col > 4 ? 5 : 0); if (table.length > 10) break; C.oval(g, x, y, 6, 3, K.INK); C.oval(g, x, y - 1, 5, 2, i % 3 ? '#f7b92c' : '#ffd858'); g.fillStyle = '#fff1a6'; g.fillRect(x - 3, y - 2, 3, 1); }
        // what is left in the deck, trouble last
        const rest = [...deck].sort((a, b) => (a === 'bad') - (b === 'bad') || (a === 'x2') - (b === 'x2') || a - b); g.fillStyle = 'rgba(13,30,40,.55)'; g.fillRect(12, 188, 264, 17); rest.forEach((c, i) => { const x = 18 + i * 19; g.fillStyle = c === 'bad' ? K.RED : c === 'x2' ? K.GOLD : '#fffaf0'; g.fillRect(x, 190, 16, 13); g.fillStyle = c === 'bad' ? '#fff' : K.INK; g.font = '700 10px Silkscreen, monospace'; g.textAlign = 'center'; g.fillText(c === 'bad' ? '!' : c === 'x2' ? '×2' : c, x + 8.5, 200); g.textAlign = 'left'; });
      },
      timeout: finish, peek: () => ({ hand, deck: [...deck], pot, bad, total, state, wait }), turn, cash
    };
  });
})(window);
