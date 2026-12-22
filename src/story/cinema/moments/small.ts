// ─────────────────────────────────────────────────────────────
// THE FIRST SIX MOMENTS: 100 · 500 · Micro · 2,500 · 5,000 · Rising.
// Each is a shot list. Camera points are set points shown at the middle
// of the picture, 40% down; zoom 2 is a close-up.
// Safe to edit: times, camera points, poses, colours.
// ─────────────────────────────────────────────────────────────

import { drawGlow, hash, dither, type Ctx, type Env, type SetDef } from '../engine';
import { CYAN, GOLD, LIGHT, ORANGE, PIGEON, PIGEON_COLS, PINK, WHITE, actor, art, audience, beam, box, bubbles, confetti, disc, drawPeople, drops, follow, flashes, heartStream, mark, moment, heldHeart, heldPhone, photo, portrait, ramp, setOf, shadow, skinOf, tone, youLight, slam, speedLines, sprite, street, sunburst, text, textWidth, type Cast, type Moment, type Thing } from './kit';

const PHONE_BLUE = '#a8f0ff';

// ── 100 · FIRST HUNDRED: alone at 2 a.m., then the room fills up ──
export function hundred(c: Cast): Moment {
  const you = actor(c.you, 172, 209, youLight(LIGHT.night, CYAN, [90, 90, 190], 0.9));
  const OPEN = 3000, FLIP = 4300, FULL = 5800, ALONE = 10200;
  // Everyone who followed: a heart flies out of the phone, and where it lands somebody is standing.
  const guests = ([['grandma', 286, 262, 'clap'], ['fan', 344, 264, 'clap'], ['mum', 402, 262, 'heart'], ['fan-2', 460, 264, 'double_peace'], ['kid', 315, 244, 'cheer'], ['grandpa', 518, 262, 'clap'], ['customer', 431, 244, 'cheer'], ['stranger', 373, 244, 'cheer']] as [string, number, number, string][])
    .map(([id, x, y, pose], i) => ({ a: actor(c.who(id), x, y, LIGHT.indoor, 12), pose, at: FULL + 500 + i * 260 }));
  const full = (e: Env) => e.T >= FULL && e.T < ALONE;
  const attic = setOf('attic', 700, 310, '#0b0818', [
    { id: 'room', p: 0.9, src: art('attic', 'room'), draw: (ctx, e) => {
      // coloured bulbs across the room: dark until everybody is here
      for (let i = 0; i < 30; i++) { const x = 10 + i * 24, wire = (q: number) => 62 + Math.abs(Math.sin((q / 10) * Math.PI)) * 16, y = wire(i), on = full(e); ctx.fillStyle = '#120c26'; for (let q = 0; q < 24; q++) ctx.fillRect(x + q, Math.round(wire(i + q / 24)) - 3, 1, 1); ctx.fillStyle = on ? ['#ff5fb2', '#ffd27a', '#62e6ff', '#c6ff6b'][i % 4] : '#2a2450'; disc(ctx, x, y, 3); if (on) drawGlow(ctx, x, y, 14, ['#ff5fb2', '#ffd27a', '#62e6ff', '#c6ff6b'][i % 4], 0.7); }
    } },
    { id: 'floor', p: 1, src: art('attic', 'floor'), draw: (ctx, e) => { if (full(e)) { ctx.globalAlpha = 0.3; ctx.fillStyle = '#ffa860'; ctx.fillRect(-100, -100, 1000, 600); ctx.globalAlpha = 1; } } },
    { id: 'you', p: 1, draw: (ctx, e) => {
      const [hx, hy] = you.anchor('handR');
      if (full(e)) {
        const here = guests.filter((g) => e.T >= g.at);
        for (const g of here) { const t = (e.T - g.at) / 260; g.a.lift = t < 1 ? -Math.round(Math.sin(t * Math.PI) * 16) : 0; }
        drawPeople(ctx, e, here.map((g) => g.a));
      }
      drawGlow(ctx, hx, hy - 6, 44, '#7fd8f0', 0.6); shadow(ctx, you.x, you.y - 8, 34); you.draw(ctx);
      const [x, y] = you.grip('r');
      if (full(e)) for (const g of guests) { const t = (e.T - g.at + 480) / 480; if (t > 0 && t < 1) text(ctx, '♥', x + (g.a.x - x) * t, y - 8 + (g.a.y - 70 - y) * t - Math.sin(t * Math.PI) * 50, '#ff5f8c', { scale: 3, align: 'c' }); }
    } },
    { id: 'more', p: 1.2, draw: (ctx, e) => { if (full(e)) audience(ctx, e.S, -200, 1000, Math.round(400 - 96 * ramp(e.T, FULL + 1800, 700)), { rim: '#ff9fc0', phones: 0.3, bob: 3 }); } },
  ]);
  // The close-up: only the phone, the thumb and the number.
  const close: SetDef = setOf('refresh', 480, 270, '#0d0a20', [{ id: 'phone', p: 1, draw: (ctx, e) => {
    const x = 180, y = 24, hit = e.T >= FLIP;
    drawGlow(ctx, 240, 110, 110, hit ? '#ffd27a' : '#4a6ac8', 0.5);
    box(ctx, x, y, 120, 220, '#241c44', '#5a4c88'); box(ctx, x + 6, y + 10, 108, 200, hit ? '#fff2c8' : '#dff4ff', '#120c26');
    sprite(ctx, ['..###..', '.#####.', '.#####.', '..###..', '.......', '.#####.', '#######', '#######'], 233, y + 17, { '#': hit ? '#e0406a' : '#6a5a98' }, 2);
    text(ctx, hit ? '100' : '99', 240 + (hit && e.T < FLIP + 300 ? Math.round(Math.sin(e.T * 0.1) * 2) : 0), y + 42, hit ? '#e0406a' : '#2c2050', { scale: hit ? 7 : 6, align: 'c' });
    for (let i = 0; i < 3; i++) { ctx.fillStyle = hit ? '#f0d890' : '#b8d8ea'; ctx.fillRect(x + 16, y + 92 + i * 14, 88 - i * 18, 6); }
    // The thumb comes down in slow motion, from the bottom right.
    const k = ramp(e.T, 4400, FLIP - 4400), up = ramp(e.T, FLIP + 80, 500), tx = 306 - 48 * k + 40 * up, ty = 214 - 62 * k + 50 * up;
    for (const [col, w, dx] of [[tone(skinOf(c.you), 0.45), 16, 0], [tone(skinOf(c.you), 0.78), 15, 0], [skinOf(c.you), 11, -3]] as const) { ctx.fillStyle = col; disc(ctx, tx + dx, ty, w, w + 4); for (let i = 0; i < 120; i++) ctx.fillRect(Math.round(tx - w + dx + i * 0.55), Math.round(ty + i), w * 2 + 1, 1); }
    ctx.fillStyle = tone(skinOf(c.you), 1.25); disc(ctx, tx - 3, ty - 7, 7, 8); // the nail
    ctx.fillStyle = hit ? '#ffd27a' : '#7fd8f0'; for (let a = 0; a < 26; a++) { const t = Math.PI * (1 + a / 26); ctx.fillRect(Math.round(tx + Math.cos(t) * 15), Math.round(ty + Math.sin(t) * 19), 1, 1); }
    if (hit) for (let r = 0; r < 3; r++) { const q = (e.T - FLIP) / 5 - r * 22; if (q > 0 && q < 150) { ctx.fillStyle = '#ffffff'; for (let a = 0; a < 80; a++) ctx.fillRect(Math.round(258 + Math.cos(a / 80 * 6.283) * q), Math.round(150 + Math.sin(a / 80 * 6.283) * q), 2, 1); } }
  } }]);
  return moment({
    set: attic, people: [you, ...guests.map((g) => g.a)], beats: [0, OPEN, FULL, ALONE], end: 13000, still: 9200,
    shots: [
      { id: 'the room, 2 a.m.', at: 0, dur: OPEN, cut: 'dip', from: { x: 280, y: 150 }, to: { x: 256, y: 152 }, focus: 178 },
      { id: 'the thumb', at: OPEN, dur: FULL - OPEN, set: close, from: { x: 240, y: 118 }, to: { x: 240, y: 112 }, focus: 240, overlay: (ctx, _w, _h, e) => { if (e.T > FLIP) speedLines(ctx, e, '#ffd27a', 0.5, 0.4, 0.6); } },
      { id: 'the room fills up', at: FULL, dur: ALONE - FULL, cut: 'flash', from: { x: 268, y: 152 }, to: { x: 290, y: 152 }, focus: follow([0, 178], [FULL + 900, 330], [FULL + 2900, 178]) },
      { id: 'quiet again, but not the same', at: ALONE, dur: 5000, cut: 'dip', from: { x: 256, y: 152 }, to: { x: 250, y: 152 }, focus: 178 },
    ],
    start: () => { you.set('crosslegs', 'bored'); you.held = heldPhone('r', PHONE_BLUE); guests.forEach((g, i) => { g.a.set(g.pose, 'happy'); g.a.look = i % 3 === 2 ? 0 : -1; if (g.pose === 'heart') g.a.held = heldHeart(); }); },
    at: [[2000, () => you.set('crosslegs', 'sad')], [FULL, () => you.set('crosslegs', 'shocked')], [FULL + 1900, () => you.set('crosslegs', 'hyped')], [ALONE, () => you.set('crosslegs', 'happy')]],
    hud: (ctx, e) => {
      if (e.T > FULL + 1600 && e.T < ALONE) confetti(ctx, e, FULL + 1600, 90);
      bubbles(ctx, e, [{ at: 900, until: OPEN, by: you, text: '99', kind: 'think' }, { at: ALONE + 700, until: 99999, by: you, icon: 'heart', kind: 'think' }]);
    },
  });
}

