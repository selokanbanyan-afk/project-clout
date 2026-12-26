// ─────────────────────────────────────────────────────────────
// HANGOUT MOMENTS (v0.9, ADR-080): halfway through a hangout the other
// person does something, and the player picks one of three reactions.
//
// What each kind of person loves and can't stand is their personality
// (data/personalities.ts), so people can be learned: the Hangouts tab
// remembers what the player has found out.
//
// MOMENTS: a few for each of the six leads (`who`), and a pool for
// everyone else by personality (`kind`, ADR-090). `say` is their line; `them` how they
// look saying it. Every choice names its reaction (`react`); whether it
// lands follows from the personality, never from the choice itself.
//   low: true   they are having a bad day (look at the face). Then
//               listening is what helps, and laughing or teasing hurts,
//               whoever they are. Only a Friend or closer sees these.
//   spots       only at these places (data/hangouts.ts); missing = any.
//
// Words follow docs/WRITING_GUIDE.md: `say` is a small, familiar situation, the label
// is plainly that reaction, and the reply shows how it landed. SAFE TO EDIT: the
// words, poses and faces. Keep three choices, each a different
// reaction, one of them loved and one hated (a test checks this).
// ─────────────────────────────────────────────────────────────

import type { StagePose } from './hangoutStaging';

import { PERSONALITIES, PERSONALITY_OF, type PersonalityId, type Reaction } from './personalities';

export type { Reaction } from './personalities';

/** The six reactions: a name, its picture, and what the player's own character does. */
export const REACTIONS: Record<Reaction, { name: string; icon: 'laugh' | 'comment' | 'star' | 'sound' | 'spicy' | 'duo'; me: StagePose; memory: string }> = {
  laugh: { name: 'Laugh', icon: 'laugh', me: ['clap', 'delighted'], memory: 'You laughed about it' },
  argue: { name: 'Disagree', icon: 'comment', me: ['point', 'smug'], memory: 'You disagreed with them' },
  cheer: { name: 'Cheer', icon: 'star', me: ['arms_up', 'delighted'], memory: 'You cheered them on' },
  listen: { name: 'Listen', icon: 'sound', me: ['think', 'calm'], memory: 'You listened to them' },
  tease: { name: 'Tease', icon: 'spicy', me: ['finger_guns', 'wink'], memory: 'You teased them' },
  join: { name: 'Join in', icon: 'duo', me: ['fist_pump', 'happy'], memory: 'You joined in' },
};

/** On a bad day the rules are the same for everyone. */
export const LOW_MOOD = { loves: 'listen' as Reaction, hates: ['laugh', 'tease'] as Reaction[] };

export type MomentChoice = { react: Reaction; label: string; reply: string };
export type HangoutMomentDef = { id: string; who?: string; kind?: PersonalityId; low?: boolean; spots?: string[]; them: StagePose; say: string; choices: [MomentChoice, MomentChoice, MomentChoice] };

const c = (react: Reaction, label: string, reply: string): MomentChoice => ({ react, label, reply });

