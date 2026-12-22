// Art Director (job: Lookbook shoot). The director has a look in mind and won't say it. Dress the model, take a photo,
// and read the notes: how many pieces are right, how many colours belong on another piece. Work it out in five photos.
// SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { any } = C, NAMES = ['Pink', 'Gold', 'Teal', 'Violet'], FEET = 206;
  const PART = { hat: ['Hat', 'beret'], top: ['Top', 'sweater'], bottom: ['Skirt', 'pleated'], shoes: ['Boots', 'boots'] };
  K.game('artDirector', {
    id: 'director', name: 'Art Director', time: 45, cap: 'Lookbook shoot', place: 'boutique-day',
    how: 'The director has a look in mind. Tap a piece to change its colour, take a photo, and read the notes. Find the look in five photos.',
    tips: ['✓ is a piece in the right colour. ⇄ is a colour that belongs on another piece.', 'Change one or two things at a time and compare the notes.']
  }, s => {
    const keys = s.a > .45 ? ['hat', 'top', 'bottom', 'shoes'] : ['top', 'bottom', 'shoes'], MAX = 5, goal = keys.map(() => Math.floor(Math.random() * 4)), now = keys.map((_, i) => i % 4), shots = []; let show = 0, mood = 'think';
    const base = JSON.parse(JSON.stringify(s.me)); for (const k of ['outer', 'dress', 'under']) if (base[k]) base[k].id = 'none'; if (base.apron) delete base.apron;
    const look = v => s.keep('look' + v, () => { const c = JSON.parse(JSON.stringify(base)); keys.forEach((k, i) => { c[k] = { id: PART[k][1], color: K.SET[v[i]].c, color2: K.SET[v[i]].l, pattern: 'solid' }; }); return c; });
    const row = s.el('div', { className: 'pass' }), film = s.el('div', { className: 'ct-notes', role: 'list', ariaLabel: 'Photos so far' }), go = s.el('button', { className: 'btn pri big', type: 'button', text: 'Take the photo' }); s.under.append(film, row, go);
    const chips = keys.map((k, i) => { const c = C.canvas(28, 28, 'px'), l = s.el('span', {}), b = s.el('button', { className: 'btn dish ct-chip', type: 'button' }, c, l); b.onclick = () => { if (s.over || show > 0) return; now[i] = (now[i] + 1) % 4; C.sfx('tick'); draw(); }; row.append(b); return { c, l, b }; });
    const draw = () => chips.forEach(({ c, l, b }, i) => { swatch(c, now[i]); l.textContent = PART[keys[i]][0]; b.ariaLabel = `${PART[keys[i]][0]}: ${NAMES[now[i]]}. Tap to change.`; });
    const swatch = (c, v) => { const q = c.getContext('2d'); K.panel(q, 0, 0, c.width, c.height, K.SET[v].c, K.SET[v].l); K.shape(q, v, c.width / 2 + .5, c.height / 2, '#fff', c.width > 24 ? 2 : 1); };
    function shoot() {
      if (s.over || show > 0) return; const right = now.filter((v, i) => v === goal[i]).length, rest = now.filter((v, i) => v !== goal[i]), pool = goal.filter((v, i) => v !== now[i]); let near = 0; for (const v of rest) { const j = pool.indexOf(v); if (j >= 0) { near++; pool.splice(j, 1); } }
      shots.push({ v: [...now], right, near }); s.flash(); C.sfx('shutter'); s.lcd(`${shots.length}/${MAX}`);
      film.append(s.el('div', { className: 'ct-note', role: 'listitem' }, s.el('span', {}, now.map(v => { const c = C.canvas(18, 18, 'px'); swatch(c, v); return c; })), s.el('b', { text: `✓${right} ⇄${near}`, ariaLabel: `${right} right, ${near} on the wrong piece` })));
      if (right === keys.length) { mood = 'win'; const n = shots.length; return s.end(n <= 3 ? 1 : n === 4 ? .9 : .7, n <= 2 ? 'You read my mind!' : 'That’s the look!', { photos: n }); }
      if (shots.length >= MAX) return lose(); show = .5; mood = right > keys.length / 2 ? 'close' : 'no'; s.title(right > keys.length / 2 ? 'So close. Something is off.' : right + near === 0 ? 'None of those. None.' : 'Warmer. Keep going.');
    }
    const lose = () => { const best = Math.max(0, ...shots.map(x => x.right + x.near * .4)); goal.forEach((v, i) => { now[i] = v; }); draw(); mood = 'no'; s.end(.45 * best / keys.length, 'It was this one, obviously', { photos: shots.length }); };
    go.onclick = shoot; s.key(['Enter', ' '], shoot); s.key(['1', '2', '3', '4'], k => chips[+k - 1] && chips[+k - 1].b.click()); draw(); s.title('“You’ll know it when I see it.”'); s.lcd(`0/${MAX}`);
    const boss = s.cast[4]; s.icon(s.head(boss.look));
    return {
      frame(dt) { if (show > 0) show -= dt; },
      paint(g) { s.bg(.12); s.draw(boss.look, mood === 'win' ? 'clap' : mood === 'close' ? 'think' : mood === 'no' ? 'crossed' : 'think', mood === 'win' ? 'hyped' : mood === 'close' ? 'happy' : 'bored', 222, FEET); s.draw(look(now), mood === 'win' ? 'cheer' : shots.length % 2 ? 'model' : 'hips', mood === 'win' ? 'hyped' : 'happy', 100, FEET); },
      timeout: lose, shoot, peek: () => ({ goal, now, shots, set: v => { v.forEach((x, i) => { now[i] = x; }); draw(); } })
    };
  });
})(window);