// ── 500 · LOCAL FACE: your photo goes up in the corner shop ──
export function localFace(c: Cast): Moment {
  const you = actor(c.you, 290, 264, youLight(LIGHT.day, WHITE, [143, 220, 190]));
  const clerk = actor(c.who('clerk'), 470, 262, LIGHT.day);
  const locals = [actor(c.who('grandpa'), 0, 0, LIGHT.day, 6), actor(c.who('mum'), 0, 0, LIGHT.day, 6)], mine = actor(c.you, 0, 0, LIGHT.day, 6);
  const customers = [actor(c.who('customer'), 186, 258, LIGHT.day, 12), actor(c.who('kid'), 238, 250, LIGHT.day, 12)];
  const KNOWS = 3600, SNAP = 6600, HANG = 8600, PROUD = 11000, HUNG = HANG + 800;
  /** The clerk lifts your photo into the gap; it stays in their hands until it hangs. */
  const photoY = (T: number) => Math.round(59 + 34 * (1 - ramp(T, HANG + 150, HUNG - HANG - 150)));
  // The board of locals over the till: two photos, and a gap where one is missing.
  const board = (ctx: Ctx, e: Env) => {
    box(ctx, 440, 50, 152, 60, '#a8683c', '#4a2818'); ctx.fillStyle = '#c4844c'; ctx.fillRect(442, 52, 148, 2);
    [448, 496, 544].forEach((x, i) => {
      const y = 59, up = e.T >= HANG;
      if (i !== 1) { photo(ctx, locals[i ? 1 : 0], x, y, 1, i ? '#8fd0d8' : '#ffb347'); return; }
      ctx.fillStyle = '#6a3c20'; for (let k = 0; k < 44; k += 4) { ctx.fillRect(x - 2 + k, y - 2, 2, 1); ctx.fillRect(x - 2 + k, y + 41, 2, 1); ctx.fillRect(x - 2, y - 2 + k, 1, 2); ctx.fillRect(x + 41, y - 2 + k, 1, 2); } ctx.fillStyle = '#e8e4f4'; ctx.fillRect(x + 19, y + 2, 3, 3);
      if (up) { photo(ctx, mine, x, photoY(e.T), 1, '#ff9fc0'); if (e.T > HUNG && e.T < HUNG + 1600) for (let q = 0; q < 8; q++) { const a = q * 0.785, r = 30 + ((e.T - HANG) / 40) % 12; ctx.fillStyle = '#fff6da'; ctx.fillRect(Math.round(x + 20 + Math.cos(a) * r), Math.round(y + 20 + Math.sin(a) * r), 3, 3); } }
    });
  };
  const counterTop = (ctx: Ctx, e: Env) => {
    if (e.T > 2300) text(ctx, '$1.20', 592, 122, '#1c4c34', { align: 'c', scale: 2 });
    const mx = 372, my = 152; ctx.fillStyle = '#fffaf0'; ctx.fillRect(mx, my, 16, 24); ctx.fillStyle = '#5aa9e6'; ctx.fillRect(mx, my + 8, 16, 8); ctx.fillStyle = '#c8d8e8'; ctx.fillRect(mx + 13, my, 3, 24); ctx.fillStyle = '#fffaf0'; ctx.fillRect(mx + 3, my - 5, 10, 5);
    // the scanner: in the clerk's hand, or put down on the counter
    const held = e.T < KNOWS, [hx, hy] = clerk.anchor('handL'), skin = skinOf(c.who('clerk'));
    if (!held) { ctx.fillStyle = '#120d20'; ctx.fillRect(415, 168, 21, 9); ctx.fillStyle = '#4c4a78'; ctx.fillRect(416, 169, 19, 7); ctx.fillStyle = '#8a88b8'; ctx.fillRect(416, 169, 19, 2); ctx.fillStyle = '#ff3b5c'; ctx.fillRect(413, 169, 3, 7); return; }
    const sx = Math.round(hx) - 13, sy = Math.round(hy) - 11;
    ctx.fillStyle = '#120d20'; ctx.fillRect(sx - 1, sy - 1, 21, 9); ctx.fillRect(sx + 9, sy + 6, 8, 12); ctx.fillStyle = '#4c4a78'; ctx.fillRect(sx, sy, 19, 7); ctx.fillRect(sx + 10, sy + 6, 6, 11); ctx.fillStyle = '#8a88b8'; ctx.fillRect(sx, sy, 19, 2); ctx.fillStyle = '#ff3b5c'; ctx.fillRect(sx - 3, sy, 3, 7);
    ctx.fillStyle = tone(skin, 0.7); ctx.fillRect(sx + 8, sy + 8, 7, 7); ctx.fillStyle = skin; for (const j of [8, 10, 12]) ctx.fillRect(sx + 8, sy + j, 6, 1); // the fingers round the handle
    if (e.T > 1900 && e.T < 2400) { const sweep = 152 + ((Math.sin(e.S * 14) + 1) / 2) * 24; ctx.fillStyle = '#ff3b5c'; const n = Math.abs(sx - 388); for (let i = 0; i < n; i++) { const y = Math.round(sy + 3 + ((sweep - sy - 3) * i) / n); if (dither(sx - i, y, 0.7)) ctx.fillRect(sx - i, y, 1, 1); } ctx.fillRect(374, Math.round(sweep), 16, 2); }
  };
  const set = setOf('mart', 760, 310, '#40586a', [
    { id: 'wall', p: 0.9, src: art('mart', 'wall') }, { id: 'floor', p: 1, src: art('mart', 'floor') },
    { id: 'behind', p: 1, draw: (ctx, e) => { board(ctx, e); if (e.T >= HANG && e.T < PROUD) clerk.y = 247 + photoY(e.T) - 59 + 15 * ramp(e.T, HUNG + 300, 260); clerk.draw(ctx); } }, { id: 'counter', p: 1, src: art('mart', 'counter'), draw: counterTop },
    { id: 'people', p: 1, draw: (ctx, e) => drawPeople(ctx, e, e.T >= PROUD ? [you, ...customers] : [you]) },
  ]);
  /** You on the clerk's phone: the corners of the picture, then the flash. */
  const finder = (ctx: Ctx, w: number, h: number, e: Env) => {
    const m = w < 70 ? 2 : 14, L = w < 70 ? 9 : 16; ctx.fillStyle = '#ffffff'; // on a phone the frame fits round your arms
    for (const [x, y, dx, dy] of [[m, h * 0.1, 1, 1], [w - m, h * 0.1, -1, 1], [m, h * 0.88, 1, -1], [w - m, h * 0.88, -1, -1]]) { ctx.fillRect(Math.round(dx > 0 ? x : x - L), Math.round(y), L, 2); ctx.fillRect(Math.round(x), Math.round(dy > 0 ? y : y - L), 2, L); }
    ctx.fillStyle = Math.floor(e.T / 300) % 2 ? '#ff3b5c' : '#8a1c34'; disc(ctx, w - m - 8, h * 0.1 + 9, 3);
    const f = e.T - (SNAP + 1300); if (f > 0 && f < 160) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
  };
  return moment({
    set, people: [you, clerk, mine, ...locals, ...customers], beats: [0, KNOWS, SNAP, HANG, PROUD], end: 14200, still: PROUD + 900,
    shots: [
      { id: 'milk', at: 0, dur: KNOWS, cut: 'dip', from: { x: 390, y: 150 }, to: { x: 420, y: 150 }, focus: follow([0, you], [1300, 420]) },
      { id: 'the clerk knows that face', at: KNOWS, dur: SNAP - KNOWS, zoom: 2, from: { x: 510, y: 104 }, to: { x: 514, y: 104 }, focus: 517 },
      { id: 'a photo', at: SNAP, dur: HANG - SNAP, zoom: 2, from: { x: 290, y: 122 }, to: { x: 290, y: 122 }, focus: 290, overlay: finder },
      { id: 'the gap is filled', at: HANG, dur: PROUD - HANG, zoom: 2, from: { x: 516, y: 92 }, to: { x: 516, y: 90 }, focus: 504 },
      { id: 'one of the locals', at: PROUD, dur: 5000, from: { x: 400, y: 150 }, to: { x: 384, y: 150 }, focus: follow([0, [you, customers[1]]]) },
    ],
    start: () => { you.set('pockets', 'calm'); clerk.set('scanrest', 'bored'); mine.set('stand', 'smile'); locals.forEach((a) => a.set('stand', 'happy')); clerk.look = -1; customers[0].set('clap', 'happy'); customers[1].set('heart', 'happy'); customers[1].held = heldHeart(); customers[0].look = 1; },
    at: [[1600, () => clerk.set('scan', 'bored')], [2600, () => clerk.set('scanrest', 'neutral')], [KNOWS, () => { clerk.look = 0; clerk.place(517); clerk.set('phone', 'neutral'); }], [KNOWS + 1500, () => clerk.set('phone', 'shocked')], [SNAP, () => { you.set('stand', 'shocked'); clerk.look = -1; clerk.flip = true; clerk.set('selfie', 'hyped'); }], [SNAP + 700, () => you.set('vsign', 'smile')], [HANG, () => { clerk.flip = false; clerk.look = 1; clerk.place(475, 281); clerk.set('raise', 'smile'); }], [HUNG + 300, () => { clerk.set('hips', 'happy'); }], [HUNG + 1100, () => { clerk.look = 0; }], [PROUD, () => { you.set('neck', 'happy'); clerk.place(470, 262); clerk.look = -1; clerk.set('clap', 'happy'); }], [PROUD + 1500, () => you.set('peace', 'smile')]],
    hud: (ctx, e) => {
      if (e.T > 1900 && e.T < 2500) text(ctx, c.say.beep, Math.max(textWidth(c.say.beep, 2) / 2 + 4, 380 - e.ox), 134 - e.oy, '#ffffff', { align: 'c', scale: 2, edge: '#22163a' });
      bubbles(ctx, e, [{ at: KNOWS + 500, until: KNOWS + 1500, by: clerk, icon: 'ask' }, { at: KNOWS + 1500, until: SNAP, by: clerk, face: mine, icon: 'heart' }, { at: PROUD + 700, until: 99999, by: customers[1], icon: 'heart' }]);
      if (e.T > PROUD) confetti(ctx, e, PROUD, 50);
    },
  });
}

