// ─────────────────────────────────────────────────────────────
// BAGS AND SCARVES FROM THE SIDE (ADR-116): in the rig's side view a
// bag hangs on one shoulder only, so it vanished when the character
// turned the other way, its handles were two gray lines over the
// sleeve, and a scarf blew backward even while standing still.
//
// Here they are drawn with the rig's own brushes: always on the side
// we see, with the handles meeting on the shoulder. The
// bundle is not edited: the rig asks its kit for each arm
// (`kit.drawArm`), which is the moment to draw what goes around it.
// The front view is unchanged.
// ─────────────────────────────────────────────────────────────

import type { CTRigApi, NeonCharacter } from './neon/ct-rig.bundle';

type Point = [number, number];
type Ramp = unknown;
type Layer = {
  lv: Uint8Array | number[];
  poly(points: Point[], curved?: boolean): void;
  limb(points: Point[], widths: number[], from?: number, to?: number): void;
  rect(x: number, y: number, w: number, h: number): void;
  line(points: Point[], level: number, ramp?: Ramp, curved?: boolean): void;
  px(x: number, y: number, level: number, ramp?: Ramp): void;
  shade(depth: number, o?: { hl?: number }): void;
  each(f: (x: number, y: number, i: number) => void): void;
  commit(o?: { outline?: boolean; cast?: number }): void;
};
type Frame = { layer(color: string, slot: string): Layer; ramp(color: string): Ramp };
type Side = 'l' | 'r';
type Body = { S: { sh: number; waist: number; hip: number; crotch: number }; cx: number; chest: Point; arm: Record<Side, Point[]> };
type Item = { id: string; color: string; color2?: string | null };
type DrawArm = (F: Frame, G: Body, c: NeonCharacter, s: Side, sp: unknown) => void;
type Rig = { kit: { drawArm: DrawArm; pattern(L: Layer, it: Item, G: Body, x: number, y: number): void } };

const GOLD = '#e8b84a';
/** Bags on the shoulder: half width, half height, and how far down the top of the bag hangs (1 = waist, 2 = hips). */
const SHOULDER: Record<string, [number, number, number]> = { tote: [7, 8, 1.1], shoulder: [6, 4.5, 0.95], baguette: [7, 3, 0.62] };
/** Bags on a strap across the body. */
const ACROSS = ['crossbody', 'heart', 'clutch'];
/** The bags drawn here; a backpack keeps the rig's picture and only gets its strap. */
export const SIDE_BAGS = [...Object.keys(SHOULDER), ...ACROSS, 'purse'];
const HEART = ['X.X', 'XXX', '.X.'];

/** How far down the body: 0 = shoulder, 1 = waist, 2 = hips, 3 = crotch. */
function down(G: Body, v: number): number {
  const { S } = G, b = G.chest[1], stops = [S.sh, S.waist, S.hip, S.crotch].map((y) => y + b), i = Math.min(2, Math.floor(v));
  return stops[i] + (stops[i + 1] - stops[i]) * (v - i);
}

function strap(F: Frame, color: string, slot: string, points: Point[], width: number, level = 3) {
  const L = F.layer(color, slot);
  L.limb(points, points.map(() => width), 0, 2);
  L.each((_x, _y, i) => { L.lv[i] = level; });
  L.commit({ cast: 1 });
}

/** Under the near arm: a bag worn across the body, and its strap. */
function behindArm(F: Frame, G: Body, bag: Item) {
  const cx = G.cx, sh = down(G, 0);
  if (ACROSS.includes(bag.id)) {
    const x = cx - 3, y = down(G, 1.5), band = bag.id === 'clutch' ? GOLD : bag.color;
    strap(F, band, 'bag', [[cx + 4, sh + 1], [cx + 6, down(G, 0.45)], [x + 3, y - 2]], 0.8, 2);
    const L = F.layer(bag.color, 'bag');
    if (bag.id === 'heart') L.poly([[x, y - 2], [x + 3, y - 5], [x + 6, y - 2], [x + 4.6, y + 3], [x, y + 7], [x - 4.6, y + 3], [x - 6, y - 2], [x - 3, y - 5]]);
    else L.rect(x - 6, y - 4, 12, bag.id === 'clutch' ? 7 : 9);
    L.shade(2, { hl: 1 });
    if (bag.id !== 'heart') L.line([[x - 6, y - 2], [x, y + 1], [x + 6, y - 2]], 2, null, false);
    L.px(x - 1, y + (bag.id === 'heart' ? 0 : 1), 4, F.ramp(GOLD));
    L.commit();
  }
}

