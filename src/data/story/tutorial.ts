// ─────────────────────────────────────────────────────────────
// BRIAN'S TUTORIAL (M13, plan step 4): the steps of days 1 to 5, in order.
// ADR-106: one new thing a day, the day it opens (config/openingConfig.ts OPENING_DAYS):
// 1 a post, a job, the night · 2 goals and clothes · 3 the Map · 4 other creators · 5 hangouts.
// Text and targets only; game/tutorial.ts moves from step to step.
//
//   lines     – Brian's run when the step starts (at most 5, ~110 characters each)
//   tips      – the TipStrip while the player does the thing; `at` names the pointer target it sits by
//   pointer   – data-tut targets, in the order the pointer visits them. The deepest one on screen is lit; everything else is
//               dark and can't be tapped (ADR-091), so start each list with a target that is always there (nav.…)
//   after     – a run when the step is done (D1-5's "Stars = …", D1-8, D5's)
//   replies   – reply buttons on the run's last line
//   done      – the signal that finishes the step (see SIGNALS in game/tutorial.ts)
//
// Faces are rig expressions (data/character.ts EXPRESSIONS); unset = 'smile'.
// Tokens: {player.handle}, {rival}, {rival.handle}, {player.she}…, {yacht}.
//
// SAFE TO EDIT: any line (English first, then Indonesian; Brian says aku/kamu).
// One line per stop: a step with several pointer targets gives each its own
// tip (`at`), so Brian never repeats himself as the player moves on.
// Ids, `done` and `pointer` are read by code: change them with the developer.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';

export type TutorialStepId =
  | 'd1.wake' | 'd1.bar' | 'd1.action' | 'd1.firstPost' | 'd1.composer' | 'd1.minigame' | 'd1.flaunt' | 'd1.reading'
  | 'd1.job' | 'd1.card' | 'd1.free' | 'd1.night' | 'd1.tally'
  | 'd2.goals' | 'd2.gift' | 'd2.free' | 'd3.map' | 'd3.free' | 'd4.follow' | 'd4.free' | 'd4.invite'
  | 'd5.hangout' | 'd5.notBooked' | 'd5.letGo' | 'd5.chapter';

export type BrianLine = { text: string; face?: string };
export type TipLine = { text: string; at?: string };
export type DialogueReply = { id: string; label: string; answer?: string };

