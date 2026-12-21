// ─────────────────────────────────────────────────────────────
// THE MIDDLE MOMENTS: 25,000 (the duel) · 35,000 (the queue) ·
// 50,000 (the painting) · Influencer (the sneeze) · 250,000 (the nans) ·
// 500,000 (the lace). Safe to edit: times, camera points, poses, colours.
// ─────────────────────────────────────────────────────────────

import { drawGlow, hash, type Ctx, type Env, type SetDef } from '../engine';
import { CYAN, GOLD, LIGHT, ORANGE, PIGEON, PIGEON_COLS, PINK, WARM, WHITE, actor, art, audience, box, bubbles, confetti, disc, drawPeople, drops, fitScale, follow, hairOf, icon, mark, moment, peopleLayer, portrait, ramp, setOf, skinOf, tone, youLight, slam, speedLines, sprite, street, sunburst, text, tri, type Cast, type Moment } from './kit';

// ── 25,000 · WORTH COMPETING WITH: a duel, with phones ──
export function duel(c: Cast): Moment {
  const you = actor(c.you, 330, 268, youLight(LIGHT.dusk, ORANGE, PINK, 0.9), 30);
  const rival = actor(c.who('rival'), 770, 268, { tint: [0.62, 0.42, 0.5], rims: [{ side: -1, color: [255, 190, 110], k: 0.75 }] }, 30);
  const EYES = 3600, DRAW = 7600, AFTER = 9000;
  const petals = (ctx: Ctx, e: Env) => confetti(ctx, e, -4000, 60, ['#ffb0a0', '#ff8a7a', '#ffd0b0'], 26, 60);
  const field = setOf('field', 1100, 310, '#3a1c4c', [
    { id: 'sky', p: 0.3, src: art('field', 'sky') }, { id: 'hills', p: 0.7, src: art('field', 'hills') },
    { id: 'grass', p: 1, src: art('field', 'grass') }, peopleLayer([you, rival]),
    // the phones, worn like pistols until the draw
    { id: 'holster', p: 1, draw: (ctx, e) => { if (e.T >= DRAW - 60) return; for (const [a, d] of [[you, 1], [rival, -1]] as const) { const x = Math.round(a.x + d * 13), y = Math.round(a.y - 80); ctx.fillStyle = '#5a3020'; ctx.fillRect(x - 5, y + 3, 10, 13); ctx.fillRect(x - 6, y + 1, 12, 3); ctx.fillStyle = '#120a20'; ctx.fillRect(x - 3, y - 5, 7, 9); ctx.fillStyle = '#a8f0ff'; ctx.fillRect(x - 2, y - 4, 5, 7); ctx.fillStyle = '#ffd87a'; ctx.fillRect(x - 1, y + 8, 2, 2); } } },
    { id: 'tuft', p: 1.25, draw: (ctx, e) => { ctx.fillStyle = '#2c0c24'; for (let x = -300; x < 1700; x += 4) { const h = 10 + hash(x, 3) * 26, lean = Math.sin(e.S * 1.6 + x * 0.02) * 5 + 4; for (let i = 0; i < h; i++) ctx.fillRect(Math.round(x + (i / h) ** 2 * lean), Math.round(306 - i), 2, 1); } } },
  ]);
  /** The draw itself: they pass each other in one white cut. */
  const cut = setOf('cut', 480, 270, '#f04038', [{ id: 'cut', p: 1, draw: () => {} }]);
  const drawCut = (ctx: Ctx, w: number, h: number, e: Env) => {
    const t = e.T - DRAW, white = t > 260 && t < 420;
    ctx.fillStyle = white ? '#ffffff' : '#e83a34'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = white ? '#e83a34' : '#ffd87a'; disc(ctx, w / 2, h * 0.42, h * 0.3);
    const pass = ramp(t, 60, 500), X = w / 2, d = Math.min(w * 0.34, 130);
    for (const [who, dir, pic] of [[you, 1, you.picture()], [rival, -1, rival.picture()]] as const) {
      const x = Math.round(X - dir * d + dir * d * 2 * pass);
      for (const g of [3, 2, 1]) if (pass > 0 && pass < 1) { ctx.globalAlpha = 0.2; ctx.drawImage(pic, x - 64 - dir * g * 22, Math.round(h * 0.74) - 186); }
      ctx.globalAlpha = 1; ctx.drawImage(pic, x - 64, Math.round(h * 0.74) - 186); void who;
    }
    if (t > 240) { const k = ramp(t, 240, 160); ctx.fillStyle = '#ffffff'; tri(ctx, 0, h * 0.56, w * k, h * 0.16, w * k * 0.5, h * 0.4, h); tri(ctx, 0, h * 0.57, w * k, h * 0.16, w * k * 0.5, h * 0.34, h); }
  };
  /** Both faces at once, a slanted cut between them. */
  const faces = (ctx: Ctx, w: number, h: number, e: Env) => {
    const slide = Math.round((1 - ramp(e.T, EYES, 260)) * w);
    const half = Math.round(h * 0.5), z = Math.max(2, Math.min(Math.round(half / 21), Math.floor(w / 24)));
    ([[rival, 0, 1, '#5a1c4c', '#a83458'], [you, half, -1, '#f0703c', '#ffb04c']] as const).forEach(([a, y0, dir, base, line], i) => {
      ctx.save(); ctx.beginPath(); ctx.rect(0, y0 + (i ? 2 : 0), w, half - (i ? 0 : 2)); ctx.clip();
      const dx = dir * slide;
      ctx.fillStyle = base; ctx.fillRect(dx, y0, w, half);
      ctx.fillStyle = line; for (let k = 0; k < 26; k++) { const L = 40 + hash(k, 1) * 120, x = ((hash(k, 2) * w + dir * e.S * (240 + hash(k, 3) * 200)) % (w + L) + w + L) % (w + L) - L; ctx.fillRect(Math.round(x), y0 + Math.floor(hash(k, 4) * half), Math.round(L), 1 + (k % 2)); }
      // the rig's own picture, enlarged: the eyes, filling the strip
      ctx.imageSmoothingEnabled = false; const n = Math.ceil(half / z) + 1, sy = Math.max(8, 54 - Math.round(n / 2)); ctx.drawImage(a.picture(), 40, sy, 48, n, Math.round(w / 2 - 24 * z + dx + dir * -6), y0, 48 * z, n * z);
      ctx.restore();
    });
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, half - 1, w, 3);
  };
  return moment({
    set: field, people: [you, rival], beats: [0, EYES + 300, AFTER + 500], end: 15000, still: 2400,
    slow: [[DRAW + 200, DRAW + 700, 0.4]],
    shots: [
      { id: 'sunset', at: 0, dur: EYES, cut: 'dip', from: { x: 550, y: 168 }, to: { x: 550, y: 160 }, focus: follow([0, you], [800, rival], [2800, you]) },
      { id: 'the eyes', at: EYES, dur: 2600, from: { x: 550, y: 160 }, to: { x: 550, y: 160 }, overlay: faces },
      { id: 'the hand on the phone', at: EYES + 2600, dur: DRAW - EYES - 2600, zoom: 2, from: { x: 356, y: 186 }, to: { x: 366, y: 182 }, focus: 394 },
      { id: 'the draw', at: DRAW, dur: AFTER - DRAW, set: cut, from: { x: 240, y: 108 }, to: { x: 240, y: 108 }, overlay: drawCut },
      { id: 'back to back', at: AFTER, dur: 3000, cut: 'flash', from: { x: 550, y: 160 }, to: { x: 550, y: 160 }, focus: follow([0, you], [AFTER + 1500, rival]) },
      { id: 'one percent', at: AFTER + 3000, dur: 6000, zoom: 2, from: { x: 496, y: 132 }, to: { x: 494, y: 128 }, focus: 482 },
    ],
    start: () => { you.place(390, 268); rival.place(710, 268); you.set('pockets', 'calm'); rival.set('sass', 'smug'); rival.flip = true; },
    at: [[1700, () => rival.set('hair_flip', 'smug')], [2700, () => rival.set('power', 'smug')], [EYES, () => { you.set('ready', 'angry'); rival.set('ready', 'angry'); }],
      [DRAW - 60, () => { you.set('selfie', 'angry'); rival.set('selfie', 'angry'); }],
      [AFTER, () => { you.place(626, 268); rival.place(474, 268); rival.flip = true; you.set('selfie', 'smug'); rival.set('selfie', 'smug'); }],
      [AFTER + 1800, () => { rival.set('phone', 'neutral'); }], [AFTER + 2600, () => { rival.flip = false; rival.set('phone', 'shocked'); }], [AFTER + 4600, () => rival.set('hair_flip', 'pout')]],
    hud: (ctx, e) => {
      if (e.shot.set !== cut && !(e.T >= EYES && e.T < EYES + 2600)) petals(ctx, e);
      if (e.T > DRAW - 420 && e.T < DRAW) { const big = e.vw > 120; text(ctx, c.say.draw, big ? e.vw * 0.3 : e.vw / 2, e.vh * (big ? 0.3 : 0.12), '#ffffff', { align: 'c', scale: fitScale(c.say.draw, 5, big ? e.vw * 0.5 : e.vw - 16), edge: '#8a1c34' }); }
      if (e.T > AFTER + 200 && e.T < AFTER + 1500) slam(ctx, e, c.say.click, AFTER + 200, { y: 0.16, scale: 4, color: '#ffffff', edge: '#8a1c34' });
      if (e.T > AFTER + 3000) {
        // The battery, over the rival's head.
        const x = Math.round(e.vw * 0.5 - 22), y = Math.round(e.vh * 0.12), on = Math.floor(e.T / 260) % 2;
        box(ctx, x, y, 40, 18, '#22163a', '#ffffff'); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 40, y + 5, 3, 8); if (on) { ctx.fillStyle = '#ff3b5c'; ctx.fillRect(x + 3, y + 3, 3, 12); } text(ctx, c.say.batt, x + 23, y + 7, '#ffffff', { align: 'c', scale: 1 });
      }
    },
  });
}

