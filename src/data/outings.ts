// ─────────────────────────────────────────────────────────────
// GOING OUT (v0.9, ADR-089): one slot, no mini-game. The player sees
// three places and who is there, picks one, and something small happens.
//
// Each entry is one meeting:
//   at, who    the place (data/locations.ts) and the person (data/people.ts)
//   when       the slots it can happen in
//   see        what you can see from outside, on the card. Very short.
//   say, them  their line, and how they look saying it
//   choices    two. `bond`: what it does between you. `gives`: what else
//              you get (config/outingConfig.ts has the amounts); `item` is a
//              piece of clothing. `pays`: what it costs you.
//              `react`: the reaction it counts as (data/hangoutMoments.ts);
//              someone who loves that one likes you a little more for it.
// Neither choice should be the obvious one: being nice brings you closer,
// the other gets you something.
//
// PLACEHOLDER text; the team rewrites it when ready. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { IconName } from '../components/Icon';
import type { DaySlot } from '../config/gameConfig';
import type { StagePose } from './hangoutStaging';
import type { Reaction } from './hangoutMoments';
import type { LocationId } from './locations';

export type OutingGift = 'followers' | 'cash' | 'calm' | 'item';
export type OutingChoice = { label: string; reply: string; me: StagePose; then: StagePose; bond?: 'up' | 'down'; gives?: OutingGift; item?: string; pays?: number; react?: Reaction };
export type OutingDef = { id: string; at: LocationId; who: string; when: DaySlot[]; see: string; them: StagePose; say: string; choices: [OutingChoice, OutingChoice] };

/** The small picture for what a choice gives. */
export const GIFT_ICON: Record<OutingGift, { icon: IconName; name: string }> = {
  followers: { icon: 'fan', name: tx('Fans', 'Fans') },
  cash: { icon: 'money', name: tx('Cash', 'Uang') },
  calm: { icon: 'chill', name: tx('Cools Burnout', 'Meredakan Burnout') },
  item: { icon: 'style', name: tx('You keep it', 'Untukmu') },
};

const DAY: DaySlot[] = ['Morning', 'Afternoon'];
const LATE: DaySlot[] = ['Evening', 'Night'];
const ANY: DaySlot[] = ['Morning', 'Afternoon', 'Evening', 'Night'];
const NOT_NIGHT: DaySlot[] = ['Morning', 'Afternoon', 'Evening'];

