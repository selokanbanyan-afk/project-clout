// ─────────────────────────────────────────────────────────────
// THE COLD OPEN'S SHOT LIST: one script per story card.
// A shot: when it starts (ms from the card's start), how long the camera
// takes to move, which set, the camera at the start and end
// ({ x, y } = the point in the set at the centre of the screen,
// zoom = screen pixels per set pixel, roll = tilt in degrees), how the
// shot comes in (cut, fade, flash, dip) and its effects.
// A cue: at a time, a person changes pose or face, or walks somewhere.
// The frame is 360 pixels tall, so zoom 1 shows 360 rows of a set.
// Safe to edit: this file is the "storyboard".
// ─────────────────────────────────────────────────────────────

import type { CardScript } from './cinema';
import { trayOverlay } from './sets';

export const SCRIPTS: CardScript[] = [
  // 1 · The last night of winter: the Clout Nine out on the water.
  { shots: [
      { at: 0, dur: 5200, set: 'sea', cut: 'dip', from: { x: 640, y: 250, zoom: 1 }, to: { x: 760, y: 292, zoom: 1.12 } },
      { at: 5200, dur: 6000, focus: 870, set: 'sea', cut: 'fade', hand: 1, from: { x: 880, y: 296, zoom: 1.9 }, to: { x: 840, y: 290, zoom: 2.15, roll: -1 } },
    ], cues: [] },

  // 2 · You, the waiter: through the party, a tower of champagne in your hands.
  { shots: [
      { at: 0, dur: 3200, set: 'deck', cut: 'fade', hand: 2, fx: ['passers'], overlay: trayOverlay(false), from: { x: 420, y: 300, zoom: 1.05 }, to: { x: 560, y: 296, zoom: 1.1 } },
      { at: 3200, dur: 5200, set: 'deck', hand: 3, overlay: trayOverlay(true), from: { x: 600, y: 300, zoom: 1.45, roll: 2 }, to: { x: 760, y: 296, zoom: 1.55, roll: -1 } },
    ], cues: [{ at: 0, who: 'royale', pose: 'vlog', face: 'hyped', dir: -1 }] },

  // 3 · Royale is live. Then your foot finds the cable.
  { shots: [
      { at: 0, dur: 2600, focus: 885, set: 'deck', cut: 'fade', from: { x: 900, y: 330, zoom: 2.1, roll: -5 }, to: { x: 890, y: 316, zoom: 2.3, roll: -3 } },
      { at: 2600, dur: 2200, focus: 880, set: 'deck', hand: 1, from: { x: 840, y: 320, zoom: 1.5 }, to: { x: 810, y: 318, zoom: 1.6 } },
      { at: 4800, dur: 2600, focus: 610, set: 'deck', slow: 0.5, fx: ['shoe'], from: { x: 600, y: 432, zoom: 3.6 }, to: { x: 640, y: 434, zoom: 4.2, roll: 3 } },
    ], cues: [
      { at: 0, who: 'royale', pose: 'vlog', face: 'hyped', dir: -1 },
      { at: 2600, who: 'royale', pose: 'selfie', face: 'happy' },
    ] },

  // 4 · Thirty glasses of champagne. Silence. "Content!"
  { shots: [
      { at: 0, dur: 2200, focus: 850, set: 'deck', cut: 'flash', slow: 0.35, shake: 5, fx: ['spill'], from: { x: 790, y: 318, zoom: 1.6, roll: 7 }, to: { x: 830, y: 314, zoom: 1.75, roll: 4 } },
      { at: 2200, dur: 3600, focus: 884, set: 'deck', fx: ['soaked'], from: { x: 884, y: 300, zoom: 2.7 }, to: { x: 884, y: 288, zoom: 3.1 } },
      { at: 5800, dur: 3000, focus: 880, set: 'deck', hand: 1.5, fx: ['soaked'], from: { x: 760, y: 300, zoom: 1.25 }, to: { x: 780, y: 298, zoom: 1.3 } },
    ], cues: [
      { at: 0, who: 'royale', pose: 'shrug', face: 'shocked', dir: -1 },
      { at: 2600, who: 'royale', pose: 'stand', face: 'neutral' },
      { at: 4000, who: 'royale', pose: 'present', face: 'smile' },
    ] },

  // 5 · Over the rail. The water is very, very cold.
  { shots: [
      { at: 0, dur: 1500, set: 'fall', cut: 'cut', ease: 'in', from: { x: 470, y: 250, zoom: 1.7, roll: -10 }, to: { x: 380, y: 1150, zoom: 1.25, roll: 14 } },
      { at: 1500, dur: 900, focus: 330, set: 'fall', shake: 7, fx: ['splash'], from: { x: 340, y: 1140, zoom: 1.6, roll: 6 }, to: { x: 340, y: 1150, zoom: 1.7, roll: 3 } },
      { at: 2400, dur: 7000, set: 'under', cut: 'flash', from: { x: 360, y: 190, zoom: 1.05, roll: -4 }, to: { x: 360, y: 340, zoom: 1.2, roll: 2 } },
    ], cues: [] },

  // 6 · By morning: 40 million views (the phone sits over a soft dawn).
  { shots: [{ at: 0, dur: 9000, set: 'dawn', cut: 'dip', from: { x: 430, y: 240, zoom: 1 }, to: { x: 470, y: 240, zoom: 1.1 } }], cues: [] },

  // 7 · 3 a.m. on the dock. Brian.
  { shots: [
      { at: 0, dur: 4200, set: 'dock', cut: 'dip', from: { x: 640, y: 290, zoom: 1 }, to: { x: 800, y: 296, zoom: 1.08 } },
      { at: 4200, dur: 3000, focus: 955, set: 'dock', hand: 1, from: { x: 940, y: 316, zoom: 2.2 }, to: { x: 950, y: 306, zoom: 2.4 } },
      { at: 7200, dur: 6000, focus: 960, set: 'dock', from: { x: 900, y: 330, zoom: 1.55, roll: -2 }, to: { x: 930, y: 322, zoom: 1.65 } },
    ], cues: [
      { at: 300, who: 'brian', walkTo: 960, speed: 80, face: 'calm' },
      { at: 4300, who: 'brian', pose: 'stand', face: 'shocked', dir: -1 },
      { at: 5400, who: 'brian', pose: 'wave', face: 'happy' },
      { at: 7800, who: 'brian', pose: 'pockets', face: 'smile' },
    ] },
];
