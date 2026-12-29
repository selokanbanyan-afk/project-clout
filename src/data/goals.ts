// ─────────────────────────────────────────────────────────────
// PROGRESSION CONTENT (Milestone 6, v0.5). The structure comes from
// the two-shot build; the entries are rewritten for our game (our
// places, content types, jobs, creators and tiers).
//
//   GOALS        a career board in stages: three open at a time, no
//                timers, no streaks (the GDD dropped daily tasks). The
//                first stages introduce the game part by part.
//   BRIEFS       three optional weekly challenges from 100 followers.
//   REQUESTS     a creator asks for a particular post or shift.
//   MILESTONES   follower counts between the tiers, each with a gift.
//   ACHIEVEMENTS lifetime feats, 10 tokens each.
//
// Rewards spread across every currency: money, tokens, fans and
// bond (M11: was rapport). Counters live in state.progress.stats (game/progress.ts).
// SAFE TO EXPERIMENT: amounts are placeholders.
// ─────────────────────────────────────────────────────────────

import { PEOPLE } from './people';
import type { GameState } from '../game/types';
import { findHome } from './homes';
import { findOffer } from './creators';
import { tx } from '../text/language';

export type Reward = { money?: number; tokens?: number; fans?: number; bond?: { creator: string; points: number; why?: string } };

const st = (k: string) => (s: GameState) => s.progress.stats[k] ?? 0;
const followers = (s: GameState) => s.player.fans + s.player.haters;
const count = (prefix: string) => (s: GameState) => Object.keys(s.progress.stats).filter((k) => k.startsWith(prefix)).length;
// M11: the Best Friend's bond is given, not earned, so it doesn't count towards goals.
const GIVEN = new Set(PEOPLE.filter((p) => p.kind === 'bestFriend').map((p) => p.id));
const bondAtLeast = (min: number) => (s: GameState) => Object.entries(s.social.bonds).filter(([id, b]) => !GIVEN.has(id) && b.score >= min).length;
const minEquipment = (s: GameState) => Math.min(...Object.values(s.owned.equipment));
const homeTier = (s: GameState) => findHome(s.owned.homeId).tier;
/** Pieces standing in the home (the room comes with a bed). */
const furnished = (s: GameState) => Object.values(s.owned.placed).filter(Boolean).length;
const threesIn = (min: number) => (s: GameState) => Object.values(s.progress.mastery).filter((m) => m.threes >= min).length;

/** The screen a goal sends you to when you click it in Goals. */
export type GoalPlace = { id: 'action' | 'flaunt' | 'map' | 'team'; tab?: string; store?: 'clothing' | 'equipment' | 'furniture' | 'realestate' | 'van' };
/**
 * `why`: one plain sentence on what this part of the game is good for (the first stages teach with it).
 * `saving`: it stays in Goals › Saving up for from the start instead of waiting for its turn on the board.
 */
export type Goal = { id: string; stage: GoalStage; text: string; value: (s: GameState) => number; target: number; reward: Reward; hint: string; why?: string; goesTo?: GoalPlace; saving?: true };

/**
 * v0.9 (ADR-103): the board goes in stages, so the first three weeks show the game a part at a time.
 * `about` says what a stage is for. Rough days for a player who posts twice and works once a day.
 */
export type GoalStage = 'start' | 'better' | 'own' | 'name' | 'career';
export const GOAL_STAGES: { id: GoalStage; name: string; about: string }[] = [
  // Days 1 to 4
  { id: 'start', name: tx('First steps', 'Langkah pertama'), about: tx('Posts bring followers. Jobs bring money.', 'Post mendatangkan followers. Kerja mendatangkan uang.') },
  // Days 4 to 9
  { id: 'better', name: tx('Better posts', 'Post yang lebih bagus'), about: tx('Trends, equipment and your room all make posts do better.', 'Tren, peralatan, dan kamarmu membuat hasil post lebih bagus.') },
  // Days 8 to 15
  { id: 'own', name: tx('A place of your own', 'Tempatmu sendiri'), about: tx('Meet people, grow, and save up to move out.', 'Bertemu orang baru, berkembang, dan menabung untuk pindah.') },
  // Days 14 to 28
  { id: 'name', name: tx('Making a name', 'Mulai dikenal'), about: tx('Bigger stories, more places and your first brands.', 'Kisah yang lebih besar, lebih banyak tempat, dan brand pertamamu.') },
  { id: 'career', name: tx('Your career', 'Kariermu'), about: tx('Big goals that take a long time.', 'Target besar yang butuh waktu lama.') },
];

