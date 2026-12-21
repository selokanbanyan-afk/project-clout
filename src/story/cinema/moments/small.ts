// ─────────────────────────────────────────────────────────────
// THE FIRST SIX MOMENTS: 100 · 500 · Micro · 2,500 · 5,000 · Rising.
// Each is a shot list. Camera points are set points shown at the middle
// of the picture, 40% down; zoom 2 is a close-up.
// Safe to edit: times, camera points, poses, colours.
// ─────────────────────────────────────────────────────────────

import { drawGlow, hash, dither, type Ctx, type Env, type SetDef } from '../engine';
import { CYAN, GOLD, LIGHT, ORANGE, PIGEON, PIGEON_COLS, PINK, WARM, WHITE, actor, art, audience, beam, box, bubbles, confetti, disc, drawPeople, drops, follow, flashes, icon, miniFace, moment, peopleLayer, portrait, ramp, setOf, shadow, skinOf, tone, youLight, slam, speedLines, sprite, street, sunburst, text, type Cast, type Moment } from './kit';

const PHONE_BLUE = '#a8f0ff';

// ── 100 · FIRST HUNDRED: a refresh, then a wedding ──
const ROBOT = ['....#....', '....#....', '.#######.', '.#a###a#.', '.#######.', '.##www##.', '..#####..', '...bbb...', '.#######.', '##.###.##', '#..###..#', '#..###..#', '...###...', '..##.##..', '..##.##..', '.###.###.'];
export function hundred(c: Cast): Moment {
  const you = actor(c.you, 176, 276, youLight(LIGHT.night, CYAN, [90, 90, 190], 0.9));
  const groom = actor(c.you, 690, 262, youLight(LIGHT.indoor, WARM, PINK));
  const guests = [['grandma', 330, 'clap'], ['fan', 402, 'cheer'], ['mum', 474, 'neck'], ['grandpa', 546, 'clap'], ['kid', 800, 'cheer'], ['fan-2', 866, 'selfie']]
    .map(([id, x, pose]) => { const a = actor(c.who(id as string), x as number, 244, LIGHT.indoor, 12); a.pose = pose as string; return a; });
  const FLIP = 5600, WED = 7200;
  const phone = (ctx: Ctx) => {
    const [hx, hy] = you.anchor('handR');
    drawGlow(ctx, hx, hy - 6, 44, '#7fd8f0', 0.6);
  };
  const attic = setOf('attic', 700, 310, '#0b0818', [{ id: 'room', p: 0.9, src: art('attic', 'room') }, { id: 'floor', p: 1, src: art('attic', 'floor') }, { id: 'you', p: 1, draw: (ctx) => { phone(ctx); you.draw(ctx); const [x, y] = you.anchor('handR'); box(ctx, x - 4, y - 9, 9, 13, PHONE_BLUE, '#120a20'); } }]);
  // The close-up: only the phone, the thumb and the number.
  const close: SetDef = setOf('refresh', 480, 270, '#0d0a20', [{ id: 'phone', p: 1, draw: (ctx, e) => {
    const x = 180, y = 24, hit = e.T >= FLIP;
    drawGlow(ctx, 240, 110, 110, hit ? '#ffd27a' : '#4a6ac8', 0.5);
    box(ctx, x, y, 120, 220, '#241c44', '#5a4c88'); box(ctx, x + 6, y + 10, 108, 200, hit ? '#fff2c8' : '#dff4ff', '#120c26');
    text(ctx, 'FOLLOWERS', 240, y + 26, '#6a5a98', { align: 'c' });
    text(ctx, hit ? '100' : c.say.n99, 240 + (hit && e.T < FLIP + 300 ? Math.round(Math.sin(e.T * 0.1) * 2) : 0), y + 42, hit ? '#e0406a' : '#2c2050', { scale: hit ? 7 : 6, align: 'c' });
    for (let i = 0; i < 3; i++) { ctx.fillStyle = hit ? '#f0d890' : '#b8d8ea'; ctx.fillRect(x + 16, y + 92 + i * 14, 88 - i * 18, 6); }
    // The thumb comes down in slow motion, from the bottom right.
    const k = ramp(e.T, 4400, FLIP - 4400), up = ramp(e.T, FLIP + 80, 500), tx = 306 - 48 * k + 40 * up, ty = 214 - 62 * k + 50 * up;
    for (const [col, w, dx] of [[tone(skinOf(c.you), 0.45), 16, 0], [tone(skinOf(c.you), 0.78), 15, 0], [skinOf(c.you), 11, -3]] as const) { ctx.fillStyle = col; disc(ctx, tx + dx, ty, w, w + 4); for (let i = 0; i < 120; i++) ctx.fillRect(Math.round(tx - w + dx + i * 0.55), Math.round(ty + i), w * 2 + 1, 1); }
    ctx.fillStyle = tone(skinOf(c.you), 1.25); disc(ctx, tx - 3, ty - 7, 7, 8); // the nail
    ctx.fillStyle = hit ? '#ffd27a' : '#7fd8f0'; for (let a = 0; a < 26; a++) { const t = Math.PI * (1 + a / 26); ctx.fillRect(Math.round(tx + Math.cos(t) * 15), Math.round(ty + Math.sin(t) * 19), 1, 1); }
    if (hit) for (let r = 0; r < 3; r++) { const q = (e.T - FLIP) / 5 - r * 22; if (q > 0 && q < 150) { ctx.fillStyle = '#ffffff'; for (let a = 0; a < 80; a++) ctx.fillRect(Math.round(258 + Math.cos(a / 80 * 6.283) * q), Math.round(150 + Math.sin(a / 80 * 6.283) * q), 2, 1); } }
  } }]);
  const chapel = setOf('chapel', 900, 310, '#2c1a38', [
    { id: 'wall', p: 0.8, src: art('chapel', 'wall') },
    { id: 'floor', p: 1, src: art('chapel', 'floor'), draw: (ctx, e) => {
      drawPeople(ctx, e, guests); shadow(ctx, groom.x, groom.y); groom.draw(ctx);
      const hop = Math.round(Math.abs(Math.sin(e.S * 5)) * 5);
      shadow(ctx, 760, 262, 14); for (const [w, y, h] of [[62, 240, 22], [46, 222, 18], [32, 206, 16]]) { ctx.fillStyle = '#7a4460'; ctx.fillRect(755 - w / 2 - 1, y - 1, w + 2, h + 1); ctx.fillStyle = '#fff6ee'; ctx.fillRect(755 - w / 2, y, w, h); ctx.fillStyle = '#ff9fc0'; for (let i = 0; i < w; i += 4) ctx.fillRect(755 - w / 2 + i, y, 3, 3 + ((i / 4) % 3) * 2); } // the cake
      sprite(ctx, ROBOT, 742, 158 - hop, { '#': '#8fa0c0', a: '#ff5f7a', w: '#1a1430', b: '#e0406a' }, 3); icon(ctx, 'shades', 755, 170 - hop, 2);
    } },
    { id: 'pews', p: 1.2, draw: (ctx, e) => audience(ctx, e.S, -200, 1300, 292, { rim: '#ff9fc0', phones: 0.45, bob: 2 }) },
  ]);
  return moment({
    set: attic, people: [you, groom, ...guests], beats: [0, 4200, 7400], end: 14000, still: 9600,
    shots: [
      { id: 'the room, 2 a.m.', at: 0, dur: 4200, cut: 'dip', from: { x: 280, y: 150 }, to: { x: 236, y: 152 }, focus: 178 },
      { id: 'the thumb', at: 4200, dur: 3000, set: close, from: { x: 240, y: 118 }, to: { x: 240, y: 112 }, focus: 240, overlay: (ctx, _w, _h, e) => { if (e.T > FLIP) speedLines(ctx, e, '#ffd27a', 0.5, 0.4, 0.6); } },
      { id: 'the wedding', at: WED, dur: 4000, cut: 'flash', set: chapel, from: { x: 360, y: 158 }, to: { x: 690, y: 158 }, focus: undefined, ease: 'inOut' },
      { id: 'the robot', at: 11200, dur: 6000, zoom: 2, set: chapel, from: { x: 722, y: 150 }, to: { x: 726, y: 148 }, focus: follow([0, 750], [12600, groom], [13400, 750]) },
    ],
    start: () => { you.set('sitphone', 'bored'); groom.set('pockets', 'shocked'); guests.forEach((g, i) => { g.set(g.pose, i === 2 ? 'sad' : 'happy'); g.flip = g.x > 690; }); },
    at: [[WED + 1200, () => groom.set('cheer', 'hyped')], [11200, () => groom.set('heart_hands', 'happy')], [2600, () => you.set('sitphone', 'sad')]],
    hud: (ctx, e) => {
      if (e.T > WED) confetti(ctx, e, WED, 120, ['#ff8fb8', '#ffffff', '#ffd0e0', '#ffd27a']);
      bubbles(ctx, e, [
        { at: 900, until: 4200, by: you, text: c.say.n99, kind: 'think' }, { at: 9000, until: 11200, by: guests[1], icon: 'heart' },
        { at: 11700, until: 13200, by: () => [756, 150], text: c.say.bot }, { at: 13200, until: 99999, by: () => [756, 150], icon: 'heart' },
      ]);
      if (e.T > WED && e.T < 11200) drops(ctx, e, guests[2], 'tears');
    },
  });
}

