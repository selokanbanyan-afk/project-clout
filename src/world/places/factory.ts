// ─────────────────────────────────────────────────────────────
// THE FACTORY (v0.9): the Factory shift's place, drawn for the scene
// engine without changing the engine. A place is plain data: the
// shape the engine's own places have (see `const LOCATIONS` in
// public/scene/ct-scene.js), painted with the engine's own tools
// (RE: box, plane, cyl, light, anim; KIT: windows, bricks, crate,
// pendant…) and our copy of its detail painters (sheet.ts: signs,
// vents, daylight, painted pixel by pixel), so it has the same palette,
// light and pixel size as the lead's places.
// `places/index.ts` adds it to the engine's list when the engine loads.
//
// The room (engine units: x along the back wall, y down, 150 = the
// floor; d = distance in front of the back wall, the camera at 310):
//   back wall  high windows (the sky follows the time of day), steel
//              cladding, a hazard-striped dado, the Safety board
//   left       pallet racking with crates; the QC table and the
//              defect bin in front of it; the loading bay's shutter
//   middle     the line: a machine, the conveyor belt (boxes slide
//              along it) and the wrapper at the other end
//   right      the vending machine, the break-room door (right wall),
//              Big Tony's forklift
//   floor      concrete with a yellow line where the walkway starts
//              (d 116); the player stands at d 136–152, so the busy
//              things stay behind that line
//
// SAFE TO EDIT: colours, positions, the sign words, the crowd's lines.
// Keep the walkway (d over 112) clear, and look at all four times of day
// after a change (`node scripts/scene/gen_place_pics.cjs <url> factory`
// remakes its card picture).
// ─────────────────────────────────────────────────────────────

/* The engine's tools are untyped (they belong to the package). */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { tx } from '../../text/language';
import { sheetTools } from './sheet';

export const FACTORY_ID = 'factory';

