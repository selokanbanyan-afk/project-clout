// ─────────────────────────────────────────────────────────────
// BRIAN'S TUTORIAL (M13, plan step 4): the steps of days 1–3, in order.
// Text and targets only; game/tutorial.ts moves from step to step.
//
//   lines     – Brian's run when the step starts (at most 5, ~110 characters each)
//   tips      – the TipStrip while the player does the thing; `at` names the pointer target it sits by
//   pointer   – data-tut targets, in the order the pointer visits them. The deepest one on screen is lit; everything else is
//               dark and can't be tapped (ADR-091), so start each list with a target that is always there (nav.…)
//   after     – a run when the step is done (D1-5's "Stars = …", D1-8, D3-1)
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
  | 'd2.goals' | 'd2.gift' | 'd2.map' | 'd2.follow' | 'd2.free' | 'd2.invite'
  | 'd3.hangout' | 'd3.notBooked' | 'd3.letGo' | 'd3.chapter';

export type BrianLine = { text: string; face?: string };
export type TipLine = { text: string; at?: string };
export type DialogueReply = { id: string; label: string; answer?: string };

export type TutorialStep = {
  id: TutorialStepId;
  day: 1 | 2 | 3;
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
      { text: tx('You\'re awake! You slept for eleven hours. I checked you were breathing. Twice.', 'Akhirnya bangun! Kamu tidur sebelas jam. Aku sampai ngecek kamu masih napas. Dua kali.'), face: 'shocked' },
      { text: tx('Whatever you do, don\'t read the comments. …You\'re reading the comments.', 'Pokoknya jangan baca komentarnya. …Kamu lagi baca komentarnya, ya.'), face: 'pout' },
      { text: tx('Okay, so: 40 million views. Everybody knows your face. Nobody knows your name.', 'Oke, jadi gini: 40 juta views. Semua orang kenal wajahmu. Nggak ada yang tahu namamu.') },
      { text: tx('{rival.handle} does, and didn\'t tag you. Got 10K new followers off your swim, too.', '{rival.handle} tahu, tapi nggak nge-tag kamu. Malah dapat 10K followers baru dari acara renangmu.'), face: 'bored' },
      { text: tx('So let\'s give people something YOU made. You\'ve got years of ideas on that phone. Start today?', 'Makanya, ayo kasih mereka sesuatu yang KAMU bikin. Ide di HP itu udah numpuk bertahun-tahun. Mulai hari ini?'), face: 'happy' },
    ],
    skippedFirst: { text: tx('Morning, sunshine. Quick recap: Royale\'s yacht, champagne everywhere, you over the rail. Someone filmed it.', 'Pagi! Rangkuman singkat: yacht-nya Royale, sampanye di mana-mana, kamu terbang lewat pagar. Dan ada yang ngerekam.') },
    replies: [{ id: 'go', label: tx('Let\'s do it.', 'Ayo mulai.') }, { id: 'sleep', label: tx('Can I go back to sleep?', 'Boleh tidur lagi nggak?'), answer: tx('You can sleep tonight. There\'s warm bread down here. Up!', 'Tidurnya nanti malam. Di bawah ada roti hangat. Ayo, bangun!') }],
  },
  {
    // v0.9 (ADR-098): the numbers at the top, one by one, with the bubble's Next.
    id: 'd1.bar', day: 1, title: tx('Your numbers', 'Angka-angkamu'), done: 'bar',
    pointer: ['status.followers', 'status.cash', 'status.heat', 'status.day'],
    lines: [],
    tips: [
      { at: 'status.followers', text: tx('Followers: everyone who sees your posts. Fans like you, haters really don\'t. The more you have, the better your jobs, places and deals.', 'Followers: semua orang yang lihat post-mu. Fans suka kamu, haters jelas nggak. Makin banyak, makin bagus kerjaan, tempat, dan deal-nya.') },
      { at: 'status.cash', text: tx('Cash: what you live on. Every part of the day costs a little, so pick up some jobs. Below zero means debt.', 'Uang: buat hidup. Tiap bagian hari ada biayanya, jadi ambil kerjaan juga. Di bawah nol artinya utang.') },
      { at: 'status.heat', text: tx('Heat: how much trouble you\'re in. Spicy posts raise it, answering comments at night cools it. Too high and things go wrong.', 'Heat: seberapa gawat situasimu. Post pedas bikin naik, balas komentar malam-malam bikin turun. Kalau ketinggian, ada aja masalahnya.') },
      { at: 'status.day', text: tx('And the day. Four parts to fill: morning, afternoon, evening, night.', 'Terus harinya. Ada empat bagian buat diisi: pagi, siang, sore, malam.') },
    ],
  },
  {
    id: 'd1.action', day: 1, title: tx('Your day', 'Harimu'), done: 'open:action', pointer: ['nav.action'],
    lines: [{ text: tx('You get four slots a day: morning, afternoon, evening, night. Almost everything costs one. Open Action, let\'s spend the first.', 'Sehari kamu punya empat slot: pagi, siang, sore, malam. Hampir semua kegiatan makan satu. Buka Action, kita pakai yang pertama.') }],
    tips: [
      { at: 'nav.action', text: tx('Action is down here.', 'Action ada di sini.') },
    ],
  },
  {
    id: 'd1.firstPost', day: 1, title: tx('Your first post', 'Post pertamamu'), done: 'open:composer', pointer: ['nav.action', 'action.tab.content', 'action.content.photo'],
    lines: [{ text: tx('Content is how you get followers. A Photo is the easiest way in, and it only takes one slot.', 'Followers datangnya dari konten. Paling gampang mulai dari Foto, cuma makan satu slot.') }],
    tips: [
      { at: 'nav.action', text: tx('Open Action.', 'Buka Action.') },
      { at: 'action.tab.content', text: tx('Posts are under Content.', 'Post ada di Konten.') },
      { at: 'action.content.photo', text: tx('This one. Tap Photo to set it up.', 'Yang ini. Ketuk Foto buat mulai.') },
    ],
  },
  {
    id: 'd1.composer', day: 1, title: tx('Making a post', 'Bikin post'), done: 'create', pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.place', 'composer.pose', 'composer.face', 'composer.tone', 'composer.create'],
    lines: [],
    tips: [
      { at: 'nav.action', text: tx('Back to Action. That photo won\'t take itself.', 'Balik ke Action. Fotonya nggak bakal jadi sendiri.') },
      { at: 'action.content.photo', text: tx('Photo again. This one.', 'Foto lagi. Yang ini.') },
      { at: 'composer.place', text: tx('Pick where you shoot. It changes who sees the post. Home is fine for a first one.', 'Pilih tempat fotonya. Ini ngaruh ke siapa yang lihat. Buat yang pertama, di rumah aja cukup.') },
      { at: 'composer.pose', text: tx('Every card is a pose, with you doing it. Pick whichever feels like you.', 'Tiap kartu itu satu pose, dan modelnya kamu. Pilih yang paling kamu banget.') },
      { at: 'composer.face', text: tx('Now a face. Any face. They\'ve only seen you screaming.', 'Sekarang ekspresinya. Bebas. Selama ini mereka cuma lihat kamu teriak.') },
      { at: 'composer.tone', text: tx('Wholesome is safe. Spicy spreads further, but brings haters with it.', 'Wholesome itu aman. Spicy nyebarnya lebih jauh, tapi haters-nya ikut datang.') },
      { at: 'composer.create', text: tx('Looks good to me. Hit Create.', 'Udah bagus kok. Tekan Buat.') },
    ],
  },
  {
    id: 'd1.minigame', day: 1, title: tx('The mini-game', 'Mini-game'), done: 'result', pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.create'],
    // Only seen after backing out of the mini-game: the way back in.
    lines: [{ text: tx('Your turn. Read the rule, then play. You can\'t fail, a better round just earns more.', 'Giliranmu. Baca aturannya, terus main. Nggak bisa gagal kok, main bagus cuma bikin hasilnya lebih banyak.') }],
    tips: [
      { at: 'nav.action', text: tx('Changed your mind? Back to Action, we\'ll try again.', 'Berubah pikiran? Balik ke Action, kita coba lagi.') },
      { at: 'action.content.photo', text: tx('Photo. You\'ve got this.', 'Foto. Kamu pasti bisa.') },
      { at: 'composer.create', text: tx('Hit Create.', 'Tekan Buat.') },
    ],
    after: [{ text: tx('Stars show how well you did. In a hurry? Auto-post skips the game, but earns less.', 'Bintang nunjukin seberapa bagus mainmu. Lagi buru-buru? Auto-post ngelewatin game-nya, tapi hasilnya lebih sedikit.') }],
  },
  {
    id: 'd1.flaunt', day: 1, title: tx('It\'s up', 'Udah naik'), done: 'open:flaunt', pointer: ['nav.flaunt'],
    lines: [{ text: tx('It\'s UP! Go look, it\'s on Flaunt. The first like is me. The second is my work phone.', 'Udah NAIK! Lihat deh di Flaunt. Like pertama itu aku. Yang kedua HP kerjaku.'), face: 'delighted' }],
    tips: [
      { at: 'nav.flaunt', text: tx('Flaunt is here. Your post is in it.', 'Flaunt ada di sini. Post-mu di dalam.') },
    ],
  },
  {
    id: 'd1.reading', day: 1, title: tx('Reading Flaunt', 'Baca Flaunt'), done: 'close:flaunt', pointer: ['nav.flaunt', 'panel.close'],
    lines: [{ text: tx('Three kinds of people comment: fans, haters and bots. You\'ll deal with them tonight.', 'Yang komentar ada tiga jenis: fans, haters, sama bot. Kita urus mereka nanti malam.') }],
    tips: [
      { at: 'nav.flaunt', text: tx('Have another look. Flaunt is here.', 'Lihat sekali lagi. Flaunt ada di sini.') },
      { at: 'panel.close', text: tx('Seen enough? Close Flaunt up here.', 'Udah puas lihatnya? Tutup Flaunt di sini.') },
    ],
  },
  {
    id: 'd1.job', day: 1, title: tx('Your first job', 'Kerja pertamamu'), done: 'job', pointer: ['nav.action', 'action.tab.jobs', 'action.job.first', 'action.job.go'],
    lines: [
      { text: tx('You\'re not paying me rent, so don\'t ask. But food and the bus still cost money, every slot.', 'Soal sewa, nggak usah bayar, jangan dibahas. Tapi makan sama ongkos tetap keluar uang, tiap slot.') },
      { text: tx('Posts don\'t pay much yet. A shift does. Let\'s find you one.', 'Post belum banyak hasilin uang. Kerja iya. Yuk, cari shift.') },
    ],
    tips: [
      { at: 'nav.action', text: tx('Back to Action.', 'Balik ke Action.') },
      { at: 'action.tab.jobs', text: tx('Jobs are in here. I took the yacht agency off the list for you.', 'Kerjaan ada di sini. Agensi yacht-nya udah aku coret dari daftar.') },
      { at: 'action.job.first', text: tx('Try this one. They don\'t ask for experience.', 'Coba yang ini. Nggak minta pengalaman.') },
      { at: 'action.job.go', text: tx('Manual plays a mini-game and pays more. Automatic is quicker and pays less.', 'Manual itu main mini-game, bayarannya lebih besar. Otomatis lebih cepat, tapi lebih kecil.') },
    ],
  },
  {
    id: 'd1.card', day: 1, title: tx('A story card', 'Kartu cerita'), done: 'card',
    lines: [],
    tips: [{ text: tx('Shift\'s over! Keep going, someone wants a word with you.', 'Shift selesai! Lanjut, ada yang mau ngomong sama kamu.') }],
    after: [{ text: tx('Things like that happen between actions. The arrows show what each choice pushes up or down.', 'Kejadian kayak tadi muncul di sela-sela kegiatan. Panahnya nunjukin tiap pilihan bikin apa yang naik atau turun.') }],
  },
  {
    id: 'd1.free', day: 1, title: tx('A free slot', 'Slot bebas'), done: 'slot',
    lines: [{ text: tx('This slot is yours. Post again, take another shift, or just rest. All fair choices.', 'Slot ini bebas. Mau posting lagi, ambil shift lagi, atau istirahat juga boleh.') }],
  },
  {
    id: 'd1.night', day: 1, title: tx('Night', 'Malam'), done: 'moderated', pointer: ['day.moderate'],
    lines: [
      { text: tx('Last thing before bed: your comments. Leave them alone and things get heated.', 'Satu lagi sebelum tidur: komentarmu. Kalau dibiarin, suasananya bisa panas.') },
      { text: tx('Like the fans. Reply to the critics, some come around. Block trolls and bots, they never do.', 'Fans, kasih like. Yang ngritik, balas, kadang mereka luluh. Troll sama bot, blokir aja, nggak bakal luluh.') },
    ],
    tips: [{ at: 'day.moderate', text: tx('Moderate is here. Automatic works too, it just does less.', 'Moderasi di sini. Otomatis juga bisa, cuma hasilnya lebih sedikit.') }],
  },
  {
    id: 'd1.tally', day: 1, title: tx('The tally', 'Rekap hari ini'), done: 'day',
    lines: [],
    tips: [
      { at: 'tally.followers', text: tx('Everyone you gained and lost today.', 'Semua yang datang dan pergi hari ini.') },
      { at: 'tally.cash', text: tx('What you earned, minus what the day cost you. Keep it above zero.', 'Pendapatanmu, dikurangi biaya hidup hari ini. Jangan sampai minus.') },
      { at: 'tally.heat', text: tx('Heat is how much trouble you\'re in. High Heat makes bad things likelier.', 'Heat itu seberapa gawat situasimu. Makin tinggi, makin gampang kena masalah.') },
    ],
    after: [{ text: tx('One day, one post, zero yachts. I\'m proud of you. Sleep, I\'ll find you something dry to wear.', 'Satu hari, satu post, nol yacht. Aku bangga. Tidur sana, aku cariin baju yang kering.'), face: 'happy' }],
  },

  // ── Day 2: the things that cost no slots ──
  {
    id: 'd2.goals', day: 2, title: tx('Goals', 'Target'), done: 'close:goals', pointer: ['status.menu', 'status.goals', 'panel.close'],
    lines: [{ text: tx('Morning! I made us a list of goals. Half of mine were just \'breakfast\'.', 'Pagi! Aku bikin daftar target buat kita. Setengahnya ternyata cuma \'sarapan\'.'), face: 'happy' }],
    tips: [
      { at: 'status.menu', text: tx('Goals are in the Menu.', 'Target ada di Menu.') },
      { at: 'status.goals', text: tx('Here are your goals. Finish one and you get a reward.', 'Ini daftar target. Tiap selesai satu, ada hadiahnya.') },
      { at: 'panel.close', text: tx('Pick one you like, then close this.', 'Pilih satu yang kamu suka, terus tutup.') },
    ],
  },
  {
    id: 'd2.gift', day: 2, title: tx('A gift', 'Hadiah'), done: 'giftWorn', pointer: ['studio.character', 'style.gift.slot', 'style.gift'],
    lines: [
      { text: tx('I promised you something dry. Went to the thrift shop before work.', 'Aku kan janji cariin baju kering. Tadi mampir ke toko thrift sebelum kerja.') },
      { text: tx('It was this or a T-shirt that said WORLD\'S BEST SAILOR.', 'Pilihannya ini, atau kaus tulisan PELAUT TERBAIK SEDUNIA.'), face: 'smug' },
    ],
    tips: [
      { at: 'studio.character', text: tx('Tap yourself to change clothes.', 'Ketuk karaktermu buat ganti baju.') },
      { at: 'style.gift.slot', text: tx('It\'s in this one. Open it.', 'Ada di bagian ini. Buka.') },
      { at: 'style.gift', text: tx('There it is. Try it on!', 'Nah, itu dia. Coba pakai!') },
      { at: 'style.wardrobe', text: tx('Everything you own is kept here. New clothes come from the shops.', 'Semua bajumu ada di sini. Kalau mau yang baru, beli di toko.') },
    ],
  },
  {
    id: 'd2.map', day: 2, title: tx('The Map', 'Map'), done: 'close:store:clothing', pointer: ['nav.map', 'map.clothing', 'map.chip.clothing', 'store.close'],
    lines: [{ text: tx('Want to see the shops? Looking around is free and doesn\'t use a slot.', 'Mau lihat-lihat toko? Gratis, dan nggak makan slot.') }],
    tips: [
      { at: 'nav.map', text: tx('The Map is here.', 'Map ada di sini.') },
      { at: 'map.clothing', text: tx('Let\'s try the clothing store.', 'Coba masuk ke toko baju.') },
      { at: 'map.chip.clothing', text: tx('Let\'s try the clothing store.', 'Coba masuk ke toko baju.') },
      { at: 'store.close', text: tx('Better grades make better posts, and cost a lot more. Basic is fine for now. Done looking? Close it here.', 'Makin tinggi kelasnya, makin bagus post-mu, makin mahal juga. Sekarang Basic dulu aja. Udah? Tutup di sini.') },
    ],
  },
  {
    id: 'd2.follow', day: 2, title: tx('Following people', 'Follow orang'), done: 'follow2', pointer: ['nav.flaunt', 'flaunt.tab.discover', 'flaunt.follow'],
    lines: [
      { text: tx('One more thing. You can\'t do this with only me liking your posts.', 'Satu lagi. Nggak bisa kalau yang nge-like post-mu cuma aku.') },
      { text: tx('Follow two creators. If they follow back you\'re mutuals, and mutuals like each other\'s posts.', 'Follow dua kreator. Kalau mereka follow balik, kalian jadi mutual, dan mutual saling nge-like.') },
    ],
    tips: [
      { at: 'nav.flaunt', text: tx('Open Flaunt.', 'Buka Flaunt.') },
      { at: 'flaunt.tab.discover', text: tx('New people are under Discover.', 'Orang baru ada di Jelajahi.') },
      { at: 'flaunt.follow', text: tx('These two are nice. One of them will tell you about protein.', 'Dua orang ini baik. Yang satu pasti bakal bahas protein.') },
    ],
  },
  {
    id: 'd2.free', day: 2, title: tx('Your day', 'Harimu'), done: 'tally',
    lines: [{ text: tx('That\'s all I had. The rest of today is yours. I\'ve got a shift.', 'Dari aku segitu dulu. Sisa hari ini terserah kamu. Aku ada shift.') }],
  },
  {
    id: 'd2.invite', day: 2, title: tx('An invite', 'Ajakan'), done: 'inviteReply', pointer: ['nav.flaunt', 'flaunt.tab.inbox', 'inbox.thread', 'inbox.reply'],
    lines: [],
    tips: [
      { at: 'nav.flaunt', text: tx('I sent you a message 👀 It\'s on Flaunt.', 'Aku kirim pesan 👀 Cek di Flaunt.') },
      { at: 'flaunt.tab.inbox', text: tx('Messages land in your Inbox.', 'Pesan masuknya ke Inbox.') },
      { at: 'inbox.thread', text: tx('That\'s me. Open it.', 'Itu aku. Buka.') },
      { at: 'inbox.reply', text: tx('Pick an answer. You can say no, I\'ll only sulk a little.', 'Pilih jawabannya. Boleh nolak kok, paling aku ngambek dikit.') },
    ],
  },

  // ── Day 3: hangouts, then let go ──
  {
    id: 'd3.hangout', day: 3, title: tx('Hanging out', 'Nongkrong'), done: 'hangout', pointer: ['nav.action', 'action.tab.hangouts', 'action.hangout.booked', 'action.hangout.spot'],
    lines: [{ text: tx('Park day! A hangout takes a slot and earns no followers. It lowers Burnout and brings people closer.', 'Hari ini ke taman! Nongkrong makan satu slot dan nggak nambah followers. Tapi Burnout turun, dan kita makin dekat.') }],
    tips: [
      { at: 'nav.action', text: tx('It\'s under Action.', 'Adanya di Action.') },
      { at: 'action.tab.hangouts', text: tx('Then Hangouts.', 'Terus Nongkrong.') },
      { at: 'action.hangout.booked', text: tx('There I am. Pick me.', 'Itu aku. Pilih aku.') },
      { at: 'action.hangout.spot', text: tx('And that\'s the park. I have pastries. I may have started without you.', 'Nah, itu tamannya. Aku bawa kue. Mungkin udah aku makan duluan sebagian.') },
    ],
    after: [{ text: tx('You didn\'t check your phone once. I counted.', 'Kamu nggak ngecek HP sama sekali. Aku hitung, lho.'), face: 'happy' }],
  },
  {
    id: 'd3.notBooked', day: 3, title: tx('Hanging out', 'Nongkrong'), done: 'open:hangouts', pointer: ['nav.action', 'action.tab.hangouts'],
    lines: [{ text: tx('When you want a break, try Hangouts. No followers, but Burnout drops and you get closer to someone.', 'Kalau butuh istirahat, coba Nongkrong. Nggak nambah followers, tapi Burnout turun dan kamu makin dekat sama orang.') }],
    tips: [
      { at: 'nav.action', text: tx('It\'s under Action.', 'Adanya di Action.') },
      { at: 'action.tab.hangouts', text: tx('Hangouts. Have a look around.', 'Nongkrong. Lihat-lihat dulu aja.') },
    ],
  },
  {
    id: 'd3.letGo', day: 3, title: tx('On your own', 'Jalan sendiri'), done: 'run',
    lines: [{ text: tx('You know everything I know now. If you need me, I\'m downstairs, near the bread.', 'Sekarang kamu udah tahu semua yang aku tahu. Kalau butuh apa-apa, aku di bawah, dekat roti.') }],
  },
  {
    id: 'd3.chapter', day: 3, title: tx('Chapter 1', 'Bab 1'), done: 'chapter',
    lines: [],
  },
];

