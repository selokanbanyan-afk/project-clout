// ─────────────────────────────────────────────────────────────
// THE FLAUNTIES (v0.9, ADR-078): the planned story of Days 12 to 20.
// One card a day, so the stretch after the tutorial always has
// something coming. Your fall off the yacht is up for an award, and
// so is {rival}, for filming it.
//
//   12 nominated · 13 posters · (14 Valentine's Day) · 15 the rival's
//   cupcakes · 16 radio · 17 what to wear · 18 the poll closes ·
//   19 the ceremony · 20 the morning after
//
// Choices that win votes leave a "vote:" flag. On Day 19 the ceremony
// reads them: VOTES_TO_WIN or more and you win; fewer and {rival}
// does; buying votes from Yin wins too, but it comes back later.
// The dates are in data/events.ts SCHEDULE. Writing: docs/WRITING_GUIDE.md.
// SAFE TO EXPERIMENT with any text, size, or VOTES_TO_WIN.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
/** Every card but the first needs the nomination, so an older save past Day 12 doesn't walk into the middle. */
const day = (e: Omit<GameEvent, 'category' | 'choices'>, choices: EventChoice[]): GameEvent => ({ category: 'scheduled', needsFlag: 'flaunties:in', ...e, choices });

/** Of the five days that can win votes, how many you need for the award. */
export const VOTES_TO_WIN = 3;

