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
  { id: 'smile', title: tx('Making Hugo smile', 'Bikin Hugo senyum'), scene: 'cafe', opening: tx('Hugo never smiles. Today I\'m trying with a sandwich.', 'Hugo nggak pernah senyum. Hari ini aku coba kasih sandwich.'), turns: [
    [
      { cliff: tx('His mouth moved a little', 'Bibirnya gerak sedikit'), next: tx('I took him to the beach. He almost smiled.', 'Aku ajak dia ke pantai. Hampir senyum.'), need: { place: 'beach' } },
      { cliff: tx('He asked what a smile looks like', 'Dia nanya senyum itu kayak apa'), next: tx('I took him to the museum to see paintings of people smiling.', 'Aku ajak dia ke museum buat lihat lukisan orang senyum.'), need: { place: 'museum' } },
    ],
    [
      { cliff: tx('He laughed, then said he didn\'t', 'Dia ketawa, terus bilang nggak'), next: tx('Trying to make him laugh on camera.', 'Sekarang aku mau dia ketawa di kamera.'), need: { friend: 'harsh-critic' } },
      { cliff: tx('He smiled at a dog', 'Dia senyum ke anjing'), next: tx('We came back to the park to find that dog.', 'Kita balik ke taman buat cari anjing itu.'), need: { place: 'park' } },
    ],
  ], ends: [tx('He finally smiled!!', 'Akhirnya Hugo senyum!!'), tx('We found the dog, and he smiled again.', 'Anjingnya ketemu, dan dia senyum lagi.')] },
  { id: 'toaster', title: tx('My toaster is haunted', 'Toaster aku berhantu'), scene: 'home', opening: tx('There\'s a face on my toast, and it isn\'t mine.', 'Ada gambar muka di roti aku, dan itu bukan muka aku.'), turns: [
    [
      { cliff: tx('It turned itself on', 'Toaster-nya nyala sendiri'), next: tx('I\'m staying up all night to watch the toaster.', 'Aku begadang buat ngawasin toaster-nya.'), need: { slot: 'Night' } },
      { cliff: tx('The toast said "library"', 'Di rotinya ada tulisan "perpustakaan"'), next: tx('My toast said "library", so I\'m at the library.', 'Rotinya bilang "perpustakaan", jadi aku ke sini.'), need: { place: 'library' } },
    ],
    [
      { cliff: tx('The toast said "SELL ME"', 'Di rotinya ada tulisan "JUAL AKU"'), next: tx('It wants to be sold, so I took it to the store.', 'Toaster-nya minta dijual, jadi aku bawa ke toko.'), need: { place: 'electronics-store' } },
      { cliff: tx('The toast said "SORRY"', 'Di rotinya ada tulisan "MAAF"'), next: tx('It said sorry, so I wrote it a nice letter.', 'Dia minta maaf, jadi aku tulisin surat.'), need: { tone: 'wholesome' } },
    ],
  ], ends: [tx('The store gave it back. It scared the customers.', 'Tokonya balikin toaster-nya. Pembeli pada takut.'), tx('The toaster and I are friends now.', 'Sekarang aku temenan sama toaster-nya.')] },
  { id: 'pigeon', title: tx('This pigeon is following me', 'Merpati ini ngikutin aku'), scene: 'street', opening: tx('The same pigeon has followed me all day.', 'Dari tadi merpati yang sama ngikutin aku terus.'), turns: [
    [
      { cliff: tx('It brought a friend', 'Dia bawa temen'), next: tx('Now there are two, so I went to the waterfront to lose them.', 'Sekarang ada dua, jadi aku kabur ke tepi air.'), need: { place: 'waterfront' } },
      { cliff: tx('It knows where I live', 'Dia tahu rumah aku'), next: tx('It knows where I live, so I left early in the morning.', 'Dia tahu rumah aku, jadi aku pergi pagi-pagi.'), need: { slot: 'Morning' } },
    ],
    [
      { cliff: tx('It dropped a key', 'Dia jatuhin kunci'), next: tx('The key is for a locker at this gym.', 'Kuncinya buat loker di gym ini.'), need: { place: 'gym' } },
      { cliff: tx('It dropped a love letter', 'Dia jatuhin surat cinta'), next: tx('The letter isn\'t for me, so I\'m asking the florist.', 'Suratnya bukan buat aku, jadi aku tanya tukang bunga.'), need: { place: 'florist' } },
    ],
  ], ends: [tx('The locker was full of bread. I gave it to the pigeons.', 'Lokernya penuh roti. Aku kasih ke merpatinya.'), tx('The letter was for another pigeon. They\'re together now.', 'Suratnya buat merpati lain. Sekarang mereka jadian.')] },
  { id: 'coat', title: tx('Whose coat is this', 'Ini mantel siapa'), scene: 'thrift', opening: tx('I bought this coat for four dollars and found a note in the pocket: "MEET ME".', 'Aku beli mantel ini empat dolar, dan ada kertas di kantongnya: "TEMUI AKU".'), turns: [
    [
      { cliff: tx('There\'s a movie ticket in it', 'Ada tiket bioskop di dalamnya'), next: tx('I\'m in the seat on the ticket.', 'Aku duduk di kursi sesuai tiketnya.'), need: { place: 'cinema' } },
      { cliff: tx('It smells like pizza', 'Baunya kayak pizza'), next: tx('The coat smells like pizza, so I asked at the pizza place.', 'Mantelnya bau pizza, jadi aku tanya ke tempat pizza.'), need: { place: 'pizza-place' } },
    ],
    [
      { cliff: tx('Someone waved at the coat', 'Ada yang dadah ke mantelnya'), next: tx('We\'re meeting the person who waved at my coat.', 'Kita ketemu orang yang dadah ke mantel aku.'), need: { place: 'hotel-lobby' } },
      { cliff: tx('Someone ran away from the coat', 'Ada yang kabur lihat mantelnya'), next: tx('I\'m looking for the person who ran away.', 'Aku lagi cari orang yang kabur itu.'), need: { slot: 'Evening' } },
    ],
  ], ends: [tx('It belonged to an old magician, who let me keep it.', 'Mantelnya punya pesulap tua. Katanya boleh aku simpan.'), tx('They thought I was their ex. I kept the coat.', 'Dia kira aku mantannya. Mantelnya tetap aku simpan.')] },
  { id: 'nice', title: tx('Being nice to {rival} for a week', 'Seminggu baik ke {rival}'), scene: 'boutique', opening: tx('I said "nice shoes" to {rival}, and {rival} called security.', 'Aku bilang "sepatunya bagus" ke {rival}, dan {rival} manggil satpam.'), turns: [
    [
      { cliff: tx('{rival} said "thanks"', '{rival} bilang "makasih"'), next: tx('{rival} was nice back, so I bought a cake.', '{rival} baik balik ke aku, jadi aku beli kue.'), need: { place: 'bakery' } },
      { cliff: tx('{rival} blocked, then unblocked me', '{rival} blokir aku, terus dibuka lagi'), next: tx('I sent {rival} an honest message.', 'Aku kirim pesan jujur ke {rival}.'), need: { tone: 'spicy' } },
    ],
    [
      { cliff: tx('I got a gift that\'s ticking', 'Aku dapat kado yang berdetik'), next: tx('I\'m opening the ticking gift in the park, just in case.', 'Aku buka kado berdetik itu di taman, biar aman.'), need: { place: 'city-park' } },
      { cliff: tx('{rival} wants to be in part 3', '{rival} mau ikut di part 3'), next: tx('{rival} is in this one!', '{rival} ikut di bagian ini!'), need: { friend: 'rival' } },
    ],
  ], ends: [tx('The gift was just a nice clock.', 'Isi kadonya ternyata cuma jam.'), tx('We took a photo together, and nobody called security.', 'Kita foto bareng, dan nggak ada yang manggil satpam.')] },
];

export function findSeries(id?: string): SeriesDef | undefined {
  return SERIES_LIST.find((s) => s.id === id);
}