export type TutorialStep = {
  id: TutorialStepId;
  day: 1 | 2 | 3 | 4 | 5;
  /** A short name for Settings › Guide. */
  title: string;
  lines: BrianLine[];
  /** Replaces line 1 when the player skipped the cold open (D1-1). */
  skippedFirst?: BrianLine;
  replies?: DialogueReply[];
  tips?: TipLine[];
  pointer?: string[];
  after?: BrianLine[];
  done: string;
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  // ── Day 1 ──
  {
    id: 'd1.wake', day: 1, title: tx('Wake up', 'Bangun'), done: 'reply',
    lines: [
      { text: tx('You\'re awake! You slept for eleven hours.', 'Kamu sudah bangun! Kamu tidur sebelas jam, loh.'), face: 'shocked' },
      { text: tx('The video has 40 million views. Everybody knows your face, but nobody knows your name.', 'Videonya sudah ditonton 40 juta kali. Semua orang kenal wajahmu, tapi enggak ada yang tahu namamu.') },
      { text: tx('{rival.handle} posted it without tagging you and got 10K new followers.', '{rival.handle} memposting video itu tanpa men-tag kamu, dan dapat 10K followers baru.'), face: 'bored' },
      { text: tx('Let\'s make your own post and get you some followers. Ready to start?', 'Ayo buat post-mu sendiri supaya followers-mu bertambah. Siap mulai?'), face: 'happy' },
    ],
    skippedFirst: { text: tx('Morning! Last night you spilled champagne on Royale and got thrown off the yacht. Someone filmed it.', 'Pagi! Semalam kamu menumpahkan sampanye ke Royale dan dilempar dari yacht. Ada yang merekamnya.') },
    replies: [{ id: 'go', label: tx('Let\'s do it.', 'Ayo mulai!') }, { id: 'sleep', label: tx('Can I go back to sleep?', 'Boleh tidur lagi?'), answer: tx('You can sleep tonight. Let\'s start your first day.', 'Tidurnya nanti malam saja, ya. Ayo mulai hari pertamamu.') }],
  },
  {
    // v0.9 (ADR-098): the numbers at the top, with the bubble's Next. ADR-106: only the two that matter today; Heat waits for the night.
    id: 'd1.bar', day: 1, title: tx('Your numbers', 'Angka-angkamu'), done: 'bar',
    pointer: ['status.followers', 'status.cash'],
    lines: [],
    tips: [
      { at: 'status.followers', text: tx('These are your followers, the people who see your posts. More followers get you better jobs and deals.', 'Ini followers-mu, orang yang melihat post-mu. Makin banyak followers, makin bagus pekerjaan dan tawaranmu.') },
      { at: 'status.cash', text: tx('This is your cash. You pay for food and the bus every day, so don\'t let it run out.', 'Ini uangmu. Tiap hari kamu bayar makan dan bus, jadi jangan sampai habis, ya.') },
    ],
  },
  {
    id: 'd1.action', day: 1, title: tx('Your day', 'Harimu'), done: 'open:action', pointer: ['nav.action'],
    lines: [],
    tips: [
      { at: 'nav.action', text: tx('Tap Action to choose what to do first. A day has four slots, and you do one thing in each.', 'Ketuk Action untuk memilih kegiatan pertamamu. Satu hari punya empat slot, dan tiap slot untuk satu kegiatan.') },
    ],
  },
  {
    id: 'd1.firstPost', day: 1, title: tx('Your first post', 'Post pertamamu'), done: 'open:composer', pointer: ['nav.action', 'action.tab.content', 'action.content.photo'],
    lines: [],
    tips: [
      { at: 'nav.action', text: tx('Tap Action to make your first post.', 'Ketuk Action untuk membuat post pertamamu.') },
      { at: 'action.tab.content', text: tx('Tap Content to see what you can post.', 'Ketuk Konten untuk melihat apa saja yang bisa kamu posting.') },
      { at: 'action.content.photo', text: tx('Tap Photo. It\'s the easiest post to make.', 'Ketuk Foto. Itu post yang paling mudah.') },
    ],
  },
  {
    id: 'd1.composer', day: 1, title: tx('Making a post', 'Membuat post'), done: 'create', pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.place', 'composer.pose', 'composer.face', 'composer.create'],
    lines: [],
    tips: [
      { at: 'nav.action', text: tx('Tap Action to finish your photo.', 'Ketuk Action untuk menyelesaikan fotomu.') },
      { at: 'action.content.photo', text: tx('Tap Photo to continue.', 'Ketuk Foto untuk lanjut.') },
      { at: 'composer.place', text: tx('Pick a place for your photo. The dark ones open later.', 'Pilih tempat untuk fotomu. Tempat yang gelap terbuka nanti.') },
      { at: 'composer.pose', text: tx('Pick a pose for your photo.', 'Pilih pose untuk fotomu.') },
      { at: 'composer.face', text: tx('Pick a face for your photo. Any of them works.', 'Pilih ekspresi wajahmu. Yang mana saja boleh, kok.') },
      { at: 'composer.create', text: tx('Tap Create to make your post.', 'Ketuk Buat untuk membuat post-mu.') },
    ],
  },
  {
    id: 'd1.minigame', day: 1, title: tx('The mini-game', 'Mini-game'), done: 'result', pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.create'],
    // Only seen after backing out of the mini-game: the way back in.
    lines: [{ text: tx('Read the rule, then play. You can\'t fail, and playing well earns you more.', 'Baca aturannya, lalu main. Kamu enggak bisa gagal, dan makin bagus mainmu, makin besar hasilnya.') }],
    tips: [
      { at: 'nav.action', text: tx('Tap Action to go back to your photo.', 'Ketuk Action untuk kembali ke fotomu.') },
      { at: 'action.content.photo', text: tx('Tap Photo to continue.', 'Ketuk Foto untuk lanjut.') },
      { at: 'composer.create', text: tx('Tap Create to start the mini-game.', 'Ketuk Buat untuk memulai mini-game.') },
    ],
    after: [{ text: tx('More stars mean a better result. Auto-post skips the mini-game, but you get less.', 'Makin banyak bintang, makin bagus hasilnya. Auto-post melewati mini-game, tapi hasilnya lebih sedikit.') }],
  },
  {
    id: 'd1.flaunt', day: 1, title: tx('It\'s up', 'Sudah tayang'), done: 'open:flaunt', pointer: ['nav.flaunt'],
    lines: [{ text: tx('Your post is on Flaunt! Let\'s look at your likes and comments.', 'Post-mu sudah ada di Flaunt! Ayo lihat likes dan komentarnya.'), face: 'delighted' }],
    tips: [
      { at: 'nav.flaunt', text: tx('Tap Flaunt to see your post.', 'Ketuk Flaunt untuk melihat post-mu.') },
    ],
  },
  {
    id: 'd1.reading', day: 1, title: tx('Reading Flaunt', 'Membaca Flaunt'), done: 'close:flaunt', pointer: ['nav.flaunt', 'panel.close'],
    lines: [{ text: tx('Fans, haters and bots will comment on your posts. You\'ll answer them tonight.', 'Post-mu akan dikomentari fans, haters, dan bot. Kamu balas mereka nanti malam, ya.') }],
    tips: [
      { at: 'nav.flaunt', text: tx('Tap Flaunt to see your post again.', 'Ketuk Flaunt untuk melihat post-mu lagi.') },
      { at: 'panel.close', text: tx('Tap here to close Flaunt when you\'re done.', 'Ketuk di sini untuk menutup Flaunt kalau sudah selesai.') },
    ],
  },
  {
    id: 'd1.job', day: 1, title: tx('Your first job', 'Pekerjaan pertamamu'), done: 'job', pointer: ['nav.action', 'action.tab.jobs', 'action.job.first', 'action.job.go'],
    lines: [
      { text: tx('Posts don\'t pay much yet, so let\'s find you a job for this afternoon.', 'Post belum menghasilkan banyak uang, jadi ayo cari pekerjaan untuk siang ini.') },
    ],
    tips: [
      { at: 'nav.action', text: tx('Tap Action to find a job.', 'Ketuk Action untuk mencari pekerjaan.') },
      { at: 'action.tab.jobs', text: tx('Tap Jobs. A job uses one slot and pays you money.', 'Ketuk Kerja. Satu pekerjaan memakai satu slot, dan kamu dibayar.') },
      { at: 'action.job.first', text: tx('Tap this job. You don\'t need any experience.', 'Ketuk pekerjaan ini. Enggak perlu pengalaman, kok.') },
      { at: 'action.job.go', text: tx('Tap Manual to play a mini-game and earn more. Automatic is faster but pays less.', 'Ketuk Manual untuk main mini-game dan dibayar lebih. Otomatis lebih cepat, tapi bayarannya lebih kecil.') },
    ],
  },
  {
    id: 'd1.card', day: 1, title: tx('A story card', 'Kartu cerita'), done: 'card',
    lines: [],
    tips: [{ text: tx('Your shift is done! Tap Continue to see who wants to talk to you.', 'Shift-mu selesai! Ketuk Lanjut untuk melihat siapa yang mau bicara denganmu.') }],
  },
  {
    id: 'd1.free', day: 1, title: tx('A free slot', 'Slot bebas'), done: 'slot',
    lines: [{ text: tx('You choose what to do now: post again, work another shift, or rest.', 'Sekarang kamu bebas memilih: posting lagi, ambil shift lagi, atau istirahat.') }],
  },
  {
    id: 'd1.night', day: 1, title: tx('Night', 'Malam'), done: 'moderated', pointer: ['day.moderate'],
    lines: [
      { text: tx('Answer your comments before bed to keep your Heat low. Heat shows how much trouble you\'re in.', 'Balas komentarmu sebelum tidur supaya Heat tetap rendah. Heat menunjukkan seberapa gawat situasimu.') },
      { text: tx('Like the fans, reply to the haters and block the bots. Some haters become fans when you reply.', 'Beri like ke fans, balas haters, dan blokir bot. Sebagian haters jadi fans kalau kamu balas.') },
    ],
    tips: [{ at: 'day.moderate', text: tx('Tap here to answer your comments. Automatic is faster but does less.', 'Ketuk di sini untuk membalas komentarmu. Otomatis lebih cepat, tapi hasilnya lebih sedikit.') }],
  },
  {
    id: 'd1.tally', day: 1, title: tx('The tally', 'Rekap hari ini'), done: 'day',
    lines: [],
    tips: [
      { at: 'tally.followers', text: tx('These are the followers you gained and lost today.', 'Ini followers yang bertambah dan berkurang hari ini.') },
      { at: 'tally.cash', text: tx('This is the money you made today, minus your living costs. Keep your cash above zero.', 'Ini penghasilanmu hari ini, dikurangi biaya hidup. Jaga uangmu tetap di atas nol, ya.') },
      { at: 'tally.heat', text: tx('This is your Heat. When it\'s high, bad things happen more often.', 'Ini Heat-mu. Kalau tinggi, hal buruk lebih sering terjadi.') },
    ],
    after: [{ text: tx('You finished your first day, and I\'m proud of you! Sleep now, and tomorrow I\'ll find you dry clothes.', 'Hari pertamamu selesai, dan aku bangga sama kamu! Tidur dulu, ya. Besok aku carikan baju kering.'), face: 'happy' }],
  },

  // ── Day 2: goals and clothes ──
  {
    id: 'd2.goals', day: 2, title: tx('Goals', 'Target'), done: 'close:goals', pointer: ['status.menu', 'status.goals', 'panel.close'],
    lines: [{ text: tx('Morning! I made you a list of goals, so you always know what to do next.', 'Pagi! Aku buat daftar target untukmu, jadi kamu selalu tahu harus apa berikutnya.'), face: 'happy' }],
    tips: [
      { at: 'status.menu', text: tx('Tap Menu to find your goals.', 'Ketuk Menu untuk melihat targetmu.') },
      { at: 'status.goals', text: tx('Tap Goals. You get a reward for each goal you finish.', 'Ketuk Target. Kamu dapat hadiah untuk tiap target yang selesai.') },
      { at: 'panel.close', text: tx('Read your goals, then tap here to close them.', 'Baca targetmu, lalu ketuk di sini untuk menutupnya.') },
    ],
  },
  {
    id: 'd2.gift', day: 2, title: tx('A gift', 'Hadiah'), done: 'giftWorn', pointer: ['studio.character', 'style.gift.slot', 'style.gift'],
    lines: [
      { text: tx('I promised you dry clothes, so I went to the thrift shop this morning.', 'Aku sudah janji mencarikan baju kering, jadi tadi pagi aku ke toko thrift.') },
      { text: tx('I bought you something to wear. Let\'s put it on!', 'Aku belikan kamu baju. Yuk, dipakai!'), face: 'smug' },
    ],
    tips: [
      { at: 'studio.character', text: tx('Tap your character to change clothes.', 'Ketuk karaktermu untuk ganti baju.') },
      { at: 'style.gift.slot', text: tx('Tap this section. Your gift is inside.', 'Ketuk bagian ini. Hadiahmu ada di dalamnya.') },
      { at: 'style.gift', text: tx('Tap your gift to put it on.', 'Ketuk hadiahmu untuk memakainya.') },
      { at: 'style.wardrobe', text: tx('All your clothes are here. You can buy more in the clothing store.', 'Semua bajumu ada di sini. Kamu bisa beli lagi di toko baju.') },
    ],
  },
  {
    id: 'd2.free', day: 2, title: tx('Your day', 'Harimu'), done: 'tally',
    lines: [{ text: tx('The rest of today is yours. You can now also choose your outfit and vibe when you make a post.', 'Sisa hari ini bebas untukmu. Sekarang kamu juga bisa memilih outfit dan nada saat membuat post.') }],
  },

  // ── Day 3: the town ──
  {
    id: 'd3.map', day: 3, title: tx('The Map', 'Map'), done: 'close:store:clothing', pointer: ['nav.map', 'map.clothing', 'map.chip.clothing', 'store.close'],
    lines: [{ text: tx('Morning! Let\'s look around town today. It\'s free and doesn\'t use a slot.', 'Pagi! Hari ini ayo lihat-lihat kota. Gratis dan enggak memakai slot, kok.') }],
    tips: [
      { at: 'nav.map', text: tx('Tap Map to see the town.', 'Ketuk Map untuk melihat kota.') },
      { at: 'map.clothing', text: tx('Tap the clothing store to go in.', 'Ketuk toko baju untuk masuk.') },
      { at: 'map.chip.clothing', text: tx('Tap the clothing store to go in.', 'Ketuk toko baju untuk masuk.') },
      { at: 'store.close', text: tx('Basic clothes are fine for now. Better ones help your posts but cost more. Tap here to close the store.', 'Untuk sekarang, baju Basic cukup. Yang lebih bagus membantu post-mu, tapi lebih mahal. Ketuk di sini untuk menutup toko.') },
    ],
  },
  {
    id: 'd3.free', day: 3, title: tx('Your day', 'Harimu'), done: 'tally',
    lines: [{ text: tx('That\'s all for today. The other shops open later.', 'Cukup dulu untuk hari ini. Toko lain terbuka nanti, ya.') }],
  },

  // ── Day 4: other people ──
  {
    id: 'd4.follow', day: 4, title: tx('Following people', 'Follow kreator'), done: 'follow2', pointer: ['nav.flaunt', 'flaunt.tab.discover', 'flaunt.follow'],
    lines: [
      { text: tx('Flaunt is more fun with other people, so let\'s follow some.', 'Flaunt lebih seru kalau ada orang lain, jadi ayo follow beberapa orang.') },
      { text: tx('Follow two creators. If they follow you back, you\'re mutuals and you like each other\'s posts.', 'Follow dua kreator. Kalau mereka follow balik, kalian jadi mutual dan saling memberi like.') },
    ],
    tips: [
      { at: 'nav.flaunt', text: tx('Tap Flaunt to find other creators.', 'Ketuk Flaunt untuk mencari kreator lain.') },
      { at: 'flaunt.tab.discover', text: tx('Tap Discover to see new people.', 'Ketuk Jelajahi untuk melihat orang baru.') },
      { at: 'flaunt.follow', text: tx('Tap Follow on both creators.', 'Ketuk Follow di kedua kreator ini.') },
    ],
  },
  {
    id: 'd4.free', day: 4, title: tx('Your day', 'Harimu'), done: 'tally',
    lines: [{ text: tx('The rest of today is yours. I have to go to work now.', 'Sisa hari ini bebas untukmu. Aku harus berangkat kerja, ya.') }],
  },
  {
    id: 'd4.invite', day: 4, title: tx('An invite', 'Ajakan'), done: 'inviteReply', pointer: ['nav.flaunt', 'flaunt.tab.inbox', 'inbox.thread', 'inbox.reply'],
    lines: [],
    tips: [
      { at: 'nav.flaunt', text: tx('I sent you a message. Tap Flaunt to read it.', 'Aku kirim pesan untukmu. Ketuk Flaunt untuk membacanya.') },
      { at: 'flaunt.tab.inbox', text: tx('Tap Inbox to see your messages.', 'Ketuk Inbox untuk melihat pesanmu.') },
      { at: 'inbox.thread', text: tx('Tap my message to open it.', 'Ketuk pesanku untuk membukanya.') },
      { at: 'inbox.reply', text: tx('Pick an answer. It\'s okay to say no.', 'Pilih jawabanmu. Menolak juga boleh, kok.') },
    ],
  },

  // ── Day 5: hangouts, then let go ──
  {
    id: 'd5.hangout', day: 5, title: tx('Hanging out', 'Nongkrong'), done: 'hangout', pointer: ['nav.action', 'action.tab.hangouts', 'action.hangout.booked', 'action.hangout.spot'],
    lines: [{ text: tx('It\'s park day! A hangout uses one slot, but it lowers your Heat and brings us closer.', 'Hari ini kita ke taman! Nongkrong memakai satu slot, tapi Heat-mu turun dan kita makin dekat.') }],
    tips: [
      { at: 'nav.action', text: tx('Tap Action to start the hangout.', 'Ketuk Action untuk mulai nongkrong.') },
      { at: 'action.tab.hangouts', text: tx('Tap Hangouts.', 'Ketuk Nongkrong.') },
      { at: 'action.hangout.booked', text: tx('Tap me. You\'re hanging out with me today.', 'Ketuk aku. Hari ini kamu nongkrong denganku.') },
      { at: 'action.hangout.spot', text: tx('Tap the park. We\'re meeting there.', 'Ketuk taman. Kita ketemu di sana, ya.') },
    ],
    after: [{ text: tx('That was fun! Your Heat went down and we got closer.', 'Tadi seru! Heat-mu turun dan kita makin dekat.'), face: 'happy' }],
  },
  {
    id: 'd5.notBooked', day: 5, title: tx('Hanging out', 'Nongkrong'), done: 'open:hangouts', pointer: ['nav.action', 'action.tab.hangouts'],
    lines: [{ text: tx('Try a hangout when you need a break. It lowers your Heat and brings you closer to someone.', 'Coba nongkrong kalau kamu butuh istirahat. Heat-mu turun dan kamu makin dekat dengan seseorang.') }],
    tips: [
      { at: 'nav.action', text: tx('Tap Action to find Hangouts.', 'Ketuk Action untuk mencari Nongkrong.') },
      { at: 'action.tab.hangouts', text: tx('Tap Hangouts to see who you can meet.', 'Ketuk Nongkrong untuk melihat siapa yang bisa kamu temui.') },
    ],
  },
  {
    id: 'd5.letGo', day: 5, title: tx('On your own', 'Giliranmu'), done: 'run',
    lines: [{ text: tx('You know the basics now! New things open one at a time, and Goals shows you what to do next.', 'Kamu sudah tahu dasarnya! Hal baru terbuka satu per satu, dan Target menunjukkan langkah berikutnya.') }],
  },
  {
    id: 'd5.chapter', day: 5, title: tx('Chapter 1', 'Bab 1'), done: 'chapter',
    lines: [],
  },
];