/** The factory as the engine's places are: `{ id, name, x, box, floor, wall, side, ceil, back, move, props }`. */
export function factoryPlace(api: { RE: any; KIT: any }): any {
  const { RE, KIT } = api;
  const { T, G, hash, box, cyl, blob, line, plane, sidePlane, anim, light, shadow, D } = RE;
  const { TEAL, IRON, STEEL, CONC, GREEN, OAK, SAND, MUSTARD, BLUE, CREAM, INK, SCREEN, CORAL, LEAF, WHITE, RED, PINK, PURPLE,
    F, S, fl, mod, bricks, windows, sh, bx, word, pendant, crate } = KIT;
  const P = sheetTools(api), { up, scr } = P;
  const on = () => RE.mode > 0, nt = () => RE.mode === 2;

  /** Yellow and black hazard stripes (u, v in units; s = stripe width). */
  const haz = (u: number, v: number, s = 4) => (mod(u + v, s * 2) < s ? T(MUSTARD, 5) : T(INK, 2));
  /** Ribbed steel cladding: a light and a dark rib every 8 units. */
  const rib = (a: number, m = STEEL, l = 4) => { const r = mod(a, 8); return r < 1 ? T(m, l - 1) : r < 2 ? T(m, l + 1) : T(m, l); };
  /** The wall below the cladding: painted blocks under a hazard dado. */
  const lower = (a: number, Y: number) => Y < 120 ? null : Y < 126 ? haz(a, Y, 3) : Y > 143 ? T(INK, 2) : bricks(CONC, 4, 16, 8)(a, Y);
  /** A cardboard box (x = middle, d = back, w wide, h high, e deep), taped across the top. */
  const carton = (x: number, d: number, w: number, h: number, e: number, y = F, tape = true) => {
    bx(x, d, w, h, e, SAND, 4, y);
    if (tape) box(x - .9, y - h - .3, d, x + .9, y - h, d + e, CREAM, 6, 5, 6);
    plane(x - w / 2 + 1.5, y - h + 2, x - w / 2 + 5, y - h + 4.6, d + e + .2, () => T(CREAM, 6));
  };
  /** A small round wheel facing us. */
  const wheel = (x: number, y: number, d: number, r: number) => { blob(x, y, d, r, r, INK, 2); blob(x, y, d + .4, r * .5, r * .5, IRON, 5); blob(x, y, d + .6, r * .18, r * .18, INK, 3); };

  // ── Light, the way the lead's indoor places do it (polish-indoor.js) ──
  /** One lamp far away: every surface takes the same tone after dark, so no round patches. */
  const amb = (v: number) => light(192, 60, 900, v > 1 ? 4500 : 1700);
  /** A surface in lamplight, in whole steps (s: 0 none, 1 some, 2 full). */
  const warm = (v: number, s: number) => !s || v < 0 || v >= 1000 ? v : nt() ? (s > 1 ? 1000 + up(v, -1) : up(v, 1)) : up(v, s > 1 ? 1 : 0);
  const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => { const q = Math.hypot((x - cx) / rx, (y - cy) / ry); return q < .62 ? 2 : q < 1 ? 1 : 0; };
  /** Where the lamps light the floor, in screen pixels: under the line's two lamps, the QC lamp and the vending machine. */
  const POOLS: [number, number, number, number][] = [[150, 190, 46, 9], [312, 190, 46, 9], [370, 182, 26, 6]];
  const pools = (f: (X: number, d: number) => number) => (X: number, d: number) => {
    const v = f(X, d); if (!on()) return v;
    const [x, y] = scr(X, 150, d); let s = 0; for (const [cx, cy, rx, ry] of POOLS) s = Math.max(s, ell(x, y, cx, cy, rx, ry)); return warm(v, s);
  };
  /** Daylight from the high windows falling across the floor (screen pixels; mirrored in the morning, none after dark). */
  const SUN = [0, 1, 2, 3, 4].map((i) => [[96 + i * 58, 156], [124 + i * 58, 156], [104 + i * 66, 214], [70 + i * 66, 214]]);

  // ── The line: belt from A to Z at depth d0–d1, its top at TOP ──
  const A = 106, Z = 298, d0 = 36, d1 = 54, TOP = F - 28;

  const floor = (X: number, d: number) => {
    const z = (D - d) / D, h = hash(fl(X / 2), fl(d / 3));
    if (Math.abs(d - 116) < 1.6 + z) return T(MUSTARD, 5); // where the walkway starts
    if (d > 60 && d < 67 && X > 72 && X < 330) return haz(X, d, 5); // keep clear of the line
    if (((X - 300) / 30) ** 2 + ((d - 122) / 9) ** 2 < 1) return T(CONC, 2 + (h > .5 ? 1 : 0)); // an oil stain where Tony parks
    if (Math.abs(d - 104 - S(X * .06) * 2) < .5 && X > 160 && X < 290) return T(CONC, 3); // tyre marks
    for (const cx of [92, 300]) { const u = X - cx, v = d - 142; if (((Math.abs(v) < 2.4 && u > -12 && u < 3) || (u >= 3 && u < 13 && Math.abs(v) < (13 - u) * .75)) && h < .9) return T(MUSTARD, 4); } // worn arrows along the walkway
    if (mod(X, 64) < .7 + .5 * z || mod(d, 44) < .9 + .6 * z * z) return T(CONC, 3);
    return T(CONC, 4 + (h > .94 ? 1 : h < .05 ? -1 : 0) + (S(X * .05 + d * .03) > .8 ? 1 : 0));
  };

  // ── What is painted pixel by pixel on the back wall ──
  const wallSheet = () => {
    const o = P.art(), lit = P.lit;
    // the Safety board: green plate, bold letters
    o.r(165, 55, 120, 17, T(INK, 1)); o.b(164, 54, 120, 16, GREEN, 4); o.frame(164, 54, 120, 16, WHITE, 6, 1);
    o.t('SAFETY FIRST', 224, 59, T(CREAM, 7), { f: 'b', al: .5, sd: T(GREEN, 2) });
    for (const x of [166, 280]) o.r(x, 50, 1, 4, T(STEEL, 3));
    // the counter: a big red 0, days since the last oops
    o.r(197, 79, 56, 25, T(INK, 1)); o.b(196, 78, 56, 24, WHITE, 6); o.r(199, 81, 18, 18, T(INK, 1));
    o.t('0', 208, 83, lit(RED, 5, 6), { f: 'b', s: 2, al: .5 });
    o.t('DAYS', 220, 82, T(INK, 2)); o.t('SINCE', 220, 88, T(INK, 2)); o.t('OOPS', 220, 94, T(RED, 4));
    // papers, the clock, vents, sockets, a cable, the extinguisher and the exit sign
    P.paper(o, 150, 82, 13, 17, 1); P.paper(o, 166, 86, 11, 14, 4); P.notes(o, 258, 82, 5);
    P.clock(o, 300, 66, 8);
    P.vent(o, 112, 6, 34, 8); P.vent(o, 314, 6, 34, 8);
    P.socket(o, 248, 108); o.r(250, 114, 1, 6, T(INK, 2));
    P.extinguisher(o, 152, 121);
    for (const x of [148, 262]) P.pipe(o, x, 20, 60);
    return o;
  };

  return {
    id: FACTORY_ID, name: tx('Factory', 'Pabrik'), x: 196,
    box: [20, 364, 6],
    floor: P.sunFloor(pools(floor), SUN, 1),
    ceil: (X: number) => (mod(X, 48) < 3 ? T(INK, 2) : T(STEEL, 2)),
    wall: windows([[44, 20, 340, 54, 12, 2]], STEEL, (X: number, Y: number) => Y < 16 ? T(INK, 3) : Y < 20 ? T(STEEL, 2) : lower(X, Y) ?? rib(X, STEEL, 5)),
    side: (d: number, Y: number, s: number) => {
      if (Y < 16) return T(INK, 3);
      // the break room's door on the right wall: steel frame, teal door, a lit little window, a push plate
      if (s > 0 && d > 26 && d < 66 && Y > 72) {
        if (d < 29 || d > 63 || Y < 75) return T(STEEL, 5);
        if (d > 39 && d < 51 && Y > 82 && Y < 100) return on() ? G(CREAM, 6) : T(SCREEN, 4);
        if (d > 53 && d < 59 && Y > 108 && Y < 114) return T(STEEL, 6);
        return T(TEAL, Y > 143 ? 2 : mod(d, 16) < 1 ? 3 : 4);
      }
      // the loading bay's roller shutter on the left wall
      if (s < 0 && d > 40 && d < 120 && Y > 56) {
        if (d < 44 || d > 116 || Y < 60) return haz(d, Y, 3);
        return mod(Y, 4) < 1 ? T(STEEL, 2) : T(STEEL, Y > 140 ? 3 : 4);
      }
      return lower(d, Y) ?? rib(d, STEEL, 4);
    },
    back: (B: any) => {
      B.sky(70);
      B.sun(300, 30, 8); B.moon(110, 30, 6);
      // the industrial estate across the road, seen through the high windows
      for (let i = 0; i < 18; i++) B.bldg(30 + i * 18, 44 - hash(i, 4) * 10, 18, 80, '#a8b0bc', '#8e96a8', 5, 5, 2, 2, i + 9, .4);
      for (const [x, t] of [[96, 22], [258, 26]]) { B.r(x, t, 6, 60, B.c('#8a8498')); B.r(x, t, 6, 2, B.c('#c8483c')); B.r(x, t + 6, 6, 2, B.c('#f4e6cc')); }
    },
    move: (B: any, f: number) => { B.clouds(f, 26, 160, .8); B.smoke(f, 99, 20, .8); B.smoke(f + 200, 261, 24, .7); },
    props: [
      () => { // pipes under the roof, and the light after dark
        cyl(false, 11, 3, 2.4, 20, 364, CORAL, 4); cyl(false, 16.5, 3, 1.6, 20, 364, STEEL, 5);
        for (let x = 40; x < 364; x += 56) box(x, 8, 1, x + 2, 19, 5, INK, 3, 2, 4);
        amb(1);
      },
      () => P.hang(wallSheet(), .5),
      () => { // pallet racking: blue uprights, orange beams, crates and cartons
        const a = 22, b = 74;
        for (const x of [a, b - 3]) for (const d of [2, 22]) box(x, F - 116, d, x + 3, F, d + 3, BLUE, 4, 3, 5);
        for (const y of [F - 40, F - 80, F - 116]) { box(a, y, 2, b, y + 4, 4, CORAL, 4, 3, 5); box(a, y, 22, b, y + 4, 25, CORAL, 4, 3, 5); }
        for (const [y, k] of [[F, 0], [F - 40, 1], [F - 80, 2]] as const) {
          box(a + 2, y - 3, 4, b - 2, y, 22, OAK, 4, 3, 5);
          if (k === 0) { crate(36, 5, 22, 24, 16, OAK, y - 3); carton(60, 6, 18, 20, 14, y - 3); }
          if (k === 1) { carton(34, 6, 18, 16, 14, y - 3); carton(54, 6, 16, 22, 14, y - 3); carton(54, 9, 12, 8, 8, y - 25, false); }
          if (k === 2) { crate(36, 5, 20, 22, 16, GREEN, y - 3); carton(60, 6, 16, 18, 14, y - 3); }
        }
      },
      () => { // machine A, where the boxes come from
        const x0 = 74, x1 = A, e0 = 26, e1 = 62; sh((x0 + x1) / 2, e0, x1 - x0 + 6, e1 - e0 + 4);
        box(x0, F - 72, e0, x1, F, e1, STEEL, 4, 3, 5);
        box(x0 + 4, F - 82, e0 + 6, x1 - 6, F - 72, e1 - 8, STEEL, 3, 2, 5); // the hopper
        plane(x0 + 2, F - 70, x1 - 2, F - 4, e1 + .2, (u: number, v: number) => v > 54 ? haz(u, v, 2.5) : u > 4 && u < 18 && v > 6 && v < 20 ? T(INK, 1) : T(STEEL, mod(v, 22) < .8 ? 2 : 4));
        for (const [i, m] of [LEAF, MUSTARD, RED].entries()) blob(x0 + 22, F - 58 + i * 5, e1 + .5, 1.6, 1.6, m, 5);
        sidePlane(x1 + .1, TOP - 12, TOP, d0, d1, () => T(INK, 0)); // the mouth the belt comes out of
        anim(8, 2, (p: number) => plane(x0 + 6, F - 66, x0 + 16, F - 58, e1 + .4, (u: number, v: number) => G(SCREEN, mod(v + p * 8, 4) < 1 ? 6 : u < p * 10 ? 4 : 2)));
        anim(2, 6, (_p: number, i: number) => blob(x0 + 16, F - 86, e0 + 18, 2.4, 2.4, i ? CORAL : MUSTARD, i ? 3 : 6));
      },
      () => { // the conveyor belt: frame, legs, braces and the moving belt
        sh((A + Z) / 2, d0, Z - A, d1 - d0 + 6);
        for (let x = A + 8; x < Z; x += 32) for (const d of [d0 + 1, d1 - 3]) box(x, TOP + 4, d, x + 2.4, F, d + 2.4, IRON, 4, 3, 5);
        for (let x = A + 8; x < Z - 20; x += 32) line(x + 2, F - 4, x + 32, TOP + 6, d1 - 1, .5, IRON, 3);
        box(A, TOP, d0, Z, TOP + 5, d1, STEEL, 4, 3, 5);
        plane(A, TOP + 1, Z, TOP + 5, d1 + .2, (u: number, v: number) => v < 1 ? T(STEEL, 6) : mod(u, 16) < 2 && Math.abs(v - 2.6) < 1 ? T(IRON, 6) : T(MUSTARD, 4));
        box(A, TOP - .8, d0 + 1, Z, TOP, d1 - 1, INK, 2, 2, 2);
        anim(16, 1, (p: number) => { for (let x = A + p * 8; x < Z; x += 8) box(x, TOP - 1, d0 + 1.4, x + 1.2, TOP - .8, d1 - 1.4, INK, 3, 3, 4); });
        // what rides on it: cartons and the products being checked (seven, one gap apart, looping)
        anim(34, 1, (p: number) => {
          const gap = 32, L = gap * 7;
          for (let i = 0; i < 7; i++) {
            const x = A - 10 + mod((i + p) * gap, L); if (x < A - 10 || x > Z + 10) continue;
            const k = i % 3, d = d0 + 4;
            if (k === 0) carton(x, d, 15, 11, 10, TOP - 1);
            else if (k === 1) { bx(x, d + 1, 11, 9, 8, TEAL, 4, TOP - 1); plane(x - 3, TOP - 8, x + 3, TOP - 4.6, d + 9.2, () => T(WHITE, 6)); }
            else for (const s of [-3.4, 3.4]) cyl(true, x + s, d + 5, 3, TOP - 10, TOP - 1, [CORAL, PINK, PURPLE][i % 3], 4);
          }
        });
        pendant(128, 66, 48, 9, GREEN); pendant(272, 66, 48, 9, GREEN);
      },
      () => { // machine B, the wrapper at the end of the line
        const x0 = Z, x1 = 328, e0 = 30, e1 = 62; sh((x0 + x1) / 2, e0, x1 - x0 + 6, e1 - e0 + 4);
        box(x0, F - 64, e0, x1, F, e1, WHITE, 5, 4, 6);
        sidePlane(x0 - .1, TOP - 12, TOP, d0, d1, () => T(INK, 0));
        plane(x0 + 2, F - 62, x1 - 2, F - 4, e1 + .2, (u: number, v: number) => v > 50 ? haz(u, v, 2.5) : mod(v, 20) < .8 || mod(u, 26) < .8 ? T(WHITE, 3) : T(WHITE, v < 30 ? 5 : 4));
        anim(12, 2, (p: number) => plane(x0 + 6, F - 56, x0 + 22, F - 46, e1 + .4, (u: number, v: number) => v > 6 && v < 8.4 ? (u < 2 + p * 13 ? G(LEAF, 6) : G(INK, 2)) : G(SCREEN, mod(u + v, 5) < 1 ? 5 : 3)));
        for (let i = 0; i < 3; i++) box(x0 + 3, F - 82 + i * 5, e0 + 14, x0 + 7, F - 77 + i * 5, e0 + 18, [LEAF, MUSTARD, RED][i], 6, 5, 6); // the stack light
        box(x0 + 4.4, F - 67, e0 + 15, x0 + 5.6, F - 64, e0 + 17, INK, 3, 2, 4);
      },
      P.put(12, (o: any, y: number) => { // the snack machine by the break room (after the engine's street vending machine)
        const x = Math.round(scr(328, F, 12)[0]), Y = y - 78, lit = P.lit, m = RED;
        o.r(x + 2, y - 1, 36, 2, T(INK, 0)); o.b(x, Y, 38, 77, m, 4); o.r(x + 32, Y + 2, 5, 73, T(m, 2));
        o.r(x + 1, Y + 1, 31, 11, lit(CREAM, 6)); o.t('SNACK', x + 17, Y + 3, lit(RED, 4, 4), { al: .5 }); o.r(x + 1, Y + 12, 31, 1, T(RED, 3));
        o.r(x + 2, Y + 14, 30, 34, G(SCREEN, 5)); o.r(x + 3, Y + 15, 28, 32, (_i: number, j: number) => G(SCREEN, j % 11 < 1 ? 7 : 6));
        const cs = [LEAF, MUSTARD, CORAL, SCREEN, RED, BLUE, PINK, PURPLE];
        for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const z = cs[(i * 3 + k * 5 + (i >> 1)) % 8], X = x + 4 + i * 4.6, q = Y + 17 + k * 11; o.r(X, q, 3, 6, G(z, 4)); o.r(X, q, 1, 6, G(z, 6)); o.r(X, q + 2, 3, 2, G(CREAM, 7)); o.r(x + 3, q + 8, 28, 1, G(STEEL, 4)); }
        o.r(x + 21, Y + 50, 10, 10, T(STEEL, 3)); o.r(x + 22, Y + 51, 5, 3, G(LEAF, 5)); o.r(x + 29, Y + 52, 1, 5, T(INK, 0));
        o.r(x + 2, Y + 50, 17, 8, T(CREAM, 6)); for (let i = 0; i < 3; i++) o.r(x + 4, Y + 52 + i * 2, 13 - i * 3, 1, T(STEEL, 4));
        o.r(x + 4, Y + 64, 25, 8, T(INK, 1)); o.r(x + 4, Y + 64, 25, 2, T(STEEL, 6)); o.r(x, Y + 74, 38, 3, T(m, 1));
        light(345, F - 40, 30, 60);
      }),
      P.put(44, (o: any) => { // the break-room sign, hanging from the roof
        const [x, y] = scr(318, 52, 44).map(Math.round);
        for (const a of [x + 4, x + 52]) o.r(a, 0, 1, y, T(INK, 2));
        o.r(x + 1, y + 1, 58, 12, T(INK, 1)); o.b(x, y, 58, 12, TEAL, 4); o.t('BREAK ROOM', x + 29, y + 4, T(CREAM, 7), { al: .5 });
      }),
      () => { // the QC station: a steel table, a lamp, the batch being checked
        const x0 = 262, x1 = 308, e0 = 82, e1 = 100, y = F - 30; sh((x0 + x1) / 2, e0, x1 - x0 + 4, e1 - e0 + 4);
        for (const x of [x0 + 1, x1 - 3]) for (const d of [e0 + 1, e1 - 3]) box(x, y, d, x + 2, F, d + 2, IRON, 4, 3, 5);
        box(x0 + 1, F - 10, e0 + 1, x1 - 1, F - 8.6, e1 - 1, IRON, 4, 3, 5);
        box(x0, y - 2, e0, x1, y, e1, STEEL, 5, 4, 6);
        line(x1 - 6, y - 2, x1 - 4, y - 22, e0 + 4, .7, INK, 3); line(x1 - 4, y - 22, x1 - 16, y - 28, e0 + 4, .7, INK, 3);
        plane(x1 - 24, y - 31, x1 - 12, y - 24, e0 + 4.4, (u: number, v: number) => { const a = Math.abs(u - 6); return v > 6 ? (a < 4 ? G(MUSTARD, 7) : -1) : a > 2 + v ? -1 : T(GREEN, 4 + (u > 7 ? 1 : 0)); });
        light(x1 - 18, y - 18, e0 + 10, 60);
        for (const [i, m] of [TEAL, TEAL, CORAL, TEAL].entries()) bx(x0 + 7 + i * 9, e0 + 6, 7, 6, 6, m, 4, y - 2);
        plane(x0 + 23, y - 7, x0 + 27, y - 4, e0 + 12.2, () => T(RED, 5)); // the odd one out
        box(x0 + 2, y - 2.6, e0 + 13, x0 + 12, y - 2, e0 + 17, CREAM, 6, 5, 6); // the clipboard
      },
      () => { // the defect bin, on wheels
        const x0 = 222, x1 = 254, e0 = 86, e1 = 104; sh((x0 + x1) / 2, e0, x1 - x0, e1 - e0 + 2);
        box(x0, F - 26, e0, x1, F - 4, e1, RED, 4, 3, 5); box(x0 - .8, F - 28, e0 - .8, x1 + .8, F - 25, e1 + .8, RED, 5, 4, 6);
        for (const x of [x0 + 4, x1 - 4]) wheel(x, F - 2.4, e1 - 1, 2.4);
        plane(x0 + 2, F - 22, x1 - 2, F - 14, e1 + .3, () => T(WHITE, 6));
        word('DEFECTS', (x0 + x1) / 2, F - 20.6, e1 + .5, 1, RED, 4);
        bx(x0 + 10, e0 + 3, 8, 6, 7, TEAL, 4, F - 26); cyl(true, x0 + 22, e0 + 8, 2.6, F - 34, F - 26, PINK, 4); bx(x0 + 14, e0 + 9, 9, 4, 6, SAND, 4, F - 28);
      },
      () => { // Big Tony's forklift, parked at the left facing the line, a pallet of cartons on its forks
        // drawn facing right: mx() mirrors x, and fb() is a box between two mirrored x
        const K = 378, mx = (x: number) => K - x, e0 = 88, e1 = 108, m = MUSTARD;
        const fb = (xa: number, ya: number, da: number, xb: number, yb: number, db: number, mm: number, l1: number, l2: number, l3: number) => box(mx(xb), ya, da, mx(xa), yb, db, mm, l1, l2, l3);
        shadow(mx(324), mx(232), e0 - 2, e1 + 2);
        fb(272, F - 24, e0 + 1, 312, F - 7, e1 - 1, m, 4, 3, 5); // the body
        fb(306, F - 32, e0, 324, F - 6, e1, m, 4, 3, 5); // the counterweight
        plane(mx(323), F - 16, mx(307), F - 7, e1 + .2, (u: number, v: number) => haz(u, v, 2.5));
        word('TONY', mx(315), F - 28, e1 + .3, 1, INK, 1);
        for (const x of [282, 314]) wheel(mx(x), F - 6.6, e1 + .6, 6.4);
        fb(290, F - 40, e0 + 4, 304, F - 24, e0 + 9, INK, 3, 2, 4); fb(288, F - 27, e0 + 4, 304, F - 24, e1 - 5, INK, 3, 2, 4); // the seat
        line(mx(282), F - 24, mx(286), F - 38, e1 - 6, .7, INK, 2); line(mx(281), F - 39, mx(291), F - 37, e1 - 6, .8, INK, 3); // the steering
        for (const x of [273, 306]) for (const d of [e0 + 1, e1 - 2]) fb(x, F - 70, d, x + 1.6, F - 24, d + 1.4, INK, 3, 2, 4); // the guard
        fb(272, F - 72, e0 + 1, 308, F - 70, e1 - .6, INK, 3, 2, 4);
        for (let x = 278; x < 306; x += 6) fb(x, F - 72.4, e0 + 1, x + 1.2, F - 72, e1 - .6, INK, 4, 3, 5);
        anim(2, 5, (_p: number, i: number) => { blob(mx(290), F - 76, e0 + 10, 2.6, 2.2, MUSTARD, i ? 3 : 7); if (!i) light(mx(290), F - 76, e0 + 14, 30); });
        for (const d of [e0 + 2, e1 - 4]) fb(265, F - 80, d, 268, F, d + 2, INK, 3, 2, 4); // the mast: two rails and a chain
        fb(265, F - 80, e0 + 2, 268, F - 78, e1 - 2, INK, 3, 2, 4); line(mx(266.5), F - 78, mx(266.5), F - 12, e1 - 1, .5, IRON, 5);
        fb(262, F - 14, e0 + 3, 266, F - 9, e1 - 3, IRON, 4, 3, 5);
        for (const d of [e0 + 4, e1 - 7]) fb(236, F - 3, d, 263, F - 1.4, d + 3, IRON, 5, 4, 6); // the forks
        fb(234, F - 7, e0 + 1, 262, F - 3, e1 - 1, OAK, 4, 3, 5);
        carton(mx(242), e0 + 3, 14, 12, 14, F - 7); carton(mx(255), e0 + 3, 12, 12, 14, F - 7); carton(mx(248), e0 + 4, 16, 10, 12, F - 19);
      },
      () => { // a short stack of pallets at the back right, a carton on top
        for (let i = 0; i < 4; i++) box(338, F - 4 - i * 4.4, 74, 362, F - i * 4.4, 98, OAK, 4 + (i & 1), 3, 5);
        sh(350, 74, 26, 24);
        carton(350, 78, 16, 12, 14, F - 17.6);
      },
      P.put(112, (o: any, y: number) => { for (const X of [158, 214]) P.cone(o, Math.round(scr(X, F, 112)[0]), y); }), // cones by the forklift
    ],
  };
}