/** In order: the board always shows the first three not yet done. */
export const GOALS: Goal[] = [
  { id: 'g-post', stage: 'start', text: tx('Publish your first post', 'Buat post pertamamu'), value: st('posts'), target: 1, reward: { money: 20 }, why: tx('Posts bring you followers. While you\'re small, fans also tip a few dollars for each post.', 'Post menambah followers. Selama kamu masih kecil, fans juga memberi tip beberapa dolar untuk tiap post.'), hint: tx('Action → Content', 'Action → Konten'), goesTo: { id: 'action', tab: 'content' } },
  { id: 'g-shift', stage: 'start', text: tx('Finish a job shift', 'Selesaikan satu shift kerja'), value: st('jobs'), target: 1, reward: { money: 15 }, why: tx('A job gives you steady money for your living costs.', 'Pekerjaan memberimu uang yang pasti untuk biaya hidup.'), hint: tx('Action → Jobs', 'Action → Kerja'), goesTo: { id: 'action', tab: 'jobs' } },
  { id: 'g-clothes', stage: 'start', text: tx('Buy something to wear', 'Beli sesuatu untuk dipakai'), value: st('clothes'), target: 1, reward: { money: 20 }, why: tx('What you wear shows in every post, and trends often ask for a style.', 'Bajumu terlihat di tiap post, dan tren sering meminta gaya tertentu.'), hint: tx('Map → Clothing store', 'Map → Toko baju'), goesTo: { id: 'map', store: 'clothing' } },
  { id: 'g-three', stage: 'start', text: tx('Get 3 stars in any mini-game', 'Dapatkan 3 bintang di mini-game apa pun'), value: st('threes'), target: 1, reward: { money: 20 }, why: tx('More stars bring you more followers and money.', 'Makin banyak bintang, makin banyak followers dan uang yang kamu dapat.'), hint: tx('Choose Manual to play the mini-game', 'Pilih Manual untuk main mini-game') },
  { id: 'g-manual-mod', stage: 'start', text: tx('Moderate a night yourself', 'Moderasi komentar sendiri selama satu malam'), value: (s) => st('mods')(s) || (s.owned.team.some((m) => m.role === 'Moderator') ? 1 : 0), target: 1, reward: { tokens: 5 }, why: tx('Answering comments at night keeps your Heat low.', 'Membalas komentar di malam hari menjaga Heat tetap rendah.'), hint: tx('Night → Moderate → Manual', 'Malam → Moderasi → Manual'), goesTo: { id: 'action', tab: 'moderation' } },
  { id: 'g-gear', stage: 'better', text: tx('Upgrade any equipment', 'Upgrade peralatan apa pun'), value: st('gear'), target: 1, reward: { money: 30 }, why: tx('Better equipment improves every post. The cheapest upgrade is $35.', 'Peralatan yang lebih bagus meningkatkan semua post. Upgrade termurah seharga $35.'), hint: tx('Map → Equipment store', 'Map → Toko peralatan'), goesTo: { id: 'map', store: 'equipment' } },
  { id: 'g-trend', stage: 'better', text: tx('Ride a trend', 'Ikuti satu tren'), value: st('trend'), target: 1, reward: { money: 30 }, why: tx('A post that fits the trend reaches more people. A new trend starts every week.', 'Post yang cocok dengan tren menjangkau lebih banyak orang. Tiap minggu ada tren baru.'), hint: tx('Wear the trending style, or shoot where it fits', 'Pakai gaya yang sedang tren, atau buat post di tempat yang cocok'), goesTo: { id: 'action', tab: 'content' } },
  { id: 'g-hangout', stage: 'better', text: tx('Hang out with someone', 'Nongkrong dengan seseorang'), value: st('hangouts'), target: 1, reward: { tokens: 5 }, why: tx('Hangouts lower Burnout, and close friends help your posts.', 'Nongkrong menurunkan Burnout, dan teman dekat membantu post-mu.'), hint: tx('Action → Hangouts', 'Action → Nongkrong'), goesTo: { id: 'action', tab: 'hangouts' } },
  { id: 'g-out', stage: 'better', text: tx('Go out and see who is there', 'Jalan dan lihat siapa yang ada di sana'), value: st('outings'), target: 1, reward: { tokens: 5 }, why: tx('This is how you meet new people. There\'s no mini-game.', 'Begini cara bertemu orang baru. Tidak ada mini-game.'), hint: tx('Action → Go out', 'Action → Jalan'), goesTo: { id: 'action', tab: 'out' } },
  { id: 'g-room', stage: 'better', text: tx('Put something new in your room', 'Taruh barang baru di kamarmu'), value: furnished, target: 2, reward: { money: 30 }, why: tx('Everything in your room makes all your posts a little better.', 'Semua barang di kamar membuat semua post-mu sedikit lebih bagus.'), hint: tx('Map → Furniture store, then tap your room', 'Map → Toko furnitur, lalu ketuk kamarmu'), goesTo: { id: 'map', store: 'furniture' } },
  { id: 'g-gear3', stage: 'own', text: tx('Buy 3 equipment upgrades', 'Beli 3 upgrade peralatan'), value: st('gear'), target: 3, reward: { tokens: 10 }, why: tx('Camera, lighting, audio and editing each help different kinds of posts.', 'Kamera, lampu, audio, dan editing membantu jenis post yang berbeda-beda.'), hint: tx('Map → Equipment store', 'Map → Toko peralatan'), goesTo: { id: 'map', store: 'equipment' } },
  { id: 'g-mutual', stage: 'own', text: tx('Get acquainted with a creator', 'Berkenalan dengan satu kreator'), value: bondAtLeast(5), target: 1, reward: { money: 30 }, why: tx('Collabs work with a mutual or a friend, so get to know someone first.', 'Collab hanya bisa dengan mutual atau teman, jadi berkenalanlah dulu.'), hint: tx('Like their posts on different days', 'Beri like di post mereka pada hari yang berbeda'), goesTo: { id: 'flaunt', tab: 'discover' } },
  { id: 'g-jobkinds', stage: 'own', text: tx('Try 3 different jobs', 'Coba 3 pekerjaan berbeda'), value: count('j_'), target: 3, reward: { money: 40 }, why: tx('Every job has its own mini-game and pay.', 'Tiap pekerjaan punya mini-game dan bayaran sendiri.'), hint: tx('Some jobs need a certain reputation', 'Beberapa pekerjaan membutuhkan reputasi tertentu'), goesTo: { id: 'action', tab: 'jobs' } },
  { id: 'g-1k', stage: 'own', text: tx('Reach 1,000 followers', 'Capai 1.000 followers'), value: followers, target: 1_000, reward: { money: 80 }, why: tx('At 1,000 followers you become Micro, which opens short videos and ad contracts.', 'Di 1.000 followers kamu menjadi Micro, yang membuka video pendek dan kontrak iklan.'), hint: tx('Post on trend, with three stars', 'Buat post sesuai tren, dengan tiga bintang'), goesTo: { id: 'action', tab: 'content' } },
  { id: 'g-move', stage: 'own', text: tx('Move out of Brian\'s spare room', 'Pindah dari kamar kosong Brian'), value: homeTier, target: 2, reward: { money: 100, tokens: 10 }, why: tx('Your own place has room for more furniture, so your posts do better.', 'Tempatmu sendiri memuat lebih banyak furnitur, jadi hasil post-mu lebih bagus.'), hint: tx('Map → Real-Estate Office', 'Map → Kantor properti'), goesTo: { id: 'map', store: 'realestate' }, saving: true },
  { id: 'g-series', stage: 'name', text: tx('Finish a series of three posts', 'Selesaikan serial tiga post'), value: (s) => Object.keys(s.series?.done ?? {}).length, target: 1, reward: { tokens: 15 }, why: tx('A series tells one story in three posts, and each part reaches more people than the last.', 'Serial menceritakan satu kisah dalam tiga post. Tiap bagian menjangkau lebih banyak orang dari sebelumnya.'), hint: tx('Action → Content → Start a series', 'Action → Konten → Mulai serial'), goesTo: { id: 'action', tab: 'content' } },
  { id: 'g-places', stage: 'name', text: tx('Post from 4 different places', 'Posting dari 4 tempat berbeda'), value: count('l_'), target: 4, reward: { tokens: 10 }, why: tx('Each place suits different topics and trends.', 'Tiap tempat cocok untuk topik dan tren yang berbeda.'), hint: tx('Work, shop or meet someone at a place to open it', 'Kerja, belanja, atau temui seseorang di suatu tempat untuk membukanya'), goesTo: { id: 'action', tab: 'content' } },
  { id: 'g-offer', stage: 'name', text: tx('Apply for a brand offer', 'Lamar satu tawaran brand'), value: (s) => Object.keys(s.flaunt.offers).length, target: 1, reward: { money: 60 }, why: tx('Brands pay you or send you things for a post.', 'Brand membayarmu atau mengirim barang sebagai ganti satu post.'), hint: tx('Flaunt → Offers', 'Flaunt → Tawaran'), goesTo: { id: 'flaunt', tab: 'offers' } },
  { id: 'g-requests', stage: 'name', text: tx('Finish 3 creator requests', 'Selesaikan 3 permintaan kreator'), value: st('reqs'), target: 3, reward: { tokens: 15 }, why: tx('A creator asks for a certain post. They pay you, and you get closer.', 'Seorang kreator meminta post tertentu. Kamu dibayar, dan kalian makin dekat.'), hint: tx('Requests arrive in your Inbox', 'Permintaan masuk ke Inbox') },
  { id: 'g-videos', stage: 'name', text: tx('Publish 10 short videos', 'Posting 10 video pendek'), value: st('c_short-video'), target: 10, reward: { money: 250 }, why: tx('Videos reach more people than photos.', 'Video menjangkau lebih banyak orang daripada foto.'), hint: tx('Videos earn ad money from 5K followers', 'Video menghasilkan uang iklan mulai 5K followers'), goesTo: { id: 'action', tab: 'content' } },
  { id: 'g-10k', stage: 'career', text: tx('Reach 10,000 followers', 'Capai 10.000 followers'), value: followers, target: 10_000, reward: { money: 400 }, hint: tx('At 10,000 you become Rising', 'Di 10.000 followers kamu menjadi Rising') },
  { id: 'g-hire', stage: 'career', text: tx('Hire someone', 'Rekrut seseorang'), value: (s) => s.owned.team.length, target: 1, reward: { money: 200 }, hint: 'Team', goesTo: { id: 'team' } },
  { id: 'g-collab', stage: 'career', text: tx('Post a collab', 'Buat satu post collab'), value: st('c_collab'), target: 1, reward: { tokens: 20, bond: { creator: 'rio', points: 2 } }, hint: tx('Ask a mutual or a friend in Flaunt', 'Ajak mutual atau temanmu di Flaunt'), goesTo: { id: 'flaunt', tab: 'discover' } },
  { id: 'g-gear4', stage: 'career', text: tx('Get all equipment to tier 4', 'Tingkatkan semua peralatan ke tier 4'), value: minEquipment, target: 4, reward: { money: 900 }, hint: tx('The lowest one counts', 'Yang terendah yang dihitung') },
  { id: 'g-duel', stage: 'career', text: tx('Win a Flaunt Duel', 'Menangkan Duel Flaunt'), value: st('duels'), target: 1, reward: { tokens: 30 }, hint: tx('Weekly, from 25K followers', 'Tiap minggu, mulai 25K followers') },
  { id: 'g-viral', stage: 'career', text: tx('Have a post go Viral', 'Buat satu post Viral'), value: st('virals'), target: 1, reward: { money: 800 }, hint: tx('Post on trend and get three stars for the best chance', 'Buat post sesuai tren dan dapatkan tiga bintang untuk peluang terbaik') },
  { id: 'g-briefs', stage: 'career', text: tx('Complete 12 weekly briefs', 'Selesaikan 12 brief mingguan'), value: st('briefs'), target: 12, reward: { tokens: 40 }, hint: tx('Your weekly briefs are here in Goals', 'Brief mingguanmu ada di sini, di Target') },
  { id: 'g-100k', stage: 'career', text: tx('Reach 100,000 followers', 'Capai 100.000 followers'), value: followers, target: 100_000, reward: { money: 5_000 }, hint: tx('At 100,000 you become an Influencer', 'Di 100.000 followers kamu menjadi Influencer') },
  { id: 'g-wardrobe', stage: 'career', text: tx('Own 25 clothing pieces', 'Kumpulkan 25 potong pakaian'), value: (s) => s.wardrobe.owned.length, target: 25, reward: { money: 900 }, hint: tx('Map → Clothing store', 'Map → Toko baju'), goesTo: { id: 'map', store: 'clothing' } },
  { id: 'g-trends20', stage: 'career', text: tx('Ride 20 trends', 'Ikuti 20 tren'), value: st('trend'), target: 20, reward: { tokens: 30 }, hint: tx('Match the trend with your style or your place', 'Cocokkan tren dengan gaya atau tempatmu') },
  { id: 'g-friends', stage: 'career', text: tx('Make 3 Friends', 'Dapatkan 3 Teman'), value: bondAtLeast(15), target: 3, reward: { money: 1_500 }, hint: tx('Collabs bring you closer to people quickly', 'Collab membuatmu cepat dekat dengan orang lain') },
  { id: 'g-popups', stage: 'career', text: tx('Run 3 pop-up stalls', 'Buka 3 lapak pop-up'), value: st('popups'), target: 3, reward: { money: 2_500 }, hint: tx('Weekly, from 35K followers', 'Tiap minggu, mulai 35K followers') },
  { id: 'g-gold', stage: 'career', text: tx('Reach Gold in any mini-game', 'Capai Emas di mini-game apa pun'), value: (s) => Math.max(0, ...Object.values(s.progress.mastery).map((m) => m.threes)), target: 25, reward: { money: 3_000 }, hint: tx('Get three stars 25 times in the same game', 'Dapatkan tiga bintang 25 kali di game yang sama') },
  { id: 'g-requests10', stage: 'career', text: tx('Finish 10 creator requests', 'Selesaikan 10 permintaan kreator'), value: st('reqs'), target: 10, reward: { tokens: 50 }, hint: tx('A creator who asks again pays you more', 'Kreator yang meminta lagi membayar lebih besar') },
  { id: 'g-contract', stage: 'career', text: tx('Fulfill a brand contract', 'Tuntaskan satu kontrak brand'), value: (s) => Object.entries(s.flaunt.offers).filter(([id, e]) => e.status === 'done' && findOffer(id)?.contract).length, target: 1, reward: { money: 4_000 }, hint: tx('Flaunt → Offers', 'Flaunt → Tawaran') },
  { id: 'g-collection', stage: 'career', text: tx('Collect 12 box items', 'Kumpulkan 12 barang dari kotak'), value: (s) => s.van.collection.length, target: 12, reward: { tokens: 80 }, hint: tx('Open boxes at the Yin and Yang Van', 'Buka kotak di Van Yin dan Yang'), goesTo: { id: 'map', store: 'van' } },
  { id: 'g-gold3', stage: 'career', text: tx('Reach Gold in 3 mini-games', 'Capai Emas di 3 mini-game'), value: threesIn(25), target: 3, reward: { tokens: 100 }, hint: tx('Get three stars 25 times in each one', 'Dapatkan tiga bintang 25 kali di masing-masing') },
  { id: 'g-duels10', stage: 'career', text: tx('Win 10 Flaunt Duels', 'Menangkan 10 Duel Flaunt'), value: st('duels'), target: 10, reward: { money: 15_000 }, hint: tx('There is one duel every week', 'Ada satu duel tiap minggu') },
  { id: 'g-home6', stage: 'career', text: tx('Live in a townhouse or better', 'Tinggal di townhouse atau lebih bagus'), value: homeTier, target: 6, reward: { tokens: 100 }, hint: tx('Map → Real-Estate Office', 'Map → Kantor properti'), goesTo: { id: 'map', store: 'realestate' } },
  { id: 'g-1m', stage: 'career', text: tx('Reach 1,000,000 followers', 'Capai 1.000.000 followers'), value: followers, target: 1_000_000, reward: { money: 40_000 }, hint: tx('At 1,000,000 you become a Celebrity', 'Di 1.000.000 followers kamu menjadi Celebrity') },
  { id: 'g-gear7', stage: 'career', text: tx('Get all equipment to tier 7', 'Tingkatkan semua peralatan ke tier 7'), value: minEquipment, target: 7, reward: { tokens: 200 }, hint: tx('The lowest one counts, so upgrade them all', 'Yang terendah yang dihitung, jadi upgrade semuanya') },
  { id: 'g-10m', stage: 'career', text: tx('Reach 10,000,000 followers', 'Capai 10.000.000 followers'), value: followers, target: 10_000_000, reward: { money: 300_000 }, hint: tx('At 10,000,000 you become an Icon', 'Di 10.000.000 followers kamu menjadi Icon') },
];

