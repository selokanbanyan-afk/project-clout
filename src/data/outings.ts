// ─────────────────────────────────────────────────────────────
// GOING OUT (v0.9, ADR-089): one slot, no mini-game. The player sees
// three places and who is there, picks one, and something small happens.
//
// Each entry is one meeting:
//   at, who    the place (data/locations.ts) and the person (data/people.ts)
//   when       the slots it can happen in
//   see        what you can see from outside, on the card. Very short.
//   say, them  their line, and how they look saying it
//   choices    two. `bond`: what it does between you. `gives`: what else
//              you get (config/outingConfig.ts has the amounts); `item` is a
//              piece of clothing. `pays`: what it costs you.
//              `react`: the reaction it counts as (data/hangoutMoments.ts);
//              someone who loves that one likes you a little more for it.
// Neither choice should be the obvious one: being nice brings you closer,
// the other gets you something.
//
// Words follow docs/WRITING_GUIDE.md. The player may never have met them, so `say` makes
// sense to a stranger. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../components/Icon';
import type { DaySlot } from '../config/gameConfig';
import type { StagePose } from './hangoutStaging';
import type { Reaction } from './hangoutMoments';
import type { LocationId } from './locations';

export type OutingGift = 'followers' | 'cash' | 'calm' | 'item';
export type OutingChoice = { label: string; reply: string; me: StagePose; then: StagePose; bond?: 'up' | 'down'; gives?: OutingGift; item?: string; pays?: number; react?: Reaction };
export type OutingDef = { id: string; at: LocationId; who: string; when: DaySlot[]; see: string; them: StagePose; say: string; choices: [OutingChoice, OutingChoice] };

/** The small picture for what a choice gives. */
export const GIFT_ICON: Record<OutingGift, { icon: IconName; name: string }> = {
  followers: { icon: 'fan', name: 'Fans' },
  cash: { icon: 'money', name: 'Cash' },
  calm: { icon: 'chill', name: 'Cools Burnout' },
  item: { icon: 'style', name: 'New item' },
};

const DAY: DaySlot[] = ['Morning', 'Afternoon'];
const LATE: DaySlot[] = ['Evening', 'Night'];
const ANY: DaySlot[] = ['Morning', 'Afternoon', 'Evening', 'Night'];
const NOT_NIGHT: DaySlot[] = ['Morning', 'Afternoon', 'Evening'];

