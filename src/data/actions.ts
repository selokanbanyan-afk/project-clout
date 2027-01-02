// ─────────────────────────────────────────────────────────────
// ACTIONS (SD chapter 1): everything that uses time slots.
// Four groups: content creation, jobs, moderation, special actions.
//
// SAFE TO EXPERIMENT: add, remove or edit entries; the Action tab
// builds itself from these lists. All numbers are placeholders.
//   - content: describes multipliers for the ESTIMATE; results are
//     rolled inside it (game/estimate.ts).
//   - jobs, moderation, special: a FIXED full reward.
// Automatic earns less (AUTO_REWARD_MULTIPLIER in config).
// ─────────────────────────────────────────────────────────────

import { findSpot, type HangoutSpot } from './hangouts';
import { findLocation } from './locations';
import { OUTINGS } from './outings';
import { PET_WAYS, type PetWay } from './pets';
import type { ReputationBand, TierName, TroubleType } from '../config/gameConfig';
import type { ContentKind } from './niches';
import { tx } from '../text/language';

export type ActionKind = 'content' | 'job' | 'moderation' | 'special' | 'hangout' | 'outing' | 'pet';
export type ActionMode = 'auto' | 'manual';
export type Level = 'Low' | 'Medium' | 'High' | 'Very high';

/** A change to the player's stats. heat is in points, with the trouble type it adds to. */
export type StatChange = {
  fans?: number;
  haters?: number;
  money?: number;
  heat?: number;
  trouble?: TroubleType;
};

export type Requirements = {
  tier?: TierName;
  reputation?: ReputationBand[];
};

// ── Content ───────────────────────────────────────────────────

export type ContentDef = {
  id: string;
  /** Affinity row it uses; unboxing and gifted posts borrow another's. */
  affinityKind: ContentKind;
  name: string;
  description: string;
  slots: number;
  miniGame: string;
  requires?: Requirements;
  /** Multipliers on the base estimate. */
  fans: number;
  haters: number;
  likes: number;
  /** Video content shows views; about 1 view in 12 becomes a like (SD 2.3). */
  views?: boolean;
  /** What it becomes in Flaunt (SD 1.3). */
  postLabel: string;
  /** Options this content type offers in the composer. */
  options: ('pose' | 'partner' | 'offer' | 'location' | 'music' | 'landmark' | 'topic')[];
  /** false = Automatic only for now (D-07: Short video until its mini-game is designed). */
  manual?: false;
  /** v0.5 (Dec 15): a niche's own content action, shown only to that niche (or a secondary niche). */
  niche?: string;
  /** Only these of the niche's topics suit it (data/trends.ts); left out = all of them. */
  topics?: string[];
};