/** Weekly briefs: three a week from those unlocked; counters since Monday. Skipping them costs nothing. */
export type Brief = { id: string; text: string; stat: string; target: number; from: number };

export const BRIEFS: Brief[] = [
  { id: 'w-trend', text: tx('Ride 3 trends', 'Ikuti 3 tren'), stat: 'trend', target: 3, from: 100 },
  { id: 'w-three', text: tx('Earn 4 three-star results', 'Dapatkan hasil tiga bintang 4 kali'), stat: 'threes', target: 4, from: 100 },
  { id: 'w-jobs', text: tx('Work 3 shifts', 'Selesaikan 3 shift kerja'), stat: 'jobs', target: 3, from: 100 },
  { id: 'w-park', text: tx('Post twice from the park', 'Posting dua kali dari taman'), stat: 'l_park', target: 2, from: 100 },
  { id: 'w-thrift', text: tx('Post twice from the thrift shop', 'Posting dua kali dari toko thrift'), stat: 'l_thrift', target: 2, from: 100 },
  { id: 'w-wholesome', text: tx('Publish 4 wholesome posts', 'Buat 4 post wholesome'), stat: 't_wholesome', target: 4, from: 100 },
  { id: 'w-spicy', text: tx('Publish 3 spicy posts', 'Buat 3 post spicy'), stat: 't_spicy', target: 3, from: 500 },
  { id: 'w-mods', text: tx('Moderate 3 nights', 'Moderasi komentar selama 3 malam'), stat: 'mods', target: 3, from: 100 },
  { id: 'w-street', text: tx('Post twice from the city street', 'Posting dua kali dari jalanan kota'), stat: 'l_street', target: 2, from: 500 },
  { id: 'w-video', text: tx('Publish 3 short videos', 'Posting 3 video pendek'), stat: 'c_short-video', target: 3, from: 1_000 },
  { id: 'w-popular', text: tx('Have 2 posts go Popular', 'Buat 2 post menjadi Popular'), stat: 'pops', target: 2, from: 1_000 },
  { id: 'w-manual', text: tx('Play 8 mini-games', 'Mainkan 8 mini-game'), stat: 'manual', target: 8, from: 1_000 },
  { id: 'w-live', text: tx('Go live twice', 'Lakukan live dua kali'), stat: 'c_livestream', target: 2, from: 10_000 },
  { id: 'w-collab', text: tx('Post a collab', 'Buat satu post collab'), stat: 'c_collab', target: 1, from: 10_000 },
  { id: 'w-duel', text: tx('Win this week\'s Duel', 'Menangkan Duel minggu ini'), stat: 'duels', target: 1, from: 25_000 },
  { id: 'w-deal', text: tx('Publish 3 contract posts', 'Buat 3 post kontrak'), stat: 'c_brand-deal', target: 3, from: 100_000 },
];

