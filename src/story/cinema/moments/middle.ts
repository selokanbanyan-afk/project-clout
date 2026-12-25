// ─────────────────────────────────────────────────────────────
// THE MIDDLE MOMENTS: 25,000 (the duel) · 35,000 (the queue) ·
// 50,000 (the painting) · Influencer (the sneeze) · 250,000 (the nans) ·
// 500,000 (the lace). Safe to edit: times, camera points, poses, colours.
// ─────────────────────────────────────────────────────────────

import type { Actor, Held } from '../actor';
import { backdrop } from './backdrops';
import { drawGlow, hash, type Ctx, type Env, type SetDef } from '../engine';
import { CYAN, GOLD, LIGHT, ORANGE, PIGEON, PIGEON_COLS, PINK, WARM, WHITE, actor, art, audience, box, bubbles, confetti, disc, drawPeople, flashes, follow, hairOf, heartStream, heldCup, heldHeart, heldPhone, icon, mark, near, gliding, miniFace, moment, peopleLayer, photo, portrait, ramp, setOf, skinOf, textWidth, youLight, speedLines, sprite, street, sunburst, text, tri, type Cast, type Moment } from './kit';

// ── 25,000 · WORTH COMPETING WITH: a duel, with phones ──
export function duel(c: Cast): Moment {
  const you = actor(c.you, 330, 268, youLight(LIGHT.dusk, ORANGE, PINK, 0.9), 30);
  const rival = actor(c.who('rival'), 770, 268, { tint: [0.62, 0.42, 0.5], rims: [{ side: -1, color: [255, 190, 110], k: 0.75 }] }, 30);
  const EYES = 2800, DRAW = 6000, AFTER = 7300, DEAD = AFTER + 2600, WON = AFTER + 5000;
  const petals = (ctx: Ctx, e: Env) => confetti(ctx, e, -4000, 60, ['#ffb0a0', '#ff8a7a', '#ffd0b0'], 26, 60);
  const field = setOf('field', 1100, 310, '#3a1c4c', [
    { id: 'sky', p: 0.3, src: art('field', 'sky') }, { id: 'hills', p: 0.7, src: art('field', 'hills') },
    { id: 'grass', p: 1, src: art('field', 'grass') }, peopleLayer([you, rival]),
    // the phones, worn like pistols until the draw
    { id: 'holster', p: 1, draw: (ctx, e) => { if (e.T >= DRAW - 60) return; for (const [a, d] of [[you, 1], [rival, -1]] as const) { const x = Math.round(a.x + d * 13), y = Math.round(a.y - 80); ctx.fillStyle = '#5a3020'; ctx.fillRect(x - 5, y + 3, 10, 13); ctx.fillRect(x - 6, y + 1, 12, 3); ctx.fillStyle = '#120a20'; ctx.fillRect(x - 3, y - 5, 7, 9); ctx.fillStyle = '#a8f0ff'; ctx.fillRect(x - 2, y - 4, 5, 7); ctx.fillStyle = '#ffd87a'; ctx.fillRect(x - 1, y + 8, 2, 2); if (a.pose === 'ready') a.fingers(ctx, x - d, y); } } },
    { id: 'hearts', p: 1, draw: (ctx, e) => { if (e.T > AFTER + 600) { const [x, y] = you.anchor('handR'); if (e.T < WON) heartStream(ctx, e.S, [x, y - 10], [x + 60, -30], { n: 16, arc: 0, speed: 0.6 }); } } },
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
    set: field, people: [you, rival], beats: [0, EYES, AFTER, DEAD], end: WON + 4200, still: WON + 1600,
    slow: [[DRAW + 200, DRAW + 700, 0.4]],
    shots: [
      { id: 'sunset', at: 0, dur: EYES, cut: 'dip', from: { x: 550, y: 168 }, to: { x: 550, y: 160 }, focus: follow([0, you], [1300, rival]) },
      { id: 'the eyes', at: EYES, dur: 2100, from: { x: 550, y: 160 }, to: { x: 550, y: 160 }, overlay: faces },
      { id: 'the hand on the phone', at: EYES + 2100, dur: DRAW - EYES - 2100, zoom: 2, from: { x: 384, y: 165 }, to: { x: 392, y: 164 }, focus: 396 },
      { id: 'the draw', at: DRAW, dur: AFTER - DRAW, set: cut, from: { x: 240, y: 108 }, to: { x: 240, y: 108 }, overlay: drawCut },
      { id: 'back to back', at: AFTER, dur: DEAD - AFTER, cut: 'flash', from: { x: 550, y: 160 }, to: { x: 550, y: 160 }, focus: follow([0, you], [AFTER + 1500, rival]) },
      { id: 'the phone dies', at: DEAD, dur: WON - DEAD, zoom: 2, from: { x: 462, y: 124 }, to: { x: 458, y: 122 }, focus: 452 },
      { id: 'fair enough', at: WON, dur: 5000, from: { x: 550, y: 160 }, to: { x: 550, y: 158 }, focus: follow([0, rival], [WON + 1400, you]) },
    ],
    start: () => { you.place(390, 268); rival.place(710, 268); you.set('pockets', 'calm'); rival.set('sass', 'smug'); rival.flip = true; you.look = 1; rival.look = -1; },
    at: [[1100, () => rival.set('hair_flip', 'smug')], [2000, () => rival.set('power', 'smug')], [EYES, () => { you.look = 0; rival.look = 0; you.set('ready', 'angry'); rival.set('ready', 'angry'); }], [EYES + 2100, () => { you.look = 1; rival.look = -1; }],
      [DRAW - 60, () => { you.set('selfie', 'angry'); rival.set('selfie', 'angry'); }],
      [AFTER, () => { you.look = 0; rival.look = 0; you.place(626, 268); rival.place(474, 268); rival.flip = true; you.set('selfie', 'smug'); rival.set('selfie', 'smug'); }],
      [DEAD + 900, () => rival.set('selfie', 'shocked')], [WON, () => { rival.flip = false; rival.look = 1; rival.set('crossed', 'pout'); you.set('raise', 'hyped'); you.held = heldPhone(); }], [WON + 1500, () => rival.set('clap', 'pout')], [WON + 2300, () => { you.look = -1; you.set('raise', 'smile'); }]],
    hud: (ctx, e) => {
      if (e.shot.set !== cut && !(e.T >= EYES && e.T < EYES + 2100)) petals(ctx, e);
      if (e.T > AFTER + 500 && (e.T < DEAD || e.T >= WON)) {
        // The score: hearts for each photo. Yours runs away; the other one never starts.
        const run = Math.round(25000 * ramp(e.T, AFTER + 700, 1500));
        near(ctx, e, () => { for (const [a, n] of [[you, run], [rival, 0]] as const) { const t = `♥ ${n.toLocaleString('en-US')}`, k = 2, w = textWidth('♥ 25,000', k) + 12, x = Math.round(a.x - e.ox - w / 2), y = Math.round(72 - e.oy); if (x + w < 0 || x > e.vw) continue; box(ctx, x, y, w, 20, n ? '#e0406a' : '#5a4a68', '#22163a'); text(ctx, t, x + w / 2, y + 5, '#ffffff', { align: 'c', scale: k }); } });
      }
      if (e.T >= DEAD && e.T < WON) {
        // Why: the battery beside the other phone blinks red, then it is empty.
        const [hx, hy] = rival.anchor('handR'), x = Math.max(4, Math.round(hx - e.ox - 22)), y = Math.round(hy - e.oy - 42), dead = e.T > DEAD + 900;
        box(ctx, x, y, 40, 18, '#22163a', '#ffffff'); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 40, y + 5, 3, 8);
        if (!dead && Math.floor(e.T / 200) % 2) { ctx.fillStyle = '#ff3b5c'; ctx.fillRect(x + 4, y + 4, 6, 10); }
        if (dead) { ctx.fillStyle = '#ff3b5c'; for (let i = 0; i < 10; i++) { ctx.fillRect(x + 15 + i, y + 4 + i, 2, 1); ctx.fillRect(x + 24 - i, y + 4 + i, 2, 1); } }
      }
      if (e.T > WON) confetti(ctx, e, WON, 50);
    },
  });
}

