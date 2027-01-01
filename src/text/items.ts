// ─────────────────────────────────────────────────────────────
// ITEM NAMES: what the shops, the wardrobe and the Van call things.
//
// The item lists (data/clothing.ts, kitCatalog.ts, vanPool.js…) stay in
// their own English: some are generated, and Van ids are made from the
// names. itemName('White tee') gives the name to show. A name that
// isn't listed is shown as it is (brands, words Indonesians use too).
//
// SAFE TO EDIT: the Indonesian side of every table. Keep the key.
// No imports besides the language, so any list may use this.
// ─────────────────────────────────────────────────────────────

import { LANGUAGE } from './language';
import { term } from './terms';

/** American spelling and words, for names written in British English. */
const AMERICAN: [RegExp, string][] = [
  [/\bgrey\b/g, 'gray'], [/\bGrey\b/g, 'Gray'], [/\bColour/g, 'Color'], [/\bcolour/g, 'color'], [/\btrousers\b/g, 'pants'],
  [/\bjumper\b/g, 'sweater'], [/\btrainers\b/g, 'sneakers'], [/tyre\b/g, 'tire'], [/fertiliser/g, 'fertilizer'], [/^Punch bag$/, 'Punching bag'],
  [/^Technical (?=backpack|shell|sneakers)/, 'Tech '], [/^Candy floss$/, 'Cotton candy'],
];

