// ─────────────────────────────────────────────────────────────
// INBOX LINES (M11 S3): what people write to the player, and the
// replies the player can pick (there is no text field: brief
// decision 9, package board 26).
//
// Direct messages: lowercase, personal, one person talking to another
// (docs/WRITING_GUIDE.md). English first, then Indonesian; Brian says
// aku/kamu, creators gue/lo. SAFE TO EDIT: any line, any
// reply label, and the bond each reply gives or costs.
//
// `{name}` in the rival's and Best Friend's lines is the player's
// handle. A line is picked by a fixed hash, not a random roll.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { MessageKind } from '../game/types';
import { TUTORIAL_INVITE } from './story/tutorial';

/** Why a collab was refused, in their words. */
export const COLLAB_NO: Record<'danger' | 'hot' | 'haters' | 'booked' | 'unsure', string[]> = {
  // S-D6: in Danger Heat everyone says no, a Close friend included.
  danger: [tx('love you but your Heat is at Danger rn, my manager would faint. ask me when it cools?', 'sayang sih, tapi Heat-nya lagi Danger, manajerku bisa pingsan. nanti kalo udah turun ya?'), tx('can\'t be in your comments rn, they\'re on fire 💀 sorry!! ask me later', 'nggak berani masuk komennya sekarang, lagi kebakaran 💀 maaf!! nanti lagi ya')],
  hot: [tx('your Heat\'s pretty high rn. try me in a few days?', 'Heat-nya lagi tinggi nih. ajak lagi beberapa hari lagi ya?'), tx('would love to but let things calm down first ok?', 'mau banget, tapi tunggu suasananya adem dulu ya?')],
  haters: [tx('i read your comments and my audience is like, twelve. sorry', 'abis baca komennya, sementara yang nonton di sini banyak bocil. maaf ya'), tx('your haters followed me home last time i liked your post. not this one', 'terakhir nge-like post di situ, haters-nya ikut pulang ke sini. yang ini skip dulu ya')],
  booked: [tx('fully booked this week 😭 next one\'s yours', 'minggu ini full 😭 berikutnya pasti bisa deh'), tx('no time this week, ask me again after?', 'minggu ini nggak sempet. minggu depan ajak lagi ya?')],
  unsure: [tx('we don\'t really know each other yet? say hi more first', 'kita kan belum terlalu kenal? sering-sering nyapa dulu dong'), tx('maybe later! i\'ve seen like two of your posts', 'nanti deh! baru liat dua post-nya')],
};

export const COLLAB_YES = [tx('YES let\'s shoot!! collab is ready in your Action tab', 'YUK gas!! collab udah siap di tab Action ya'), tx('in. bring snacks. it\'s in your Action tab', 'gas. bawa camilan ya. udah ada di tab Action')];

/** A Beloved creator unfollowing when the player's reputation falls (S-D8). */
export const UNFOLLOW = [tx('hey, i\'m unfollowing for now. your posts have been a lot lately. no hard feelings', 'hai, unfollow dulu ya. belakangan post-nya agak berat. nggak ada masalah pribadi kok'), tx('taking a little break from your page. hope it gets quieter for you', 'mau rehat dulu dari akun ini. semoga di sana cepet tenang'), tx('had to unfollow, people kept asking me about your drama. sorry 🙏', 'terpaksa unfollow, orang-orang nanyain dramanya ke sini terus. maaf ya 🙏')];

/** The player unfollowed their rival or their Best Friend (played for laughs). */
export const RIVAL_UNFOLLOWED = [tx('you unfollowed me. bold. i took a screenshot', 'kamu unfollow aku. berani juga. udah aku screenshot'), tx('saw you left. i didn\'t check. someone told me. i checked', 'kamu pergi ya. aku nggak ngecek kok. ada yang bilang. oke, aku ngecek')];
export const BFF_UNFOLLOWED = [tx('EXCUSE ME did you just UNFOLLOW me??? i\'m telling your mom', 'KAMU UNFOLLOW AKU??? aku bilangin ibumu loh'), tx('my phone says you unfollowed me. my phone is wrong, right?? RIGHT??', 'HP-ku bilang kamu unfollow aku. HP-ku salah kan?? KAN??')];

