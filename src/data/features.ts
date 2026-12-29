// ─────────────────────────────────────────────────────────────
// THE PARTS OF THE GAME (v0.9, ADR-106), in the order they open. One list
// feeds the locks (dock, tabs, shops), "New today" and "Opening next" in the
// Studio, the "?" in a window's title bar, and the Guide (Menu › Guide).
//
//   name    what it is called in the game
//   what    one or two plain sentences: what it is and why you want it
//   how     how to use it, one thing each. `first` takes both from Brian's
//           one-time explanation instead (data/story/firstTimes.ts), so a
//           part is explained in one place only
//   opens   what the player does to open it (the number and the latest day are
//           in config/openingConfig.ts); parts without `opens` come with a day
//   goesTo  where it is
//
// What is open, and when: game/features.ts. SAFE TO EDIT: any text.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../components/Icon';
import { OPENING_DAYS, OPENING_KEYS } from '../config/openingConfig';
import { tx } from '../text/language';
import { FIRST_TIMES, type FirstTimeId } from './story/firstTimes';

export type DayPartId = keyof typeof OPENING_DAYS;
export type KeyPartId = keyof typeof OPENING_KEYS;
/** A part that opens. */
export type PartId = DayPartId | KeyPartId;
/** Open from the first morning: only in the Guide. */
export type BasicId = 'posts' | 'jobs' | 'comments' | 'day' | 'cash' | 'heat' | 'flaunt' | 'special';
export type TopicId = PartId | BasicId;

/** Where a part is (the same shape as a panel request, app/panelTypes.ts). */
export type PartPlace = { id: 'action' | 'flaunt' | 'map' | 'team' | 'goals' | 'style'; tab?: string; store?: 'clothing' | 'equipment' | 'furniture' | 'realestate' | 'van' };

type Words = { what: string; how: { icon: IconName; text: string }[] } | { first: FirstTimeId };
type Common = { name: string; icon: IconName; words: Words; goesTo?: PartPlace };
export type Part = Common & { id: PartId; opens?: string };
export type Basic = Common & { id: BasicId };

