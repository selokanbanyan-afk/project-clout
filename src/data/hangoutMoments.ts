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
// PLACEHOLDER text; the team rewrites it when ready. SAFE TO EDIT: the
// words, poses and faces. Keep three choices, each a different
// reaction, one of them loved and one hated (a test checks this).
// ─────────────────────────────────────────────────────────────

import type { StagePose } from './hangoutStaging';

import { PERSONALITIES, PERSONALITY_OF, type PersonalityId, type Reaction } from './personalities';

export type { Reaction } from './personalities';

/** The six reactions: a name, its picture, and what the player's own character does. */
export const REACTIONS: Record<Reaction, { name: string; icon: 'laugh' | 'comment' | 'star' | 'sound' | 'spicy' | 'duo'; me: StagePose; memory: string }> = {
  laugh: { name: 'Laugh', icon: 'laugh', me: ['clap', 'delighted'], memory: 'You laughed about it' },
  argue: { name: 'Argue', icon: 'comment', me: ['point', 'smug'], memory: 'You argued about it' },
  cheer: { name: 'Cheer', icon: 'star', me: ['arms_up', 'delighted'], memory: 'You cheered them on' },
  listen: { name: 'Listen', icon: 'sound', me: ['think', 'calm'], memory: 'You listened' },
  tease: { name: 'Tease', icon: 'spicy', me: ['finger_guns', 'wink'], memory: 'You teased them' },
  join: { name: 'Join in', icon: 'duo', me: ['fist_pump', 'happy'], memory: 'You joined in' },
};

/** On a bad day the rules are the same for everyone. */
export const LOW_MOOD = { loves: 'listen' as Reaction, hates: ['laugh', 'tease'] as Reaction[] };

export type MomentChoice = { react: Reaction; label: string; reply: string };
export type HangoutMomentDef = { id: string; who?: string; kind?: PersonalityId; low?: boolean; spots?: string[]; them: StagePose; say: string; choices: [MomentChoice, MomentChoice, MomentChoice] };

const c = (react: Reaction, label: string, reply: string): MomentChoice => ({ react, label, reply });

