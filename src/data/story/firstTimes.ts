// ─────────────────────────────────────────────────────────────
// FIRST TIMES (v0.9, ADR-098, ADR-103): the tutorial ends on day 5, but
// new things keep arriving. The Guide and the "?" show the same words (data/features.ts). The first time the player meets one, Brian
// shows it the way he does in the tutorial: the screen goes dark, the
// thing itself is lit with the red ring, and his bubble explains it in a
// few short stops (Next, then Got it). Never again after that, and never
// with his tips off.
//
//   title   what it is called in the game
//   what    the first stop: what it is and why the player wants it
//   how     the next stops: how it works, one thing each, with its icon
//   at      what the stop points at: a data-tut="…" in the interface.
//           Not on screen now = the bubble stays, pointing at nothing.
//
// Shown by components/FirstTime.tsx: useFirstTime('out') where it happens.
// Remembered in the save as "first:<id>" in tutorial.seen.
// SAFE TO EDIT. Say only what the game really does, for someone who has never
// played: "Here's the equipment store: buy and upgrade equipment to make
// better posts." What it is, what you do, what you get. No jokes.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../../components/Icon';
import { tx } from '../../text/language';

export type FirstTimeCard = { title: string; what: string; at: string; how: { icon: IconName; text: string; at: string }[] };

