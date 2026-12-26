// ─────────────────────────────────────────────────────────────
// MINI-GAMES (Milestone 6, v0.5). Every manual action plays one.
// Rules and scoring come from the two-shot build; the look is our
// own wireframe (no art from that build).
//
// Each game reports a score from 0 to 1, which becomes 0–3 stars
// (config/contentConfig.ts STAR_THRESHOLDS). Difficulty (0–1) rises
// with the creator's tier, practice and the calendar. From day 8 a
// game may have a daily TWIST that changes it and pays more.
// SAFE TO EXPERIMENT: the action → game table and the twist table.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';

export type GameId =
  | 'shot' | 'edit' | 'live' | 'duet' | 'brief' | 'unbox' | 'mod'
  | 'change' | 'cafe' | 'belt' | 'pack' | 'route' | 'rail' | 'lights' | 'cards'
  | 'style' | 'clash' | 'hide' | 'recut' | 'duel'
  // v0.8: the mini-game package (public/minigames/, see PACKAGE_GAMES below).
  | 'perfectShot' | 'editBay' | 'goingLive' | 'inSync' | 'pitchPerfect' | 'commentCheck'
  | 'tableService' | 'shelfMemory' | 'qualityControl' | 'returnsRail' | 'flyerRun' | 'styleShowdown';

