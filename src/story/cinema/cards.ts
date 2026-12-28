// ─────────────────────────────────────────────────────────────
// THE COLD OPEN'S SHOT LISTS, cards 1–7 (card 4 is in card4.ts).
// Times are real milliseconds from the card's start. A shot's camera
// point { x, y } is the set point drawn at the middle, 40% down.
// zoom 2 = a close-up (every pixel doubled). `focus` is where an upright
// (phone) screen centres. You, the player, are a dark shape until the
// character creator: only light catches your edges.
//   1  the Clout Nine at sea, fireworks → close on the party deck
//   2  you, carrying the tower through the dancing → over your shoulder
//   3  Royale's phone camera → you, walking up → your foot, the cable
//   4  the spill (card4.ts)
//   5  security, the rail → the fall, the camera following → the splash → under
//   6  dawn (the phone with the post is drawn by the page over it)
//   7  the dock at 3 a.m. → Brian walks up → close on him → the two of you
// Safe to edit: times, camera points, who does what.
// ─────────────────────────────────────────────────────────────

import { at, beat, every } from './sound';
import { findPerson, personCharacter } from '../../data/people';
import type { RigCharacter } from '../../character/characterAssets';
import { Actor } from './actor';
import { card4 } from './card4';
import { makeDeck, WAITER_LIGHT, WAITER_NEON, ROYALE, type Deck } from './deck';
import { dither, hash, type Ctx, type Timeline } from './engine';
import { DAWN, drawBubbles, makeDock, makeFall, makeUnder, SEA, WATERLINE } from './places';

const person = (id: string) => personCharacter(findPerson(id)!) as RigCharacter;
const WARM: [number, number, number] = [255, 207, 122], CYAN: [number, number, number] = [127, 216, 240];

/** The player, in the waiter's uniform, as a dark shape. */
function you(x: number, y: number, light = WAITER_LIGHT): Actor {
  const a = new Actor(ROYALE, x, y, light);
  a.neon = WAITER_NEON; a.back = true; a.fps = 30;
  return a;
}

/** Walking with the tray, seen from behind: slides along, feet alternating, a small bob. */
function carryWalk(a: Actor, toX: number, speed: number, dt: number, S: number): boolean {
  const dx = toX - a.x;
  if (Math.abs(dx) < 0.5) { a.lift = 0; return false; }
  a.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  const ph = Math.floor(S / 0.3);
  a.set(ph % 2 ? 'carryB' : 'carryA');
  a.lift = (S % 0.3) < 0.15 ? -1 : 0;
  return true;
}

// ── 1 · The last night of winter ──
function card1(): Timeline {
  // The party on board: the deck from card 4, without you yet.
  const d = makeDeck();
  return {
    set: SEA,
    shots: [
      { id: '1a wide: the Clout Nine', at: 0, dur: 5400, cut: 'dip', from: { x: 430, y: 150 }, to: { x: 720, y: 150 }, focus: 750 },
      { id: '1b on board: the party', at: 5400, dur: 7000, set: d.set, from: { x: 380, y: 158 }, to: { x: 560, y: 160 }, focus: 600 },
    ],
    events: [{ at: 5400, run: () => d.royale.set('vlog', 'hyped') }],
    // The sea, fireworks, the party heard from the water; then on board, loud.
    sfx: [at(200, 'waveWash'), at(2600, 'waveWash'), at(900, 'firework'), at(2300, 'firework'), at(3900, 'firework'), ...beat(0, 5400, true), at(5400, 'cheer'), ...beat(5400, 60000)],
    step: (dt, S) => d.step(dt, S),
    still: 3800,
    reset: () => { d.reset(); d.waiter.visible = false; d.royale.set('wave', 'happy'); },
  };
}

// ── 2 · You're the waiter ──
function card2(): Timeline {
  const d = makeDeck();
  const { waiter, royale } = d;
  let target = 120;
  return {
    set: d.set,
    shots: [
      { id: '2a wide: through the dancing', at: 0, dur: 4200, cut: 'dip', from: { x: 250, y: 160 }, to: { x: 350, y: 160 }, focus: () => waiter.x },
      { id: '2b close: over your shoulder', at: 4200, dur: 6000, zoom: 2, from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, track: () => ({ x: waiter.x + 80, y: 150 }), focus: () => waiter.x + 14 },
    ],
    events: [
      { at: 0, run: () => { target = 330; } },
      { at: 4200, run: () => { target = 420; d.wobble = 1; } },
    ],
    // Your steps under the beat, the glasses clinking; closer, they rattle.
    sfx: [...beat(0, 60000), ...every('step', 150, 4200, 600), at(1200, 'clink'), at(3000, 'clink'), ...every('rattle', 4300, 10200, 1300)],
    step: (dt, S) => { d.step(dt, S); if (!carryWalk(waiter, target, 52, dt, S)) waiter.set('carry'); },
    still: 3600,
    reset: () => {
      d.reset(); target = 120; d.wobble = 0;
      waiter.place(110, 268); waiter.set('carry', 'calm');
      royale.set('vlog', 'hyped');
    },
  };
}