/** What finishing briefs pays: each brief, and a bonus for all three in a week. */
export const BRIEF_REWARD = { incomeShare: 0.35, minMoney: 25, tokens: 4, allThree: { tokens: 12, fans: 1 } };

/**
 * Creator requests: "could you post X for me?". One waits at a time;
 * it is checked against real posts and shifts. Repeats pay 50% more each time.
 */
export type Request = {
  id: string;
  who: string;
  text: string;
  need: { content?: string; location?: string; tone?: string; style?: string; stars?: number; job?: string };
  days: number;
  money: number;
  from: number;
  thanks: string;
};

export const REQUESTS: Request[] = [
  { id: 'june-park', who: 'june', text: tx('the park has been empty lately 🥺 could you make a wholesome post there?', 'taman lagi sepi 🥺 mau nggak bikin post wholesome di sana?'), need: { location: 'park', tone: 'wholesome' }, days: 4, money: 35, from: 0, thanks: tx('two families came to feed the ducks today because of your post. thank you!!', 'hari ini dua keluarga datang kasih makan bebek gara-gara post kamu. makasih!!') },
  { id: 'priya-thrift', who: 'priya', text: tx('my favorite thrift shop might close. could you make a post there to help?', 'toko thrift favoritku hampir tutup. bisa bikin satu post di sana biar terbantu?'), need: { location: 'thrift' }, days: 5, money: 45, from: 0, thanks: tx('they sold eleven lamps yesterday after your post!!', 'kemarin mereka laku sebelas lampu setelah post kamu!!') },
  { id: 'rio-home', who: 'rio', text: tx('i haven\'t left my house in 4 days. could you make a post from your home too?', 'udah 4 hari gue nggak keluar rumah. mau nggak bikin post dari rumah lo juga?'), need: { location: 'home' }, days: 4, money: 25, from: 0, thanks: tx('thanks, your post made me feel less alone at home', 'makasih, post lo bikin gue nggak ngerasa sendirian di rumah') },
  { id: 'lena-three', who: 'lena', text: tx('i\'m giving a talk about hard work soon!! can you make a 3-star post i can show?', 'bentar lagi aku ngisi acara soal kerja keras!! bisa bikin post bintang 3 buat aku tunjukin?'), need: { stars: 3 }, days: 5, money: 60, from: 100, thanks: tx('i showed your post in my talk and the front row took notes!!', 'post kamu aku tunjukin di acara, yang duduk di depan sampai nyatet!!') },
  { id: 'theo-street', who: 'theo', text: tx('i need some outfit ideas. could you make a post from the city street?', 'gue butuh ide outfit. bisa bikin post dari jalanan kota?'), need: { location: 'street' }, days: 5, money: 70, from: 500, thanks: tx('i really like your outfit. 8 out of 10, my highest score', 'gue suka banget outfit lo. 8 dari 10, nilai tertinggi dari gue') },
  { id: 'june-cottage', who: 'june', text: tx('could you make one cottagecore post? i need ideas for my own outfits', 'bisa bikin satu post cottagecore? aku butuh ide buat outfit-ku'), need: { style: 'cottagecore' }, days: 6, money: 60, from: 500, thanks: tx('i pressed a flower for you, and it\'s in the mail!!', 'aku bikinin bunga kering buat kamu, lagi dikirim!!') },
  { id: 'nova-spicy', who: 'nova', text: tx('flaunt is boring today. could you post something spicy?', 'flaunt lagi ngebosenin. bisa posting yang spicy nggak?'), need: { tone: 'spicy' }, days: 3, money: 80, from: 1_000, thanks: tx('people are finally talking again. good job', 'akhirnya pada rame lagi. mantap') },
  { id: 'rio-video', who: 'rio', text: tx('could you make a short video about anything? i want to learn how you edit', 'bisa bikin video pendek soal apa aja? gue mau belajar cara lo ngedit'), need: { content: 'short-video' }, days: 5, money: 90, from: 1_000, thanks: tx('i watched it 40 times and i think i get how you edit now', 'gue tonton 40 kali, dan kayaknya udah ngerti cara lo ngedit') },
  { id: 'priya-cafe', who: 'priya', text: tx('my cousin\'s café is short on staff this week 😭 could you wait tables for one shift?', 'kafe sepupuku kurang orang minggu ini 😭 bisa bantu jadi pelayan satu shift?'), need: { job: 'waiting-tables' }, days: 4, money: 70, from: 500, thanks: tx('my cousin says you were great, and that you can carry four plates at once', 'kata sepupuku kamu hebat, bisa bawa empat piring sekaligus') },
  { id: 'lena-sporty', who: 'lena', text: tx('could you wear something sporty in your next post? any kind of post is fine!', 'bisa pakai baju sporty di post berikutnya? post apa aja boleh!'), need: { style: 'sporty' }, days: 6, money: 120, from: 2_500, thanks: tx('i loved it! three people asked me how to start running', 'aku suka banget! ada tiga orang nanya cara mulai lari') },
  { id: 'theo-minimal', who: 'theo', text: tx('can you make one post in a minimalist outfit, with no logos?', 'bisa bikin satu post pakai outfit minimalis, tanpa logo?'), need: { style: 'minimalist' }, days: 5, money: 150, from: 5_000, thanks: tx('i zoomed in and found zero logos. perfect', 'nggak ada logo sama sekali. udah gue zoom. sempurna') },
  { id: 'nova-live', who: 'nova', text: tx('if you go live this week, i\'ll send my whole chat to you', 'kalau lo live minggu ini, semua penonton gue kirim ke live lo'), need: { content: 'livestream' }, days: 6, money: 400, from: 10_000, thanks: tx('my chat said you were nice, and they liked you more than me', 'kata penonton gue lo baik, dan mereka lebih suka lo daripada gue') },
  { id: 'june-collab', who: 'june', text: tx('could you make a collab with someone? i like seeing creators get along', 'bisa bikin collab sama seseorang? aku suka lihat kreator akur'), need: { content: 'collab' }, days: 7, money: 500, from: 10_000, thanks: tx('you two looked so happy together that i baked bread for you', 'kalian kelihatan senang banget, sampai aku bikinin roti') },
  // M11 S4: the Best Friend's story asks for this one (never drawn at random: see `STORY_REQUESTS`).
  { id: 'bff-stall-beth', who: 'beth', text: tx('could you make a post from the city street this week? my stall is there and i\'m nervous', 'minggu ini bisa bikin post dari jalanan kota? lapakku di situ, dan aku deg-degan'), need: { location: 'street' }, days: 5, money: 0, from: 0, thanks: tx('three people came to my stall because of your post!', 'ada tiga orang datang ke lapakku gara-gara post kamu!') },
  { id: 'bff-stall-brian', who: 'brian', text: tx('could you make a post from the city street this week? my stall is there and i\'m nervous', 'minggu ini bisa bikin post dari jalanan kota? lapakku di situ, dan aku deg-degan'), need: { location: 'street' }, days: 5, money: 0, from: 0, thanks: tx('three people came to my stall because of your post!', 'ada tiga orang datang ke lapakku gara-gara post kamu!') },
  { id: 'rio-wholesome-three', who: 'rio', text: tx('i told my mom you\'re a good influence. can you make a wholesome 3-star post to show her?', 'gue bilang ke nyokap kalau lo pengaruh baik. bisa bikin post wholesome bintang 3 buat ditunjukin?'), need: { tone: 'wholesome', stars: 3 }, days: 5, money: 600, from: 25_000, thanks: tx('my mom cried and sent your post to our whole family', 'nyokap nangis dan ngirim post lo ke seluruh keluarga') },
];

