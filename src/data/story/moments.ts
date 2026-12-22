// ─────────────────────────────────────────────────────────────
// THE WORDS OF THE TIER AND MILESTONE CUTSCENES. Text only, no logic.
// The pictures are in src/story/cinema/moments/, and THEY tell the story:
// there is no text under them (lead, Dec 21) and no dialogue in them (Dec 22).
// They must make sense with every word below covered up.
//
//   about  one sentence saying what happens, for players who use a screen
//          reader. Nobody else sees it.
//   say    the few words inside the picture: names, numbers, a noise.
//          Pixel capitals: letters, numbers and . , ! ? ' : - + $ % / " @ & # …
//          Keep them short, and keep the names on the left.
//
// Tokens in both: {rival}, {rival.handle} and the like (as in Brian's
// messages), {yacht} (the name the internet gave you), {name} (your handle),
// and {wrong1} {wrong2} {wrong3} (your handle, mispronounced).
//
// SAFE TO EDIT: every word here is a DRAFT for the lead.
// ─────────────────────────────────────────────────────────────

export type MomentWords = { about: string; say: Record<string, string> };

/** By tier name (config/gameConfig.ts FOLLOWER_TIERS). */
export const TIER_WORDS: Record<string, MomentWords> = {
  Micro: {
    about: 'A stranger in the street stares at you, goes through every face they know, and finds yours. They ask for a photo together.',
    say: {},
  },
  Rising: {
    about: 'Brian puts a small loaf in the oven. The hearts from your phone make it grow until it carries you through the bakery roof and above the clouds.',
    say: {},
  },
  Influencer: {
    about: 'Everything you do, the whole street does a moment later: a sip of coffee, a toast. Then a feather lands on your nose and you sneeze, and so does everybody else. So you make a heart, and they make one too.',
    say: {},
  },
  Celebrity: {
    about: 'You take the rubbish out and find a red carpet and photographers waiting at the bin. You throw your bag in. It comes back in a glass case, and everybody photographs it instead of you.',
    say: {},
  },
  Icon: {
    about: 'The city unveils a solid gold statue of you, tripping on the yacht. You are mortified, until everybody starts doing the pose, and you join in.',
    say: { plaque: '{yacht}' },
  },
};

/** By follower count (data/goals.ts MILESTONES, `at`). */
export const MILESTONE_WORDS: Record<number, MomentWords> = {
  100: {
    about: 'You sit alone at 2 a.m. with 99 followers. You refresh, and it is 100. For a moment everybody who followed you is standing in the room.',
    say: {},
  },
  500: {
    about: 'You buy milk at the corner shop. The clerk recognises you, takes your photo, and hangs it in the gap on the wall of local faces.',
    say: { beep: 'BEEP' },
  },
  2_500: {
    about: 'A giant thumb scrolls through the feed. It starts to scroll past you, you plead with it, and it comes back and taps the heart.',
    say: {},
  },
  5_000: {
    about: 'You post a photo and hearts float up into the sky. Down comes your first ad money, in a beam of light: three cents. You are thrilled.',
    say: { pay: '+$0.03' },
  },
  25_000: {
    about: 'You and {rival} meet at sunset for a duel with phones. You both draw. Your photo gets 25,000 hearts; {rival.handle}\'s battery dies.',
    say: {},
  },
  35_000: {
    about: 'You join a very long queue to see what it is for. Everybody in it is thinking of you. At the front there is your picture and an empty chair, so you sit down, sign a photo and hand it to the first fan.',
    say: {},
  },
  50_000: {
    about: 'A crowd carries you on its hands. The scene becomes a huge painting in a museum, next to a tiny one of Nova. Everybody comes to photograph yours.',
    say: {},
  },
  250_000: {
    about: 'A nan sees you in a magazine and telephones another nan, who telephones another. One of them starts to knit. You get a jumper with your own face on it.',
    say: {},
  },
  500_000: {
    about: 'You walk down the street and your lace comes undone. A pit crew ties it in 2.1 seconds. Then the other lace comes undone, and back they come.',
    say: {},
  },
  2_500_000: {
    about: '{rival} wakes up happy, and finds you on the billboard, on every carton of milk and in the mirror. In the end, {rival.she} looks you up and likes a post.',
    say: {},
  },
  5_000_000: {
    about: 'Every fan in the room has a sign with your name on it. The host still gets it wrong three times, and hands you a trophy with the wrong name on it. You take out a pen, cross it out and write your own.',
    say: { w1: '{wrong1}!', w2: '{wrong2}?', w3: '{wrong3}!!!' },
  },
  25_000_000: {
    about: 'At midnight you walk past a painting of yourself that covers a whole building. A stranger loves it, and hands you their phone to take a photo in front of it. They never recognise you. The painting winks.',
    say: {},
  },
};
