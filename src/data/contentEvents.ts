// ─────────────────────────────────────────────────────────────
// CONTENT EVENTS (Milestone 4 addition, Dec 14: "if you upload a
// video the event that plays is related to the fact that it is a
// video"). Each card belongs to one content type (`content`) and can
// only play after posting that type, through the content check in
// game/events.ts (contentCheck). General chance cards (the rival,
// Yin and Yang, trouble) stay untied for variety. PLACEHOLDER WRITING.
// SAFE TO EXPERIMENT with any text, size, amount or weight.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
const post = (c: string, e: Omit<GameEvent, 'category' | 'content'>): GameEvent => ({ ...e, category: 'chance', content: c });

// ── Photo ────────────────────────────────────────────────────
const PHOTO: GameEvent[] = [
  post('photo', {
    id: 'photo-aesthetic-repost', mood: 'trouble', trouble: 'Outrage', title: 'An Aesthetic Account Stole Your Photo', cast: '@moodboard.daily (2M, no credits)', expression: 'Upset',
    story: 'A huge aesthetic account reposted your photo with no credit. The caption is "vibes". It has more likes than you\'ve had all year.',
    choices: [
      ch('Ask for credit', 'They add "cr: unknown". Technically a credit. Spiritually a crime.', {}),
      ch('Call them out', 'Their followers find you. Half say "ur page is so pretty", half say "weird flex but ok".', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  post('photo', {
    id: 'photo-background-stranger', mood: 'comedy', title: 'The Man in the Background', cast: 'A man eating noodles, perfectly framed', expression: 'Shocked',
    story: 'The top comment on your photo is "NOODLE MAN IS SO REAL FOR THIS". The man eating noodles behind you is now more famous than you.',
    choices: [
      ch('Find the noodle man', 'You track him down. The joint photo: "the crossover we needed".', { size: { fans: 2 }, rolled: { bad: { outcome: 'He wants a cut. He has an agent now. The agent is his nephew.', change: { money: -40 }, size: { fans: 1 } }, unique: { outcome: 'He owns a noodle shop. You\'re on the menu: "The Influencer". Free noodles for life.', size: { fans: 3 }, flag: 'friend:noodle-man' } } }),
      ch('Crop him out', 'The comments riot: "where is noodle man" "justice for noodle man". You learned nothing.', { size: { haters: 1 } }),
    ],
  }),
  post('photo', {
    id: 'photo-edited-accusation', mood: 'trouble', trouble: 'Outrage', title: '"That\'s Photoshopped"', cast: 'A sleuth account with zoom-in arrows', expression: 'Upset',
    story: 'An account has circled a "warped" door frame behind you. Your door frame is just like that. Your flat is old.',
    choices: [
      ch('Film the door frame', 'A video of a wonky door frame. It clears your name and gets weirdly popular.', { size: { fans: 1 } }),
      ch('Ignore it', 'The arrows multiply. Someone circles your ear. "chat is this real"', { size: { haters: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-golden-hour', mood: 'opportunity', title: 'Accidental Masterpiece', cast: 'The sun, doing its best work', expression: 'Delighted',
    story: 'One photo from today is unreal. The light, the angle, the hair. A photographer asks what camera you used. It was your phone.',
    choices: [
      ch('Print it, sell it', 'Fans buy prints. Your mum buys three.', { change: { money: 40 }, size: { fans: 1 } }),
      ch('Make it your profile', 'Profile visits jump. DMs: "ok who is your photographer".', { size: { fans: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-used-in-ad', mood: 'trouble', trouble: 'Legal', title: 'Your Photo Is in an Ad', cast: 'A dentist\'s billboard', expression: 'Shocked',
    story: 'Your photo is on a dentist\'s billboard on the high street. You did not agree to this. Your teeth look great, though.',
    choices: [
      ch('Send an invoice', 'The dentist pays, plus a free cleaning.', { change: { money: 60 } }),
      ch('Post the billboard', 'People love it. The dentist sends a lawyer and also a toothbrush.', { change: heat(8, 'Legal'), size: { fans: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-carousel-swipe', mood: 'comedy', title: 'Slide Seven', cast: 'Slide seven of your carousel', expression: 'Upset',
    story: 'Your 10-photo carousel was perfect except slide seven, which is a blurry photo of your thumb. Everyone swiped to slide seven.',
    choices: [
      ch('Own slide seven', '"no bc slide 7 is the real art". The thumb gets fan art.', { size: { fans: 1 } }),
      ch('Delete and repost', 'The repost does worse. Replies: "where did the thumb go 😐".', { size: { fans: -1 } }),
    ],
  }),
];

// ── Short video ──────────────────────────────────────────────
const VIDEO: GameEvent[] = [
  post('short-video', {
    id: 'video-sound-removed', mood: 'trouble', trouble: 'Legal', title: 'Your Sound Was Removed', cast: 'A silent video of you dancing', expression: 'Upset',
    story: 'The sound on your video was removed for copyright. Now it\'s a silent video of you dancing with intense eye contact.',
    choices: [
      ch('Re-upload with new sound', 'Fine. Worse. Replies: "the og was better tbh".', { size: { fans: -1 } }),
      ch('Leave it silent', 'Silent intense dancing becomes its own trend. Or a warning.', { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: '"why are they staring at me like that 😭". Then a second strike.', change: heat(8, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  post('short-video', {
    id: 'video-stitch-chain', mood: 'opportunity', title: 'The Stitch Chain', cast: 'Forty strangers stitching you', expression: 'Delighted',
    story: 'Someone stitched your video. Then someone stitched that. Forty stitches later, it\'s a whole conversation and you started it.',
    choices: [
      ch('Reply to the chain', 'You join at stitch 41. Replies: "THE ORIGINAL HAS ENTERED".', { size: { fans: 2 } }),
      ch('Stay mysterious', 'People keep asking "where\'s the original". You\'re a legend, quietly.', { size: { fans: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-filter-glitch', mood: 'comedy', title: 'The Filter Glitched', cast: 'A beauty filter, malfunctioning', expression: 'Shocked',
    story: 'For two seconds of your video, the beauty filter glitched and gave you a moustache. Every comment is a timestamp: "0:04".',
    choices: [
      ch('Lean into the moustache', 'A moustache sequel. Replies: "MOUSTACHE ERA".', { size: { fans: 2 } }),
      ch('Explain the filter', '"so you DO use filters?? 🤨" lands in minutes.', { size: { haters: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-dance-injury', mood: 'trouble', trouble: 'Burnout', title: 'You Pulled Something', cast: 'Your hamstring, filing a complaint', expression: 'Upset',
    story: 'The trend dance had a move called "the snap". Something in your leg agreed. You can\'t walk properly.',
    choices: [
      ch('Rest it', 'Two quiet days. Your body thanks you; the algorithm forgets you a little.', { change: { heat: -4 }, size: { fans: -1 } }),
      ch('Film the recovery', 'Sympathy, mostly. Plus a few "bro just lie down 💀" replies.', { change: heat(6, 'Burnout'), size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-loop', mood: 'opportunity', title: 'The Perfect Loop', cast: 'A video that never ends', expression: 'Smug',
    story: 'By accident, your video loops perfectly. People are watching it twelve times without noticing. The algorithm thinks you\'re a genius.',
    choices: [
      ch('Make loops on purpose', 'A loop series. Watch time through the roof.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The next loop doesn\'t loop. Replies: "i feel lied to".', size: { fans: -1 } } } }),
      ch('Enjoy the moment', 'You let this one be special.', { size: { fans: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-wrong-audio', mood: 'comedy', title: 'Wrong Audio', cast: 'A goat screaming, over your outfit reveal', expression: 'Shocked',
    story: 'You posted your outfit reveal with the wrong audio. It\'s a goat screaming. It\'s your best-performing video.',
    choices: [
      ch('Keep the goat', 'The goat becomes your signature. You are "the goat one".', { size: { fans: 2, haters: 1 } }),
      ch('Fix it', 'It flops. Top reply: "bring back the goat".', {}),
    ],
  }),
];

// ── Livestream ───────────────────────────────────────────────
const LIVE: GameEvent[] = [
  post('livestream', {
    id: 'live-troll-raid', mood: 'trouble', trouble: 'Outrage', title: 'Troll Raid', cast: 'Three hundred accounts named "user" + numbers', expression: 'Shocked',
    story: 'Mid-stream, three hundred trolls flood chat with the same copy-pasted insult. It has a typo. They all kept the typo.',
    choices: [
      ch('Slow mode, keep going', 'Chat calms. You read the typo out loud. Your fans laugh.', { change: { heat: -3 }, size: { haters: 1 } }),
      ch('Roast them live', 'Great content. Terrible idea. They come back with a better typo.', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 } }),
      ch('End the stream', 'Safe. Your regulars spam "L" on the way out.', { size: { fans: -1 } }),
    ],
  }),
  post('livestream', {
    id: 'live-donation-goal', mood: 'opportunity', title: 'The Donation Goal', cast: 'A progress bar at 94%', expression: 'Delighted',
    story: 'Your donation goal is at 94%. Chat: "eat a spoon of hot sauce and we finish it 😈".',
    choices: [
      ch('Eat the hot sauce', 'Goal reached. Your soul leaves your body briefly. Iconic clip.', { change: { money: 60 }, size: { fans: 1 } }),
      ch('Say thank you instead', 'Gratitude stream. It reaches 98% and stops. So close.', { change: { money: 30 } }),
    ],
  }),
  post('livestream', {
    id: 'live-mum-in-chat', mood: 'comedy', title: 'Your Mum Is in Chat', cast: '@mumofthecreator (1 follower)', expression: 'Shocked',
    story: 'Your mum has joined chat. She has typed "IS THIS ON" four times and asked if you\'ve eaten.',
    choices: [
      ch('Bring her on screen', 'Mum is a natural. Chat is now just "MUM MUM MUM".', { size: { fans: 2 } }),
      ch('Ignore her', 'She calls your phone. On stream. The ringtone is embarrassing.', { size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('livestream', {
    id: 'live-stream-sniper', mood: 'trouble', trouble: 'Obsession', title: 'Someone Found the Location', cast: 'A viewer who recognised your window', expression: 'Upset',
    story: 'A viewer types the name of your street in chat. Then the colour of your door. Then "brb".',
    choices: [
      ch('End the stream now', 'Safe. Nobody arrives. You check the door twice anyway.', { change: { heat: -2 }, size: { fans: -1 } }),
      ch('Keep streaming', 'Somebody does ring the bell. It\'s a pizza. They ordered you a pizza.', { change: heat(10, 'Obsession'), size: { fans: 1 }, rolled: { bad: { outcome: 'Three people ring the bell. None of them have pizza.', change: heat(14, 'Obsession'), size: { fans: -1 } } } }),
    ],
  }),
  post('livestream', {
    id: 'live-four-hours', mood: 'trouble', trouble: 'Burnout', title: 'Hour Four', cast: 'Chat, still going strong; you, not', expression: 'Upset',
    story: 'It\'s hour four. Chat wants one more hour. Your voice is gone. You\'ve forgotten your own name twice.',
    choices: [
      ch('One more hour', 'Chat loves you. Your throat hates you.', { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch('Say goodnight', '"Already?" says chat, four hours later.', {}),
    ],
  }),
  post('livestream', {
    id: 'live-raid-from-big', mood: 'opportunity', title: 'You Got Raided (Nicely)', cast: 'A big streamer\'s whole audience', expression: 'Delighted',
    story: 'A huge streamer ended their stream by sending all 20,000 viewers to you. You are mid-sandwich.',
    choices: [
      ch('Welcome them warmly', 'You put the sandwich down and charm the room.', { size: { fans: 3 } }),
      ch('Finish the sandwich', 'Twenty thousand people watch you chew. "ngl respect the commitment".', { size: { fans: 1, haters: 1 } }),
    ],
  }),
];

// ── Collab ───────────────────────────────────────────────────
const COLLAB: GameEvent[] = [
  post('collab', {
    id: 'collab-late-partner', mood: 'comedy', title: 'Your Partner Is Late', cast: 'Your collab partner, "five minutes away" for an hour', expression: 'Upset',
    story: 'Your collab partner is "five minutes away". They have been five minutes away for an hour. The light is going.',
    choices: [
      ch('Film the waiting', '"Waiting for my collab partner, hour one". Better than the collab.', { size: { fans: 1 } }),
      ch('Subtweet them', 'They see it. They post their own version. Their fans pick a side.', { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('collab', {
    id: 'collab-stole-credit', mood: 'trouble', trouble: 'Outrage', title: 'They Took the Credit', cast: 'Your partner\'s post, "my idea"', expression: 'Upset',
    story: 'The collab was your idea. Your partner\'s caption says "had this idea at 3am". It was your idea. At 3pm.',
    choices: [
      ch('Let it go', 'You stay friends. Fans: "we know 👀".', {}),
      ch('Post the group chat', 'Receipts. The internet sides with you. Your partner doesn\'t speak to you again.', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  post('collab', {
    id: 'collab-chemistry', mood: 'opportunity', title: 'Chemistry', cast: 'The comments, shipping you', expression: 'Happy',
    story: 'The comments: "the TENSION" "just kiss already". You and your collab partner met an hour ago.',
    choices: [
      ch('Play along', 'Engagement through the roof. Your actual partner is less amused.', { size: { fans: 2, haters: 1 } }),
      ch('Shut it down kindly', 'A polite clarification. Replies: "ok but the eye contact tho".', { size: { fans: 1 } }),
    ],
  }),
  post('collab', {
    id: 'collab-audience-clash', mood: 'trouble', trouble: 'Outrage', title: 'The Audiences Don\'t Mix', cast: 'Two fanbases in one comment section', expression: 'Shocked',
    story: 'Your audience and your partner\'s audience have met. They do not get along. The comments are a war zone.',
    choices: [
      ch('Calm both sides', 'A joint statement. Things settle, a bit.', { change: { heat: -2 }, size: { fans: -1 } }),
      ch('Let them fight', 'Engagement explodes. So does Heat.', { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  post('collab', {
    id: 'collab-sequel', mood: 'opportunity', title: 'They Want a Part Two', cast: 'Your collab partner, excited', expression: 'Delighted',
    story: 'The collab did well. Your partner already has a part two planned. It involves a boat.',
    choices: [
      ch('Agree to the boat', 'Part two is booked. The boat is real.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The boat sinks (slowly, safely, publicly).', size: { fans: 1, haters: 2 } }, unique: { outcome: 'The boat\'s owner is famous. They comment: "who let these two on my boat".', size: { fans: 3 } } } }),
      ch('Keep it a one-off', 'Rare things stay special.', {}),
    ],
  }),
];

// ── Brand deal ───────────────────────────────────────────────
const BRAND: GameEvent[] = [
  post('brand-deal', {
    id: 'brand-product-breaks', mood: 'comedy', title: 'The Product Broke on Camera', cast: 'A "durable" water bottle, in pieces', expression: 'Shocked',
    story: 'You said "it\'s basically indestructible" and dropped it. It destructed.',
    choices: [
      ch('Post it anyway', 'Honest. Funny. The brand does not find it funny.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The brand pulls your fee and posts a statement about "creator misuse".', change: { money: -150 }, size: { haters: 1 } } } }),
      ch('Reshoot quietly', 'Professional. You buy a spare bottle with your own money.', { change: { money: -30 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-scandal', mood: 'trouble', trouble: 'Outrage', title: 'Your Sponsor Is Cancelled', cast: 'A brand trending for the wrong reasons', expression: 'Upset',
    story: 'An hour after your sponsored post, the brand is trending for something terrible. Your ad is still up. Smiling.',
    choices: [
      ch('Drop the brand publicly', 'Swift and principled. You lose the rest of the fee.', { change: { money: -100 }, size: { fans: 1 } }),
      ch('Say nothing', '"they\'re STILL promoting them?? be so fr". Silence is a statement.', { change: heat(10, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-cringe-script', mood: 'comedy', title: 'The Script Is Cringe', cast: 'A marketing team who say "fam"', expression: 'Upset',
    story: 'The brand\'s script says "this product is lit, fam, no cap". You have to say it. In one take. With a straight face.',
    choices: [
      ch('Say it with irony', 'Everyone gets the joke except the brand.', { size: { fans: 2 } }),
      ch('Say it straight', 'Comments: "blink twice if they have you". The money clears.', { change: { money: 50 }, size: { haters: 1 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-competitor', mood: 'opportunity', title: 'The Competitor Slides In', cast: 'A rival brand with a bigger budget', expression: 'Smug',
    story: 'The sponsor\'s competitor DMs: "hey bestie!! 💅 we pay double. exclusive 😉" Your current contract has a clause you didn\'t read.',
    choices: [
      ch('Read the clause first', 'You can\'t switch yet. But now they know your price.', { flag: 'contact:competitor' }),
      ch('Take the money', 'Double the pay. The first brand reads the clause too.', { change: { money: 200, ...heat(10, 'Legal') }, rolled: { bad: { outcome: 'Both brands drop you. One sues.', change: { money: -100, ...heat(14, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-sellout', mood: 'trouble', trouble: 'Outrage', title: '"Sellout"', cast: 'A very early fan, disappointed', expression: 'Upset',
    story: 'One of your first fans comments: "remember when you posted for fun". It has 4,000 likes.',
    choices: [
      ch('Post just for fun', 'A silly, unsponsored post. The early fans nod.', { size: { fans: 1 } }),
      ch('Defend getting paid', 'True and fair. Also, 4,000 people disagree.', { size: { fans: -1, haters: 1 } }),
    ],
  }),
];

// ── Gifted post ──────────────────────────────────────────────
const GIFTED: GameEvent[] = [
  post('gifted', {
    id: 'gifted-ugly', mood: 'comedy', title: 'The Gift Is Ugly', cast: 'A jumper with a horse on it (the horse is screaming)', expression: 'Upset',
    story: 'The brand sent a jumper. There is a horse on it. The horse is screaming. You agreed to post it.',
    choices: [
      ch('Style it seriously', 'You make the horse work. Fashion people are confused and impressed.', { size: { fans: 2 }, rolled: { bad: { outcome: 'You do not make the horse work. "bro got hacked" trends briefly.', size: { haters: 2 } } } }),
      ch('Post it honestly', '"They sent me this." The brand is less excited about part two.', { size: { fans: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-broken', mood: 'trouble', trouble: 'Legal', title: 'It Arrived Broken', cast: 'A parcel that has been through a war', expression: 'Shocked',
    story: 'The gifted item arrived in four pieces. The brand wants the post today.',
    choices: [
      ch('Tell the brand', 'They send another. You post late. They are cross.', { size: { fans: -1 } }),
      ch('Glue it and post', 'Nobody can tell. Unless they zoom. Somebody zooms.', { change: heat(6, 'Legal'), size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-discount-code', mood: 'opportunity', title: 'Your Code Took Off', cast: 'A discount code with your name', expression: 'Delighted',
    story: 'Your discount code is being used a lot. The brand is asking if you want commission instead of a flat fee next time.',
    choices: [
      ch('Take commission', 'Riskier, bigger. The first payout is nice.', { change: { money: 60 } }),
      ch('Keep the flat fee', 'Safe. The brand respects it.', { change: { money: 20 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-for-sasha', mood: 'comedy', title: '{rival} Got the Same Gift', cast: '{rival.handle} (rival), same box', expression: 'Smug',
    story: '{rival} posted the exact same gifted item an hour before you. Same box. Same angle. The comments are comparing.',
    choices: [
      ch('Do it better', 'Your version wins the comparison posts. {rival} is not pleased.', { change: heat(4, 'Outrage'), size: { fans: 2 } }),
      ch('Joke about it', '"great minds or same PR list 😭" lands with both audiences.', { size: { fans: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-more-demands', mood: 'trouble', trouble: 'Burnout', title: 'The Brand Wants More', cast: 'A brand rep with "a few small asks"', expression: 'Upset',
    story: 'The brand DMs: "hiii just a few small asks!! 💕" Three stories, a reel, a carousel and a podcast mention. You don\'t have a podcast.',
    choices: [
      ch('Do the extras', 'They\'re happy. You\'re exhausted.', { change: heat(8, 'Burnout'), size: { fans: 1 } }),
      ch('Politely refuse', 'They say they\'ll "think about future partnerships".', {}),
    ],
  }),
];

// ── Unboxing (filmed) ────────────────────────────────────────
const UNBOX: GameEvent[] = [
  post('unboxing', {
    id: 'unbox-rigged', mood: 'trouble', trouble: 'Outrage', title: '"The Box Was Rigged"', cast: 'A conspiracy account with slow-motion replays', expression: 'Upset',
    story: 'An account slowed your unboxing to 0.1x speed and claims you swapped the item. You did not. Your sleeve just moved.',
    choices: [
      ch('Film it uncut', 'A full, uncut unboxing. Sceptics go quiet. Mostly.', { size: { fans: 1 } }),
      ch('Ignore them', 'The replays spread. "Sleeve-gate" is born.', { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-yin-cut', mood: 'trouble', trouble: 'Legal', title: 'Yin Wants a Cut', cast: 'Yin, with a contract written on a napkin', expression: 'Smug',
    story: 'Yin saw your unboxing do numbers. He says the box came with "promotional terms". The terms are on a napkin.',
    choices: [
      ch('Pay Yin', 'Yin smiles. Yang raises an eyebrow. You have paid for a napkin.', { change: { money: -40 } }),
      ch('Refuse Yin', 'Yin shrugs. Your next box "might be unlucky".', { flag: 'yin:annoyed', rolled: { bad: { outcome: 'Yin posts that you "never paid". His followers are loyal.', change: heat(6, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-kid-fans', mood: 'comedy', title: 'The Kids Are Watching', cast: 'A comment section full of 11-year-olds', expression: 'Shocked',
    story: 'Your unboxings are huge with kids. The comments are all "OPEN MORE" in capitals. A parent emails you about screen time.',
    choices: [
      ch('Make it family-friendly', 'Parents approve. The kids keep screaming. Wholesome chaos.', { size: { fans: 2 } }),
      ch('Change nothing', 'A parenting blog writes about you. Not kindly.', { size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-smell', mood: 'comedy', title: 'The Box Smells', cast: 'A box that smells like a pond', expression: 'Upset',
    story: 'You opened the box on camera. It smells like a pond. You can\'t stop making the face. The face is the video now.',
    choices: [
      ch('Post the face', 'The face becomes a reaction meme.', { size: { fans: 2 } }),
      ch('Cut the face', 'A clean unboxing. Nobody comments much.', {}),
    ],
  }),
  post('unboxing', {
    id: 'unbox-collector', mood: 'opportunity', title: 'A Collector Wants Your Pull', cast: 'A collector with deep pockets', expression: 'Delighted',
    story: 'A collector saw your pull and wants to buy it. The price is silly. The item is still in your hand.',
    choices: [
      ch('Sell it', 'Money now, regret later (maybe).', { change: { money: 80 } }),
      ch('Keep it', 'Your collection grows. Fans respect a keeper.', { size: { fans: 1 } }),
    ],
  }),
];

// ── v0.5 (Dec 15): the niches' own content actions, five cards each. PLACEHOLDER writing. ──
const TRANSITION: GameEvent[] = [
  post('outfit-transition', { id: 'transition-glitch', mood: 'comedy', title: 'The Transition Glitched', cast: 'Half of you, mid-outfit', expression: 'Shocked', story: 'The cut landed one frame late. For a split second you are wearing two outfits and a sock on your ear.', choices: [ch('Post the blooper', '"the blooper >>> the real one". Of course.', { size: { fans: 2 } }), ch('Re-shoot it', 'Clean cut, clean conscience.', {})] }),
  post('outfit-transition', { id: 'transition-copy', mood: 'trouble', trouble: 'Outrage', title: 'Your Clap Got Copied', cast: 'Forty accounts doing your exact clap', expression: 'Smug', story: 'Your clap-to-change move is everywhere. Some credit you. Most do not.', choices: [ch('Start a challenge', 'You turn it into a challenge with your name on it.', { size: { fans: 2 } }), ch('Call out copycats', 'The copycats have fans too.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('outfit-transition', { id: 'transition-brand', mood: 'opportunity', title: 'A Brand Wants a Transition', cast: 'A sock brand, very excited', expression: 'Delighted', story: 'A sock brand asks you to end a transition on their socks. Only the socks. Close up.', choices: [ch('Do the sock reveal', 'Paid in money and socks.', { change: { money: 60 }, size: { fans: 1 } }), ch('Politely pass', 'The sock brand DMs "no worries!! 🧦".', {})] }),
  post('outfit-transition', { id: 'transition-mirror', mood: 'comedy', title: 'The Mirror Cracked', cast: 'A mirror with a new crack', expression: 'Upset', story: 'Mid-spin, your elbow meets the mirror. Seven years of bad luck, one great clip.', choices: [ch('Keep the crack in', '"Cracked mirror era" begins.', { size: { fans: 1 } }), ch('Buy a new mirror', 'A new mirror. Fewer shards, less content.', { change: { money: -40 } })] }),
  post('outfit-transition', { id: 'transition-sasha', mood: 'trouble', trouble: 'Obsession', title: 'Someone Duetted It Badly', cast: 'A stranger duetting every transition you post', expression: 'Shocked', story: 'One account duets every transition you post within a minute. Every single one.', choices: [ch('Block them', 'They make a new account.', { change: heat(4, 'Obsession') }), ch('Duet them back', 'It becomes a weird, popular friendship.', { size: { fans: 2, haters: 1 } })] }),
];

const GAME_CLIP: GameEvent[] = [
  post('game-clip', { id: 'clip-dev-reply', mood: 'opportunity', title: 'The Developer Replied', cast: 'The game’s official account', expression: 'Delighted', story: 'The game’s developer quote-posted your clip: "we did NOT test for this". Their fans are pouring in.', choices: [ch('Ask for a feature', 'They add your name to the credits as "bug finder".', { size: { fans: 2 } }), ch('Say thanks', 'A tidy, wholesome bump.', { size: { fans: 1 } })] }),
  post('game-clip', { id: 'clip-copyright', mood: 'trouble', trouble: 'Legal', title: 'Music Claim on the Clip', cast: 'An automated claim bot', expression: 'Upset', story: 'The in-game soundtrack triggered a copyright claim. Your clip is muted in three countries.', choices: [ch('Dispute it', 'Forms. So many forms.', { change: heat(4, 'Legal') }), ch('Re-upload muted', 'The clip loses its punchline.', {})] }),
  post('game-clip', { id: 'clip-rage', mood: 'trouble', trouble: 'Outrage', title: 'The Rage Was Too Real', cast: 'Your own voice, very loud', expression: 'Shocked', story: 'Your clip includes you screaming at a twelve-year-old in voice chat. The internet has opinions.', choices: [ch('Apologise', 'Short and sincere. Mostly accepted.', { change: { heat: -3 } }), ch('Lean into it', 'Rage sells. So do clips titled "bro lost it 💀".', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 } })] }),
  post('game-clip', { id: 'clip-meme', mood: 'comedy', title: 'Your Fall Became a Meme', cast: 'Your character, falling off a cliff', expression: 'Delighted', story: 'Your character’s ragdoll fall is now a reaction meme. It is used for everything, including weddings.', choices: [ch('Sell the meme', 'A sticker pack. People buy it.', { change: { money: 50 }, size: { fans: 1 } }), ch('Let it be free', 'The meme lives forever. So do you, sort of.', { size: { fans: 2 } })] }),
  post('game-clip', { id: 'clip-fake', mood: 'trouble', trouble: 'Obsession', title: '"This Clip Is Fake"', cast: 'A frame-by-frame analyst', expression: 'Smug', story: 'Someone posted a 20-minute video "proving" your lucky clip is edited. It is not. It was luck.', choices: [ch('Post the raw footage', 'Case closed. The analyst moves on to the moon landing.', { size: { fans: 1 } }), ch('Ignore it', 'The replies fill with "😬 so it IS fake".', { change: heat(4, 'Obsession'), size: { haters: 1 } })] }),
];

const PRANK: GameEvent[] = [
  post('prank-video', { id: 'prank-police', mood: 'trouble', trouble: 'Legal', title: 'Someone Called the Police', cast: 'Two officers, not laughing', expression: 'Shocked', story: 'A passer-by thought your prank was real and called the police. They are here. They want to see the footage.', choices: [ch('Show them everything', 'A warning, and a very long talk.', { change: heat(6, 'Legal') }), ch('Run', 'Never run. The clip of you running is worse.', { change: heat(14, 'Legal'), size: { fans: 2, haters: 2 } })] }),
  post('prank-video', { id: 'prank-victim', mood: 'trouble', trouble: 'Outrage', title: 'The Victim Is Not Okay', cast: 'The person you pranked, crying', expression: 'Upset', story: 'Your prank target is genuinely upset, and their friend just posted about it.', choices: [ch('Apologise on camera', 'It helps. Mostly.', { change: { heat: -2 }, size: { haters: 1 } }), ch('"It’s just a prank"', 'The four most dangerous words online.', { change: heat(12, 'Outrage'), size: { haters: 3 } })] }),
  post('prank-video', { id: 'prank-backfire', mood: 'comedy', title: 'The Prank Backfired', cast: 'Your mum, who saw it coming', expression: 'Smug', story: 'You tried to prank your mum. She pranked you back, better, and she filmed it.', choices: [ch('Post her version', 'Your mum is the star now. Fair.', { size: { fans: 2 } }), ch('Demand a rematch', 'Round two is scheduled.', { size: { fans: 1 } })] }),
  post('prank-video', { id: 'prank-collab', mood: 'opportunity', title: 'A Prank Channel Wants You', cast: 'A big prank channel', expression: 'Delighted', story: 'A big prank channel wants you in their next video. Their pranks are famous. Also infamous.', choices: [ch('Join them', 'Huge views. Half the replies: "this is vile".', { change: heat(8, 'Outrage'), size: { fans: 3, haters: 2 } }), ch('Keep it kind', 'You suggest a wholesome prank. They laugh. Then do it.', { size: { fans: 1 } })] }),
  post('prank-video', { id: 'prank-stitch', mood: 'trouble', trouble: 'Outrage', title: 'Stitched by a Psychologist', cast: 'A psychologist with a whiteboard', expression: 'Shocked', story: 'A psychologist stitched your prank to explain why it is cruel. Calmly. With diagrams.', choices: [ch('Reply thoughtfully', 'A real conversation happens. Rare.', { change: { heat: -3 }, size: { fans: 1 } }), ch('Mock the whiteboard', 'The psychologist replies with a second whiteboard.', { change: heat(8, 'Outrage'), size: { haters: 2 } })] }),
];

const TASTE: GameEvent[] = [
  post('taste-test', { id: 'taste-owner', mood: 'trouble', trouble: 'Outrage', title: 'The Owner Saw Your Review', cast: 'A restaurant owner, hurt', expression: 'Upset', story: 'You gave the dumplings a 4/10. The owner posted a video of their grandmother reading your review.', choices: [ch('Try it again', 'Second visit, better dumplings, better review.', { size: { fans: 2 } }), ch('Stand by it', 'Honesty costs. Some respect it.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('taste-test', { id: 'taste-spicy', mood: 'comedy', title: 'Too Spicy', cast: 'One small, evil pepper', expression: 'Shocked', story: 'The pepper was hotter than advertised. You cried on camera for four minutes.', choices: [ch('Post all four minutes', '"i watched all four minutes. no regrets".', { size: { fans: 2 } }), ch('Cut to the reaction', 'Fifteen seconds of pure regret.', { size: { fans: 1 } })] }),
  post('taste-test', { id: 'taste-queue', mood: 'opportunity', title: 'You Made a Queue', cast: 'Sixty people outside a tiny stall', expression: 'Delighted', story: 'The stall you reviewed has a queue around the block. The owner wants to thank you.', choices: [ch('Accept free food', 'Free food for life. Or a month.', { change: { money: 40 } }), ch('Film the queue', 'A feel-good follow-up.', { size: { fans: 2 } })] }),
  post('taste-test', { id: 'taste-sick', mood: 'trouble', trouble: 'Burnout', title: 'It Did Not Agree With You', cast: 'Your stomach, betrayed', expression: 'Upset', story: 'The seafood was not fresh. You spend the evening very close to the bathroom.', choices: [ch('Rest it off', 'A slow, quiet night.', { change: { heat: -2 } }), ch('Vlog the recovery', 'Views, plus "why are u filming this".', { change: heat(5, 'Burnout'), size: { fans: 1 } })] }),
  post('taste-test', { id: 'taste-tourism', mood: 'opportunity', title: 'The Tourism Board Called', cast: 'A smiling tourism official', expression: 'Delighted', story: 'The city tourism board liked your street-food series. They want three more, paid.', choices: [ch('Take the deal', 'Paid travel. Your mum tells everyone.', { change: { money: 120 }, size: { fans: 1 } }), ch('Stay independent', 'Your reviews stay yours.', { size: { fans: 1 } })] }),
];

const WORKOUT: GameEvent[] = [
  post('workout-challenge', { id: 'workout-form', mood: 'trouble', trouble: 'Outrage', title: 'Your Form Is Being Roasted', cast: 'Every personal trainer online', expression: 'Upset', story: 'Your squat form is the subject of 200 stitches. One trainer drew arrows on your knees.', choices: [ch('Ask for tips', 'Humble, and it works.', { size: { fans: 2 } }), ch('Defend your squat', 'The arrows multiply.', { change: heat(6, 'Outrage'), size: { haters: 2 } })] }),
  post('workout-challenge', { id: 'workout-injury', mood: 'trouble', trouble: 'Burnout', title: 'You Pulled Something', cast: 'Your hamstring, complaining', expression: 'Upset', story: 'Rep twelve was one too many. Something in your leg made a noise.', choices: [ch('Take rest days', 'Boring, but right.', { change: { heat: -3 } }), ch('Push through', 'The clip is impressive. The leg is not.', { change: heat(8, 'Burnout'), size: { fans: 1 } })] }),
  post('workout-challenge', { id: 'workout-join', mood: 'opportunity', title: 'Thousands Joined In', cast: 'A wall of sweaty duets', expression: 'Delighted', story: 'Your challenge caught on. Thousands are posting their attempts with your tag.', choices: [ch('Feature the best ones', 'A community forms.', { size: { fans: 2 } }), ch('Make it harder', 'Round two, extra pain, extra views.', { change: heat(4, 'Burnout'), size: { fans: 2 } })] }),
  post('workout-challenge', { id: 'workout-shake', mood: 'trouble', trouble: 'Legal', title: 'A Shake Sponsor Appears', cast: 'A brand with an unlabelled tub', expression: 'Smug', story: 'A shake brand offers good money to say their powder "melts fat". It does not.', choices: [ch('Say no', 'Your followers trust you a little more.', { size: { fans: 1 } }), ch('Take the money', 'Easy money, until someone checks.', { change: { money: 100, ...heat(10, 'Legal') } })] }),
  post('workout-challenge', { id: 'workout-gran', mood: 'comedy', title: 'A Grandmother Beat Your Time', cast: 'A 78-year-old in a tracksuit', expression: 'Shocked', story: 'A 78-year-old duetted your challenge and beat your time by eleven seconds.', choices: [ch('Challenge her back', 'Replies: "grandma CARRIED". A rivalry is born.', { size: { fans: 2 } }), ch('Bow out gracefully', 'You send her a medal. She posts it.', { size: { fans: 1 } })] }),
];

/** Gaming's weakness (decided Dec 15): collabs can turn sour. Played by contentCheck after a Gaming collab. */
export const COLLAB_SOUR: GameEvent[] = [
  post('collab', { id: 'collab-sour-cancelled', mood: 'trouble', trouble: 'Outrage', niche: 'Gaming', title: 'Your Collab Partner Got Cancelled', cast: 'Your partner, trending for the wrong reasons', expression: 'Shocked', story: 'Two days after your collab, old clips of your partner resurfaced. Bad clips. Your collab is in every thread.', choices: [ch('Distance yourself', 'A clean statement. Some still blame you.', { change: heat(4, 'Outrage'), size: { haters: 1 } }), ch('Defend them', 'Loyal. Also: now you are in it too.', { change: heat(14, 'Outrage'), size: { fans: 1, haters: 3 } })] }),
  post('collab', { id: 'collab-sour-scam', mood: 'trouble', trouble: 'Legal', niche: 'Gaming', title: 'They Were Running a Scam', cast: 'A "giveaway" that never paid out', expression: 'Upset', story: 'Your partner’s giveaway was a scam, and your face was on the thumbnail.', choices: [ch('Refund your fans', 'Expensive, but it ends it.', { change: { money: -120, heat: -4 } }), ch('Say you didn’t know', 'True. Not everyone believes it.', { change: heat(10, 'Legal'), size: { haters: 2 } })] }),
  post('collab', { id: 'collab-sour-meltdown', mood: 'trouble', trouble: 'Burnout', niche: 'Gaming', title: 'Your Partner Melted Down Live', cast: 'Your partner, throwing a chair', expression: 'Shocked', story: 'Mid-collab, your partner rage-quit, threw a chair, and blamed you on stream.', choices: [ch('Stay calm on stream', 'Chat clips your calm face. It travels.', { size: { fans: 2 } }), ch('Clap back', 'The clip of you both yelling is everywhere.', { change: heat(10, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
];

/**
 * Bandwagoning (Dec 15, TB-02): from Influencer, a post that rides a trend
 * hard may bring one of these (config/contentConfig.ts BANDWAGON). Played
 * by contentCheck ahead of the usual content roll, after any post type.
 * PLACEHOLDER cards.
 */
export const BANDWAGON_EVENTS: GameEvent[] = [
  post('bandwagon', { id: 'bandwagon-copycat', mood: 'trouble', trouble: 'Outrage', title: '"You Just Copy Whatever Trends"', cast: 'A thread of your last ten posts, side by side', expression: 'Upset', story: 'Someone lined up your last ten posts next to the trends they copied. The caption: "zero original thoughts".', choices: [ch('Joke about it', 'Self-aware. Most people laugh along.', { change: heat(2, 'Outrage'), size: { fans: 1 } }), ch('Claim it was yours', 'Replies: "ratio + the receipts say otherwise".', { change: heat(10, 'Outrage'), size: { haters: 2 } })] }),
  post('bandwagon', { id: 'bandwagon-oldfans', mood: 'trouble', trouble: 'Outrage', title: 'Your Day-One Fans Are Annoyed', cast: 'Fans who were here before you were big', expression: 'Upset', story: '"You used to make your own stuff." Your oldest followers are posting your early work as a protest.', choices: [ch('Post something original', 'A slower post, but the old fans come back.', { change: { heat: -3 }, size: { fans: 1 } }), ch('Ignore them', 'Some of them leave, loudly.', { change: heat(6, 'Outrage'), size: { fans: -1, haters: 1 } })] }),
  post('bandwagon', { id: 'bandwagon-creator', mood: 'trouble', trouble: 'Outrage', title: 'The Trend\'s Creator Called You Out', cast: 'The small creator who started it', expression: 'Shocked', story: 'The creator who started the trend posted: "big accounts never credit us". Your post is the example.', choices: [ch('Credit and shout out', 'Gracious. Their fans thank you.', { size: { fans: 2 } }), ch('Trends belong to everyone', 'Technically true. Badly received.', { change: heat(12, 'Outrage'), size: { haters: 3 } })] }),
  post('bandwagon', { id: 'bandwagon-meme', mood: 'comedy', trouble: 'Outrage', title: 'You Became the Bandwagon Meme', cast: 'A cartoon wagon with your face on it', expression: 'Shocked', story: 'There is now a meme of a wagon with your face on it, rolling from trend to trend.', choices: [ch('Post the meme yourself', 'Laughing at yourself wins people over.', { size: { fans: 2 } }), ch('Ask people to stop', 'The Streisand effect, live.', { change: heat(8, 'Outrage'), size: { haters: 2 } })] }),
];

export const CONTENT_EVENTS: GameEvent[] = [...PHOTO, ...VIDEO, ...LIVE, ...COLLAB, ...BRAND, ...GIFTED, ...UNBOX, ...TRANSITION, ...GAME_CLIP, ...PRANK, ...TASTE, ...WORKOUT, ...COLLAB_SOUR, ...BANDWAGON_EVENTS];