export const HANGOUT_MOMENTS: HangoutMomentDef[] = [
  // ── Brian: Hype. Loves it when you join in. ──
  { id: 'brian-pastry', who: 'brian', spots: ['park'], them: ['arms_up', 'delighted'], say: 'I brought six pastries. We each get three. Race you.', choices: [
    c('argue', 'Racing is unsafe', 'I made a scoreboard. It says "fun: cancelled".'),
    c('join', 'Eat like champions', 'You had two in your mouth at once. I have never been prouder.'),
    c('laugh', 'Laugh at the crumbs', 'They are in my eyebrows, aren\'t they. Fine. Worth it.'),
  ] },
  { id: 'brian-dog', who: 'brian', them: ['phone', 'delighted'], say: 'My dog has a rival now. A bin. Shall we go and bark at it for him?', choices: [
    c('join', 'Bark at the bin', 'It did not move. We won. I am telling him tonight.'),
    c('listen', 'Ask about the bin', 'It is green. It just stands there. He finds that rude.'),
    c('argue', 'It\'s just a bin', 'That is exactly what the bin wants you to think.'),
  ] },
  { id: 'brian-dance', who: 'brian', them: ['bopA', 'delighted'], say: 'This song! I know one dance. It is mostly elbows.', choices: [
    c('tease', 'Rate the elbows', 'A four?! These elbows have been to weddings.'),
    c('argue', 'People are looking', 'Oh. Right. I will do it smaller. Sadder.'),
    c('join', 'Elbows out', 'Synchronised! Somebody clapped. It might have been a door.'),
  ] },
  { id: 'brian-menu', who: 'brian', spots: ['coffee', 'dinner', 'arcade'], them: ['point', 'happy'], say: 'New rule. We order the thing neither of us can pronounce.', choices: [
    c('cheer', 'Brave man', 'I am. I was scared of soup until I was nine.'),
    c('join', 'Order two', 'It is a sandwich. A very confusing sandwich. Ten out of ten.'),
    c('argue', 'I want toast', 'Toast. Okay. Toast is also a food, I suppose.'),
  ] },
  { id: 'brian-low', who: 'brian', low: true, them: ['hands_in_pockets', 'upset'], say: 'The bakery cut my hours. I haven\'t told anyone. I told the dog.', choices: [
    c('laugh', 'What did he say?', 'He licked my knee. Never mind. Forget I said it.'),
    c('listen', 'Tell me everything', 'Thanks. I practised that sentence for two days, you know.'),
    c('cheer', 'You\'ll bounce back', 'Yeah. Probably. I bounce. I\'m a very bouncy guy.'),
  ] },

  // ── Sasha: Proud. Wants applause, never laughter. ──
  { id: 'sasha-lap', who: 'sasha', them: ['runway', 'smug'], say: 'Watch this walk. Three people have already copied it today.', choices: [
    c('laugh', 'You nearly tripped', 'I did not trip. The ground was early.'),
    c('tease', 'I counted two', 'The third was subtle. You wouldn\'t have noticed.'),
    c('cheer', 'Applaud', 'Louder. No, that was good. Again tomorrow?'),
  ] },
  { id: 'sasha-coat', who: 'sasha', them: ['collar', 'smug'], say: 'Someone asked where I got this coat. I said "2019". They cried.', choices: [
    c('cheer', 'Iconic answer', 'I know. I wrote it down. You may quote me.'),
    c('laugh', 'You made them cry?', 'It was admiration. Obviously. Why is that funny?'),
    c('argue', 'I had one first', 'We agreed never to discuss dates. We signed a napkin.'),
  ] },
  { id: 'sasha-low', who: 'sasha', low: true, them: ['arms_crossed', 'upset'], say: 'I posted this morning. Nobody accused me of copying. Nobody said anything.', choices: [
    c('listen', 'That sounds lonely', 'It was. Tell anyone and I\'ll say you made it up.'),
    c('tease', 'So you miss me', 'I regret this entire conversation.'),
    c('cheer', 'The post was good', 'You saw it? Fine. Good. Someone did.'),
  ] },

  // ── Rio: Chaotic. Everything is a bit. ──
  { id: 'rio-pigeon', who: 'rio', spots: ['park'], them: ['point', 'smug'], say: 'That pigeon is a two. But look at his friend. His friend is management.', choices: [
    c('listen', 'Are you okay?', 'I\'m fine. Why does everyone ask that near pigeons?'),
    c('laugh', 'Management!', 'He has a briefcase energy. YES. You see it too.'),
    c('argue', 'That\'s a clear three', 'A THREE? With those shoes?'),
  ] },
  { id: 'rio-mural', who: 'rio', them: ['jump', 'delighted'], say: 'My landlord saw the mural of my landlord. He wants bigger muscles.', choices: [
    c('laugh', 'How big?', 'He sent a drawing. The arms are wider than the building.'),
    c('cheer', 'Your first client', 'I\'m a professional! He\'s paying me in not evicting me.'),
    c('listen', 'How do you feel?', 'Like you\'ve turned my best bit into homework.'),
  ] },
  { id: 'rio-low', who: 'rio', low: true, them: ['hand_on_neck', 'upset'], say: 'They painted over the big wall. Grey. I walked past it twice looking for it.', choices: [
    c('laugh', 'Grey is a choice', 'Ha. Yeah. Normally I\'d have said that.'),
    c('join', 'We\'ll paint it again', 'Maybe. Not today. But maybe.'),
    c('listen', 'What was on it?', 'My gran. In sunglasses. ...Thanks for asking.'),
  ] },

  // ── June: Gentle. Slow down and hear her out. ──
  { id: 'june-flower', who: 'june', spots: ['park', 'picnic'], them: ['hold', 'smile'], say: 'This one is a weed, technically. I think nobody told it.', choices: [
    c('tease', 'It looks like one', 'Oh. I\'ll put it back. Sorry, little one.'),
    c('listen', 'What\'s it called?', 'Self-heal. It grows best where people walk. Isn\'t that nice?'),
    c('laugh', 'Don\'t tell it now', 'Shh! It can hear you. It\'s having a good day.'),
  ] },
  { id: 'june-linen', who: 'june', them: ['weight_shift', 'smile'], say: 'I ironed this for an hour. Then I sat down. That was the whole outfit.', choices: [
    c('listen', 'Tell me about it', 'It was my mum\'s tablecloth. You\'re the first person I\'ve told.'),
    c('join', 'I\'ll sit down too', 'Now we\'re both wrinkled. That\'s much better.'),
    c('tease', 'Very crumpled chic', 'Is it bad? You can say. No, don\'t say.'),
  ] },
  { id: 'june-quiet', who: 'june', them: ['think', 'calm'], say: 'I filmed a meadow for six minutes. My phone asked if I was still there.', choices: [
    c('cheer', 'Post all of it', 'All six? There\'s a very good bee at minute four.'),
    c('tease', 'Were you?', 'I thought so. Now I\'m not sure.'),
    c('listen', 'What did you hear?', 'Nobody asks that. Wind, mostly. One cow with opinions.'),
  ] },

  // ── Hugo: Blunt. Respects a fight, distrusts praise. ──
  { id: 'hugo-park', who: 'harsh-critic', spots: ['park'], them: ['arms_crossed', 'bored'], say: 'One star. Too much sky. The duck was unprofessional.', choices: [
    c('cheer', 'So well put', 'Flattery. Minus one star. You now owe the park.'),
    c('argue', 'He\'s a five', 'A five! On what grounds? ...Fine. His left side is a four.'),
    c('laugh', 'Laugh at the duck', 'Don\'t encourage him. He\'s looking over here now.'),
  ] },
  { id: 'hugo-cup', who: 'harsh-critic', them: ['think', 'bored'], say: 'I have reviewed your outfit. Silently. For eleven minutes.', choices: [
    c('argue', 'Your coat is worse', 'Finally. An honest person. It is terrible. It was a gift.'),
    c('listen', 'And the verdict?', 'Two stars. That is a compliment. Read my bio.'),
    c('cheer', 'I love your honesty', 'Nobody loves it. That is how I know it works.'),
  ] },
  { id: 'hugo-low', who: 'harsh-critic', low: true, them: ['hands_in_pockets', 'upset'], say: 'The café on my street closed. I gave it two stars once. It was a five.', choices: [
    c('argue', 'You can fix that', 'It\'s closed. You can\'t argue with a shutter. I tried.'),
    c('tease', 'You went soft', 'And you went quiet a second too late.'),
    c('listen', 'What did you order?', 'Toast. Every day. They cut it into triangles for me.'),
  ] },

  // ── Nova: Cocky. Spar, but don't tag along. ──
  { id: 'nova-loss', who: 'nova', them: ['chin_up', 'smug'], say: 'Nine hours. Zero wins. Technically nobody has ever lost better.', choices: [
    c('join', 'Let\'s team up', 'My chair has a waiting list. You\'re on it. Near the end.'),
    c('listen', 'That sounds hard', 'It was content. Please don\'t make it a feeling.'),
    c('tease', 'My gran won once', 'Bring her. I\'m serious. I want to lose to her live.'),
  ] },
  { id: 'nova-fan', who: 'nova', them: ['shades_down', 'smug'], say: 'Someone just took a photo of me. Act normal. Act like you\'re my assistant.', choices: [
    c('tease', 'They want the lamp', 'The LAMP? ...It is a nice lamp. I hate that. Good one.'),
    c('cheer', 'You\'re so famous', 'I know. Say it with less eye contact.'),
    c('join', 'Get in the photo', 'Rule one of my photos: it is a photo of me.'),
  ] },
  { id: 'nova-low', who: 'nova', low: true, them: ['hand_on_neck', 'upset'], say: 'I turned the camera off last night and just sat there. It was so quiet.', choices: [
    c('tease', 'Zero viewers?', 'Wow. Yeah. Zero. That was the point.'),
    c('listen', 'Do you want quiet?', 'Sometimes. Don\'t clip that. ...Thanks for not clipping that.'),
    c('argue', 'Take a day off', 'You sound like my mum. She\'s usually right. Annoying.'),
  ] },

  // ── Everyone else, by personality (ADR-090): two or three each. ──
  { id: 'hype-stairs', kind: 'Hype', them: ['arms_up', 'delighted'], say: 'Those stairs! We are running up them! Then we find out what is up there!', choices: [
    c('join', 'Race you', 'A tie! There was nothing up here! It was BRILLIANT!'),
    c('argue', 'There\'s a lift', 'A lift. Sure. Lifts are fine. For some people.'),
    c('tease', 'You\'re out of breath', 'I am not. This is. How I. Talk.'),
  ] },
  { id: 'hype-plan', kind: 'Hype', them: ['show_product', 'happy'], say: 'I made us matching badges. They say "TEAM". That is as far as I got.', choices: [
    c('argue', 'Team what?', 'I did not think you would ask. I will take them back.'),
    c('cheer', 'I love badges', 'I have forty more! I may have a problem!'),
    c('join', 'Pin mine on', 'TEAM! We are a TEAM! What do teams DO?'),
  ] },
  { id: 'proud-door', kind: 'Proud', spots: ['coffee', 'dinner', 'arcade'], them: ['chin_up', 'smug'], say: 'The doorman stood up when I walked in. He was going home, but still.', choices: [
    c('laugh', 'He was going home!', 'I included that for honesty. I regret it.'),
    c('cheer', 'He felt it', 'He did. You could see it in his coat.'),
    c('listen', 'Does he always?', 'Often enough. Once. Today.'),
  ] },
  { id: 'proud-shoe', kind: 'Proud', them: ['model_stand', 'calm'], say: 'I have been standing like this for six minutes. Say something about the shoes.', choices: [
    c('cheer', 'Perfect shoes', 'Thank you. I can sit down now. My foot is asleep.'),
    c('argue', 'They\'re a bit big', 'They are Italian. They have room for ambition.'),
    c('laugh', 'Six minutes?!', 'Seven, now. I am never telling you things again.'),
  ] },
  { id: 'chaos-hat', kind: 'Chaotic', them: ['hat_tip', 'delighted'], say: 'I swapped hats with a man at the bus stop. He seemed relieved. Should I be worried?', choices: [
    c('laugh', 'It\'s moving', 'It IS moving. We are naming it. We are naming it NOW.'),
    c('listen', 'Did he say why?', 'You sound like the police. In a nice way. In a bad way.'),
    c('join', 'I want one', 'Next bus is in nine minutes. Bring something to trade.'),
  ] },
  { id: 'chaos-spoon', kind: 'Chaotic', spots: ['coffee', 'dinner'], them: ['point', 'smug'], say: 'Bet you I can balance this spoon on anyone in here. Pick someone. Not him. He bites.', choices: [
    c('listen', 'How do you know?', 'We have history. Now it is sad. You made the spoon sad.'),
    c('tease', 'Balance it on you', 'I have had one there since Tuesday. Nobody said.'),
    c('laugh', 'He bites?!', 'Once! It was my fault! I was dressed as a sandwich!'),
  ] },
  { id: 'gentle-snail', kind: 'Gentle', spots: ['park', 'picnic'], them: ['think', 'smile'], say: 'Wait. There is a snail on the path. Can we go at his speed, just for a bit?', choices: [
    c('listen', 'Where\'s he going?', 'The wall, I think. He told me with his whole body.'),
    c('tease', 'We\'ll be ages', 'Oh. We can go. He will be alright. Probably.'),
    c('join', 'Walk like a snail', 'You are very good at this. Slower. There.'),
  ] },
  { id: 'gentle-letter', kind: 'Gentle', them: ['read', 'calm'], say: 'I still write letters to my old teacher. I never know how to end them.', choices: [
    c('listen', 'What\'s in them?', 'Small things. She liked those. I will tell her you asked.'),
    c('cheer', 'She must love them', 'I hope so. She corrects them and sends them back.'),
    c('tease', 'Try a phone', 'Yes. I suppose that is quicker.'),
  ] },
  { id: 'blunt-sign', kind: 'Blunt', them: ['arms_crossed', 'bored'], say: 'That sign says "best in town". It is the only one in town. That is not a win.', choices: [
    c('argue', 'Technically it is', 'Technically. Hm. I hate that. Good. Carry on.'),
    c('cheer', 'You\'re so right', 'I know I am. I wanted a conversation, not a nod.'),
    c('laugh', 'Tell them that', 'I did. I am not allowed back in there.'),
  ] },
  { id: 'blunt-haircut', kind: 'Blunt', them: ['hand_on_neck', 'calm'], say: 'I told my cousin the haircut was a mistake. She asked. Apparently you are meant to lie.', choices: [
    c('cheer', 'You did great', 'I made her cry at a wedding. Think before you clap.'),
    c('argue', 'You could have waited', 'Until when? It grows? ... Until it grows. Fine. Point to you.'),
    c('listen', 'Was it her wedding?', 'It was. I see now why that matters.'),
  ] },
  { id: 'cocky-window', kind: 'Cocky', them: ['collar', 'smug'], say: 'See that? Someone just took a photo of me. Act natural. More natural. Like me.', choices: [
    c('tease', 'That was a pigeon', 'A pigeon with TASTE. Careful. I nearly laughed.'),
    c('join', 'Pose together', 'It was a solo shot. You are in my light.'),
    c('listen', 'Does it bother you?', 'Bother me? I moved so they could get my jaw.'),
  ] },
  { id: 'cocky-arm', kind: 'Cocky', them: ['flex', 'smug'], say: 'Arm wrestle. Loser buys. I should tell you I have never lost. I have also never done it.', choices: [
    c('join', 'You\'re on', 'That was a warm-up. Doesn\'t count. My elbow slipped.'),
    c('tease', 'With that arm?', 'Ha! This is the DISPLAY arm. Okay. You are fun.'),
    c('argue', 'That\'s not a record', 'Zero losses. Look it up. It is maths.'),
  ] },
  { id: 'shy-order', kind: 'Shy', spots: ['coffee', 'dinner'], them: ['hand_on_neck', 'upset'], say: 'They got my order wrong. It is fine. I did not want to say. I am allergic to it, a bit.', choices: [
    c('join', 'We\'ll go together', 'You did the talking and I did the standing. We are a good team.'),
    c('tease', 'Just ask them!', 'I know. I know. I will just look at it, then.'),
    c('laugh', 'A bit?!', 'Only the outside. And the inside. It is a small sandwich.'),
  ] },
  { id: 'shy-hum', kind: 'Shy', them: ['weight_shift', 'smile'], say: 'You were humming and I nearly joined in. That is... a big day for me.', choices: [
    c('tease', 'Sing it, then', 'No. No no. I have never made a sound in my life.'),
    c('join', 'Hum a bit louder', 'We hummed! With other people HERE! I need to sit down.'),
    c('cheer', 'You should!', 'Maybe next year. I will practise in the car.'),
  ] },
  { id: 'steady-watch', kind: 'Steady', them: ['think', 'calm'], say: 'This was my grandad\'s watch. It is four minutes slow. I have never fixed it.', choices: [
    c('listen', 'Why not?', 'He was always four minutes late. I like that he still is.'),
    c('laugh', 'So you\'re late too', 'I am never late. I count. Never mind.'),
    c('argue', 'You should fix it', 'I could. I know how. That is not really the point.'),
  ] },
  { id: 'steady-bench', kind: 'Steady', spots: ['park', 'picnic'], them: ['hands_in_pockets', 'smile'], say: 'I fixed this bench last spring. Nobody asked. Nobody knows. It used to wobble.', choices: [
    c('laugh', 'You FIXED a bench?', 'Someone had to. It is only a bench. Forget it.'),
    c('cheer', 'A hero', 'Steady on. It was four screws.'),
    c('listen', 'What made you?', 'An old couple use it on Sundays. I saw them wobble.'),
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
