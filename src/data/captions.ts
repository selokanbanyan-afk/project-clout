// ─────────────────────────────────────────────────────────────
// CAPTIONS BY PLACE AND TONE (v0.8, M13-3; replaces decision B12's one
// fixed caption per place). Picking a place gives a pool of three
// captions, one for each caption tone, and each fits that place: a
// spicy beach post doesn't read like a spicy one at home.
//
// [wholesome, neutral, spicy]. A place may have several of each (a list): the
// post's day and slot pick one, so posting at home every day doesn't repeat.
// A line that only fits some times of day says so: { text, when: ['Evening'] }
// (data/lines.ts). Each list keeps at least one plain line.
// Gifted, brand-deal, collab and unboxing posts keep their own lines
// (game/commands.ts). SAFE TO EXPERIMENT: rewrite any line freely.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { ToneId } from './actions';
import { pickLine, type Line, type LineContext } from './lines';
import type { LocationId } from './locations';

type CaptionSet = [Line | Line[], Line | Line[], Line | Line[]];

export const CAPTIONS: Record<LocationId, CaptionSet> = {
  home: [
    [
      { text: tx('slow morning ☕', 'pagi santai ☕'), when: ['Morning'] },
      { text: tx('made breakfast today', 'bikin sarapan hari ini'), when: ['Morning'] },
      tx('rest day', 'istirahat dulu'),
      tx('happy at home 🏡', 'paling enak di rumah 🏡'),
    ],
    [
      { text: tx('cozy day in ✨', 'di rumah aja ✨'), when: ['Morning', 'Afternoon', 'Evening'] },
      tx('not going out today', 'lagi males keluar'),
      tx('home today', 'hari ini di rumah'),
    ],
    [
      tx('you miss me? 😏', 'kangen aku ya? 😏'),
      tx('i look too good to be home', 'cakep gini kok di rumah aja'),
      tx('no you can\'t come over 😏', 'nggak, kamu nggak boleh mampir 😏'),
    ],
  ],
  park: [
    tx('fresh air today 🌿', 'cari udara seger 🌿'),
    tx('park day 🌿', 'main ke taman 🌿'),
    tx('prettier than the view', 'lebih cakep dari pemandangannya'),
  ],
  thrift: [
    tx('happy with this find 💛', 'seneng banget nemu ini 💛'),
    tx('thrifted everything', 'semuanya hasil thrifting'),
    tx('$12 and better than your outfit', '$12 doang, tetep lebih bagus dari baju kamu'),
  ],
  street: [
    tx('i love this city 🏙️', 'sayang banget sama kota ini 🏙️'),
    tx('city day 🏙️', 'keliling kota 🏙️'),
    tx('everyone was staring', 'semua orang ngeliatin aku'),
  ],
  landmark: [
    tx('can\'t believe i\'m here 🥹', 'nggak nyangka bisa ke sini 🥹'),
    tx('had to take a pic 📸', 'wajib foto di sini 📸'),
    tx('you\'ve never been here huh', 'kamu belum pernah ke sini ya?'),
  ],
  'city-park': [
    [{ text: tx('golden hour ☀️', 'golden hour ☀️'), when: ['Evening'] }, tx('such a nice day 🌳', 'cuacanya enak banget 🌳')],
    [{ text: tx('quick walk before dark', 'jalan sebentar sebelum gelap'), when: ['Afternoon', 'Evening'] }, tx('went for a walk', 'jalan-jalan sebentar')],
    [{ text: tx('sun looks good on me', 'kena matahari makin cakep'), when: ['Morning', 'Afternoon'] }, tx('yes i know i look good', 'iya tau, aku cakep')],
  ],
  'public-park': [
    [{ text: tx('picnic day 🧺', 'piknik dulu 🧺'), when: ['Morning', 'Afternoon', 'Evening'] }, tx('love it here 🌳', 'suka banget di sini 🌳')],
    [{ text: tx('park day 🌳', 'hari ini ke taman 🌳'), when: ['Morning', 'Afternoon'] }, tx('sat here for a while 🌳', 'duduk-duduk dulu 🌳')],
    tx('go ahead, stare', 'liatin aja terus'),
  ],
  garden: [
    tx('the flowers are so pretty 🌸', 'bunganya cantik-cantik 🌸'),
    tx('in the garden 🌸', 'di kebun 🌸'),
    tx('prettier than the flowers 🌹', 'lebih cantik dari bunganya 🌹'),
  ],
  beach: [
    tx('i needed this 🐚', 'akhirnya ke pantai 🐚'),
    tx('beach day 🌊', 'main ke pantai 🌊'),
    tx('wish you were me', 'iri ya?'),
  ],
  waterfront: [
    [{ text: tx('quiet evening by the water 🌅', 'sore di pinggir air 🌅'), when: ['Evening'] }, tx('so peaceful here 🌊', 'tenang banget di sini 🌊')],
    tx('could stay here for hours', 'betah banget di sini'),
    tx('look at me, not the water', 'liat aku, jangan airnya'),
  ],
  camping: [
    [{ text: tx('so many stars ⛺', 'bintangnya banyak banget ⛺'), when: ['Night'] }, tx('love camping ⛺', 'suka banget camping ⛺')],
    tx('camping ⛺', 'lagi camping ⛺'),
    tx('no shower, still hot', 'belum mandi, tetep cakep'),
  ],
  stores: [
    tx('looking for a gift 🛍️', 'lagi nyari kado 🛍️'),
    tx('just looking 🛍️', 'liat-liat doang 🛍️'),
    tx('you can\'t afford me', 'aku mahal ya'),
  ],
  'cafe-terrace': [
    [{ text: tx('coffee and sun ☕', 'ngopi sambil berjemur ☕'), when: ['Morning', 'Afternoon'] }, tx('my favorite spot ☕', 'tempat favorit aku ☕')],
    tx('coffee outside ☕', 'ngopi di luar ☕'),
    tx('busy. don\'t text me 🧊', 'lagi sibuk, jangan chat aku 🧊'),
  ],
  'night-market': [
    tx('everything here is so good 🏮', 'semuanya enak di sini 🏮'),
    tx('night market 🏮', 'pasar malam 🏮'),
    tx('extra spicy, like me 🌶️', 'pedes, kayak aku 🌶️'),
  ],
  'mystery-van': [
    tx('hope everyone gets a good one 🤞', 'semoga semua dapet yang bagus 🤞'),
    tx('what\'s in the box 👀', 'isinya apa ya 👀'),
    tx('mine will be better than yours', 'punya aku pasti lebih bagus'),
  ],
  rooftop: [
    tx('this view 🥹', 'pemandangannya 🥹'),
    tx('up here 🏙️', 'lagi di atas 🏙️'),
    tx('you can\'t get in here 🏙️', 'kamu nggak bisa masuk sini 🏙️'),
  ],
  'shopping-mall': [
    tx('got something for my mom 💐', 'beliin mama sesuatu 💐'),
    tx('mall day', 'ngemall dulu'),
    tx('best dressed in the mall', 'paling kece semall'),
  ],
  'convenience-store': [
    tx('snacks for everyone 🍫', 'jajan buat semuanya 🍫'),
    tx('snack run', 'beli jajan dulu'),
    tx('even here i look good', 'di sini aja tetep cakep'),
  ],
  cafe: [
    tx('happy with my coffee ☕', 'ngopi dulu biar seneng ☕'),
    tx('coffee time ☕', 'ngopi ☕'),
    tx('the barista likes me', 'baristanya naksir aku'),
  ],
  restaurant: [
    [{ text: tx('best dinner ever 🍝', 'makan malam paling enak 🍝'), when: ['Evening', 'Night'] }, tx('so full and happy 🍝', 'kenyang dan seneng 🍝')],
    [{ text: tx('dinner 🍝', 'makan malam 🍝'), when: ['Evening', 'Night'] }, tx('so good 🍝', 'enak banget 🍝')],
    tx('you can\'t get a table here', 'kamu nggak bakal dapet meja di sini'),
  ],
  library: [
    [{ text: tx('quiet afternoon with a book 📚', 'sore baca buku 📚'), when: ['Afternoon'] }, tx('love this book 📚', 'suka banget buku ini 📚')],
    tx('studying 📚', 'lagi belajar 📚'),
    tx('too cute to study', 'kecakepan buat belajar'),
  ],
  museum: [
    tx('love this place 🖼️', 'suka banget tempat ini 🖼️'),
    tx('museum day 🖼️', 'main ke museum 🖼️'),
    tx('i\'m the art 🖼️', 'karya seninya aku 🖼️'),
  ],
  gym: [
    tx('proud of myself today 💪', 'hari ini bangga sama diri sendiri 💪'),
    tx('leg day', 'hari ini leg day'),
    tx('you wish you looked like this', 'pengen kayak aku ya?'),
  ],
  office: [
    tx('love my team 💼', 'sayang banget sama tim ini 💼'),
    tx('back to work 💼', 'kerja lagi 💼'),
    tx('best looking one in the office', 'paling cakep sekantor'),
  ],
  'real-estate-office': [
    tx('one day 🏡', 'suatu hari nanti 🏡'),
    tx('looking at houses', 'liat-liat rumah'),
    tx('i\'ll take the biggest one', 'aku ambil yang paling gede'),
  ],
  'hotel-lobby': [
    tx('a little treat ✨', 'self reward dulu ✨'),
    tx('hotel lobby ✨', 'lobi hotel ✨'),
    tx('i belong here', 'emang cocok aku di sini'),
  ],
  cinema: [
    [{ text: tx('movie night 🍿', 'malam ini nonton 🍿'), when: ['Evening', 'Night'] }, tx('loved this movie 🍿', 'filmnya bagus banget 🍿')],
    tx('no spoilers pls 🍿', 'jangan spoiler ya 🍿'),
    tx('i should be in the movie 🍿', 'harusnya aku yang main filmnya 🍿'),
  ],
  'furniture-store': [
    tx('dream home soon 🛋️', 'semoga cepet punya rumah 🛋️'),
    tx('need a new couch 🛋️', 'butuh sofa baru 🛋️'),
    tx('my taste is better than yours 🛏️', 'selera aku lebih bagus dari kamu 🛏️'),
  ],
  boutique: [
    tx('love small shops 👗', 'suka banget toko kecil gini 👗'),
    tx('try-on time 👗', 'nyobain baju 👗'),
    tx('too hot for this store 🔥', 'kecakepan buat toko ini 🔥'),
  ],
  'electronics-store': [
    tx('saving up for this one 🎧', 'lagi nabung buat ini 🎧'),
    tx('what should i get', 'enaknya beli apa ya'),
    tx('i\'m getting all of it', 'aku beli semuanya'),
  ],
  bakery: [
    tx('bread for the neighbors 🥐', 'roti buat tetangga 🥐'),
    tx('it smells so good in here 🥐', 'wangi banget di sini 🥐'),
    tx('i got the last one 🥐', 'yang terakhir punya aku 🥐'),
  ],
  florist: [
    tx('flowers for grandma 💐', 'bunga buat nenek 💐'),
    tx('bought myself flowers 💐', 'beli bunga buat aku sendiri 💐'),
    tx('why has nobody sent me flowers', 'kok belum ada yang kirim aku bunga'),
  ],
  'pizza-place': [
    [{ text: tx('pizza night 🍕', 'malam ini pizza 🍕'), when: ['Evening', 'Night'] }, tx('pizza makes me happy 🍕', 'pizza bikin seneng 🍕')],
    tx('pizza 🍕', 'pizza dulu 🍕'),
    tx('not sharing 🍕', 'nggak bagi-bagi 🍕'),
  ],
};

const TONE_INDEX: Record<ToneId, number> = { wholesome: 0, neutral: 1, spicy: 2 };

/** The caption a post at this place gets in this tone, at this time of day. */
export function captionFor(location: LocationId, tone: ToneId, seed = '', slot?: LineContext['slot']): string {
  return pickLine((CAPTIONS[location] ?? CAPTIONS.home)[TONE_INDEX[tone]], seed, { at: location, slot });
}
