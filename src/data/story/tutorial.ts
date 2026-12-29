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
      { text: tx('You\'re awake! You slept for eleven hours, so I kept checking on you.', 'Akhirnya kamu bangun! Kamu tidur sebelas jam, jadi aku bolak-balik mengecek kamu.'), face: 'shocked' },
      { text: tx('The video has 40 million views. Everybody knows your face, but nobody knows your name.', 'Videonya sudah ditonton 40 juta kali! Semua orang kenal wajahmu, tapi enggak ada yang tahu namamu.') },
      { text: tx('{rival.handle} posted it without tagging you, and got 10K new followers from it.', '{rival.handle} memposting video itu tanpa men-tag kamu, dan langsung dapat 10K followers baru.'), face: 'bored' },
      { text: tx('So let\'s post something of your own and get you some followers. Ready to start today?', 'Jadi, ayo posting karyamu sendiri dan kumpulkan followers-mu! Siap mulai hari ini?'), face: 'happy' },
    ],
    skippedFirst: { text: tx('Morning, sunshine. Quick recap: you spilled champagne on Royale, got thrown off the yacht, and someone filmed it.', 'Pagi! Singkatnya begini: kamu menumpahkan sampanye ke Royale, dilempar dari yacht, dan ada yang merekamnya.') },
    replies: [{ id: 'go', label: tx('Let\'s do it.', 'Ayo mulai!') }, { id: 'sleep', label: tx('Can I go back to sleep?', 'Boleh tidur lagi?'), answer: tx('You can sleep tonight. Let\'s get up and start your first day.', 'Tidurnya nanti malam saja, ya. Ayo bangun, kita mulai hari pertamamu!') }],
  },
  {
    // v0.9 (ADR-098): the numbers at the top, with the bubble's Next. ADR-106: only the two that matter today; Heat waits for the night.
    id: 'd1.bar', day: 1, title: tx('Your numbers', 'Angka-angkamu'), done: 'bar',
    pointer: ['status.followers', 'status.cash'],
    lines: [],
    tips: [
      { at: 'status.followers', text: tx('These are your followers: the people who see your posts. More followers open better jobs and deals.', 'Ini followers-mu, orang-orang yang melihat post-mu. Makin banyak, makin bagus pekerjaan dan tawaran yang terbuka!') },
      { at: 'status.cash', text: tx('This is your cash. Food and the bus cost a little every day, so don\'t let it run out.', 'Ini uangmu. Makan dan ongkos bus butuh sedikit biaya tiap hari, jadi jangan sampai habis, ya!') },
    ],
  },
  {
    id: 'd1.action', day: 1, title: tx('Your day', 'Harimu'), done: 'open:action', pointer: ['nav.action'],
    lines: [],
    tips: [
      { at: 'nav.action', text: tx('A day has four parts, and you do one thing in each. Tap Action to choose the first one.', 'Satu hari punya empat bagian, dan tiap bagian untuk satu kegiatan. Ketuk Action untuk memilih yang pertama!') },
    ],
  },
  {
    id: 'd1.firstPost', day: 1, title: tx('Your first post', 'Post pertamamu'), done: 'open:composer', pointer: ['nav.action', 'action.tab.content', 'action.content.photo'],
    lines: [],
    tips: [
      { at: 'nav.action', text: tx('Open Action to make a post.', 'Buka Action untuk membuat post.') },
      { at: 'action.tab.content', text: tx('Open Content. Everything you can post is here.', 'Buka Konten. Semua yang bisa kamu posting ada di sini.') },
      { at: 'action.content.photo', text: tx('Posts bring you followers. Tap Photo, it\'s the easiest one.', 'Post menambah followers-mu. Ketuk Foto, itu yang paling mudah, kok!') },
    ],
  },
  {
    id: 'd1.composer', day: 1, title: tx('Making a post', 'Membuat post'), done: 'create', pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.place', 'composer.pose', 'composer.face', 'composer.create'],
    lines: [],
    tips: [
      { at: 'nav.action', text: tx('Open Action again to finish your photo.', 'Buka Action lagi untuk menyelesaikan fotomu.') },
      { at: 'action.content.photo', text: tx('Tap Photo to continue.', 'Ketuk Foto untuk lanjut.') },
      { at: 'composer.place', text: tx('Pick where you take the photo. Home is fine for your first one. The dark places open later.', 'Pilih tempat fotonya. Untuk yang pertama, di rumah juga bagus, kok. Tempat yang masih gelap akan terbuka nanti.') },
      { at: 'composer.pose', text: tx('Pick a pose. Each card shows how you\'ll stand in the photo.', 'Pilih pose. Tiap kartu menunjukkan gayamu di foto nanti.') },
      { at: 'composer.face', text: tx('Now pick a facial expression. Any of them works.', 'Sekarang pilih ekspresi wajahmu. Yang mana saja boleh!') },
      { at: 'composer.create', text: tx('Your post is ready. Tap Create to make it.', 'Post-mu sudah siap! Ketuk Buat untuk membuatnya.') },
    ],
  },
  {
    id: 'd1.minigame', day: 1, title: tx('The mini-game', 'Mini-game'), done: 'result', pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.create'],
    // Only seen after backing out of the mini-game: the way back in.
    lines: [{ text: tx('Read the rule, then play. You can\'t fail, and playing well earns you more.', 'Baca aturannya, lalu mainkan. Kamu enggak bisa gagal, kok! Makin bagus permainanmu, makin besar hasilnya.') }],
    tips: [
      { at: 'nav.action', text: tx('Open Action to go back to your photo.', 'Buka Action untuk kembali ke fotomu.') },
      { at: 'action.content.photo', text: tx('Tap Photo to continue.', 'Ketuk Foto untuk lanjut.') },
      { at: 'composer.create', text: tx('Tap Create to start the mini-game.', 'Ketuk Buat untuk memulai mini-game.') },
    ],
    after: [{ text: tx('More stars mean a better result. Auto-post skips the mini-game, but earns you less.', 'Makin banyak bintang, makin bagus hasilnya! Auto-post melewati mini-game, tapi hasilnya lebih sedikit.') }],
  },
  {
    id: 'd1.flaunt', day: 1, title: tx('It\'s up', 'Sudah tayang'), done: 'open:flaunt', pointer: ['nav.flaunt'],
    lines: [{ text: tx('Your post is up on Flaunt! Open it to see your likes and comments.', 'Post-mu sudah tayang di Flaunt! Buka, yuk, dan lihat likes serta komentarnya.'), face: 'delighted' }],
    tips: [
      { at: 'nav.flaunt', text: tx('Tap Flaunt to see your post.', 'Ketuk Flaunt untuk melihat post-mu.') },
    ],
  },
  {
    id: 'd1.reading', day: 1, title: tx('Reading Flaunt', 'Membaca Flaunt'), done: 'close:flaunt', pointer: ['nav.flaunt', 'panel.close'],
    lines: [{ text: tx('Fans, haters and bots will comment on your posts. You\'ll answer them tonight.', 'Post-mu akan dikomentari fans, haters, dan bot. Nanti malam kita balas, ya!') }],
    tips: [
      { at: 'nav.flaunt', text: tx('Open Flaunt to look at your post again.', 'Buka Flaunt untuk melihat post-mu lagi.') },
      { at: 'panel.close', text: tx('When you\'re done looking, close Flaunt here.', 'Kalau sudah selesai melihat, tutup Flaunt di sini.') },
    ],
  },
  {
    id: 'd1.job', day: 1, title: tx('Your first job', 'Pekerjaan pertamamu'), done: 'job', pointer: ['nav.action', 'action.tab.jobs', 'action.job.first', 'action.job.go'],
    lines: [
      { text: tx('Posts don\'t pay much yet, so let\'s find you a job for this afternoon.', 'Uang dari post belum banyak, jadi ayo cari pekerjaan untuk siang ini!') },
    ],
    tips: [
      { at: 'nav.action', text: tx('Open Action to find a job.', 'Buka Action untuk mencari pekerjaan.') },
      { at: 'action.tab.jobs', text: tx('Open Jobs. A job takes a slot and pays you money.', 'Buka Kerja. Satu pekerjaan memakai satu slot, dan kamu dibayar!') },
      { at: 'action.job.first', text: tx('Pick this one. You don\'t need any experience for it.', 'Pilih yang ini. Enggak perlu pengalaman, kok.') },
      { at: 'action.job.go', text: tx('Manual lets you play a mini-game for more pay. Automatic is quicker but pays less.', 'Manual berarti kamu main mini-game dan dibayar lebih. Otomatis lebih cepat, tapi bayarannya lebih kecil.') },
    ],
  },
  {
    id: 'd1.card', day: 1, title: tx('A story card', 'Kartu cerita'), done: 'card',
    lines: [],
    tips: [{ text: tx('Your shift is done! Tap Continue. Someone wants to talk to you.', 'Shift-mu selesai! Ketuk Lanjut, ya. Ada yang ingin bicara denganmu.') }],
  },
  {
    id: 'd1.free', day: 1, title: tx('A free slot', 'Slot bebas'), done: 'slot',
    lines: [{ text: tx('You choose what to do with this slot: post again, work another shift, or rest.', 'Slot ini bebas kamu pakai untuk apa saja: posting lagi, ambil shift lagi, atau istirahat.') }],
  },
  {
    id: 'd1.night', day: 1, title: tx('Night', 'Malam'), done: 'moderated', pointer: ['day.moderate'],
    lines: [
      { text: tx('Before bed, answer your comments. That keeps your Heat low. Heat shows how much trouble you\'re in.', 'Sebelum tidur, balas komentarmu, ya. Itu menjaga Heat tetap rendah. Heat menunjukkan seberapa gawat situasimu.') },
      { text: tx('Like fans, reply to every hater to win some of them over, and block only the bots.', 'Beri like ke fans, balas semua hater supaya sebagian luluh, dan blokir bot saja.') },
    ],
    tips: [{ at: 'day.moderate', text: tx('Tap Moderate to start. Automatic works too, but does less.', 'Ketuk Moderasi untuk mulai. Otomatis juga bisa, tapi hasilnya lebih sedikit.') }],
  },
  {
    id: 'd1.tally', day: 1, title: tx('The tally', 'Rekap hari ini'), done: 'day',
    lines: [],
    tips: [
      { at: 'tally.followers', text: tx('These are the followers you gained and lost today.', 'Ini followers yang datang dan pergi hari ini.') },
      { at: 'tally.cash', text: tx('This is what you earned today, minus your living costs. Try to keep your cash above zero.', 'Ini penghasilanmu hari ini, dikurangi biaya hidup. Usahakan uangmu tetap di atas nol, ya!') },
      { at: 'tally.heat', text: tx('This is your Heat. The higher it is, the more likely something bad happens.', 'Ini Heat-mu. Makin tinggi, makin besar kemungkinan hal buruk terjadi.') },
    ],
    after: [{ text: tx('You finished your first day, and I\'m proud of you. Get some sleep. Tomorrow I\'ll find you dry clothes.', 'Hari pertamamu selesai, dan aku bangga sama kamu! Tidur dulu, ya. Besok aku carikan baju kering.'), face: 'happy' }],
  },

  // ── Day 2: goals and clothes ──
  {
    id: 'd2.goals', day: 2, title: tx('Goals', 'Target'), done: 'close:goals', pointer: ['status.menu', 'status.goals', 'panel.close'],
    lines: [{ text: tx('Morning! I made you a list of goals, so you always know what to do next.', 'Pagi! Aku membuat daftar target untukmu, jadi kamu selalu tahu apa langkah berikutnya.'), face: 'happy' }],
    tips: [
      { at: 'status.menu', text: tx('Open the Menu to find your goals.', 'Buka Menu untuk melihat targetmu.') },
      { at: 'status.goals', text: tx('Tap Goals. Each one you finish gives you a reward.', 'Ketuk Target. Tiap target yang selesai memberimu hadiah!') },
      { at: 'panel.close', text: tx('Read your goals, then close the list here.', 'Baca targetmu, lalu tutup daftarnya di sini.') },
    ],
  },
  {
    id: 'd2.gift', day: 2, title: tx('A gift', 'Hadiah'), done: 'giftWorn', pointer: ['studio.character', 'style.gift.slot', 'style.gift'],
    lines: [
      { text: tx('I promised you dry clothes, so I went to the thrift shop before work.', 'Aku kan sudah janji mencarikan baju kering, jadi tadi aku mampir ke toko thrift sebelum kerja.') },
      { text: tx('I bought you one piece. Let\'s put it on.', 'Aku membelikanmu satu baju. Yuk, dipakai!'), face: 'smug' },
    ],
    tips: [
      { at: 'studio.character', text: tx('Tap your character to change clothes.', 'Ketuk karaktermu untuk ganti baju.') },
      { at: 'style.gift.slot', text: tx('Your gift is in this section. Open it.', 'Hadiahmu ada di bagian ini. Buka, deh!') },
      { at: 'style.gift', text: tx('Tap it to put it on.', 'Ketuk untuk memakainya.') },
      { at: 'style.wardrobe', text: tx('All the clothes you own are here. You can buy more in the shops.', 'Semua bajumu ada di sini. Kalau mau menambah, beli saja di toko.') },
    ],
  },
  {
    id: 'd2.free', day: 2, title: tx('Your day', 'Harimu'), done: 'tally',
    lines: [{ text: tx('The rest of today is yours. When you make a post, you can now also pick your outfit and vibe.', 'Sisa hari ini milikmu! Saat membuat post, sekarang kamu juga bisa memilih outfit dan nadanya.') }],
  },

  // ── Day 3: the town ──
  {
    id: 'd3.map', day: 3, title: tx('The Map', 'Map'), done: 'close:store:clothing', pointer: ['nav.map', 'map.clothing', 'map.chip.clothing', 'store.close'],
    lines: [{ text: tx('Morning! Today I\'ll show you the town. Looking around is free and doesn\'t use a slot.', 'Pagi! Hari ini aku tunjukkan kotanya, ya. Melihat-lihat itu gratis dan enggak memakai slot.') }],
    tips: [
      { at: 'nav.map', text: tx('Open the Map here.', 'Buka Map di sini.') },
      { at: 'map.clothing', text: tx('Go into the clothing store.', 'Masuk ke toko baju.') },
      { at: 'map.chip.clothing', text: tx('Go into the clothing store.', 'Masuk ke toko baju.') },
      { at: 'store.close', text: tx('Higher grades improve your posts, but cost more. Basic is fine for now. Close the store here when you\'re done.', 'Kelas yang lebih tinggi membuat post-mu lebih bagus, tapi lebih mahal. Basic dulu saja! Kalau sudah, tutup di sini.') },
    ],
  },
  {
    id: 'd3.free', day: 3, title: tx('Your day', 'Harimu'), done: 'tally',
    lines: [{ text: tx('That\'s all for today. The other shops open later, when you need them.', 'Cukup dulu untuk hari ini! Toko lain terbuka nanti, saat kamu membutuhkannya.') }],
  },

  // ── Day 4: other people ──
  {
    id: 'd4.follow', day: 4, title: tx('Following people', 'Follow kreator'), done: 'follow2', pointer: ['nav.flaunt', 'flaunt.tab.discover', 'flaunt.follow'],
    lines: [
      { text: tx('Flaunt is no fun on your own, so let\'s follow a few people.', 'Main Flaunt sendirian enggak seru, kan? Ayo follow beberapa orang!') },
      { text: tx('Follow two creators. If they follow you back, you\'re mutuals, and mutuals like each other\'s posts.', 'Follow dua kreator. Kalau mereka follow balik, kalian jadi mutual dan saling memberi like di post.') },
    ],
    tips: [
      { at: 'nav.flaunt', text: tx('Open Flaunt to find them.', 'Buka Flaunt untuk mencari mereka.') },
      { at: 'flaunt.tab.discover', text: tx('Open Discover to see new people.', 'Buka Jelajahi untuk melihat orang baru.') },
      { at: 'flaunt.follow', text: tx('Tap Follow on both of these creators.', 'Ketuk Follow di kedua kreator ini.') },
    ],
  },
  {
    id: 'd4.free', day: 4, title: tx('Your day', 'Harimu'), done: 'tally',
    lines: [{ text: tx('The rest of today is yours, so do whatever you like. I have to go to work.', 'Sisa hari ini milikmu, jadi lakukan apa saja yang kamu suka! Aku harus berangkat kerja, nih.') }],
  },
  {
    id: 'd4.invite', day: 4, title: tx('An invite', 'Ajakan'), done: 'inviteReply', pointer: ['nav.flaunt', 'flaunt.tab.inbox', 'inbox.thread', 'inbox.reply'],
    lines: [],
    tips: [
      { at: 'nav.flaunt', text: tx('I sent you a message. Open Flaunt to read it.', 'Aku mengirim pesan untukmu, loh! Buka Flaunt untuk membacanya.') },
      { at: 'flaunt.tab.inbox', text: tx('Open your Inbox. All your messages arrive here.', 'Buka Inbox. Semua pesanmu masuk ke sini.') },
      { at: 'inbox.thread', text: tx('Open the message from me.', 'Buka pesan dariku.') },
      { at: 'inbox.reply', text: tx('Pick an answer. It\'s okay to say no.', 'Pilih jawabanmu. Menolak juga enggak apa-apa, kok.') },
    ],
  },

  // ── Day 5: hangouts, then let go ──
  {
    id: 'd5.hangout', day: 5, title: tx('Hanging out', 'Nongkrong'), done: 'hangout', pointer: ['nav.action', 'action.tab.hangouts', 'action.hangout.booked', 'action.hangout.spot'],
    lines: [{ text: tx('It\'s park day! A hangout takes a slot and brings no followers, but it lowers Burnout and brings us closer.', 'Hari ini kita ke taman! Nongkrong memakai satu slot dan enggak menambah followers, tapi Burnout-mu turun dan kita makin dekat.') }],
    tips: [
      { at: 'nav.action', text: tx('Open Action to start the hangout.', 'Buka Action untuk mulai nongkrong.') },
      { at: 'action.tab.hangouts', text: tx('Open Hangouts.', 'Buka Nongkrong.') },
      { at: 'action.hangout.booked', text: tx('Pick me. Today\'s plan is with me.', 'Pilih aku! Hari ini kan kamu janjian denganku.') },
      { at: 'action.hangout.spot', text: tx('Pick the park, because that\'s where we agreed to meet.', 'Pilih taman, karena kita janjian di sana.') },
    ],
    after: [{ text: tx('That was fun! Your Burnout went down and we got closer. The ducks got my pastry.', 'Tadi seru sekali! Burnout-mu turun dan kita makin dekat. Kueku malah dimakan bebek.'), face: 'happy' }],
  },
  {
    id: 'd5.notBooked', day: 5, title: tx('Hanging out', 'Nongkrong'), done: 'open:hangouts', pointer: ['nav.action', 'action.tab.hangouts'],
    lines: [{ text: tx('When you need a break, try a hangout. It brings no followers, but it lowers Burnout and brings you closer to someone.', 'Kalau butuh istirahat, coba nongkrong, deh. Followers enggak bertambah, tapi Burnout turun dan kamu makin dekat dengan seseorang.') }],
    tips: [
      { at: 'nav.action', text: tx('Open Action to find Hangouts.', 'Buka Action untuk menemukan Nongkrong.') },
      { at: 'action.tab.hangouts', text: tx('Open Hangouts to see who you can meet and where.', 'Buka Nongkrong untuk melihat siapa yang bisa kamu temui dan di mana.') },
    ],
  },
  {
    id: 'd5.letGo', day: 5, title: tx('On your own', 'Sekarang giliranmu!'), done: 'run',
    lines: [{ text: tx('You know the basics now. New places and things open one at a time from here. Goals shows you what comes next.', 'Kamu sudah tahu dasarnya! Mulai sekarang, tempat dan hal baru terbuka satu per satu. Lihat Target untuk tahu yang berikutnya.') }],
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
    { id: 'in', label: tx('I\'m in', 'Ikut!'), answer: tx('great! come hungry, i\'m bringing pastries', 'asik! jangan makan dulu ya, aku bawa kue'), book: true },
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