// ── 3 · Royale is live. Your foot finds the cable ──
/** Royale's phone camera: corner brackets, a recording dot, hearts drifting up. */
function viewfinder(ctx: Ctx, w: number, h: number, e: { T: number }): void {
  ctx.fillStyle = '#ffffff';
  const m = 8, l = 12;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [w - m - 1, m, -1, 1], [m, h - m - 1, 1, -1], [w - m - 1, h - m - 1, -1, -1]] as const) {
    ctx.fillRect(Math.min(x, x + sx * l), y, l, 1); ctx.fillRect(x, Math.min(y, y + sy * l), 1, l);
  }
  if (Math.floor(e.T / 500) % 2 === 0) { ctx.fillStyle = '#ff3b5c'; ctx.fillRect(m + 4, m + 4, 3, 3); }
  const HEART = ['.#.#.', '#####', '.###.', '..#..'];
  for (let i = 0; i < 6; i++) {
    const age = ((e.T / 1000 + i * 0.37) % 2.2) / 2.2, x = w - 24 + Math.round(Math.sin(age * 6 + i) * 4), y = Math.round(h * 0.75 - age * h * 0.5);
    if (age > 0.9) continue;
    ctx.fillStyle = i % 2 ? '#ff5fb2' : '#ffffff';
    HEART.forEach((r, yy) => [...r].forEach((c, xx) => { if (c === '#') ctx.fillRect(x + xx, y + yy, 1, 1); }));
  }
}
function card3(): Timeline {
  const d = makeDeck();
  const { waiter, royale } = d;
  let target = 340;
  return {
    set: d.set,
    slow: [[4800, 8000, 0.45]],
    shots: [
      { id: '3a her phone: always live', at: 0, dur: 2600, cut: 'dip', zoom: 2, from: { x: 598, y: 124 }, to: { x: 602, y: 120 }, focus: 600, overlay: viewfinder },
      { id: '3b wide: you, walking up', at: 2600, dur: 2200, from: { x: 450, y: 160 }, to: { x: 480, y: 160 }, focus: () => waiter.x + 40 },
      { id: '3c low close: the cable', at: 4800, dur: 3200, zoom: 2, from: { x: 420, y: 256 }, to: { x: 428, y: 258 }, focus: 432 },
    ],
    events: [
      { at: 0, run: () => { royale.set('vlog', 'hyped'); } },
      { at: 2600, run: () => { royale.set('selfie', 'happy'); target = 408; } },
      { at: 4800, run: () => { target = 432; } },
      // The back foot comes up, and the cable comes with it.
      { at: 6300, run: () => { target = waiter.x; waiter.set('carryB', 'shocked'); d.snag = true; d.wobble = 3; } },
    ],
    // Her phone: rec, likes. You walk up; the cable catches; everything wobbles. The party slows with the picture.
    sfx: [...beat(0, 4800), at(100, 'recBeep'), at(700, 'likePop'), at(1200, 'likePop'), at(1900, 'likePop'), ...every('step', 2700, 4800, 600), at(6300, 'snag'), at(6400, 'rattle'), at(7000, 'rattle')],
    step: (dt, S) => { d.step(dt, S); if (!d.snag && !carryWalk(waiter, target, 42, dt, S)) waiter.set('carry'); },
    still: 7000,
    end: 7400,
    reset: () => {
      d.reset(); target = 340; d.wobble = 1;
      waiter.place(330, 268); waiter.set('carry', 'calm');
      royale.set('vlog', 'hyped');
    },
  };
}

