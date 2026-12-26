// ─────────────────────────────────────────────────────────────
// EXPRESSIONS AND POSES (GDD 7.1, 7.4; Bible chapter 3).
// M10: the character's body, tone, face and hair options moved to
// data/character.ts, which names the kit's real assets.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import { term } from '../text/terms';

/** Six expressions; the docs name shocked, smug and delighted. The rest are placeholders. */
export const EXPRESSIONS = ['Neutral', 'Happy', 'Delighted', 'Shocked', 'Smug', 'Upset'];
/** The four pose names trends list (data/trends.ts) and posts keep (SD 1.3). */
export const POSES = ['Stand', 'Wave', 'Hips', 'Phone'];

/**
 * Character v0.6's 45 poses in its 7 families (M10 expansion, decision B6). The composer shows one button
 * per family; each click moves to the family's next pose. `trend` is the pose name a family counts as for
 * trends: standing → Stand, confident and fashion → Hips, content → Phone, celebrating and playful → Wave.
 * No sitting poses (lead, Dec 22): places have no seat under the character, so they sat on air.
 * SAFE TO EXPERIMENT (the ids must be poses the converter maps or Neon poses).
 */
export const POSE_FAMILIES: { id: string; name: string; trend: string; poses: string[] }[] = [
  { id: 'standing', name: term('Standing'), trend: 'Stand', poses: ['stand', 'weight_shift', 'hands_in_pockets', 'lean', 'hand_on_neck', 'shrug', 'stretch', 'arms_crossed', 'think'] },
  { id: 'confident', name: term('Confident'), trend: 'Hips', poses: ['hips', 'power_stance', 'chin_up', 'jacket_flip', 'finger_guns', 'hair_flip', 'flex'] },
  { id: 'fashion', name: term('Fashion'), trend: 'Hips', poses: ['runway', 'over_shoulder', 'collar', 'shades_down', 'hat_tip', 'model_stand'] },
  { id: 'content', name: tx('Content', 'Konten'), trend: 'Phone', poses: ['selfie', 'selfie_left', 'mirror_selfie', 'phone', 'vlog', 'show_product', 'unboxing'] },
  { id: 'celebrating', name: term('Celebrating'), trend: 'Wave', poses: ['wave', 'fist_pump', 'arms_up', 'jump', 'clap', 'blow_kiss'] },
  { id: 'playful', name: term('Playful'), trend: 'Wave', poses: ['heart_hands', 'point', 'peace', 'double_peace', 'salute'] },
  // M12-3: the Neon rig's poses the game didn't use (Neon ids, drawn straight).
  { id: 'everyday', name: term('Everyday'), trend: 'Stand', poses: ['hold', 'read', 'clip', 'tray', 'behind', 'wipeA'] },
  { id: 'active', name: term('Active'), trend: 'Wave', poses: ['bopA', 'runA', 'curlA'] },
];
// M12-3: 'sass' joins Confident.
POSE_FAMILIES[1].poses.push('sass');

/** Names for the Neon poses whose ids don't read well. */
const POSE_NAMES: Record<string, string> = {
  sass: 'Sass', hold: 'Coffee', read: 'Reading', clip: 'Clipboard', tray: 'Tray', behind: 'Hands behind',
  wipeA: 'Wiping', bopA: 'Dancing', runA: 'Running', curlA: 'Dumbbell curl',
};

/** Held props for Neon poses that need one (the rig's hand props: phone, coffee, mic, boba, bottle). */
export const POSE_PROPS: Record<string, string> = { hold: 'coffee' };

/** Neon poses that move between two keys: [second key, seconds per swing] (the crowd's loops). */
export const POSE_LOOPS: Record<string, [string, number]> = { wipeA: ['wipeB', 0.6], bopA: ['bopB', 0.42], runA: ['runB', 0.3], curlA: ['curlB', 0.9] };

/** The family a v0.6 pose belongs to (the first family if unknown). */
export function poseFamily(pose: string | undefined) {
  return POSE_FAMILIES.find((f) => f.poses.includes(pose ?? '')) ?? POSE_FAMILIES[0];
}

/** The pose a post is drawn in: its own, or standing when the pose is no longer offered (older posts that sat). */
export function postPose(pose: string | undefined): string {
  return pose && POSE_FAMILIES.some((f) => f.poses.includes(pose)) ? pose : 'stand';
}

/** A pose's name for display: "hands_in_pockets" → "Hands in pockets". */
export function poseName(pose: string): string {
  if (POSE_NAMES[pose]) return term(POSE_NAMES[pose]);
  const s = pose.replace(/_/g, ' ');
  return term(s.charAt(0).toUpperCase() + s.slice(1));
}

// Poses are cosmetic (SD 1.3, D-02): they change the post image, never the trend match.
