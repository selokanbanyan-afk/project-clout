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

// ── Dec 26 (ADR-095): each niche's middle and high content, five cards each. PLACEHOLDER writing. ──
const NICHE_STEPS: GameEvent[] = [
  post('thrift-flip', { id: 'flip-note', mood: 'comedy', title: 'A Note in the Pocket', cast: 'A shopping list from 1987', expression: 'Delighted', story: 'There was a shopping list in the lining. "Eggs, milk, forgive Diane." The comments only care about Diane.', choices: [ch('Look for Diane', 'Diane replies. She has been forgiven since 1991.', { size: { fans: 3 } }), ch('Frame the list', 'It hangs in your room now. Diane approves.', { size: { fans: 1 } })] }),
  post('thrift-flip', { id: 'flip-vintage', mood: 'trouble', trouble: 'Outrage', title: 'You Cut Up a Collector’s Piece', cast: 'A vintage expert, breathing heavily', expression: 'Shocked', story: 'An expert says the jacket you cut was one of nine ever made. You turned it into a bag.', choices: [ch('Say sorry', 'They forgive you, slowly. Many people learn what a label is.', { size: { fans: 1 } }), ch('Defend the bag', 'Half the internet agrees. The other half is wearing vintage.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 2 } })] }),
  post('couture-reveal', { id: 'gown-museum', mood: 'opportunity', title: 'A Museum Wants the Gown', cast: 'A curator in white gloves', expression: 'Delighted', story: 'A museum wants to show your gown. In a glass box. With a small card that has your name on it.', choices: [ch('Lend it to them', 'They pay for the loan. Your card is slightly crooked.', { change: { money: 600 }, size: { fans: 2 } }), ch('Keep it at home', 'It stays on the chair with your other clothes.', { size: { fans: 1 } })] }),
  post('couture-reveal', { id: 'gown-beads', mood: 'comedy', title: 'The Beads Came Off', cast: '4,000 beads, rolling', expression: 'Shocked', story: 'One thread snapped on camera. The beads are still coming out from under the sofa.', choices: [ch('Post the bead rain', 'It becomes a sleep video. Eight hours long.', { size: { fans: 3 } }), ch('Sew them back on', 'You film that too. It is oddly calming.', { size: { fans: 1 } })] }),
  post('pie-fight', { id: 'pie-bill', mood: 'trouble', trouble: 'Legal', title: 'The Cleaning Bill', cast: 'The studio owner, holding a mop', expression: 'Upset', story: 'There is cream in the lights, the vents and the owner’s car. The car was parked outside.', choices: [ch('Pay for the cleaning', 'The owner is happy. The vents smell of vanilla.', { change: { money: -120 } }), ch('Call it art', 'The owner posts photos of the car.', { change: heat(6, 'Legal'), size: { fans: 1, haters: 1 } })] }),
  post('pie-fight', { id: 'pie-grandma', mood: 'comedy', title: 'Grandma Wants a Rematch', cast: 'Grandma, with a pie behind her back', expression: 'Smug', story: 'Grandma has watched the sketch eleven times. She says your aim was "adorable". She is not smiling.', choices: [ch('Accept', 'You never saw it coming. Everyone else did.', { size: { fans: 3 } }), ch('Hide', 'She found you. She always finds you.', { size: { fans: 1 } })] }),
  post('comedy-special', { id: 'special-heckler', mood: 'comedy', title: 'The Heckler Was Funnier', cast: 'Row three, a man with nachos', expression: 'Smug', story: 'A man in row three got the biggest laugh of the night. He was asking for the bathroom.', choices: [ch('Bring him on tour', 'He opens for you now. He still asks for the bathroom.', { size: { fans: 3 } }), ch('Cut him out', 'The comments ask "where is nacho man".', { size: { haters: 1 } })] }),
  post('comedy-special', { id: 'special-critic', mood: 'trouble', trouble: 'Outrage', title: 'A Critic Wrote 2,000 Words', cast: 'A critic who has never laughed', expression: 'Upset', story: 'The review calls your special "a plate-based cry for help". The headline is worse.', choices: [ch('Read it on stage', 'It is the best five minutes you have done.', { size: { fans: 3 } }), ch('Answer every point', 'Point 14 was a mistake.', { change: heat(7, 'Outrage'), size: { haters: 2 } })] }),
  post('speedrun', { id: 'run-verify', mood: 'trouble', trouble: 'Obsession', title: 'They Are Checking Your Run', cast: 'A moderator with a spreadsheet', expression: 'Shocked', story: 'The leaderboard team is checking your run frame by frame. Frame 4,012 "raises questions".', choices: [ch('Send the full video', 'It is clean. Frame 4,012 was a sneeze.', { size: { fans: 2 } }), ch('Call them jealous', 'The spreadsheet gets a second tab.', { change: heat(6, 'Obsession'), size: { haters: 2 } })] }),
  post('speedrun', { id: 'run-kid', mood: 'comedy', title: 'Beaten by a Nine-Year-Old', cast: 'A child, eating cereal', expression: 'Shocked', story: 'A nine-year-old beat your time by two minutes. One hand was holding a spoon.', choices: [ch('Ask for lessons', 'The lessons are strict. Your time improves.', { size: { fans: 3 } }), ch('Ask for a rematch', 'You lose again. The spoon was bigger this time.', { size: { fans: 1 } })] }),
  post('boss-fight', { id: 'boss-dev', mood: 'opportunity', title: 'The Studio Saw Your Fight', cast: 'The person who designed the boss', expression: 'Delighted', story: 'The boss’s designer watched your fight and cried a little. They want to pay you to test the next one.', choices: [ch('Test the next boss', 'It is worse. You are paid for every scream.', { change: { money: 500 } }), ch('Ask for easy mode', 'They laugh. Then they add one, named after you.', { size: { fans: 2 } })] }),
  post('boss-fight', { id: 'boss-wall', mood: 'trouble', trouble: 'Outrage', title: 'Your Neighbour Heard Everything', cast: 'A neighbour in a dressing gown', expression: 'Upset', story: 'Your neighbour heard forty minutes of "WHY WON’T YOU DIE". They would like to talk.', choices: [ch('Bring cake', 'They play the game too. They are better than you.', { size: { fans: 1 } }), ch('Stream it louder', 'The building starts a group chat about you.', { change: heat(5, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('pack-with-me', { id: 'pack-zip', mood: 'comedy', title: 'The Suitcase Opened', cast: 'A baggage belt full of your socks', expression: 'Shocked', story: 'Your case opened on the belt. Two hundred people watched your socks go round.', choices: [ch('Film the lap', 'The socks get a fan page.', { size: { fans: 3 } }), ch('Walk away calmly', 'You buy new socks. You do not look back.', { change: { money: -20 } })] }),
  post('pack-with-me', { id: 'pack-brand', mood: 'opportunity', title: 'A Suitcase Brand Called', cast: 'A very organised person', expression: 'Delighted', story: 'A suitcase brand liked how you pack. They want one more video, with their case, and "less screaming".', choices: [ch('Make the video', 'You scream quietly.', { change: { money: 150 } }), ch('Stay honest', 'You say your old case is fine. People trust that.', { size: { fans: 2 } })] }),
  post('city-in-a-day', { id: 'city-guide', mood: 'trouble', trouble: 'Outrage', title: 'The Tour Guides Are Angry', cast: 'Nine guides with nine umbrellas', expression: 'Upset', story: 'The city’s guides say nobody can see it in a day. They made a video. It is a day long.', choices: [ch('Take their tour', 'It is much better. You admit it on camera.', { size: { fans: 3 } }), ch('Post your map again', 'The umbrellas point at you now.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('city-in-a-day', { id: 'city-mayor', mood: 'opportunity', title: 'The Mayor Followed You', cast: 'The mayor’s very young assistant', expression: 'Delighted', story: 'The mayor shared your film. The city wants to pay for a longer one, with more bridges.', choices: [ch('Film the bridges', 'There are so many bridges.', { change: { money: 500 }, size: { fans: 1 } }), ch('Show the real city', 'You film the bakery instead. Locals cry.', { size: { fans: 3 } })] }),
  post('keepy-uppy', { id: 'keepy-window', mood: 'trouble', trouble: 'Legal', title: 'That Was a Window', cast: 'A window, until recently', expression: 'Shocked', story: 'The ball went through a window. The person behind it was eating soup.', choices: [ch('Pay and say sorry', 'They keep the ball. That is fair.', { change: { money: -80 } }), ch('Run', 'The soup person posts the video.', { change: heat(6, 'Legal'), size: { fans: 1, haters: 2 } })] }),
  post('keepy-uppy', { id: 'keepy-dog', mood: 'comedy', title: 'A Dog Has Your Record', cast: 'A dog called Kevin', expression: 'Delighted', story: 'A dog called Kevin did forty-one. You did fewer. Kevin has a sponsor already.', choices: [ch('Challenge Kevin', 'Kevin wins. Kevin is a professional.', { size: { fans: 3 } }), ch('Congratulate Kevin', 'Kevin’s owner sends you a photo of Kevin.', { size: { fans: 1 } })] }),
  post('summit-climb', { id: 'summit-flag', mood: 'comedy', title: 'Someone Was Already Up There', cast: 'A couple having a picnic', expression: 'Shocked', story: 'At the top, a couple in sandals offered you a sandwich. There is a path on the other side.', choices: [ch('Eat the sandwich', 'It is a very good sandwich. The clip does very well.', { size: { fans: 3 } }), ch('Cut them out', 'A sandal is still in the shot.', { size: { haters: 1 } })] }),
  post('summit-climb', { id: 'summit-rescue', mood: 'trouble', trouble: 'Legal', title: 'The Rescue Team Has Notes', cast: 'A rescuer with a list', expression: 'Upset', story: 'Mountain rescue made a list of everything you did wrong. The list has chapters.', choices: [ch('Read the list aloud', 'You may have saved someone. The rescuers nod.', { size: { fans: 2 } }), ch('Climb it at night', 'They wait at the bottom, arms crossed.', { change: heat(8, 'Legal'), size: { fans: 2, haters: 2 } })] }),
  post('thrift-flip', { id: 'flip-order', mood: 'opportunity', title: 'Everyone Wants One', cast: 'A queue of strangers with old jeans', expression: 'Delighted', story: 'Your messages are full of photos of old jeans. "Can you do mine?" There are 300 of them.', choices: [ch('Take ten orders', 'Your fingers hurt. Your wallet does not.', { change: { money: 90 } }), ch('Teach them instead', 'Three hundred people buy scissors.', { size: { fans: 2 } })] }),
  post('thrift-flip', { id: 'flip-sleeve', mood: 'comedy', title: 'Three Sleeves', cast: 'A shirt with one sleeve too many', expression: 'Shocked', story: 'Someone counted the sleeves in your final shot. There are three. You did not notice either.', choices: [ch('Call it fashion', 'A small brand copies it by Friday.', { size: { fans: 2 } }), ch('Explain the sleeve', 'You cannot explain the sleeve.', { size: { fans: 1 } })] }),
  post('thrift-flip', { id: 'flip-shop', mood: 'trouble', trouble: 'Outrage', title: 'The Thrift Shop Is Empty', cast: 'A shop owner with empty rails', expression: 'Upset', story: 'Your fans bought everything. The people who really need cheap clothes found empty rails.', choices: [ch('Give clothes back', 'You fill two rails yourself. People notice.', { change: { money: -40 }, size: { fans: 2 } }), ch('Post the empty shop', 'It looks like bragging. It is.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('couture-reveal', { id: 'gown-star', mood: 'opportunity', title: 'A Star Wants to Wear It', cast: 'A stylist who speaks very fast', expression: 'Delighted', story: 'A film star wants your gown for a premiere. The stylist has already called you "darling" nine times.', choices: [ch('Send the gown', 'It is on every front page. It comes back with popcorn in it.', { size: { fans: 4 } }), ch('Rent it out', 'Nine more darlings, one good invoice.', { change: { money: 800 } })] }),
  post('couture-reveal', { id: 'gown-copy', mood: 'trouble', trouble: 'Outrage', title: 'It Is Already for Sale', cast: 'A fast-fashion site, $14.99', expression: 'Upset', story: 'A copy of your gown went on sale eleven hours after your video. It has four beads and a smell.', choices: [ch('Call a lawyer', 'They pay a little and say nothing.', { change: { money: 300 } }), ch('Compare them live', 'Their fans arrive. So do yours.', { change: heat(6, 'Outrage'), size: { fans: 3, haters: 1 } })] }),
  post('couture-reveal', { id: 'gown-door', mood: 'comedy', title: 'It Does Not Fit the Door', cast: 'A doorway, defeated', expression: 'Shocked', story: 'The gown is finished. It is also 40 centimetres wider than your front door.', choices: [ch('Go out the window', 'The neighbours clap. Someone films it.', { size: { fans: 3 } }), ch('Stay in forever', 'You live here now. In the gown.', { size: { fans: 1 } })] }),
  post('pie-fight', { id: 'pie-waste', mood: 'trouble', trouble: 'Outrage', title: '"That Was Real Food?"', cast: 'A comment with 9,000 likes', expression: 'Upset', story: 'People are asking why you threw forty real pies. The pies cannot answer.', choices: [ch('Donate forty pies', 'A shelter has a very good Tuesday.', { change: { money: -90 }, size: { fans: 2 } }), ch('Throw one more', 'It was not the moment.', { change: heat(6, 'Outrage'), size: { haters: 2 } })] }),
  post('pie-fight', { id: 'pie-bakery', mood: 'opportunity', title: 'The Bakery Sold Out', cast: 'A baker who has not slept', expression: 'Delighted', story: 'The bakery that made your pies sold out in an hour. The baker is crying into the dough.', choices: [ch('Do an ad', 'Free pies and a small fee.', { change: { money: 120 } }), ch('Help in the kitchen', 'You burn six. They like you anyway.', { size: { fans: 2 } })] }),
  post('pie-fight', { id: 'pie-still', mood: 'comedy', title: 'Cream in Your Ear', cast: 'A doctor holding a tiny spoon', expression: 'Shocked', story: 'It has been four days. There is still cream in your ear. The doctor asks for a photo.', choices: [ch('Post the photo', 'Your ear has its own fan account.', { size: { fans: 2 } }), ch('Keep it private', 'Some things are between you and the spoon.')] }),
  post('comedy-special', { id: 'special-award', mood: 'opportunity', title: 'You Are Nominated', cast: 'A very heavy envelope', expression: 'Delighted', story: 'Your special is up for a comedy award. So is a talking dog.', choices: [ch('Go to the show', 'The dog wins. The dog thanks you.', { size: { fans: 3 } }), ch('Send your mum', 'Her speech is better than the special.', { size: { fans: 2 } })] }),
  post('comedy-special', { id: 'special-mum', mood: 'comedy', title: 'Your Mum Was in the Front Row', cast: 'Your mum, arms crossed', expression: 'Smug', story: 'You did ten minutes about your mum. She sat in the front row and took notes.', choices: [ch('Let her reply', 'She gets her own special.', { size: { fans: 3 } }), ch('Say sorry', 'She forgives you. She keeps the notes.', { size: { fans: 1 } })] }),
  post('comedy-special', { id: 'special-joke', mood: 'trouble', trouble: 'Outrage', title: '"That Is My Joke"', cast: 'A comic with an old video', expression: 'Upset', story: 'A small comic posted a clip from two years ago. It is your best joke. In their voice.', choices: [ch('Give them credit', 'You write the next one together.', { size: { fans: 2 } }), ch('Deny it', 'There are three more coincidences.', { change: heat(8, 'Outrage'), size: { haters: 3 } })] }),
  post('speedrun', { id: 'run-charity', mood: 'opportunity', title: 'Charity Marathon', cast: 'An organiser with four headsets', expression: 'Delighted', story: 'A charity stream wants you at 4 a.m. between a chess player and someone who plays with their feet.', choices: [ch('Take the slot', 'You are tired, loud and loved.', { size: { fans: 3 } }), ch('Send a donation', 'They read your name out. Wrong.', { change: { money: -50 }, size: { fans: 1 } })] }),
  post('speedrun', { id: 'run-glitch', mood: 'comedy', title: 'You Found a New Glitch', cast: 'A wall that is not a wall', expression: 'Shocked', story: 'You walked through a wall by accident. Nobody has done that in 22 years. They want to know how.', choices: [ch('Share it', 'It is named after you, spelled wrong.', { size: { fans: 3 } }), ch('Keep it secret', 'You lose sleep. The wall wins.', { size: { fans: 1 } })] }),
  post('speedrun', { id: 'run-thumb', mood: 'trouble', trouble: 'Burnout', title: 'Your Thumb Has Stopped', cast: 'A thumb, on strike', expression: 'Upset', story: 'After 214 tries your thumb no longer bends. A doctor asks what you do. You say "ice".', choices: [ch('Rest the thumb', 'A quiet week. The thumb forgives you.', { change: { heat: -2 } }), ch('Use the other one', 'Now you have two problems.', { change: heat(6, 'Burnout'), size: { fans: 1 } })] }),
  post('boss-fight', { id: 'boss-cry', mood: 'comedy', title: 'You Cried at the Ending', cast: 'You, forty seconds later', expression: 'Upset', story: 'After the boss fell there was a sad song about its childhood. Your face is the thumbnail now.', choices: [ch('Own the tears', 'Everyone cried. Everyone admits it.', { size: { fans: 3 } }), ch('Blame the onions', 'There were no onions.', { size: { fans: 1 } })] }),
  post('boss-fight', { id: 'boss-figure', mood: 'opportunity', title: 'A Figure of the Boss', cast: 'A box taller than you', expression: 'Delighted', story: 'The game’s makers sent a statue of the boss. It is two metres tall. It is looking at your bed.', choices: [ch('Show it on camera', 'Its eyes follow the viewers too.', { size: { fans: 2 } }), ch('Sell it', 'A collector drives through the night for it.', { change: { money: 350 } })] }),
  post('boss-fight', { id: 'boss-spoil', mood: 'trouble', trouble: 'Outrage', title: 'You Spoiled the Ending', cast: 'Thousands of people who were saving it', expression: 'Upset', story: 'Your title said who the final boss is. It is meant to be the twist. It was a very good twist.', choices: [ch('Change the title', 'It now says "a boss, maybe". People calm down.', { size: { fans: 1 } }), ch('Spoil the sequel', 'You have made real enemies.', { change: heat(7, 'Outrage'), size: { fans: 1, haters: 3 } })] }),
  post('pack-with-me', { id: 'pack-cat', mood: 'comedy', title: 'The Cat Is in the Case', cast: 'A cat, folded neatly', expression: 'Delighted', story: 'In the last shot there is a tail in the suitcase. The cat was packed. The cat was happy about it.', choices: [ch('Post the tail', 'The cat is now the star of the channel.', { size: { fans: 3 } }), ch('Unpack the cat', 'It takes an hour. The cat resists.', { size: { fans: 1 } })] }),
  post('pack-with-me', { id: 'pack-liquid', mood: 'trouble', trouble: 'Legal', title: 'Stopped at Security', cast: 'An officer holding your shampoo', expression: 'Upset', story: 'Your "travel hack" is a bottle 5 ml too big. Forty viewers tried it. Forty shampoos are gone.', choices: [ch('Post a correction', 'People thank you. They are clean again.', { size: { fans: 2 } }), ch('Argue with security', 'You miss the flight. It is filmed.', { change: heat(5, 'Legal'), size: { fans: 1, haters: 2 } })] }),
  post('pack-with-me', { id: 'pack-lost', mood: 'opportunity', title: 'The Lost Suitcase', cast: 'An airline that is very sorry', expression: 'Delighted', story: 'The airline lost the famous suitcase. They are so sorry that they are offering money.', choices: [ch('Take the money', 'You buy the same suitcase again.', { change: { money: 110 } }), ch('Make a series', '"Where is the case?" runs for nine parts.', { size: { fans: 2 } })] }),
  post('city-in-a-day', { id: 'city-statue', mood: 'comedy', title: 'Wrong Statue', cast: 'A bronze man nobody knows', expression: 'Shocked', story: 'You told everyone that was the city’s founder. It is a statue of a man who sold umbrellas.', choices: [ch('Tell his story', 'The umbrella man finally gets flowers.', { size: { fans: 3 } }), ch('Edit the caption', 'The umbrella man’s family writes to you.', { size: { fans: 1 } })] }),
  post('city-in-a-day', { id: 'city-feet', mood: 'trouble', trouble: 'Burnout', title: '41,000 Steps', cast: 'Your feet, in a bucket', expression: 'Upset', story: 'You walked 41,000 steps. You cannot feel your left foot. You can feel the right one too much.', choices: [ch('Stay in the bucket', 'A calm evening. The bucket gets likes.', { change: { heat: -2 } }), ch('Do another city', 'Your feet do not come with you.', { change: heat(7, 'Burnout'), size: { fans: 2 } })] }),
  post('city-in-a-day', { id: 'city-bus', mood: 'opportunity', title: 'They Named a Bus Route', cast: 'Line 7, the "creator line"', expression: 'Delighted', story: 'The city made a bus route from your video. It stops everywhere you stopped, even at the bin.', choices: [ch('Ride the first bus', 'You wave. The driver sighs.', { size: { fans: 3 } }), ch('Ask for a share', 'They give you a small share and a hat.', { change: { money: 350 } })] }),
  post('keepy-uppy', { id: 'keepy-club', mood: 'opportunity', title: 'A Real Club Called', cast: 'A coach with a whistle', expression: 'Delighted', story: 'A small football club wants you at half-time. The mascot is a nervous turnip.', choices: [ch('Do the show', 'You do sixty. The turnip faints.', { change: { money: 140 }, size: { fans: 1 } }), ch('Train with them', 'You last nine minutes. They are kind about it.', { size: { fans: 2 } })] }),
  post('keepy-uppy', { id: 'keepy-cut', mood: 'trouble', trouble: 'Obsession', title: '"There Is a Cut at 0:14"', cast: 'A person with a frame counter', expression: 'Upset', story: 'Someone says there is a cut in your video. There is. You sneezed.', choices: [ch('Post the sneeze', 'The sneeze does better than the kicks.', { size: { fans: 3 } }), ch('Deny the cut', 'They found a second one.', { change: heat(6, 'Obsession'), size: { haters: 2 } })] }),
  post('keepy-uppy', { id: 'keepy-roof', mood: 'comedy', title: 'The Ball Is on the Roof', cast: 'A roof with eleven balls', expression: 'Shocked', story: 'Your ball is on the roof. There are ten others up there. One of them is from 1994.', choices: [ch('Get them all', 'Eleven people get a ball back. One cries.', { size: { fans: 3 } }), ch('Leave it there', 'Now there are eleven.', { size: { fans: 1 } })] }),
  post('summit-climb', { id: 'summit-goat', mood: 'comedy', title: 'The Goat Was Faster', cast: 'A goat, unimpressed', expression: 'Smug', story: 'A goat passed you on the steep part. It looked back once. It is in the shot.', choices: [ch('Follow the goat', 'The goat knows a better way.', { size: { fans: 3 } }), ch('Race the goat', 'You lose. The goat does not celebrate.', { size: { fans: 2 } })] }),
  post('summit-climb', { id: 'summit-gear', mood: 'opportunity', title: 'A Gear Brand Is Watching', cast: 'A person dressed only in zips', expression: 'Delighted', story: 'An outdoor brand counted your zips. You have two. They would like you to have forty.', choices: [ch('Wear the forty zips', 'You are waterproof and slightly loud.', { change: { money: 550 } }), ch('Keep your two', 'People like that you climb in a jumper.', { size: { fans: 2 } })] }),
  post('summit-climb', { id: 'summit-knees', mood: 'trouble', trouble: 'Burnout', title: 'Your Knees Want to Talk', cast: 'Both knees', expression: 'Upset', story: 'Going up was fine. Nobody told you about going down. Your knees now make a sound.', choices: [ch('Rest for a day', 'You watch other people climb. Bliss.', { change: { heat: -2 } }), ch('Climb again tomorrow', 'The sound gets its own video.', { change: heat(7, 'Burnout'), size: { fans: 2 } })] }),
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

export const CONTENT_EVENTS: GameEvent[] = [...PHOTO, ...VIDEO, ...LIVE, ...COLLAB, ...BRAND, ...GIFTED, ...UNBOX, ...TRANSITION, ...GAME_CLIP, ...PRANK, ...TASTE, ...WORKOUT, ...NICHE_STEPS, ...COLLAB_SOUR, ...BANDWAGON_EVENTS];