export const OUTINGS: OutingDef[] = [
  { id: 'jacket', at: 'thrift', who: 'felix', when: DAY, see: tx('Holding a jacket you want', 'Memegang jaket yang kamu mau'), them: ['show_product', 'smug'], say: tx('This jacket is older than me. It\'s the only one they have.', 'Jaket ini lebih tua dariku. Dan cuma ada satu.'), choices: [
    { label: tx('Let Felix have it', 'Relakan untuk Felix'), reply: tx('You\'re the first person here who didn\'t fight me for something. Thank you.', 'Kamu orang pertama di sini yang tidak berebut denganku. Terima kasih.'), me: ['clap', 'happy'], then: ['jacket_flip', 'delighted'], bond: 'up' },
    { label: tx('Buy it before Felix', 'Beli sebelum Felix'), reply: tx('You ran past me and knocked over a mannequin. Fine. It\'s yours.', 'Kamu lari mendahuluiku sampai manekinnya jatuh. Ya sudah. Jaketnya untukmu.'), me: ['fist_pump', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'plaid-flannel', pays: 20 },
  ] },
  { id: 'bench', at: 'park', who: 'june', when: NOT_NIGHT, see: tx('Sitting with a big picnic', 'Duduk dengan bekal piknik segunung'), them: ['hold', 'happy'], say: tx('I packed a picnic for eight people. Nobody came. Would you like an egg sandwich?', 'Aku bawa bekal untuk delapan orang. Tidak ada yang datang. Mau roti isi telur?'), choices: [
    { label: tx('Eat with June', 'Makan bersama June'), reply: tx('You finished all eight portions! Next time I\'m packing for twelve.', 'Kamu habiskan delapan porsi! Lain kali kubuatkan untuk dua belas orang, ya.'), me: ['fist_pump', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Nap on the blanket', 'Tidur di atas tikarnya'), reply: tx('You slept for an hour with a bee on your knee. I saved you a sandwich.', 'Kamu tidur satu jam, dan ada lebah di lututmu. Kusisakan satu roti untukmu.'), me: ['stretch', 'calm'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'crane', at: 'shopping-mall', who: 'dae', when: ['Afternoon', 'Evening'], see: tx('Losing to a claw machine', 'Kalah dari mesin capit'), them: ['think', 'angry'], say: tx('I\'ve spent forty dollars trying to win that bear. I\'m not giving up.', 'Gue udah habis empat puluh dolar demi beruang itu. Gue nggak akan nyerah.'), choices: [
    { label: tx('Pay for one more try', 'Bayar satu kali lagi'), reply: tx('I got it! You paid, so we have joint custody of the bear.', 'Dapat! Lo yang bayar, jadi beruangnya kita asuh berdua.'), me: ['arms_up', 'delighted'], then: ['jump', 'delighted'], bond: 'up', pays: 5 },
    { label: tx('Film Dae losing', 'Rekam kekalahan Dae'), reply: tx('You posted a video of me losing to a machine? My rank will never recover.', 'Lo posting video gue kalah sama mesin? Harga diri gue nggak bakal pulih.'), me: ['phone', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'spotter', at: 'gym', who: 'marcus', when: DAY, see: tx('Looking for a spotter', 'Mencari teman angkat beban'), them: ['curlA', 'happy'], say: tx('Stand here and cheer while I lift, please. Be loud about it.', 'Berdiri di sini dan semangatin gue pas angkat beban. Yang keras, ya.'), choices: [
    { label: tx('Cheer for Marcus', 'Semangati Marcus'), reply: tx('New personal best! You\'re coming to every workout from now on.', 'Rekor baru! Mulai sekarang lo ikut tiap gue latihan.'), me: ['clap', 'delighted'], then: ['flex', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Use a treadmill instead', 'Pakai treadmill saja'), reply: tx('You walked two miles without checking your phone. It looked good for you.', 'Lo jalan tiga kilo tanpa lihat HP. Kelihatannya bagus buat lo.'), me: ['runA', 'calm'], then: ['shrug', 'calm'], gives: 'calm' },
  ] },
  { id: 'critic', at: 'restaurant', who: 'harsh-critic', when: LATE, see: tx('Frowning at a bowl of soup', 'Cemberut di depan semangkuk sup'), them: ['arms_crossed', 'bored'], say: tx('This soup tastes like nothing. How do I review nothing?', 'Sup ini nggak ada rasanya. Gimana cara nge-review yang nggak ada?'), choices: [
    { label: tx('Defend the soup', 'Bela supnya'), reply: tx('You argued with me about soup for nine minutes. I enjoyed it. Sit down.', 'Lo debat soal sup sama gue sembilan menit. Gue suka. Duduk.'), me: ['point', 'smug'], then: ['point', 'smug'], bond: 'up', react: 'argue' },
    { label: tx('Post what Hugo said', 'Posting ucapan Hugo'), reply: tx('You posted my line about the soup. I was saving it for my review.', 'Lo posting kalimat gue soal sup itu. Padahal mau gue pakai di ulasan.'), me: ['phone', 'smug'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'mural', at: 'street', who: 'rio', when: ANY, see: tx('Painting a mural on a wall', 'Melukis mural di tembok'), them: ['show_product', 'delighted'], say: tx('Does my mural look like the mayor, or does it look like a potato?', 'Mural gue mirip wali kota, atau malah mirip kentang?'), choices: [
    { label: tx('Say it\'s a potato', 'Bilang itu kentang'), reply: tx('Ha, you\'re right! I\'ll just tell everyone it was always a potato.', 'Ha, bener juga! Gue bilang aja dari awal ini emang kentang.'), me: ['clap', 'delighted'], then: ['jump', 'delighted'], bond: 'up', react: 'laugh' },
    { label: tx('Pose in front of it', 'Berpose di depannya'), reply: tx('Your elbow smudged the mayor\'s chin, but the photo looks great.', 'Dagu wali kotanya kehapus sikut lo, tapi fotonya keren banget.'), me: ['model_stand', 'smug'], then: ['point', 'happy'], gives: 'followers' },
  ] },
  { id: 'queue', at: 'bakery', who: 'arjun', when: ['Morning'], see: tx('Looking at the last croissant', 'Menatap croissant terakhir'), them: ['think', 'shocked'], say: tx('I took a night bus for this croissant. There\'s only one left. What do we do?', 'Aku naik bus malam demi croissant ini. Sisanya tinggal satu. Bagaimana, nih?'), choices: [
    { label: tx('Buy it and share it', 'Beli dan bagi dua'), reply: tx('You gave me the bigger half! You\'re officially my favorite travel buddy.', 'Aku dapat bagian yang lebih besar! Kamu resmi jadi teman jalan favoritku.'), me: ['peace', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', pays: 4 },
    { label: tx('Eat it yourself', 'Makan sendiri'), reply: tx('You ate it slowly while I watched. I was on that bus for eleven hours.', 'Kamu makan pelan-pelan di depanku. Aku sebelas jam di bus itu.'), me: ['hold', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'calm' },
  ] },
  { id: 'sketch', at: 'cafe', who: 'noor', when: NOT_NIGHT, see: tx('Drawing everyone in the room', 'Menggambar semua orang di ruangan'), them: ['read', 'calm'], say: tx('I\'m drawing you. Can you hold still for a few minutes?', 'Aku sedang menggambarmu. Bisa diam sebentar, beberapa menit saja?'), choices: [
    { label: tx('Hold still for the drawing', 'Diam untuk digambar'), reply: tx('It\'s done. You look calm and kind. Your nose only moved twice.', 'Sudah jadi. Kamu terlihat tenang dan baik. Hidungmu cuma bergerak dua kali.'), me: ['stand', 'calm'], then: ['show_product', 'delighted'], bond: 'up' },
    { label: tx('Ask to post the drawing', 'Minta izin posting gambarnya'), reply: tx('You can, but tag me and crop out the man with the muffin.', 'Boleh, tapi tag aku, ya. Dan bapak yang membawa muffin tolong dipotong.'), me: ['phone', 'happy'], then: ['shrug', 'smile'], gives: 'followers' },
  ] },
  { id: 'book', at: 'library', who: 'raven', when: ['Afternoon', 'Evening'], see: tx('Whispering near a bookshelf', 'Berbisik di dekat rak buku'), them: ['read', 'smile'], say: tx('This card says I borrowed this book in 1987. I wasn\'t born yet.', 'Menurut kartu ini, aku meminjam bukunya tahun 1987. Aku belum lahir.'), choices: [
    { label: tx('Say you believe it', 'Bilang kamu percaya'), reply: tx('Thank you. Everyone else just laughs when I tell them.', 'Terima kasih. Yang lain selalu tertawa kalau aku cerita.'), me: ['think', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'listen' },
    { label: tx('Nap at the desk', 'Tidur sebentar di meja'), reply: tx('You fell asleep on an atlas. You looked like you needed the rest.', 'Kamu tertidur di atas atlas. Kelihatannya kamu memang butuh istirahat.'), me: ['stretch', 'asleep'], then: ['wave', 'smile'], gives: 'calm' },
  ] },
  { id: 'gallery', at: 'museum', who: 'hana', when: ['Morning', 'Afternoon', 'Evening'], see: tx('Looking at a white painting', 'Melihat lukisan putih'), them: ['think', 'calm'], say: tx('People think this painting is one white square. There are two.', 'Orang kira lukisan ini cuma satu kotak putih. Padahal ada dua.'), choices: [
    { label: tx('Look closer with Hana', 'Lihat lebih dekat bersama Hana'), reply: tx('A third square! I\'ve been here nine times and I never saw it.', 'Kotak ketiga! Gue udah sembilan kali ke sini dan nggak pernah lihat.'), me: ['point', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Pose like a statue', 'Berpose seperti patung'), reply: tx('A tour group thought you were art and took photos of you.', 'Rombongan tur ngira lo karya seni. Mereka motret lo.'), me: ['model_stand', 'calm'], then: ['shrug', 'happy'], gives: 'followers' },
  ] },
  { id: 'suit', at: 'hotel-lobby', who: 'kofi', when: LATE, see: tx('Missing a jacket button', 'Kehilangan kancing jas'), them: ['collar', 'upset'], say: tx('I lost a button and my gala starts in forty minutes. Do you have one I could use?', 'Kancingku lepas, dan acara galaku mulai empat puluh menit lagi. Kamu punya kancing?'), choices: [
    { label: tx('Give Kofi your button', 'Beri Kofi kancingmu'), reply: tx('It doesn\'t match, but it works. You saved my evening.', 'Warnanya beda, tapi bisa dipakai. Terima kasih, kamu menyelamatkan malamku.'), me: ['show_product', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: tx('Sell Kofi your button', 'Jual kancingmu ke Kofi'), reply: tx('Twenty-five dollars for a button? Fine. I have no choice.', 'Dua puluh lima dolar untuk satu kancing? Baiklah. Aku tidak punya pilihan.'), me: ['finger_guns', 'smug'], then: ['shrug', 'bored'], bond: 'down', gives: 'cash' },
  ] },
  { id: 'film', at: 'cinema', who: 'ivy', when: LATE, see: tx('Watching a movie alone', 'Menonton film sendirian'), them: ['wave', 'smug'], say: tx('This is a horror movie about a bread box. I\'ve seen it six times. Want to watch it?', 'Ini film horor tentang kotak roti. Gue udah nonton enam kali. Mau ikut?'), choices: [
    { label: tx('Watch it with Ivy', 'Tonton bersama Ivy'), reply: tx('You screamed at the bread knife! That\'s my favorite scene.', 'Lo teriak pas pisau rotinya muncul! Itu adegan favorit gue.'), me: ['clap', 'shocked'], then: ['fist_pump', 'delighted'], bond: 'up', pays: 9 },
    { label: tx('Joke about it out loud', 'Bercanda keras-keras soal filmnya'), reply: tx('Everybody laughed at your jokes. I was trying to watch the movie.', 'Semua orang ketawa sama lawakan lo. Gue lagi mau nonton filmnya.'), me: ['point', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'slice', at: 'pizza-place', who: 'joke-thief', when: ['Afternoon', 'Evening', 'Night'], see: tx('Laughing at an empty table', 'Tertawa di meja kosong'), them: ['clap', 'delighted'], say: tx('Hey, tell me a joke! I promise I won\'t use it in my videos.', 'Eh, kasih gue lawakan, dong! Janji, nggak bakal gue pakai di video.'), choices: [
    { label: tx('Tell a bad joke', 'Ceritakan lelucon garing'), reply: tx('That was terrible, and I like it. Can I use it in a video?', 'Garing banget. Gue suka. Boleh gue pakai di video?'), me: ['shrug', 'happy'], then: ['jump', 'delighted'], bond: 'up' },
    { label: tx('Charge for the joke', 'Minta bayaran untuk leluconnya'), reply: tx('Nobody has ever charged me for a joke before. Okay.', 'Belum pernah ada yang minta gue bayar buat lawakan. Oke, deh.'), me: ['finger_guns', 'smug'], then: ['hand_on_neck', 'upset'], gives: 'cash' },
  ] },
  { id: 'keyboard', at: 'electronics-store', who: 'nova', when: DAY, see: tx('Trying out keyboards', 'Mencoba-coba keyboard'), them: ['chin_up', 'smug'], say: tx('One of these sounds like rain and one sounds like coins. Guess which one I\'m buying.', 'Yang satu bunyinya kayak hujan, yang satu kayak koin. Tebak gue beli yang mana.'), choices: [
    { label: tx('Tease Nova\'s typing', 'Goda ketikan Nova'), reply: tx('Ha, my typing really is bad! You should say that on my stream.', 'Ha, ketikan gue emang parah! Lo harus bilang itu pas gue live.'), me: ['finger_guns', 'wink'], then: ['finger_guns', 'delighted'], bond: 'up', react: 'tease' },
    { label: tx('Wave at Nova\'s stream', 'Lambaikan tangan ke live Nova'), reply: tx('My viewers asked who you were, and some of them followed you.', 'Penonton gue nanya lo siapa. Beberapa langsung follow lo.'), me: ['wave', 'delighted'], then: ['shrug', 'bored'], gives: 'followers' },
  ] },
  { id: 'surf', at: 'beach', who: 'lena', when: NOT_NIGHT, see: tx('Exercising by the sea', 'Olahraga di tepi laut'), them: ['runA', 'delighted'], say: tx('Lunges by the sea! Only two hundred to go, come join me!', 'Lunges di tepi laut! Tinggal dua ratus lagi, ayo ikut!'), choices: [
    { label: tx('Do lunges with Lena', 'Lunges bersama Lena'), reply: tx('You fell twice and kept going! I\'m really proud of you!', 'Kamu jatuh dua kali dan tetap lanjut! Aku bangga sekali padamu!'), me: ['runA', 'happy'], then: ['fist_pump', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Lie down on the sand', 'Berbaring di pasir'), reply: tx('You look relaxed down there! I\'ll finish my lunges without you.', 'Kamu kelihatan santai di bawah sana! Aku lanjut lunges sendiri, ya!'), me: ['stretch', 'calm'], then: ['shrug', 'happy'], gives: 'calm' },
  ] },
  { id: 'postcard', at: 'waterfront', who: 'otto', when: ANY, see: tx('Writing a postcard', 'Menulis kartu pos'), them: ['read', 'calm'], say: tx('I write one postcard from every town. This one is for a pigeon. How should I end it?', 'Aku menulis satu kartu pos dari tiap kota. Ini untuk seekor merpati. Apa penutupnya?'), choices: [
    { label: tx('Help write the ending', 'Bantu tulis penutupnya'), reply: tx('That\'s a beautiful ending. The pigeon will be very moved.', 'Penutup yang indah. Merpatinya pasti sangat terharu.'), me: ['think', 'smile'], then: ['heart_hands', 'smile'], bond: 'up', react: 'listen' },
    { label: tx('Look at the water', 'Nikmati pemandangannya'), reply: tx('We sat for an hour without a word. That\'s going on my next postcard.', 'Kita duduk satu jam tanpa bicara. Itu akan kutulis di kartu pos berikutnya.'), me: ['hands_in_pockets', 'calm'], then: ['hands_in_pockets', 'smile'], gives: 'calm' },
  ] },
  { id: 'dumplings', at: 'night-market', who: 'cruz', when: LATE, see: tx('Carrying sixty dumplings', 'Membawa enam puluh pangsit'), them: ['tray', 'delighted'], say: tx('My grandma ordered sixty dumplings for me by phone. She\'s still on the line, say hi!', 'Nenekku memesankan enam puluh pangsit lewat telepon. Masih tersambung, sapa, dong!'), choices: [
    { label: tx('Say hi to the grandma', 'Sapa neneknya'), reply: tx('She likes you! She also told me to make you eat something.', 'Nenek suka kamu! Beliau juga menyuruhku memastikan kamu makan.'), me: ['wave', 'delighted'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Sell twenty dumplings', 'Jual dua puluh pangsit'), reply: tx('We sold them all. Grandma heard everything. She wants her share.', 'Semuanya laku. Nenek dengar dari telepon. Beliau minta bagian.'), me: ['show_product', 'smug'], then: ['shrug', 'shocked'], gives: 'cash' },
  ] },
  { id: 'glitter', at: 'boutique', who: 'kiki', when: ['Afternoon', 'Evening'], see: tx('Covered in glitter', 'Penuh glitter'), them: ['arms_up', 'delighted'], say: tx('I dropped a whole jar of glitter on myself. How do I look?', 'Gue ketumpahan glitter satu toples. Gimana penampilan gue?'), choices: [
    { label: tx('Say Kiki looks great', 'Bilang Kiki terlihat keren'), reply: tx('Thank you! That\'s the nicest thing anyone has said to me today.', 'Makasih! Itu kalimat paling manis yang gue dengar hari ini!'), me: ['clap', 'delighted'], then: ['blow_kiss', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Take Kiki\'s sunglasses', 'Ambil kacamata Kiki'), reply: tx('You said you\'d borrow them. Then they went in your bag.', 'Katanya cuma pinjam. Kok malah masuk tas lo?'), me: ['shades_down', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'tinted-shades' },
  ] },
  { id: 'sneakers', at: 'stores', who: 'theo', when: DAY, see: tx('Waiting in a long line', 'Menunggu di antrean panjang'), them: ['hands_in_pockets', 'asleep'], say: tx('I\'ve been in line since 4 a.m. Nobody here knows what they\'re selling.', 'Gue antre dari jam 4 pagi. Nggak ada yang tahu ini jualan apa.'), choices: [
    { label: tx('Hold Theo\'s place in line', 'Jaga tempat antre Theo'), reply: tx('Thanks for holding my spot! It was sponges. I bought six.', 'Makasih udah jagain tempat gue! Ternyata jualan spons. Gue beli enam.'), me: ['power_stance', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: tx('Sell your place in line', 'Jual tempat antremu'), reply: tx('You were in line for two minutes and already made money from it?', 'Lo baru antre dua menit, udah dapat duit dari situ?'), me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'flowers', at: 'florist', who: 'priya', when: ['Morning', 'Afternoon'], see: tx('Talking to a fern', 'Mengobrol dengan pakis'), them: ['point', 'pout'], say: tx('This fern wilts when I leave and stands up when I come back. What should I do?', 'Pakis ini layu kalau aku pergi dan tegak lagi kalau aku kembali. Bagaimana, ya?'), choices: [
    { label: tx('Talk sternly to the fern', 'Tegur pakisnya'), reply: tx('It stood right up, like it was in trouble! Teach me that voice.', 'Dia langsung tegak, seperti habis dimarahi! Ajari aku nada suara itu, dong.'), me: ['point', 'angry'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Smell the flowers', 'Hirup wangi bunganya'), reply: tx('You sneezed on the wedding flowers. You look much calmer now.', 'Kamu bersin di bunga pernikahan. Tapi sekarang kamu terlihat jauh lebih tenang.'), me: ['stretch', 'happy'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'snack', at: 'convenience-store', who: 'brian', when: ANY, see: tx('Choosing between two bags of chips', 'Bingung memilih keripik'), them: ['show_product', 'delighted'], say: tx('I can\'t decide between these two bags of chips. Can you help me taste them?', 'Aku bingung pilih keripik yang mana. Bantu aku cicipi dua-duanya, ya?'), choices: [
    { label: tx('Taste them with Brian', 'Cicipi bersama Brian'), reply: tx('We picked the same one! I\'m still buying both, though.', 'Pilihan kita sama! Tapi aku tetap beli dua-duanya, sih.'), me: ['fist_pump', 'happy'], then: ['jump', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Post about the chips', 'Posting soal keripiknya'), reply: tx('Four hundred people are arguing about chips under your post!', 'Ada empat ratus orang berdebat soal keripik di post-mu, loh!'), me: ['phone', 'happy'], then: ['clap', 'delighted'], gives: 'followers' },
  ] },
  { id: 'stage', at: 'cafe-terrace', who: 'sam', when: ['Morning', 'Evening'], see: tx('Telling jokes to a chair', 'Melawak di depan kursi'), them: ['point', 'smile'], say: tx('This chair has heard all my jokes. Can I try one on you?', 'Kursi ini sudah hafal semua leluconku. Boleh kucoba satu ke kamu?'), choices: [
    { label: tx('Buy a coffee and laugh', 'Beli kopi dan tertawa'), reply: tx('You laughed at the right moment! The chair never does that.', 'Kamu tertawa di saat yang pas! Kursinya enggak pernah begitu.'), me: ['clap', 'delighted'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'laugh', pays: 4 },
    { label: tx('Film the bad jokes', 'Rekam lelucon garingnya'), reply: tx('You posted me telling jokes to a chair. People are laughing. At me.', 'Kamu posting aku melawak ke kursi. Orang-orang tertawa. Menertawakan aku.'), me: ['arms_crossed', 'smug'], then: ['shrug', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'map', at: 'garden', who: 'wren', when: DAY, see: tx('Lost in a small garden', 'Tersesat di taman kecil'), them: ['read', 'shocked'], say: tx('I\'ve crossed mountains. I can\'t find the gate in this small garden.', 'Aku pernah menyeberangi gunung. Tapi pintu keluar taman kecil ini tidak ketemu-ketemu.'), choices: [
    { label: tx('Look for the gate together', 'Cari pintunya bersama'), reply: tx('An hour of looking and still no gate. We did find a really nice bench.', 'Sejam mencari, pintunya tetap tidak ada. Tapi kita menemukan bangku yang nyaman.'), me: ['shrug', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Charge for showing the way', 'Minta bayaran menunjukkan jalan'), reply: tx('The gate was right behind me. I\'ll still pay you.', 'Ternyata pintunya tepat di belakangku. Kamu tetap kubayar, kok.'), me: ['point', 'smug'], then: ['hand_on_neck', 'smile'], gives: 'cash' },
  ] },
  { id: 'sprint', at: 'public-park', who: 'tori', when: NOT_NIGHT, see: tx('Racing a dog', 'Balapan dengan anjing'), them: ['runA', 'delighted'], say: tx('This dog is faster than me! Can you be on my team?', 'Anjing ini lebih cepat dariku! Mau masuk timku?'), choices: [
    { label: tx('Run on Tori\'s team', 'Lari di tim Tori'), reply: tx('The dog took our baton and won! That was so much fun!', 'Anjingnya merebut tongkat kita, lalu dia yang menang! Seru sekali!'), me: ['runA', 'delighted'], then: ['arms_up', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Bet money on the dog', 'Bertaruh untuk anjingnya'), reply: tx('You bet on the dog and won money? You were supposed to cheer for me.', 'Kamu bertaruh untuk anjingnya dan menang uang? Harusnya kamu dukung aku, dong!'), me: ['fist_pump', 'smug'], then: ['hips', 'pout'], gives: 'cash' },
  ] },
  { id: 'afk', at: 'city-park', who: 'ash', when: ['Evening', 'Night'], see: tx('Streaming to twelve viewers', 'Live dengan dua belas penonton'), them: ['phone', 'upset'], say: tx('I have twelve viewers tonight. One of them is my own second account.', 'Penontonku malam ini dua belas. Salah satunya akun keduaku sendiri.'), choices: [
    { label: tx('Watch and leave a comment', 'Tonton dan beri komentar'), reply: tx('Your comment got everyone talking. Even my second account!', 'Komentarmu bikin semua orang mengobrol. Akun keduaku juga!'), me: ['phone', 'happy'], then: ['arms_up', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Rest under the tree', 'Istirahat di bawah pohon'), reply: tx('You put your phone away and just rested. I should try that too.', 'Kamu menyimpan HP-mu dan cuma beristirahat. Aku harus coba juga.'), me: ['stretch', 'calm'], then: ['think', 'smile'], gives: 'calm' },
  ] },
  { id: 'pearls', at: 'rooftop', who: 'imani', when: LATE, see: tx('Dressed for a gala', 'Memakai gaun gala'), them: ['model_stand', 'calm'], say: tx('The gala was yesterday. I wanted to wear this dress again. How does it look?', 'Galanya kemarin. Aku cuma ingin memakai gaun ini lagi. Bagaimana menurutmu?'), choices: [
    { label: tx('Compliment the dress', 'Puji gaunnya'), reply: tx('Thank you. You have good taste. Come and stand next to me.', 'Terima kasih. Seleramu bagus. Sini, berdiri di sebelahku.'), me: ['point', 'smug'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Post a photo of it', 'Foto dan posting'), reply: tx('You cut my shoes out of the photo. People like it. I don\'t.', 'Sepatuku terpotong di fotonya. Orang-orang suka. Aku tidak.'), me: ['phone', 'delighted'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'gadget', at: 'office', who: 'sol', when: ['Afternoon', 'Evening', 'Night'], see: tx('Alone in a meeting room', 'Sendirian di ruang rapat'), them: ['point', 'happy'], say: tx('I booked a meeting room to get more work done. It\'s just me. Want to join?', 'Gue booking ruang rapat biar produktif. Pesertanya cuma gue. Mau ikut?'), choices: [
    { label: tx('Join the meeting', 'Ikut rapatnya'), reply: tx('We talked about you and then had snacks. My best meeting ever.', 'Kita bahas lo, terus makan camilan. Rapat terbaik gue selama ini.'), me: ['salute', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Charge for your time', 'Tagih waktumu'), reply: tx('You sent me the bill before the meeting ended. Good business.', 'Tagihan lo masuk sebelum rapatnya selesai. Jago bisnis juga lo.'), me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'rage', at: 'mystery-van', who: 'rage-streamer', when: ['Evening', 'Night'], see: tx('Angry at a mystery box', 'Marah pada kotak misteri'), them: ['point', 'angry'], say: tx('I opened eleven boxes and got a common spoon every time! ELEVEN!', 'Gue buka sebelas kotak, isinya sendok biasa semua! SEBELAS!'), choices: [
    { label: tx('Say the spoons are nice', 'Bilang sendoknya bagus'), reply: tx('They do look nice as a set. Okay, I feel calmer now.', 'Emang bagus sih kalau jadi satu set. Oke, gue udah tenang.'), me: ['clap', 'happy'], then: ['think', 'calm'], bond: 'up', react: 'cheer' },
    { label: tx('Post Zed\'s outburst', 'Posting amukan Zed'), reply: tx('You posted me shouting at a box! Somebody already made a remix!', 'Lo posting gue neriakin kotak! Udah ada yang bikin remix-nya!'), me: ['phone', 'smug'], then: ['jump', 'angry'], bond: 'down', gives: 'followers' },
  ] },
];