// ── 35,000 · QUEUE MATERIAL: you join a queue to see what it is for. It is for you ──
export function queue(c: Cast): Moment {
  const IDS = ['customer', 'fan', 'grandpa', 'coworker', 'stranger', 'kid', 'rich', 'mum', 'fan-2'];
  const POSES = ['phone', 'bopA', 'read', 'hold', 'crossed', 'phone', 'think', 'neck', 'bopA'];
  const line = IDS.map((id, i) => actor(c.who(id), 250 + i * 74, 254 + (i % 2) * 5, LIGHT.day, 12));
  const rio = actor(c.who('rio'), 1136, 258, LIGHT.day), first = line[8], next = line[7];
  const you = actor(c.you, 60, 262, youLight(LIGHT.day, WHITE, CYAN), 30), face = actor(c.you, 0, 0, LIGHT.day, 12);
  const PAN = 3500, FRONT = 8600, SEAT = FRONT + 2800, SIGNED = SEAT + 1700;
  /** The photo you sign, in a hand; and the pen in the other. */
  const card = (hand: 'l' | 'r'): Held => ({ hand, draw: (ctx, x, y) => { box(ctx, x - 8, y - 17, 17, 19, '#fffaf0', '#22163a'); miniFace(ctx, c.you, x - 4, y - 13); } });
  const pen: Held = { hand: 'r', draw: (ctx, x, y) => { ctx.fillStyle = '#22163a'; for (let i = -7; i < 9; i++) ctx.fillRect(x - Math.round(i * 0.5) - 1, y + i - 2, 4, 2); ctx.fillStyle = '#ffd84a'; for (let i = -6; i < 5; i++) ctx.fillRect(x - Math.round(i * 0.5), y + i - 2, 2, 1); } };
  const table = (ctx: Ctx) => {
    ctx.save(); ctx.translate(-70, 0);
    ctx.fillStyle = '#7a4430'; ctx.fillRect(1056, 214, 98, 6); ctx.fillStyle = '#e0406a'; ctx.fillRect(1060, 220, 90, 46); ctx.fillStyle = '#b02c4c'; for (let x = 1066; x < 1148; x += 10) ctx.fillRect(x, 220, 3, 46);
    for (const [x, n] of [[1124, 4], [1074, 2]]) for (let i = 0; i < n; i++) box(ctx, x, 211 - i * 2, 18, 4, '#fffaf0', '#22163a'); // the photos to sign
    ctx.restore();
  };
  const things = (ctx: Ctx, e: Env) => {
    // a rope along the queue, tents for those who slept here, pigeons waiting their turn
    for (let x = 220; x < 890; x += 98) { ctx.fillStyle = '#c89a3c'; ctx.fillRect(x, 228, 3, 26); ctx.fillStyle = '#ffe08a'; disc(ctx, x + 1, 226, 3); if (x < 780) { ctx.fillStyle = '#b02c4c'; for (let i = 0; i < 98; i++) ctx.fillRect(x + i, Math.round(232 + Math.sin((i / 98) * Math.PI) * 9), 1, 3); } }
    for (const [x, col, dark] of [[470, '#ff9f5a', '#c8602c'], [692, '#7fd0c0', '#3c8a84']] as const) { ctx.fillStyle = dark; tri(ctx, x - 46, 250, x + 46, 250, x, 176); ctx.fillStyle = col; tri(ctx, x - 42, 250, x + 12, 250, x - 4, 180); ctx.fillStyle = '#22163a'; tri(ctx, x - 18, 250, x + 4, 250, x - 6, 206); }
    for (let i = 0; i < 11; i++) sprite(ctx, PIGEON, 640 + i * 13, 276 - (Math.floor(e.S * 2 + i * 0.7) % 5 === 0 ? 1 : 0), PIGEON_COLS, 1, true);
    // the front: a board with your face on it, and an empty chair behind the table
    ctx.save(); ctx.translate(-70, 0);
    ctx.fillStyle = '#b02c4c'; ctx.fillRect(1062, 130, 3, 90); ctx.fillRect(1145, 130, 3, 90);
    box(ctx, 1052, 26, 106, 106, '#fffaf0', '#e0406a'); ctx.fillStyle = '#ffd27a'; ctx.fillRect(1057, 31, 96, 96); ctx.fillStyle = '#ffe9a8'; disc(ctx, 1105, 78, 44); ctx.save(); ctx.beginPath(); ctx.rect(1057, 31, 96, 96); ctx.clip(); portrait(ctx, face, 1065, 45, 2); ctx.restore();
    for (const [x, y] of [[1066, 40], [1140, 48], [1070, 112]]) text(ctx, '♥', x, y, '#e0406a', { align: 'c', scale: 2 });
    // the chair: a padded red back in a gold frame, a seat, two legs
    ctx.fillStyle = '#7a4a18'; ctx.fillRect(1087, 160, 36, 54); ctx.fillStyle = '#e8a83c'; ctx.fillRect(1088, 161, 34, 52); ctx.fillStyle = '#c8344c'; ctx.fillRect(1092, 165, 26, 44); ctx.fillStyle = '#e8607a'; ctx.fillRect(1094, 167, 22, 3); for (const [x, y] of [[1099, 178], [1111, 178], [1105, 188], [1099, 198], [1111, 198]]) { ctx.fillStyle = '#8a1c34'; ctx.fillRect(x - 1, y, 2, 2); }
    ctx.fillStyle = '#7a4a18'; ctx.fillRect(1083, 206, 44, 9); ctx.fillStyle = '#e0506a'; ctx.fillRect(1084, 207, 42, 7); ctx.fillStyle = '#e8a83c'; ctx.fillRect(1086, 215, 4, 46); ctx.fillRect(1120, 215, 4, 46);
    ctx.restore();
    if (e.T < SEAT) table(ctx);
  };
  // Once you sit down, the table is in front of you.
  const set = street('day', [...line, rio], things, (ctx, e) => {
    if (e.T < SEAT) { drawPeople(ctx, e, [you]); return; }
    you.draw(ctx); table(ctx); drawPeople(ctx, e, [first]);
  });
  return moment({
    set, people: [you, face, rio, ...line], beats: [0, PAN, FRONT, SEAT], end: SEAT + 4600, still: SIGNED + 400,
    shots: [
      { id: 'what is this for?', at: 0, dur: PAN, cut: 'dip', from: { x: 242, y: 140 }, to: { x: 252, y: 136 }, focus: follow([0, you], [3200, line[0]]) },
      { id: 'they are all thinking of one person', at: PAN, dur: FRONT - PAN, from: { x: 252, y: 136 }, to: { x: 960, y: 136 }, focus: (T) => Math.round(250 + 785 * ramp(T, PAN + 300, FRONT - PAN - 1000)) },
      { id: 'the front', at: FRONT, dur: SEAT - FRONT, cut: 'dip', from: { x: 960, y: 138 }, to: { x: 984, y: 140 }, focus: follow([0, you], [FRONT + 900, 1035], [FRONT + 1700, you]) },
      { id: 'the chair was yours', at: SEAT, dur: 5000, cut: 'dip', from: { x: 996, y: 146 }, to: { x: 990, y: 144 }, focus: follow([0, 1035], [SIGNED - 500, [first, you]], [SIGNED + 1100, 1035]) },
    ],
    start: () => {
      line.forEach((a, i) => { a.place(250 + i * 74); if (i % 3 === 1 || i === 6) a.facing = 1; else a.look = 1; a.set(POSES[i], ['neutral', 'happy', 'calm', 'bored', 'bored', 'smile', 'neutral', 'calm', 'hyped'][i]); });
      face.set('stand', 'happy'); you.place(60, 262); you.set('stand', 'calm'); you.walkTo(172, 80); rio.flip = true; rio.set('hips', 'bored');
    },
    at: [[0, () => { you.look = 1; }], [2100, () => you.set('think', 'neutral')], [FRONT, () => { you.look = 1; you.place(896, 276); you.set('stand', 'calm'); you.walkTo(936, 70); }],
      [FRONT + 900, () => you.set('stand', 'shocked')], [FRONT + 1100, () => rio.set('offer', 'happy')], [FRONT + 1700, () => { you.look = 0; you.set('gasp', 'shocked'); }],
      [SEAT, () => { you.place(1035, 284); you.set('writeA', 'smile'); you.held = [card('l'), pen]; rio.look = -1; rio.set('clap', 'happy'); line.forEach((a, i) => { a.facing = 0; a.look = 1; a.set(i % 2 ? 'clap' : 'raise', 'hyped'); }); first.place(890, 276); first.set('stand', 'hyped'); first.walkTo(948, 60); next.set('stand', 'happy'); next.walkTo(846, 60); }], ...[350, 600, 850, 1100].map((t, i) => [SEAT + t, () => you.set(i % 2 ? 'writeA' : 'writeB', 'smile')] as [number, () => void]),
      [SIGNED - 350, () => { you.look = -1; you.held = card('l'); you.set('sitgive', 'happy'); first.set('handover', 'hyped'); }], [SIGNED + 350, () => { you.held = null; first.held = card('r'); }], [SIGNED + 750, () => { first.set('raise', 'hyped'); you.set('sit', 'happy'); }]],
    hud: (ctx, e) => {
      bubbles(ctx, e, [{ at: 2100, until: PAN + 300, by: you, icon: 'ask', kind: 'think' },
        ...[[1, 700], [3, 1500], [4, 2300], [6, 3000], [7, 3500], [8, 4000]].map(([i, t]) => ({ at: PAN + t, until: PAN + t + 1900, by: line[i], face, icon: 'heart' as const, kind: 'think' as const })),
        { at: SIGNED + 400, until: 99999, by: first, icon: 'heart' }]);
      mark(ctx, e, you, '!', FRONT + 900, FRONT + 2500);
      if (e.T > SIGNED) confetti(ctx, e, SIGNED, 60);
    },
  });
}

