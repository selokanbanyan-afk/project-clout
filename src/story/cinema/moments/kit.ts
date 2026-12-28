// ─────────────────────────────────────────────────────────────
// THE MOMENTS' KIT: what the tier and milestone cutscenes share.
//   cast      who is in them: the player (their own character model), named people, stock people (data/eventScenes.ts)
//   moment()  a shot list + who + what happens when → a Timeline
//   lettering pixel text, speech bubbles, big words that slam in
//   effects   speed lines, sunbursts, confetti, flashes
// Everything is drawn in whole pixels and worked out from the time, so
// a moment always looks the same. Times are real milliseconds unless
// a name says S (story seconds, slowed by slow motion).
// ─────────────────────────────────────────────────────────────

import { toNeon, type RigCharacter } from '../../../character/characterAssets';
import { Actor, gliding, type Held, type Light } from '../actor';
export { gliding };
import type { Sfx } from '../sound';
import { backdrop, type Slab } from './backdrops';
import { dither, hash, type Ctx, type Env, type LayerDef, type SetDef, type Shot, type Timeline } from '../engine';

export type RGB = [number, number, number];
/** Who a cutscene can call on. Filled in from the game by story/moments.ts (the drawing code never reads the save). */
export type Cast = {
  /** The player's own character, outfit and all. */
  you: RigCharacter;
  /** Anyone else: a person's id, a stock role, 'royale', or 'rival'. */
  who: (id: string) => RigCharacter;
  /** The words drawn inside the picture (data/story/moments.ts), names filled in. */
  say: Record<string, string>;
  /** The player's handle without the @ and the punctuation. */
  name: string;
};
/** A finished cutscene: its timeline, and when each line of the story comes in. */
export type Moment = { tl: Timeline; beats: number[] };

export const art = (set: string, layer: string) => new URL(`../art/out/scenes/${set}/${layer}.png`, import.meta.url).href;

// ── Light ──
export const WARM: RGB = [255, 207, 122], CYAN: RGB = [127, 216, 240], PINK: RGB = [255, 95, 178], WHITE: RGB = [255, 248, 236], ORANGE: RGB = [255, 150, 90], BLUE: RGB = [120, 140, 230], GOLD: RGB = [255, 224, 140];
/** How people look in each light. */
export const LIGHT: Record<string, Light> = {
  day: { tint: [1, 0.99, 0.97], rims: [{ side: 1, color: WHITE, k: 0.35, width: 1 }] },
  dusk: { tint: [0.86, 0.68, 0.76], rims: [{ side: 1, color: ORANGE, k: 0.6 }] },
  night: { tint: [0.6, 0.55, 0.78], rims: [{ side: 1, color: WARM, k: 0.55 }, { side: -1, color: BLUE, k: 0.3, width: 1 }] },
  indoor: { tint: [0.97, 0.93, 0.9], rims: [{ side: -1, color: WARM, k: 0.35, width: 1 }] },
  fire: { tint: [0.9, 0.7, 0.66], rims: [{ side: 1, color: ORANGE, k: 0.65 }] },
  stage: { tint: [0.95, 0.88, 0.92], rims: [{ side: 1, color: WHITE, k: 0.6 }, { side: -1, color: PINK, k: 0.4, width: 1 }] },
};
/** The player: our own character model in the scene's light, with a brighter edge than anyone else, so you always find them. */
export const youLight = (base: Light, right: RGB, left: RGB, k = 0.6): Light => ({ tint: base.tint, rims: [{ side: 1, color: right, k: k * 0.75 }, { side: -1, color: left, k: k * 0.5, width: 1 }] });
/** Someone's skin and hair colours, for a hand drawn big or a face drawn small. */
export const skinOf = (c: RigCharacter): string => (toNeon(c).character as unknown as { skin: string }).skin;
export const hairOf = (c: RigCharacter): string => (toNeon(c).character as unknown as { hair: { color: string } }).hair.color;

export function actor(c: RigCharacter, x: number, y: number, light: Light, fps = 20): Actor {
  const a = new Actor(c, x, y, light);
  a.fps = fps;
  return a;
}

