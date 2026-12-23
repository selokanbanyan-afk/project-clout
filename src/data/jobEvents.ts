// ─────────────────────────────────────────────────────────────
// JOB EVENTS (Milestone 4 addition, Dec 14: "each job should have
// its own collection and variety"). Each card belongs to one job
// (`job`) and can only play after a shift of that job, through the
// job check in game/events.ts (jobCheck), not the general chance pool.
// Money is scaled to the job's pay. PLACEHOLDER WRITING.
// SAFE TO EXPERIMENT with any text, size, amount or weight.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
const job = (j: string, e: Omit<GameEvent, 'category' | 'job'>): GameEvent => ({ ...e, category: 'chance', job: j });

// ── Convenience-store shift ($35, anyone) ────────────────────
const STORE: GameEvent[] = [
  job('convenience-store', {
    id: 'store-slushie', mood: 'comedy', title: 'Slushie Machine Down Bad', cast: 'A slushie machine, clearly haunted', expression: 'Shocked',
    story: 'The slushie machine starts pouring on its own. Blue raspberry. Floor to ceiling. A customer already has the phone out.',
    choices: [
      ch('Film it yourself', '"pov: minimum wage" gets real numbers. Top comment: "the way you just STOOD there 😭". Your manager also sees it.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Your manager sees it first. "Not a great look for the brand." You mop until close and lose the shift pay.', change: { money: -35 }, size: { fans: 1 } } } }),
      ch('Mop it quietly', 'Your shoes are blue now. They will be blue at your funeral.', {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-famous-customer', mood: 'opportunity', title: '@nova.void Buys Gum', cast: '@nova.void (big name), sunglasses at night', expression: 'Shocked',
    story: '@nova.void walks in wearing sunglasses at 11pm and buys one pack of gum. Nobody else has clocked it.',
    choices: [
      ch('Ask for a selfie', '"sure babe, quick." The selfie does numbers. Comments: "HOW is this your shift 😭".', { size: { fans: 2 }, rolled: { bad: { outcome: 'She says no, then posts "cashiers be normal challenge (impossible)". Her fans find you by lunch.', size: { haters: 2 } } } }),
      ch('Play it cool', 'She notices you didn\'t ask. She follows you on the way out. Small, but real.', { size: { fans: 1 } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-3am-philosopher', mood: 'comedy', title: 'The 3am Philosopher', cast: 'A man holding one banana', expression: 'Smug',
    story: 'A man buying a single banana asks, "but are your followers REAL, though? Like, spiritually?" He is not leaving.',
    choices: [
      ch('Record the debate', 'You lose an argument to a man with a banana. Comments: "banana guy for president".', { size: { fans: 2, haters: 1 } }),
      ch('Ring up the banana', 'He leaves muttering "the algorithm is just a mirror, man". He might be right.', {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-fan-shoplifter', mood: 'trouble', trouble: 'Obsession', title: 'Your Fan Is Shoplifting', cast: 'A teen in your merch (you have no merch)', expression: 'Upset',
    story: 'A teen stuffing crisps into a hoodie freezes. "wait. WAIT. you\'re {player.handle}??" Their homemade shirt has your face on it.',
    choices: [
      ch('Report it properly', 'Fair and correct. Their group chat renames you "the narc".', { size: { haters: 1 } }),
      ch('Let them go', 'They post "my fave is literally SO nice irl". Your manager pulls the cameras.', { change: { money: -20 }, size: { fans: 1 }, rolled: { bad: { outcome: 'Your manager posts the footage in the staff chat: "thoughts?" Someone leaks it.', change: { money: -35, ...heat(6, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-scratch-card', mood: 'opportunity', title: 'Somebody\'s Winning Ticket', cast: 'A customer who forgot their ticket', expression: 'Delighted',
    story: 'A customer left a scratch card on the counter. It\'s a winner. Not life-changing. Not nothing.',
    choices: [
      ch('Chase them down', 'You sprint after them. They tip you. Someone films it: "real ones still exist".', { change: { money: 15 }, size: { fans: 1 } }),
      ch('Pocket it', 'Easy money. Your conscience leaves you a voice note at 3am.', { change: { money: 60 }, rolled: { bad: { outcome: 'The customer comes back with a cousin who "does law". You hand it over, plus an apology.', change: { money: -10, ...heat(4, 'Legal') } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-tiktok-manager', mood: 'comedy', title: 'Darren Wants to Go Viral', cast: 'Your manager, Darren, 52', expression: 'Upset',
    story: 'Darren wants the store "on the Flaunts" and wants you dancing by the hot dog roller. "We\'re a family here." He has choreography.',
    choices: [
      ch('Do the dance', 'It\'s so bad it goes around. "not darren in the background 💀". You are tagged forever.', { size: { fans: 2, haters: 1 } }),
      ch('Politely refuse', 'Darren does it himself. It does better than your last post.', {}),
    ],
  }),
];

// ── Waiting tables ($40, anyone) ─────────────────────────────
const WAITER: GameEvent[] = [
  job('waiting-tables', {
    id: 'strange-customer', mood: 'comedy', title: 'The Guy in the Cape', cast: 'A customer in a cape', expression: 'Shocked',
    story: 'A customer in a cape orders "the usual". You\'ve never seen him before. "You know what I mean."',
    choices: [
      ch('Call the manager', 'Order restored. Tip: zero.', {}),
      ch('Film it for content', 'It goes a little viral. "cape guy is HIM". Cape guy disagrees.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'Cape guy has 400K followers and a lawyer. He posts your face: "this is who serves you".', change: heat(10, 'Legal'), size: { fans: -2, haters: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-proposal', mood: 'opportunity', title: 'A Proposal at Table Six', cast: 'A nervous man and a ring in a soufflé', expression: 'Happy',
    story: 'Table six is proposing. The ring is in the soufflé. The soufflé is collapsing. You have ten seconds.',
    choices: [
      ch('Save the soufflé', 'You carry it like a bomb disposal expert. She says yes. They tag you.', { change: { money: 30 }, size: { fans: 1 } }),
      ch('Film the moment', 'Gorgeous footage. Then she says no. Comments: "NOT THE SOUFFLÉ 💀". Year\'s most-shared rejection.', { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'They ask you to take it down. You don\'t. "filming a man\'s worst day is crazy" tops the replies.', change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: 'She says yes, then asks you to film the wedding. Paid.', change: { money: 80 }, size: { fans: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-exposure', mood: 'trouble', trouble: 'Outrage', title: '"I\'ll Pay in Exposure"', cast: 'A creator with 2,000 followers and a ring light', expression: 'Upset',
    story: 'A creator finishes three courses and says, "I can give you a shoutout instead?" He has 2,000 followers. You have more.',
    choices: [
      ch('Make him pay', 'He pays, then posts a rant about "hostile service". It flops. Mostly.', { size: { haters: 1 } }),
      ch('Expose him instead', 'You post the receipt. "ratio + pay your bill" wins the day. His friends are not amused.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-critic', mood: 'trouble', trouble: 'Burnout', title: 'The Food Critic', cast: 'A critic who only eats beige food', expression: 'Shocked',
    story: 'A famous critic is at table two. Your manager hisses, "no pressure, but this is everything". The kitchen is on fire. Slightly.',
    choices: [
      ch('Give it everything', 'Perfect service. The review names you. You need a nap the length of a weekend.', { change: { money: 40, ...heat(6, 'Burnout') }, size: { fans: 1 } }),
      ch('Normal service', 'The review says "the waiter was present". Fair.', {}),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-tray', mood: 'comedy', title: 'The Tray Drop', cast: 'Eleven glasses, briefly airborne', expression: 'Shocked',
    story: 'You drop a full tray in a silent restaurant. Every head turns. A child claps.',
    choices: [
      ch('Take a bow', 'The room applauds. Someone uploads it with opera music. "the BOW 😭".', { size: { fans: 1 } }),
      ch('Blame the floor', 'The floor is innocent and everybody knows it.', { change: { money: -15 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-recognised', mood: 'trouble', trouble: 'Obsession', title: 'Table Four Knows You', cast: 'Four superfans and a birthday cake', expression: 'Shocked',
    story: 'Table four booked "because you work here". They brought a cake with your face on it. "Eat it! Eat your face!"',
    choices: [
      ch('Eat the cake', 'Iconic. Deeply odd. They post it everywhere with the restaurant tagged.', { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch('Keep it professional', 'They tip politely, then leave one star: "too humble tbh".', { size: { fans: -1 } }),
    ],
  }),
];

// ── Factory shift ($75, 2 slots, anyone) ─────────────────────
const FACTORY: GameEvent[] = [
  job('factory', {
    id: 'factory-asmr', mood: 'opportunity', title: 'Conveyor Belt ASMR', cast: 'A conveyor belt that sounds amazing', expression: 'Delighted',
    story: 'Your machine makes a weirdly satisfying click-thunk. Your phone is in your pocket. Phones are not allowed.',
    choices: [
      ch('Record ten seconds', '"why is this so satisfying". Factory ASMR has a new member.', { size: { fans: 2 }, rolled: { bad: { outcome: '"Quick sync about phones?" A written warning and an unpaid break.', change: { money: -30, ...heat(4, 'Legal') } } } }),
      ch('Follow the rules', 'You keep your job and your sanity. Just about.', {}),
    ],
  }),
  job('factory', {
    id: 'factory-overtime', mood: 'trouble', trouble: 'Burnout', title: 'Overtime Again', cast: 'A supervisor with a clipboard', expression: 'Upset',
    story: '"Quick favour. Can you hang back for a double? Time and a half." Your eyes are already closing.',
    choices: [
      ch('Take the double', 'Good money. You fall asleep on the bus and wake up four towns away.', { change: { money: 60, ...heat(8, 'Burnout') } }),
      ch('Go home', 'You sleep twelve hours. Your skin sends a thank-you card.', { change: { heat: -3 } }),
    ],
  }),
  job('factory', {
    id: 'factory-coworker-fan', mood: 'comedy', title: 'Big Tony Is a Fan', cast: 'Big Tony, forklift operator, softie', expression: 'Happy',
    story: 'Big Tony, who has never spoken, shows you his phone. He has liked every post you\'ve made. "How do you do the lip liner thing."',
    choices: [
      ch('Do a makeover', 'Big Tony looks incredible. "TONY MOTHER".', { size: { fans: 2 }, flag: 'friend:tony' }),
      ch('Keep it secret', 'Tony nods once. Your secret is safe. His likes continue, silently.', {}),
    ],
  }),
  job('factory', {
    id: 'factory-safety', mood: 'trouble', trouble: 'Legal', title: 'The Safety Inspector', cast: 'A safety inspector who has seen your videos', expression: 'Shocked',
    story: 'The inspector has watched your "day in my life: factory edition". It shows three safety violations. One of them is you.',
    choices: [
      ch('Delete the video', 'Gone. Your fans ask "where did the factory vlog go??" The inspector nods slowly.', { size: { fans: -1 } }),
      ch('Argue it\'s satire', 'It isn\'t, and the inspector writes a report saying so.', { change: { money: -50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('factory', {
    id: 'factory-lunch', mood: 'comedy', title: 'The Break-Room Fridge War', cast: 'A passive-aggressive sticky note', expression: 'Smug',
    story: 'Someone ate your lunch. Again. The fridge has a new note: "SOME PEOPLE." It\'s a war now.',
    choices: [
      ch('Post the saga', '"Who Ate My Lunch, part 1". Comments: "i NEED part 2".', { size: { fans: 1 }, rolled: { bad: { outcome: 'The thief is the supervisor\'s nephew. Your hours get "restructured".', change: { money: -40 } }, unique: { outcome: 'The thief confesses on camera, holding a cake. Factory content gold.', size: { fans: 3 } } } }),
      ch('Bring two lunches', 'The thief eats both. You respect it, a little.', { change: { money: -10 } }),
    ],
  }),
  job('factory', {
    id: 'factory-defect', mood: 'opportunity', title: 'The Defect Bin', cast: 'A bin of slightly wrong products', expression: 'Delighted',
    story: 'The factory is tossing a bin of "defects". They look completely fine. Your supervisor shrugs: "take whatever."',
    choices: [
      ch('Unbox them online', '"factory rejects haul". Comments: "where can i get these" (nowhere).', { size: { fans: 1 } }),
      ch('Sell them on', 'A bit of cash. One buyer complains the left one is slightly bigger.', { change: { money: 50 } }),
    ],
  }),
];

// ── Boutique shift ($30, Fashion) ────────────────────────────
const BOUTIQUE: GameEvent[] = [
  job('boutique-shift', {
    id: 'boutique-sasha', mood: 'trouble', trouble: 'Outrage', title: '{rival} Comes Shopping', cast: '{rival.handle} (rival)', expression: 'Smug',
    story: '{rival.handle} walks in, sunglasses on: "Help me find something original? If you know what that is, babe."',
    choices: [
      ch('Serve {rival.him} perfectly', 'Flawless service. {rival.She} buys nothing. You win, morally.', { change: { heat: -2 } }),
      ch('Style {rival.him} badly', '{rival.She} posts the look. {rival.His} fans: "who did this to you 💀". They find out who.', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 }, flag: 'feud:sasha' }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-tags-on', mood: 'trouble', trouble: 'Legal', title: 'The "Unworn" Dress', cast: 'A customer with a "worn once" dress', expression: 'Upset',
    story: '"It\'s unworn." The dress smells like a club and sheds glitter. You saw her wear it on Flaunt on Saturday.',
    choices: [
      ch('Refuse the return', '"Get me someone ELSE." A queue forms. Your manager backs you.', { size: { haters: 1 } }),
      ch('Post her Flaunt', 'Her own post, next to the receipt. "the RECEIPTS 😭"', { change: heat(8, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-window', mood: 'opportunity', title: 'Style the Window', cast: 'Two naked mannequins and a deadline', expression: 'Delighted',
    story: 'The window stylist quit. Your manager: "You\'re into fashion, right? Great. One hour." Two mannequins stare at you.',
    choices: [
      ch('Go bold', 'People stop on the street to photograph it. One tags you: "who let them cook".', { size: { fans: 2 }, rolled: { bad: { outcome: 'An older lady says the window "looks like it\'s going through something". Your manager agrees.', change: { money: -15 } }, unique: { outcome: 'A trend account names it "window of the week". You\'re the window person now.', size: { fans: 3 }, flag: 'job:window-stylist' } } }),
      ch('Keep it classic', 'Tasteful. Nobody notices, including you.', { change: { money: 10 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-steal-fit', mood: 'comedy', title: '"I Want What You\'re Wearing"', cast: 'A customer pointing at you', expression: 'Smug',
    story: '"Your fit. All of it. Where?" Half of it is from this shop. The other half is from a skip.',
    choices: [
      ch('Sell the look', 'You sell everything on the rail. Commission hits different.', { change: { money: 25 } }),
      ch('Tell the truth', '"Skip, mostly." The shop\'s most-shared story. "skip core era".', { size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-dressing-room', mood: 'trouble', trouble: 'Obsession', title: 'Someone in the Dressing Room', cast: 'A fan, hiding behind the curtain', expression: 'Shocked',
    story: 'A fan has been in dressing room three for two hours "trying on things you\'ve worn". Everything. Twice.',
    choices: [
      ch('Ask them to leave', 'They leave crying, then post a one-star review of you. Specifically you.', { size: { fans: -1 } }),
      ch('Take a photo', 'Sweet moment. They also now know your shift times.', { change: heat(8, 'Obsession'), size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-discount', mood: 'opportunity', title: 'Staff Discount Day', cast: 'A rail of 70% off', expression: 'Delighted',
    story: 'Staff discount day. 70% off. The jacket you\'ve stared at for a month is right there. So is your whole paycheck.',
    choices: [
      ch('Buy the jacket', 'It\'s perfect. Your bank app sends a judgemental ping.', { change: { money: -30 }, size: { fans: 1 } }),
      ch('Just look', 'You walk past it twice. It\'s gone the next day. You will think about it often.', {}),
    ],
  }),
];

// ── Paid photoshoot ($400, Rising, Beloved/Relatable) ────────
const PHOTOSHOOT: GameEvent[] = [
  job('paid-photoshoot', {
    id: 'shoot-diva-photographer', mood: 'trouble', trouble: 'Burnout', title: 'Marco Is a Genius (Ask Him)', cast: 'A photographer known only as "Marco"', expression: 'Upset',
    story: '"Give me sad. But chic. Like you remembered something, but expensive." It\'s hour five. Shot 400.',
    choices: [
      ch('Push through', 'The final photo is incredible. You remember something sad, for real.', { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch('Call a break', 'Marco sulks: "the light was PERFECT." The light changes. You leave on time.', { change: { money: -50 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-retouch', mood: 'trouble', trouble: 'Outrage', title: 'Where Did Your Ears Go?', cast: 'The final photos, and your new waist', expression: 'Shocked',
    story: 'The brand\'s photos are out. Your waist is half its size and your ears are gone. Top comment: "bestie where are your EARS".',
    choices: [
      ch('Post the original', 'Brave, and the comments love it. The brand does not.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The brand emails "per our agreement…" and keeps part of your fee.', change: { money: -150, ...heat(6, 'Legal') }, size: { fans: 1 } } } }),
      ch('Say nothing', 'Silence reads as a yes. "so they just approved this??" trends a little.', { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-bts', mood: 'opportunity', title: 'Behind the Scenes', cast: 'A bored intern with a phone', expression: 'Delighted',
    story: 'The intern has been filming between shots. You doing the worm to stay warm is the best content of the day.',
    choices: [
      ch('Post the BTS', '"the worm >>> the campaign". Sorry, photos.', { size: { fans: 2 } }),
      ch('Ask them to delete', '"Yeah, totally, deleted." The intern has a cloud backup.', {}),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-late-payment', mood: 'trouble', trouble: 'Legal', title: 'The Invoice Is "Processing"', cast: 'An accounts department that doesn\'t answer', expression: 'Upset',
    story: 'Your fee from the last shoot hasn\'t landed. Accounts: "It\'s in the system! :)" It has been in the system for a month.',
    choices: [
      ch('Chase it politely', '"Per my last email…" It finally lands, minus a "processing fee".', { change: { money: -40 } }),
      ch('Name them publicly', 'Unpaid creators flood the replies: "THEM TOO??" The money lands in an hour. So does their lawyer.', { change: heat(10, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-wardrobe-fail', mood: 'comedy', title: 'Wardrobe Malfunction', cast: 'A zip with a death wish', expression: 'Shocked',
    story: 'The zip on the hero outfit snaps. The stylist is in the bathroom. You have a stapler and a dream.',
    choices: [
      ch('Staple it', 'It holds. Mostly. The photos are great from the front.', { change: { money: 40 } }),
      ch('Wear it backwards', 'Accidental genius. The client wants the backwards version for the campaign.', { size: { fans: 1 }, rolled: { bad: { outcome: 'The client "isn\'t feeling it". Reshoot, unpaid.', change: { money: -100 } }, unique: { outcome: 'The brand names the piece after you. Royalties: tiny. Ego: enormous.', change: { money: 100 }, size: { fans: 2 } } } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-landmark', mood: 'trouble', trouble: 'Legal', title: 'Nobody Got a Permit', cast: 'A production manager, sweating', expression: 'Upset',
    story: 'The client picked a famous landmark. Nobody got a permit. Security is walking over. Marco: "Ignore them. Keep shooting."',
    choices: [
      ch('Walk away', 'You leave. The client is annoyed, the shoot moves indoors, and nobody gets fined.', { change: { money: -50 } }),
      ch('Keep shooting', 'The photos are stunning. The fine has your name on it too.', { change: heat(10, 'Legal'), size: { fans: 2 } }),
    ],
  }),
];

// ── Lookbook shoot ($900, Influencer, Fashion) ───────────────
const LOOKBOOK: GameEvent[] = [
  job('lookbook-shoot', {
    id: 'lookbook-designer-tantrum', mood: 'trouble', trouble: 'Burnout', title: 'The Designer Has Left the Building', cast: 'A designer, mid-meltdown', expression: 'Shocked',
    story: 'The designer storms out yelling "the lighting is LYING to me". Everyone turns to you, the only one with a ring light and a plan.',
    choices: [
      ch('Direct the shoot', 'You save the day. The designer comes back and posts "my vision 🙏".', { change: { money: 150, ...heat(8, 'Burnout') }, size: { fans: 1 } }),
      ch('Wait it out', 'Four hours later, the designer returns calm. Your evening does not return.', { change: heat(4, 'Burnout') }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-couture', mood: 'comedy', title: 'The Dress Has a Bodyguard', cast: 'A dress with its own security guard', expression: 'Shocked',
    story: 'The dress is worth more than your parents\' house. It has a bodyguard. You just sneezed.',
    choices: [
      ch('Pose like royalty', 'You are flawless. The bodyguard nods once. From him, that\'s a standing ovation.', { size: { fans: 2 } }),
      ch('Post a sneak peek', '"OH MY GOD??" Huge hype. The embargo was very clear about this.', { size: { fans: 3 }, rolled: { bad: { outcome: 'The brand pulls your fee. Then a lawyer\'s letter: "per section 4.2…"', change: { money: -400, ...heat(12, 'Legal') }, size: { fans: 1 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-editor', mood: 'opportunity', title: 'An Editor on Set', cast: 'A magazine editor who blinks very slowly', expression: 'Happy',
    story: 'A magazine editor watches from the back. She hasn\'t spoken. She has blinked twice. Twice is a lot for her.',
    choices: [
      ch('Introduce yourself', '"We\'ll see." In editor, that is a yes.', { size: { fans: 2 }, flag: 'contact:editor', rolled: { bad: { outcome: '"Oh, I know who you are." She does not mean it nicely.', size: { haters: 1 } } } }),
      ch('Let the work talk', 'You serve. She leaves a card on your chair. It just says "call".', { size: { fans: 1 }, flag: 'contact:editor' }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-real-fur', mood: 'trouble', trouble: 'Outrage', title: 'That Fur Is Real', cast: 'A coat that used to be several animals', expression: 'Upset',
    story: 'The last look is a coat. You check the label. It is very, very real fur. The internet will find out. It always does.',
    choices: [
      ch('Refuse the look', 'The brand grumbles. It leaks that you said no. Comments: "a moral queen actually".', { change: { money: -200 }, size: { fans: 2 } }),
      ch('Wear it anyway', 'Paid in full. The lookbook drops. Quote posts: "be so fr right now".', { change: { money: 200, ...heat(12, 'Outrage') }, size: { fans: -1, haters: 3 } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-other-model', mood: 'trouble', trouble: 'Outrage', title: 'The Other Model', cast: 'A model with 9M followers and no chill', expression: 'Smug',
    story: 'The other model keeps "accidentally" stepping into your light. "Oops, sorry babe!" Her 9M followers are watching her story.',
    choices: [
      ch('Out-pose her', 'The photographer picks your shots. Her story: "some people are SO desperate lol".', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch('Make her a friend', 'You share snacks. She tags you: "my new bestie 🫶". Nine million people see you.', { size: { fans: 2 }, rolled: { bad: { outcome: 'She tags you as "the only nice one" in a story roasting everyone else. You\'re implicated.', size: { haters: 2 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-afterparty', mood: 'opportunity', title: 'The Wrap Party', cast: 'Fashion people and tiny food', expression: 'Delighted',
    story: 'Wrap party. Fashion people, tiny food, and a DJ who only plays one song. Everyone important is here, briefly.',
    choices: [
      ch('Network all night', 'Three new contacts and blisters on both feet.', { change: heat(6, 'Burnout'), size: { fans: 2 } }),
      ch('Leave early', 'You leave without saying bye. People ask "wait where did they go". Mystique is free.', { size: { fans: 1 } }),
    ],
  }),
];


// ── Reputation jobs (Milestone 5) ────────────────────────────
const CHARITY: GameEvent[] = [
  job('charity-drive', {
    id: 'charity-mayor', mood: 'opportunity', title: 'The Mayor Shows Up', cast: 'The mayor, and two photographers', expression: 'Happy',
    story: 'The mayor arrives for a photo op and plants himself next to you, because you\'re the only one who looks good on camera.',
    choices: [
      ch('Pose with the mayor', 'Local news runs it. Your aunt shares it four times.', { size: { fans: 2 } }),
      ch('Keep serving soup', 'The cameras catch you ignoring the mayor for soup. Comments: "priorities ✅".', { size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-donation-box', mood: 'comedy', title: 'Nobody Is Donating', cast: 'A donation box shaped like a sad dog', expression: 'Upset',
    story: 'Nobody is donating. The box is shaped like a sad dog. You could do a bit.',
    choices: [
      ch('Do a dog voice', '"pwease donate." Donations triple. You are "the dog voice person" now.', { size: { fans: 2 } }),
      ch('Donate yourself', 'You put in $20. The box looks slightly less sad.', { change: { money: -20 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-clout-accusation', mood: 'trouble', trouble: 'Outrage', title: '"Doing Charity for Clout"', cast: 'An anon with a magnifying-glass avatar', expression: 'Upset',
    story: 'An anon posts: "not them volunteering for content 🙄". You haven\'t posted about it once. Until now, apparently.',
    choices: [
      ch('Stay quiet', 'Someone replies "they literally never posted it??" The anon deletes.', { size: { fans: 1 } }),
      ch('Post a defence', 'Now you\'ve posted about it. The anon quote-posts: "proved my point".', { change: heat(4, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-old-lady', mood: 'opportunity', title: 'The Lady With the Knitted Scarves', cast: 'A 94-year-old knitting machine', expression: 'Delighted',
    story: 'An old lady has knitted 300 scarves. "Could you make them go... viral? Is that the word?" It is the word.',
    choices: [
      ch('Feature her scarves', 'Sold out in an hour. "protect her 😭". She sends you a scarf.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Resellers buy them all and triple the price. She\'s confused; the comments blame you.', size: { haters: 1 } }, unique: { outcome: 'A fashion brand wants her scarves. She asks you to negotiate. You do.', change: { money: 200 }, size: { fans: 2 } } } }),
      ch('Buy one yourself', 'It\'s itchy. You wear it anyway.', { change: { money: -15 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-burnout', mood: 'trouble', trouble: 'Burnout', title: 'Too Many Good Causes', cast: 'Your calendar, now entirely charity', expression: 'Upset',
    story: 'Every cause in town wants you now. You said yes to all of them. You haven\'t slept since Tuesday.',
    choices: [
      ch('Say no to some', 'Hard, but healthy. One cause posts "thanks to those who CAN show up 🙂".', { change: { heat: -4 } }),
      ch('Keep saying yes', 'Saint-like. Exhausted. Your fans adore you; your lower back does not.', { change: heat(8, 'Burnout'), size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-sasha-shows-up', mood: 'comedy', title: '{rival} Volunteers Too', cast: '{rival.handle} (rival), holding a ladle', expression: 'Smug',
    story: '{rival} turns up with a film crew. {rival.She} serves one bowl of soup eleven times. "Again. From the left."',
    choices: [
      ch('Ignore {rival.him}, keep working', 'The crowd notices who\'s actually working.', { size: { fans: 2 } }),
      ch('Film {rival.him} filming', 'Comments: "take 11 of serving soup LMAOOO". Petty, and it works.', { change: heat(4, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
];

const FESTIVAL: GameEvent[] = [
  job('festival-crew', {
    id: 'festival-backstage', mood: 'opportunity', title: 'Backstage With the Headliner', cast: 'A headliner who wants snacks', expression: 'Delighted',
    story: 'You hand the headliner a sandwich. "Thanks, uh... what\'s your name?" They might even remember it.',
    choices: [
      ch('Ask for a photo', 'Yes! "HOW is this your job". It travels.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Security takes your phone. "No photos. It was in the briefing." Shift unpaid.', change: { money: -60 } } } }),
      ch('Play it cool', 'From the stage: "sandwich person, I love you". The crowd screams it back.', { size: { fans: 1 } }),
      ch('Enter the dance-off', 'The crowd is chanting for a dance-off. Open in Action → Special.', { opensSpecial: 'dance-off' }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-mud', mood: 'comedy', title: 'The Mud', cast: 'Mud, everywhere, forever', expression: 'Upset',
    story: 'It rained. The festival is a swamp now. You lost a shoe. The shoe is gone. Let it go.',
    choices: [
      ch('Film the mud saga', 'Comments: "the shoe is in a better place now 🙏". Suffering content does numbers.', { size: { fans: 2 } }),
      ch('Buy new boots', 'Festival boots cost festival prices.', { change: { money: -45 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-lost-kid', mood: 'opportunity', title: 'A Lost Kid', cast: 'A small child holding a very large balloon', expression: 'Happy',
    story: 'A kid is lost near your gate. The balloon is bigger than the kid. "Where\'s mum?"',
    choices: [
      ch('Help find the parents', 'Reunited in ten minutes. The parents recognise you and post a thank-you.', { size: { fans: 2 } }),
      ch('Call security', 'Correct procedure. The kid gives you the balloon as payment.', {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-fan-mob', mood: 'trouble', trouble: 'Obsession', title: 'Recognised at the Gate', cast: 'A crowd of your followers, in festival glitter', expression: 'Shocked',
    story: '"OMG IT\'S YOU." Followers spot you checking wristbands. A queue forms, not for the festival. For you.',
    choices: [
      ch('Do quick selfies', 'Fun, chaotic, and the real queue is chanting "MOVE".', { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch('Stay on the job', 'Professional. One fan posts "they were kinda cold ngl".', { size: { fans: -1 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-overtime', mood: 'trouble', trouble: 'Burnout', title: 'The 18-Hour Shift', cast: 'A crew boss with a megaphone', expression: 'Upset',
    story: 'The night crew didn\'t show. The boss, via megaphone, a foot away: "DOUBLE PAY. TILL FOUR."',
    choices: [
      ch('Stay till 4am', 'Double pay. Your ears ring for a week.', { change: { money: 110, ...heat(8, 'Burnout') } }),
      ch('Go home', 'You sleep. The festival survives without you.', {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-stage-dive', mood: 'comedy', title: 'The Stage Dive', cast: 'A singer, mid-air', expression: 'Shocked',
    story: 'A singer stage-dives straight at you. You are not a crowd. You are one person holding a clipboard.',
    choices: [
      ch('Catch them', 'You catch them. Barely. "clipboard kid deserves a raise".', { size: { fans: 3 }, rolled: { bad: { outcome: 'You don\'t. Nobody\'s hurt, but "clipboard fail 💀" follows you for a week.', size: { fans: 1, haters: 2 } } } }),
      ch('Dodge', 'Self-preservation. The singer lands on a bean bag. The bean bag is the real hero.', {}),
    ],
  }),
];

const FLYER: GameEvent[] = [
  job('flyer-promo', {
    id: 'flyer-what-app', mood: 'comedy', title: 'What Does the App Do?', cast: 'A curious grandmother', expression: 'Shocked',
    story: '"Dear, what does this app do?" You realise you have no idea. The flyer just says "WIN BIG".',
    choices: [
      ch('Make something up', '"It\'s for... recipes?" She downloads it on the spot. You feel terrible.', { change: heat(3, 'Legal') }),
      ch('Admit you don\'t know', 'She gives you a sweet and says, "Get a real job, love."', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-police', mood: 'trouble', trouble: 'Legal', title: 'An Officer Reads the Flyer', cast: 'A police officer, reading slowly', expression: 'Upset',
    story: 'An officer reads the flyer. Reads it again. Looks at you. "So. Who do you work for?"',
    choices: [
      ch('Hand over the flyers', 'Confiscated. No fine, and no pay for today.', { change: { money: -60 } }),
      ch('Talk your way out', 'Smooth. Maybe too smooth. "Name?" They write it down.', { change: heat(8, 'Legal'), rolled: { bad: { outcome: 'They don\'t buy it. A fine, and your name in a report.', change: { money: -150, ...heat(10, 'Legal') } } } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-fan-spots', mood: 'trouble', trouble: 'Outrage', title: 'A Follower Spots You', cast: 'A follower with their phone already out', expression: 'Shocked',
    story: 'A follower films you handing out sketchy flyers. Caption: "so THIS is how bestie pays rent 😭".',
    choices: [
      ch('Lean into it', 'You stitch it: "rent won\'t pay itself." Edgier fans eat it up.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch('Ask for deletion', 'They don\'t. Part two: "they asked me to delete 💀".', { size: { haters: 2 } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-boss-bonus', mood: 'opportunity', title: 'The Boss Has a Bonus', cast: 'A man in sunglasses, indoors, at night', expression: 'Smug',
    story: 'Your "boss": "You\'re a natural, kid. Post the app on your page and there\'s a little something extra."',
    choices: [
      ch('Post the app', 'Cash bonus. Your comments: "were u hacked" "blink twice".', { change: { money: 150, ...heat(8, 'Legal') }, size: { haters: 2 } }),
      ch('Flyers only', 'He respects it. Sort of. "Boring," he says, and pays you.', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rain', mood: 'comedy', title: 'Flyers in the Rain', cast: 'A soggy stack of paper', expression: 'Upset',
    story: 'It rains. Your flyers are papier-mâché now. The man in sunglasses texts: "still need those out today 👍".',
    choices: [
      ch('Make art from them', 'A soggy flyer sculpture. One comment calls it "late-stage commentary".', { size: { fans: 1 } }),
      ch('Bin them and leave', 'You get paid anyway. The man in sunglasses never checks.', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rival-gang', mood: 'trouble', trouble: 'Obsession', title: 'The Other Flyer Crew', cast: 'A rival flyer crew with matching jackets', expression: 'Shocked',
    story: '"This is OUR corner." The rival flyer crew has matching jackets. You have a lanyard.',
    choices: [
      ch('Move corners', 'Peaceful. Less foot traffic, same pay.', {}),
      ch('Stand your ground', 'A stand-off. Mostly glaring. Filmed: "turf war but flyers".', { change: heat(6, 'Obsession'), size: { fans: 1, haters: 1 } }),
    ],
  }),
];

const CASINO: GameEvent[] = [
  job('casino-promo', {
    id: 'casino-big-win', mood: 'opportunity', title: 'The Big Win (Staged)', cast: 'A casino marketer with a script', expression: 'Smug',
    story: '"So you win big. With our money. On camera. Keep it if you post." The marketer slides over a script.',
    choices: [
      ch('Film the fake win', 'Money in your pocket. "HOW do you always win??" They believe it.', { change: { money: 300, ...heat(10, 'Legal') }, size: { haters: 1 }, rolled: { bad: { outcome: 'A watchdog account posts a frame-by-frame: "it was staged btw". It\'s everywhere, for the wrong reasons.', change: { money: 300, ...heat(16, 'Legal') }, size: { fans: -2, haters: 3 } } } }),
      ch('Refuse the script', 'They pay the base rate and mutter "so much for authenticity".', {}),
    ],
  }),
  job('casino-promo', {
    id: 'casino-young-fans', mood: 'trouble', trouble: 'Outrage', title: '"Kids Follow You"', cast: 'A parents\' group with a petition', expression: 'Upset',
    story: 'A parents\' group notices half your audience is teenagers, and you\'re promoting a casino app.',
    choices: [
      ch('Add age warnings', 'A good step. Replies: "bit late for that, no?"', { change: { heat: -3 }, size: { fans: -1 } }),
      ch('Ignore the petition', 'The petition grows. So does the press coverage.', { change: heat(10, 'Outrage'), size: { haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-vip', mood: 'opportunity', title: 'The VIP Invitation', cast: 'A velvet rope and a man with a clipboard', expression: 'Delighted',
    story: 'The casino invites you to a VIP night. Free chips. Free drinks. Free regret, available later.',
    choices: [
      ch('Go and gamble', 'You play with house chips. Some nights you win.', { moneyRange: [-500, 1_500], change: heat(6, 'Legal') }),
      ch('Go, don\'t gamble', 'You eat the free food and network. Classy.', { size: { fans: 1 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-regulator', mood: 'trouble', trouble: 'Legal', title: 'A Letter From the Regulator', cast: 'A very official envelope', expression: 'Shocked',
    story: 'The gambling regulator writes to you personally. The letter has three appendices. And a deadline.',
    choices: [
      ch('Hire a lawyer', 'Expensive, effective, boring.', { change: { money: -400, heat: -6 } }),
      ch('Post the letter', 'Your edgy fans: "they\'re SCARED of you". The regulator is not scared.', { change: heat(14, 'Legal'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-fan-lost-money', mood: 'trouble', trouble: 'Outrage', title: 'A Fan Lost Their Rent', cast: 'A fan\'s DM, long and sad', expression: 'Upset',
    story: 'A DM: "i used your code and lost my rent. not mad at you. just wanted you to know." That\'s worse.',
    choices: [
      ch('Send them money', 'You cover their rent quietly. It\'s the right thing.', { change: { money: -250, heat: -4 } }),
      ch('Call it their choice', 'Technically true. The screenshot goes public.', { change: heat(10, 'Outrage'), size: { fans: -2, haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-slot-machine', mood: 'comedy', title: 'The Slot Machine Likes You', cast: 'A slot machine with too many lights', expression: 'Shocked',
    story: 'Mid-filming, a real slot machine pays out a real jackpot. Marketing is screaming. Legal is just staring.',
    choices: [
      ch('Keep the jackpot', 'Real money. Also a very suspicious clip. "yeah ok 🙄" tops the replies.', { moneyRange: [200, 2_000], change: heat(8, 'Legal') }),
      ch('Donate it', 'Wholesome! From a casino promo! Comments: "i\'m so confused but proud".', { change: { heat: -4 }, size: { fans: 2 } }),
    ],
  }),
];

// ── Milestone 6: the four new niche jobs (PLACEHOLDER writing, six cards each, as M4 asks) ──
const OPEN_MIC: GameEvent[] = [
  job('open-mic', {
    id: 'openmic-crowd-work', mood: 'opportunity', title: 'Crowd Work Gold', cast: 'A couple on their first date, front row', expression: 'Delighted',
    story: '"So how long have you two been together?" "...About forty minutes." The whole room leans in.',
    choices: [
      ch('Work the crowd', 'You play matchmaker. They kiss. The room loses it.', { size: { fans: 2 }, rolled: { bad: { outcome: 'They break up on the spot. "you killed comedy".', size: { haters: 1 } } } }),
      ch('Leave them be', 'Later, a DM: "second date booked. ty".', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-bomb', mood: 'trouble', trouble: 'Burnout', title: 'Total Silence', cast: 'Forty people, one cough', expression: 'Upset',
    story: 'Nothing lands. Not one laugh. Someone coughs and it gets the biggest reaction of the night.',
    choices: [
      ch('Joke about bombing', '"The cough is killing more than me." You survive.', { size: { fans: 1 } }),
      ch('Cut the set short', 'You leave early and eat chips in the car. In silence.', { change: heat(4, 'Burnout') }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-heckler', mood: 'trouble', trouble: 'Outrage', title: 'The Heckler', cast: 'A man who paid for one drink and wants value', expression: 'Smug',
    story: 'Halfway through your best bit, a man up front yells "SAY SOMETHING FUNNY". Someone is filming.',
    choices: [
      ch('Roast him back', 'The room explodes. "he will never recover 💀". It travels.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'The roast lands too hard. It travels with the caption "comedian bullies fan".', change: heat(10, 'Outrage'), size: { haters: 2 } } } }),
      ch('Bring him on stage', 'He freezes. You win by doing nothing. Comedy.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-scout', mood: 'opportunity', title: 'A Scout in the Back', cast: 'Someone in a blazer, taking notes', expression: 'Delighted',
    story: 'The host whispers, "Festival scout\'s in tonight. You\'re next. No pressure." There is pressure.',
    choices: [
      ch('Do the new material', 'Risky. Fresh. The scout writes something down.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The new joke dies on stage. The scout writes one word. It\'s "no".', size: { haters: 1 } }, unique: { outcome: 'The scout books you for a showcase. Pay and fans.', change: { money: 120 }, size: { fans: 3 } } } }),
      ch('Do the safe bit', 'It works, like it always does. The scout nods once.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-stolen', mood: 'trouble', trouble: 'Legal', title: 'They Did Your Bit', cast: 'The comic before you, doing your joke', expression: 'Shocked',
    story: 'The comic before you does your joke. Word for word. With better timing, which hurts more.',
    choices: [
      ch('Call it out online', 'Comedy Flaunt picks sides. "receipts??"', { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch('Write a better one', 'You scribble a new tag on a napkin. It kills.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-mic', mood: 'comedy', title: 'The Mic Dies', cast: 'One very old microphone', expression: 'Upset',
    story: 'The mic cuts out mid-punchline. Forty people watch your mouth move in silence.',
    choices: [
      ch('Mime the rest', 'An accidental mime set. "funnier on mute".', { size: { fans: 2 } }),
      ch('Shout it', 'The back row hears it. The front row hears it twice.', {}),
    ],
  }),
];

const NET_CAFE: GameEvent[] = [
  job('internet-cafe', {
    id: 'netcafe-lan', mood: 'opportunity', title: 'LAN Night', cast: 'Thirty players and too many energy drinks', expression: 'Happy',
    story: 'The owner lets you host Friday LAN night. Thirty players, one prize: a $20 gift card. Tensions are high.',
    choices: [
      ch('Stream the finals', 'Your commentary is chaos. "caster of the year fr".', { size: { fans: 2 } }),
      ch('Play in it yourself', 'You lose in round one to a twelve-year-old who types "ez".', { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-rage', mood: 'trouble', trouble: 'Outrage', title: 'Keyboard Thrown', cast: 'A regular who lost a ranked match', expression: 'Shocked',
    story: 'A regular loses a ranked match and launches his keyboard across the room. Keys everywhere. Someone filmed it.',
    choices: [
      ch('Post the clip', '"the spacebar had a family 😭". He is not happy about it.', { change: heat(5, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch('Sweep up the keys', 'You find the W key under a chair a week later.', {}),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-pro', mood: 'opportunity', title: 'A Pro on PC 7', cast: 'A pro player on a losing streak', expression: 'Upset',
    story: 'A pro is practising on PC 7 and getting destroyed. "Yo, is this mouse broken?" It is not.',
    choices: [
      ch('Offer a tip', 'He takes it. He wins. He follows you.', { size: { fans: 2 }, rolled: { bad: { outcome: '"Who asked?" His chat finds you within the hour.', size: { haters: 2 } } } }),
      ch('Swap his mouse', 'You hand him the "pro" mouse from the drawer. Same mouse. He wins anyway.', { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-outage', mood: 'trouble', trouble: 'Burnout', title: 'The Wi-Fi Goes Down', cast: 'Twenty-two angry regulars', expression: 'Shocked',
    story: 'The whole café drops offline mid-tournament. Twenty-two heads turn. "BRO."',
    choices: [
      ch('Fix it on stream', 'You narrate the router reboot like a sports final. People actually watch.', { change: heat(4, 'Burnout'), size: { fans: 2 } }),
      ch('Give out free snacks', 'Peace, bought with crisps.', { change: { money: -25 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-cheater', mood: 'trouble', trouble: 'Legal', title: 'A Cheater', cast: 'A kid with suspicious software', expression: 'Smug',
    story: 'You spot a kid running cheats. He whispers, "Fifty-fifty on the prize if you didn\'t see anything."',
    choices: [
      ch('Report him', 'The organisers thank you publicly.', { size: { fans: 1 } }),
      ch('Take the split', 'Easy money. Until the clip surfaces.', { change: { money: 60, ...heat(8, 'Legal') }, rolled: { bad: { outcome: 'That night: "staff took a BRIBE??"', change: heat(14, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-retro', mood: 'comedy', title: 'The Retro Corner', cast: 'An ancient arcade machine', expression: 'Happy',
    story: 'The owner finds an arcade machine in the back. It still works. It eats coins like a pet.',
    choices: [
      ch('Speedrun it', 'You set a café record. The leaderboard is a sticky note.', { size: { fans: 1 } }),
      ch('Film the coin-eater', '"this machine ate $40, no remorse" does numbers.', { size: { fans: 2 } }),
    ],
  }),
];

const STREET_FOOD: GameEvent[] = [
  job('street-food-stall', {
    id: 'streetfood-rain', mood: 'trouble', trouble: 'Burnout', title: 'Rain All Day', cast: 'The sky, holding a grudge', expression: 'Upset',
    story: 'It rains all shift. Two customers. One of them only wanted directions.',
    choices: [
      ch('Film a rain vlog', 'Steam, rain and soup. "my comfort video now".', { size: { fans: 1 } }),
      ch('Close early', 'You lose the afternoon takings.', { change: { money: -20 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-recipe', mood: 'opportunity', title: 'Grandma Knows Better', cast: 'A grandmother who says you are doing it wrong', expression: 'Smug',
    story: 'An old woman watches you cook. "No. No no no. Move. My mother made it like this."',
    choices: [
      ch('Let her cook', 'She takes over the stall. The queue doubles. Comments: "GRANDMA SUPREMACY".', { size: { fans: 2 } }),
      ch('Politely decline', 'She tuts and buys two anyway.', { change: { money: 10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-critic', mood: 'trouble', trouble: 'Outrage', title: 'The Critic Orders', cast: 'A food critic with one eyebrow raised', expression: 'Smug',
    story: 'A food critic orders the special. She takes one bite and starts typing. Fast.',
    choices: [
      ch('Ask what she thinks', 'She tells you. In detail. On camera.', { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: 'The review calls the stall "a dare". "i\'d still eat there tbh".', change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: 'She calls it "the best thing in the city". Queues form.', change: { money: 80 }, size: { fans: 3 } } } }),
      ch('Comp her dessert', 'Bribery is a strong word. She takes it.', { change: { money: -10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-tourists', mood: 'opportunity', title: 'A Coach of Tourists', cast: 'Forty tourists and one guide', expression: 'Delighted',
    story: 'A tour coach parks right in front of the stall. Forty people, all hungry, all filming.',
    choices: [
      ch('Serve them all', 'You sell out. Forty phones post your stall.', { change: { money: 70 }, size: { fans: 2 } }),
      ch('Do a cooking show', 'You\'re on the tour now: "on your left, a legend".', { size: { fans: 2 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-inspector', mood: 'trouble', trouble: 'Legal', title: 'The Inspector', cast: 'A health inspector with a clipboard', expression: 'Shocked',
    story: 'A health inspector shows up unannounced. The fridge thermometer is reading something creative.',
    choices: [
      ch('Show everything', 'Honesty. A small fine and a pass.', { change: { money: -30 } }),
      ch('Distract with samples', 'She does not take samples. "Noted." She takes notes.', { change: heat(8, 'Legal'), rolled: { bad: { outcome: 'A warning notice goes on the stall. Customers post it: "ummm 😬".', change: heat(12, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-gull', mood: 'comedy', title: 'The Seagull', cast: 'One seagull, very bold', expression: 'Shocked',
    story: 'A seagull lands on the counter and takes a whole wrap. It holds eye contact the entire time.',
    choices: [
      ch('Film the heist', '"the gull ATE and left no crumbs". It outperforms you.', { size: { fans: 2 } }),
      ch('Chase it', 'You lose the seagull and your hat.', {}),
    ],
  }),
];

const GYM: GameEvent[] = [
  job('gym-front-desk', {
    id: 'gym-transformation', mood: 'opportunity', title: 'A Transformation Story', cast: 'A member who lost 30 kilos', expression: 'Delighted',
    story: 'A member shows you a photo from a year ago. "Could we tell my story on your page? I think it might help someone."',
    choices: [
      ch('Make the video', 'A real story, told kindly. Comments: "crying at the gym desk rn".', { size: { fans: 2 } }),
      ch('Keep it private', '"Thanks for asking first. Seriously."', { change: { heat: -2 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-influencer-clash', mood: 'trouble', trouble: 'Obsession', title: 'Tripod Wars', cast: 'Two gym creators, one squat rack', expression: 'Shocked',
    story: 'Two creators set up tripods at the same squat rack. "I was here first." "I literally booked it." Members are queuing.',
    choices: [
      ch('Set a filming rota', 'Order restored. One of them posts that you\'re "literally the gym police".', { size: { fans: 1, haters: 1 } }),
      ch('Film the standoff', 'Comments: "tripod at dawn". Viral-ish. Both of them hate you now.', { change: heat(5, 'Obsession'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-mirror-filmer', mood: 'trouble', trouble: 'Obsession', title: 'Filming in the Changing Room', cast: 'A gym-goer with a phone and no shame', expression: 'Upset',
    story: '"Someone\'s filming in the changing room. Are you gonna do something?" Everyone looks at you.',
    choices: [
      ch('Ban him, politely', 'The members cheer. He rants about you from the car park.', { size: { fans: 1, haters: 1 } }),
      ch('Ignore it', 'Someone posts about the gym. And about you "just standing there".', { change: heat(6, 'Obsession'), size: { haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-6am', mood: 'comedy', title: 'The 6am Regular', cast: 'A man who has never missed a 6am', expression: 'Delighted',
    story: 'The 6am regular brings you a protein bar every day. Today: "Could I be in one of your videos? Just once?"',
    choices: [
      ch('Make him the star', '"Meet Gary, 71, never missed a day." "protect gary".', { size: { fans: 2 } }),
      ch('Thank him kindly', 'Gary is content. Gary is always content.', {}),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-guru', mood: 'trouble', trouble: 'Legal', title: 'The Shake Salesman', cast: 'A man selling "miracle" shakes by the lockers', expression: 'Smug',
    story: 'A man is selling unlabelled shakes by the lockers. "Ten percent for you if you don\'t see me, yeah?"',
    choices: [
      ch('Show him the door', 'Your manager gives you a silent thumbs up.', { size: { fans: 1 } }),
      ch('Take the cut', 'Easy money. For now.', { change: { money: 50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-burnout', mood: 'trouble', trouble: 'Burnout', title: 'Double Shift', cast: 'Your manager, apologetic', expression: 'Upset',
    story: 'Your manager: "Evening person called in sick. Any chance you could stay? Team player energy!"',
    choices: [
      ch('Stay', 'Extra pay. Tired legs.', { change: { money: 30, ...heat(5, 'Burnout') } }),
      ch('Go home', 'You rest. The gym survives.', { change: { heat: -2 } }),
    ],
  }),
];

export const JOB_EVENTS: GameEvent[] = [...STORE, ...WAITER, ...FACTORY, ...BOUTIQUE, ...PHOTOSHOOT, ...LOOKBOOK, ...CHARITY, ...FESTIVAL, ...FLYER, ...CASINO, ...OPEN_MIC, ...NET_CAFE, ...STREET_FOOD, ...GYM];
