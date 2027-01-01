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
  danger: [tx('sorry, your Heat is at Danger rn. ask me again when it\'s lower?', 'maaf, Heat-nya lagi Danger. nanti ajak lagi kalau udah turun ya?'), tx('sorry i can\'t rn, your comments are too much. maybe later', 'maaf belum bisa, komennya lagi parah banget. nanti ya')],
  hot: [tx('your Heat\'s pretty high rn. ask me in a few days?', 'Heat-nya lagi tinggi nih. ajak lagi beberapa hari lagi ya?'), tx('i\'d love to but let things calm down first ok?', 'mau banget, tapi tunggu tenang dulu ya?')],
  haters: [tx('you have a lot of haters in your comments rn, sorry', 'komennya lagi banyak haters, maaf ya'), tx('i don\'t want your haters on my page too, sorry', 'takut haters-nya pindah ke sini juga, maaf ya')],
  booked: [tx('i\'m fully booked this week 😭 next time!', 'minggu ini full 😭 lain kali ya!'), tx('no time this week, ask me again next week?', 'minggu ini nggak sempet. minggu depan ajak lagi ya?')],
  unsure: [tx('we don\'t really know each other yet, let\'s talk more first?', 'kita kan belum terlalu kenal, ngobrol-ngobrol dulu yuk?'), tx('maybe later! i just found your page', 'nanti ya! baru nemu akun ini soalnya')],
};

export const COLLAB_YES = [tx('YES let\'s do it!! it\'s in your Action tab', 'YUK gas!! udah ada di tab Action ya'), tx('i\'m in! it\'s in your Action tab when you\'re ready', 'ikut! kalau udah siap, buka tab Action ya')];

/** A Beloved creator unfollowing when the player's reputation falls (S-D8). */
export const UNFOLLOW = [tx('hey, i\'m unfollowing for now. i\'m not really into your posts lately, sorry', 'hai, unfollow dulu ya. lagi kurang cocok sama post-nya, maaf'), tx('taking a break from your page for a bit. take care', 'rehat dulu dari akun ini ya. jaga diri'), tx('sorry i had to unfollow, people keep asking me about your drama 🙏', 'maaf ya terpaksa unfollow, banyak yang nanyain dramanya 🙏')];

/** The player unfollowed their rival or their Best Friend (played for laughs). */
export const RIVAL_UNFOLLOWED = [tx('did you just unfollow me? ok', 'kamu unfollow aku? oke'), tx('saw you unfollowed me. nice', 'oh kamu unfollow aku ya. bagus')];
export const BFF_UNFOLLOWED = [tx('WAIT did you unfollow me??', 'LOH kamu unfollow aku??'), tx('did you unfollow me?? is it a mistake?', 'kamu unfollow aku?? salah pencet ya?')];