/** Requests only the Best Friend's story gives (M11 S4). */
export const STORY_REQUESTS = new Set(['bff-stall-beth', 'bff-stall-brian']);

/** Requests: one every few days after the last; a creator's request returns after 25 days. */
export const REQUEST_RULES = { gapDays: 3, repeatAfterDays: 25, incomeShare: 0.5, repeatRaise: 0.5, bond: 3, fans: 1 };

/** Follower milestones between the tiers (the tiers keep their own celebration). Unlock lines describe our game. */
export type Milestone = { at: number; name: string; unlocks: string[]; who: string; say: string; gift: Reward };

export const MILESTONES: Milestone[] = [
  { at: 100, name: tx('First hundred', 'Seratus pertama'), unlocks: [tx('Weekly briefs (optional challenges)', 'Brief mingguan (tantangan opsional)')], who: 'june', say: tx('you have a hundred followers!! i counted twice!!', 'followers kamu udah seratus!! aku sampai hitung dua kali!!'), gift: { money: 40 } },
  { at: 500, name: tx('Local face', 'Wajah lokal'), unlocks: [tx('More creator requests', 'Lebih banyak permintaan kreator')], who: 'priya', say: tx('someone at the shop asked if i know you, and i said yes!', 'ada orang di toko nanya aku kenal kamu nggak, dan aku jawab iya!'), gift: { tokens: 10 } },
  { at: 2_500, name: tx('Regular on the feed', 'Langganan di feed'), unlocks: [], who: 'theo', say: tx('you showed up in my feed twice today. i liked both', 'hari ini lo muncul dua kali di feed gue. gue like dua-duanya'), gift: { money: 120 } },
  { at: 5_000, name: tx('Getting paid for it', 'Mulai dibayar'), unlocks: [tx('Some jobs pay more as you get more followers', 'Makin banyak followers, makin besar bayaran beberapa pekerjaan'), tx('Ad money on videos', 'Uang iklan dari video'), tx('Old posts earn a little every night', 'Post lama menghasilkan sedikit uang tiap malam')], who: 'lena', say: tx('5,000 followers!! you can earn from your videos now', '5.000 followers!! sekarang video kamu bisa menghasilkan uang'), gift: { money: 200 } },
  { at: 25_000, name: tx('Worth competing with', 'Layak jadi saingan'), unlocks: [tx('A weekly Flaunt Duel against your rival', 'Duel Flaunt tiap minggu melawan rivalmu')], who: 'rival', say: tx('you\'re big enough to compete with me now. want to duel this week?', 'sekarang kamu udah cukup gede buat saingan sama aku. mau duel minggu ini?'), gift: { tokens: 30 } },
  { at: 35_000, name: tx('People line up for you', 'Orang-orang rela antre'), unlocks: [tx('A pop-up stall every week', 'Lapak pop-up tiap minggu')], who: 'rio', say: tx('people will line up to buy from you now, so open a stall!', 'sekarang orang bakal antre beli dari lo, jadi buka lapak aja!'), gift: { money: 900 } },
  { at: 50_000, name: tx('Above the crowd', 'Menonjol di keramaian'), unlocks: [], who: 'nova', say: tx('50k followers. i have to keep an eye on you now, congrats', '50k followers. mulai sekarang lo gue pantau. selamat'), gift: { money: 1_500, tokens: 10 } },
  { at: 250_000, name: tx('Everyone knows your @', 'Semua orang tahu @-mu'), unlocks: [], who: 'june', say: tx('even my grandma knows who you are now', 'nenekku aja sekarang tahu kamu siapa'), gift: { money: 8_000 } },
  { at: 500_000, name: tx('Half a million', 'Setengah juta'), unlocks: [], who: 'theo', say: tx('half a million followers. i had to count the zeros', 'setengah juta followers. gue sampai ngitung nolnya'), gift: { money: 15_000, tokens: 40 } },
  { at: 2_500_000, name: tx('Everywhere', 'Ada di mana-mana'), unlocks: [tx('Golden Duels, which have bigger prizes', 'Duel Emas, dengan hadiah lebih besar')], who: 'rival', say: tx('okay, i admit it. you\'re really good at this', 'oke, aku akui. kamu emang jago'), gift: { tokens: 80 } },
  { at: 5_000_000, name: tx('A name people mispronounce', 'Nama yang sering salah disebut'), unlocks: [], who: 'lena', say: tx('five million followers?? take a rest day, that\'s an order', 'lima juta followers?? besok kamu istirahat. ini perintah'), gift: { money: 120_000 } },
  { at: 25_000_000, name: tx('Everyone knows your name', 'Semua orang tahu namamu'), unlocks: [], who: 'rio', say: tx('someone painted a mural of you downtown, and i wish i\'d done it', 'ada yang bikin mural lo di pusat kota, dan gue nyesel bukan gue yang bikin'), gift: { money: 600_000, tokens: 150 } },
];