/** Clothes. */
const CLOTHES: Record<string, string> = {
  'White tee': 'Kaus putih', 'Striped tee': 'Kaus garis', 'Straight jeans': 'Jeans lurus', Joggers: 'Celana jogger', Sundress: 'Dress musim panas', Hoodie: 'Hoodie',
  'Canvas shoes': 'Sepatu kanvas', 'Tote bag': 'Tote bag', 'Hoop earrings': 'Anting hoop', 'Round glasses': 'Kacamata bulat', Beanie: 'Kupluk', 'Y2K baby tee': 'Baby tee Y2K',
  'Denim mini skirt': 'Rok mini denim', 'Platform sneakers': 'Sneakers platform', 'Butterfly clips': 'Jepit kupu-kupu', 'Prairie dress': 'Dress prairie', 'Plaid flannel': 'Kemeja flanel kotak',
  'Combat boots': 'Boots kombat', 'Tinted shades': 'Kacamata lensa warna', 'Baguette bag': 'Tas baguette', 'Tennis skirt': 'Rok tenis', 'Chain necklace': 'Kalung rantai',
  'Knit cardigan': 'Kardigan rajut', 'Granny cardigan vest': 'Rompi rajut nenek', 'Cargo pants': 'Celana kargo', 'Polo shirt': 'Kaus polo', 'Studded belt bag': 'Tas pinggang bertabur stud',
  'Floral tea dress': 'Dress bunga-bunga', 'Oversized logo hoodie': 'Hoodie logo oversized', 'Pleated plaid skirt': 'Rok lipit kotak', 'Cropped leather jacket': 'Jaket kulit crop',
  'Designer blazer': 'Blazer desainer', 'Designer heels': 'Heels desainer', 'Couture gown': 'Gaun couture', 'ThreadBare butterfly top': 'Atasan kupu-kupu ThreadBare',
  'Basic shirt': 'Kaus basic', 'Glitter sneakers': 'Sneakers glitter', 'Patterned socks': 'Kaus kaki motif', 'Bucket hat': 'Bucket hat', 'Holographic jacket': 'Jaket hologram',
  'Statement sunglasses': 'Kacamata hitam heboh', 'Silk scarf': 'Syal sutra', 'Velvet blazer': 'Blazer beludru', 'Angel wings': 'Sayap malaikat', 'Gold chain': 'Rantai emas',
  'Sunny Soda cap': 'Topi Sunny Soda', 'Edgewave shades': 'Kacamata Edgewave', 'ThreadBare tote': 'Tote ThreadBare', 'LuxeLane clutch': 'Clutch LuxeLane', 'Pocket Pixel pin': 'Pin Pocket Pixel',
  'Slightly used crown': 'Mahkota agak bekas', 'Suspiciously cheap designer bag': 'Tas desainer murah mencurigakan',
  'Ribbed white tank': 'Tank top rib putih', 'Teal racer tank': 'Tank top racer teal', 'Daisy graphic tee': 'Kaus gambar daisy', 'Washed star graphic tee': 'Kaus bintang pudar',
  'Retro sunset graphic tee': 'Kaus senja retro', 'Sage hoodie': 'Hoodie hijau sage', 'Chambray shirt': 'Kemeja chambray', 'Oxford shirt': 'Kemeja oxford', 'Bike shorts': 'Celana sepeda',
  'Cut-off denim shorts': 'Celana pendek denim rumbai', 'Chino shorts': 'Celana pendek chino', 'Dark skinny jeans': 'Skinny jeans gelap', 'Black straight jeans': 'Jeans lurus hitam',
  'Striped T-shirt dress': 'Dress kaus garis', 'Classic denim jacket': 'Jaket denim klasik', 'Puffy slides': 'Sandal slide empuk', 'Strappy tan sandals': 'Sandal tali cokelat', 'Black ballet flats': 'Flat balet hitam',
  'White sneakers': 'Sneakers putih', 'Canvas backpack': 'Ransel kanvas', 'Tan crossbody bag': 'Tas selempang cokelat', 'Square glasses': 'Kacamata kotak', 'Gold bar clip': 'Jepit rambut emas',
  'Satin ribbon bow': 'Pita satin', 'Brown leather belt': 'Ikat pinggang kulit cokelat', 'Chunky knit scarf': 'Syal rajut tebal',
  'Ribbed halter crop': 'Crop halter rib', 'Black zip hoodie': 'Hoodie ritsleting hitam', 'Gingham puff-sleeve crop': 'Crop gingham lengan balon', 'Satin lace cami': 'Camisole satin renda',
  'Floral peasant blouse': 'Blus peasant bunga', 'Peter Pan collar blouse': 'Blus kerah Peter Pan', 'Ribbed turtleneck': 'Turtleneck rib', 'Cropped baby-blue cardigan': 'Kardigan crop biru muda',
  'Cropped linen shirt': 'Kemeja linen crop', 'Cable-knit sweater': 'Sweater rajut kepang', 'Mohair V-neck': 'V-neck mohair', 'Black denim shorts': 'Celana pendek denim hitam',
  'Sage linen skirt': 'Rok linen sage', 'Ripped skinny jeans': 'Skinny jeans sobek', 'Polka-dot A-line skirt': 'Rok A-line polkadot', 'Lilac tennis skirt': 'Rok tenis lilac', '90s light jeans': 'Jeans terang 90-an',
  'Corduroy A-line skirt': 'Rok A-line korduroi', 'Faux-leather mini skirt': 'Rok mini kulit sintetis', 'Pleated midi skirt': 'Rok midi lipit', 'Tiered boho maxi skirt': 'Rok maxi boho susun',
  'Floral wrap midi skirt': 'Rok midi lilit bunga', 'Cream wide trousers': 'Celana lebar krem', 'Rust wide trousers': 'Celana lebar bata', 'Denim overalls': 'Overall denim', 'Gingham sundress': 'Dress gingham',
  'Corduroy pinafore': 'Pinafore korduroi', 'Pink babydoll dress': 'Dress babydoll pink', 'Utility jumpsuit': 'Jumpsuit utility', 'Wrap midi dress': 'Dress midi lilit', 'Light-wash denim jacket': 'Jaket denim terang',
  'Sage corduroy overshirt': 'Overshirt korduroi sage', 'Retro track jacket': 'Jaket track retro', 'Long grey cardigan': 'Kardigan panjang abu-abu', 'Check shacket': 'Shacket kotak-kotak',
  'Cropped black denim jacket': 'Jaket denim crop hitam', 'Colour-block windbreaker': 'Windbreaker color-block', 'Grey check blazer': 'Blazer kotak abu-abu', 'Cropped cream puffer': 'Puffer crop krem',
  'Red Mary Janes': 'Mary Jane merah', 'Penny loafers': 'Penny loafer', 'Black dad sneakers': 'Dad sneakers hitam', 'Red canvas high-tops': 'Sepatu kanvas tinggi merah', 'Chelsea boots': 'Boots Chelsea',
  'Lilac mini backpack': 'Ransel mini lilac', 'Star dangle earrings': 'Anting bintang gantung', 'Velvet choker': 'Choker beludru', 'Sport watch': 'Jam tangan sport', 'Wool beret': 'Baret wol', 'Straw sun hat': 'Topi jerami',
  'White over-ear headphones': 'Headphone putih', 'Cat-ear headphones': 'Headphone telinga kucing', 'Velvet headband': 'Bando beludru', 'Pearl hair clips': 'Jepit mutiara', 'Chain belt': 'Ikat pinggang rantai',
  'Corset belt': 'Ikat pinggang korset', 'Pinstripe shirt and tie': 'Kemeja garis dan dasi', 'Satin wrap blouse': 'Blus satin lilit', 'Black satin shirt': 'Kemeja satin hitam', 'Satin slip midi skirt': 'Rok midi satin',
  'Black slit maxi skirt': 'Rok maxi belahan hitam', 'Pinstripe wide trousers': 'Celana lebar garis', 'Tweed mini skirt': 'Rok mini tweed', 'Ribbed knit midi dress': 'Dress midi rajut rib', 'Satin slip mini dress': 'Slip dress satin mini',
  'Sequin party mini': 'Dress pesta payet', 'Navy peacoat': 'Peacoat navy', 'Leather bomber': 'Bomber kulit', 'Oversized camel blazer': 'Blazer oversized camel', 'Long camel wool coat': 'Mantel wol panjang camel',
  'Derby shoes': 'Sepatu derby', 'Burgundy pumps': 'Pumps burgundy', 'Knee-high cognac boots': 'Boots selutut cognac', 'Black leather shoulder bag': 'Tas bahu kulit hitam', 'Pearl drop earrings': 'Anting mutiara',
  'Pearl strand': 'Kalung mutiara', 'Evening wide-leg jumpsuit': 'Jumpsuit malam kaki lebar', 'Satin halter maxi': 'Maxi halter satin', 'Off-shoulder cocktail dress': 'Dress koktail sabrina', 'Gold bracelet watch': 'Jam gelang emas',
  'Cuffed joggers': 'Jogger karet', Leggings: 'Legging', 'Running shorts': 'Celana lari', 'Basketball shorts': 'Celana basket', 'Cargo shorts': 'Celana kargo pendek', 'Striped polo dress': 'Dress polo garis',
  'Oversized T-shirt dress': 'Dress kaus oversized', 'Thick round glasses': 'Kacamata bulat tebal', 'Black wayfarer sunglasses': 'Kacamata hitam wayfarer', 'Paisley bandana': 'Bandana paisley',
  'Slouchy black beanie': 'Kupluk longgar hitam', 'Bead bracelets': 'Gelang manik', 'Dog tags': 'Kalung dog tag', 'Nose stud': 'Tindik hidung', 'Knee socks with stripes': 'Kaus kaki selutut garis',
  'Striped thigh-high socks': 'Kaus kaki paha garis', 'Black tights': 'Stoking hitam', 'Fishnet tights': 'Stoking jala', 'Rain boots': 'Sepatu bot hujan', 'Checkerboard slip-ons': 'Slip-on papan catur',
  'Black canvas high-tops': 'Sepatu kanvas tinggi hitam', 'Cropped zip hoodie': 'Hoodie crop ritsleting', 'Oversized striped shirt': 'Kemeja garis oversized', 'Basketball jersey': 'Jersey basket', 'Muscle tank': 'Tank top muscle',
  'Tee over a long-sleeve': 'Kaus tumpuk lengan panjang', 'Ringer tee': 'Kaus ringer', 'Tie-dye tee': 'Kaus tie-dye', 'Compression long-sleeve': 'Baju kompresi lengan panjang', 'Sports bra': 'Bra olahraga',
  'Technical backpack (straps)': 'Ransel teknis bertali', 'Heart crossbody bag': 'Tas selempang hati', 'Baggy low-rise jeans': 'Jeans baggy low-rise', 'High-waist flares': 'Cutbray pinggang tinggi',
  'Black skinny jeans': 'Skinny jeans hitam', 'Baggy denim shorts': 'Celana pendek denim baggy', 'Tartan bondage trousers': 'Celana punk tartan', 'Black cargo trousers with straps': 'Celana kargo hitam bertali',
  'Parachute trousers': 'Celana parasut', 'Plaid trousers': 'Celana kotak-kotak', 'Pleated wide trousers': 'Celana lebar lipit', 'Plaid Bermuda shorts': 'Bermuda kotak-kotak', 'Cargo mini skirt': 'Rok mini kargo',
  'Red tartan kilt with a chain': 'Kilt tartan merah berantai', 'Long denim skirt': 'Rok denim panjang', 'Pleated micro skirt': 'Rok mikro lipit', 'Layered tulle skirt': 'Rok tulle susun', 'Tailored grey slacks': 'Celana bahan abu-abu',
  'Black dress with a white collar': 'Dress hitam kerah putih', 'Tie-dye maxi dress': 'Dress maxi tie-dye', 'Milkmaid dress': 'Dress milkmaid', 'Plaid pinafore dress': 'Dress pinafore kotak', 'Shirt dress': 'Dress kemeja',
  'Oversized sweater dress': 'Dress sweater oversized', 'Tartan mini dress with a belt': 'Dress mini tartan berikat', 'Tennis dress': 'Dress tenis', 'Boiler suit': 'Boiler suit', 'Tiny oval sunglasses': 'Kacamata hitam oval mini',
  'Big hair bow': 'Pita rambut besar', 'Cat-ear headband': 'Bando telinga kucing', 'Flower crown': 'Mahkota bunga', 'Cowboy hat': 'Topi koboi', 'Pyramid stud belt': 'Ikat pinggang stud', 'Studded wristbands': 'Gelang stud',
  'Wallet chain': 'Rantai dompet', 'Spiked choker': 'Choker berduri', 'Cross earrings': 'Anting salib', 'Silver cross necklace': 'Kalung salib perak', 'Septum ring': 'Cincin septum', 'Skinny black tie': 'Dasi tipis hitam',
  'Slouchy leg warmers': 'Leg warmer longgar', 'School blazer with a crest': 'Blazer sekolah berlambang', 'Cropped cardigan with bows': 'Kardigan crop berpita', 'Grandpa cardigan': 'Kardigan kakek', 'Bomber jacket': 'Jaket bomber',
  'Sherpa-collar denim jacket': 'Jaket denim kerah sherpa', 'Technical shell jacket': 'Jaket shell teknis', 'Varsity jacket': 'Jaket varsity', 'Floral kimono cardigan': 'Outer kimono bunga', 'Parka with a fur hood': 'Parka tudung bulu',
  'Cropped bolero shrug': 'Bolero crop', 'Studded denim battle vest': 'Rompi denim punk', 'Puffer vest': 'Rompi puffer', Waistcoat: 'Rompi jas', 'Cowboy boots': 'Boots koboi', 'Shearling boots': 'Boots bulu domba',
  'Work boots': 'Boots kerja', Creepers: 'Creepers', 'Ballet flats with bows': 'Flat balet berpita', 'Kitten heels': 'Kitten heels', 'Platform Mary Janes': 'Mary Jane platform', 'Platform sandals': 'Sandal platform',
  'Retro trainers': 'Sneakers retro', 'Running shoes': 'Sepatu lari', 'Skate shoes': 'Sepatu skate', 'Technical trainers': 'Sneakers teknis', 'Puff-sleeve blouse with a neck bow': 'Blus lengan balon berpita',
  'Lace-trim cami': 'Camisole renda', 'Rugby shirt': 'Kaus rugby', 'Retro bowling shirt': 'Kemeja bowling retro', 'Camp-collar printed shirt': 'Kemeja pantai motif', 'Mandarin-collar shirt': 'Kemeja kerah shanghai',
  'Western denim shirt': 'Kemeja denim koboi', 'White shirt and school tie': 'Kemeja putih dasi sekolah', 'Cricket jumper': 'Sweater kriket', 'Fair Isle jumper': 'Sweater Fair Isle', 'Oversized knit jumper': 'Sweater rajut oversized',
  'Baby tee with cherries': 'Baby tee ceri', 'Oversized band tee, skull print': 'Kaus band tengkorak oversized', 'Football jersey, number 7': 'Jersey bola nomor 7', 'Striped long-sleeve tee, black and red': 'Kaus panjang garis hitam-merah',
  'Babydoll top': 'Atasan babydoll', 'Crochet crop top': 'Crop top rajut', 'Sheer mesh long-sleeve': 'Atasan mesh lengan panjang', 'Off-shoulder knit top': 'Atasan rajut sabrina', 'Sleeveless tartan top with zips': 'Atasan tartan ritsleting',
  'Metallic tube top': 'Kemben metalik', 'Fitted black turtleneck': 'Turtleneck hitam ketat', 'Argyle sweater vest': 'Rompi rajut argyle', 'Utility vest': 'Rompi utility', 'Leather trousers': 'Celana kulit', 'Suit trousers': 'Celana jas',
  'Bodycon mini dress': 'Dress mini bodycon', 'Strapless tulle party dress': 'Dress pesta tulle kemben', 'Satin slip dress with lace': 'Slip dress satin renda', 'Teddy coat': 'Mantel teddy', 'Long black coat': 'Mantel panjang hitam',
  'Cropped faux-fur jacket': 'Jaket bulu sintetis crop', 'Racing leather jacket': 'Jaket kulit racing', 'Suit jacket': 'Jas', 'Black Chelsea boots': 'Boots Chelsea hitam', 'Platform buckle boots': 'Boots platform gesper', 'Thigh-high boots': 'Boots setinggi paha',
  'Platform heels': 'Heels platform', 'Chunky loafers': 'Loafer chunky', Brogues: 'Sepatu brogue', 'High-neck lace blouse': 'Blus renda kerah tinggi', 'Lace-up corset top': 'Atasan korset bertali', 'Long black lace dress': 'Gaun renda hitam panjang',
  // Menswear (data/menswear.ts)
  'Heavy cotton tee, black': 'Kaus katun tebal hitam',
  'Boxy pocket tee': 'Kaus boxy bersaku',
  'Henley shirt': 'Kaus henley',
  'Gym tank': 'Tank top gym',
  'Skater long sleeve': 'Kaus tumpuk skater',
  'Lumberjack shirt': 'Kemeja kotak merah',
  'Linen camp shirt': 'Kemeja linen santai',
  'Garden check shirt': 'Kemeja kotak kebun',
  'Office shirt': 'Kemeja kantor',
  'Mechanic shirt': 'Kemeja montir',
  'Painter\'s work shirt': 'Kemeja kerja pelukis',
  'Football jersey': 'Jersey bola garis',
  'Club rugby shirt': 'Kaus rugby klub',
  'Frosted-tips mesh jersey': 'Jersey mesh biru muda',
  'Bowling shirt': 'Kemeja bowling',
  'Hawaiian shirt': 'Kemeja Hawaii',
  'Ranch shirt': 'Kemeja koboi kotak',
  'Charcoal waistcoat': 'Rompi jas abu tua',
  'Golf sweater vest': 'Rompi rajut golf',
  'Merino turtleneck': 'Turtleneck merino',
  'Relaxed work pants': 'Celana kerja longgar',
  'Carpenter jeans': 'Jeans tukang',
  'Boxing shorts': 'Celana tinju',
  'Pressed dress pants': 'Celana bahan navy',
  'Cargo shorts, khaki': 'Celana kargo pendek khaki',
  'Corduroy pants': 'Celana korduroi',
  'Baggy skate jeans': 'Jeans skate baggy',
  'Denim work overalls': 'Overall denim kerja',
  'Garage coveralls': 'Baju montir hijau',
  'Race-team coveralls': 'Baju tim balap',
  'Waxed field jacket': 'Jaket lapangan',
  'Coach jacket': 'Jaket coach',
  'Football-club track jacket': 'Jaket klub bola',
  'Letterman jacket': 'Jaket letterman',
  'Black moto jacket': 'Jaket motor hitam',
  'Double-breasted overcoat': 'Mantel dua baris kancing',
  'Suede desert boots': 'Boots suede',
  'Leather dress shoes': 'Sepatu pantofel kulit',
  'Basketball high-tops': 'Sepatu basket',
  'Hiking boots': 'Sepatu gunung',
  'Sport crew socks': 'Kaus kaki olahraga',
  'Striped tube socks': 'Kaus kaki garis',
  'Black snapback cap': 'Topi snapback hitam',
  'Fisherman beanie': 'Kupluk nelayan',
  'Driver cap': 'Topi supir',
  'Navy silk tie': 'Dasi sutra navy',
  'Diver watch': 'Jam tangan selam',
  'Leather messenger bag': 'Tas selempang kulit',
  'Steel aviators': 'Kacamata aviator baja',
};