export type ReplyDef = {
  id: string;
  label: string;
  /** Bond change with the sender. */
  bond: number;
  /** Their answer (one is picked). */
  answers: string[];
  /** A choice to remember (Character Stories, ADR-119). */
  flag?: string;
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
  // A Character Story's replies come with its message (data/characters/).
  story: [],
  collabYes: [
    { id: 'go', label: tx('Soon! I\'ll message you', 'Secepatnya! Nanti aku kabari'), bond: 1, answers: [tx('see you there!!', 'sampe ketemu di sana!!')] },
    { id: 'ok', label: tx('I\'ll let you know', 'Nanti aku kabari'), bond: 0, answers: ['👍'] },
  ],
  collabNo: [
    { id: 'noWorries', label: tx('No worries!', 'Santai!'), bond: 1, answers: [tx('thank you!! next time for sure', 'makasih ya!! lain kali pasti')] },
    { id: 'yourLoss', label: tx('Your loss', 'Kamu yang rugi'), bond: -4, answers: [tx('wow. ok', 'wow. oke'), tx('ok 🙂', 'oke 🙂')] },
    { id: 'ignore', label: tx('Ignore', 'Abaikan'), bond: 0, answers: [] },
  ],
  unfollow: [
    { id: 'fair', label: tx('Fair enough', 'Oke, paham'), bond: 0, answers: [tx('thanks for understanding. take care', 'makasih udah ngerti. jaga diri ya')] },
    { id: 'better', label: tx('I\'ll do better', 'Nanti aku perbaiki'), bond: 2, answers: [tx('i hope so. i really liked your old posts', 'semoga ya. post yang dulu bagus banget soalnya')] },
    { id: 'bye', label: tx('Bye then', 'Ya udah, dah'), bond: -5, answers: [tx('wow ok', 'wow oke')] },
  ],
  request: [
    { id: 'onIt', label: tx('On it!', 'Siap!'), bond: 1, answers: [tx('yay thank you!! no rush', 'asik makasih!! santai aja')], acceptRequest: true },
    { id: 'cantNow', label: tx('Can\'t this time', 'Lagi nggak bisa'), bond: -1, answers: [tx('all good, maybe next time', 'nggak apa-apa, lain kali aja')], declineRequest: true },
  ],
  thanks: [
    { id: 'anytime', label: tx('Anytime!', 'Sama-sama!'), bond: 1, answers: ['🫶'] },
    { id: 'payMe', label: tx('You owe me one', 'Lain kali gantian ya'), bond: 0, answers: [tx('haha ok deal', 'wkwk oke deal')] },
  ],
  rivalUnfollowed: [
    { id: 'misclick', label: tx('Misclick', 'Kepencet'), bond: 0, answers: [tx('sure, a misclick 🙄', 'iya deh, kepencet 🙄')], refollow: true },
    { id: 'meantIt', label: tx('I meant it', 'Emang sengaja'), bond: -5, answers: [tx('ok. good to know', 'oke. jadi tau')] },
  ],
  bffUnfollowed: [
    { id: 'misclick', label: tx('Misclick, sorry!', 'Kepencet, maaf!'), bond: 0, answers: [tx('omg ok good, i was so sad', 'syukurlah, aku udah sedih banget tadi')], refollow: true },
    { id: 'phase', label: tx('I just felt like it', 'Lagi pengen aja'), bond: -10, answers: [tx('oh. ok. i\'ll still like your posts', 'oh. oke. post-mu tetap aku like kok')] },
  ],
  // ── S4 ──
  hangoutNo: [
    { id: 'okay', label: tx('Another time!', 'Lain kali!'), bond: 0, answers: [tx('for sure 🫶', 'pasti 🫶')] },
    { id: 'sulk', label: tx('Fine.', 'Ya udah.'), bond: -2, answers: [tx('ok?? it\'s just one day', 'lah?? cuma hari ini doang')] },
  ],
  invite: [
    { id: 'in', label: tx('I\'m in!', 'Ikut!'), bond: 0, answers: [tx('yay!! see you there', 'asik!! sampe ketemu ya')], book: true },
    { id: 'cant', label: tx('Can\'t, sorry', 'Nggak bisa, maaf'), bond: 0, answers: [tx('next time then', 'lain kali ya')] },
  ],
  missed: [
    { id: 'sorry', label: tx('So sorry!', 'Maaf banget!'), bond: 1, answers: [tx('it\'s ok. but you\'re buying the drinks', 'nggak apa-apa. tapi traktir minum ya')] },
    { id: 'busy', label: tx('Got busy', 'Lagi sibuk'), bond: -1, answers: [tx('ok 🙂', 'oke 🙂')] },
  ],
  spark: [
    { id: 'date', label: tx('It felt like a date', 'Rasanya kayak nge-date'), bond: 1, answers: [tx('yeah. like a date', 'iya. kayak nge-date'), tx('yes. i was hoping you\'d say that', 'iya. dari tadi emang ngarepin itu')], spark: 'date' },
    { id: 'friends', label: tx('Me too, friend!', 'Aku juga, temen!'), bond: 0, answers: [tx('yeah of course! friends', 'iya dong! temen'), tx('yes! that\'s what i meant', 'iya! maksudnya juga gitu')], spark: 'friends' },
  ],
  officialYes: [
    { id: 'happy', label: '🥰', bond: 1, answers: [tx('i\'m so happy omg', 'seneng bangettt')] },
  ],
  officialNo: [
    { id: 'okay', label: tx('That\'s okay', 'Nggak apa-apa'), bond: 0, answers: [tx('thank you. can we still hang out?', 'makasih ya. masih bisa main bareng kan?')] },
  ],
  breakup: [
    { id: 'okay', label: tx('Take care', 'Jaga diri ya'), bond: 0, answers: [tx('you too', 'makasih. jaga diri juga ya')] },
  ],
  theyEnded: [
    { id: 'okay', label: tx('I understand', 'Aku ngerti'), bond: 1, answers: [tx('thank you', 'makasih ya')] },
    { id: 'hurt', label: 'Wow.', bond: -3, answers: [tx('i know. i\'m sorry', 'iya. maaf')] },
  ],
  // ── M13: Brian's tutorial ──
  tutorial: [],
  tutorialInvite: TUTORIAL_INVITE.replies.map((r) => ({ id: r.id, label: r.label, bond: 0, answers: [r.answer], book: r.book })),
  rivalCouple: [
    { id: 'thanks', label: tx('Thanks?', 'Makasih?'), bond: 1, answers: [tx('just take the compliment', 'udah, terima aja')] },
    { id: 'jealous', label: tx('Jealous?', 'Iri ya?'), bond: -2, answers: [tx('lol no', 'wkwk nggak lah')] },
  ],
  bffCheckIn: [
    { id: 'love', label: tx('Love you!', 'Sayang kamu!'), bond: 1, answers: [tx('love you too! drink some water ok', 'sayang kamu juga! minum air putih ya')] },
    { id: 'fine', label: tx('I\'m fine', 'Aku nggak apa-apa'), bond: 0, answers: [tx('ok. tell me if you need anything', 'oke. bilang aku ya kalau butuh apa-apa')] },
  ],
  bffStory: [
    { id: 'yes', label: tx('Of course!', 'Pasti dong!'), bond: 2, answers: [tx('thank you so much 😭 you\'re the best', 'makasih banget 😭 kamu baik banget')] },
    { id: 'busy', label: tx('Busy, sorry', 'Lagi sibuk, maaf'), bond: -1, answers: [tx('ok no worries! next time', 'oke santai! lain kali ya')] },
  ],
};