export const BASICS: Basic[] = [
  {
    id: 'day', name: tx('Your day', 'Harimu'), icon: 'slot',
    words: {
      what: tx('Every day has four slots: morning, afternoon, evening and night. Most things you do use one of them.', 'Tiap hari ada empat slot: pagi, siang, sore, dan malam. Kebanyakan kegiatan memakai satu slot.'),
      how: [
        { icon: 'actions', text: tx('Open Action and pick what to do with the next slot.', 'Buka Action dan pilih kegiatan untuk slot berikutnya.') },
        { icon: 'night', text: tx('The night slot is for answering comments. You can skip that and use the slot for something else.', 'Slot malam dipakai untuk membalas komentar. Boleh dilewati, lalu slotnya dipakai untuk hal lain.') },
        { icon: 'map', text: tx('Shopping, changing clothes and looking at Flaunt never use a slot.', 'Belanja, ganti baju, dan buka Flaunt nggak pernah memakai slot.') },
      ],
    },
  },
  {
    id: 'posts', name: tx('Making posts', 'Bikin post'), icon: 'camera', goesTo: { id: 'action', tab: 'content' },
    words: {
      what: tx('Posts bring you followers. More followers open better jobs, places and deals.', 'Post mendatangkan followers. Makin banyak followers, makin bagus kerjaan, tempat, dan deal yang terbuka.'),
      how: [
        { icon: 'camera', text: tx('Set up the post, then play a short mini-game. More stars mean more followers.', 'Atur post-nya, lalu main mini-game singkat. Makin banyak bintang, makin banyak followers.') },
        { icon: 'play', text: tx('Auto-post skips both. It is faster, but you get less.', 'Auto-post melewati keduanya. Lebih cepat, tapi hasilnya lebih sedikit.') },
        { icon: 'heart', text: tx('A post keeps getting likes for a while, and some of those people follow you too.', 'Likes terus bertambah selama beberapa waktu, dan sebagian orang itu ikut follow kamu.') },
      ],
    },
  },
  {
    id: 'flaunt', name: 'Flaunt', icon: 'flaunt', goesTo: { id: 'flaunt', tab: 'feed' },
    words: {
      what: tx('Flaunt is the app everybody posts on. Your posts, and everyone else\'s, are here.', 'Flaunt adalah aplikasi tempat semua orang posting. Post-mu dan post orang lain ada di sini.'),
      how: [
        { icon: 'heart', text: tx('Like someone\'s posts to get to know them. It is free.', 'Like post seseorang biar kalian saling kenal. Gratis.') },
        { icon: 'profile', text: tx('Your Profile shows all your posts and how they did.', 'Di Profil ada semua post-mu dan hasilnya.') },
      ],
    },
  },
  {
    id: 'jobs', name: tx('Jobs', 'Kerja'), icon: 'job', goesTo: { id: 'action', tab: 'jobs' },
    words: {
      what: tx('A job pays you money right away. You need it while your posts don\'t earn much yet.', 'Kerja langsung ngasih kamu uang. Kamu butuh ini selama post-mu belum menghasilkan banyak.'),
      how: [
        { icon: 'play', text: tx('Manual means you play the job\'s mini-game and earn more. Automatic is quicker and pays less.', 'Manual artinya kamu main mini-game dan dibayar lebih. Otomatis lebih cepat, tapi bayarannya lebih kecil.') },
        { icon: 'heat', text: tx('Working all day long raises your Burnout, so mix it with other things.', 'Kerja seharian penuh menaikkan Burnout, jadi selingi dengan hal lain.') },
      ],
    },
  },
  {
    id: 'cash', name: tx('Cash', 'Uang'), icon: 'money',
    words: {
      what: tx('Food, the bus and your home cost a little every day, even when you do nothing.', 'Makan, ongkos, dan rumahmu makan biaya tiap hari, walau kamu nggak ngapa-ngapain.'),
      how: [
        { icon: 'money', text: tx('Tap Cash at the top to see where your money goes.', 'Ketuk Uang di atas untuk lihat ke mana uangmu pergi.') },
        { icon: 'warning', text: tx('Below zero you are in debt. After a few days you lose followers, and later your things.', 'Di bawah nol artinya kamu berutang. Setelah beberapa hari followers-mu berkurang, lalu barang-barangmu ikut hilang.') },
      ],
    },
  },
  {
    id: 'comments', name: tx('Answering comments', 'Balas komentar'), icon: 'comment', goesTo: { id: 'action', tab: 'moderation' },
    words: {
      what: tx('Every night you can answer the comments on your posts. It lowers your Heat and turns some haters into fans.', 'Tiap malam kamu bisa membalas komentar di post-mu. Heat-mu turun, dan sebagian haters jadi fans.'),
      how: [
        { icon: 'heart', text: tx('Fans: like their comment.', 'Fans: kasih like.') },
        { icon: 'comment', text: tx('Haters: reply. Some of them change their mind.', 'Haters: balas. Sebagian bakal berubah pikiran.') },
        { icon: 'bot', text: tx('Bots: block them.', 'Bot: blokir.') },
      ],
    },
  },
  {
    id: 'heat', name: 'Heat', icon: 'heat',
    words: {
      what: tx('Heat shows how much trouble you are in. The higher it is, the more often bad things happen to you.', 'Heat menunjukkan seberapa gawat situasimu. Makin tinggi, makin sering ada kejadian buruk.'),
      how: [
        { icon: 'spicy', text: tx('It goes up when you post something spicy, overwork yourself or ignore your comments.', 'Naik kalau kamu posting yang Spicy, kebanyakan kerja, atau mengabaikan komentar.') },
        { icon: 'chill', text: tx('It goes down when you answer comments, rest or see friends.', 'Turun kalau kamu membalas komentar, istirahat, atau ketemu teman.') },
      ],
    },
  },
  { id: 'special', name: tx('Special actions', 'Aksi spesial'), icon: 'star', goesTo: { id: 'action', tab: 'special' }, words: { first: 'special' } },
];