export const GAMES: Record<GameId, { name: string; how: string }> = {
  shot: { name: tx('Perfect Shot', 'Jepretan Pas'), how: tx('You get one tap. Take it when the subject is inside the frame.', 'Kamu cuma punya satu ketukan. Tekan saat objeknya masuk bingkai.') },
  edit: { name: tx('Edit Bay', 'Ruang Edit'), how: tx('Fill the timeline to the exact length. Start on a hook, end on a payoff, leave out the duds.', 'Isi timeline sampai panjangnya pas. Mulai dari hook, tutup dengan payoff, klip gagal jangan dipakai.') },
  live: { name: tx('Going Live', 'Mulai Live'), how: tx('Four meters keep dropping. Tap to refill them, and give the chat what it asks for.', 'Empat meter terus turun. Ketuk untuk mengisinya, dan turuti permintaan chat.') },
  duet: { name: tx('Duet', 'Duet'), how: tx('Hit each note as it crosses the line.', 'Tekan tiap nada saat melewati garis.') },
  brief: { name: tx('The Brief', 'Brief Klien'), how: tx('You see the brief once. Remember it, then answer from memory.', 'Brief-nya cuma muncul sekali. Ingat, lalu jawab dari ingatan.') },
  unbox: { name: tx('Slow Reveal', 'Buka Pelan-Pelan'), how: tx('Hold to lift the lid. Let go inside the gold zone.', 'Tahan untuk mengangkat tutupnya. Lepas di zona emas.') },
  mod: { name: tx('Comment Duty', 'Jaga Komentar'), how: tx('Like the fans, reply to the haters, block the bots. Beat the timer.', 'Fans di-like, haters dibalas, bot diblokir. Jangan kalah dari waktu.') },
  change: { name: tx('Exact Change', 'Uang Pas'), how: tx('Work out the change, then count it out.', 'Hitung kembaliannya, lalu ambil uangnya.') },
  cafe: { name: tx('Table Service', 'Antar Pesanan'), how: tx('Take each dish to the table that ordered it.', 'Antar tiap makanan ke meja yang memesannya.') },
  belt: { name: tx('Quality Check', 'Cek Kualitas'), how: tx('Grab the faulty items off the belt. Leave the good ones.', 'Ambil barang cacat dari ban berjalan. Yang bagus biarkan.') },
  pack: { name: tx('Pack the Crate', 'Isi Peti'), how: tx('Turn and fit every parcel until there are no gaps.', 'Putar dan susun semua paket sampai tidak ada celah.') },
  route: { name: tx('Street Route', 'Rute Jalan'), how: tx('Reach every door before your steps run out. Stay away from the guard.', 'Datangi semua pintu sebelum langkahmu habis. Jauhi penjaganya.') },
  rail: { name: tx('Returns Rail', 'Rak Retur'), how: tx('Sort the rail by shade in as few swaps as you can.', 'Urutkan rak dari terang ke gelap dengan sesedikit mungkin tukar.') },
  lights: { name: tx('Lighting Cue', 'Aba-Aba Lampu'), how: tx('Watch the lights, then repeat them. One more is added each round.', 'Perhatikan lampunya, lalu ulangi. Tiap ronde tambah satu.') },
  cards: { name: tx('Push Your Luck', 'Adu Nasib'), how: tx('Is the next card higher or lower? Stop while you’re ahead.', 'Kartu berikutnya lebih tinggi atau rendah? Berhenti selagi untung.') },
  style: { name: tx('Style Match', 'Cocok Gaya'), how: tx('Dress each model to fit a one-line brief.', 'Dandani tiap model sesuai brief satu kalimat.') },
  clash: { name: tx('Word Clash', 'Adu Jawab'), how: tx('Answer before the room makes up its mind.', 'Jawab sebelum orang-orang keburu ambil kesimpulan.') },
  hide: { name: tx('Freeze!', 'Diam!'), how: tx('Move while they look away. Stop when they turn.', 'Jalan saat mereka lengah. Berhenti saat mereka menoleh.') },
  recut: { name: tx('Re-cut', 'Potong Ulang'), how: tx('Find the song in the clip and cut only that part.', 'Cari lagunya di dalam klip, lalu potong bagian itu saja.') },
  duel: { name: tx('Flaunt Duel', 'Duel Flaunt'), how: tx('A different contest every week. Beat your rival’s score.', 'Tiap minggu lombanya beda. Kalahkan skor rivalmu.') },
  // v0.8 package games: we show these instead of the package's own name and instructions (the intro also shows its tips).
  perfectShot: { name: tx('Perfect Shot', 'Jepretan Pas'), how: tx('The client wants one pose per photo. Wait until the model strikes it in the middle of the frame, then tap.', 'Klien minta satu pose per foto. Tunggu sampai modelnya berpose di tengah bingkai, lalu ketuk.') },
  editBay: { name: tx('Edit Bay', 'Ruang Edit'), how: tx('Your footage plays once. Hold to cut while something goes wrong, then let go when it’s good again.', 'Rekamanmu diputar sekali. Tahan untuk memotong saat ada yang kacau, lepas saat sudah bagus lagi.') },
  goingLive: { name: tx('Going Live', 'Mulai Live'), how: tx('Give the chat what it asks for before the comment runs out. If several want the same thing, one action answers them all.', 'Turuti permintaan chat sebelum komentarnya hilang. Kalau beberapa minta hal yang sama, satu aksi cukup untuk semuanya.') },
  inSync: { name: tx('In Sync', 'Kompak'), how: tx('Your collab partner leads. When a move reaches the ring, press the same one.', 'Partner collab-mu yang memimpin. Saat gerakannya sampai di lingkaran, tekan gerakan yang sama.') },
  pitchPerfect: { name: tx('Pitch Perfect', 'Caption Pesanan'), how: tx('Read what the brand wants. For each line, pick the caption that sounds like it.', 'Baca dulu maunya brand. Tiap baris, pilih caption yang gayanya cocok.') },
  commentCheck: { name: tx('Comment Check', 'Cek Komentar'), how: tx('Like the fans. Reply to questions and critics. Block trolls and bots.', 'Fans di-like. Pertanyaan dan kritik dibalas. Troll dan bot diblokir.') },
  tableService: { name: tx('Table Service', 'Antar Pesanan'), how: tx('Tap a dish to put it on your tray, then tap the customer who ordered it. The tray holds two.', 'Ketuk makanan untuk menaruhnya di nampan, lalu ketuk pelanggan yang memesan. Nampannya muat dua.') },
  shelfMemory: { name: tx('Shelf Memory', 'Ingat Pesanan'), how: tx('Listen to the order. When the bubble closes, tap those things on the shelf, in any order.', 'Dengarkan pesanannya. Setelah balonnya hilang, ketuk barangnya di rak. Urutannya bebas.') },
  qualityControl: { name: tx('Quality Control', 'Cek Kualitas'), how: tx('A batch rolls in with one bad product. Tap it before the time runs out.', 'Satu kloter datang, isinya ada satu yang cacat. Ketuk sebelum waktunya habis.') },
  returnsRail: { name: tx('Returns Rail', 'Rak Retur'), how: tx('Tap two garments to swap them. Match the order on the card.', 'Ketuk dua baju untuk menukarnya. Samakan urutannya dengan kartu.') },
  flyerRun: { name: tx('Flyer Run', 'Lari Brosur'), how: tx('Put a flyer on each board, then get to the door. Don’t bump into anyone on the way.', 'Tempel brosur di tiap papan, lalu pergi ke pintu. Jangan sampai menabrak orang.') },
  styleShowdown: { name: tx('Style Showdown', 'Adu Gaya'), how: tx('Each look has a theme of two styles. Pick the pieces that fit it best, then walk the runway.', 'Tiap look punya tema dari dua gaya. Pilih baju yang paling cocok, lalu jalan di runway.') },
};

