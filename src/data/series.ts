// ─────────────────────────────────────────────────────────────
// SERIES (v0.9, ADR-089): "to be continued". A post can start a story in
// three parts. Parts 1 and 2 end on one of two cliffhangers the player
// picks, and the pick decides what the next part needs. There is no
// deadline: waiting only cools the audience (config/outingConfig.ts).
//
//   title     the story; every part's caption starts with it
//   opening   part 1's caption
//   turns     what part 1 and part 2 can end on: two each
//     cliff   the button: what just happened
//     next    the next part's caption
//     need    what the next part needs: a place, a time of day, a vibe
//             (caption tone), or a friend who is in the picture
//             ('rival' is the player's own rival; {rival} in the text too)
//   ends      the last line, by the second pick
// PLACEHOLDER text; SAFE TO EDIT. Places: data/locations.ts, none that need a favour.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { DaySlot } from '../config/gameConfig';
import type { ToneId } from './actions';
import type { LocationId } from './locations';

export type SeriesNeed = { place?: LocationId; slot?: DaySlot; tone?: ToneId; friend?: string };
export type SeriesTurn = { cliff: string; next: string; need: SeriesNeed };
export type SeriesDef = { id: string; title: string; scene: LocationId; opening: string; turns: [[SeriesTurn, SeriesTurn], [SeriesTurn, SeriesTurn]]; ends: [string, string] };