/** Furniture among people: `y` is where it meets the floor, so who is in front of it is never a guess. */
export type Thing = { y: number; draw: (ctx: Ctx, e: Env) => void };
/** Draws people and furniture back to front, by where they stand; only people the camera can see. */
export function drawPeople(ctx: Ctx, e: Env, people: (Actor | Thing)[]): void {
  for (const a of [...people].sort((p, q) => p.y - q.y)) {
    if (!(a instanceof Actor)) { a.draw(ctx, e); continue; }
    if (!a.visible || a.x < e.ox - 64 || a.x > e.ox + e.vw + 64) continue;
    gliding(ctx, a, () => { shadow(ctx, a.x, a.y); a.draw(ctx); });
  }
}
/** Something in the view's pixels that belongs to a place in the set (a bubble, sweat): it glides with the camera. */
export function near(ctx: Ctx, e: Env, draw: () => void): void { ctx.save(); ctx.translate(-e.fx, -e.fy); draw(); ctx.restore(); }
/** A soft dithered shadow at someone's feet. */
export function shadow(ctx: Ctx, x: number, y: number, r = 24): void {
  ctx.fillStyle = '#1a1030'; x = Math.round(x); y = Math.round(y);
  for (let j = -3; j <= 2; j++) { const w = Math.round(r * Math.sqrt(1 - (j / 4) ** 2)); for (let i = -w; i <= w; i++) if (dither(x + i, y + j, 0.5)) ctx.fillRect(x + i, y + j, 1, 1); }
}
export const peopleLayer = (people: Actor[], id = 'people', p = 1): LayerDef => ({ id, p, draw: (ctx, e) => drawPeople(ctx, e, people) });

export function setOf(id: string, w: number, h: number, bg: string, layers: LayerDef[]): SetDef {
  return { id, w, h, bg, ref: { x: w / 2, y: 155 }, layers, walls: true };
}
/** The shopping street: the town's own shops, side by side. */
const STREET: Slab[] = [{ at: 0, place: 'cafe-terrace' }, { at: 414, place: 'stores' }, { at: 828, place: 'city-street' }];
export type Hour = 'day' | 'dusk' | 'night';
/** The shopping street, with people on the pavement. `ground` is drawn under them. */
export function street(hour: Hour, people: Actor[], ground?: LayerDef['draw'], air?: LayerDef['draw']): SetDef {
  const s = `street_${hour}`, place = backdrop('street', 1240, 310, hour === 'day' ? 1 : hour === 'dusk' ? 2 : 3, STREET, { ground: 38 }), spare = place.make!.key;
  return setOf(s, 1240, 310, '#15122a', [
    { id: 'sky', p: 0.05, src: art(s, 'sky'), spare }, { id: 'far', p: 0.5, src: art(s, 'far'), spare }, place,
    { id: 'shops', p: 1, src: art(s, 'shops'), spare }, { id: 'floor', p: 1, src: art(s, 'floor'), draw: ground, spare },
    { id: 'lamps', p: 1, src: art(s, 'lamps'), spare }, peopleLayer(people), { id: 'air', p: 1, draw: air },
  ]);
}

// ── A cutscene from its parts ──
export type Parts = {
  set: SetDef; shots: Shot[]; beats: number[]; people: Actor[];
  /** The moment's sounds (story/cinema/sound.ts). */
  sfx?: Sfx[];
  /** Puts everyone in place (also when it is played again). */
  start: () => void;
  at?: [number, () => void][];
  slow?: Timeline['slow']; step?: Timeline['step']; hud?: Timeline['hud'];
  /** When the title card comes in. */
  end: number;
  still: number;
};
export function moment(p: Parts): Moment {
  const home = p.people.map((a) => [a.x, a.y] as const); // where everyone starts, so a second play starts there too
  return {
    beats: p.beats,
    tl: {
      set: p.set, shots: p.shots, slow: p.slow, still: p.still, end: p.end, hud: p.hud, sfx: p.sfx,
      events: (p.at ?? []).map(([at, run]) => ({ at, run })).sort((a, b) => a.at - b.at),
      step: (dt, S, T) => { for (const a of p.people) a.step(S); p.step?.(dt, S, T); },
      reset: () => { p.people.forEach((a, i) => { a.clear(); a.place(...home[i]); a.visible = true; a.back = false; a.flip = false; a.wet = 0; }); p.start(); },
    },
  };
}

