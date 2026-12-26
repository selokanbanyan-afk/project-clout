// ─────────────────────────────────────────────────────────────
// CONTENT MOVES (v0.9, ADR-096): what a video, stream or collab is set
// up with instead of a pose. A photo has a pose; a video has something
// that happens in it, so each kind of content asks its own question.
//
//   tool    the button's name in the composer, and its picture
//   ask     the question the choices answer
//   moves   the choices:
//     name, does   what it is, and what viewers see
//     trend        the pose name it counts as for today's trend (data/trends.ts):
//                  every tool has at least one for each of the four, so any trend can be matched
//     pose, face   how the small picture and the post's still show it
//     clip         play another clip than the content's own (data/videoClips.ts)
//     end          how the clip ends: these moments replace its last one
//     captions     [wholesome, neutral, spicy], in place of the clip's
//
// Content that isn't listed here (Photo, Gifted post, Brand deal) keeps
// the poses. SAFE TO EDIT: names, words, clips. Keep the ids: posts save them.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../components/Icon';
import type { Beat, ClipId } from './videoClips';

export type TrendPose = 'Stand' | 'Hips' | 'Phone' | 'Wave';
export type ContentMove = {
  id: string; name: string; does: string; trend: TrendPose; pose: string; face: string;
  clip?: ClipId; end?: Beat[]; captions?: [string, string, string];
};
export type MoveTool = { tool: string; icon: IconName; ask: string; moves: ContentMove[] };