// ── 35,000 · QUEUE MATERIAL ──
export function queue(c: Cast): Moment {
  const IDS = ['customer', 'fan', 'grandpa', 'coworker', 'stranger', 'kid', 'rich', 'mum', 'fan-2'];
  const POSES = ['phone', 'bopA', 'read', 'hold', 'crossed', 'phone', 'think', 'neck', 'bopA'];
  const line = IDS.map((id, i) => { const a = actor(c.who(id), 250 + i * 82, 254 + (i % 2) * 5, LIGHT.day, 12); a.pose = POSES[i]; return a; });
  const rio = actor(c.who('rio'), 1206, 258, LIGHT.day);
  const you = actor(c.you, 60, 262, youLight(LIGHT.day, WHITE, CYAN), 30);
  const FRONT = 9200;
  const things = (ctx: Ctx, e: Env) => {
    // a rope along the queue, tents, a camp fire, the pigeons' own queue
    for (let x = 220; x < 1010; x += 98) { ctx.fillStyle = '#c89a3c'; ctx.fillRect(x, 228, 3, 26); ctx.fillStyle = '#ffe08a'; disc(ctx, x + 1, 226, 3); if (x < 960) { ctx.fillStyle = '#b02c4c'; for (let i = 0; i < 98; i++) ctx.fillRect(x + i, Math.round(232 + Math.sin((i / 98) * Math.PI) * 9), 1, 3); } }
    for (const [x, col, dark] of [[508, '#ff9f5a', '#c8602c'], [756, '#7fd0c0', '#3c8a84']] as const) { ctx.fillStyle = dark; tri(ctx, x - 46, 250, x + 46, 250, x, 176); ctx.fillStyle = col; tri(ctx, x - 42, 250, x + 12, 250, x - 4, 180); ctx.fillStyle = '#22163a'; tri(ctx, x - 18, 250, x + 4, 250, x - 6, 206); text(ctx, c.say.week, x + 24, 238, '#ffffff', { align: 'c' }); }
    for (let i = 0; i < 11; i++) sprite(ctx, PIGEON, 640 + i * 13, 276 - (Math.floor(e.S * 2 + i * 0.7) % 5 === 0 ? 1 : 0), PIGEON_COLS, 1, true);
    // the front: a table, a sign, an empty chair
    ctx.fillStyle = '#7a4430'; ctx.fillRect(1066, 226, 78, 5); ctx.fillStyle = '#e0406a'; ctx.fillRect(1070, 231, 70, 34); ctx.fillStyle = '#b02c4c'; for (let x = 1076; x < 1140; x += 9) ctx.fillRect(x, 231, 3, 34);
    ctx.fillStyle = '#3a2f4c'; ctx.fillRect(1156, 196, 4, 70); ctx.fillRect(1156, 230, 26, 5); ctx.fillRect(1179, 230, 4, 36);
    ctx.fillStyle = '#ffd86a'; ctx.fillRect(1098, 217, 3, 9); ctx.fillStyle = '#22163a'; ctx.fillRect(1098, 214, 3, 3);
    const s = c.say.sign2, k = fitScale(s, 2, 104);
    ctx.fillStyle = '#b02c4c'; ctx.fillRect(1070, 160, 3, 68); ctx.fillRect(1137, 160, 3, 68);
    box(ctx, 1046, 78, 118, 84, '#fffaf0', '#e0406a'); ctx.fillStyle = '#e0406a'; ctx.fillRect(1046, 78, 118, 4);
    box(ctx, 1084, 85, 42, 42, '#ffd27a', '#6a5a98'); portrait(ctx, you, 1085, 86);
    text(ctx, c.say.sign, 1105, 131, '#6a5a98', { align: 'c', scale: 2 }); text(ctx, s, 1105, 146, '#e0406a', { align: 'c', scale: k });
  };
  const set = street('day', [...line, rio, you], things);
  return moment({
    set, people: [you, rio, ...line], beats: [0, 4200, FRONT], end: 14600, still: 11500,
    shots: [
      { id: 'a queue', at: 0, dur: 3200, cut: 'dip', from: { x: 240, y: 158 }, to: { x: 260, y: 158 }, focus: follow([0, you], [2700, line[0]]) },
      { id: 'along it', at: 3200, dur: 6000, from: { x: 260, y: 158 }, to: { x: 992, y: 158 }, ease: 'inOut' },
      { id: 'the front', at: FRONT, dur: 3000, from: { x: 992, y: 158 }, to: { x: 988, y: 156 }, focus: follow([0, 1015], [FRONT + 1000, 1105]) },
      { id: 'oh no', at: FRONT + 3000, dur: 5000, zoom: 2, from: { x: 1062, y: 134 }, to: { x: 1064, y: 130 }, focus: follow([0, 1090], [FRONT + 4000, you]) },
    ],
    start: () => { you.set('stand', 'calm'); you.walkTo(172, 70); line.forEach((a, i) => a.set(POSES[i], ['neutral', 'happy', 'calm', 'bored', 'bored', 'smile', 'neutral', 'calm', 'hyped'][i])); rio.flip = true; rio.set('hips', 'bored'); },
    at: [[2100, () => you.set('pockets', 'calm')], [6500, () => { you.place(930, 270); you.walkTo(1016, 40); }], [FRONT + 400, () => { rio.set('offer', 'smug'); you.set('stand', 'neutral'); }], [FRONT + 1300, () => { you.set('stand', 'shocked'); line.forEach((a, i) => a.set(i % 2 ? 'cheer' : 'selfie', 'hyped')); }], [FRONT + 3000, () => you.set('gasp', 'shocked')], [FRONT + 4600, () => you.set('peace', 'smile')]],
    hud: (ctx, e) => {
      bubbles(ctx, e, [{ at: 2100, until: 3300, by: you, icon: 'ask' }, { at: 2700, until: 4400, by: line[0], icon: 'bread' }, { at: 4300, until: 5900, by: line[3], icon: 'ask' }, { at: 5000, until: 6600, by: line[5], icon: 'note' }, { at: 5900, until: 7600, by: line[7], icon: 'bread' }]);
      if (e.T > FRONT + 1300) { confetti(ctx, e, FRONT + 1300, 70); mark(ctx, e, you, '!', FRONT + 1300); if (e.T > FRONT + 3000 && e.T < FRONT + 4600) drops(ctx, e, you, 'sweat'); }
    },
  });
}

