// ─────────────────────────────────────────────────────────────
// JOB EVENTS (Milestone 4 addition, Dec 14: "each job should have
// its own collection and variety"). Each card belongs to one job
// (`job`) and can only play after a shift of that job, through the
// job check in game/events.ts (jobCheck), not the general chance pool.
// Money is scaled to the job's pay. Writing rules: docs/WRITING_GUIDE.md.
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
    id: 'store-slushie', mood: 'comedy', title: 'The slushie machine is leaking', cast: 'A leaking slushie machine', expression: 'Shocked',
    story: 'The slushie machine won\'t stop pouring, and there\'s blue ice all over the floor. You could film it for Flaunt or just clean it up.',
    choices: [
      ch('Film the mess', 'People love the video of you standing in a blue puddle, and some of them follow you. Top comment: "every job has a day like this 😭"', { size: { fans: 2 }, rolled: { bad: { outcome: 'Your manager walks in while you\'re filming and docks your pay. The video still brings in a few followers.', change: { money: -35 }, size: { fans: 1 } } } }),
      ch('Mop it up', 'It takes half an hour, but the floor is clean and nobody complains.', {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-famous-customer', mood: 'opportunity', title: 'A famous creator walks in', cast: '@nova.void, a famous gaming creator', expression: 'Shocked',
    story: '@nova.void, one of the biggest gaming creators on Flaunt, comes in late at night to buy gum. Nobody else has recognised her.',
    choices: [
      ch('Ask for a selfie', 'She says yes and even tags you. Some of her fans follow you after seeing the photo.', { size: { fans: 2 }, rolled: { bad: { outcome: 'She says no, then posts about shop staff who won\'t leave her alone. Her fans find you and leave nasty comments.', size: { haters: 2 } } } }),
      ch('Serve her as normal', 'On her way out she thanks you for not making a fuss. She mentions you in a post, and a few of her fans follow you.', { size: { fans: 1 } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-3am-philosopher', mood: 'comedy', title: '"Are your followers even real?"', cast: 'A talkative man at the till', expression: 'Smug',
    story: 'A customer recognises you from Flaunt. He says most followers are bots and wants to argue about it while you scan his shopping.',
    choices: [
      ch('Film the argument', 'The video gets people talking and you gain followers. Some commenters think he had a point and make fun of you.', { size: { fans: 2, haters: 1 } }),
      ch('Just ring him up', 'He pays, says "think about it", and leaves. The queue starts moving again.', {}),
    ],
  }),
  job('convenience-store', {
    id: 'store-fan-shoplifter', mood: 'trouble', trouble: 'Obsession', title: 'A fan is shoplifting', cast: 'A teenage fan with stolen crisps', expression: 'Upset',
    story: 'You catch a teenager hiding crisps under their hoodie. They recognise you straight away. "Wait, you\'re {player.handle}? I love your posts. Please don\'t tell anyone."',
    choices: [
      ch('Report it', 'Your manager thanks you. The teenager tells their friends, and a few of them post that you got a fan in trouble.', { size: { haters: 1 } }),
      ch('Let them go', 'You pay for the crisps yourself. They post about how kind you were, and some of their friends follow you.', { change: { money: -20 }, size: { fans: 1 }, rolled: { bad: { outcome: 'Your manager sees it on camera and takes the stolen stock out of your pay. The footage leaks, and people online say you helped a thief.', change: { money: -35, ...heat(6, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-scratch-card', mood: 'opportunity', title: 'A customer left a winning ticket', cast: 'A customer who forgot their ticket', expression: 'Delighted',
    story: 'A customer has just walked out and left a scratch card behind. You check it, and it\'s a winner. They\'re still outside.',
    choices: [
      ch('Run after them', 'They\'re so grateful they give you some of the winnings. Someone films it, and a few people follow you for being honest.', { change: { money: 15 }, size: { fans: 1 } }),
      ch('Keep the ticket', 'You cash it in and nobody comes back to ask.', { change: { money: 60 }, rolled: { bad: { outcome: 'They come back, and your manager checks the camera. You return the winnings, pay a little extra to say sorry, and get an official warning.', change: { money: -10, ...heat(4, 'Legal') } } } }),
    ],
  }),
  job('convenience-store', {
    id: 'store-tiktok-manager', mood: 'comedy', title: 'Your manager wants to go viral', cast: 'Darren, your manager', expression: 'Upset',
    story: 'Darren, your manager, wants the shop to be famous on Flaunt. He\'s planned a dance for the two of you next to the hot dogs, and he wants to film it now.',
    choices: [
      ch('Do the dance', 'It\'s awkward, and that\'s why people share it. You get new followers, plus some comments making fun of you.', { size: { fans: 2, haters: 1 } }),
      ch('Politely say no', 'Darren is disappointed but he gets it. He films it on his own instead.', {}),
    ],
  }),
];

// ── Waiting tables ($40, anyone) ─────────────────────────────
const WAITER: GameEvent[] = [
  job('waiting-tables', {
    id: 'strange-customer', mood: 'comedy', title: 'He sent it back again', cast: 'A man who keeps sending his food back', expression: 'Shocked',
    story: 'A customer has sent the same steak back three times. Now he\'s raising his voice, and the whole restaurant is watching.',
    choices: [
      ch('Call the manager', 'Your manager takes over and gives him a refund. You don\'t get a tip, but it\'s no longer your problem.', {}),
      ch('Film him for Flaunt', 'Anyone who\'s worked in a restaurant loves it, and you gain followers. Others say it\'s wrong to film a customer.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'He has a big following of his own. He posts that you filmed him without asking and threatens to sue. Some of your followers leave.', change: heat(10, 'Legal'), size: { fans: -2, haters: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-proposal', mood: 'opportunity', title: 'A proposal at table six', cast: 'A nervous man with a ring', expression: 'Happy',
    story: 'The man at table six is about to propose, and the ring is in the dessert you\'re carrying. "Please don\'t drop it," he whispers.',
    choices: [
      ch('Serve it carefully', 'It goes perfectly and she says yes. They leave you a big tip and tag you in their photos.', { change: { money: 30 }, size: { fans: 1 } }),
      ch('Film the moment', 'She says yes, and your video is shared everywhere. A few people say you should have asked first.', { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'She says no. He asks you not to post it, but it\'s already up. People are angry that you shared the worst moment of his year.', change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: 'She says yes. They love your video so much that they pay you to film the wedding too.', change: { money: 80 }, size: { fans: 2 } } } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-exposure', mood: 'trouble', trouble: 'Outrage', title: '"Can I pay with a shoutout?"', cast: 'A man who wants a free meal', expression: 'Upset',
    story: 'A customer finishes three courses, then offers you a shoutout instead of paying. "I\'ve got 2,000 followers," he says. "It\'s worth more than the bill."',
    choices: [
      ch('Make him pay', 'He pays, then posts that the service was rude. A few of his followers leave you bad comments.', { size: { haters: 1 } }),
      ch('Post about it', 'You share the story and other waiters love it, so you gain followers. His friends start attacking you in the comments.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-critic', mood: 'trouble', trouble: 'Burnout', title: 'A food critic is here', cast: 'A food critic with a notebook', expression: 'Shocked',
    story: 'A well-known food critic has just sat down in your section. Your manager begs you to make it perfect, but the kitchen is already behind.',
    choices: [
      ch('Give it everything', 'The service is flawless and the review mentions you by name. You get a bonus and a few new followers, but you\'re worn out.', { change: { money: 40, ...heat(6, 'Burnout') }, size: { fans: 1 } }),
      ch('Serve them as normal', 'The review says the food was good and the service was fine. Your manager can live with that.', {}),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-tray', mood: 'comedy', title: 'You dropped a full tray', cast: 'A tray of broken glasses', expression: 'Shocked',
    story: 'You drop a whole tray of glasses. The restaurant goes silent and everyone turns to look at you.',
    choices: [
      ch('Take a bow', 'The whole room claps. Someone posts the video, and a few people follow you for how you handled it.', { size: { fans: 1 } }),
      ch('Say the floor\'s wet', 'Your manager checks and the floor is dry. The broken glasses come out of your pay.', { change: { money: -15 } }),
    ],
  }),
  job('waiting-tables', {
    id: 'waiter-recognised', mood: 'trouble', trouble: 'Obsession', title: 'Fans booked your table', cast: 'Four fans with a birthday cake', expression: 'Shocked',
    story: 'Four fans booked a table because they found out you work here. They\'ve brought a cake with your face on it, and they want you to eat it with them.',
    choices: [
      ch('Eat the cake together', 'They post it with the restaurant tagged, and you gain followers. Now a lot more people know where to find you.', { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch('Say you\'re working', 'They understand, but they\'re disappointed. One posts that you were colder than they expected, and a few people unfollow.', { size: { fans: -1 } }),
    ],
  }),
];

// ── Factory shift ($75, 2 slots, anyone) ─────────────────────
const FACTORY: GameEvent[] = [
  job('factory', {
    id: 'factory-asmr', mood: 'opportunity', title: 'A very satisfying machine', cast: 'A packing machine', expression: 'Delighted',
    story: 'Your machine makes a click that\'s really satisfying to listen to. It would make a great video, but phones aren\'t allowed on the factory floor.',
    choices: [
      ch('Record ten seconds', 'People play it on repeat and ask for more. You gain a good number of followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Your supervisor catches you. You get a written warning and lose part of today\'s pay.', change: { money: -30, ...heat(4, 'Legal') } } } }),
      ch('Follow the rules', 'You leave your phone in your pocket and finish the shift without any trouble.', {}),
    ],
  }),
  job('factory', {
    id: 'factory-overtime', mood: 'trouble', trouble: 'Burnout', title: 'Can you stay late?', cast: 'A supervisor with a clipboard', expression: 'Upset',
    story: 'Your supervisor is short of people tonight and asks you to work a second shift. The pay is good, but you can barely keep your eyes open.',
    choices: [
      ch('Take the extra shift', 'You earn good money, but you\'re so tired that you fall asleep on the bus and miss your stop.', { change: { money: 60, ...heat(8, 'Burnout') } }),
      ch('Go home', 'You get a proper night\'s sleep and feel better for it.', { change: { heat: -3 } }),
    ],
  }),
  job('factory', {
    id: 'factory-coworker-fan', mood: 'comedy', title: 'A coworker is a fan', cast: 'Big Tony, the forklift driver', expression: 'Happy',
    story: 'Big Tony drives the forklift and has never said a word to you. Today he shows you his phone: he\'s liked every one of your posts. "Could you help me look good in photos?"',
    choices: [
      ch('Give him a makeover', 'Tony looks great, and people love the photos you post of him. You gain followers. He says he\'ll ask you again next time he has to dress up.', { size: { fans: 2 }, flag: 'friend:tony' }),
      ch('Thank him quietly', 'You tell him it means a lot, but you\'re not a stylist. He nods and says he\'ll keep watching.', {}),
    ],
  }),
  job('factory', {
    id: 'factory-safety', mood: 'trouble', trouble: 'Legal', title: 'The inspector saw your clip', cast: 'A safety inspector', expression: 'Shocked',
    story: 'A safety inspector has seen a clip you filmed on the factory floor. You\'re not wearing your gloves in it, and that\'s against the rules.',
    choices: [
      ch('Delete the clip', 'The inspector lets it go. A few followers who liked your factory clips leave.', { size: { fans: -1 } }),
      ch('Say it was staged', 'The inspector doesn\'t believe you. You get a fine, and it goes on the record.', { change: { money: -50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('factory', {
    id: 'factory-lunch', mood: 'comedy', title: 'Someone keeps eating your lunch', cast: 'An empty lunch box', expression: 'Smug',
    story: 'Someone at work has taken your lunch from the fridge again. You could post about it, or find a way to live with it.',
    choices: [
      ch('Post about it', 'Everyone with a shared fridge understands. A few people follow you to find out who it was.', { size: { fans: 1 }, rolled: { bad: { outcome: 'It turns out to be your supervisor\'s nephew. Your supervisor cuts your hours, and you earn less.', change: { money: -40 } }, unique: { outcome: 'The thief sees your post and says sorry on camera, with a cake. The video takes off and brings in a lot of followers.', size: { fans: 3 } } } }),
      ch('Bring two lunches', 'You spend more on food, but at least one of them is still there at lunchtime.', { change: { money: -10 } }),
    ],
  }),
  job('factory', {
    id: 'factory-defect', mood: 'opportunity', title: 'Free factory rejects', cast: 'A box of rejected products', expression: 'Delighted',
    story: 'The factory is throwing out a box of products with tiny marks on them. They work fine. Your supervisor says you can take what you want.',
    choices: [
      ch('Unbox them on Flaunt', 'People like seeing what factories throw away. You pick up a few followers.', { size: { fans: 1 } }),
      ch('Sell them online', 'They sell quickly, and you make some extra cash.', { change: { money: 50 } }),
    ],
  }),
];

// ── Boutique shift ($30, Fashion) ────────────────────────────
const BOUTIQUE: GameEvent[] = [
  job('boutique-shift', {
    id: 'boutique-sasha', mood: 'trouble', trouble: 'Outrage', title: '{rival} comes into the shop', cast: '{rival.handle} (rival)', expression: 'Smug',
    story: '{rival.handle}, your rival on Flaunt, walks in during your shift. "Oh, you work here? Cute. Can you find me something original?"',
    choices: [
      ch('Serve {rival.him} well', 'You\'re polite and helpful, so {rival.she} has nothing to complain about. {rival.She} leaves without buying anything, and things stay calm.', { change: { heat: -2 } }),
      ch('Style {rival.him} badly', '{rival.She} posts the outfit and says you did it on purpose. Some people find it hilarious and follow you, but {rival.his} fans are furious. You two are openly feuding now.', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 }, flag: 'feud:sasha' }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-tags-on', mood: 'trouble', trouble: 'Legal', title: 'She\'s returning a worn dress', cast: 'A woman returning a dress', expression: 'Upset',
    story: 'A customer wants a refund on a dress she says she\'s never worn. You saw her wearing it on Flaunt on Saturday.',
    choices: [
      ch('Refuse the refund', 'Your manager backs you up. She complains about you online, and a few people believe her.', { size: { haters: 1 } }),
      ch('Post her photo', 'You post her Saturday photo next to the receipt, and people find it funny. You gain followers, but she says you shared her details and threatens to take it further.', { change: heat(8, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-window', mood: 'opportunity', title: 'Style the shop window', cast: 'Two bare mannequins', expression: 'Delighted',
    story: 'The person who does the shop window has quit. Your manager gives you one hour, two mannequins and anything you want from the shop.',
    choices: [
      ch('Try something bold', 'People stop in the street to take pictures and tag you. You gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Your manager thinks it looks messy. You have to pay for the clothes you cut up.', change: { money: -15 } }, unique: { outcome: 'A fashion account picks it as the best window of the week, and you gain a lot of followers. Other shops are starting to notice your work.', size: { fans: 3 }, flag: 'job:window-stylist' } } }),
      ch('Keep it simple', 'It looks tidy. Your manager is happy and gives you a small bonus.', { change: { money: 10 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-steal-fit', mood: 'comedy', title: 'A customer wants your outfit', cast: 'A customer who likes your outfit', expression: 'Smug',
    story: 'A customer points at what you\'re wearing and wants to buy all of it. Most of it isn\'t from this shop.',
    choices: [
      ch('Sell them something similar', 'They leave with a full bag, and you earn commission.', { change: { money: 25 } }),
      ch('Say it\'s second-hand', 'You tell them how you find good second-hand clothes. They post your tips, and a few people follow you.', { size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-dressing-room', mood: 'trouble', trouble: 'Obsession', title: 'A fan won\'t leave', cast: 'A fan in the dressing room', expression: 'Shocked',
    story: 'A fan has been in the dressing room for two hours, hoping to talk to you. Other customers are waiting.',
    choices: [
      ch('Ask them to leave', 'They leave upset and post that you were rude. A few people unfollow you.', { size: { fans: -1 } }),
      ch('Take a photo together', 'They\'re thrilled and post it, which brings you a few followers. The post also says when you work, so more fans may turn up.', { change: heat(8, 'Obsession'), size: { fans: 1 } }),
    ],
  }),
  job('boutique-shift', {
    id: 'boutique-discount', mood: 'opportunity', title: 'Staff discount day', cast: 'A rail of discounted clothes', expression: 'Delighted',
    story: 'Staff get 70% off today. The jacket you\'ve wanted for a month is still here, but it would cost about as much as you earn in a shift.',
    choices: [
      ch('Buy the jacket', 'It looks great on you. You post a photo in it, and a few people follow you.', { change: { money: -30 }, size: { fans: 1 } }),
      ch('Save your money', 'You put it back on the rail. It\'s gone by the end of your shift.', {}),
    ],
  }),
];

// ── Paid photoshoot ($400, Rising, Beloved/Relatable) ────────
const PHOTOSHOOT: GameEvent[] = [
  job('paid-photoshoot', {
    id: 'shoot-diva-photographer', mood: 'trouble', trouble: 'Burnout', title: 'Five hours, still not happy', cast: 'Marco, the photographer', expression: 'Upset',
    story: 'Marco, the photographer, has been shooting for five hours and still hasn\'t got the picture he wants. "Again. Sadder, but more expensive."',
    choices: [
      ch('Keep going', 'He finally gets it, and the photo is beautiful. It brings you new followers, but you\'re exhausted.', { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch('Ask to stop', 'Marco isn\'t happy, but he lets you go. You\'re paid for fewer hours.', { change: { money: -50 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-retouch', mood: 'trouble', trouble: 'Outrage', title: 'They edited your body', cast: 'The edited campaign photos', expression: 'Shocked',
    story: 'The brand has released your photos, and they\'ve made your waist half its real size. Your followers noticed and want to know if you agreed to it.',
    choices: [
      ch('Post the original', 'People thank you for being honest, and you gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'People thank you for being honest, but the brand says you broke the contract and keeps part of your fee.', change: { money: -150, ...heat(6, 'Legal') }, size: { fans: 1 } } } }),
      ch('Say nothing', 'People decide you were fine with it. You get a wave of angry comments.', { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-bts', mood: 'opportunity', title: 'Someone filmed you dancing', cast: 'An intern with a phone', expression: 'Delighted',
    story: 'You danced between shots to keep warm, and the intern filmed it. They offer to send you the video. It\'s a bit embarrassing.',
    choices: [
      ch('Post the video', 'People like it more than the serious photos. You gain followers.', { size: { fans: 2 } }),
      ch('Ask them to delete', 'They delete it in front of you, and nobody else sees it.', {}),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-late-payment', mood: 'trouble', trouble: 'Legal', title: 'The brand wants money back', cast: 'The brand\'s accounts department', expression: 'Upset',
    story: 'The brand emails to say it paid you too much for the shoot, and it wants some of the money back. You\'re fairly sure the amount was right.',
    choices: [
      ch('Send the money', 'You pay it back. They thank you and the matter is closed.', { change: { money: -40 } }),
      ch('Post the email', 'Other creators say this brand did the same to them. You gain followers for speaking up, but the brand calls it a lie and gets its lawyers involved.', { change: heat(10, 'Legal'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-wardrobe-fail', mood: 'comedy', title: 'The zip just broke', cast: 'A broken zip', expression: 'Shocked',
    story: 'The zip on the main outfit breaks right before the most important photo. The stylist has already gone home.',
    choices: [
      ch('Staple it together', 'It holds, and nobody can tell in the photos. The client adds a bonus for saving the shoot.', { change: { money: 40 } }),
      ch('Wear it backwards', 'The client likes it better that way and uses the photo. A few people follow you because of it.', { size: { fans: 1 }, rolled: { bad: { outcome: 'The client hates it. You have to pay towards a second shoot.', change: { money: -100 } }, unique: { outcome: 'The client loves it so much that it becomes the main photo. You get a bonus and new followers.', change: { money: 100 }, size: { fans: 2 } } } }),
    ],
  }),
  job('paid-photoshoot', {
    id: 'shoot-landmark', mood: 'trouble', trouble: 'Legal', title: 'Nobody got a permit', cast: 'A worried production manager', expression: 'Upset',
    story: 'You\'re shooting at a famous landmark, and it turns out nobody asked for permission. Security is walking over. The photographer tells you to keep posing.',
    choices: [
      ch('Stop the shoot', 'You leave before there\'s any trouble. The shoot ends early, so you\'re paid less.', { change: { money: -50 } }),
      ch('Keep posing', 'The photos are stunning and bring in followers. Security takes your name and reports you.', { change: heat(10, 'Legal'), size: { fans: 2 } }),
    ],
  }),
];

// ── Lookbook shoot ($900, Influencer, Fashion) ───────────────
const LOOKBOOK: GameEvent[] = [
  job('lookbook-shoot', {
    id: 'lookbook-designer-tantrum', mood: 'trouble', trouble: 'Burnout', title: 'The designer walked out', cast: 'A stressed designer', expression: 'Shocked',
    story: 'The designer hates the lighting and has walked off set. Everyone is waiting, and nobody is in charge. You know how to run a shoot.',
    choices: [
      ch('Run the shoot yourself', 'You get every photo done. The brand pays you extra and credits you, but you go home exhausted.', { change: { money: 150, ...heat(8, 'Burnout') }, size: { fans: 1 } }),
      ch('Wait for the designer', 'The designer comes back four hours later and says sorry. You finish very late and very tired.', { change: heat(4, 'Burnout') }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-couture', mood: 'comedy', title: 'The dress has a guard', cast: 'A security guard for one dress', expression: 'Shocked',
    story: 'The next dress is so expensive that it came with its own security guard. Nobody outside this room has seen it, and the brand wants it kept secret until launch.',
    choices: [
      ch('Model it carefully', 'You don\'t touch anything you shouldn\'t, and the photos look amazing. You gain followers when they come out.', { size: { fans: 2 } }),
      ch('Post a sneak peek', 'Everyone wants to know what the dress is, and you gain a lot of followers. The brand is annoyed, but lets it go.', { size: { fans: 3 }, rolled: { bad: { outcome: 'The brand is furious that you broke the agreement. It takes back a big part of your fee and sends a lawyer\'s letter. The post still brings in a few followers.', change: { money: -400, ...heat(12, 'Legal') }, size: { fans: 1 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-editor', mood: 'opportunity', title: 'A magazine editor is watching', cast: 'A magazine editor with her notebook', expression: 'Happy',
    story: 'An editor from a big fashion magazine is at the back of the room, taking notes. Getting to know her could lead to work.',
    choices: [
      ch('Introduce yourself', 'She\'s friendly and mentions you on Flaunt, so you gain followers. She takes your number and says she\'ll call if something comes up.', { size: { fans: 2 }, flag: 'contact:editor', rolled: { bad: { outcome: 'She says she knows who you are, and she doesn\'t mean it kindly. People nearby hear it and gossip about you online.', size: { haters: 1 } } } }),
      ch('Keep working', 'You focus on the shoot, and she likes that. She shares one of the photos and leaves you her card. You may hear from her soon.', { size: { fans: 1 }, flag: 'contact:editor' }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-real-fur', mood: 'trouble', trouble: 'Outrage', title: 'The coat is real fur', cast: 'A coat made of real fur', expression: 'Upset',
    story: 'The last outfit is a coat, and the label says it\'s real fur. You know a lot of people will be angry if you wear it. The brand will pay extra if you do.',
    choices: [
      ch('Refuse to wear it', 'You lose part of your fee. People hear that you said no, and many of them follow you for it.', { change: { money: -200 }, size: { fans: 2 } }),
      ch('Wear it anyway', 'You get the extra money, but the photos cause outrage. You lose followers and get a flood of angry comments.', { change: { money: 200, ...heat(12, 'Outrage') }, size: { fans: -1, haters: 3 } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-other-model', mood: 'trouble', trouble: 'Outrage', title: 'She keeps blocking your light', cast: 'A model who keeps stepping past her mark', expression: 'Smug',
    story: 'The other model has 9 million followers and keeps stepping in front of you. "Oops, sorry babe!" She doesn\'t look sorry.',
    choices: [
      ch('Out-pose her', 'The photographer picks your shots, and you gain followers. She posts that some people are desperate, and her fans know she means you.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch('Be friendly to her', 'You share your snacks and start chatting. She tags you in a post, and some of her fans follow you.', { size: { fans: 2 }, rolled: { bad: { outcome: 'She posts that you\'re the only nice person on set. The others think you were gossiping with her, and they complain about you online.', size: { haters: 2 } } } }),
    ],
  }),
  job('lookbook-shoot', {
    id: 'lookbook-afterparty', mood: 'opportunity', title: 'You\'re invited to the afterparty', cast: 'Fashion people at a party', expression: 'Delighted',
    story: 'The shoot is done and everyone\'s going to a party. There will be useful people there, but you\'ve been working since early morning.',
    choices: [
      ch('Stay and meet people', 'You talk to everyone and get tagged in lots of photos. You gain followers, but you barely sleep.', { change: heat(6, 'Burnout'), size: { fans: 2 } }),
      ch('Leave early', 'You say hello, take one good photo and go home. The photo brings in a few followers.', { size: { fans: 1 } }),
    ],
  }),
];


// ── Reputation jobs (Milestone 5) ────────────────────────────
const CHARITY: GameEvent[] = [
  job('charity-drive', {
    id: 'charity-mayor', mood: 'opportunity', title: 'The mayor wants a photo', cast: 'The mayor and his two photographers', expression: 'Happy',
    story: 'The mayor has come to have his picture taken at the charity drive. He walks straight up to you, because people know your face.',
    choices: [
      ch('Pose with the mayor', 'The local news uses the photo and mentions your name. You gain followers.', { size: { fans: 2 } }),
      ch('Keep serving food', 'A photographer catches you looking after people while the mayor waits. A few people follow you for it.', { size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-donation-box', mood: 'comedy', title: 'Nobody is donating', cast: 'An empty donation box', expression: 'Upset',
    story: 'People keep walking past the donation box, and it\'s almost empty. You could try to get their attention, or put in some money yourself.',
    choices: [
      ch('Put on a show', 'You sing, badly, for every coin that goes in. The box fills up, people share the video, and you gain followers.', { size: { fans: 2 } }),
      ch('Put in $20', 'It isn\'t much, but the box is no longer empty. The organisers thank you.', { change: { money: -20 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-clout-accusation', mood: 'trouble', trouble: 'Outrage', title: '"They only do it for likes"', cast: 'An anonymous account', expression: 'Upset',
    story: 'An anonymous account says you only volunteer to look good. You never asked anyone to post about it.',
    choices: [
      ch('Don\'t reply', 'Someone who was there says you worked all day without filming anything. People like that, and a few follow you.', { size: { fans: 1 } }),
      ch('Defend yourself', 'It looks like you\'re bragging about charity work. More people agree with the account, and you get nasty comments.', { change: heat(4, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-old-lady', mood: 'opportunity', title: 'Three hundred knitted scarves', cast: 'An old woman with her knitted scarves', expression: 'Delighted',
    story: 'An old woman has knitted 300 scarves to sell for the charity. She\'s hardly sold any, and asks if you could show them to your followers.',
    choices: [
      ch('Post her scarves', 'They sell out in an hour, and people love her. You gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Resellers buy them all and charge triple. People blame you for it in the comments.', size: { haters: 1 } }, unique: { outcome: 'A fashion brand orders more. She insists on giving you a share for helping, and you gain followers too.', change: { money: 200 }, size: { fans: 2 } } } }),
      ch('Buy one yourself', 'She picks a colour for you and wraps it up. You\'re warm all the way home.', { change: { money: -15 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-burnout', mood: 'trouble', trouble: 'Burnout', title: 'Too many good causes', cast: 'Your full calendar', expression: 'Upset',
    story: 'Every charity in town has asked for your help, and you said yes to all of them. You haven\'t had a day off in two weeks.',
    choices: [
      ch('Drop a few', 'You call and explain. Most of them understand, and you finally get some rest.', { change: { heat: -4 } }),
      ch('Keep every promise', 'You turn up to all of them, and people admire you for it. A few follow you, but you\'re running on no sleep.', { change: heat(8, 'Burnout'), size: { fans: 1 } }),
    ],
  }),
  job('charity-drive', {
    id: 'charity-sasha-shows-up', mood: 'comedy', title: '{rival} is volunteering too', cast: '{rival.handle} (rival)', expression: 'Smug',
    story: '{rival}, your rival on Flaunt, turns up with a camera crew. {rival.She} serves the same bowl of soup again and again until the shot looks right.',
    choices: [
      ch('Ignore {rival.him}', 'You get on with serving food. People notice who\'s really helping, and you gain followers.', { size: { fans: 2 } }),
      ch('Film {rival.him}', 'You post {rival.him} asking for another take. People find it funny and follow you, but {rival.his} fans say you\'re being petty.', { change: heat(4, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
];

const FESTIVAL: GameEvent[] = [
  job('festival-crew', {
    id: 'festival-backstage', mood: 'opportunity', title: 'Backstage with the headliner', cast: 'The festival headliner', expression: 'Delighted',
    story: 'You bring the headliner their food and they stop to chat. They mention that the crew are having a dance-off later, if you\'re up for it.',
    choices: [
      ch('Ask for a photo', 'They pull you in for a selfie. You post it and gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'Security sees your phone. Photos aren\'t allowed backstage, and you lose part of your pay.', change: { money: -60 } } } }),
      ch('Just have a chat', 'You talk about how long the day has been. They thank you by name on stage, and a few people look you up.', { size: { fans: 1 } }),
      ch('Join the dance-off', 'You\'re in. You can enter the dance-off from Action → Special.', { opensSpecial: 'dance-off' }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-mud', mood: 'comedy', title: 'The festival is a mud bath', cast: 'A muddy festival field', expression: 'Upset',
    story: 'It\'s rained all day and the field is deep mud. You\'ve just lost a shoe in it, and you still have hours to work.',
    choices: [
      ch('Film the mud', 'You show everyone the spot where your shoe went in. People at home are glad they\'re not there, and they love the video. You gain followers.', { size: { fans: 2 } }),
      ch('Buy new boots', 'The festival shop charges far too much, but your feet are dry.', { change: { money: -45 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-lost-kid', mood: 'opportunity', title: 'A lost child at the gate', cast: 'A lost child with a balloon', expression: 'Happy',
    story: 'A small child comes up to you at the gate, crying. "I can\'t find my mum."',
    choices: [
      ch('Find the parents', 'You find them ten minutes later. They know you from Flaunt and post a thank-you, which brings you followers.', { size: { fans: 2 } }),
      ch('Call security', 'Security has a team for this. The child is back with their mum before your break.', {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-fan-mob', mood: 'trouble', trouble: 'Obsession', title: 'Fans are blocking the gate', cast: 'A crowd of your followers', expression: 'Shocked',
    story: 'You\'re checking wristbands when a group of your followers spots you. They all want photos, and the queue behind them is getting angry.',
    choices: [
      ch('Take quick selfies', 'They post them all day, and you gain followers. More fans come to the gate to find you, and it gets hard to handle.', { change: heat(6, 'Obsession'), size: { fans: 2 } }),
      ch('Keep checking wristbands', 'The queue moves again. One fan posts that you ignored them, and a few people unfollow.', { size: { fans: -1 } }),
    ],
  }),
  job('festival-crew', {
    id: 'festival-overtime', mood: 'trouble', trouble: 'Burnout', title: 'Work until 4am?', cast: 'A tired crew boss', expression: 'Upset',
    story: 'The night crew hasn\'t turned up. Your boss offers double pay if you stay until four in the morning.',
    choices: [
      ch('Stay until 4am', 'You earn double, but you\'ve been on your feet for eighteen hours and you\'re exhausted.', { change: { money: 110, ...heat(8, 'Burnout') } }),
      ch('Go home', 'You get some sleep. They find someone else to cover it.', {}),
    ],
  }),
  job('festival-crew', {
    id: 'festival-stage-dive', mood: 'comedy', title: 'A singer jumps at you', cast: 'A singer jumping off the stage', expression: 'Shocked',
    story: 'A singer jumps off the stage and there\'s no crowd below, only you. Everyone is filming.',
    choices: [
      ch('Catch them', 'You catch them, and the crowd goes wild. The video is everywhere, and you gain a lot of followers.', { size: { fans: 3 }, rolled: { bad: { outcome: 'You both end up on the floor. Nobody\'s hurt and a few people follow you, but many more share the clip to laugh at you.', size: { fans: 1, haters: 2 } } } }),
      ch('Step aside', 'They land safely on the crash mat, get up and carry on singing.', {}),
    ],
  }),
];

const FLYER: GameEvent[] = [
  job('flyer-promo', {
    id: 'flyer-what-app', mood: 'comedy', title: '"What does this app do?"', cast: 'A curious grandmother', expression: 'Shocked',
    story: 'A grandmother reads your flyer and asks what the app does. You have no idea. The flyer only says "WIN BIG".',
    choices: [
      ch('Make something up', 'You tell her it\'s for recipes. She downloads it because she trusts you, and that could come back to you if it\'s a scam.', { change: heat(3, 'Legal') }),
      ch('Admit you don\'t know', '"Then I wouldn\'t hand it out, love," she says, and gives you the flyer back.', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-police', mood: 'trouble', trouble: 'Legal', title: 'A police officer has questions', cast: 'A police officer', expression: 'Upset',
    story: 'A police officer reads your flyer twice. "Who do you work for? And do you have a permit for this?" You don\'t.',
    choices: [
      ch('Hand over the flyers', 'The officer takes them all and lets you go. With nothing left to hand out, you lose today\'s pay.', { change: { money: -60 } }),
      ch('Talk your way out', 'The officer lets you go this time, but writes down your name.', { change: heat(8, 'Legal'), rolled: { bad: { outcome: 'The officer doesn\'t believe you. You get a fine and your name goes in a report.', change: { money: -150, ...heat(10, 'Legal') } } } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-fan-spots', mood: 'trouble', trouble: 'Outrage', title: 'A follower filmed you', cast: 'A follower with their phone out', expression: 'Shocked',
    story: 'A follower films you handing out flyers for the dodgy app and posts it. The caption is "so this is how they pay the rent 😭".',
    choices: [
      ch('Joke about it', 'You reply "rent won\'t pay itself". A few people follow you for that, but more of them say you\'re promoting a scam.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch('Ask for it down', 'They post your message instead. Now you\'re being mocked for the flyers and for trying to hide it.', { size: { haters: 2 } }),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-boss-bonus', mood: 'opportunity', title: 'A bonus for one post', cast: 'A man in sunglasses', expression: 'Smug',
    story: 'The man who pays you for the flyers has an idea. "Post the app on your own page, and there\'s extra cash in it for you."',
    choices: [
      ch('Post the app', 'You get the cash. Your followers say it looks like a scam and ask if you\'ve been hacked.', { change: { money: 150, ...heat(8, 'Legal') }, size: { haters: 2 } }),
      ch('Stick to flyers', 'He shrugs and pays you the usual amount.', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rain', mood: 'comedy', title: 'The flyers are soaked', cast: 'A soggy pile of flyers', expression: 'Upset',
    story: 'It\'s pouring and the flyers are falling apart in your hands. The man who hired you texts: "still need those out today 👍"',
    choices: [
      ch('Post the soggy pile', 'You post a photo with the caption "going well". People who hate their jobs relate, and a few follow you.', { size: { fans: 1 } }),
      ch('Bin them and leave', 'You go home early. He never checks, and you still get paid.', {}),
    ],
  }),
  job('flyer-promo', {
    id: 'flyer-rival-gang', mood: 'trouble', trouble: 'Obsession', title: '"This is our corner"', cast: 'Two people from another flyer team', expression: 'Shocked',
    story: 'Two people handing out flyers for a different app tell you to move. "We\'re here every day. Find your own corner."',
    choices: [
      ch('Move along', 'You find another corner. It\'s quieter, but the pay is the same.', {}),
      ch('Stay where you are', 'You argue in the street and someone films it. It brings in a few followers and a few haters, and strangers start coming to that corner to look for you.', { change: heat(6, 'Obsession'), size: { fans: 1, haters: 1 } }),
    ],
  }),
];

const CASINO: GameEvent[] = [
  job('casino-promo', {
    id: 'casino-big-win', mood: 'opportunity', title: 'Film a fake win', cast: 'A casino marketer', expression: 'Smug',
    story: 'The casino app wants a video of you winning a huge jackpot. The win isn\'t real, but you\'d be paid well to act like it is.',
    choices: [
      ch('Film the fake win', 'You get paid, and most people believe it. A few call you out for promoting gambling.', { change: { money: 300, ...heat(10, 'Legal') }, size: { haters: 1 }, rolled: { bad: { outcome: 'You get paid, but someone proves the win was staged. You lose followers, get a flood of hate, and could be in legal trouble.', change: { money: 300, ...heat(16, 'Legal') }, size: { fans: -2, haters: 3 } } } }),
      ch('Refuse to fake it', 'They\'re annoyed, but they pay your normal fee and use a normal advert.', {}),
    ],
  }),
  job('casino-promo', {
    id: 'casino-young-fans', mood: 'trouble', trouble: 'Outrage', title: 'Parents are complaining', cast: 'A group of angry parents', expression: 'Upset',
    story: 'A group of parents has started a petition against you. They say many of your followers are teenagers, and you\'re advertising a gambling app to them.',
    choices: [
      ch('Add age warnings', 'The parents calm down. Some of your younger followers leave.', { change: { heat: -3 }, size: { fans: -1 } }),
      ch('Ignore the petition', 'The news picks it up. A lot of people are angry with you now.', { change: heat(10, 'Outrage'), size: { haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-vip', mood: 'opportunity', title: 'A VIP night at the casino', cast: 'A man from the casino', expression: 'Delighted',
    story: 'The casino invites you to its VIP night. The food is free, but they\'d like to see you gamble with your own money.',
    choices: [
      ch('Go and gamble', 'You play until closing time. What you win or lose is down to luck, and people talk about the casino\'s promoter being at the tables.', { moneyRange: [-500, 1_500], change: heat(6, 'Legal') }),
      ch('Just enjoy the food', 'You eat well, chat to other guests and don\'t place a single bet. A few of them follow you.', { size: { fans: 1 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-regulator', mood: 'trouble', trouble: 'Legal', title: 'A letter from the regulator', cast: 'An official letter', expression: 'Shocked',
    story: 'The gambling regulator has written to you. It thinks your casino posts may break advertising rules and wants an explanation.',
    choices: [
      ch('Hire a lawyer', 'It costs a lot, but the lawyer answers for you and the regulator is mostly satisfied.', { change: { money: -400, heat: -6 } }),
      ch('Post the letter', 'A few people cheer you on and follow you. Many more say the regulator is right, and now it\'s taking a closer look at you.', { change: heat(14, 'Legal'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-fan-lost-money', mood: 'trouble', trouble: 'Outrage', title: 'A fan lost their rent', cast: 'A DM from a fan', expression: 'Upset',
    story: 'A fan messages you: "i used your casino code and lost my rent money. i\'m not angry, i just wanted you to know."',
    choices: [
      ch('Cover their rent', 'You send the money and don\'t post about it. It was the right thing to do, and things feel calmer.', { change: { money: -250, heat: -4 } }),
      ch('Call it their choice', 'They share your reply. People are furious, and you lose followers.', { change: heat(10, 'Outrage'), size: { fans: -2, haters: 3 } }),
    ],
  }),
  job('casino-promo', {
    id: 'casino-slot-machine', mood: 'comedy', title: 'You won a real jackpot', cast: 'A winning slot machine', expression: 'Shocked',
    story: 'You\'re filming the casino advert when the machine pays out a real jackpot. It\'ll look fake, because you\'re paid to promote the place.',
    choices: [
      ch('Keep the money', 'It\'s yours. Plenty of people think it was set up, and the regulator might too.', { moneyRange: [200, 2_000], change: heat(8, 'Legal') }),
      ch('Give it to charity', 'You donate all of it on camera. People are impressed, and you gain followers.', { change: { heat: -4 }, size: { fans: 2 } }),
    ],
  }),
];

// ── Milestone 6: the four new niche jobs (six cards each, as M4 asks) ──
const OPEN_MIC: GameEvent[] = [
  job('open-mic', {
    id: 'openmic-crowd-work', mood: 'opportunity', title: 'A first date in the front row', cast: 'A couple on their first date', expression: 'Delighted',
    story: 'You ask a couple in the front row how long they\'ve been together. "About forty minutes," they say. The whole room is waiting for your next line.',
    choices: [
      ch('Joke with them', 'You help them flirt, and the room loves it. The clip brings you followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'You push the joke too far and one of them walks out. People online say you ruined their date.', size: { haters: 1 } } } }),
      ch('Leave them alone', 'You wish them luck and move on. They come up afterwards to thank you, and they follow you with their friends.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-bomb', mood: 'trouble', trouble: 'Burnout', title: 'Nobody is laughing', cast: 'Forty people not laughing', expression: 'Upset',
    story: 'You\'re three jokes in and nobody has laughed. You still have two minutes left on stage.',
    choices: [
      ch('Joke about it', 'You admit it\'s going badly, and that gets your first real laugh. A few people follow you afterwards.', { size: { fans: 1 } }),
      ch('Finish early', 'You say goodnight and walk off. It stays on your mind all evening.', { change: heat(4, 'Burnout') }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-heckler', mood: 'trouble', trouble: 'Outrage', title: 'A man is heckling you', cast: 'A man shouting from the front row', expression: 'Smug',
    story: 'A man in the front row shouts "say something funny!" in the middle of your best joke. Someone is filming.',
    choices: [
      ch('Make fun of him', 'The room bursts out laughing. The clip gets shared and you gain followers, though some people say you were harsh.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'You go too far and the room goes quiet. The clip gets shared as you bullying someone in the audience.', change: heat(10, 'Outrage'), size: { haters: 2 } } } }),
      ch('Give him the mic', 'You offer him the microphone and he freezes. The room claps for you, and a few people follow.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-scout', mood: 'opportunity', title: 'A festival scout is watching', cast: 'Someone from a comedy festival', expression: 'Delighted',
    story: 'The host tells you a scout from a comedy festival is in the room, looking for new acts. You\'re on next.',
    choices: [
      ch('Try your new jokes', 'They go down really well. The scout shares a clip of you, and you gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'They don\'t land. Someone posts the silence, and you get a few mean comments.', size: { haters: 1 } }, unique: { outcome: 'The scout loves them and pays you to do a second set tonight. The clip brings in a lot of followers.', change: { money: 120 }, size: { fans: 3 } } } }),
      ch('Use your best jokes', 'They work, like they usually do. A few people in the audience follow you.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-stolen', mood: 'trouble', trouble: 'Legal', title: 'They told your joke', cast: 'The comic on before you', expression: 'Shocked',
    story: 'The comic on before you has just told your joke, word for word. You were about to do it.',
    choices: [
      ch('Call them out online', 'You post your old video next to theirs. Some people believe you and follow, but the other comic\'s fans are angry with you.', { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
      ch('Tell a different joke', 'You swap it for something new and it gets a big laugh. A few people follow you.', { size: { fans: 1 } }),
    ],
  }),
  job('open-mic', {
    id: 'openmic-mic', mood: 'comedy', title: 'The microphone stopped working', cast: 'A broken microphone', expression: 'Upset',
    story: 'The microphone cuts out right before the punchline. Forty people are looking at you and can\'t hear a thing.',
    choices: [
      ch('Act out the ending', 'You mime the punchline and it\'s funnier than the joke was. The clip brings in followers.', { size: { fans: 2 } }),
      ch('Shout the ending', 'Most of the room hears it, and you get a polite laugh.', {}),
    ],
  }),
];

const NET_CAFE: GameEvent[] = [
  job('internet-cafe', {
    id: 'netcafe-lan', mood: 'opportunity', title: 'You\'re hosting game night', cast: 'Thirty players', expression: 'Happy',
    story: 'Your boss lets you run Friday\'s gaming tournament. Thirty people have come, and they\'re all taking it seriously. You could stream it or join in.',
    choices: [
      ch('Stream the final', 'Your commentary is loud and excited, and viewers love it. You gain followers.', { size: { fans: 2 } }),
      ch('Play in it', 'You\'re knocked out in the first round, but you\'re a good loser. A few of the players follow you.', { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-rage', mood: 'trouble', trouble: 'Outrage', title: 'He threw a keyboard', cast: 'A man who just lost his match', expression: 'Shocked',
    story: 'A regular customer loses his match and throws his keyboard across the café. Someone sends you the video.',
    choices: [
      ch('Post the video', 'People share it and you gain followers. He\'s embarrassed, and his friends say you shouldn\'t have posted it.', { change: heat(5, 'Outrage'), size: { fans: 2, haters: 1 } }),
      ch('Clean it up', 'You pick up the keys and let him cool down. He says sorry and pays for the keyboard.', {}),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-pro', mood: 'opportunity', title: 'A pro player needs help', cast: 'A pro player who keeps losing', expression: 'Upset',
    story: 'A professional player is practising in your café and losing every match. They ask if there\'s something wrong with the mouse.',
    choices: [
      ch('Offer some advice', 'They try it and start winning. They thank you on their stream, and you gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: '"Did I ask?" they say. They complain about you on their stream, and their fans leave you nasty comments.', size: { haters: 2 } } } }),
      ch('Get them another mouse', 'It helps, or at least they think it does. They tag the café and you in a post, and you get a few followers.', { size: { fans: 1 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-outage', mood: 'trouble', trouble: 'Burnout', title: 'The internet is down', cast: 'Twenty angry players', expression: 'Shocked',
    story: 'The internet goes down in the middle of a tournament. Twenty people turn around and look at you.',
    choices: [
      ch('Stream the repair', 'You film yourself trying every cable until it works. People enjoy it and you gain followers, but it\'s a stressful hour.', { change: heat(4, 'Burnout'), size: { fans: 2 } }),
      ch('Hand out free snacks', 'You pay for them, and everyone waits calmly until it\'s back.', { change: { money: -25 } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-cheater', mood: 'trouble', trouble: 'Legal', title: 'You caught a cheater', cast: 'A kid using cheats', expression: 'Smug',
    story: 'You notice a kid using cheats in the tournament. "If I win, I\'ll split the prize with you," they whisper. "Just don\'t say anything."',
    choices: [
      ch('Report them', 'They\'re out of the tournament. The organisers thank you in a post, and a few people follow you.', { size: { fans: 1 } }),
      ch('Take half the prize', 'They win, and you get your share. If anyone finds out, you\'re both in trouble.', { change: { money: 60, ...heat(8, 'Legal') }, rolled: { bad: { outcome: 'Someone overheard you, and by the evening it\'s online. You have to give the money back, and people call you corrupt.', change: heat(14, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  job('internet-cafe', {
    id: 'netcafe-retro', mood: 'comedy', title: 'An old arcade machine', cast: 'An old arcade machine', expression: 'Happy',
    story: 'Your boss finds an old arcade machine in the storeroom. It still works, but it keeps swallowing coins.',
    choices: [
      ch('Try for a record', 'You post the highest score in the café, and a few people follow you to see if anyone beats it.', { size: { fans: 1 } }),
      ch('Film it eating coins', 'You film it swallowing coin after coin. Everyone remembers a machine like that, and you gain followers.', { size: { fans: 2 } }),
    ],
  }),
];

const STREET_FOOD: GameEvent[] = [
  job('street-food-stall', {
    id: 'streetfood-rain', mood: 'trouble', trouble: 'Burnout', title: 'It\'s rained all day', cast: 'An empty stall in the rain', expression: 'Upset',
    story: 'It\'s been raining since you opened, and you\'ve had two customers. One of them only wanted directions.',
    choices: [
      ch('Film the rain', 'You film the steam, the rain and the food. People find it cosy, and a few follow you.', { size: { fans: 1 } }),
      ch('Close early', 'You go home dry, but you lose the afternoon\'s takings.', { change: { money: -20 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-recipe', mood: 'opportunity', title: '"You\'re cooking it wrong"', cast: 'A grandmother watching you cook', expression: 'Smug',
    story: 'A grandmother has been watching you cook and can\'t keep quiet any longer. "No, no. Let me show you how my mother made it."',
    choices: [
      ch('Let her cook', 'She takes over and the queue gets longer. People love the video of her telling you off, and you gain followers.', { size: { fans: 2 } }),
      ch('Do it your way', 'She shakes her head, but she still buys two portions and leaves a tip.', { change: { money: 10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-critic', mood: 'trouble', trouble: 'Outrage', title: 'A food critic is ordering', cast: 'A food critic with her notebook', expression: 'Smug',
    story: 'A food critic orders your special. She takes one bite and starts writing. A good review would bring in customers.',
    choices: [
      ch('Ask what she thinks', 'She likes it but says it needs salt. Her video brings you a few followers and a few rude comments.', { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: 'She hates it and says so in her review. People leave you nasty comments about your cooking.', change: heat(6, 'Outrage'), size: { haters: 2 } }, unique: { outcome: 'She calls it the best street food in the city. You sell out and gain a lot of followers.', change: { money: 80 }, size: { fans: 3 } } } }),
      ch('Give her free dessert', 'You pay for it yourself. She enjoys it, but it doesn\'t change her review.', { change: { money: -10 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-tourists', mood: 'opportunity', title: 'Forty hungry tourists', cast: 'Forty tourists with a guide', expression: 'Delighted',
    story: 'A tour bus stops right in front of your stall. Forty people get off, all hungry and all filming.',
    choices: [
      ch('Serve them all', 'You sell everything you have. They post their food and tag you, so you gain followers too.', { change: { money: 70 }, size: { fans: 2 } }),
      ch('Put on a show', 'You cook with big flames and explain every step. They all post it, and you gain followers.', { size: { fans: 2 } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-inspector', mood: 'trouble', trouble: 'Legal', title: 'A surprise health inspection', cast: 'A health inspector with her clipboard', expression: 'Shocked',
    story: 'A health inspector arrives without warning. You already know the fridge is warmer than it should be.',
    choices: [
      ch('Tell her about it', 'She thanks you for being honest. You pay a small fine and pass the inspection.', { change: { money: -30 } }),
      ch('Offer her free food', 'She says no and writes that down too. Now she\'s checking everything very carefully.', { change: heat(8, 'Legal'), rolled: { bad: { outcome: 'She puts a warning notice on the stall. Customers post photos of it, and people say your food isn\'t safe.', change: heat(12, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  job('street-food-stall', {
    id: 'streetfood-gull', mood: 'comedy', title: 'A seagull stole an order', cast: 'A seagull', expression: 'Shocked',
    story: 'A seagull lands on your stall and grabs a customer\'s wrap. It hasn\'t flown off yet, and you have your phone.',
    choices: [
      ch('Film the seagull', 'You catch the moment it flies away with the food. People love it, and you gain followers.', { size: { fans: 2 } }),
      ch('Chase it away', 'It drops the wrap and flies off. You make the customer a new one.', {}),
    ],
  }),
];

const GYM: GameEvent[] = [
  job('gym-front-desk', {
    id: 'gym-transformation', mood: 'opportunity', title: 'A member wants to share', cast: 'A gym member with an old photo', expression: 'Delighted',
    story: 'A member shows you a photo from a year ago, before they started training. "Would you tell my story on your page? It might help someone."',
    choices: [
      ch('Make the video', 'You tell it kindly. People say it made them want to start too, and you gain followers.', { size: { fans: 2 } }),
      ch('Suggest keeping it private', 'You talk about how strangers can be online. They think it over and thank you for being careful.', { change: { heat: -2 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-influencer-clash', mood: 'trouble', trouble: 'Obsession', title: 'A fight over the squat rack', cast: 'Two gym creators', expression: 'Shocked',
    story: 'Two creators both want to film at the same squat rack, and neither will move. Other members are waiting to use it.',
    choices: [
      ch('Give them time slots', 'It works, and members thank you online. One of the creators posts that you were bossy.', { size: { fans: 1, haters: 1 } }),
      ch('Film the argument', 'People find it funny and you gain followers. Both creators are angry with you, and their fans start turning up at the gym to find you.', { change: heat(5, 'Obsession'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-mirror-filmer', mood: 'trouble', trouble: 'Obsession', title: 'Filming in the changing room', cast: 'A man with his phone out', expression: 'Upset',
    story: 'A member tells you a man is filming in the changing room. Everyone at the desk is waiting to see what you do.',
    choices: [
      ch('Ban him', 'You make him delete it and leave. Members thank you online, but he posts lies about you and a few people believe him.', { size: { fans: 1, haters: 1 } }),
      ch('Do nothing', 'A member posts that you were told and didn\'t act. People are angry with you, and they don\'t feel safe there.', { change: heat(6, 'Obsession'), size: { haters: 1 } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-6am', mood: 'comedy', title: 'The 6am regular', cast: 'Gary, a man in his seventies', expression: 'Delighted',
    story: 'Gary is 71 and hasn\'t missed a 6am workout in years. Today he asks if he could be in one of your videos.',
    choices: [
      ch('Film his workout', 'People love Gary and say he\'s their new motivation. You gain followers.', { size: { fans: 2 } }),
      ch('Thank him kindly', 'You tell him you\'re not filming today. "No problem," he says, and goes to warm up.', {}),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-guru', mood: 'trouble', trouble: 'Legal', title: 'Selling shakes by the lockers', cast: 'A man selling shakes', expression: 'Smug',
    story: 'A man is selling shakes with no label by the lockers. He says he\'ll give you a cut if you don\'t tell your manager.',
    choices: [
      ch('Ask him to leave', 'He packs up and goes. A member posts about how you handled it, and a few people follow you.', { size: { fans: 1 } }),
      ch('Take the money', 'You look the other way and get paid. If someone gets ill, you\'re part of it.', { change: { money: 50, ...heat(8, 'Legal') } }),
    ],
  }),
  job('gym-front-desk', {
    id: 'gym-burnout', mood: 'trouble', trouble: 'Burnout', title: 'Can you cover tonight?', cast: 'Your manager', expression: 'Upset',
    story: 'The person on the evening shift is ill. Your manager asks if you can stay and cover it for extra pay.',
    choices: [
      ch('Stay and cover', 'You earn a bit more, but it\'s a very long day and you\'re worn out.', { change: { money: 30, ...heat(5, 'Burnout') } }),
      ch('Go home', 'You rest, and your manager finds someone else.', { change: { heat: -2 } }),
    ],
  }),
];

export const JOB_EVENTS: GameEvent[] = [...STORE, ...WAITER, ...FACTORY, ...BOUTIQUE, ...PHOTOSHOOT, ...LOOKBOOK, ...CHARITY, ...FESTIVAL, ...FLYER, ...CASINO, ...OPEN_MIC, ...NET_CAFE, ...STREET_FOOD, ...GYM];
