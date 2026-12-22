// Push Your Luck (job: Casino promo). Turn prize cards for the crowd's pot. The first trouble card is a warning, the
// second takes the pot. Bank whenever you like. You always see what is left in the deck. SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { shuffle, clamp } = C, CW = 34, CH = 48;
  K.game('pushYourLuck', {
    id: 'luck', name: 'Push Your Luck', time: 40, cap: 'Casino promo',
    how: 'Turn cards to grow the pot, and bank it before it goes. The first trouble card is a warning; the second takes everything.',
    tips: ['The strip shows what is still in the deck.', 'A ×2 doubles the pot, so the end of a hand is worth the most.', 'Three hands. The house pays for nerve.']
  }, s => {
    const HANDS = 3, PAR = 42; let hand = 0, deck = [], table = [], pot = 0, bad = 0, total = 0, wait = 0, flip = 0, state = 'play';
    const draw = s.button('Turn a card', turn, 'pri big', [' ', 'Enter']), bank = s.button('Bank it', cash, 'big', ['b', 'B']);
    const deal = () => { hand++; deck = shuffle([1, 2, 2, 3, 3, 4, 5, 'x2', 'x2', 'bad', 'bad', ...(s.a > .4 ? ['bad'] : [3, 'bad'])]); table = []; pot = bad = 0; state = 'play'; s.title(`Hand ${hand} of ${HANDS}`); face(); };
    const face = () => { bank.textContent = pot ? `Bank ${pot}` : 'Bank it'; bank.disabled = !pot || state !== 'play'; draw.disabled = state !== 'play' || !deck.length; s.lcd(total); };
    function turn() {
      if (state !== 'play' || wait > 0 || !deck.length) return; const c = deck.pop(); table.push(c); flip = 0; C.sfx('shutter'); const x = 40 + (table.length - 1) % 7 * 36;
      if (c === 'bad') { bad++; if (bad > 1) { pot = 0; state = 'lost'; wait = 1.2; C.sfx('bad'); s.say('Busted!', 'poor', 1.1); } else { C.sfx('call'); s.say('First warning', '', .9); } } else if (c === 'x2') { pot *= 2; C.sfx('good'); s.pop('x2!', x, 184); } else { pot += c; C.sfx('clue'); s.pop('+' + c, x, 184); }
      if (!deck.some(x => x !== 'bad') && state === 'play') cash(); face();
    }
    function cash() { if (state !== 'play' || !pot) return; total += pot; state = 'banked'; wait = .9; C.sfx('good'); s.say(`+${pot} banked`, pot >= 14 ? 'great' : '', .9); face(); }
    const finish = () => { if (state === 'play') total += pot; const k = total / PAR; s.end(k < .5 ? k : Math.min(1, .5 + (k - .5) * .8), k >= .9 ? 'High roller!' : k >= .4 ? 'You walked away up' : 'The house wins', { total }); };
    const card = (g, c, x, y, open = 1) => {
      const w = Math.max(2, Math.round(CW * open)); x = Math.round(x + (CW - w) / 2); if (c === null) { K.panel(g, x, y, w, CH, '#a31b38', '#f25d5a'); g.fillStyle = '#f7b92c'; g.fillRect(x + 6, y + 8, w - 12, CH - 16); g.fillStyle = '#a31b38'; g.fillRect(x + 8, y + 10, w - 16, CH - 20); return; }
      K.panel(g, x, y, w, CH, c === 'bad' ? '#2e2c4d' : c === 'x2' ? '#ffd858' : '#fffaf0', '#fff'); if (open < .8) return;
      if (c === 'bad') { C.oval(g, x + 17, y + 21, 10, 9, '#e6eaf6'); g.fillStyle = '#e6eaf6'; g.fillRect(x + 11, y + 28, 12, 7); g.fillStyle = K.INK; g.fillRect(x + 11, y + 19, 4, 5); g.fillRect(x + 19, y + 19, 4, 5); g.fillRect(x + 14, y + 31, 1, 4); g.fillRect(x + 18, y + 31, 1, 4); }
      else { g.font = '700 16px Silkscreen, monospace'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = K.INK; g.fillText(c === 'x2' ? '×2' : c, x + 18, y + 21); g.textAlign = 'left'; if (c !== 'x2') for (let i = 0; i < c; i++) { const cx = x + 17 + (i % 3 - (Math.min(3, c - (i > 2 ? 3 : 0)) - 1) / 2) * 8, cy = y + 30 + Math.floor(i / 3) * 8; g.fillStyle = '#d98a1c'; g.fillRect(cx - 3, cy - 3, 6, 6); g.fillStyle = '#ffd858'; g.fillRect(cx - 2, cy - 2, 4, 4); } else K.shape(g, 1, x + 17, y + 33, '#a85a10', 1); }
    };
    deal();
    return {
      frame(dt) { flip = Math.min(1, flip + dt * 7); if (!s.over && wait > 0 && (wait -= dt) <= 0) { if (hand >= HANDS) finish(); else deal(); } },
      paint(g) {
        s.bg(.1); const x0 = 18; s.draw(s.me, state === 'lost' ? 'shrug' : state === 'banked' ? 'cheer' : bad ? 'think' : 'present', state === 'lost' ? 'shocked' : state === 'banked' ? 'hyped' : bad ? 'neutral' : 'happy', 72, 202); s.draw(s.cast[0].look, state === 'lost' ? 'clap' : 'crossed', state === 'lost' ? 'smug' : 'calm', 216, 202);
        K.panel(g, 4, 92, 280, 122, '#177266', '#5bcaa9'); g.strokeStyle = '#5bcaa9'; g.lineWidth = 1; g.strokeRect(10.5, 98.5, 267, 109);
        table.forEach((c, i) => { const k = i === table.length - 1 ? flip : 1; card(g, k < .5 ? null : c, x0 + i % 7 * 36, 104 + Math.floor(i / 7) * 34, k < .5 ? 1 - k * 2 : k * 2 - 1); });
        // what is left in the deck, trouble last
        const rest = [...deck].sort((a, b) => (a === 'bad') - (b === 'bad') || (a === 'x2') - (b === 'x2') || a - b); g.fillStyle = 'rgba(13,30,40,.55)'; g.fillRect(12, 188, 264, 17); rest.forEach((c, i) => { const x = 18 + i * 19; g.fillStyle = c === 'bad' ? K.RED : c === 'x2' ? K.GOLD : '#fffaf0'; g.fillRect(x, 190, 16, 13); g.fillStyle = c === 'bad' ? '#fff' : K.INK; g.font = '700 10px Silkscreen, monospace'; g.textAlign = 'center'; g.fillText(c === 'bad' ? '!' : c === 'x2' ? '×2' : c, x + 8.5, 200); g.textAlign = 'left'; });
      },
      timeout: finish, peek: () => ({ hand, deck: [...deck], pot, bad, total, state, wait }), turn, cash
    };
  });
})(window);
