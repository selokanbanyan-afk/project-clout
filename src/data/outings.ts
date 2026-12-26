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
// PLACEHOLDER text; the team rewrites it when ready. SAFE TO EDIT.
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
  item: { icon: 'style', name: 'You keep it' },
};

const DAY: DaySlot[] = ['Morning', 'Afternoon'];
const LATE: DaySlot[] = ['Evening', 'Night'];
const ANY: DaySlot[] = ['Morning', 'Afternoon', 'Evening', 'Night'];
const NOT_NIGHT: DaySlot[] = ['Morning', 'Afternoon', 'Evening'];

export const OUTINGS: OutingDef[] = [
  { id: 'jacket', at: 'thrift', who: 'felix', when: DAY, see: 'Holding a jacket you want', them: ['show_product', 'smug'], say: 'Found it. Last one. It has someone else\'s bus ticket in it and everything.', choices: [
    { label: 'Let Felix have it', reply: 'You are the first person to not fight me in here. Respect.', me: ['clap', 'happy'], then: ['jacket_flip', 'delighted'], bond: 'up' },
    { label: 'Race to the till', reply: 'You ELBOWED a mannequin. Fine. Keep it. Keep the bus ticket too.', me: ['fist_pump', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'plaid-flannel', pays: 20 },
  ] },
  { id: 'bench', at: 'park', who: 'june', when: NOT_NIGHT, see: 'A very large picnic', them: ['hold', 'happy'], say: 'I packed for eight. Nobody came. Do you like egg sandwiches? Please say yes.', choices: [
    { label: 'Eat all eight', reply: 'You finished them. I might cry. Good crying.', me: ['fist_pump', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Nap on the blanket', reply: 'You snored at a duck. I left you the crusts.', me: ['stretch', 'calm'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'crane', at: 'shopping-mall', who: 'dae', when: ['Afternoon', 'Evening'], see: 'Losing to a claw machine', them: ['think', 'angry'], say: 'Forty dollars in. The bear is mine. It just does not know yet.', choices: [
    { label: 'Pay for one more go', reply: 'GOT IT. We share custody. You get weekends.', me: ['arms_up', 'delighted'], then: ['jump', 'delighted'], bond: 'up', pays: 5 },
    { label: 'Film the downfall', reply: 'You posted that? "Man versus bear." Wow. Okay.', me: ['phone', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'spotter', at: 'gym', who: 'marcus', when: DAY, see: 'Looking for a spotter', them: ['curlA', 'happy'], say: 'You. Yes. Stand here and shout nice things at me.', choices: [
    { label: 'Shout nice things', reply: 'You said my elbows were heroic. I am writing that down.', me: ['clap', 'delighted'], then: ['flex', 'delighted'], bond: 'up', react: 'cheer' },
    { label: 'Steal a treadmill', reply: 'You walked four kilometres and answered no messages. Healthy. Rude, but healthy.', me: ['runA', 'calm'], then: ['shrug', 'calm'], gives: 'calm' },
  ] },
  { id: 'critic', at: 'restaurant', who: 'harsh-critic', when: LATE, see: 'Glaring at a soup', them: ['arms_crossed', 'bored'], say: 'This soup has no opinion. I cannot review a soup with no opinion.', choices: [
    { label: 'Defend the soup', reply: 'You argued for nine minutes. About soup. Sit down. Stay.', me: ['point', 'smug'], then: ['point', 'smug'], bond: 'up', react: 'argue' },
    { label: 'Quote it online', reply: 'You put "a soup with no opinion" on a post. That was MY sentence.', me: ['phone', 'smug'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'mural', at: 'street', who: 'rio', when: ANY, see: 'Painting a wall. Legally?', them: ['show_product', 'delighted'], say: 'Quick, does this look like the mayor or a potato? It matters. Legally.', choices: [
    { label: 'Potato. Definitely', reply: 'HA. Correct. It was always a potato, officer.', me: ['clap', 'delighted'], then: ['jump', 'delighted'], bond: 'up', react: 'laugh' },
    { label: 'Pose in front of it', reply: 'You are on it now. There is paint on your elbow. That is art.', me: ['model_stand', 'smug'], then: ['point', 'happy'], gives: 'followers' },
  ] },
  { id: 'queue', at: 'bakery', who: 'arjun', when: ['Morning'], see: 'The last croissant', them: ['think', 'shocked'], say: 'One croissant. Two of us. I flew here for this. I live next door, but emotionally I flew.', choices: [
    { label: 'Halves', reply: 'You gave me the bigger half. That is a personality.', me: ['peace', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', pays: 4 },
    { label: 'Eat it slowly', reply: 'You made eye contact the whole time. I felt that in my passport.', me: ['hold', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'calm' },
  ] },
  { id: 'sketch', at: 'cafe', who: 'noor', when: NOT_NIGHT, see: 'Drawing the whole room', them: ['read', 'calm'], say: 'Hold still. No, the other still. You have moved your entire face.', choices: [
    { label: 'Hold still', reply: 'Done. You look like someone who waters plants. Take it as a compliment.', me: ['stand', 'calm'], then: ['show_product', 'delighted'], bond: 'up' },
    { label: 'Ask to post it', reply: 'Tag me. And crop out the man with the muffin. He asked.', me: ['phone', 'happy'], then: ['shrug', 'smile'], gives: 'followers' },
  ] },
  { id: 'book', at: 'library', who: 'raven', when: ['Afternoon', 'Evening'], see: 'Whispering at a shelf', them: ['read', 'smile'], say: 'Shh. This book was last borrowed in 1987. By ME. I was not born.', choices: [
    { label: 'Believe it', reply: 'Finally. Someone normal.', me: ['think', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'listen' },
    { label: 'Sleep on the desk', reply: 'You drooled on a map of Belgium. The ghost says hi.', me: ['stretch', 'asleep'], then: ['wave', 'smile'], gives: 'calm' },
  ] },
  { id: 'gallery', at: 'museum', who: 'hana', when: ['Morning', 'Afternoon', 'Evening'], see: 'Staring at a white square', them: ['think', 'calm'], say: 'Everyone says it is just a white square. It is two white squares. I am furious.', choices: [
    { label: 'Find the third square', reply: 'There IS a third. Nobody will believe us. Good.', me: ['point', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Pose as a statue', reply: 'A tour group took notes about you. You are in the leaflet now.', me: ['model_stand', 'calm'], then: ['shrug', 'happy'], gives: 'followers' },
  ] },
  { id: 'suit', at: 'hotel-lobby', who: 'kofi', when: LATE, see: 'One button short', them: ['collar', 'upset'], say: 'My button has left me. Forty minutes before a gala. Do you have a button. Any button.', choices: [
    { label: 'Give one of yours', reply: 'It does not match. It is perfect. I owe you a lapel.', me: ['show_product', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: 'Sell one of yours', reply: 'Twenty-five dollars. For a button. I respect it and I hate it.', me: ['finger_guns', 'smug'], then: ['shrug', 'bored'], bond: 'down', gives: 'cash' },
  ] },
  { id: 'film', at: 'cinema', who: 'ivy', when: LATE, see: 'Alone in row F', them: ['wave', 'smug'], say: 'It is a horror film about a bread bin. I have seen it six times. The bin did nothing wrong.', choices: [
    { label: 'Side with the bin', reply: 'You gasped at the lid scene. We are the same person.', me: ['clap', 'shocked'], then: ['fist_pump', 'delighted'], bond: 'up', pays: 9 },
    { label: 'Review it out loud', reply: 'Row C applauded. Row F did not. I am row F.', me: ['point', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'slice', at: 'pizza-place', who: 'joke-thief', when: ['Afternoon', 'Evening', 'Night'], see: 'Laughing at nothing', them: ['clap', 'delighted'], say: 'Oh good, you. Say something funny. No reason. I am not writing anything down.', choices: [
    { label: 'Tell a terrible joke', reply: 'That was awful. Can I have it? I am going to have it.', me: ['shrug', 'happy'], then: ['jump', 'delighted'], bond: 'up' },
    { label: 'Charge for it', reply: 'You invoiced me. For a pun. I have never felt so seen.', me: ['finger_guns', 'smug'], then: ['hand_on_neck', 'upset'], gives: 'cash' },
  ] },
  { id: 'keyboard', at: 'electronics-store', who: 'nova', when: DAY, see: 'Testing every keyboard', them: ['chin_up', 'smug'], say: 'This one sounds like rain. This one sounds like money. Guess which I am buying.', choices: [
    { label: 'Neither. You can\'t type', reply: 'Ha! Say that again on my stream. No, really. Say it.', me: ['finger_guns', 'wink'], then: ['finger_guns', 'delighted'], bond: 'up', react: 'tease' },
    { label: 'Wave at the camera', reply: 'Chat asked who the extra was. Some of them followed the extra.', me: ['wave', 'delighted'], then: ['shrug', 'bored'], gives: 'followers' },
  ] },
  { id: 'surf', at: 'beach', who: 'lena', when: NOT_NIGHT, see: 'Doing lunges at the sea', them: ['runA', 'delighted'], say: 'The sea does not skip leg day! Come on! It has been going for BILLIONS of years!', choices: [
    { label: 'Lunge with Lena', reply: 'You fell over twice and got up three times. Do not ask how. Proud of you.', me: ['runA', 'happy'], then: ['fist_pump', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Lie down', reply: 'You are a towel now. A calm, happy towel. I will allow it.', me: ['stretch', 'calm'], then: ['shrug', 'happy'], gives: 'calm' },
  ] },
  { id: 'postcard', at: 'waterfront', who: 'otto', when: ANY, see: 'Writing one postcard', them: ['read', 'calm'], say: 'I write one from every town. This one is to a pigeon I met in Bruges. How do you spell "missed"?', choices: [
    { label: 'Help with the ending', reply: '"Yours, in crumbs." That is beautiful. The pigeon will know.', me: ['think', 'smile'], then: ['heart_hands', 'smile'], bond: 'up', react: 'listen' },
    { label: 'Just look at the water', reply: 'We said nothing for an hour. Best conversation this week.', me: ['hands_in_pockets', 'calm'], then: ['hands_in_pockets', 'smile'], gives: 'calm' },
  ] },
  { id: 'dumplings', at: 'night-market', who: 'cruz', when: LATE, see: 'Too many dumplings', them: ['tray', 'delighted'], say: 'My abuela ordered for me by phone. There are sixty. She is still on the line. Say hello.', choices: [
    { label: 'Say hello', reply: 'She likes you. She said you sound thin. Eat.', me: ['wave', 'delighted'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Sell twenty of them', reply: 'Abuela heard everything. She wants a cut. She gets a cut.', me: ['show_product', 'smug'], then: ['shrug', 'shocked'], gives: 'cash' },
  ] },
  { id: 'glitter', at: 'boutique', who: 'kiki', when: ['Afternoon', 'Evening'], see: 'Something has exploded', them: ['arms_up', 'delighted'], say: 'It is only glitter! Mostly. Do not breathe in for a minute. How do I look?', choices: [
    { label: 'Like a disco ball', reply: 'That is the nicest thing anyone has ever said to my face.', me: ['clap', 'delighted'], then: ['blow_kiss', 'delighted'], bond: 'up', react: 'cheer' },
    { label: 'Borrow the shades', reply: 'Borrow. You said borrow. I saw you put them in your bag. Icon behaviour.', me: ['shades_down', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'tinted-shades' },
  ] },
  { id: 'sneakers', at: 'stores', who: 'theo', when: DAY, see: 'Queueing since 4 a.m.', them: ['hands_in_pockets', 'asleep'], say: 'Do not ask what is at the front. Nobody knows. That is how you know it is good.', choices: [
    { label: 'Hold the place', reply: 'You guarded my spot with your body. The shop sold sponges. I bought six.', me: ['power_stance', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: 'Sell your own place', reply: 'You were in the queue for two minutes and MADE money. Teach me.', me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'flowers', at: 'florist', who: 'priya', when: ['Morning', 'Afternoon'], see: 'Arguing with a fern', them: ['point', 'pout'], say: 'It wilts when I leave and perks up when I come back. It is manipulating me. Is it?', choices: [
    { label: 'Be stern with the fern', reply: 'It stood up straight for you. You scare plants. Useful friend.', me: ['point', 'angry'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Smell everything', reply: 'You sneezed on a wedding. Worth it, I think. You look lighter.', me: ['stretch', 'happy'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'snack', at: 'convenience-store', who: 'brian', when: ANY, see: 'Comparing two crisps', them: ['show_product', 'delighted'], say: 'This one tastes of prawn. This one tastes of Tuesday. I need a second mouth.', choices: [
    { label: 'Be the second mouth', reply: 'TUESDAY! You said it too! I knew it was not just me!', me: ['fist_pump', 'happy'], then: ['jump', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Post the ranking', reply: 'Four hundred people are fighting about prawns. You did that. We did that.', me: ['phone', 'happy'], then: ['clap', 'delighted'], gives: 'followers' },
  ] },
  { id: 'stage', at: 'cafe-terrace', who: 'sam', when: ['Morning', 'Evening'], see: 'Rehearsing to a chair', them: ['point', 'smile'], say: 'The chair has heard the whole set. It has not laughed. It is a tough chair.', choices: [
    { label: 'Laugh before the joke', reply: 'You laughed at the pause. That WAS the joke. You get me.', me: ['clap', 'delighted'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'laugh', pays: 4 },
    { label: 'Take the chair\'s side', reply: 'The chair got three claps. I got one. I will remember this chair.', me: ['arms_crossed', 'smug'], then: ['shrug', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'map', at: 'garden', who: 'wren', when: DAY, see: 'Lost, in a small garden', them: ['read', 'shocked'], say: 'I have crossed two mountain ranges. I cannot find the gate. It is a very small garden.', choices: [
    { label: 'Get lost too', reply: 'We found a third bench. I named it after you.', me: ['shrug', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Charge a guide fee', reply: 'The gate was behind me. You still charged. Fair.', me: ['point', 'smug'], then: ['hand_on_neck', 'smile'], gives: 'cash' },
  ] },
  { id: 'sprint', at: 'public-park', who: 'tori', when: NOT_NIGHT, see: 'Racing a dog. Losing', them: ['runA', 'delighted'], say: 'He cheats! He has FOUR of them! Legs! Be on my team!', choices: [
    { label: 'Join the relay', reply: 'You passed me a stick. The dog took the stick. We all won.', me: ['runA', 'delighted'], then: ['arms_up', 'delighted'], bond: 'up', react: 'join' },
    { label: 'Bet on the dog', reply: 'You WON money? On the DOG? He does look pleased.', me: ['fist_pump', 'smug'], then: ['hips', 'pout'], gives: 'cash' },
  ] },
  { id: 'afk', at: 'city-park', who: 'ash', when: ['Evening', 'Night'], see: 'Streaming to a tree', them: ['phone', 'upset'], say: 'Twelve viewers. One is the tree. I set it up an account. It never types.', choices: [
    { label: 'Be number thirteen', reply: 'You typed "hello tree". Chat went wild. All twelve of it.', me: ['phone', 'happy'], then: ['arms_up', 'delighted'], bond: 'up', react: 'cheer' },
    { label: 'Sit under the tree', reply: 'You logged off for real. I did not know you could just do that.', me: ['stretch', 'calm'], then: ['think', 'smile'], gives: 'calm' },
  ] },
  { id: 'pearls', at: 'rooftop', who: 'imani', when: LATE, see: 'Dressed for something else', them: ['model_stand', 'calm'], say: 'The gala was yesterday. I refuse to waste the dress. Tell me the skyline looks underdressed.', choices: [
    { label: 'The skyline is in shorts', reply: 'Ha. Correct. You may stand next to me.', me: ['point', 'smug'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Take the photo of the year', reply: 'You cut off my shoes. SIXTEEN centimetres of shoe. It did well, though.', me: ['phone', 'delighted'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'gadget', at: 'office', who: 'sol', when: ['Afternoon', 'Evening', 'Night'], see: 'A meeting with nobody', them: ['point', 'happy'], say: 'I booked a meeting room to feel productive. There is a whiteboard. Would you like to be an agenda?', choices: [
    { label: 'Be item one', reply: 'Item one: you. Item two: snacks. Best meeting of my career.', me: ['salute', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: 'Invoice for attending', reply: 'You sent it before the meeting ended. That is a CEO move.', me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'rage', at: 'mystery-van', who: 'rage-streamer', when: ['Evening', 'Night'], see: 'Shouting at a box', them: ['point', 'angry'], say: 'A COMMON SPOON. Eleven boxes! ELEVEN SPOONS! What does it WANT from me?', choices: [
    { label: 'Compliment the spoons', reply: 'They... are quite nice. As a set. Okay. I am calm. Tell nobody.', me: ['clap', 'happy'], then: ['think', 'calm'], bond: 'up', react: 'cheer' },
    { label: 'Clip the meltdown', reply: 'It has a REMIX already?! ... Is it good? Send it.', me: ['phone', 'smug'], then: ['jump', 'angry'], bond: 'down', gives: 'followers' },
  ] },
];