// ── 50,000 · ABOVE THE CROWD: the ascension ──
export function fifty(c: Cast): Moment {
  const you = actor(c.you, 0, 0, youLight(LIGHT.stage, GOLD, PINK, 0.95), 24);
  const nova = actor(c.who('nova'), 250, 266, LIGHT.indoor), guard = actor(c.who('security'), 560, 258, LIGHT.indoor);
  const PAINT = 7600;
  /** You, lying on fifty thousand hands: the rig's picture turned a quarter, so its pixels stay whole. */
  const lying = (ctx: Ctx, x: number, y: number) => { ctx.save(); ctx.translate(Math.round(x), Math.round(y - 64)); ctx.rotate(-Math.PI / 2); ctx.drawImage(you.picture(), -128, 0); ctx.restore(); };
  const hands = (ctx: Ctx, S: number, x0: number, x1: number, y: number, seed: number, col: string, rim: string) => {
    for (let x = x0, i = 0; x < x1; i++, x += 13 + Math.floor(hash(i, seed) * 9)) {
      const sway = Math.round(Math.sin(S * 3 + i * 0.9) * 3), h = 40 + hash(i, seed, 2) * 26, top = Math.round(y - h + Math.sin(S * 4 + i) * 3);
      ctx.fillStyle = col; for (let j = 0; j < h + 40; j++) ctx.fillRect(Math.round(x + sway * (1 - j / h)), top + j, 7, 1);
      ctx.fillRect(x + sway - 1, top - 7, 9, 9); for (let f = 0; f < 4; f++) ctx.fillRect(x + sway - 1 + f * 2.4, top - 14 + (f % 3), 2, 9); ctx.fillRect(x + sway - 3, top - 5, 2, 5);
      ctx.fillStyle = rim; ctx.fillRect(x + sway + 7, top - 6, 1, 26);
    }
  };
  /** The whole composition, centred on (cx, cy): rays, halo, you, hands. Used full-screen and inside the frame. */
  const ascension = (ctx: Ctx, S: number, x0: number, x1: number, cx: number, cy: number) => {
    drawGlow(ctx, cx - 62, cy - 14, 44, '#fff0a0', 0.8);
    ctx.fillStyle = '#ffe08a'; for (let a = 0; a < 160; a++) { const t = (a / 160) * 6.283; for (const r of [26, 27]) ctx.fillRect(Math.round(cx - 60 + Math.cos(t) * r), Math.round(cy - 14 + Math.sin(t) * r), 1, 1); }
    hands(ctx, S, x0, x1, cy + 72, 3, '#5a2c58', '#c86a98');
    lying(ctx, cx - 88, cy + 4 + Math.sin(S * 2.2) * 4);
    hands(ctx, S + 1, x0 - 6, x1, cy + 86, 8, '#22122e', '#ffb04c');
  };
  const surf: SetDef = setOf('surf', 480, 270, '#c8506a', [{ id: 'surf', p: 1, draw: () => {} }]);
  const drawSurf = (ctx: Ctx, w: number, h: number, e: Env) => { sunburst(ctx, e, w / 2, h * 0.42, '#e0607a', '#ffb07a', 0.12, 14); const cx = w / 2 + 6 + Math.sin(e.S * 0.8) * 10, cy = h * 0.5; ascension(ctx, e.S, 0, w, cx, cy);
    // one hand too many: it comes up behind your pocket, and leaves with the wallet
    if (e.T > 3500 && e.T < 7400) { const up = ramp(e.T, 3500, 500), off = ramp(e.T, 4700, 2300), X = Math.round(cx + 34 + off * w * 0.5), Y = Math.round(cy + 40 - 44 * up - Math.sin(off * 3.14) * 16), skin = '#c98a62'; ctx.fillStyle = tone(skin, 0.5); ctx.fillRect(X - 5, Y + 6, 11, 190); ctx.fillStyle = skin; ctx.fillRect(X - 4, Y + 6, 9, 190); ctx.fillStyle = tone(skin, 0.5); ctx.fillRect(X - 7, Y - 1, 15, 10); ctx.fillStyle = skin; ctx.fillRect(X - 6, Y, 13, 8);
      if (e.T > 4300) { ctx.fillStyle = '#7fd080'; ctx.fillRect(X - 8, Y - 17, 14, 6); ctx.fillStyle = '#3a1c14'; ctx.fillRect(X - 12, Y - 13, 24, 17); ctx.fillStyle = '#8a4a2c'; ctx.fillRect(X - 11, Y - 12, 22, 15); ctx.fillStyle = '#ffd27a'; ctx.fillRect(X + 5, Y - 7, 4, 4); ctx.fillStyle = skin; for (const q of [-5, -1, 3]) ctx.fillRect(X + q, Y - 3, 3, 8); } }
    audience(ctx, e.S, 0, w, h * 0.8, { color: '#160f28', rim: '#ff9f7a', phones: 0.3, bob: 3 }); };
  const FX = 290, FY = 34, FW = 196, FH = 112;
  const museum = setOf('museum', 760, 310, '#4c2030', [
    { id: 'wall', p: 1, src: art('museum', 'wall'), draw: (ctx, e) => {
      for (const [d, col] of [[13, '#54281c'], [12, '#d8a04c'], [8, '#ffe08a'], [6, '#a86a20'], [2, '#54281c']] as const) { ctx.fillStyle = col; ctx.fillRect(FX - d, FY - d, FW + d * 2, FH + d * 2); }
      for (const [x, y] of [[FX - 11, FY - 11], [FX + FW + 3, FY - 11], [FX - 11, FY + FH + 3], [FX + FW + 3, FY + FH + 3]]) { ctx.fillStyle = '#ffe08a'; disc(ctx, x + 4, y + 4, 6); ctx.fillStyle = '#a86a20'; disc(ctx, x + 4, y + 4, 2); }
      ctx.save(); ctx.beginPath(); ctx.rect(FX, FY, FW, FH); ctx.clip();
      ctx.fillStyle = '#e0607a'; ctx.fillRect(FX, FY, FW, FH); ctx.fillStyle = '#ffb07a'; for (let i = 0; i < 14; i++) { const t = (i / 14) * 6.283 + 0.1; tri(ctx, FX + 98, FY + 40, FX + 98 + Math.cos(t - 0.11) * 220, FY + 40 + Math.sin(t - 0.11) * 220, FX + 98 + Math.cos(t + 0.11) * 220, FY + 40 + Math.sin(t + 0.11) * 220); }
      ascension(ctx, 1.2, FX, FX + FW, FX + 102, FY + 46); ctx.restore();
      box(ctx, FX + 76, FY + FH + 18, 44, 9, '#ffe9b0', '#7a4828'); void e;
    } },
    { id: 'floor', p: 1, src: art('museum', 'floor'), draw: (ctx) => { for (const x of [214, 330, 446, 562]) { ctx.fillStyle = '#c89a3c'; ctx.fillRect(x, 214, 3, 32); ctx.fillStyle = '#ffe08a'; disc(ctx, x + 1, 212, 3); if (x < 560) { ctx.fillStyle = '#e0506a'; for (let i = 0; i < 116; i++) ctx.fillRect(x + i, Math.round(218 + Math.sin((i / 116) * Math.PI) * 10), 1, 3); } } } },
    peopleLayer([nova, guard]),
  ]);
  return moment({
    set: surf, people: [you, nova, guard], beats: [0, 3800, PAINT], end: 14800, still: 5200,
    shots: [
      { id: 'up', at: 0, dur: PAINT, cut: 'flash', from: { x: 240, y: 108 }, to: { x: 240, y: 108 }, overlay: drawSurf },
      { id: 'oil on canvas', at: PAINT, dur: 9000, cut: 'dip', set: museum, from: { x: 388, y: 150 }, to: { x: 388, y: 156 }, focus: follow([0, 388], [PAINT + 1900, 290], [PAINT + 3700, guard]) },
    ],
    start: () => { you.set('cheer', 'shocked'); nova.back = true; nova.set('stand', 'neutral'); guard.set('behind', 'neutral'); },
    at: [[2000, () => you.set('cheer', 'hyped')], [4300, () => you.set('neck', 'shocked')], [6000, () => you.set('cheer', 'hyped')], [PAINT + 2000, () => { nova.back = false; nova.set('crossed', 'bored'); }], [PAINT + 3100, () => nova.walkTo(20, 95)], [PAINT + 3700, () => guard.walkTo(450, 70)], [PAINT + 5700, () => guard.set('selfie', 'hyped')]],
    hud: (ctx, e) => {
      if (e.T < PAINT) { confetti(ctx, e, 0, 70, ['#ffe08a', '#ffffff', '#ffb0c0']); }
    },
  });
}

