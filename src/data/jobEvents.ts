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
    id: 'store-slushie', mood: 'comedy', title: 'The Slushie Machine Has Opinions', cast: 'A slushie machine, possessed', expression: 'Shocked',
    story: 'The slushie machine starts dispensing on its own. Blue. Everywhere. A customer is already filming.',
    choices: [
      ch('Film it yourself', '"Day 400 of working retail" gets real numbers. Your manager also sees it.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Your manager sees it first. You mop until closing and lose the shift pay.', change: { money: -35 }, size: { fans: 1 } } } }),
      ch('Mop it quietly', 'Your shoes are blue now. Forever.', {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-famous-customer', mood: 'opportunity', title: 'A Big Creator Buys Gum', cast: '@nova.void (big name), in sunglasses', expression: 'Shocked',
    story: '@nova.void walks in wearing sunglasses at night and buys one pack of gum. Nobody else has noticed.',
    choices: [
      ch('Ask for a selfie', 'She says yes, unbothered. The selfie does numbers on your page.', { size: { fans: 2 }, rolled: { bad: { outcome: 'She says no and posts about "cashiers who can\'t be normal". Her fans find you.', size: { haters: 2 } } } }),
      ch('Play it cool', 'She notices you didn\'t ask. She follows you on the way out. Small, but real.', { size: { fans: 1 } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-3am-philosopher', mood: 'comedy', title: 'The 3am Philosopher', cast: 'A man holding one banana', expression: 'Smug',
    story: 'A man buying a single banana wants to discuss whether followers are real. He has thoughts. He has many thoughts.',
    choices: [
      ch('Record the debate', 'You lose the argument to a man with a banana. The internet loves him.', { size: { fans: 2, haters: 1 } }),
      ch('Ring up the banana', 'He leaves muttering "the algorithm is a mirror". He might be right.', {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-fan-shoplifter', mood: 'trouble', trouble: 'Obsession', title: 'Your Fan Is Shoplifting', cast: 'A teenager in your merch (you have no merch)', expression: 'Upset',
    story: 'A teenager stuffing crisps into a hoodie freezes: "wait, you\'re THE @handle??" They\'re wearing a homemade shirt with your face.',
    choices: [
      ch('Report it properly', 'Fair, and correct. Their group chat calls you a narc.', { size: { haters: 1 } }),
      ch('Let them go', 'They post "my fave is SO nice". Your manager checks the cameras.', { change: { money: -20 }, size: { fans: 1 }, rolled: { bad: { outcome: 'The manager posts the footage to the staff group. Someone leaks it.', change: { money: -35, ...heat(6, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-scratch-card', mood: 'opportunity', title: 'The Lucky Scratch Card', cast: 'A customer who forgot their ticket', expression: 'Delighted',
    story: 'A customer left a scratch card on the counter. It\'s a winner. Not huge. Not nothing.',
    choices: [
      ch('Chase them down', 'You sprint out after them. They tip you. Someone films the sprint, captioned "integrity".', { change: { money: 15 }, size: { fans: 1 } }),
      ch('Pocket it', 'Easy money. Your conscience sends you a voice note at 3am.', { change: { money: 60 }, rolled: { bad: { outcome: 'The customer comes back with a cousin who is a lawyer. You give it back, plus an apology.', change: { money: -10, ...heat(4, 'Legal') } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-tiktok-manager', mood: 'comedy', title: 'The Manager Wants a TikTok', cast: 'Your manager, Darren, 52', expression: 'Upset',
    story: 'Darren wants the store "on the TikToks" and wants you to dance by the hot dog roller. He has choreographed it.',
    choices: [
      ch('Do the dance', 'It\'s so bad it goes around. Darren is thrilled. You are tagged forever.', { size: { fans: 2, haters: 1 } }),
      ch('Politely refuse', 'Darren does it himself. It does better than your last post.', {}),
    ],
  }),
];

// ── Waiting tables ($40, anyone) ─────────────────────────────
const WAITER: GameEvent[] = [
  job('waiting-tables', {
    id: 'strange-customer', mood: 'comedy', title: 'The strange customer', cast: 'A customer in a cape', expression: 'Shocked',
    story: 'A customer in a cape orders "the usual" and refuses to say what that is.',
    choices: [
      ch('Call the manager', 'Order restored. Tip: zero.', {}),
      ch('Film it for content', 'It goes a bit viral. The cape guy is not thrilled.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'The cape guy has 400K followers and a lawyer. He posts your face.', change: heat(10, 'Legal'), size: { fans: -2, haters: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-proposal', mood: 'opportunity', title: 'A Proposal at Table Six', cast: 'A nervous man and a ring in a soufflé', expression: 'Happy',
    story: 'Table six is proposing. The ring is in the soufflé. The soufflé is collapsing. You have ten seconds.',
    choices: [
      ch('Save the soufflé', 'You deliver it like a ballerina. She says yes. They tag you.', { change: { money: 30 }, size: { fans: 1 } }),
      ch('Film the moment', 'Gorgeous footage. Then she says no. You now own the most viral rejection of the year.', { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'They ask you to take it down. You don\'t. The comments decide you\'re the villain.', change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: 'She says yes, then asks you to film the wedding. Paid.', change: { money: 80 }, size: { fans: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-exposure', mood: 'trouble', trouble: 'Outrage', title: '"I\'ll Pay in Exposure"', cast: 'A creator with 2,000 followers and a ring light', expression: 'Upset',
    story: 'A creator finishes a three-course meal and offers to pay "in exposure". He has 2,000 followers. You have more.',
    choices: [
      ch('Make him pay', 'He pays and posts a rant about "hostile service". It flops. Mostly.', { size: { haters: 1 } }),
      ch('Expose him instead', 'You post the receipt. The internet is on your side. His friends are not.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-critic', mood: 'trouble', trouble: 'Burnout', title: 'The Food Critic', cast: 'A critic who only eats beige food', expression: 'Shocked',
    story: 'A famous food critic is at table two. Your manager whispers "everything depends on you". The kitchen is on fire. Slightly.',
    choices: [
      ch('Give it everything', 'Perfect service. The review mentions you by name. You need a nap.', { change: { money: 40, ...heat(6, 'Burnout') }, size: { fans: 1 } }),
      ch('Normal service', 'The review says "the waiter seemed present". Fair.', {}),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-tray', mood: 'comedy', title: 'The Tray Drop', cast: 'Eleven glasses, briefly airborne', expression: 'Shocked',
    story: 'You drop a full tray in a silent restaurant. Every head turns. A child claps.',
    choices: [
      ch('Take a bow', 'The room applauds. Someone uploads it with dramatic music.', { size: { fans: 1 } }),
      ch('Blame the floor', 'The floor is innocent and everybody knows it.', { change: { money: -15 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-recognised', mood: 'trouble', trouble: 'Obsession', title: 'Table Four Knows You', cast: 'Four superfans and a birthday cake', expression: 'Shocked',
    story: 'Table four booked "because you work here". They brought a cake with your face. They want you to eat your own face.',
    choices: [
      ch('Eat the cake', 'Iconic. Deeply odd. They post it everywhere, with the restaurant tagged.', { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch('Keep it professional', 'They tip politely and leave a one-star review: "too humble".', { size: { fans: -1 } }),
    ],
  }),
];

// ── Factory shift ($75, 2 slots, anyone) ─────────────────────
const FACTORY: GameEvent[] = [
  job('factory', {
    id: 'factory-asmr', mood: 'opportunity', title: 'Conveyor Belt ASMR', cast: 'A conveyor belt that sounds amazing', expression: 'Delighted',
    story: 'The machine you run makes a weirdly satisfying sound. You have your phone in your pocket. Phones are not allowed.',
    choices: [
      ch('Record ten seconds', 'Factory ASMR is a genre, and you just joined it.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The supervisor catches you. A written warning and an unpaid break.', change: { money: -30, ...heat(4, 'Legal') } } } }),
      ch('Follow the rules', 'You keep your job and your sanity. Just about.', {}),
    ],
  }),
  job('factory', {
    id: 'factory-overtime', mood: 'trouble', trouble: 'Burnout', title: 'Overtime Again', cast: 'A supervisor with a clipboard', expression: 'Upset',
    story: 'The supervisor needs someone for a double. Time and a half. Your eyes are already closing.',
    choices: [
      ch('Take the double', 'Good money. You fall asleep on the bus and miss your stop by four towns.', { change: { money: 60, ...heat(8, 'Burnout') } }),
      ch('Go home', 'You sleep twelve hours. Your skin thanks you.', { change: { heat: -3 } }),
    ],
  }),
  job('factory', {
    id: 'factory-coworker-fan', mood: 'comedy', title: 'Your Coworker Is a Fan', cast: 'Big Tony, forklift operator, softie', expression: 'Happy',
    story: 'Big Tony, who has never spoken, shows you his phone. He has liked every post you\'ve ever made. He has a question about lip liner.',
    choices: [
      ch('Do a makeover', 'Big Tony looks incredible. The video does too.', { size: { fans: 2 }, flag: 'friend:tony' }),
      ch('Keep it secret', 'Tony nods. Your secret is safe. His likes continue, silently.', {}),
    ],
  }),
  job('factory', {
    id: 'factory-safety', mood: 'trouble', trouble: 'Legal', title: 'The Safety Inspector', cast: 'A safety inspector who has seen your videos', expression: 'Shocked',
    story: 'The inspector has seen your "factory day in my life" video. The video shows three safety violations. One is you.',
    choices: [
      ch('Delete the video', 'Gone. Your fans ask where it went. The inspector nods slowly.', { size: { fans: -1 } }),
      ch('Argue it\'s satire', 'It isn\'t, and the inspector writes a report saying so.', { change: { money: -50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('factory', {
    id: 'factory-lunch', mood: 'comedy', title: 'The Break-Room Fridge War', cast: 'A passive-aggressive sticky note', expression: 'Smug',
    story: 'Someone ate your lunch. Again. The break room has a note that says "SOME PEOPLE". It\'s a war now.',
    choices: [
      ch('Post the saga', 'A mini-series: "Who Ate My Lunch". Episode one does well.', { size: { fans: 1 }, rolled: { bad: { outcome: 'The thief is the supervisor\'s nephew. Your hours are cut.', change: { money: -40 } }, unique: { outcome: 'The thief confesses on camera. With cake. Factory content gold.', size: { fans: 3 } } } }),
      ch('Bring two lunches', 'The thief eats both. You respect it, a little.', { change: { money: -10 } }),
    ],
  }),
  job('factory', {
    id: 'factory-defect', mood: 'opportunity', title: 'The Defect Bin', cast: 'A bin of slightly wrong products', expression: 'Delighted',
    story: 'The factory is throwing out a bin of "defect" items. They look completely fine. They\'re yours if you want them.',
    choices: [
      ch('Unbox them online', '"Factory rejects haul". People love a bargain they can\'t have.', { size: { fans: 1 } }),
      ch('Sell them on', 'A bit of cash. A buyer complains the left one is slightly bigger.', { change: { money: 50 } }),
    ],
  }),
];

// ── Boutique shift ($30, Fashion) ────────────────────────────
const BOUTIQUE: GameEvent[] = [
  job('boutique-shift', {
    id: 'boutique-sasha', mood: 'trouble', trouble: 'Outrage', title: '{rival} Comes Shopping', cast: '{rival.handle} (rival)', expression: 'Smug',
    story: '{rival.handle} walks into your shop and asks for "help finding something original, if you know what that is".',
    choices: [
      ch('Serve {rival.him} perfectly', 'Flawless service. {rival.She} buys nothing. You win, morally.', { change: { heat: -2 } }),
      ch('Style {rival.him} badly', '{rival.She} posts the look. {rival.His} fans hate it. They find out who styled it.', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 }, flag: 'feud:sasha' }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-tags-on', mood: 'trouble', trouble: 'Legal', title: 'The Return With Tags', cast: 'A customer with a "worn once" dress', expression: 'Upset',
    story: 'A customer returns a dress "unworn". It smells of club and has glitter in the seams. You saw her wear it on Flaunt.',
    choices: [
      ch('Refuse the return', 'She screams. A queue forms. Your manager backs you.', { size: { haters: 1 } }),
      ch('Post her Flaunt', 'You show her own post as proof. Petty and correct.', { change: heat(8, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-window', mood: 'opportunity', title: 'Style the Window', cast: 'Two naked mannequins and a deadline', expression: 'Delighted',
    story: 'The window stylist quit. The manager says "you\'re into fashion, right?" You have an hour and two mannequins.',
    choices: [
      ch('Go bold', 'People stop on the street to photograph the window. One tags you.', { size: { fans: 2 }, rolled: { bad: { outcome: 'An old lady complains the window "is having a crisis". The manager agrees.', change: { money: -15 } }, unique: { outcome: 'A trend account names it "window of the week". You\'re the new window person.', size: { fans: 3 }, flag: 'job:window-stylist' } } }),
      ch('Keep it classic', 'Tasteful. Nobody notices, including you.', { change: { money: 10 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-steal-fit', mood: 'comedy', title: '"I Want What You\'re Wearing"', cast: 'A customer pointing at you', expression: 'Smug',
    story: 'A customer wants your exact outfit. Half of it is from this shop. The other half is from a skip.',
    choices: [
      ch('Sell the look', 'You sell everything on the rail. Commission feels good.', { change: { money: 25 } }),
      ch('Tell the truth', '"It\'s from a skip" becomes the shop\'s most-shared story.', { size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-dressing-room', mood: 'trouble', trouble: 'Obsession', title: 'Someone in the Dressing Room', cast: 'A fan, hiding behind the curtains', expression: 'Shocked',
    story: 'A fan has been in dressing room three for two hours "trying on things you\'ve worn". They\'ve tried on everything twice.',
    choices: [
      ch('Ask them to leave', 'They leave, crying. Then they post a review of you, specifically.', { size: { fans: -1 } }),
      ch('Take a photo', 'A sweet moment. They now know your shift times.', { change: heat(8, 'Obsession'), size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-discount', mood: 'opportunity', title: 'Staff Discount Day', cast: 'A rail of 70% off', expression: 'Delighted',
    story: 'Staff discount day. 70% off. The jacket you\'ve wanted for a month is on the rail. So is your entire paycheck.',
    choices: [
      ch('Buy the jacket', 'It\'s perfect. Your bank app sends a sad emoji.', { change: { money: -30 }, size: { fans: 1 } }),
      ch('Just look', 'You walk past it twice. It\'s gone the next day. You\'ll think about it often.', {}),
    ],
  }),
];

// ── Paid photoshoot ($400, Rising, Beloved/Relatable) ────────
const PHOTOSHOOT: GameEvent[] = [
  job('paid-photoshoot', {
    id: 'shoot-diva-photographer', mood: 'trouble', trouble: 'Burnout', title: 'The Photographer Is a Genius (Ask Him)', cast: 'A photographer named only "Marco"', expression: 'Upset',
    story: 'Marco wants 400 shots of you looking "like you\'ve just remembered something sad, but chic". It\'s hour five.',
    choices: [
      ch('Push through', 'The final photo is incredible. You remember something sad, for real.', { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch('Call a break', 'Marco sulks for an hour. The light changes. You leave on time.', { change: { money: -50 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-retouch', mood: 'trouble', trouble: 'Outrage', title: 'Did They Retouch You?', cast: 'The final photos, and your new waist', expression: 'Shocked',
    story: 'The brand\'s final photos are out. Your waist is half its size and your ears are gone. The comments have noticed.',
    choices: [
      ch('Post the original', 'Brave and popular. The brand is not thrilled.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The brand calls it a contract breach and keeps part of your fee.', change: { money: -150, ...heat(6, 'Legal') }, size: { fans: 1 } } } }),
      ch('Say nothing', 'Silence reads as agreement. "She approved this?" trends a little.', { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-bts', mood: 'opportunity', title: 'Behind the Scenes', cast: 'A bored intern with a phone', expression: 'Delighted',
    story: 'The intern has been filming you between shots. You doing the worm to stay warm is the best content of the day.',
    choices: [
      ch('Post the BTS', 'People like you more than the actual photos.', { size: { fans: 2 } }),
      ch('Ask them to delete', 'The intern deletes it. The intern has a cloud backup.', {}),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-late-payment', mood: 'trouble', trouble: 'Legal', title: 'The Invoice Is "Being Processed"', cast: 'An accounts department that doesn\'t answer', expression: 'Upset',
    story: 'Your fee from last shoot hasn\'t arrived. Accounts says it\'s "being processed". It\'s been processing for a month.',
    choices: [
      ch('Chase it politely', 'Three emails later, it arrives. Minus a "processing fee".', { change: { money: -40 } }),
      ch('Name them publicly', 'Other unpaid creators pile in. The money arrives in an hour. So does their lawyer.', { change: heat(10, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-wardrobe-fail', mood: 'comedy', title: 'Wardrobe Malfunction', cast: 'A zip with a death wish', expression: 'Shocked',
    story: 'The zip on the hero outfit breaks. The stylist is in the bathroom. You have a stapler and a dream.',
    choices: [
      ch('Staple it', 'It holds. Mostly. The photos are great from the front.', { change: { money: 40 } }),
      ch('Wear it backwards', 'Accidental genius. The client wants the backwards version for the campaign.', { size: { fans: 1 }, rolled: { bad: { outcome: 'The client hates it. Reshoot, unpaid.', change: { money: -100 } }, unique: { outcome: 'The brand renames the piece after you. Royalties: tiny. Ego: huge.', change: { money: 100 }, size: { fans: 2 } } } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-landmark', mood: 'trouble', trouble: 'Legal', title: 'The Location Has No Permit', cast: 'A production manager, sweating', expression: 'Upset',
    story: 'The client chose a famous landmark. Nobody got a permit. Security is walking over. Marco says "keep shooting".',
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
    story: 'The designer storms out because "the lighting is lying". The team looks at you. You\'re the only one with a ring light and a plan.',
    choices: [
      ch('Direct the shoot', 'You save the day. The designer comes back and takes the credit.', { change: { money: 150, ...heat(8, 'Burnout') }, size: { fans: 1 } }),
      ch('Wait it out', 'Four hours later, the designer returns calm. You lose an evening.', { change: heat(4, 'Burnout') }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-couture', mood: 'comedy', title: 'The Dress Costs More Than a House', cast: 'A dress with its own security guard', expression: 'Shocked',
    story: 'The dress is worth more than your parents\' house. It has a bodyguard. You just sneezed.',
    choices: [
      ch('Pose like royalty', 'You are flawless. The bodyguard nods. That\'s basically a standing ovation.', { size: { fans: 2 } }),
      ch('Post a sneak peek', 'Huge hype. The brand\'s embargo was very clear about this.', { size: { fans: 3 }, rolled: { bad: { outcome: 'The embargo breach costs you the fee and a lawyer\'s letter.', change: { money: -400, ...heat(12, 'Legal') }, size: { fans: 1 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-editor', mood: 'opportunity', title: 'An Editor on Set', cast: 'A magazine editor who blinks very slowly', expression: 'Happy',
    story: 'A magazine editor is watching from the back. She hasn\'t spoken. She has blinked twice. Twice is a lot for her.',
    choices: [
      ch('Introduce yourself', 'She says "we\'ll see". In editor, that is a yes.', { size: { fans: 2 }, flag: 'contact:editor', rolled: { bad: { outcome: 'She says "I know who you are" in a way that is not good.', size: { haters: 1 } } } }),
      ch('Let the work talk', 'You serve. She leaves a card on your chair. It just says "call".', { size: { fans: 1 }, flag: 'contact:editor' }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-real-fur', mood: 'trouble', trouble: 'Outrage', title: 'That Fur Is Real', cast: 'A coat that used to be several animals', expression: 'Upset',
    story: 'The last look is a coat. You check the label. It is very, very real fur. The internet will find out. It always does.',
    choices: [
      ch('Refuse the look', 'The brand grumbles. The story of you refusing leaks, and people love it.', { change: { money: -200 }, size: { fans: 2 } }),
      ch('Wear it anyway', 'Paid in full. The lookbook comes out. The internet finds out.', { change: { money: 200, ...heat(12, 'Outrage') }, size: { fans: -1, haters: 3 } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-other-model', mood: 'trouble', trouble: 'Outrage', title: 'The Other Model', cast: 'A model with 9M followers and no chill', expression: 'Smug',
    story: 'The other model keeps "accidentally" stepping into your light. Her 9M followers are watching her stories.',
    choices: [
      ch('Out-pose her', 'The photographer picks your shots. Her stories go passive-aggressive.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch('Make her a friend', 'You share snacks. She tags you in her stories. Nine million people see you.', { size: { fans: 2 }, rolled: { bad: { outcome: 'She tags you as "the nice one" in a story roasting everyone else. You\'re implicated.', size: { haters: 2 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-afterparty', mood: 'opportunity', title: 'The Wrap Party', cast: 'Fashion people and tiny food', expression: 'Delighted',
    story: 'Wrap party. Fashion people, tiny food, and a DJ who only plays one song. Everyone important is here, briefly.',
    choices: [
      ch('Network all night', 'Three new contacts and blisters on both feet.', { change: heat(6, 'Burnout'), size: { fans: 2 } }),
      ch('Leave early', 'You leave mysterious. People ask where you went. Mystique is free.', { size: { fans: 1 } }),
    ],
  }),
];


// ── Reputation jobs (Milestone 5) ────────────────────────────
const CHARITY: GameEvent[] = [
  job('charity-drive', {
    id: 'charity-mayor', mood: 'opportunity', title: 'The Mayor Shows Up', cast: 'The mayor, and two photographers', expression: 'Happy',
    story: 'The mayor arrives for a photo op and stands next to you, because you\'re the only one who looks good on camera.',
    choices: [
      ch('Pose with the mayor', 'The local news runs it. Wholesome publicity.', { size: { fans: 2 } }),
      ch('Keep serving soup', 'The photographers film you ignoring the mayor. Somehow this is better.', { size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-donation-box', mood: 'comedy', title: 'The Donation Box Is Shy', cast: 'A donation box shaped like a sad dog', expression: 'Upset',
    story: 'Nobody is donating. The box is shaped like a sad dog. You could do a bit.',
    choices: [
      ch('Do a dog voice', 'Donations triple. People film it. You are now "the dog voice person".', { size: { fans: 2 } }),
      ch('Donate yourself', 'You put in $20. The box looks slightly less sad.', { change: { money: -20 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-clout-accusation', mood: 'trouble', trouble: 'Outrage', title: '"Doing Charity for Clout"', cast: 'A cynical commenter with a magnifying glass avatar', expression: 'Upset',
    story: 'Someone posts that you only volunteer "for content". You haven\'t posted about it once. Until now, apparently.',
    choices: [
      ch('Stay quiet', 'The point stands on its own: you never posted. People notice.', { size: { fans: 1 } }),
      ch('Post a defence', 'Now you\'ve posted about it. The commenter takes a victory lap.', { change: heat(4, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-old-lady', mood: 'opportunity', title: 'The Lady With the Knitted Scarves', cast: 'A 94-year-old knitting machine', expression: 'Delighted',
    story: 'An old lady at the drive has knitted 300 scarves. She asks if you could "make them go viral". She has no idea what that means.',
    choices: [
      ch('Feature her scarves', 'The scarves sell out in an hour. She sends you a scarf.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The scarves sell out to resellers who triple the price. She\'s confused; people blame you.', size: { haters: 1 } }, unique: { outcome: 'A fashion brand wants her scarves. She asks you to negotiate. You do.', change: { money: 200 }, size: { fans: 2 } } } }),
      ch('Buy one yourself', 'It\'s itchy. You wear it anyway.', { change: { money: -15 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-burnout', mood: 'trouble', trouble: 'Burnout', title: 'Too Many Good Causes', cast: 'Your calendar, now entirely charity', expression: 'Upset',
    story: 'Every cause in town now wants you. You said yes to all of them. You haven\'t slept.',
    choices: [
      ch('Say no to some', 'Hard, but healthy. One cause posts a passive-aggressive thank-you.', { change: { heat: -4 } }),
      ch('Keep saying yes', 'Saint-like. Exhausted. Your fans adore you; your body doesn\'t.', { change: heat(8, 'Burnout'), size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-sasha-shows-up', mood: 'comedy', title: '{rival} Volunteers Too', cast: '{rival.handle} (rival), holding a ladle', expression: 'Smug',
    story: '{rival} turns up at the same drive with a film crew. {rival.She} serves one bowl of soup, eleven times, for different angles.',
    choices: [
      ch('Ignore {rival.him}, keep working', 'The crowd notices who\'s actually working.', { size: { fans: 2 } }),
      ch('Film {rival.him} filming', 'Hilarious. Also, petty. The internet loves petty.', { change: heat(4, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
];

const FESTIVAL: GameEvent[] = [
  job('festival-crew', {
    id: 'festival-backstage', mood: 'opportunity', title: 'Backstage With the Headliner', cast: 'A headliner who wants snacks', expression: 'Delighted',
    story: 'You end up handing the headliner a sandwich. They ask your name. They might remember it.',
    choices: [
      ch('Ask for a photo', 'They say yes. The photo travels fast.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Security confiscates your phone for breaking the no-photos rule. Shift unpaid.', change: { money: -60 } } } }),
      ch('Play it cool', 'They shout you out from the stage: "sandwich person, I love you".', { size: { fans: 1 } }),
      ch('Enter the dance-off', 'The crowd is chanting for a dance-off. Open in Action → Special.', { opensSpecial: 'dance-off' }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-mud', mood: 'comedy', title: 'The Mud', cast: 'Mud, everywhere, forever', expression: 'Upset',
    story: 'It rained. The festival is now a swamp. You lost a shoe. The shoe is gone. Accept it.',
    choices: [
      ch('Film the mud saga', 'Mud content does numbers. People love watching others suffer.', { size: { fans: 2 } }),
      ch('Buy new boots', 'Festival boots cost festival prices.', { change: { money: -45 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-lost-kid', mood: 'opportunity', title: 'A Lost Kid', cast: 'A small child holding a very large balloon', expression: 'Happy',
    story: 'A kid is lost near your gate. The balloon is bigger than the kid.',
    choices: [
      ch('Help find the parents', 'Reunited in ten minutes. The parents recognise you and post a thank-you.', { size: { fans: 2 } }),
      ch('Call security', 'Correct procedure. The kid gives you the balloon as thanks.', {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-fan-mob', mood: 'trouble', trouble: 'Obsession', title: 'You\'re Recognised at the Gate', cast: 'A crowd of your followers, in festival glitter', expression: 'Shocked',
    story: 'Followers spot you checking wristbands. A queue forms, but not for the festival: for you.',
    choices: [
      ch('Do quick selfies', 'Fun, chaotic, and the real queue is furious.', { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch('Stay on the job', 'Professional. Some fans say you were "cold".', { size: { fans: -1 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-overtime', mood: 'trouble', trouble: 'Burnout', title: 'The 18-Hour Shift', cast: 'A crew boss with a megaphone', expression: 'Upset',
    story: 'The night crew didn\'t show. The boss offers double pay if you stay until 4am.',
    choices: [
      ch('Stay till 4am', 'Double pay. Your ears ring for a week.', { change: { money: 110, ...heat(8, 'Burnout') } }),
      ch('Go home', 'You sleep. The festival survives without you.', {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-stage-dive', mood: 'comedy', title: 'The Stage Dive', cast: 'A singer, mid-air', expression: 'Shocked',
    story: 'A singer stage-dives directly towards you. You are not a crowd. You are one person holding a clipboard.',
    choices: [
      ch('Catch them', 'You catch them. Barely. The clip is legendary.', { size: { fans: 3 }, rolled: { bad: { outcome: 'You don\'t catch them. Nobody is hurt, but you\'re the "clipboard fail" meme for a week.', size: { fans: 1, haters: 2 } } } }),
      ch('Dodge', 'Self-preservation. The singer lands on a bean bag. The bean bag is a hero.', {}),
    ],
  }),
];

const FLYER: GameEvent[] = [
  job('flyer-promo', {
    id: 'flyer-what-app', mood: 'comedy', title: 'What Does the App Do?', cast: 'A curious grandmother', expression: 'Shocked',
    story: 'A grandmother asks what the app on your flyer does. You realise you don\'t know. The flyer just says "WIN BIG".',
    choices: [
      ch('Make something up', '"It\'s for... recipes?" She downloads it. You feel terrible.', { change: heat(3, 'Legal') }),
      ch('Admit you don\'t know', 'She gives you a sweet and tells you to get a real job.', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-police', mood: 'trouble', trouble: 'Legal', title: 'A Police Officer Reads the Flyer', cast: 'A police officer, reading slowly', expression: 'Upset',
    story: 'An officer reads the flyer. Then reads it again. Then looks at you.',
    choices: [
      ch('Hand over the flyers', 'Confiscated. No fine, and no pay for today.', { change: { money: -60 } }),
      ch('Talk your way out', 'Smooth. Maybe too smooth. They take your name.', { change: heat(8, 'Legal'), rolled: { bad: { outcome: 'They don\'t buy it. A fine, and your name in a report.', change: { money: -150, ...heat(10, 'Legal') } } } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-fan-spots', mood: 'trouble', trouble: 'Outrage', title: 'A Follower Spots You', cast: 'A follower with their phone already out', expression: 'Shocked',
    story: 'A follower films you handing out sketchy flyers. Caption: "so THIS is how she pays rent".',
    choices: [
      ch('Lean into it', '"A girl\'s gotta eat." Your edgier fans love it.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch('Ask for deletion', 'They don\'t. Now there\'s a second video.', { size: { haters: 2 } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-boss-bonus', mood: 'opportunity', title: 'The Boss Has a Bonus', cast: 'A man in sunglasses, indoors, at night', expression: 'Smug',
    story: 'Your "boss" says you hand out flyers better than anyone. He offers a bonus to post the app on your page.',
    choices: [
      ch('Post the app', 'Cash bonus. Your comments ask if you\'ve been hacked.', { change: { money: 150, ...heat(8, 'Legal') }, size: { haters: 2 } }),
      ch('Flyers only', 'He respects it. Sort of. He calls you "boring".', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rain', mood: 'comedy', title: 'Flyers in the Rain', cast: 'A soggy stack of paper', expression: 'Upset',
    story: 'It rains. Your flyers are now papier-mâché. The man in sunglasses still wants them "distributed".',
    choices: [
      ch('Make art from them', 'A soggy flyer sculpture. Someone online calls it "commentary".', { size: { fans: 1 } }),
      ch('Bin them and leave', 'You get paid anyway. The man in sunglasses never checks.', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rival-gang', mood: 'trouble', trouble: 'Obsession', title: 'The Other Flyer Crew', cast: 'A rival flyer crew with matching jackets', expression: 'Shocked',
    story: 'A rival flyer crew says this corner is theirs. They have matching jackets. You have a lanyard.',
    choices: [
      ch('Move corners', 'Peaceful. Less foot traffic, same pay.', {}),
      ch('Stand your ground', 'A dramatic stand-off. Mostly glaring. Someone films it.', { change: heat(6, 'Obsession'), size: { fans: 1, haters: 1 } }),
    ],
  }),
];

const CASINO: GameEvent[] = [
  job('casino-promo', {
    id: 'casino-big-win', mood: 'opportunity', title: 'The Big Win (Staged)', cast: 'A casino marketer with a script', expression: 'Smug',
    story: 'The casino wants you to film yourself "winning big" with house money. You keep the winnings if you post it.',
    choices: [
      ch('Film the fake win', 'Money in your pocket. Your audience thinks it\'s real.', { change: { money: 300, ...heat(10, 'Legal') }, size: { haters: 1 }, rolled: { bad: { outcome: 'A watchdog account proves it was staged. The clip is everywhere, for the wrong reasons.', change: { money: 300, ...heat(16, 'Legal') }, size: { fans: -2, haters: 3 } } } }),
      ch('Refuse the script', 'They pay you the base rate and mutter about "authenticity".', {}),
    ],
  }),
  job('casino-promo', {
    id: 'casino-young-fans', mood: 'trouble', trouble: 'Outrage', title: '"Kids Follow You"', cast: 'A parents\' group with a petition', expression: 'Upset',
    story: 'A parents\' group notices half your audience is teenagers, and you\'re promoting a casino app.',
    choices: [
      ch('Add age warnings', 'A good step. Some say it\'s too late.', { change: { heat: -3 }, size: { fans: -1 } }),
      ch('Ignore the petition', 'The petition grows. So does the press coverage.', { change: heat(10, 'Outrage'), size: { haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-vip', mood: 'opportunity', title: 'The VIP Invitation', cast: 'A velvet rope and a man with a clipboard', expression: 'Delighted',
    story: 'The casino invites you to a VIP night. Free chips. Free drinks. Free regret.',
    choices: [
      ch('Go and gamble', 'You play with house chips. Some nights you win.', { moneyRange: [-500, 1_500], change: heat(6, 'Legal') }),
      ch('Go, don\'t gamble', 'You eat the free food and network. Classy.', { size: { fans: 1 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-regulator', mood: 'trouble', trouble: 'Legal', title: 'A Letter From the Regulator', cast: 'A very official envelope', expression: 'Shocked',
    story: 'The gambling regulator writes to you personally. The letter has three appendices.',
    choices: [
      ch('Hire a lawyer', 'Expensive, effective, boring.', { change: { money: -400, heat: -6 } }),
      ch('Post the letter', 'Your edgy fans love the defiance. The regulator does not.', { change: heat(14, 'Legal'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-fan-lost-money', mood: 'trouble', trouble: 'Outrage', title: 'A Fan Lost Their Rent', cast: 'A fan\'s DM, long and sad', expression: 'Upset',
    story: 'A fan DMs: they used your code and lost their rent money. They\'re not angry. That\'s worse.',
    choices: [
      ch('Send them money', 'You cover their rent quietly. It\'s the right thing.', { change: { money: -250, heat: -4 } }),
      ch('Call it their choice', 'Technically true. The DM goes public.', { change: heat(10, 'Outrage'), size: { fans: -2, haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-slot-machine', mood: 'comedy', title: 'The Slot Machine Thinks You\'re Lucky', cast: 'A slot machine with too many lights', expression: 'Shocked',
    story: 'During filming, a real slot machine pays out a jackpot to you. The marketing team is thrilled. Legal is less thrilled.',
    choices: [
      ch('Keep the jackpot', 'It\'s real money. It\'s also a very suspicious clip.', { moneyRange: [200, 2_000], change: heat(8, 'Legal') }),
      ch('Donate it', 'Wholesome! From a casino promo! The internet is confused.', { change: { heat: -4 }, size: { fans: 2 } }),
    ],
  }),
];

// ── Milestone 6: the four new niche jobs (PLACEHOLDER writing, six cards each, as M4 asks) ──
const OPEN_MIC: GameEvent[] = [
  job('open-mic', {
    id: 'openmic-crowd-work', mood: 'opportunity', title: 'Crowd Work Gold', cast: 'A couple on their first date, front row', expression: 'Delighted',
    story: 'A couple in the front row admit it is their first date. The whole room leans in.',
    choices: [
      ch('Work the crowd', 'You play matchmaker. They kiss. The room loses it.', { size: { fans: 2 }, rolled: { bad: { outcome: 'They break up on the spot. The clip is a lot.', size: { haters: 1 } } } }),
      ch('Leave them be', 'They send you a thank-you message later.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-bomb', mood: 'trouble', trouble: 'Burnout', title: 'Total Silence', cast: 'Forty people, one cough', expression: 'Upset',
    story: 'Nothing lands. Not one laugh. Someone coughs and it gets the biggest reaction of the night.',
    choices: [
      ch('Joke about bombing', 'Self-roast. A few laughs. You survive.', { size: { fans: 1 } }),
      ch('Cut the set short', 'You leave early and eat chips in the car.', { change: heat(4, 'Burnout') }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-heckler', mood: 'trouble', trouble: 'Outrage', title: 'The Heckler', cast: 'A man who paid for one drink and wants value', expression: 'Smug',
    story: 'Halfway through your best bit, a man in the front shouts "SAY SOMETHING FUNNY". Someone is filming.',
    choices: [
      ch('Roast him back', 'The room explodes. He does not. The clip travels.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'The roast lands too hard. The clip travels with the wrong caption.', change: heat(10, 'Outrage'), size: { haters: 2 } } } }),
      ch('Bring him on stage', 'He freezes. You win by doing nothing. Comedy.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-scout', mood: 'opportunity', title: 'A Scout in the Back', cast: 'Someone in a blazer, taking notes', expression: 'Delighted',
    story: 'The host whispers that a comedy festival scout is in tonight. Your set is next.',
    choices: [
      ch('Do the new material', 'Risky. Fresh. The scout writes something down.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The new joke dies on stage. The scout writes "no".', size: { haters: 1 } }, unique: { outcome: 'The scout books you for a showcase. Pay and fans.', change: { money: 120 }, size: { fans: 3 } } } }),
      ch('Do the safe bit', 'It works, like it always does. The scout nods once.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-stolen', mood: 'trouble', trouble: 'Legal', title: 'They Did Your Bit', cast: 'The comic before you, doing your joke', expression: 'Shocked',
    story: 'The comic before you does your joke. Word for word. Better timing, sadly.',
    choices: [
      ch('Call it out online', 'Comedy Twitter picks sides. Loudly.', { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch('Write a better one', 'You scribble a new tag on a napkin. It kills.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-mic', mood: 'comedy', title: 'The Mic Dies', cast: 'One very old microphone', expression: 'Upset',
    story: 'The mic cuts out mid-punchline. Forty people stare at your mouth moving silently.',
    choices: [
      ch('Mime the rest', 'A mime set. Unplanned. Applauded.', { size: { fans: 2 } }),
      ch('Shout it', 'The back row hears it. The front row hears it twice.', {}),
    ],
  }),
];

const NET_CAFE: GameEvent[] = [
  job('internet-cafe', {
    id: 'netcafe-lan', mood: 'opportunity', title: 'LAN Night', cast: 'Thirty players and too many energy drinks', expression: 'Happy',
    story: 'The owner lets you host the Friday LAN night. Thirty players, one prize: a gift card.',
    choices: [
      ch('Stream the finals', 'Your commentary is chaos. People love it.', { size: { fans: 2 } }),
      ch('Play in it yourself', 'You lose in round one to a twelve-year-old.', { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-rage', mood: 'trouble', trouble: 'Outrage', title: 'Keyboard Thrown', cast: 'A regular who lost a ranked match', expression: 'Shocked',
    story: 'A regular throws a keyboard across the room after a loss. Keys everywhere. Someone filmed it.',
    choices: [
      ch('Post the clip', 'Rage clips do numbers. He is not happy about it.', { change: heat(5, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch('Sweep up the keys', 'You find the W key under a chair a week later.', {}),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-pro', mood: 'opportunity', title: 'A Pro on PC 7', cast: 'A pro player on a losing streak', expression: 'Upset',
    story: 'A pro player is practising on PC 7 and losing badly. He asks if the mouse is broken. It is not.',
    choices: [
      ch('Offer a tip', 'He takes it. He wins. He follows you.', { size: { fans: 2 }, rolled: { bad: { outcome: 'He does not take it well. His chat finds you.', size: { haters: 2 } } } }),
      ch('Swap his mouse', 'You give him a "pro" mouse from the drawer. Same mouse. He wins anyway.', { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-outage', mood: 'trouble', trouble: 'Burnout', title: 'The Wi-Fi Goes Down', cast: 'Twenty-two angry regulars', expression: 'Shocked',
    story: 'The whole café drops offline mid-tournament. Twenty-two people turn to look at you.',
    choices: [
      ch('Fix it on stream', 'You narrate the router reboot like a sport. People watch.', { change: heat(4, 'Burnout'), size: { fans: 2 } }),
      ch('Give out free snacks', 'Peace, bought with crisps.', { change: { money: -25 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-cheater', mood: 'trouble', trouble: 'Legal', title: 'A Cheater', cast: 'A kid with suspicious software', expression: 'Smug',
    story: 'You spot a kid running cheat software. He offers to split his tournament winnings if you look away.',
    choices: [
      ch('Report him', 'The organisers thank you publicly.', { size: { fans: 1 } }),
      ch('Take the split', 'Easy money. Until the clip surfaces.', { change: { money: 60, ...heat(8, 'Legal') }, rolled: { bad: { outcome: 'The clip surfaces the same night.', change: heat(14, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-retro', mood: 'comedy', title: 'The Retro Corner', cast: 'An ancient arcade machine', expression: 'Happy',
    story: 'The owner finds an arcade machine in the back. It still works. It eats coins like a pet.',
    choices: [
      ch('Speedrun it', 'You set a café record. The leaderboard is a sticky note.', { size: { fans: 1 } }),
      ch('Film the coin-eater', '"This machine has eaten $40" does numbers.', { size: { fans: 2 } }),
    ],
  }),
];

const STREET_FOOD: GameEvent[] = [
  job('street-food-stall', {
    id: 'streetfood-rain', mood: 'trouble', trouble: 'Burnout', title: 'Rain All Day', cast: 'The sky, holding a grudge', expression: 'Upset',
    story: 'It rains all shift. Two customers. One of them only wanted directions.',
    choices: [
      ch('Film a rain vlog', 'Steam, rain and soup. People find it soothing.', { size: { fans: 1 } }),
      ch('Close early', 'You lose the afternoon takings.', { change: { money: -20 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-recipe', mood: 'opportunity', title: 'Grandma’s Recipe', cast: 'A grandmother who says you are doing it wrong', expression: 'Smug',
    story: 'An old woman watches you cook and says the recipe is wrong. She offers to show you how her mother did it.',
    choices: [
      ch('Let her cook', 'She takes over the stall. The queue doubles. The video is lovely.', { size: { fans: 2 } }),
      ch('Politely decline', 'She tuts and buys two anyway.', { change: { money: 10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-critic', mood: 'trouble', trouble: 'Outrage', title: 'The Critic Orders', cast: 'A food critic with one eyebrow raised', expression: 'Smug',
    story: 'A food critic orders the special. She takes one bite and starts typing.',
    choices: [
      ch('Ask what she thinks', 'She tells you. In detail. On camera.', { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: 'The review calls the stall "a dare". It travels.', change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: 'She calls it "the best thing in the city". Queues form.', change: { money: 80 }, size: { fans: 3 } } } }),
      ch('Comp her dessert', 'Bribery is a strong word. She takes it.', { change: { money: -10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-tourists', mood: 'opportunity', title: 'A Coach of Tourists', cast: 'Forty tourists and one guide', expression: 'Delighted',
    story: 'A tour coach stops right in front of the stall. Forty people, all hungry, all filming.',
    choices: [
      ch('Serve them all', 'You sell out. Forty phones post your stall.', { change: { money: 70 }, size: { fans: 2 } }),
      ch('Do a cooking show', 'The guide adds you to the tour route.', { size: { fans: 2 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-inspector', mood: 'trouble', trouble: 'Legal', title: 'The Inspector', cast: 'A health inspector with a clipboard', expression: 'Shocked',
    story: 'A health inspector arrives unannounced. The fridge thermometer is reading something creative.',
    choices: [
      ch('Show everything', 'Honesty. A small fine and a pass.', { change: { money: -30 } }),
      ch('Distract with samples', 'She does not take samples. She takes notes.', { change: heat(8, 'Legal'), rolled: { bad: { outcome: 'A warning notice goes on the stall. Customers photograph it.', change: heat(12, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-gull', mood: 'comedy', title: 'The Seagull', cast: 'One seagull, very bold', expression: 'Shocked',
    story: 'A seagull lands on the counter and takes a whole wrap. It looks you in the eye while it does it.',
    choices: [
      ch('Film the heist', 'The seagull gets more likes than you ever have.', { size: { fans: 2 } }),
      ch('Chase it', 'You lose the seagull and your hat.', {}),
    ],
  }),
];

const GYM: GameEvent[] = [
  job('gym-front-desk', {
    id: 'gym-transformation', mood: 'opportunity', title: 'A Transformation Story', cast: 'A member who lost 30 kilos', expression: 'Delighted',
    story: 'A member shows you a photo from a year ago. They want to share their story with your followers.',
    choices: [
      ch('Make the video', 'A real story, told kindly. People cry in the good way.', { size: { fans: 2 } }),
      ch('Keep it private', 'They thank you for asking first.', { change: { heat: -2 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-influencer-clash', mood: 'trouble', trouble: 'Obsession', title: 'Tripod Wars', cast: 'Two gym creators, one squat rack', expression: 'Shocked',
    story: 'Two creators set up tripods at the same squat rack. Neither will move. Members are queuing.',
    choices: [
      ch('Set a filming rota', 'Order restored. One of them posts that you are "the gym police".', { size: { fans: 1, haters: 1 } }),
      ch('Film the standoff', 'The standoff goes viral-ish. Both of them hate you now.', { change: heat(5, 'Obsession'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-mirror-filmer', mood: 'trouble', trouble: 'Obsession', title: 'Filming in the Changing Room', cast: 'A gym-goer with a phone and no shame', expression: 'Upset',
    story: 'Members complain that someone is filming "content" where filming is not allowed. They look at you.',
    choices: [
      ch('Ban him, politely', 'The members cheer. He posts a rant about you.', { size: { fans: 1, haters: 1 } }),
      ch('Ignore it', 'Someone else posts about the gym. And about you not stopping it.', { change: heat(6, 'Obsession'), size: { haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-6am', mood: 'comedy', title: 'The 6am Regular', cast: 'A man who has never missed a 6am', expression: 'Delighted',
    story: 'The 6am regular brings you a protein bar every day. Today he asks if he can be in a video.',
    choices: [
      ch('Make him the star', '"Meet Gary, 71, never missed a day" does real numbers.', { size: { fans: 2 } }),
      ch('Thank him kindly', 'Gary is content. Gary is always content.', {}),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-guru', mood: 'trouble', trouble: 'Legal', title: 'The Shake Salesman', cast: 'A man selling "miracle" shakes by the lockers', expression: 'Smug',
    story: 'A man is selling unlabelled shakes by the lockers. He offers you a cut to look the other way.',
    choices: [
      ch('Show him the door', 'The manager gives you a thumbs up.', { size: { fans: 1 } }),
      ch('Take the cut', 'Easy money, for now.', { change: { money: 50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-burnout', mood: 'trouble', trouble: 'Burnout', title: 'Double Shift', cast: 'Your manager, apologetic', expression: 'Upset',
    story: 'The evening person called in sick. Your manager asks you to stay for a double.',
    choices: [
      ch('Stay', 'Extra pay. Tired legs.', { change: { money: 30, ...heat(5, 'Burnout') } }),
      ch('Go home', 'You rest. The gym survives.', { change: { heat: -2 } }),
    ],
  }),
];

export const JOB_EVENTS: GameEvent[] = [...STORE, ...WAITER, ...FACTORY, ...BOUTIQUE, ...PHOTOSHOOT, ...LOOKBOOK, ...CHARITY, ...FESTIVAL, ...FLYER, ...CASINO, ...OPEN_MIC, ...NET_CAFE, ...STREET_FOOD, ...GYM];