/** Pieces sold in two colors ("Waistcoat, gray"): the piece, and the color. */
const PIECES: Record<string, string> = {
  Bikini: 'Bikini', 'Rash guard': 'Baju selancar', Plunge: 'Atasan V dalam', 'Tie crop': 'Crop ikat', 'Mesh crop': 'Crop mesh', Stringer: 'Tank stringer', 'Open shirt': 'Kemeja terbuka', Vest: 'Rompi', Shrug: 'Bolero', Maxi: 'Rok maxi', Pencil: 'Rok pensil',
  'Bikini bottom': 'Bawahan bikini', 'Swim briefs': 'Celana renang', Trunks: 'Celana pantai', 'Hot pants': 'Hot pants', 'Micro skirt': 'Rok mikro', Swimsuit: 'Baju renang', 'Cutout suit': 'Baju renang cutout', 'Spring suit': 'Baju renang selancar',
  'Cutout dress': 'Dress cutout', 'Plunge gown': 'Gaun V dalam', Skater: 'Dress skater', Ankle: 'Kaus kaki pendek', Crew: 'Kaus kaki crew', Barefoot: 'Sandal barefoot', Peaked: 'Topi pet', Pillbox: 'Topi pillbox', Chef: 'Topi koki',
  Pendant: 'Kalung liontin', Studs: 'Anting tusuk', Bangles: 'Gelang', Cuffs: 'Gelang manset', Fingerless: 'Sarung tangan buntung', Lace: 'Sarung tangan renda', Leather: 'Sarung tangan kulit', Rings: 'Cincin', Lip: 'Tindik bibir', Brow: 'Tindik alis',
  Round: 'Kacamata bulat', Heart: 'Kacamata hati', Star: 'Kacamata bintang', Bat: 'Sayap kelelawar', Aviator: 'Kacamata aviator',
};
/** More clothes (data/moreClothes.ts, ADR-112). */
const MORE_CLOTHES: Record<string, string> = {
  'Everyday tee': 'Kaus harian', 'Fleece hoodie': 'Hoodie fleece', 'Crewneck sweater': 'Sweater crewneck', 'Fleece joggers': 'Jogger fleece', 'Canvas sneakers': 'Sneakers kanvas', 'Logo cap': 'Topi logo',
  'Ribbed beanie': 'Beanie rajut', 'Flame hoodie': 'Hoodie api', 'Checkered skate slip-ons': 'Slip-on skate kotak-kotak', 'Fisherman cable sweater': 'Sweater nelayan kepang', 'Neon windbreaker': 'Windbreaker neon', 'Japanese denim jeans': 'Jeans denim Jepang', 'Heavyweight logo hoodie': 'Hoodie logo tebal', 'Lambswool sweater': 'Sweater wol domba',
  'Goose-down parka': 'Parka bulu angsa', 'Real leather biker jacket': 'Jaket biker kulit asli', 'Tailored trench coat': 'Trench coat jahitan rapi', 'Varsity jacket with leather sleeves': 'Jaket varsity lengan kulit', 'Limited running shoes': 'Sepatu lari edisi terbatas', 'Collector high-tops': 'High-top koleksi',
  'Handmade Chelsea boots': 'Boots Chelsea buatan tangan', 'Wool bucket hat': 'Topi bucket wol', 'Studio headphones': 'Headphone studio', 'Silver chain': 'Kalung rantai perak', 'Automatic watch': 'Jam tangan otomatis', 'Leather backpack': 'Ransel kulit',
  'Designer logo tee': 'Kaus logo desainer', 'Cashmere hoodie': 'Hoodie kasmir', 'Runway sneakers': 'Sneakers runway', 'Designer puffer': 'Jaket puffer desainer', 'Shearling coat': 'Mantel shearling', 'Designer shield shades': 'Kacamata visor desainer',
  'Hand-painted couture coat': 'Mantel couture lukis tangan', 'Crystal biker jacket': 'Jaket biker kristal', 'Diamond chain': 'Kalung rantai berlian', 'Gold-stitched sneakers': 'Sneakers jahitan emas', 'Archive runway hoodie': 'Hoodie runway langka', 'Heavy cotton tee': 'Kaus katun tebal',
  'Cotton polo': 'Polo katun', 'Flannel shirt': 'Kemeja flanel', 'Cotton chinos': 'Celana chino katun', 'Gym shorts': 'Celana pendek gym', 'Canvas painter overalls': 'Overall kanvas pelukis', 'Striped railroad overalls': 'Overall garis-garis',
  'Leopard camp shirt': 'Kemeja pantai macan tutul', 'Tie-dye surf tee': 'Kaus surfing tie-dye', 'Egyptian cotton shirt': 'Kemeja katun Mesir', 'Silk camp shirt': 'Kemeja pantai sutra', 'Merino polo': 'Polo merino', 'Authentic team jersey': 'Jersey tim asli',
  'Tweed waistcoat': 'Rompi tweed', 'Wool dress pants': 'Celana formal wol', 'Technical cargo pants': 'Celana kargo teknis', 'Fitted leather pants': 'Celana kulit ketat', 'Selvedge denim overalls': 'Overall denim selvedge', 'Racing suit': 'Baju balap',
  'Wool blazer': 'Blazer wol', 'Suede bomber': 'Jaket bomber suede', 'Waxed rain parka': 'Parka hujan', 'Italian leather loafers': 'Loafer kulit Italia', 'Patent leather oxfords': 'Oxford kulit mengilap', 'Snakeskin-print cowboy boots': 'Boots koboi motif ular',
  'Silk tie': 'Dasi sutra', 'Leather briefcase bag': 'Tas kerja kulit', 'Designer silk shirt': 'Kemeja sutra desainer', 'Designer knit polo': 'Polo rajut desainer', 'Logo football jersey': 'Jersey bola logo', 'Cashmere cable sweater': 'Sweater kepang kasmir',
  'Designer cargo pants': 'Celana kargo desainer', 'Tuxedo pants': 'Celana tuksedo', 'Patchwork designer jeans': 'Jeans tambal desainer', 'Designer coveralls': 'Wearpack desainer', 'Velvet dinner jacket': 'Jas beludru', 'Monogram varsity jacket': 'Jaket varsity monogram',
  'Calf leather boots': 'Boots kulit sapi', 'Velvet slippers': 'Sepatu slipper beludru', 'Monogram travel bag': 'Tas travel monogram', 'Couture tuxedo jacket': 'Jas tuksedo couture', 'White-tie tailcoat': 'Jas buntut', 'Gold brocade blazer': 'Blazer brokat emas',
  'Embroidered silk shirt': 'Kemeja sutra bordir', 'Couture waistcoat': 'Rompi couture', 'Hand-tailored dress pants': 'Celana formal jahit tangan', 'Crystal denim jeans': 'Jeans kristal', 'Couture stage suit': 'Baju panggung couture', 'Bespoke leather oxfords': 'Oxford kulit pesanan khusus',
  'Cropped tee': 'Kaus crop', 'Ribbed cami': 'Cami rajut', 'Cotton blouse': 'Blus katun', 'Soft leggings': 'Legging lembut', 'Pleated skirt': 'Rok lipit', 'Cotton sundress': 'Sundress katun',
  'Skater dress': 'Dress skater', 'Denim dungarees': 'Overall jeans', 'Ballet shoes': 'Sepatu balet', 'Strawberry sundress': 'Sundress stroberi', 'Leopard mini skirt': 'Rok mini macan tutul', 'Checked pinafore': 'Pinafore kotak-kotak',
  'Star crop hoodie': 'Hoodie crop bintang', 'Silk blouse': 'Blus sutra', 'Satin corset top': 'Atasan korset satin', 'Cashmere wrap top': 'Atasan lilit kasmir', 'Lace peasant blouse': 'Blus peasant renda', 'Wool cardigan': 'Kardigan wol',
  'Satin midi skirt': 'Rok midi satin mewah', 'Leather mini skirt': 'Rok mini kulit', 'Tailored flared pants': 'Celana cutbray jahitan rapi', 'Studio leggings': 'Legging studio', 'Linen maxi dress': 'Dress maxi linen', 'Velvet slip dress': 'Slip dress beludru',
  'Party sequin dress': 'Dress pesta payet pink', 'Little black dress': 'Dress hitam klasik', 'White denim overalls': 'Overall denim putih', 'Faux fur jacket': 'Jaket bulu imitasi', 'Camel wool coat': 'Mantel wol cokelat muda', 'Suede knee boots': 'Boots selutut suede',
  'Satin party heels': 'Heels pesta satin', 'Leather shoulder bag': 'Tas bahu kulit', 'Freshwater pearls': 'Kalung mutiara air tawar', 'Designer bow blouse': 'Blus pita desainer', 'Runway corset': 'Korset runway', 'Designer tennis skirt': 'Rok tenis desainer',
  'Printed silk skirt': 'Rok sutra motif', 'Tweed mini dress': 'Dress mini tweed', 'Designer wrap dress': 'Dress lilit desainer', 'Designer maxi dress': 'Dress maxi desainer', 'Red-carpet jumpsuit': 'Jumpsuit karpet merah', 'Designer faux fur coat': 'Mantel bulu imitasi desainer',
  'Designer platform heels': 'Heels platform desainer', 'Designer thigh boots': 'Boots sepaha desainer', 'Quilted chain bag': 'Tas rantai quilted', 'Couture ballgown': 'Gaun pesta couture', 'Midnight star gown': 'Gaun bintang malam', 'Crystal mini dress': 'Dress mini kristal',
  'Couture tea dress': 'Dress teh couture', 'Couture tuxedo dress': 'Dress tuksedo couture', 'Hand-laced couture corset': 'Korset couture jahit tangan', 'Embroidered couture blouse': 'Blus couture bordir', 'Feather ball skirt': 'Rok pesta bulu', 'Opera coat': 'Mantel opera',
  'Crystal heels': 'Heels kristal', 'Diamond clutch': 'Clutch berlian',
  'Ripped jeans': 'Jeans robek', 'Side-stripe track pants': 'Celana training garis samping', 'Long denim shorts': 'Celana denim selutut', 'Short overalls': 'Overall pendek', 'Wide-leg overalls': 'Overall kaki lebar', 'Cotton ankle socks': 'Kaus kaki pendek katun',
  'Everyday crew socks': 'Kaus kaki harian', 'Football socks': 'Kaus kaki bola', 'Nylon parachute pants': 'Celana parasut nilon', 'Green tie-dye baggy jeans': 'Jeans baggy tie-dye hijau', 'Bleached flared jeans': 'Jeans cutbray luntur', 'Checkered wide pants': 'Celana lebar kotak-kotak',
  'Cargo overalls': 'Overall kargo', 'Cuffed work overalls': 'Overall kerja manset', 'Flared overalls': 'Overall cutbray', 'Frayed short overalls': 'Overall pendek berumbai', 'Plaid overalls': 'Overall kotak-kotak', 'Tie-dye overalls': 'Overall tie-dye',
  'Checkered short overalls': 'Overall pendek papan catur', 'Checkered skate socks': 'Kaus kaki skate kotak-kotak', 'Argyle knee socks': 'Kaus kaki selutut argyle', 'Heart socks': 'Kaus kaki hati', 'Starry knee socks': 'Kaus kaki selutut bintang', 'Tie-dye socks': 'Kaus kaki tie-dye',
  'Polka-dot socks': 'Kaus kaki polkadot', 'Leopard socks': 'Kaus kaki macan tutul', 'Daisy socks': 'Kaus kaki bunga daisy', 'Pinstripe wide-leg pants': 'Celana lebar garis tipis', 'Suede flared pants': 'Celana cutbray suede', 'Real leather overalls': 'Overall kulit asli',
  'Japanese denim overalls': 'Overall denim Jepang', 'Ski overalls': 'Overall ski', 'Merino wool socks': 'Kaus kaki wol merino', 'Silk dress socks': 'Kaus kaki formal sutra', 'Cashmere knee socks': 'Kaus kaki selutut kasmir', 'Designer leopard jeans': 'Jeans macan tutul desainer',
  'Designer track pants': 'Celana training desainer', 'Designer cargo overalls': 'Overall kargo desainer', 'Monogram overalls': 'Overall monogram', 'Designer logo socks': 'Kaus kaki logo desainer', 'Monogram knee socks': 'Kaus kaki selutut monogram', 'Crystal denim overalls': 'Overall denim kristal',
  'Gold satin overalls': 'Overall satin emas', 'Gold-thread socks': 'Kaus kaki benang emas', 'Mechanic coveralls': 'Wearpack montir', 'Summer coveralls': 'Wearpack pendek', 'Hawaiian coveralls': 'Wearpack pendek Hawaii', 'Hickory-stripe overalls': 'Overall garis hickory',
  'Pleated pinafore': 'Pinafore lipit', 'Midi pinafore': 'Pinafore midi', 'Button romper': 'Romper kancing', 'Soft tights': 'Stoking lembut', 'Plain thigh-high socks': 'Kaus kaki sepaha polos', 'Heart pinafore': 'Pinafore hati',
  'Plaid midi pinafore': 'Pinafore midi kotak-kotak', 'Floral romper': 'Romper bunga', 'Polka-dot tights': 'Stoking polkadot', 'Heart tights': 'Stoking hati', 'Starry tights': 'Stoking bintang', 'Pink-striped thigh-high socks': 'Kaus kaki sepaha garis pink',
  'Hot pink fishnet tights': 'Stoking jala pink cerah', 'Velvet midi pinafore': 'Pinafore midi beludru', 'Silk tights': 'Stoking sutra', 'Pearl fishnet tights': 'Stoking jala mutiara', 'Designer tweed pinafore': 'Pinafore tweed desainer', 'Designer logo tights': 'Stoking logo desainer',
  'Couture tiered pinafore': 'Pinafore susun couture', 'Embroidered couture tights': 'Stoking couture bordir',
};
const COLORS: Record<string, string> = {
  black: 'hitam', cream: 'krem', navy: 'navy', grey: 'abu-abu', brown: 'cokelat', olive: 'hijau olive', 'hot pink': 'pink cerah', cobalt: 'biru kobalt', lime: 'hijau limau', lilac: 'lilac', tangerine: 'oranye', teal: 'teal', cherry: 'merah ceri',
  white: 'putih', charcoal: 'abu-abu tua', red: 'merah', sage: 'hijau sage', 'sky blue': 'biru langit', 'light blue': 'biru muda', mustard: 'kuning mustar', 'forest green': 'hijau tua', burgundy: 'merah marun', rust: 'merah bata', tan: 'cokelat muda', 'light pink': 'pink muda',
};