export type ReplyDef = {
  id: string;
  label: string;
  /** Bond change with the sender. */
  bond: number;
  /** Their answer (one is picked). */
  answers: string[];
  /** Follow them again (a misclick). */
  refollow?: boolean;
  /** v0.9 (ADR-104): this answer takes the request on: it becomes a quest. */
  acceptRequest?: boolean;
  /** Turn their request down (it leaves the Goals board). */
  declineRequest?: boolean;
  /** S4: book the hangout they invited you to (for the day in the message). */
  book?: boolean;
  /** S4: answer a spark: start dating talk, or stay friends for a while. */
  spark?: 'date' | 'friends';
};

/** Reply choices by message kind: two or three each. */
export const REPLIES: Record<MessageKind, ReplyDef[]> = {
  // A favour (ADR-086) needs no answer.
  favour: [],
  collabYes: [
    { id: 'go', label: tx('Let\'s go!', 'Gas!'), bond: 1, answers: [tx('see you there!!', 'sampe ketemu di sana!!')] },
    { id: 'ok', label: tx('Cool, thanks', 'Oke, makasih'), bond: 0, answers: ['👍'] },
  ],
  collabNo: [
    { id: 'noWorries', label: tx('No worries!', 'Santai!'), bond: 1, answers: [tx('you\'re the best. next time for real', 'baik banget sih. lain kali beneran deh')] },
    { id: 'yourLoss', label: tx('Your loss', 'Rugi di kamu'), bond: -4, answers: [tx('wow. ok', 'wow. oke'), tx('noted 🙂', 'oke, dicatet 🙂')] },
    { id: 'ignore', label: tx('Ignore', 'Abaikan'), bond: 0, answers: [] },
  ],
  unfollow: [
    { id: 'fair', label: tx('Fair enough', 'Oke, paham'), bond: 0, answers: [tx('thanks for getting it. take care', 'makasih udah ngerti. jaga diri ya')] },
    { id: 'better', label: tx('I\'ll do better', 'Aku bakal berubah'), bond: 2, answers: [tx('i hope so. i really liked your old stuff', 'semoga ya. post yang dulu-dulu tuh bagus banget')] },
    { id: 'bye', label: tx('Bye then', 'Ya udah, dah'), bond: -5, answers: [tx('and that\'s why', 'nah, ini alesannya')] },
  ],
  request: [
    { id: 'onIt', label: tx('On it!', 'Siap!'), bond: 1, answers: [tx('yay!! no rush. ok, a little rush', 'asik!! nggak buru-buru kok. ya agak buru-buru sih')], acceptRequest: true },
    { id: 'cantNow', label: tx('Can\'t this time', 'Lagi nggak bisa'), bond: -1, answers: [tx('all good, maybe next time', 'nggak apa-apa, lain kali aja')], declineRequest: true },
  ],
  thanks: [
    { id: 'anytime', label: tx('Anytime!', 'Sama-sama!'), bond: 1, answers: ['🫶'] },
    { id: 'payMe', label: tx('You owe me one', 'Kamu utang satu ya'), bond: 0, answers: [tx('putting it on my tab. it\'s a long tab', 'masukin catatan utang. catatannya udah panjang')] },
  ],
  rivalUnfollowed: [
    { id: 'misclick', label: tx('Misclick', 'Kepencet'), bond: 0, answers: [tx('a misclick. sure. i\'ll allow it 🙄', 'kepencet. iya deh. aku maafin 🙄')], refollow: true },
    { id: 'meantIt', label: tx('I meant it', 'Emang sengaja'), bond: -5, answers: [tx('fine. enjoy tonight\'s post. it\'s about nobody in particular', 'oke. tungguin post-ku nanti malam. bukan nyindir siapa-siapa kok')] },
  ],
  bffUnfollowed: [
    { id: 'misclick', label: tx('Misclick, sorry!', 'Kepencet, maaf!'), bond: 0, answers: [tx('PHEW. i had a sad post ready and everything', 'FIUH. aku sudah siapin post galau loh')], refollow: true },
    { id: 'phase', label: tx('It\'s a phase', 'Lagi pengen aja'), bond: -10, answers: [tx('ok. i\'m still going to like every single post. you can\'t stop me', 'oke. semua post-mu tetap aku like. kamu enggak bisa ngelarang')] },
  ],
  // ── S4 ──
  hangoutNo: [
    { id: 'okay', label: tx('Another time!', 'Lain kali!'), bond: 0, answers: [tx('for sure 🫶', 'pasti 🫶')] },
    { id: 'sulk', label: tx('Fine.', 'Ya udah.'), bond: -2, answers: [tx('ok?? it\'s one evening', 'lah?? cuma sekali ini doang')] },
  ],
  invite: [
    { id: 'in', label: tx('I\'m in!', 'Ikut!'), bond: 0, answers: [tx('yay!! see you there', 'asik!! sampe ketemu ya')], book: true },
    { id: 'cant', label: tx('Can\'t, sorry', 'Nggak bisa, maaf'), bond: 0, answers: [tx('next time then', 'lain kali ya')] },
  ],
  missed: [
    { id: 'sorry', label: tx('So sorry!', 'Maaf banget!'), bond: 1, answers: [tx('ok. but you\'re buying the coffee. a big one', 'oke. tapi kopinya kamu yang bayar. yang gede')] },
    { id: 'busy', label: tx('Got busy', 'Lagi sibuk'), bond: -1, answers: [tx('yeah. i noticed 🙂', 'iya. keliatan kok 🙂')] },
  ],
  spark: [
    { id: 'date', label: tx('Like a date?', 'Kayak nge-date?'), bond: 1, answers: [tx('...yeah. like a date', '...iya. kayak nge-date'), tx('i was hoping you\'d say that', 'dari tadi nungguin kamu bilang gitu')], spark: 'date' },
    { id: 'friends', label: tx('As friends!', 'Temenan aja!'), bond: 0, answers: [tx('totally. as friends. yep', 'iya dong. temen. iya'), tx('right!! yes. that\'s what i meant', 'nah!! iya. maksudnya juga gitu')], spark: 'friends' },
  ],
  officialYes: [
    { id: 'happy', label: '🥰', bond: 1, answers: [tx('ok i need to go scream into a pillow brb', 'bentar, mau teriak di bantal dulu')] },
  ],
  officialNo: [
    { id: 'okay', label: tx('That\'s okay', 'Nggak apa-apa'), bond: 0, answers: [tx('thank you. still want to hang out?', 'makasih ya. masih mau nongkrong kan?')] },
  ],
  breakup: [
    { id: 'okay', label: tx('Take care', 'Jaga diri ya'), bond: 0, answers: [tx('you too', 'kamu juga')] },
  ],
  theyEnded: [
    { id: 'okay', label: tx('I understand', 'Aku ngerti'), bond: 1, answers: [tx('thank you. really', 'makasih. beneran')] },
    { id: 'hurt', label: 'Wow.', bond: -3, answers: [tx('i know. i\'m sorry', 'iya. maaf')] },
  ],
  // ── M13: Brian's tutorial ──
  tutorial: [],
  tutorialInvite: TUTORIAL_INVITE.replies.map((r) => ({ id: r.id, label: r.label, bond: 0, answers: [r.answer], book: r.book })),
  rivalCouple: [
    { id: 'thanks', label: tx('Thanks?', 'Makasih?'), bond: 1, answers: [tx('don\'t make it weird', 'nggak usah lebay')] },
    { id: 'jealous', label: tx('Jealous?', 'Iri ya?'), bond: -2, answers: [tx('of THAT lighting? goodbye', 'sama LIGHTING gitu? dah')] },
  ],
  bffCheckIn: [
    { id: 'love', label: tx('Love you!', 'Sayang kamu!'), bond: 1, answers: [tx('love you more. now go drink some water', 'aku lebih sayang. sekarang minum air putih dulu sana')] },
    { id: 'fine', label: tx('I\'m fine', 'Aku nggak apa-apa'), bond: 0, answers: [tx('ok. i\'m here if that changes', 'oke. kalau ternyata ada apa-apa, aku di sini ya')] },
  ],
  bffStory: [
    { id: 'yes', label: tx('Of course!', 'Pasti dong!'), bond: 2, answers: [tx('best friend ever. i\'m putting it on a cookie', 'sahabat terbaik deh. mau aku tulis di atas kukis')] },
    { id: 'busy', label: tx('Busy, sorry', 'Lagi sibuk, maaf'), bond: -1, answers: [tx('ok no worries! it\'s fine. it\'s fine', 'oke santai! enggak apa-apa kok. enggak apa-apa')] },
  ],
};

