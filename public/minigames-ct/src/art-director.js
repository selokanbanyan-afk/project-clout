// Art Director (job: Lookbook shoot). The director has a look in mind and won't say it. Dress the model, take a photo,
// and read the notes: how many pieces are right, how many colours belong on another piece. Work it out in five photos. Sure
// before the notes come back? Say "This is it!": worth more if you're right, and it costs an extra photo if you're not.
// SAFE TO EDIT.
(function (root) {
  const MG = root.MiniGames, C = MG.core, K = MG.kit, { any } = C, NAMES = ['Pink', 'Gold', 'Teal', 'Violet'], FEET = 206;
  const PART = { hat: ['Hat', 'beret'], top: ['Top', 'sweater'], bottom: ['Skirt', 'pleated'], shoes: ['Boots', 'boots'] };
  K.game('artDirector', {
    id: 'director', name: 'Art Director', time: 45, cap: 'Lookbook shoot', place: 'boutique-day',
    how: 'The director has a look in mind, and a colour can come up twice. Tap a piece to change its colour, take a photo, and read the notes. Find the look in five photos.',
    tips: ['✓ is a piece in the right colour. ⇄ is a colour that belongs on another piece.', 'The marks don’t say which piece they mean: change one or two at a time and compare.', 'Sure of it? “This is it!” scores more, but a wrong call costs an extra photo. Not for the last photo.']
  }, s => {
    const keys = s.a > .45 ? ['hat', 'top', 'bottom', 'shoes'] : ['top', 'bottom', 'shoes'], MAX = 5, goal = keys.map(() => Math.floor(Math.random() * 4)), now = keys.map((_, i) => [1, 1, 2, 3][i]), shots = []; let prev = 0, show = 0, mood = 'think';
    const base = JSON.parse(JSON.stringify(s.me)); for (const k of ['outer', 'dress', 'under']) if (base[k]) base[k].id = 'none'; if (base.apron) delete base.apron;
    const look = v => s.keep('look' + v, () => { const c = JSON.parse(JSON.stringify(base)); keys.forEach((k, i) => { c[k] = { id: PART[k][1], color: K.SET[v[i]].c, color2: K.SET[v[i]].l, pattern: 'solid' }; }); return c; });
    const row = s.el('div', { className: 'pass' }), film = s.el('div', { className: 'ct-notes', role: 'list', ariaLabel: 'Photos so far' }), go = s.el('button', { className: 'btn pri big', type: 'button', text: 'Take the photo' }); const sure = s.el('button', { className: 'btn big ct-sure', type: 'button', text: 'This is it!', title: 'Worth more if you are right. Wrong costs an extra photo.' }); s.under.append(film, row, s.el('div', { className: 'ct-pair' }, sure, go));
    const chips = keys.map((k, i) => { const c = C.canvas(28, 28, 'px'), l = s.el('span', {}), b = s.el('button', { className: 'btn dish ct-chip', type: 'button' }, c, l); b.onclick = () => { if (s.over || show > 0) return; now[i] = (now[i] + 1) % 4; C.sfx('tick'); draw(); }; row.append(b); return { c, l, b }; });
    const draw = () => chips.forEach(({ c, l, b }, i) => { swatch(c, now[i]); l.textContent = PART[keys[i]][0]; b.ariaLabel = `${PART[keys[i]][0]}: ${NAMES[now[i]]}. Tap to change.`; });
    const swatch = (c, v) => { const q = c.getContext('2d'); K.panel(q, 0, 0, c.width, c.height, K.SET[v].c, K.SET[v].l); K.shape(q, v, c.width / 2 + .5, c.height / 2, '#fff', c.width > 24 ? 2 : 1); };
    function shoot(call = false) {
      if (s.over || show > 0) return; const right = now.filter((v, i) => v === goal[i]).length, rest = now.filter((v, i) => v !== goal[i]), pool = goal.filter((v, i) => v !== now[i]); let near = 0; for (const v of rest) { const j = pool.indexOf(v); if (j >= 0) { near++; pool.splice(j, 1); } }
      shots.push({ v: [...now], right, near }); s.flash(); C.sfx('shutter'); s.lcd(`${shots.length}/${MAX}`);
      film.append(s.el('div', { className: 'ct-note', role: 'listitem' }, s.el('span', {}, now.map(v => { const c = C.canvas(18, 18, 'px'); swatch(c, v); return c; })), s.el('b', { text: `✓${right} ⇄${near}`, ariaLabel: `${right} right, ${near} on the wrong piece` })));
      if (right === keys.length) { mood = 'win'; const n = shots.length; K.note(7, .4); s.burst(144, 90, [K.GOLD, '#fff', '#ff9abf', '#5bcaa9'], 30, 170); return s.end((n <= 2 ? .95 : n === 3 ? .85 : n === 4 ? .72 : .6) + (call ? .15 : 0), call ? 'Nailed it!' : n <= 2 ? 'You read my mind!' : 'That’s the look!', { photos: n }); }
      if (call) { shots.push({ right: 0, near: 0, lost: true }); film.append(s.el('div', { className: 'ct-note ct-lost', role: 'listitem', text: '–1' })); s.lcd(`${Math.min(MAX, shots.length)}/${MAX}`); s.bump(5); s.say('Not it…', 'poor', .8); C.sfx('bad'); }
      if (shots.length >= MAX) return lose(); sure.disabled = shots.length >= MAX - 1; show = .9; const worth = right * 2 + near, was = prev; prev = worth; mood = right > keys.length / 2 ? 'close' : 'no'; s.title(right + near === 0 ? 'None of those. None.' : shots.length === 1 ? 'Hmm. Interesting.' : worth > was ? right > keys.length / 2 ? 'So close. Something is off.' : 'Better. Keep going.' : worth < was ? 'Hmm. The last one was better.' : 'No better, no worse.');
    }
    const lose = () => { const best = Math.max(0, ...shots.map(x => x.right + x.near * .4)); goal.forEach((v, i) => { now[i] = v; }); draw(); mood = 'no'; s.end(.45 * best / keys.length, 'It was this one, obviously', { photos: shots.length }); };
    go.onclick = () => shoot(); s.key(['Enter', ' '], () => shoot(), null, go); sure.onclick = () => { if (!sure.disabled) shoot(true); }; s.key('0', () => sure.onclick()); s.key(['1', '2', '3', '4'], k => chips[+k - 1] && chips[+k - 1].b.click()); draw(); s.title('“You’ll know it when I see it.”'); s.lcd(`0/${MAX}`);
    const boss = s.cast[4]; s.icon(s.head(boss.look));
    return {
      frame(dt) { if (show > 0) show -= dt; },
      paint(g) { s.bg(.12); s.draw(boss.look, mood === 'win' ? 'clap' : mood === 'close' ? 'think' : mood === 'no' ? 'crossed' : 'think', mood === 'win' ? 'hyped' : mood === 'close' ? 'happy' : 'bored', 222, FEET); const last = shots.filter(q => !q.lost).slice(-1)[0]; s.draw(look(now), mood === 'win' ? 'cheer' : shots.length % 2 ? 'model' : 'hips', mood === 'win' ? 'hyped' : 'happy', 100, FEET); if (last && !s.over) { const n = keys.length, w = n * 24 + 8, seen = show > 0 ? Math.floor((.9 - show) / .16) : n; K.panel(g, 100 - w / 2, 6, w, 28, '#fffaf0', '#fff'); for (let i = 0; i < n; i++) { const x = 100 - w / 2 + 16 + i * 24, k = i < last.right ? 2 : i < last.right + last.near ? 1 : 0; C.oval(g, x, 20, 9, 9, K.INK); C.oval(g, x, 20, 7, 7, i >= seen ? '#d3d8eb' : ['#a4aac9', '#ffd858', '#2fae74'][k]); if (i < seen) { g.fillStyle = k === 2 ? '#fff' : K.INK; if (k === 2) for (let j = 0; j < 7; j++) g.fillRect(x - 4 + j, 20 + (j < 3 ? j : 5 - j) - 1, 2, 3); else if (k === 1) { g.fillRect(x - 4, 18, 8, 2); g.fillRect(x - 4, 22, 8, 2); } } } } },
      timeout: lose, shoot, peek: () => ({ goal, now, shots, set: v => { v.forEach((x, i) => { now[i] = x; }); draw(); } })
    };
  });
})(window);
