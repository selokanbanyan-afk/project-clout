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
  { id: 'smile', title: tx('Making Hugo smile', 'Bikin Hugo senyum'), scene: 'cafe', opening: tx('Hugo hasn\'t smiled since 2019. Today I\'m trying to change that with a sandwich.', 'Hugo belum senyum dari 2019. Hari ini gue coba bikin dia senyum pakai roti isi.'), turns: [
    [
      { cliff: tx('His mouth moved a little', 'Bibirnya gerak dikit'), next: tx('I took him to the beach, and he almost smiled.', 'Gue ajak dia ke pantai, dan dia hampir senyum.'), need: { place: 'beach' } },
      { cliff: tx('He asked what a smile looks like', 'Dia nanya senyum itu kayak apa'), next: tx('I took him to the museum to see some smiling faces.', 'Gue ajak dia ke museum buat lihat wajah-wajah yang senyum.'), need: { place: 'museum' } },
    ],
    [
      { cliff: tx('He laughed, then said he didn\'t', 'Dia ketawa, terus bilang nggak'), next: tx('Now I want him to laugh on camera.', 'Sekarang gue mau dia ketawa di depan kamera.'), need: { friend: 'harsh-critic' } },
      { cliff: tx('He smiled at a dog', 'Dia senyum ke anjing'), next: tx('We went back to the park to find that dog again.', 'Kita balik ke taman buat cari anjing itu lagi.'), need: { place: 'park' } },
    ],
  ], ends: [tx('Hugo finally smiled, and I got it on video.', 'Hugo akhirnya senyum, dan ada videonya.'), tx('The dog made him smile again, so now we know what works.', 'Anjingnya bikin dia senyum lagi, jadi sekarang kita tahu caranya.')] },
  { id: 'toaster', title: tx('My toaster is haunted', 'Panggangan roti gue berhantu'), scene: 'home', opening: tx('My toaster burned a face into my bread, and it isn\'t my face.', 'Panggangan gue bikin gambar muka di roti, dan itu bukan muka gue.'), turns: [
    [
      { cliff: tx('It turned itself on', 'Dia nyala sendiri'), next: tx('I stayed up all night with the toaster to see if it would do it again.', 'Gue begadang bareng panggangannya, nungguin dia nyala lagi.'), need: { slot: 'Night' } },
      { cliff: tx('The toast said "library"', 'Di rotinya ada tulisan "perpustakaan"'), next: tx('The toast said "library", so I went there to look for clues.', 'Di rotinya ada tulisan "perpustakaan", jadi gue ke sana cari petunjuk.'), need: { place: 'library' } },
    ],
    [
      { cliff: tx('The toast said "SELL ME"', 'Di rotinya ada tulisan "JUAL AKU"'), next: tx('The toaster asked to be sold, so I took it to the store.', 'Panggangannya minta dijual, jadi gue bawa ke toko.'), need: { place: 'electronics-store' } },
      { cliff: tx('The toast said "SORRY"', 'Di rotinya ada tulisan "MAAF"'), next: tx('It said sorry, so I wrote the toaster a kind letter.', 'Dia udah minta maaf, jadi gue tulisin surat yang manis.'), need: { tone: 'wholesome' } },
    ],
  ], ends: [tx('The store gave my toaster back because it scared the customers.', 'Tokonya balikin panggangan gue karena bikin pembeli takut.'), tx('The toaster and I are friends now, and it makes my toast just right.', 'Gue sama panggangannya sekarang temenan, dan rotinya selalu pas.')] },
  { id: 'pigeon', title: tx('This pigeon is following me', 'Merpati ini ngikutin gue'), scene: 'street', opening: tx('The same pigeon with a limp has followed me down three streets.', 'Merpati pincang yang sama ngikutin gue sampai tiga jalan.'), turns: [
    [
      { cliff: tx('It brought a friend', 'Dia bawa temen'), next: tx('Now two pigeons are following me, so I went to the waterfront to lose them.', 'Sekarang ada dua merpati yang ngikutin, jadi gue kabur ke tepi air.'), need: { place: 'waterfront' } },
      { cliff: tx('It knows where I live', 'Dia tahu rumah gue'), next: tx('It knows where I live, so I snuck out early, before it woke up.', 'Dia tahu rumah gue, jadi gue kabur pagi-pagi sebelum dia bangun.'), need: { slot: 'Morning' } },
    ],
    [
      { cliff: tx('It dropped a key', 'Dia jatuhin kunci'), next: tx('The key opens a locker at this gym.', 'Kuncinya buat loker di gym ini.'), need: { place: 'gym' } },
      { cliff: tx('It dropped a love letter', 'Dia jatuhin surat cinta'), next: tx('The letter isn\'t for me, so I\'m asking the florist who it\'s for.', 'Suratnya bukan buat gue, jadi gue tanya tukang bunga ini buat siapa.'), need: { place: 'florist' } },
    ],
  ], ends: [tx('The locker was full of bread, so I fed it to the pigeons.', 'Lokernya penuh roti, jadi gue kasih ke merpatinya.'), tx('The letter was for another pigeon, and now they\'re together.', 'Suratnya buat merpati lain, dan sekarang mereka jadian.')] },
  { id: 'coat', title: tx('Whose coat is this', 'Ini mantel siapa'), scene: 'thrift', opening: tx('I bought this coat for four dollars and found a note in the pocket: "MEET ME WHERE WE SAID".', 'Gue beli mantel ini empat dolar dan nemu kertas di kantongnya: "KETEMU DI TEMPAT BIASA".'), turns: [
    [
      { cliff: tx('There\'s a movie ticket in it', 'Ada tiket bioskop di dalamnya'), next: tx('I went to the movies and sat in the seat on the ticket.', 'Gue ke bioskop dan duduk di kursi sesuai tiketnya.'), need: { place: 'cinema' } },
      { cliff: tx('It smells like pizza', 'Baunya kayak pizza'), next: tx('The coat smells like pizza, so I went to ask at the pizza place.', 'Mantelnya bau pizza, jadi gue tanya ke tempat pizza.'), need: { place: 'pizza-place' } },
    ],
    [
      { cliff: tx('Someone waved at the coat', 'Ada yang dadah ke mantelnya'), next: tx('Someone waved at my coat, so now the three of us are meeting.', 'Ada yang dadah ke mantel gue, jadi kita ketemuan bertiga.'), need: { place: 'hotel-lobby' } },
      { cliff: tx('Someone ran away from the coat', 'Ada yang kabur lihat mantelnya'), next: tx('I went out in the evening to find the person who ran.', 'Gue keluar sore-sore buat cari orang yang kabur itu.'), need: { slot: 'Evening' } },
    ],
  ], ends: [tx('The coat belonged to a retired magician, who let me keep it.', 'Mantelnya punya pesulap yang udah pensiun, dan gue boleh simpan.'), tx('They thought I was their ex. We cleared it up, and I kept the coat.', 'Dia ngira gue mantannya. Udah gue jelasin, dan mantelnya gue simpan.')] },
  { id: 'nice', title: tx('Being nice to {rival} for a week', 'Seminggu baik ke {rival}'), scene: 'boutique', opening: tx('On day one I told {rival} "nice shoes", and {rival} called security.', 'Hari pertama gue bilang "sepatunya bagus" ke {rival}, dan {rival} manggil satpam.'), turns: [
    [
      { cliff: tx('{rival} said "thanks"', '{rival} bilang "makasih"'), next: tx('{rival} was nice back. I panicked and bought a cake.', '{rival} balas baik juga. Gue panik dan beli kue.'), need: { place: 'bakery' } },
      { cliff: tx('{rival} blocked, then unblocked me', '{rival} blokir gue, terus dibuka lagi'), next: tx('I sent {rival} an honest reply.', 'Gue balas {rival} dengan jujur.'), need: { tone: 'spicy' } },
    ],
    [
      { cliff: tx('I got a gift that\'s ticking', 'Gue dapat kado yang berdetik'), next: tx('I took the ticking gift to the park to open it safely.', 'Gue bawa kado berdetik itu ke taman biar aman dibukanya.'), need: { place: 'city-park' } },
      { cliff: tx('{rival} wants to be in part 3', '{rival} mau ikut di part 3'), next: tx('{rival} is in this one, and we agreed on some rules first.', '{rival} ikut di bagian ini, dan kita udah sepakat aturannya.'), need: { friend: 'rival' } },
    ],
  ], ends: [tx('The gift was a really nice clock, and I still don\'t know why I got it.', 'Kadonya ternyata jam yang bagus, dan gue masih nggak tahu kenapa dikasih.'), tx('We shook hands and took a photo together, and nobody called security.', 'Kita salaman dan foto bareng, dan nggak ada yang manggil satpam.')] },
];

export function findSeries(id?: string): SeriesDef | undefined {
  return SERIES_LIST.find((s) => s.id === id);
}