export const PARTS: Part[] = [
  // ── With a day: Brian shows each of these in the tutorial ──
  {
    id: 'goals', name: tx('Goals', 'Target'), icon: 'trophy', goesTo: { id: 'goals' },
    words: {
      what: tx('A short list of things to do next. Each one you finish gives you a reward.', 'Daftar pendek hal yang bisa kamu lakukan berikutnya. Tiap target yang selesai ngasih hadiah.'),
      how: [
        { icon: 'pin', text: tx('Tap a goal to go to the place where you do it.', 'Ketuk target untuk langsung ke tempatnya.') },
        { icon: 'check', text: tx('You don\'t have to hurry. Goals have no deadline.', 'Santai aja. Target nggak punya batas waktu.') },
      ],
    },
  },
  { id: 'look', name: tx('Outfit and vibe', 'Outfit dan nada'), icon: 'style', goesTo: { id: 'style' }, words: { first: 'look' } },
  {
    id: 'map', name: tx('The Map', 'Map'), icon: 'map', goesTo: { id: 'map' },
    words: {
      what: tx('The Map shows the town and its shops. Looking around is free and never uses a slot.', 'Map menunjukkan kota dan toko-tokonya. Lihat-lihat gratis dan nggak pernah memakai slot.'),
      how: [
        { icon: 'style', text: tx('The clothing store is open first. The other shops open later.', 'Toko baju buka duluan. Toko lain menyusul.') },
        { icon: 'camera', text: tx('What you wear is in the picture of every post you make.', 'Yang kamu pakai kelihatan di semua post-mu.') },
      ],
    },
  },
  {
    id: 'people', name: tx('Other creators', 'Kreator lain'), icon: 'inbox', goesTo: { id: 'flaunt', tab: 'discover' },
    words: {
      what: tx('Discover shows you who else is on Flaunt, and the Inbox is where they write to you.', 'Di Jelajahi ada siapa saja di Flaunt, dan di Inbox mereka mengirim pesan ke kamu.'),
      how: [
        { icon: 'profile', text: tx('Follow people you like. If they follow you back, you are mutuals and like each other\'s posts.', 'Follow orang yang kamu suka. Kalau dia follow balik, kalian mutual dan saling nge-like post.') },
        { icon: 'mail', text: tx('Answer messages in the Inbox. There is no hurry, and it uses no slot.', 'Balas pesan di Inbox. Nggak perlu buru-buru, dan nggak memakai slot.') },
      ],
    },
  },
  { id: 'hangouts', name: tx('Hangouts', 'Nongkrong'), icon: 'duo', goesTo: { id: 'action', tab: 'hangouts' }, words: { first: 'hangouts' } },
  { id: 'trend', name: tx('Trends', 'Tren'), icon: 'trend', goesTo: { id: 'action', tab: 'content' }, words: { first: 'trend' } },

  // ── With something to do ──
  { id: 'equipment', name: tx('Equipment store', 'Toko peralatan'), icon: 'equipment', goesTo: { id: 'map', store: 'equipment' }, opens: tx('Make {n} posts', 'Bikin {n} post'), words: { first: 'store:equipment' } },
  { id: 'out', name: tx('Go out', 'Jalan'), icon: 'town', goesTo: { id: 'action', tab: 'out' }, opens: tx('Hang out with someone once', 'Nongkrong sekali sama seseorang'), words: { first: 'out' } },
  { id: 'timing', name: tx('Best time of day', 'Waktu terbaik'), icon: 'morning', goesTo: { id: 'action', tab: 'content' }, opens: tx('Work {n} shifts', 'Kerja {n} shift'), words: { first: 'mood' } },
  { id: 'realestate', name: tx('Real-Estate Office', 'Kantor properti'), icon: 'home', goesTo: { id: 'map', store: 'realestate' }, opens: tx('Have ${n} saved', 'Punya tabungan ${n}'), words: { first: 'store:realestate' } },
  {
    id: 'requests', name: tx('Requests and weekly briefs', 'Permintaan dan brief mingguan'), icon: 'mail', goesTo: { id: 'goals' }, opens: tx('Reach {n} followers', 'Capai {n} followers'),
    words: {
      what: tx('Creators start asking you for a certain post, and pay you for it. There are also three small challenges every week.', 'Kreator mulai minta post tertentu dan membayarmu. Ada juga tiga tantangan kecil tiap minggu.'),
      how: [
        { icon: 'mail', text: tx('A request arrives in your Inbox. Say yes or no there.', 'Permintaannya masuk ke Inbox. Terima atau tolak di sana.') },
        { icon: 'calendar', text: tx('If you say yes, make the post before the day they need it. If you miss it, nothing bad happens.', 'Kalau diterima, bikin post-nya sebelum harinya. Kalau telat, nggak ada hukuman.') },
        { icon: 'trophy', text: tx('The weekly briefs are in Goals. They are optional, and new ones come every week.', 'Brief mingguan ada di Target. Nggak wajib, dan tiap minggu ganti.') },
      ],
    },
  },
  { id: 'furniture', name: tx('Furniture store', 'Toko furnitur'), icon: 'home', goesTo: { id: 'map', store: 'furniture' }, opens: tx('Buy one piece of equipment', 'Beli satu peralatan'), words: { first: 'store:furniture' } },
  { id: 'series', name: tx('Series', 'Serial'), icon: 'clip', goesTo: { id: 'action', tab: 'content' }, opens: tx('Make {n} posts', 'Bikin {n} post'), words: { first: 'series' } },
  {
    id: 'overnight', name: tx('Leave a post running', 'Biarkan post jalan semalaman'), icon: 'night', opens: tx('Answer comments yourself on {n} nights', 'Balas komentar sendiri {n} malam'),
    words: {
      what: tx('At the end of the day you can leave one of today\'s posts running overnight. In the morning you see how it went.', 'Di akhir hari kamu bisa membiarkan satu post hari ini jalan semalaman. Paginya kamu lihat hasilnya.'),
      how: [
        { icon: 'dice', text: tx('It is a small bet: it can bring a few more fans, do nothing or cost you a few.', 'Ini taruhan kecil: fans bisa nambah sedikit, tetap, atau berkurang sedikit.') },
        { icon: 'sleep', text: tx('You choose it on the screen that shows how your day went. You can also leave it.', 'Pilihannya ada di layar rekap harimu. Boleh juga dilewati.') },
      ],
    },
  },
  { id: 'offers', name: tx('Brand offers', 'Tawaran brand'), icon: 'deal', goesTo: { id: 'flaunt', tab: 'offers' }, opens: tx('Reach {n} followers', 'Capai {n} followers'), words: { first: 'offers' } },
  { id: 'van', name: tx('Yin and Yang Van', 'Van Yin dan Yang'), icon: 'box', goesTo: { id: 'map', store: 'van' }, opens: tx('Reach {n} goals', 'Selesaikan {n} target'), words: { first: 'store:van' } },
  { id: 'team', name: tx('Your team', 'Timmu'), icon: 'team', goesTo: { id: 'team' }, opens: tx('Reach {n} followers', 'Capai {n} followers'), words: { first: 'team' } },
];

export const findPart = (id: string): Part | undefined => PARTS.find((p) => p.id === id);
export const findTopic = (id: string): Part | Basic | undefined => findPart(id) ?? BASICS.find((b) => b.id === id);

/** What a part is and how to use it, wherever the words are kept. */
export function partWords(words: Words): { what: string; how: { icon: IconName; text: string }[] } {
  return 'first' in words ? FIRST_TIMES[words.first] : words;
}
