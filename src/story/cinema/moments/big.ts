// ─────────────────────────────────────────────────────────────
// THE BIG MOMENTS: Celebrity (the bins) · 2,500,000 (the rival's morning)
// · 5,000,000 (the name) · Icon (the statue) · 25,000,000 (the wall).
// Safe to edit: times, camera points, poses, colours.
// ─────────────────────────────────────────────────────────────

import { Champagne } from '../fx';
import { dither, drawGlow, hash, makeCanvas, type Ctx, type Env } from '../engine';
import type { Held } from '../actor';
import { backdrop, kept, type Slab } from './backdrops';
import { DAWN } from '../places';
import { BLUE, CYAN, LIGHT, ORANGE, PINK, WARM, WHITE, actor, art, audience, beam, box, bubbles, confetti, disc, drawPeople, drops, fitScale, follow, flashes, heldPhone, mark, miniFace, moment, photo, portrait, ramp, setOf, shadow, youLight, speedLines, sprite, street, text, textWidth, type Cast, type Moment } from './kit';

// ── CELEBRITY: you take the rubbish out, and the rubbish becomes a star ──
export function celebrity(c: Cast): Moment {
  const you = actor(c.you, 380, 262, youLight(LIGHT.dusk, ORANGE, CYAN), 30);
  const press = [560, 640, 850, 912, 974].map((x, i) => actor(c.who(['photographer', 'fan-2', 'coworker', 'fan', 'stranger'][i]), x, 246 + (i % 2) * 6, LIGHT.dusk, 12));
  const host = actor(c.who('mum'), 510, 268, LIGHT.dusk);
  const OPEN = 3000, POSE = 4700, THROW = 6700, IN = 8000, SHOW = 9300, BIN = 736, CASE = 600;
  const bagHeld = () => { const [x, y] = you.anchor('handL'); return [x, y + 2] as const; };
  /** A bin bag, by its tied neck at (x, y): green, lumpy, sagging, with somebody's fish in it. */
  const BAG = [6, 5, 3, 2, 2, 4, 7, 9, 10, 11, 11, 12, 12, 13, 13, 13, 14, 14, 14, 13, 13, 12, 10];
  const bag = (ctx: Ctx, x: number, y: number) => {
    x = Math.round(x); y = Math.round(y) - 4;
    ctx.fillStyle = '#e8f0f4'; ctx.fillRect(x + 2, y - 9, 2, 9); ctx.fillRect(x - 1, y - 12, 8, 2); ctx.fillRect(x, y - 10, 6, 1); ctx.fillRect(x, y - 7, 6, 1); ctx.fillRect(x + 1, y - 4, 4, 1); // a fishbone sticking out
    for (const edge of [1, 0]) BAG.forEach((w, i) => { const lump = i > 7 ? Math.round(Math.sin(i * 1.3) * 1.2) : 0; ctx.fillStyle = edge ? '#16281f' : '#3f7a5c'; ctx.fillRect(x - w - edge + lump, y + i - edge, w * 2 + edge * 2, 1 + edge * 2); });
    ctx.fillStyle = '#2c5a44'; BAG.forEach((w, i) => { if (i > 5) ctx.fillRect(x + Math.round(w * 0.35), y + i, Math.round(w * 0.6), 1); });
    ctx.fillStyle = '#7fc09c'; for (const [dx, dy, h] of [[-7, 9, 6], [-3, 7, 3], [-9, 16, 3]]) ctx.fillRect(x + dx, y + dy, 2, h); ctx.fillStyle = '#16281f'; for (let i = 0; i < 6; i++) { ctx.fillRect(x - 1 - i, y + 6 + i, 1, 1); ctx.fillRect(x + 2 + (i >> 1), y + 6 + i, 1, 1); }
    ctx.fillStyle = '#ffd84a'; ctx.fillRect(x - 3, y + 3, 6, 2);
  };
  const set = street('dusk', [], (ctx, e) => {
    // The carpet rolls out of the bin and down the pavement to you.
    const k = ramp(e.T, OPEN + 250, 900);
    if (k > 0) { const end = BIN - 40, x0 = Math.round(end - (end - 300) * k); ctx.fillStyle = '#c02844'; ctx.fillRect(x0, 252, end - x0 + 80, 22); ctx.fillStyle = '#ffd27a'; ctx.fillRect(x0, 252, end - x0 + 80, 1); ctx.fillRect(x0, 273, end - x0 + 80, 1); ctx.fillStyle = '#8a1830'; ctx.fillRect(x0, 255, end - x0 + 80, 1); if (k < 1) { ctx.fillStyle = '#e04860'; disc(ctx, x0, 258, 14); ctx.fillStyle = '#8a1830'; disc(ctx, x0, 258, 8); ctx.fillStyle = '#e04860'; disc(ctx, x0, 258, 3); } }
  }, (ctx, e) => {
    if (e.T >= OPEN) drawPeople(ctx, e, press);
    // the bins: one opens like a jewellery box
    const open = ramp(e.T, OPEN - 200, 300);
    [[BIN, '#3c8a64', '#235440'], [BIN + 56, '#4a78b8', '#2a4878']].forEach(([x, col, dark], i) => { const X = x as number; ctx.fillStyle = '#120d20'; ctx.fillRect(X - 25, 198, 50, 68); ctx.fillStyle = col as string; ctx.fillRect(X - 23, 200, 46, 62); ctx.fillStyle = dark as string; ctx.fillRect(X + 11, 200, 12, 62); ctx.fillRect(X - 23, 216, 46, 2); ctx.fillStyle = '#120d20'; disc(ctx, X - 14, 266, 5); disc(ctx, X + 14, 266, 5);
      if (i === 0 && open > 0 && e.T < SHOW) { drawGlow(ctx, X, 188, 40, '#ffe9a8', 0.6 * open); const lh = Math.round(48 * open); for (let q = 0; q < lh; q++) { const lx = X + 23 + Math.round(q * 0.16); ctx.fillStyle = '#120d20'; ctx.fillRect(lx, 199 - q, 9, 1); if (q < lh - 1) { ctx.fillStyle = dark as string; ctx.fillRect(lx + 1, 199 - q, 3, 1); ctx.fillStyle = col as string; ctx.fillRect(lx + 4, 199 - q, 4, 1); } } }
      else { ctx.fillStyle = '#120d20'; ctx.fillRect(X - 28, 190, 56, 10); ctx.fillStyle = col as string; ctx.fillRect(X - 26, 192, 52, 6); } });
    if (open >= 1 && e.T < SHOW) beam(ctx, BIN, 30, 196, 60, 20, '#ffe9a8', 0.35);
    // the helicopter's spotlight finds you
    if (e.T > POSE - 600 && e.T < THROW) beam(ctx, you.x + Math.sin(e.S * 2) * 8, -20, 262, 8, 46, '#ffffff', 0.4);
    if (e.T >= POSE - 700) { drawPeople(ctx, e, [host]); const [mx, my] = host.anchor('handR'), x = Math.round(mx), y = Math.round(my); ctx.fillStyle = '#2c2a44'; ctx.fillRect(x - 9, y - 2, 15, 4); ctx.fillStyle = '#e0406a'; ctx.fillRect(x - 7, y - 4, 5, 8); ctx.fillStyle = '#120d20'; disc(ctx, x - 13, y, 5); ctx.fillStyle = '#8a88b8'; disc(ctx, x - 14, y - 1, 3); }
    if (e.T >= SHOW) {
      // Your rubbish, on a velvet cushion, under glass, in its own light, behind a rope.
      shadow(ctx, CASE, 265, 36); beam(ctx, CASE, -20, 214, 8, 34, '#ffe9a8', 0.5); drawGlow(ctx, CASE, 190, 46, '#ffe9a8', 0.6);
      ctx.fillStyle = '#120d20'; ctx.fillRect(CASE - 25, 212, 50, 54); ctx.fillStyle = '#fff2dc'; ctx.fillRect(CASE - 23, 214, 46, 50); ctx.fillStyle = '#d8b8a0'; ctx.fillRect(CASE + 11, 214, 12, 50); ctx.fillStyle = '#ffd27a'; ctx.fillRect(CASE - 23, 218, 46, 3);
      ctx.fillStyle = '#8a1830'; ctx.fillRect(CASE - 18, 204, 36, 9); ctx.fillStyle = '#e0406a'; ctx.fillRect(CASE - 17, 203, 34, 7); bag(ctx, CASE, 180);
      ctx.globalAlpha = 0.16; ctx.fillStyle = '#bfefff'; ctx.fillRect(CASE - 23, 164, 46, 49); ctx.globalAlpha = 1; // the glass
      ctx.fillStyle = '#dff6ff'; ctx.fillRect(CASE - 25, 162, 50, 2); ctx.fillRect(CASE - 25, 162, 2, 51); ctx.fillRect(CASE + 23, 162, 2, 51); ctx.fillStyle = '#ffffff'; for (let q = 0; q < 16; q++) { ctx.fillRect(CASE - 20 + q, 186 - q, 2, 1); if (q < 9) ctx.fillRect(CASE - 20 + q, 192 - q, 1, 1); }
      for (const d of [-1, 1]) { const px = CASE + d * 40; ctx.fillStyle = '#c89a3c'; ctx.fillRect(px - 1, 238, 3, 32); ctx.fillStyle = '#ffe08a'; disc(ctx, px, 236, 3); } ctx.fillStyle = '#e0406a'; for (let i = 0; i < 80; i++) ctx.fillRect(CASE - 40 + i, Math.round(242 + Math.sin((i / 80) * Math.PI) * 9), 1, 3);
    }
    shadow(ctx, you.x, you.y); you.draw(ctx);
    if (e.T < THROW) { const [x, y] = bagHeld(); bag(ctx, x, y); if (!you.side) you.fingers(ctx, x, y - 1); }
    else if (e.T < IN) { const t = (e.T - THROW) / (IN - THROW), x = 398 + (BIN - 398) * t, y = 160 - Math.sin(t * Math.PI) * 120 + t * 30; for (let i = 1; i < 6; i++) { const q = Math.max(0, t - i * 0.03); ctx.fillStyle = '#fff6da'; ctx.fillRect(Math.round(398 + (BIN - 398) * q), Math.round(170 - Math.sin(q * Math.PI) * 120 + q * 22), 3, 3); } bag(ctx, x, y); }
  });
  return moment({
    set, people: [you, host, ...press], beats: [0, OPEN, THROW, SHOW], end: 14200, still: SHOW + 900,
    slow: [[THROW, IN, 0.4]],
    shots: [
      { id: 'a quiet street, a bag of rubbish', at: 0, dur: OPEN, cut: 'dip', from: { x: 470, y: 158 }, to: { x: 580, y: 158 }, focus: () => you.x + 20 },
      { id: 'the whole world was waiting', at: OPEN, dur: THROW - OPEN, cut: 'flash', from: { x: 590, y: 158 }, to: { x: 520, y: 158 }, focus: follow([0, 690], [OPEN + 700, press[0]], [POSE - 500, 408]), shake: 4, shakeMs: 500 },
      { id: 'the bag', at: THROW, dur: IN - THROW, from: { x: 500, y: 120 }, to: { x: 690, y: 130 }, ease: 'linear', focus: (T) => 398 + (BIN - 398) * Math.min(1, (T - THROW) / (IN - THROW)), overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#fff0d0', 0.5, 0.35, 0.65, 34) },
      { id: 'in', at: IN, dur: SHOW - IN, from: { x: 690, y: 140 }, to: { x: 690, y: 138 }, focus: follow([0, BIN], [IN + 350, press[1]]), shake: 5, shakeMs: 500 },
      { id: 'the star of the evening', at: SHOW, dur: 5000, cut: 'flash', from: { x: 610, y: 150 }, to: { x: 540, y: 154 }, focus: follow([0, CASE], [SHOW + 1300, host], [SHOW + 2300, you]) },
    ],
    start: () => { you.place(300, 262); you.flip = false; you.set('stand', 'bored'); you.walkTo(398, 60); [560, 640, 850, 912, 974].forEach((x, i) => { press[i].place(x); press[i].flip = true; press[i].look = -1; press[i].set('selfie', 'hyped'); }); host.place(510); host.flip = true; host.look = -1; host.set('offer', 'hyped'); },
    at: [[OPEN + 100, () => { you.place(398); you.set('stand', 'shocked'); }], [POSE + 300, () => you.set('bagpose', 'smug')], [THROW, () => you.set('over_shoulder', 'smug')], [IN, () => { you.set('cheer', 'hyped'); press.forEach((p) => { p.flip = p.x > BIN; p.look = p.flip ? -1 : 1; p.set('cheer', 'hyped'); }); }],
      [SHOW, () => { host.place(696); [476, 536, 858, 914, 970].forEach((x, i) => { press[i].place(x); press[i].flip = x > CASE; press[i].look = x > CASE ? -1 : 1; press[i].set('selfie', 'hyped'); }); }],
      [SHOW, () => { you.look = 1; you.set('stand', 'neutral'); }], [SHOW + 1500, () => { you.look = 0; you.set('stand', 'shocked'); }], [SHOW + 2700, () => you.set('shrug', 'pout')]],
    hud: (ctx, e) => {
      if ((e.T > OPEN && e.T < THROW) || e.T > SHOW) flashes(ctx, e, press.map((p) => { const [x, y] = p.anchor('handR'); return [x - e.ox, y - 8 - e.oy]; }), OPEN, 0.3);
      mark(ctx, e, you, '!', OPEN + 200, OPEN + 1500); mark(ctx, e, you, '?', SHOW + 1500, 99999);
      if (e.T > IN) confetti(ctx, e, IN, 90);
    },
  });
}

// ── 2,500,000 · EVERYWHERE: your rival wakes up, and there is no getting away from you ──
export function everywhere(c: Cast): Moment {
  const rival = actor(c.who('rival'), 322, 262, LIGHT.day, 30);
  const ad = actor(c.you, 0, 0, youLight(LIGHT.stage, PINK, WHITE), 12);
  const OPEN = 3000, FRIDGE = 5000, DOOR = 7000, FLOOR = 9800;
  const own = actor(c.who('rival'), 0, 0, LIGHT.day, 6), LIKE = FLOOR + 3000;
  let curtain = 1, door = 0;
  /** An advert with your shape on it. */
  const poster = (ctx: Ctx, x: number, y: number, w: number, h: number, bg: string, burst: string, cy = 0) => {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = bg; ctx.fillRect(x, y, w, h); ctx.fillStyle = burst; disc(ctx, x + w / 2, y + h * 0.5, Math.min(w, h) * 0.46);
    ctx.drawImage(ad.picture(), Math.round(x + w / 2 - 64), Math.round(y + h - 150 + cy)); ctx.restore();
  };
  const window_ = (ctx: Ctx, e: Env) => {
    ctx.fillStyle = '#7cc0ee'; ctx.fillRect(300, 28, 180, 130); ctx.fillStyle = '#cfeefb'; ctx.fillRect(300, 110, 180, 46);
    // the billboard opposite, the balloon, the blimp's banner: you, you and you
    ctx.fillStyle = '#5c6280'; ctx.fillRect(320, 140, 5, 20); ctx.fillRect(446, 140, 5, 20); ctx.fillStyle = '#22163a'; ctx.fillRect(312, 48, 148, 96); poster(ctx, 315, 51, 142, 90, '#ff5fb2', '#ffd27a', 52);
    // the curtains
    const w = Math.round(13 + 71 * curtain); // open, they hang gathered at the sides
    for (const s of [0, 1]) for (let i = 0; i < w; i++) { ctx.fillStyle = Math.floor(i / 6) % 2 ? '#e8789c' : '#f0a0b8'; ctx.fillRect(s ? 471 - i : 306 + i, 30, 1, 126); }
    void e;
  };
  // A loft from the game, painted pink, with the window, the fridge and the mirror the story needs.
  const wall = art('flat', 'wall'), plain: Slab['wipe'] = [{ x: [90, 330], y: [24, 150], from: 475 }];
  const loft = backdrop('loft', 860, 310, 1, [0, 190, 380, 570, 760].map((at, i) => ({ at, place: 3, part: [100, 290], wipe: plain, join: i > 0, paint: '#ffb4d2' })), { run: 30, props: [{ src: wall, box: [70, 60, 96, 154] }, { src: wall, box: [590, 56, 100, 90] }, { src: wall, box: [576, 168, 128, 46], trim: (y) => (y < 176 ? 0 : 8) }, { src: art('flat', 'floor'), box: [210, 241, 341, 48], trim: (y) => Math.ceil(170.5 * (1 - Math.sqrt(Math.max(0, 1 - ((y - 264.5) / 23) ** 2)))) }] }), spare = loft.make!.key;
  const set = setOf('flat', 760, 310, '#e8a0c0', [loft,
    { id: 'view', p: 1, draw: window_ }, kept('loft window', 760, 310, [{ src: wall, box: [290, 26, 196, 142] }]), { id: 'wall', p: 1, src: wall, spare, draw: (ctx, e) => { photo(ctx, own, 524, 60, 1, '#c6a0ff'); void e; } }, // the only famous face in the room, so far
    { id: 'floor', p: 1, src: art('flat', 'floor'), spare },
    { id: 'fridge', p: 1, draw: (ctx, e) => {
      if (door > 0) {
        ctx.fillStyle = '#22405a'; ctx.fillRect(74, 114, 88, 98); ctx.fillStyle = '#f4fbff'; ctx.fillRect(78, 118, 80, 90); drawGlow(ctx, 118, 160, 60, '#ffffff', 0.5); ctx.fillStyle = '#a8c8d8'; ctx.fillRect(78, 172, 80, 2);
        // three cartons, all of them you
        for (const [x, y, w, h] of [[82, 124, 22, 47], [108, 124, 22, 47], [134, 124, 22, 47]]) { ctx.fillStyle = '#22163a'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#5aa9e6'; ctx.fillRect(x, y, w, 7); ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y + 13, w - 2, 28); ctx.clip(); ctx.fillStyle = '#ffd27a'; ctx.fillRect(x + 1, y + 13, w - 2, 28); ctx.drawImage(ad.picture(), 40, 22, 48, 60, x - 1, y + 13, 24, 30); ctx.restore(); }
        ctx.fillStyle = '#5a98a8'; ctx.fillRect(166, 112, Math.round(30 * door), 102); ctx.fillStyle = '#8fd0d8'; ctx.fillRect(166, 114, Math.round(27 * door), 98);
      }
      void e;
    } },
    { id: 'mirror', p: 1, draw: (ctx, e) => { if (e.T > FLOOR) { poster(ctx, 598, 64, 84, 74, '#c8e0f0', '#e8f4fb', 66); } } },
    { id: 'pouf', p: 1, draw: (ctx, e) => { if (e.T < FLOOR) return; ctx.save(); ctx.translate(210, 0); ctx.fillStyle = '#7a3458'; disc(ctx, 430, 256, 43, 13); ctx.fillStyle = '#c85a8c'; ctx.fillRect(388, 220, 85, 34); disc(ctx, 430, 253, 42, 12); ctx.fillStyle = '#a84474'; for (const x of [404, 430, 456]) ctx.fillRect(x, 226, 2, 36); ctx.fillStyle = '#f0a0b8'; disc(ctx, 430, 220, 42, 11); ctx.restore(); } },
    { id: 'people', p: 1, draw: (ctx, e) => {
      if (e.T < FLOOR) { drawPeople(ctx, e, [rival]); return; }
      shadow(ctx, 640, 268, 46); if (e.T > FLOOR + 2400) { const [hx, hy] = rival.anchor('handR'); drawGlow(ctx, hx, hy - 6, 34, '#ff9fc8', 0.5); } // the phone's light, behind them
      rival.draw(ctx);
    } },
  ]);
  /** The milk carton, right up close. */
  const carton = setOf('carton', 480, 270, '#f4fbff', [{ id: 'c', p: 1, draw: () => {} }]);
  const drawCarton = (ctx: Ctx, w: number, h: number, e: Env) => {
    ctx.fillStyle = '#d8eef8'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#b8d8e8'; for (let y = 30; y < h; y += 60) ctx.fillRect(0, y, w, 3);
    const W = Math.min(150, w - 14), x = Math.round(w / 2 - W / 2), z = 1 + ramp(e.T, DOOR, 180) * 0;
    ctx.fillStyle = '#22163a'; ctx.fillRect(x - 2, 22, W + 4, h); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, 24, W, h); ctx.fillStyle = '#5aa9e6'; ctx.fillRect(x, 24, W, 14); ctx.fillStyle = '#c8d8e8'; ctx.fillRect(x + W - 12, 38, 12, h);
    poster(ctx, x + 10, 50, W - 32, Math.min(174, h - 86), '#ffd27a', '#ff8fb8', 14); void z;
  };
  return moment({
    set, people: [rival, ad, own], beats: [0, OPEN, FRIDGE, FLOOR, LIKE - 200], end: 15400, still: OPEN + 900,
    slow: [[OPEN, OPEN + 500, 0.3]],
    shots: [
      { id: 'a lovely day', at: 0, dur: OPEN, cut: 'dip', from: { x: 420, y: 147 }, to: { x: 404, y: 146 }, focus: 322 },
      { id: 'not the window', at: OPEN, dur: 1900, zoom: 2, from: { x: 392, y: 104 }, to: { x: 388, y: 100 }, focus: follow([0, 386], [OPEN + 850, 340]), shake: 4, shakeMs: 500, overlay: (ctx, _w, _h, e) => speedLines(ctx, e, '#22163a', 0.5, 0.4, 0.66, 34) },
      { id: 'breakfast, then', at: OPEN + 1900, dur: DOOR - OPEN - 1900, from: { x: 330, y: 147 }, to: { x: 244, y: 147 }, focus: () => rival.x },
      { id: 'the milk', at: DOOR, dur: 1300, set: carton, cut: 'flash', from: { x: 240, y: 108 }, to: { x: 240, y: 108 }, shake: 4, shakeMs: 500, overlay: (ctx, w, h, e) => { drawCarton(ctx, w, h, e); speedLines(ctx, e, '#22163a', 0.5, 0.4, 0.7, 30); } },
      { id: 'the whole fridge', at: DOOR + 1300, dur: FLOOR - DOOR - 1300, zoom: 2, from: { x: 186, y: 126 }, to: { x: 182, y: 124 }, focus: follow([0, 119], [DOOR + 1900, 208]) },
      { id: 'even the mirror', at: FLOOR, dur: LIKE - FLOOR, cut: 'dip', from: { x: 530, y: 147 }, to: { x: 540, y: 146 }, focus: 640 },
      { id: 'fine', at: LIKE, dur: 5000, zoom: 2, from: { x: 646, y: 130 }, to: { x: 644, y: 127 }, focus: 641 },
    ],
    start: () => { curtain = 1; door = 0; rival.place(322, 262); own.set('stand', 'smug'); ad.set('double_peace', 'wink'); rival.set('stretch', 'happy'); },
    at: [[1300, () => rival.set('hair_flip', 'smug')], [OPEN - 500, () => { rival.back = true; rival.set('cheer', 'happy'); }], [OPEN + 1450, () => rival.set('heart', 'happy')], [OPEN + 1850, () => { rival.back = false; rival.set('stand', 'shocked'); }], [OPEN + 2000, () => rival.walkTo(212, 130)], [DOOR - 300, () => { door = 1; rival.set('stand', 'happy'); }], [DOOR + 1300, () => { rival.place(212); rival.set('caught', 'shocked'); }], [FLOOR, () => { door = 0; rival.place(640, 296); rival.back = true; rival.set('sitrelaxed', 'sad'); }], [FLOOR + 1000, () => ad.set('wave', 'happy')], [FLOOR + 2300, () => { rival.back = false; rival.set('sitphone', 'pout'); }], [LIKE + 1500, () => rival.set('sitphone', 'smile')]],
    step: (_dt, _S, T) => { curtain = T < OPEN + 1450 ? 1 - ramp(T, OPEN - 300, 300) : ramp(T, OPEN + 1500, 220); },
    hud: (ctx, e) => {
      bubbles(ctx, e, [{ at: LIKE + 500, until: 99999, by: () => [rival.x, 138], face: ad, icon: e.T > LIKE + 1500 ? 'heart' : undefined, kind: 'think' }]);
      mark(ctx, e, rival, '!', OPEN + 1900, OPEN + 3000); mark(ctx, e, rival, '!!', DOOR + 1400, FLOOR);
    },
  });
}

let nowT = 0;
// ── 5,000,000 · A NAME PEOPLE MISPRONOUNCE: every fan's sign has it right. The host does not ──
export function wrongName(c: Cast): Moment {
  const host = actor(c.who('rich'), 400, 268, LIGHT.stage, 30);
  const you = actor(c.you, 640, 270, youLight(LIGHT.stage, WHITE, PINK), 30);
  // Who comes up on the big screen for each attempt: somebody else, somebody else, and you (still with the wrong name).
  const faces = [actor(c.who('grandpa'), 0, 0, LIGHT.stage, 6), actor(c.who('chef'), 0, 0, LIGHT.stage, 6), actor(c.you, 0, 0, LIGHT.stage, 6)];
  const SWEAT = 2900, SAY = 5200, STEP = 1400, WALK = SAY + STEP * 3, PRIZE = WALK + 2700;
  const names: [number, string][] = [[SAY, c.say.w1], [SAY + STEP, c.say.w2], [SAY + STEP * 2, c.say.w3]];
  const wrong = c.say.w3.replace(/[!?]+$/, ''), STRIKE = PRIZE + 1900, WRITE = PRIZE + 2600;
  /** The trophy, by its stem: the star above the hand, the plate with the name below it. You cross the name out and write your own under it. */
  const trophy: Held = { hand: 'r', draw: (ctx, x, y) => {
    const T = nowT, pw = Math.max(textWidth(wrong), textWidth(c.name)) + 8, cx = x - 2, px = Math.round(cx - pw / 2), py = y + 5;
    sprite(ctx, ['....a....', '...aba...', '...aba...', 'aaabbbaaa', '.abbbbba.', '..abbba..', '..abbba..', '.abbabba.', '.aa...aa.'], cx - 13, y - 31, { a: '#c8862c', b: '#ffe08a' }, 3);
    ctx.fillStyle = '#7a4a18'; ctx.fillRect(cx - 3, y - 6, 7, 12); ctx.fillStyle = '#e8a83c'; ctx.fillRect(cx - 2, y - 6, 5, 12);
    box(ctx, px, py, pw, 20, '#ffe08a', '#7a4a18'); text(ctx, wrong, cx, py + 3, '#5a2a10', { align: 'c' });
    const to = (at: number) => (T < at ? 0 : T > at + 420 ? pw - 4 : Math.max(0, Math.min(pw - 4, you.grip('r')[0] - 3 - px))); // as far as the pen has got
    if (T > STRIKE) { ctx.fillStyle = '#e0203c'; ctx.fillRect(px + 2, py + 5, to(STRIKE), 1); ctx.fillRect(px + 2, py + 6, to(STRIKE), 1); }
    if (T > WRITE) { ctx.save(); ctx.beginPath(); ctx.rect(px + 2, py + 10, to(WRITE), 9); ctx.clip(); text(ctx, c.name, cx, py + 12, '#e0203c', { align: 'c' }); ctx.restore(); }
  } };
  /** Yours to correct: the left hand keeps the trophy, the right one has a pen. */
  const pen: Held = { hand: 'r', draw: (ctx, x, y) => { ctx.fillStyle = '#22163a'; for (let i = -8; i < 6; i++) ctx.fillRect(x - Math.round(-i * 0.5) - 1, y + 3 - i - 4, 3, 2); ctx.fillStyle = '#ff5f7a'; for (let i = -4; i < 6; i++) ctx.fillRect(x + Math.round(i * 0.5), y - i - 1, 1, 1); } };
  const mine: Held = { ...trophy, hand: 'l', draw: (ctx, x, y, k) => trophy.draw(ctx, x + 5, y - 4, k) };
  const set = setOf('stage', 900, 310, '#2c1020', [
    { id: 'curtain', p: 0.9, src: art('stage', 'curtain'), draw: (ctx, e) => {
      // the big screen, doing its best
      box(ctx, 330, 46, 260, 66, '#120a24', '#ffd27a'); const now = names.filter(([t]) => e.T >= t).pop();
      for (let i = 0; i < 44; i++) { ctx.fillStyle = (i + Math.floor(e.S * 4)) % 2 ? '#ffe9a8' : '#a86a20'; const p = i < 26 ? [330 + i * 10, i % 2 ? 44 : 111] : [i % 2 ? 328 : 589, 48 + (i - 26) * 3.6]; ctx.fillRect(Math.round(p[0]), Math.round(p[1]), 3, 3); }
      const s = now ? now[1].replace(/[!?]+$/, '') : '. . .'; const n = now ? names.indexOf(now) : -1;
      if (now) { const x = 360, y = 58; box(ctx, x - 2, y - 2, 44, 44, '#ffffff', '#ffd27a'); ctx.fillStyle = n === 2 ? '#ff9fc0' : '#8fb8d8'; ctx.fillRect(x, y, 40, 40); portrait(ctx, faces[n], x, y); }
      if (n < 2) { if (now && e.T > now[0] + 450) { ctx.fillStyle = '#ff3b5c'; for (let i = 0; i < 40; i++) { ctx.fillRect(359 + i, 58 + i, 4, 2); ctx.fillRect(397 - i, 58 + i, 4, 2); } } }
      if (!now) text(ctx, '. . .', 460, 76, '#6a5a98', { align: 'c', scale: 4 }); else if (e.vw > 200) text(ctx, s, 494, 74, '#ffe04a', { align: 'c', scale: fitScale(s, 3, 172) });
      else if (e.T < WALK) { const half = Math.ceil(s.length / 2), k = fitScale(s.slice(0, half), 2, 54); [s.slice(0, half), s.slice(half)].forEach((part, i) => text(ctx, part, 433, 66 + i * (5 * k + 6), '#ffe04a', { align: 'c', scale: k })); } // a phone sees only the left of the screen: two lines beside the face, and none once it has moved on to you
    } },
    { id: 'floor', p: 1, src: art('stage', 'floor'), draw: (ctx) => { ctx.fillStyle = '#c8c8d8'; ctx.fillRect(372, 170, 2, 92); ctx.fillRect(364, 261, 18, 3); ctx.fillStyle = '#22163a'; disc(ctx, 373, 166, 5, 6); ctx.fillStyle = '#8a8aa8'; ctx.fillRect(370, 162, 2, 4); } },
    { id: 'people', p: 1, draw: (ctx, e) => {
      beam(ctx, host.x, 114, 268, 22, 40, '#fff6da', e.T < WALK ? 0.34 : 0.12); if (e.T >= WALK) beam(ctx, you.x, Math.abs(you.x - 460) < 150 ? 114 : -10, 270, 22, 46, '#ffffff', 0.42);
      drawPeople(ctx, e, e.T >= WALK - 200 ? [host, you] : [host]);
      // the envelope, open: it can't be read
      if (e.T > SWEAT - 150 && e.T < SAY) { const [ax, ay] = host.anchor('handL'), [bx, by] = e.T > SWEAT + 1700 ? host.anchor('handL') : host.anchor('handR'), x = Math.round((ax + bx) / 2), y = Math.round((ay + by) / 2) + (e.T > SWEAT + 700 ? Math.round(Math.sin(e.T * 0.06)) : 0); box(ctx, x - 14, y - 12, 28, 17, '#fffaf0', '#22163a'); ctx.fillStyle = '#e0406a'; for (let i = 0; i < 20; i++) ctx.fillRect(x - 10 + i, y - 3 + Math.round(Math.sin(i * 1.3) * 3), 1, 2); }
      // the trophy is in somebody's hands: see trophy
    } },
    { id: 'front', p: 1.2, draw: (ctx, e) => {
      // the fans know: your face, your real name, from the first second
      for (let i = 0; i < 9; i++) { const w = Math.max(48, textWidth(c.name) + 10), x = -72 + i * 132, up = i % 2 && e.T < WALK ? 0 : 1, y = Math.round(272 - 24 * up + Math.sin(e.S * (e.T > WALK ? 6 : 2) + i) * 3) + (up ? 0 : 60); ctx.fillStyle = '#d8a878'; ctx.fillRect(x - 1, y + 10, 3, 50); box(ctx, x - w / 2, y - 22, w, 33, ['#fffaf0', '#ffe04a', '#ff9fc8'][i % 3], '#22163a'); miniFace(ctx, c.you, x - 4, y - 17); text(ctx, '♥', x - 14, y - 13, '#e0406a', { align: 'c' }); text(ctx, '♥', x + 14, y - 13, '#e0406a', { align: 'c' }); text(ctx, c.name, x, y + 2, '#22163a', { align: 'c' }); }
      audience(ctx, e.S, -300, 1400, 300, { color: '#120818', rim: '#c84860', phones: 0.35, bob: e.T > WALK ? 5 : 0.6 });
    } },
  ]);
  return moment({
    set, people: [host, you, ...faces], beats: [0, SWEAT, SAY, WALK, PRIZE], end: PRIZE + 4400, still: PRIZE + 900,
    shots: [
      { id: 'the show, the signs', at: 0, dur: SWEAT, cut: 'dip', from: { x: 470, y: 168 }, to: { x: 440, y: 164 }, focus: 410 },
      { id: 'the sweat', at: SWEAT, dur: SAY - SWEAT, zoom: 2, from: { x: 398, y: 124 }, to: { x: 400, y: 116 }, focus: 400, overlay: (ctx, _w, _h, e) => { if (e.T > SWEAT + 1000) speedLines(ctx, e, '#120818', 0.5, 0.36, 0.72 - ramp(e.T, SWEAT + 1000, 1200) * 0.22, 40); } },
      { id: 'the name', at: SAY, dur: WALK - SAY, from: { x: 440, y: 138 }, to: { x: 440, y: 138 }, focus: 402 },
      { id: 'here you are anyway', at: WALK, dur: PRIZE - WALK + 700, cut: 'flash', from: { x: 500, y: 160 }, to: { x: 500, y: 160 }, focus: follow([0, you], [PRIZE - 900, 464], [PRIZE + 350, you]) },
      { id: 'engraved, and corrected', at: PRIZE + 700, dur: 6000, zoom: 2, from: { x: 498, y: 166 }, to: { x: 500, y: 164 }, focus: 498 },
    ],
    start: () => { host.set('stand', 'happy'); host.flip = true; you.place(790, 270); you.set('stand', 'calm'); faces.forEach((a) => a.set('stand', 'smile')); },
    at: [[500, () => host.set('wave', 'happy')], [SWEAT - 400, () => host.set('clip', 'neutral')], [SWEAT + 500, () => host.set('clip', 'shocked')], [SWEAT + 1500, () => host.set('neck', 'shocked')], [SAY, () => host.set('finger_guns', 'happy')], [SAY + 700, () => host.set('neck', 'shocked')], [SAY + STEP, () => host.set('finger_guns', 'happy')], [SAY + STEP + 700, () => host.set('gasp', 'shocked')], [SAY + STEP * 2, () => host.set('cheer', 'hyped')], [WALK, () => { host.flip = false; host.look = 1; host.held = trophy; host.set('cup', 'hyped'); }], [WALK - 300, () => you.walkTo(494, 150)],
      // from hand to hand
      [PRIZE - 500, () => { host.set('handover', 'happy'); you.flip = true; you.look = -1; you.set('handover', 'smile'); }], [PRIZE, () => { host.held = null; you.held = trophy; }], [PRIZE + 300, () => { host.set('clap', 'happy'); you.flip = false; you.set('cup', 'smile'); }], [PRIZE + 700, () => { you.look = 0; }], [PRIZE + 1000, () => you.set('cup', 'bored')],
      [STRIKE - 350, () => { you.held = [mine, pen]; you.set('strikeA', 'bored'); }], [STRIKE, () => you.set('strikeB', 'bored')], [WRITE - 350, () => you.set('strikeA', 'smug')], [WRITE, () => you.set('strikeB', 'smug')], [WRITE + 700, () => { you.held = trophy; you.set('cup', 'happy'); }]],
    step: (_dt, _S, T) => { nowT = T; },
    hud: (ctx, e) => {
      if (e.T >= SWEAT + 700 && e.T < SAY) drops(ctx, e, host, 'sweat');
      if (e.T >= WALK) { confetti(ctx, e, WALK, 90); mark(ctx, e, you, '…', PRIZE + 900, PRIZE + 1900, '#ffffff'); }
    },
  });
}

// ── ICON: the city casts your worst moment in gold, and everybody wants to do the pose ──
export function icon(c: Cast): Moment {
  // The statue is you on the worst night of your life, in gold: the cold open's stumble.
  const statue = actor(c.you, 450, 188, { tint: [1, 1, 1], metal: [[122, 66, 24], [222, 158, 58], [255, 236, 158]], rims: [{ side: 1, color: [255, 246, 200], k: 0.95 }, { side: -1, color: [138, 82, 28], k: 0.9 }] }, 1);
  const you = actor(c.you, 270, 268, youLight(LIGHT.dusk, ORANGE, BLUE), 30);
  const royale = actor(c.who('royale'), 562, 266, { tint: [0.96, 0.84, 0.86], rims: [{ side: -1, color: [255, 208, 150], k: 0.55 }] }, 30);
  const mayor = actor(c.who('manager'), 352, 262, LIGHT.dusk);
  const PULL = 3000, GOLDEN = 5400, WIDE = 8000, POSE = 10300;
  const fans = [actor(c.who('fan'), 186, 262, LIGHT.dusk, 20), actor(c.who('kid'), 654, 262, LIGHT.dusk, 20), actor(c.who('fan-2'), 102, 266, LIGHT.dusk, 20)];
  // the tray and the glasses are gold too
  let tower: HTMLCanvasElement | null = null;
  const goldTower = () => { if (tower) return tower; const [cv, x] = makeCanvas(60, 70); Champagne.drawTower(x, 30, 56); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.62; x.fillStyle = '#e8a83c'; x.fillRect(0, 0, 60, 70); return (tower = cv); };
  const statueDraw = (ctx: Ctx, e: Env) => {
    statue.draw(ctx);
    // the tower of glasses, for ever about to land
    const [rx, ry] = statue.anchor('handR'); for (let j = 0; j < 70; j++) ctx.drawImage(goldTower(), 0, j, 60, 1, Math.round(rx - 28 + (60 - j) * 0.22), Math.round(ry - 65 + j), 60, 1); // on the palm, leaning
    const tick = Math.floor(e.S * 5); for (let i = 0; i < 9; i++) if (hash(i, tick) < 0.25) { const x = 400 + hash(i, 3) * 110, y = 30 + hash(i, 4) * 150; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 3, Math.round(y), 7, 1); ctx.fillRect(Math.round(x), Math.round(y) - 3, 1, 7); }
  };
  /** The cloth: it hangs from the two highest things under it (the head and raised arms; the tower of glasses), so nothing shows until it falls. */
  const cloth = (ctx: Ctx, e: Env) => {
    const t = Math.max(0, pulledAt < 1e8 ? e.S - pulledAt : 0);
    for (let x = 372; x < 602; x++) {
      const top = Math.min(20 + Math.max(0, Math.abs(x - 450) - 44) * 5, -6 + Math.max(0, Math.abs(x - 502) - 30) * 5) + Math.sin(x * 0.21) * 1.5; if (top > 186) continue;
      const fall = 230 * t * t * (0.85 + 0.3 * Math.abs(Math.sin(x * 0.045))), sway = Math.sin(e.S * 1.3 + x * 0.03) * 1.5;
      // on the ground it stays, in a heap round the plinth
      const heap = 272 - (x > 376 && x < 526 ? Math.round(6 + 4 * Math.sin(x * 0.11) + 3 * Math.sin(x * 0.31)) : 0), y0 = Math.min(heap, Math.round(top + fall)), y1 = Math.min(272, Math.round(258 + Math.sin(x * 0.3) * 3 + sway + fall)); if (y0 >= y1) continue;
      const f = Math.sin(x * 0.27 + Math.sin(x * 0.06) * 2); ctx.fillStyle = f > 0.55 ? '#dc4a68' : f > -0.35 ? '#c02c4c' : '#8e1c38'; ctx.fillRect(x, y0, 1, y1 - y0);
      ctx.fillStyle = '#ffd27a'; ctx.fillRect(x, y1 - 3, 1, 2);
    }
  };
  let pulledAt = 1e9;
  const GULL = ['...ww....', '..wkwoo..', '..www....', 'gwwwwww..', '.ggwwwwgg', '..wwwww..', '...o.o...'];
  // The town's waterfront at sunset, with the plinth on it.
  const front = backdrop('waterfront', 900, 310, 2, [{ at: 10, place: 'waterfront', part: [200, 440] }, { at: 250, place: 'waterfront', join: true }, { at: 690, place: 'waterfront', part: [200, 410], join: true }], { sky: 2, run: 30, props: ([[380, 188, 140, 9], [388, 197, 124, 71], [380, 268, 140, 10]] as [number, number, number, number][]).map((box) => ({ src: art('quay', 'quay'), box })) }), spare = front.make!.key;
  const set = {
    ...DAWN, id: 'quay', bg: '#241c44', layers: [front,
      // the sun is half down: below the horizon there is only the dark shore
      ...DAWN.layers.filter((l) => l.src).map((l) => ({ id: l.id, p: l.p, src: l.src, spare })), { id: 'quay', p: 1, src: art('quay', 'quay'), spare, draw: (ctx: Ctx, e: Env) => {
        const s = c.say.plaque; text(ctx, s, 450, 225, '#5a2a10', { align: 'c', scale: fitScale(s, 2, 70) });
        drawGlow(ctx, 450, 90, 120, '#ffe08a', e.S > pulledAt ? 0.4 : 0.1); if (e.S > pulledAt) statueDraw(ctx, e); cloth(ctx, e);
        // the mayor has the cord
        if (e.S <= pulledAt) { const [x, y] = mayor.grip('r'); ctx.fillStyle = '#ffd27a'; for (let i = 0; i <= 60; i++) { const k = i / 60; ctx.fillRect(Math.round(x + (392 - x) * k), Math.round(y + (176 - y) * k + Math.sin(k * Math.PI) * 9), 2, 1); } }
        drawPeople(ctx, e, [mayor, you, royale, ...fans]);
        if (e.T >= WIDE + 1300) { const k = Math.min(1, (e.T - WIDE - 1300) / 900), [gx, gy] = statue.anchor('head'), x = gx + 110 * (1 - k), y = gy - 27 - Math.sin(k * 3.14) * 20 - (1 - k) * 20; sprite(ctx, GULL, x - 9, y + 4 + (k < 1 && Math.floor(e.S * 10) % 2 ? 2 : 0), { w: '#ffffff', g: '#a8b0c8', k: '#1a1430', o: '#ffb347' }, 2, true); }
      } },
      { id: 'front', p: 1.25, draw: (ctx: Ctx, e: Env) => audience(ctx, e.S, -200, 1300, 306, { color: '#1c1030', rim: '#e8806c', phones: 0.5, bob: e.T > GOLDEN ? 4 : 1 }) },
    ],
  };
  return moment({
    set, people: [statue, you, royale, mayor, ...fans], beats: [0, PULL, GOLDEN, WIDE, POSE], end: 16600, still: POSE + 1500,
    slow: [[PULL + 700, GOLDEN, 0.45]],
    shots: [
      { id: 'something under a cloth', at: 0, dur: PULL, cut: 'dip', from: { x: 330, y: 158 }, to: { x: 420, y: 158 }, focus: follow([0, you], [800, 370], [1900, 450]) },
      { id: 'the cloth', at: PULL, dur: GOLDEN - PULL, zoom: 2, from: { x: 452, y: 90 }, to: { x: 452, y: 96 }, focus: follow([0, 362], [PULL + 750, 452]) },
      { id: 'you, tripping, for ever', at: GOLDEN, dur: WIDE - GOLDEN, cut: 'flash', from: { x: 470, y: 150 }, to: { x: 470, y: 106 }, focus: 470, ease: 'out', overlay: (ctx, _w, _h, e) => { if (e.T < GOLDEN + 900) speedLines(ctx, e, '#fff0a0', 0.5, 0.36, 0.66, 40); } },
      { id: 'oh no', at: WIDE, dur: POSE - WIDE, from: { x: 370, y: 113 }, to: { x: 380, y: 113 }, focus: follow([0, you], [WIDE + 700, 450], [WIDE + 1500, you]) },
      { id: 'everybody does the pose', at: POSE, dur: 7000, from: { x: 390, y: 113 }, to: { x: 384, y: 112 }, focus: follow([0, mayor], [POSE + 900, 562], [POSE + 1900, 196], [POSE + 2700, you]) },
    ],
    start: () => { pulledAt = 1e9; statue.set('trip', 'shocked'); mayor.set('offer', 'happy'); you.set('pockets', 'calm'); royale.flip = true; royale.look = -1; mayor.look = 1; you.look = 1; royale.set('stand', 'happy'); fans.forEach((a) => a.set('phone', 'happy')); fans[1].flip = true; },
    at: [[PULL - 300, () => mayor.set('fist_pump', 'hyped')], [PULL + 700, () => { pulledAt = nowS; }], [GOLDEN, () => { you.back = true; you.set('stand', 'shocked'); for (const a of [mayor, royale, ...fans]) { a.back = true; a.set(a === mayor ? 'clap' : 'cheer', 'hyped'); } }], [POSE, () => { for (const a of [mayor, royale, ...fans]) { a.back = false; a.set('stand', 'happy'); } }], [WIDE, () => fans[1].place(704)], [WIDE + 300, () => { you.back = false; you.look = 0; you.set('gasp', 'shocked'); }], [POSE - 10, () => { royale.look = 0; mayor.look = 0; }], [WIDE + 1400, () => you.set('neck', 'sad')],
      ...([[mayor, 200], [royale, 800], [fans[1], 1200], [fans[0], 1700], [fans[2], 2000]] as const).map(([a, t]) => [POSE + t, () => a.set('trip', 'hyped')] as [number, () => void]),
      [POSE + 700, () => you.set('stand', 'shocked')], [POSE + 2100, () => you.set('neck', 'smile')], [POSE + 3000, () => you.set('trip', 'hyped')]],
    step: (_dt, S) => { nowS = S; },
    hud: (ctx, e) => {
      mark(ctx, e, you, '!', WIDE + 300, WIDE + 1400);
      if (e.T > GOLDEN) confetti(ctx, e, GOLDEN, 90, ['#ffe08a', '#ffffff', '#ff8fb8', '#62e6ff']);
      if (e.T > POSE + 200) flashes(ctx, e, [0.06, 0.22, 0.4, 0.58, 0.76, 0.93].map((k) => [e.vw * k, e.vh * 0.97] as [number, number]), POSE + 200, 0.3);
    },
  });
}
let nowS = 0;