// ── S4 ──

export const HANGOUT_NO = [tx('not today 😭 another day?', 'jangan hari ini 😭 lain hari ya?'), tx('can\'t today, sorry!!', 'hari ini nggak bisa, maaf!!'), tx('i\'m so tired today, sorry. another day?', 'capek banget hari ini, maaf. lain hari ya?')];
export const HANGOUT_NO_DANGER = [tx('sorry, your Heat\'s at Danger rn. maybe when it\'s lower?', 'maaf, Heat-nya lagi Danger. nanti aja kalau udah turun ya?')];
/** `{spot}` is the spot's name. */
export const INVITE = [tx('wanna go to {spot} tomorrow?', 'besok ke {spot} yuk?'), tx('you free tomorrow? {spot}?', 'besok kosong nggak? {spot}?'), tx('i need a day off. {spot} tomorrow?', 'lagi butuh libur nih. besok ke {spot}?')];
export const MISSED = [tx('waited for you at {spot}. everything ok?', 'tadi nungguin di {spot}. semua baik-baik aja?'), tx('you didn\'t come to {spot} today 🙁', 'tadi kok nggak dateng ke {spot} 🙁')];
export const SPARK = [tx('today was so nice. again sometime? just us?', 'hari ini seru banget. kapan-kapan lagi yuk? berdua aja?'), tx('i had so much fun today', 'seneng banget hari ini')];
export const OFFICIAL_YES = [tx('YES. i was waiting for you to ask 🥹', 'MAU. udah nungguin dari kemarin 🥹'), tx('yes!! omg', 'mau!! ya ampun')];
export const OFFICIAL_NO = [tx('i really like you, i\'m just not ready yet', 'suka banget sih, cuma belum siap'), tx('can we stay like this a bit longer?', 'kita gini dulu boleh nggak?')];
export const BREAKUP_SENT = [tx('i understand. thank you for being honest', 'iya, paham. makasih udah jujur')];
export const THEY_ENDED = [tx('i think we should break up. it hasn\'t felt right for a while', 'kayaknya kita putus aja. udah lama rasanya nggak cocok'), tx('i want to end this. i\'m sorry, it\'s not your fault', 'kita udahan aja ya. maaf, ini bukan salah siapa-siapa')];
export const RIVAL_COUPLE = [tx('saw your couple post. cute', 'lihat foto couple kalian. lucu'), tx('congrats, i mean it', 'selamat ya, serius')];