// ── S4 ──

export const HANGOUT_NO = [tx('not today 😭 another day?', 'jangan hari ini 😭 lain hari ya?'), tx('can\'t today, sorry!!', 'hari ini nggak bisa, maaf!!'), tx('i\'m so tired i\'d fall asleep in my drink. soon tho?', 'capek banget, bisa ketiduran di minuman. nanti-nanti ya?')];
export const HANGOUT_NO_DANGER = [tx('i want to but i can\'t be in the background of your drama rn 💀 when it cools?', 'mau, tapi nggak mau jadi figuran di dramanya 💀 kalo udah turun ya?')];
/** `{spot}` is the spot's name. */
export const INVITE = [tx('{spot} tomorrow? i\'m paying. well, i\'m paying for mine', '{spot} besok? ditraktir deh. ya bayar sendiri-sendiri sih'), tx('you free tomorrow? {spot}?', 'besok kosong nggak? {spot}?'), tx('i need a break so bad. {spot} tomorrow?', 'butuh healing banget. {spot} besok?')];
export const MISSED = [tx('waited for you at {spot}. everything ok?', 'tadi ditungguin di {spot}. semua baik-baik aja?'), tx('so i had {spot} to myself today 🙂', 'jadi tadi {spot} serasa milik sendiri 🙂')];
export const SPARK = [tx('that was really nice. again sometime? just us?', 'tadi seru banget. kapan-kapan lagi yuk? berdua aja?'), tx('today was fun. i kept thinking about it on the way home', 'hari ini seru. di jalan pulang kepikiran terus')];
export const OFFICIAL_YES = [tx('YES. i\'ve been waiting for you to ask since the second time we hung out', 'MAU. udah nungguin ini dari kita jalan yang kedua kali'), tx('yes!! ok. wow. we\'re a thing', 'mau!! oke. wow. kita jadian')];
export const OFFICIAL_NO = [tx('i really like you. i\'m just not ready for that yet', 'aku suka banget sama kamu. cuma belum siap ke situ'), tx('can we keep it like this a bit longer?', 'kita gini dulu boleh nggak?')];
export const BREAKUP_SENT = [tx('i understand. thank you for telling me honestly', 'iya, paham. makasih udah jujur')];
export const THEY_ENDED = [tx('i think we should stop seeing each other. it hasn\'t felt right for a while', 'kayaknya kita sampe sini aja. udah lama rasanya nggak pas'), tx('i\'m ending this. i\'m sorry. you didn\'t do anything awful', 'kita udahan aja ya. maaf. bukan salah kamu kok')];
export const RIVAL_COUPLE = [tx('saw your couple post. cute. i would\'ve used the other angle', 'liat foto couple kalian. lucu. harusnya dari angle satunya'), tx('congrats. and i mean that. don\'t screenshot this', 'selamat ya. serius ini. jangan di-screenshot')];