export const FLAUNTIES_EVENTS: GameEvent[] = [
  day({
    id: 'flaunties-nominated', needsFlag: undefined, title: 'You\'re nominated', cast: 'An awards organiser with a gold envelope', expression: 'Shocked',
    story: 'You\'re up for Best Moment at the Flaunties, the awards for online creators. It\'s for falling off the yacht. {rival} is nominated too, for filming it. Do you want to take part?',
  }, [
    ch('Accept proudly', `People vote until Day 18, and winning them over on ${VOTES_TO_WIN} of those days should be enough. The ceremony is on Day 19. Your fans are excited and a few new people follow you.`, { size: { fans: 1 }, flag: 'flaunties:in', feedPost: 'i\'ve been nominated for falling off a yacht?? thank you 🏆' }),
    ch('Ask about prize money', `There's no prize money, only the trophy, but you're taking part. People vote until Day 18, and winning them over on ${VOTES_TO_WIN} of those days should be enough. The ceremony is on Day 19.`, { flag: 'flaunties:in' }),
  ]),
  day({
    id: 'flaunties-posters', title: 'Brian made posters', cast: 'Your best friend, Brian, with a stack of posters', expression: 'Shocked',
    story: 'Brian, your best friend, has printed two hundred posters asking people to vote for you. They show you halfway off the yacht. He needs $25 for the printing.',
  }, [
    ch('Put them all up', 'You pay Brian back and put them up together. People recognise you, follow you and vote for you.', { change: { money: -25 }, size: { fans: 1 }, flag: 'vote:posters' }),
    ch('Don\'t use them', 'Brian says it\'s fine, but you can tell he\'s disappointed. You save $25 and win no votes today.', {}),
  ]),
  day({
    id: 'flaunties-cupcakes', title: '{rival} is giving out cupcakes', cast: 'A fan of your rival, with a tray of cupcakes', expression: 'Smug',
    story: '{rival} wants votes too, so {rival.his} fans are giving out free cupcakes with a picture of your fall on top. One of them offers you a cupcake.',
  }, [
    ch('Review one on camera', 'You eat it and admit it\'s really good. People like that you can laugh at yourself. You get new fans and win votes.', { size: { fans: 2 }, flag: 'vote:cupcakes', rolled: { bad: { outcome: 'You bite into your own face on camera and the clip gets shared as a joke. A few people follow you, but you win no votes.', size: { fans: 1, haters: 1 } } } }),
    ch('Call it bribery', 'You say {rival} is buying votes. Most people think you\'re a sore loser over some free cake. You get haters and no votes.', { change: heat(7, 'Outrage'), size: { haters: 2 } }),
  ]),
  day({
    id: 'flaunties-radio', title: 'You\'re on the radio', cast: 'A radio presenter with a microphone', expression: 'Upset',
    story: 'The local radio station has you on its morning show because of the Flaunties. The presenter asks, "What was it really like, falling off that yacht?"',
  }, [
    ch('Tell the truth', '"Cold and embarrassing. I\'d just lost my job." It\'s hard to talk about, but listeners feel for you. Some follow you, and you win votes.', { change: heat(4, 'Burnout'), size: { fans: 1 }, flag: 'vote:radio' }),
    ch('Blame the livestream cable', 'You say you tripped because the cable was left on the floor. Listeners follow you for the gossip, but the yacht\'s owners may complain. You win no votes.', { change: heat(7, 'Legal'), size: { fans: 2 } }),
  ]),
  day({
    id: 'flaunties-outfit', title: 'What to wear on the night', cast: 'A tailor with a tape measure', expression: 'Shocked',
    story: 'The ceremony is in two days. A tailor can rent you a smart outfit for $60. Or you could wear the waiter uniform you fell off the yacht in.',
  }, [
    ch('Rent the outfit', 'It fits really well. You post a photo from the fitting, and it wins you a few fans and some votes.', { change: { money: -60 }, size: { fans: 1 }, flag: 'vote:outfit' }),
    ch('Wear the uniform', 'People can\'t believe you kept it. They love the idea, follow you and vote for you.', { size: { fans: 2 }, flag: 'vote:outfit', rolled: { bad: { outcome: 'The champagne stains show in the photo. Some people say you aren\'t taking the awards seriously, and you win no votes.', size: { haters: 1 } } } }),
  ]),
  day({
    id: 'flaunties-poll', title: 'The last day to vote', cast: 'Yin and Yang, the cats from the mystery van', expression: 'Smug',
    story: 'Voting closes tonight and it\'s close. Yin, one of the cats from the mystery van, will sell you four thousand fake votes for $80. Yang, the other one, says to thank your voters instead.',
  }, [
    ch('Thank every voter', 'You reply to people until midnight. You\'re worn out, but they tell their friends to follow you and vote.', { change: heat(6, 'Burnout'), size: { fans: 1 }, flag: 'vote:thanks' }),
    ch('Buy the votes', 'You pay $80 and four thousand votes appear in minutes. You should win tomorrow, unless someone checks where they came from.', { change: { money: -80, ...heat(8, 'Legal') }, flag: 'flaunties:bought' }),
    ch('Leave it alone', 'You go to bed early and feel better for it. You win no votes today, so the result depends on the ones you already have.', { change: { heat: -5 } }),
  ]),
  // Day 19: one of these three (their flags decide which).
  day({
    id: 'flaunties-won', notFlag: 'flaunties:bought', needsVotes: { atLeast: VOTES_TO_WIN }, title: 'You won the Flaunty', cast: 'An awards organiser with a gold envelope', expression: 'Delighted',
    story: 'The Flaunty for Best Moment goes to you! All those votes made the difference. The room is clapping, {rival} is watching, and you have to say something.',
  }, [
    ch('Thank {rival}', 'You thank {rival.him} for filming it. {rival.She} has to smile and clap. People love how kind you were, and lots of them follow you.', { change: { heat: -6 }, size: { fans: 3 }, flag: 'trophy:flaunty', feedPost: 'WE WON 🏆 thank you to every single person who voted. i mean it' }),
    ch('Fall off the stage', 'You do it on purpose, like on the yacht. Everyone laughs and cheers, and the clip brings you a lot of new fans.', { size: { fans: 3 }, flag: 'trophy:flaunty', rolled: { bad: { outcome: 'You mean to do it gently but land badly and hurt your ankle. The trophy is fine, and people follow you to see if you\'re OK.', change: heat(8, 'Burnout'), size: { fans: 2 }, flag: 'trophy:flaunty' } } }),
  ]),
  day({
    id: 'flaunties-lost', notFlag: 'flaunties:bought', needsVotes: { below: VOTES_TO_WIN }, title: '{rival} won the Flaunty', cast: 'An awards organiser with a gold envelope', expression: 'Upset',
    story: 'The Flaunty for Best Moment goes to {rival}, for filming your fall. You didn\'t win enough votes. The camera is on your face.',
  }, [
    ch('Clap for {rival.him}', 'You clap and you mean it. People share the clip and say you were kind about it, and new fans follow you.', { change: { heat: -6 }, size: { fans: 2 } }),
    ch('Head for the buffet', 'You go to get food during {rival.his} speech. Some people find it funny and follow you. Others say you were rude.', { size: { fans: 1, haters: 1 } }),
  ]),
  day({
    id: 'flaunties-bought', needsFlag: 'flaunties:bought', trouble: 'Legal', title: 'You won with fake votes', cast: 'An awards organiser with a clipboard', expression: 'Shocked',
    story: 'You won, but the organiser wants to talk. "Four thousand of your votes came from one flat. Can you explain that?" They\'re the votes you bought from Yin.',
  }, [
    ch('Give it back', 'You admit it and give the trophy back. People respect you for being honest, and a few of them follow you.', { change: { heat: -4 }, size: { fans: 1 } }),
    ch('Keep the trophy', 'You say you know nothing about it and take the trophy home. Lots of people follow the winner. The organiser says they\'ll look into the votes.', { change: heat(8, 'Legal'), size: { fans: 3 }, flag: 'trophy:flaunty', followUp: 'flaunties-recount', followUpDays: 6 }),
  ]),
  day({
    id: 'flaunties-after', title: 'The morning after', cast: 'Your best friend, Brian, and his dog', expression: 'Happy',
    story: 'The Flaunties were last night and your phone is full of messages. Brian has made pancakes for the two of you.',
  }, [
    ch('Answer everyone', 'You spend the whole morning replying. People are happy to hear from you and new fans follow, but you\'re exhausted.', { change: heat(7, 'Burnout'), size: { fans: 2 } }),
    ch('Eat the pancakes', 'You leave your phone in the other room and have breakfast with Brian. You feel rested.', { change: { heat: -10 } }),
  ]),
  // Booked by keeping a bought trophy.
  {
    id: 'flaunties-recount', category: 'stat', trouble: 'Legal', title: 'They checked your votes', cast: 'An awards organiser with a clipboard', expression: 'Upset', because: 'You kept a Flaunty you won with fake votes',
    story: 'The Flaunties organiser is back. They\'ve checked the four thousand votes you bought from Yin, and they know they\'re fake. They want the trophy.',
    choices: [
      ch('Give it back now', 'The trophy goes to {rival} and you say sorry in public. Some fans are disappointed and leave, and a few people call you a cheat.', { change: heat(4, 'Legal'), size: { fans: -1, haters: 1 } }),
      ch('Blame Yin', 'You say it was all Yin\'s idea. He says you paid him, and people believe him. You get a lot of haters, and now Yin is angry with you too.', { change: heat(14, 'Legal'), size: { haters: 2 }, flag: 'yin:annoyed' }),
    ],
  },
];