// ── 500 · LOCAL FACE: scanned at the corner shop ──
export function localFace(c: Cast): Moment {
  const you = actor(c.you, 236, 264, youLight(LIGHT.day, WHITE, [143, 220, 190]));
  const clerk = actor(c.who('clerk'), 470, 262, LIGHT.day);
  const SCAN = 5600, HIT = 7000, PRINT = 8600;
  const customers = [actor(c.who('customer'), 60, 250, LIGHT.day, 12), actor(c.who('grandpa'), 130, 246, LIGHT.day, 12)];
  let T = 0;
  // The till's screen, the milk, the scanner and its beam; the receipt grows over the counter's edge and across the floor.
  const counterTop = (ctx: Ctx, e: Env) => {
    text(ctx, e.T > HIT ? c.say.qty : c.say.milk, 592, 122, '#1c4c34', { align: 'c', scale: 2 });
    const [hx, hy] = clerk.anchor('handL');
    { const mx = 372, my = 152; ctx.fillStyle = '#fffaf0'; ctx.fillRect(mx, my, 16, 24); ctx.fillStyle = '#5aa9e6'; ctx.fillRect(mx, my + 8, 16, 8); ctx.fillStyle = '#c8d8e8'; ctx.fillRect(mx + 13, my, 3, 24); ctx.fillStyle = '#fffaf0'; ctx.fillRect(mx + 3, my - 5, 10, 5); }
    // the scanner in the clerk's hand
    const sx = Math.round(hx) - 13, sy = Math.round(hy) - 11, skin = skinOf(c.who('clerk'));
    ctx.fillStyle = '#120d20'; ctx.fillRect(sx - 1, sy - 1, 21, 9); ctx.fillRect(sx + 9, sy + 6, 8, 12); ctx.fillStyle = '#4c4a78'; ctx.fillRect(sx, sy, 19, 7); ctx.fillRect(sx + 10, sy + 6, 6, 11); ctx.fillStyle = '#8a88b8'; ctx.fillRect(sx, sy, 19, 2); ctx.fillStyle = '#ff3b5c'; ctx.fillRect(sx - 3, sy, 3, 7);
    ctx.fillStyle = tone(skin, 0.7); ctx.fillRect(sx + 8, sy + 8, 7, 7); ctx.fillStyle = skin; for (const j of [8, 10, 12]) ctx.fillRect(sx + 8, sy + j, 6, 1); // the fingers round the handle
    const on = (e.T > 2200 && e.T < 2600) || (e.T > SCAN && e.T < HIT + 500);
    if (on) {
      const face = e.T > SCAN, tx = face ? you.x + 8 : 388, ty0 = face ? you.y - 146 : 152, span = face ? 34 : 24, sweep = ty0 + ((Math.sin(e.S * (face ? 6 : 14)) + 1) / 2) * span;
      ctx.fillStyle = '#ff3b5c'; const n = Math.abs(sx - tx);
      for (let i = 0; i < n; i += 1) { const x = sx - i, y = sy + 3 + ((sweep - sy - 3) * i) / n; if (dither(x, Math.round(y), 0.7)) ctx.fillRect(x, Math.round(y), 1, 1); }
      ctx.fillRect(Math.round(tx - 14), Math.round(sweep), face ? 30 : 16, 2); drawGlow(ctx, tx, sweep, 16, '#ff3b5c', 0.6);
    }
    if (e.T > PRINT) {
      // The receipt: out of the till, along the counter, over the edge, off to the left for ever.
      const len = (e.T - PRINT) * 0.24, path = (d: number): [number, number, boolean] => (d < 236 ? [560 - d, 170, false] : d < 336 ? [322, 170 + (d - 236), true] : [322 - (d - 336), 270, false]);
      for (let d = 0; d < len; d += 1) { const [x, y, down] = path(d); const wav = Math.round(Math.sin(d * 0.09 - e.S * 5) * 1.2); if (x < e.ox - 14) break; ctx.fillStyle = '#ffffff'; if (down) ctx.fillRect(x - 7 + wav, y, 14, 1); else ctx.fillRect(x, y - 9 + wav, 1, 14); if (d % 7 > 3 && d % 40 > 6) { ctx.fillStyle = '#8a86a0'; if (down) ctx.fillRect(x - 4 + wav, y, 8, 1); else { ctx.fillRect(x, y - 5 + wav, 1, 1); ctx.fillRect(x, y - 1 + wav, 1, 1); } } }
      // every line of it is you
      for (let d = 30; d < len - 12; d += 34) { const [x, y, down] = path(d); if (!down && x > e.ox - 14) miniFace(ctx, c.you, x - 4, y - 7 + Math.round(Math.sin(d * 0.09 - e.S * 5) * 1.2)); }
    }
  };
  const set = setOf('mart', 760, 310, '#40586a', [
    { id: 'wall', p: 0.9, src: art('mart', 'wall') }, { id: 'floor', p: 1, src: art('mart', 'floor') },
    { id: 'behind', p: 1, draw: (ctx) => clerk.draw(ctx) }, { id: 'counter', p: 1, src: art('mart', 'counter'), draw: counterTop },
    peopleLayer([you, ...customers]),
    // the barcode stays on
    { id: 'code', p: 1, draw: (ctx, e) => { if (e.T < PRINT) return; const [x] = you.anchor('head'), y = you.y - 142; for (let i = 0; i < 11; i++) { ctx.fillStyle = i % 3 === 1 || i === 6 ? '#120d20' : '#ffffff'; ctx.fillRect(Math.round(x) - 5 + i, y, 1, 4); } } },
  ]);
  // The scanner's view of you.
  const lens = (ctx: Ctx, w: number, h: number, e: Env) => {
    for (let y = 0; y < h; y += 3) { ctx.fillStyle = '#7a1030'; for (let x = y % 2; x < w; x += 2) ctx.fillRect(x, y, 1, 1); }
    const X = Math.round(w / 2), Y = Math.round(h * 0.4) + 8, r = 26 - Math.round(ramp(e.T, SCAN, 900) * 6), hot = e.T > HIT;
    ctx.fillStyle = hot ? '#8ff0b0' : '#ff3b5c';
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillRect(Math.min(X + sx * r, X + sx * (r - 9)), Y + sy * r, 10, 2); ctx.fillRect(X + sx * r, Math.min(Y + sy * r, Y + sy * (r - 9)), 2, 10); }
    if (!hot) ctx.fillRect(X - r, Y + Math.round(Math.sin(e.S * 7) * r), r * 2, 1);
    // a barcode, as if it had been there all along
    if (e.T > SCAN + 700) for (let i = 0; i < 15; i++) { ctx.fillStyle = hash(i, 4) < 0.55 ? '#ffffff' : '#120d20'; ctx.fillRect(X - 7 + i, Y - 3, 1, 5); }
  };
  return moment({
    set, people: [you, clerk, ...customers], beats: [0, 4000, 8600], end: 13600, still: 11000,
    slow: [[SCAN, HIT, 0.5]],
    shots: [
      { id: 'milk', at: 0, dur: 4000, cut: 'dip', from: { x: 300, y: 158 }, to: { x: 356, y: 158 }, focus: follow([0, you], [1700, 440]) },
      { id: 'the clerk looks up', at: 4000, dur: 1600, zoom: 2, from: { x: 468, y: 118 }, to: { x: 462, y: 114 }, focus: 466 },
      { id: 'the scanner sees you', at: SCAN, dur: 3000, zoom: 2, from: { x: 240, y: 118 }, to: { x: 240, y: 118 }, focus: 238, overlay: lens, shake: 0 },
      { id: 'the receipt', at: PRINT, dur: 4600, from: { x: 470, y: 158 }, to: { x: 270, y: 162 }, focus: undefined },
    ],
    start: () => { T = 0; you.set('pockets', 'calm'); clerk.set('scanrest', 'bored'); customers[0].set('phone', 'neutral'); customers[1].set('stand', 'calm'); },
    at: [[1900, () => clerk.set('scan', 'bored')], [2900, () => clerk.set('scanrest', 'neutral')], [4400, () => clerk.set('scanrest', 'shocked')], [5000, () => clerk.set('scan', 'shocked')], [SCAN + 200, () => you.set('stand', 'shocked')],
      [PRINT, () => { clerk.set('scanrest', 'hyped'); you.set('shrug', 'shocked'); customers[0].set('selfie', 'hyped'); customers[1].set('clap', 'happy'); }], [PRINT + 2600, () => you.set('peace', 'smile')]],
    step: (_dt, _S, t) => { T = t; },
    hud: (ctx, e) => {
      if (T > HIT && T < PRINT) { slam(ctx, e, c.say.face, HIT, { y: 0.8, scale: 3, color: '#8ff0b0', edge: '#0c2a20' }); slam(ctx, e, c.say.beep, HIT, { y: 0.12, scale: 2, color: '#ffffff' }); }
      if (T > 2200 && T < 2700) text(ctx, c.say.beep, 380 - e.ox, 134 - e.oy, '#ffffff', { align: 'c', edge: '#22163a' });
      bubbles(ctx, e, [{ at: 4900, until: SCAN, by: clerk, text: c.say.hold }]);
      if (T > PRINT) confetti(ctx, e, PRINT, 40, ['#ffffff', '#e8e4f4']);
    },
  });
}