// ── MICRO: a stranger goes through every face they know, and finds yours ──
export function micro(c: Cast): Moment {
  const you = actor(c.you, 120, 262, youLight(LIGHT.day, WHITE, CYAN), 30);
  const him = actor(c.who('stranger'), 690, 256, LIGHT.day, 30);
  const others = [actor(c.who('customer'), 480, 246, LIGHT.day, 12), actor(c.who('grandma'), 210, 244, LIGHT.day, 12), actor(c.who('fan'), 800, 246, LIGHT.day, 12), actor(c.who('coworker'), 390, 252, LIGHT.day, 12)];
  const LOOK = 4200, MIND = 6600, YES = 10200;
  const set = street('day', [you, him, ...others], (ctx, e) => {
    for (let i = 0; i < 4; i++) { const fly = e.T > YES ? (e.T - YES) / 1000 : 0; sprite(ctx, PIGEON, 724 + i * 17 + fly * (60 + i * 24), 262 + (i % 2) * 5 - fly * (90 + i * 22) - (hash(i, Math.floor(e.S * 3)) < 0.3 ? -1 : 0), PIGEON_COLS, 1, i % 2 === 0); }
  });
  // Inside the stranger's head: every face they know goes past like a slot machine, until one matches.
  const known = ['grandpa', 'clerk', 'chef', 'grandma', 'rich', 'kid'].map((id) => actor(c.who(id), 0, 0, LIGHT.day, 12));
  const mind = setOf('mind', 480, 270, '#1a1040', [{ id: 'mind', p: 1, draw: () => {} }]);
  const drawMind = (ctx: Ctx, w: number, h: number, e: Env) => {
    const t = (e.T - MIND) / 1000, found = t > 2.5;
    sunburst(ctx, e, w / 2, h * 0.36, found ? '#e0406a' : '#1a1040', found ? '#ff7a5c' : '#2a1a5c', found ? 0.8 : 0.15);
    for (let i = 0; i < 26; i++) { const y = ((hash(i, 2) * h - e.S * (14 + hash(i, 3) * 20)) % h + h) % h; if (!found) text(ctx, '?', hash(i, 1) * w, y, '#5a48a0', { scale: 1 + (i % 3) }); }
    // the reel: guesses roll past, slower and slower, and it stops on the last one
    const roll = found ? 6 : 6 * (1 - Math.pow(1 - Math.min(1, t / 2.5), 2.4)), rowH = 84, X = Math.round(w / 2), Y = Math.round(h * 0.36), bw = Math.min(w - 24, 130);
    box(ctx, X - bw / 2 - 5, Y - 48, bw + 10, 96, '#120a2c', '#ffd27a'); box(ctx, X - bw / 2, Y - 43, bw, 86, '#fffaf0', '#7a5a2c');
    ctx.save(); ctx.beginPath(); ctx.rect(X - bw / 2 + 1, Y - 42, bw - 2, 84); ctx.clip();
    [...known, face].forEach((a, i) => { const y = Y + (i - roll) * rowH; if (Math.abs(y - Y) > 84) return; if (a === face && found) sunburst2(ctx, X, y, bw, e.S); else { ctx.fillStyle = i % 2 ? '#d8ecf4' : '#f4e4ec'; ctx.fillRect(X - bw / 2, Math.round(y - rowH / 2), bw, rowH); } portrait(ctx, a, X - 40, y - 40, 2); });
    ctx.restore();
    ctx.fillStyle = '#e0406a'; for (let i = 0; i < 6; i++) { ctx.fillRect(X - bw / 2 - 9 + i, Y - 5 + i, 1, 11 - i * 2); ctx.fillRect(X + bw / 2 + 8 - i, Y - 5 + i, 1, 11 - i * 2); }
    if (found && Math.floor(e.T / 80) % 2) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < bw; i += 12) { ctx.fillRect(X - bw / 2 + i, Y - 47, 5, 3); ctx.fillRect(X - bw / 2 + i, Y + 45, 5, 3); } }
  };
  /** Your own face on the reel, in good light. */
  const face = actor(c.you, 0, 0, LIGHT.day, 12);
  const sunburst2 = (ctx: Ctx, x: number, y: number, w: number, S: number) => { ctx.fillStyle = Math.floor(S * 8) % 2 ? '#ffe9a8' : '#ffd27a'; ctx.fillRect(Math.round(x - w / 2), Math.round(y - 42), w, 84); };
  return moment({
    set, people: [you, him, face, ...known, ...others], beats: [0, MIND, YES], end: 14600, still: 12000,
    slow: [[LOOK, LOOK + 900, 0.35]],
    shots: [
      { id: 'out for bread', at: 0, dur: LOOK, cut: 'dip', from: { x: 260, y: 158 }, to: { x: 520, y: 158 }, focus: () => you.x },
      { id: 'a stranger squints', at: LOOK, dur: 2400, zoom: 2, from: { x: 640, y: 108 }, to: { x: 650, y: 104 }, focus: () => him.x - 4 },
      { id: 'inside the brain', at: MIND, dur: 3600, cut: 'flash', set: mind, from: { x: 240, y: 108 }, to: { x: 240, y: 108 }, overlay: drawMind },
      { id: 'the whole street', at: YES, dur: 6000, cut: 'flash', from: { x: 610, y: 142 }, to: { x: 600, y: 142 }, focus: follow([0, him], [YES + 900, you], [YES + 2100, 628]), shake: 6, shakeMs: 700, overlay: (ctx, _w, _h, e) => { if (e.T < YES + 900) speedLines(ctx, e, '#ffffff', 0.62, 0.32, 0.5); } },
    ],
    start: () => { face.set('stand', 'smile'); known.forEach((a) => a.set('stand', 'neutral')); you.set('stand', 'calm'); you.walkTo(596, 126); him.set('phone', 'bored'); others[0].walkTo(80, 40); others[1].set('stand', 'calm'); others[2].set('phone', 'neutral'); others[3].walkTo(1000, 110); },
    at: [[3000, () => { him.look = -1; }], [3300, () => him.set('stand', 'neutral')], [LOOK, () => { you.place(608); you.look = 1; you.set('stand', 'neutral'); him.set('think', 'neutral'); }], [LOOK + 1100, () => you.set('stand', 'shocked')],
      [YES, () => { him.flip = true; him.set('pointat', 'hyped'); you.look = 0; you.set('gasp', 'shocked'); others.forEach((o, i) => { o.place([520, 390, 812, 456][i], o.y); o.flip = o.x > 590; o.look = o.x > 590 ? -1 : 1; o.set(['selfie', 'gasp', 'selfie', 'phone'][i], 'shocked'); }); }],
      // shoulder to shoulder, then the phone goes up in front of both
      [YES + 1500, () => { him.flip = false; him.set('stand', 'happy'); him.walkTo(648, 64); you.set('stand', 'happy'); }], [YES + 2500, () => { him.set('usie', 'happy'); him.held = heldPhone(); you.flip = true; you.set('peace', 'smile'); }]],
    hud: (ctx, e) => {
      bubbles(ctx, e, [
        { at: LOOK + 300, until: MIND, by: him, icon: 'ask', kind: 'think' }, { at: YES + 200, until: YES + 1500, by: him, face },
        { at: YES + 2900, until: 99999, by: him, icon: 'heart' },
      ]);
      if (e.T > YES) { mark(ctx, e, you, '!', YES, YES + 1500); }
      if (e.T > YES) flashes(ctx, e, [others[0], others[2], ...(e.T > YES + 2500 ? [him] : [])].map((o) => { const [x, y] = o.anchor('handR'); return [x - e.ox, y - 8 - e.oy]; }), YES + 900, 0.12);
    },
  });
}