export type Achievement = { id: string; name: string; text: string; done: (s: GameState) => boolean };

export const ACHIEVEMENT_TOKENS = 10;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'a-first', name: tx('Hello, internet', 'Halo, internet'), text: tx('Publish a post', 'Buat satu post'), done: (s) => st('posts')(s) > 0 },
  { id: 'a-50', name: tx('Content machine', 'Mesin konten'), text: tx('Publish 50 posts', 'Buat 50 post'), done: (s) => st('posts')(s) >= 50 },
  { id: 'a-250', name: tx('Please sleep', 'Tidur, dong'), text: tx('Publish 250 posts', 'Buat 250 post'), done: (s) => st('posts')(s) >= 250 },
  { id: 'a-viral', name: tx('Everywhere at once', 'Di mana-mana sekaligus'), text: tx('Go Viral', 'Buat post Viral'), done: (s) => st('virals')(s) > 0 },
  { id: 'a-mega', name: tx('The whole internet', 'Seisi internet'), text: tx('Go Mega-viral', 'Buat post Mega-viral'), done: (s) => st('megas')(s) > 0 },
  { id: 'a-melt', name: tx('Character development', 'Perkembangan karakter'), text: tx('Survive a Meltdown', 'Selamat dari Meltdown'), done: (s) => st('melts')(s) > 0 },
  { id: 'a-debt', name: tx('Out of the red', 'Bebas utang'), text: tx('Recover from debt', 'Keluar dari utang'), done: (s) => st('recovered')(s) > 0 },
  { id: 'a-jobs', name: tx('Employee of the month', 'Karyawan teladan'), text: tx('Work 25 shifts', 'Selesaikan 25 shift kerja'), done: (s) => st('jobs')(s) >= 25 },
  { id: 'a-rich', name: tx('Comfortable', 'Hidup nyaman'), text: tx('Have $100,000', 'Kumpulkan $100.000'), done: (s) => s.player.money >= 100_000 },
  { id: 'a-wardrobe', name: tx('Nothing to wear', 'Tidak punya baju'), text: tx('Own 30 clothing pieces', 'Kumpulkan 30 potong pakaian'), done: (s) => s.wardrobe.owned.length >= 30 },
  { id: 'a-friends', name: tx('Inner circle', 'Lingkaran terdekat'), text: tx('Make 5 Friends', 'Dapatkan 5 Teman'), done: (s) => bondAtLeast(15)(s) >= 5 },
  { id: 'a-legendary', name: tx('The 1.5%', 'Yang 1,5%'), text: tx('Get a Legendary item from a box', 'Dapatkan barang Legendary dari kotak'), done: (s) => s.van.collection.some((c) => c.rarity === 'Legendary') },
  { id: 'a-100', name: tx('Day 100', 'Hari ke-100'), text: tx('Reach day 100', 'Capai hari ke-100'), done: (s) => s.player.day >= 100 },
  { id: 'a-year', name: tx('Anniversary', 'Ulang tahun'), text: tx('Play a full year', 'Main selama satu tahun penuh'), done: (s) => s.player.day >= 113 },
  { id: 'a-platinum', name: tx('Platinum hands', 'Tangan platinum'), text: tx('Reach Platinum in any mini-game', 'Capai Platinum di mini-game apa pun'), done: (s) => threesIn(60)(s) > 0 },
  { id: 'a-villain', name: tx('Love to hate', 'Dibenci, tapi ditonton'), text: tx('Get an Infamous reputation', 'Dapatkan reputasi Infamous'), done: (s) => ['Infamous', 'Notorious'].includes(s.player.reputationBand) },
  { id: 'a-saint', name: tx('Nobody\'s enemy', 'Tidak punya musuh'), text: tx('Be Beloved with 10K followers', 'Jadilah Beloved dengan 10K followers'), done: (s) => s.player.reputationBand === 'Beloved' && followers(s) >= 10_000 },
  { id: 'a-duels', name: tx('Undisputed', 'Tak terkalahkan'), text: tx('Win 5 Duels', 'Menangkan 5 Duel'), done: (s) => st('duels')(s) >= 5 },
  { id: 'a-hybrid', name: tx('Two hats', 'Dua dunia'), text: tx('Add a secondary niche', 'Tambahkan niche kedua'), done: (s) => Boolean(s.player.niche2) },
];