export const OUTINGS: OutingDef[] = [
  { id: 'jacket', at: 'thrift', who: 'felix', when: DAY, see: 'Holding the jacket you wanted', them: ['show_product', 'smug'], say: 'This is the last one in the shop. I love old flannel, but I saw you looking at it too.', choices: [
    { label: 'Let Felix have it', reply: 'Thank you. Most people would have argued with me. That was kind.', me: ['clap', 'happy'], then: ['jacket_flip', 'delighted'], bond: 'up' },
    { label: 'Buy it first', reply: 'You took it to the till while I was still talking? Wow. Okay.', me: ['fist_pump', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'plaid-flannel', pays: 20 },
  ] },
  { id: 'bench', at: 'park', who: 'june', when: NOT_NIGHT, see: 'Alone with a big picnic', them: ['hold', 'happy'], say: 'I made a picnic for some friends, but they all cancelled. Would you like to join me?', choices: [
    { label: 'Share the picnic', reply: 'Thank you for staying. I was about to pack up and go home.', me: ['fist_pump', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Rest on the blanket', reply: 'You fell asleep! I didn\'t want to wake you. You looked like you needed it.', me: ['stretch', 'calm'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'crane', at: 'shopping-mall', who: 'dae', when: ['Afternoon', 'Evening'], see: 'Losing at a claw machine', them: ['think', 'angry'], say: 'I\'ve spent forty dollars trying to win this bear for my stream room. It has to be the next go.', choices: [
    { label: 'Pay for the next go', reply: 'We got it! I\'d have given up without you. Thanks.', me: ['arms_up', 'delighted'], then: ['jump', 'delighted'], bond: 'up', pays: 5 },
    { label: 'Film Dae losing', reply: 'You posted that? You got new followers and I look like an idiot.', me: ['phone', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'spotter', at: 'gym', who: 'marcus', when: DAY, see: 'Looking for some support', them: ['curlA', 'happy'], say: 'I\'m trying to beat my best lift today. Can you stay and cheer me on?', choices: [
    { label: 'Cheer Marcus on', reply: 'I did it! That\'s my best lift ever. The shouting really helped.', me: ['clap', 'delighted'], then: ['flex', 'delighted'], bond: 'up', react: 'cheer' },
    { label: 'Walk on the treadmill', reply: 'No problem, I managed. You look less stressed than when you came in.', me: ['runA', 'calm'], then: ['shrug', 'calm'], gives: 'calm' },
  ] },
  { id: 'critic', at: 'restaurant', who: 'harsh-critic', when: LATE, see: 'Unhappy with the soup', them: ['arms_crossed', 'bored'], say: 'I\'m reviewing this place. The soup is boring, so I\'m giving it one star.', choices: [
    { label: 'Defend the soup', reply: 'You think it deserves three stars? Sit down and convince me.', me: ['point', 'smug'], then: ['point', 'smug'], bond: 'up', react: 'argue' },
    { label: 'Post what Hugo said', reply: 'You posted my review before I did? And people followed you for it?', me: ['phone', 'smug'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'mural', at: 'street', who: 'rio', when: ANY, see: 'Painting on a wall', them: ['show_product', 'delighted'], say: 'I\'m painting the mayor on this wall. Be honest, does it look like him?', choices: [
    { label: 'Laugh and say no', reply: 'Ha! It looks like a potato, doesn\'t it? I\'m leaving it like that.', me: ['clap', 'delighted'], then: ['jump', 'delighted'], bond: 'up', react: 'laugh' },
    { label: 'Pose in front of it', reply: 'That\'s a great photo of you. People are already following you for it.', me: ['model_stand', 'smug'], then: ['point', 'happy'], gives: 'followers' },
  ] },
  { id: 'queue', at: 'bakery', who: 'arjun', when: ['Morning'], see: 'Eyeing the last croissant', them: ['think', 'shocked'], say: 'There\'s only one croissant left and we both want it. I came across town for this.', choices: [
    { label: 'Buy it and share', reply: 'You paid and gave me half? That\'s really kind. Thank you.', me: ['peace', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', pays: 4 },
    { label: 'Take it yourself', reply: 'So you\'re just going to eat it in front of me. I hope it\'s good.', me: ['hold', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'calm' },
  ] },
  { id: 'sketch', at: 'cafe', who: 'noor', when: NOT_NIGHT, see: 'Sketching people in the café', them: ['read', 'calm'], say: 'I draw the places I eat in. Can I draw you? You\'d have to sit still for a few minutes.', choices: [
    { label: 'Sit for the drawing', reply: 'There, it\'s finished. I think it looks like you. Thanks for being so patient.', me: ['stand', 'calm'], then: ['show_product', 'delighted'], bond: 'up' },
    { label: 'Ask to post a sketch', reply: 'Of course, just tag me. Your followers seem to like it.', me: ['phone', 'happy'], then: ['shrug', 'smile'], gives: 'followers' },
  ] },
  { id: 'book', at: 'library', who: 'raven', when: ['Afternoon', 'Evening'], see: 'Reading behind a shelf', them: ['read', 'smile'], say: 'This ghost story is so scary I came here to read it around other people. Can I read you a bit?', choices: [
    { label: 'Listen to the story', reply: 'You jumped too! I\'m glad it wasn\'t only me.', me: ['think', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'listen' },
    { label: 'Nap at a desk', reply: 'You slept for an hour. I told the librarian you were studying.', me: ['stretch', 'asleep'], then: ['wave', 'smile'], gives: 'calm' },
  ] },
  { id: 'gallery', at: 'museum', who: 'hana', when: ['Morning', 'Afternoon', 'Evening'], see: 'Staring at a white painting', them: ['think', 'calm'], say: 'Everyone walks straight past this one. I think it\'s the best painting in the room.', choices: [
    { label: 'Look at it together', reply: 'You found the tiny line in the corner! Nobody else looks for that long.', me: ['point', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Pose next to it', reply: 'It\'s a good photo. Your followers like it more than the painting.', me: ['model_stand', 'calm'], then: ['shrug', 'happy'], gives: 'followers' },
  ] },
  { id: 'suit', at: 'hotel-lobby', who: 'kofi', when: LATE, see: 'Missing a button', them: ['collar', 'upset'], say: 'A button just came off my suit, and my gala starts in forty minutes. Do you have a spare?', choices: [
    { label: 'Give one of yours', reply: 'It\'s a close match. You\'ve saved my evening. Thank you.', me: ['show_product', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: 'Sell one of yours', reply: 'Twenty-five dollars for a button? I\'ll pay, but that\'s not very nice.', me: ['finger_guns', 'smug'], then: ['shrug', 'bored'], bond: 'down', gives: 'cash' },
  ] },
  { id: 'film', at: 'cinema', who: 'ivy', when: LATE, see: 'Watching a film alone', them: ['wave', 'smug'], say: 'This is my favourite bad horror film. Nobody ever wants to watch it with me.', choices: [
    { label: 'Buy a ticket and stay', reply: 'You screamed at the silliest part! It\'s so much better with company.', me: ['clap', 'shocked'], then: ['fist_pump', 'delighted'], bond: 'up', pays: 9 },
    { label: 'Post jokes about it', reply: 'You were making fun of it the whole time. Your followers laughed. I didn\'t.', me: ['point', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'slice', at: 'pizza-place', who: 'joke-thief', when: ['Afternoon', 'Evening', 'Night'], see: 'Trying to think of a joke', them: ['clap', 'delighted'], say: 'I\'m filming a comedy video tonight and I need one more joke. Have you got one I can use?', choices: [
    { label: 'Give Jax a joke', reply: 'That\'s terrible. I love it. I\'m using it tonight.', me: ['shrug', 'happy'], then: ['jump', 'delighted'], bond: 'up' },
    { label: 'Sell Jax a joke', reply: 'Twenty-five dollars for that? Fine. I really do need it.', me: ['finger_guns', 'smug'], then: ['hand_on_neck', 'upset'], gives: 'cash' },
  ] },
  { id: 'keyboard', at: 'electronics-store', who: 'nova', when: DAY, see: 'Live, testing keyboards', them: ['chin_up', 'smug'], say: 'I\'m live right now, choosing a new keyboard. This one\'s expensive, but I\'m worth it, right?', choices: [
    { label: 'Joke it won\'t help', reply: 'Ha! Okay, a keyboard won\'t fix how much I lose. You\'re funny.', me: ['finger_guns', 'wink'], then: ['finger_guns', 'delighted'], bond: 'up', react: 'tease' },
    { label: 'Wave at the stream', reply: 'My viewers wanted to know who you are. Some of them followed you.', me: ['wave', 'delighted'], then: ['shrug', 'bored'], gives: 'followers' },
  ] },
  { id: 'surf', at: 'beach', who: 'lena', when: NOT_NIGHT, see: 'Doing lunges on the sand', them: ['runA', 'delighted'], say: 'I\'ve got ten minutes of lunges left and it\'s so much better with company. Join in!', choices: [
    { label: 'Do the lunges', reply: 'You did it! You fell over twice and kept going. I\'m so proud of you!', me: ['runA', 'happy'], then: ['fist_pump', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Lie on the sand', reply: 'Fair enough! You look so relaxed down there.', me: ['stretch', 'calm'], then: ['shrug', 'happy'], gives: 'calm' },
  ] },
  { id: 'postcard', at: 'waterfront', who: 'otto', when: ANY, see: 'Writing a postcard', them: ['read', 'calm'], say: 'I send a postcard from every town I visit. This one\'s for my sister, but I can\'t think of an ending.', choices: [
    { label: 'Help with the ending', reply: '"I miss you, come and visit." That\'s perfect. Thank you.', me: ['think', 'smile'], then: ['heart_hands', 'smile'], bond: 'up', react: 'listen' },
    { label: 'Sit by the water', reply: 'That was nice. I like that we didn\'t have to talk.', me: ['hands_in_pockets', 'calm'], then: ['hands_in_pockets', 'smile'], gives: 'calm' },
  ] },
  { id: 'dumplings', at: 'night-market', who: 'cruz', when: LATE, see: 'Carrying sixty dumplings', them: ['tray', 'delighted'], say: 'My abuela ordered for me over the phone and now I have sixty dumplings. She\'s still on the line. Say hello!', choices: [
    { label: 'Say hello to her', reply: 'She likes you! She says you have to eat, so please take some.', me: ['wave', 'delighted'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Sell some of them', reply: 'You sold twenty of them already? She heard everything. I think she\'s impressed.', me: ['show_product', 'smug'], then: ['shrug', 'shocked'], gives: 'cash' },
  ] },
  { id: 'glitter', at: 'boutique', who: 'kiki', when: ['Afternoon', 'Evening'], see: 'Covered in glitter', them: ['arms_up', 'delighted'], say: 'A bag of glitter just burst all over me, and I\'m filming in ten minutes. How do I look?', choices: [
    { label: 'Say it looks great', reply: 'Really? Okay, I\'m leaving it on! You\'re so nice.', me: ['clap', 'delighted'], then: ['blow_kiss', 'delighted'], bond: 'up', react: 'cheer' },
    { label: 'Keep the lent shades', reply: 'I only lent you those for one photo! You\'re really keeping them?', me: ['shades_down', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'tinted-shades' },
  ] },
  { id: 'sneakers', at: 'stores', who: 'theo', when: DAY, see: 'Queueing since 4 a.m.', them: ['hands_in_pockets', 'asleep'], say: 'I\'ve been queueing for these sneakers since four. I really need a coffee, but I\'ll lose my place.', choices: [
    { label: 'Hold Theo\'s place', reply: 'You saved my spot and I got the last pair in my size. Thank you!', me: ['power_stance', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: 'Sell your own place', reply: 'You queued for two minutes and sold your spot for twenty-five dollars? That\'s smart.', me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'flowers', at: 'florist', who: 'priya', when: ['Morning', 'Afternoon'], see: 'Worried about a plant', them: ['point', 'pout'], say: 'This is my third one of these, and they keep dying. What am I doing wrong?', choices: [
    { label: 'Say to water it less', reply: 'So I\'ve been giving it too much! That makes sense. Thank you.', me: ['point', 'angry'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Smell the flowers', reply: 'You look calmer already. This shop does that to me too.', me: ['stretch', 'happy'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'snack', at: 'convenience-store', who: 'brian', when: ANY, see: 'Choosing between two crisps', them: ['show_product', 'delighted'], say: 'Prawn or cheese? I can\'t decide. Try them both with me and tell me which is better.', choices: [
    { label: 'Try both with Brian', reply: 'Cheese! That\'s what I thought too! Okay, I\'m buying the big bag.', me: ['fist_pump', 'happy'], then: ['jump', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Post a crisp ranking', reply: 'People are arguing about prawn crisps in your comments. And you got new followers!', me: ['phone', 'happy'], then: ['clap', 'delighted'], gives: 'followers' },
  ] },
  { id: 'stage', at: 'cafe-terrace', who: 'sam', when: ['Morning', 'Evening'], see: 'Practising stand-up alone', them: ['point', 'smile'], say: 'I\'m practising my stand-up. Can I try a joke on you? Be nice, I\'m nervous.', choices: [
    { label: 'Buy coffee and laugh', reply: 'You laughed at the right bit! I feel so much better. Thanks for the coffee, too.', me: ['clap', 'delighted'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'laugh', pays: 4 },
    { label: 'Post a bad review', reply: 'You told everyone I\'m not funny? I said I was nervous.', me: ['arms_crossed', 'smug'], then: ['shrug', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'map', at: 'garden', who: 'wren', when: DAY, see: 'Lost with a map', them: ['read', 'shocked'], say: 'I\'ve hiked across mountains, but I can\'t find the way out of this garden. Can you help?', choices: [
    { label: 'Look for it together', reply: 'We went in circles for ages, but I enjoyed it. Thanks for staying with me.', me: ['shrug', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Charge for directions', reply: 'It was right behind me. Okay, twenty-five dollars. You did find it.', me: ['point', 'smug'], then: ['hand_on_neck', 'smile'], gives: 'cash' },
  ] },
  { id: 'sprint', at: 'public-park', who: 'tori', when: NOT_NIGHT, see: 'Racing a dog', them: ['runA', 'delighted'], say: 'This dog keeps beating me! Join my team and we\'ll race him together!', choices: [
    { label: 'Race the dog together', reply: 'We nearly had him! That\'s the most fun I\'ve had all week!', me: ['runA', 'delighted'], then: ['arms_up', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Bet on the dog', reply: 'You bet against me and won? Okay, that\'s fair. He is really fast.', me: ['fist_pump', 'smug'], then: ['hips', 'pout'], gives: 'cash' },
  ] },
  { id: 'afk', at: 'city-park', who: 'ash', when: ['Evening', 'Night'], see: 'Streaming to 12 people', them: ['phone', 'upset'], say: 'I\'m streaming, but only twelve people are watching. Maybe I should just go home.', choices: [
    { label: 'Say hi in the chat', reply: 'Everyone got excited when you said hi. Thank you. I\'ll keep going.', me: ['phone', 'happy'], then: ['arms_up', 'delighted'], bond: 'up', react: 'cheer' },
    { label: 'Sit under the tree', reply: 'You put your phone away and just sat there. I should do that more.', me: ['stretch', 'calm'], then: ['think', 'smile'], gives: 'calm' },
  ] },
  { id: 'pearls', at: 'rooftop', who: 'imani', when: LATE, see: 'Wearing a ball gown', them: ['model_stand', 'calm'], say: 'My gala was yesterday, but I wanted to wear this dress again. Is it too much for a rooftop?', choices: [
    { label: 'Say it suits the view', reply: 'Thank you, I thought so too. Come and stand here, you can see everything.', me: ['point', 'smug'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Post a photo of Imani', reply: 'You posted it without asking me, and my shoes are cut off. People like it, at least.', me: ['phone', 'delighted'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'gadget', at: 'office', who: 'sol', when: ['Afternoon', 'Evening', 'Night'], see: 'Alone in a meeting room', them: ['point', 'happy'], say: 'I booked a meeting room to plan my next trip. Want to help me choose where to go?', choices: [
    { label: 'Help plan the trip', reply: 'That\'s a good route. I\'d never have thought of it. Thanks.', me: ['salute', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Charge for your advice', reply: 'Twenty-five dollars for travel tips? You\'re good at this. Fine.', me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'rage', at: 'mystery-van', who: 'rage-streamer', when: ['Evening', 'Night'], see: 'Shouting at a mystery box', them: ['point', 'angry'], say: 'I\'ve opened eleven boxes and every single one was a spoon! ELEVEN SPOONS!', choices: [
    { label: 'Say the spoons are nice', reply: 'They do look good together. Okay. I\'m calm now. Thanks.', me: ['clap', 'happy'], then: ['think', 'calm'], bond: 'up', react: 'cheer' },
    { label: 'Film it and post it', reply: 'You posted me shouting at a box?! And you got followers for it?!', me: ['phone', 'smug'], then: ['jump', 'angry'], bond: 'down', gives: 'followers' },
  ] },
];