// ── 2,500 · REGULAR ON THE FEED: the Thumb scrolls past everyone, nearly past you, and comes back ──
export function theThumb(c: Cast): Moment {
  const you = actor(c.you, 240, 206, youLight(LIGHT.day, PINK, CYAN));
  const STOP = 3600, DOOM = 5000, BACK = 8300, LIFT = 9000;
  const BG = ['#ffb347', '#8fd0d8', '#c97ab8', '#ffe04a', '#7fd080', '#ff8a9c'];
  const SOUP = ['..s..s..', '.s..s...', '........', 'bbbbbbbb', 'brrorrrb', '.bbbbbb.', '..bbbb..'], CAT = ['k......k', 'kk....kk', 'kkkkkkkk', 'kgkkkkgk', 'kkkpkkkk', '.kkkkkk.', '..kkkk..'], GYM = ['kk....kk', 'kk....kk', 'kkssssKk', 'kk....kk', 'kk....kk'];
  /** How far the feed has scrolled: flicks, then a stop with you in the middle, then one more flick (back to you: 0). */
  const scroll = (T: number) => { if (T < STOP) { const n = T / 900, f = Math.floor(n), k = Math.min(1, (n - f) * 1.8); return -(4 - Math.min(4, f + 1 - Math.pow(1 - k, 3))) * 236; } return 128 * ramp(T, DOOM, 1300) + (T > DOOM + 1300 && T < BACK ? Math.sin(T / 60) * 1.5 : 0) - 128 * ramp(T, BACK, 380); };
  const TAP = LIFT + 1500;
  const feed = (ctx: Ctx, e: Env) => {
    const off = scroll(e.T);
    ctx.fillStyle = '#f4eefc'; ctx.fillRect(120, -300, 240, 660); ctx.fillStyle = '#cfc0e8'; ctx.fillRect(118, -300, 2, 660); ctx.fillRect(360, -300, 2, 660);
    for (let i = -5; i < 3; i++) {
      const y = Math.round(26 + i * 236 - off);
      if (y > 340 || y < -260) continue;
      const mine = i === 0;
      ctx.fillStyle = '#d8c8f0'; disc(ctx, 138, y - 10, 7); ctx.fillStyle = '#6a5a98'; ctx.fillRect(150, y - 14, mine ? 40 : 54, 4); ctx.fillStyle = '#b8a8d8'; ctx.fillRect(150, y - 7, 30, 3);
      const n = ((i % 6) + 6) % 6;
      ctx.fillStyle = mine ? '#5a3c98' : BG[n]; ctx.fillRect(128, y, 224, 186);
      if (mine) { for (let r = 0; r < 4; r++) { ctx.fillStyle = ['#6a48b0', '#7a56c4', '#8c68d8', '#a080ec'][r]; disc(ctx, 240, y + 100, 82 - r * 18); } }
      else { const S = [SOUP, CAT, GYM, CAT, SOUP, GYM][n]; sprite(ctx, S, 240 - 48, y + 44, { b: '#ffffff', r: '#e0604c', o: '#ffd27a', s: '#ffffff', k: '#2c2040', g: '#c6ff6b', p: '#ff8fb8', K: '#2c2040' }, 12); }
      // the row of buttons under every post
      const liked = mine && e.T > TAP, beat = liked && e.T < TAP + 260 ? 6 : liked ? 4 : 3; text(ctx, '♥', 141, y + 201 - beat * 2.5, liked ? '#ff2f6a' : '#b8a8d8', { scale: beat, align: 'c' });
    }
    you.y = 206 - off; ctx.save(); ctx.beginPath(); ctx.rect(128, 26 - off, 224, 186); ctx.clip(); if (you.y < 460) { shadow(ctx, 240, you.y, 26); you.draw(ctx); } ctx.restore();
  };
  /** The Thumb: enormous, coming up from below, where your own would. (x, y) is its tip; the nail is towards us. */
  const thumb = (ctx: Ctx, x: number, y: number) => {
    x = Math.round(x); y = Math.round(y);
    for (const [r, col] of [[53, '#3a1c28'], [51, '#a8664c'], [47, '#c98a62']] as const) { ctx.fillStyle = col; disc(ctx, x, y + 50, r); ctx.fillRect(x - r, y + 50, r * 2 + 1, 370); }
    ctx.fillStyle = '#e0a87c'; ctx.fillRect(x - 40, y + 66, 9, 330);
    // the nail: a dark edge, the pale tip, a shine; then the creases of the knuckle
    for (const [r, h, col] of [[31, 36, '#a8664c'], [29, 34, '#f4c8b0']] as const) { ctx.fillStyle = col; disc(ctx, x, y + 40, r, h - 4); ctx.fillRect(x - r, y + 40, r * 2 + 1, 22); disc(ctx, x, y + 62, r, 12); }
    ctx.save(); ctx.beginPath(); ctx.rect(x - 32, y, 64, 20); ctx.clip(); ctx.fillStyle = '#fff2e4'; disc(ctx, x, y + 40, 29, 30); ctx.restore(); ctx.fillStyle = '#ffe4d4'; ctx.fillRect(x - 20, y + 28, 6, 30); ctx.fillStyle = '#fff2e4'; disc(ctx, x, y + 68, 14, 5);
    ctx.fillStyle = '#a8664c'; for (const j of [118, 125, 133]) for (let a = -34; a <= 34; a++) ctx.fillRect(x + a, Math.round(y + j - (a * a) / 160), 1, 2);
  };
  const thumbAt = (T: number): [number, number] => {
    if (T < STOP) { const k = ((T / 900) % 1); return [300, k < 0.45 ? 210 - k * 300 : 75 + 135 * ramp(k, 0.45, 0.55)]; }
    if (T < LIFT) { const d = ramp(T, DOOM - 700, 650); return [300 + 40 * d, 210 - 80 * d - scroll(T)]; }
    // it lifts, crosses over, and comes down on the heart
    if (T < TAP + 250) { const over = ramp(T, LIFT + 300, 800); return [340 - 199 * over, 130 + 110 * Math.sin(ramp(T, LIFT, 1450) * Math.PI) + 66 * ramp(T, LIFT + 1000, 480)]; }
    return [141, 196 + 330 * ramp(T, TAP + 250, 600)];
  };
  const set = setOf('feed', 480, 270, '#1c1238', [
    { id: 'bg', p: 0.6, draw: (ctx, e) => { for (let x = -300; x < 900; x += 40) for (let y = -80; y < 400; y += 40) { ctx.fillStyle = ((x + y) / 40) % 2 ? '#22163f' : '#1c1238'; ctx.fillRect(x, y, 40, 40); } text(ctx, '♥', 60, 200 - ((e.S * 30) % 260), '#4a2c78', { scale: 5 }); text(ctx, '♥', 404, 250 - ((e.S * 22) % 260), '#4a2c78', { scale: 7 }); } },
    { id: 'feed', p: 1, draw: feed },
    { id: 'thumb', p: 1, draw: (ctx, e) => { const [x, y] = thumbAt(e.T); thumb(ctx, x, y); } },
    // the like: hearts everywhere
    { id: 'like', p: 1, draw: (ctx, e) => { const t = (e.T - TAP) / 1000; if (t < 0) return; for (let i = 0; i < 22; i++) { const q = t - hash(i, 1) * 0.9; if (q < 0 || q > 1.8) continue; text(ctx, '♥', 141 + Math.sin(q * 3 + i) * 10 + (hash(i, 2) - 0.3) * 150 * q, 212 - q * (70 + hash(i, 3) * 80), i % 3 ? '#ff5f8c' : '#ffb0c8', { scale: 2 + (i % 3) }); } } },
  ]);
  return moment({
    set, people: [you], beats: [0, DOOM - 200, BACK], end: 13400, still: TAP + 1200,
        shots: [
      { id: 'the feed', at: 0, dur: DOOM, cut: 'dip', from: { x: 240, y: 112 }, to: { x: 240, y: 112 }, focus: 240 },
      { id: 'it pushes you away', at: DOOM, dur: 1700, from: { x: 240, y: 112 }, to: { x: 240, y: 0 }, focus: 250 },
      { id: 'please', at: DOOM + 1700, dur: BACK - DOOM - 1700, zoom: 2, from: { x: 262, y: -30 }, to: { x: 262, y: -34 }, focus: 252, overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#120a24', 0.5, 0.4, 0.62, 34) },
      { id: 'it comes back', at: BACK, dur: 6000, from: { x: 240, y: 116 }, to: { x: 240, y: 118 }, focus: follow([0, 260], [LIFT + 500, 188], [TAP + 700, 236]) },
    ],
    start: () => { you.set('stand', 'calm'); },
    at: [[STOP, () => you.set('peace', 'smile')], [DOOM + 200, () => you.set('caught', 'shocked')], [DOOM + 1600, () => you.set('plead', 'sad')], [BACK + 100, () => you.set('caught', 'shocked')], [TAP + 500, () => you.set('cheer', 'hyped')]],
    hud: (ctx, e) => {
      if (e.T > DOOM && e.T < TAP) drops(ctx, e, you, 'sweat');
      if (e.T > TAP + 400) confetti(ctx, e, TAP + 400, 70);
    },
  });
}

// ── 5,000 · PAID ATTENTION: hearts go up, three cents come down ──
export function threeCents(c: Cast): Moment {
  const you = actor(c.you, 450, 906, youLight(LIGHT.dusk, GOLD, ORANGE, 0.9), 30);
  const FALL = 3600, LAND = 8200;
  let coinNow = 150, phoneAt: [number, number] = [488, 790];
  const PUT = 2100; // the phone goes away, and no more hearts leave it
  const hand = (): [number, number] => you.anchor('handR');
  const WIDE = LAND + 2300, OFF = WIDE + 700;
  const coinY = (T: number) => { const hy = 806, k = Math.min(1, Math.max(0, (T - FALL) / (LAND - FALL))); return 150 + (hy - 150) * (k * k * 0.55 + k * 0.45); };
  /** The coin, turning: a flat ellipse that opens and closes. */
  const coin = (ctx: Ctx, x: number, y: number, S: number, r = 11) => {
    const w = Math.abs(Math.cos(S * 5)) * r;
    ctx.fillStyle = '#7a4a18'; disc(ctx, x, y, Math.max(2, w + 1), r + 1); ctx.fillStyle = '#e8a83c'; disc(ctx, x, y, Math.max(1, w), r); ctx.fillStyle = '#ffe08a'; disc(ctx, x - 1, y - 1, Math.max(0, w - 2), r - 2);
    if (w > r * 0.6) text(ctx, '3', x, y - 5, '#a86a20', { scale: 2, align: 'c' });
  };
  const set = setOf('clouds', 900, 1000, '#1c1a4c', [
    { id: 'sky', p: 1, src: art('clouds', 'sky'), draw: (ctx, e) => { const k = e.T > OFF ? 0 : ramp(e.T, 2300, 1000); if (k > 0) for (const [dx, w] of [[-90, 26], [0, 60], [100, 32]]) beam(ctx, 450 + dx * 0.5, Math.max(e.oy, 60), Math.min(e.oy + e.vh, 910), w * 0.4, w * 1.6, '#fff6c8', 0.42 * k); } },
    { id: 'banks', p: 1, src: art('clouds', 'banks') }, { id: 'roofs', p: 1, src: art('clouds', 'roofs') },
    { id: 'roof', p: 1, draw: (ctx, e) => {
      ctx.fillStyle = '#2c1a3c'; ctx.fillRect(330, 912, 240, 90); ctx.fillStyle = '#6a4478'; ctx.fillRect(322, 904, 256, 9); ctx.fillStyle = '#ffd08a'; ctx.fillRect(322, 904, 256, 1);
      ctx.fillStyle = '#2c1a3c'; ctx.fillRect(536, 872, 18, 32); ctx.fillRect(532, 868, 26, 5); ctx.fillStyle = '#ff9f7c'; ctx.fillRect(532, 868, 26, 1);
      if (e.T > 500 && e.T < FALL) { heartStream(ctx, e.S, [phoneAt[0], phoneAt[1] - 14], [450, 640], { n: 14, arc: 0, speed: 0.6, until: PUT / 1000 }); }
      if (e.T >= LAND) { const [x, y] = hand(); if (e.T < OFF) drawGlow(ctx, x, y - 9, 46, '#fff0a0', 0.6); } else if (e.T >= FALL) drawGlow(ctx, 450 + (hand()[0] - 450) * ramp(e.T, LAND - 1500, 1500), coinY(e.T), 46, '#fff0a0', 0.6);
      shadow(ctx, you.x, you.y); you.draw(ctx); if (e.T < PUT) phoneAt = hand();
      if (e.T >= FALL && e.T < LAND) { const x = 450 + (hand()[0] - 450) * ramp(e.T, LAND - 1500, 1500), y = coinY(e.T); ctx.fillStyle = '#fff6c8'; for (let i = 0; i < 34; i++) if (dither(Math.round(x), Math.round(y - i * 3), 1 - i / 34)) ctx.fillRect(Math.round(x) - 1 + (i % 3) - 1, Math.round(y - 14 - i * 3), 2, 2); coin(ctx, x, y, e.S); }
      if (e.T >= LAND) { const [x, y] = hand(); const q = (e.T - LAND) / 4; ctx.fillStyle = '#fff6da'; for (let r = 0; r < 3; r++) { const R = q - r * 26; if (R > 0 && R < 300) for (let a = 0; a < 150; a++) ctx.fillRect(Math.round(x + Math.cos(a / 150 * 6.283) * R), Math.round(y + Math.sin(a / 150 * 6.283) * R * 0.5), 3, 1); } coin(ctx, x + 2, y - 6, 0, 6); }
    } },
  ]);
  return moment({
    set, people: [you], beats: [0, FALL, LAND, WIDE], end: 14600, still: LAND + 1600,
    slow: [[LAND - 900, LAND + 700, 0.4]],
    shots: [
      { id: 'hearts go up', at: 0, dur: FALL, cut: 'dip', from: { x: 450, y: 800 }, to: { x: 450, y: 780 }, focus: 450 },
      { id: 'with the coin', at: FALL, dur: LAND - FALL, cut: 'flash', from: { x: 450, y: 0 }, to: { x: 450, y: 0 }, track: () => ({ x: 450, y: Math.round(coinNow) }), focus: 450 },
      { id: 'it lands', at: LAND, dur: 2200, zoom: 2, cut: 'flash', from: { x: 462, y: 762 }, to: { x: 462, y: 758 }, focus: 466, shake: 5, shakeMs: 900, overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#fff6c8', 0.52, 0.42, 0.62) },
      { id: 'that was all of it', at: WIDE, dur: 6000, from: { x: 450, y: 784 }, to: { x: 450, y: 776 }, focus: 450 },
    ],
    start: () => { coinNow = 150; you.set('selfie', 'smile'); },
    at: [[PUT, () => you.set('chin_up', 'shocked')], [LAND - 1800, () => you.set('palm', 'shocked')], [OFF, () => you.set('palm', 'neutral')], [OFF + 1500, () => you.set('raise', 'happy')]],
    step: (_dt, _S, T) => { coinNow = coinY(T); },
    hud: (ctx, e) => {
      if (e.T > LAND + 300 && e.T < OFF) slam(ctx, e, c.say.pay, LAND + 300, { y: 0.15, scale: 3, color: '#ffe04a', edge: '#5a2a10' });
      if (e.T > OFF + 1500) confetti(ctx, e, OFF + 1500, 50, ['#ffe08a', '#ffd27a', '#ffffff']);
    },
  });
}

// ── RISING: your hearts are the yeast ──
export function rising(c: Cast): Moment {
  const brian = actor(c.who('brian'), 272, 262, LIGHT.fire, 30);
  const you = actor(c.you, 450, 700, youLight(LIGHT.dusk, GOLD, PINK, 0.95), 30);
  const me = actor(c.you, 520, 266, youLight(LIGHT.fire, GOLD, PINK), 30); // you, in Brian's kitchen
  const GROW = 4400, BURST = 7600, IN = 1900, OUT = GROW + 1700;
  const size = (T: number) => 0.32 + ramp(T, GROW, 900) * 0.4 + ramp(T, GROW + 1100, 900) * 0.55 + ramp(T, GROW + 2100, 1000) * 1.1;
  /** How far you are up on the loaf in the kitchen: a jump, then it carries you. */
  const crust = (T: number) => 264 - 40 * size(T) * 1.12 + 6;
  /** A loaf: round top, crust darker below, three slashes. (x, y) is the middle of its base. */
  const loaf = (ctx: Ctx, x: number, y: number, k: number, tall = 1) => {
    const w = 62 * k, h = 40 * k * tall;
    for (const [d, col] of [[0, '#5a2a18'], [1, '#a85c28'], [3, '#d8883c'], [Math.max(5, 9 * k), '#f0b058'], [Math.max(8, 20 * k), '#ffd08a']] as const) { ctx.fillStyle = col; const cy = d > 4 ? y - h * 0.62 : y - h * 0.5; disc(ctx, x - (d > 4 ? w * 0.12 : 0), cy, Math.max(1, w - d), Math.max(1, (h - d) * (d > 4 ? 0.55 : 0.66))); }
    for (const s of [-0.42, 0, 0.42]) { ctx.fillStyle = '#fff0c8'; for (let i = 0; i < 16 * k; i++) ctx.fillRect(Math.round(x + s * w + i * 0.55 - 4 * k), Math.round(y - h * 0.98 + i * 0.8 + Math.abs(s) * h * 0.24), Math.max(2, Math.round(4 * k)), 1); }
  };
  /** The work table is in the picture already; drawn once more, it can stand in front of somebody. */
  const table: Thing = { y: 284, draw: (ctx) => { ctx.fillStyle = '#e0b080'; ctx.fillRect(60, 214, 180, 10); ctx.fillStyle = '#8a5a40'; ctx.fillRect(60, 224, 180, 1); ctx.fillStyle = '#a87050'; ctx.fillRect(70, 225, 10, 59); ctx.fillRect(220, 225, 10, 59); ctx.fillStyle = '#fff6e8'; ctx.fillRect(94, 215, 92, 4); } };
  const kitchen = setOf('kitchen', 760, 310, '#2c1a24', [
    { id: 'wall', p: 1, src: art('kitchen', 'wall'), draw: (ctx, e) => {
      // the fire inside, the dial over the oven, the phone buzzing on the shelf
      const heat = size(e.T);
      for (let i = 0; i < 13; i++) { const h = 8 + hash(i, Math.floor(e.S * 9)) * 16 * Math.min(2, heat + 0.6); for (const [q, col] of [[1, '#e0502c'], [0.6, '#ffb347'], [0.3, '#fff0a0']] as const) { ctx.fillStyle = col; ctx.fillRect(331 + i * 8, Math.round(189 - h * q), 7, Math.round(h * q)); } }
      ctx.save(); ctx.beginPath(); ctx.rect(325, 78, 111, 112); ctx.clip(); drawGlow(ctx, 380, 160, 80, '#ff8a3c', 0.28 + 0.08 * Math.sin(e.S * 9)); ctx.restore();
      // the oven's gauge fills up with the hearts
      if (e.T > 2250 && e.T < OUT + 300 && e.zoom !== 2) { const full = Math.min(1, ramp(e.T, 2600, 3400)); box(ctx, 336, 34, 88, 20, '#2c1a24', '#d8d4e8'); text(ctx, '♥', 346, 39, '#ff5f8c', { scale: 2, align: 'c' }); ctx.fillStyle = '#5a3a48'; ctx.fillRect(356, 40, 62, 8); ctx.fillStyle = full > 0.8 ? '#ff5f8c' : '#ffb347'; ctx.fillRect(356, 40, Math.round(62 * full), 8); }
      if (e.T >= IN && e.T < OUT) loaf(ctx, 380, 191, Math.min(0.86, size(e.T)), 1);
    } },
    { id: 'floor', p: 1, src: art('kitchen', 'floor'), draw: (ctx, e) => { // too big for the oven: it drops out and sits on the floor, still growing
      if (e.T >= OUT && e.T < BURST + 200) { const k = ramp(e.T, OUT + 150, 480) ** 2; if (k > 0.5) shadow(ctx, 392, 264 + 6 * size(e.T), 58 * size(e.T)); loaf(ctx, 380 + 12 * k, 191 + 73 * k, size(e.T), 1); }
      drawPeople(ctx, e, [brian, table]);
      // you, beside the oven; then up on the loaf
      const up = ramp(e.T, OUT + 650, 480); me.x = 520 - 124 * up; me.y = 266 + (crust(e.T) - 266) * up - Math.sin(up * Math.PI) * 26; if (up <= 0 || up >= 1) shadow(ctx, me.x, me.y); me.draw(ctx);
      if (e.T > 2300 && e.T < OUT) heartStream(ctx, e.S, [me.anchor('handR')[0], me.anchor('handR')[1] - 8], [388, 150], { n: 12, arc: 36, speed: 0.8 });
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
    set: kitchen, people: [brian, me, you], beats: [0, GROW, BURST], end: 14600, still: BURST + 4400,
    slow: [[GROW, GROW + 400, 0.4], [BURST - 300, BURST, 0.3]],
    shots: [
      { id: 'one small loaf', at: 0, dur: GROW, cut: 'dip', from: { x: 390, y: 131 }, to: { x: 404, y: 130 }, focus: follow([0, 306], [1500, 382], [2300, 500], [3100, 382]) },
      { id: 'the oven', at: GROW, dur: 1700, zoom: 2, from: { x: 380, y: 84 }, to: { x: 380, y: 140 }, focus: 380, shake: 2, shakeMs: 1700 },
      { id: 'the kitchen shakes', at: GROW + 1700, dur: BURST - GROW - 1700, from: { x: 370, y: 136 }, to: { x: 370, y: 130 }, focus: 384, shake: 5, shakeMs: 4000, overlay: (ctx, _w, _h, e) => { if (e.T > BURST - 700) speedLines(ctx, e, '#ffd08a', 0.55, 0.5, 0.6); } },
      { id: 'through the roof', at: BURST, dur: 4600, cut: 'flash', set: sky, from: { x: 450, y: 800 }, to: { x: 450, y: 240 }, track: () => ({ x: 450, y: Math.round(loafTop - 108) }), focus: 450, shake: 7, shakeMs: 1200 },
      { id: 'above the clouds', at: BURST + 4600, dur: 5000, set: sky, from: { x: 480, y: 177 }, to: { x: 490, y: 172 }, focus: 452 },
    ],
    start: () => { loafTop = 905; me.place(520, 266); me.flip = true; me.look = -1; brian.look = 1; me.set('stand', 'calm'); brian.set('offer', 'smile'); you.set('caught', 'shocked'); },
    at: [[IN, () => brian.set('hips', 'happy')], [2200, () => me.set('selfie', 'smile')], [2900, () => brian.set('clap', 'happy')], [GROW, () => { brian.set('stand', 'shocked'); }], [OUT + 500, () => { me.flip = false; me.look = 0; me.held = heldPhone(); me.set('caught', 'shocked'); }], [OUT, () => { brian.place(186); brian.set('gasp', 'shocked'); }], [BURST + 1900, () => you.set('stand', 'happy')], [BURST + 3000, () => you.set('power', 'smug')], [BURST + 5200, () => you.set('cheer', 'hyped')]],
    step: (_dt, _S, T) => { loafTop = top(T); },
    hud: (ctx, e) => {
      mark(ctx, e, brian, '!', GROW + 1800, BURST);
      if (e.T > BURST + 4600) confetti(ctx, e, BURST + 4600, 70);
    },
  });
}