// ── 5 · Over the rail ──
type Drop = { x: number; y: number; vx: number; vy: number; c: string };
function card5(): Timeline {
  const fall = makeFall(), under = makeUnder();
  const me = you(268, 112, { ...WAITER_LIGHT, rims: [{ side: 1, color: WARM, k: 0.7 }, { side: -1, color: CYAN, k: 0.4, width: 1 }] });
  me.back = false;
  const guard = new Actor(person('kofi'), 330, 112, { tint: [0.55, 0.5, 0.7], rims: [{ side: -1, color: WARM, k: 0.6 }] });
  guard.flip = true; guard.fps = 30;
  const sinker = you(300, 200, { ...WAITER_LIGHT, rims: [{ side: -1, color: CYAN, k: 0.9 }, { side: 1, color: CYAN, k: 0.4, width: 1 }] });
  sinker.back = false;
  // The fall, worked out from time: over the rail at 1.0 s, in the water at about 2.95 s.
  const FALL_AT = 1000, VX = -30, VY = -140, G = 560;
  const fallPos = (T: number): [number, number] => { const t = Math.max(0, (T - FALL_AT) / 1000); return [268 + VX * t, Math.min(WATERLINE + 60, 112 + VY * t + (G / 2) * t * t)]; };
  const SPLASH_AT = FALL_AT + 1000 * ((-VY + Math.sqrt(VY * VY + 2 * G * (WATERLINE - 112))) / G);
  let drops: Drop[] = [], ringAt = -1, ringX = 0, T = 0;

  fall.front.draw = (ctx) => {
    guard.draw(ctx);
    // Security's drink, still in hand.
    const [cx, cy] = guard.anchor('handL'); ctx.fillStyle = '#ffd27a'; ctx.fillRect(Math.round(cx) - 2, Math.round(cy) - 7, 4, 5); ctx.fillStyle = '#fff4d0'; ctx.fillRect(Math.round(cx) - 2, Math.round(cy) - 7, 4, 1);
    if (me.visible) me.draw(ctx);
    // Rings spreading where you went in; drops flying.
    if (ringAt >= 0) for (let r = 0; r < 3; r++) {
      const rr = (T - ringAt) / 1000 * (40 + r * 18) - r * 8;
      if (rr <= 0) continue;
      for (let a = 0; a < 64; a++) { const x = Math.round(ringX + Math.cos((a / 64) * Math.PI * 2) * rr), y = Math.round(WATERLINE + 2 + Math.sin((a / 64) * Math.PI * 2) * rr * 0.12); if (dither(x, y, 0.7 - rr / 120)) { ctx.fillStyle = '#c9d6ff'; ctx.fillRect(x, y, 1, 1); } }
    }
    drops.forEach((p, i) => { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), i % 4 ? 1 : 2, 2); });
  };
  under.front.draw = (ctx, e) => {
    drawBubbles(ctx, e.S, () => sinker.anchor('head'), 3.1);
    sinker.draw(ctx);
  };

  return {
    set: fall.set,
    shots: [
      { id: '5a the rail: security', at: 0, dur: 1100, cut: 'cut', from: { x: 300, y: -2 }, to: { x: 292, y: 2 }, focus: 290 },
      { id: '5b the fall: the camera follows', at: 1100, dur: SPLASH_AT - 1100, from: { x: 250, y: 60 }, to: { x: 250, y: 60 }, track: () => { const [, y] = fallPos(T); return { x: 250, y: Math.max(2, Math.min(WATERLINE - 60, Math.round(y - 80))) }; }, focus: () => Math.round(fallPos(T)[0]) },
      { id: '5c the splash', at: SPLASH_AT, dur: 900, zoom: 2, from: { x: 214, y: WATERLINE - 26 }, to: { x: 214, y: WATERLINE - 24 }, shake: 3, shakeMs: 500, focus: 210 },
      { id: '5d under: very, very cold', at: SPLASH_AT + 900, dur: 7000, cut: 'flash', set: under.set, from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, track: () => ({ x: 300, y: Math.round(sinker.y - 72) }), focus: 300 },
    ],
    slow: [[SPLASH_AT + 900, 20000, 0.7]],
    events: [
      { at: 0, run: () => { me.set('backstep', 'shocked'); guard.set('hold', 'neutral'); } },
      { at: 500, run: () => { guard.set('present', 'neutral'); } },
      { at: FALL_AT, run: () => { me.set('flail', 'shocked'); guard.set('hold', 'neutral'); } },
      { at: SPLASH_AT, run: () => {
        me.visible = false; ringAt = SPLASH_AT; ringX = fallPos(SPLASH_AT)[0];
        for (let i = 0; i < 160; i++) { const a = -Math.PI / 2 + (hash(i, 1) - 0.5) * (i < 60 ? 0.5 : 1.7), v = 70 + hash(i, 2) * (i < 60 ? 260 : 170); drops.push({ x: ringX + (hash(i, 3) - 0.5) * 16, y: WATERLINE, vx: Math.cos(a) * v * 0.6, vy: Math.sin(a) * v, c: hash(i, 4) < 0.6 ? '#e9f0ff' : '#7f8fd8' }); }
      } },
      { at: SPLASH_AT + 900, run: () => { sinker.set('flail', 'shocked'); } },
    ],
    // A scuffle at the rail, the long fall, the splash, then under: bubbles, muffled.
    sfx: [at(0, 'step'), at(250, 'step'), at(500, 'thump'), at(FALL_AT, 'fall'), at(Math.round(SPLASH_AT), 'splash'), ...every('bubbles', SPLASH_AT + 1200, SPLASH_AT + 7000, 1500)].map((s) => ({ ...s, at: Math.round(s.at) })),
    autoSfx: false,
    step: (dt, S, t) => {
      T = t;
      for (const a of [me, guard, sinker]) a.step(S);
      if (t >= FALL_AT && me.visible) { const [x, y] = fallPos(t); me.x = x; me.y = y; }
      drops = drops.filter((p) => { p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.y < WATERLINE + 4; });
      if (t > SPLASH_AT + 900) { sinker.y = 200 + (S - 3.1) * 14; sinker.x = 300 + Math.sin(S * 0.8) * 3; }
    },
    still: Math.round(SPLASH_AT + 2600),
    reset: () => {
      drops = []; ringAt = -1; T = 0;
      for (const a of [me, guard, sinker]) { a.clear(); a.visible = true; }
      me.place(268, 112); guard.place(318, 112); sinker.place(300, 200);
      me.set('stand', 'calm'); guard.set('hold', 'neutral'); sinker.set('flail', 'shocked');
      sinker.wet = 1;
    },
  };
}