// ── INFLUENCER: do not sneeze ──
export function influencer(c: Cast): Moment {
  const IDS = ['customer', 'grandpa', 'coworker', 'stranger', 'fan', 'rich', 'mum', 'kid'], AT = [330, 412, 492, 704, 784, 866, 250, 946];
  const crowd = IDS.map((id, i) => actor(c.who(id), AT[i], 248 + (i % 2) * 4, LIGHT.day, 15));
  const you = actor(c.you, 600, 266, youLight(LIGHT.day, WHITE, CYAN), 30);
  const SNEEZE = 7000, CHOO = 9700, AFTER = 11600;
  const MOVES: [number, string, string][] = [[0, 'hold', 'calm'], [900, 'sip', 'calm'], [2900, 'hold', 'happy'], [3600, 'neck', 'neutral'], [4700, 'hips', 'smug'], [5400, 'double_peace', 'wink'], [6100, 'flex', 'smug'], [SNEEZE, 'stand', 'shocked'], [SNEEZE + 900, 'gasp', 'shocked'], [CHOO, 'caught', 'silly'], [AFTER, 'shrug', 'shocked']];
  const HELP = AFTER + 1600;
  const set = street('day', [...crowd, you], undefined, (ctx, e) => {
    for (let i = 0; i < 9; i++) { const fly = e.T > CHOO ? (e.T - CHOO) / 900 : 0; const jump = MOVES.some(([t]) => e.T >= t && e.T < t + 160) ? 3 : 0; sprite(ctx, PIGEON, 420 + i * 42 + fly * (hash(i, 1) - 0.5) * 300, 274 + (i % 2) * 4 - jump - fly * (120 + hash(i, 2) * 120), PIGEON_COLS, 1, i % 2 === 0); }
    // Afterwards, everybody has a tissue for you.
    if (e.T > HELP + 190) for (const a of crowd) { const [x, y] = a.anchor('handR'); ctx.fillStyle = '#c8c0dc'; ctx.fillRect(Math.round(x) - 6, Math.round(y) - 9, 13, 11); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 5, Math.round(y) - 10, 11, 10); ctx.fillRect(Math.round(x) - 2, Math.round(y) - 13, 4, 4); ctx.fillRect(Math.round(x) + 3, Math.round(y) - 12, 3, 3); }
    // The sneeze: everything the street wasn't holding down.
    if (e.T > CHOO) { const t = (e.T - CHOO) / 1000; for (let i = 0; i < 90; i++) { const x = 600 + (hash(i, 1) - 0.5) * 620 * Math.min(1, t * 2.2), y = 250 - Math.sin(Math.min(1, t * 0.55) * Math.PI) * (60 + hash(i, 2) * 130); if (t > 1.85) break; ctx.fillStyle = ['#ffffff', '#e0506a', '#ffd86a', '#7fb0a0', '#8a5a40'][i % 5]; ctx.fillRect(Math.round(x), Math.round(y), 3 + (i % 3) * 2, 2 + (i % 2) * 3); } }
  });
  const flash = (e: Env) => MOVES.find(([t], i) => i > 1 && i < 7 && e.T >= t && e.T < t + 200);
  return moment({
    set, people: [you, ...crowd], beats: [0, 3600, SNEEZE, AFTER], end: 16000, still: 4000,
    slow: [[CHOO - 900, CHOO, 0.4]],
    shots: [
      { id: 'one sip', at: 0, dur: 1700, zoom: 2, cut: 'dip', from: { x: 600, y: 126 }, to: { x: 600, y: 124 }, focus: 600 },
      { id: 'the whole street', at: 1700, dur: SNEEZE - 1700, from: { x: 600, y: 158 }, to: { x: 600, y: 158 }, focus: follow([0, 640], [2600, 744], [3600, 560], [4700, 450], [6000, 640]) },
      { id: 'the nose', at: SNEEZE, dur: CHOO - SNEEZE, zoom: 2, from: { x: 600, y: 122 }, to: { x: 600, y: 118 }, focus: 600, overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#22163a', 0.5, 0.36, 0.72 - ramp(e.T, SNEEZE, 2600) * 0.2, 40) },
      { id: 'CHOO', at: CHOO, dur: AFTER - CHOO, cut: 'flash', from: { x: 600, y: 160 }, to: { x: 600, y: 160 }, focus: 600, shake: 10, shakeMs: 1500 },
      { id: 'the silence', at: AFTER, dur: 6000, from: { x: 600, y: 158 }, to: { x: 604, y: 156 }, focus: follow([0, you], [HELP, 660], [HELP + 1600, 560]) },
    ],
    start: () => { you.set('hold', 'calm'); crowd.forEach((a, i) => { a.flip = i % 2 === 1; a.set('hold', 'calm'); }); },
    // You first; the street a blink later.
    at: MOVES.slice(1).flatMap(([t, pose, face]) => [[t, () => you.set(pose, face)], [t + (t === CHOO ? 120 : t === 900 ? 1100 : 190), () => crowd.forEach((a) => a.set(pose, face))]] as [number, () => void][])
      .concat([[HELP, () => crowd.forEach((a) => { a.flip = a.x > you.x; a.set('offer', 'happy'); })], [HELP + 900, () => you.set('neck', 'smile')]]),
    hud: (ctx, e) => {
      const f = flash(e); if (f) { ctx.fillStyle = '#ffffff'; for (const [x, y, w, h] of [[0, 0, e.vw, 4], [0, 0, 4, e.vh], [e.vw - 4, 0, 4, e.vh]]) ctx.fillRect(x, y, w, h); }
      const wait: [number, string, number][] = [[SNEEZE + 300, c.say.a, 2], [SNEEZE + 1100, c.say.b, 3], [SNEEZE + 1900, c.say.c, 3]];
      const now = wait.filter(([t]) => e.T >= t).pop(); if (now && e.T < CHOO) slam(ctx, e, now[1], now[0], { y: 0.1, scale: now[2], color: '#fff6da' });
      if (e.T >= CHOO && e.T < AFTER) { slam(ctx, e, c.say.choo, CHOO, { y: 0.12, scale: 6, color: '#ffe04a', edge: '#b02c4c' }); }
    },
  });
}

