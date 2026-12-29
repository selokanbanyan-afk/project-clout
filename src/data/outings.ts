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
  item: { icon: 'style', name: tx('You keep it', 'Buat kamu') },
};

const DAY: DaySlot[] = ['Morning', 'Afternoon'];
const LATE: DaySlot[] = ['Evening', 'Night'];
const ANY: DaySlot[] = ['Morning', 'Afternoon', 'Evening', 'Night'];
const NOT_NIGHT: DaySlot[] = ['Morning', 'Afternoon', 'Evening'];

export const OUTINGS: OutingDef[] = [
  { id: 'jacket', at: 'thrift', who: 'felix', when: DAY, see: tx('Holding a jacket you want', 'Pegang jaket yang kamu mau'), them: ['show_product', 'smug'], say: tx('This jacket is older than me, and it\'s the only one they have.', 'Jaket ini lebih tua dari gue, dan cuma ada satu di toko.'), choices: [
    { label: tx('Let Felix have it', 'Biarin buat Felix'), reply: tx('You\'re the first person here who didn\'t fight me for something. Thank you.', 'Lo orang pertama di sini yang nggak rebutan sama gue. Makasih.'), me: ['clap', 'happy'], then: ['jacket_flip', 'delighted'], bond: 'up' },
    { label: tx('Buy it before Felix', 'Beli duluan sebelum Felix'), reply: tx('You ran past me and knocked over a mannequin. Fine, the jacket is yours.', 'Lo lari ngelewatin gue sampai manekin jatuh. Ya udah, jaketnya buat lo.'), me: ['fist_pump', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'plaid-flannel', pays: 20 },
  ] },
  { id: 'bench', at: 'park', who: 'june', when: NOT_NIGHT, see: tx('Sitting with a big picnic', 'Duduk dengan piknik besar'), them: ['hold', 'happy'], say: tx('I packed a picnic for eight people, but nobody came. Would you like an egg sandwich?', 'Aku bawa piknik buat delapan orang, tapi nggak ada yang datang. Mau roti isi telur?'), choices: [
    { label: tx('Eat with June', 'Makan bareng June'), reply: tx('You finished all eight portions! Next time I\'m packing for twelve.', 'Kamu habisin delapan porsi! Lain kali aku bikin buat dua belas orang.'), me: ['fist_pump', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Nap on the blanket', 'Tidur di tikarnya'), reply: tx('You slept for an hour with a bee on your knee. I saved you a sandwich.', 'Kamu tidur sejam, ada lebah nangkring di lututmu. Aku sisain satu roti buat kamu.'), me: ['stretch', 'calm'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'crane', at: 'shopping-mall', who: 'dae', when: ['Afternoon', 'Evening'], see: tx('Losing to a claw machine', 'Kalah lawan mesin capit'), them: ['think', 'angry'], say: tx('I\'ve spent forty dollars trying to win that bear, and I\'m not giving up.', 'Gue udah habis empat puluh dolar buat dapetin beruang itu, dan gue nggak mau nyerah.'), choices: [
    { label: tx('Pay for one more try', 'Bayarin sekali lagi'), reply: tx('I got it! You paid for the last try, so we get joint custody of the bear.', 'Dapet! Lo yang bayarin, jadi beruangnya kita asuh berdua.'), me: ['arms_up', 'delighted'], then: ['jump', 'delighted'], bond: 'up', pays: 5 },
    { label: tx('Film Dae losing', 'Rekam Dae kalah'), reply: tx('You posted a video of me losing to a machine? My rank will never recover.', 'Lo posting video gue kalah sama mesin? Hancur sudah harga diri gue.'), me: ['phone', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'spotter', at: 'gym', who: 'marcus', when: DAY, see: tx('Looking for a spotter', 'Cari teman angkat beban'), them: ['curlA', 'happy'], say: tx('Stand here and cheer while I lift, please. Be loud about it.', 'Berdiri di sini, semangatin gue pas angkat beban. Yang kenceng, ya.'), choices: [
    { label: tx('Cheer for Marcus', 'Semangatin Marcus'), reply: tx('New personal best! You\'re coming to every workout from now on.', 'Rekor baru! Mulai sekarang lo ikut tiap gue latihan.'), me: ['clap', 'delighted'], then: ['flex', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Use a treadmill instead', 'Pakai treadmill aja'), reply: tx('You walked two miles without checking your phone. It looked good for you.', 'Lo jalan tiga kilo tanpa ngecek HP. Kayaknya bagus buat lo.'), me: ['runA', 'calm'], then: ['shrug', 'calm'], gives: 'calm' },
  ] },
  { id: 'critic', at: 'restaurant', who: 'harsh-critic', when: LATE, see: tx('Frowning at a bowl of soup', 'Cemberut lihat semangkuk sup'), them: ['arms_crossed', 'bored'], say: tx('This soup tastes like nothing, so I don\'t know what to write in my review.', 'Sup ini nggak ada rasanya, jadi gue bingung mau nulis apa di review.'), choices: [
    { label: tx('Defend the soup', 'Bela supnya'), reply: tx('You argued with me about soup for nine minutes, and I enjoyed it. Sit down.', 'Lo debat soal sup sama gue sembilan menit, dan gue suka. Duduk sini.'), me: ['point', 'smug'], then: ['point', 'smug'], bond: 'up', react: 'argue' },
    { label: tx('Post what Hugo said', 'Posting kata-kata Hugo'), reply: tx('You posted my line about the soup before I could use it in my review.', 'Lo posting kalimat gue soal sup sebelum gue sempat pakai di review.'), me: ['phone', 'smug'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'mural', at: 'street', who: 'rio', when: ANY, see: tx('Painting a mural on a wall', 'Lagi bikin mural di tembok'), them: ['show_product', 'delighted'], say: tx('Does my mural look like the mayor, or does it look like a potato?', 'Mural gue mirip wali kota, atau malah mirip kentang?'), choices: [
    { label: tx('Say it\'s a potato', 'Bilang mirip kentang'), reply: tx('Ha, you\'re right! I\'ll just tell everyone it was always a potato.', 'Ha, bener! Gue bilang aja ke orang-orang kalau dari awal emang kentang.'), me: ['clap', 'delighted'], then: ['jump', 'delighted'], bond: 'up', react: 'laugh' },
    { label: tx('Pose in front of it', 'Pose di depannya'), reply: tx('Your elbow smudged the mayor\'s chin on the mural, but the photo looks great.', 'Sikut lo ngehapus dikit dagu wali kota di mural, tapi fotonya keren banget.'), me: ['model_stand', 'smug'], then: ['point', 'happy'], gives: 'followers' },
  ] },
  { id: 'queue', at: 'bakery', who: 'arjun', when: ['Morning'], see: tx('Looking at the last croissant', 'Lihatin croissant terakhir'), them: ['think', 'shocked'], say: tx('I took a night bus for this croissant, and there\'s only one left. What do we do?', 'Gue naik bus malam demi croissant ini, dan tinggal satu. Gimana dong?'), choices: [
    { label: tx('Buy it and share it', 'Beli dan bagi dua'), reply: tx('You gave me the bigger half! You\'re officially my favorite travel buddy.', 'Gue dikasih bagian yang lebih besar! Lo resmi jadi teman jalan favorit gue.'), me: ['peace', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', pays: 4 },
    { label: tx('Eat it yourself', 'Makan sendiri'), reply: tx('You ate it slowly while I watched. I sat on a bus for eleven hours for that.', 'Lo makan pelan-pelan di depan gue. Padahal gue sebelas jam di bus demi itu.'), me: ['hold', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'calm' },
  ] },
  { id: 'sketch', at: 'cafe', who: 'noor', when: NOT_NIGHT, see: tx('Drawing everyone in the room', 'Menggambar semua orang di ruangan'), them: ['read', 'calm'], say: tx('I\'m drawing you. Can you hold still for a few minutes?', 'Aku lagi gambar kamu. Bisa diam beberapa menit nggak?'), choices: [
    { label: tx('Hold still for the drawing', 'Diam buat digambar'), reply: tx('It\'s done, and you look calm and kind. Your nose only moved twice.', 'Udah jadi, kamu kelihatan tenang dan baik. Hidungmu cuma gerak dua kali.'), me: ['stand', 'calm'], then: ['show_product', 'delighted'], bond: 'up' },
    { label: tx('Ask to post the drawing', 'Minta izin posting gambarnya'), reply: tx('You can, but tag me and crop out the man with the muffin.', 'Boleh, tapi tag aku dan bapak yang bawa muffin di-crop ya.'), me: ['phone', 'happy'], then: ['shrug', 'smile'], gives: 'followers' },
  ] },
  { id: 'book', at: 'library', who: 'raven', when: ['Afternoon', 'Evening'], see: tx('Whispering near a bookshelf', 'Bisik-bisik dekat rak buku'), them: ['read', 'smile'], say: tx('This card says I borrowed this book in 1987, but I wasn\'t born yet.', 'Kata kartu ini aku pinjam bukunya tahun 1987, padahal aku belum lahir.'), choices: [
    { label: tx('Say you believe it', 'Bilang kamu percaya'), reply: tx('Thank you. Everyone else just laughs when I tell them.', 'Makasih. Yang lain cuma ketawa kalau aku cerita.'), me: ['think', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'listen' },
    { label: tx('Take a nap at the desk', 'Tidur sebentar di meja'), reply: tx('You fell asleep on an atlas. You looked like you needed the rest.', 'Kamu ketiduran di atas atlas. Kayaknya kamu emang butuh istirahat.'), me: ['stretch', 'asleep'], then: ['wave', 'smile'], gives: 'calm' },
  ] },
  { id: 'gallery', at: 'museum', who: 'hana', when: ['Morning', 'Afternoon', 'Evening'], see: tx('Looking at a white painting', 'Melihat lukisan putih'), them: ['think', 'calm'], say: tx('People think this painting is one white square, but there are two squares in it.', 'Orang kira lukisan ini cuma satu kotak putih, padahal ada dua kotak.'), choices: [
    { label: tx('Look closer with Hana', 'Lihat lebih dekat bareng Hana'), reply: tx('A third square! I\'ve been here nine times and I never saw it.', 'Kotak ketiga! Gue udah sembilan kali ke sini dan nggak pernah lihat.'), me: ['point', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Pose like a statue', 'Pose kayak patung'), reply: tx('A tour group thought you were art and took photos of you.', 'Rombongan tur ngira lo karya seni, terus mereka foto lo.'), me: ['model_stand', 'calm'], then: ['shrug', 'happy'], gives: 'followers' },
  ] },
  { id: 'suit', at: 'hotel-lobby', who: 'kofi', when: LATE, see: tx('Missing a jacket button', 'Kancing jasnya copot'), them: ['collar', 'upset'], say: tx('I lost a button and my gala starts in forty minutes. Do you have one I could use?', 'Kancing gue lepas, padahal gala mulai empat puluh menit lagi. Lo punya kancing?'), choices: [
    { label: tx('Give Kofi your button', 'Kasih kancingmu ke Kofi'), reply: tx('It doesn\'t match, but it works. Thank you, you saved my evening.', 'Warnanya beda, tapi bisa dipakai. Makasih, lo nyelametin malam gue.'), me: ['show_product', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: tx('Sell Kofi your button', 'Jual kancingmu ke Kofi'), reply: tx('Twenty-five dollars for a button is a lot, but I have no choice.', 'Dua puluh lima dolar buat satu kancing itu mahal, tapi gue nggak punya pilihan.'), me: ['finger_guns', 'smug'], then: ['shrug', 'bored'], bond: 'down', gives: 'cash' },
  ] },
  { id: 'film', at: 'cinema', who: 'ivy', when: LATE, see: tx('Watching a movie alone', 'Nonton film sendirian'), them: ['wave', 'smug'], say: tx('This is a horror movie about a bread box. I\'ve seen it six times. Want to watch it?', 'Ini film horor tentang kotak roti. Gue udah nonton enam kali. Mau ikut nonton?'), choices: [
    { label: tx('Watch it with Ivy', 'Nonton bareng Ivy'), reply: tx('You screamed at the bread knife! That\'s my favorite scene.', 'Lo teriak pas pisau rotinya keluar! Itu adegan favorit gue.'), me: ['clap', 'shocked'], then: ['fist_pump', 'delighted'], bond: 'up', pays: 9 },
    { label: tx('Joke about it out loud', 'Ngelawak keras-keras soal filmnya'), reply: tx('Other people laughed at your jokes, but I was trying to watch the movie.', 'Orang lain ketawa, tapi gue lagi mau nonton filmnya.'), me: ['point', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'slice', at: 'pizza-place', who: 'joke-thief', when: ['Afternoon', 'Evening', 'Night'], see: tx('Laughing at an empty table', 'Ketawa di meja kosong'), them: ['clap', 'delighted'], say: tx('Hey, tell me a joke! I promise I won\'t use it in my videos.', 'Eh, kasih gue lawakan dong! Janji nggak gue pakai di video.'), choices: [
    { label: tx('Tell a bad joke', 'Kasih lawakan garing'), reply: tx('That was terrible, and I like it. Can I use it in a video?', 'Garing banget, tapi gue suka. Boleh gue pakai di video?'), me: ['shrug', 'happy'], then: ['jump', 'delighted'], bond: 'up' },
    { label: tx('Charge for the joke', 'Minta bayaran buat lawakannya'), reply: tx('Nobody has ever made me pay for a joke before, but okay.', 'Belum pernah ada yang minta gue bayar lawakan, tapi oke deh.'), me: ['finger_guns', 'smug'], then: ['hand_on_neck', 'upset'], gives: 'cash' },
  ] },
  { id: 'keyboard', at: 'electronics-store', who: 'nova', when: DAY, see: tx('Trying out keyboards', 'Nyobain keyboard'), them: ['chin_up', 'smug'], say: tx('One of these sounds like rain and one sounds like coins. Guess which one I\'m buying.', 'Yang satu bunyinya kayak hujan, yang satu kayak koin. Tebak gue beli yang mana.'), choices: [
    { label: tx('Tease Nova\'s typing', 'Godain ketikan Nova'), reply: tx('Ha, my typing really is bad! You should say that on my stream.', 'Ha, ketikan gue emang parah! Lo harus bilang itu pas gue live.'), me: ['finger_guns', 'wink'], then: ['finger_guns', 'delighted'], bond: 'up', react: 'tease' },
    { label: tx('Wave at Nova\'s stream', 'Dadah ke live Nova'), reply: tx('My viewers asked who you were, and some of them followed you.', 'Penonton gue nanya lo siapa, dan sebagian langsung follow lo.'), me: ['wave', 'delighted'], then: ['shrug', 'bored'], gives: 'followers' },
  ] },
  { id: 'surf', at: 'beach', who: 'lena', when: NOT_NIGHT, see: tx('Exercising by the sea', 'Olahraga di pinggir laut'), them: ['runA', 'delighted'], say: tx('Lunges by the sea! Only two hundred to go, come join me!', 'Lunges di pinggir laut! Tinggal dua ratus lagi, ayo ikut!'), choices: [
    { label: tx('Do lunges with Lena', 'Ikut lunges bareng Lena'), reply: tx('You fell twice and kept going! I\'m really proud of you!', 'Lo jatuh dua kali tapi tetap lanjut! Gue bangga banget!'), me: ['runA', 'happy'], then: ['fist_pump', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Lie down on the sand', 'Rebahan di pasir'), reply: tx('You look relaxed down there! I\'ll finish my lunges without you.', 'Lo kelihatan santai di situ! Gue lanjut lunges sendiri ya.'), me: ['stretch', 'calm'], then: ['shrug', 'happy'], gives: 'calm' },
  ] },
  { id: 'postcard', at: 'waterfront', who: 'otto', when: ANY, see: tx('Writing a postcard', 'Menulis kartu pos'), them: ['read', 'calm'], say: tx('I write one postcard from every town. This one is for a pigeon. How should I end it?', 'Aku nulis satu kartu pos dari tiap kota. Ini buat seekor merpati. Enaknya ditutup gimana?'), choices: [
    { label: tx('Help write the ending', 'Bantu tulis penutupnya'), reply: tx('That\'s a beautiful ending. The pigeon will be very moved.', 'Penutupnya bagus banget. Merpatinya pasti terharu.'), me: ['think', 'smile'], then: ['heart_hands', 'smile'], bond: 'up', react: 'listen' },
    { label: tx('Look at the water', 'Nikmati pemandangannya'), reply: tx('We sat for an hour without a word. That\'s going on my next postcard.', 'Kita duduk sejam tanpa ngomong. Ini bakal aku tulis di kartu pos berikutnya.'), me: ['hands_in_pockets', 'calm'], then: ['hands_in_pockets', 'smile'], gives: 'calm' },
  ] },
  { id: 'dumplings', at: 'night-market', who: 'cruz', when: LATE, see: tx('Carrying sixty dumplings', 'Bawa enam puluh pangsit'), them: ['tray', 'delighted'], say: tx('My grandma ordered sixty dumplings for me by phone. She\'s still on the line, say hi!', 'Nenek gue pesenin enam puluh pangsit lewat telepon. Dia masih nyambung, sapa dong!'), choices: [
    { label: tx('Say hi to the grandma', 'Sapa neneknya'), reply: tx('She likes you! She also told me to make you eat something.', 'Dia suka sama lo! Dia juga nyuruh gue kasih lo makan.'), me: ['wave', 'delighted'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Sell twenty dumplings', 'Jual dua puluh pangsit'), reply: tx('We sold them all. My grandma heard it and wants some of the money.', 'Laku semua. Nenek gue dengar, dan dia minta bagian uangnya.'), me: ['show_product', 'smug'], then: ['shrug', 'shocked'], gives: 'cash' },
  ] },
  { id: 'glitter', at: 'boutique', who: 'kiki', when: ['Afternoon', 'Evening'], see: tx('Covered in glitter', 'Penuh glitter'), them: ['arms_up', 'delighted'], say: tx('I dropped a whole jar of glitter on myself. How do I look?', 'Gue ketumpahan satu toples glitter. Gimana penampilan gue?'), choices: [
    { label: tx('Say Kiki looks great', 'Bilang Kiki keren'), reply: tx('Thank you! That\'s the nicest thing anyone has said to me today.', 'Makasih! Itu hal terbaik yang gue dengar hari ini.'), me: ['clap', 'delighted'], then: ['blow_kiss', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Take Kiki\'s sunglasses', 'Ambil kacamata Kiki'), reply: tx('You said you\'d borrow them, but I saw you put them in your bag.', 'Katanya cuma pinjam, tapi gue lihat lo masukin ke tas.'), me: ['shades_down', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'tinted-shades' },
  ] },
  { id: 'sneakers', at: 'stores', who: 'theo', when: DAY, see: tx('Waiting in a long line', 'Antre di barisan panjang'), them: ['hands_in_pockets', 'asleep'], say: tx('I\'ve been in line since 4 a.m., and nobody here knows what they\'re selling.', 'Gue antre dari jam 4 pagi, dan nggak ada yang tahu ini jual apa.'), choices: [
    { label: tx('Hold Theo\'s place in line', 'Jagain antrean Theo'), reply: tx('Thanks for holding my spot! They were selling sponges, so I bought six.', 'Makasih udah jagain tempat gue! Ternyata jual spons, jadi gue beli enam.'), me: ['power_stance', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: tx('Sell your place in line', 'Jual tempat antremu'), reply: tx('You were in line for two minutes and already made money from it?', 'Lo baru antre dua menit dan udah dapet duit dari situ?'), me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'flowers', at: 'florist', who: 'priya', when: ['Morning', 'Afternoon'], see: tx('Talking to a fern', 'Ngobrol sama pakis'), them: ['point', 'pout'], say: tx('This fern wilts when I leave and stands up when I come back. What should I do?', 'Pakis ini layu kalau aku pergi dan segar lagi kalau aku balik. Aku harus gimana?'), choices: [
    { label: tx('Talk sternly to the fern', 'Tegur pakisnya'), reply: tx('It stood right up, like it was in trouble! Teach me that voice.', 'Dia langsung tegak, kayak takut dimarahin! Ajarin aku nada itu dong.'), me: ['point', 'angry'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Smell the flowers', 'Cium bunga-bunganya'), reply: tx('You sneezed on the wedding flowers, but you look much calmer now.', 'Kamu bersin ke bunga nikahan, tapi sekarang kamu kelihatan lebih tenang.'), me: ['stretch', 'happy'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'snack', at: 'convenience-store', who: 'brian', when: ANY, see: tx('Choosing between two bags of chips', 'Bingung milih keripik'), them: ['show_product', 'delighted'], say: tx('I can\'t decide between these two bags of chips. Can you help me taste them?', 'Aku bingung milih satu dari dua keripik ini. Bisa bantu cicipin nggak?'), choices: [
    { label: tx('Taste them with Brian', 'Cicipin bareng Brian'), reply: tx('We picked the same one! I\'m still buying both, though.', 'Pilihan kita sama! Tapi tetap aku beli dua-duanya sih.'), me: ['fist_pump', 'happy'], then: ['jump', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Post about the chips', 'Posting soal keripiknya'), reply: tx('Four hundred people are arguing about chips under your post!', 'Ada empat ratus orang debat soal keripik di post-mu!'), me: ['phone', 'happy'], then: ['clap', 'delighted'], gives: 'followers' },
  ] },
  { id: 'stage', at: 'cafe-terrace', who: 'sam', when: ['Morning', 'Evening'], see: tx('Telling jokes to a chair', 'Latihan komedi di depan kursi'), them: ['point', 'smile'], say: tx('This chair has heard all my jokes. Can I try one on you?', 'Kursi ini udah hafal semua lawakanku. Boleh aku coba satu ke kamu?'), choices: [
    { label: tx('Buy a coffee and laugh', 'Beli kopi dan ketawa'), reply: tx('You laughed at the right moment! The chair never does that.', 'Kamu ketawa di saat yang pas! Kursinya nggak pernah begitu.'), me: ['clap', 'delighted'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'laugh', pays: 4 },
    { label: tx('Film the bad jokes', 'Rekam lawakan garingnya'), reply: tx('You posted me telling jokes to a chair. People are laughing, but at me.', 'Kamu posting aku ngelawak ke kursi. Orang ketawa, tapi ngetawain aku.'), me: ['arms_crossed', 'smug'], then: ['shrug', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'map', at: 'garden', who: 'wren', when: DAY, see: tx('Lost in a small garden', 'Tersesat di taman kecil'), them: ['read', 'shocked'], say: tx('I\'ve crossed mountains, but I can\'t find the gate in this small garden.', 'Aku pernah nyebrang gunung, tapi nggak nemu pintu keluar taman kecil ini.'), choices: [
    { label: tx('Look for the gate together', 'Cari pintunya bareng'), reply: tx('An hour of looking and still no gate, but we found a really nice bench.', 'Sejam nyari, pintunya tetap nggak ketemu, tapi kita nemu bangku yang enak banget.'), me: ['shrug', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Charge for showing the way', 'Minta bayaran nunjukin jalan'), reply: tx('The gate was right behind me, but I\'ll still pay you.', 'Pintunya ternyata tepat di belakangku, tapi tetap aku bayar.'), me: ['point', 'smug'], then: ['hand_on_neck', 'smile'], gives: 'cash' },
  ] },
  { id: 'sprint', at: 'public-park', who: 'tori', when: NOT_NIGHT, see: tx('Racing a dog', 'Balapan sama anjing'), them: ['runA', 'delighted'], say: tx('This dog is faster than me! Can you be on my team?', 'Anjing ini lebih cepat dari gue! Mau masuk tim gue nggak?'), choices: [
    { label: tx('Run on Tori\'s team', 'Lari di tim Tori'), reply: tx('The dog took our baton and won, but that was so much fun!', 'Tongkat kita direbut anjing itu, terus dia yang menang, tapi seru banget!'), me: ['runA', 'delighted'], then: ['arms_up', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Bet money on the dog', 'Pasang taruhan buat anjingnya'), reply: tx('You bet on the dog and won money? You were supposed to cheer for me.', 'Lo taruhan buat anjingnya dan menang? Harusnya lo dukung gue.'), me: ['fist_pump', 'smug'], then: ['hips', 'pout'], gives: 'cash' },
  ] },
  { id: 'afk', at: 'city-park', who: 'ash', when: ['Evening', 'Night'], see: tx('Streaming to twelve viewers', 'Live dengan dua belas penonton'), them: ['phone', 'upset'], say: tx('I only have twelve viewers tonight, and one of them is my own second account.', 'Penontonku malam ini cuma dua belas, dan satu di antaranya akunku sendiri.'), choices: [
    { label: tx('Watch and leave a comment', 'Nonton dan kasih komentar'), reply: tx('Your comment got everyone talking, even my second account!', 'Komentarmu bikin semua orang ngobrol, termasuk akunku yang satunya!'), me: ['phone', 'happy'], then: ['arms_up', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Rest under the tree', 'Istirahat di bawah pohon'), reply: tx('You put your phone away and just rested. I should try that too.', 'Kamu simpan HP dan istirahat aja. Aku harus coba juga.'), me: ['stretch', 'calm'], then: ['think', 'smile'], gives: 'calm' },
  ] },
  { id: 'pearls', at: 'rooftop', who: 'imani', when: LATE, see: tx('Dressed for a gala', 'Pakai gaun pesta gala'), them: ['model_stand', 'calm'], say: tx('The gala was yesterday, but I wanted to wear this dress again. How does it look?', 'Galanya kemarin, tapi gue pengen pakai gaun ini lagi. Gimana menurut lo?'), choices: [
    { label: tx('Compliment the dress', 'Puji gaunnya'), reply: tx('Thank you. You have good taste, so come and stand next to me.', 'Makasih. Selera lo bagus, sini berdiri di sebelah gue.'), me: ['point', 'smug'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Take a photo and post it', 'Foto dan posting'), reply: tx('You cut my shoes out of the photo. People like it, but I don\'t.', 'Sepatu gue kepotong di fotonya. Orang-orang suka, tapi gue nggak.'), me: ['phone', 'delighted'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'gadget', at: 'office', who: 'sol', when: ['Afternoon', 'Evening', 'Night'], see: tx('Alone in a meeting room', 'Sendirian di ruang rapat'), them: ['point', 'happy'], say: tx('I booked a meeting room so I\'d get more work done. Want to join the meeting?', 'Gue booking ruang rapat biar lebih produktif. Mau ikut rapatnya?'), choices: [
    { label: tx('Join the meeting', 'Ikut rapatnya'), reply: tx('We talked about you and then had snacks. That was my best meeting ever.', 'Kita bahas lo terus makan camilan. Itu rapat terbaik gue.'), me: ['salute', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Charge for your time', 'Tagih waktumu'), reply: tx('You sent me the bill before the meeting ended. That\'s good business.', 'Tagihannya lo kirim sebelum rapat selesai. Jago bisnis lo.'), me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'rage', at: 'mystery-van', who: 'rage-streamer', when: ['Evening', 'Night'], see: tx('Angry at a mystery box', 'Marah ke kotak misteri'), them: ['point', 'angry'], say: tx('I opened eleven boxes and got a common spoon every time! I\'m so angry!', 'Gue buka sebelas kotak dan dapat sendok biasa terus! Kesel banget gue!'), choices: [
    { label: tx('Say the spoons are nice', 'Bilang sendoknya bagus'), reply: tx('They do look nice as a set. Okay, I feel calmer now.', 'Emang bagus sih kalau jadi satu set. Oke, gue udah tenang.'), me: ['clap', 'happy'], then: ['think', 'calm'], bond: 'up', react: 'cheer' },
    { label: tx('Post Zed\'s outburst', 'Posting Zed ngamuk'), reply: tx('You posted me shouting at a box, and somebody already made a remix!', 'Lo posting gue neriakin kotak, dan udah ada yang bikin remix-nya!'), me: ['phone', 'smug'], then: ['jump', 'angry'], bond: 'down', gives: 'followers' },
  ] },
];
