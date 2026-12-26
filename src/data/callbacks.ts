// ─────────────────────────────────────────────────────────────
// CALLBACKS (v0.9, ADR-078): past choices come back. Some choices
// leave a flag behind ("loan:shark"). CALLBACKS says which card that
// flag brings back and how many days later. The card says why it is
// here (`because`), so the player sees that the choice mattered.
//
// To add one: give a choice a `flag`, write a card in CALLBACK_EVENTS,
// and add a line to CALLBACKS. Each comes back once.
// Rules: game/events.ts bookCallbacks. Writing: docs/WRITING_GUIDE.md.
// SAFE TO EXPERIMENT with any text, size or number of days.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
const card = (e: Omit<GameEvent, 'category' | 'choices'>, choices: EventChoice[]): GameEvent => ({ category: 'stat', ...e, choices });

/** A flag, the card it brings back, and how many days after the choice. */
export type Callback = { flag: string; event: string; days: number };

export const CALLBACKS: Callback[] = [
  { flag: 'loan:shark', event: 'shark-collects', days: 5 },
  { flag: 'favour:family', event: 'family-candles', days: 7 },
  { flag: 'favour:yin', event: 'yin-parcel', days: 6 },
  { flag: 'yin:annoyed', event: 'yin-unlucky-box', days: 4 },
  { flag: 'mascot:pigeon', event: 'pigeon-returns', days: 5 },
  { flag: 'contact:editor', event: 'editor-calls', days: 4 },
  { flag: 'contact:competitor', event: 'competitor-calls', days: 4 },
  { flag: 'contract:face', event: 'face-on-a-bus', days: 6 },
  { flag: 'friend:tony', event: 'tony-wedding', days: 6 },
  { flag: 'friend:noodle-man', event: 'noodle-special', days: 5 },
  { flag: 'friend:designer', event: 'designer-show', days: 7 },
  { flag: 'job:window-stylist', event: 'window-rival', days: 5 },
  { flag: 'regular:street-interview', event: 'street-interview-again', days: 7 },
  { flag: 'arc:villain', event: 'villain-booking', days: 6 },
  { flag: 'arc:redemption', event: 'redemption-tested', days: 6 },
  // Day 1's receipt (flags starting "story:" are kept with the story).
  { flag: 'story:saidNo', event: 'receipt-customer-back', days: 9 },
  { flag: 'story:ownedTheMeme', event: 'receipt-for-sale', days: 9 },
];

/** The callback a flag brings, if any. */
export function callbackFor(flag: string | undefined): Callback | undefined {
  return flag ? CALLBACKS.find((c) => c.flag === flag) : undefined;
}