export const HANGOUT_MOMENTS: HangoutMomentDef[] = [
  // ── Brian: Hype. Loves it when you join in, hates being argued out of it. ──
  { id: 'brian-pastry', who: 'brian', spots: ['park'], them: ['arms_up', 'delighted'], say: 'I got six pastries from work and I can\'t eat them all. Want to finish them with me?', choices: [
    c('argue', 'Say that\'s too many', 'Oh. I picked your favourites, but I can take some home.'),
    c('join', 'Eat them with him', 'This is the best part of my week. Thanks for coming.'),
    c('laugh', 'Laugh at the pile', 'I know, I know. I couldn\'t choose, so I got everything.'),
  ] },
  { id: 'brian-dog', who: 'brian', them: ['phone', 'delighted'], say: 'I want to post a photo of my dog, but I never know what to write. Help me with it?', choices: [
    c('join', 'Write it together', 'That\'s so good! He\'s going to get more likes than both of us.'),
    c('listen', 'Ask about the dog', 'He still won\'t use his new bed. He sleeps on the floor right next to it.'),
    c('argue', 'Say it\'s pointless', 'Oh. I know hardly anyone follows me. I just like doing it.'),
  ] },
  { id: 'brian-dance', who: 'brian', them: ['bopA', 'delighted'], say: 'I love this song! I\'m a terrible dancer, but I can\'t stand still. Dance with me?', choices: [
    c('tease', 'Tease his dancing', 'Hey, I did warn you! I\'ve only got one move.'),
    c('argue', 'Say people are watching', 'Oh, right. Sorry, I didn\'t mean to embarrass you.'),
    c('join', 'Dance with him', 'Yes! We looked ridiculous and I don\'t even care!'),
  ] },
  { id: 'brian-menu', who: 'brian', spots: ['coffee', 'dinner', 'arcade'], them: ['point', 'happy'], say: 'I always order the same thing. Shall we both try something new today?', choices: [
    c('cheer', 'Encourage him', 'Okay, I\'m doing it. If it\'s awful, I\'m having some of yours.'),
    c('join', 'Try something new too', 'This is so good! I\'m glad we both went for it.'),
    c('argue', 'Stick to the usual', 'Oh, okay. It\'s more fun when we both do it, but that\'s fine.'),
  ] },
  { id: 'brian-low', who: 'brian', low: true, them: ['hands_in_pockets', 'upset'], say: 'The bakery cut my hours. I haven\'t told anyone yet, and I\'m worried about money.', choices: [
    c('laugh', 'Laugh it off', 'It\'s not really funny to me right now. Forget I said anything.'),
    c('listen', 'Ask what happened', 'They said it\'s been too quiet lately. Thanks for asking. I feel a bit better.'),
    c('cheer', 'Say it\'ll work out', 'Yeah, maybe. I hope you\'re right.'),
  ] },

  // ── Sasha: Proud. Wants applause, never laughter. ──
  { id: 'sasha-lap', who: 'sasha', them: ['runway', 'smug'], say: 'I\'ve been practising my runway walk all week. Watch me and tell me what you think.', choices: [
    c('laugh', 'Laugh at the walk', 'I asked for your opinion and you laughed at me. Forget it.'),
    c('tease', 'Say she looks nervous', 'Nervous? Me? Okay, maybe a little. Don\'t tell anyone.'),
    c('cheer', 'Applaud her', 'Thank you. I worked hard on that, so it\'s nice to hear.'),
  ] },
  { id: 'sasha-coat', who: 'sasha', them: ['collar', 'smug'], say: 'I saved for four months to buy this coat. Be honest, was it worth it?', choices: [
    c('cheer', 'Say it looks amazing', 'It does, doesn\'t it? Thank you for noticing.'),
    c('laugh', 'Laugh at the price', 'I worked hard for this. I don\'t see what\'s funny.'),
    c('argue', 'Say it\'s too expensive', 'It was a lot of money. I\'d still buy it again.'),
  ] },
  { id: 'sasha-low', who: 'sasha', low: true, them: ['arms_crossed', 'upset'], say: 'I spent two days on this morning\'s post and almost nobody liked it.', choices: [
    c('listen', 'Ask how she feels', 'Embarrassed, honestly. Thanks for asking. I don\'t usually tell people.'),
    c('tease', 'Tease her about it', 'I told you because I trusted you. I won\'t do that again.'),
    c('cheer', 'Say it was good', 'That\'s nice of you. The numbers still hurt, though.'),
  ] },

  // ── Rio: Chaotic. Wants you to laugh, not to worry. ──
  { id: 'rio-pigeon', who: 'rio', spots: ['park'], them: ['point', 'smug'], say: 'That pigeon just stole my whole sandwich. I\'m not even angry, I\'m impressed.', choices: [
    c('listen', 'Ask if they\'re okay', 'It\'s only a sandwich. I was trying to make you laugh.'),
    c('laugh', 'Laugh about it', 'Right? It didn\'t even look scared of me! I\'ve never lost lunch that fast.'),
    c('argue', 'Defend the pigeon', 'You\'re on its side? That was my lunch!'),
  ] },
  { id: 'rio-mural', who: 'rio', them: ['jump', 'delighted'], say: 'I painted my landlord on a wall. He saw it, and now he wants bigger muscles.', choices: [
    c('laugh', 'Laugh about it', 'He even sent me a drawing! His arms are bigger than his head!'),
    c('cheer', 'Congratulate them', 'Thanks! I think this makes me a professional artist.'),
    c('listen', 'Ask how they feel', 'I don\'t know, I just thought it was funny. You got so serious.'),
  ] },
  { id: 'rio-low', who: 'rio', low: true, them: ['hand_on_neck', 'upset'], say: 'They painted over my biggest wall. It had my gran on it, and now it\'s just grey.', choices: [
    c('laugh', 'Laugh it off', 'Yeah. I laugh about most things. Not this one.'),
    c('join', 'Offer to repaint it', 'Maybe. I\'m not ready yet, but thanks for offering.'),
    c('listen', 'Ask about their gran', 'She taught me to paint. Thanks for asking. Nobody else did.'),
  ] },

  // ── June: Gentle. Slow down and hear her out. ──
  { id: 'june-flower', who: 'june', spots: ['park', 'picnic'], them: ['hold', 'smile'], say: 'I picked this for you. Some people say it\'s a weed, but I think it\'s pretty.', choices: [
    c('tease', 'Joke that it\'s rubbish', 'Oh. You don\'t have to keep it. Sorry.'),
    c('listen', 'Ask what it is', 'It\'s called self-heal. My mum showed me it when I was little. Keep it.'),
    c('laugh', 'Laugh and take it', 'I know, it\'s a silly present. I just thought of you.'),
  ] },
  { id: 'june-linen', who: 'june', them: ['weight_shift', 'smile'], say: 'I made this outfit from my mum\'s old tablecloth. I was nervous about wearing it today.', choices: [
    c('listen', 'Ask about the tablecloth', 'We used it for every birthday when I was small. Thank you for asking.'),
    c('join', 'Offer to make one', 'You should! It\'s easier than it looks.'),
    c('tease', 'Joke about the tablecloth', 'Oh. Does it look that bad? Maybe I should have worn something else.'),
  ] },
  { id: 'june-quiet', who: 'june', them: ['think', 'calm'], say: 'I want to post a quiet video of a meadow, but I\'m worried people will find it boring.', choices: [
    c('cheer', 'Tell June to post', 'Maybe I will. I\'m still nervous about the comments.'),
    c('tease', 'Joke that it\'s boring', 'That\'s what I was afraid of. I\'ll leave it.'),
    c('listen', 'Ask about the meadow', 'I go there when I\'m stressed. Talking about it helps. I think I\'ll post it.'),
  ] },

  // ── Hugo: Blunt. Respects a fight, distrusts praise. ──
  { id: 'hugo-park', who: 'harsh-critic', spots: ['park'], them: ['arms_crossed', 'bored'], say: 'I\'m reviewing this park. Two stars. There\'s nowhere decent to sit.', choices: [
    c('cheer', 'Praise the review', 'You\'re just being nice. I\'d rather hear what you really think.'),
    c('argue', 'Say it deserves more', 'For the trees? Hm. Fine, three stars. That was a good argument.'),
    c('laugh', 'Laugh at the score', 'I\'m serious. Have you tried sitting on that bench?'),
  ] },
  { id: 'hugo-cup', who: 'harsh-critic', them: ['think', 'bored'], say: 'People say my reviews are too harsh. I think I\'m just honest. What do you think?', choices: [
    c('argue', 'Say they\'re too harsh', 'Thank you. You\'re the first person to say it to my face.'),
    c('listen', 'Ask what people said', 'That I ruined someone\'s weekend. It was one review of one café.'),
    c('cheer', 'Say they\'re perfect', 'Nobody\'s reviews are perfect. Don\'t just say what I want to hear.'),
  ] },
  { id: 'hugo-low', who: 'harsh-critic', low: true, them: ['hands_in_pockets', 'upset'], say: 'The café on my street closed. I gave it two stars once, and now I feel awful.', choices: [
    c('argue', 'Tell Hugo it\'s fine', 'Maybe. I still wish I\'d written something kinder.'),
    c('tease', 'Joke about the review', 'I\'m not in the mood for jokes about it.'),
    c('listen', 'Ask about the café', 'I had breakfast there every day. They knew my order. Thanks for asking.'),
  ] },

  // ── Nova: Cocky. Spar, but don't tag along. ──
  { id: 'nova-loss', who: 'nova', them: ['chin_up', 'smug'], say: 'I streamed for nine hours last night and lost every single game. People still watched!', choices: [
    c('join', 'Offer to play together', 'With me? No offence, but I do better on my own.'),
    c('listen', 'Ask about the stream', 'It\'s fine. The viewers liked it, so I\'m not too bothered.'),
    c('tease', 'Tease the losing streak', 'Ha! Nobody else dares to say that to me. I like it.'),
  ] },
  { id: 'nova-fan', who: 'nova', them: ['shades_down', 'smug'], say: 'Someone over there just took a photo of me. How do I look?', choices: [
    c('tease', 'Joke about messy hair', 'Ha! It is not messy. Okay, let me check. You\'re funny.'),
    c('cheer', 'Say you look great', 'I know, but thanks for saying it.'),
    c('join', 'Get in the photo', 'Um, they wanted a photo of me. Maybe ask first next time.'),
  ] },
  { id: 'nova-low', who: 'nova', low: true, them: ['hand_on_neck', 'upset'], say: 'I turned my stream off last night and felt really lonely. I don\'t tell people that.', choices: [
    c('tease', 'Joke about zero viewers', 'Wow. Okay. I was trying to be honest with you.'),
    c('listen', 'Ask about it', 'Thousands of people watch me, then it\'s just quiet. Thanks for asking.'),
    c('argue', 'Suggest a day off', 'You\'re probably right. My mum says the same thing.'),
  ] },

  // ── Everyone else, by personality (ADR-090): two or three each. ──
  { id: 'hype-stairs', kind: 'Hype', them: ['arms_up', 'delighted'], say: 'I\'ve been sitting down all day! Race me to the end of the street!', choices: [
    c('join', 'Race them', 'That was so fun! You\'re fast! I can\'t breathe!'),
    c('argue', 'Say you\'d rather walk', 'Oh. Okay. We can walk. That\'s fine.'),
    c('tease', 'Joke that they\'ll lose', 'Ha! You\'re probably right, I\'m so unfit!'),
  ] },
  { id: 'hype-plan', kind: 'Hype', them: ['show_product', 'happy'], say: 'I made us matching bracelets! I got a bit excited. Will you wear yours?', choices: [
    c('argue', 'Say it\'s too much', 'Oh. No, that\'s fair. I\'ll keep them at home.'),
    c('cheer', 'Say you love them', 'Yay! I was up until two making them!'),
    c('join', 'Put yours on', 'We match! I\'m never taking mine off!'),
  ] },
  { id: 'proud-door', kind: 'Proud', spots: ['coffee', 'dinner', 'arcade'], them: ['chin_up', 'smug'], say: 'Someone at the door knew me from my posts. That\'s never happened to me before.', choices: [
    c('laugh', 'Laugh about it', 'I was proud of that. I wish I hadn\'t told you.'),
    c('cheer', 'Congratulate them', 'Thank you. It feels good when people notice my work.'),
    c('listen', 'Ask what they said', 'Just that they liked my last post. It was a short chat.'),
  ] },
  { id: 'proud-shoe', kind: 'Proud', them: ['model_stand', 'calm'], say: 'I bought these shoes for a photo shoot. Do they work with the rest of my outfit?', choices: [
    c('cheer', 'Say they look perfect', 'Thank you. I spent a whole week choosing them.'),
    c('argue', 'Say they don\'t match', 'Hm. I don\'t agree, but I\'ll think about it.'),
    c('laugh', 'Laugh at the shoes', 'I asked you a serious question. Never mind.'),
  ] },
  { id: 'chaos-hat', kind: 'Chaotic', them: ['hat_tip', 'delighted'], say: 'I swapped hats with a stranger at the bus stop. I think I got the better one!', choices: [
    c('laugh', 'Laugh about it', 'I know! They looked so happy with mine, too!'),
    c('listen', 'Ask why', 'I don\'t know, it was just a bit of fun. Does it need a reason?'),
    c('join', 'Ask to swap too', 'Not a chance. I only just got this one!'),
  ] },
  { id: 'chaos-spoon', kind: 'Chaotic', spots: ['coffee', 'dinner'], them: ['point', 'smug'], say: 'I told the waiter it\'s my birthday so we\'d get free cake. It isn\'t. Act normal!', choices: [
    c('listen', 'Ask if that\'s okay', 'Now I feel guilty. It was only meant to be a bit of fun.'),
    c('tease', 'Threaten to tell', 'You wouldn\'t! Okay, you can have the bigger half.'),
    c('laugh', 'Try not to laugh', 'Stop, you\'re setting me off too! They\'re coming over!'),
  ] },
  { id: 'gentle-snail', kind: 'Gentle', spots: ['park', 'picnic'], them: ['think', 'smile'], say: 'Can we slow down a bit? I\'ve had a busy week, and it\'s nice just being here.', choices: [
    c('listen', 'Ask about the week', 'Too many deadlines. It helps to tell someone. Thank you.'),
    c('tease', 'Joke about being slow', 'Sorry. We can go faster if you\'re bored.'),
    c('join', 'Slow down too', 'Thanks. I don\'t often get to do this.'),
  ] },
  { id: 'gentle-letter', kind: 'Gentle', them: ['read', 'calm'], say: 'I\'m writing to thank my old teacher, but everything I write sounds silly.', choices: [
    c('listen', 'Ask about the teacher', 'She was the first person who liked my work. I\'ll write that. Thank you.'),
    c('cheer', 'Say she\'ll love it', 'I hope so. I\'ve rewritten it three times.'),
    c('tease', 'Joke about writing letters', 'I know it\'s old-fashioned. Maybe I won\'t send it.'),
  ] },
  { id: 'blunt-sign', kind: 'Blunt', them: ['arms_crossed', 'bored'], say: 'That sign says "best coffee in town". It\'s not even the best on this street.', choices: [
    c('argue', 'Say it\'s good coffee', 'Really? Tell me why. I like that you don\'t just agree with me.'),
    c('cheer', 'Say you completely agree', 'Have you even tried it? You don\'t have to agree with everything I say.'),
    c('laugh', 'Laugh at the sign', 'I told the owner the same thing once. It didn\'t go well.'),
  ] },
  { id: 'blunt-haircut', kind: 'Blunt', them: ['hand_on_neck', 'calm'], say: 'My cousin asked if I liked their haircut and I said no. Now they won\'t talk to me.', choices: [
    c('cheer', 'Say you did well', 'I upset my cousin. I don\'t think I did well.'),
    c('argue', 'Say that was harsh', 'Yeah. I could have been kinder. Thanks for telling me straight.'),
    c('listen', 'Ask what happened next', 'They went home early. I should probably call.'),
  ] },
  { id: 'cocky-window', kind: 'Cocky', them: ['collar', 'smug'], say: 'A photographer stopped me on the way here and asked for a picture. Not surprised.', choices: [
    c('tease', 'Tease them about it', 'Ha! Okay, I walked past twice so they\'d notice. You got me.'),
    c('join', 'Ask for one together', 'They asked for me, not us. Get your own photographer.'),
    c('listen', 'Ask how it went', 'Good. They took about thirty. I look great in most of them.'),
  ] },
  { id: 'cocky-arm', kind: 'Cocky', them: ['flex', 'smug'], say: 'I\'ve started going to the gym. Look at that arm. You can tell, right?', choices: [
    c('join', 'Flex yours too', 'We were looking at my arm, you know.'),
    c('tease', 'Say you can\'t tell', 'Ha! Rude. I\'ve been going for a whole week!'),
    c('argue', 'Say it takes months', 'For other people, maybe. I\'m a fast learner.'),
  ] },
  { id: 'shy-order', kind: 'Shy', spots: ['coffee', 'dinner'], them: ['hand_on_neck', 'upset'], say: 'They gave me the wrong order. I don\'t really want to say anything, though.', choices: [
    c('join', 'Go up together', 'Thank you. That was much easier with you there.'),
    c('tease', 'Tease them about it', 'I know it\'s silly. I just hate making a fuss. Leave it.'),
    c('laugh', 'Laugh about it', 'Ha, yeah. I\'ll just eat it. It doesn\'t look too bad.'),
  ] },
  { id: 'shy-hum', kind: 'Shy', them: ['weight_shift', 'smile'], say: 'I love this song. I never sing in front of people, but I nearly did just now.', choices: [
    c('tease', 'Tease them about it', 'Okay, now I\'m embarrassed. I shouldn\'t have said anything.'),
    c('join', 'Sing it together', 'We actually did it! I\'ve never sung in front of anyone before!'),
    c('cheer', 'Encourage them', 'Maybe one day. Thanks for saying so.'),
  ] },
  { id: 'steady-watch', kind: 'Steady', them: ['think', 'calm'], say: 'This was my grandad\'s watch. It runs four minutes slow. I\'ve never had it fixed.', choices: [
    c('listen', 'Ask about their grandad', 'He was always a bit late too. It reminds me of him. Thanks for asking.'),
    c('laugh', 'Laugh about it', 'It\'s not really a joke to me. Never mind.'),
    c('argue', 'Suggest fixing it', 'I could. I just like it the way he left it.'),
  ] },
  { id: 'steady-bench', kind: 'Steady', spots: ['park', 'picnic'], them: ['hands_in_pockets', 'smile'], say: 'I fixed this bench last spring. It used to wobble and nobody else was doing it.', choices: [
    c('laugh', 'Laugh about it', 'It needed doing. I didn\'t think it was that funny.'),
    c('cheer', 'Say that\'s lovely', 'Thanks. It only took an hour.'),
    c('listen', 'Ask why', 'An older couple sit here every Sunday. I didn\'t want them to fall.'),
  ] },
];

export function findMoment(id: string | undefined): HangoutMomentDef | undefined {
  return HANGOUT_MOMENTS.find((m) => m.id === id);
}

export type Landing = 'love' | 'ok' | 'hate';

/** How a reaction goes down with this person in this moment. */
export function landing(moment: HangoutMomentDef, react: Reaction, who = moment.who ?? ''): Landing {
  if (moment.low) return react === LOW_MOOD.loves ? 'love' : LOW_MOOD.hates.includes(react) ? 'hate' : 'ok';
  const t = PERSONALITIES[moment.kind ?? PERSONALITY_OF[who]];
  return react === t.loves ? 'love' : react === t.hates ? 'hate' : 'ok';
}

/** How they look afterwards. */
export const LANDING_STAGE: Record<Landing, StagePose> = { love: ['clap', 'delighted'], ok: ['shrug', 'happy'], hate: ['arms_crossed', 'pout'] };
/** After a bad day's talk, a smaller smile. */
export const LOW_LOVE_STAGE: StagePose = ['weight_shift', 'smile'];
