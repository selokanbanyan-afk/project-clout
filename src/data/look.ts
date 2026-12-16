// ─────────────────────────────────────────────────────────────
// EXPRESSIONS AND POSES (GDD 7.1, 7.4; Bible chapter 3).
// M10: the character's body, tone, face and hair options moved to
// data/character.ts, which names the kit's real assets.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

/** Six expressions; the docs name shocked, smug and delighted. The rest are placeholders. */
export const EXPRESSIONS = ['Neutral', 'Happy', 'Delighted', 'Shocked', 'Smug', 'Upset'];
/** The five pose names trends list (data/trends.ts) and posts keep (SD 1.3). */
export const POSES = ['Stand', 'Wave', 'Hips', 'Phone', 'Sit'];

/**
 * Character v0.6's 45 poses in its 7 families (M10 expansion, decision B6). The composer shows one button
 * per family; each click moves to the family's next pose. `trend` is the pose name a family counts as for
 * trends: standing → Stand, confident and fashion → Hips, content → Phone, celebrating and playful → Wave,
 * sitting → Sit. SAFE TO EXPERIMENT (the ids must be poses in public/assets/character/poses.json).
 */
export const POSE_FAMILIES: { id: string; name: string; trend: string; poses: string[] }[] = [
  { id: 'standing', name: 'Standing', trend: 'Stand', poses: ['stand', 'weight_shift', 'hands_in_pockets', 'lean', 'hand_on_neck', 'shrug', 'stretch', 'arms_crossed', 'think'] },
  { id: 'confident', name: 'Confident', trend: 'Hips', poses: ['hips', 'power_stance', 'chin_up', 'jacket_flip', 'finger_guns', 'hair_flip', 'flex'] },
  { id: 'fashion', name: 'Fashion', trend: 'Hips', poses: ['runway', 'over_shoulder', 'collar', 'shades_down', 'hat_tip', 'model_stand'] },
  { id: 'content', name: 'Content', trend: 'Phone', poses: ['selfie', 'selfie_left', 'mirror_selfie', 'phone', 'vlog', 'show_product', 'unboxing'] },
  { id: 'celebrating', name: 'Celebrating', trend: 'Wave', poses: ['wave', 'fist_pump', 'arms_up', 'jump', 'clap', 'blow_kiss'] },
  { id: 'playful', name: 'Playful', trend: 'Wave', poses: ['heart_hands', 'point', 'peace', 'double_peace', 'salute'] },
  { id: 'sitting', name: 'Sitting', trend: 'Sit', poses: ['sit', 'sit_relaxed', 'sit_legs_crossed', 'sit_wave', 'sit_phone'] },
];

/** The family a v0.6 pose belongs to (the first family if unknown). */
export function poseFamily(pose: string | undefined) {
  return POSE_FAMILIES.find((f) => f.poses.includes(pose ?? '')) ?? POSE_FAMILIES[0];
}

/** A pose's name for display: "hands_in_pockets" → "Hands in pockets". */
export function poseName(pose: string): string {
  const s = pose.replace(/_/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Poses are cosmetic (SD 1.3, D-02): they change the post image, never the trend match.