// ── 250,000 · HOUSEHOLD HANDLE: the nans assemble ──
export function nans(c: Cast): Moment {
  const nan = actor(c.who('grandma'), 470, 262, LIGHT.indoor);
  const others = [actor(c.who('nan-2'), 0, 0, LIGHT.stage), actor(c.who('nan-3'), 0, 0, LIGHT.stage), actor(c.who('grandma'), 0, 0, LIGHT.stage), actor(c.who('nan-2'), 0, 0, LIGHT.fire)];
  const squad = [actor(c.who('nan-2'), 476, 256, LIGHT.indoor), actor(c.who('nan-3'), 540, 262, LIGHT.indoor)];
  const you = actor(c.you, 200, 264, youLight(LIGHT.indoor, WARM, CYAN)), cover = actor(c.you, 0, 0, LIGHT.day, 12);
  const LIFTED = 2700, GLASSES = 4000, CALL = 7400, JUMPER = 11600;
  const phone = (ctx: Ctx, e: Env) => {
    const r = e.T < LIFTED && Math.floor(e.T / 60) % 2 && Math.floor(e.T / 700) % 2 === 0 ? 1 : 0, x = 590 + r, y = 184;
    ctx.fillStyle = '#5a1424'; ctx.fillRect(x - 1, y, 34, 13); ctx.fillStyle = '#c8344c'; ctx.fillRect(x, y + 1, 32, 11); ctx.fillStyle = '#fff2dc'; disc(ctx, x + 16, y + 6, 5); ctx.fillStyle = '#5a1424'; disc(ctx, x + 16, y + 6, 1);
    if (e.T >= LIFTED && e.T < JUMPER) { // the handset is at her ear, on its curly cord
      const [hx, hy] = nan.anchor('handR'); ctx.fillStyle = '#5a1424'; for (let i = 0; i <= 90; i++) { const k = i / 90; ctx.fillRect(Math.round(hx + (x + 4 - hx) * k + Math.sin(i * 1.1) * 2), Math.round(hy + 10 + (y - hy - 8) * k + Math.sin(k * Math.PI) * 26), 2, 1); }
    } else { ctx.fillStyle = '#e0506a'; ctx.fillRect(x - 3, y - 6 - r * 2, 38, 5); ctx.fillRect(x - 4, y - 5 - r * 2, 8, 7); ctx.fillRect(x + 28, y - 5 - r * 2, 8, 7); }
  };
  /** A telephone's handset, upright at somebody's ear. */
  const handset = (ctx: Ctx, x: number, y: number, col: string) => { x = Math.round(x); y = Math.round(y); ctx.fillStyle = '#2c1020'; ctx.fillRect(x - 5, y - 14, 10, 9); ctx.fillRect(x - 5, y + 5, 10, 9); ctx.fillRect(x + 0, y - 9, 6, 20); ctx.fillStyle = col; ctx.fillRect(x - 4, y - 13, 8, 7); ctx.fillRect(x - 4, y + 6, 8, 7); ctx.fillRect(x + 1, y - 8, 4, 18); };
  /** The jumper: your initials would have been subtle. It has your whole face. */
  const JUMPER_ART = ['.aa....aaa....aa.', 'aaaa..a...a..aaaa', 'aabaaaaaaaaaaabaa', 'abaaabaaabaaabaab', 'aaabaaakkkaaabaaa', 'aa.aaakfffkaaa.aa', 'aa.baakfkfkaab.aa', 'aa.aaakfffkaaa.aa', 'ab.aabakkkabaa.ba', '...abaaabaaaba...', '...aabaaaabaaa...', '...bbbbbbbbbbb...'];
  const set = setOf('nan', 760, 310, '#6a7c5c', [
    { id: 'wall', p: 1, src: art('nan', 'wall'), draw: (ctx, e) => {
      // the shrine: photos of you, a map, wool from pin to pin
      if (e.T > CALL) {
        box(ctx, 300, 20, 190, 122, '#e8d8b4', '#7a4430'); ctx.fillStyle = '#8fb898'; for (const [x, y, r, ry] of [[340, 60, 26, 18], [396, 96, 30, 22], [446, 52, 24, 16], [360, 112, 14, 9]]) disc(ctx, x, y, r, ry);
        const P = [[334, 56], [360, 74], [392, 90], [420, 104], [446, 50], [404, 44], [352, 112], [470, 92]], n = Math.min(P.length, Math.floor((e.T - CALL) / 1) > 3000 ? P.length : 3);
        ctx.fillStyle = '#e0406a'; for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 40; k++) ctx.fillRect(Math.round(P[i][0] + ((P[i + 1][0] - P[i][0]) * k) / 40), Math.round(P[i][1] + ((P[i + 1][1] - P[i][1]) * k) / 40 + Math.sin((k / 40) * 3.14) * 5), 1, 1);
        P.slice(0, n).forEach(([x, y]) => { ctx.fillStyle = '#22163a'; ctx.fillRect(x, y, 1, 5); ctx.fillStyle = '#ff5f7a'; disc(ctx, x, y - 1, 2); });
      }
    } },
    { id: 'floor', p: 1, src: art('nan', 'floor'), draw: phone },
    { id: 'people', p: 1, draw: (ctx, e) => {
      drawPeople(ctx, e, e.T >= JUMPER ? [you, nan, ...squad] : [nan]);
      if (e.T >= JUMPER) { const [hx, hy] = nan.anchor('handL'), x = Math.round(nan.x - 34), y = Math.round(hy - 3); void hx; sprite(ctx, JUMPER_ART, x, y, { a: '#e0506a', b: '#fff2dc', k: hairOf(c.you), f: skinOf(c.you) }, 4); ctx.fillStyle = '#1a1030'; ctx.fillRect(x + 30, y + 23, 3, 4); ctx.fillRect(x + 36, y + 23, 3, 4); ctx.fillStyle = '#e8b890'; ctx.fillRect(x + 5, y - 2, 8, 6); ctx.fillRect(x + 55, y - 2, 8, 6); }
      // the magazine she is reading, with you all over the cover
      if (e.T < 1300) { const [ax, ay] = nan.anchor('handL'), [bx] = nan.anchor('handR'), x = Math.round((ax + bx) / 2), y = Math.round(ay); box(ctx, x - 16, y - 26, 32, 38, '#ffd27a', '#22163a'); ctx.fillStyle = '#e0406a'; ctx.fillRect(x - 15, y - 25, 30, 5); ctx.drawImage(cover.picture(), 50, 34, 28, 30, x - 14, y - 19, 28, 30); }
      if (e.T >= LIFTED && e.T < JUMPER) { const [hx, hy] = nan.anchor('handR'); handset(ctx, hx, hy, '#e0506a'); }
    } },
  ]);
  /** Four nans, four phones, one purpose. */
  const split = (ctx: Ctx, w: number, h: number, e: Env) => {
    const BG = [['#e0506a', '#f07a8a'], ['#3c8a84', '#5cb0a4'], ['#6a48b0', '#8c68d8'], ['#e8904c', '#ffb87a']], says = ['heart', 'soup', 'note', 'yarn'] as const, phones = ['#ffe04a', '#ffffff', '#ff8fb8', '#7fd0c0'];
    const n = w > 260 ? 4 : 2, sw = w / n, rows = n === 4 ? 1 : 2, rh = Math.ceil(h / rows);
    others.forEach((a, i) => {
      const t0 = CALL + i * 520; if (e.T < t0) return;
      const drop = Math.round((1 - ramp(e.T, t0, 200)) * -h), x = Math.round((i % n) * sw), y = Math.floor(i / n) * rh + drop, W = Math.ceil(sw);
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, W, rh); ctx.clip();
      ctx.fillStyle = BG[i][0]; ctx.fillRect(x, y, W, rh); ctx.fillStyle = BG[i][1]; for (let k = -4; k < 12; k++) tri(ctx, x + k * 30 + ((e.S * 20) % 30), y, x + k * 30 + 14 + ((e.S * 20) % 30), y, x + k * 30 - 40, y + rh, h);
      const px = Math.round(x + W / 2 - 64), py = Math.round(y + (n === 4 ? rh - 176 : rh - 96)); ctx.drawImage(a.picture(), px, py); handset(ctx, px + a.anchor('handR')[0] - a.x + 64, py + a.anchor('handR')[1] - a.y + 186, phones[i]);
      if (e.T > t0 + 260) { const bx = Math.round(x + (n === 4 ? W / 2 - 24 : 3)), by = y + (n === 4 ? 26 : 26), q = n === 4 ? 4 : 2, bw = 12 * q, bh = 10 * q; ctx.fillStyle = '#22163a'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2); ctx.fillStyle = '#fffaf0'; ctx.fillRect(bx, by, bw, bh); icon(ctx, says[i], bx + bw / 2, by + bh / 2, q); }
      ctx.restore(); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + W - 1, y, 2, rh); ctx.fillRect(x, y + rh - 1, W, 2);
    });
  };
  return moment({
    set, people: [nan, you, cover, ...others, ...squad], beats: [0, GLASSES, CALL, JUMPER], end: 16600, still: 2400,
    shots: [
      { id: 'one nan', at: 0, dur: GLASSES, cut: 'dip', from: { x: 460, y: 148 }, to: { x: 512, y: 147 }, focus: follow([0, nan], [900, 590], [1800, nan]) },
      { id: 'the glasses', at: GLASSES, dur: CALL - GLASSES, zoom: 2, from: { x: 556, y: 128 }, to: { x: 552, y: 116 }, focus: 550, overlay: (ctx, _w, _h, e) => { if (e.T > GLASSES + 1500) speedLines(ctx, e, '#3a1826', 0.5, 0.36, 0.7, 30); } },
      { id: 'the network', at: CALL, dur: JUMPER - CALL, from: { x: 400, y: 148 }, to: { x: 400, y: 148 }, overlay: split },
      { id: 'the jumper', at: JUMPER, dur: 6000, cut: 'flash', from: { x: 330, y: 148 }, to: { x: 330, y: 147 }, focus: follow([0, you], [JUMPER + 900, nan], [JUMPER + 3400, 230]) },
    ],
    start: () => { nan.place(470, 262); nan.set('read', 'calm'); cover.set('peace', 'silly'); you.set('caught', 'shocked'); others.forEach((a, i) => a.set('call', ['hyped', 'angry', 'happy', 'smug'][i])); squad[0].set('clap', 'happy'); squad[1].set('heart_hands', 'happy'); },
    at: [[900, () => nan.set('read', 'shocked')], [1300, () => { nan.set('stand', 'neutral'); nan.walkTo(552, 80); }], [LIFTED - 200, () => nan.set('call', 'neutral')], [GLASSES + 300, () => nan.set('call', 'shocked')], [GLASSES + 1500, () => nan.set('call', 'angry')],
      [JUMPER, () => { nan.place(330, 264); nan.set('holdup', 'happy'); }], [JUMPER + 3400, () => you.set('heart_hands', 'smile')]],
    hud: (ctx, e) => {
      if (e.T < LIFTED - 200 && Math.floor(e.T / 700) % 2 === 0) text(ctx, c.say.ring, 606 - e.ox, 160 - e.oy, '#c8344c', { align: 'c', scale: 2, edge: '#fffaf0' });
      bubbles(ctx, e, [{ at: GLASSES + 1600, until: CALL, by: nan, text: c.say.know }, { at: JUMPER + 1200, until: 99999, by: nan, icon: 'heart' }]);
      if (e.T > JUMPER) mark(ctx, e, you, '!?', JUMPER + 300, JUMPER + 2400);
    },
  });
}

