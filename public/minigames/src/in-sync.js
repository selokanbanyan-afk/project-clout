// In Sync (content: Collab). Your partner leads a dance. Move tokens slide towards the ring: press the matching move as each one lands.
// A wrong move loses the token, and pressing when nothing is there costs a little, so mashing does not work.
(function (root) {
  const CT = root.CTRig, MG = root.MiniGames, C = MG.core, P = MG.props, { el, clamp, rnd, any } = C, H = 216;
  // name, the two poses it alternates between, key, second key
  const MOVES = { bop: ['Bop', ['bopA', 'bopB'], 'A', 'ArrowLeft'], wave: ['Wave', ['wave', 'wave'], 'S', 'ArrowDown'], heart: ['Heart', ['heart_hands', 'heart_hands'], 'D', 'ArrowRight'], peace: ['Peace', ['peace', 'peace'], 'F', 'ArrowUp'] };
  const GREAT = ['Perfect!', 'In sync!', 'Twins!'], OKAY = ['Good', 'Close', 'Nice'];

  MG.inSync = {
    id: 'sync', name: 'In Sync', moves: MOVES,
    how: 'Your collab partner leads. When a move reaches the ring, press the same move.',
    tips: ['Right on the ring is Perfect.', 'Pressing with nothing on the ring costs a little.'],
    mount(host, o = {}) {
      const a = clamp(o.level ?? 0, 0, 1), me = o.character || CT.characters.remi, pal = o.partner || Object.values(CT.characters).find(c => c.name !== me.name), life = C.life(), W = host.clientWidth > 0 && host.clientWidth < 520 ? 280 : 440, SX = (440 - W) / 2, IDS = Object.keys(MOVES).slice(0, a < .34 ? 3 : 4), BEAT = 60 / (76 + 30 * a), N = 20 + Math.round(a * 10), LEAD = 2.5 - .6 * a, RING = W > 300 ? 46 : 34, SPEED = (W - RING + 16) / LEAD, HIT = .22, MEX = Math.round(W * .34), PALX = Math.round(W * .66);
      const notes = []; { let at = BEAT * 4, last = any(IDS); for (let i = 0; i < N; i++) { const id = Math.random() < .35 ? last : any(IDS); notes.push({ t: at, id, n: i }); last = id; at += BEAT * (i > 3 && Math.random() < .1 + .25 * a ? .5 : Math.random() < .18 ? 2 : 1); } }
      const view = C.canvas(W, H, 'px'), g = view.getContext('2d'), word = el('div', { className: 'word', ariaLive: 'polite' }), stage = el('div', { className: 'stage cafe' }, view, word); view.setAttribute('role', 'img'); view.setAttribute('aria-label', 'You and your collab partner dancing.');
      const face = C.canvas(56, 56, 'px'), line = el('b', { text: `Collab with ${pal.name}` }), cap = el('span', { className: 'cap' }), where = el('span', { className: 'lcd' }); face.getContext('2d').drawImage(C.head(pal), 0, 0);
      const pads = IDS.map(id => el('button', { className: 'btn dish move', ariaLabel: `${MOVES[id][0]}, key ${MOVES[id][2]}` }, P.clone(P.token(id)), el('span', { text: MOVES[id][0] }), el('kbd', { text: MOVES[id][2] })));
      host.replaceChildren(el('div', { className: 'game' }, el('div', { className: 'brief talk' }, face, el('div', {}, cap, line), where), stage, el('div', { className: 'pass' }, pads)));

      const kept = new Map(), body = (who, pose, expression) => { const k = who.name + pose + expression; if (!kept.has(k)) kept.set(k, C.person(who, { pose, expression })); return kept.get(k); };
      let scene = null, t = 0, pts = 0, hits = 0, combo = 0, best = 0, over = false, mine = 'bop', mineAt = -9, feel = 'smile', feelAt = -9, wordLeft = 0, lastBeat = -1, floats = [], pops = [];
      const say = (text, cls = '') => { word.textContent = text; word.className = 'word show ' + cls; wordLeft = .55; }, count = () => { cap.textContent = `In sync ${hits} of ${N}`; where.textContent = 'x' + combo; };
      const lose = (n, text) => { n.miss = 1; combo = 0; feel = 'shocked'; feelAt = t; say(text, 'poor'); count(); };
      function press(id) {
        if (over || !scene || !IDS.includes(id)) return; mine = id; mineAt = t; let n = null; for (const q of notes) if (!q.hit && !q.miss && Math.abs(q.t - t) < HIT && (!n || Math.abs(q.t - t) < Math.abs(n.t - t))) n = q;
        if (!n) { pts -= .15; combo = 0; feel = 'shocked'; feelAt = t; say('Too soon', 'poor'); C.sfx('bad'); return count(); } if (n.id !== id) { C.sfx('bad'); return lose(n, 'Wrong move'); }
        const d = Math.abs(n.t - t), great = d < .09; n.hit = 1; pts += great ? 1 : .6; hits++; combo++; best = Math.max(best, combo); feel = 'happy'; feelAt = t; say(great ? any(GREAT) : any(OKAY), great ? 'great' : ''); C.sfx(great ? 'good' : 'clue'); pops.push({ id, life: .3 });
        for (let i = 0; i < (great ? 5 : 2); i++) floats.push({ x: (MEX + PALX) / 2 + rnd(-26, 26), y: rnd(80, 110), v: rnd(24, 50), life: rnd(.6, 1) }); count();
      }
      function finish() {
        over = true; const score = clamp(pts / N * 1.05, 0, 1), c = C.canvas(240, 180, 'px'), p = c.getContext('2d'), good = score >= .5; p.drawImage(scene, 100, 36, 240, 180, 0, 0, 240, 180);
        [[me, 84], [pal, 158]].forEach(([who, x], i) => { C.shadow(p, x, 168, 22); p.drawImage(body(who, good ? 'heart_hands' : i ? 'shrug' : 'think', good ? 'happy' : i ? 'bored' : 'shocked'), x - 64, -18); }); life.stop(); if (o.onDone) o.onDone({ score, stars: C.stars(score), hits, total: N, best, partner: pal.name, photo: c });
      }
      function draw() {
        g.drawImage(scene, -SX, 0); const beat = t / BEAT, hop = -Math.round(Math.abs(Math.sin(beat * Math.PI)) * 2), half = Math.floor(beat) % 2; let lead = null; for (const n of notes) if (n.t - .12 <= t) lead = n; else break;
        const palPose = lead && t - lead.t < BEAT * 1.6 ? MOVES[lead.id][1][half] : ['bopA', 'bopB'][half], myPose = t - mineAt < BEAT * .9 ? MOVES[mine][1][half] : ['bopB', 'bopA'][half], myFace = t - feelAt < .6 ? feel : 'smile';
        if (combo >= 5) { g.fillStyle = `rgba(255,225,77,${(.1 + .05 * Math.sin(t * 8)).toFixed(3)})`; g.beginPath(); g.ellipse((MEX + PALX) / 2, 204, (PALX - MEX) / 2 + 46, 10, 0, 0, 7); g.fill(); }
        C.shadow(g, PALX, 204, 22); g.drawImage(body(pal, palPose, 'happy'), PALX - 64, 18 + hop); C.shadow(g, MEX, 204, 22); g.drawImage(body(me, myPose, myFace), MEX - 64, 18 + (t - mineAt < .12 ? -3 : hop));
        // the track
        const box = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }; box('rgba(27,20,51,.78)', 6, 7, W - 12, 32); box('rgba(27,20,51,.78)', 4, 9, W - 8, 28); box('rgba(255,255,255,.14)', 6, 7, W - 12, 1); box('rgba(255,255,255,.1)', RING - 3, 9, 6, 28);
        const pulse = 1 - (beat % 1), R = 15 + Math.round(pulse * 2); g.strokeStyle = '#1b1433'; g.lineWidth = 5; g.beginPath(); g.arc(RING, 23, R, 0, 7); g.stroke(); g.strokeStyle = pops.length ? '#ffe14d' : '#ffffff'; g.lineWidth = 2; g.beginPath(); g.arc(RING, 23, R, 0, 7); g.stroke();
        for (const n of notes) { if (n.hit) continue; const x = Math.round(RING + (n.t - t) * SPEED); if (x < -20 || x > W + 20) continue; g.globalAlpha = n.miss ? .3 : 1; g.drawImage(P.token(n.id), x - 15, 8); g.globalAlpha = 1; }
        for (const p of pops) { const s = 1 + (1 - p.life / .3) * .7; g.globalAlpha = p.life / .3; g.drawImage(P.token(p.id), RING - 15 * s, 23 - 15 * s, 30 * s, 30 * s); g.globalAlpha = 1; }
        for (const f of floats) { const X = Math.round(f.x), Y = Math.round(f.y); box('#ff5f8f', X, Y, 2, 2); box('#ff5f8f', X + 3, Y, 2, 2); box('#ff5f8f', X, Y + 1, 5, 2); box('#ff5f8f', X + 1, Y + 3, 3, 1); box('#ff5f8f', X + 2, Y + 4, 1, 1); }
      }
      life.loop(dt => {
        if (!scene || over) return; t += dt; if (wordLeft > 0 && (wordLeft -= dt) <= 0) word.className = 'word'; const b = Math.floor(t / BEAT); if (b !== lastBeat) { lastBeat = b; C.sfx('tick'); }
        for (const n of notes) if (!n.hit && !n.miss && t > n.t + HIT) lose(n, 'Missed'); floats = floats.filter(f => (f.life -= dt) > 0); for (const f of floats) f.y -= f.v * dt; pops = pops.filter(p => (p.life -= dt) > 0);
        draw(); if (t > notes[N - 1].t + 1.2) finish();
      });
      pads.forEach((b, i) => life.on(b, 'pointerdown', e => { e.preventDefault(); press(IDS[i]); })); pads.forEach((b, i) => life.on(b, 'click', e => { if (e.detail === 0) press(IDS[i]); }));
      life.on(root, 'keydown', e => { if ((e.target !== document.body && !host.contains(e.target)) || e.ctrlKey || e.metaKey || e.repeat) return; const id = IDS.find(k => MOVES[k][2].toLowerCase() === e.key.toLowerCase() || MOVES[k][3] === e.key); if (id) { e.preventDefault(); press(id); } });
      count(); C.pic(o.place || 'city-park-afternoon').then(i => { scene = i; }).catch(e => say(e.message, 'poor'));
      return { stop: () => life.stop(), press, peek: () => ({ t, notes, IDS, over, combo, hits, HIT }) };
    }
  };
})(window);