export const CONTENT: ContentDef[] = [
  { id: 'photo', affinityKind: 'photo', name: tx('Photo', 'Foto'), description: tx('The easiest way to get followers.', 'Cara termudah untuk mendapatkan followers.'), slots: 1, miniGame: 'Perfect Shot', fans: 1, haters: 1, likes: 1, postLabel: tx('Photo post: ♥ likes, comments', 'Post foto: ♥ likes, komentar'), options: ['pose', 'location', 'landmark'] },
  { id: 'short-video', affinityKind: 'short-video', name: tx('Short video', 'Video pendek'), description: tx('Reaches more people than a photo.', 'Menjangkau lebih banyak orang daripada foto.'), slots: 1, miniGame: 'Edit Bay', requires: { tier: 'Micro' }, fans: 1.6, haters: 1.3, likes: 1.1, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['pose', 'location', 'music'] },
  { id: 'livestream', affinityKind: 'livestream', name: tx('Livestream', 'Livestream'), description: tx('Brings far more followers than a photo, but more haters too.', 'Mendatangkan jauh lebih banyak followers daripada foto, tapi haters-nya juga.'), slots: 2, miniGame: 'Going Live', requires: { tier: 'Rising' }, fans: 3, haters: 2.5, likes: 2, postLabel: tx('Stream recap: peak viewers, ♥ hearts, comments', 'Rangkuman live: penonton puncak, ♥ hati, komentar'), options: ['pose', 'music'] },
  { id: 'collab', affinityKind: 'collab', name: tx('Collab', 'Collab'), description: tx('Post with another creator to reach their fans and haters.', 'Posting bersama kreator lain untuk menjangkau fans dan haters mereka.'), slots: 1, miniGame: 'In Sync', requires: { tier: 'Rising' }, fans: 2.5, haters: 1.5, likes: 1.8, postLabel: tx('A post on both profiles, partner tagged', 'Post di kedua profil, partner di-tag'), options: ['partner', 'pose'] },
  { id: 'brand-deal', affinityKind: 'brand-deal', name: tx('Brand deal', 'Brand deal'), description: tx('A post for a sponsor. It pays well but brings few fans.', 'Post untuk sponsor. Bayarannya bagus, tapi hanya menambah sedikit fans.'), slots: 1, miniGame: 'Storyboard', requires: { tier: 'Influencer' }, fans: 0.4, haters: 1.2, likes: 0.9, postLabel: tx('Sponsored post with #ad', 'Post bersponsor dengan #ad'), options: ['offer', 'pose'] },
  { id: 'gifted', affinityKind: 'brand-deal', name: tx('Gifted post', 'Post gifted'), description: tx('A post you promised a brand. Make it before the deadline.', 'Post yang kamu janjikan ke brand. Buat sebelum tenggatnya.'), slots: 1, miniGame: 'Flat Lay', fans: 0.8, haters: 0.8, likes: 1, postLabel: tx('Sponsored post with #ad, brand tagged', 'Post bersponsor dengan #ad, brand di-tag'), options: ['offer', 'pose'] },
  // v0.5 (decided Dec 15): each niche's own content action. Its "topic" option is what the niche's trends are about.
  { id: 'outfit-transition', affinityKind: 'short-video', niche: 'Fashion', name: tx('Outfit transition', 'Transisi outfit'), description: tx('Change your outfit on camera. The style you wear counts as the topic.', 'Ganti outfit di depan kamera. Gaya yang kamu pakai menjadi topiknya.'), slots: 1, miniGame: 'Quick Change', fans: 1.4, haters: 1.1, likes: 1.15, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['pose', 'location', 'music'] },
  { id: 'game-clip', affinityKind: 'short-video', niche: 'Gaming', name: tx('Funny game clip', 'Klip game lucu'), description: tx('Share a funny moment from a game. Pick the genre as the topic.', 'Bagikan momen lucu dari game. Pilih genre-nya sebagai topik.'), slots: 1, miniGame: 'Clip That', fans: 1.4, haters: 1.1, likes: 1.15, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'music'] },
  { id: 'prank-video', affinityKind: 'short-video', niche: 'Comedy', name: tx('Prank video', 'Video prank'), description: tx('Pick a prank to film. Harsh pranks raise your Heat.', 'Pilih prank untuk direkam. Prank yang kasar meningkatkan Heat.'), slots: 1, miniGame: 'Gotcha', fans: 1.5, haters: 1.4, likes: 1.2, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'landmark'] },
  { id: 'taste-test', affinityKind: 'short-video', niche: 'Travel', name: tx('Taste test', 'Tes rasa'), description: tx('Eat something and rate it on camera. Pick the food as the topic.', 'Makan sesuatu dan beri nilai di depan kamera. Pilih makanannya sebagai topik.'), slots: 1, miniGame: 'Too Hot to Handle', fans: 1.4, haters: 1.1, likes: 1.15, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'landmark'] },
  { id: 'workout-challenge', affinityKind: 'short-video', niche: 'Sport', name: tx('Workout challenge', 'Tantangan olahraga'), description: tx('Do a hard workout on camera. Pick the workout as the topic.', 'Lakukan olahraga berat di depan kamera. Pilih olahraganya sebagai topik.'), slots: 1, miniGame: 'Last Rep', fans: 1.4, haters: 1.1, likes: 1.15, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location'] },
  // Dec 26 (ADR-101): two more for every niche: a middle one from Rising, a big one (two slots) from Influencer.
  { id: 'thrift-flip', affinityKind: 'short-video', niche: 'Fashion', name: tx('Thrift flip', 'Rombak baju'), description: tx('Turn old clothes into a new look on camera.', 'Ubah baju lama menjadi gaya baru di depan kamera.'), slots: 1, miniGame: 'Cut Along', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.25, likes: 1.3, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['pose', 'location', 'music'] },
  { id: 'couture-reveal', affinityKind: 'short-video', niche: 'Fashion', name: tx('Couture reveal', 'Pamer gaun'), description: tx('Show a gown you made yourself. This is the biggest Fashion post.', 'Tunjukkan gaun buatanmu sendiri. Post terbesar untuk Fashion.'), slots: 2, miniGame: 'Bead by Bead', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.2, likes: 2.5, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['pose', 'location', 'music'] },
  { id: 'pie-fight', affinityKind: 'short-video', niche: 'Comedy', name: tx('Pie fight sketch', 'Perang pai'), description: tx('Film a comedy sketch where everyone throws pies.', 'Rekam sketsa komedi saling melempar pai.'), slots: 1, miniGame: 'Pie Fight', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.6, likes: 1.3, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'music'], topics: ['Wholesome', 'Food', 'Fake-out'] },
  { id: 'comedy-special', affinityKind: 'short-video', niche: 'Comedy', name: tx('Comedy special', 'Comedy special'), description: tx('Film your own comedy show on stage. This is the biggest Comedy post.', 'Rekam pertunjukan komedimu di panggung. Post terbesar untuk Komedi.'), slots: 2, miniGame: 'Keep It Spinning', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.9, likes: 2.5, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'music'], topics: ['Wholesome', 'Fake-out', 'Scare', 'Harsh'] },
  { id: 'speedrun', affinityKind: 'short-video', niche: 'Gaming', name: tx('Speedrun', 'Speedrun'), description: tx('Finish a game as fast as you can on camera.', 'Tamatkan game secepat mungkin di depan kamera.'), slots: 1, miniGame: 'Ice Run', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.25, likes: 1.3, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'music'], topics: ['Speedrun', 'Retro', 'Rage game', 'Cozy'] },
  { id: 'boss-fight', affinityKind: 'short-video', niche: 'Gaming', name: tx('Boss fight', 'Lawan bos'), description: tx('Fight the hardest boss on camera. This is the biggest Gaming post.', 'Lawan bos tersulit di depan kamera. Post terbesar untuk Gaming.'), slots: 2, miniGame: 'Final Boss', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.2, likes: 2.5, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'music'], topics: ['Shooter', 'Horror', 'Retro', 'Rage game'] },
  { id: 'pack-with-me', affinityKind: 'short-video', niche: 'Travel', name: tx('Pack with me', 'Packing bareng'), description: tx('Show how you pack one suitcase for a whole trip.', 'Tunjukkan cara packing satu koper untuk seluruh perjalanan.'), slots: 1, miniGame: 'Pack It In', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.25, likes: 1.3, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'music'], topics: ['Hidden gem', 'Landmark tour', 'Street food'] },
  { id: 'city-in-a-day', affinityKind: 'short-video', niche: 'Travel', name: tx('City in a day', 'Keliling kota'), description: tx('Film a whole city in one day. This is the biggest Travel post.', 'Rekam seluruh kota dalam sehari. Post terbesar untuk Travel.'), slots: 2, miniGame: 'Grand Tour', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.2, likes: 2.5, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'music'], topics: ['Landmark tour', 'Hidden gem', 'Night market', 'Street food'] },
  { id: 'keepy-uppy', affinityKind: 'short-video', niche: 'Sport', name: tx('Keepy-uppy challenge', 'Tantangan juggling'), description: tx('Keep a ball in the air as long as you can on camera.', 'Jaga bola tetap di udara selama mungkin di depan kamera.'), slots: 1, miniGame: 'Keepy-Uppy', requires: { tier: 'Rising' }, fans: 1.8, haters: 1.25, likes: 1.3, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'music'], topics: ['HIIT', 'Running', 'Dance cardio'] },
  { id: 'summit-climb', affinityKind: 'short-video', niche: 'Sport', name: tx('Summit climb', 'Naik ke puncak'), description: tx('Climb a mountain on camera. This is the biggest Sport post.', 'Mendaki gunung di depan kamera. Post terbesar untuk Olahraga.'), slots: 2, miniGame: 'Summit', requires: { tier: 'Influencer' }, fans: 3.4, haters: 2.2, likes: 2.5, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, comments', 'Post video: ▶ views, ♥ likes, komentar'), options: ['topic', 'pose', 'location', 'music'], topics: ['Lifting', 'Running', 'HIIT', 'Yoga'] },
  { id: 'unboxing', affinityKind: 'short-video', name: 'Unboxing', description: tx('Open a mystery box on camera. Rarer items get bigger reactions.', 'Buka kotak misteri di depan kamera. Makin langka isinya, makin heboh reaksinya.'), slots: 1, miniGame: 'Mystery Box', fans: 1.2, haters: 0.8, likes: 1.2, views: true, postLabel: tx('Video post: ▶ views, ♥ likes, the pull\'s rarity', 'Post video: ▶ views, ♥ likes, kelangkaan barangnya'), options: ['pose'] },
];