/** Which game each action plays. Gifted posts are photos; Find the pet searches the streets (OPEN: no game was designed for it). */
/** v0.8: the twelve actions of the mini-game package play its games; every other action keeps its own until the package's variants arrive. */
export const ACTION_GAME: Record<string, GameId> = {
  photo: 'perfectShot', 'short-video': 'editBay', 'outfit-transition': 'edit', 'game-clip': 'shot', 'prank-video': 'hide', 'taste-test': 'unbox', 'workout-challenge': 'duet', livestream: 'goingLive', collab: 'inSync', 'brand-deal': 'pitchPerfect', gifted: 'shot', unboxing: 'unbox',
  'convenience-store': 'shelfMemory', 'waiting-tables': 'tableService', factory: 'qualityControl', 'boutique-shift': 'returnsRail', 'paid-photoshoot': 'shot',
  'lookbook-shoot': 'style', 'charity-drive': 'pack', 'festival-crew': 'lights', 'flyer-promo': 'flyerRun', 'casino-promo': 'cards',
  'open-mic': 'duet', 'internet-cafe': 'belt', 'gym-front-desk': 'lights', 'street-food-stall': 'cafe',
  moderation: 'commentCheck',
  'hide-from-haters': 'hide', 'damage-control': 'clash', 'copyright-appeal': 'recut', 'sneak-landmark': 'hide', 'find-pet': 'route',
  expansion: 'edit', 'rebrand-reveal': 'edit', 'runway-walk': 'styleShowdown', 'dance-off': 'duet', duel: 'duel', 'popup-stall': 'cafe', 'merch-drop': 'pack',
};

export type TwistId = 'rush' | 'mirror' | 'long';

export const TWISTS: Record<TwistId, { name: string; note: string; bonus: number }> = {
  rush: { name: tx('Rush hour', 'Jam sibuk'), note: tx('Everything is faster. Pays 20% more.', 'Semuanya lebih cepat. Bayaran naik 20%.'), bonus: 1.2 },
  mirror: { name: tx('Mirror day', 'Hari terbalik'), note: tx('Something is reversed. Pays 25% more.', 'Ada yang dibalik. Bayaran naik 25%.'), bonus: 1.25 },
  long: { name: tx('Director’s cut', 'Versi panjang'), note: tx('A longer round. Pays 30% more.', 'Rondenya lebih panjang. Bayaran naik 30%.'), bonus: 1.3 },
};

/** The twists each game really changes (a game never gets a twist it can't show). */
export const GAME_TWISTS: Partial<Record<GameId, TwistId[]>> = {
  shot: ['rush', 'long'], edit: ['rush', 'mirror', 'long'], live: ['rush', 'mirror', 'long'], duet: ['rush', 'mirror', 'long'],
  brief: ['rush', 'mirror', 'long'], unbox: ['rush', 'long'], change: ['rush', 'mirror', 'long'], cafe: ['rush', 'long'],
  belt: ['rush', 'mirror', 'long'], pack: ['rush', 'long'], route: ['rush', 'mirror', 'long'], rail: ['rush', 'mirror', 'long'],
  lights: ['rush', 'mirror', 'long'], cards: ['mirror'], style: ['rush', 'long'], clash: ['rush', 'long'], hide: ['rush', 'long'], recut: ['rush', 'long'],
};

/** Mastery ranks by three-star runs. */
export const RANKS: { name: string; threes: number }[] = [
  { name: tx('Unranked', 'Belum berpangkat'), threes: 0 },
  { name: tx('Bronze', 'Perunggu'), threes: 3 },
  { name: tx('Silver', 'Perak'), threes: 10 },
  { name: tx('Gold', 'Emas'), threes: 25 },
  { name: tx('Platinum', 'Platinum'), threes: 60 },
];