export const CONTENT_MOVES: Record<string, MoveTool> = {
  'short-video': { tool: 'Format', icon: 'clip', ask: 'What kind of video is it?', moves: [
    { id: 'vlog', name: 'Day vlog', does: 'You talk to the camera about your day', trend: 'Phone', pose: 'vlog', face: 'happy', clip: 'vlog' },
    { id: 'dance', name: 'Dance', does: 'You dance to a song', trend: 'Wave', pose: 'bopA', face: 'happy', clip: 'dance' },
    { id: 'outfit', name: 'Outfit check', does: 'You show what you are wearing', trend: 'Hips', pose: 'model_stand', face: 'smug', clip: 'outfit' },
    { id: 'walk', name: 'Walk around', does: 'You show viewers the place', trend: 'Stand', pose: 'lean', face: 'smile', clip: 'strut' },
    { id: 'story', name: 'Storytime', does: 'You tell viewers something that happened to you', trend: 'Phone', pose: 'point', face: 'shocked', clip: 'vlog',
      end: [{ s: 0.9, pose: 'think', face: 'shocked' }, { s: 1, pose: 'shrug', face: 'silly' }],
      captions: ['the nicest thing happened to me {at} 🥹', 'storytime: what happened to me {at}', 'you will not believe what they said to me {at}'] },
  ] },
  livestream: { tool: 'Stream', icon: 'live', ask: 'What do you do on stream?', moves: [
    { id: 'chat', name: 'Just chatting', does: 'You talk with whoever turns up', trend: 'Stand', pose: 'vlog', face: 'happy', captions: ['live, come say hi 🫶', 'live: just chatting', 'live and saying what I really think'] },
    { id: 'questions', name: 'Q&A', does: 'You answer questions from the chat', trend: 'Phone', pose: 'phone', face: 'smile', end: [{ s: 1.2, pose: 'think', face: 'calm' }, { s: 1, pose: 'point', face: 'happy' }], captions: ['live: ask me anything, I will answer all of them 💬', 'live Q&A, send your questions', 'live Q&A, no question is off limits'] },
    { id: 'perform', name: 'Dance along', does: 'The chat picks songs and you dance', trend: 'Wave', pose: 'bopA', face: 'happy', end: [{ s: 1.6, pose: 'bopA', face: 'happy' }, { s: 1, pose: 'clap', face: 'hyped' }], captions: ['live: pick a song and I will dance to it 💃', 'live dance requests', 'live: you pick it, I dance it better than you'] },
    { id: 'getready', name: 'Get ready with me', does: 'You get dressed and talk viewers through it', trend: 'Hips', pose: 'hair_flip', face: 'smile', end: [{ s: 1.1, pose: 'hair_flip', face: 'smile' }, { s: 1, pose: 'hips', face: 'smug' }], captions: ['live: get ready with me ☕', 'live: getting ready', 'live: watch me get ready and take notes'] },
  ] },
  collab: { tool: 'Together', icon: 'duo', ask: 'What do the two of you do?', moves: [
    { id: 'dance', name: 'Dance together', does: 'You both learn the same dance', trend: 'Wave', pose: 'bopA', face: 'happy' },
    { id: 'interview', name: 'Interview', does: 'You ask each other questions', trend: 'Stand', pose: 'point', face: 'smile', end: [{ s: 1.1, pose: 'point', partner: 'think', face: 'smile' }, { s: 1.1, pose: 'think', partner: 'clap', face: 'happy' }] },
    { id: 'styleswap', name: 'Style each other', does: 'You pick an outfit for each other', trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.1, pose: 'hips', partner: 'hips', face: 'smug' }, { s: 1, pose: 'over_shoulder', partner: 'clap', face: 'wink' }] },
    { id: 'challenge', name: 'Challenge', does: 'You film each other trying a challenge', trend: 'Phone', pose: 'phone', face: 'shocked', end: [{ s: 1, pose: 'phone', partner: 'jump', face: 'shocked', hop: 3 }, { s: 1, pose: 'fist_pump', partner: 'clap', face: 'hyped' }] },
  ] },
  'outfit-transition': { tool: 'Switch', icon: 'swap', ask: 'What hides the outfit change?', moves: [
    { id: 'clap', name: 'Clap', does: 'You clap and the outfit changes', trend: 'Stand', pose: 'clap', face: 'happy' },
    { id: 'jump', name: 'Jump', does: 'You jump and land in the new outfit', trend: 'Wave', pose: 'jump', face: 'happy', end: [{ s: 0.9, pose: 'jump', face: 'happy', hop: 6 }] },
    { id: 'turn', name: 'Turn around', does: 'You turn and face the camera in the new outfit', trend: 'Hips', pose: 'over_shoulder', face: 'smug', end: [{ s: 1.1, pose: 'hips', face: 'smug' }] },
    { id: 'lens', name: 'Cover the lens', does: 'Your hand covers the camera for a second', trend: 'Phone', pose: 'selfie', face: 'wink', end: [{ s: 1.1, pose: 'peace', face: 'wink', flash: true }] },
  ] },
  'game-clip': { tool: 'Moment', icon: 'game', ask: 'Which moment do you post?', moves: [
    { id: 'win', name: 'Last-second win', does: 'You win when it looked lost', trend: 'Wave', pose: 'fist_pump', face: 'delighted' },
    { id: 'fail', name: 'Silly mistake', does: 'You lose in a funny way', trend: 'Stand', pose: 'shrug', face: 'tongue_out', end: [{ s: 1.2, pose: 'shrug', face: 'silly' }], captions: ['I lost and I still had so much fun {at} 🎮', 'how did I even lose this one', 'the game cheated. I have proof'] },
    { id: 'react', name: 'Your reaction', does: 'The camera is on your face, not the game', trend: 'Phone', pose: 'phone', face: 'shocked', end: [{ s: 1.2, pose: 'phone', face: 'shocked' }], captions: ['my face when we finally won 😂', 'my reaction to that round', 'my face when I saw who was on my team'] },
    { id: 'show', name: 'Show-off play', does: 'You make a hard move look easy', trend: 'Hips', pose: 'finger_guns', face: 'smug', end: [{ s: 1.3, pose: 'flex', face: 'smug' }] },
  ] },
  'prank-video': { tool: 'Ending', icon: 'laugh', ask: 'How does the prank end?', moves: [
    { id: 'laugh', name: 'You both laugh', does: 'You tell them it was a prank and laugh together', trend: 'Wave', pose: 'clap', face: 'happy' },
    { id: 'straight', name: 'Straight face', does: 'You act as if nothing happened', trend: 'Stand', pose: 'arms_crossed', face: 'bored', end: [{ s: 1.4, pose: 'crossed', face: 'bored' }] },
    { id: 'replay', name: 'Show them the video', does: 'They watch their own reaction on your phone', trend: 'Phone', pose: 'phone', face: 'happy', end: [{ s: 1.3, pose: 'phone', face: 'happy' }] },
    { id: 'bow', name: 'Take a bow', does: 'You celebrate that it worked', trend: 'Hips', pose: 'finger_guns', face: 'smug', end: [{ s: 1.2, pose: 'finger_guns', face: 'smug' }] },
  ] },
  'taste-test': { tool: 'Verdict', icon: 'food', ask: 'What do you tell viewers about it?', moves: [
    { id: 'love', name: 'Love it', does: 'You tell everyone to try it', trend: 'Wave', pose: 'heart_hands', face: 'delighted' },
    { id: 'rate', name: 'Rate it out of 10', does: 'You give it a score and explain why', trend: 'Stand', pose: 'think', face: 'calm', end: [{ s: 1.2, pose: 'point', face: 'calm' }], captions: ['my honest score for the food {at} ⭐', 'rating the food {at} out of 10', 'my score for the food {at} will upset people'] },
    { id: 'film', name: 'Show every bite', does: 'Close-ups of the food, almost no talking', trend: 'Phone', pose: 'phone', face: 'smile', end: [{ s: 1.2, pose: 'phone', face: 'smile' }] },
    { id: 'picky', name: 'Not impressed', does: 'You say it is not worth the price', trend: 'Hips', pose: 'hips', face: 'bored', end: [{ s: 1.2, pose: 'hips', face: 'bored' }], captions: ['maybe it is just not for me 😅', 'I expected more from this one', 'do not waste your money on this'] },
  ] },
  'workout-challenge': { tool: 'Effort', icon: 'muscle', ask: 'How do you film the workout?', moves: [
    { id: 'coach', name: 'Follow along', does: 'You show each move so viewers can join in', trend: 'Stand', pose: 'stretch', face: 'smile', end: [{ s: 1.3, pose: 'stretch', face: 'smile' }], captions: ['do this one with me, go at your own pace 💪', 'follow along workout {at}', 'try to keep up with me'] },
    { id: 'record', name: 'Beat your record', does: 'You try to do more than last time', trend: 'Wave', pose: 'fist_pump', face: 'delighted', end: [{ s: 1.3, pose: 'cheer', face: 'hyped' }] },
    { id: 'progress', name: 'Show your progress', does: 'You compare with how you started', trend: 'Hips', pose: 'flex', face: 'smug' },
    { id: 'honest', name: 'Honest update', does: 'You film how tired you are at the end', trend: 'Phone', pose: 'selfie', face: 'pout', end: [{ s: 1.4, pose: 'selfie', face: 'pout' }], captions: ['that was hard, but I finished 🥲', 'how I look after leg day', 'this workout nearly ended me'] },
  ] },
  unboxing: { tool: 'Reaction', icon: 'face', ask: 'How do you react to what is inside?', moves: [
    { id: 'slow', name: 'Slow reveal', does: 'You keep viewers waiting before you show it', trend: 'Stand', pose: 'unboxing', face: 'calm' },
    { id: 'scream', name: 'Lose it', does: 'You scream and jump', trend: 'Wave', pose: 'jump', face: 'shocked', end: [{ s: 1.2, pose: 'jump', face: 'hyped', hop: 6 }] },
    { id: 'close', name: 'Close-up', does: 'You hold it up to the camera', trend: 'Phone', pose: 'show_product', face: 'smile', end: [{ s: 1.2, pose: 'present', face: 'smile' }] },
    { id: 'cool', name: 'Stay cool', does: 'You act as if you expected it', trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.2, pose: 'hips', face: 'smug' }] },
  ] },
  // ── each niche's own from Rising and from Influencer (ADR-101) ──
  'thrift-flip': { tool: 'Reveal', icon: 'swap', ask: 'How do you show the finished piece?', moves: [
    { id: 'before', name: 'Before and after', does: 'You put the old one next to the new one', trend: 'Stand', pose: 'clap', face: 'happy' },
    { id: 'spin', name: 'Twirl', does: 'You twirl so viewers see every side', trend: 'Wave', pose: 'bopA', face: 'happy', end: [{ s: 1.2, pose: 'jump', face: 'happy' }] },
    { id: 'stitch', name: 'Show the stitches', does: 'Close-ups of the seams', trend: 'Phone', pose: 'show_product', face: 'smile', end: [{ s: 1.2, pose: 'present', face: 'smile' }] },
    { id: 'price', name: 'Say the price', does: 'You tell viewers how little it cost', trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.2, pose: 'hips', face: 'smug' }], captions: ['four dollars and an evening 🧵', 'what this cost me', 'four dollars. what did yours cost?'] },
  ] },
  'couture-reveal': { tool: 'Entrance', icon: 'star', ask: 'How do you show the gown?', moves: [
    { id: 'still', name: 'Stand still', does: 'One long look at the whole gown', trend: 'Stand', pose: 'model_stand', face: 'calm' },
    { id: 'kiss', name: 'Blow a kiss', does: 'You thank everyone who watched you sew', trend: 'Wave', pose: 'heart_hands', face: 'delighted', end: [{ s: 1.2, pose: 'blow_kiss', face: 'kiss' }] },
    { id: 'beads', name: 'Show the beads', does: 'You go close enough to count them', trend: 'Phone', pose: 'show_product', face: 'smile', end: [{ s: 1.3, pose: 'present', face: 'smile' }] },
    { id: 'runway', name: 'Walk away', does: 'You leave and the train follows', trend: 'Hips', pose: 'over_shoulder', face: 'smug', end: [{ s: 1.3, pose: 'over_shoulder', face: 'smug' }] },
  ] },
  'pie-fight': { tool: 'Ending', icon: 'laugh', ask: 'Who gets the last pie?', moves: [
    { id: 'you', name: 'You do', does: 'You close your eyes and take it', trend: 'Stand', pose: 'shrug', face: 'shocked', end: [{ s: 1.3, pose: 'shrug', face: 'silly' }], captions: ['I deserved that one 🥧', 'the last pie was for me', 'they had been waiting years for this'] },
    { id: 'all', name: 'Everybody', does: 'You all throw at once', trend: 'Wave', pose: 'jump', face: 'happy', end: [{ s: 1.2, pose: 'jump', face: 'hyped' }] },
    { id: 'camera', name: 'The camera', does: 'The lens gets it', trend: 'Phone', pose: 'point', face: 'smug', end: [{ s: 1, pose: 'point', face: 'silly' }, { s: 0.8, pose: 'clap', face: 'happy' }] },
    { id: 'eat', name: 'Nobody, you eat it', does: 'You eat it and look very pleased', trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.3, pose: 'hips', face: 'smug' }] },
  ] },
  'comedy-special': { tool: 'Closer', icon: 'laugh', ask: 'How do you end the show?', moves: [
    { id: 'thanks', name: 'Thank everyone', does: 'You thank the room and mean it', trend: 'Stand', pose: 'heart_hands', face: 'smile' },
    { id: 'song', name: 'A silly song', does: 'You sing about the front row', trend: 'Wave', pose: 'bopA', face: 'happy', end: [{ s: 1.4, pose: 'bopA', face: 'happy' }] },
    { id: 'call', name: 'Call your mum', does: 'You ring her in front of everybody', trend: 'Phone', pose: 'phone', face: 'happy', end: [{ s: 1.3, pose: 'phone', face: 'happy' }], captions: ['I called my mum from the stage 🎤', 'my mum closed the show', 'my mum was funnier than your favourite comic'] },
    { id: 'drop', name: 'Drop the mic', does: 'You drop it and walk off', trend: 'Hips', pose: 'finger_guns', face: 'smug', end: [{ s: 1.2, pose: 'finger_guns', face: 'smug' }] },
  ] },
  'speedrun': { tool: 'Finish', icon: 'motion', ask: 'What do viewers see at the end?', moves: [
    { id: 'clock', name: 'Just the clock', does: 'The time and nothing else', trend: 'Stand', pose: 'arms_crossed', face: 'calm', end: [{ s: 1.3, pose: 'crossed', face: 'calm' }] },
    { id: 'cheer', name: 'Jump off the chair', does: 'You celebrate very loudly', trend: 'Wave', pose: 'fist_pump', face: 'hyped' },
    { id: 'face', name: 'Your face', does: 'The camera is on you as the clock stops', trend: 'Phone', pose: 'phone', face: 'shocked', end: [{ s: 1.3, pose: 'phone', face: 'shocked' }] },
    { id: 'casual', name: 'Act casual', does: 'You shrug as if it was easy', trend: 'Hips', pose: 'finger_guns', face: 'smug', end: [{ s: 1.2, pose: 'finger_guns', face: 'smug' }] },
  ] },
  'boss-fight': { tool: 'Ending', icon: 'trophy', ask: 'What do you do when the boss falls?', moves: [
    { id: 'quiet', name: 'Sit in silence', does: 'You need a moment', trend: 'Stand', pose: 'think', face: 'calm', end: [{ s: 1.4, pose: 'think', face: 'calm' }] },
    { id: 'scream', name: 'Scream', does: 'The neighbours hear it', trend: 'Wave', pose: 'jump', face: 'hyped', end: [{ s: 1.2, pose: 'jump', face: 'hyped' }] },
    { id: 'replay', name: 'Watch it again', does: 'You play the last hit back slowly', trend: 'Phone', pose: 'phone', face: 'happy', end: [{ s: 1.3, pose: 'phone', face: 'happy' }] },
    { id: 'flex', name: 'Show off', does: 'You say you never doubted it', trend: 'Hips', pose: 'flex', face: 'smug' },
  ] },
  'pack-with-me': { tool: 'Packing', icon: 'box', ask: 'How do you pack?', moves: [
    { id: 'neat', name: 'Very neatly', does: 'Every sock has its place', trend: 'Stand', pose: 'think', face: 'calm', end: [{ s: 1.2, pose: 'present', face: 'smile' }] },
    { id: 'sit', name: 'Sit on the case', does: 'It has to close, so it closes', trend: 'Wave', pose: 'jump', face: 'silly', end: [{ s: 1.2, pose: 'jump', face: 'silly' }], captions: ['it closes if you believe in it 🧳', 'sitting on the suitcase again', 'it closed. your suitcase could never'] },
    { id: 'list', name: 'Read out your list', does: 'You tell viewers what you bring and why', trend: 'Phone', pose: 'phone', face: 'smile', end: [{ s: 1.3, pose: 'phone', face: 'smile' }] },
    { id: 'light', name: 'Almost nothing', does: 'One small bag, and you are proud of it', trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.2, pose: 'hips', face: 'smug' }] },
  ] },
  'city-in-a-day': { tool: 'Ending', icon: 'camera', ask: 'How does the day end?', moves: [
    { id: 'view', name: 'A quiet view', does: 'You say nothing and look at the city', trend: 'Stand', pose: 'lean', face: 'calm', end: [{ s: 1.4, pose: 'lean', face: 'calm' }] },
    { id: 'wave', name: 'Wave goodbye', does: 'You wave to the whole city', trend: 'Wave', pose: 'wave', face: 'happy' },
    { id: 'map', name: 'Show your map', does: 'You hold up the route you walked', trend: 'Phone', pose: 'phone', face: 'smile', end: [{ s: 1.3, pose: 'phone', face: 'smile' }] },
    { id: 'steps', name: 'Show your steps', does: 'You are very proud of the number', trend: 'Hips', pose: 'flex', face: 'smug', end: [{ s: 1.2, pose: 'flex', face: 'smug' }], captions: ['so many steps, every one worth it 👟', 'all my steps in one day', 'I walked more today than you did all year'] },
  ] },
  'keepy-uppy': { tool: 'Finish', icon: 'star', ask: 'How do you finish?', moves: [
    { id: 'catch', name: 'Catch it', does: 'The ball stops in your hands', trend: 'Stand', pose: 'hold', face: 'smile', end: [{ s: 1.2, pose: 'hold', face: 'smile' }] },
    { id: 'high', name: 'One huge kick', does: 'It goes up and does not come back', trend: 'Wave', pose: 'jump', face: 'hyped', end: [{ s: 1.2, pose: 'jump', face: 'hyped' }] },
    { id: 'count', name: 'Show the count', does: 'You show viewers the number', trend: 'Phone', pose: 'phone', face: 'happy', end: [{ s: 1.2, pose: 'phone', face: 'happy' }] },
    { id: 'foot', name: 'Foot on the ball', does: 'You put a foot on it and look at the camera', trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.2, pose: 'hips', face: 'smug' }] },
  ] },
  'summit-climb': { tool: 'Summit', icon: 'outdoors', ask: 'What do you do at the top?', moves: [
    { id: 'breathe', name: 'Breathe', does: 'You sit down and look around', trend: 'Stand', pose: 'stretch', face: 'calm', end: [{ s: 1.3, pose: 'stretch', face: 'calm' }] },
    { id: 'shout', name: 'Shout', does: 'The mountain shouts back', trend: 'Wave', pose: 'cheer', face: 'hyped', end: [{ s: 1.3, pose: 'cheer', face: 'hyped' }] },
    { id: 'selfie', name: 'Summit selfie', does: 'You and a very long way down', trend: 'Phone', pose: 'selfie', face: 'happy', end: [{ s: 1.3, pose: 'selfie', face: 'happy' }] },
    { id: 'flag', name: 'Plant a flag', does: 'You plant it as if you were first', trend: 'Hips', pose: 'power', face: 'smug', end: [{ s: 1.3, pose: 'power', face: 'smug' }] },
  ] },
};

export const movesFor = (contentId: string): MoveTool | undefined => CONTENT_MOVES[contentId];
export const findMove = (contentId: string | undefined, id: string | undefined): ContentMove | undefined => (contentId ? CONTENT_MOVES[contentId]?.moves.find((m) => m.id === id) : undefined);

/** What a move sets in the post: the move, and the pose, trend pose and face that go with it. */
export const moveOptions = (m: ContentMove) => ({ move: m.id, pose: m.trend, rigPose: m.pose, expression: m.face });