// ── 6 · By morning ──
function card6(): Timeline {
  return {
    set: DAWN,
    shots: [{ id: '6 dawn', at: 0, dur: 12000, cut: 'dip', from: { x: 420, y: 150 }, to: { x: 480, y: 146 }, focus: 450 }],
    events: [], step: () => {}, still: 4000, reset: () => {},
    // The post on the phone (ColdOpen's DOM: views roll 0.7–3.1 s, the screen cracks at 3.4 s).
    sfx: [...every('ping', 700, 3100, 400), at(3400, 'crack')],
  };
}

// ── 7 · 3 a.m. on the dock. Brian ──
function card7(): Timeline {
  const dock = makeDock();
  const me = you(500, 246, { ...WAITER_LIGHT, rims: [{ side: 1, color: WARM, k: 0.6 }, { side: -1, color: [143, 140, 204], k: 0.35, width: 1 }] });
  me.wet = 1;
  const brian = new Actor(person('brian'), 1040, 262, { tint: [0.78, 0.72, 0.8], rims: [{ side: -1, color: WARM, k: 0.55 }, { side: 1, color: [143, 140, 204], k: 0.3, width: 1 }] });
  brian.fps = 30;
  dock.people.draw = (ctx) => { for (const a of [me, brian].sort((a, b) => a.y - b.y)) a.draw(ctx); };
  return {
    set: dock.set,
    shots: [
      { id: '7a wide: soaked, nowhere to go', at: 0, dur: 4600, cut: 'dip', from: { x: 470, y: 150 }, to: { x: 600, y: 150 }, focus: 500 },
      { id: '7b close: Brian', at: 4600, dur: 3200, zoom: 2, from: { x: 664, y: 126 }, to: { x: 668, y: 122 }, focus: 668 },
      { id: '7c the two of you', at: 7800, dur: 6000, from: { x: 610, y: 152 }, to: { x: 626, y: 150 }, focus: 630 },
    ],
    events: [
      { at: 0, run: () => { me.set('pockets', 'sad'); brian.walkTo(668, 84); brian.set('stand', 'calm'); } },
      { at: 4700, run: () => { brian.set('stand', 'shocked'); } },
      { at: 5600, run: () => { brian.set('wave', 'happy'); } },
      { at: 7800, run: () => { me.back = false; me.place(592, 246); me.set('stand', 'sad'); } },
      { at: 8200, run: () => { brian.set('pockets', 'smile'); } },
    ],
    // The harbour at 3 a.m.: water, a gull, Brian's footsteps; he sees you; a warm note as he stays.
    sfx: [at(300, 'waveWash'), at(1800, 'gull'), at(3300, 'waveWash'), ...every('step', 600, 4500, 550), at(4700, 'surprise'), at(8200, 'warm')],
    step: (_dt, S) => { me.step(S); brian.step(S); },
    still: 9000,
    reset: () => {
      me.clear(); brian.clear();
      me.place(500, 246); brian.place(1040, 262); me.back = true;
      me.set('pockets', 'sad'); brian.set('stand', 'calm');
    },
  };
}

/** Every card's timeline, in order, and every set they use (to load before playing). */
export function makeCards(): { cards: Timeline[]; deck: Deck } {
  const c4 = card4();
  const cards = [card1(), card2(), card3(), c4.tl, card5(), card6(), card7()];
  return { cards, deck: c4.deck };
}
export const allSets = (cards: Timeline[]) => cards.flatMap((t) => [t.set, ...t.shots.map((s) => s.set).filter((s) => !!s)]) as Timeline['set'][];