// ── Lettering ──
const F: Record<string, string> = {
  A: '.#./#.#/###/#.#/#.#', B: '##./#.#/##./#.#/##.', C: '.##/#../#../#../.##', D: '##./#.#/#.#/#.#/##.', E: '###/#../##./#../###', F: '###/#../##./#../#..',
  G: '.##/#../#.#/#.#/.##', H: '#.#/#.#/###/#.#/#.#', I: '#/#/#/#/#', J: '..#/..#/..#/#.#/.#.', K: '#.#/#.#/##./#.#/#.#', L: '#../#../#../#../###',
  M: '#...#/##.##/#.#.#/#...#/#...#', N: '#..#/##.#/#.##/#..#/#..#', O: '.#./#.#/#.#/#.#/.#.', P: '##./#.#/##./#../#..', Q: '.#./#.#/#.#/##./.##', R: '##./#.#/##./#.#/#.#',
  S: '.##/#../.#./..#/##.', T: '###/.#./.#./.#./.#.', U: '#.#/#.#/#.#/#.#/###', V: '#.#/#.#/#.#/#.#/.#.', W: '#...#/#...#/#.#.#/##.##/#...#', X: '#.#/#.#/.#./#.#/#.#', Y: '#.#/#.#/.#./.#./.#.', Z: '###/..#/.#./#../###',
  0: '###/#.#/#.#/#.#/###', 1: '##/.#/.#/.#/.#', 2: '##./..#/.#./#../###', 3: '##./..#/.#./..#/##.', 4: '#.#/#.#/###/..#/..#', 5: '###/#../##./..#/##.', 6: '.##/#../###/#.#/###', 7: '###/..#/.#./.#./.#.', 8: '###/#.#/###/#.#/###', 9: '###/#.#/###/..#/##.',
  '.': '././././#', ',': '../../../.#/#.', '!': '#/#/#/./#', '?': '##./..#/.#./.../.#.', "'": '#/#/././.', ':': './#/./#/.', '-': '.../.../###/.../...', '+': '.../.#./###/.#./...', '$': '..#../.####/#.#../.###./..#.#/####./..#..', '%': '#.#/..#/.#./#../#.#', '/': '..#/..#/.#./#../#..', '"': '#.#/#.#/.../.../...', '@': '.##./#..#/#.##/#.../.##.', '&': '.#../#.#./.#../#.#./.#.#', '#': '.#.#./#####/.#.#./#####/.#.#.', '…': '...../...../...../...../#.#.#', '_': '.../.../.../.../###', '♪': '..##/..#./..#./###./##..', '♥': '.#.#./#####/#####/.###./..#..', '(': '.#/#./#./#./.#', ')': '#./.#/.#/.#/#.',
};
const GLYPH = new Map(Object.entries(F).map(([k, v]) => [k, v.split('/')]));
const glyph = (ch: string) => GLYPH.get(ch.toUpperCase());
export function textWidth(s: string, scale = 1): number {
  let w = 0;
  for (const ch of s) w += ((ch === ' ' ? 2 : glyph(ch)?.[0].length ?? 3) + 1) * scale;
  return Math.max(0, w - scale);
}
/** Pixel text. `edge` draws an outline round it. */
export function text(ctx: Ctx, s: string, x: number, y: number, color: string, o: { scale?: number; align?: 'l' | 'c' | 'r'; edge?: string } = {}): void {
  const k = o.scale ?? 1, w = textWidth(s, k);
  x = Math.round(o.align === 'c' ? x - w / 2 : o.align === 'r' ? x - w : x); y = Math.round(y);
  const pass = (dx: number, dy: number, c: string) => {
    ctx.fillStyle = c;
    let at = x + dx;
    for (const ch of s) {
      const g = glyph(ch);
      if (g) g.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') ctx.fillRect(at + i * k, y + dy + (j - (g.length > 5 ? 1 : 0)) * k, k, k); });
      at += ((ch === ' ' ? 2 : g?.[0].length ?? 3) + 1) * k;
    }
  };
  if (o.edge) { const e = Math.max(1, Math.floor(k / 2)); for (const [dx, dy] of [[-e, 0], [e, 0], [0, -e], [0, e], [-e, -e], [e, -e], [-e, e], [e, e], [0, e * 2], [e, e * 2]]) pass(dx, dy, o.edge); }
  pass(0, 0, color);
}
/** The largest scale at which the text still fits. */
export const fitScale = (s: string, max: number, room: number) => { let k = max; while (k > 1 && textWidth(s, k) > room) k--; return k; };
/** A word that slams in from huge, shakes, and stays. y is a share of the view's height. */
export function slam(ctx: Ctx, e: Env, s: string, since: number, o: { y?: number; scale?: number; color?: string; edge?: string } = {}): void {
  const age = e.T - since;
  if (age < 0) return;
  const k0 = fitScale(s, o.scale ?? 6, e.vw - 16);
  const k = age < 50 ? k0 + 4 : age < 100 ? k0 + 2 : k0;
  const j = age < 420 ? Math.round(Math.sin(age * 0.09) * 3 * (1 - age / 420)) : 0;
  text(ctx, s, e.vw / 2 + j, e.vh * (o.y ?? 0.2) - (k * 5) / 2, o.color ?? '#fff6da', { scale: k, align: 'c', edge: o.edge ?? '#2c1038' });
}
function wrap(s: string, room: number): string[] {
  const out: string[] = [];
  for (const word of s.split(' ')) {
    const last = out[out.length - 1];
    if (last !== undefined && textWidth(`${last} ${word}`) <= room) out[out.length - 1] = `${last} ${word}`; else out.push(word);
  }
  return out;
}
export type Line = { at: number; until: number; by: Actor | (() => [number, number]); /** A number, never a sentence: the cutscenes have no dialogue. */ text?: string; /** A picture instead of words. */ icon?: keyof typeof ICONS; /** Somebody's face instead of words. */ face?: Actor; kind?: 'say' | 'shout' | 'think' };
/** On a phone the frame is narrow: look at one thing after another, with a quick pan between. Each stop: from when, and where (or whom). */
export function follow(...stops: [at: number, x: number | Actor | [Actor, Actor]][]): (T: number) => number {
  const xOf = (s: number | Actor | [Actor, Actor]) => (typeof s === 'number' ? s : Array.isArray(s) ? (s[0].x + s[1].x) / 2 : s.x); // two people: the middle between them
  return (T) => {
    let i = 0;
    while (i + 1 < stops.length && stops[i + 1][0] <= T) i++;
    const x = xOf(stops[i][1]);
    if (!i) return x;
    const k = ramp(T, stops[i][0], 450), from = xOf(stops[i - 1][1]);
    return Math.round(from + (x - from) * k * k * (3 - 2 * k));
  };
}
/** Small pictures for bubbles and signs: people think in pictures before they think in words. */
export const ICONS: Record<'heart' | 'ask' | 'camera' | 'pen', { art: string[]; cols: Record<string, string> }> = {
  heart: { art: ['.rr...rr.', 'rprr.rrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'], cols: { r: '#e0406a', p: '#ffb0c8' } },
  ask: { art: ['.kkk.', 'k...k', '....k', '..kk.', '..k..', '.....', '..k..'], cols: { k: '#22163a' } },
  pen: { art: ['.......kk', '......kyk', '.....kyk.', '....kyk..', '...kyk...', '..kyk....', '.kwk.....', '.kk......', 'k........'], cols: { k: '#22163a', y: '#ffb347', w: '#fff2dc' } },
  camera: { art: ['...kkk...', 'kkkkkkkkk', 'kkkwwwkkk', 'kkwbbbwkk', 'kkwbbbwkk', 'kkkwwwkkk', 'kkkkkkkkk'], cols: { k: '#3a3454', w: '#d8d4e8', b: '#5aa9e6' } },
};
/** Speech bubbles over people's heads, kept inside the picture on every screen size. */
export function bubbles(ctx: Ctx, e: Env, lines: Line[]): void {
  near(ctx, e, () => bubblesIn(ctx, e, lines));
}
function bubblesIn(ctx: Ctx, e: Env, lines: Line[]): void {
  for (const l of lines) {
    if (e.T < l.at || e.T >= l.until) continue;
    const [hx, hy] = typeof l.by === 'function' ? l.by() : (() => { const [x, y] = (l.by as Actor).anchor('head'); return [x, y - 12] as [number, number]; })();
    const shout = l.kind === 'shout', think = l.kind === 'think', k = shout && e.vw > 200 ? 2 : 1;
    const room = Math.min(e.vw - 26, shout ? 190 : 124);
    const pic = l.icon ? ICONS[l.icon] : null, rows = pic ? [] : wrap(l.text ?? '', room / k), small = !!l.face && e.vw < 120, fs = small ? 28 : 40, tw = l.face ? fs : pic ? pic.art[0].length * 2 : Math.max(...rows.map((r) => textWidth(r, k))), lh = 7 * k;
    const w = tw + 12, h = l.face ? fs + 8 : pic ? pic.art.length * 2 + 10 : rows.length * lh + 9;
    const vx = Math.round(hx - e.ox), vy = Math.round(hy - e.oy);
    if (vx < -4 || vx > e.vw + 4) continue; // the speaker is out of the picture: no bubble over somebody else's face
    const pop = e.T - l.at < 70 ? 3 : 0;
    const top = Math.round(e.vh * 0.085);
    const x = Math.round(Math.min(e.vw - w - 5, Math.max(5, vx - w / 2))), y = Math.max(top, vy - h - 8) + pop;
    const paper = shout ? '#ffe04a' : '#fffaf0', ink = '#22163a';
    ctx.fillStyle = ink;
    ctx.fillRect(x + 1, y - 1, w - 2, h + 2); ctx.fillRect(x - 1, y + 1, w + 2, h - 2); ctx.fillRect(x, y, w, h);
    ctx.fillStyle = paper; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
    const tx = Math.min(x + w - 10, Math.max(x + 6, vx - 2));
    if (think) { for (const [i, r] of [[0, 3], [1, 2]] as const) { ctx.fillStyle = ink; ctx.fillRect(tx - 1, y + h + 2 + i * 5, r + 2, r + 2); ctx.fillStyle = paper; ctx.fillRect(tx, y + h + 3 + i * 5, r, r); } }
    else for (let i = 0; i < 6; i++) { ctx.fillStyle = ink; ctx.fillRect(tx - 1, y + h + i, 8 - i, 1); ctx.fillStyle = paper; if (i < 5) ctx.fillRect(tx, y + h + i, 5 - i, 1); }
    if (l.face) { ctx.fillStyle = '#ffd27a'; ctx.fillRect(x + 6, y + 4, fs, fs); if (small) ctx.drawImage(l.face.picture(), 50, 32, 28, 28, x + 6, y + 4, 28, 28); else portrait(ctx, l.face, x + 6, y + 4); if (pic) sprite(ctx, pic.art, x + fs - 6, y + fs - 8, pic.cols, 2); }
    else if (pic) sprite(ctx, pic.art, x + 6, y + 5, pic.cols, 2);
    rows.forEach((r, i) => text(ctx, r, x + w / 2, y + 5 + i * lh, ink, { align: 'c', scale: k }));
  }
}
/** "!" and other marks popping over a head. */
export function mark(ctx: Ctx, e: Env, a: Actor, s: string, since: number, until = since + 900, color = '#ffe04a'): void {
  const age = e.T - since;
  if (age < 0 || e.T > until) return;
  const [x, y] = a.anchor('head');
  near(ctx, e, () => text(ctx, s, x - e.ox, y - 26 - e.oy - (age < 80 ? 0 : 5), color, { scale: 3, align: 'c', edge: '#22163a' }));
}

