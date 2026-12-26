// ─────────────────────────────────────────────────────────────
// TERMS: words the code uses as ids and the screen shows as labels
// ('Morning', 'Rising', 'Outrage'…). Never translate the id itself:
// saves and rules compare it. Show it with term('Morning').
//
// SAFE TO EDIT: the Indonesian side. A word that isn't listed is shown
// as it is, which is right for words Indonesians use in English too.
// ─────────────────────────────────────────────────────────────

import { LANGUAGE } from './language';

const ID: Record<string, string> = {
  // Slots and seasons
  Morning: 'Pagi', Afternoon: 'Siang', Evening: 'Sore', Night: 'Malam',
  Spring: 'Musim Semi', Summer: 'Musim Panas', Autumn: 'Musim Gugur', Winter: 'Musim Dingin',
  // Heat bands and trouble types
  Calm: 'Adem', Buzzing: 'Ramai', Hot: 'Panas', Danger: 'Bahaya',
  Outrage: 'Hujatan', Legal: 'Hukum', Obsession: 'Obsesi', Burnout: 'Burnout',
  // Reputation
  Beloved: 'Disayang', Relatable: 'Relate', Controversial: 'Kontroversial', Infamous: 'Tercela', Notorious: 'Dibenci',
  // Follower tiers
  Nobody: 'Bukan Siapa-siapa', Micro: 'Mikro', Rising: 'Naik Daun', Influencer: 'Influencer', Celebrity: 'Selebriti', Icon: 'Ikon',
  // Bonds
  Enemy: 'Musuh', Disliked: 'Nggak Suka', Stranger: 'Orang Asing', Acquainted: 'Kenal', Friend: 'Teman', 'Close friend': 'Teman Dekat',
  // Grades and rarities
  Basic: 'Basic', Trendy: 'Trendy', Designer: 'Desainer',
  Common: 'Umum', Uncommon: 'Lumayan', Rare: 'Langka', Epic: 'Epik', Legendary: 'Legendaris',
  // Shops and wardrobe
  Tops: 'Atasan',
  Bottoms: 'Bawahan',
  Dresses: 'Dress',
  Outerwear: 'Outer',
  Legwear: 'Kaus kaki',
  Shoes: 'Sepatu',
  Headwear: 'Topi',
  Accessories: 'Aksesori',
  All: 'Semua',
  'New in': 'Baru',
  Owned: 'Dimiliki',
  Beds: 'Kasur',
  Seating: 'Kursi & sofa',
  Desks: 'Meja kerja',
  Tables: 'Meja',
  Statement: 'Pajangan',
  Decor: 'Dekorasi',
  Tech: 'Elektronik',
  'Niche items': 'Barang niche',
  'Signature pieces': 'Barang andalan',
  Signature: 'Andalan',
  'Van finds': 'Temuan Van',
  minimalist: 'minimalis',
  casual: 'kasual',
  sporty: 'sporty',
  Comedy: 'Komedi',
  Sport: 'Olahraga',
  artsy: 'nyeni',
  // The player's expression on event cards
  Delighted: 'Gembira', Happy: 'Senang', Shocked: 'Kaget', Smug: 'Jumawa', Upset: 'Kesal',
  // Niches, topics and roles
  'Fake-out': 'Jebakan', Food: 'Makanan', Scare: 'Kagetin', Harsh: 'Kejam', Horror: 'Horor', Cozy: 'Santai', 'Rage game': 'Game bikin emosi',
  'Street food': 'Jajanan', 'Hidden gem': 'Tempat tersembunyi', 'Spicy challenge': 'Tantangan pedas', 'Night market': 'Pasar malam',
  'Landmark tour': 'Tur landmark', 'Home cooking': 'Masakan rumah', Running: 'Lari', Lifting: 'Angkat beban', 'Dance cardio': 'Kardio dansa',
  Manager: 'Manajer',
  // Slots of a home
  Armchair: 'Kursi santai', Bed: 'Kasur', 'Beside the door': 'Sebelah pintu', Centrepiece: 'Tengah ruangan', 'Coffee table': 'Meja kopi',
  'Corner piece': 'Pojok', Desk: 'Meja kerja', 'Desk chair': 'Kursi kerja', 'Extra seat': 'Kursi tambahan', 'Long table': 'Meja panjang',
  'Lounge seat': 'Kursi lounge', 'Niche, arch': 'Niche, lengkung', 'Niche, corner': 'Niche, pojok', 'Niche, left': 'Niche, kiri',
  'Niche, middle': 'Niche, tengah', 'Niche, right': 'Niche, kanan', Pet: 'Peliharaan', 'Pet, left': 'Peliharaan, kiri',
  'Pet, right': 'Peliharaan, kanan', 'Signature 1': 'Andalan 1', 'Signature 2': 'Andalan 2', 'Sofa or bed': 'Sofa atau kasur', Camera: 'Kamera',
  Lighting: 'Lampu',
  // Home colors, floors, finishes and views
  Wine: 'Merah anggur', 'Leaf green': 'Hijau daun', 'Deep green': 'Hijau tua', Blue: 'Biru', Purple: 'Ungu', Cream: 'Krem', Stone: 'Batu',
  Concrete: 'Beton', Ink: 'Hitam tinta', Leather: 'Kulit', Walnut: 'Kayu kenari', 'Light oak': 'Kayu ek muda', Brass: 'Kuningan', Carpet: 'Karpet',
  Checker: 'Kotak-kotak', Tiles: 'Ubin', Plain: 'Polos', Stripes: 'Garis-garis', Panels: 'Panel', Brick: 'Bata', Dots: 'Titik-titik',
  Avenue: 'Jalan raya', Garden: 'Taman', River: 'Sungai', Skyline: 'Pemandangan kota',
  // The character: body, face and hair
  Neutral: 'Netral', Feminine: 'Feminin', Masculine: 'Maskulin', Slim: 'Ramping', Curvy: 'Berisi', Broad: 'Tegap', Buzz: 'Cepak', Curls: 'Ikal',
  Long: 'Panjang', Wavy: 'Bergelombang', Ponytail: 'Kuncir kuda', Buns: 'Cepol dua', Braids: 'Kepang', 'Big curls': 'Ikal besar',
  'Side part': 'Belah samping', 'Slicked back': 'Klimis', 'Twin tails': 'Kuncir dua', Bald: 'Botak', 'Hime cut': 'Hime cut', Cornrows: 'Kepang cornrow',
  Chignon: 'Sanggul', Twists: 'Pilin', Black: 'Hitam', 'Dark brown': 'Cokelat tua', Chestnut: 'Cokelat kemerahan', Copper: 'Tembaga',
  'Strawberry blonde': 'Pirang stroberi', Honey: 'Madu', 'Golden blonde': 'Pirang emas', 'Ash brown': 'Cokelat abu', Silver: 'Perak',
  Cherry: 'Merah ceri', Cobalt: 'Biru kobalt', 'One color': 'Satu warna', Split: 'Belah dua', 'Dyed tips': 'Ujung diwarnai', Streaks: 'Highlight',
  Round: 'Bulat', Square: 'Kotak', Heart: 'Hati', Almond: 'Almond', Upturned: 'Naik', Sleepy: 'Sayu', Downturned: 'Turun', Doe: 'Besar',
  Brown: 'Cokelat', Dark: 'Gelap', Green: 'Hijau', Gray: 'Abu-abu', Soft: 'Lembut', Arched: 'Melengkung', Thick: 'Tebal', Straight: 'Lurus',
  Bold: 'Tegas', Thin: 'Tipis', Sharp: 'Tajam', Button: 'Mungil', Wide: 'Lebar', Snub: 'Pesek', Full: 'Tebal', Natural: 'Alami', Red: 'Merah',
  None: 'Tanpa', Winged: 'Wing', Smoke: 'Smokey', Rose: 'Mawar', Freckles: 'Bintik', Mole: 'Tahi lalat', Bandage: 'Plester', Stars: 'Bintang',
  Stubble: 'Brewok tipis', Mustache: 'Kumis', Goatee: 'Janggut kambing', Beard: 'Janggut',
  // Poses
  Standing: 'Berdiri', Confident: 'Percaya diri', Celebrating: 'Merayakan', Playful: 'Iseng', Sitting: 'Duduk', Everyday: 'Sehari-hari',
  Active: 'Aktif', Stand: 'Berdiri', 'Weight shift': 'Santai', 'Hands in pockets': 'Tangan di saku', Lean: 'Bersandar',
  'Hand on neck': 'Tangan di leher', Shrug: 'Angkat bahu', Stretch: 'Peregangan', 'Arms crossed': 'Tangan bersedekap', Think: 'Mikir',
  Hips: 'Berkacak pinggang', 'Power stance': 'Pose berkuasa', 'Chin up': 'Angkat dagu', 'Jacket flip': 'Kibas jaket', 'Finger guns': 'Tembak jari',
  'Hair flip': 'Kibas rambut', Flex: 'Pamer otot', Sass: 'Centil', 'Over shoulder': 'Menoleh ke belakang', Collar: 'Pegang kerah',
  'Shades down': 'Turunkan kacamata', 'Hat tip': 'Angkat topi', 'Model stand': 'Berdiri ala model', 'Selfie left': 'Selfie kiri',
  'Mirror selfie': 'Selfie cermin', Phone: 'Main HP', 'Show product': 'Pamer produk', Wave: 'Melambai', 'Fist pump': 'Kepal tangan',
  'Arms up': 'Angkat tangan', Jump: 'Lompat', Clap: 'Tepuk tangan', 'Blow kiss': 'Kiss bye', 'Heart hands': 'Tangan hati', Point: 'Menunjuk',
  Peace: 'Peace', 'Double peace': 'Peace dua tangan', Salute: 'Hormat', Sit: 'Duduk', 'Sit relaxed': 'Duduk santai',
  'Sit legs crossed': 'Duduk silang kaki', 'Sit wave': 'Duduk melambai', 'Sit phone': 'Duduk main HP', 'Sit with coffee': 'Duduk dengan kopi',
  'Sit and read': 'Duduk membaca', Coffee: 'Kopi', Reading: 'Membaca', Clipboard: 'Papan klip', Tray: 'Nampan', 'Hands behind': 'Tangan di belakang',
  Wiping: 'Mengelap', Dancing: 'Menari', 'Dumbbell curl': 'Angkat dumbel',
  // Mini-game mastery
  Bronze: 'Perunggu', Gold: 'Emas',
  // Personalities
  Hype: 'Heboh', Proud: 'Gengsian', Chaotic: 'Kacau', Gentle: 'Lembut', Blunt: 'Blak-blakan', Cocky: 'Pede', Shy: 'Pemalu', Steady: 'Kalem',
};

/** What to show for a word the code uses as an id. */
export function term(word: string): string {
  return LANGUAGE === 'id' ? ID[word] ?? word : word;
}
