// COMMENT TEMPLATES for posts and night moderation (SD 2.12).
// Fans, haters and bots, coloured teal, lavender and grey (Bible 5.6).
// Written like a real comment section (lead, Dec 18: fans and haters
// were too static); bots stay bots. SAFE TO EXPERIMENT.

export type CommentKind = 'fan' | 'hater' | 'bot';

export const COMMENT_TEMPLATES: Record<CommentKind, { author: string; text: string }[]> = {
  fan: [
    { author: '@pixie.fan', text: 'WHERE is the skirt from i need it yesterday' },
    { author: '@mo.loves', text: 'no bc this ATE' },
    { author: '@kit.kat', text: 'defending you in every thread rn don\'t worry' },
    { author: '@sol.sun', text: 'moodboard. saved. framed. tattooed' },
    { author: '@june.blooms', text: 'screaming crying throwing up this is so good' },
    { author: '@lil.bean', text: 'MOTHER 🙏' },
    { author: '@nora.not.nora', text: 'the way you just keep getting better??' },
    { author: '@bestie.brigade', text: 'i would die for this fit and i barely know you' },
  ],
  hater: [
    { author: '@meh.mike', text: 'pink AGAIN? be so fr' },
    { author: '@not.impressed', text: 'saw this exact fit yesterday on someone better' },
    { author: '@ratio.king', text: 'who asked' },
    { author: '@side.eye', text: 'it\'s giving try-hard' },
    { author: '@touch.grass.pls', text: 'mid. scrolling.' },
    { author: '@unbothered.ish', text: 'nobody: / this person: posing at a wall' },
    { author: '@ok.and', text: 'ratio + you peaked yesterday' },
  ],
  bot: [
    { author: '@grow.fast99', text: 'Nice Post!! Gain 10K Real Followers check bio 🔥🔥' },
    { author: '@free.prizes', text: 'U WON!! 🎁 claim prize at link in bio' },
    { author: '@crypto.cat', text: 'great post! dm for collab $$$' },
    { author: '@hot.singles.near', text: 'Hello dear 🌹 i like your photo. Message me' },
  ],
};

/** The right moderation move for each kind (placeholder scoring for the mini-game). */
export const BEST_MOVE: Record<CommentKind, 'Block' | 'Reply' | 'Like'> = { fan: 'Like', hater: 'Reply', bot: 'Block' };