// ── MICRO: "I feel like I know you…" ──
export function micro(c: Cast): Moment {
  const you = actor(c.you, 120, 262, youLight(LIGHT.day, WHITE, CYAN), 30);
  const him = actor(c.who('stranger'), 690, 256, LIGHT.day, 30);
  const others = [actor(c.who('customer'), 480, 246, LIGHT.day, 12), actor(c.who('grandma'), 200, 244, LIGHT.day, 12), actor(c.who('fan'), 800, 246, LIGHT.day, 12), actor(c.who('coworker'), 390, 252, LIGHT.day, 12)];
  const LOOK = 4200, MIND = 6600, YES = 10200;
  const set = street('day', [you, him, ...others], undefined, (ctx, e) => {
    for (let i = 0; i < 4; i++) { const fly = e.T > YES ? (e.T - YES) / 1000 : 0; sprite(ctx, PIGEON, 610 + i * 17 + fly * (40 + i * 24), 270 + (i % 2) * 5 - fly * (90 + i * 22) - (hash(i, Math.floor(e.S * 3)) < 0.3 ? -1 : 0), PIGEON_COLS, 1, i % 2 === 0); }
  });
  // Inside the stranger's head: a filing cabinet that works like a slot machine.
  const guesses = ['tooth', 'cloud', 'broken', 'tooth', 'cloud', 'broken'] as const; // a dentist? the weather? an ex? ...and then you
  const mind = setOf('mind', 480, 270, '#1a1040', [{ id: 'mind', p: 1, draw: () => {} }]);
  const drawMind = (ctx: Ctx, w: number, h: number, e: Env) => {
    const t = (e.T - MIND) / 1000, found = t > 2.5;
    sunburst(ctx, e, w / 2, h * 0.36, found ? '#e0406a' : '#1a1040', found ? '#ff7a5c' : '#2a1a5c', found ? 0.8 : 0.15);
    for (let i = 0; i < 26; i++) { const y = ((hash(i, 2) * h - e.S * (14 + hash(i, 3) * 20)) % h + h) % h; if (!found) text(ctx, '?', hash(i, 1) * w, y, '#5a48a0', { scale: 1 + (i % 3) }); }
    // the reel: guesses roll past, slower and slower, and it stops on the last one
    const roll = found ? 6 : 6 * (1 - Math.pow(1 - Math.min(1, t / 2.5), 2.4)), rowH = 48, X = Math.round(w / 2), Y = Math.round(h * 0.36), bw = Math.min(w - 24, 130);
    box(ctx, X - bw / 2 - 5, Y - 48, bw + 10, 96, '#120a2c', '#ffd27a'); box(ctx, X - bw / 2, Y - 43, bw, 86, '#fffaf0', '#7a5a2c');
    ctx.save(); ctx.beginPath(); ctx.rect(X - bw / 2 + 1, Y - 42, bw - 2, 84); ctx.clip();
    [...guesses, 'you' as const].forEach((g, i) => { const y = Y + (i - roll) * rowH; if (Math.abs(y - Y) > 70) return; if (g !== 'you') { icon(ctx, g, X, y, 4); return; } if (found) sunburst2(ctx, X, y, bw, e.S); portrait(ctx, face, X - 40, y - 40 + 2, 2); });
    ctx.restore();
    ctx.fillStyle = '#e0406a'; for (let i = 0; i < 6; i++) { ctx.fillRect(X - bw / 2 - 9 + i, Y - 5 + i, 1, 11 - i * 2); ctx.fillRect(X + bw / 2 + 8 - i, Y - 5 + i, 1, 11 - i * 2); }
    if (found && Math.floor(e.T / 80) % 2) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < bw; i += 12) { ctx.fillRect(X - bw / 2 + i, Y - 47, 5, 3); ctx.fillRect(X - bw / 2 + i, Y + 45, 5, 3); } }
  };
  /** Your own face on the reel, in good light. */
  const face = actor(c.you, 0, 0, LIGHT.day, 12);
  const sunburst2 = (ctx: Ctx, x: number, y: number, w: number, S: number) => { ctx.fillStyle = Math.floor(S * 8) % 2 ? '#ffe9a8' : '#ffd27a'; ctx.fillRect(Math.round(x - w / 2), Math.round(y - 42), w, 84); };
  return moment({
    set, people: [you, him, face, ...others], beats: [0, MIND, YES], end: 14600, still: 12000,
    slow: [[LOOK, LOOK + 900, 0.35]],
    shots: [
      { id: 'out for bread', at: 0, dur: LOOK, cut: 'dip', from: { x: 260, y: 158 }, to: { x: 520, y: 158 }, focus: () => you.x },
      { id: 'a stranger squints', at: LOOK, dur: 2400, zoom: 2, from: { x: 640, y: 108 }, to: { x: 650, y: 104 }, focus: () => him.x - 4 },
      { id: 'inside the brain', at: MIND, dur: 3600, cut: 'flash', set: mind, from: { x: 240, y: 108 }, to: { x: 240, y: 108 }, overlay: drawMind },
      { id: 'the whole street', at: YES, dur: 6000, cut: 'flash', from: { x: 610, y: 158 }, to: { x: 600, y: 158 }, focus: follow([0, him], [YES + 1000, you], [YES + 2100, 640]), shake: 6, shakeMs: 700, overlay: (ctx, _w, _h, e) => { if (e.T < YES + 900) speedLines(ctx, e, '#ffffff', 0.62, 0.32, 0.5); } },
    ],
    start: () => { face.set('stand', 'smile'); you.set('stand', 'calm'); you.walkTo(572, 118); him.set('phone', 'bored'); him.flip = true; others[0].walkTo(80, 40); others[1].set('stand', 'calm'); others[2].set('phone', 'neutral'); others[3].walkTo(1000, 110); },
    at: [[3300, () => him.set('stand', 'neutral')], [LOOK, () => { him.set('think', 'neutral'); }], [LOOK + 500, () => { you.place(588); you.set('stand', 'shocked'); }],
      [YES, () => { him.set('point', 'hyped'); you.set('caught', 'shocked'); others.forEach((o, i) => { o.place([516, 384, 806, 448][i], o.y); o.flip = o.x > 590; o.set(['selfie', 'gasp', 'selfie', 'phone'][i], 'shocked'); }); }],
      [YES + 2100, () => { him.set('selfie_left', 'happy'); you.set('peace', 'smile'); }]],
    hud: (ctx, e) => {
      bubbles(ctx, e, [
        { at: LOOK + 300, until: MIND, by: him, text: c.say.know }, { at: YES, until: YES + 1900, by: him, text: c.say.shout, kind: 'shout' },
        { at: YES + 1000, until: YES + 2300, by: others[1], icon: 'ask' }, { at: YES + 2500, until: 99999, by: him, icon: 'heart' },
      ]);
      if (e.T > YES) flashes(ctx, e, [others[0], others[2], ...(e.T > YES + 2500 ? [him] : [])].map((o) => { const [x, y] = o.anchor(o === him ? 'handL' : 'handR'); return [x - e.ox, y - 8 - e.oy]; }), YES + 900, 0.12);
    },
  });
}