/** The Best Friend checking in, once each. `{name}` is the player's handle. */
export const BFF_CHECK_IN: Record<string, string[]> = {
  tier: [tx('{name} is a {tier} now?? i\'m so proud of you 😭', '{name} sekarang {tier}?? aku bangga banget 😭')],
  hot: [tx('your comments are a lot today. are you ok?', 'komentarmu hari ini parah banget. kamu enggak apa-apa?')],
  danger: [tx('hey, put your phone down for a bit. want me to come over?', 'hei, jangan lihat HP dulu ya. mau aku ke sana?')],
  debt: [tx('i know money\'s tight. lunch is on me this week, ok?', 'aku tahu uangmu lagi tipis. minggu ini makan siang aku yang bayar, ya?')],
  collab: [tx('YOUR FIRST COLLAB!! i watched it so many times', 'COLLAB PERTAMAMU!! aku nonton berkali-kali')],
  fall: [tx('people are being so mean to you online. i\'m here if you want to talk', 'orang-orang lagi jahat banget sama kamu di internet. cerita ke aku kalau mau, ya')],
};

/**
 * The Best Friend's messages say very different things, so each one has its own replies (ADR-112). By topic: a check-in's
 * key above, or a story beat's `topic`. Every first reply must be a real answer to the text.
 */
export const TOPIC_REPLIES: Record<string, ReplyDef[]> = {
  tier: [
    { id: 'tierThanks', label: tx('Thank you! 😭', 'Makasih! 😭'), bond: 1, answers: [tx('you worked so hard for this. i\'m telling everyone', 'kamu udah kerja keras banget. aku mau cerita ke semua orang')] },
    { id: 'tierMore', label: tx('I want to go higher', 'Aku mau naik lagi'), bond: 0, answers: [tx('you will! but get some sleep too ok', 'pasti bisa! tapi tidur juga ya')] },
  ],
  hot: [
    { id: 'hotOkay', label: tx('I\'m okay, thanks', 'Aku enggak apa-apa, makasih'), bond: 1, answers: [tx('ok good. don\'t read them all ok?', 'syukurlah. jangan dibaca semua ya?')] },
    { id: 'hotNo', label: tx('Not really...', 'Enggak juga...'), bond: 1, answers: [tx('take it slow today. i\'m on your side', 'hari ini santai dulu. aku di pihakmu')] },
  ],
  danger: [
    { id: 'dangerCome', label: tx('Yes please, come over', 'Iya, ke sini ya'), bond: 2, answers: [tx('on my way. i\'m bringing cookies', 'aku jalan sekarang. aku bawa kukis')] },
    { id: 'dangerFine', label: tx('I\'ll be fine', 'Aku enggak apa-apa'), bond: 0, answers: [tx('ok. call me if you need me', 'oke. telepon aku kalau butuh ya')] },
  ],
  debt: [
    { id: 'debtThanks', label: tx('You\'re the best', 'Kamu baik banget'), bond: 1, answers: [tx('you\'d do the same for me', 'kamu juga pasti begitu ke aku')] },
    { id: 'debtNo', label: tx('I can pay for myself', 'Aku bayar sendiri aja'), bond: 0, answers: [tx('ok. but tell me if it gets hard', 'oke. tapi bilang ya kalau lagi susah')] },
  ],
  collab: [
    { id: 'collabFun', label: tx('It was so fun!', 'Seru banget!'), bond: 1, answers: [tx('you could tell!! do more of those', 'kelihatan!! bikin lagi ya')] },
    { id: 'collabNervous', label: tx('I was so nervous', 'Aku deg-degan banget'), bond: 1, answers: [tx('really?? i couldn\'t tell at all', 'masa?? enggak kelihatan sama sekali')] },
  ],
  fall: [
    { id: 'fallTalk', label: tx('Can we talk tonight?', 'Nanti malam boleh cerita?'), bond: 2, answers: [tx('of course. call me any time', 'boleh banget. telepon aja kapan pun')] },
    { id: 'fallFine', label: tx('I\'m okay, thank you', 'Aku enggak apa-apa, makasih'), bond: 0, answers: [tx('ok. i\'m here if that changes', 'oke. kalau butuh, aku ada')] },
  ],
  stallNews: [
    { id: 'newsCongrats', label: tx('Congrats! I\'m so proud', 'Selamat! Aku bangga'), bond: 2, answers: [tx('thank you 😭 i\'m so nervous', 'makasih 😭 aku deg-degan banget')] },
    { id: 'newsFree', label: tx('Do I get free cookies?', 'Aku dapat kukis gratis?'), bond: 1, answers: [tx('haha ok, one. just for you', 'haha oke, satu. khusus kamu')] },
  ],
  stallPost: [
    { id: 'postYes', label: tx('I\'ll try!', 'Aku usahakan!'), bond: 1, answers: [tx('thank you!! any post there helps', 'makasih!! satu post di sana aja sudah membantu')] },
    { id: 'postNo', label: tx('Not this week, sorry', 'Minggu ini belum bisa, maaf'), bond: 0, answers: [tx('ok no worries!', 'oke, enggak apa-apa!')] },
  ],
  stallOneStar: [
    { id: 'starSupport', label: tx('Your cookies are great', 'Kukismu enak banget'), bond: 2, answers: [tx('thank you 😭 i needed that', 'makasih 😭 aku jadi semangat lagi')] },
    { id: 'starIgnore', label: tx('Don\'t mind them', 'Enggak usah dipikirin'), bond: 1, answers: [tx('ok. you\'re right. back to baking', 'oke. kamu benar. aku bikin kukis lagi')] },
  ],
  stallSoldOut: [
    { id: 'soldProud', label: tx('You did it!!', 'Kamu berhasil!!'), bond: 2, answers: [tx('WE did it. i\'m saving you a box next time', 'KITA berhasil. lain kali aku simpan satu kotak buat kamu')] },
    { id: 'soldWelcome', label: tx('Happy to help!', 'Senang bisa bantu!'), bond: 2, answers: [tx('you\'re the best friend ever 😭', 'kamu sahabat terbaik 😭')] },
  ],
};