/** Furniture, what stands on desks and tables, and Van finds. */
const FURNITURE: Record<string, string> = {
  Mattress: 'Kasur', 'Wooden bed': 'Ranjang kayu', 'Metal frame bed': 'Ranjang besi', 'Small lamp': 'Lampu kecil', 'Round table': 'Meja bundar', 'Wooden table': 'Meja kayu', Bookshelf: 'Rak buku', Beanbag: 'Beanbag', Armchair: 'Kursi berlengan',
  'Flower vase': 'Vas bunga', 'Pallet bed': 'Ranjang palet', 'Simple desk': 'Meja kerja sederhana', 'Drawer desk': 'Meja laci', 'Glass desk': 'Meja kerja kaca', 'Trestle desk': 'Meja kuda-kuda', 'Standing desk': 'Meja berdiri', 'Modern sofa': 'Sofa modern',
  Chesterfield: 'Sofa Chesterfield', Loveseat: 'Sofa dua orang', 'Corner sofa': 'Sofa sudut', 'Wooden futon': 'Futon kayu', 'Marble table': 'Meja marmer', 'Old crate': 'Peti tua', 'Glass table': 'Meja kaca', 'Light cube': 'Kubus lampu', 'Pool table': 'Meja biliar',
  'Long marble table': 'Meja marmer panjang', 'Wooden chair': 'Kursi kayu', 'Round stool': 'Bangku bulat', 'Office chair': 'Kursi kantor', 'Gaming chair': 'Kursi gaming', 'Bubble chair': 'Kursi gelembung', 'Chaise longue': 'Kursi malas', 'Retro fridge': 'Kulkas retro',
  'Drinks bar': 'Bar minuman', Aquarium: 'Akuarium', Fireplace: 'Perapian', 'Arcade machine': 'Mesin arcade', 'Speaker stack': 'Tumpukan speaker', 'Grand piano': 'Grand piano', 'Laptop and lamp': 'Laptop dan lampu', 'One monitor': 'Satu monitor', 'Two monitors': 'Dua monitor',
  Ultrawide: 'Monitor ultrawide', 'Retro computer': 'Komputer retro', 'DJ decks': 'Alat DJ', 'Podcast mic': 'Mik podcast', 'Books and coffee': 'Buku dan kopi', 'Record player': 'Pemutar piringan hitam', 'Lava lamp': 'Lampu lava', 'Pizza night': 'Malam pizza',
  Mannequin: 'Manekin', 'Full-length mirror': 'Cermin panjang', 'Shoe wall': 'Dinding sepatu', 'Sewing machine': 'Mesin jahit', 'Clothes rail': 'Gantungan baju', 'Vanity mirror': 'Meja rias', 'Walk-in wardrobe': 'Walk-in closet', 'Atelier wall': 'Dinding atelier',
  'Neon "LOL" sign': 'Lampu neon "WKWK"', 'Costume rack': 'Rak kostum', 'Rubber-chicken shelf': 'Rak ayam karet', 'Laugh-track speaker': 'Speaker suara tawa', 'Stool and mic': 'Bangku dan mik', 'Mic stand': 'Stand mik', 'Prop chest': 'Peti properti', 'Mini comedy stage': 'Panggung komedi mini',
  'LED strips': 'Lampu strip LED', 'Figurine shelf': 'Rak figur', 'Second monitor': 'Monitor kedua', 'Old console': 'Konsol lama', 'Gaming desk': 'Meja gaming', 'Gaming rig': 'PC gaming', 'Battle station': 'Battle station',
  'Spice rack': 'Rak bumbu', 'Souvenir shelf': 'Rak oleh-oleh', Globe: 'Globe', 'Suitcase stack': 'Tumpukan koper', 'Hot plate': 'Kompor listrik', 'Kitchen counter': 'Meja dapur', 'Kitchen island': 'Kitchen island', "Chef's kitchen": 'Dapur koki',
  Treadmill: 'Treadmill', 'Mirror wall': 'Dinding cermin', 'Smoothie bar': 'Bar smoothie', 'Punch bag': 'Samsak', 'Yoga mat': 'Matras yoga', 'Dumbbell rack': 'Rak dumbel', 'Gym rack': 'Rak beban', 'Full home gym': 'Home gym lengkap',
  'Fuzzy-dice lamp': 'Lampu dadu bulu', 'Road-trip pillow': 'Bantal road trip', 'Neon bean bag': 'Beanbag neon', 'Spare-tyre stool': 'Bangku ban serep', 'Surfboard shelf': 'Rak papan selancar', 'Floating cloud bed': 'Kasur awan melayang',
  'Hidden-drawer vanity': 'Meja rias laci rahasia', 'PIXL arcade cabinet': 'Mesin arcade PIXL', 'Crystal chandelier': 'Lampu gantung kristal', 'Velvet pouf': 'Pouf beludru', 'Golden selfie statue': 'Patung selfie emas', 'Mystery-crate side table': 'Meja peti misteri',
  'Neon throne': 'Takhta neon', 'Meteorite coffee table': 'Meja kopi meteorit', 'Haunted ring light': 'Ring light angker', 'Follower fertiliser': 'Pupuk followers', 'Cursed hamster wheel': 'Roda hamster terkutuk', 'Half-and-half mirror': 'Cermin separuh-separuh',
};