// ── 50,000 · ABOVE THE CROWD: carried by the crowd, then hung in a museum above somebody else's picture ──
export function fifty(c: Cast): Moment {
  const you = actor(c.you, 0, 0, youLight(LIGHT.stage, GOLD, PINK, 0.95), 24);
  const nova = actor(c.who('nova'), 580, 262, LIGHT.indoor), guard = actor(c.who('security'), 236, 256, LIGHT.indoor), small = actor(c.who('nova'), 0, 0, LIGHT.indoor, 6);
  const PAINT = 4600, SEES = PAINT + 2300, CROWD = PAINT + 4400;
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
    const hx = Math.round(cx - 46), hy = Math.round(cy + 4 + Math.sin(S * 2.2) * 4); // the halo: round your head, going up and down with it
    drawGlow(ctx, hx, hy, 42, '#fff0a0', 0.8);
    ctx.fillStyle = '#ffe08a'; for (let a = 0; a < 160; a++) { const t = (a / 160) * 6.283; for (const r of [23, 24, 25]) ctx.fillRect(Math.round(hx + Math.cos(t) * r), Math.round(hy + Math.sin(t) * r), 1, 1); }
    hands(ctx, S, x0, x1, cy + 72, 3, '#5a2c58', '#c86a98');
    lying(ctx, cx - 88, cy + 4 + Math.sin(S * 2.2) * 4);
    hands(ctx, S + 1, x0 - 6, x1, cy + 83, 8, '#22122e', '#ffb04c');
  };
  const surf: SetDef = setOf('surf', 480, 270, '#c8506a', [{ id: 'surf', p: 1, draw: () => {} }]);
  const drawSurf = (ctx: Ctx, w: number, h: number, e: Env) => { sunburst(ctx, e, w / 2, h * 0.42, '#e0607a', '#ffb07a', 0.12, 14); const cx = w / 2 + 6 + Math.sin(e.S * 0.8) * 10, cy = h * 0.5; ascension(ctx, e.S, 0, w, cx, cy);
    audience(ctx, e.S, 0, w, h * 0.8, { color: '#160f28', rim: '#ff9f7a', phones: 0.3, bob: 3 }); };
  const FX = 290, FY = 34, FW = 196, FH = 112;
  // The town's museum, its own pictures taken down.
  const bare = [{ x: [124, 344] as [number, number], y: [24, 88] as [number, number], from: 122 }];
  const hall = backdrop('museum', 760, 310, 1, [{ at: 150, place: 'museum', part: [0, 400], wipe: bare }, { at: 550, place: 'museum', part: [106, 316], wipe: bare, join: true }], { run: 30 }), spare = hall.make!.key;
  const museum = setOf('museum', 760, 310, '#4c2030', [hall,
    { id: 'wall', p: 1, src: art('museum', 'wall'), spare, draw: (ctx, e) => {
      for (const [d, col] of [[13, '#54281c'], [12, '#d8a04c'], [8, '#ffe08a'], [6, '#a86a20'], [2, '#54281c']] as const) { ctx.fillStyle = col; ctx.fillRect(FX - d, FY - d, FW + d * 2, FH + d * 2); }
      for (const [x, y] of [[FX - 11, FY - 11], [FX + FW + 3, FY - 11], [FX - 11, FY + FH + 3], [FX + FW + 3, FY + FH + 3]]) { ctx.fillStyle = '#ffe08a'; disc(ctx, x + 4, y + 4, 6); ctx.fillStyle = '#a86a20'; disc(ctx, x + 4, y + 4, 2); }
      ctx.save(); ctx.beginPath(); ctx.rect(FX, FY, FW, FH); ctx.clip();
      ctx.fillStyle = '#e0607a'; ctx.fillRect(FX, FY, FW, FH); ctx.fillStyle = '#ffb07a'; for (let i = 0; i < 14; i++) { const t = (i / 14) * 6.283 + 0.1; tri(ctx, FX + 98, FY + 40, FX + 98 + Math.cos(t - 0.11) * 220, FY + 40 + Math.sin(t - 0.11) * 220, FX + 98 + Math.cos(t + 0.11) * 220, FY + 40 + Math.sin(t + 0.11) * 220); }
      ascension(ctx, 1.2, FX, FX + FW, FX + 102, FY + 46); ctx.restore();
      box(ctx, FX + 76, FY + FH + 18, 44, 9, '#ffe9b0', '#7a4828');
      // the picture next to it: the same wall, a different size
      box(ctx, 556, 42, 48, 48, '#c89a3c', '#54281c'); ctx.fillStyle = '#8fd0d8'; ctx.fillRect(560, 46, 40, 40); portrait(ctx, small, 560, 46);
      if (e.T > CROWD) flashes(ctx, e, [[300, 226], [360, 232], [430, 228], [470, 234]], CROWD, 0.22);
    } },
    { id: 'floor', p: 1, src: art('museum', 'floor'), spare },
    peopleLayer([nova, guard]),
    // everybody who came to look, phones up: the painting again, in front of the painting
    { id: 'visitors', p: 1.1, draw: (ctx, e) => { if (e.T > CROWD) audience(ctx, e.S, 200, 500, Math.round(400 - 120 * ramp(e.T, CROWD, 700)), { color: '#1c1028', rim: '#ffb04c', phones: 0.75, bob: 3, taper: 60 }); } },
  ]);
  return moment({
    set: surf, people: [you, nova, guard, small], beats: [0, PAINT, CROWD], end: CROWD + 4600, still: 2200,
    shots: [
      { id: 'up', at: 0, dur: PAINT, cut: 'flash', from: { x: 240, y: 108 }, to: { x: 240, y: 108 }, overlay: drawSurf },
      { id: 'the small picture and the big one', at: PAINT, dur: CROWD - PAINT, cut: 'flash', set: museum, from: { x: 452, y: 128 }, to: { x: 440, y: 128 }, focus: follow([0, 350], [PAINT + 1000, 580], [SEES + 300, 350], [SEES + 1300, 580]) },
      { id: 'everybody came for one of them', at: CROWD, dur: 5000, set: museum, from: { x: 440, y: 128 }, to: { x: 420, y: 128 }, focus: follow([0, 580], [CROWD + 300, 350], [CROWD + 1700, 580], [CROWD + 2900, 262]) },
    ],
    start: () => { you.set('surfed', 'shocked'); small.set('stand', 'smug'); nova.place(580, 262); nova.set('selfie', 'smug'); guard.set('behind', 'neutral'); },
    at: [[1300, () => you.set('surfed', 'hyped')], [SEES, () => { nova.look = -1; nova.set('stand', 'shocked'); }], [SEES + 1100, () => nova.set('crossed', 'pout')], [CROWD + 900, () => { nova.set('shrug', 'pout'); }], [CROWD + 3200, () => guard.set('selfie', 'hyped')]],
    hud: (ctx, e) => {
      if (e.T < PAINT) { confetti(ctx, e, 0, 70, ['#ffe08a', '#ffffff', '#ffb0c0']); return; }
      mark(ctx, e, nova, '!', SEES, SEES + 1100);
      if (e.T > CROWD) bubbles(ctx, e, [{ at: CROWD + 3400, until: 99999, by: guard, icon: 'heart' }]);
    },
  });
}