export type ToneId = 'wholesome' | 'neutral' | 'spicy';
export const CAPTION_TONES: { id: ToneId; label: string; effect: string }[] = [
  { id: 'wholesome', label: tx('Wholesome', 'Wholesome'), effect: tx('More fans, a little less engagement', 'Menambah fans, sedikit menurunkan engagement') },
  { id: 'neutral', label: tx('Neutral', 'Netral'), effect: tx('No change', 'Tidak ada efek') },
  { id: 'spicy', label: tx('Spicy', 'Spicy'), effect: tx('More haters, more engagement, more Outrage Heat ▲', 'Menambah haters, engagement, dan Heat Outrage ▲') },
];

// Risky extras (SD 1.3, 1.8) are replaced by shooting locations (data/locations.ts, D-03).
// The trending sound for videos and streams lives in config/contentConfig.ts (SOUND).

// ── Jobs (SD 1.5, 4.4) ────────────────────────────────────────

export type JobDef = {
  id: string;
  name: string;
  description: string;
  slots: number;
  miniGame: string;
  pay: number;
  fans?: number;
  requires?: Requirements;
  niche?: string;
  /** Pro jobs post with a #work tag. */
  postsWork?: boolean;
  tags: string[];
  /** Creator work: pays more as followers grow, from 5K (Milestone 5: economyConfig FAME_PAY). */
  fame?: boolean;
  /** Heat the shift adds (shady promo work, Milestone 5). */
  heat?: { points: number; trouble: TroubleType };
};

