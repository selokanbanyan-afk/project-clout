// INTERFACE TIMES that are a choice of ours, not the UI Design chat's (those are in assets/ui/motion.json).

/** How long a goal just reached stays on screen, green, before the next one takes its place (ms). */
export const GOAL_POP_MS = 5000;

/** v0.9 (ADR-103, ADR-105, ADR-106): hearts stream out of the Studio's phone after a post, like in a live video. New likes send up to
 * `burst` at once, a new follower `fanBurst`; in between one leaves about every `restMs`. `most`: hearts in the air at once.
 */
export const PHONE_LIKES = { restMs: 700, burst: 4, fanBurst: 7, most: 26 };