export const FIRST_TIMES = {
  look: {
    title: tx('Outfit and vibe', 'Outfit dan nada'),
    at: 'composer.outfit',
    what: tx('Here are outfit and vibe: two new choices when you make a post.', 'Ini outfit dan nada: dua pilihan baru saat kamu membuat post.'),
    how: [
      { at: 'composer.outfit', icon: 'swap', text: tx('Outfit: change your clothes for the post.', 'Outfit: ganti bajumu untuk post ini.') },
      { at: 'composer.tone', icon: 'vibe', text: tx('Vibe: choose how the post sounds. Wholesome is safe. Spicy gets more attention, but also more haters and Heat.', 'Nada: pilih gaya post-mu. Wholesome itu aman. Spicy menarik lebih banyak perhatian, tapi juga menambah haters dan Heat.') },
    ],
  },
  mood: {
    title: tx('The best time of day', 'Waktu terbaik'),
    at: 'slot.now',
    what: tx('Here\'s the best time of day: each slot gives a bonus to one kind of action.', 'Ini waktu terbaik: tiap slot memberi bonus untuk satu jenis kegiatan.'),
    how: [
      { at: 'action.tab.hangouts', icon: 'duo', text: tx('Morning: hang out. You get closer to people faster.', 'Pagi: waktunya nongkrong. Kedekatanmu dengan orang lain naik lebih cepat.') },
      { at: 'action.tab.content', icon: 'money', text: tx('Afternoon: jobs pay more. Evening: more people see your post.', 'Siang: bayaran kerja lebih besar. Sore: post-mu dilihat lebih banyak orang.') },
      { at: 'slot.now', icon: 'dice', text: tx('Night: posting is risky. A post can do very well or very badly.', 'Malam: posting jadi berisiko. Hasilnya bisa sangat bagus atau sangat buruk.') },
    ],
  },
  adContract: {
    title: tx('Ad contracts', 'Kontrak iklan'),
    at: 'special.contract',
    what: tx('Here are ad contracts: sign with a sponsor to earn extra money from every post.', 'Ini kontrak iklan: tanda tangan dengan sponsor untuk mendapatkan uang tambahan dari tiap post.'),
    how: [
      { at: 'special.contract', icon: 'slot', text: tx('Signing uses one slot. The contract lasts 10 days.', 'Tanda tangan memakai satu slot. Kontraknya berlaku 10 hari.') },
      { at: 'special.contract', icon: 'money', text: tx('Choose one of three sponsors. Each one pays in a different way.', 'Pilih satu dari tiga sponsor. Cara membayarnya berbeda-beda.') },
      { at: 'special.contract', icon: 'calendar', text: tx('When the contract ends, come back here to sign a new one.', 'Setelah kontraknya habis, kembali ke sini untuk menandatangani yang baru.') },
    ],
  },
  hangouts: {
    title: tx('Hangouts', 'Nongkrong'),
    at: 'hang.people',
    what: tx('Here are hangouts: spend a slot with someone to become closer friends.', 'Ini nongkrong: pakai satu slot bersama seseorang supaya kalian makin dekat.'),
    how: [
      { at: 'hang.people', icon: 'bond', text: tx('Close friends help you. For example, they can send their followers to your post.', 'Teman dekat akan membantumu. Misalnya, mereka bisa mengajak followers-nya ke post-mu.') },
      { at: 'hang.spots', icon: 'camera', text: tx('Post right after a hangout to have your friend in it. More people will see it.', 'Posting tepat setelah nongkrong supaya temanmu ikut di dalamnya. Lebih banyak orang akan melihatnya.') },
      { at: 'hang.spots', icon: 'heat', text: tx('Hangouts lower your Burnout. Burnout is the Heat you get from working and posting too much.', 'Nongkrong menurunkan Burnout, yaitu Heat yang muncul karena terlalu banyak kerja dan posting.') },
    ],
  },
  out: {
    title: tx('Go out', 'Jalan'),
    at: 'out.list',
    what: tx('Here\'s Go out: visit a place to meet new people. It uses one slot and has no mini-game.', 'Ini Jalan: datangi satu tempat untuk bertemu orang baru. Memakai satu slot, tanpa mini-game.'),
    how: [
      { at: 'out.list', icon: 'town', text: tx('Choose one of three places. The places change every slot.', 'Pilih satu dari tiga tempat. Tempatnya berganti di tiap slot.') },
      { at: 'out.stranger', icon: 'profile', text: tx('A dark figure is someone you haven\'t met yet.', 'Siluet gelap adalah orang yang belum kamu kenal.') },
      { at: 'out.list', icon: 'dice', text: tx('Choose what to do when you get there. You can get followers, money or a new friend.', 'Setelah sampai, pilih apa yang ingin kamu lakukan. Kamu bisa mendapatkan followers, uang, atau teman baru.') },
    ],
  },
  series: {
    title: tx('Series', 'Serial'),
    at: 'series.card',
    what: tx('Here\'s a series: three posts that tell one story. Each part reaches more people than the last.', 'Ini serial: tiga post yang menceritakan satu kisah. Tiap bagian menjangkau lebih banyak orang dari sebelumnya.'),
    how: [
      { at: 'series.ideas', icon: 'clip', text: tx('Choose an idea and post part 1. It works like a normal post.', 'Pilih ide, lalu posting bagian 1. Caranya sama seperti post biasa.') },
      { at: 'series.card', icon: 'pin', text: tx('Then choose what happens in part 2. Your choice decides where or when you film it.', 'Lalu pilih kejadian di bagian 2. Pilihanmu menentukan di mana atau kapan kamu merekamnya.') },
      { at: 'series.steps', icon: 'views', text: tx('Part 2 reaches 20% more people and part 3 reaches 50% more. Don\'t wait too long, or people lose some interest.', 'Jangkauan meningkat sebesar 20% di bagian 2 dan 50% di bagian 3. Jangan menunggu terlalu lama, nanti minat orang berkurang.') },
    ],
  },
  trend: {
    title: tx('Trends', 'Tren'),
    at: 'composer.trend',
    what: tx('Here are trends: popular topics on Flaunt. Make a post that fits the trend and more people see it.', 'Ini tren: topik populer di Flaunt. Buat post yang cocok dengan tren supaya dilihat lebih banyak orang.'),
    how: [
      { at: 'composer.trend', icon: 'trend', text: tx('Check the trend bar to see how well your post fits.', 'Lihat bar tren untuk mengetahui seberapa cocok post-mu.') },
      { at: 'composer.place', icon: 'check', text: tx('Choose options with a green mark. They fit the trend.', 'Pilih opsi dengan tanda hijau. Itu yang cocok dengan tren.') },
      { at: 'composer.trend', icon: 'calendar', text: tx('A trend lasts three days. The Studio shows when the next one starts.', 'Satu tren berlangsung selama tiga hari. Studio menunjukkan kapan tren berikutnya dimulai.') },
    ],
  },
  special: {
    title: tx('Special actions', 'Aksi spesial'),
    at: 'special.card',
    what: tx('Here are special actions: you can do each one only once after it opens. They pay more than normal posts and jobs.', 'Ini aksi spesial: masing-masing hanya bisa dilakukan sekali setelah terbuka. Hasilnya lebih besar dari post dan kerja biasa.'),
    how: [
      { at: 'special.card', icon: 'slot', text: tx('They use slots, and most have a mini-game.', 'Aksi ini memakai slot, dan kebanyakan punya mini-game.') },
      { at: 'action.tab.special', icon: 'star', text: tx('After you do one, it goes away. An event can open it again.', 'Setelah dilakukan, aksinya menghilang. Kejadian tertentu bisa membukanya lagi.') },
    ],
  },
  offers: {
    title: tx('Brand offers', 'Tawaran brand'),
    at: 'offers.list',
    what: tx('Here are brand offers: make a post for a brand to get money or free items.', 'Ini tawaran brand: buat post untuk brand dan dapatkan uang atau barang gratis.'),
    how: [
      { at: 'offers.open', icon: 'mail', text: tx('Choose an offer and apply. Brands check your followers, niche and reputation.', 'Pilih tawaran, lalu lamar. Brand akan melihat followers, niche, dan reputasimu.') },
      { at: 'offers.due', icon: 'calendar', text: tx('If they accept you, make the post before the deadline.', 'Kalau diterima, buat post-nya sebelum batas waktu.') },
      { at: 'offers.list', icon: 'warning', text: tx('If you miss the deadline, you lose some fans and can\'t work with that brand for a while.', 'Kalau melewati batas waktu, kamu kehilangan sebagian fans dan brand itu tidak mau bekerja sama untuk sementara.') },
    ],
  },
  team: {
    title: tx('Your team', 'Timmu'),
    at: 'team.Manager',
    what: tx('Here\'s your team: hire people to help you. You pay once to hire them, then every week.', 'Ini timmu: rekrut orang untuk membantumu. Bayar sekali saat merekrut, lalu bayar tiap minggu.'),
    how: [
      { at: 'team.Editor', icon: 'star', text: tx('Editor: makes your posts better.', 'Editor: membuat post-mu lebih bagus.') },
      { at: 'team.Manager', icon: 'money', text: tx('Manager: gets you better pay.', 'Manajer: meningkatkan bayaranmu.') },
      { at: 'team.Moderator', icon: 'comment', text: tx('Moderator: answers your comments every night, so you can use the night slot for something else.', 'Moderator: membalas komentarmu tiap malam, jadi slot malam bisa kamu pakai untuk hal lain.') },
    ],
  },
  'store:clothing': {
    title: tx('Clothing store', 'Toko baju'),
    at: 'store.look',
    what: tx('Here\'s the clothing store: buy clothes to wear in your posts.', 'Ini toko baju: beli baju untuk dipakai di post-mu.'),
    how: [
      { at: 'store.items', icon: 'style', text: tx('Every piece has a style, like vintage or sporty. If the style fits a trend, more people see your post.', 'Tiap baju punya gaya, misalnya vintage atau sporty. Kalau gayanya cocok dengan tren, post-mu dilihat lebih banyak orang.') },
      { at: 'store.look', icon: 'home', text: tx('To change clothes, tap your character in the Studio.', 'Untuk ganti baju, ketuk karaktermu di Studio.') },
    ],
  },
  'store:equipment': {
    title: tx('Equipment store', 'Toko peralatan'),
    at: 'store.look',
    what: tx('Here\'s the equipment store: buy and upgrade equipment to make better posts. Better posts bring more followers.', 'Ini toko peralatan: beli dan upgrade peralatan supaya post-mu lebih bagus. Post yang bagus menambah followers.'),
    how: [
      { at: 'store.items', icon: 'camera', text: tx('There are four kinds: camera, light, sound and editing. Each one helps all your posts.', 'Ada empat jenis: kamera, lampu, suara, dan editing. Semuanya membantu setiap post-mu.') },
      { at: 'store.look', icon: 'money', text: tx('Better equipment also has a small running cost. You can see it before you buy.', 'Peralatan yang lebih bagus juga punya biaya perawatan kecil. Kamu bisa melihatnya sebelum membeli.') },
    ],
  },
  'store:furniture': {
    title: tx('Furniture store', 'Toko furnitur'),
    at: 'store.look',
    what: tx('Here\'s the furniture store: buy furniture for your room. Every piece makes all your posts a little better.', 'Ini toko furnitur: beli furnitur untuk kamarmu. Tiap barang membuat semua post-mu sedikit lebih bagus.'),
    how: [
      { at: 'store.look', icon: 'home', text: tx('To change your furniture later, tap it in the Studio.', 'Untuk mengganti furnitur nanti, ketuk barangnya di Studio.') },
      { at: 'store.items', icon: 'info', text: tx('Tap an item to see what it does before you buy it.', 'Ketuk barang untuk melihat kegunaannya sebelum membeli.') },
    ],
  },
  'store:realestate': {
    title: tx('Real-Estate Office', 'Kantor properti'),
    at: 'store.look',
    what: tx('Here\'s the Real-Estate Office: buy a bigger home. A bigger home fits more furniture, which makes your posts better.', 'Ini kantor properti: beli rumah yang lebih besar. Rumah besar memuat lebih banyak furnitur, jadi post-mu lebih bagus.'),
    how: [
      { at: 'store.pay', icon: 'money', text: tx('You pay once to move in, then you pay the home\'s costs. You can see both before you buy.', 'Bayar sekali untuk pindah, lalu bayar biaya rumahnya. Kamu bisa melihat keduanya sebelum membeli.') },
      { at: 'store.pay', icon: 'warning', text: tx('Keep some money after you move. If you go into debt, you can lose the home.', 'Sisakan uang setelah pindah. Kalau sampai berutang, kamu bisa kehilangan rumah itu.') },
    ],
  },
  'store:van': {
    title: tx('Yin and Yang Van', 'Van Yin dan Yang'),
    at: 'store.look',
    what: tx('Here\'s the Yin and Yang Van: buy mystery boxes with random items inside.', 'Ini Van Yin dan Yang: beli kotak misteri berisi barang acak.'),
    how: [
      { at: 'store.items', icon: 'box', text: tx('Boxes have clothes, furniture and pet items. Some are common, some are very rare.', 'Isinya baju, furnitur, dan barang peliharaan. Ada yang umum, ada yang sangat langka.') },
      { at: 'store.steps', icon: 'slot', text: tx('These four steps show how it works. You can read them here any time.', 'Empat langkah ini menjelaskan cara kerjanya. Kamu bisa membacanya di sini kapan saja.') },
      { at: 'store.tokens', icon: 'star', text: tx('If you get an item you already have, you get tokens instead. Goals also give tokens.', 'Kalau isinya sudah kamu punya, kamu mendapat token sebagai gantinya. Target juga memberi token.') },
      { at: 'store.look', icon: 'play', text: tx('Don\'t open a box yet if you want to open it in an Unboxing video.', 'Jangan buka kotaknya dulu kalau kamu ingin membukanya di video Unboxing.') },
    ],
  },
  'carry:uniform': {
    title: tx('Straight from work', 'Langsung dari kerja'),
    at: 'slot.now',
    what: tx('You just finished work and are still in your work clothes. This gives you a bonus in this slot.', 'Kamu baru selesai kerja dan masih memakai baju kerja. Kamu mendapat bonus di slot ini.'),
    how: [{ at: 'action.tab.content', icon: 'views', text: tx('Post now: more people see it.', 'Posting sekarang: post-mu dilihat lebih banyak orang.') }, { at: 'action.tab.hangouts', icon: 'duo', text: tx('Or hang out now: you get closer to your friend.', 'Atau nongkrong sekarang: kamu makin dekat dengan temanmu.') }, { at: 'slot.now', icon: 'slot', text: tx('The bonus only works in this slot.', 'Bonus ini hanya berlaku di slot ini.') }],
  },
  'carry:buzz': {
    title: tx('People recognize you', 'Orang-orang mengenalimu'),
    at: 'slot.now',
    what: tx('You just posted, and some customers will recognize you. This gives you a bonus in this slot.', 'Kamu baru saja posting, dan beberapa pelanggan akan mengenalimu. Kamu mendapat bonus di slot ini.'),
    how: [{ at: 'action.tab.jobs', icon: 'money', text: tx('Work now: you earn more tips.', 'Kerja sekarang: kamu mendapat lebih banyak tip.') }, { at: 'slot.now', icon: 'slot', text: tx('The bonus only works in this slot.', 'Bonus ini hanya berlaku di slot ini.') }],
  },
  'carry:friend': {
    title: tx('Your friend stays with you', 'Temanmu masih ikut'),
    at: 'slot.now',
    what: tx('You just hung out with a friend, and they want to be in your next post.', 'Kamu baru nongkrong dengan teman, dan dia ingin ikut di post-mu berikutnya.'),
    how: [{ at: 'action.tab.content', icon: 'views', text: tx('Post now: your friend is in it, and their followers see it too.', 'Posting sekarang: temanmu ikut di dalamnya, dan followers-nya juga melihatnya.') }, { at: 'slot.now', icon: 'slot', text: tx('The bonus only works in this slot.', 'Bonus ini hanya berlaku di slot ini.') }],
  },
  'carry:coffee': {
    title: tx('You had coffee', 'Kamu baru minum kopi'),
    at: 'slot.now',
    what: tx('You just had coffee. The next mini-game is a little easier.', 'Kamu baru minum kopi. Mini-game berikutnya sedikit lebih mudah.'),
    how: [{ at: 'action.tab.content', icon: 'star', text: tx('Make a post or work now to get more stars.', 'Buat post atau kerja sekarang supaya bintangnya lebih banyak.') }, { at: 'slot.now', icon: 'slot', text: tx('The bonus only works in this slot.', 'Bonus ini hanya berlaku di slot ini.') }],
  },
  'carry:notes': {
    title: tx('You read all your comments', 'Kamu membaca semua komentarmu'),
    at: 'slot.now',
    what: tx('You just answered your comments, so you know what people don\'t like.', 'Kamu baru membalas komentar, jadi kamu tahu apa yang tidak disukai orang.'),
    how: [{ at: 'action.tab.content', icon: 'hater', text: tx('Post now: you get about half as many new haters.', 'Posting sekarang: haters baru yang datang hanya sekitar setengahnya.') }, { at: 'slot.now', icon: 'slot', text: tx('The bonus only works in this slot.', 'Bonus ini hanya berlaku di slot ini.') }],
  },
  'carry:high': {
    title: tx('People are still watching', 'Orang-orang masih menonton'),
    at: 'slot.now',
    what: tx('You just did something big, and many people are looking at your profile.', 'Kamu baru melakukan sesuatu yang besar, dan banyak orang sedang melihat profilmu.'),
    how: [{ at: 'action.tab.content', icon: 'viral', text: tx('Post now: it has a better chance to become Popular.', 'Posting sekarang: peluangnya menjadi Popular lebih besar.') }, { at: 'slot.now', icon: 'slot', text: tx('The bonus only works in this slot.', 'Bonus ini hanya berlaku di slot ini.') }],
  },
} satisfies Record<string, FirstTimeCard>;

export type FirstTimeId = keyof typeof FIRST_TIMES;