// ── v0.8: the mini-game package (Clout Tycoon mini-games, installed in public/minigames/) ──
// Plain-JavaScript games that attach to window.MiniGames; flow/minigames/PackageGame.tsx loads and mounts them.
// They have no daily twists (GAME_TWISTS leaves them out). Never edit the package's files: replace them.

/** Our id → the package's global (MiniGames.<global>) and file (public/minigames/src/<file>.js). */
export const PACKAGE_GAMES: Partial<Record<GameId, { global: string; file: string }>> = {
  perfectShot: { global: 'perfectShot', file: 'perfect-shot' },
  editBay: { global: 'editBay', file: 'edit-bay' },
  goingLive: { global: 'goingLive', file: 'going-live' },
  inSync: { global: 'inSync', file: 'in-sync' },
  pitchPerfect: { global: 'pitchPerfect', file: 'pitch-perfect' },
  commentCheck: { global: 'commentCheck', file: 'comment-check' },
  tableService: { global: 'tableService', file: 'table-service' },
  shelfMemory: { global: 'shelfMemory', file: 'shelf-memory' },
  qualityControl: { global: 'qualityControl', file: 'quality-control' },
  returnsRail: { global: 'returnsRail', file: 'returns-rail' },
  flyerRun: { global: 'flyerRun', file: 'flyer-run' },
  styleShowdown: { global: 'styleShowdown', file: 'style-showdown' },
};

/** The package's ten background pictures (public/minigames/art/<name>.png). */
export const PACKAGE_ART = [
  'beach-day', 'boutique-day', 'cafe-day', 'cafe-terrace-day', 'city-park-afternoon', 'convenience-store-day',
  'night-market-evening', 'public-park-day', 'rooftop-evening', 'stores-day',
] as const;

/**
 * v0.8 (lead, Dec 18): every package background is drawn by the scene engine for where the player is and the
 * time of day, in place of the package's fixed pictures (the package's pictures are the same engine's places).
 * - `pic`: the picture name the game asks for (content games are given it as their `place`).
 * - `at`: 'post' = the post's place (home or location), 'home' = the player's home, else the engine's place id.
 * - `slot`: a fixed day slot (night moderation happens at night); otherwise the slot being played.
 * Quality Control draws its own factory hall, so it has none. SAFE TO EDIT.
 */
export const PACKAGE_BACKDROP: Partial<Record<GameId, { pic: string; at: string; slot?: number }>> = {
  perfectShot: { pic: 'ct-post-place', at: 'post' },
  editBay: { pic: 'ct-post-place', at: 'post' },
  goingLive: { pic: 'ct-post-place', at: 'post' },
  inSync: { pic: 'ct-post-place', at: 'post' },
  pitchPerfect: { pic: 'ct-post-place', at: 'post' },
  commentCheck: { pic: 'ct-home', at: 'home', slot: 3 },
  tableService: { pic: 'cafe-day', at: 'cafe' },
  shelfMemory: { pic: 'convenience-store-day', at: 'convenience-store' },
  returnsRail: { pic: 'boutique-day', at: 'boutique' },
  styleShowdown: { pic: 'boutique-day', at: 'boutique' },
  flyerRun: { pic: 'night-market-evening', at: 'night-market' },
};

/**
 * Fallback if the scene engine can't draw: the content games' background from the post's place: the package's own picture of the same place, or the
 * closest one. Places missing here use the game's default. SAFE TO EDIT.
 */
export const PACKAGE_PLACE: Record<string, string> = {
  'city-park': 'city-park-afternoon', 'public-park': 'public-park-day', park: 'public-park-day', garden: 'public-park-day', camping: 'public-park-day',
  beach: 'beach-day', waterfront: 'beach-day',
  stores: 'stores-day', street: 'stores-day', landmark: 'stores-day', 'shopping-mall': 'stores-day', 'mystery-van': 'stores-day',
  'cafe-terrace': 'cafe-terrace-day', cafe: 'cafe-terrace-day', restaurant: 'cafe-terrace-day', bakery: 'cafe-terrace-day', 'pizza-place': 'cafe-terrace-day',
  'night-market': 'night-market-evening', rooftop: 'rooftop-evening',
  boutique: 'boutique-day', thrift: 'boutique-day', florist: 'boutique-day',
};
