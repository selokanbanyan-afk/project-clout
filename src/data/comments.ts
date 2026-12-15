// COMMENT TEMPLATES for posts and night moderation (SD 2.12).
// Fans, haters and bots, coloured teal, lavender and grey (Bible 5.6).
// All dummy text. SAFE TO EXPERIMENT.

export type CommentKind = 'fan' | 'hater' | 'bot';

export const COMMENT_TEMPLATES: Record<CommentKind, { author: string; text: string }[]> = {
  fan: [
    { author: '@pixie.fan', text: 'where is the skirt from?? need' },
    { author: '@mo.loves', text: 'okay this look is everything' },
    { author: '@kit.kat', text: 'defending you in every thread rn' },
    { author: '@sol.sun', text: 'posting this to my moodboard' },
  ],
  hater: [
    { author: '@meh.mike', text: 'pink AGAIN?' },
    { author: '@not.impressed', text: 'saw this exact fit yesterday' },
    { author: '@ratio.king', text: 'who asked' },
    { author: '@side.eye', text: 'trying a bit hard today' },
  ],
  bot: [
    { author: '@grow.fast99', text: '10K followers, check bio' },
    { author: '@free.prizes', text: 'U WON!! click link' },
    { author: '@crypto.cat', text: 'great post! dm for collab $$$' },
  ],
};

/** The right moderation move for each kind (placeholder scoring for the mini-game). */
export const BEST_MOVE: Record<CommentKind, 'Block' | 'Reply' | 'Like'> = { fan: 'Like', hater: 'Reply', bot: 'Block' };