export const JOBS: JobDef[] = [
  { id: 'convenience-store', name: tx('Convenience-store shift', 'Shift minimarket'), description: tx('A short job with steady pay. It brings no followers.', 'Kerja singkat dengan bayaran pasti. Tidak menambah followers.'), slots: 1, miniGame: 'Shelf Memory', pay: 35, tags: ['job:store'] },
  { id: 'waiting-tables', name: tx('Waiting tables', 'Jadi pelayan'), description: tx('Serve customers at a restaurant. It brings no followers.', 'Layani pelanggan di restoran. Tidak menambah followers.'), slots: 1, miniGame: 'Table Service', pay: 40, tags: ['job:waiter', 'place:restaurant'] },
  { id: 'factory', name: tx('Factory shift', 'Shift pabrik'), description: tx('Takes two slots and pays well. It brings no followers.', 'Memakai dua slot dan bayarannya bagus. Tidak menambah followers.'), slots: 2, miniGame: 'Quality Control', pay: 75, tags: ['job:factory'] },
  { id: 'boutique-shift', name: tx('Boutique shift', 'Shift butik'), description: tx('Fashion job. It pays less but brings followers, and pays more from 5,000 followers.', 'Kerja niche Fashion. Bayarannya lebih kecil, tapi menambah followers. Bayaran naik mulai 5.000 followers.'), slots: 1, miniGame: 'Returns Rail', pay: 30, fans: 8, niche: 'Fashion', tags: ['job:boutique'], fame: true },
  { id: 'paid-photoshoot', name: tx('Paid photoshoot', 'Photoshoot berbayar'), description: tx('Pays well and brings followers. The pay grows with your followers.', 'Bayarannya bagus dan menambah followers. Makin banyak followers, makin besar bayarannya.'), slots: 2, miniGame: 'Strike a Pose', pay: 220, fans: 120, requires: { tier: 'Rising', reputation: ['Beloved', 'Relatable'] }, postsWork: true, tags: ['job:photoshoot'], fame: true },
  { id: 'lookbook-shoot', name: tx('Lookbook shoot', 'Pemotretan lookbook'), description: tx('Big Fashion job. It brings followers, and the pay grows with them.', 'Kerja besar niche Fashion. Menambah followers, dan bayarannya ikut naik.'), slots: 2, miniGame: 'Art Director', pay: 500, fans: 250, niche: 'Fashion', requires: { tier: 'Influencer' }, postsWork: true, tags: ['job:lookbook'], fame: true },
  // Reputation jobs (Milestone 5, decided Dec 14): good reputations get charity and festival work, bad ones get shady promos.
  { id: 'charity-drive', name: tx('Charity drive volunteer', 'Relawan acara amal'), description: tx('Only for Beloved creators. The pay is low, but it brings followers.', 'Khusus kreator Beloved. Bayarannya kecil, tapi menambah followers.'), slots: 1, miniGame: 'Stack Up', pay: 25, fans: 15, requires: { reputation: ['Beloved'] }, tags: ['job:charity'] },
  { id: 'festival-crew', name: tx('Music festival crew', 'Kru festival musik'), description: tx('Backstage work for creators with a good reputation. Takes two slots.', 'Kerja di belakang panggung untuk kreator bereputasi baik. Memakai dua slot.'), slots: 2, miniGame: 'Live Wire', pay: 110, fans: 30, requires: { tier: 'Micro', reputation: ['Beloved', 'Relatable'] }, tags: ['job:festival'], fame: true },
  { id: 'flyer-promo', name: tx('Sketchy flyer promo', 'Bagi-bagi brosur mencurigakan'), description: tx('For Controversial creators or worse. Hand out flyers for a shady app. Adds Legal Heat.', 'Untuk kreator Controversial atau lebih buruk. Bagikan brosur aplikasi mencurigakan. Meningkatkan Heat Legal.'), slots: 1, miniGame: 'Flyer Run', pay: 60, requires: { reputation: ['Controversial', 'Infamous'] }, tags: ['job:flyer'], heat: { points: 3, trouble: 'Legal' } },
  // Milestone 6: early niche jobs for the four new niches (SD 4.4). Pay like the boutique shift; fame pay from 5K.
  { id: 'open-mic', name: tx('Open-mic night', 'Malam open mic'), description: tx('Comedy job. Tell jokes at a bar. It brings followers and pays more from 5,000 followers.', 'Kerja niche Komedi. Melawaklah di bar. Menambah followers, dan bayarannya naik mulai 5.000 followers.'), slots: 1, miniGame: 'High Note', pay: 30, fans: 8, niche: 'Comedy', tags: ['job:openmic'], fame: true },
  { id: 'internet-cafe', name: tx('Internet café shift', 'Shift warnet'), description: tx('Gaming job. Fix the café\'s PCs. It brings followers and pays more from 5,000 followers.', 'Kerja niche Gaming. Perbaiki PC di warnet. Menambah followers, dan bayarannya naik mulai 5.000 followers.'), slots: 1, miniGame: 'Pop-Up Panic', pay: 30, fans: 8, niche: 'Gaming', tags: ['job:netcafe'], fame: true },
  { id: 'street-food-stall', name: tx('Street-food stall', 'Lapak jajanan'), description: tx('Travel job. Cook and serve street food. It brings followers and pays more from 5,000 followers.', 'Kerja niche Travel. Masak dan sajikan jajanan. Menambah followers, dan bayarannya naik mulai 5.000 followers.'), slots: 1, miniGame: 'On the Grill', pay: 30, fans: 8, niche: 'Travel', tags: ['job:streetfood'], fame: true },
  { id: 'gym-front-desk', name: tx('Gym front desk', 'Resepsionis gym'), description: tx('Sport job. Greet people and clean the machines. It brings followers and pays more from 5,000 followers.', 'Kerja niche Olahraga. Sambut pengunjung dan bersihkan alat. Menambah followers, dan bayarannya naik mulai 5.000 followers.'), slots: 1, miniGame: 'Towel Toss', pay: 30, fans: 8, niche: 'Sport', tags: ['job:gym'], fame: true },
  { id: 'casino-promo', name: tx('Casino app promo', 'Promo aplikasi kasino'), description: tx('For Controversial creators or worse. Promote a gambling app. It pays very well, but adds a lot of Legal Heat.', 'Untuk kreator Controversial atau lebih buruk. Promosikan aplikasi judi. Bayarannya sangat besar, tapi sangat meningkatkan Heat Legal.'), slots: 1, miniGame: 'Push Your Luck', pay: 220, requires: { tier: 'Rising', reputation: ['Controversial', 'Infamous'] }, tags: ['job:casino'], fame: true, heat: { points: 8, trouble: 'Legal' } },
];

