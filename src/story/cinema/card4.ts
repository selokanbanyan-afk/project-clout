// ─────────────────────────────────────────────────────────────
// CARD 4, THE SPILL: the shot list and what happens when.
// Times are real milliseconds from the card's start. The frame shows
// about 427 × 240 of its own pixels; a shot's camera point { x, y } is
// the set point drawn at the middle, 40% down (above the text panel).
//   4a  0.0 s  wide, slow motion: you stumble, the tower leaves the tray
//   4b  2.8 s  close-up (2×): the champagne lands on Royale
//   4c  4.3 s  wide on the crowd: the music cuts, phones come up
//   4d  6.9 s  close-up (2×): dripping. She turns to the camera. "Content!"
// Safe to edit: times, camera points, who does what.
// ─────────────────────────────────────────────────────────────

import { at, beat, every } from './sound';
import type { Timeline } from './engine';
import { makeDeck, SPOT } from './deck';

export const CONTENT_AT = 8500;

export function card4() {
  const d = makeDeck();
  const { royale, waiter, crowd, fx } = d;
  const [rx, ry] = SPOT.royale;

  fx.hitBox = () => (royale.visible ? [rx - 24, ry - 160, rx + 24, ry - 40] : null);
  let hits = 0;
  fx.onHit = () => {
    hits++;
    if (hits === 1) royale.set('shrug', 'shocked');
    royale.wet = Math.min(1, 0.35 + hits * 0.2);
  };
  // Drips: hair ends, chin, both hands; they gather at her feet.
  const drip = (dx: number, dy: number, rate: number) => ({ at: () => [rx + dx, ry + dy] as [number, number], rate, ground: ry + 2, acc: 0 });
  const handDrip = (which: 'handL' | 'handR', rate: number) => ({ at: () => royale.anchor(which), rate, ground: ry + 2, acc: 0 });

  const tl: Timeline = {
    set: d.set,
    slow: [[0, 2700, 0.28], [2700, 3000, 0.6]],
    shots: [
      { id: '4a wide: the stumble', at: 0, dur: 2800, cut: 'flash', from: { x: 500, y: 160 }, to: { x: 540, y: 158 }, focus: 588 },
      { id: '4b close: the hit', at: 2800, dur: 1500, zoom: 2, from: { x: 598, y: 128 }, to: { x: 600, y: 126 }, shake: 3, shakeMs: 450, focus: 600 },
      { id: '4c wide: silence', at: 4300, dur: 2600, from: { x: 330, y: 160 }, to: { x: 372, y: 160 }, focus: 300 },
      { id: '4d close: Content!', at: 6900, dur: 8000, zoom: 2, from: { x: 600, y: 128 }, to: { x: 600, y: 128 }, focus: 600 },
    ],
    events: [
      { at: 0, run: () => {
        const [hx, hy] = waiter.anchor('handR');
        waiter.set('trip', 'shocked'); d.holding = false;
        fx.launch(hx, hy - 2, rx);
        royale.set('vlog', 'hyped');
      } },
      // The wave lands: the rest of the tower's champagne, all at once.
      { at: 2800, run: () => {
        royale.set('shrug', 'shocked'); royale.wet = 1;
        fx.burst(rx + 2, ry - 124, 60, 0.7, ry); fx.burst(rx - 4, ry - 96, 40, 0.6, ry);
        fx.drips.push(drip(-14, -118, 7), drip(13, -116, 7), drip(0, -128, 4), drip(-9, -60, 3), drip(10, -58, 3), handDrip('handL', 5), handDrip('handR', 5));
      } },
      { at: 3700, run: () => royale.set('stand', 'shocked') },
      // Silence: the music cuts, the dancing stops, the waiter catches himself.
      { at: 4300, run: () => {
        d.led.on = false; d.dancing = false;
        waiter.set('caught', 'shocked');
        crowd.forEach((a, i) => a.set('stand', i % 2 ? 'shocked' : 'neutral'));
      } },
      // Sasha (crowd[2]) has her phone up first.
      { at: 4500, run: () => crowd[2].set('phone', 'smug') },
      { at: 4800, run: () => crowd[1].set('phone', 'shocked') },
      { at: 5150, run: () => crowd[0].set('selfie', 'shocked') },
      { at: 5500, run: () => crowd[3].set('phone', 'shocked') },
      { at: 5900, run: () => { crowd[4].set('selfie', 'smug'); crowd[5].set('phone', 'shocked'); } },
      // Royale, dripping, slowly turns this into content.
      { at: 7700, run: () => royale.set('stand', 'neutral') },
      { at: CONTENT_AT, run: () => {
        royale.set('present', 'smile');
        d.led.on = true; d.led.flashAt = CONTENT_AT; d.led.heart = true; d.dancing = true;
        fx.sparkle(rx, ry - 120, 10, 30);
      } },
      { at: CONTENT_AT + 500, run: () => fx.sparkle(rx, ry - 110, 6, 34) },
      { at: CONTENT_AT + 1100, run: () => fx.sparkle(rx, ry - 125, 5, 30) },
    ],
    // The trip, the tower in the air, the splash on Royale. The music stops dead; phones click up one by one;
    // drips in the silence; "Content!" and the party is back.
    sfx: [...beat(0, 4300), at(0, 'whoosh'), at(2800, 'shatter'), at(2800, 'splash'), at(4300, 'scratch'),
      ...[4500, 4800, 5150, 5500, 5900].map((t) => at(t, 'shutter')), ...every('drip', 6900, CONTENT_AT, 520),
      at(CONTENT_AT, 'contentHit'), at(CONTENT_AT, 'cheer'), at(CONTENT_AT + 500, 'sparkle'), at(CONTENT_AT + 1100, 'sparkle'), ...beat(CONTENT_AT + 484, 60000)],
    autoSfx: false, // the splash on Royale already has its own crash
    step: (dt, S) => d.step(dt, S),
    still: 9300,
    end: CONTENT_AT + 1600,
    reset: () => {
      d.reset(); hits = 0;
      waiter.set('carry', 'calm'); royale.set('vlog', 'hyped');
    },
  };
  return { tl, deck: d };
}