// ── INFLUENCER: whatever you do, the street does next. Do not sneeze ──
export function influencer(c: Cast): Moment {
  const IDS = ['customer', 'grandpa', 'coworker', 'stranger', 'fan', 'rich', 'mum', 'kid'], AT = [330, 412, 492, 704, 784, 866, 250, 946];
  const OWN: [string, string][] = [['phone', 'neutral'], ['read', 'calm'], ['crossed', 'bored'], ['pockets', 'neutral'], ['stand', 'happy'], ['think', 'neutral'], ['hips', 'calm'], ['stand', 'bored']];
  const crowd = IDS.map((id, i) => actor(c.who(id), AT[i], 248 + (i % 2) * 4, LIGHT.day, 15));
  const you = actor(c.you, 600, 266, youLight(LIGHT.day, WHITE, CYAN), 30);
  const NOTICE = 5600, FEATHER = 7600, CHOO = 10000, QUIET = 12300, HEART = QUIET + 1100;
  // You, on your own; then everybody else, spreading outwards from you.
  const MOVES: [number, string, string][] = [[1300, 'sip', 'calm'], [2700, 'carry', 'smile'], [3500, 'raise', 'wink'], [NOTICE, 'carry', 'shocked'], [CHOO, 'sneeze', 'kiss'], [QUIET, 'gasp', 'shocked'], [HEART, 'heart', 'happy']];
  /** One move, with what goes with it: the cup, the way they sneeze (away from you), the heart. */
  const act = (a: Actor, pose: string, face: string) => {
    a.set(pose, face); a.held = pose === 'sip' ? heldCup(true) : pose === 'carry' || pose === 'raise' ? heldCup() : pose === 'heart' ? heldHeart() : null;
    const left = a.x < 600; a.flip = pose === 'sneeze' ? left : a.x === 704 && !!a.held; // the one on your right holds the cup on your side, where the close-up can see it
    a.look = pose === 'sneeze' ? (left ? -1 : 1) : 0;
  };
  const later = (a: Actor) => 260 + Math.abs(a.x - 600) * 2.2;
  const nose = () => { const [x, y] = you.anchor('head'); return [x + 5, y + 14] as const; };
  const set = street('day', [...crowd, you], undefined, (ctx, e) => {
    const fly = e.T > CHOO ? (e.T - CHOO) / 900 : 0;
    for (let i = 0; i < 9; i++) sprite(ctx, PIGEON, 420 + i * 42 + fly * (hash(i, 1) - 0.5) * 300, 267 + (i % 2) * 5 - fly * (120 + hash(i, 2) * 120), PIGEON_COLS, 1, i % 2 === 0);
    // One pigeon overhead loses one feather. It lands on your nose, and it tickles.
    if (e.T > FEATHER - 900 && e.T < FEATHER + 900) { const t = (e.T - FEATHER + 900) / 1800; sprite(ctx, PIGEON, 480 + t * 260, 66 - Math.sin(t * 3) * 10 + (Math.floor(e.S * 10) % 2) * 2, PIGEON_COLS, 2, true); }
    if (e.T > FEATHER && e.T < CHOO + 500) {
      const [nx, ny] = nose(), k = ramp(e.T, FEATHER, 1300), land = k >= 1, gone = Math.max(0, e.T - CHOO) / 500;
      const x = Math.round(nx + Math.sin((1 - k) * 9) * 24 * (1 - k) + (land ? Math.sin(e.T * 0.02) * 1.5 : 0) + gone * 90), y = Math.round(74 + (ny - 74) * k - gone * 50);
      ctx.fillStyle = '#22163a'; for (let i = -3; i <= 4; i++) ctx.fillRect(x + i - 1, y - i - 1, 3, 3);
      ctx.fillStyle = '#ffffff'; for (let i = -2; i <= 4; i++) ctx.fillRect(x + i, y - i - 1, 1, 2); ctx.fillStyle = '#8a90a8'; for (let i = -3; i <= 3; i++) ctx.fillRect(x + i, y - i, 1, 1);
    }
    // A puff in front of each face as the sneeze goes down the street.
    if (e.T > CHOO) for (const a of [you, ...crowd]) { const t = (e.T - CHOO - (a === you ? 0 : later(a))) / 700; if (t < 0 || t > 1) continue; const [hx, y] = a.anchor('head'), x = hx + (a.flip ? -11 : 11), big = a === you ? 2 : 1; for (let i = 0; i < 14 * big; i++) { ctx.fillStyle = i % 3 ? '#ffffff' : '#bfe8ff'; const r = (10 + hash(i, 2) * 34 * big) * t; ctx.fillRect(Math.round(x + (a.flip ? -1 : 1) * r), Math.round(y + 20 + (hash(i, 1) - 0.4) * 34 * t * big), 3, 2); } }
  });
  return moment({
    set, people: [you, ...crowd], beats: [0, 3100, NOTICE, FEATHER, CHOO, QUIET], end: 16600, still: 4600,
    shots: [
      { id: 'you have a drink; so does the street', at: 0, dur: NOTICE, cut: 'dip', from: { x: 600, y: 158 }, to: { x: 600, y: 158 }, focus: follow([0, 620], [2100, 744], [3100, 610], [4100, 470]) },
      { id: 'oh', at: NOTICE, dur: FEATHER - NOTICE, zoom: 2, from: { x: 600, y: 124 }, to: { x: 600, y: 122 }, focus: 600 },
      { id: 'a feather', at: FEATHER, dur: CHOO - FEATHER, zoom: 2, from: { x: 600, y: 116 }, to: { x: 600, y: 116 }, focus: 600, overlay: (ctx, _w, _h, e) => { if (e.T > FEATHER + 1300) speedLines(ctx, e, '#22163a', 0.5, 0.42, 0.74 - ramp(e.T, FEATHER + 1300, 1100) * 0.2, 40); } },
      { id: 'it spreads', at: CHOO, dur: QUIET - CHOO, cut: 'flash', from: { x: 600, y: 160 }, to: { x: 600, y: 160 }, focus: follow([0, 600], [CHOO + 700, 744], [CHOO + 1500, 450]), shake: 10, shakeMs: 900 },
      { id: 'use it well', at: QUIET, dur: 5000, from: { x: 600, y: 158 }, to: { x: 600, y: 156 }, focus: follow([0, you], [HEART + 700, 700], [HEART + 1700, 500]) },
    ],
    start: () => { you.set('carry', 'calm'); you.held = heldCup(); crowd.forEach((a, i) => { a.flip = i % 2 === 1; a.set(...OWN[i]); }); },
    at: [...MOVES.flatMap(([t, pose, face]) => [[t, () => act(you, pose, face)], ...crowd.map((a) => [t + (pose === 'gasp' ? 0 : later(a)), () => act(a, pose, face)])] as [number, () => void][]),
      [CHOO - 10, () => crowd.forEach((a) => { a.held = null; a.set('stand', 'shocked'); })], [FEATHER + 1300, () => you.set('tickle', 'shocked')], [FEATHER + 1900, () => you.set('tickle', 'kiss')]],
    hud: (ctx, e) => {
      mark(ctx, e, you, '!', NOTICE + 200, NOTICE + 1500);
      if (e.T > HEART + 300) for (const a of [you, ...crowd]) { const t = e.T - HEART - (a === you ? 0 : later(a)); if (t > 300) near(ctx, e, () => text(ctx, '♥', a.x - e.ox, a.anchor('head')[1] - 34 - e.oy - Math.sin(t / 260) * 3, '#ff5f8c', { scale: a === you ? 4 : 3, align: 'c', edge: '#22163a' })); }
    },
  });
}

