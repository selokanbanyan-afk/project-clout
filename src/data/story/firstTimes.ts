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
// SAFE TO EDIT. Say only what the game really does.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../../components/Icon';
import { tx } from '../../text/language';

export type FirstTimeCard = { title: string; what: string; at: string; how: { icon: IconName; text: string; at: string }[] };

export const FIRST_TIMES = {
  look: {
    title: tx('Outfit and vibe', 'Outfit dan nada'),
    at: 'composer.outfit',
    what: tx('Two more things you can choose for a post: what you wear, and what the caption sounds like.', 'Ada dua hal lagi yang bisa kamu pilih untuk post: bajumu, dan nada caption-nya.'),
    how: [
      { at: 'composer.outfit', icon: 'swap', text: tx('Outfit: change clothes for this picture. It is the same as tapping your character in the Studio.', 'Outfit: ganti baju untuk foto ini. Sama saja dengan mengetuk karaktermu di Studio.') },
      { at: 'composer.tone', icon: 'vibe', text: tx('Vibe: Wholesome is safe. Spicy gets more attention, but also brings haters and Heat.', 'Nada: Wholesome itu aman. Spicy lebih menarik perhatian, tapi nambah haters dan Heat.') },
    ],
  },
  mood: {
    title: tx('The best time of day', 'Waktu terbaik dalam sehari'),
    at: 'slot.now',
    what: tx('Each part of the day is best for one kind of action. Do things at the right time and you get more out of them. Any other time still works as before.', 'Tiap bagian hari paling cocok untuk satu jenis kegiatan. Lakukan di waktu yang pas, hasilnya lebih banyak. Di waktu lain, hasilnya tetap seperti biasa.'),
    how: [
      { at: 'action.tab.hangouts', icon: 'duo', text: tx('Morning: hangouts bring you closer to people.', 'Pagi: nongkrong bikin kamu makin dekat sama orang.') },
      { at: 'action.tab.content', icon: 'money', text: tx('Afternoon: jobs pay more. Evening: posts reach more people.', 'Siang: bayaran kerja lebih besar. Sore: post dilihat lebih banyak orang.') },
      { at: 'slot.now', icon: 'dice', text: tx('Night: posts are a gamble. About half do badly and half do very well.', 'Malam: posting itu judi. Kira-kira separuh jeblok, separuh meledak.') },
    ],
  },
  adContract: {
    title: tx('Ad contracts', 'Kontrak iklan'),
    at: 'special.contract',
    what: tx('You have 1K followers, so sponsors want you now. Sign with one and every post you make earns extra money.', 'Followers-mu sudah 1K, jadi sponsor mulai tertarik. Tanda tangan dengan satu sponsor, dan tiap post-mu dapat uang tambahan.'),
    how: [
      { at: 'special.contract', icon: 'slot', text: tx('Signing takes one slot. The contract then runs for 10 days.', 'Tanda tangannya makan satu slot. Kontraknya jalan 10 hari.') },
      { at: 'special.contract', icon: 'money', text: tx('Pick one of three sponsors. Each one pays in a different way.', 'Pilih satu dari tiga sponsor. Cara bayarnya beda-beda.') },
      { at: 'special.contract', icon: 'calendar', text: tx('When it ends, come back here and sign a new one.', 'Kalau sudah habis, balik ke sini dan tanda tangan yang baru.') },
    ],
  },
  hangouts: {
    title: tx('Hangouts', 'Nongkrong'),
    at: 'hang.people',
    what: tx('Spend a slot with someone you know. You don\'t gain followers from it, but friends make everything else easier.', 'Pakai satu slot bareng orang yang kamu kenal. Nggak nambah followers, tapi punya teman bikin semuanya lebih gampang.'),
    how: [
      { at: 'hang.people', icon: 'bond', text: tx('Your bond goes up. Close friends do you favours, like sending their followers to your post.', 'Kalian makin dekat. Teman dekat mau bantu kamu, misalnya mengarahkan followers mereka ke post-mu.') },
      { at: 'hang.spots', icon: 'camera', text: tx('If you post right after, your friend can be in it, and more people see it.', 'Kalau kamu langsung posting setelahnya, temanmu bisa ikut di fotonya, dan lebih banyak yang lihat.') },
      { at: 'hang.spots', icon: 'heat', text: tx('It lowers Burnout, the Heat you get from working and posting too much.', 'Menurunkan Burnout, Heat yang datang dari kebanyakan kerja dan posting.') },
    ],
  },
  out: {
    title: tx('Going out', 'Jalan'),
    at: 'out.list',
    what: tx('Go somewhere without a plan and see who is there. It\'s the best way to meet new people, and there is no mini-game.', 'Pergi tanpa rencana dan lihat ada siapa di sana. Cara terbaik ketemu orang baru, dan tanpa mini-game.'),
    how: [
      { at: 'out.list', icon: 'town', text: tx('Pick one of three places. They change with every part of the day.', 'Pilih satu dari tiga tempat. Pilihannya ganti di tiap bagian hari.') },
      { at: 'out.stranger', icon: 'profile', text: tx('A dark figure is someone you haven\'t met yet. Go there to find out who it is.', 'Siluet gelap artinya orang yang belum kamu kenal. Datangi kalau mau tahu siapa.') },
      { at: 'out.list', icon: 'dice', text: tx('Something happens and you choose what to do. It can bring followers, money or a new friend.', 'Ada kejadian, dan kamu yang pilih mau apa. Bisa dapat followers, uang, atau teman baru.') },
    ],
  },
  series: {
    title: tx('Series', 'Serial'),
    at: 'series.card',
    what: tx('A series is one story told over three posts. People who saw part 1 come back for the next parts, so each part reaches more people than a normal post.', 'Serial itu satu cerita dalam tiga post. Yang sudah nonton bagian 1 bakal balik lagi, jadi tiap bagian menjangkau lebih banyak orang dari post biasa.'),
    how: [
      { at: 'series.ideas', icon: 'clip', text: tx('Post part 1 today. It works like any other post.', 'Posting bagian 1 hari ini. Caranya sama kayak post lain.') },
      { at: 'series.card', icon: 'pin', text: tx('Then choose what part 2 is about. Your choice decides where or when you have to film it.', 'Lalu pilih bagian 2 tentang apa. Pilihanmu menentukan di mana atau kapan rekamannya.') },
      { at: 'series.steps', icon: 'views', text: tx('Part 2 reaches 20% more new people and part 3 reaches 50% more. Take as long as you need: after a few days people lose a little interest, that\'s all.', 'Bagian 2 menjangkau 20% lebih banyak orang baru, bagian 3 50% lebih banyak. Santai aja: setelah beberapa hari orang cuma agak kurang penasaran.') },
    ],
  },
  trend: {
    title: tx('Trends', 'Tren'),
    at: 'composer.trend',
    what: tx('One topic is trending on Flaunt right now. Posts that fit it are shown to more people.', 'Ada satu topik yang lagi tren di Flaunt. Post yang cocok ditunjukkan ke lebih banyak orang.'),
    how: [
      { at: 'composer.trend', icon: 'trend', text: tx('The trend bar in the post settings shows how well your post fits.', 'Bar tren di pengaturan post menunjukkan seberapa cocok post-mu.') },
      { at: 'composer.place', icon: 'check', text: tx('Look for the green marks: a place, a look or a style that fits the trend.', 'Cari tanda hijau: tempat, penampilan, atau gaya yang pas sama trennya.') },
      { at: 'composer.trend', icon: 'calendar', text: tx('A trend lasts three days. The Studio tells you which one comes next.', 'Tren berlangsung tiga hari. Studio memberi tahu tren berikutnya.') },
    ],
  },
  special: {
    title: tx('Special actions', 'Aksi spesial'),
    at: 'special.card',
    what: tx('Something that happened to you opened a one-off action. It pays more than a normal post or job.', 'Sesuatu yang kamu alami membuka aksi sekali pakai. Hasilnya lebih besar dari post atau kerjaan biasa.'),
    how: [
      { at: 'special.card', icon: 'slot', text: tx('It uses slots like everything else, and most of them have a mini-game.', 'Tetap makan slot seperti yang lain, dan kebanyakan ada mini-game-nya.') },
      { at: 'action.tab.special', icon: 'star', text: tx('Once you\'ve done it, it\'s gone until something opens it again.', 'Setelah dilakukan, aksinya hilang sampai ada yang membukanya lagi.') },
    ],
  },
  offers: {
    title: tx('Brand offers', 'Tawaran brand'),
    at: 'offers.list',
    what: tx('Brands pay you, or send you things, to post about them. This is how creators earn real money.', 'Brand membayarmu, atau mengirimimu barang, supaya kamu posting soal mereka. Dari sinilah kreator dapat uang beneran.'),
    how: [
      { at: 'offers.open', icon: 'mail', text: tx('Apply for an offer. Brands look at your followers, your niche and your reputation.', 'Lamar tawarannya. Brand melihat followers, niche, dan reputasimu.') },
      { at: 'offers.due', icon: 'calendar', text: tx('If they say yes, make the post before the day they give you.', 'Kalau diterima, bikin post-nya sebelum tanggal yang mereka kasih.') },
      { at: 'offers.list', icon: 'warning', text: tx('If you\'re late, you lose some fans and the brand stops working with you for a while.', 'Kalau telat, sebagian fans pergi dan brand itu nggak mau kerja sama dulu.') },
    ],
  },
  team: {
    title: tx('Your team', 'Timmu'),
    at: 'team.Manager',
    what: tx('Hire people to do part of the work for you. You pay them once to start, then every week.', 'Bayar orang untuk mengerjakan sebagian kerjaanmu. Sekali di awal, lalu tiap minggu.'),
    how: [
      { at: 'team.Editor', icon: 'star', text: tx('Editors make your posts better.', 'Editor bikin post-mu lebih bagus.') },
      { at: 'team.Manager', icon: 'money', text: tx('Managers get you better pay.', 'Manajer mencarikan bayaran yang lebih besar.') },
      { at: 'team.Moderator', icon: 'comment', text: tx('Moderators handle your comments every night, so your Night slot is free.', 'Moderator mengurus komentarmu tiap malam, jadi slot Malam-mu bebas.') },
    ],
  },
  'store:clothing': {
    title: tx('Clothing store', 'Toko baju'),
    at: 'store.look',
    what: tx('What you wear shows up in every post you make. Clothes that fit a trend get your post seen by more people.', 'Yang kamu pakai muncul di semua post-mu. Baju yang cocok sama tren bikin post dilihat lebih banyak orang.'),
    how: [
      { at: 'store.items', icon: 'style', text: tx('Each piece has a style, like vintage or sporty. Trends ask for a style.', 'Tiap baju punya gaya, misalnya vintage atau sporty. Tren minta gaya tertentu.') },
      { at: 'store.look', icon: 'home', text: tx('What you buy goes to your wardrobe. Tap your character in the Studio to get dressed.', 'Belanjaanmu masuk lemari. Ketuk karaktermu di Studio untuk ganti baju.') },
    ],
  },
  'store:equipment': {
    title: tx('Electronics store', 'Toko elektronik'),
    at: 'store.look',
    what: tx('Better equipment makes better posts, and better posts bring more followers. It works on every post you make from then on.', 'Peralatan bagus bikin post bagus, dan post bagus mendatangkan followers. Berlaku untuk semua post-mu setelahnya.'),
    how: [
      { at: 'store.items', icon: 'camera', text: tx('There are four kinds: camera, light, sound and editing.', 'Ada empat jenis: kamera, lampu, suara, dan editing.') },
      { at: 'store.look', icon: 'money', text: tx('Better gear also costs a little to keep. You see the price before you buy.', 'Alat yang lebih bagus ada biaya perawatannya. Harganya terlihat sebelum kamu beli.') },
    ],
  },
  'store:furniture': {
    title: tx('Furniture store', 'Toko furnitur'),
    at: 'store.look',
    what: tx('Every piece you put in your room makes all your posts a little better, and your room is in the picture when you post from home.', 'Tiap barang di kamarmu bikin semua post sedikit lebih bagus, dan kamarmu ikut kelihatan kalau kamu posting dari rumah.'),
    how: [
      { at: 'store.look', icon: 'home', text: tx('Tap something in your room in the Studio to change it later.', 'Mau ganti nanti? Ketuk barangnya di kamarmu, di Studio.') },
      { at: 'store.items', icon: 'info', text: tx('Tap an item to see what it does before you buy it.', 'Ketuk barang untuk lihat gunanya sebelum beli.') },
    ],
  },
  'store:realestate': {
    title: tx('Real-estate office', 'Kantor properti'),
    at: 'store.look',
    what: tx('A bigger home has room for more furniture, and furniture makes your posts better. It also looks better in the picture.', 'Rumah lebih besar muat lebih banyak furnitur, dan furnitur bikin post-mu lebih bagus. Di foto juga lebih cakep.'),
    how: [
      { at: 'store.pay', icon: 'money', text: tx('You pay once to move. After that the home has its own costs. You see them before you buy.', 'Pindahnya bayar sekali. Setelah itu rumahnya punya biaya sendiri. Semuanya terlihat sebelum kamu beli.') },
      { at: 'store.pay', icon: 'warning', text: tx('Don\'t move with your last money: if you fall into debt you can lose the home.', 'Jangan pindah pakai uang terakhirmu: kalau sampai berutang, rumahnya bisa hilang.') },
    ],
  },
  'store:van': {
    title: tx('The mystery van', 'Van misterius'),
    at: 'store.look',
    what: tx('Yin and Yang, two cats, sell boxes from their van. You don\'t know what is inside until you open one.', 'Yin dan Yang, dua kucing, jualan kotak dari van mereka. Isinya baru ketahuan setelah dibuka.'),
    how: [
      { at: 'store.items', icon: 'box', text: tx('Boxes hold clothes, furniture and things for pets, from common to very rare.', 'Isinya baju, furnitur, dan barang peliharaan, dari yang umum sampai yang langka banget.') },
      { at: 'store.steps', icon: 'slot', text: tx('These four steps stay here, so you can read them again.', 'Empat langkah ini selalu ada di sini, jadi bisa kamu baca lagi.') },
      { at: 'store.tokens', icon: 'star', text: tx('If you already have the item, you get tokens. Tokens also come from goals.', 'Kalau barangnya sudah kamu punya, kamu dapat token. Token juga datang dari target.') },
      { at: 'store.look', icon: 'play', text: tx('Keep a box closed and you can open it in an Unboxing video.', 'Jangan dibuka dulu, dan kamu bisa membukanya di video Unboxing.') },
    ],
  },
  'carry:uniform': {
    title: tx('Straight from work', 'Langsung dari kerja'),
    at: 'slot.now',
    what: tx('You just finished a shift and you\'re still wearing your work clothes. Followers like to see a creator\'s real day.', 'Baru selesai shift dan kamu masih pakai baju kerja. Followers suka lihat keseharian kreator yang asli.'),
    how: [{ at: 'action.tab.content', icon: 'views', text: tx('Post in this slot and more people see it.', 'Posting di slot ini dan lebih banyak yang lihat.') }, { at: 'action.tab.hangouts', icon: 'duo', text: tx('Or meet a friend: they laugh about the outfit and you get closer.', 'Atau temui teman: dia ngetawain bajumu, dan kalian makin dekat.') }, { at: 'slot.now', icon: 'slot', text: tx('It only counts for this slot. After that you\'ve changed.', 'Cuma berlaku di slot ini. Setelah itu kamu sudah ganti baju.') }],
  },
  'carry:buzz': {
    title: tx('People recognise you', 'Orang-orang mengenalimu'),
    at: 'slot.now',
    what: tx('You just posted, and people in town have seen it. If you go to work now, some customers know who you are.', 'Kamu baru posting, dan orang-orang di kota sudah lihat. Kalau sekarang kerja, sebagian pelanggan tahu kamu siapa.'),
    how: [{ at: 'action.tab.jobs', icon: 'money', text: tx('Do a job in this slot and you earn more in tips.', 'Kerja di slot ini dan tip-nya lebih besar.') }, { at: 'slot.now', icon: 'slot', text: tx('It only counts for this slot.', 'Cuma berlaku di slot ini.') }],
  },
  'carry:friend': {
    title: tx('Your friend stays with you', 'Temanmu masih ikut'),
    at: 'slot.now',
    what: tx('You just hung out with someone, and they\'re happy to be in your next post.', 'Kalian baru nongkrong, dan dia mau ikut di post berikutnya.'),
    how: [{ at: 'action.tab.content', icon: 'views', text: tx('Post in this slot: they\'re in the picture, and their followers see it too.', 'Posting di slot ini: dia ikut di fotonya, dan followers-nya juga lihat.') }, { at: 'slot.now', icon: 'slot', text: tx('It only counts for this slot. After that they go home.', 'Cuma berlaku di slot ini. Setelah itu dia pulang.') }],
  },
  'carry:coffee': {
    title: tx('You had coffee', 'Habis ngopi'),
    at: 'slot.now',
    what: tx('You\'re wide awake, so the next mini-game is a little easier.', 'Matamu melek banget, jadi mini-game berikutnya sedikit lebih gampang.'),
    how: [{ at: 'action.tab.content', icon: 'star', text: tx('A good moment for a post or a job where you want three stars.', 'Pas buat post atau kerjaan yang kamu incar tiga bintangnya.') }, { at: 'slot.now', icon: 'slot', text: tx('It only counts for this slot.', 'Cuma berlaku di slot ini.') }],
  },
  'carry:notes': {
    title: tx('You read all your comments', 'Kamu baca semua komentarmu'),
    at: 'slot.now',
    what: tx('You just moderated, so you know what annoys people about your posts.', 'Kamu baru moderasi, jadi kamu tahu apa yang bikin orang sebal dari post-mu.'),
    how: [{ at: 'action.tab.content', icon: 'hater', text: tx('Post in this slot and you get about half the new haters you normally would.', 'Posting di slot ini dan haters barunya kira-kira cuma setengah dari biasanya.') }, { at: 'slot.now', icon: 'slot', text: tx('It only counts for this slot.', 'Cuma berlaku di slot ini.') }],
  },
  'carry:high': {
    title: tx('People are still watching', 'Orang-orang masih nonton'),
    at: 'slot.now',
    what: tx('You just did something big and people are still on your profile.', 'Kamu baru bikin sesuatu yang besar, dan orang masih nongkrong di profilmu.'),
    how: [{ at: 'action.tab.content', icon: 'viral', text: tx('Post in this slot for a better chance of a Popular post.', 'Posting di slot ini, peluang jadi Ramai lebih besar.') }, { at: 'slot.now', icon: 'slot', text: tx('It only counts for this slot.', 'Cuma berlaku di slot ini.') }],
  },
} satisfies Record<string, FirstTimeCard>;

export type FirstTimeId = keyof typeof FIRST_TIMES;
