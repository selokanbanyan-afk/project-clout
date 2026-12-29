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
      what: tx('Here\'s your day: it has four slots (morning, afternoon, evening, night). Most actions use one slot.', 'Ini harimu: ada empat slot (pagi, siang, sore, malam). Kebanyakan kegiatan memakai satu slot.'),
      how: [
        { icon: 'actions', text: tx('Open Action to choose what to do in the next slot.', 'Buka Action untuk memilih kegiatan di slot berikutnya.') },
        { icon: 'night', text: tx('Use the night slot to answer comments, or skip that and do something else.', 'Pakai slot malam untuk membalas komentar, atau lewati dan lakukan hal lain.') },
        { icon: 'map', text: tx('Shopping, changing clothes and opening Flaunt don\'t use a slot.', 'Belanja, ganti baju, dan membuka Flaunt tidak memakai slot.') },
      ],
    },
  },
  {
    id: 'posts', name: tx('Making posts', 'Membuat post'), icon: 'camera', goesTo: { id: 'action', tab: 'content' },
    words: {
      what: tx('Here\'s how to make posts: choose a type, set it up and post it. Posts get you more followers.', 'Ini cara membuat post: pilih jenisnya, atur, lalu posting. Post menambah followers-mu.'),
      how: [
        { icon: 'camera', text: tx('Play the mini-game well to get more stars. More stars mean more followers.', 'Selesaikan mini-game dengan baik untuk menambah bintang. Lebih banyak bintang berarti lebih banyak followers.') },
        { icon: 'play', text: tx('Use Auto-post to skip the mini-game. It\'s faster, but you get less.', 'Pakai Auto-post untuk melewati mini-game. Lebih cepat, tapi hasilnya lebih sedikit.') },
        { icon: 'heart', text: tx('Your post keeps getting likes after you make it. Likes can bring a few more followers.', 'Post-mu terus mendapat likes setelah dibuat. Likes bisa menambah sedikit followers.') },
      ],
    },
  },
  {
    id: 'flaunt', name: 'Flaunt', icon: 'flaunt', goesTo: { id: 'flaunt', tab: 'feed' },
    words: {
      what: tx('Here\'s Flaunt: the app where you see your posts and other people\'s posts.', 'Ini Flaunt: aplikasi untuk melihat post-mu dan post orang lain.'),
      how: [
        { icon: 'heart', text: tx('Like other people\'s posts to get closer to them. It\'s free.', 'Beri like di post orang lain supaya kalian makin dekat. Gratis.') },
        { icon: 'profile', text: tx('Open Profile to see all your posts and how well they did.', 'Buka Profil untuk melihat semua post-mu dan hasilnya.') },
      ],
    },
  },
  {
    id: 'jobs', name: tx('Jobs', 'Kerja'), icon: 'job', goesTo: { id: 'action', tab: 'jobs' },
    words: {
      what: tx('Here are jobs: work a shift to earn money. This is the easiest way to get money at the start.', 'Ini Kerja: ambil satu shift untuk mendapatkan uang. Di awal, inilah cara termudah.'),
      how: [
        { icon: 'play', text: tx('Choose Manual to play a mini-game and earn more. Choose Automatic to finish faster and earn less.', 'Pilih Manual untuk main mini-game dan dibayar lebih. Pilih Otomatis untuk selesai lebih cepat dengan bayaran lebih kecil.') },
        { icon: 'heat', text: tx('Don\'t work all day. Too much work raises your Burnout.', 'Jangan bekerja seharian. Terlalu banyak kerja meningkatkan Burnout.') },
      ],
    },
  },
  {
    id: 'cash', name: tx('Cash', 'Uang'), icon: 'money',
    words: {
      what: tx('Here\'s your cash: use it to buy things and pay your living costs. You pay living costs every day.', 'Ini uangmu: pakai untuk membeli barang dan membayar biaya hidup. Biaya hidup dibayar tiap hari.'),
      how: [
        { icon: 'money', text: tx('Tap Cash at the top of the screen to see what you pay for.', 'Ketuk Uang di bagian atas layar untuk melihat apa saja yang kamu bayar.') },
        { icon: 'warning', text: tx('Keep it above $0. If you stay in debt, you lose followers first, then your things.', 'Jaga supaya tetap di atas $0. Kalau terus berutang, kamu kehilangan followers, lalu barang-barangmu.') },
      ],
    },
  },
  {
    id: 'comments', name: tx('Answering comments', 'Membalas komentar'), icon: 'comment', goesTo: { id: 'action', tab: 'moderation' },
    words: {
      what: tx('Here\'s how to answer comments: at night, choose what to do with each comment. This lowers your Heat.', 'Ini cara membalas komentar: di malam hari, pilih tindakan untuk tiap komentar. Ini menurunkan Heat.'),
      how: [
        { icon: 'heart', text: tx('Fan: like the comment.', 'Fan: beri like di komentarnya.') },
        { icon: 'comment', text: tx('Hater: reply. Some haters become fans.', 'Hater: balas. Sebagian hater akan menjadi fan.') },
        { icon: 'bot', text: tx('Bot: block it.', 'Bot: blokir.') },
      ],
    },
  },
  {
    id: 'heat', name: 'Heat', icon: 'heat',
    words: {
      what: tx('Here\'s your Heat: it shows how much trouble you\'re in. High Heat means more bad events.', 'Ini Heat-mu: menunjukkan seberapa gawat situasimu. Heat tinggi berarti lebih banyak kejadian buruk.'),
      how: [
        { icon: 'spicy', text: tx('It goes up when you make Spicy posts, work too much or ignore comments.', 'Meningkat kalau kamu membuat post Spicy, terlalu banyak bekerja, atau mengabaikan komentar.') },
        { icon: 'chill', text: tx('It goes down when you answer comments, rest or hang out with friends.', 'Menurun kalau kamu membalas komentar, beristirahat, atau nongkrong dengan teman.') },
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
      what: tx('Here are your goals: a list of what to do next. Finish a goal to get a reward.', 'Ini targetmu: daftar hal yang bisa kamu lakukan berikutnya. Selesaikan target untuk mendapatkan hadiah.'),
      how: [
        { icon: 'pin', text: tx('Tap a goal to go to the right screen.', 'Ketuk target untuk membuka layar yang tepat.') },
        { icon: 'check', text: tx('Take your time. Goals have no time limit.', 'Tidak perlu terburu-buru. Target tidak punya batas waktu.') },
      ],
    },
  },
  { id: 'look', name: tx('Outfit and vibe', 'Outfit dan nada'), icon: 'style', goesTo: { id: 'style' }, words: { first: 'look' } },
  {
    id: 'map', name: tx('The Map', 'Map'), icon: 'map', goesTo: { id: 'map' },
    words: {
      what: tx('Here\'s the Map: go to shops to buy things. Visiting a shop is free and doesn\'t use a slot.', 'Ini Map: datangi toko untuk membeli barang. Masuk ke toko itu gratis dan tidak memakai slot.'),
      how: [
        { icon: 'style', text: tx('Start with the clothing store. More shops open later.', 'Mulailah dari toko baju. Toko lain terbuka nanti.') },
        { icon: 'camera', text: tx('Buy clothes and wear them. They show in every post you make.', 'Beli baju dan pakai. Bajumu terlihat di semua post yang kamu buat.') },
      ],
    },
  },
  {
    id: 'people', name: tx('Other creators', 'Kreator lain'), icon: 'inbox', goesTo: { id: 'flaunt', tab: 'discover' },
    words: {
      what: tx('Here are other creators: follow them, answer their messages and become friends.', 'Ini kreator lain: follow mereka, balas pesannya, dan jalin pertemanan.'),
      how: [
        { icon: 'profile', text: tx('Open Discover to find and follow creators. If they follow you back, you like each other\'s posts.', 'Buka Jelajahi untuk mencari dan follow kreator. Kalau mereka follow balik, kalian saling memberi like.') },
        { icon: 'mail', text: tx('Open the Inbox to read and answer messages. This doesn\'t use a slot.', 'Buka Inbox untuk membaca dan membalas pesan. Ini tidak memakai slot.') },
      ],
    },
  },
  { id: 'hangouts', name: tx('Hangouts', 'Nongkrong'), icon: 'duo', goesTo: { id: 'action', tab: 'hangouts' }, words: { first: 'hangouts' } },
  { id: 'trend', name: tx('Trends', 'Tren'), icon: 'trend', goesTo: { id: 'action', tab: 'content' }, words: { first: 'trend' } },

  // ── With something to do ──
  { id: 'equipment', name: tx('Equipment store', 'Toko peralatan'), icon: 'equipment', goesTo: { id: 'map', store: 'equipment' }, opens: tx('Make {n} posts', 'Buat {n} post'), words: { first: 'store:equipment' } },
  { id: 'out', name: tx('Go out', 'Jalan'), icon: 'town', goesTo: { id: 'action', tab: 'out' }, opens: tx('Hang out with someone once', 'Nongkrong sekali dengan seseorang'), words: { first: 'out' } },
  { id: 'timing', name: tx('Best time of day', 'Waktu terbaik'), icon: 'morning', goesTo: { id: 'action', tab: 'content' }, opens: tx('Work {n} shifts', 'Selesaikan {n} shift kerja'), words: { first: 'mood' } },
  { id: 'realestate', name: tx('Real-Estate Office', 'Kantor properti'), icon: 'home', goesTo: { id: 'map', store: 'realestate' }, opens: tx('Have ${n} saved', 'Kumpulkan tabungan ${n}'), words: { first: 'store:realestate' } },
  {
    id: 'requests', name: tx('Requests and weekly briefs', 'Permintaan dan brief mingguan'), icon: 'mail', goesTo: { id: 'goals' }, opens: tx('Reach {n} followers', 'Capai {n} followers'),
    words: {
      what: tx('Here are requests and weekly briefs: extra tasks that give you rewards.', 'Ini permintaan dan brief mingguan: tugas tambahan yang memberimu hadiah.'),
      how: [
        { icon: 'mail', text: tx('Request: a creator asks you to make a certain post and pays you. Accept or decline it in your Inbox.', 'Permintaan: seorang kreator meminta post tertentu dan membayarmu. Terima atau tolak di Inbox.') },
        { icon: 'calendar', text: tx('If you accept, make the post before the deadline. If you miss it, you just don\'t get paid.', 'Kalau diterima, buat post-nya sebelum batas waktu. Kalau terlewat, kamu hanya tidak dibayar.') },
        { icon: 'trophy', text: tx('Weekly briefs: three small tasks in Goals. You get new ones every week, and you can skip them.', 'Brief mingguan: tiga tugas kecil di Target. Tugasnya berganti tiap minggu, dan boleh dilewati.') },
      ],
    },
  },
  { id: 'furniture', name: tx('Furniture store', 'Toko furnitur'), icon: 'home', goesTo: { id: 'map', store: 'furniture' }, opens: tx('Buy one piece of equipment', 'Beli satu peralatan'), words: { first: 'store:furniture' } },
  { id: 'series', name: tx('Series', 'Serial'), icon: 'clip', goesTo: { id: 'action', tab: 'content' }, opens: tx('Make {n} posts', 'Buat {n} post'), words: { first: 'series' } },
  {
    id: 'overnight', name: tx('Leave a post running', 'Biarkan post berjalan semalaman'), icon: 'night', opens: tx('Answer comments yourself on {n} nights', 'Balas komentar sendiri selama {n} malam'),
    words: {
      what: tx('Here\'s how to leave a post running: pick one of today\'s posts at the end of the day, then see the result in the morning.', 'Ini cara membiarkan post berjalan semalaman: di akhir hari, pilih satu post dari hari itu, lalu lihat hasilnya besok pagi.'),
      how: [
        { icon: 'dice', text: tx('You can gain a few fans, lose a few, or see no change.', 'Fans-mu bisa bertambah sedikit, berkurang sedikit, atau tetap.') },
        { icon: 'sleep', text: tx('You choose the post on the end-of-day screen. You can also skip it.', 'Pilih post-nya di layar akhir hari. Boleh juga dilewati.') },
      ],
    },
  },
  { id: 'offers', name: tx('Brand offers', 'Tawaran brand'), icon: 'deal', goesTo: { id: 'flaunt', tab: 'offers' }, opens: tx('Reach {n} followers', 'Capai {n} followers'), words: { first: 'offers' } },
  { id: 'van', name: tx('Yin and Yang Van', 'Van Yin dan Yang'), icon: 'box', goesTo: { id: 'map', store: 'van' }, opens: tx('Finish {n} goals', 'Selesaikan {n} target'), words: { first: 'store:van' } },
  { id: 'team', name: tx('Your team', 'Timmu'), icon: 'team', goesTo: { id: 'team' }, opens: tx('Reach {n} followers', 'Capai {n} followers'), words: { first: 'team' } },
];

export const findPart = (id: string): Part | undefined => PARTS.find((p) => p.id === id);
export const findTopic = (id: string): Part | Basic | undefined => findPart(id) ?? BASICS.find((b) => b.id === id);

/** What a part is and how to use it, wherever the words are kept. */
export function partWords(words: Words): { what: string; how: { icon: IconName; text: string }[] } {
  return 'first' in words ? FIRST_TIMES[words.first] : words;
}
