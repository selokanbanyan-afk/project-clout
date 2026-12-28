// ─────────────────────────────────────────────────────────────
// THE PARTY DECK: the still pictures from art/deck.px.js, plus what moves:
// the LED wall (an equaliser to the music; dark when the music stops; a
// pink flash and a heart for "Content!"), string lights, glints on the
// water, the wall's pink light on the varnished deck, the ring light and
// its cable, and the people, drawn in depth order with the champagne.
// Safe to edit: positions, colours, the LED wall's look.
// ─────────────────────────────────────────────────────────────

import { CT, type RigCharacter } from '../../character/characterAssets';
import { kitWardrobe, rigCharacter } from '../../data/character';
import { findClothing, wearKey } from '../../data/clothing';
import { STORY_CAST, findPerson, personCharacter } from '../../data/people';
import { Actor, gliding, type Light } from './actor';
import { dither, drawGlow, hash, makeCanvas, rng, type Ctx, type Env, type SetDef } from './engine';
import { Champagne } from './fx';
import { bay } from './moments/backdrops';

const art = (layer: string) => new URL(`./art/out/scenes/deck/${layer}.png`, import.meta.url).href;

// ── The people ──
/** A story person (Royale) dressed in their own kit, as the story cards draw them; anyone else from people.ts. */
function storyCharacter(id: string): RigCharacter {
  const story = STORY_CAST.find((p) => p.id === id);
  if (!story) return personCharacter(findPerson(id)!) as RigCharacter;
  const worn: Record<string, string> = {};
  for (const itemId of story.wear) { const item = findClothing(itemId); if (item) worn[wearKey(item)] = itemId; }
  return { ...rigCharacter(story.look, kitWardrobe(worn)), dressed: true } as RigCharacter;
}
/** Royale: the game's own model (data/people.ts, STORY_CAST). */
export const ROYALE = storyCharacter('royale');
/** The waiter (you, before you exist): a generic uniform, usually seen from behind. In the rig's own format. */
export const WAITER_NEON = CT.normalize2({
  body: 'neutral', build: 'slim', skin: '#c98a62', hair: { id: 'crop', color: '#2d2438' },
  top: { id: 'shirt', color: '#f4f1ea' }, outer: { id: 'vest', color: '#1c1a26' }, bottom: { id: 'straight', color: '#1c1a26' },
  shoes: { id: 'oxfords', color: '#111018' }, neck: { id: 'tie', color: '#1c1a26' },
});
const person = (id: string) => storyCharacter(id);

// ── Where things are (the deck layer's coordinates; feet on these y) ──
export const SPOT = { royale: [600, 262], waiter: [432, 268], ring: [652, 258] } as const;
const CROWD: { id: string; x: number; y: number; flip: boolean; warm: boolean }[] = [
  { id: 'lena', x: 196, y: 250, flip: false, warm: false },
  { id: 'rio', x: 272, y: 252, flip: false, warm: false },
  // Sasha, the rival, is at the party: the first to film the spill, and the first to post it (card 6).
  { id: 'sasha', x: 344, y: 249, flip: false, warm: false },
  { id: 'theo', x: 722, y: 250, flip: true, warm: true },
  { id: 'kofi', x: 800, y: 252, flip: true, warm: true },
  { id: 'dae', x: 876, y: 249, flip: true, warm: true },
];
const DANCE = ['bopA', 'cheer', 'clap', 'bopA', 'fist_pump', 'heart_hands', 'bopA', 'jump'];

const PINK: [number, number, number] = [255, 95, 178], CYAN: [number, number, number] = [98, 230, 255], WARM: [number, number, number] = [255, 196, 120], WHITE: [number, number, number] = [255, 248, 236];

/** The waiter is you, and you haven't been made yet: a dark shape, only its edges lit. */
export const WAITER_LIGHT: Light = { tint: [1, 1, 1] as [number, number, number], silhouette: [18, 13, 32], rims: [{ side: -1, color: PINK, k: 0.85 }, { side: 1, color: WHITE, k: 0.55, width: 1 }] };