// ── Moderation (SD 1.6) ───────────────────────────────────────

export const MODERATION = {
  id: 'moderation',
  name: tx('Moderation session', 'Sesi moderasi'),
  description: tx('Answer or block comments. Lowers Heat and can turn haters into fans.', 'Balas atau blokir komentar. Menurunkan Heat dan bisa mengubah haters menjadi fans.'),
  slots: 1,
  miniGame: 'Comment Check',
};

// ── Special actions (SD 1.7) ──────────────────────────────────

export type SpecialDef = {
  id: string;
  name: string;
  openedBy: string;
  /** None for the ad contract: it is a choice (data/adContracts.ts). */
  miniGame?: string;
  /** 4 = the whole day. */
  slots: number;
  reward: StatChange;
};

export const SPECIALS: SpecialDef[] = [
  { id: 'hide-from-haters', name: tx('Hide from the haters', 'Sembunyi dari haters'), openedBy: tx('Infamous, with Heat at 75 or more', 'Infamous, dengan Heat 75 ke atas'), miniGame: 'Outrun', slots: 1, reward: { heat: -10 } },
  { id: 'damage-control', name: tx('Damage-control livestream', 'Live klarifikasi'), openedBy: tx('A scandal, or a video that shows proof', 'Skandal, atau video berisi bukti'), miniGame: 'Damage Control', slots: 2, reward: { fans: 40, heat: -15 } },
  { id: 'copyright-appeal', name: tx('Copyright appeal', 'Banding hak cipta'), openedBy: tx('A copyright strike', 'Teguran hak cipta'), miniGame: 'Sound-Alike', slots: 1, reward: { heat: -10 } },
  { id: 'sneak-landmark', name: tx('Sneak into the landmark', 'Menyusup ke landmark'), openedBy: tx('The landmark event', 'Event landmark'), miniGame: 'Sneak In', slots: 1, reward: { fans: 120, heat: 20, trouble: 'Legal' } },
  { id: 'find-pet', name: tx('Find the runaway pet', 'Cari peliharaan yang kabur'), openedBy: tx('A pet runs away, or comes back', 'Peliharaan kabur, atau pulang lagi'), miniGame: 'Here, Kitty', slots: 1, reward: { fans: 20 } },
  { id: 'expansion', name: tx('Expansion', 'Ekspansi'), openedBy: tx('Choosing a second niche', 'Memilih niche kedua'), miniGame: 'Double Act', slots: 1, reward: { fans: 50 } },
  // Milestone 6: weekly and event specials (two-shot build).
  { id: 'runway-walk', name: tx('Walk the runway', 'Jalan di runway'), openedBy: tx('Fashion Week events', 'Event Fashion Week'), miniGame: 'Style Showdown', slots: 1, reward: {} },
  { id: 'dance-off', name: tx('Festival dance-off', 'Adu dansa festival'), openedBy: tx('Festival events', 'Event festival'), miniGame: 'Copycat', slots: 1, reward: {} },
  { id: 'duel', name: tx('Flaunt Duel', 'Duel Flaunt'), openedBy: tx('Every week from 25K followers', 'Setiap minggu mulai 25K followers'), miniGame: 'Flaunt Duel', slots: 1, reward: {} },
  { id: 'popup-stall', name: tx('Pop-up stall', 'Lapak pop-up'), openedBy: tx('Every week from 35K followers', 'Setiap minggu mulai 35K followers'), miniGame: 'Exact Change', slots: 1, reward: {} },
  { id: 'merch-drop', name: tx('Merch drop', 'Rilis merch'), openedBy: tx('Every week from 1M followers', 'Setiap minggu mulai 1M followers'), miniGame: 'Merch Drop', slots: 1, reward: {} },
  { id: 'ad-contract', name: tx('Ad contract', 'Kontrak iklan'), openedBy: tx('From 1K followers', 'Mulai 1K followers'), slots: 1, reward: {} },
  { id: 'rebrand-reveal', name: tx('Rebrand reveal', 'Pengumuman rebrand'), openedBy: tx('Choosing to rebrand', 'Memilih untuk rebrand'), miniGame: 'Fresh Coat', slots: 4, reward: {} },
];

