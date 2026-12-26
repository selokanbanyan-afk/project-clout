// INTERFACE TIMES that are a choice of ours, not the UI Design chat's (those are in assets/ui/motion.json).

/** How long a goal just reached stays on screen, green, before the next one takes its place (ms). */
export const GOAL_POP_MS = 5000;

/**
 * v0.9 (ADR-103): likes on the Studio's phone after a post. The count climbs in about `steps` jumps, one every `stepMs`
 * (each takes `share` of what is left as well); once there, a lone heart about every `restMs`. `most`: hearts in the air at once.
 */
export const PHONE_LIKES = { steps: 24, share: 0.06, stepMs: 520, restMs: 2_600, most: 6 };