/** Over the near arm: a bag on the shoulder, a backpack's strap, or the purse in the hand. */
function overArm(F: Frame, G: Body, bag: Item, near: Side) {
  const cx = G.cx, sh = down(G, 0), size = SHOULDER[bag.id];
  if (size) {
    // Both handles meet on the shoulder and open toward the bag, which hangs a little behind the arm.
    const [w, h, v] = size, x = cx - 2.5, y = down(G, v), handle = bag.id === 'shoulder' && bag.color2 ? bag.color2 : bag.color;
    strap(F, handle, 'bag', [[cx - 2, sh - 0.5], [x - w * 0.55, y + 1]], 0.7, 2);
    strap(F, handle, 'bag', [[cx - 1, sh - 0.5], [x + w * 0.55, y + 1]], 0.7, 3);
    const L = F.layer(bag.color, 'bag');
    L.poly([[x - w, y], [x + w, y], [x + w * 0.92, y + h * 2], [x - w * 0.92, y + h * 2]], false);
    L.shade(2);
    L.line([[x - w, y + 1], [x + w, y + 1]], 2);
    if (bag.id === 'tote') HEART.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === 'X') L.px(x - 1 + i, y + 7 + j, 3, F.ramp(bag.color2 || '#f2487a')); });
    else L.px(x, y + h, 4, F.ramp(GOLD));
    L.commit();
  } else if (bag.id === 'backpack') {
    strap(F, bag.color, 'bag', [[cx - 5, sh + 1], [cx - 0.5, sh - 1], [cx + 4, sh + 3], [cx + 5, sh + 9], [cx + 3.5, down(G, 0.8)]], 1.3, 2);
  } else if (bag.id === 'purse') {
    const [hx, hy] = G.arm[near][2], x = Math.round(hx), y = Math.round(hy);
    strap(F, bag.color, 'bag', [[x - 4, y + 10], [x - 3, y + 5], [x, y + 3], [x + 3, y + 5], [x + 4, y + 10]], 0.6, 2);
    const L = F.layer(bag.color, 'bag');
    L.rect(x - 6, y + 9, 12, 9);
    L.shade(2);
    L.line([[x - 6, y + 12], [x + 6, y + 12]], 2);
    L.px(x, y + 13, 4, F.ramp(GOLD));
    L.commit();
  }
}

/** A scarf around the neck, its end hanging down the chest (the rig lets it fly straight back). */
function scarf(F: Frame, G: Body, it: Item, kit: Rig['kit'], swing: number) {
  const cx = G.cx, sh = down(G, 0), L = F.layer(it.color, 'neck');
  L.poly([[cx + 2, sh], [cx + 7, sh], [cx + 8.5 + swing, sh + 17], [cx + 3.5 + swing, sh + 17]], false);
  L.limb([[cx - 4, sh - 2.5], [cx + 4, sh - 1]], [3.2, 3.4], 0, 2);
  kit.pattern(L, it, G, cx, sh);
  L.shade(2);
  L.commit({ cast: 1 });
}

/** The rig's side view with bags and scarves drawn here. */
export function withSideBags(CT: CTRigApi): CTRigApi['renderSide'] {
  const { kit } = CT as unknown as Rig, { renderSide } = CT, drawArm = kit.drawArm;
  return (c, o) => {
    const bag = c.bag as Item | undefined, neck = c.neck as Item | undefined;
    const ours = bag && SIDE_BAGS.includes(bag.id), pack = bag?.id === 'backpack', wrap = neck?.id === 'scarf';
    if (!ours && !pack && !wrap) return renderSide(c, o);
    const near: Side = o.dir < 0 ? 'r' : 'l', swing = Math.sin(o.phase * Math.PI * 4) * (o.gait ?? 1);
    kit.drawArm = (F, G, who, s, sp) => {
      if (s !== near) return drawArm(F, G, who, s, sp);
      if (ours) behindArm(F, G, bag);
      if (wrap) scarf(F, G, neck, kit, swing);
      drawArm(F, G, who, s, sp);
      if (ours || pack) overArm(F, G, bag, near);
    };
    try {
      return renderSide({ ...c, ...(ours ? { bag: { ...bag, id: 'none' } } : {}), ...(wrap ? { neck: { ...neck, id: 'none' } } : {}) }, o);
    } finally { kit.drawArm = drawArm; }
  };
}