export type Deck = {
  set: SetDef;
  royale: Actor; waiter: Actor; crowd: Actor[];
  fx: Champagne;
  led: { on: boolean; flashAt: number; heart: boolean };
  /** The waiter still holds the tower. */
  holding: boolean;
  /** The crowd dances (to the music). */
  dancing: boolean;
  /** How much the tower sways in the waiter's hand (pixels). */
  wobble: number;
  /** The waiter's foot has caught the cable: it is pulled up to the foot. */
  snag: boolean;
  step: (dt: number, S: number) => void;
  reset: () => void;
};

export function makeDeck(): Deck {
  const royale = new Actor(ROYALE, SPOT.royale[0], SPOT.royale[1], { tint: [0.95, 0.92, 1], rims: [{ side: 1, color: WHITE, k: 0.75 }, { side: -1, color: PINK, k: 0.45 }] });
  const waiter = new Actor(ROYALE, SPOT.waiter[0], SPOT.waiter[1], WAITER_LIGHT);
  waiter.back = true; waiter.neon = WAITER_NEON;
  royale.fps = 30; waiter.fps = 30;
  const crowd = CROWD.map((c) => {
    const a = new Actor(person(c.id), c.x, c.y, {
      tint: [0.5, 0.45, 0.72],
      rims: c.warm ? [{ side: -1, color: WARM, k: 0.55 }, { side: 1, color: CYAN, k: 0.25, width: 1 }] : [{ side: 1, color: PINK, k: 0.55 }, { side: -1, color: CYAN, k: 0.3, width: 1 }],
    });
    a.flip = c.flip; a.fps = 12;
    return a;
  });
  const fx = new Champagne(960, 310);
  const deck: Deck = {
    set: null as unknown as SetDef, royale, waiter, crowd, fx,
    led: { on: true, flashAt: -1e9, heart: false }, holding: true, dancing: true, wobble: 0, snag: false,
    step: (dt, S) => {
      for (const a of [royale, waiter, ...crowd]) a.step(S);
      if (deck.dancing) crowd.forEach((a, i) => { const k = Math.floor(S / (2.2 + (i % 3) * 0.6) + i * 1.7); a.set(DANCE[(k + i * 3) % DANCE.length], i % 2 ? 'happy' : 'hyped'); });
      fx.step(dt, S);
    },
    reset: () => {
      fx.reset();
      deck.led = { on: true, flashAt: -1e9, heart: false }; deck.holding = true; deck.dancing = true; deck.wobble = 0; deck.snag = false;
      for (const a of [royale, waiter, ...crowd]) { a.wet = 0; a.clear(); a.set('stand', 'calm'); a.step(0); }
    },
  };

  // ── Live drawing per layer ──
  const glints = (() => { const r = rng(21); return Array.from({ length: 40 }, () => [Math.floor(r() * 960), 152 + Math.floor(Math.pow(r(), 1.6) * 150), 2 + Math.floor(r() * 5)]); })();
  const drawWater = (ctx: Ctx, e: Env) => {
    glints.forEach(([x, y, w], i) => { if (hash(i, Math.floor(e.T / 220)) < 0.45) { ctx.fillStyle = hash(i, 9) < 0.7 ? '#7f8fd8' : '#ff9f5a'; ctx.fillRect(x, y, w, 1); } });
  };
  const harbour = bay(960, 310, 154, 3, 0.2, drawWater);

  const HEART = ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];
  const drawLed = (ctx: Ctx, e: Env) => {
    const x0 = 114, y0 = 34, W = 252, H = 142;
    const flash = e.T - deck.led.flashAt;
    if (!deck.led.on) {
      ctx.fillStyle = '#07050f'; ctx.fillRect(x0, y0, W, H);
      ctx.fillStyle = '#16102a'; ctx.fillRect(x0, y0 + Math.floor((e.T / 24) % H), W, 1);
      return;
    }
    ctx.fillStyle = '#130a28'; ctx.fillRect(x0, y0, W, H);
    if (flash >= 0 && flash < 140) { ctx.fillStyle = '#ff5fb2'; ctx.fillRect(x0, y0, W, H); return; }
    // An equaliser in LED segments.
    const bars = 21, bw = 10, left = x0 + Math.floor((W - bars * bw) / 2) + 1;
    for (let i = 0; i < bars; i++) {
      const lvl = Math.round(((Math.sin(e.S * 5.1 + i * 0.7) + Math.sin(e.S * 2.3 + i * 1.9) + 2) / 4) * 18 + 4);
      for (let s = 0; s < lvl; s++) {
        ctx.fillStyle = s > lvl - 3 ? '#ff5fb2' : s > 14 ? '#c64fd0' : s > 8 ? '#7f6ff0' : '#62e6ff';
        ctx.fillRect(left + i * bw, y0 + H - 6 - s * 6, bw - 2, 5);
      }
    }
    if (deck.led.heart) {
      const s = 6, hx = x0 + W / 2 - (9 * s) / 2, hy = y0 + 30;
      ctx.fillStyle = '#130a28'; ctx.fillRect(hx - 6, hy - 6, 9 * s + 12, 8 * s + 12);
      HEART.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') { ctx.fillStyle = y < 2 && x % 4 === 1 ? '#ffd0e8' : '#ff5fb2'; ctx.fillRect(hx + x * s, hy + y * s, s - 1, s - 1); } }));
    }
  };

  const bulbsOf = (x0: number, y0: number, x1: number, y1: number, sag: number, every: number) => {
    const out: [number, number][] = [];
    const n = Math.round((x1 - x0) / every);
    for (let i = 0; i <= n; i++) { const k = i / n; out.push([Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag)]); }
    return out;
  };
  const strands = [bulbsOf(-40, 4, 520, 14, 26, 16), bulbsOf(520, 14, 1000, 2, 22, 16), bulbsOf(-40, 52, 1000, 44, 30, 18)];
  const BULB = ['#ffd27a', '#ff5fb2', '#62e6ff', '#ffb347', '#c6ff6b'];
  const drawLights = (ctx: Ctx, e: Env) => {
    strands.forEach((pts, si) => {
      ctx.fillStyle = '#231c36';
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
        for (let x = ax; x <= bx; x++) ctx.fillRect(x, Math.round(ay + ((by - ay) * (x - ax)) / (bx - ax || 1)), 1, 1);
      }
      pts.forEach(([x, y], i) => {
        const c = BULB[(i + si * 2) % BULB.length], off = hash(i, si, Math.floor(e.S * 3)) < 0.1;
        if (!off) drawGlow(ctx, x, y + 3, 5, c, 0.5);
        ctx.fillStyle = '#231c36'; ctx.fillRect(x, y + 1, 1, 1);
        ctx.fillStyle = off ? '#3a2c4c' : c; ctx.fillRect(x - 1, y + 2, 3, 3);
        if (!off) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y + 2, 1, 1); }
      });
    });
  };

  // Drawn once: the LED wall's light on the deck at four strengths, and the ring itself.
  const reflections = [0, 1, 2, 3].map((lvl) => {
    const [c, x] = makeCanvas(310, 46);
    x.fillStyle = '#ff5fb2';
    for (let y = 0; y < 46; y++) for (let i = 0; i < 310; i++) {
      const d = ((i - 155) / 155) ** 2 + ((y - 14) / 22) ** 2;
      if (d < 1 && dither(i + 90, y + 200, (1 - d) * (0.16 + (lvl / 3) * 0.08))) x.fillRect(i, y, 1, 1);
    }
    return c;
  });
  const ringSprite = (() => {
    const [c, x] = makeCanvas(37, 37);
    for (let a = 0; a < 720; a++) {
      const t = (a * Math.PI) / 360;
      for (const [r, col] of [[18, '#cfc8e8'], [17, '#fff8f0'], [16, '#ffffff'], [15, '#fff8f0'], [14, '#cfc8e8']] as const) { x.fillStyle = col; x.fillRect(Math.round(18 + Math.cos(t) * r), Math.round(18 + Math.sin(t) * r), 1, 1); }
    }
    return c;
  })();
  const cable = bulbsOf(280, 278, 640, 262, 5, 6);
  const drawFloor = (ctx: Ctx, e: Env) => {
    // The LED wall's light on the varnish.
    if (deck.led.on) ctx.drawImage(reflections[Math.min(3, Math.floor(((Math.sin(e.S * 5.1) + 1) / 2) * 4))], 90, 200);
    // The ring light (behind Royale) on its tripod.
    const [rx, ry] = SPOT.ring, cy = ry - 130;
    ctx.fillStyle = '#2a2638';
    for (const [fx2, fy] of [[rx - 16, ry], [rx + 16, ry], [rx + 1, ry + 4]]) for (let i = 0; i <= 40; i++) ctx.fillRect(Math.round(rx + ((fx2 - rx) * i) / 40), Math.round(ry - 40 + ((fy - (ry - 40)) * i) / 40), 1, 1);
    ctx.fillRect(rx, cy + 18, 2, ry - 40 - (cy + 18)); ctx.fillStyle = '#5a5478'; ctx.fillRect(rx, cy + 18, 1, ry - 40 - (cy + 18));
    drawGlow(ctx, rx, cy, 28, '#fff4e0', 0.28);
    ctx.drawImage(ringSprite, rx - 18, cy - 18);
    ctx.fillStyle = '#2a2638'; ctx.fillRect(rx - 2, cy - 4, 5, 9); ctx.fillStyle = '#62e6ff'; ctx.fillRect(rx - 1, cy - 3, 3, 6);
    // The livestream cable, snaking from the tripod across the deck.
    // Snagged: the stretch near the waiter's back foot is pulled up to it.
    const [fx0, fy0] = [waiter.x + 7, waiter.y - 9];
    for (let i = 0; i + 1 < cable.length; i++) {
      const [ax, ay] = cable[i], [bx, by] = cable[i + 1];
      for (let x = ax; x <= bx; x++) {
        let y = ay + ((by - ay) * (x - ax)) / (bx - ax || 1) + Math.sin(x * 0.11) * 1.5;
        if (deck.snag) { const k = Math.max(0, 1 - Math.abs(x - fx0) / 34); y += (fy0 - y) * k * k * (3 - 2 * k); }
        y = Math.round(y);
        ctx.fillStyle = '#0b0a12'; ctx.fillRect(x, y, 1, 2); ctx.fillStyle = '#3d3d58'; ctx.fillRect(x, y, 1, 1);
      }
    }
    // People in depth order, with the champagne on the deck between them.
    const people = [royale, waiter, ...crowd].filter((a) => a.visible).sort((a, b) => a.y - b.y);
    let from = -Infinity;
    for (const a of people) {
      fx.drawDeck(ctx, from, a.y);
      gliding(ctx, a, () => {
        a.draw(ctx);
        if (a === waiter && deck.holding) { const [hx, hy] = waiter.anchor('handR'); Champagne.drawTower(ctx, hx - (a.x - Math.round(a.x)) + Math.round(Math.sin(e.S * 7) * deck.wobble), hy - 2); }
      });
      from = a.y;
    }
    fx.drawDeck(ctx, from, Infinity);
    fx.drawAir(ctx);
  };

  deck.set = {
    id: 'deck', w: 960, h: 310, bg: '#0e0d2a', ref: { x: 480, y: 155 }, walls: true,
    layers: [
      { id: 'sky', p: 0.05, src: art('sky'), spare: harbour.make!.key },
      { id: 'city', p: 0.2, src: art('city'), spare: harbour.make!.key },
      harbour, // the game's own waterfront, seen from the ship (ADR-104)
      { id: 'structure', p: 0.6, src: art('structure'), draw: drawLed },
      { id: 'lights', p: 0.75, draw: drawLights },
      { id: 'floor', p: 1, src: art('floor'), draw: drawFloor },
      { id: 'front', p: 1.3, src: art('front') },
    ],
  };
  return deck;
}