/** Said when something else is in front of the step's target and has to be closed first. */
export const CLOSE_FIRST = tx('Close this first.', 'Tutup ini dulu, ya.');

export function findTutorialStep(id: string): TutorialStep | undefined {
  return TUTORIAL_STEPS.find((s) => s.id === id);
}

/** Brian's invite on day 4 (once D2-6): a park walk on day 5. */
export const TUTORIAL_INVITE = {
  spot: 'park',
  text: tx('want to walk in the park with me tomorrow? it\'s free', 'besok mau jalan ke taman sama aku enggak? gratis kok'),
  replies: [
    { id: 'in', label: tx('I\'m in', 'Ikut!'), answer: tx('great! i\'m bringing pastries', 'asik! aku bawa kue ya'), book: true },
    { id: 'notTomorrow', label: tx('Not tomorrow', 'Jangan besok'), answer: tx('ok! we can go another time', 'oke! kapan-kapan aja ya') },
  ],
};

/** The scripted first comments on the player's first post (D1-6); they replace the first generated ones. */
export const FIRST_POST_COMMENTS = [
  { author: '@just.a.stranger', kind: 'fan' as const, text: tx('WAIT is this {yacht}?? 😭😭', 'BENTAR ini {yacht} bukan sih?? 😭😭') },
  { author: '@grow.fast.now', kind: 'bot' as const, text: tx('10K followers, check bio', '10K followers murah kak, cek bio') },
];

/** The day-2 gift (D2-2, decision 6): one Basic piece for each body, "from the thrift shop". PLACEHOLDER picks. */
export const TUTORIAL_GIFT: Record<string, string> = { feminine: 'sundress', masculine: 'cardigan-vest', neutral: 'hoodie' };

/** {yacht}: what the internet calls the player, the same for everybody (ADR-105). */
export const YACHT_NAME = tx('Yacht Waiter', 'Pelayan Yacht');