/** Said when something else is in front of the step's target and has to be closed first. */
export const CLOSE_FIRST = tx('Close this first.', 'Tutup ini dulu.');

export function findTutorialStep(id: string): TutorialStep | undefined {
  return TUTORIAL_STEPS.find((s) => s.id === id);
}

/** Brian's invite at the end of day 2 (D2-6): a park walk on day 3. */
export const TUTORIAL_INVITE = {
  spot: 'park',
  text: tx('park walk tomorrow? it\'s free and there\'s no water deeper than a duck', 'besok jalan ke taman yuk? gratis, dan airnya cuma sedalam bebek'),
  replies: [
    { id: 'in', label: tx('I\'m in', 'Ikut!'), answer: tx('YES. come hungry, i\'m bringing pastries', 'ASIK. jangan makan dulu, aku bawa kue'), book: true },
    { id: 'notTomorrow', label: tx('Not tomorrow', 'Jangan besok'), answer: tx('ok! offer stays open. the pastries don\'t, i\'m eating those', 'oke! ajakannya tetap berlaku. kuenya nggak, itu aku makan') },
  ],
};

/** The scripted first comments on the player's first post (D1-6); they replace the first generated ones. */
export const FIRST_POST_COMMENTS = [
  { author: '@just.a.stranger', kind: 'fan' as const, text: tx('WAIT is this {yacht}?? 😭😭', 'BENTAR ini {yacht} bukan sih?? 😭😭') },
  { author: '@grow.fast.now', kind: 'bot' as const, text: tx('10K followers, check bio', '10K followers murah kak, cek bio') },
];

/** The day-2 gift (D2-2, decision 6): one Basic piece for each body, "from the thrift shop". PLACEHOLDER picks. */
export const TUTORIAL_GIFT: Record<string, string> = { feminine: 'sundress', masculine: 'cardigan-vest', neutral: 'hoodie' };

/** {yacht} by body (decision 7: "Yacht Kid" is a placeholder; the lead names it). */
export const YACHT_NAME: Record<string, string> = { masculine: tx('Yacht Guy', 'Cowok Yacht'), feminine: tx('Yacht Girl', 'Cewek Yacht'), neutral: tx('Yacht Kid', 'Bocah Yacht') };
