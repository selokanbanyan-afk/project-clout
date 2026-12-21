// Comment Check (content: Comment moderation). Comments on today's posts arrive one at a time. Like the fans, reply to questions
// and to critics, block trolls and bots. The rules and most of the comments are the workshop's.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, P = MG.props, K = P.ramps, { el, clamp, rnd, any, shuffle } = C, H = 216;
  const TEXT = {
    fan: ['obsessed', 'the fit!!', 'you look so happy here', 'screaming', 'this is my moodboard now', 'ok supermodel', 'saving this', 'queen behaviour', 'so real for this'],
    ask: ['where is the top from?', 'what song is this?', 'where did you film this?', 'what camera do you use?'],
    critic: ['this again?', 'not the same outfit', 'trying too hard', 'the sound is so quiet', 'you posted this already', 'too many ads lately'],
    troll: ['who asked', 'ratio', 'embarrassing', 'the audacity', 'unfollowing (i won\'t)'],
    bot: ['FREE FOLLOWERS click my bio', 'WOW great post! DM for collab $$$', 'I made $900/day from home', 'hot singles love this post', 'claim your prize now']
  };
  const BEST = { fan: 'like', ask: 'reply', critic: 'reply', troll: 'block', bot: 'block' }, HALF = { fan: 'reply', ask: 'like', critic: 'block' };
  const MISS = { bot: 'That was a bot. Block bots.', troll: 'Never feed a troll.', critic: 'A reply would have won them over.', fan: 'That was a fan!', ask: 'A fan asked you something.' };
  const MOOD = { fan: ['wave', 'happy'], ask: ['think', 'smile'], critic: ['crossed', 'pout'], troll: ['sass', 'smug'] };
  const NAMES = ['mina.png', 'kofi_k', 'suns3t', 'dewdrop', 'notjules', 'pixelpanda', 'oatmilk', 'v3lvet', 'tofu.tv', 'lune', 'bex', 'haru'], BOTS = ['user48213', 'deals4u_92', 'prize_team7', 'xx_promo_xx'];

  // a spam bot: small, boxy, on wheels
  const bots = {}, robot = glad => bots[glad] || (bots[glad] = P.paint(56, 84, p => {
    p.rect(27, 4, 2, 10, K.steel, 1); p.ball(28, 4, 3.5, 3.5, glad ? K.green : K.red); p.rect(6, 22, 4, 10, K.steel, 1); p.rect(46, 22, 4, 10, K.steel, 1);
    p.rect(10, 14, 36, 26, K.steel, 3); p.rect(10, 14, 36, 2, K.steel, 4); p.rect(10, 38, 36, 2, K.steel, 1); p.rect(44, 16, 2, 22, K.steel, 2); p.rect(14, 19, 28, 14, K.slate, 0); p.rect(14, 19, 28, 1, K.slate, 2);
    for (const x of [19, 32]) { p.rect(x, 23, 5, 5, glad ? K.teal : K.red, 3); p.rect(x, 23, 2, 2, K.white, 4); } p.rect(22, 30, 12, 1, glad ? K.teal : K.red, 3); if (!glad) { p.rect(21, 31, 1, 1, K.red, 3); p.rect(34, 31, 1, 1, K.red, 3); }
    p.rect(24, 40, 8, 4, K.steel, 1); p.rect(5, 46, 6, 18, K.steel, 2); p.rect(45, 46, 6, 18, K.steel, 2); p.rect(5, 62, 6, 3, K.steel, 0); p.rect(45, 62, 6, 3, K.steel, 0);
    p.rect(12, 44, 32, 26, K.blue, 2); p.rect(12, 44, 32, 2, K.blue, 3); p.rect(42, 46, 2, 24, K.blue, 1); p.rect(12, 68, 32, 2, K.blue, 0); p.rect(17, 50, 22, 11, K.white, 3); for (let i = 0; i < 3; i++) { p.rect(20 + i * 6, 52, 4, 7, K.green, 2); p.rect(21 + i * 6, 53, 2, 1, K.green, 4); }
    p.ball(19, 76, 7, 7, K.slate); p.ball(37, 76, 7, 7, K.slate); p.ball(19, 76, 2.5, 2.5, K.steel); p.ball(37, 76, 2.5, 2.5, K.steel);
  }));
  // the first few words of a comment, for the speech bubble
  const clue = text => { const w = text.split(' '); let s = w[0]; for (let i = 1; i < w.length && (s + ' ' + w[i]).length <= 10; i++) s += ' ' + w[i]; return s.length < text.length ? s.replace(/[?!.,]+$/, '') + '...' : s; };
  function bubble(g, text, cx, y, W) { g.font = '700 10px Silkscreen, monospace'; const w = Math.ceil(g.measureText(text).width) + 14, x = Math.round(Math.max(4, Math.min(W - w - 4, cx - w / 2))); P.bubble(g, x, y, w, 18, Math.max(x + 8, Math.min(x + w - 10, cx))); g.fillStyle = '#2d2438'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(text, x + 7, y + 10); }
  const heart = (g, x, y) => { g.fillStyle = '#ff5f8f'; g.fillRect(x, y, 2, 2); g.fillRect(x + 3, y, 2, 2); g.fillRect(x, y + 1, 5, 2); g.fillRect(x + 1, y + 3, 3, 1); g.fillRect(x + 2, y + 4, 1, 1); };
  const noEntry = (g, x, y) => { C.oval(g, x, y, 13, 13, '#1b1433'); C.oval(g, x, y, 11, 11, '#e2333f'); g.fillStyle = '#fff'; g.fillRect(x - 7, y - 2, 14, 4); };

  MG.commentCheck = {
    id: 'mod', name: 'Comment Check', robot, heart, clue, bubble,
    how: 'Deal with each comment: like the fans, reply to questions and to critics, block trolls and bots.',
    tips: ['A critic says what they did not like. A reply can win them over.', 'A troll only insults. Never feed one.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, life = C.life(), W = host.clientWidth > 0 && host.clientWidth < 520 ? 280 : 440, SX = (440 - W) / 2, N = 8 + Math.round(4 * a), TIME = 7 - 3 * a, MEX = Math.round(W * .27), THEM = Math.round(W * .72);
      const crowd = shuffle([...Object.values(C.cast).map(c => c.look), ...Object.values(CT.characters).filter(c => c !== me)]), pool = {}, names = shuffle(NAMES), botNames = shuffle(BOTS); for (const k in TEXT) pool[k] = shuffle(TEXT[k]);
      const queue = shuffle(['fan', 'fan', 'ask', 'critic', 'critic', 'troll', 'troll', 'bot', ...shuffle(['fan', 'ask', 'bot', 'troll']).slice(0, N - 8)]).map((kind, i) => ({ kind, text: pool[kind].pop(), clue: '', who: i, handle: '@' + (kind === 'bot' ? botNames.pop() : names[i % names.length]), look: kind === 'bot' ? null : crowd[i % crowd.length] }));
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage one' }, view, word); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'You reading comments on your phone, and the person who wrote the comment.');
      const face = C.canvas(56, 56, 'px'), fg = face.getContext('2d'), line = el('b', { ariaLive: 'polite' }), cap = el('span', { className: 'cap' }), bar = el('i'), where = el('span', { className: 'lcd' });
      const btn = (id, label, key, cls) => el('button', { className: 'btn ' + cls, id: 'mod-' + id, on: { click: () => act(id) } }, label, el('kbd', { text: key })), acts = el('div', { className: 'trio' }, btn('block', 'Block', '1', 'dark'), btn('reply', 'Reply', '2', ''), btn('like', '♥ Like', '3', 'pri'));
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, cap, line, el('div', { className: 'film', title: 'Time left' }, bar)), where), stage, acts));
      const kept = new Map(), draw1 = (key, look, pose, expression) => { const k = key + pose + expression; if (!kept.has(k)) kept.set(k, C.person(look, { pose, expression })); return kept.get(k); };
      let scene = null, i = -1, state = 'load', k = 0, t = 0, left = 1, pts = 0, cur = null, did = '', grade = 0, wordLeft = 0, floats = []; const results = [];
      const say = (text, cls = '') => { word.textContent = text; word.className = 'word show top ' + cls; wordLeft = 1.3; };
      function next() {
        i++; if (i === N) return finish(); cur = queue[i]; cur.clue = clue(cur.text); state = 'in'; k = 0; left = 1; did = ''; cap.textContent = `Comment ${i + 1} of ${N} · ${cur.handle}`; line.textContent = cur.text; where.textContent = `${results.filter(x => x === 1).length}/${N}`;
        fg.clearRect(0, 0, 56, 56); if (cur.look) fg.drawImage(C.head(cur.look), 0, 0); else fg.drawImage(robot(false), 0, 0, 56, 56, 0, 4, 56, 56); for (const b of acts.children) b.disabled = false;
      }
      function settle(what) {
        const kind = cur.kind; grade = what === BEST[kind] ? 1 : what && HALF[kind] === what ? (kind === 'critic' ? .25 : .5) : 0; pts += grade; results.push(grade); did = what || 'none'; state = 'said'; k = 0; where.textContent = `${results.filter(x => x === 1).length}/${N}`; for (const b of acts.children) b.disabled = true;
        if (!what) say('Too slow. It scrolled away.', 'poor'); else if (grade === 1) say('Good call.', 'great'); else if (grade) say('Fine, but not the best call.'); else say(MISS[kind], 'poor'); C.sfx(grade === 1 ? 'good' : grade ? 'tick' : 'bad');
        if (what === 'like') for (let j = 0; j < 7; j++) floats.push({ x: THEM + rnd(-26, 26), y: rnd(60, 110), v: rnd(24, 50), life: rnd(.6, 1) });
      }
      const act = what => { if (state === 'pick') settle(what); };
      function them(x, alpha) {
        const said = state === 'said', kind = cur.kind; g.globalAlpha = alpha; C.shadow(g, x, 204, kind === 'bot' ? 16 : 22);
        if (kind === 'bot') g.drawImage(robot(said && grade < 1 && did !== 'none'), x - 28, 120 + Math.round(Math.sin(t * 9) * 1));
        else { let [pose, expression] = MOOD[kind]; if (said && did !== 'none') { if (grade === 1) [pose, expression] = kind === 'troll' ? ['shrug', 'shocked'] : kind === 'fan' ? ['cheer', 'happy'] : ['wave', 'happy']; else if (!grade) [pose, expression] = kind === 'troll' ? ['sass', 'silly'] : kind === 'critic' ? ['crossed', 'bored'] : ['shrug', 'sad']; } g.drawImage(draw1('c' + cur.who, cur.look, pose, expression), x - 64, 18); }
        g.globalAlpha = 1; if (!said && alpha === 1) bubble(g, cur.clue, x, kind === 'bot' ? 90 : 24, W + (x > THEM ? 200 : 0));
      }
      function draw() {
        g.drawImage(scene, -SX, 0); g.fillStyle = 'rgba(24,14,70,.34)'; g.fillRect(0, 0, W, H); const said = state === 'said', gone = said && did === 'block', slide = state === 'in' ? (1 - Math.min(1, k / .35)) ** 2 : gone ? Math.min(1, k / .5) ** 2 : 0;
        C.shadow(g, MEX, 204, 22); g.drawImage(draw1('me', me, 'phone', said ? (grade === 1 ? 'happy' : grade ? 'smile' : 'shocked') : left < .3 ? 'shocked' : 'calm'), MEX - 64, 18);
        // the glow of the phone, and the comment flying over from its writer
        g.globalAlpha = .14 + .03 * Math.sin(t * 4); C.oval(g, MEX + 16, 104, 30, 30, '#bfe0ff'); g.globalAlpha = 1; them(THEM + Math.round(slide * W * .5), gone ? 1 - Math.min(1, k / .5) : 1); if (gone) noEntry(g, THEM, 96);
        if (said && did === 'reply') { const bx = MEX + 30, by = 60; g.fillStyle = '#1b1433'; g.fillRect(bx - 1, by - 1, 34, 20); g.fillStyle = '#fff'; g.fillRect(bx, by, 32, 18); g.fillRect(bx + 4, by + 18, 5, 3); g.fillStyle = '#2f7fe0'; for (let j = 0; j < 3; j++) if (k > j * .15) g.fillRect(bx + 7 + j * 7, by + 7, 4, 4); }
        const x0 = Math.round(W / 2 - N * 8); g.fillStyle = 'rgba(27,20,51,.72)'; g.fillRect(x0 - 4, 5, N * 16 + 8, 18); for (let j = 0; j < N; j++) { const q = results[j], cx = x0 + 8 + j * 16; C.oval(g, cx, 14, 6, 6, '#1b1433'); C.oval(g, cx, 14, 5, 5, q == null ? '#4a456b' : q === 1 ? '#3fce8c' : q ? '#ffd858' : '#ff4f5e'); if (j === i && state !== 'said') { g.strokeStyle = '#ffe14d'; g.lineWidth = 1; g.strokeRect(cx - 7.5, 6.5, 15, 15); } }
        for (const f of floats) heart(g, Math.round(f.x), Math.round(f.y));
      }
      life.loop(dt => {
        if (!scene || state === 'load' || state === 'over') return; t += dt; k += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word';
        if (state === 'in' && k >= .35) { state = 'pick'; k = 0; } else if (state === 'pick') { left -= dt / TIME; if (left <= 0) { left = 0; settle(null); } } else if (state === 'said' && k >= 1.1) { next(); if (state === 'over') return; }
        floats = floats.filter(f => (f.life -= dt) > 0); for (const f of floats) f.y -= f.v * dt; bar.style.width = left * 100 + '%'; bar.className = left < .3 ? 'low' : ''; draw();
      });
      function finish() {
        state = 'over'; const score = clamp(pts / N, 0, 1), c = C.canvas(240, 180, 'px'), p = c.getContext('2d'), good = score >= .5; p.drawImage(scene, 100, 36, 240, 180, 0, 0, 240, 180); p.fillStyle = 'rgba(24,14,70,.3)'; p.fillRect(0, 0, 240, 180); C.shadow(p, 100, 168, 22); p.drawImage(C.person(me, { pose: 'phone', expression: good ? 'happy' : 'sad' }), 36, -18);
        if (good) for (let j = 0; j < 9; j++) heart(p, 150 + (j * 37) % 70, 30 + (j * 53) % 90); else { p.drawImage(robot(true), 160, 84); }
        life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), good: results.filter(x => x === 1).length, total: N, results, photo: c });
      }
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey || e.repeat) return; const what = { 1: 'block', b: 'block', 2: 'reply', r: 'reply', 3: 'like', l: 'like' }[e.key.toLowerCase()]; if (what) act(what); });
      C.pic(o.place || 'rooftop-evening').then(im => { scene = im; next(); }).catch(e => say(e.message, 'poor'));
      return { stop: () => life.stop(), act, peek: () => ({ state, i, n: N, left, kind: cur && cur.kind, best: cur && BEST[cur.kind], half: cur && HALF[cur.kind], results }) };
    }
  };
})(window);