// ── 500,000 · HALF A MILLION: the lace ──
export function laces(c: Cast): Moment {
  const you = actor(c.you, 160, 262, youLight(LIGHT.day, WHITE, CYAN), 30);
  const crew = [actor(c.who('chef'), 0, 268, LIGHT.day, 24), actor(c.who('fan-2'), 0, 270, LIGHT.day, 24), actor(c.who('coworker'), 0, 268, LIGHT.day, 24), actor(c.who('theo'), 0, 256, LIGHT.day, 24)];
  const watch = [actor(c.who('customer'), 520, 242, LIGHT.day, 12), actor(c.who('kid'), 800, 242, LIGHT.day, 12), actor(c.who('mum'), 440, 240, LIGHT.day, 12), actor(c.who('grandpa'), 880, 240, LIGHT.day, 12)];
  const LACE = 4000, PIT = 7400, DONE = 9500, X = 660;
  // Two loose ends, white with a dark edge so they show against the shoe and the pavement; they flick as you walk.
  const lace = (ctx: Ctx, x: number, y: number, S: number) => {
    const dots: [number, number, string][] = [];
    for (const d of [-1, 1]) for (let i = 0; i < 11; i++) dots.push([Math.round(x + d * (1 + i * 0.75)), Math.round(Math.min(y + 5, y - 1 + i * 0.7 + Math.sin(i * 0.6 + S * 7 + d))), i > 8 ? '#ff5f7a' : '#ffffff']);
    ctx.fillStyle = '#22163a'; for (const [px, py] of dots) ctx.fillRect(px - 1, py - 1, 3, 3);
    for (const [px, py, col] of dots) { ctx.fillStyle = col; ctx.fillRect(px, py, 1, 1); }
  };
  const set = street('day', [you, ...watch], undefined, (ctx, e) => {
    const pulled = e.T > PIT + 200 && e.T < DONE; if (e.T > 1500 && e.T < DONE && !pulled) lace(ctx, ...you.lace('r'), e.S);
    if (e.T > DONE + 2300) lace(ctx, ...you.lace('l'), e.S);
    if (e.T >= PIT - 200 && e.T < DONE + 700) {
      drawPeople(ctx, e, crew);
      // each end of the lace pulled tight, from the shoe up to a pair of hands
      if (pulled) for (const a of crew.slice(0, 2)) {
        const [sx, sy] = you.lace('r'), [hx, hy] = a.anchor('handR'), at = (i: number) => [Math.round(sx + ((hx - sx) * i) / 30), Math.round(sy - 2 + ((hy - sy + 2) * i) / 30)];
        ctx.fillStyle = '#22163a'; for (let i = 0; i <= 30; i++) { const [x, y] = at(i); ctx.fillRect(x - 1, y - 1, 3, 3); }
        ctx.fillStyle = '#ffffff'; for (let i = 0; i <= 30; i++) { const [x, y] = at(i); ctx.fillRect(x, y, 1, 1); }
      }
      // the lollipop sign, the tyre gun's sparks round the shoe
      const [hx, hy0] = crew[3].anchor('handR'), hy = hy0 - 34; ctx.fillStyle = '#c8c8d8'; ctx.fillRect(Math.round(hx), Math.round(hy) - 46, 3, 100); ctx.fillStyle = skinOf(c.who('theo')); ctx.fillRect(Math.round(hx) - 2, Math.round(hy0) - 3, 6, 5); const go = e.T > DONE - 200; ctx.fillStyle = go ? '#3ca860' : '#c8344c'; disc(ctx, hx + 1, hy - 56, 15); ctx.fillStyle = '#ffffff'; for (let a = 0; a < 60; a++) ctx.fillRect(Math.round(hx + 1 + Math.cos(a / 60 * 6.283) * 13), Math.round(hy - 56 + Math.sin(a / 60 * 6.283) * 13), 1, 1); text(ctx, go ? 'GO' : 'STOP', hx + 1, hy - 58, '#ffffff', { align: 'c' });
      if (e.T > PIT + 300 && e.T < DONE - 200) for (let i = 0; i < 26; i++) { const t = (e.S * 3 + hash(i, 1)) % 1, a = -3.14 * hash(i, 2); ctx.fillStyle = i % 2 ? '#ffe04a' : '#ffffff'; ctx.fillRect(Math.round(X + 6 + Math.cos(a) * t * 60), Math.round(256 + Math.sin(a) * t * 40 + t * t * 30), 2, 1); }
    }
  });
  return moment({
    set, people: [you, ...crew, ...watch], beats: [0, LACE, PIT, DONE + 400], end: 15000, still: PIT + 1200,
    slow: [[LACE, PIT - 300, 0.35]],
    shots: [
      { id: 'unstoppable', at: 0, dur: LACE, cut: 'dip', from: { x: 330, y: 158 }, to: { x: 640, y: 158 }, focus: () => you.x },
      { id: 'the lace', at: LACE, dur: 1700, zoom: 2, from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, track: () => ({ x: Math.round(you.x + 6), y: 250 }), focus: () => you.x + 6, overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#ffffff', 0.5, 0.42, 0.6) },
      { id: 'the gasp', at: LACE + 1700, dur: PIT - LACE - 1700, zoom: 2, from: { x: 484, y: 104 }, to: { x: 476, y: 104 }, focus: follow([0, watch[2]], [LACE + 2500, watch[0]]) },
      { id: 'pit stop', at: PIT, dur: DONE - PIT + 700, cut: 'flash', from: { x: X, y: 160 }, to: { x: X, y: 160 }, focus: X, shake: 4, shakeMs: 2000 },
      { id: 'world record', at: DONE + 700, dur: 6000, from: { x: X, y: 158 }, to: { x: X + 70, y: 158 }, focus: () => you.x },
    ],
    start: () => { you.place(150, 262); you.set('stand', 'smug'); you.walkTo(X, 112); watch.forEach((a, i) => { a.flip = a.x > X; a.set(['phone', 'selfie', 'stand', 'phone'][i], 'happy'); }); crew.forEach((a, i) => { a.place(X + [-520, 540, -620, 480][i], a.y); a.flip = i % 2 === 1; a.set(i < 2 ? 'kneel' : i === 2 ? 'clip' : 'sign', 'angry'); }); },
    at: [[LACE + 1700, () => watch.forEach((a) => a.set('gasp', 'shocked'))], [LACE + 1800, () => { you.place(X); you.set('stand', 'shocked'); }], [PIT, () => you.set('behind', 'shocked')], [DONE, () => { you.set('model', 'smug'); watch.forEach((a) => a.set('cheer', 'hyped')); }], [DONE + 1200, () => you.walkTo(X + 90, 60)], [DONE + 2700, () => you.set('caught', 'shocked')], [DONE + 3100, () => watch.forEach((a) => a.set('gasp', 'shocked'))]],
    step: (_dt, _S, T) => {
      // In like a rocket, a blur of elbows, out again.
      const inn = ramp(T, PIT - 150, 350), out = ramp(T, DONE, 450);
      crew.forEach((a, i) => { const home = X + [-34, 46, -104, 124][i], far = X + [-520, 540, -620, 480][i]; a.x = far + (home - far) * inn * (1 - out); if (T > PIT + 200 && T < DONE && i < 2) { a.x += Math.sin(T * 0.05 + i) * 2; a.lift = 0; } else a.lift = 0; });
    },
    hud: (ctx, e) => {
      if (e.T >= PIT && e.T < PIT + 900) slam(ctx, e, c.say.pit, PIT, { y: 0.12, scale: 5, color: '#ffe04a', edge: '#b02c4c' });
      if (e.T >= PIT) { const s = e.T < DONE ? (((e.T - PIT) / (DONE - PIT)) * 2.1).toFixed(1) : c.say.time, done = e.T >= DONE, k = done ? 4 : 2, w = done ? 66 : 50, hh = done ? 34 : 22, ty = done ? e.vh * 0.02 : e.vh * (e.vw > 200 ? 0.08 : 0.01), x = done ? e.vw / 2 - w / 2 : e.vw - w - 10, col = done ? (Math.floor(e.T / 160) % 2 ? '#ffe04a' : '#ffffff') : '#8ff0b0'; if (e.T < DONE + 2600) { box(ctx, x, ty, w, hh, '#120d20', col); text(ctx, s, x + w / 2, ty + (hh - 5 * k) / 2, col, { align: 'c', scale: k }); } }
      if (e.T > DONE) confetti(ctx, e, DONE, 60);
      if (e.T > DONE + 2700) mark(ctx, e, you, '!', DONE + 2700, 99999);
    },
  });
}
