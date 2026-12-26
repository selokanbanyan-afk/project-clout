// ─────────────────────────────────────────────────────────────
// COMMENTS under posts (SD 2.12). Fans, haters and bots, coloured
// teal, lavender and grey (Bible 5.6).
//
// Two kinds of lines:
//   COMMENTS    fit under ANY post: never name a colour, a garment, a
//               place or a time of day here.
//   SITUATIONS  only shown under posts they fit (a gym post, a stream,
//               an ad…). `situationsFor` says which fit; about half of
//               a post's comments come from here (game/helpers.ts).
//
// Voice: real people typing (docs/WRITING_GUIDE.md). Not everyone is
// funny. English first, then Indonesian (gue/lo). SAFE TO EXPERIMENT:
// add as many lines as you like.
// ─────────────────────────────────────────────────────────────

import { pickLanguage, tx } from '../text/language';
import type { LocationId } from './locations';

export type CommentKind = 'fan' | 'hater' | 'bot';

/** The kinds Comment Check sorts (public/minigames/src/comment-check.js): two kinds of fan, two kinds of hater, bots. */
export type DutyKind = 'fan' | 'ask' | 'critic' | 'troll' | 'bot';
const ASKS = /^(where|what|how (do|did|long|much)|which|when|gimana|kapan|di mana|berapa)\b|\?+["\s]*$/i;
/** Nothing to answer in these: only an insult. Both languages, since a post keeps the language it was written in. */
const ONLY_INSULTS = /who asked|ratio|\bmid\b|nobody:|embarrassing|audacity|idiot|unfollow|get a job|clout chasing|bring back shame|cousin does this|your peak|two weeks|that's it|wasting my data|siapa yang nanya|b aja|cari kerja|pansos|rasa malu|sepupu gue|puncak karier|dua minggu|gitu doang|kuota gue/i;

/** Which kind a real comment is in Comment Check: a fan with a question, a critic to win over, or a troll to block. */
export function dutyKind(c: { kind: CommentKind; text: string }): DutyKind {
  if (c.kind === 'fan') return ASKS.test(c.text) ? 'ask' : 'fan';
  if (c.kind === 'hater') return ONLY_INSULTS.test(c.text) ? 'troll' : 'critic';
  return 'bot';
}

/** Who writes: a handle is matched to a line by the post, so the same person says different things. */
export const COMMENTERS: Record<CommentKind, string[]> = {
  fan: [
    '@pixie.fan', '@mo.loves', '@kit.kat', '@sol.sun', '@june.bugg', '@lil.bean', '@nora.not.nora', '@bestie.brigade', '@averagejoan', '@dumpling.irl', '@just.maya',
    '@tired.but.here', '@snack.goblin', '@ok.lina', '@wavy.dave', '@rae.of.light', '@hey.its.gus', '@moss.girl', '@benji.b', '@late.reply', '@toast.enjoyer', '@fern.gully',
    ...pickLanguage<string[]>(['@kels.xo', '@big.tony.jr', '@quietmia', '@aunt.carol62'], ['@dinda.kecil', '@bang.jarwo', '@rizkyy.ajaa', '@bu.endang62', '@anakkost.id', '@sarah.wkwk']),
  ],
  hater: [
    '@meh.mike', '@not.impressed', '@ratio.king', '@side.eye', '@touch.grass.pls', '@unbothered.ish', '@ok.and', '@actually.phil', '@zzz.next', '@facts.only', '@burner.4471',
    '@no.offense.but', '@seen.better', '@grumble.bee', '@devils.adv', '@old.account.deleted',
    ...pickLanguage<string[]>(['@greg.has.notes', '@wellactually'], ['@netijen.maha.benar', '@akun.kedua', '@kritik.membangun', '@jujur.aja.nih']),
  ],
  bot: ['@grow.fast99', '@free.prizes', '@crypto.cat', '@hot.singles.near', '@promo.official.real', '@user83920175', '@earn.from.home', '@verify.badge.help'],
};

export const COMMENTS: Record<CommentKind, string[]> = {
  fan: [
    tx('what do you use to edit', 'ngeditnya pakai apa?'),
    tx('where do you even find the time', 'gimana caranya bisa seproduktif ini'),
    tx('how long did this take you', 'berapa lama bikinnya'),
    tx('when is the next one', 'di mana belajar kayak gini, serius nanya'),
    tx('no because this ATE', 'gila sih ini KEREN BANGET'),
    tx('saved this so fast', 'langsung gue save'),
    tx('ok i was having a bad day and then this', 'tadi bad mood, liat ini langsung mendingan'),
    tx('how do you make it look so easy', 'kok keliatannya gampang banget sih'),
    tx('MOTHER 🙏', 'IBUUU 🙏'),
    tx('sent this to my sister and she just replied "who is that??"', 'gue kirim ke kakak gue, dia cuma bales "ini siapa??"'),
    tx('early!!', 'pertamax!!'),
    tx('the expression 😭', 'ekspresinya 😭'),
    tx('needed this today thank u', 'pas banget lagi butuh ini, makasih kak'),
    tx('my new wallpaper sorry not sorry', 'izin jadiin wallpaper ya kak'),
    tx('why is nobody talking about this', 'kok ini sepi sih, padahal bagus'),
    tx('i opened the app for this', 'buka app cuma demi ini'),
    tx('love love love', 'suka suka sukaaa'),
    tx('no notes', 'udah, nggak ada revisi'),
    tx('you\'re getting so good at this', 'makin ke sini makin jago ih'),
    tx('screaming in the office bathroom rn', 'teriak di toilet kantor'),
    tx('hi from my lunch break 👋', 'halo dari jam makan siang 👋'),
    tx('drop the full version when', 'versi lengkapnya kapan kak'),
    tx('someone hire this person', 'tolong ada yang kasih kerjaan ke orang ini'),
    tx('this is going in the group chat', 'masuk grup nih'),
    tx('can\'t explain why i\'ve watched this account for 20 minutes', 'nggak ngerti kenapa gue udah 20 menit di akun ini'),
    tx('ignore the haters fr', 'nggak usah didengerin yang julid'),
    tx('ok this one is my favorite', 'fix ini favorit gue'),
    tx('my mom likes this. my MOM', 'nyokap gue ngelike ini. NYOKAP'),
    tx('so real for this', 'relate parah'),
    tx('teach me', 'ajarin dong kak'),
    tx('🔥🔥🔥', '🔥🔥🔥'),
    tx('wasn\'t gonna comment but. ok. wow', 'tadinya nggak mau komen tapi. ya udah. wow'),
  ],
  hater: [
    tx('who asked', 'siapa yang nanya'),
    tx('it\'s giving try-hard', 'effort banget ya, keliatan'),
    tx('mid. next', 'b aja. lanjut'),
    tx('ok and?', 'terus?'),
    tx('ratio', 'ratio'),
    tx('i\'ve seen this exact post like four times today', 'hari ini udah empat kali liat post kayak gini'),
    tx('why is this on my page', 'ngapain ini lewat di beranda gue'),
    tx('people really will like anything huh', 'apa aja di-like ya sekarang'),
    tx('unfollowed. telling you so you know', 'unfollow. sengaja bilang biar lo tau'),
    tx('my little cousin does this better', 'sepupu gue yang SD lebih jago'),
    tx('this could have been a draft', 'mending disimpen di draft aja'),
    tx('not me wasting my data on this', 'kuota gue kebuang buat ginian'),
    tx('be so for real right now', 'yang bener aja'),
    tx('the comments hyping this up are bots right', 'yang muji di sini bot semua kan'),
    tx('copied. i won\'t say from who', 'nyontek. dari siapa? cari sendiri'),
    tx('ok but why the face', 'tapi kenapa mukanya gitu'),
    tx('everyone\'s a creator now', 'semua orang jadi konten kreator sekarang'),
    tx('no offense but the lighting', 'bukan mau jahat ya, tapi lighting-nya'),
    tx('liked by mistake, taking it back', 'kepencet like, gue tarik lagi'),
    tx('can we bring back shame', 'rasa malu tolong dibalikin'),
    tx('y\'all are too nice in here', 'pada baik banget sih di sini'),
    tx('scrolling past this was my cardio', 'jempol gue olahraga ngelewatin ini'),
  ],
  bot: [
    tx('Nice Post!! Gain 10K Real Followers check bio 🔥🔥', 'Postingan bagus kak!! 10K followers aktif murah cek bio 🔥🔥'),
    tx('U WON!! 🎁 claim prize at link in bio', 'SELAMAT anda terpilih!! 🎁 klaim hadiah di link bio'),
    tx('great post! dm for collab $$$', 'Halo kak, minat kerja sama? DM ya $$$'),
    tx('Hello dear 🌹 i like your photo. Message me', 'Hai cantik/ganteng 🌹 boleh kenalan? chat aku'),
    tx('I was poor. Then Mr. Henderson taught me to trade 📈', 'Dulu saya susah. Berkat Pak Hendra sekarang bisa beli mobil 📈'),
    tx('Your account will be DELETED. Verify here now ⚠️', 'Akun anda akan DIHAPUS. Verifikasi di sini ⚠️'),
    tx('Work from home $400/day no skills needed ask me how', 'Kerja dari rumah 3jt/hari tanpa skill, tanya aku caranya'),
    tx('Wow amazing. wow amazing. wow amazing.', 'Mantap gan. mantap gan. mantap gan.'),
    tx('My friend this content is very quality 👍 visit my page', 'Kontennya berkualitas sekali 👍 mampir ke profil saya ya'),
  ],
};

/** Lines that are only true about the player: never under other creators' posts. */
export const ABOUT_PLAYER: { fan: string[]; hater: string[] } = {
  fan: [
    tx('been here since you had like 40 followers. so proud', 'gue di sini dari followers lo masih 40-an. bangga bgt'),
    tx('wait i know you from the yacht thing right? followed for this tho', 'eh lo yang di yacht itu kan? tapi gue follow gara-gara ini'),
    tx('you replied to me once and i still think about it', 'lo pernah bales komen gue sekali, masih gue inget'),
    tx('how are you not famous', 'kok lo belum terkenal sih'),
    tx('the glow up from the yacht to THIS', 'dari yacht ke SINI, glow up banget'),
  ],
  hater: [
    tx('the yacht was your peak', 'puncak karier lo tuh yang di yacht'),
    tx('idk who needs to hear this but get a job', 'maaf nih ya, coba cari kerja'),
    tx('used to like you before you got like this', 'dulu suka, sebelum lo jadi kayak gini'),
    tx('i give it two weeks', 'paling dua minggu lagi juga ilang'),
  ],
};

export type Situation = 'home' | 'food' | 'nature' | 'shopping' | 'quiet' | 'gym' | 'fancy' | 'video' | 'stream' | 'collab' | 'ad' | 'work' | 'milestone' | 'trend' | 'unboxing';

type Lines = { fan: string[]; hater: string[] };

export const SITUATIONS: Record<Situation, Lines> = {
  home: {
    fan: [
      tx('your place looks so cozy??', 'rumahnya nyaman banget keliatannya??'),
      tx('home posts are my favorite, more pls', 'post di rumah favorit gue, banyakin dong'),
      tx('zooming in on the shelf like a detective', 'gue zoom raknya kayak detektif'),
      tx('i can hear how quiet it is', 'tenangnya sampe kedengeran'),
    ],
    hater: [
      tx('nice wall', 'temboknya bagus'),
      tx('ok but clean your room', 'beresin kamarnya dulu coba'),
      tx('do you ever go outside', 'pernah keluar rumah nggak sih'),
    ],
  },
  food: {
    fan: [
      tx('it\'s 1am and now i\'m hungry thanks a lot', 'jam 1 pagi gue jadi laper, makasih ya'),
      tx('ok but what did you ORDER', 'spill pesen APA'),
      tx('take me with you next time i\'ll be normal', 'lain kali ajak gue, janji nggak malu-maluin'),
      tx('was it good?? be honest', 'enak nggak?? jujur'),
    ],
    hater: [
      tx('the food is getting cold for this', 'makanannya keburu dingin gara-gara foto'),
      tx('that place is so overrated', 'tempatnya overrated banget'),
      tx('just eat', 'tinggal makan aja'),
    ],
  },
  nature: {
    fan: [
      tx('the LIGHT', 'CAHAYANYA'),
      tx('i need to go outside immediately', 'fix gue harus keluar rumah sekarang'),
      tx('i can smell this picture (good)', 'fotonya kecium segernya'),
      tx('is it always this empty there?', 'di situ emang sepi gitu ya?'),
    ],
    hater: [
      tx('the view was fine without you in it', 'pemandangannya udah bagus, eh ada lo'),
      tx('went all the way out there to look at a phone', 'jauh-jauh ke situ buat main HP'),
      tx('hope you took your trash home', 'sampahnya dibawa pulang nggak tuh'),
    ],
  },
  shopping: {
    fan: [
      tx('did you BUY anything tho', 'jadi beli apa kak'),
      tx('my wallet just left the room', 'dompet gue langsung kabur'),
      tx('i worked there once, the mirrors are magic', 'gue pernah kerja di situ, kacanya emang nipu'),
      tx('haul when??', 'haul-nya kapan??'),
    ],
    hater: [
      tx('posing in a shop you didn\'t buy from', 'numpang foto doang, nggak beli'),
      tx('must be nice having money', 'enak ya banyak duit'),
      tx('the staff behind you 💀', 'muka mbaknya di belakang 💀'),
    ],
  },
  quiet: {
    fan: [
      tx('this is the calmest thing on my feed', 'paling adem di beranda gue'),
      tx('pretending this is me and not that i\'m failing two classes', 'anggap aja ini gue, bukan yang lagi remedial dua mapel'),
      tx('how did you take this without getting shushed', 'kok bisa foto di situ nggak ditegur'),
    ],
    hater: [
      tx('people are trying to concentrate in there', 'di situ orang lagi pada fokus lho'),
      tx('you did not read or look at one single thing', 'pasti nggak ada yang beneran dibaca atau diliat'),
    ],
  },
  gym: {
    fan: [
      tx('ok fine i\'ll go tomorrow', 'iya iya besok gue nge-gym'),
      tx('drop the routine', 'spill program latihannya'),
      tx('i got tired watching this', 'nontonnya aja gue ngos-ngosan'),
    ],
    hater: [
      tx('wipe the bench down after', 'alatnya dilap ya abis dipake'),
      tx('someone\'s waiting for that machine', 'ada yang ngantri alatnya tuh'),
      tx('all that filming, zero reps', 'rekaman mulu, latihannya kapan'),
    ],
  },
  fancy: {
    fan: [
      tx('you look like you own the building', 'auranya kayak yang punya gedung'),
      tx('are you even allowed up there', 'emang boleh ke situ?'),
    ],
    hater: [
      tx('they let anyone in now', 'sekarang siapa aja boleh masuk ya'),
      tx('bet you left right after the picture', 'abis foto langsung pulang pasti'),
      tx('rich people cosplay', 'cosplay orang kaya'),
    ],
  },
  video: {
    fan: [
      tx('watched it six times', 'udah gue tonton enam kali'),
      tx('the ENDING', 'ENDING-NYA'),
      tx('0:03 is so funny to me', 'detik ke-3 lucu banget sumpah'),
      tx('it loops so well i didn\'t notice', 'looping-nya mulus, gue nggak sadar'),
    ],
    hater: [
      tx('lost me in the first second', 'detik pertama udah males'),
      tx('that\'s it?', 'gitu doang?'),
      tx('i want my ten seconds back', 'balikin sepuluh detik gue'),
    ],
  },
  stream: {
    fan: [
      tx('chat was so unserious today i love it here', 'chat-nya kacau banget tadi, betah gue'),
      tx('missed it live, watching the replay with dinner', 'ketinggalan live-nya, nonton replay sambil makan'),
      tx('you read my message at the end!!', 'pesan gue dibaca pas terakhir!!'),
    ],
    hater: [
      tx('an hour of nothing', 'sejam nggak ngapa-ngapain'),
      tx('the mic was fighting for its life', 'mic-nya udah mau pensiun'),
      tx('four viewers and three were mods', 'yang nonton empat, tiganya admin'),
    ],
  },
  collab: {
    fan: [
      tx('MY TWO FAVORITES', 'DUA FAVORIT GUE'),
      tx('the crossover i didn\'t know i needed', 'nggak nyangka bakal ada kolab ini'),
      tx('do another one do another one', 'lagi dong lagi dong'),
      tx('are you two friends or??', 'ini temenan apa gimana??'),
    ],
    hater: [
      tx('one of you is carrying', 'yang satu doang yang kerja'),
      tx('came for the other one tbh', 'gue ke sini demi yang sebelah sih'),
      tx('clout chasing', 'pansos'),
    ],
  },
  ad: {
    fan: [
      tx('get that money!!', 'cuan terus kak!!'),
      tx('ok but is it actually good', 'tapi beneran bagus nggak kak'),
      tx('first ad i didn\'t skip', 'iklan pertama yang nggak gue skip'),
    ],
    hater: [
      tx('another ad', 'iklan lagi'),
      tx('blink twice if they\'re paying you', 'kedip dua kali kalo dibayar'),
      tx('you\'ve never used this in your life', 'pasti nggak pernah dipake'),
    ],
  },
  work: {
    fan: [
      tx('you served me today and you were so nice', 'tadi gue dilayanin sama lo, ramah banget'),
      tx('love that you still work a normal job', 'suka deh masih kerja biasa'),
      tx('hope they let you sit down', 'semoga dikasih duduk ya'),
    ],
    hater: [
      tx('so the influencer thing isn\'t paying', 'berarti jadi influencer belum cuan ya'),
      tx('your boss follows me btw', 'bos lo follow gue btw'),
    ],
  },
  milestone: {
    fan: [
      tx('DESERVED', 'PANTES BANGET'),
      tx('we did it (i liked every post)', 'kita berhasil (gue like semua post-nya)'),
      tx('crying like it\'s my own kid', 'terharu kayak anak sendiri'),
      tx('knew it from day one', 'udah tau dari awal'),
    ],
    hater: [tx('how many are bots tho', 'yang bot berapa tuh')],
  },
  trend: {
    fan: [
      tx('best one of this trend and i\'ve seen all of them', 'paling bagus dari semua yang ikut tren ini'),
      tx('ok NOW i get this trend', 'oh BARU ngerti gue sama tren ini'),
      tx('was waiting for you to do this one', 'udah nungguin lo ikutan'),
    ],
    hater: [
      tx('this trend is over', 'trennya udah basi'),
      tx('you too?', 'lo juga ikutan?'),
      tx('one original idea. i\'m begging', 'sekali aja punya ide sendiri. please'),
    ],
  },
  unboxing: {
    fan: [
      tx('the way i GASPED', 'gue sampe kaget beneran'),
      tx('i\'ve bought eleven and only ever got the duck', 'gue udah beli sebelas, dapetnya bebek mulu'),
      tx('open another one', 'buka lagi satu'),
    ],
    hater: [
      tx('gambling but cute', 'judi tapi lucu'),
      tx('that\'s going straight in a drawer', 'ujung-ujungnya masuk laci'),
    ],
  },
};

const PLACE_SITUATION: Partial<Record<LocationId, Situation>> = {
  home: 'home',
  park: 'nature', 'city-park': 'nature', 'public-park': 'nature', garden: 'nature', beach: 'nature', waterfront: 'nature', camping: 'nature',
  'cafe-terrace': 'food', 'night-market': 'food', cafe: 'food', restaurant: 'food', bakery: 'food', 'pizza-place': 'food',
  thrift: 'shopping', stores: 'shopping', 'shopping-mall': 'shopping', boutique: 'shopping', 'furniture-store': 'shopping', 'electronics-store': 'shopping',
  library: 'quiet', museum: 'quiet',
  gym: 'gym',
  rooftop: 'fancy', 'hotel-lobby': 'fancy', landmark: 'fancy',
};

/** What a post is, as far as its commenters can see. */
export type CommentContext = { kind?: string; actionId?: string; at?: string; trendTag?: string; ad?: boolean; /** The player's own post. */ player?: boolean; /** News of a new tier. */ milestone?: boolean };

/** The situations whose lines make sense under this post. */
export function situationsFor(c: CommentContext): Situation[] {
  const out: Situation[] = [];
  if (c.milestone) return ['milestone'];
  if (c.kind === 'work') return ['work'];
  if (c.kind === 'event') return [];
  if (c.kind === 'stream') out.push('stream');
  if (c.kind === 'video') out.push('video');
  if (c.actionId === 'collab') out.push('collab');
  if (c.actionId === 'unboxing') out.push('unboxing');
  if (c.ad || c.kind === 'sponsored') out.push('ad');
  if (c.trendTag) out.push('trend');
  const place = PLACE_SITUATION[c.at as LocationId];
  if (place) out.push(place);
  return out;
}

/** The right moderation move for each kind (placeholder scoring for the mini-game). */
export const BEST_MOVE: Record<CommentKind, 'Block' | 'Reply' | 'Like'> = { fan: 'Like', hater: 'Reply', bot: 'Block' };