/** The Best Friend checking in, once each. `{name}` is the player's handle. */
export const BFF_CHECK_IN: Record<string, string[]> = {
  tier: [tx('{name} is a {tier} now?? i told the whole bakery. they clapped', '{name} sekarang {tier}?? aku umumin di toko roti. semuanya tepuk tangan loh')],
  hot: [tx('your comments are loud today. you ok?', 'komentarmu lagi ramai banget hari ini. kamu enggak apa-apa, kan?')],
  danger: [tx('hey. put the phone down for ten minutes. i\'m coming over with bread', 'hei. taruh HP-nya sepuluh menit ya. aku ke sana bawa roti')],
  debt: [tx('lunch is on me this week. i already paid so you can\'t argue', 'makan siang minggu ini aku yang bayar. sudah dibayar kok, jadi enggak bisa protes')],
  collab: [tx('FIRST COLLAB!! i watched it four times and i only know one of you', 'COLLAB PERTAMA!! aku nonton empat kali, padahal kenalnya cuma kamu')],
  fall: [tx('people are being mean about you online. they\'ve never seen you cry at a dog video', 'orang-orang lagi jahat sama kamu di internet. mereka belum pernah lihat kamu nangis nonton video anjing sih')],
};

/** The Best Friend's story: five beats, a few days apart (`Beat`). */
export const BFF_STORY = [
  { kind: 'message', text: tx('BIG NEWS. i\'m opening a cookie stall on weekends. the dog wanted a job too but he eats the stock', 'KABAR BESAR. aku mau buka lapak kukis tiap akhir pekan. anjingku mau ikut kerja, tapi dia makan dagangan') },
  { kind: 'request', text: tx('could you post from the city street this week?? my stall\'s right there and nobody knows it exists', 'minggu ini bisa posting dari jalanan kota enggak?? lapakku di situ dan enggak ada yang tahu') },
  { kind: 'invite', text: tx('OPENING DAY tomorrow!! come? i\'ll get you a coffee', 'BESOK BUKA PERDANA!! datang ya? aku beliin kopi'), spot: 'coffee' },
  { kind: 'message', text: tx('someone left one star because there were "too many cookies". it\'s a cookie stall', 'ada yang kasih bintang satu, katanya "kebanyakan kukis". ini kan lapak kukis') },
  { kind: 'message', text: tx('WE SOLD OUT. i had to turn people away!! me!! thank you for posting about us 😭😭', 'LUDES. aku sampai nolak pembeli!! aku loh!! makasih ya sudah posting soal lapakku 😭😭') },
] as const;
/** Days between story beats, after the first (from day `BFF_STORY_START`). */
export const BFF_STORY_START = 4;
export const BFF_STORY_GAP = 5;

/** The Best Friend's posts. */
export const BFF_POSTS = [tx('made 40 cookies. there are 6 cookies', 'bikin 40 kukis. sisa 6 kukis'), tx('bought the dog a bed. he sleeps next to it', 'aku beliin anjingku kasur. dia tidurnya di sebelah kasur'), tx('my friend made a thing and i\'m telling everyone 🥹', 'temenku bikin sesuatu dan aku cerita ke semua orang 🥹'), tx('soup weather. i don\'t make the rules', 'cuacanya cuaca sup. bukan aku yang nentuin loh'), tx('stall prep at 6am. it\'s me and one pigeon', 'siap-siap lapak jam 6 pagi. cuma aku sama satu merpati'), tx('tested a new recipe on the dog. he\'s asking for a second opinion (more)', 'nyobain resep baru ke anjingku. dia minta dicoba ulang (nambah)')];
