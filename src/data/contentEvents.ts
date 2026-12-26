// ─────────────────────────────────────────────────────────────
// CONTENT EVENTS (Milestone 4 addition, Dec 14: "if you upload a
// video the event that plays is related to the fact that it is a
// video"). Each card belongs to one content type (`content`) and can
// only play after posting that type, through the content check in
// game/events.ts (contentCheck). General chance cards (the rival,
// Yin and Yang, trouble) stay untied for variety. Writing rules: docs/WRITING_GUIDE.md.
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
    id: 'photo-aesthetic-repost', mood: 'trouble', trouble: 'Outrage', title: 'Someone stole your photo', cast: '@moodboard.daily (2M followers)', expression: 'Upset',
    story: '@moodboard.daily, an account with 2 million followers, has posted your photo without your name on it. It\'s getting far more likes than your original.',
    choices: [
      ch('Ask for credit', 'They read your message and don\'t answer. The photo stays up without your name.', {}),
      ch('Call them out', 'You post both photos side by side, and people come to follow the real creator. Some of their followers say you should be grateful.', { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  post('photo', {
    id: 'photo-background-stranger', mood: 'comedy', title: 'Who\'s that behind you?', cast: 'A man eating noodles', expression: 'Shocked',
    story: 'Everyone is commenting on the man behind you in your photo. He\'s happily eating noodles and has no idea he\'s in it.',
    choices: [
      ch('Find the noodle man', 'You find him, and he\'s happy to take a photo together. People love it, and you gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'He agrees to a photo, but he wants to be paid. It costs you a bit and brings in a few followers.', change: { money: -40 }, size: { fans: 1 } }, unique: { outcome: 'He owns a noodle shop! He names a dish after you, "The Influencer", and you gain a lot of followers. He says to come back soon.', size: { fans: 3 }, flag: 'friend:noodle-man' } } }),
      ch('Crop him out', 'You post it again without him. People are annoyed that you removed the best part.', { size: { haters: 1 } }),
    ],
  }),
  post('photo', {
    id: 'photo-edited-accusation', mood: 'trouble', trouble: 'Outrage', title: '"This photo is edited"', cast: 'An account that spots edited photos', expression: 'Upset',
    story: 'An account says you edited your photo, because the door frame behind you is bent. It really is bent. Your building is old.',
    choices: [
      ch('Film the door frame', 'You post a video of the bent door. People laugh, believe you, and a few follow.', { size: { fans: 1 } }),
      ch('Ignore it', 'More people share the accusation, and they start looking for edits in your other photos too.', { size: { haters: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-golden-hour', mood: 'opportunity', title: 'Your best photo yet', cast: 'Your best photo so far', expression: 'Delighted',
    story: 'The light was perfect today, and your photo looks professional. People keep asking which camera you used. It was your phone.',
    choices: [
      ch('Sell prints of it', 'Some of your followers buy one, and new people find you through it.', { change: { money: 40 }, size: { fans: 1 } }),
      ch('Make it your profile', 'More people click on your profile, and a good number of them follow you.', { size: { fans: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-used-in-ad', mood: 'trouble', trouble: 'Legal', title: 'Your photo is on a billboard', cast: 'A dentist\'s billboard', expression: 'Shocked',
    story: 'A dentist is using your photo on a billboard in the high street. Nobody asked you, and nobody paid you.',
    choices: [
      ch('Send them a bill', 'The dentist apologises and pays you for the photo.', { change: { money: 60 } }),
      ch('Post the billboard', 'People can\'t believe it, and you gain followers. The dentist says you\'re harming the business and mentions a lawyer.', { change: heat(8, 'Legal'), size: { fans: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-carousel-swipe', mood: 'comedy', title: 'You posted the wrong photo', cast: 'Comments on the wrong photo', expression: 'Upset',
    story: 'You uploaded the wrong photo. Your eyes are half closed and you\'re in the middle of a sneeze. People have already seen it.',
    choices: [
      ch('Leave it up', 'You add "well, this is me". People like that you can laugh at yourself, and a few follow you.', { size: { fans: 1 } }),
      ch('Delete it and repost', 'The good one gets less attention. A few people who liked the funny one unfollow.', { size: { fans: -1 } }),
    ],
  }),
];

// ── Short video ──────────────────────────────────────────────
const VIDEO: GameEvent[] = [
  post('short-video', {
    id: 'video-sound-removed', mood: 'trouble', trouble: 'Legal', title: 'Your video lost its sound', cast: 'Your video, now silent', expression: 'Upset',
    story: 'The song in your video was removed for copyright. Now it\'s playing with no sound at all.',
    choices: [
      ch('Upload with new sound', 'The new version doesn\'t do as well, and you lose a few followers.', { size: { fans: -1 } }),
      ch('Leave it silent', 'People think the silence makes it funnier, and you gain followers. A few leave confused, rude comments.', { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: 'People find it strange and make fun of it. Then you get a second copyright warning.', change: heat(8, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  post('short-video', {
    id: 'video-stitch-chain', mood: 'opportunity', title: 'Everyone\'s replying to your video', cast: 'Forty video replies', expression: 'Delighted',
    story: 'Someone made a video answering yours, then someone answered them. There are now forty videos, and yours started it.',
    choices: [
      ch('Make your own reply', 'People are excited that you joined in. You gain followers.', { size: { fans: 2 } }),
      ch('Just watch', 'You let it carry on without you. A few people look for the first video and follow you.', { size: { fans: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-filter-glitch', mood: 'comedy', title: 'Your filter glitched', cast: 'A broken beauty filter', expression: 'Shocked',
    story: 'Your beauty filter glitched for two seconds and gave you a moustache. You didn\'t notice before posting. Everyone else did.',
    choices: [
      ch('Make another with it', 'You wear the moustache for a whole video. People love it, and you gain followers.', { size: { fans: 2 } }),
      ch('Explain what happened', 'Now everyone knows you use a beauty filter, and some people call you fake.', { size: { haters: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-dance-injury', mood: 'trouble', trouble: 'Burnout', title: 'You hurt your leg filming', cast: 'Your sore leg', expression: 'Upset',
    story: 'You slipped while filming another take, and now it hurts to walk. You had more videos planned this week.',
    choices: [
      ch('Rest your leg', 'You take it easy and feel better. A few followers leave while it\'s quiet.', { change: { heat: -4 }, size: { fans: -1 } }),
      ch('Keep making videos', 'You film yourself limping around. A few people follow to see how you\'re doing, others tell you to stop, and your leg gets worse.', { change: heat(6, 'Burnout'), size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-loop', mood: 'opportunity', title: 'Your video loops perfectly', cast: 'A video that loops perfectly', expression: 'Smug',
    story: 'The end of your video runs straight into the start. People are watching it again and again without noticing.',
    choices: [
      ch('Make more loops', 'The next one works too, and people keep watching. You gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The next one doesn\'t loop properly. People are disappointed, and a few unfollow.', size: { fans: -1 } } } }),
      ch('Leave it there', 'People keep sharing this one, and it brings you a few followers.', { size: { fans: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-wrong-audio', mood: 'comedy', title: 'You used the wrong sound', cast: 'Your video with the wrong sound', expression: 'Shocked',
    story: 'You added the wrong sound to your video. It\'s a voice note of you practising what to say before phoning the takeaway. It\'s getting a lot of views.',
    choices: [
      ch('Leave it up', 'So many people do the same thing that you gain followers. Some just laugh at you.', { size: { fans: 2, haters: 1 } }),
      ch('Fix the sound', 'The new version gets very few views, but at least the voice note is gone.', {}),
    ],
  }),
];

// ── Livestream ───────────────────────────────────────────────
const LIVE: GameEvent[] = [
  post('livestream', {
    id: 'live-troll-raid', mood: 'trouble', trouble: 'Outrage', title: 'Trolls are in your chat', cast: 'Trolls flooding your chat', expression: 'Shocked',
    story: 'Hundreds of trolls have joined your stream and are pasting the same insult. Your regular viewers can\'t talk to you.',
    choices: [
      ch('Slow the chat down', 'The chat calms down and you carry on. A few of the trolls stick around to leave rude comments.', { change: { heat: -3 }, size: { haters: 1 } }),
      ch('Make fun of them', 'Your viewers love it and you gain followers. The trolls get angrier and bring their friends.', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 } }),
      ch('End the stream', 'The trolls get bored and go. Some viewers are let down that you stopped, and a few unfollow.', { size: { fans: -1 } }),
    ],
  }),
  post('livestream', {
    id: 'live-donation-goal', mood: 'opportunity', title: 'You\'re so close to your goal', cast: 'Your donation progress bar', expression: 'Delighted',
    story: 'Your viewers have nearly reached your donation goal. They\'ll pay the rest if you eat a spoonful of hot sauce on camera.',
    choices: [
      ch('Eat the hot sauce', 'You can\'t speak for five minutes, but you reach the goal. The clip brings in a few followers.', { change: { money: 60 }, size: { fans: 1 } }),
      ch('Just say thank you', 'You thank everyone by name. A few more people donate, but you don\'t reach the goal.', { change: { money: 30 } }),
    ],
  }),
  post('livestream', {
    id: 'live-mum-in-chat', mood: 'comedy', title: 'Your mum joined the stream', cast: 'Your mum in the chat', expression: 'Shocked',
    story: 'Your mum has found your livestream. She\'s typing "IS THIS ON?" and asking if you\'ve eaten today. Everyone can see it.',
    choices: [
      ch('Bring her on camera', 'Your viewers love her and ask for more. You gain followers.', { size: { fans: 2 } }),
      ch('Pretend not to see', 'She phones you in the middle of the stream. A few new people find it funny and follow, but others say you were mean to her.', { size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('livestream', {
    id: 'live-stream-sniper', mood: 'trouble', trouble: 'Obsession', title: 'A viewer knows your street', cast: 'A viewer in your chat', expression: 'Upset',
    story: 'A viewer types the name of your street in the chat. Then they type "on my way".',
    choices: [
      ch('End the stream', 'You turn it off and lock the door. Nobody comes. A few viewers are annoyed that you left, and they unfollow.', { change: { heat: -2 }, size: { fans: -1 } }),
      ch('Keep streaming', 'The doorbell rings, and it\'s a pizza they ordered for you. A few people follow, but now a stranger knows where you live.', { change: heat(10, 'Obsession'), size: { fans: 1 }, rolled: { bad: { outcome: 'Three strangers turn up at your door while you\'re live. It\'s frightening, and some followers leave because it felt unsafe to watch.', change: heat(14, 'Obsession'), size: { fans: -1 } } } }),
    ],
  }),
  post('livestream', {
    id: 'live-four-hours', mood: 'trouble', trouble: 'Burnout', title: 'Four hours live', cast: 'Your chat, still going strong', expression: 'Upset',
    story: 'You\'ve been live for four hours and your voice is nearly gone. Your viewers are asking for one more hour.',
    choices: [
      ch('Stay one more hour', 'Your viewers are delighted and you gain followers, but you\'re completely drained.', { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch('Say goodnight', 'You thank everyone and log off. They\'re happy with the four hours they got.', {}),
    ],
  }),
  post('livestream', {
    id: 'live-raid-from-big', mood: 'opportunity', title: '20,000 new viewers', cast: 'A big streamer\'s viewers', expression: 'Delighted',
    story: 'A big streamer has finished for the night and sent all 20,000 of their viewers to you. You\'ve just taken a bite of a sandwich.',
    choices: [
      ch('Welcome them', 'You say hello and tell them who you are. A lot of them stay and follow you.', { size: { fans: 3 } }),
      ch('Finish your sandwich', 'Everyone watches you chew. A few find it funny and follow, and a few say you were rude.', { size: { fans: 1, haters: 1 } }),
    ],
  }),
];

// ── Collab ───────────────────────────────────────────────────
const COLLAB: GameEvent[] = [
  post('collab', {
    id: 'collab-late-partner', mood: 'comedy', title: 'Your partner is an hour late', cast: 'Your late collab partner', expression: 'Upset',
    story: 'You and your collab partner agreed to film one more clip. They said "five minutes away" an hour ago, and it\'s getting dark.',
    choices: [
      ch('Film yourself waiting', 'You post a video about the wait. Everyone has a friend like that, and a few people follow you.', { size: { fans: 1 } }),
      ch('Complain about them online', 'They see it, and so do their fans. You get a lot of angry comments.', { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('collab', {
    id: 'collab-stole-credit', mood: 'trouble', trouble: 'Outrage', title: 'They said it was their idea', cast: 'Your partner\'s post', expression: 'Upset',
    story: 'The collab was your idea, but your partner has posted that they came up with it. People are congratulating them.',
    choices: [
      ch('Let it go', 'You don\'t say anything. You stay on good terms, and they keep the credit.', {}),
      ch('Post your messages', 'The messages show it was your idea, and people follow you for it. Your partner\'s fans say you should have kept it private.', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  post('collab', {
    id: 'collab-chemistry', mood: 'opportunity', title: '"Are you two dating?"', cast: 'Comments about the two of you', expression: 'Happy',
    story: 'People watched your collab and think the two of you are a couple. You\'re not. The comments are full of hearts.',
    choices: [
      ch('Play along', 'You post a photo together with no caption, and it brings in followers. Some people are annoyed that you\'re teasing them.', { size: { fans: 2, haters: 1 } }),
      ch('Say you\'re just friends', 'People think it\'s sweet that you cleared it up, and a few follow you.', { size: { fans: 1 } }),
    ],
  }),
  post('collab', {
    id: 'collab-audience-clash', mood: 'trouble', trouble: 'Outrage', title: 'Your fans are arguing', cast: 'Fans fighting in the comments', expression: 'Shocked',
    story: 'Your fans and your collab partner\'s fans are fighting in the comments about who was better in the video.',
    choices: [
      ch('Ask everyone to stop', 'You both ask people to be kind, and it calms down. A few of the angriest fans unfollow.', { change: { heat: -2 }, size: { fans: -1 } }),
      ch('Let them argue', 'The fight brings more people to the post. A few follow you, but many more turn against you.', { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  post('collab', {
    id: 'collab-sequel', mood: 'opportunity', title: 'They want to do part two', cast: 'Your excited collab partner', expression: 'Delighted',
    story: 'Your collab did well, and your partner wants to make a second one this week.',
    choices: [
      ch('Make part two', 'People liked it as much as the first, and you gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'It feels rushed. A few people follow you, but far more say you should have stopped at one.', size: { fans: 1, haters: 2 } }, unique: { outcome: 'A very famous creator shares it, and you gain a lot of followers.', size: { fans: 3 } } } }),
      ch('Leave it at one', 'You tell them you\'d rather end on a good one. They understand.', {}),
    ],
  }),
];

// ── Brand deal ───────────────────────────────────────────────
const BRAND: GameEvent[] = [
  post('brand-deal', {
    id: 'brand-product-breaks', mood: 'comedy', title: 'The product broke on camera', cast: 'A broken water bottle', expression: 'Shocked',
    story: 'You film one more clip for the brand and drop their "unbreakable" bottle to show how strong it is. It breaks.',
    choices: [
      ch('Post it anyway', 'People love how honest it is, and you gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'The brand takes back part of your fee and says you misused the bottle. Some people believe them.', change: { money: -150 }, size: { haters: 1 } } } }),
      ch('Film it again', 'You buy another bottle with your own money and don\'t drop it this time. The brand never finds out.', { change: { money: -30 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-scandal', mood: 'trouble', trouble: 'Outrage', title: 'Your sponsor is in trouble', cast: 'A brand that everyone\'s angry with', expression: 'Upset',
    story: 'An hour after your sponsored post, it comes out that the brand treats its workers badly. Your advert is still up.',
    choices: [
      ch('Drop the brand', 'You take the post down and give back part of the fee. A few people follow you for doing the right thing.', { change: { money: -100 }, size: { fans: 1 } }),
      ch('Say nothing', 'People notice your advert is still there. They say you only care about the money.', { change: heat(10, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-cringe-script', mood: 'comedy', title: 'The script is embarrassing', cast: 'The brand\'s marketing team', expression: 'Upset',
    story: 'The brand wants one more video, and you have to read their script. It says "this product is lit, fam, no cap". Nobody you know talks like that.',
    choices: [
      ch('Read it jokingly', 'Your followers can tell you\'re joking and love it. You gain followers, and the brand doesn\'t notice.', { size: { fans: 2 } }),
      ch('Read it seriously', 'The brand pays you extra. Some people make fun of you in the comments.', { change: { money: 50 }, size: { haters: 1 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-competitor', mood: 'opportunity', title: 'A better offer', cast: 'A rep from a competing brand', expression: 'Smug',
    story: 'Your sponsor\'s biggest competitor messages you: "whatever they\'re paying, we\'ll pay more if you switch." You\'ve already signed a contract.',
    choices: [
      ch('Check your contract', 'You can\'t switch yet. You tell them your price anyway, and they say they\'ll be in touch.', { flag: 'contact:competitor' }),
      ch('Switch and take it', 'You get the money. Your first sponsor says you broke the contract and may take it further.', { change: { money: 200, ...heat(10, 'Legal') }, rolled: { bad: { outcome: 'Your first sponsor finds out and makes you pay for breaking the contract. The new one drops you, and people say you can\'t be trusted.', change: { money: -100, ...heat(14, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-sellout', mood: 'trouble', trouble: 'Outrage', title: '"You\'ve sold out"', cast: 'A disappointed early fan', expression: 'Upset',
    story: 'One of your first followers comments on your advert: "i miss when you posted for fun." It has more likes than the advert.',
    choices: [
      ch('Post something for fun', 'You share something silly with no sponsor. People are happy to see it, and a few new ones follow.', { size: { fans: 1 } }),
      ch('Defend getting paid', 'You explain that this is your job. Some people don\'t like the answer. A few unfollow, and a few get nasty.', { size: { fans: -1, haters: 1 } }),
    ],
  }),
];

// ── Gifted post ──────────────────────────────────────────────
const GIFTED: GameEvent[] = [
  post('gifted', {
    id: 'gifted-ugly', mood: 'comedy', title: 'The gift is really ugly', cast: 'An ugly jumper from the brand', expression: 'Upset',
    story: 'The brand has sent you another gift and wants a post about it. It\'s a bright orange jumper with a huge horse on it.',
    choices: [
      ch('Try to style it', 'You make it look good, and people are impressed. You gain followers.', { size: { fans: 2 }, rolled: { bad: { outcome: 'You can\'t make it work. People make fun of the outfit in the comments.', size: { haters: 2 } } } }),
      ch('Be honest about it', 'You say it isn\'t your style, but someone will love it. A few people follow you for being honest.', { size: { fans: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-broken', mood: 'trouble', trouble: 'Legal', title: 'The gift arrived broken', cast: 'A box of broken pieces', expression: 'Shocked',
    story: 'The brand\'s next gift has arrived in pieces. They still want you to post about it today.',
    choices: [
      ch('Tell the brand', 'They send a new one, but your post goes up late. A few followers who were waiting for it lose interest.', { size: { fans: -1 } }),
      ch('Glue it and post', 'It looks fine at first and brings in a few followers. Then someone spots the glue and says you\'re misleading people.', { change: heat(6, 'Legal'), size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-discount-code', mood: 'opportunity', title: 'Your discount code is popular', cast: 'Your discount code', expression: 'Delighted',
    story: 'Lots of people are using your discount code. The brand asks how you\'d like to be paid for it: a share of the sales or a fixed amount.',
    choices: [
      ch('Take a share', 'The code keeps selling, and you earn more than the fixed amount.', { change: { money: 60 } }),
      ch('Take the fixed amount', 'It\'s a smaller payment, but it arrives straight away.', { change: { money: 20 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-for-sasha', mood: 'comedy', title: '{rival} got the same gift', cast: '{rival.handle} (rival)', expression: 'Smug',
    story: '{rival}, your rival on Flaunt, posted the same free gift an hour before you did. People are comparing the two posts.',
    choices: [
      ch('Post a better one', 'You try again with a better idea. People prefer yours and follow you, but {rival}\'s fans say you\'re copying.', { change: heat(4, 'Outrage'), size: { fans: 2 } }),
      ch('Joke about it', 'You comment that you must be on the same mailing list. People like that you were relaxed about it, and a few follow you.', { size: { fans: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-more-demands', mood: 'trouble', trouble: 'Burnout', title: 'The brand wants more posts', cast: 'A brand rep with a long list', expression: 'Upset',
    story: 'The brand sent you one free gift. Now they want three stories, a video and another photo, and they\'re not offering any money.',
    choices: [
      ch('Do all of it', 'The extra posts bring in a few followers. It takes the whole evening, and you\'re worn out.', { change: heat(8, 'Burnout'), size: { fans: 1 } }),
      ch('Say no', 'You tell them one gift means one post. They say they understand.', {}),
    ],
  }),
];

// ── Unboxing (filmed) ────────────────────────────────────────
const UNBOX: GameEvent[] = [
  post('unboxing', {
    id: 'unbox-rigged', mood: 'trouble', trouble: 'Outrage', title: '"That unboxing was fake"', cast: 'An account replaying your video', expression: 'Upset',
    story: 'An account slowed down your unboxing and says you swapped the item. You didn\'t. It was only your sleeve moving.',
    choices: [
      ch('Film one without cuts', 'You open another box in a single shot. People believe you, and a few follow.', { size: { fans: 1 } }),
      ch('Ignore it', 'The slowed-down video spreads. A lot of people now think you faked it.', { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-yin-cut', mood: 'trouble', trouble: 'Legal', title: 'Yin wants a share', cast: 'Yin from the Yin and Yang Van', expression: 'Smug',
    story: 'Yin runs the mystery box van with his partner, Yang. He saw your unboxing did well, and he says you owe him a share for using his boxes. You never agreed to that.',
    choices: [
      ch('Pay him', 'He counts the money and says you\'re good to work with.', { change: { money: -40 } }),
      ch('Refuse to pay', 'He shrugs and says your next box might be an unlucky one. You may hear from him again.', { flag: 'yin:annoyed', rolled: { bad: { outcome: 'He posts that you owe him money. Some of his customers believe him, and it starts to look like a legal problem.', change: heat(6, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-kid-fans', mood: 'comedy', title: 'Children love your unboxings', cast: 'A comment section full of kids', expression: 'Shocked',
    story: 'A lot of children have started watching your unboxings. One of their parents asks you to keep the videos suitable for them.',
    choices: [
      ch('Make it family-friendly', 'Parents are happy to let their kids watch, and they tell other parents. You gain followers.', { size: { fans: 2 } }),
      ch('Don\'t change anything', 'The kids keep watching and you get a few new followers. Some parents complain about you online.', { size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-smell', mood: 'comedy', title: 'The box smells awful', cast: 'A box that smells awful', expression: 'Upset',
    story: 'You open the next box on camera and it smells like old fish. You can\'t hide your face in time.',
    choices: [
      ch('Post your reaction', 'People use your face as a reaction picture, and you gain followers.', { size: { fans: 2 } }),
      ch('Cut that part out', 'The video is fine, but nobody has much to say about it.', {}),
    ],
  }),
  post('unboxing', {
    id: 'unbox-collector', mood: 'opportunity', title: 'A collector wants to buy it', cast: 'A collector', expression: 'Delighted',
    story: 'A collector saw what you unboxed and wants to buy it from you for a good price. Your followers would love to see you keep it.',
    choices: [
      ch('Sell it', 'The collector pays you straight away and comes to pick it up.', { change: { money: 80 } }),
      ch('Keep it', 'You post it on your shelf. A few other collectors follow you.', { size: { fans: 1 } }),
    ],
  }),
];

// ── v0.5 (Dec 15): the niches' own content actions, five cards each. ──
const TRANSITION: GameEvent[] = [
  post('outfit-transition', { id: 'transition-glitch', mood: 'comedy', title: 'Your outfit change went wrong', cast: 'Your outfit video', expression: 'Shocked', story: 'You cut the video a moment too early. For a second, you\'re wearing half of each outfit.', choices: [ch('Post the mistake', 'People like it more than the perfect one. You gain followers.', { size: { fans: 2 } }), ch('Film it again', 'The new version is clean. It gets about as much attention as usual.', {})] }),
  post('outfit-transition', { id: 'transition-copy', mood: 'trouble', trouble: 'Outrage', title: 'Everyone\'s copying your move', cast: 'Accounts copying your video', expression: 'Smug', story: 'You clap, and your outfit changes. Now lots of people are making the same video, and most don\'t mention you.', choices: [ch('Make it a challenge', 'You invite everyone to try it and tag you. Lots of them do, and you gain followers.', { size: { fans: 2 } }), ch('Call out the copies', 'A few people agree and follow you. Many more say nobody owns a clap.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('outfit-transition', { id: 'transition-brand', mood: 'opportunity', title: 'A sock brand wants a video', cast: 'A rep from a sock brand', expression: 'Delighted', story: 'A sock brand likes your outfit videos. They\'ll pay you to make one that ends with a close-up of their socks.', choices: [ch('Make the sock video', 'You get paid, and a few people follow you.', { change: { money: 60 }, size: { fans: 1 } }), ch('Say no thanks', 'They say that\'s fine and thank you for replying.', {})] }),
  post('outfit-transition', { id: 'transition-mirror', mood: 'comedy', title: 'You broke your mirror', cast: 'A cracked mirror', expression: 'Upset', story: 'You spin around for the camera, and your elbow hits the mirror. There\'s a big crack in it now.', choices: [ch('Keep filming with it', 'People recognise your cracked mirror and think it\'s funny. A few follow you.', { size: { fans: 1 } }), ch('Buy a new one', 'It costs you, but your videos look normal again.', { change: { money: -40 } })] }),
  post('outfit-transition', { id: 'transition-sasha', mood: 'trouble', trouble: 'Obsession', title: 'Someone answers every video', cast: 'A stranger answering your videos', expression: 'Shocked', story: 'The same stranger makes a reply to every outfit video you post, within a minute. It\'s a little creepy.', choices: [ch('Block them', 'They make a new account and carry on. Now they know you\'ve noticed them.', { change: heat(4, 'Obsession') }), ch('Reply to them', 'It turns out they\'re just a big fan. People enjoy the two of you together and follow you, though some say you shouldn\'t encourage it.', { size: { fans: 2, haters: 1 } })] }),
];

const GAME_CLIP: GameEvent[] = [
  post('game-clip', { id: 'clip-dev-reply', mood: 'opportunity', title: 'The developer shared your clip', cast: 'The game\'s official account', expression: 'Delighted', story: 'The people who made the game shared your clip. "We\'ve never seen this happen before!" Their fans are coming to your page.', choices: [ch('Offer to help', 'You send them everything you know about the bug. They thank you in a post, and you gain followers.', { size: { fans: 2 } }), ch('Say thank you', 'You leave a friendly reply, and a few of their fans follow you.', { size: { fans: 1 } })] }),
  post('game-clip', { id: 'clip-copyright', mood: 'trouble', trouble: 'Legal', title: 'Your clip was muted', cast: 'An automatic copyright claim', expression: 'Upset', story: 'The music in the game set off a copyright claim, and part of your clip is now muted.', choices: [ch('Dispute it', 'You fill in the forms and say it\'s allowed. The music company disagrees, and it could turn into a legal problem.', { change: heat(4, 'Legal') }), ch('Upload it without music', 'The claim goes away. The clip isn\'t as good without the music.', {})] }),
  post('game-clip', { id: 'clip-rage', mood: 'trouble', trouble: 'Outrage', title: 'You shouted at a player', cast: 'Your own voice in the clip', expression: 'Shocked', story: 'You forgot to cut the part of your clip where you shout at another player. People are sharing it.', choices: [ch('Apologise', 'You say you lost your temper and that you\'re sorry. Most people accept it, and it dies down.', { change: { heat: -3 } }), ch('Joke about it', 'You post more clips of you shouting. Some people follow you for it, and just as many can\'t stand you.', { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 } })] }),
  post('game-clip', { id: 'clip-meme', mood: 'comedy', title: 'Your clip became a meme', cast: 'Your character falling off a cliff', expression: 'Delighted', story: 'Everyone is using the clip of your character falling off a cliff. They post it whenever something goes wrong.', choices: [ch('Sell stickers of it', 'People buy them, and a few new ones follow you.', { change: { money: 50 }, size: { fans: 1 } }), ch('Let everyone use it', 'You say anyone can share it. It spreads further, and you gain followers.', { size: { fans: 2 } })] }),
  post('game-clip', { id: 'clip-fake', mood: 'trouble', trouble: 'Obsession', title: '"This clip is fake"', cast: 'A video about your clip', expression: 'Smug', story: 'Someone made a 20-minute video to prove your lucky clip was edited. It wasn\'t. You really were that lucky.', choices: [ch('Post the full recording', 'It shows everything from start to finish. People believe you, and a few follow.', { size: { fans: 1 } }), ch('Ignore it', 'More people think it\'s fake. The person who made the video starts checking all your other clips.', { change: heat(4, 'Obsession'), size: { haters: 1 } })] }),
];

const PRANK: GameEvent[] = [
  post('prank-video', { id: 'prank-police', mood: 'trouble', trouble: 'Legal', title: 'Someone called the police', cast: 'Two police officers', expression: 'Shocked', story: 'Someone saw your prank, thought it was real and called the police. Two officers have come to talk to you about it.', choices: [ch('Show them the video', 'They can see it was a prank. You get a warning, and it goes on record.', { change: heat(6, 'Legal') }), ch('Run away', 'Someone films you running. It gets you followers and just as many haters, and you\'re in much more trouble with the police.', { change: heat(14, 'Legal'), size: { fans: 2, haters: 2 } })] }),
  post('prank-video', { id: 'prank-victim', mood: 'trouble', trouble: 'Outrage', title: 'They didn\'t find it funny', cast: 'The upset person you pranked', expression: 'Upset', story: 'The person you pranked is really upset. Their friend has posted about it and tagged you.', choices: [ch('Apologise on camera', 'They accept it and things calm down. A few people still say you should have known better.', { change: { heat: -2 }, size: { haters: 1 } }), ch('"It\'s just a prank"', 'It sounds like you don\'t care. You get a flood of angry comments.', { change: heat(12, 'Outrage'), size: { haters: 3 } })] }),
  post('prank-video', { id: 'prank-backfire', mood: 'comedy', title: 'Your mum pranked you back', cast: 'Your mum, laughing', expression: 'Smug', story: 'You tried to prank your mum, but she\'d worked it out. She pranked you instead, and she filmed it.', choices: [ch('Post her video', 'People love your mum and want more of her. You gain followers.', { size: { fans: 2 } }), ch('Try again', 'She sees that one coming as well. A few people follow you to see if you ever win.', { size: { fans: 1 } })] }),
  post('prank-video', { id: 'prank-collab', mood: 'opportunity', title: 'A big prank channel calls', cast: 'A creator from a prank channel', expression: 'Delighted', story: 'A famous prank channel wants you in its next video. They have millions of viewers, but their pranks are often cruel.', choices: [ch('Join the video', 'A huge number of people see it, and many follow you. Plenty of others say the prank was cruel and blame you too.', { change: heat(8, 'Outrage'), size: { fans: 3, haters: 2 } }), ch('Suggest a kinder prank', 'They try your idea, and nobody gets upset. It gets fewer views, but a few people follow you.', { size: { fans: 1 } })] }),
  post('prank-video', { id: 'prank-stitch', mood: 'trouble', trouble: 'Outrage', title: 'A psychologist criticises you', cast: 'A psychologist with a whiteboard', expression: 'Shocked', story: 'A psychologist has made a video about your prank. They calmly explain why it could really hurt someone.', choices: [ch('Reply politely', 'You say you hadn\'t thought of it that way. People respect that, and a few follow you.', { change: { heat: -3 }, size: { fans: 1 } }), ch('Make fun of them', 'People say you can\'t take criticism. You get a lot of angry comments.', { change: heat(8, 'Outrage'), size: { haters: 2 } })] }),
];

const TASTE: GameEvent[] = [
  post('taste-test', { id: 'taste-owner', mood: 'trouble', trouble: 'Outrage', title: 'The owner saw your review', cast: 'A restaurant owner', expression: 'Upset', story: 'You gave a small restaurant a bad score. The owner has posted a video of the family reading your review, and they look hurt.', choices: [ch('Try the food again', 'The food is better this time and you say so. People like that you were fair, and you gain followers.', { size: { fans: 2 } }), ch('Stand by your review', 'You say you were honest. A few people respect that and follow you, but many more say you\'re hurting a family business.', { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('taste-test', { id: 'taste-spicy', mood: 'comedy', title: 'It was far too spicy', cast: 'A very hot pepper', expression: 'Shocked', story: 'You tried a pepper that was much hotter than you expected. You cried on camera for four minutes.', choices: [ch('Post all four minutes', 'People watch the whole thing and send it to their friends. You gain followers.', { size: { fans: 2 } }), ch('Post the best bit', 'You cut it to fifteen seconds. It does fine and brings in a few followers.', { size: { fans: 1 } })] }),
  post('taste-test', { id: 'taste-queue', mood: 'opportunity', title: 'There\'s a queue because of you', cast: 'The owner of a busy food stall', expression: 'Delighted', story: 'The small food stall you reviewed now has a queue down the street. The owner wants to thank you.', choices: [ch('Accept a reward', 'The owner gives you some cash and tells you to come back any time.', { change: { money: 40 } }), ch('Film the queue', 'You post the queue and the happy owner. People love it, and you gain followers.', { size: { fans: 2 } })] }),
  post('taste-test', { id: 'taste-sick', mood: 'trouble', trouble: 'Burnout', title: 'The food made you ill', cast: 'Your upset stomach', expression: 'Upset', story: 'The seafood you tried wasn\'t fresh, and you feel terrible. You had planned to film more tonight.', choices: [ch('Go to bed', 'You sleep it off and feel better in the morning.', { change: { heat: -2 } }), ch('Film how you feel', 'A few people follow because they feel sorry for you, but you should have been resting and you feel worse.', { change: heat(5, 'Burnout'), size: { fans: 1 } })] }),
  post('taste-test', { id: 'taste-tourism', mood: 'opportunity', title: 'The city wants to hire you', cast: 'Someone from the tourism board', expression: 'Delighted', story: 'The city\'s tourism board liked your food video. They want to pay you to show visitors where to eat.', choices: [ch('Take the job', 'You make the video and get paid. A few people follow you for the tips.', { change: { money: 120 }, size: { fans: 1 } }), ch('Stay independent', 'You say you\'d rather choose the places yourself. People trust you more for it, and a few follow you.', { size: { fans: 1 } })] }),
];

const WORKOUT: GameEvent[] = [
  post('workout-challenge', { id: 'workout-form', mood: 'trouble', trouble: 'Outrage', title: 'People are mocking your squat', cast: 'A trainer who saw your video', expression: 'Upset', story: 'Your workout video is being shared because your squat is wrong. One trainer has drawn arrows all over your knees.', choices: [ch('Ask for advice', 'Trainers send you useful tips, and you film yourself improving. You gain followers.', { size: { fans: 2 } }), ch('Say it\'s correct', 'It isn\'t, and people prove it. You get a lot of comments making fun of you.', { change: heat(6, 'Outrage'), size: { haters: 2 } })] }),
  post('workout-challenge', { id: 'workout-injury', mood: 'trouble', trouble: 'Burnout', title: 'You pulled a muscle', cast: 'Your sore leg', expression: 'Upset', story: 'You did one more rep than you should have, and something in your leg hurts. People are waiting for your next workout.', choices: [ch('Rest your leg', 'You rest, and your leg starts to feel better.', { change: { heat: -3 } }), ch('Train anyway', 'You finish the workout and a few people are impressed. Your leg hurts more, and you\'re exhausted.', { change: heat(8, 'Burnout'), size: { fans: 1 } })] }),
  post('workout-challenge', { id: 'workout-join', mood: 'opportunity', title: 'Thousands tried your challenge', cast: 'Videos of your challenge', expression: 'Delighted', story: 'Your workout challenge has caught on. Thousands of people are filming themselves trying it and tagging you.', choices: [ch('Share the best ones', 'People are excited to see themselves on your page. You gain followers.', { size: { fans: 2 } }), ch('Make a harder one', 'People love it and you gain followers, but you had to do it ten times to film it and you\'re worn out.', { change: heat(4, 'Burnout'), size: { fans: 2 } })] }),
  post('workout-challenge', { id: 'workout-shake', mood: 'trouble', trouble: 'Legal', title: 'A shake brand makes an offer', cast: 'A rep from a shake brand', expression: 'Smug', story: 'A brand will pay you to say its shake "melts fat". You know it doesn\'t.', choices: [ch('Say no', 'You tell your followers why you turned it down. A few new people follow you for being honest.', { size: { fans: 1 } }), ch('Take the money', 'You say the line and get paid. It\'s a false claim, so you could get into legal trouble.', { change: { money: 100, ...heat(10, 'Legal') } })] }),
  post('workout-challenge', { id: 'workout-gran', mood: 'comedy', title: 'A grandmother beat your time', cast: 'A grandmother in a tracksuit', expression: 'Shocked', story: 'A 78-year-old grandmother tried your workout challenge and finished eleven seconds faster than you.', choices: [ch('Ask for a rematch', 'She beats you again. People love the two of you, and you gain followers.', { size: { fans: 2 } }), ch('Congratulate her', 'You tell her she earned it. She shares your message, and a few people follow you.', { size: { fans: 1 } })] }),
];

/** Gaming's weakness (decided Dec 15): collabs can turn sour. Played by contentCheck after a Gaming collab. */
export const COLLAB_SOUR: GameEvent[] = [
  post('collab', { id: 'collab-sour-cancelled', mood: 'trouble', trouble: 'Outrage', niche: 'Gaming', title: 'Your partner is in trouble', cast: 'Your collab partner', expression: 'Shocked', story: 'People have found old videos of your collab partner being cruel to others. Everyone is sharing them, along with your collab.', choices: [ch('Distance yourself', 'You say you don\'t support what they did. Most people accept that you didn\'t know. A few still blame you.', { change: heat(4, 'Outrage'), size: { haters: 1 } }), ch('Defend them', 'A few of their fans follow you for being loyal. Everyone else is now angry with you as well.', { change: heat(14, 'Outrage'), size: { fans: 1, haters: 3 } })] }),
  post('collab', { id: 'collab-sour-scam', mood: 'trouble', trouble: 'Legal', niche: 'Gaming', title: 'The giveaway was a scam', cast: 'A giveaway that never paid out', expression: 'Upset', story: 'Your collab partner ran a giveaway and never sent the prizes. Your face was on the post, so people are asking you for their money.', choices: [ch('Pay people back', 'It costs you, but people calm down and the problem goes away.', { change: { money: -120, heat: -4 } }), ch('Say you didn\'t know', 'It\'s true, but a lot of people don\'t believe you. Some of them report you.', { change: heat(10, 'Legal'), size: { haters: 2 } })] }),
  post('collab', { id: 'collab-sour-meltdown', mood: 'trouble', trouble: 'Burnout', niche: 'Gaming', title: 'Your partner blamed you live', cast: 'Your angry collab partner', expression: 'Shocked', story: 'You and your collab partner lost a game on stream. They threw their chair and shouted that it was your fault.', choices: [ch('Stay calm', 'People are impressed with how you handled it. The clip gets shared, and you gain followers.', { size: { fans: 2 } }), ch('Shout back', 'A video of you both shouting goes everywhere. A few people follow you, but more think you\'re as bad as each other.', { change: heat(10, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
];

/**
 * Bandwagoning (Dec 15, TB-02): from Influencer, a post that rides a trend
 * hard may bring one of these (config/contentConfig.ts BANDWAGON). Played
 * by contentCheck ahead of the usual content roll, after any post type.
 */
export const BANDWAGON_EVENTS: GameEvent[] = [
  post('bandwagon', { id: 'bandwagon-copycat', mood: 'trouble', trouble: 'Outrage', title: '"You copy every trend"', cast: 'A thread about your posts', expression: 'Upset', story: 'Someone has put your posts next to the trends they came from. They say you\'ve never had an idea of your own.', choices: [ch('Joke about it', 'You say you\'re guilty. Most people laugh, and a few follow you.', { change: heat(2, 'Outrage'), size: { fans: 1 } }), ch('Claim the ideas', 'People can see the dates, so nobody believes you. You get a lot of angry comments.', { change: heat(10, 'Outrage'), size: { haters: 2 } })] }),
  post('bandwagon', { id: 'bandwagon-oldfans', mood: 'trouble', trouble: 'Outrage', title: 'Your first fans are unhappy', cast: 'Comments from your oldest fans', expression: 'Upset', story: 'Your oldest followers say you used to make your own ideas, and now you only follow trends. They\'re sharing your old posts.', choices: [ch('Post an original idea', 'They\'re glad to see it. Things calm down, and a few new people follow you.', { change: { heat: -3 }, size: { fans: 1 } }), ch('Ignore them', 'Some of them unfollow and tell everyone why.', { change: heat(6, 'Outrage'), size: { fans: -1, haters: 1 } })] }),
  post('bandwagon', { id: 'bandwagon-creator', mood: 'trouble', trouble: 'Outrage', title: 'You forgot to credit someone', cast: 'The creator who started the trend', expression: 'Shocked', story: 'A small creator started the trend you just used. They\'ve posted that big accounts never give credit, and they used your post as the example.', choices: [ch('Credit them', 'You apologise and tell people to follow them. Their fans thank you, and you gain followers.', { size: { fans: 2 } }), ch('Defend yourself', 'You say trends are for everyone. People think you\'re ignoring a smaller creator. You get a flood of angry comments.', { change: heat(12, 'Outrage'), size: { haters: 3 } })] }),
  post('bandwagon', { id: 'bandwagon-meme', mood: 'comedy', trouble: 'Outrage', title: 'You\'ve become a joke', cast: 'A meme with your face on it', expression: 'Shocked', story: 'People are sharing a cartoon of you jumping from one trend to the next. It\'s funny, and it\'s about you.', choices: [ch('Post it yourself', 'People like that you can laugh at yourself, and you gain followers.', { size: { fans: 2 } }), ch('Ask people to stop', 'That makes them share it even more, and they start making fun of you directly.', { change: heat(8, 'Outrage'), size: { haters: 2 } })] }),
];

export const CONTENT_EVENTS: GameEvent[] = [...PHOTO, ...VIDEO, ...LIVE, ...COLLAB, ...BRAND, ...GIFTED, ...UNBOX, ...TRANSITION, ...GAME_CLIP, ...PRANK, ...TASTE, ...WORKOUT, ...COLLAB_SOUR, ...BANDWAGON_EVENTS];