export const iconSize = (id: keyof typeof ICONS, k = 1): [number, number] => [ICONS[id].art[0].length * k, ICONS[id].art.length * k];
/** An icon centred on (x, y). */
export function icon(ctx: Ctx, id: keyof typeof ICONS, x: number, y: number, k = 1): void { const [w, h] = iconSize(id, k); sprite(ctx, ICONS[id].art, x - w / 2, y - h / 2, ICONS[id].cols, k); }
/** A colour made darker (k under 1) or lighter (over 1), for the shaded side of a hand. */
export const tone = (hex: string, k: number): string => `rgb(${[1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).join(',')})`;
/** Somebody's head and shoulders (40 × 40 of their picture), for photos, badges and screens. */
export function portrait(ctx: Ctx, a: Actor, x: number, y: number, k = 1): void {
  ctx.imageSmoothingEnabled = false; ctx.drawImage(a.picture(), 44, 27, 40, 40, Math.round(x), Math.round(y), 40 * k, 40 * k);
}
/** A face too small for a portrait: hair, skin, two eyes. */
export function miniFace(ctx: Ctx, c: RigCharacter, x: number, y: number): void {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = hairOf(c); ctx.fillRect(x, y, 9, 8); ctx.fillRect(x + 1, y - 1, 7, 1); ctx.fillStyle = skinOf(c); ctx.fillRect(x + 2, y + 3, 5, 6); ctx.fillStyle = '#1a1030'; ctx.fillRect(x + 3, y + 5, 1, 1); ctx.fillRect(x + 5, y + 5, 1, 1);
}
/** Tears down both cheeks, or sweat flying off (drawn over the picture, so it stays on the face). */
export function drops(ctx: Ctx, e: Env, a: Actor, kind: 'tears' | 'sweat'): void {
  const [x0, hy] = a.anchor('head'), y0 = hy + 12;
  for (let i = 0; i < (kind === 'tears' ? 4 : 7); i++) {
    const t = (e.S * (kind === 'tears' ? 1.1 : 0.9) + i * 0.27) % 1, d = i % 2 ? 1 : -1;
    const x = kind === 'tears' ? x0 + d * (4 + t * 3) : x0 + d * (10 + t * (8 + hash(i, 1) * 10)), y = kind === 'tears' ? y0 + 2 + t * 22 : y0 - 14 + hash(i, 2) * 10 + t * t * 26 - t * 8;
    near(ctx, e, () => { ctx.fillStyle = '#7fd8ff'; ctx.fillRect(Math.round(x - e.ox), Math.round(y - e.oy), 2, 3); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - e.ox), Math.round(y - e.oy), 1, 1); });
  }
}