/**
 * The factory's people (the engine's crowd): staff always there, one visitor at most.
 * Positions are [x, d] like the props. `look` is the rig's description, as the engine's own cast has.
 */
export function factoryCrowd() {
  const W = '#f7f1ea', INKY = '#2d2438', HIVIS = '#ff8a3d', LIME = '#d8f05a';
  const face = (shape: string, eyes: string, brows: string, nose: string, iris: string, o = {}) => ({ shape, eyes, brows, nose, iris, lips: 'natural', marks: 'none', beard: 'none', ...o });
  const hair = (id: string, color: string) => ({ id, color, color2: '#ff8fb8', fx: 'none' });
  const it = (id: string, color: string, color2 = '#ffffff', pattern = 'solid') => ({ id, color, color2, pattern });
  return {
    cast: {
      tony: { name: tx('Big Tony', 'Bang Tony'), role: tx('Forklift operator', 'Operator forklift'), says: [tx('Mind the forks, they have feelings. So do I.', 'Awas garpunya, dia punya perasaan. Aku juga.'), tx('Twelve years on this machine. She purrs.', 'Dua belas tahun bersama mesin ini. Suaranya seperti dengkuran kucing.')], look: { build: 'broad', skin: '#8a4b35', face: face('square', 'round', 'thick', 'wide', '#3a1f1a', { beard: 'beard' }), hair: hair('buzz', INKY), hat: it('cap', '#ffc94d', W), top: it('tee', '#4a6ea8', W), outer: it('vest', HIVIS), bottom: it('cargo', '#4b4660'), shoes: it('boots', '#5a3a2e') } },
      dolores: { name: 'Dolores', role: tx('Shift supervisor', 'Pengawas shift'), says: [tx('Clipboard says you\'re on the line. Clipboard is never wrong.', 'Kata papan klip, kamu di jalur produksi. Papan klip tidak pernah salah.'), tx('Break is at three. Three exactly.', 'Istirahat jam tiga. Tepat jam tiga.')], look: { build: 'curvy', skin: '#e9a981', face: face('oval', 'almond', 'arched', 'straight', '#4a86d8', { lipColor: '#c9505f' }), hair: hair('bob', '#b9bdd0'), top: it('shirt', W), outer: it('vest', LIME), bottom: it('straight', '#4b4660'), shoes: it('boots', INKY) } },
      ade: { name: 'Ade', role: tx('Line worker', 'Buruh pabrik'), says: [tx('Box, box, box, box. Box.', 'Kotak, kotak, kotak, kotak. Kotak.'), tx('The belt hums in B-flat. I checked.', 'Ban berjalannya berdengung di nada B-flat. Sudah aku cek.')], look: { skin: '#63372b', face: face('round', 'sleepy', 'soft', 'button', '#6b4226'), hair: hair('afro', INKY), hat: it('beanie', '#3fb5b0'), top: it('long_tee', '#6b6880'), outer: it('vest', LIME), bottom: it('cargo', '#35407f'), shoes: it('sneakers', W) } },
    },
    scene: {
      wear: 'casual',
      staff: [['dolores', 'clip', 206, 74], ['ade', 'wipe', 166, 66], ['tony', 'idle', 168, 112]],
      spots: [['back', 286, 66]],
      roam: [], pass: [], n: [1, 1, 0], kids: 0,
      says: [tx('The coffee here is technically a liquid.', 'Kopi di sini yang penting cair.'), tx('I can hear the belt in my sleep.', 'Suara ban berjalannya terbawa sampai mimpi.'), tx('Is it Friday? It feels like a Friday.', 'Ini hari Jumat, kan? Rasanya seperti hari Jumat.')],
    },
  };
}
