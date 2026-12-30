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
import { tx } from '../text/language';
import type { Beat, ClipId } from './videoClips';

export type TrendPose = 'Stand' | 'Hips' | 'Phone' | 'Wave';
export type ContentMove = {
  id: string; name: string; does: string; trend: TrendPose; pose: string; face: string;
  clip?: ClipId; end?: Beat[]; captions?: [string, string, string];
};
export type MoveTool = { tool: string; icon: IconName; ask: string; moves: ContentMove[] };

export const CONTENT_MOVES: Record<string, MoveTool> = {
  'short-video': { tool: tx('Format', 'Format'), icon: 'clip', ask: tx('What kind of video is it?', 'Video seperti apa?'), moves: [
    { id: 'vlog', name: tx('Day vlog', 'Vlog harian'), does: tx('You talk to the camera about your day', 'Kamu bercerita tentang harimu ke kamera'), trend: 'Phone', pose: 'vlog', face: 'happy', clip: 'vlog' },
    { id: 'dance', name: tx('Dance', 'Joget'), does: tx('You dance to a song', 'Kamu berjoget mengikuti lagu'), trend: 'Wave', pose: 'bopA', face: 'happy', clip: 'dance' },
    { id: 'outfit', name: tx('Outfit check', 'Cek outfit'), does: tx('You show what you\'re wearing', 'Kamu menunjukkan baju yang kamu pakai'), trend: 'Hips', pose: 'model_stand', face: 'smug', clip: 'outfit' },
    { id: 'walk', name: tx('Walk around', 'Keliling'), does: tx('You show viewers the place', 'Kamu mengajak penonton melihat tempatnya'), trend: 'Stand', pose: 'lean', face: 'smile', clip: 'strut' },
    { id: 'story', name: tx('Storytime', 'Storytime'), does: tx('You tell viewers about something that happened to you', 'Kamu bercerita tentang sesuatu yang kamu alami'), trend: 'Phone', pose: 'point', face: 'shocked', clip: 'vlog',
      end: [{ s: 0.9, pose: 'think', face: 'shocked' }, { s: 1, pose: 'shrug', face: 'silly' }],
      captions: [tx('the nicest thing happened to me {at} 🥹', 'barusan ada yang baik banget sama aku {at} 🥹'), tx('storytime: what happened to me {at}', 'storytime: kejadian aku {at}'), tx('you won\'t believe what they said to me {at}', 'kamu nggak bakal percaya aku dibilang apa {at}')] },
  ] },
  livestream: { tool: tx('Stream', 'Stream'), icon: 'live', ask: tx('What do you do on stream?', 'Apa yang kamu lakukan saat live?'), moves: [
    { id: 'chat', name: tx('Just chatting', 'Ngobrol santai'), does: tx('You chat with your viewers', 'Kamu mengobrol dengan penonton'), trend: 'Stand', pose: 'vlog', face: 'happy', captions: [tx('live, come say hi 🫶', 'live nih, mampir yuk 🫶'), tx('live: just chatting', 'live: ngobrol santai'), tx('live and saying what I really think', 'live, dan aku bakal jujur banget')] },
    { id: 'questions', name: tx('Q&A', 'Tanya jawab'), does: tx('You answer questions from the chat', 'Kamu menjawab pertanyaan dari chat'), trend: 'Phone', pose: 'phone', face: 'smile', end: [{ s: 1.2, pose: 'think', face: 'calm' }, { s: 1, pose: 'point', face: 'happy' }], captions: [tx('live: ask me anything, I\'ll answer all of them 💬', 'live: tanya apa aja, aku jawab semua 💬'), tx('live Q&A, send your questions', 'live QnA, kirim pertanyaanmu'), tx('live Q&A, no question is off limits', 'live QnA, nggak ada pertanyaan terlarang')] },
    { id: 'perform', name: tx('Dance along', 'Joget request'), does: tx('The chat picks songs and you dance', 'Chat memilih lagu, kamu berjoget'), trend: 'Wave', pose: 'bopA', face: 'happy', end: [{ s: 1.6, pose: 'bopA', face: 'happy' }, { s: 1, pose: 'clap', face: 'hyped' }], captions: [tx('live: pick a song and I\'ll dance to it 💃', 'live: pilih lagunya, aku yang joget 💃'), tx('live dance requests', 'live joget request'), tx('live: you pick it, I dance it better than you', 'live: kamu yang pilih, aku joget lebih jago dari kamu')] },
    { id: 'getready', name: tx('Get ready with me', 'Siap-siap'), does: tx('You get ready while you chat with viewers', 'Kamu bersiap-siap sambil mengobrol dengan penonton'), trend: 'Hips', pose: 'hair_flip', face: 'smile', end: [{ s: 1.1, pose: 'hair_flip', face: 'smile' }, { s: 1, pose: 'hips', face: 'smug' }], captions: [tx('live: get ready with me ☕', 'live: temenin aku siap-siap ☕'), tx('live: getting ready', 'live: lagi siap-siap'), tx('live: watch and learn how I get ready', 'live: aku siap-siap, kamu belajar ya')] },
  ] },
  collab: { tool: tx('Together', 'Berdua'), icon: 'duo', ask: tx('What do the two of you do?', 'Apa yang kalian lakukan bersama?'), moves: [
    { id: 'dance', name: tx('Dance together', 'Joget berdua'), does: tx('You both learn the same dance', 'Kalian mempelajari joget yang sama'), trend: 'Wave', pose: 'bopA', face: 'happy' },
    { id: 'interview', name: tx('Interview', 'Wawancara'), does: tx('You ask each other questions', 'Kalian saling bertanya'), trend: 'Stand', pose: 'point', face: 'smile', end: [{ s: 1.1, pose: 'point', partner: 'think', face: 'smile' }, { s: 1.1, pose: 'think', partner: 'clap', face: 'happy' }] },
    { id: 'styleswap', name: tx('Style each other', 'Tukar gaya'), does: tx('You pick an outfit for each other', 'Kalian saling memilihkan outfit'), trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.1, pose: 'hips', partner: 'hips', face: 'smug' }, { s: 1, pose: 'over_shoulder', partner: 'clap', face: 'wink' }] },
    { id: 'challenge', name: tx('Challenge', 'Challenge'), does: tx('You film each other trying a challenge', 'Kalian saling merekam saat mencoba challenge'), trend: 'Phone', pose: 'phone', face: 'shocked', end: [{ s: 1, pose: 'phone', partner: 'jump', face: 'shocked', hop: 3 }, { s: 1, pose: 'fist_pump', partner: 'clap', face: 'hyped' }] },
  ] },
  'outfit-transition': { tool: tx('Switch', 'Transisi'), icon: 'swap', ask: tx('What hides the outfit change?', 'Pergantian bajunya ditutupi apa?'), moves: [
    { id: 'clap', name: tx('Clap', 'Tepuk'), does: tx('You clap and the outfit changes', 'Kamu bertepuk tangan, outfit-nya berganti'), trend: 'Stand', pose: 'clap', face: 'happy' },
    { id: 'jump', name: tx('Jump', 'Lompat'), does: tx('You jump and land in the new outfit', 'Kamu melompat, lalu mendarat dengan outfit baru'), trend: 'Wave', pose: 'jump', face: 'happy', end: [{ s: 0.9, pose: 'jump', face: 'happy', hop: 6 }] },
    { id: 'turn', name: tx('Turn around', 'Berputar'), does: tx('You turn and face the camera in the new outfit', 'Kamu berputar, lalu menghadap kamera dengan outfit baru'), trend: 'Hips', pose: 'over_shoulder', face: 'smug', end: [{ s: 1.1, pose: 'hips', face: 'smug' }] },
    { id: 'lens', name: tx('Cover the lens', 'Tutup lensa'), does: tx('Your hand covers the camera for a second', 'Tanganmu menutup kamera selama sedetik'), trend: 'Phone', pose: 'selfie', face: 'wink', end: [{ s: 1.1, pose: 'peace', face: 'wink', flash: true }] },
  ] },
  'game-clip': { tool: tx('Moment', 'Momen'), icon: 'game', ask: tx('Which moment do you post?', 'Momen mana yang diposting?'), moves: [
    { id: 'win', name: tx('Last-second win', 'Menang tipis'), does: tx('You win a game you almost lost', 'Kamu menang padahal hampir kalah'), trend: 'Wave', pose: 'fist_pump', face: 'delighted' },
    { id: 'fail', name: tx('Silly mistake', 'Kalah konyol'), does: tx('You lose in a funny way', 'Kamu kalah dengan cara yang lucu'), trend: 'Stand', pose: 'shrug', face: 'tongue_out', end: [{ s: 1.2, pose: 'shrug', face: 'silly' }], captions: [tx('I lost and I still had so much fun {at} 🎮', 'kalah tapi tetep seru banget {at} 🎮'), tx('how did I even lose this one', 'kok bisa kalah sih yang ini'), tx('the game cheated. I have proof', 'game-nya curang. aku ada buktinya')] },
    { id: 'react', name: tx('Your reaction', 'Reaksimu'), does: tx('The camera is on your face, not the game', 'Kamera menyorot wajahmu, bukan game-nya'), trend: 'Phone', pose: 'phone', face: 'shocked', end: [{ s: 1.2, pose: 'phone', face: 'shocked' }], captions: [tx('my face when we finally won 😂', 'mukaku pas akhirnya menang 😂'), tx('my reaction to that round', 'reaksiku di ronde itu'), tx('my face when I saw who was on my team', 'mukaku pas lihat siapa yang setim sama aku')] },
    { id: 'show', name: tx('Show-off play', 'Aksi pamer'), does: tx('You make a hard move look easy', 'Kamu membuat gerakan sulit terlihat mudah'), trend: 'Hips', pose: 'finger_guns', face: 'smug', end: [{ s: 1.3, pose: 'flex', face: 'smug' }] },
  ] },
  'prank-video': { tool: tx('Ending', 'Akhir'), icon: 'laugh', ask: tx('How does the prank end?', 'Bagaimana prank-nya berakhir?'), moves: [
    { id: 'laugh', name: tx('You both laugh', 'Tertawa bersama'), does: tx('You tell them it was a prank and laugh together', 'Kamu mengaku itu prank, lalu kalian tertawa'), trend: 'Wave', pose: 'clap', face: 'happy' },
    { id: 'straight', name: tx('Straight face', 'Wajah datar'), does: tx('You act as if nothing happened', 'Kamu pura-pura tidak ada apa-apa'), trend: 'Stand', pose: 'arms_crossed', face: 'bored', end: [{ s: 1.4, pose: 'crossed', face: 'bored' }] },
    { id: 'replay', name: tx('Show them the video', 'Tunjukkan videonya'), does: tx('They watch their own reaction on your phone', 'Dia menonton reaksinya sendiri di HP-mu'), trend: 'Phone', pose: 'phone', face: 'happy', end: [{ s: 1.3, pose: 'phone', face: 'happy' }] },
    { id: 'bow', name: tx('Celebrate', 'Selebrasi'), does: tx('You celebrate that it worked', 'Kamu merayakan prank yang berhasil'), trend: 'Hips', pose: 'finger_guns', face: 'smug', end: [{ s: 1.2, pose: 'finger_guns', face: 'smug' }] },
  ] },
  'taste-test': { tool: tx('Verdict', 'Penilaian'), icon: 'food', ask: tx('What do you tell viewers about it?', 'Apa katamu kepada penonton?'), moves: [
    { id: 'love', name: tx('Love it', 'Enak sekali'), does: tx('You tell everyone to try it', 'Kamu mengajak semua orang mencobanya'), trend: 'Wave', pose: 'heart_hands', face: 'delighted' },
    { id: 'rate', name: tx('Rate it out of 10', 'Beri nilai'), does: tx('You give it a score and explain why', 'Kamu memberi nilai 1 sampai 10 beserta alasannya'), trend: 'Stand', pose: 'think', face: 'calm', end: [{ s: 1.2, pose: 'point', face: 'calm' }], captions: [tx('my honest score for the food {at} ⭐', 'nilai jujurku buat makanan {at} ⭐'), tx('rating the food {at} out of 10', 'nilai makanan {at}, dari 1 sampai 10'), tx('my score for the food {at} will upset people', 'nilaiku buat makanan {at} bakal bikin ribut')] },
    { id: 'film', name: tx('Show every bite', 'Setiap gigitan'), does: tx('Close-ups of the food, almost no talking', 'Makanan di-close-up, hampir tanpa bicara'), trend: 'Phone', pose: 'phone', face: 'smile', end: [{ s: 1.2, pose: 'phone', face: 'smile' }] },
    { id: 'picky', name: tx('Not impressed', 'Biasa saja'), does: tx('You say it\'s not worth the price', 'Kamu bilang harganya tidak sepadan'), trend: 'Hips', pose: 'hips', face: 'bored', end: [{ s: 1.2, pose: 'hips', face: 'bored' }], captions: [tx('maybe it\'s just not for me 😅', 'mungkin bukan seleraku aja 😅'), tx('I expected more from this one', 'kirain bakal lebih enak dari ini'), tx('don\'t waste your money on this', 'jangan buang duitmu buat ini')] },
  ] },
  'workout-challenge': { tool: tx('Workout', 'Olahraga'), icon: 'muscle', ask: tx('How do you film the workout?', 'Bagaimana olahraganya direkam?'), moves: [
    { id: 'coach', name: tx('Follow along', 'Ikuti aku'), does: tx('You show each move so viewers can join in', 'Kamu mencontohkan setiap gerakan agar penonton bisa ikut'), trend: 'Stand', pose: 'stretch', face: 'smile', end: [{ s: 1.3, pose: 'stretch', face: 'smile' }], captions: [tx('do this one with me, go at your own pace 💪', 'yuk bareng aku, pelan-pelan aja 💪'), tx('follow along workout {at}', 'ikutin workout aku {at}'), tx('try to keep up with me', 'coba kalau bisa ngimbangin aku')] },
    { id: 'record', name: tx('Beat your record', 'Pecah rekor'), does: tx('You try to do more than last time', 'Kamu berusaha melampaui hasil terakhirmu'), trend: 'Wave', pose: 'fist_pump', face: 'delighted', end: [{ s: 1.3, pose: 'cheer', face: 'hyped' }] },
    { id: 'progress', name: tx('Show your progress', 'Progresmu'), does: tx('You compare with how you started', 'Kamu membandingkannya dengan saat baru mulai'), trend: 'Hips', pose: 'flex', face: 'smug' },
    { id: 'honest', name: tx('Honest update', 'Apa adanya'), does: tx('You film how tired you are at the end', 'Kamu merekam betapa lelahnya kamu di akhir'), trend: 'Phone', pose: 'selfie', face: 'pout', end: [{ s: 1.4, pose: 'selfie', face: 'pout' }], captions: [tx('that was hard, but I finished 🥲', 'berat banget, tapi kelar juga 🥲'), tx('how I look after leg day', 'mukaku habis leg day'), tx('this workout was way too hard', 'workout ini berat banget sumpah')] },
  ] },
  unboxing: { tool: tx('Reaction', 'Reaksi'), icon: 'face', ask: tx('How do you react to what\'s inside?', 'Reaksimu saat melihat isinya?'), moves: [
    { id: 'slow', name: tx('Slow reveal', 'Pelan-pelan'), does: tx('You keep viewers waiting before you show it', 'Kamu membuat penonton menunggu dulu'), trend: 'Stand', pose: 'unboxing', face: 'calm' },
    { id: 'scream', name: tx('Scream', 'Teriak'), does: tx('You scream and jump', 'Kamu berteriak dan melompat-lompat'), trend: 'Wave', pose: 'jump', face: 'shocked', end: [{ s: 1.2, pose: 'jump', face: 'hyped', hop: 6 }] },
    { id: 'close', name: tx('Close-up', 'Close-up'), does: tx('You hold it up to the camera', 'Kamu mendekatkan barangnya ke kamera'), trend: 'Phone', pose: 'show_product', face: 'smile', end: [{ s: 1.2, pose: 'present', face: 'smile' }] },
    { id: 'cool', name: tx('Stay calm', 'Kalem'), does: tx('You act as if you expected it', 'Kamu bersikap seolah sudah tahu isinya'), trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.2, pose: 'hips', face: 'smug' }] },
  ] },
  // ── each niche's own from Rising and from Influencer (ADR-101) ──
  'thrift-flip': { tool: tx('Reveal', 'Hasil'), icon: 'swap', ask: tx('How do you show the finished piece?', 'Bagaimana hasil jadinya ditunjukkan?'), moves: [
    { id: 'before', name: tx('Before and after', 'Before after'), does: tx('You put the old one next to the new one', 'Kamu menyandingkan yang lama dan yang baru'), trend: 'Stand', pose: 'clap', face: 'happy' },
    { id: 'spin', name: tx('Twirl', 'Berputar'), does: tx('You twirl so viewers see every side', 'Kamu berputar agar semua sisi terlihat'), trend: 'Wave', pose: 'bopA', face: 'happy', end: [{ s: 1.2, pose: 'jump', face: 'happy' }] },
    { id: 'stitch', name: tx('Show the stitches', 'Jahitannya'), does: tx('You show the seams up close', 'Kamu menunjukkan jahitannya dari dekat'), trend: 'Phone', pose: 'show_product', face: 'smile', end: [{ s: 1.2, pose: 'present', face: 'smile' }] },
    { id: 'price', name: tx('Say the price', 'Sebut harga'), does: tx('You tell viewers how little it cost', 'Kamu memberi tahu betapa murah modalnya'), trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.2, pose: 'hips', face: 'smug' }], captions: [tx('four dollars and a lot of patience 🧵', 'modal empat dolar dan banyak sabar 🧵'), tx('what this cost me', 'total modalku'), tx('four dollars. what did yours cost?', 'empat dolar. punyamu berapa?')] },
  ] },
  'couture-reveal': { tool: tx('Entrance', 'Pembukaan'), icon: 'star', ask: tx('How do you show the gown?', 'Bagaimana gaunnya ditunjukkan?'), moves: [
    { id: 'still', name: tx('Stand still', 'Diam'), does: tx('You stand still so viewers see the whole gown', 'Kamu diam agar seluruh gaunnya terlihat'), trend: 'Stand', pose: 'model_stand', face: 'calm' },
    { id: 'kiss', name: tx('Blow a kiss', 'Kiss bye'), does: tx('You thank everyone who watched you sew', 'Kamu berterima kasih kepada yang menemanimu menjahit'), trend: 'Wave', pose: 'heart_hands', face: 'delighted', end: [{ s: 1.2, pose: 'blow_kiss', face: 'kiss' }] },
    { id: 'beads', name: tx('Show the beads', 'Maniknya'), does: tx('You show the beads up close', 'Kamu menunjukkan maniknya dari dekat'), trend: 'Phone', pose: 'show_product', face: 'smile', end: [{ s: 1.3, pose: 'present', face: 'smile' }] },
    { id: 'runway', name: tx('Walk away', 'Jalan pergi'), does: tx('You walk away so viewers see the back of the gown', 'Kamu berjalan pergi agar bagian belakang gaunnya terlihat'), trend: 'Hips', pose: 'over_shoulder', face: 'smug', end: [{ s: 1.3, pose: 'over_shoulder', face: 'smug' }] },
  ] },
  'pie-fight': { tool: tx('Ending', 'Akhir'), icon: 'laugh', ask: tx('Who gets the last pie?', 'Pai terakhir untuk siapa?'), moves: [
    { id: 'you', name: tx('You do', 'Kamu'), does: tx('You get the last pie in the face', 'Pai terakhir kena wajahmu'), trend: 'Stand', pose: 'shrug', face: 'shocked', end: [{ s: 1.3, pose: 'shrug', face: 'silly' }], captions: [tx('I deserved that one 🥧', 'emang pantes sih aku 🥧'), tx('the last pie was for me', 'pai terakhir buat aku'), tx('everyone wanted to hit me with that pie', 'semua orang pengen banget lempar pai itu ke aku')] },
    { id: 'all', name: tx('Everybody', 'Semua orang'), does: tx('You all throw at once', 'Kalian semua melempar bersamaan'), trend: 'Wave', pose: 'jump', face: 'happy', end: [{ s: 1.2, pose: 'jump', face: 'hyped' }] },
    { id: 'camera', name: tx('The camera', 'Kameranya'), does: tx('You throw it at the camera', 'Kamu melemparnya ke kamera'), trend: 'Phone', pose: 'point', face: 'smug', end: [{ s: 1, pose: 'point', face: 'silly' }, { s: 0.8, pose: 'clap', face: 'happy' }] },
    { id: 'eat', name: tx('Nobody, you eat it', 'Kamu makan'), does: tx('You eat it and enjoy it', 'Kamu memakannya dengan senang'), trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.3, pose: 'hips', face: 'smug' }] },
  ] },
  'comedy-special': { tool: tx('Ending', 'Akhir'), icon: 'laugh', ask: tx('How do you end the show?', 'Bagaimana acaranya ditutup?'), moves: [
    { id: 'thanks', name: tx('Thank everyone', 'Terima kasih'), does: tx('You thank the audience', 'Kamu berterima kasih kepada penonton'), trend: 'Stand', pose: 'heart_hands', face: 'smile' },
    { id: 'song', name: tx('A silly song', 'Lagu konyol'), does: tx('You sing a silly song about the front row', 'Kamu bernyanyi lucu tentang penonton baris depan'), trend: 'Wave', pose: 'bopA', face: 'happy', end: [{ s: 1.4, pose: 'bopA', face: 'happy' }] },
    { id: 'call', name: tx('Call your mom', 'Telepon ibu'), does: tx('You call her in front of everybody', 'Kamu menelepon ibumu di depan semua orang'), trend: 'Phone', pose: 'phone', face: 'happy', end: [{ s: 1.3, pose: 'phone', face: 'happy' }], captions: [tx('I called my mom from the stage 🎤', 'aku telepon mama dari panggung 🎤'), tx('my mom closed the show', 'acaranya ditutup mamaku'), tx('my mom was funnier than your favorite comic', 'mamaku lebih lucu dari komika favoritmu')] },
    { id: 'drop', name: tx('Drop the mic', 'Mic drop'), does: tx('You drop the mic and walk off', 'Kamu menjatuhkan mic, lalu pergi'), trend: 'Hips', pose: 'finger_guns', face: 'smug', end: [{ s: 1.2, pose: 'finger_guns', face: 'smug' }] },
  ] },
  'speedrun': { tool: tx('Finish', 'Akhir'), icon: 'motion', ask: tx('What do viewers see at the end?', 'Apa yang dilihat penonton di akhir?'), moves: [
    { id: 'clock', name: tx('Just the clock', 'Timer saja'), does: tx('Viewers see only your final time', 'Penonton hanya melihat waktu akhirmu'), trend: 'Stand', pose: 'arms_crossed', face: 'calm', end: [{ s: 1.3, pose: 'crossed', face: 'calm' }] },
    { id: 'cheer', name: tx('Jump for joy', 'Lompat girang'), does: tx('You jump up and celebrate loudly', 'Kamu melompat dan bersorak keras'), trend: 'Wave', pose: 'fist_pump', face: 'hyped' },
    { id: 'face', name: tx('Your face', 'Wajahmu'), does: tx('The camera is on you as the clock stops', 'Kamera menyorotmu saat timer berhenti'), trend: 'Phone', pose: 'phone', face: 'shocked', end: [{ s: 1.3, pose: 'phone', face: 'shocked' }] },
    { id: 'casual', name: tx('Act casual', 'Sok santai'), does: tx('You act as if it was easy', 'Kamu bersikap seolah itu mudah'), trend: 'Hips', pose: 'finger_guns', face: 'smug', end: [{ s: 1.2, pose: 'finger_guns', face: 'smug' }] },
  ] },
  'boss-fight': { tool: tx('Ending', 'Akhir'), icon: 'trophy', ask: tx('What do you do when the boss falls?', 'Bosnya tumbang, lalu apa?'), moves: [
    { id: 'quiet', name: tx('Sit in silence', 'Diam dulu'), does: tx('You say nothing for a moment', 'Kamu diam sebentar'), trend: 'Stand', pose: 'think', face: 'calm', end: [{ s: 1.4, pose: 'think', face: 'calm' }] },
    { id: 'scream', name: tx('Scream', 'Teriak'), does: tx('You scream so loud that the neighbors hear', 'Kamu berteriak sampai tetangga mendengar'), trend: 'Wave', pose: 'jump', face: 'hyped', end: [{ s: 1.2, pose: 'jump', face: 'hyped' }] },
    { id: 'replay', name: tx('Watch it again', 'Tonton lagi'), does: tx('You replay the last hit in slow motion', 'Kamu memutar ulang pukulan terakhir dalam slow motion'), trend: 'Phone', pose: 'phone', face: 'happy', end: [{ s: 1.3, pose: 'phone', face: 'happy' }] },
    { id: 'flex', name: tx('Show off', 'Pamer'), does: tx('You say you knew you would win', 'Kamu bilang sudah yakin menang sejak awal'), trend: 'Hips', pose: 'flex', face: 'smug' },
  ] },
  'pack-with-me': { tool: tx('Packing', 'Packing'), icon: 'box', ask: tx('How do you pack?', 'Bagaimana caramu packing?'), moves: [
    { id: 'neat', name: tx('Very neatly', 'Sangat rapi'), does: tx('You fold everything neatly', 'Kamu melipat semuanya dengan rapi'), trend: 'Stand', pose: 'think', face: 'calm', end: [{ s: 1.2, pose: 'present', face: 'smile' }] },
    { id: 'sit', name: tx('Sit on the case', 'Duduki koper'), does: tx('You sit on the suitcase to close it', 'Kamu menduduki kopernya agar bisa ditutup'), trend: 'Wave', pose: 'jump', face: 'silly', end: [{ s: 1.2, pose: 'jump', face: 'silly' }], captions: [tx('had to sit on it to close it 🧳', 'harus didudukin dulu baru nutup 🧳'), tx('sitting on the suitcase again', 'dudukin koper lagi'), tx('mine closed. bet yours won\'t', 'koperku nutup. kopermu pasti nggak')] },
    { id: 'list', name: tx('Read out your list', 'Baca daftar'), does: tx('You tell viewers what you bring and why', 'Kamu menjelaskan isi koper dan alasannya'), trend: 'Phone', pose: 'phone', face: 'smile', end: [{ s: 1.3, pose: 'phone', face: 'smile' }] },
    { id: 'light', name: tx('Almost nothing', 'Minimalis'), does: tx('You take only one small bag', 'Kamu hanya membawa satu tas kecil'), trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.2, pose: 'hips', face: 'smug' }] },
  ] },
  'city-in-a-day': { tool: tx('Ending', 'Akhir'), icon: 'camera', ask: tx('How does the day end?', 'Bagaimana harinya ditutup?'), moves: [
    { id: 'view', name: tx('A quiet view', 'Pemandangan'), does: tx('You say nothing and look at the city', 'Kamu diam dan memandangi kotanya'), trend: 'Stand', pose: 'lean', face: 'calm', end: [{ s: 1.4, pose: 'lean', face: 'calm' }] },
    { id: 'wave', name: tx('Wave goodbye', 'Dadah'), does: tx('You wave to the whole city', 'Kamu melambai ke seluruh kota'), trend: 'Wave', pose: 'wave', face: 'happy' },
    { id: 'map', name: tx('Show your map', 'Tunjukkan peta'), does: tx('You hold up the route you walked', 'Kamu menunjukkan rute yang kamu lalui'), trend: 'Phone', pose: 'phone', face: 'smile', end: [{ s: 1.3, pose: 'phone', face: 'smile' }] },
    { id: 'steps', name: tx('Show your steps', 'Hitung langkah'), does: tx('You show how many steps you walked', 'Kamu menunjukkan jumlah langkahmu'), trend: 'Hips', pose: 'flex', face: 'smug', end: [{ s: 1.2, pose: 'flex', face: 'smug' }], captions: [tx('so many steps, every one worth it 👟', 'banyak banget langkahnya, tapi sepadan 👟'), tx('all my steps in one day', 'total langkahku sehari'), tx('I walked more today than you did all week', 'langkahku hari ini lebih banyak dari kamu seminggu')] },
  ] },
  'keepy-uppy': { tool: tx('Finish', 'Akhir'), icon: 'star', ask: tx('How do you finish?', 'Bagaimana akhirnya?'), moves: [
    { id: 'catch', name: tx('Catch it', 'Tangkap'), does: tx('You catch the ball at the end', 'Kamu menangkap bolanya di akhir'), trend: 'Stand', pose: 'hold', face: 'smile', end: [{ s: 1.2, pose: 'hold', face: 'smile' }] },
    { id: 'high', name: tx('One huge kick', 'Tendang jauh'), does: tx('You kick the ball as high as you can', 'Kamu menendang bolanya setinggi mungkin'), trend: 'Wave', pose: 'jump', face: 'hyped', end: [{ s: 1.2, pose: 'jump', face: 'hyped' }] },
    { id: 'count', name: tx('Show the count', 'Skor akhir'), does: tx('You show viewers your final count', 'Kamu menunjukkan jumlah akhirmu kepada penonton'), trend: 'Phone', pose: 'phone', face: 'happy', end: [{ s: 1.2, pose: 'phone', face: 'happy' }] },
    { id: 'foot', name: tx('Foot on the ball', 'Injak bola'), does: tx('You put a foot on it and look at the camera', 'Kamu menginjak bolanya dan menatap kamera'), trend: 'Hips', pose: 'hips', face: 'smug', end: [{ s: 1.2, pose: 'hips', face: 'smug' }] },
  ] },
  'summit-climb': { tool: tx('Summit', 'Puncak'), icon: 'outdoors', ask: tx('What do you do at the top?', 'Apa yang kamu lakukan di puncak?'), moves: [
    { id: 'breathe', name: tx('Breathe', 'Tarik napas'), does: tx('You sit down and look around', 'Kamu duduk dan melihat sekeliling'), trend: 'Stand', pose: 'stretch', face: 'calm', end: [{ s: 1.3, pose: 'stretch', face: 'calm' }] },
    { id: 'shout', name: tx('Shout', 'Teriak'), does: tx('You shout and hear the echo', 'Kamu berteriak dan mendengar gemanya'), trend: 'Wave', pose: 'cheer', face: 'hyped', end: [{ s: 1.3, pose: 'cheer', face: 'hyped' }] },
    { id: 'selfie', name: tx('Summit selfie', 'Selfie puncak'), does: tx('You take a selfie with the view', 'Kamu selfie dengan pemandangannya'), trend: 'Phone', pose: 'selfie', face: 'happy', end: [{ s: 1.3, pose: 'selfie', face: 'happy' }] },
    { id: 'flag', name: tx('Plant a flag', 'Pasang bendera'), does: tx('You put your flag at the top', 'Kamu memasang benderamu di puncak'), trend: 'Hips', pose: 'power', face: 'smug', end: [{ s: 1.3, pose: 'power', face: 'smug' }] },
  ] },
};

export const movesFor = (contentId: string): MoveTool | undefined => CONTENT_MOVES[contentId];
export const findMove = (contentId: string | undefined, id: string | undefined): ContentMove | undefined => (contentId ? CONTENT_MOVES[contentId]?.moves.find((m) => m.id === id) : undefined);

/** What a move sets in the post: the move, and the pose, trend pose and face that go with it. */
export const moveOptions = (m: ContentMove) => ({ move: m.id, pose: m.trend, rigPose: m.pose, expression: m.face });
