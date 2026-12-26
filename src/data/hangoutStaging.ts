// ─────────────────────────────────────────────────────────────
// HANGOUT STAGING (playtest fix, Dec 21): how the player and the other
// person stand and move in a hangout or date scene
// (flow/screens/HangoutScene.tsx).
//
// - `apart`: how far each of them stands from the spot's point, in
//   scene pixels (the scene is 440 wide; a character is about 40
//   wide with an arm out). Under ~30 they overlap; kiss and hug are
//   close on purpose.
// - `beats`: a short sequence of poses and faces, in seconds from the
//   moment the scene shows. Both start standing, then react to each
//   other; the last beat is held. Each pose change blends over the
//   rig's 0.22 s, so a beat reads as a small movement, not a cut.
//   With Background motion Off only the last beat is shown.
//   `look: true` on a beat: both glance at each other (eyes and head
//   toward the other) from that beat on, until a beat sets it false.
// - `walkIn`: the other person starts this many scene pixels further
//   out on their side and walks to their spot (about 70 px a second,
//   plus ~0.5 s to turn). Their beats should start after they arrive.
//   Only when the scene first shows, never with Background motion Off.
// - `SPOT_HOLD`: the pose the other person ends on at a spot (a coffee
//   at the café, dancing on a night out), so the scene fits the place.
// Pose ids: data/look.ts POSE_FAMILIES (or Neon ids); faces: the rig's
// expressions (calm, happy, delighted, smug, kiss, ...).
// SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

/** [pose, expression]. */
export type StagePose = [string, string];
export type StageBeat = { at: number; me?: StagePose; them?: StagePose; look?: boolean };
export type HangoutMoment = 'hangout' | 'date' | 'kiss' | 'hug' | 'goodnight';

export const HANGOUT_STAGING: Record<HangoutMoment, { apart: number; walkIn?: number; beats: StageBeat[] }> = {
  // Friends meet: you wave, they wave back, then both settle in.
  hangout: {
    apart: 36,
    walkIn: 46,
    beats: [
      { at: 0, me: ['stand', 'calm'], them: ['stand', 'calm'] },
      { at: 0.6, me: ['wave', 'happy'] },
      { at: 1.5, them: ['wave', 'delighted'] },
      { at: 2.6, me: ['weight_shift', 'happy'], them: ['peace', 'delighted'], look: true },
    ],
  },
  // A date: a shy hand on the neck, they lean in with a smile.
  date: {
    apart: 32,
    walkIn: 40,
    beats: [
      { at: 0, me: ['stand', 'calm'], them: ['stand', 'calm'] },
      { at: 0.9, me: ['hand_on_neck', 'happy'], look: true },
      { at: 1.6, them: ['lean', 'smug'] },
    ],
  },
  // The date's ending, picked by the player: close together.
  kiss: {
    apart: 11,
    beats: [
      { at: 0, me: ['stand', 'happy'], them: ['stand', 'happy'] },
      { at: 0.45, me: ['stand', 'kiss'], them: ['stand', 'kiss'], look: true },
    ],
  },
  hug: {
    apart: 15,
    beats: [
      { at: 0, me: ['stand', 'happy'], them: ['stand', 'happy'] },
      { at: 0.4, me: ['heart_hands', 'delighted'], look: true },
      { at: 0.7, them: ['heart_hands', 'delighted'] },
    ],
  },
  // Saying goodnight: a wave each, then a quieter, slightly awkward stance.
  goodnight: {
    apart: 38,
    beats: [
      { at: 0, me: ['stand', 'calm'], them: ['stand', 'calm'], look: true },
      { at: 0.4, me: ['wave', 'calm'] },
      { at: 0.9, them: ['wave', 'calm'] },
      // Looking away: the evening is over.
      { at: 2.3, me: ['hands_in_pockets', 'calm'], them: ['behind', 'calm'], look: false },
    ],
  },
};

/** The other person's last pose at a spot (plain hangouts only; dates keep their own). */
export const SPOT_HOLD: Record<string, StagePose> = {
  coffee: ['hold', 'happy'],
  arcade: ['fist_pump', 'delighted'],
  'night-out': ['bopA', 'delighted'],
};

/** The poses at a time `t` seconds in: each beat overrides the one before (the last beat is held). */
export function stageAt(beats: StageBeat[], t: number): { me: StagePose; them: StagePose; look: boolean } {
  let me: StagePose = ['stand', 'calm'], them: StagePose = ['stand', 'calm'], look = false;
  for (const b of beats) if (b.at <= t) { if (b.me) me = b.me; if (b.them) them = b.them; if (b.look !== undefined) look = b.look; }
  return { me, them, look };
}
