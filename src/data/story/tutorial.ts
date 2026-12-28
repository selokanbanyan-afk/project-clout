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
      { text: tx('You\'re awake! You slept for eleven hours, so I kept checking on you.', 'Akhirnya bangun! Kamu tidur sebelas jam, jadi aku ngecek kamu terus.'), face: 'shocked' },
      { text: tx('Don\'t read the comments on that video right now. They\'ll only upset you.', 'Jangan baca komentar di video itu sekarang. Nanti kamu malah sedih.'), face: 'pout' },
      { text: tx('The video has 40 million views. Everybody knows your face, but nobody knows your name.', 'Videonya udah 40 juta views. Semua orang kenal wajahmu, tapi nggak ada yang tahu namamu.') },
      { text: tx('{rival.handle} posted it without tagging you, and got 10K new followers from it.', '{rival.handle} yang posting tanpa nge-tag kamu, dan dapat 10K followers baru dari situ.'), face: 'bored' },
      { text: tx('So let\'s post something you made yourself, and get you your own followers. Ready to start today?', 'Makanya, ayo posting sesuatu yang kamu bikin sendiri, biar kamu punya followers sendiri. Mulai hari ini?'), face: 'happy' },
    ],
    skippedFirst: { text: tx('Morning, sunshine. Quick recap: you spilled champagne on Royale, got thrown off the yacht, and someone filmed it.', 'Pagi! Rangkuman singkat: kamu numpahin sampanye ke Royale, dilempar dari yacht, dan ada yang ngerekam.') },
    replies: [{ id: 'go', label: tx('Let\'s do it.', 'Ayo mulai.') }, { id: 'sleep', label: tx('Can I go back to sleep?', 'Boleh tidur lagi nggak?'), answer: tx('You can sleep tonight. Let\'s get up and start your first day.', 'Tidurnya nanti malam aja. Ayo bangun, kita mulai hari pertamamu.') }],
  },
  {
    // v0.9 (ADR-098): the numbers at the top, one by one, with the bubble's Next.
    id: 'd1.bar', day: 1, title: tx('Your numbers', 'Angka-angkamu'), done: 'bar',
    pointer: ['status.followers', 'status.cash', 'status.heat', 'status.day'],
    lines: [],
    tips: [
      { at: 'status.followers', text: tx('These are your followers: everyone who sees your posts. More followers open better jobs, places and deals.', 'Ini followers-mu: semua orang yang lihat post-mu. Makin banyak, makin bagus kerjaan, tempat, dan deal-nya.') },
      { at: 'status.cash', text: tx('This is your cash. Every slot costs a little to live, so take jobs too. Below zero, you\'re in debt.', 'Ini uangmu. Tiap slot ada biaya hidupnya, jadi ambil kerjaan juga. Di bawah nol artinya kamu berutang.') },
      { at: 'status.heat', text: tx('Heat shows how much trouble you\'re in. Spicy posts raise it, and answering comments at night lowers it.', 'Heat nunjukin seberapa gawat situasimu. Post Spicy bikin naik, balas komentar malam hari bikin turun.') },
      { at: 'status.day', text: tx('This is the day. Each day has four slots to fill: morning, afternoon, evening and night.', 'Ini harinya. Tiap hari ada empat slot buat diisi: pagi, siang, sore, dan malam.') },
    ],
  },
  {
    id: 'd1.action', day: 1, title: tx('Your day', 'Harimu'), done: 'open:action', pointer: ['nav.action'],
    lines: [{ text: tx('Almost everything you do uses one of your four slots. Open Action to choose what to do with the first one.', 'Hampir semua kegiatan memakai satu dari empat slotmu. Buka Action buat milih kegiatan pertama.') }],
    tips: [
      { at: 'nav.action', text: tx('Tap Action to see what you can do.', 'Ketuk Action buat lihat apa aja yang bisa kamu lakuin.') },
    ],
  },
  {
    id: 'd1.firstPost', day: 1, title: tx('Your first post', 'Post pertamamu'), done: 'open:composer', pointer: ['nav.action', 'action.tab.content', 'action.content.photo'],
    lines: [{ text: tx('Posts bring you followers. We\'ll start with a Photo, because it\'s the easiest and takes one slot.', 'Post mendatangkan followers. Kita mulai dari Foto, karena paling gampang dan cuma makan satu slot.') }],
    tips: [
      { at: 'nav.action', text: tx('Open Action to make a post.', 'Buka Action buat bikin post.') },
      { at: 'action.tab.content', text: tx('Open Content. Everything you can post is here.', 'Buka Konten. Semua yang bisa kamu posting ada di sini.') },
      { at: 'action.content.photo', text: tx('Tap Photo to set it up.', 'Ketuk Foto buat mulai.') },
    ],
  },
  {
    id: 'd1.composer', day: 1, title: tx('Making a post', 'Bikin post'), done: 'create', pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.place', 'composer.pose', 'composer.face', 'composer.tone', 'composer.create'],
    lines: [],
    tips: [
      { at: 'nav.action', text: tx('Open Action again to finish your photo.', 'Buka Action lagi buat nyelesain fotomu.') },
      { at: 'action.content.photo', text: tx('Tap Photo to continue.', 'Ketuk Foto buat lanjut.') },
      { at: 'composer.place', text: tx('Pick where you take the photo. It changes who sees the post. Home is fine for your first one.', 'Pilih tempat fotonya. Ini ngaruh ke siapa yang lihat post-mu. Buat yang pertama, di rumah aja cukup.') },
      { at: 'composer.pose', text: tx('Pick a pose. Each card shows how you\'ll stand in the photo.', 'Pilih pose. Tiap kartu nunjukin gayamu di foto nanti.') },
      { at: 'composer.face', text: tx('Now pick a facial expression. Any of them works.', 'Sekarang pilih ekspresi wajahmu. Yang mana aja boleh.') },
      { at: 'composer.tone', text: tx('Pick a tone. Wholesome is safe. Spicy gets more attention, but also brings haters and Heat.', 'Pilih nadanya. Wholesome itu aman. Spicy lebih menarik perhatian, tapi nambah haters dan Heat.') },
      { at: 'composer.create', text: tx('Your post is ready. Tap Create to make it.', 'Post-mu udah siap. Tekan Buat.') },
    ],
  },
  {
    id: 'd1.minigame', day: 1, title: tx('The mini-game', 'Mini-game'), done: 'result', pointer: ['nav.action', 'action.tab.content', 'action.content.photo', 'composer.create'],
    // Only seen after backing out of the mini-game: the way back in.
    lines: [{ text: tx('Read the rule, then play. You can\'t fail, and playing well earns you more.', 'Baca aturannya, terus main. Kamu nggak bisa gagal, dan main bagus bikin hasilnya lebih banyak.') }],
    tips: [
      { at: 'nav.action', text: tx('Open Action to go back to your photo.', 'Buka Action buat balik ke fotomu.') },
      { at: 'action.content.photo', text: tx('Tap Photo to continue.', 'Ketuk Foto buat lanjut.') },
      { at: 'composer.create', text: tx('Tap Create to start the mini-game.', 'Tekan Buat untuk mulai mini-game.') },
    ],
    after: [{ text: tx('More stars mean a better result. Auto-post skips the mini-game, but earns you less.', 'Makin banyak bintang, makin bagus hasilnya. Auto-post ngelewatin mini-game, tapi hasilnya lebih sedikit.') }],
  },
  {
    id: 'd1.flaunt', day: 1, title: tx('It\'s up', 'Udah naik'), done: 'open:flaunt', pointer: ['nav.flaunt'],
    lines: [{ text: tx('Your post is up on Flaunt! Open it to see your likes and comments.', 'Post-mu udah tayang di Flaunt! Buka buat lihat likes dan komentarnya.'), face: 'delighted' }],
    tips: [
      { at: 'nav.flaunt', text: tx('Tap Flaunt to see your post.', 'Ketuk Flaunt buat lihat post-mu.') },
    ],
  },
  {
    id: 'd1.reading', day: 1, title: tx('Reading Flaunt', 'Baca Flaunt'), done: 'close:flaunt', pointer: ['nav.flaunt', 'panel.close'],
    lines: [{ text: tx('Fans, haters and bots will comment on your posts. You\'ll answer them tonight.', 'Post-mu bakal dikomentari fans, haters, dan bot. Kamu balas mereka nanti malam.') }],
    tips: [
      { at: 'nav.flaunt', text: tx('Open Flaunt to look at your post again.', 'Buka Flaunt buat lihat post-mu lagi.') },
      { at: 'panel.close', text: tx('When you\'re done looking, close Flaunt here.', 'Kalau udah selesai lihat, tutup Flaunt di sini.') },
    ],
  },
  {
    id: 'd1.job', day: 1, title: tx('Your first job', 'Kerja pertamamu'), done: 'job', pointer: ['nav.action', 'action.tab.jobs', 'action.job.first', 'action.job.go'],
    lines: [
      { text: tx('You don\'t pay me rent, but food and the bus cost a little money every slot.', 'Kamu nggak perlu bayar sewa ke aku, tapi makan dan ongkos keluar uang tiap slot.') },
      { text: tx('Posts don\'t earn much yet, so let\'s find you a job to pay for that.', 'Post belum menghasilkan banyak uang, jadi ayo cari kerjaan buat nutup biayanya.') },
    ],
    tips: [
      { at: 'nav.action', text: tx('Open Action to find a job.', 'Buka Action buat cari kerjaan.') },
      { at: 'action.tab.jobs', text: tx('Open Jobs. A job pays you money for a slot.', 'Buka Kerja. Kerjaan ngasih kamu uang dengan memakai slot.') },
      { at: 'action.job.first', text: tx('Pick this one. You don\'t need any experience for it.', 'Pilih yang ini. Nggak perlu pengalaman.') },
      { at: 'action.job.go', text: tx('Manual lets you play a mini-game for more pay. Automatic is quicker but pays less.', 'Manual artinya kamu main mini-game dan dibayar lebih. Otomatis lebih cepat, tapi bayarannya lebih kecil.') },
    ],
  },
  {
    id: 'd1.card', day: 1, title: tx('A story card', 'Kartu cerita'), done: 'card',
    lines: [],
    tips: [{ text: tx('Your shift is done. Continue, because someone wants to talk to you.', 'Shift-mu selesai. Lanjut, ada yang mau ngomong sama kamu.') }],
    after: [{ text: tx('Events like that happen between actions. The arrows show what your choice raised or lowered.', 'Kejadian kayak tadi muncul di antara kegiatan. Panahnya nunjukin apa yang naik atau turun karena pilihanmu.') }],
  },
  {
    id: 'd1.free', day: 1, title: tx('A free slot', 'Slot bebas'), done: 'slot',
    lines: [{ text: tx('You choose what to do with this slot: post again, work another shift, or rest.', 'Kamu bebas pilih kegiatan buat slot ini: posting lagi, ambil shift lagi, atau istirahat.') }],
  },
  {
    id: 'd1.night', day: 1, title: tx('Night', 'Malam'), done: 'moderated', pointer: ['day.moderate'],
    lines: [
      { text: tx('Before bed, answer your comments. If you leave them, something can go wrong overnight.', 'Sebelum tidur, balas komentarmu. Kalau dibiarin, bisa ada masalah semalaman.') },
      { text: tx('Like fans, reply to critics to win some of them over, and block trolls and bots.', 'Kasih like ke fans, balas yang ngritik biar sebagian luluh, dan blokir troll sama bot.') },
    ],
    tips: [{ at: 'day.moderate', text: tx('Tap Moderate to start. Automatic works too, but does less.', 'Ketuk Moderasi buat mulai. Otomatis juga bisa, tapi hasilnya lebih sedikit.') }],
  },
  {
    id: 'd1.tally', day: 1, title: tx('The tally', 'Rekap hari ini'), done: 'day',
    lines: [],
    tips: [
      { at: 'tally.followers', text: tx('These are the followers you gained and lost today.', 'Ini followers yang datang dan pergi hari ini.') },
      { at: 'tally.cash', text: tx('This is what you earned today, minus your living costs. Try to keep your cash above zero.', 'Ini pendapatanmu hari ini, dikurangi biaya hidup. Usahakan uangmu nggak di bawah nol.') },
      { at: 'tally.heat', text: tx('This is your Heat. The higher it is, the more likely something bad happens.', 'Ini Heat-mu. Makin tinggi, makin besar kemungkinan ada hal buruk terjadi.') },
    ],
    after: [{ text: tx('You finished your first day, and I\'m proud of you. Get some sleep. Tomorrow I\'ll find you dry clothes.', 'Hari pertamamu selesai, dan aku bangga sama kamu. Tidur dulu ya. Besok aku cariin baju kering.'), face: 'happy' }],
  },

  // ── Day 2: the things that cost no slots ──
  {
    id: 'd2.goals', day: 2, title: tx('Goals', 'Target'), done: 'close:goals', pointer: ['status.menu', 'status.goals', 'panel.close'],
    lines: [{ text: tx('Morning! I made you a list of goals, so you always know what to do next.', 'Pagi! Aku bikin daftar target, biar kamu selalu tahu habis ini harus ngapain.'), face: 'happy' }],
    tips: [
      { at: 'status.menu', text: tx('Open the Menu to find your goals.', 'Buka Menu buat lihat target.') },
      { at: 'status.goals', text: tx('Tap Goals. Each one you finish gives you a reward.', 'Ketuk Target. Tiap target yang selesai ngasih kamu hadiah.') },
      { at: 'panel.close', text: tx('Read your goals, then close the list here.', 'Baca targetmu, terus tutup daftarnya di sini.') },
    ],
  },
  {
    id: 'd2.gift', day: 2, title: tx('A gift', 'Hadiah'), done: 'giftWorn', pointer: ['studio.character', 'style.gift.slot', 'style.gift'],
    lines: [
      { text: tx('I promised you dry clothes, so I went to the thrift shop before work.', 'Aku kan janji cariin baju kering, jadi tadi aku mampir ke toko thrift sebelum kerja.') },
      { text: tx('I bought you one piece. Let\'s put it on.', 'Aku beliin kamu satu baju. Yuk, dipakai.'), face: 'smug' },
    ],
    tips: [
      { at: 'studio.character', text: tx('Tap your character to change clothes.', 'Ketuk karaktermu buat ganti baju.') },
      { at: 'style.gift.slot', text: tx('Your gift is in this section. Open it.', 'Hadiahmu ada di bagian ini. Buka.') },
      { at: 'style.gift', text: tx('Tap it to put it on.', 'Ketuk buat memakainya.') },
      { at: 'style.wardrobe', text: tx('All the clothes you own are here. You can buy more in the shops.', 'Semua baju yang kamu punya ada di sini. Kalau mau nambah, beli di toko.') },
    ],
  },
  {
    id: 'd2.map', day: 2, title: tx('The Map', 'Map'), done: 'close:store:clothing', pointer: ['nav.map', 'map.clothing', 'map.chip.clothing', 'store.close'],
    lines: [{ text: tx('The Map shows the shops and other places. Looking around is free and doesn\'t use a slot.', 'Di Map ada toko dan tempat lain. Lihat-lihat itu gratis dan nggak makan slot.') }],
    tips: [
      { at: 'nav.map', text: tx('Open the Map here.', 'Buka Map di sini.') },
      { at: 'map.clothing', text: tx('Go into the clothing store.', 'Masuk ke toko baju.') },
      { at: 'map.chip.clothing', text: tx('Go into the clothing store.', 'Masuk ke toko baju.') },
      { at: 'store.close', text: tx('Higher grades improve your posts, but cost more. Basic is fine for now. Close the store here when you\'re done.', 'Kelas baju lebih tinggi bikin post lebih bagus, tapi lebih mahal. Sekarang Basic aja dulu. Kalau udah, tutup di sini.') },
    ],
  },
  {
    id: 'd2.follow', day: 2, title: tx('Following people', 'Follow orang'), done: 'follow2', pointer: ['nav.flaunt', 'flaunt.tab.discover', 'flaunt.follow'],
    lines: [
      { text: tx('You also need other creators on Flaunt, so let\'s follow a few.', 'Kamu juga butuh kreator lain di Flaunt, jadi ayo follow beberapa.') },
      { text: tx('Follow two creators. If they follow you back, you\'re mutuals, and mutuals like each other\'s posts.', 'Follow dua kreator. Kalau mereka follow balik, kalian jadi mutual, dan mutual saling nge-like post.') },
    ],
    tips: [
      { at: 'nav.flaunt', text: tx('Open Flaunt to find them.', 'Buka Flaunt buat cari mereka.') },
      { at: 'flaunt.tab.discover', text: tx('Open Discover to see new people.', 'Buka Jelajahi buat lihat orang baru.') },
      { at: 'flaunt.follow', text: tx('Tap Follow on both of these creators.', 'Ketuk Follow di dua kreator ini.') },
    ],
  },
  {
    id: 'd2.free', day: 2, title: tx('Your day', 'Harimu'), done: 'tally',
    lines: [{ text: tx('The rest of today is yours, so pick whatever you like. I have to go to work now.', 'Sisa hari ini terserah kamu, pilih aja yang kamu mau. Aku harus berangkat kerja.') }],
  },
  {
    id: 'd2.invite', day: 2, title: tx('An invite', 'Ajakan'), done: 'inviteReply', pointer: ['nav.flaunt', 'flaunt.tab.inbox', 'inbox.thread', 'inbox.reply'],
    lines: [],
    tips: [
      { at: 'nav.flaunt', text: tx('I sent you a message. Open Flaunt to read it.', 'Aku kirim pesan buat kamu. Buka Flaunt buat baca.') },
      { at: 'flaunt.tab.inbox', text: tx('Open your Inbox. All your messages arrive here.', 'Buka Inbox. Semua pesan masuknya ke sini.') },
      { at: 'inbox.thread', text: tx('Open the message from me.', 'Buka pesan dari aku.') },
      { at: 'inbox.reply', text: tx('Pick an answer. It\'s okay to say no.', 'Pilih jawabanmu. Nolak juga nggak apa-apa.') },
    ],
  },

  // ── Day 3: hangouts, then let go ──
  {
    id: 'd3.hangout', day: 3, title: tx('Hanging out', 'Nongkrong'), done: 'hangout', pointer: ['nav.action', 'action.tab.hangouts', 'action.hangout.booked', 'action.hangout.spot'],
    lines: [{ text: tx('It\'s park day! A hangout takes a slot and brings no followers, but it lowers Burnout and brings us closer.', 'Hari ini kita ke taman! Nongkrong makan satu slot dan nggak nambah followers, tapi Burnout turun dan kita makin dekat.') }],
    tips: [
      { at: 'nav.action', text: tx('Open Action to start the hangout.', 'Buka Action buat mulai nongkrong.') },
      { at: 'action.tab.hangouts', text: tx('Open Hangouts.', 'Buka Nongkrong.') },
      { at: 'action.hangout.booked', text: tx('Pick me. Today\'s plan is with me.', 'Pilih aku. Hari ini janjiannya sama aku.') },
      { at: 'action.hangout.spot', text: tx('Pick the park, because that\'s where we agreed to meet.', 'Pilih taman, karena kita janjiannya di sana.') },
    ],
    after: [{ text: tx('That was fun. Your Burnout went down and we got closer.', 'Tadi seru. Burnout-mu turun dan kita jadi makin dekat.'), face: 'happy' }],
  },
  {
    id: 'd3.notBooked', day: 3, title: tx('Hanging out', 'Nongkrong'), done: 'open:hangouts', pointer: ['nav.action', 'action.tab.hangouts'],
    lines: [{ text: tx('When you need a break, try a hangout. It brings no followers, but it lowers Burnout and brings you closer to someone.', 'Kalau butuh istirahat, coba nongkrong. Nggak nambah followers, tapi Burnout turun dan kamu makin dekat sama seseorang.') }],
    tips: [
      { at: 'nav.action', text: tx('Open Action to find Hangouts.', 'Buka Action buat cari Nongkrong.') },
      { at: 'action.tab.hangouts', text: tx('Open Hangouts to see who you can meet and where.', 'Buka Nongkrong buat lihat siapa yang bisa kamu temui dan di mana.') },
    ],
  },
  {
    id: 'd3.letGo', day: 3, title: tx('On your own', 'Jalan sendiri'), done: 'run',
    lines: [{ text: tx('You know the basics now, so you can go on by yourself. If you need me, I\'m downstairs in the bakery.', 'Kamu udah tahu dasar-dasarnya, jadi sekarang bisa jalan sendiri. Kalau butuh aku, aku di toko roti di bawah.') }],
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
  text: tx('want to walk in the park with me tomorrow? it\'s free', 'besok mau jalan ke taman sama aku nggak? gratis kok'),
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

/** {yacht} by body (decision 7: "Yacht Kid" is a placeholder; the lead names it). */
export const YACHT_NAME: Record<string, string> = { masculine: tx('Yacht Guy', 'Cowok Yacht'), feminine: tx('Yacht Girl', 'Cewek Yacht'), neutral: tx('Yacht Kid', 'Bocah Yacht') };
