// ─────────────────────────────────────────────────────────────
// THE CHAPTERS' PICTURES. They play behind the closing card's text
// (story/StoryCard.tsx), which covers the bottom of the screen, and go on
// until the card closes.
//   1  (ADR-084) the morning in Brian's spare room: you are on the
//      mattress and your phone won't stop
//   2  (ADR-120) you and Brian in his bakery, looking at your phone:
//      somebody types your name, and your picture comes up first
// Safe to edit: times, camera points, poses.
// ─────────────────────────────────────────────────────────────

import { backdrop } from './backdrops';
import { drawGlow, type SetDef } from '../engine';
import { CYAN, GOLD, LIGHT, PINK, WARM, actor, box, bubbles, confetti, fitScale, heldPhone, moment, peopleLayer, photo, setOf, shadow, text, youLight, type Cast, type Moment } from './kit';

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

export function chapterTwo(c: Cast): Moment {
  const brian = actor(c.who('brian'), 352, 264, LIGHT.fire), you = actor(c.you, 408, 266, youLight(LIGHT.fire, GOLD, PINK)), mine = actor(c.you, 0, 0, LIGHT.day, 6);
  const SEARCH = 2600, TYPED = SEARCH + 400, FOUND = TYPED + 1900, GLAD = FOUND + 2600;
  const room = backdrop('chapter 2', 760, 310, 2, [{ at: 0, place: 'bakery', part: [0, 330] }, { at: 330, place: 'bakery', part: [20, 450], join: true }], { ground: 46, run: 30 });
  const set = setOf('chapter-2', 760, 310, '#2c1a24', [room, peopleLayer([brian, you])]);
  // Close: the search on Flaunt. Your name is typed in, and then you are the first answer.
  const name = c.name.slice(0, 12).toUpperCase(), X = 290, Y = 14, W = 120;
  const close: SetDef = setOf('search', 700, 310, '#120d24', [{ id: 'phone', p: 1, draw: (ctx, e) => {
    const typed = name.slice(0, Math.max(0, Math.floor(((e.T - TYPED) / 1500) * (name.length + 1)))), up = e.T >= FOUND;
    drawGlow(ctx, X + W / 2, 120, 130, up ? '#ffd27a' : '#4a6ac8', 0.5);
    box(ctx, X, Y, W, 240, '#241c44', '#5a4c88'); box(ctx, X + 6, Y + 10, W - 12, 220, '#dff4ff', '#120c26');
    // the search line, with a magnifying glass
    box(ctx, X + 11, Y + 17, W - 22, 20, '#ffffff', '#6a5a98');
    ctx.fillStyle = '#6a5a98'; for (const [x, y, w, h] of [[17, 23, 5, 1], [17, 29, 5, 1], [16, 24, 1, 5], [22, 24, 1, 5], [22, 30, 2, 2], [24, 32, 2, 1]]) ctx.fillRect(X + x, Y + y, w, h);
    const k = fitScale(name, 2, W - 46);
    text(ctx, typed, X + 30, Y + 27 - Math.round(k * 2.5), '#2c2050', { scale: k });
    // the answers: empty bars until the name is there, then you, bigger than all the others
    const row = (y: number, h: number, color: string) => { ctx.fillStyle = color; ctx.fillRect(X + 11, Y + y, W - 22, h); };
    if (up) {
      const grow = Math.min(1, (e.T - FOUND) / 260), h = Math.round(66 * grow);
      row(44, h, '#fff2c8');
      if (grow === 1) {
        photo(ctx, mine, X + 15, Y + 51, 1, '#ff9fc0');
        ctx.fillStyle = '#e0a040'; ctx.fillRect(X + 64, Y + 62, 38, 5); ctx.fillStyle = '#f0d890'; ctx.fillRect(X + 64, Y + 74, 30, 4); ctx.fillRect(X + 64, Y + 84, 34, 4);
      }
    }
    for (let i = 0; i < 4; i++) { const y = (up ? 116 : 46) + i * 26; if (y > 200) break; row(y, 22, '#c4e0ee'); ctx.fillStyle = '#a8ccdc'; ctx.fillRect(X + 15, Y + y + 4, 14, 14); ctx.fillRect(X + 34, Y + y + 6, 60 - i * 8, 4); }
  } }]);
  return moment({
    set, people: [brian, you], beats: [0, SEARCH, GLAD], end: GLAD + 3000, still: GLAD + 1200,
    shots: [
      { id: 'the bakery', at: 0, dur: SEARCH, cut: 'dip', from: { x: 372, y: 147 }, to: { x: 380, y: 147 }, focus: 380 },
      { id: 'the search', at: SEARCH, dur: GLAD - SEARCH, set: close, from: { x: 350, y: 116 }, to: { x: 350, y: 112 }, focus: 350 },
      { id: 'your name', at: GLAD, dur: 9000, cut: 'dip', from: { x: 380, y: 147 }, to: { x: 384, y: 147 }, focus: 380 },
    ],
    start: () => { you.set('phone', 'neutral'); you.look = -1; you.held = heldPhone('r', '#a8f0ff'); brian.set('think', 'calm'); brian.look = 1; },
    at: [[1300, () => brian.set('present', 'happy')], [GLAD, () => { you.set('phone', 'happy'); brian.set('cheer', 'hyped'); }], [GLAD + 2600, () => brian.set('clap', 'happy')]],
    hud: (ctx, e) => {
      if (e.T > GLAD) confetti(ctx, e, GLAD, 50);
      bubbles(ctx, e, [{ at: 700, until: SEARCH, by: brian, icon: 'ask', kind: 'think' }, { at: GLAD + 500, until: 99999, by: you, icon: 'heart', kind: 'think' }]);
    },
  });
}