/** Pets, their skins and accessories, and the Van's boxes and groups. */
const VAN: Record<string, string> = {
  Cat: 'Kucing', Bunny: 'Kelinci', Macaw: 'Macaw', Duck: 'Bebek', Turtle: 'Kura-kura', Frog: 'Katak', Axolotl: 'Aksolotl', 'Red panda': 'Panda merah', Hedgehog: 'Landak mini', 'Yin-Yang Kitsune': 'Kitsune Yin-Yang', Drake: 'Naga', Raccoon: 'Rakun', Penguin: 'Penguin', Alpaca: 'Alpaka', Octopus: 'Gurita',
  'Mini pig': 'Babi mini', 'Pixel dragon': 'Naga piksel', 'Robot dog': 'Anjing robot', 'Alien cat': 'Kucing alien',
  'Party hat': 'Topi pesta', Beret: 'Baret', Bow: 'Pita', Sprout: 'Kecambah', 'Bell collar': 'Kalung lonceng', 'Bow tie': 'Dasi kupu-kupu', Scarf: 'Syal', Shades: 'Kacamata hitam', Backpack: 'Ransel', 'Flower lei': 'Kalung bunga', Headphones: 'Headphone', 'Heart glasses': 'Kacamata hati', Visor: 'Topi visor', Cape: 'Jubah',
  'Tiny gold chain': 'Rantai emas mungil', Balloon: 'Balon', Crown: 'Mahkota', 'Yang halo': 'Lingkaran cahaya Yang', 'Yin horns': 'Tanduk Yin', 'Yin-yang pendant': 'Liontin yin-yang', 'Tiny angel wings': 'Sayap malaikat mungil',
  Glovebox: 'Laci Dasbor', Backseat: 'Jok Belakang', Trunk: 'Bagasi', 'Roof Rack': 'Rak Atap', 'Secret Compartment': 'Laci Rahasia', 'Velvet Case': 'Koper Beludru', 'Under the Tarp': 'Di Balik Terpal', Collection: 'Koleksi',
  'Exclusive furniture': 'Furnitur eksklusif', Pets: 'Peliharaan', 'Exclusive clothes': 'Baju eksklusif', 'Pet accessories': 'Aksesori peliharaan',
};
const SKINS: Record<string, string> = {
  'Orange tabby': 'Oren', Tuxedo: 'Tuksedo', 'Grey tabby': 'Belang abu-abu', 'Brown tabby': 'Belang cokelat', Black: 'Hitam', White: 'Putih', 'Red shiba': 'Shiba merah', 'Black and tan': 'Hitam cokelat', Cream: 'Krem', Sesame: 'Wijen', Cocoa: 'Kakao', Dutch: 'Belanda', Honey: 'Madu', 'Spotted rex': 'Rex totol',
  Blue: 'Biru', Golden: 'Keemasan', Pearl: 'Mutiara', Cinnamon: 'Kayu manis', Dappled: 'Berbintik', Duckling: 'Anak bebek', 'Brown hen': 'Betina cokelat', Moss: 'Lumut', Sunset: 'Senja', Ocean: 'Samudra', Desert: 'Gurun', 'Box turtle': 'Kura-kura kotak', Leaf: 'Daun', Berry: 'Beri', 'Blue dart': 'Panah biru', Bumblebee: 'Lebah',
  'Red-eyed tree': 'Pohon mata merah', Toad: 'Kodok', Tricolor: 'Tiga warna', Classic: 'Klasik', Ash: 'Abu', Watermelon: 'Semangka', Scarlet: 'Merah tua', Lagoon: 'Laguna', Lime: 'Limau', Cockatoo: 'Kakatua', Chestnut: 'Kastanye', Snow: 'Salju', Cinder: 'Bara abu', Blueberry: 'Bluberi', Rose: 'Mawar', Masked: 'Bertopeng', Alley: 'Gang',
  Blossom: 'Kembang', Emperor: 'Kaisar', 'Grey chick': 'Anak abu-abu', 'Fairy blue': 'Biru peri', Russet: 'Cokelat merah', 'Giant panda': 'Panda raksasa', Tiger: 'Harimau', Ginger: 'Jahe', Strawberry: 'Stroberi', Blush: 'Merona', Midnight: 'Tengah malam', Gold: 'Emas', Wild: 'Liar', Caramel: 'Karamel', Silver: 'Perak', 'Candy floss': 'Arumanis',
  Grape: 'Anggur', Coral: 'Koral', 'Blue-ringed': 'Cincin biru', Mimic: 'Peniru', Ink: 'Tinta', Cartridge: 'Kaset gim', 'Final boss': 'Bos terakhir', 'Ice level': 'Level es', 'Green screen': 'Layar hijau', 'Lava level': 'Level lava', 'Bonus stage': 'Babak bonus', Chrome: 'Krom', Rescue: 'Penyelamat', Stealth: 'Siluman', Bubblegum: 'Permen karet',
  Abduction: 'Penculikan', Moonrock: 'Batu bulan', Void: 'Kehampaan', Comet: 'Komet', Barn: 'Serak', Snowy: 'Bersalju', Tawny: 'Cokelat kuning', 'Sun and moon': 'Matahari dan bulan', 'Fire and water': 'Api dan air', Jade: 'Giok', Ember: 'Bara', Tide: 'Pasang', Orchid: 'Anggrek', Storm: 'Badai', Flame: 'Api', Frost: 'Beku', Dawn: 'Fajar',
};

const ID: Record<string, string> = { ...MORE_CLOTHES, ...CLOTHES, ...FURNITURE, ...VAN };

/** What to call an item on screen, from its name in the lists. */
export function itemName(name: string): string {
  if (LANGUAGE !== 'id') return AMERICAN.reduce((n, [from, to]) => n.replace(from, to), name);
  if (ID[name]) return ID[name];
  // A friend's painted tee (ADR-086): one per style.
  const painted = /^Painted (.+) tee$/.exec(name)?.[1];
  if (painted) return `Kaus lukis ${term(painted)}`;
  // "Waistcoat, grey": the piece, then its color.
  const cut = name.lastIndexOf(', ');
  const color = cut > 0 ? COLORS[name.slice(cut + 2)] : undefined;
  if (color) { const piece = name.slice(0, cut); return `${PIECES[piece] ?? ID[piece] ?? piece} ${color}`; }
  return name;
}

/** A pet skin's name (its own table: "Black" is a coat here, "Lime" a parrot). */
export function skinName(name: string): string {
  return LANGUAGE === 'id' ? SKINS[name] ?? name.replace(/^Shiny /, '') : itemName(name);
}