export const CALLBACK_EVENTS: GameEvent[] = [
  card({
    id: 'shark-collects', trouble: 'Legal', title: 'The loan shark wants paying', cast: 'A loan shark, a big man in a suit', expression: 'Shocked', sticky: true,
    because: 'You borrowed from a loan shark', story: 'The loan shark who cleared your debt is at your door. "You\'ve had your money. Now I\'d like mine, with interest." Can you pay today?',
  }, [
    ch('Pay him', 'He takes what you owe plus a share of your cash, and he leaves. You don\'t owe him anything now.', { change: { money: -120 }, share: { money: -0.2 } }),
    ch('Ask for a week', 'He agrees, but he\'s not happy. He\'ll be back in seven days and the price will be higher.', { change: heat(6, 'Legal'), followUp: 'shark-returns', followUpDays: 7 }),
  ]),
  card({
    id: 'shark-returns', trouble: 'Legal', title: 'The loan shark is back', cast: 'A loan shark, a big man in a suit', expression: 'Upset', sticky: true,
    because: 'You asked the loan shark for a week', story: 'The week you asked for is over. The loan shark is back at your door, and you owe him more than before.',
  }, [
    ch('Pay what you owe', 'It costs you a lot more than it would have last week. But you\'re finished with him.', { change: { money: -250 }, share: { money: -0.3 } }),
    ch('Advertise his loans', 'You post about his loans instead of paying. People are angry that you\'d send fans to him, and the police ask you about it.', { change: heat(18, 'Legal'), size: { haters: 2 } }),
  ]),
  card({
    id: 'family-candles', title: 'Your family wants a favour', cast: 'Two aunties with a box of candles', expression: 'Shocked',
    because: 'Your family paid your debt', story: 'Your two aunties helped pay your debt. Now they\'ve started selling homemade candles. "You have all those followers, dear. Could you show them?"',
  }, [
    ch('Promote the candles', 'You light one on camera and talk about your aunties. People love it and follow you for more like that.', { size: { fans: 2 }, rolled: { bad: { outcome: 'You read their advert word for word and it sounds stiff. Some fans are tired of adverts and leave. Your aunties are still pleased.', size: { fans: -1, haters: 1 } } } }),
    ch('Buy the whole box', 'You spend $80 on candles and nobody has to see an advert. Your aunties say you\'re even.', { change: { money: -80, heat: -4 } }),
  ]),
  card({
    id: 'yin-parcel', trouble: 'Legal', title: 'Yin wants his favour', cast: 'Yin, the cat from the mystery van, and a parcel', expression: 'Upset',
    because: 'Yin paid your debt', story: 'Yin, the cat from the mystery van, wants the favour you owe him. "Take this parcel across town. Don\'t open it and don\'t film it." He won\'t say what\'s inside.',
  }, [
    ch('Deliver the parcel', 'The woman who opens the door is a fan. She posts a photo with you and a few people follow. You still don\'t know what was in the parcel.', { change: heat(4, 'Legal'), size: { fans: 1 }, rolled: { bad: { outcome: 'The parcel was full of fake designer bags, and a street camera filmed you delivering it. The clip gets out and people are angry.', change: heat(16, 'Legal'), size: { haters: 2 } } } }),
    ch('Pay him off', 'You give Yin $150 and he finds someone else. You don\'t owe him anything now.', { change: { money: -150 } }),
  ]),
  card({
    id: 'yin-unlucky-box', trouble: 'Burnout', title: 'A box you didn\'t order', cast: 'A box on your doorstep', expression: 'Shocked',
    because: 'You fell out with Yin', story: 'There\'s a box on your doorstep that you didn\'t order. It\'s from Yin, the cat from the mystery van, and you two aren\'t on good terms. It might be a trick.',
  }, [
    ch('Open it on camera', 'It\'s a karaoke machine, and it works. You sing a song on camera and the video brings in a lot of new fans.', { size: { fans: 3 }, rolled: { bad: { outcome: 'It\'s full of glitter and it goes everywhere. You get a few new fans from the video and spend the whole night cleaning.', change: heat(8, 'Burnout'), size: { fans: 1 } } } }),
    ch('Apologise to Yin', 'You leave the box closed, say sorry and give Yin $40. He takes the box away and you\'re on good terms again.', { change: { money: -40 } }),
  ]),
  card({
    id: 'pigeon-returns', title: 'The pigeon is back', cast: 'The pigeon from your photo, with a flock', expression: 'Delighted',
    because: 'You made a pigeon famous', story: 'The pigeon that walked into your photo and became a hit with your followers is on your windowsill. This time it\'s brought a flock. People still ask about it.',
  }, [
    ch('Film the whole flock', 'Your fans are delighted to see it again. The video gets shared a lot and many new people follow you.', { size: { fans: 3 }, feedPost: 'you asked for the pigeon. it came back and brought friends 🐦' }),
    ch('Just feed them', 'You leave your phone inside and feed them for an hour. You feel much calmer.', { change: { heat: -10 } }),
  ]),
  card({
    id: 'editor-calls', title: 'A last-minute photo shoot', cast: 'A magazine editor in a hurry', expression: 'Delighted',
    because: 'You met a magazine editor', story: 'The magazine editor you met comes to find you. "Someone cancelled and I need a photo for tonight. Can you do it now?" You\'d have to rush.',
  }, [
    ch('Do the shoot', 'It\'s a tiring evening, but they use your photo on the cover. A lot of people see it and follow you.', { change: heat(6, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: 'It\'s a tiring evening and your photo ends up small, near the back, with your name spelled wrong. A few readers still find you.', change: heat(6, 'Burnout'), size: { fans: 1 } } } }),
    ch('Ask for a fee', 'She agrees to pay you $180. The photo is small, but a few readers follow you.', { change: { money: 180 }, size: { fans: 1 } }),
  ]),
  card({
    id: 'competitor-calls', trouble: 'Legal', title: 'The other brand is back', cast: 'A brand rep with a bigger budget', expression: 'Smug',
    because: 'Another brand knows your price', story: 'While you were under contract with a sponsor, a competing brand tried to hire you. They\'re back with $260 if you wear their hat in a post. Your sponsor wouldn\'t like it.',
  }, [
    ch('Wear their hat', 'They pay you $260. Your sponsor sees the post and warns you that it breaks your contract.', { change: { money: 260, ...heat(10, 'Legal') } }),
    ch('Tell your sponsor', 'Your sponsor is glad you told them and thanks you in a post. Their followers come to see who you are.', { change: { heat: -4 }, size: { fans: 2 } }),
  ]),
  card({
    id: 'face-on-a-bus', trouble: 'Legal', title: 'Your face is on a bus', cast: 'A tourist with a photo of a bus', expression: 'Shocked',
    because: 'You signed away your face', story: 'You once signed a contract that let a brand use your face anywhere. A tourist shows you a photo: you\'re on the side of every bus in their city. "Are you famous?"',
  }, [
    ch('Film a hello', 'You record a greeting for the people back in their city. It gets shared there and a lot of them follow you.', { size: { fans: 3 }, rolled: { bad: { outcome: 'You try to say hello in their language and say something rude by mistake. Some people find it funny. More of them are offended.', size: { fans: 1, haters: 2 } } } }),
    ch('Buy your face back', 'You pay a lawyer $140 to end the contract. The brand can\'t use your face any more.', { change: { money: -140, heat: -8 } }),
  ]),
  card({
    id: 'tony-wedding', title: 'Tony needs a suit', cast: 'Big Tony, in a suit that is too small', expression: 'Happy',
    because: 'You gave Tony a makeover', story: 'Tony, the forklift driver you gave a makeover at the factory, is best man at a wedding on Saturday. His only suit is too small. "Can you help me again?"',
  }, [
    ch('Buy him a suit', 'You spend $40 on a second-hand suit that fits. Tony tells the whole wedding who helped him, and lots of the guests follow you.', { change: { money: -40 }, size: { fans: 3 } }),
    ch('Just cheer him on', 'He wears the small suit and it splits while he\'s dancing. He sends you the video and lets you post it. A few people follow you.', { size: { fans: 1 } }),
  ]),
  card({
    id: 'noodle-special', title: 'A spicier noodle dish', cast: 'The noodle man, owner of a noodle shop', expression: 'Delighted',
    because: 'You found the noodle man', story: 'The man who was eating noodles behind you in that photo owns a noodle shop, and he named a dish after you. Now he\'s made a much spicier version. Will you try it first?',
  }, [
    ch('Eat it live', 'You cry and sweat, but you finish the bowl. People love watching it and a lot of them follow you.', { change: heat(5, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: 'You give up after one bite and run for some milk. Some people laugh with you, and some say you were faking it.', change: heat(5, 'Burnout'), size: { fans: 1, haters: 1 } } } }),
    ch('Ask for the mild', 'He makes you a mild bowl and gives you $90, because your name has brought in so many customers.', { change: { money: 90 } }),
  ]),
  card({
    id: 'designer-show', title: 'A student\'s first show', cast: 'A design student with a clipboard', expression: 'Delighted',
    because: 'You modelled for a student', story: 'The design student you modelled for is having a first real fashion show. "You wore my first outfit. Will you wear the last one?" It\'s heavy and hard to walk in.',
  }, [
    ch('Walk the finale', 'It\'s hard work, but you make it to the end and people stand up to clap. Photos of you go everywhere and lots of people follow.', { change: heat(5, 'Burnout'), size: { fans: 3 } }),
    ch('Watch from the front', 'You clap for every outfit. A photo of you in the front row brings a few new fans.', { size: { fans: 1 } }),
  ]),
  card({
    id: 'window-rival', title: 'A shop copied your window', cast: 'A shop manager from the boutique', expression: 'Smug',
    because: 'Your shop window got famous', story: 'The shop window you styled at the boutique was so popular that the shop opposite has copied it. Your old manager is upset. "Can you make ours better by tomorrow?"',
  }, [
    ch('Restyle it tonight', 'You work late and get $70. By morning people are stopping to take photos, and some of them follow you.', { change: { money: 70, ...heat(4, 'Burnout') }, size: { fans: 2 } }),
    ch('Style both shops', 'You take $150 to work for both shops and don\'t tell either of them. It makes you a little nervous.', { change: { money: 150, ...heat(6, 'Outrage') }, rolled: { bad: { outcome: 'Both managers find out you worked for the other one. They complain about you online, and people call you dishonest.', change: heat(10, 'Outrage'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'street-interview-again', title: 'Another street interview', cast: 'A street interviewer with a microphone', expression: 'Smug',
    because: 'You\'re a regular on Rate My Fit', story: 'Rate My Fit, the street-style show you\'re a regular guest on, stops you again. "Who has the worst outfit on this street?" People nearby are listening.',
  }, [
    ch('Say your own', 'Everyone laughs, and nobody gets hurt. Viewers like you for it and follow you.', { change: { heat: -4 }, size: { fans: 2 } }),
    ch('Point at someone', 'You point at the interviewer, who laughs and agrees with you. It\'s the best clip of the week and brings in lots of fans.', { size: { fans: 3 }, rolled: { bad: { outcome: 'You point at a stranger, who looks really hurt. Viewers call you a bully and some of your fans leave.', change: heat(12, 'Outrage'), size: { fans: -1, haters: 2 } } } }),
  ]),
  card({
    id: 'villain-booking', trouble: 'Outrage', title: 'A job playing the villain', cast: 'A theatre manager holding a cape', expression: 'Smug',
    because: 'You leaned into being disliked', story: 'You decided to enjoy being disliked. Now a local theatre wants you as the villain in its family show. "The audience knows you already," says the manager.',
  }, [
    ch('Play the villain', 'You earn $120 and the children love booing you. Many parents follow you, but some people think you\'re a bad example.', { change: { money: 120, ...heat(4, 'Outrage') }, size: { fans: 2, haters: 1 } }),
    ch('Play the hero instead', 'People don\'t expect it, but you\'re good. Some of your haters come round to you and the arguments die down.', { change: { heat: -8 }, size: { haters: -1 }, rolled: { bad: { outcome: 'The audience boos you all the way through. A clip of it gets you more haters.', size: { haters: 1 } } } }),
  ]),
  card({
    id: 'redemption-tested', trouble: 'Outrage', title: 'Someone kept your old posts', cast: 'A podcaster with a folder', expression: 'Upset',
    because: 'You promised to do better', story: 'You told everyone you wanted to do better. A podcaster has printed your worst old posts and asks you, while recording, "Have you really changed?"',
  }, [
    ch('Read them out yourself', 'You read them out and say what you\'d do differently now. People believe you. New fans follow and some haters change their minds.', { change: { heat: -14 }, size: { fans: 2, haters: -1 } }),
    ch('Walk out', 'The podcast posts the clip of you leaving. People say it proves you haven\'t changed, and you get a lot more haters.', { change: heat(8, 'Outrage'), size: { haters: 2 } }),
  ]),
  card({
    id: 'receipt-customer-back', title: 'That customer was right', cast: 'The customer from your first shift', expression: 'Shocked',
    because: 'You told a customer it wasn\'t you', story: 'The customer from your first shift is back. You told them you weren\'t the person in the yacht clip, but now they\'ve found your account. "It WAS you. I knew it!"',
  }, [
    ch('Fine, it was me', 'They\'re so happy to be right. They post a photo with you and tell everyone you\'re lovely, and people follow you.', { size: { fans: 2 } }),
    ch('Deny it again', 'They post about it. Some people think it\'s funny and follow you. Others call you a liar.', { size: { fans: 1, haters: 1 } }),
  ]),
  card({
    id: 'receipt-for-sale', title: 'Your receipt is for sale', cast: 'The customer from your first shift', expression: 'Shocked',
    because: 'You signed a receipt "{yacht}"', story: 'The customer from your first shift is selling the receipt you signed "{yacht}". Someone has already offered $90 for it.',
  }, [
    ch('Sell your own', 'You sign a pile of receipts and make $110. The customer\'s one isn\'t worth much now, and people call you greedy.', { change: { money: 110 }, size: { haters: 1 } }),
    ch('Bid on it yourself', 'You pay $95 for your own receipt and post about it. People find it really funny and lots of them follow you.', { change: { money: -95 }, size: { fans: 3 } }),
  ]),
  // Booked by the choice itself (followUp), not by a flag.
  card({
    id: 'permit-letter', trouble: 'Legal', title: 'A fine from the council', cast: 'A courier with a letter', expression: 'Upset',
    because: 'You filmed without a permit', story: 'A council officer asked for your filming permit last week and you filmed anyway. Now a letter has arrived with a $70 fine.',
  }, [
    ch('Pay the fine', 'You pay the $70 and the council closes the case.', { change: { money: -70 } }),
    ch('Read it out loud', 'You read the letter on camera instead of paying. Fans enjoy it and new people follow, but the council is now taking it more seriously.', { change: heat(9, 'Legal'), size: { fans: 2 } }),
  ]),
];
