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
      { text: tx('slow morning. no notes ☕', 'pagi santai, nggak mau diganggu ☕'), when: ['Morning'] },
      { text: tx('made the bed AND breakfast. who am i', 'beresin kasur DAN bikin sarapan. tumben banget'), when: ['Morning'] },
      tx('did nothing today. did it well', 'hari ini nggak ngapa-ngapain. sukses besar'),
      tx('homebody and proud 🏡', 'anak rumahan garis keras 🏡'),
    ],
    [
      { text: tx('cozy day in ✨', 'rebahan produktif ✨'), when: ['Morning', 'Afternoon', 'Evening'] },
      tx('canceled plans, best plan', 'batal pergi, malah seneng'),
      tx('same room, new day', 'kamar yang sama, hari yang beda'),
    ],
    [
      tx('stayed in. you\'re welcome 😏', 'sengaja di rumah biar kalian kangen 😏'),
      tx('the best view in this house is me', 'pemandangan terbaik di rumah ini ya aku'),
      tx('too good for outside today', 'hari ini dunia luar belum pantas liat aku'),
    ],
  ],
  park: [
    tx('fresh air and my favorite people 🌿', 'udara seger bareng orang-orang kesayangan 🌿'),
    tx('touching grass as requested 🌿', 'keluar rumah sesuai permintaan netizen 🌿'),
    tx('the grass is greener where i\'m standing', 'rumput tetangga kalah ijo sama yang aku injek'),
  ],
  thrift: [
    tx('someone\'s old thing is my new favorite 💛', 'bekas orang, kesayangan baru aku 💛'),
    tx('thrifted the whole fit', 'satu badan hasil thrifting'),
    tx('$12 total and still dressed better than you', 'modal cepek, tetep lebih kece dari kamu'),
  ],
  street: [
    tx('i love this city sm 🏙️', 'sayang banget sama kota ini 🏙️'),
    tx('city mode on 🏙️', 'mode anak kota 🏙️'),
    tx('stopped traffic. literally, sorry 🚦', 'bikin macet. beneran, maaf 🚦'),
  ],
  landmark: [
    tx('can\'t believe i\'m actually here 🥹', 'nggak nyangka bisa ke sini 🥹'),
    tx('had to get the shot 📸', 'wajib foto di sini 📸'),
    tx('they built this as my backdrop tbh', 'ini dibangun khusus buat jadi background-ku sih'),
  ],
  'city-park': [
    [{ text: tx('golden hour and grateful ☀️', 'golden hour, bersyukur dulu ☀️'), when: ['Evening'] }, tx('met every cat in this park 🌳', 'udah kenalan sama semua kucing di taman ini 🌳')],
    [{ text: tx('one more lap before dark', 'satu putaran lagi sebelum gelap'), when: ['Afternoon', 'Evening'] }, tx('one more lap', 'satu putaran lagi')],
    [{ text: tx('the sun is just trying to look at me', 'mataharinya cuma mau ikut liat aku'), when: ['Morning', 'Afternoon'] }, tx('even the trees are looking at me', 'pohonnya aja ngeliatin aku')],
  ],
  'public-park': [
    [{ text: tx('picnic with the besties 🧺', 'piknik bareng bestie 🧺'), when: ['Morning', 'Afternoon', 'Evening'] }, tx('at the park with the besties 🌳', 'di taman bareng bestie 🌳')],
    [{ text: tx('park day 🌳', 'sehari di taman 🌳'), when: ['Morning', 'Afternoon'] }, tx('found the good bench 🌳', 'dapet bangku yang paling enak 🌳')],
    tx('this bench has never looked better', 'bangku ini belum pernah sekeren ini'),
  ],
  garden: [
    tx('watering the flowers and myself 🌸', 'nyiram bunga, sekalian minum 🌸'),
    tx('garden era 🌸', 'era berkebun dimulai 🌸'),
    tx('the roses asked for my skincare 🌹', 'mawarnya nanya skincare-ku apa 🌹'),
  ],
  beach: [
    tx('sandy toes, happy soul 🐚', 'kaki pasiran, hati senang 🐚'),
    tx('salt in my hair 🌊', 'rambut lepek kena air laut 🌊'),
    tx('the tide came in just to see this', 'ombaknya naik cuma mau liat aku'),
  ],
  waterfront: [
    [{ text: tx('quiet evening by the water 🌅', 'sore yang tenang di pinggir air 🌅'), when: ['Evening'] }, tx('phone on silent, water on loud 🌊', 'HP di-silent, suara airnya yang kenceng 🌊')],
    tx('could stay here for hours', 'betah di sini berjam-jam'),
    tx('move, water. you\'re in my shot', 'air, minggir. kamu masuk frame aku'),
  ],
  camping: [
    [{ text: tx('marshmallows and stars ⛺', 'marshmallow dan bintang ⛺'), when: ['Night'] }, tx('burned the marshmallow, ate it anyway ⛺', 'marshmallow-nya gosong, tetep dimakan ⛺')],
    tx('off grid (for one day) ⛺', 'ngilang dari sinyal (sehari doang) ⛺'),
    tx('no shower, no wifi, still hot', 'nggak mandi, nggak ada wifi, tetep cakep'),
  ],
  stores: [
    tx('looking for a gift for someone special 🛍️', 'nyari kado buat orang spesial 🛍️'),
    tx('just looking. i said just looking 🛍️', 'liat-liat doang. LIAT-LIAT DOANG 🛍️'),
    tx('the mannequins took notes', 'manekinnya nyatet gaya aku'),
  ],
  'cafe-terrace': [
    [{ text: tx('sun and a good book ☕', 'kopi, matahari, buku bagus ☕'), when: ['Morning', 'Afternoon'] }, tx('three pages in and i ordered cake ☕', 'baru tiga halaman udah pesen kue ☕')],
    tx('sat outside so people can see i have plans ☕', 'duduk di luar biar keliatan punya acara ☕'),
    tx('iced coffee, colder replies 🧊', 'es kopi, balesan chat lebih dingin 🧊'),
  ],
  'night-market': [
    tx('eating everything with my besties 🏮', 'jajan semuanya bareng bestie 🏮'),
    tx('came for one snack. it\'s been three hours 🏮', 'niatnya jajan satu. udah tiga jam 🏮'),
    tx('extra spicy. the food too 🌶️', 'level pedesnya sama kayak aku 🌶️'),
  ],
  'mystery-van': [
    tx('fingers crossed for everyone in line 🤞', 'semoga yang ngantri dapet bagus semua 🤞'),
    tx('what\'s in the box 👀', 'isinya apa ya 👀'),
    tx('the van chose me tbh', 'van-nya emang milih aku sih'),
  ],
  rooftop: [
    tx('grateful for this view 🏙️', 'bersyukur bisa liat ini 🏙️'),
    tx('above it all 🏙️', 'lagi di atas angin 🏙️'),
    tx('looking down on all of you, lovingly 🏙️', 'mantau kalian dari atas, penuh kasih 🏙️'),
  ],
  'shopping-mall': [
    tx('got my mom something nice 💐', 'beliin mama sesuatu 💐'),
    tx('mall rat forever', 'anak mall sejati'),
    tx('every mirror in this mall agrees', 'semua kaca di mall ini setuju'),
  ],
  'convenience-store': [
    tx('snacks for the team 🍫', 'jajan buat anak-anak 🍫'),
    tx('came for milk. there is no milk in this bag', 'niat beli susu. nggak ada susu di kantong ini'),
    tx('looking expensive next to the instant noodles', 'keliatan mahal di sebelah rak mi instan'),
  ],
  cafe: [
    tx('latte with a friend, best kind of day ☕', 'ngopi bareng temen, hari terbaik ☕'),
    tx('it took me ten minutes to drink the art ☕', 'nggak tega ngerusak latte art-nya ☕'),
    tx('the barista spelled my name right. they\'re in love', 'baristanya nulis nama aku bener. fix naksir'),
  ],
  restaurant: [
    [{ text: tx('family dinner, full hearts 🍝', 'makan malam keluarga, hati kenyang 🍝'), when: ['Evening', 'Night'] }, tx('family table, everyone talking at once 🍝', 'makan sekeluarga, semua ngomong barengan 🍝')],
    [{ text: tx('dinner is served 🍝', 'makan malam dulu 🍝'), when: ['Evening', 'Night'] }, tx('got the picture, now nobody talk to me 🍝', 'udah difoto, sekarang jangan ajak ngomong 🍝')],
    tx('dressed better than the menu', 'lebih rapi dari buku menunya'),
  ],
  library: [
    [{ text: tx('quiet afternoon, new favorite book 📚', 'siang yang tenang, nemu buku favorit baru 📚'), when: ['Afternoon'] }, tx('found a book older than me and i like it 📚', 'nemu buku yang umurnya lebih tua dari aku, dan seru 📚')],
    tx('shh, studying 📚', 'ssst, lagi belajar 📚'),
    tx('got shushed for my outfit. i wasn\'t even talking', 'padahal diem aja, ditegur saking hebohnya outfit-ku'),
  ],
  museum: [
    tx('art makes me so happy 🖼️', 'liat karya seni tuh bikin seneng 🖼️'),
    tx('museum fit 🖼️', 'ootd museum 🖼️'),
    tx('please don\'t touch the art (me) 🖼️', 'karya seni dilarang disentuh (aku) 🖼️'),
  ],
  gym: [
    tx('proud of today ngl 💪', 'hari ini bangga sama diri sendiri 💪'),
    tx('leg day. the stairs home are my enemy', 'leg day. tangga rumah jadi musuh'),
    tx('one set, nine mirror selfies', 'satu set latihan, sembilan mirror selfie'),
  ],
  office: [
    tx('i really do love my team 💼', 'sayang banget sama tim ini 💼'),
    tx('this could\'ve been an email 💼', 'padahal bisa lewat email 💼'),
    tx('nobody knows what i do here and i look great', 'nggak ada yang tau kerjaan aku apa, yang penting kece'),
  ],
  'real-estate-office': [
    tx('one day, a home for my whole family 🏡', 'suatu hari, rumah buat sekeluarga 🏡'),
    tx('manifesting the penthouse', 'manifesting penthouse'),
    tx('tell the penthouse i\'m coming', 'bilangin penthouse-nya, aku otw'),
  ],
  'hotel-lobby': [
    tx('a little treat for working hard ✨', 'self reward abis kerja keras ✨'),
    tx('sitting in the lobby like i have a meeting ✨', 'duduk di lobi kayak lagi nunggu klien ✨'),
    tx('not a guest here but nobody asked', 'bukan tamu sini, tapi nggak ada yang nanya'),
  ],
  cinema: [
    [{ text: tx('movie night with the crew 🍿', 'malam ini nobar sama anak-anak 🍿'), when: ['Evening', 'Night'] }, tx('movie with the crew 🍿', 'nobar sama anak-anak 🍿')],
    tx('no spoilers pls 🍿', 'jangan spoiler ya 🍿'),
    tx('the real show was in row F 🍿', 'tontonan aslinya di baris F 🍿'),
  ],
  'furniture-store': [
    tx('dreaming up a cozy home 🛋️', 'ngayal punya rumah nyaman 🛋️'),
    tx('sat on every couch. for research 🛋️', 'nyobain semua sofa. demi riset 🛋️'),
    tx('moved in. they haven\'t noticed yet 🛏️', 'udah pindah ke sini. mereka belum sadar 🛏️'),
  ],
  boutique: [
    tx('supporting small shops today 👗', 'dukung toko kecil hari ini 👗'),
    tx('try-on time 👗', 'sesi nyobain baju 👗'),
    tx('the fitting room needs a minute after me 🔥', 'kamar pasnya butuh istirahat abis aku pake 🔥'),
  ],
  'electronics-store': [
    tx('saving up for this one 🎧', 'lagi nabung buat yang ini 🎧'),
    tx('read every spec sheet. understood two words', 'udah baca semua spek. yang ngerti dua kata'),
    tx('i pressed every button in here', 'semua tombol di sini udah aku pencet'),
  ],
  bakery: [
    tx('fresh bread for the neighbors 🥐', 'roti anget buat tetangga 🥐'),
    tx('i only came in for the smell 🥐', 'mampir cuma gara-gara wanginya 🥐'),
    tx('fresh out the oven. the bread too 🥐', 'baru keluar oven. rotinya juga 🥐'),
  ],
  florist: [
    tx('flowers for my grandma 💐', 'bunga buat nenek 💐'),
    tx('bought myself flowers 💐', 'beli bunga buat diri sendiri 💐'),
    tx('nobody sends me flowers so i cut out the middleman', 'nggak ada yang ngirimin bunga, ya udah beli sendiri'),
  ],
  'pizza-place': [
    [{ text: tx('pizza night with the fam 🍕', 'malam pizza sekeluarga 🍕'), when: ['Evening', 'Night'] }, tx('pizza with the fam 🍕', 'pizza sekeluarga 🍕')],
    tx('one slice, two slice, hello 🍕', 'satu slice, dua slice, eh abis 🍕'),
    tx('not sharing and not sorry 🍕', 'nggak bagi-bagi dan nggak nyesel 🍕'),
  ],
};

const TONE_INDEX: Record<ToneId, number> = { wholesome: 0, neutral: 1, spicy: 2 };

/** The caption a post at this place gets in this tone, at this time of day. */
export function captionFor(location: LocationId, tone: ToneId, seed = '', slot?: LineContext['slot']): string {
  return pickLine((CAPTIONS[location] ?? CAPTIONS.home)[TONE_INDEX[tone]], seed, { at: location, slot });
}
