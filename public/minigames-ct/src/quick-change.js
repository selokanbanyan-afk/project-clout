// Quick Change (content: Outfit transition). Our own game in the package's style: core.js helpers, the rig, the
// package's CSS. A beat counts in; the creator makes a move (a clap, a jump, a half-turn, a hand over the lens) and
// you cut on the exact moment the move peaks. A clean cut swaps one outfit for the next without a seam.
// Five transitions, each a little faster than the last; the last one counts double. Each starts in the outfit the last
// one ended in. SAFE TO EDIT (it is not the package).
(function (root) {
  const TX = root.CT_TX || (en => en); // both languages: TX('English', 'Indonesian')
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, K = MG.kit, { el, clamp, rnd, any, shuffle } = C;
  const W = 288, H = 216, SX = 76, FEET = 206, MID = W / 2;

  // Each move: its name on the card, its pose before the peak, the pose it peaks in, and the pose that follows the cut.
  const MOVES = {
    clap: { name: TX('On the clap', 'Pas tepuk tangan'), cue: TX('Hands meet', 'Tangan bertemu'), from: 'cheer', peak: 'clap', after: ['model', 'smug'] },
    jump: { name: TX('At the top of the jump', 'Di puncak lompatan'), cue: TX('Highest point', 'Titik tertinggi'), from: 'stand', peak: 'jump', after: ['hair_flip', 'wink'] },
    spin: { name: TX('On the half-turn', 'Pas setengah putaran'), cue: TX('Facing sideways', 'Menghadap samping'), from: 'stand', peak: 'stand', after: ['over_shoulder', 'smile'] },
    lens: { name: TX('Hand on the lens', 'Tangan di lensa'), cue: TX('Screen goes dark', 'Layar jadi gelap'), from: 'stand', peak: 'point', after: ['hips', 'smug'] }
  };
  // Clothes from the recurring cast, worn over the player's own body, when the game is given no outfits (test pages).
  const SLOTS = ['top', 'outer', 'bottom', 'dress', 'shoes', 'socks', 'hat', 'neck', 'apron', 'glasses'];
  const dressAs = (me, who) => { const c = { ...me }; for (const k of SLOTS) delete c[k]; for (const k of SLOTS) if (who[k]) c[k] = who[k]; return c; };

  MG.quickChange = {
    id: 'change', name: TX('Quick Change', 'Ganti Cepat'),
    how: TX('Count the beat and press Cut right at the peak of the move: the clap, the top of the jump, the half-turn or the hand on the lens. One outfit becomes the next.', 'Ikuti ketukan dan tekan Potong tepat di puncak gerakan: tepuk tangan, titik tertinggi lompatan, setengah putaran, atau tangan di lensa. Outfit akan langsung berganti.'),
    tips: [TX('Cut on the beat with the gold light. Listen for the drum.', 'Potong di ketukan berlampu emas. Dengarkan drumnya.'), TX('It gets faster, and the last cut counts double.', 'Makin lama makin cepat, dan potongan terakhir bernilai dobel.'), TX('If you cut early or late, everyone can see the edit.', 'Jika terlalu cepat atau terlambat, semua orang bisa melihat editannya.')],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), S = CT.styles.neon, N = 5;
      const looks = (o.outfits && o.outfits.length > 1 ? o.outfits : [me, ...shuffle(Object.values(C.cast)).map(p => dressAs(me, p.look))]).slice(0, N + 1);
      while (looks.length < N + 1) looks.push(looks[looks.length % 2]);
      let BEAT = .6 - .12 * a; const B0 = BEAT, WIN = .05 + .04 * (1 - a), SPAN = .3, BLIND = a >= .45;

      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), buf = C.canvas(S.canvas[0], S.canvas[1]), bg = buf.getContext('2d');
      const word = el('div', { className: 'word top', ariaLive: 'polite' }), flash = el('div', { className: 'flash' }), stage = el('div', { className: 'stage edit' }, view, flash, word);
      view.setAttribute('role', 'img'); view.setAttribute('aria-label', TX('Your outfit transition, being filmed', 'Transisi outfit-mu, sedang direkam'));
      const title = el('b'), cue = el('span', { className: 'cap' }), where = el('span', { className: 'lcd' });
      const pips = el('div', { className: 'ct-beats', ariaHidden: 'true' }, Array.from({ length: 8 }, () => el('i')));
      const tray = el('div', { className: 'tray' }, Array.from({ length: N }, (_, i) => el('div', { className: 'polaroid empty' }, el('span', { text: i + 1 }))));
      const btn = el('button', { className: 'btn pri big', id: 'change-cut', text: TX('Cut', 'Potong') });
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief slim' }, el('div', {}, el('span', { className: 'cap', text: TX('Outfit transition', 'Transisi outfit') }), title, cue, pips), where), stage, el('div', { className: 'under' }, tray, btn)));

      const order = shuffle(Object.keys(MOVES)); while (order.length < N) order.push(any(Object.keys(MOVES).filter(m => m !== order[order.length - 1])));
      let scene = null, n = -1, t = 0, hit = 0, beat = -1, cutAt = null, state = 'load', wait = 0, shake = 0, frozen = 0, look = 0, drawn = -1; const rounds = [];

      // The peak lands on the 8th beat (or the 7th, later on). The move takes the two beats before it.
      function next() {
        n++; if (n >= N) return finish();
        BEAT = B0 * .92 ** n; const peakBeat = n ? any([3, 4, 5]) : 6; t = 0; hit = peakBeat * BEAT; beat = -1; cutAt = null; state = 'play'; look = n;
        const m = MOVES[order[n]]; title.textContent = n === N - 1 ? TX('Last one, double! ', 'Terakhir, dobel! ') + m.name : m.name; cue.textContent = m.cue; where.textContent = `${n + 1}/${N}`; word.className = 'word top';
        [...pips.children].forEach((p, i) => { p.className = i === peakBeat ? 'peak' : ''; p.textContent = ''; p.style.visibility = i > peakBeat ? 'hidden' : ''; });
      }
      const u = () => (t - (hit - 2 * BEAT)) / (2 * BEAT);   // 0 when the move starts, 1 at the peak
      const smooth = k => k * k * (3 - 2 * k);

      // The creator, as the move has them at time t, in look i
      function figure(i, pose, face, from, k) {
        let s = CT.solve(S, looks[i], pose, t); if (from && k < 1) s = CT.mix(CT.solve(S, looks[i], from, t), s, smooth(clamp(k, 0, 1)));
        const r = CT.render(looks[i], { style: 'neon', skeleton: s, expression: face, blink: t % 3.7 < .12 }); bg.putImageData(new ImageData(r.data, r.width, r.height), 0, 0); return buf;
      }
      function paint() {
        const m = MOVES[order[Math.min(n, N - 1)]], k = u(), after = cutAt != null, i = after ? look + 1 : look; let dx = 0, dy = 0, sx = 1, scale = 1, pose = 'stand', face = 'calm', from = null, mk = 1;
        if (k < 0) { pose = Math.floor(t / BEAT) % 2 ? 'bopA' : 'bopB'; face = 'smile'; }
        else if (order[n] === 'clap') { pose = k < 1 ? m.peak : m.after[0]; from = k < 1 ? m.from : null; mk = k; face = k < 1 ? 'hyped' : m.after[1]; }
        else if (order[n] === 'jump') { const up = clamp((k - .35) / 1.3, 0, 1); dy = k < .35 ? Math.round(5 * Math.sin(k / .35 * Math.PI)) : -Math.round(34 * Math.sin(up * Math.PI)); pose = up > 0 && up < 1 ? 'jump' : k < 1 ? 'stand' : m.after[0]; face = up > 0 && up < 1 ? 'hyped' : k < 1 ? 'calm' : m.after[1]; }
        else if (order[n] === 'spin') { const ang = k < 1 ? Math.PI / 2 * k * k : Math.min(Math.PI, Math.PI / 2 + (k - 1) * 3); sx = Math.cos(ang); pose = k < 1.4 ? 'stand' : m.after[0]; face = k < 1.4 ? 'smug' : m.after[1]; }
        else if (order[n] === 'lens') { scale = 1 + .28 * clamp(k, 0, 1) - .28 * clamp((k - 1) * 2, 0, 1); pose = k < 1 ? 'point' : m.after[0]; from = k < 1 ? 'stand' : null; mk = k * 2; face = k < 1 ? 'wink' : m.after[1]; }
        if (k > 2.2) { pose = m.after[0]; face = m.after[1]; }
        if (shake > 0) dx = Math.round(Math.sin(t * 90) * 6 * shake);
        g.save(); g.drawImage(scene, -SX + dx, 0);
        const fig = figure(i, pose, face, from, mk), w = Math.max(1, Math.abs(sx) * S.canvas[0] * scale);
        C.shadow(g, MID + dx, FEET, 22);
        g.translate(MID + dx, FEET + dy); g.scale(sx < 0 ? -w / S.canvas[0] : w / S.canvas[0], scale); g.drawImage(fig, -S.cx, -S.ground); g.restore();
        if (order[n] === 'lens' && k > .3) { const c = clamp(Math.min((k - .3) / .7, (1.6 - k) / .6), 0, 1), skin = looks[i].skin || '#e9a981'; if (c > 0) { C.oval(g, MID + 10, H + 20 - c * (H * .55), 40 + 200 * c, 30 + 170 * c, '#2d2438'); C.oval(g, MID + 10, H + 20 - c * (H * .55), 36 + 196 * c, 26 + 166 * c, skin); g.fillStyle = '#1b1433'; g.globalAlpha = .82 * c * c * c; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } }
        if (order[n] === 'clap' && Math.abs(k - 1) < .06) { g.fillStyle = '#ffe14d'; for (const [x, y] of [[-14, -6], [14, -6], [0, -16], [-10, 8], [10, 8]]) g.fillRect(MID + x - 1, FEET - 112 + y - 1, 3, 3); }
      }
      function lights() {
        const b = Math.floor(t / BEAT); if (b === beat || b > 7) return; beat = b; if (t < hit + .02) K.drum(pips.children[b].classList.contains('peak') ? 'snare' : b % 2 ? 'hat' : 'kick');
        [...pips.children].forEach((p, i) => { const peak = p.classList.contains('peak'); p.className = (peak ? 'peak' : '') + (i === b && (!BLIND || b < 2) ? ' on' : '') + (BLIND && i >= 2 && !peak ? ' blind' : ''); });
      }
      function photo(i0, i1) {   // before | after, side by side
        const c = C.canvas(64, 96, 'px'), q = c.getContext('2d'), k = .55; q.drawImage(scene, SX + MID - 32 / k, FEET + 4 / k - 96 / k, 64 / k, 96 / k, 0, 0, 64, 96);
        for (const [i, x0] of [[i0, 0], [i1, 32]]) { const r = CT.render(looks[i], { style: 'neon', pose: i === i1 ? MOVES[order[n]].after[0] : 'stand', expression: i === i1 ? MOVES[order[n]].after[1] : 'calm', t: 0 }); bg.putImageData(new ImageData(r.data, r.width, r.height), 0, 0); q.save(); q.beginPath(); q.rect(x0, 0, 32, 96); q.clip(); q.drawImage(buf, 32 - S.cx * k, 92 - S.ground * k, S.canvas[0] * k, S.canvas[1] * k); q.restore(); }
        q.fillStyle = '#fff'; q.fillRect(31, 0, 2, 96); return c;
      }
      function cut() {
        if (state !== 'play' || cutAt != null) return;
        if (u() < -.15) { word.textContent = TX('Wait for the move', 'Tunggu gerakannya'); word.className = 'word top show poor'; C.sfx('bad'); return; }
        cutAt = t; const err = t - hit, e = Math.abs(err), score = e <= WIN ? 1 : clamp(1 - (e - WIN) / SPAN, 0, 1);
        C.sfx('shutter'); if (score >= .8) { flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go'); } else shake = 1;
        settle(score, e <= WIN ? TX('Seamless!', 'Mulus sekali!') : e < WIN + .07 ? TX('Smooth cut', 'Potongan halus') : err < 0 ? TX('Too early', 'Belum!') : TX('Too late', 'Telat'));
      }
      function settle(score, say) {
        rounds.push({ move: order[n], score, say }); word.textContent = say; word.className = 'word top show ' + (score >= .8 ? 'great' : score >= .5 ? '' : 'poor'); C.sfx(score >= .5 ? 'good' : 'bad');
        const slot = tray.children[n]; slot.className = 'polaroid' + (score >= .8 ? ' great' : ''); slot.replaceChildren(photo(look, look + 1), el('span', { text: say }));
        if (score >= .8) K.note(rounds.length + 1, .3); state = 'after'; wait = n === N - 1 ? 1.5 : 1.05; frozen = score === 1 ? .16 : 0;
      }
      function finish() { state = 'over'; const score = rounds.reduce((s, r, i) => s + r.score * (i === N - 1 ? 2 : 1), 0) / (N + 1); life.after(.2, () => { life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), rounds }); }); }

      life.loop(dt => {
        if (!scene || state === 'over' || state === 'load') return;
        if (frozen > 0) { frozen -= dt; return; } t += dt; if (shake > 0) shake = Math.max(0, shake - dt * 3);
        if (state === 'play') { lights(); if (t > hit + SPAN + WIN + .1 && cutAt == null) { cutAt = t; shake = 1; settle(0, TX('Missed the beat', 'Ketukannya terlewat')); } }
        else if (state === 'after' && (wait -= dt) <= 0) { next(); return; }
        const f = Math.floor(t * 24); if (f !== drawn) { drawn = f; paint(); }
      });
      life.on(btn, 'click', cut); life.on(view, 'pointerdown', e => { e.preventDefault(); cut(); });
      life.on(root, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.target === document.body || host.contains(e.target))) { e.preventDefault(); cut(); } });
      C.pic(o.place || 'boutique-day').then(i => { scene = i; next(); paint(); }).catch(e => { word.textContent = e.message; word.className = 'word top show poor'; });
      return { stop: () => life.stop(), cut, peek: () => ({ state, n, t, hit, move: order[n], rounds, looks: looks.length }) };
    }
  };
})(window);
