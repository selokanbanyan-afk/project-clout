// ─────────────────────────────────────────────────────────────
// CHAPTER 1's PICTURE (ADR-084): the morning of day 4 in Brian's
// spare room. You are on the mattress and your phone won't stop. It
// plays behind the chapter card's text (story/StoryCard.tsx), which
// covers the bottom of the screen, and goes on until the card closes.
// Safe to edit: times, camera points, poses.
// ─────────────────────────────────────────────────────────────

import { backdrop } from './backdrops';
import { CYAN, LIGHT, WARM, actor, bubbles, heldPhone, moment, setOf, shadow, youLight, type Cast, type Moment } from './kit';

export function chapterOne(c: Cast): Moment {
  const you = actor(c.you, 172, 209, youLight(LIGHT.indoor, WARM, CYAN));
  const LOOK = 2600;
  const room = backdrop('first room', 700, 310, 0, [{ at: 34, place: 0 }], { ground: 58, run: 30 });
  const set = setOf('chapter-1', 700, 310, '#2a2140', [room, { id: 'you', p: 1, draw: (ctx) => { shadow(ctx, you.x, you.y - 8, 34); you.draw(ctx); } }]);
  return moment({
    set, people: [you], beats: [0, LOOK], end: 6000, still: 4500,
    // The room is 700 wide and 310 tall: the camera stays where even a wide phone on its side sees no edge.
    shots: [{ id: 'the morning after', at: 0, dur: 9000, cut: 'dip', from: { x: 330, y: 146 }, to: { x: 308, y: 147 }, focus: 178 }],
    start: () => { you.set('crosslegs', 'bored'); you.held = heldPhone('r', '#a8f0ff'); },
    at: [[LOOK, () => you.set('crosslegs', 'shocked')], [LOOK + 1900, () => you.set('crosslegs', 'happy')]],
    hud: (ctx, e) => bubbles(ctx, e, [{ at: LOOK + 200, until: 99999, by: you, icon: 'heart', kind: 'think' }]),
  });
}
