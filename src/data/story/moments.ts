// ─────────────────────────────────────────────────────────────
// THE WORDS OF THE TIER AND MILESTONE CUTSCENES. Text only, no logic.
// The pictures are in src/story/cinema/moments/, and THEY tell the story:
// there is no text under them (lead, Dec 21). So there are few words here.
//
//   about  one sentence saying what happens, for players who use a screen
//          reader. Nobody else sees it.
//   say    the few words inside the picture: signs, noises, a line or two.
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
    about: 'A stranger in the street squints at you, searches their whole memory like a slot machine, and finally recognises you out loud.',
    say: { know: 'I feel like I know you...', shout: 'YOU\'RE {yacht}!!!' },
  },
  Rising: {
    about: 'Brian puts one small loaf in the oven. It keeps growing until it lifts you through the bakery roof and above the clouds.',
    say: { bro: 'BRO??', up: 'RISING' },
  },
  Influencer: {
    about: 'Everything you do, the whole street does a moment later: a sip, a scratch, a pose. Then you sneeze.',
    say: { a: 'ah...', b: 'aah...', c: 'AAAH...', choo: 'CHOO!!!' },
  },
  Celebrity: {
    about: 'You take the bins out at dawn. A red carpet, photographers and three judges come out of the bin. You score ten, nine, ten.',
    say: { ten: '10', nine: '9' },
  },
  Icon: {
    about: 'The city unveils a solid gold statue of you, tripping on the yacht. A gull sits on its head. Royale cries, then takes a selfie.',
    say: { plaque: '{yacht}', plaque2: '"OOPS"' },
  },
};

/** By follower count (data/goals.ts MILESTONES, `at`). */
export const MILESTONE_WORDS: Record<number, MomentWords> = {
  100: {
    about: 'At 2 a.m. you refresh your phone and 99 becomes 100: a whole wedding full of people. The hundredth guest is a robot in sunglasses. You love it anyway.',
    say: { n99: '99', bot: '-80%' },
  },
  500: {
    about: 'You buy milk at the corner shop. The clerk scans the milk, then your face. You are now a local face, quantity 500.',
    say: { milk: '1.20', hold: 'Hold still.', beep: 'BEEP', face: 'LOCAL FACE', qty: 'x500' },
  },
  2_500: {
    about: 'A giant thumb scrolls through the feed and stops above you. It hovers over the mute button, then taps the heart instead.',
    say: { ad: 'AD' },
  },
  5_000: {
    about: 'Your first ad money falls from the clouds in a beam of light. It is three cents, and it is very heavy.',
    say: { pay: '+$0.03' },
  },
  25_000: {
    about: 'You and {rival} meet at sunset for a duel with phones. You both draw. {rival.handle}\'s battery is on one percent.',
    say: { draw: 'DRAW!', click: 'CLICK', batt: '1%' },
  },
  35_000: {
    about: 'You join a very long queue with tents in it. At the front there is an empty chair, and a sign with your face on it.',
    say: { week: 'DAY 3', sign: 'MEET', sign2: '{name}' },
  },
  50_000: {
    about: 'A crowd carries you on its hands, and one of the hands takes your wallet. The scene becomes a painting in a museum. A critic looks at it for four seconds.',
    say: {},
  },
  250_000: {
    about: 'One nan sees your photo and calls another. Soon every nan in the country knows, and they have knitted you a jumper with your face on it.',
    say: { ring: 'RING RING', know: 'Margaret. It\'s time.' },
  },
  500_000: {
    about: 'You walk down the street and your lace comes undone. A pit crew ties it in 2.1 seconds. Then the other lace comes undone.',
    say: { pit: 'PIT STOP!', time: '2.1' },
  },
  2_500_000: {
    about: '{rival} wakes up happy, and finds you on the billboard, on the milk carton and in the mirror. In the end, {rival.she} drinks to you.',
    say: { no: 'NO.', missing: 'HAVE YOU SEEN ME?', yes: 'YES!!!', scream: 'AAAAA' },
  },
  5_000_000: {
    about: 'A host has to read your name out loud. He gets it wrong three times. The last one is now on the screen, on the fans\' signs and on your trophy.',
    say: { w1: '{wrong1}!', w2: '{wrong2}?', w3: '{wrong3}!!!' },
  },
  25_000_000: {
    about: 'At midnight you walk past a painting of yourself that covers a whole building. A stranger stops, looks at you for a long time, and decides they do not know you.',
    say: { know: 'I feel like I know you...', nah: '...nah.' },
  },
};