// ── 25,000,000 · HOUSEHOLD WORD: a stranger loves the painting, and asks you to take the photo ──
export function mural(c: Cast): Moment {
  const you = actor(c.you, 300, 700, youLight(LIGHT.night, WARM, BLUE), 30);
  const him = actor(c.who('stranger'), 620, 706, LIGHT.night, 30);
  // You, three times life size, on a wall.
  const paint = actor(c.you, 0, 0, { tint: [1, 0.97, 0.92] }, 12);
  const UP = 2600, DOWN = 6600, ASK = 9200, SNAP = 11400, BYE = 13600, WINK = 16200;
  const K = 3;
  const set = setOf('tower', 700, 760, '#0a0a22', [
    { id: 'sky', p: 0.6, src: art('tower', 'sky') }, { id: 'city', p: 0.9, src: art('tower', 'city') },
    { id: 'block', p: 1, src: art('tower', 'block'), draw: (ctx, e) => {
      ctx.save(); ctx.beginPath(); ctx.rect(171, 64, 351, 598); ctx.clip();
      // the painted backdrop: a sunrise in flat colours, then you, then the wall's own courses showing through
      for (const [y, h, col] of [[64, 210, '#2a4a9c'], [274, 90, '#8a4aa0'], [364, 80, '#e0608c'], [444, 220, '#ff9f6a']] as const) { ctx.fillStyle = col; ctx.fillRect(171, y, 351, h); }
      ctx.fillStyle = '#ffd87a'; disc(ctx, 346, 330, 150); ctx.fillStyle = '#ffe9a8'; disc(ctx, 346, 330, 126);
      ctx.imageSmoothingEnabled = false; ctx.drawImage(paint.picture(), 346 - 64 * K, 660 - 186 * K, 128 * K, 192 * K);
      for (let y = 74; y < 662; y += 12) { ctx.fillStyle = '#1a1030'; for (let x = 171; x < 522; x++) if (dither(x, y, 0.3)) ctx.fillRect(x, y, 1, 1); }
      ctx.restore();
      // the painter's cradle, forgotten halfway up
      ctx.fillStyle = '#120d20'; ctx.fillRect(456, 62, 1, 470); ctx.fillRect(512, 62, 1, 470); ctx.fillStyle = '#8a5a40'; ctx.fillRect(450, 532, 70, 6); ctx.fillStyle = '#e0506a'; ctx.fillRect(458, 522, 9, 10); ctx.fillStyle = '#ffd87a'; ctx.fillRect(472, 522, 9, 10); void e;
      for (const x of [230, 460]) beam(ctx, x, 90, 660, 90, 6, '#fff0c0', 0.1);
    } },
    { id: 'people', p: 1, draw: (ctx, e) => {
      for (const x of [90, 610]) drawGlow(ctx, x, 518, 26, '#ffcf7a', 0.5);
      drawPeople(ctx, e, e.T >= DOWN ? [you, him] : [you]);
      if (!you.visible) return;
      const [hx, hy] = you.anchor('handL'); ctx.fillStyle = '#e8d0a8'; ctx.fillRect(Math.round(hx) - 6, Math.round(hy) + 2, 12, 16); ctx.fillStyle = '#d8924c'; ctx.fillRect(Math.round(hx) - 3, Math.round(hy) - 8, 5, 11); ctx.fillStyle = '#f0b870'; ctx.fillRect(Math.round(hx) - 3, Math.round(hy) - 8, 2, 9);
    } },
  ]);
  return moment({
    set, people: [you, him, paint], beats: [0, UP, DOWN, ASK, SNAP, BYE], end: 17800, still: SNAP + 500,
    shots: [
      { id: 'out for bread', at: 0, dur: UP, cut: 'dip', from: { x: 330, y: 600 }, to: { x: 340, y: 596 }, focus: () => you.x },
      { id: 'all the way up', at: UP, dur: 2900, from: { x: 340, y: 596 }, to: { x: 346, y: 176 }, focus: follow([0, you], [UP + 500, 346]) },
      { id: 'it is you', at: UP + 2900, dur: DOWN - UP - 2900, from: { x: 346, y: 176 }, to: { x: 346, y: 174 }, focus: 346 },
      { id: 'somebody else likes it', at: DOWN, dur: ASK - DOWN, cut: 'dip', from: { x: 380, y: 590 }, to: { x: 372, y: 586 }, focus: follow([0, you], [DOWN + 700, him]) },
      { id: 'would you mind?', at: ASK, dur: SNAP - ASK, zoom: 2, from: { x: 350, y: 570 }, to: { x: 348, y: 569 }, focus: follow([0, him], [ASK + 700, 348], [ASK + 1700, you]) },
      { id: 'the photo', at: SNAP, dur: BYE - SNAP, from: { x: 380, y: 566 }, to: { x: 380, y: 566 }, focus: 398, overlay: (ctx, w, h, e) => {
        // through his phone, held low: him up close, the whole painting behind him, and not you
        const cx = Math.round(w / 2), gy = Math.round(h * 0.8), half = Math.min(150, cx - 4);
        ctx.fillStyle = '#12123a'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#4c4468'; ctx.fillRect(cx - half - 5, 0, half * 2 + 10, gy);
        for (const [y, hh, col] of [[0, 0.3, '#2a4a9c'], [0.3, 0.2, '#8a4aa0'], [0.5, 0.17, '#e0608c'], [0.67, 0.34, '#ff9f6a']] as const) { ctx.fillStyle = col; ctx.fillRect(cx - half, Math.round(gy * y), half * 2, Math.ceil(gy * hh)); }
        ctx.fillStyle = '#ffd87a'; disc(ctx, cx, gy - 118, Math.min(82, half)); ctx.fillStyle = '#ffe9a8'; disc(ctx, cx, gy - 118, Math.min(70, half - 6)); ctx.drawImage(paint.picture(), cx - 64, gy - 186);
        ctx.fillStyle = '#1a1030'; for (let y = 8; y < gy; y += 12) for (let x = cx - half; x < cx + half; x++) if (dither(x, y, 0.3)) ctx.fillRect(x, y, 1, 1);
        ctx.fillStyle = '#3a3454'; ctx.fillRect(0, gy, w, h - gy); ctx.fillStyle = '#5a5278'; ctx.fillRect(0, gy, w, 1);
        ctx.drawImage(him.picture(), cx - 64 + Math.min(62, Math.round(w * 0.2)), Math.round(h * 0.5) - 24);
        const m = 12; ctx.fillStyle = '#ffffff'; for (const [x, y, dx, dy] of [[m, h * 0.1, 1, 1], [w - m, h * 0.1, -1, 1], [m, h * 0.88, 1, -1], [w - m, h * 0.88, -1, -1]]) { ctx.fillRect(Math.round(dx > 0 ? x : x - 18), Math.round(y), 18, 2); ctx.fillRect(Math.round(x), Math.round(dy > 0 ? y : y - 18), 2, 18); }
        const f = e.T - SNAP - 1200; if (f > 0 && f < 180) ctx.fillRect(0, 0, w, h);
      } },
      { id: 'off he goes', at: BYE, dur: WINK - BYE - 700, from: { x: 384, y: 598 }, to: { x: 384, y: 596 }, focus: follow([0, [you, him]], [BYE + 700, you]) },
      { id: 'one of you knows', at: WINK - 700, dur: 3000, from: { x: 346, y: 178 }, to: { x: 346, y: 172 }, focus: 346 },
    ],
    start: () => { you.visible = true; you.place(200, 700); you.set('stand', 'calm'); you.walkTo(300, 60); him.place(566, 706); him.set('stand', 'neutral'); paint.set('power', 'smile'); },
    at: [[2100, () => { you.back = true; you.set('stand', 'calm'); }], [WINK, () => paint.set('power', 'wink')], [WINK + 900, () => paint.set('power', 'smile')], [DOWN, () => { you.back = false; you.set('stand', 'smile'); you.look = 1; him.walkTo(396, 130); }], [DOWN + 1700, () => { him.back = true; him.set('cheer', 'hyped'); }],
      [ASK, () => { him.back = false; him.flip = true; him.look = -1; him.held = heldPhone(); him.set('carry', 'happy'); }], [ASK + 500, () => him.set('handover', 'happy')], [ASK + 900, () => you.set('handover', 'neutral')], [ASK + 1300, () => { him.held = null; you.held = heldPhone(); }], [ASK + 1600, () => { him.set('stand', 'happy'); you.look = 0; you.set('carry', 'shocked'); }],
      [SNAP, () => { you.visible = false; him.flip = false; him.look = 0; him.set('double_peace', 'hyped'); }], [SNAP + 1500, () => him.set('flex', 'silly')],
      [BYE, () => { you.visible = true; you.look = 1; you.held = heldPhone(); you.set('handover', 'bored'); him.flip = true; him.look = -1; him.set('handover', 'happy'); }], [BYE + 450, () => { you.held = null; him.held = heldPhone(); }], [BYE + 750, () => { him.look = 0; him.set('stand', 'happy'); him.walkTo(700, 130); you.set('stand', 'bored'); }], [BYE + 1500, () => { you.look = 0; you.set('shrug', 'smile'); }]],
    hud: (ctx, e) => {
      bubbles(ctx, e, [{ at: DOWN + 1800, until: ASK, by: him, face: paint, icon: 'heart' }, { at: ASK + 500, until: ASK + 1700, by: him, icon: 'camera' }]);
      mark(ctx, e, you, '…', BYE + 700, BYE + 1500, '#ffffff');
      if (e.T > WINK && e.T < WINK + 700) { const x = 376 - e.ox, y = 240 - e.oy, r = Math.round(8 * Math.sin(((e.T - WINK) / 700) * 3.14)); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - r * 2, y, r * 4 + 1, 1); ctx.fillRect(x, y - r * 2, 1, r * 4 + 1); ctx.fillRect(x - r, y - 1, r * 2 + 1, 3); ctx.fillRect(x - 1, y - r, 3, r * 2 + 1); }
    },
  });
}
