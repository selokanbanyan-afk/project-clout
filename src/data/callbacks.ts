// ─────────────────────────────────────────────────────────────
// CALLBACKS (v0.9, ADR-078): past choices come back. Some choices
// leave a flag behind ("loan:shark"). CALLBACKS says which card that
// flag brings back and how many days later. The card says why it is
// here (`because`), so the player sees that the choice mattered.
//
// To add one: give a choice a `flag`, write a card in CALLBACK_EVENTS,
// and add a line to CALLBACKS. Each comes back once.
// Rules: game/events.ts bookCallbacks. PLACEHOLDER WRITING.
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
    id: 'shark-collects', trouble: 'Legal', title: 'The Shark Collects', cast: 'A loan shark, a big man in a lovely suit', expression: 'Shocked', sticky: true,
    because: 'You called a loan shark', story: 'He is waiting on your step with two coffees. One is for you. "Friends pay friends back," he says. "With interest."',
  }, [
    ch('Pay him', 'He counts it twice, thanks you, and compliments your curtains. You buy new locks.', { change: { money: -120 }, share: { money: -0.2 } }),
    ch('Ask for a week', '"Of course." He writes something in a very small book.', { change: heat(6, 'Legal'), followUp: 'shark-returns', followUpDays: 7 }),
  ]),
  card({
    id: 'shark-returns', trouble: 'Legal', title: 'One Week Later', cast: 'A loan shark, a big man in a lovely suit', expression: 'Upset', sticky: true,
    because: 'You asked the shark for a week', story: 'No coffee this time. The small book is open. The number in it has grown.',
  }, [
    ch('Pay the new number', 'It hurts. He closes the book. It is, somehow, the kindest sound you have heard all month.', { change: { money: -250 }, share: { money: -0.3 } }),
    ch('Advertise his business', '"Fast cash, no questions." Your fans have questions. So does a detective.', { change: heat(18, 'Legal'), size: { haters: 2 } }),
  ]),
  card({
    id: 'family-candles', title: 'Family Wants a Favour', cast: 'Two aunties with a box of candles', expression: 'Shocked',
    because: 'Your family paid your debts', story: 'Your aunties have started a candle business. The scents are Soup, Grandad and Tuesday. "You have all those followers, dear."',
  }, [
    ch('Promote the candles', 'You light Tuesday on camera. It sells out. Nobody can explain it.', { size: { fans: 2 }, rolled: { bad: { outcome: 'You light Grandad on camera. Comments: "are they ok". The aunties are delighted anyway.', size: { fans: -1, haters: 1 } } } }),
    ch('Buy the whole box', 'You are square with your family. Your home smells of Soup until spring.', { change: { money: -80, heat: -4 } }),
  ]),
  card({
    id: 'yin-parcel', trouble: 'Legal', title: 'Yin Wants His Favour', cast: 'Yin, and a parcel that ticks', expression: 'Upset',
    because: 'Yin cleared your debt', story: '"Take this across town," says Yin. "Do not shake it. Do not film it. Definitely do not name it."',
  }, [
    ch('Carry the parcel', 'It was a clock. For his grandmother. She gives you a biscuit.', { change: heat(4, 'Legal'), size: { fans: 1 }, rolled: { bad: { outcome: 'It was forty fake handbags and a clock. A street camera gets your good side.', change: heat(16, 'Legal'), size: { haters: 2 } } } }),
    ch('Pay him off', 'Yin weighs the envelope in one paw. "We never met," he says, waving goodbye.', { change: { money: -150 } }),
  ]),
  card({
    id: 'yin-unlucky-box', trouble: 'Burnout', title: 'An Unlucky Box', cast: 'A box that hums', expression: 'Shocked',
    because: 'You turned Yin down', story: 'Yin said your next box "might be unlucky". There is a box on your step. You did not order a box. It is humming.',
  }, [
    ch('Open it on camera', 'It is a tiny karaoke machine, already singing. The internet demands a full concert.', { size: { fans: 3 }, rolled: { bad: { outcome: 'Glitter. All of it. You will find some at your retirement party.', change: heat(8, 'Burnout'), size: { fans: 1 } } } }),
    ch('Apologise to Yin', 'He accepts, along with $40. The humming stops at once. You don\'t ask.', { change: { money: -40 } }),
  ]),
  card({
    id: 'pigeon-returns', title: 'The Pigeon Is Back', cast: 'One extremely confident pigeon, and its flock', expression: 'Delighted',
    because: 'You made a pigeon famous', story: 'Your mascot is on the windowsill. It has brought eleven friends. They are standing in height order. They have clearly rehearsed.',
  }, [
    ch('Film the whole flock', 'Twelve pigeons, one catwalk, zero crumbs left. Your biggest post in weeks.', { size: { fans: 3 }, feedPost: 'they rehearsed. i did nothing. credit to the birds 🐦' }),
    ch('Just feed them', 'You put the phone away and sit with them. It is the calmest hour of your year.', { change: { heat: -10 } }),
  ]),
  card({
    id: 'editor-calls', title: 'The Editor Calls', cast: 'A magazine editor, on her third espresso', expression: 'Delighted',
    because: 'You met an editor', story: '"I need a face for page nine by tonight," she says. "Somebody else\'s face fell through. Don\'t ask."',
  }, [
    ch('Do the shoot', 'Page nine becomes page one when the cover star misses a flight. That\'s you. On a cover.', { change: heat(6, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: 'Page nine is an article called "People We Found". Your name is spelled three ways.', change: heat(6, 'Burnout'), size: { fans: 1 } } } }),
    ch('Ask for a fee', '"Finally, a professional." She pays, and prints a very small photo.', { change: { money: 180 }, size: { fans: 1 } }),
  ]),
  card({
    id: 'competitor-calls', trouble: 'Legal', title: 'They Remembered Your Price', cast: 'A brand rep with a bigger budget', expression: 'Smug',
    because: 'You told a competitor your price', story: 'The other brand is back, with your exact price on a cheque and a very innocent smile. "Your contract doesn\'t say anything about hats."',
  }, [
    ch('Wear their hat', 'Your contract does say something about hats. Page nineteen. The cheque had already cleared.', { change: { money: 260, ...heat(10, 'Legal') } }),
    ch('Tell your sponsor', 'Loyalty! Your sponsor cries on the phone and posts about you twice.', { change: { heat: -4 }, size: { fans: 2 } }),
  ]),
  card({
    id: 'face-on-a-bus', trouble: 'Legal', title: 'Your Face Is on a Bus', cast: 'A tourist with a photo of a bus', expression: 'Shocked',
    because: 'You signed away your face', story: 'A tourist stops you, shaking. Back home your face is on every bus. Also a yoghurt. Also, they think, a bank.',
  }, [
    ch('Greet your public', 'You record a hello in a language you don\'t speak. A whole country follows you back.', { size: { fans: 3 }, rolled: { bad: { outcome: 'Your hello turns out to be a very rude word. A whole country is laughing. Most of them kindly.', size: { fans: 1, haters: 2 } } } }),
    ch('Buy your face back', 'A lawyer, a stamp and a long call. Your face is yours again. The yoghurt keeps the smile.', { change: { money: -140, heat: -8 } }),
  ]),
  card({
    id: 'tony-wedding', title: 'Big Tony Has a Date', cast: 'Big Tony, in a suit that is losing', expression: 'Happy',
    because: 'You gave Tony a makeover', story: 'Tony is a best man on Saturday. He has one suit, one tie and no idea. "You\'re the only stylist I trust," he says. You are not a stylist.',
  }, [
    ch('Style him properly', 'Tony gives the speech of his life. Forty forklift drivers follow you before the cake.', { change: { money: -40 }, size: { fans: 3 } }),
    ch('Just cheer him on', 'He goes in the small suit. It splits during the first dance. He sends you the video himself, proud.', { size: { fans: 1 } }),
  ]),
  card({
    id: 'noodle-special', title: 'The Influencer, Extra Spicy', cast: 'The noodle man, owner of a noodle shop', expression: 'Delighted',
    because: 'You found the noodle man', story: 'Your dish is his best seller. He wants to make it hotter. He would like you to try the first bowl. He has put out a fire extinguisher.',
  }, [
    ch('Eat it live', 'You cry, you sweat, you finish it. "INFLUENCER DOWN" trends for an hour.', { change: heat(5, 'Burnout'), size: { fans: 3 }, rolled: { bad: { outcome: 'You last four seconds and drink from a vase. The clip is very short and very popular.', change: heat(5, 'Burnout'), size: { fans: 1, haters: 1 } } } }),
    ch('Ask for the mild', 'He looks at you for a long time. He makes the mild. He cuts you in on the sales.', { change: { money: 90 } }),
  ]),
  card({
    id: 'designer-show', title: 'The Zip Tie Show', cast: 'A design student, now with an assistant', expression: 'Delighted',
    because: 'You modelled for a student', story: 'The zip tie student has a real show, a real venue and one empty spot at the end. "It has to be you. The finale weighs nine kilos."',
  }, [
    ch('Walk the finale', 'You clatter down the runway like cutlery in love. Standing ovation.', { change: heat(5, 'Burnout'), size: { fans: 3 } }),
    ch('Watch from the front', 'You clap in all the right places and get photographed doing it.', { size: { fans: 1 } }),
  ]),
  card({
    id: 'window-rival', title: 'The Window Across the Street', cast: 'A shop manager with binoculars', expression: 'Smug',
    because: 'You became the window person', story: 'The shop opposite has copied your window. Same pose, same scarf, better lighting. Your old manager calls you, breathing hard.',
  }, [
    ch('Restyle it tonight', 'By morning yours has a moving part. There is a crowd. Someone brought a chair.', { change: { money: 70, ...heat(4, 'Burnout') }, size: { fans: 2 } }),
    ch('Style theirs too', 'Both shops pay you. Neither knows. You wave at yourself across the street.', { change: { money: 150, ...heat(6, 'Outrage') }, rolled: { bad: { outcome: 'Both managers turn up to thank you. At the same time.', change: heat(10, 'Outrage'), size: { haters: 1 } } } }),
  ]),
  card({
    id: 'street-interview-again', title: 'Rate My Fit, the Rematch', cast: 'A street interviewer with a bigger microphone', expression: 'Smug',
    because: 'You\'re a regular on Rate My Fit', story: '"Our favourite guest!" Today\'s question is harder: "Whose outfit on this street is the worst?" Everyone on the street has stopped walking.',
  }, [
    ch('Say your own', 'The street applauds. An old man shakes your hand and won\'t let go.', { change: { heat: -4 }, size: { fans: 2 } }),
    ch('Point at someone', 'You point. It\'s a mannequin. Legend.', { size: { fans: 3 }, rolled: { bad: { outcome: 'You point. He is on his way to a funeral.', change: heat(12, 'Outrage'), size: { fans: -1, haters: 2 } } } }),
  ]),
  card({
    id: 'villain-booking', trouble: 'Outrage', title: 'Booked as the Villain', cast: 'A theatre manager with a cape', expression: 'Smug',
    because: 'You leaned into being the villain', story: 'The town pantomime needs somebody the audience already boos. "No rehearsal needed," says the manager, holding up the cape.',
  }, [
    ch('Take the cape', 'Two hundred children boo you with real joy. Their parents ask for photos.', { change: { money: 120, ...heat(4, 'Outrage') }, size: { fans: 2, haters: 1 } }),
    ch('Play the hero instead', 'Nobody buys it for the first act. By the end, one kid is crying and three haters are clapping.', { change: { heat: -8 }, size: { haters: -1 }, rolled: { bad: { outcome: 'They boo the hero. They boo the horse. It is a long show.', size: { haters: 1 } } } }),
  ]),
  card({
    id: 'redemption-tested', trouble: 'Outrage', title: 'Somebody Kept Screenshots', cast: 'A podcaster with a folder', expression: 'Upset',
    because: 'You promised to do better', story: 'A podcaster has every bad thing you ever posted, printed, in a folder, with tabs. "So. Have you changed?"',
  }, [
    ch('Read them out yourself', 'You read all forty. By the ninth you\'re both laughing. The redemption is, annoyingly, real.', { change: { heat: -14 }, size: { fans: 2, haters: -1 } }),
    ch('Walk out', 'The empty chair gets its own fan account.', { change: heat(8, 'Outrage'), size: { haters: 2 } }),
  ]),
  card({
    id: 'receipt-customer-back', title: 'It WAS You', cast: 'The customer from your first shift', expression: 'Shocked',
    because: 'You told a customer it wasn\'t you', story: 'The customer from day one walks up holding a phone and a printed photo of your ear. "I knew it. I KNEW it. The ears match."',
  }, [
    ch('Fine, it was me', 'They scream. They hug you. They tell everyone they were right, and that you are lovely.', { size: { fans: 2 } }),
    ch('Deny the ear', 'You have a twin now. The twin already has four hundred followers.', { size: { fans: 1, haters: 1 } }),
  ]),
  card({
    id: 'receipt-for-sale', title: 'The Receipt Is for Sale', cast: 'The customer from your first shift', expression: 'Shocked',
    because: 'You signed a receipt "{yacht}"', story: 'The receipt you signed on day one is in an auction. One loaf, one milk, one "{yacht}". The bidding is at $90.',
  }, [
    ch('Sign fifty more', 'The price crashes, you sell all fifty, and a collector writes you a very cross poem.', { change: { money: 110 }, size: { haters: 1 } }),
    ch('Bid on it yourself', 'You win. You frame it. "they bought their own receipt 😭" does better than most of your posts.', { change: { money: -95 }, size: { fans: 3 } }),
  ]),
  // Booked by the choice itself (followUp), not by a flag.
  card({
    id: 'permit-letter', trouble: 'Legal', title: 'The Letter Arrives', cast: 'A courier holding one long envelope', expression: 'Upset',
    because: 'You filmed without a permit', story: 'The council has written. There are nine pages, a diagram of you, and an invoice.',
  }, [
    ch('Pay the invoice', 'Paid, stamped, filed. The diagram is quite flattering. You keep the diagram.', { change: { money: -70 } }),
    ch('Read it out loud', 'You do all nine pages in a dramatic voice. The council would like you to stop. Your fans would not.', { change: heat(9, 'Legal'), size: { fans: 2 } }),
  ]),
];