// ── Lookups ───────────────────────────────────────────────────

export type AnyAction =
  | { kind: 'content'; def: ContentDef }
  | { kind: 'job'; def: JobDef }
  | { kind: 'moderation'; def: typeof MODERATION }
  | { kind: 'special'; def: SpecialDef }
  | { kind: 'hangout'; def: HangoutSpot }
  | { kind: 'outing'; def: { id: string; name: string; slots: number } }
  | { kind: 'pet'; def: { id: PetWay; name: string; slots: number } };

export function findAction(id: string): AnyAction | undefined {
  const content = CONTENT.find((c) => c.id === id);
  if (content) return { kind: 'content', def: content };
  const job = JOBS.find((j) => j.id === id);
  if (job) return { kind: 'job', def: job };
  if (id === MODERATION.id) return { kind: 'moderation', def: MODERATION };
  const special = SPECIALS.find((s) => s.id === id);
  if (special) return { kind: 'special', def: special };
  // M11 S4: a hangout at a spot ("hangout-park").
  const spot = id.startsWith('hangout-') ? findSpot(id.slice('hangout-'.length)) : undefined;
  if (spot) return { kind: 'hangout', def: spot };
  // v0.9 (ADR-089): an outing ("out-jacket"), named after its place.
  if (id.startsWith('out-')) {
    const outing = OUTINGS.find((o) => o.id === id.slice('out-'.length));
    return { kind: 'outing', def: { id: id.slice('out-'.length), name: outing ? findLocation(outing.at).name : 'Went out', slots: 1 } };
  }
  // ADR-122: time with the pet ("pet-play").
  const way = id.startsWith('pet-') ? (id.slice('pet-'.length) as PetWay) : undefined;
  if (way && PET_WAYS[way]) return { kind: 'pet', def: { id: way, name: PET_WAYS[way].name, slots: 1 } };
  return undefined;
}

export function actionName(id: string): string {
  return findAction(id)?.def.name ?? id;
}