/** Hearts floating from one place to another in a loose stream: attention, going somewhere. In set coordinates. */
export function heartStream(ctx: Ctx, S: number, from: [number, number], to: [number, number], o: { n?: number; arc?: number; speed?: number; scale?: number; /** Story seconds after which no new heart leaves; those on their way go on. */ until?: number } = {}): void {
  const n = o.n ?? 9;
  for (let i = 0; i < n; i++) {
    const t = (S * (o.speed ?? 0.7) + i / n) % 1; if (S - t / (o.speed ?? 0.7) > (o.until ?? 1e9)) continue;
    const wob = Math.sin(t * 9 + i * 2) * 6;
    text(ctx, '♥', from[0] + (to[0] - from[0]) * t + wob, from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * (o.arc ?? 30), i % 3 ? '#ff5f8c' : '#ffb0c8', { scale: o.scale ?? (i % 2 ? 2 : 1), align: 'c' });
  }
}
// ── Things people hold (Actor.held): drawn with the hand, never beside it ──
export const heldPhone = (hand: 'l' | 'r' = 'r', glow = '#a8f0ff'): Held => ({ hand, draw: (ctx, x, y) => { box(ctx, x - 4, y - 11, 9, 15, glow, '#120a20'); } });
export const heldHeart = (k = 2): Held => ({ hand: 'r', fingers: false, draw: (ctx, x, y) => icon(ctx, 'heart', x - 7, y - 4, k) });
/** A takeaway cup. At the lips it tips towards the mouth. */
export const heldCup = (tip = false): Held => ({ hand: 'r', draw: (ctx, x, y, k) => {
  if (!tip) { box(ctx, x - 4, y - 9, 9, 14, '#fffaf0', '#22163a'); ctx.fillStyle = '#c8602c'; ctx.fillRect(x - 3, y - 4, 7, 5); ctx.fillStyle = '#22163a'; ctx.fillRect(x - 5, y - 10, 11, 2); return; }
  for (let i = 0; i < 13; i++) { const X = x + k * (1 - Math.round(i * 0.5)), Y = y + 3 - i; ctx.fillStyle = '#22163a'; ctx.fillRect(X - 5, Y, 11, 1); ctx.fillStyle = i > 10 ? '#22163a' : i > 3 && i < 8 ? '#c8602c' : '#fffaf0'; if (i) ctx.fillRect(X - 4, Y, 9, 1); }
} });
/** A photo in a white border, with a face in it. */
export function photo(ctx: Ctx, a: Actor, x: number, y: number, k = 1, bg = '#ffd27a'): void {
  box(ctx, x - 3, y - 3, 40 * k + 6, 40 * k + 6, '#fffaf0', '#22163a'); ctx.fillStyle = bg; ctx.fillRect(Math.round(x), Math.round(y), 40 * k, 40 * k); portrait(ctx, a, x, y, k);
}
const PERSON = ['..###..', '.#####.', '.#####.', '..###..', '.......', '.#####.', '#######', '#######'];
/** Why this is happening: your follower count rolls up to the number, before the story starts. */
export function counter(ctx: Ctx, e: Env, at: number): void {
  const T0 = 350, HIT = 1250, OUT = 1950;
  if (e.T < T0 || e.T > OUT + 250) return;
  const k = ramp(e.T, T0, HIT - T0), hit = e.T >= HIT, n = hit ? at : Math.min(at - 1, Math.floor(at * (0.9 + 0.1 * k)));
  const s = n.toLocaleString('en-US'), z = Math.min(e.zoom === 2 ? 1 : 2, fitScale(at.toLocaleString('en-US'), 3, e.vw - 40)), w = textWidth(at.toLocaleString('en-US'), z) + 12 * z + 14, h = 8 * z + 10;
  const x = Math.round(e.vw / 2 - w / 2), y = Math.round(e.vh * 0.085 - 60 * (1 - ramp(e.T, T0, 220)) - 60 * ramp(e.T, OUT, 250)) - (hit && e.T < HIT + 90 ? 3 : 0), ink = hit ? '#ffffff' : '#22163a';
  box(ctx, x, y, w, h, hit ? '#e0406a' : '#fffaf0', '#22163a'); sprite(ctx, PERSON, x + 7, y + 5, { '#': ink }, z); text(ctx, s, x + 7 + 10 * z, y + 5 + Math.round(1.5 * z), ink, { scale: z });
}