/** The Best Friend's story: five beats, a few days apart (`Beat`). */
export const BFF_STORY = [
  { kind: 'message', topic: 'stallNews', text: tx('BIG NEWS!! i\'m opening a cookie stall on weekends', 'KABAR BESAR!! aku mau buka lapak kukis tiap akhir pekan') },
  { kind: 'request', topic: 'stallPost', text: tx('could you post from the city street this week?? my stall is there and i need customers', 'minggu ini bisa posting dari jalanan kota enggak?? lapakku di situ, dan aku butuh pembeli') },
  { kind: 'invite', text: tx('i open the stall tomorrow!! come? i\'ll buy you a coffee', 'besok lapakku buka!! datang ya? aku beliin kopi'), spot: 'coffee' },
  { kind: 'message', topic: 'stallOneStar', text: tx('someone gave my stall one star 😭 i\'m so sad', 'ada yang kasih lapakku bintang satu 😭 sedih banget') },
  { kind: 'message', topic: 'stallSoldOut', text: tx('WE SOLD OUT!! thank you so much for posting about us 😭😭', 'KUKISNYA HABIS!! makasih banget sudah posting soal lapakku 😭😭') },
] as const;
/** Days between story beats, after the first (from day `BFF_STORY_START`). */
export const BFF_STORY_START = 4;
export const BFF_STORY_GAP = 5;

/** The Best Friend's posts. */
export const BFF_POSTS = [tx('made 40 cookies today 🍪', 'hari ini bikin 40 kukis 🍪'), tx('bought the dog a new bed', 'beli kasur baru buat anjingku'), tx('so proud of my friend 🥹', 'bangga banget sama temenku 🥹'), tx('made soup today', 'hari ini masak sup'), tx('getting the stall ready. it\'s 6am 😴', 'siap-siap buka lapak. masih jam 6 pagi 😴'), tx('trying a new cookie recipe', 'cobain resep kukis baru')];
