// INTERFACE TIMES that are a choice of ours, not the UI Design chat's (those are in assets/ui/motion.json).

/** How long a goal just reached stays on screen, green, before the next one takes its place (ms). */
export const GOAL_POP_MS = 5000;

/**
 * v0.9 (ADR-103, ADR-105): likes on the Studio's phone after a post. They climb as the post's own do (LIKE_CLIMB in contentConfig.ts);
 * when nothing comes, a lone heart about every `restMs`. `most`: hearts in the air at once.
 */
export const PHONE_LIKES = { restMs: 2_600, most: 6 };
