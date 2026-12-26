// COMMENT TEMPLATES for posts and night moderation (SD 2.12).
// Fans, haters and bots, coloured teal, lavender and grey (Bible 5.6).
// Written like a real comment section (lead, Dec 18: fans and haters
// were too static); bots stay bots. They land on any post at any place, so
// they never name an item. Comment Check shows the first words as a clue. SAFE TO EXPERIMENT.

export type CommentKind = 'fan' | 'hater' | 'bot';

export const COMMENT_TEMPLATES: Record<CommentKind, { author: string; text: string }[]> = {
  fan: [
    { author: '@pixie.fan', text: 'where is your outfit from?? i need it' },
    { author: '@mo.loves', text: 'love this so much 😍' },
    { author: '@kit.kat', text: 'my favourite post of yours so far' },
    { author: '@sol.sun', text: 'what camera do you use? this looks so good' },
    { author: '@june.blooms', text: 'so happy i found your account' },
    { author: '@lil.bean', text: 'obsessed with this 🔥' },
    { author: '@nora.not.nora', text: 'you just keep getting better' },
    { author: '@bestie.brigade', text: 'this made my day, thank you 💛' },
  ],
  hater: [
    { author: '@meh.mike', text: 'boring. looks just like your last post' },
    { author: '@not.impressed', text: 'seen this done better, sorry' },
    { author: '@ratio.king', text: 'who asked' },
    { author: '@side.eye', text: 'trying way too hard here' },
    { author: '@touch.grass.pls', text: 'mid. next' },
    { author: '@unbothered.ish', text: 'overrated. i don\'t get the hype' },
    { author: '@ok.and', text: 'unfollowing. you used to be good' },
  ],
  bot: [
    { author: '@grow.fast99', text: 'Nice Post!! Gain 10K Real Followers check bio 🔥🔥' },
    { author: '@free.prizes', text: 'U WON!! 🎁 claim prize at link in bio' },
    { author: '@crypto.cat', text: 'great post! dm for collab $$$' },
    { author: '@hot.singles.near', text: 'Hello dear 🌹 i like your photo. Message me' },
  ],
};

/** The kinds Comment Check sorts (public/minigames/src/comment-check.js): two kinds of fan, two kinds of hater, bots. */
export type DutyKind = 'fan' | 'ask' | 'critic' | 'troll' | 'bot';
const ASKS = /^(where|what|how|which|when)\b/i;
const ONLY_INSULTS = /who asked|ratio|\bmid\b|nobody:|embarrassing|audacity|idiot|unfollow/i;

/** Which kind a real comment is in Comment Check: a fan with a question, a critic to win over, or a troll to block. */
export function dutyKind(c: { kind: CommentKind; text: string }): DutyKind {
  if (c.kind === 'fan') return ASKS.test(c.text) ? 'ask' : 'fan';
  if (c.kind === 'hater') return ONLY_INSULTS.test(c.text) ? 'troll' : 'critic';
  return 'bot';
}

/** The right moderation move for each kind (placeholder scoring for the mini-game). */
export const BEST_MOVE: Record<CommentKind, 'Block' | 'Reply' | 'Like'> = { fan: 'Like', hater: 'Reply', bot: 'Block' };