// ── Effects ──
/** A filled triangle in whole pixels (canvas paths would blur their edges). */
export function tri(ctx: Ctx, ax: number, ay: number, bx: number, by: number, cx: number, cy: number, maxH = 2000): void {
  const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))), y1 = Math.min(maxH, Math.floor(Math.max(ay, by, cy)));
  const cut = (y: number, px: number, py: number, qx: number, qy: number) => (py === qy || y < Math.min(py, qy) || y > Math.max(py, qy) ? null : px + ((y - py) * (qx - px)) / (qy - py));
  for (let y = y0; y <= y1; y++) {
    const xs = [cut(y, ax, ay, bx, by), cut(y, bx, by, cx, cy), cut(y, cx, cy, ax, ay)].filter((v): v is number => v !== null);
    if (xs.length < 2) continue;
    const l = Math.round(Math.min(...xs)), r = Math.round(Math.max(...xs));
    ctx.fillRect(l, y, Math.max(1, r - l), 1);
  }
}
/** Lines rushing in from the edges toward a point: something huge is happening to someone small. Each grows from a hair to a wedge. */
export function speedLines(ctx: Ctx, e: Env, color = '#ffffff', cx = 0.5, cy = 0.4, inner = 0.55, n = 44): void {
  const X = e.vw * cx, Y = e.vh * cy, R = Math.hypot(e.vw, e.vh), frame = Math.floor(e.T / 70);
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = ((i + hash(i, frame)) / n) * Math.PI * 2, w = 0.012 + hash(i, frame, 2) * 0.02, r = e.vh * (inner + hash(i, frame, 3) * 0.25), cos = Math.cos(a), sin = Math.sin(a);
    for (let d = r; d < R; d++) { const x = X + cos * d * 1.15, y = Y + sin * d; if (x < -8 || y < -8 || x > e.vw + 8 || y > e.vh + 8) break; const t = Math.max(1, Math.round((d - r) * w * 2)); ctx.fillRect(Math.round(x - t / 2), Math.round(y - t / 2), t, t); }
  }
}
/** A turning sunburst that fills the view. */
export function sunburst(ctx: Ctx, e: Env, x: number, y: number, a: string, b: string, spin = 0.25, n = 12): void {
  ctx.fillStyle = a; ctx.fillRect(0, 0, e.vw, e.vh);
  ctx.fillStyle = b;
  const R = Math.hypot(e.vw, e.vh) * 1.5;
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2 + e.S * spin, w = Math.PI / n / 2; tri(ctx, x, y, x + Math.cos(t - w) * R, y + Math.sin(t - w) * R, x + Math.cos(t + w) * R, y + Math.sin(t + w) * R, e.vh); }
}
/** A dithered beam of light from above. */
export function beam(ctx: Ctx, x: number, y0: number, y1: number, w0: number, w1: number, color: string, k = 0.3): void {
  ctx.fillStyle = color;
  for (let y = Math.round(y0); y < y1; y++) { const w = w0 + ((w1 - w0) * (y - y0)) / (y1 - y0); for (let i = -Math.round(w); i <= w; i++) if (dither(Math.round(x) + i, y, k * (1 - (Math.abs(i) / w) ** 2 * 0.7))) ctx.fillRect(Math.round(x) + i, y, 1, 1); }
}
const PARTY = ['#ff5fb2', '#62e6ff', '#ffd27a', '#c6ff6b', '#ffffff', '#ff8a5c'];
/** Confetti (or petals: pass their colours) falling over the view from `since`. */
export function confetti(ctx: Ctx, e: Env, since: number, n = 90, cols = PARTY, fall = 46, wind = 0): void {
  const age = (e.T - since) / 1000;
  if (age < 0) return;
  for (let i = 0; i < n; i++) {
    const born = hash(i, 5) * 2.4, t = age - born;
    if (t < 0) continue;
    const v = fall * (0.7 + hash(i, 1) * 0.7), y = Math.round((t * v) % (e.vh + 20)) - 10;
    const x = Math.round((((hash(i, 2) * e.vw + Math.sin(t * 2 + i) * 7 + t * wind) % e.vw) + e.vw) % e.vw), flat = Math.sin(t * 7 + i) > 0;
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x, y, flat ? 3 : 1, flat ? 1 : 3);
  }
}
/** Camera flashes going off around a line of heads. */
export function flashes(ctx: Ctx, e: Env, spots: [number, number][], since: number, rate = 0.16): void {
  if (e.T < since) return;
  const f = Math.floor(e.T / 90);
  spots.forEach(([sx, sy], i) => {
    if (hash(i, f, 7) > rate) return;
    const x = Math.round(sx), y = Math.round(sy);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 13, y, 27, 1); ctx.fillRect(x, y - 13, 1, 27); ctx.fillRect(x - 5, y - 2, 11, 5); ctx.fillRect(x - 2, y - 5, 5, 11);
  });
}
/** The view darkened by a dithered colour (0–1). */
export function shade(ctx: Ctx, e: Env, color: string, k: number): void {
  ctx.fillStyle = color;
  if (k >= 1) { ctx.fillRect(0, 0, e.vw, e.vh); return; }
  for (let y = 0; y < e.vh; y++) for (let x = 0; x < e.vw; x++) if (dither(x, y, k)) ctx.fillRect(x, y, 1, 1);
}
/** A dark row of heads along the bottom of a shot: the audience, some holding phones up. */
export function audience(ctx: Ctx, S: number, x0: number, x1: number, y: number, o: { color?: string; rim?: string; phones?: number; bob?: number; seed?: number; /** The crowd thins out over this many pixels at each end, instead of stopping dead. */ taper?: number } = {}): void {
  const seed = o.seed ?? 1;
  for (let x = x0, i = 0; x < x1; i++) {
    const r = 9 + Math.floor(hash(i, seed) * 4), up = Math.round(Math.max(0, Math.sin(S * 6 + i * 1.7)) * (o.bob ?? 1)), thin = o.taper ? Math.max(0, 1 - Math.min(x - x0, x1 - x) / o.taper) : 0, top = y - Math.floor(hash(i, seed, 2) * 9) - up + Math.round(thin * thin * 44);
    ctx.fillStyle = o.rim ?? '#c86a98';
    disc(ctx, x, top - 1, r);
    ctx.fillStyle = o.color ?? '#160f28';
    disc(ctx, x, top, r); ctx.fillRect(x - r - 9, top + r - 1, r * 2 + 19, 120);
    if (!thin && hash(i, seed, 3) < (o.phones ?? 0.4)) { // an arm needs somebody under it
      const px = x + r, py = top - 20; ctx.fillRect(px - 1, py + 8, 5, 34); ctx.fillStyle = '#0a0716'; ctx.fillRect(px - 5, py - 5, 12, 17); ctx.fillStyle = '#a8f0ff'; ctx.fillRect(px - 4, py - 4, 10, 14); }
    x += r * 2 + 3 + Math.floor(hash(i, seed, 4) * 8);
  }
}
export function disc(ctx: Ctx, cx: number, cy: number, r: number, ry = r): void {
  cx = Math.round(cx); cy = Math.round(cy);
  for (let y = -Math.round(ry); y <= ry; y++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2))); ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
}
/** A box with an outline. */
export function box(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string, edge: string): void {
  ctx.fillStyle = edge; ctx.fillRect(Math.round(x), Math.round(y), w, h);
  ctx.fillStyle = fill; ctx.fillRect(Math.round(x) + 1, Math.round(y) + 1, w - 2, h - 2);
}
/** A small sprite written as rows of letters. */
export function sprite(ctx: Ctx, rows: string[], x: number, y: number, cols: Record<string, string>, k = 1, flip = false): void {
  x = Math.round(x); y = Math.round(y);
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = cols[row[i]]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + (flip ? row.length - 1 - i : i) * k, y + j * k, k, k); } } });
}
export const PIGEON = ['..ggg...', '.gokg...', '..ggg...', '..pgggg.', '..gggGGg', '...ggGG.', '....r...', '....r...'];
export const PIGEON_COLS = { g: '#8a90a8', G: '#5c6280', k: '#1a1430', o: '#ffb347', p: '#7ac0a0', r: '#e0706a' };
/** 0 → 1 over a stretch of time, eased. */
export const ramp = (T: number, from: number, dur: number) => { const k = Math.min(1, Math.max(0, (T - from) / dur)); return k * k * (3 - 2 * k); };
