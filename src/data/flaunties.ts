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
// The dates are in data/events.ts SCHEDULE. PLACEHOLDER WRITING.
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
    id: 'flaunties-nominated', needsFlag: undefined, title: 'You\'re Nominated', cast: 'An awards organiser with a gold envelope', expression: 'Shocked',
    story: 'The Flaunties, the awards for small screens, want you for Best Moment. The moment is you falling off a yacht. {rival} is nominated too. For filming it.',
  }, [
    ch('Accept proudly', 'The ceremony is on Day 19. Until then, people vote. You already have one. It\'s Brian.', { size: { fans: 1 }, flag: 'flaunties:in', feedPost: 'nominated for falling off a boat. i\'d like to thank the boat 🏆' }),
    ch('Ask about prize money', 'There is no prize money. There is a buffet. The vote ends on Day 18, and you\'re in.', { flag: 'flaunties:in' }),
  ]),
  day({
    id: 'flaunties-posters', title: 'Brian Made Posters', cast: 'Your best friend, Brian, with a stack of posters', expression: 'Shocked',
    story: 'Two hundred posters of your face, mid-fall. Brian is very proud. Brian has also spent the rent.',
  }, [
    ch('Put them all up', 'By lunch the whole street knows your face, upside down. Your votes climb.', { change: { money: -25 }, size: { fans: 1 }, flag: 'vote:posters' }),
    ch('Recycle them quietly', 'Brian finds one in the bin. He says it\'s fine. He says it four times.', {}),
  ]),
  day({
    id: 'flaunties-cupcakes', title: '{rival} Has Cupcakes', cast: 'A superfan with a tray of cupcakes', expression: 'Smug',
    story: '{rival} is giving out free cupcakes with your falling body on them, in icing. They are, annoyingly, delicious.',
  }, [
    ch('Review one on camera', '"Nine out of ten. My legs are a bit dry." Even {rival.his} voters find this charming. Your votes climb.', { size: { fans: 2 }, flag: 'vote:cupcakes', rolled: { bad: { outcome: 'You bite your own head off, on camera, in slow motion. It gets views. It doesn\'t get votes.', size: { fans: 1, haters: 1 } } } }),
    ch('Call it bribery', 'You are now against cupcakes. Nobody has ever won a vote against cupcakes.', { change: heat(7, 'Outrage'), size: { haters: 2 } }),
  ]),
  day({
    id: 'flaunties-radio', title: 'Live at 7am', cast: 'A radio presenter and a very big microphone', expression: 'Upset',
    story: 'Local radio wants the nominee. "So," says the presenter, with four seconds until the news, "what does falling feel like?"',
  }, [
    ch('Tell the truth', '"Cold. Then quiet. Then I thought: rent." The studio goes silent. Then the phones start. Your votes climb.', { change: heat(4, 'Burnout'), size: { fans: 1 }, flag: 'vote:radio' }),
    ch('Blame the cable', 'You name the cable. The people who make the cable are listening.', { change: heat(7, 'Legal'), size: { fans: 2 } }),
  ]),
  day({
    id: 'flaunties-outfit', title: 'Dress Code: Splash', cast: 'A tailor with pins in their mouth', expression: 'Shocked',
    story: 'The invitation says "Dress code: Splash". The tailor has one good outfit left. You also still own the waiter uniform. It never fully dried.',
  }, [
    ch('Rent the good one', 'The fitting photo beats your last three posts. Your votes climb.', { change: { money: -60 }, size: { fans: 1 }, flag: 'vote:outfit' }),
    ch('Wear the uniform', '"THE uniform??" People send crying emojis, the good kind. Your votes climb.', { size: { fans: 2 }, flag: 'vote:outfit', rolled: { bad: { outcome: 'Something falls out of the pocket. It\'s a prawn. It has been two weeks.', size: { haters: 1 } } } }),
  ]),
  day({
    id: 'flaunties-poll', title: 'The Poll Closes Tonight', cast: 'Yin and Yang', expression: 'Smug',
    story: 'It is close. Yin leans in: "I know somebody with four thousand phones." Yang leans in from the other side: "You could also just thank people."',
  }, [
    ch('Thank every voter', 'You write to every single one. Your thumbs give up at midnight. The votes don\'t.', { change: heat(6, 'Burnout'), size: { fans: 1 }, flag: 'vote:thanks' }),
    ch('Buy the phones', 'Four thousand votes in four minutes. Yin winks. Yang has left the room.', { change: { money: -80, ...heat(8, 'Legal') }, flag: 'flaunties:bought' }),
    ch('Leave it to fate', 'You go to bed early. Fate works through the night.', { change: { heat: -5 } }),
  ]),
  // Day 19: one of these three (their flags decide which).
  day({
    id: 'flaunties-won', notFlag: 'flaunties:bought', needsVotes: { atLeast: VOTES_TO_WIN }, title: 'And the Flaunty Goes To…', cast: 'An awards organiser with a gold envelope', expression: 'Delighted',
    story: '…you! The trophy is a small gold person falling off a small gold boat. The room is standing. {rival} claps exactly twice.',
  }, [
    ch('Thank {rival}', '"I couldn\'t have fallen without you." {rival.She} has to smile on camera for nine whole seconds.', { change: { heat: -6 }, size: { fans: 3 }, flag: 'trophy:flaunty', feedPost: 'WE FELL. WE WON. 🏆 thank you, all of you, i mean it' }),
    ch('Fall off the stage', 'On purpose. Mostly. The roof comes off.', { size: { fans: 3 }, flag: 'trophy:flaunty', rolled: { bad: { outcome: 'You planned a small fall. The stage had other plans. The trophy is fine.', change: heat(8, 'Burnout'), size: { fans: 2 }, flag: 'trophy:flaunty' } } }),
  ]),
  day({
    id: 'flaunties-lost', notFlag: 'flaunties:bought', needsVotes: { below: VOTES_TO_WIN }, title: 'And the Flaunty Goes To…', cast: 'An awards organiser with a gold envelope', expression: 'Upset',
    story: '…{rival}. For filming. There weren\'t enough votes for the falling. The camera cuts to your face and stays there.',
  }, [
    ch('Clap and mean it', 'The clip of you clapping gets more views than the speech.', { change: { heat: -6 }, size: { fans: 2 } }),
    ch('Head for the buffet', 'You eat eleven prawns with great dignity. A photographer gets the ninth.', { size: { fans: 1, haters: 1 } }),
  ]),
  day({
    id: 'flaunties-bought', needsFlag: 'flaunties:bought', trouble: 'Legal', title: 'Four Thousand Votes', cast: 'An awards organiser with a clipboard', expression: 'Shocked',
    story: 'You win by four thousand votes. They all came from one flat above a laundrette. The organiser has a clipboard and one question.',
  }, [
    ch('Hand it back', '"I\'d like to win it properly." The room doesn\'t know what to do. Then it claps.', { change: { heat: -4 }, size: { fans: 1 } }),
    ch('Keep the trophy', 'You hug it all the way home. The clipboard writes something down.', { change: heat(8, 'Legal'), size: { fans: 3 }, flag: 'trophy:flaunty', followUp: 'flaunties-recount', followUpDays: 6 }),
  ]),
  day({
    id: 'flaunties-after', title: 'The Morning After', cast: 'Your best friend, Brian, and his dog', expression: 'Happy',
    story: 'Your phone is at 4%. Brian has made pancakes. The dog is wearing a small bow tie. Everybody online wants a word with you.',
  }, [
    ch('Answer everyone', 'You reply until the phone dies. They feel seen. You feel like a flat battery.', { change: heat(7, 'Burnout'), size: { fans: 2 } }),
    ch('Eat the pancakes', 'You eat nine. The dog eats one. Nobody posts about it. Perfect.', { change: { heat: -10 } }),
  ]),
  // Booked by keeping a bought trophy.
  {
    id: 'flaunties-recount', category: 'stat', trouble: 'Legal', title: 'The Recount', cast: 'An awards organiser with a clipboard', expression: 'Upset', because: 'You bought four thousand votes',
    story: 'The clipboard is back. "We rang all four thousand. The same person answered. He says hello."',
    choices: [
      ch('Give it back now', 'It goes to {rival}, in the post, with your apology and some bubble wrap.', { change: heat(4, 'Legal'), size: { fans: -1, haters: 1 } }),
      ch('Blame Yin', 'Yin denies everything, in a very good suit. The internet picks a side. It is not yours.', { change: heat(14, 'Legal'), size: { haters: 2 }, flag: 'yin:annoyed' }),
    ],
  },
];