// ── 250,000 · HOUSEHOLD HANDLE: one nan tells another, and somebody starts to knit ──
export function nans(c: Cast): Moment {
  const nan = actor(c.who('grandma'), 470, 262, LIGHT.indoor);
  const others = [actor(c.who('nan-2'), 0, 0, LIGHT.stage), actor(c.who('nan-3'), 0, 0, LIGHT.stage), actor(c.who('nan-4'), 0, 0, LIGHT.stage), actor(c.who('nan-5'), 0, 0, LIGHT.fire)];
  const squad = [actor(c.who('nan-2'), 476, 256, LIGHT.indoor), actor(c.who('nan-3'), 540, 262, LIGHT.indoor)];
  const you = actor(c.you, 200, 264, youLight(LIGHT.indoor, WARM, CYAN)), cover = actor(c.you, 0, 0, LIGHT.day, 12);
  const READ = 2200, LIFTED = 3500, TELLS = 3950, CALL = 6000, STEP = 850, JUMPER = 10800;
  const phone = (ctx: Ctx, e: Env) => {
    const x = 590, y = 184;
    ctx.fillStyle = '#5a1424'; ctx.fillRect(x - 1, y, 34, 13); ctx.fillStyle = '#c8344c'; ctx.fillRect(x, y + 1, 32, 11); ctx.fillStyle = '#fff2dc'; disc(ctx, x + 16, y + 6, 5); ctx.fillStyle = '#5a1424'; disc(ctx, x + 16, y + 6, 1);
    if (e.T >= LIFTED && e.T < JUMPER) { // the handset is at her ear, on its curly cord
      const [hx, hy] = nan.anchor('handR'); ctx.fillStyle = '#5a1424'; for (let i = 0; i <= 90; i++) { const k = i / 90; ctx.fillRect(Math.round(hx + (x + 4 - hx) * k + Math.sin(i * 1.1) * 2), Math.round(hy + 10 + (y - hy - 8) * k + Math.sin(k * Math.PI) * 26), 2, 1); }
    } else { ctx.fillStyle = '#e0506a'; ctx.fillRect(x - 3, y - 6, 38, 5); ctx.fillRect(x - 4, y - 5, 8, 7); ctx.fillRect(x + 28, y - 5, 8, 7); }
  };
  /** A telephone's handset, upright at somebody's ear. */
  const handset = (ctx: Ctx, x: number, y: number, col: string) => { x = Math.round(x); y = Math.round(y); ctx.fillStyle = '#2c1020'; ctx.fillRect(x - 5, y - 14, 10, 9); ctx.fillRect(x - 5, y + 5, 10, 9); ctx.fillRect(x + 0, y - 9, 6, 20); ctx.fillStyle = col; ctx.fillRect(x - 4, y - 13, 8, 7); ctx.fillRect(x - 4, y + 6, 8, 7); ctx.fillRect(x + 1, y - 8, 4, 18); };
  /** The jumper: your initials would have been subtle. It has your whole face. */
  const JUMPER_ART = ['.aa....aaa....aa.', 'aaaa..a...a..aaaa', 'aabaaaaaaaaaaabaa', 'abaaabaaabaaabaab', 'aaabaaakkkaaabaaa', 'aa.aaakfffkaaa.aa', 'aa.baakfkfkaab.aa', 'aa.aaakfffkaaa.aa', 'ab.aabakkkabaa.ba', '...abaaabaaaba...', '...aabaaaabaaa...', '...bbbbbbbbbbb...'];
  // An attic flat from the game, with her clock and her telephone table.
  const flat = backdrop('nan', 760, 310, 1, [{ at: 150, place: 1 }], { ground: 40, run: 30, props: [{ src: art('nan', 'wall'), box: [672, 54, 42, 164], trim: (y) => (y < 62 || y > 203 ? 0 : 4) }, ...([[560, 193, 90, 11], [568, 203, 7, 59], [636, 203, 7, 59]] as [number, number, number, number][]).map((box) => ({ src: art('nan', 'floor'), box }))] }), spare = flat.make!.key;
  const set = setOf('nan', 760, 310, '#6a7c5c', [flat,
    { id: 'wall', p: 1, src: art('nan', 'wall'), spare, draw: (ctx, e) => {
      // a map, always there; once the news is out, wool from pin to pin
      {
        box(ctx, 300, 20, 190, 122, '#e8d8b4', '#7a4430'); ctx.fillStyle = '#8fb898'; for (const [x, y, r, ry] of [[340, 60, 26, 18], [396, 96, 30, 22], [446, 52, 24, 16], [360, 112, 14, 9]]) disc(ctx, x, y, r, ry);
        const P = [[334, 56], [360, 74], [392, 90], [420, 104], [446, 50], [404, 44], [352, 112], [470, 92]], n = e.T > CALL ? P.length : 1;
        ctx.fillStyle = '#e0406a'; for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 40; k++) ctx.fillRect(Math.round(P[i][0] + ((P[i + 1][0] - P[i][0]) * k) / 40), Math.round(P[i][1] + ((P[i + 1][1] - P[i][1]) * k) / 40 + Math.sin((k / 40) * 3.14) * 5), 1, 1);
        P.slice(0, n).forEach(([x, y]) => { ctx.fillStyle = '#22163a'; ctx.fillRect(x, y, 1, 5); ctx.fillStyle = '#ff5f7a'; disc(ctx, x, y - 1, 2); });
      }
    } },
    { id: 'floor', p: 1, src: art('nan', 'floor'), spare, draw: phone },
    { id: 'people', p: 1, draw: (ctx, e) => {
      drawPeople(ctx, e, e.T >= JUMPER ? [you, nan, ...squad] : [nan]);
      if (e.T >= JUMPER) { const [hx, hy] = nan.anchor('handL'), x = Math.round(nan.x - 34), y = Math.round(hy - 3); void hx; sprite(ctx, JUMPER_ART, x, y + 1, { a: '#e0506a', b: '#fff2dc', k: hairOf(c.you), f: skinOf(c.you) }, 4); ctx.fillStyle = '#1a1030'; ctx.fillRect(x + 30, y + 23, 3, 4); ctx.fillRect(x + 36, y + 23, 3, 4); for (const s of ['l', 'r'] as const) nan.fingers(ctx, ...nan.grip(s)); }
      // the magazine she is reading, with you all over the cover
      if (e.T < READ) { const [ax, ay] = nan.anchor('handL'), [bx] = nan.anchor('handR'), x = Math.round((ax + bx) / 2), y = Math.round(ay); box(ctx, x - 16, y - 26, 32, 38, '#ffd27a', '#22163a'); ctx.fillStyle = '#e0406a'; ctx.fillRect(x - 15, y - 25, 30, 5); ctx.drawImage(cover.picture(), 50, 34, 28, 30, x - 14, y - 19, 28, 30); nan.fingers(ctx, x - 15, y + 6); nan.fingers(ctx, x + 15, y + 6); }
      if (e.T >= LIFTED && e.T < JUMPER) { const [hx, hy] = nan.anchor('handR'); handset(ctx, hx, hy, '#e0506a'); }
    } },
  ]);
  /** Four nans, four phones, one purpose. */
  const split = (ctx: Ctx, w: number, h: number, e: Env) => {
    const BG = [['#e0506a', '#f07a8a'], ['#3c8a84', '#5cb0a4'], ['#6a48b0', '#8c68d8'], ['#e8904c', '#ffb87a']], phones = ['#ffe04a', '#ffffff', '#ff8fb8', '#7fd0c0'];
    const n = w > 260 ? 4 : 2, sw = w / n, rows = n === 4 ? 1 : 2, rh = Math.ceil(h / rows);
    others.forEach((a, i) => {
      const t0 = CALL + i * STEP; if (e.T < t0 + (n === 2 ? 200 : 0)) {
        // a phone has room for four squares: the ones to come are still ringing
        if (n === 2) { const X = (i % n) * sw, Y = Math.floor(i / n) * rh, ring = Math.floor(e.T / 60) % 2; ctx.fillStyle = ['#5c2440', '#1c4448', '#33245c', '#6a4030'][i]; ctx.fillRect(X, Y, Math.ceil(sw), rh); ctx.fillStyle = '#22163a'; ctx.fillRect(X + Math.ceil(sw) - 1, Y, 2, rh); ctx.fillRect(X, Y + rh - 1, Math.ceil(sw), 2); ctx.fillStyle = phones[i]; for (const d of [-1, 1]) for (const r of [13, 18]) if (r === 13 || ring) ctx.fillRect(Math.round(X + sw / 2 + d * r), Math.round(Y + rh / 2 - r / 2), 2, r); handset(ctx, X + sw / 2 + ring, Y + rh / 2, phones[i]); }
        if (e.T < t0) return;
      }
      const drop = Math.round((1 - ramp(e.T, t0, 200)) * -h), x = Math.round((i % n) * sw), y = Math.floor(i / n) * rh + drop, W = Math.ceil(sw);
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, W, rh); ctx.clip();
      ctx.fillStyle = BG[i][0]; ctx.fillRect(x, y, W, rh); ctx.fillStyle = BG[i][1]; for (let k = -4; k < 12; k++) tri(ctx, x + k * 30 + ((e.S * 20) % 30), y, x + k * 30 + 14 + ((e.S * 20) % 30), y, x + k * 30 - 40, y + rh, h);
      const knits = i === 3, wide = n === 4, px = Math.round(x + W / 2 - 64), py = Math.round(y + (wide ? rh - 176 : knits ? rh - 146 : rh - 92)); ctx.drawImage(a.picture(), px, py);
      if (knits) {
        // the last one says nothing: she is already knitting, and you can see what
        const rowsDone = Math.max(3, Math.ceil(JUMPER_ART.length * ramp(e.T, t0 + 100, 2000))), q = wide ? 4 : 2, jx = Math.round(x + W / 2 - 8.5 * q), jy = py + 97, tick = Math.floor(e.T / 110) % 2 * 3;
        sprite(ctx, JUMPER_ART.slice(0, rowsDone), jx, jy, { a: '#e0506a', b: '#fff2dc', k: hairOf(c.you), f: skinOf(c.you) }, q);
        // a needle through each hand, the points crossing over the wool
        for (const [col, tw] of [['#22163a', 3], ['#ffe9b0', 1]] as const) for (const d of [-1, 1]) for (let k = 0; k < 28; k++) { ctx.fillStyle = col; ctx.fillRect(Math.round(x + W / 2 + d * (17 - k * 0.75)) - (tw >> 1), jy + 7 - Math.round(k * 0.6) + (d > 0 ? tick : 3 - tick), tw, tw > 1 ? 3 : 1); }
        for (const s of ['l', 'r'] as const) { const [gx, gy] = a.grip(s); a.fingers(ctx, px + gx - a.x + 64, py + gy - a.y + 186); }
      } else {
        handset(ctx, px + a.anchor('handR')[0] - a.x + 64, py + a.anchor('handR')[1] - a.y + 186, phones[i]);
        // what she is saying: you
        if (e.T > t0 + 260) { const bx = Math.round(x + W / 2 - 20), by = y + (wide ? 24 : 5); photo(ctx, cover, bx, by, 1); icon(ctx, 'heart', bx + 38, by + 36, 2); }
      }
      ctx.restore(); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + W - 1, y, 2, rh); ctx.fillRect(x, y + rh - 1, W, 2);
    });
  };
  return moment({
    set, people: [nan, you, cover, ...others, ...squad], beats: [0, TELLS, CALL, JUMPER], end: 15400, still: 1400,
    shots: [
      { id: 'one nan, one magazine', at: 0, dur: READ, zoom: 2, cut: 'dip', from: { x: 474, y: 130 }, to: { x: 472, y: 128 }, focus: 470 },
      { id: 'to the telephone', at: READ, dur: TELLS - READ, from: { x: 500, y: 148 }, to: { x: 520, y: 147 }, focus: () => nan.x },
      { id: 'she has news', at: TELLS, dur: CALL - TELLS, zoom: 2, from: { x: 556, y: 104 }, to: { x: 552, y: 100 }, focus: 550 },
      { id: 'every nan tells another', at: CALL, dur: JUMPER - CALL, from: { x: 400, y: 148 }, to: { x: 400, y: 148 }, focus: 556, overlay: split },
      { id: 'the jumper', at: JUMPER, dur: 6000, cut: 'flash', from: { x: 330, y: 148 }, to: { x: 330, y: 147 }, focus: follow([0, you], [JUMPER + 900, nan], [JUMPER + 2200, you], [JUMPER + 3300, nan]) },
    ],
    start: () => { nan.place(470, 262); nan.set('read', 'calm'); cover.set('peace', 'silly'); you.set('caught', 'shocked'); others.forEach((a, i) => a.set(i === 3 ? 'knit' : 'call', ['hyped', 'shocked', 'happy', 'smug'][i])); squad[0].set('clap', 'happy'); squad[1].set('heart', 'happy'); squad[1].held = heldHeart(); },
    at: [[900, () => nan.set('read', 'shocked')], [1500, () => nan.set('read', 'happy')], [READ, () => { nan.set('stand', 'hyped'); nan.walkTo(552, 105); }], [LIFTED - 200, () => nan.set('call', 'neutral')], [TELLS + 500, () => nan.set('call', 'hyped')],
      [JUMPER, () => { nan.place(330, 264); nan.look = -1; you.look = 1; you.set('gasp', 'shocked'); nan.set('holdup', 'happy'); }], [JUMPER + 2300, () => { you.set('heart', 'smile'); you.held = heldHeart(); }]],
    hud: (ctx, e) => {
      bubbles(ctx, e, [{ at: TELLS + 500, until: CALL, by: nan, face: cover, icon: 'heart' }, { at: JUMPER + 1200, until: 99999, by: nan, icon: 'heart' }]);
      if (e.T > JUMPER) mark(ctx, e, you, '!', JUMPER + 300, JUMPER + 2000);
    },
  });
}