export const SERIES_LIST: SeriesDef[] = [
  { id: 'smile', title: tx('Teaching Hugo to smile', 'Ngajarin Hugo senyum'), scene: 'cafe', opening: tx('He hasn\'t smiled since 2019. I have a plan and a sandwich.', 'Dia belum senyum dari 2019. Gue punya rencana dan roti isi.'), turns: [
    [
      { cliff: tx('The lip moved', 'Bibirnya gerak'), next: tx('It moved again. At the beach.', 'Gerak lagi. Di pantai.'), need: { place: 'beach' } },
      { cliff: tx('He asked what a smile is', 'Dia nanya senyum itu apa'), next: tx('So I took him to look at some.', 'Jadi gue ajak lihat contohnya.'), need: { place: 'museum' } },
    ],
    [
      { cliff: tx('He laughed. Then denied it', 'Dia ketawa. Terus ngaku nggak'), next: tx('I need him to do it on camera.', 'Harus kejadian lagi di depan kamera.'), need: { friend: 'harsh-critic' } },
      { cliff: tx('He smiled at a dog', 'Dia senyum ke anjing'), next: tx('We went back for the dog.', 'Kita balik lagi demi anjingnya.'), need: { place: 'park' } },
    ],
  ], ends: [tx('Hugo smiled. The internet asked for proof. We have proof.', 'Hugo senyum. Netizen minta bukti. Ada buktinya.'), tx('It was the dog. It was always the dog.', 'Gara-gara anjingnya. Dari awal emang anjingnya.')] },
  { id: 'toaster', title: tx('My toaster is haunted', 'Panggangan roti gue berhantu'), scene: 'home', opening: tx('It toasted a face. It\'s not my face.', 'Rotinya jadi gambar muka. Bukan muka gue.'), turns: [
    [
      { cliff: tx('It turned itself on', 'Nyala sendiri'), next: tx('I waited up for it.', 'Gue begadang nungguin.'), need: { slot: 'Night' } },
      { cliff: tx('It wrote "library"', 'Dia nulis "perpustakaan"'), next: tx('So I did what the toast said.', 'Ya gue nurut sama rotinya.'), need: { place: 'library' } },
    ],
    [
      { cliff: tx('The toast said "SELL ME"', 'Rotinya bilang "JUAL AKU"'), next: tx('We tried to find it a new home.', 'Kita cariin rumah baru.'), need: { place: 'electronics-store' } },
      { cliff: tx('The toast said "SORRY"', 'Rotinya bilang "MAAF"'), next: tx('I wrote it a kind letter.', 'Gue tulisin surat yang manis.'), need: { tone: 'wholesome' } },
    ],
  ], ends: [tx('The store gave it back. It was scaring the kettles.', 'Dibalikin sama tokonya. Katanya bikin ketel-ketel takut.'), tx('We\'re friends now. It does the edges the way I like.', 'Sekarang kita temenan. Pinggirannya dipanggang pas selera gue.')] },
  { id: 'pigeon', title: tx('This pigeon is following me', 'Merpati ini ngikutin gue'), scene: 'street', opening: tx('Three streets. Same pigeon. It has a limp and a grudge.', 'Tiga jalan. Merpati yang sama. Jalannya pincang, dendamnya nggak.'), turns: [
    [
      { cliff: tx('It has a friend', 'Dia bawa temen'), next: tx('I tried to lose them by the water.', 'Gue coba kabur lewat pinggir air.'), need: { place: 'waterfront' } },
      { cliff: tx('It knows my door', 'Dia tahu pintu rumah gue'), next: tx('So I left the house first.', 'Jadi gue keluar rumah duluan.'), need: { slot: 'Morning' } },
    ],
    [
      { cliff: tx('It dropped a key', 'Dia jatuhin kunci'), next: tx('The key fits a locker. In here.', 'Kuncinya cocok sama satu loker. Di sini.'), need: { place: 'gym' } },
      { cliff: tx('It dropped a love letter', 'Dia jatuhin surat cinta'), next: tx('It isn\'t addressed to me.', 'Bukan buat gue suratnya.'), need: { place: 'florist' } },
    ],
  ], ends: [tx('The locker was full of bread. We\'ve all learned something.', 'Lokernya isi roti semua. Kita semua belajar sesuatu.'), tx('It\'s a boy. No, it\'s two girls and a very long story. They\'re happy.', 'Jantan. Eh, ternyata dua betina dan ceritanya panjang. Mereka bahagia.')] },
  { id: 'coat', title: tx('Whose coat is this', 'Ini mantel siapa'), scene: 'thrift', opening: tx('Four dollars. There was a note in the pocket: "MEET ME WHERE WE SAID".', 'Empat dolar. Di kantongnya ada kertas: "KETEMU DI TEMPAT BIASA".'), turns: [
    [
      { cliff: tx('There\'s a movie ticket', 'Ada tiket bioskop'), next: tx('I sat in the seat on the ticket.', 'Gue duduk di kursi sesuai tiketnya.'), need: { place: 'cinema' } },
      { cliff: tx('It smells like pizza', 'Baunya pizza'), next: tx('I followed the smell. For journalism.', 'Gue ikutin baunya. Demi jurnalisme.'), need: { place: 'pizza-place' } },
    ],
    [
      { cliff: tx('Somebody waved at the coat', 'Ada yang dadah ke mantelnya'), next: tx('I waved back. We need to talk about it.', 'Gue dadah balik. Kita harus bahas ini.'), need: { place: 'hotel-lobby' } },
      { cliff: tx('Somebody RAN from the coat', 'Ada yang LARI lihat mantelnya'), next: tx('I went where people run to.', 'Gue ke tempat orang biasanya lari.'), need: { slot: 'Evening' } },
    ],
  ], ends: [tx('It belonged to a retired magician. The other pocket still works.', 'Punya pesulap yang udah pensiun. Kantong satunya masih berfungsi.'), tx('They thought I was their ex. I kept the coat. I kept the ex too, as a pen pal.', 'Dikira gue mantannya. Mantelnya gue simpen. Mantannya juga, jadi sahabat pena.')] },
  { id: 'nice', title: tx('Being nice to {rival} for a week', 'Seminggu baik ke {rival}'), scene: 'boutique', opening: tx('Day one. I said "nice shoes". Security was called.', 'Hari pertama. Gue bilang "sepatunya bagus". Satpam dipanggil.'), turns: [
    [
      { cliff: tx('{rival} said "thanks"', '{rival} bilang "makasih"'), next: tx('I need to sit down. Somewhere with cake.', 'Gue perlu duduk. Di tempat yang ada kuenya.'), need: { place: 'bakery' } },
      { cliff: tx('{rival} blocked me. Then unblocked me', '{rival} blokir gue. Terus dibuka lagi'), next: tx('I replied like an adult. Sort of.', 'Gue balas kayak orang dewasa. Kira-kira.'), need: { tone: 'spicy' } },
    ],
    [
      { cliff: tx('A gift arrived. It ticks', 'Ada kado. Bunyi tik tok'), next: tx('I opened it outside, to be safe.', 'Gue buka di luar, biar aman.'), need: { place: 'city-park' } },
      { cliff: tx('{rival} wants to be in part 3', '{rival} mau ikut di part 3'), next: tx('We agreed on ground rules.', 'Aturan mainnya udah disepakati.'), need: { friend: 'rival' } },
    ],
  ], ends: [tx('It was a clock. A nice clock. I don\'t know what\'s happening anymore.', 'Isinya jam. Jam yang bagus. Gue udah nggak ngerti lagi.'), tx('We shook hands. There\'s a photo. We\'re both leaning away.', 'Kita salaman. Ada fotonya. Dua-duanya condong menjauh.')] },
];

export function findSeries(id?: string): SeriesDef | undefined {
  return SERIES_LIST.find((s) => s.id === id);
}