// ── 2,500 · REGULAR ON THE FEED: the Thumb ──
export function theThumb(c: Cast): Moment {
  const you = actor(c.you, 240, 206, youLight(LIGHT.day, PINK, CYAN));
  const STOP = 3600, DOOM = 5200, LIFT = 9000;
  const BG = ['#ffb347', '#8fd0d8', '#c97ab8', '#ffe04a', '#7fd080', '#ff8a9c'];
  const SOUP = ['..s..s..', '.s..s...', '........', 'bbbbbbbb', 'brrorrrb', '.bbbbbb.', '..bbbb..'], CAT = ['k......k', 'kk....kk', 'kkkkkkkk', 'kgkkkkgk', 'kkkpkkkk', '.kkkkkk.', '..kkkk..'], GYM = ['kk....kk', 'kk....kk', 'kkssssKk', 'kk....kk', 'kk....kk'];
  /** How far the feed has scrolled: flicks, then a stop with you in the middle, then one more flick (back to you: 0). */
  const scroll = (T: number) => { if (T < STOP) { const n = T / 900, f = Math.floor(n), k = Math.min(1, (n - f) * 1.8); return -(4 - Math.min(4, f + 1 - Math.pow(1 - k, 3))) * 236; } return 0; };
  const TAP = LIFT + 1500, SPEAKER = ['...w..w.w', '..ww..w.w', 'wwww...w.', 'wwww...w.', 'wwww...w.', '..ww..w.w', '...w..w.w'];
  const feed = (ctx: Ctx, e: Env) => {
    const off = scroll(e.T);
    ctx.fillStyle = '#f4eefc'; ctx.fillRect(120, -40, 240, 400); ctx.fillStyle = '#cfc0e8'; ctx.fillRect(118, -40, 2, 400); ctx.fillRect(360, -40, 2, 400);
    for (let i = -5; i < 3; i++) {
      const y = Math.round(26 + i * 236 - off);
      if (y > 340 || y < -260) continue;
      const mine = i === 0;
      ctx.fillStyle = '#d8c8f0'; disc(ctx, 138, y - 10, 7); ctx.fillStyle = '#6a5a98'; ctx.fillRect(150, y - 14, mine ? 40 : 54, 4); ctx.fillStyle = '#b8a8d8'; ctx.fillRect(150, y - 7, 30, 3);
      const n = ((i % 6) + 6) % 6;
      ctx.fillStyle = mine ? '#5a3c98' : BG[n]; ctx.fillRect(128, y, 224, 186);
      if (mine) { for (let r = 0; r < 4; r++) { ctx.fillStyle = ['#6a48b0', '#7a56c4', '#8c68d8', '#a080ec'][r]; disc(ctx, 240, y + 100, 82 - r * 18); } }
      else { const S = [SOUP, CAT, GYM, SOUP, SOUP, CAT][n]; if (n === 3) text(ctx, c.say.ad, 240, y + 70, '#e0406a', { scale: 12, align: 'c' }); else sprite(ctx, S, 240 - 48, y + 44, { b: '#ffffff', r: '#e0604c', o: '#ffd27a', s: '#ffffff', k: '#2c2040', g: '#c6ff6b', p: '#ff8fb8', K: '#2c2040' }, 12); }
      // the row of buttons under every post
      const liked = mine && e.T > TAP, beat = liked && e.T < TAP + 260 ? 6 : liked ? 4 : 3; text(ctx, '♥', 141, y + 201 - beat * 2.5, liked ? '#ff2f6a' : '#b8a8d8', { scale: beat, align: 'c' }); box(ctx, 300, y + 192, 50, 18, '#2c2040', '#120a24'); sprite(ctx, SPEAKER, 316, y + 194, { w: '#ffffff' }, 2);
    }
    if (Math.abs(off) < 1) { shadow(ctx, 240, 206, 26); }
    you.y = 206 - off; ctx.save(); ctx.beginPath(); ctx.rect(128, 26 - off, 224, 186); ctx.clip(); if (you.y < 460) you.draw(ctx); ctx.restore();
  };
  /** The Thumb: enormous, coming down from above. (x, y) is its tip. */
  const thumb = (ctx: Ctx, x: number, y: number) => {
    x = Math.round(x); y = Math.round(y);
    for (const [r, col] of [[53, '#3a1c28'], [51, '#a8664c'], [47, '#c98a62']] as const) { ctx.fillStyle = col; disc(ctx, x, y - 50, r); ctx.fillRect(x - r, y - 420, r * 2 + 1, 370); }
    ctx.fillStyle = '#e0a87c'; ctx.fillRect(x - 34, y - 400, 10, 330);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#a8664c'; for (let a = -20; a <= 20; a++) ctx.fillRect(x + a, Math.round(y - 14 - i * 8 - (a * a) / 40), 1, 1); }
    ctx.fillStyle = '#a8664c'; for (const j of [118, 124, 131]) ctx.fillRect(x - 40, y - j, 80, 2);
  };
  const thumbAt = (T: number): [number, number] => {
    if (T < STOP) { const k = ((T / 900) % 1); return [300, k < 0.45 ? 210 - k * 300 : 75 - Math.sin((k - 0.45) * 5.7) * 60]; }
    if (T < LIFT) { const d = ramp(T, DOOM, 1400), dith = Math.sin(T / 420) * 22 * ramp(T, DOOM + 1400, 500); return [300 + 42 * d - dith * 0.7, 60 + 126 * d + Math.sin(T / 170) * 2]; }
    // up and away from the mute button, across, and down on the heart
    if (T < TAP + 250) { const over = ramp(T, LIFT + 300, 800); return [342 - 201 * over, 186 - 130 * Math.sin(ramp(T, LIFT, 1450) * Math.PI) + 40 * ramp(T, LIFT + 1000, 480)]; }
    return [141, 226 - 330 * ramp(T, TAP + 250, 600)];
  };
  const set = setOf('feed', 480, 270, '#1c1238', [
    { id: 'bg', p: 0.6, draw: (ctx, e) => { for (let x = -300; x < 900; x += 40) for (let y = -80; y < 400; y += 40) { ctx.fillStyle = ((x + y) / 40) % 2 ? '#22163f' : '#1c1238'; ctx.fillRect(x, y, 40, 40); } text(ctx, '♥', 60, 200 - ((e.S * 30) % 260), '#4a2c78', { scale: 5 }); text(ctx, '♥', 404, 250 - ((e.S * 22) % 260), '#4a2c78', { scale: 7 }); } },
    { id: 'feed', p: 1, draw: feed },
    { id: 'thumb', p: 1, draw: (ctx, e) => { const [x, y] = thumbAt(e.T); if (e.T > DOOM && e.T < LIFT + 200) { ctx.fillStyle = '#120a24'; for (let j = -10; j <= 10; j++) for (let i = -60; i <= 60; i++) if ((i / 60) ** 2 + (j / 10) ** 2 < 1 && dither(i + 200, j + 200, 0.4)) ctx.fillRect(Math.round(x) + i, 216 + j, 1, 1); } thumb(ctx, x, y); } },
    // the like: hearts everywhere
    { id: 'like', p: 1, draw: (ctx, e) => { const t = (e.T - TAP) / 1000; if (t < 0) return; for (let i = 0; i < 22; i++) { const q = t - hash(i, 1) * 0.9; if (q < 0 || q > 1.8) continue; text(ctx, '♥', 141 + Math.sin(q * 3 + i) * 10 + (hash(i, 2) - 0.3) * 150 * q, 212 - q * (70 + hash(i, 3) * 80), i % 3 ? '#ff5f8c' : '#ffb0c8', { scale: 2 + (i % 3) }); } } },
  ]);
  return moment({
    set, people: [you], beats: [0, STOP + 600, LIFT + 200], end: 13400, still: 7600,
    slow: [[DOOM + 1400, LIFT, 0.5]],
    shots: [
      { id: 'the feed', at: 0, dur: DOOM, cut: 'dip', from: { x: 240, y: 112 }, to: { x: 240, y: 112 }, focus: 240 },
      { id: 'you, looking up', at: DOOM, dur: 1500, zoom: 2, from: { x: 252, y: 96 }, to: { x: 256, y: 88 }, focus: 250, overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#120a24', 0.5, 0.4, 0.62, 34) },
      { id: 'it hovers', at: DOOM + 1500, dur: LIFT - DOOM - 1500, from: { x: 262, y: 118 }, to: { x: 270, y: 120 }, focus: 280 },
      { id: 'you were not muted', at: LIFT, dur: 6000, from: { x: 240, y: 118 }, to: { x: 240, y: 118 }, focus: follow([0, 280], [LIFT + 700, 172], [TAP + 900, 236]) },
    ],
    start: () => { you.set('caught', 'shocked'); },
    at: [[STOP, () => you.set('peace', 'smile')], [DOOM - 300, () => you.set('caught', 'shocked')], [DOOM + 1500, () => you.set('heart_hands', 'sad')], [LIFT + 700, () => you.set('caught', 'shocked')], [TAP + 500, () => you.set('cheer', 'hyped')]],
    hud: (ctx, e) => {
      if (e.T > DOOM && e.T < TAP) drops(ctx, e, you, 'sweat');
      if (e.T > TAP + 400) confetti(ctx, e, TAP + 400, 70);
    },
  });
}

// ── 5,000 · PAID ATTENTION: three cents from heaven ──
export function threeCents(c: Cast): Moment {
  const you = actor(c.you, 450, 906, youLight(LIGHT.dusk, GOLD, ORANGE, 0.9), 30);
  const FALL = 3600, LAND = 8200;
  let coinNow = 150;
  const hand = (): [number, number] => you.anchor('handR');
  /** Where the coin is held: on the open hand, or between both when it gets heavy. */
  const held = (T: number): [number, number] => { if (T < LAND + 2200 || T > LAND + 3500) return hand(); const [a, b] = you.anchor('handL'), [p, q] = hand(); return [(a + p) / 2, (b + q) / 2]; };
  const coinY = (T: number) => { const hy = 790, k = Math.min(1, Math.max(0, (T - FALL) / (LAND - FALL))); return 150 + (hy - 150) * (k * k * 0.55 + k * 0.45); };
  /** The coin, turning: a flat ellipse that opens and closes. */
  const coin = (ctx: Ctx, x: number, y: number, S: number, r = 11) => {
    const w = Math.abs(Math.cos(S * 5)) * r;
    ctx.fillStyle = '#7a4a18'; disc(ctx, x, y, Math.max(2, w + 1), r + 1); ctx.fillStyle = '#e8a83c'; disc(ctx, x, y, Math.max(1, w), r); ctx.fillStyle = '#ffe08a'; disc(ctx, x - 1, y - 1, Math.max(0, w - 2), r - 2);
    if (w > r * 0.6) text(ctx, '3', x, y - 5, '#a86a20', { scale: 2, align: 'c' });
  };
  const set = setOf('clouds', 900, 1000, '#1c1a4c', [
    { id: 'sky', p: 1, src: art('clouds', 'sky'), draw: (ctx, e) => { const k = ramp(e.T, 600, 1800); if (k > 0) for (const [dx, w] of [[-90, 26], [0, 60], [100, 32]]) beam(ctx, 450 + dx * 0.5, Math.max(e.oy, 60), Math.min(e.oy + e.vh, 910), w * 0.4, w * 1.6, '#fff6c8', 0.42 * k); } },
    { id: 'banks', p: 1, src: art('clouds', 'banks') }, { id: 'roofs', p: 1, src: art('clouds', 'roofs') },
    { id: 'roof', p: 1, draw: (ctx, e) => {
      ctx.fillStyle = '#2c1a3c'; ctx.fillRect(330, 912, 240, 90); ctx.fillStyle = '#6a4478'; ctx.fillRect(322, 904, 256, 9); ctx.fillStyle = '#ffd08a'; ctx.fillRect(322, 904, 256, 1);
      ctx.fillStyle = '#2c1a3c'; ctx.fillRect(536, 872, 18, 32); ctx.fillRect(532, 868, 26, 5); ctx.fillStyle = '#ff9f7c'; ctx.fillRect(532, 868, 26, 1);
      if (e.T > LAND) for (let i = 0; i < 7; i++) { ctx.fillStyle = '#120a20'; let x = 450, y = 904; for (let s = 0; s < 14; s++) { x += (i - 3) * 1.6 + (hash(i, s) - 0.5) * 5; y += hash(s, i) * 5; ctx.fillRect(Math.round(x), Math.round(y), 3, 2); } }
      if (e.T >= LAND) { const [x, y] = held(e.T); drawGlow(ctx, x, y - 9, 46, '#fff0a0', 0.6); } else if (e.T >= FALL) drawGlow(ctx, 450 + (hand()[0] - 450) * ramp(e.T, LAND - 1500, 1500), coinY(e.T), 46, '#fff0a0', 0.6);
      you.draw(ctx);
      if (e.T >= FALL && e.T < LAND) { const x = 450 + (hand()[0] - 450) * ramp(e.T, LAND - 1500, 1500), y = coinY(e.T); ctx.fillStyle = '#fff6c8'; for (let i = 0; i < 34; i++) if (dither(Math.round(x), Math.round(y - i * 3), 1 - i / 34)) ctx.fillRect(Math.round(x) - 1 + (i % 3) - 1, Math.round(y - 14 - i * 3), 2, 2); coin(ctx, x, y, e.S); }
      if (e.T >= LAND) { const [x, y] = held(e.T); const q = (e.T - LAND) / 4; ctx.fillStyle = '#fff6da'; for (let r = 0; r < 3; r++) { const R = q - r * 26; if (R > 0 && R < 300) for (let a = 0; a < 150; a++) ctx.fillRect(Math.round(x + Math.cos(a / 150 * 6.283) * R), Math.round(y + Math.sin(a / 150 * 6.283) * R * 0.5), 3, 1); } coin(ctx, x, y - 9, 0, 6); }
    } },
  ]);
  return moment({
    set, people: [you], beats: [0, FALL + 400, LAND + 700], end: 13600, still: LAND + 1600,
    slow: [[LAND - 900, LAND + 700, 0.4]],
    shots: [
      { id: 'the clouds part', at: 0, dur: FALL, cut: 'dip', from: { x: 450, y: 800 }, to: { x: 450, y: 780 }, focus: 450 },
      { id: 'with the coin', at: FALL, dur: LAND - FALL, cut: 'flash', from: { x: 450, y: 0 }, to: { x: 450, y: 0 }, track: () => ({ x: 450, y: Math.round(coinNow) }), focus: 450 },
      { id: 'it lands', at: LAND, dur: 2200, zoom: 2, cut: 'flash', from: { x: 462, y: 762 }, to: { x: 462, y: 758 }, focus: follow([0, 482], [LAND + 1200, 456]), shake: 5, shakeMs: 900, overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#fff6c8', 0.52, 0.42, 0.62) },
      { id: 'so heavy', at: LAND + 2200, dur: 6000, from: { x: 450, y: 784 }, to: { x: 450, y: 776 }, focus: 450 },
    ],
    start: () => { coinNow = 150; you.set('stand', 'calm'); },
    at: [[1500, () => you.set('chin_up', 'shocked')], [LAND - 1800, () => you.set('offer', 'shocked')], [LAND + 2200, () => you.set('heavy', 'shocked')], [LAND + 3500, () => you.set('fist_pump', 'happy')]],
    step: (_dt, _S, T) => { coinNow = coinY(T); you.lift = T > LAND + 2300 && T < LAND + 3500 ? Math.round(Math.sin(T * 0.08)) : 0; },
    hud: (ctx, e) => {
      if (e.T > LAND + 300 && e.T < LAND + 3300) slam(ctx, e, c.say.pay, LAND + 300, { y: 0.15, scale: 5, color: '#ffe04a', edge: '#5a2a10' });
      if (e.T > LAND + 2300 && e.T < LAND + 3500) drops(ctx, e, you, 'sweat');
      if (e.T > LAND + 3500) confetti(ctx, e, LAND + 3500, 50, ['#ffe08a', '#ffd27a', '#ffffff']);
    },
  });
}

// ── RISING: the loaf ──
export function rising(c: Cast): Moment {
  const brian = actor(c.who('brian'), 272, 262, LIGHT.fire, 30);
  const you = actor(c.you, 450, 700, youLight(LIGHT.dusk, GOLD, PINK, 0.95), 30);
  const GROW = 4400, BURST = 7600, IN = 1900, OUT = GROW + 1900;
  const size = (T: number) => 0.32 + ramp(T, GROW, 900) * 0.4 + ramp(T, GROW + 1100, 900) * 0.55 + ramp(T, GROW + 2100, 1000) * 1.1;
  /** A loaf: round top, crust darker below, three slashes. (x, y) is the middle of its base. */
  const loaf = (ctx: Ctx, x: number, y: number, k: number, tall = 1) => {
    const w = 62 * k, h = 40 * k * tall;
    for (const [d, col] of [[0, '#5a2a18'], [1, '#a85c28'], [3, '#d8883c'], [Math.max(5, 9 * k), '#f0b058'], [Math.max(8, 20 * k), '#ffd08a']] as const) { ctx.fillStyle = col; const cy = d > 4 ? y - h * 0.62 : y - h * 0.5; disc(ctx, x - (d > 4 ? w * 0.12 : 0), cy, Math.max(1, w - d), Math.max(1, (h - d) * (d > 4 ? 0.55 : 0.66))); }
    for (const s of [-0.42, 0, 0.42]) { ctx.fillStyle = '#fff0c8'; for (let i = 0; i < 16 * k; i++) ctx.fillRect(Math.round(x + s * w + i * 0.55 - 4 * k), Math.round(y - h * 0.98 + i * 0.8 + Math.abs(s) * h * 0.24), Math.max(2, Math.round(4 * k)), 1); }
  };
  const kitchen = setOf('kitchen', 760, 310, '#2c1a24', [
    { id: 'wall', p: 1, src: art('kitchen', 'wall'), draw: (ctx, e) => {
      // the fire inside, the dial over the oven, the phone buzzing on the shelf
      const heat = size(e.T);
      for (let i = 0; i < 13; i++) { const h = 8 + hash(i, Math.floor(e.S * 9)) * 16 * Math.min(2, heat + 0.6); for (const [q, col] of [[1, '#e0502c'], [0.6, '#ffb347'], [0.3, '#fff0a0']] as const) { ctx.fillStyle = col; ctx.fillRect(331 + i * 8, Math.round(189 - h * q), 7, Math.round(h * q)); } }
      ctx.save(); ctx.beginPath(); ctx.rect(325, 78, 111, 112); ctx.clip(); drawGlow(ctx, 380, 160, 80, '#ff8a3c', 0.28 + 0.08 * Math.sin(e.S * 9)); ctx.restore();
      box(ctx, 340, 34, 80, 22, '#2c1a24', '#d8d4e8'); text(ctx, e.T < 2300 ? '10' : e.T < 2600 ? '100' : e.T < 2900 ? '1,000' : '10,000', 380, 40, '#ff8a3c', { scale: 2, align: 'c' });
      const buzz = e.T > 1700 ? Math.round(Math.sin(e.T * 0.09) * 1.5) : 0; box(ctx, 214 + buzz, 44, 11, 18, e.T > 1700 ? PHONE_BLUE : '#3a3454', '#120a20'); if (e.T > 1700) for (let i = 0; i < 5; i++) { const a = (e.S * 0.9 + i * 0.4) % 1.6; text(ctx, '♥', 214 + Math.sin(i * 2 + a * 4) * 9, 38 - a * 30, '#ff5fb2'); }
      if (e.T >= IN && e.T < OUT) loaf(ctx, 380, 191, Math.min(0.86, size(e.T)), 1);
    } },
    { id: 'floor', p: 1, src: art('kitchen', 'floor'), draw: (ctx, e) => { // too big for the oven: it drops out and sits on the floor, still growing
      if (e.T >= OUT && e.T < BURST + 200) { const k = ramp(e.T, OUT, 260); shadow(ctx, 392, 264, 60 * size(e.T)); loaf(ctx, 380 + 12 * k, 191 + 73 * k, size(e.T), 1); }
      shadow(ctx, brian.x, brian.y); brian.draw(ctx);
      // the small loaf: on Brian's hand, then a little hop into the oven
      if (e.T < IN) { const [hx, hy] = brian.anchor('handR'), k = ramp(e.T, IN - 450, 450); loaf(ctx, hx + (380 - hx) * k, hy + 1 + (190 - hy) * k - Math.sin(k * Math.PI) * 26, 0.32, 1); } } },
  ]);
  const top = (T: number) => { const k = Math.min(1, Math.max(0, (T - BURST) / 4200)); return 905 - 620 * (1 - Math.pow(1 - k, 2.2)); };
  let loafTop = 905;
  const sky = setOf('clouds', 900, 1000, '#1c1a4c', [
    { id: 'sky', p: 1, src: art('clouds', 'sky'), draw: (ctx) => { const y = 640; ctx.fillStyle = '#fff6d8'; disc(ctx, 640, y, 48); drawGlow(ctx, 640, y, 90, '#fff0a0', 0.5); } },
    { id: 'banks', p: 1, src: art('clouds', 'banks') },
    { id: 'loaf', p: 1, draw: (ctx, e) => {
      const y = Math.round(loafTop), wob = Math.round(Math.sin(e.S * 11) * (1 - ramp(e.T, BURST + 2600, 1400)) * 2);
      // a tower of bread: side walls of crust, then the round top
      ctx.fillStyle = '#5a2a18'; ctx.fillRect(330 + wob, y + 40, 240, 1000 - y); ctx.fillStyle = '#a85c28'; ctx.fillRect(332 + wob, y + 40, 236, 1000 - y); ctx.fillStyle = '#d8883c'; ctx.fillRect(338 + wob, y + 40, 196, 1000 - y); ctx.fillStyle = '#f0b058'; ctx.fillRect(350 + wob, y + 40, 60, 1000 - y);
      for (let j = y + 90; j < 1000; j += 46) { ctx.fillStyle = '#fff0c8'; for (let i = 0; i < 60; i++) ctx.fillRect(370 + wob + i * 2, Math.round(j + i * 0.5), 3, 4); ctx.fillStyle = '#a85c28'; for (let i = 0; i < 60; i++) ctx.fillRect(370 + wob + i * 2, Math.round(j + i * 0.5) + 4, 3, 1); }
      for (const [d, col] of [[0, '#5a2a18'], [2, '#a85c28'], [7, '#d8883c'], [18, '#f0b058'], [44, '#ffd08a']] as const) { ctx.fillStyle = col; disc(ctx, 450 + wob - (d > 7 ? 14 : 0), y + 44 - (d > 7 ? 6 : 0), 122 - d, 46 - d * 0.5); }
      you.x = 450 + wob; you.y = y + 14; shadow(ctx, you.x, you.y); you.draw(ctx);
    } },
    { id: 'roofs', p: 1, src: art('clouds', 'roofs'), draw: (ctx, e) => {
      // the bakery's roof, coming off in pieces
      const t = (e.T - BURST) / 1000; if (t < 0) return;
      for (let i = 0; i < 46; i++) { const a = -Math.PI * (0.1 + hash(i, 1) * 0.8), v = 120 + hash(i, 2) * 260, x = 450 + (hash(i, 3) - 0.5) * 200 + Math.cos(a) * v * t, y = 900 + Math.sin(a) * v * 1.5 * t + 240 * t * t; if (y > 1010) continue; ctx.fillStyle = ['#a8543c', '#7a382c', '#e0bca4', '#6a4038'][i % 4]; ctx.fillRect(Math.round(x), Math.round(y), 4 + (i % 4) * 3, 3 + (i % 3) * 2); }
    } },
    { id: 'gulls', p: 1.1, draw: (ctx, e) => { for (let i = 0; i < 5; i++) { const x = ((e.S * (50 + i * 9) + i * 190) % 1000) - 50, y = 330 + i * 38, up = Math.sin(e.S * 9 + i) > 0; ctx.fillStyle = '#fffaf0'; for (const d of [-4, -3, -2, -1, 0, 1, 2, 3, 4]) ctx.fillRect(Math.round(x + d), Math.round(y - (up ? Math.abs(d) * 0.7 : 0)), 1, 1); } } },
  ]);
  return moment({
    set: kitchen, people: [brian, you], beats: [0, GROW, BURST + 600], end: 14600, still: BURST + 4400,
    slow: [[GROW, GROW + 400, 0.4], [BURST - 300, BURST, 0.3]],
    shots: [
      { id: 'one small loaf', at: 0, dur: GROW, cut: 'dip', from: { x: 330, y: 131 }, to: { x: 352, y: 130 }, focus: follow([0, 306], [1900, 376]) },
      { id: 'the oven', at: GROW, dur: 1700, zoom: 2, from: { x: 380, y: 84 }, to: { x: 380, y: 140 }, focus: 380, shake: 2, shakeMs: 1700 },
      { id: 'the kitchen shakes', at: GROW + 1700, dur: BURST - GROW - 1700, from: { x: 340, y: 142 }, to: { x: 340, y: 140 }, focus: follow([0, 380], [GROW + 1800, brian], [GROW + 2600, 350]), shake: 5, shakeMs: 4000, overlay: (ctx, _w, _h, e) => { if (e.T > BURST - 700) speedLines(ctx, e, '#ffd08a', 0.55, 0.5, 0.6); } },
      { id: 'through the roof', at: BURST, dur: 4600, cut: 'flash', set: sky, from: { x: 450, y: 800 }, to: { x: 450, y: 240 }, track: () => ({ x: 450, y: Math.round(loafTop - 108) }), focus: 450, shake: 7, shakeMs: 1200 },
      { id: 'above the clouds', at: BURST + 4600, dur: 5000, set: sky, from: { x: 480, y: 177 }, to: { x: 490, y: 172 }, focus: 452 },
    ],
    start: () => { loafTop = 905; brian.set('offer', 'smile'); you.set('caught', 'shocked'); },
    at: [[IN, () => brian.set('hips', 'happy')], [2700, () => brian.set('think', 'neutral')], [GROW, () => { brian.set('stand', 'shocked'); }], [GROW + 1700, () => { brian.place(210); brian.set('gasp', 'shocked'); }], [BURST + 1900, () => you.set('stand', 'happy')], [BURST + 3000, () => you.set('power', 'smug')], [BURST + 5200, () => you.set('cheer', 'hyped')]],
    step: (_dt, _S, T) => { loafTop = top(T); },
    hud: (ctx, e) => {
      bubbles(ctx, e, [{ at: GROW + 1800, until: BURST, by: brian, text: c.say.bro, kind: 'shout' }]);
      if (e.T > BURST + 2600) slam(ctx, e, c.say.up, BURST + 2600, { y: 0.12, scale: 5, color: '#fff0a0', edge: '#8a2c4c' });
    },
  });
}
