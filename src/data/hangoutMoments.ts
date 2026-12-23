// ─────────────────────────────────────────────────────────────
// HANGOUT MOMENTS (v0.9, ADR-080): halfway through a hangout the other
// person does something, and the player picks one of three reactions.
//
// TEMPERAMENTS: what each kind of person loves and can't stand. One
// reaction of the six for each, so people can be learned: the Hangouts
// tab remembers what the player has found out.
//
// MOMENTS: a few for each person. `say` is their line; `them` how they
// look saying it. Every choice names its reaction (`react`); whether it
// lands follows from the temperament, never from the choice itself.
//   low: true   they are having a bad day (look at the face). Then
//               listening is what helps, and laughing or teasing hurts,
//               whoever they are. Only a Friend or closer sees these.
//   spots       only at these places (data/hangouts.ts); missing = any.
//
// PLACEHOLDER text; the team rewrites it when ready. SAFE TO EDIT: the
// words, poses and faces. Keep three choices, each a different
// reaction, one of them loved and one hated (a test checks this).
// People without moments here simply have a plain hangout.
// ─────────────────────────────────────────────────────────────

import type { StagePose } from './hangoutStaging';

export type Reaction = 'laugh' | 'argue' | 'cheer' | 'listen' | 'tease' | 'join';

/** The six reactions: a name, its picture, and what the player's own character does. */
export const REACTIONS: Record<Reaction, { name: string; icon: 'laugh' | 'comment' | 'star' | 'sound' | 'spicy' | 'duo'; me: StagePose; memory: string }> = {
  laugh: { name: 'Laugh', icon: 'laugh', me: ['clap', 'delighted'], memory: 'You laughed about it' },
  argue: { name: 'Argue', icon: 'comment', me: ['point', 'smug'], memory: 'You argued about it' },
  cheer: { name: 'Cheer', icon: 'star', me: ['arms_up', 'delighted'], memory: 'You cheered them on' },
  listen: { name: 'Listen', icon: 'sound', me: ['think', 'calm'], memory: 'You listened' },
  tease: { name: 'Tease', icon: 'spicy', me: ['finger_guns', 'wink'], memory: 'You teased them' },
  join: { name: 'Join in', icon: 'duo', me: ['fist_pump', 'happy'], memory: 'You joined in' },
};

export type Temperament = 'Hype' | 'Proud' | 'Chaotic' | 'Gentle' | 'Blunt' | 'Cocky';

export const TEMPERAMENTS: Record<Temperament, { loves: Reaction; hates: Reaction }> = {
  Hype: { loves: 'join', hates: 'argue' },
  Proud: { loves: 'cheer', hates: 'laugh' },
  Chaotic: { loves: 'laugh', hates: 'listen' },
  Gentle: { loves: 'listen', hates: 'tease' },
  Blunt: { loves: 'argue', hates: 'cheer' },
  Cocky: { loves: 'tease', hates: 'join' },
};

/** On a bad day the rules are the same for everyone. */
export const LOW_MOOD = { loves: 'listen' as Reaction, hates: ['laugh', 'tease'] as Reaction[] };

export const PERSON_TEMPERAMENT: Record<string, Temperament> = {
  brian: 'Hype', sasha: 'Proud', rio: 'Chaotic', june: 'Gentle', nova: 'Cocky',
  // Hugo's id in data/people.ts is his old one.
  'harsh-critic': 'Blunt',
};

export type MomentChoice = { react: Reaction; label: string; reply: string };
export type HangoutMomentDef = { id: string; who: string; low?: boolean; spots?: string[]; them: StagePose; say: string; choices: [MomentChoice, MomentChoice, MomentChoice] };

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
];

export function findMoment(id: string | undefined): HangoutMomentDef | undefined {
  return HANGOUT_MOMENTS.find((m) => m.id === id);
}

export type Landing = 'love' | 'ok' | 'hate';

/** How a reaction goes down with this person in this moment. */
export function landing(moment: HangoutMomentDef, react: Reaction): Landing {
  if (moment.low) return react === LOW_MOOD.loves ? 'love' : LOW_MOOD.hates.includes(react) ? 'hate' : 'ok';
  const t = TEMPERAMENTS[PERSON_TEMPERAMENT[moment.who]];
  return react === t.loves ? 'love' : react === t.hates ? 'hate' : 'ok';
}

/** How they look afterwards. */
export const LANDING_STAGE: Record<Landing, StagePose> = { love: ['clap', 'delighted'], ok: ['shrug', 'happy'], hate: ['arms_crossed', 'pout'] };
/** After a bad day's talk, a smaller smile. */
export const LOW_LOVE_STAGE: StagePose = ['weight_shift', 'smile'];