// ── 500,000 · HALF A MILLION: the lace ──
export function laces(c: Cast): Moment {
  const you = actor(c.you, 160, 262, youLight(LIGHT.day, WHITE, CYAN), 30);
  const crew = [actor(c.who('chef'), 0, 268, LIGHT.day, 24), actor(c.who('fan-2'), 0, 270, LIGHT.day, 24), actor(c.who('coworker'), 0, 268, LIGHT.day, 24), actor(c.who('theo'), 0, 256, LIGHT.day, 24)];
  const watch = [actor(c.who('customer'), 516, 242, LIGHT.day, 12), actor(c.who('kid'), 832, 242, LIGHT.day, 12), actor(c.who('mum'), 448, 240, LIGHT.day, 12), actor(c.who('grandpa'), 900, 240, LIGHT.day, 12)];
  const LACE = 2700, PIT = 5900, DONE = 8000, AGAIN = DONE + 2700, X = 660;
  const POST = [-38, 38, -112, 120]; // where each of the crew works, measured from you
  // Two loose ends, white with a dark edge so they show against the shoe and the pavement; they flick as you walk.
  const lace = (ctx: Ctx, x: number, y: number, S: number) => {
    const dots: [number, number, string][] = [];
    for (const d of [-1, 1]) for (let i = 0; i < 11; i++) dots.push([Math.round(x + d * (1 + i * 0.75)), Math.round(Math.min(y + 5, y - 1 + i * 0.7 + Math.sin(i * 0.6 + S * 7 + d))), i > 8 ? '#ff5f7a' : '#ffffff']);
    ctx.fillStyle = '#22163a'; for (const [px, py] of dots) ctx.fillRect(px - 1, py - 1, 3, 3);
    for (const [px, py, col] of dots) { ctx.fillStyle = col; ctx.fillRect(px, py, 1, 1); }
  };
  const laceOf = (s: 'l' | 'r'): [number, number] => { const [x, y] = you.lace(s); return [x - (you.x - Math.round(you.x)), y]; };
  const set = street('day', [you, ...watch], undefined, (ctx, e) => {
    const pulled = e.T > PIT + 200 && e.T < DONE; if (e.T > 900 && e.T < DONE && !pulled) gliding(ctx, you, () => lace(ctx, ...laceOf('r'), e.S));
    if (e.T > AGAIN - 400) gliding(ctx, you, () => lace(ctx, ...laceOf('l'), e.S));
    if ((e.T >= PIT && e.T < DONE + 1100) || e.T > AGAIN + 1000) {
      drawPeople(ctx, e, crew);
      // each end of the lace pulled tight, from the shoe up to a pair of hands
      if (pulled) for (const a of crew.slice(0, 2)) {
        const [sx, sy] = you.lace('r'), [hx, hy] = a.grip('r'), at = (i: number) => [Math.round(sx + ((hx - sx) * i) / 30), Math.round(sy - 2 + ((hy - sy + 2) * i) / 30)];
        ctx.fillStyle = '#22163a'; for (let i = 0; i <= 30; i++) { const [x, y] = at(i); ctx.fillRect(x - 1, y - 1, 3, 3); }
        ctx.fillStyle = '#ffffff'; for (let i = 0; i <= 30; i++) { const [x, y] = at(i); ctx.fillRect(x, y, 1, 1); }
      }
      // the lollipop sign, the tyre gun's sparks round the shoe
      if (e.T < DONE + 500) { const [hx, hy0] = crew[3].grip('r'), hy = hy0 - 34; ctx.fillStyle = '#6a6a80'; ctx.fillRect(Math.round(hx) - 1, Math.round(hy) - 46, 4, crew[3].y - Math.round(hy) + 46); ctx.fillStyle = '#c8c8d8'; ctx.fillRect(Math.round(hx), Math.round(hy) - 46, 2, crew[3].y - Math.round(hy) + 46); crew[3].fingers(ctx, hx, hy0); const go = e.T > DONE - 200 && e.T < AGAIN; ctx.fillStyle = go ? '#3ca860' : '#c8344c'; disc(ctx, hx + 1, hy - 56, 15); ctx.fillStyle = '#ffffff'; for (let a = 0; a < 60; a++) ctx.fillRect(Math.round(hx + 1 + Math.cos(a / 60 * 6.283) * 13), Math.round(hy - 56 + Math.sin(a / 60 * 6.283) * 13), 1, 1); text(ctx, go ? 'GO' : 'STOP', hx + 1, hy - 58, '#ffffff', { align: 'c' }); }
      if (e.T > PIT + 300 && e.T < DONE - 200) for (let i = 0; i < 26; i++) { const t = (e.S * 3 + hash(i, 1)) % 1, a = -3.14 * hash(i, 2); ctx.fillStyle = i % 2 ? '#ffe04a' : '#ffffff'; ctx.fillRect(Math.round(X + 6 + Math.cos(a) * t * 60), Math.round(256 + Math.sin(a) * t * 40 + t * t * 30), 2, 1); }
    }
  });
  return moment({
    set, people: [you, ...crew, ...watch], beats: [0, LACE, PIT, DONE + 400], end: 14000, still: PIT + 1200,
    slow: [[LACE, LACE + 1700, 0.35]],
    shots: [
      { id: 'unstoppable', at: 0, dur: LACE, cut: 'dip', from: { x: 330, y: 158 }, to: { x: 330, y: 158 }, track: () => ({ x: you.x + 50, y: 158 }), focus: () => you.x + 10 },
      { id: 'the lace', at: LACE, dur: 1700, zoom: 2, from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, track: () => ({ x: you.x + 6, y: 226 }), focus: () => you.x + 6, overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#ffffff', 0.5, 0.42, 0.6) },
      { id: 'the gasp', at: LACE + 1700, dur: PIT - LACE - 1700, zoom: 2, from: { x: 484, y: 104 }, to: { x: 476, y: 104 }, focus: follow([0, watch[2]], [LACE + 2400, watch[0]]) },
      { id: 'pit stop', at: PIT, dur: DONE - PIT + 700, cut: 'flash', from: { x: X, y: 160 }, to: { x: X, y: 160 }, focus: X, shake: 4, shakeMs: 2000 },
      { id: 'world record', at: DONE + 700, dur: 6000, from: { x: X, y: 158 }, to: { x: X + 70, y: 158 }, focus: () => you.x },
    ],
    start: () => { you.place(230, 262); you.set('stand', 'smug'); you.walkTo(X, 112); watch.forEach((a, i) => { a.flip = a.x > X; a.look = a.x > X ? -1 : 1; a.set(['phone', 'selfie', 'stand', 'phone'][i], 'happy'); }); crew.forEach((a, i) => { a.place(X + POST[i], a.y); a.flip = i === 1; a.set(i < 2 ? 'kneel' : i === 2 ? 'clip' : 'sign', 'angry'); a.look = i % 2 ? -1 : 1; }); },
    at: [[LACE + 1700, () => watch.forEach((a) => a.set('gasp', 'shocked'))], [LACE + 1800, () => { you.place(X); you.set('stand', 'shocked'); }], [PIT, () => you.set('behind', 'shocked')], [DONE, () => { crew.forEach((a, i) => { a.look = 0; a.flip = false; a.set('stand', 'happy'); a.walkTo(X + [-420, 460, -520, 520][i], 620); }); you.set('stand', 'smug'); watch.forEach((a, i) => a.set(i < 2 ? 'raise' : 'clap', 'hyped')); }], [DONE + 700, () => you.set('hips', 'smug')], [DONE + 1300, () => { you.set('stand', 'smug'); you.walkTo(X + 40, 60); }], [AGAIN, () => you.set('caught', 'shocked')], [AGAIN + 400, () => watch.forEach((a) => a.set('gasp', 'shocked'))],
      // two of them come running back
      [AGAIN + 1000, () => { crew[0].place(X - 330); crew[1].place(X + 420); crew[0].walkTo(X + 40 + POST[0], 640); crew[1].walkTo(X + 40 + POST[1], 640); }], [AGAIN + 2050, () => { crew[0].set('kneel', 'angry'); crew[0].look = 1; crew[1].look = -1; crew[1].flip = true; crew[1].set('kneel', 'angry'); }]],
    hud: (ctx, e) => {
      if (e.T >= PIT) { const s = e.T < DONE ? (((e.T - PIT) / (DONE - PIT)) * 2.1).toFixed(1) : '2.1', done = e.T >= DONE, k = done ? 4 : 2, w = done ? 66 : 50, hh = done ? 34 : 22, ty = done ? e.vh * 0.02 : e.vh * (e.vw > 200 ? 0.08 : 0.01), x = done ? e.vw / 2 - w / 2 : 10, col = done ? (Math.floor(e.T / 160) % 2 ? '#ffe04a' : '#ffffff') : '#8ff0b0'; if (e.T < DONE + 2600) { box(ctx, x, ty, w, hh, '#120d20', col); text(ctx, s, x + w / 2, ty + (hh - 5 * k) / 2, col, { align: 'c', scale: k }); } }
      if (e.T > DONE) confetti(ctx, e, DONE, 60);
      mark(ctx, e, you, '!', AGAIN, AGAIN + 1500);
    },
  });
}
