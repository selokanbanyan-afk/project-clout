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
  { id: 'jacket', at: 'thrift', who: 'felix', when: DAY, see: tx('Holding a jacket you want', 'Memegang jaket yang kamu mau'), them: ['show_product', 'smug'], say: tx('I really like this jacket, but there\'s only one left.', 'Aku suka banget jaket ini, tapi tinggal satu.'), choices: [
    { label: tx('Let Felix have it', 'Relakan untuk Felix'), reply: tx('Really? Thank you! I\'ve been looking for one like this.', 'Beneran? Makasih! Aku udah lama cari yang kayak gini.'), me: ['clap', 'happy'], then: ['jacket_flip', 'delighted'], bond: 'up' },
    { label: tx('Buy it yourself', 'Beli untukmu sendiri'), reply: tx('Oh. I saw it first, but okay. You can have it.', 'Oh. Padahal aku duluan yang lihat. Ya udah, buat kamu aja.'), me: ['fist_pump', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'plaid-flannel', pays: 20 },
  ] },
  { id: 'bench', at: 'park', who: 'june', when: NOT_NIGHT, see: tx('Sitting with a big picnic', 'Duduk dengan bekal piknik besar'), them: ['hold', 'happy'], say: tx('I made too much food. Want to eat with me?', 'Aku bikin makanan kebanyakan. Mau makan bareng?'), choices: [
    { label: tx('Eat with June', 'Makan bersama June'), reply: tx('I\'m glad you like it! I\'ll make more next time.', 'Senang deh kamu suka! Lain kali aku bikin lagi, ya.'), me: ['fist_pump', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Nap on the blanket', 'Tidur di atas tikarnya'), reply: tx('You slept for an hour! I saved you a sandwich.', 'Kamu tidur sejam! Aku sisain roti isi buat kamu.'), me: ['stretch', 'calm'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'crane', at: 'shopping-mall', who: 'dae', when: ['Afternoon', 'Evening'], see: tx('Losing to a claw machine', 'Kalah dari mesin capit'), them: ['think', 'angry'], say: tx('I really want that bear. I\'ve already tried ten times.', 'Gue pengin banget boneka beruang itu. Udah nyoba sepuluh kali, nih.'), choices: [
    { label: tx('Pay for another try', 'Bayar satu kali lagi'), reply: tx('We got it! Thank you so much!', 'Dapat! Makasih banyak, ya!'), me: ['arms_up', 'delighted'], then: ['jump', 'delighted'], bond: 'up', pays: 5 },
    { label: tx('Film Dae losing', 'Rekam kekalahan Dae'), reply: tx('You posted that? Come on, that\'s embarrassing.', 'Lo posting itu? Ih, gue malu, tahu.'), me: ['phone', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'spotter', at: 'gym', who: 'marcus', when: DAY, see: tx('Looking for a gym buddy', 'Mencari teman angkat beban'), them: ['curlA', 'happy'], say: tx('I want to try a heavier weight. Can you stay here and cheer me on?', 'Gue mau coba beban yang lebih berat. Bisa temenin sambil semangatin gue?'), choices: [
    { label: tx('Cheer for Marcus', 'Semangati Marcus'), reply: tx('I did it! Thanks, that really helped.', 'Gue berhasil! Makasih, ngebantu banget.'), me: ['clap', 'delighted'], then: ['flex', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Use the treadmill instead', 'Pakai treadmill saja'), reply: tx('That\'s okay. You look more relaxed after your run.', 'Nggak apa-apa. Habis lari lo kelihatan lebih santai.'), me: ['runA', 'calm'], then: ['shrug', 'calm'], gives: 'calm' },
  ] },
  { id: 'critic', at: 'restaurant', who: 'harsh-critic', when: LATE, see: tx('Frowning at a bowl of soup', 'Cemberut di depan semangkuk sup'), them: ['arms_crossed', 'bored'], say: tx('This soup has no taste. Don\'t order it.', 'Sup ini nggak ada rasanya. Jangan pesan, deh.'), choices: [
    { label: tx('Defend the soup', 'Bela supnya'), reply: tx('You really like it? Okay, let me try it again. Sit with me.', 'Lo beneran suka? Oke, gue coba lagi. Duduk sini.'), me: ['point', 'smug'], then: ['point', 'smug'], bond: 'up', react: 'argue' },
    { label: tx('Post what Hugo said', 'Posting ucapan Hugo'), reply: tx('You posted that? I said it to you, not to everyone.', 'Lo posting itu? Gue ngomongnya ke lo, bukan ke semua orang.'), me: ['phone', 'smug'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'mural', at: 'street', who: 'rio', when: ANY, see: tx('Painting a mural on a wall', 'Melukis mural di tembok'), them: ['show_product', 'delighted'], say: tx('I\'m painting the mayor. Does it look right to you?', 'Gue lagi ngelukis wali kota. Menurut lo mirip nggak?'), choices: [
    { label: tx('Laugh and say no', 'Tertawa dan bilang tidak'), reply: tx('Ha, I knew it! It\'s the nose, right?', 'Haha, tuh kan! Hidungnya, ya?'), me: ['clap', 'delighted'], then: ['jump', 'delighted'], bond: 'up', react: 'laugh' },
    { label: tx('Pose beside it', 'Berpose di sebelahnya'), reply: tx('Great photo! Tag me when you post it, okay?', 'Fotonya bagus! Kalau diposting, tag gue, ya.'), me: ['model_stand', 'smug'], then: ['point', 'happy'], gives: 'followers' },
  ] },
  { id: 'queue', at: 'bakery', who: 'arjun', when: ['Morning'], see: tx('Looking at the last croissant', 'Menatap croissant terakhir'), them: ['think', 'shocked'], say: tx('There\'s only one croissant left, and I came here just for that.', 'Croissant-nya tinggal satu, padahal aku ke sini cuma buat itu.'), choices: [
    { label: tx('Buy it and share', 'Beli dan bagi dua'), reply: tx('Thank you! You didn\'t have to give me half.', 'Makasih! Padahal kamu nggak perlu bagi ke aku.'), me: ['peace', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', pays: 4 },
    { label: tx('Eat it yourself', 'Makan sendiri'), reply: tx('Oh. I waited in line for an hour for that.', 'Oh. Padahal aku antre sejam buat itu.'), me: ['hold', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'calm' },
  ] },
  { id: 'sketch', at: 'cafe', who: 'noor', when: NOT_NIGHT, see: tx('Drawing everyone in the room', 'Menggambar semua orang di ruangan'), them: ['read', 'calm'], say: tx('I\'m drawing you. Can you sit still for a few minutes?', 'Aku lagi gambar kamu. Bisa diam beberapa menit nggak?'), choices: [
    { label: tx('Sit still', 'Duduk diam'), reply: tx('It\'s done! I really like how it turned out.', 'Udah jadi! Aku suka banget hasilnya.'), me: ['stand', 'calm'], then: ['show_product', 'delighted'], bond: 'up' },
    { label: tx('Ask to post it', 'Minta izin posting gambarnya'), reply: tx('Sure! Just tag me, please.', 'Boleh! Tag aku aja, ya.'), me: ['phone', 'happy'], then: ['shrug', 'smile'], gives: 'followers' },
  ] },
  { id: 'book', at: 'library', who: 'raven', when: ['Afternoon', 'Evening'], see: tx('Reading by the bookshelf', 'Membaca di dekat rak buku'), them: ['read', 'smile'], say: tx('This is my favorite ghost story. I\'ve read it three times.', 'Ini cerita hantu favoritku. Aku udah baca tiga kali.'), choices: [
    { label: tx('Ask about the story', 'Tanya soal ceritanya'), reply: tx('Thanks for asking! Nobody ever wants to hear about it.', 'Makasih udah nanya! Biasanya nggak ada yang mau dengar.'), me: ['think', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'listen' },
    { label: tx('Nap at the desk', 'Tidur sebentar di meja'), reply: tx('You fell asleep. You looked tired, so I didn\'t wake you.', 'Kamu ketiduran. Kelihatannya capek, jadi nggak aku bangunin.'), me: ['stretch', 'asleep'], then: ['wave', 'smile'], gives: 'calm' },
  ] },
  { id: 'gallery', at: 'museum', who: 'hana', when: ['Morning', 'Afternoon', 'Evening'], see: tx('Looking at a white painting', 'Melihat lukisan putih'), them: ['think', 'calm'], say: tx('I don\'t get this painting. It\'s just white.', 'Gue nggak ngerti lukisan ini. Cuma putih doang.'), choices: [
    { label: tx('Look closer with Hana', 'Lihat lebih dekat bersama Hana'), reply: tx('Oh, there\'s a small square there! I didn\'t see that.', 'Oh, ada kotak kecil di situ! Tadi gue nggak lihat.'), me: ['point', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Pose like a statue', 'Berpose seperti patung'), reply: tx('People took photos of you! You were really good at that.', 'Lo difoto orang-orang! Lo jago juga, ya.'), me: ['model_stand', 'calm'], then: ['shrug', 'happy'], gives: 'followers' },
  ] },
  { id: 'suit', at: 'hotel-lobby', who: 'kofi', when: LATE, see: tx('Missing a jacket button', 'Kehilangan kancing jas'), them: ['collar', 'upset'], say: tx('My button fell off, and my event starts soon. Do you have one?', 'Kancingku lepas, padahal acaraku bentar lagi mulai. Kamu punya kancing?'), choices: [
    { label: tx('Give Kofi your button', 'Beri Kofi kancingmu'), reply: tx('Thank you so much! You really saved me tonight.', 'Makasih banyak! Kamu nolong banget malam ini.'), me: ['show_product', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: tx('Sell Kofi your button', 'Jual kancingmu ke Kofi'), reply: tx('Twenty-five dollars? Okay, I don\'t have a choice.', 'Dua puluh lima dolar? Ya udah, aku nggak punya pilihan.'), me: ['finger_guns', 'smug'], then: ['shrug', 'bored'], bond: 'down', gives: 'cash' },
  ] },
  { id: 'film', at: 'cinema', who: 'ivy', when: LATE, see: tx('Watching a movie alone', 'Menonton film sendirian'), them: ['wave', 'smug'], say: tx('I\'ve seen this movie before, and it\'s really good. Want to watch it with me?', 'Gue udah pernah nonton film ini, bagus banget. Mau nonton bareng?'), choices: [
    { label: tx('Watch it with Ivy', 'Tonton bersama Ivy'), reply: tx('That was fun! You screamed so loud at the end.', 'Seru, ya! Lo teriaknya kencang banget pas akhir.'), me: ['clap', 'shocked'], then: ['fist_pump', 'delighted'], bond: 'up', pays: 9 },
    { label: tx('Joke during the movie', 'Bercanda sambil menonton'), reply: tx('Everyone laughed, but I was trying to watch the movie.', 'Semua orang ketawa, tapi gue kan pengin nonton filmnya.'), me: ['point', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'slice', at: 'pizza-place', who: 'joke-thief', when: ['Afternoon', 'Evening', 'Night'], see: tx('Eating pizza alone', 'Makan pizza sendirian'), them: ['clap', 'delighted'], say: tx('I need a new joke for my video. Do you have one?', 'Gue butuh lawakan baru buat video gue. Lo punya nggak?'), choices: [
    { label: tx('Tell a bad joke', 'Ceritakan lelucon garing'), reply: tx('Ha! That\'s so bad, I love it. Can I use it?', 'Haha! Garing banget, gue suka. Boleh gue pakai?'), me: ['shrug', 'happy'], then: ['jump', 'delighted'], bond: 'up' },
    { label: tx('Ask to be paid', 'Minta bayaran'), reply: tx('You want money for a joke? Okay, I guess that\'s fair.', 'Lawakan aja bayar? Oke deh, adil sih.'), me: ['finger_guns', 'smug'], then: ['hand_on_neck', 'upset'], gives: 'cash' },
  ] },
  { id: 'keyboard', at: 'electronics-store', who: 'nova', when: DAY, see: tx('Trying out keyboards', 'Mencoba keyboard'), them: ['chin_up', 'smug'], say: tx('I\'m live right now. Which keyboard sounds better to you?', 'Gue lagi live, nih. Menurut lo keyboard mana yang suaranya lebih enak?'), choices: [
    { label: tx('Tease Nova\'s typing', 'Ledek ketikan Nova'), reply: tx('Ha, yeah, I type really loud. My viewers say that too.', 'Haha, iya, ketikan gue berisik. Penonton gue juga bilang gitu.'), me: ['finger_guns', 'wink'], then: ['finger_guns', 'delighted'], bond: 'up', react: 'tease' },
    { label: tx('Wave at Nova\'s stream', 'Lambaikan tangan ke live Nova'), reply: tx('My viewers liked you. Some of them followed you.', 'Penonton gue suka sama lo. Ada yang langsung follow lo.'), me: ['wave', 'delighted'], then: ['shrug', 'bored'], gives: 'followers' },
  ] },
  { id: 'surf', at: 'beach', who: 'lena', when: NOT_NIGHT, see: tx('Exercising by the sea', 'Olahraga di tepi laut'), them: ['runA', 'delighted'], say: tx('I\'m working out by the sea today! Want to join me?', 'Hari ini aku olahraga di pinggir laut! Mau ikut?'), choices: [
    { label: tx('Work out with Lena', 'Olahraga bersama Lena'), reply: tx('You did great! Let\'s do this again tomorrow!', 'Kamu hebat! Besok kita olahraga lagi, yuk!'), me: ['runA', 'happy'], then: ['fist_pump', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Lie on the sand', 'Berbaring di pasir'), reply: tx('You look so relaxed! I\'ll finish my workout first.', 'Kamu kelihatan santai banget! Aku lanjut olahraga dulu, ya.'), me: ['stretch', 'calm'], then: ['shrug', 'happy'], gives: 'calm' },
  ] },
  { id: 'postcard', at: 'waterfront', who: 'otto', when: ANY, see: tx('Writing a postcard', 'Menulis kartu pos'), them: ['read', 'calm'], say: tx('I\'m writing a postcard to my sister, but I don\'t know how to end it.', 'Aku lagi nulis kartu pos buat kakakku, tapi bingung nutupnya gimana.'), choices: [
    { label: tx('Help write the ending', 'Bantu tulis penutupnya'), reply: tx('That\'s really nice. She\'ll love it. Thank you.', 'Bagus banget. Dia pasti suka. Makasih, ya.'), me: ['think', 'smile'], then: ['heart_hands', 'smile'], bond: 'up', react: 'listen' },
    { label: tx('Look at the water', 'Nikmati pemandangannya'), reply: tx('It\'s nice to just sit here with someone.', 'Enak ya, duduk di sini ada temannya.'), me: ['hands_in_pockets', 'calm'], then: ['hands_in_pockets', 'smile'], gives: 'calm' },
  ] },
  { id: 'dumplings', at: 'night-market', who: 'cruz', when: LATE, see: tx('Carrying sixty dumplings', 'Membawa enam puluh pangsit'), them: ['tray', 'delighted'], say: tx('My grandma made us sixty dumplings! She\'s on the phone, say hi!', 'Nenekku bikinin kita enam puluh pangsit! Ini lagi telepon, sapa, dong!'), choices: [
    { label: tx('Say hi to Grandma', 'Sapa neneknya'), reply: tx('She likes you! She says you should eat more.', 'Nenek suka sama kamu! Katanya kamu harus makan yang banyak.'), me: ['wave', 'delighted'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Sell twenty dumplings', 'Jual dua puluh pangsit'), reply: tx('They all sold! I should give my grandma some of the money.', 'Laku semua! Sebagian uangnya harus aku kasih ke Nenek.'), me: ['show_product', 'smug'], then: ['shrug', 'shocked'], gives: 'cash' },
  ] },
  { id: 'glitter', at: 'boutique', who: 'kiki', when: ['Afternoon', 'Evening'], see: tx('Covered in glitter', 'Penuh glitter'), them: ['arms_up', 'delighted'], say: tx('I spilled glitter all over myself. Does it look bad?', 'Gue ketumpahan glitter. Kelihatan jelek nggak?'), choices: [
    { label: tx('Say Kiki looks great', 'Bilang Kiki terlihat keren'), reply: tx('Aww, thank you! I was so embarrassed.', 'Aww, makasih! Tadi gue malu banget.'), me: ['clap', 'delighted'], then: ['blow_kiss', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Take Kiki\'s sunglasses', 'Ambil kacamata Kiki'), reply: tx('Hey, those are mine! That\'s not nice.', 'Eh, itu kan punya gue! Kok lo gitu, sih?'), me: ['shades_down', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'tinted-shades' },
  ] },
  { id: 'sneakers', at: 'stores', who: 'theo', when: DAY, see: tx('Waiting in a long line', 'Menunggu di antrean panjang'), them: ['hands_in_pockets', 'asleep'], say: tx('I\'ve been in line since 4 a.m. Can you hold my spot for a minute?', 'Gue antre dari jam 4 pagi. Bisa jagain tempat gue sebentar?'), choices: [
    { label: tx('Hold Theo\'s spot', 'Jaga tempat antre Theo'), reply: tx('Thanks! I really needed to go to the bathroom.', 'Makasih! Gue udah kebelet banget dari tadi.'), me: ['power_stance', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: tx('Sell your own spot', 'Jual tempat antremu'), reply: tx('You sold your spot? You just got here!', 'Lo jual tempat lo? Kan baru aja datang!'), me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'flowers', at: 'florist', who: 'priya', when: ['Morning', 'Afternoon'], see: tx('Looking at a dry plant', 'Melihat tanaman yang layu'), them: ['point', 'pout'], say: tx('This plant keeps drying out. I don\'t know what to do.', 'Tanaman ini layu terus. Aku bingung harus gimana.'), choices: [
    { label: tx('Say it needs water', 'Bilang tanamannya kurang air'), reply: tx('Okay, I\'ll water it more often. Thanks for helping me!', 'Oke, nanti aku siram lebih sering. Makasih, ya!'), me: ['point', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Smell the flowers', 'Hirup wangi bunganya'), reply: tx('They smell nice, right? You look more relaxed now.', 'Wangi, kan? Sekarang kamu kelihatan lebih santai.'), me: ['stretch', 'happy'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'snack', at: 'convenience-store', who: 'brian', when: ANY, see: tx('Choosing between two bags of chips', 'Bingung memilih keripik'), them: ['show_product', 'delighted'], say: tx('I can\'t choose between these chips. Want to try them with me?', 'Aku bingung pilih keripik yang mana. Mau cobain bareng aku?'), choices: [
    { label: tx('Taste them with Brian', 'Cicipi bersama Brian'), reply: tx('We like the same one! Okay, let\'s get it.', 'Kita suka yang sama! Oke, beli yang ini aja.'), me: ['fist_pump', 'happy'], then: ['jump', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Post about the chips', 'Posting soal keripiknya'), reply: tx('Your post is getting so many comments! People love chips!', 'Post-mu banyak banget komentarnya! Orang-orang suka keripik, ya!'), me: ['phone', 'happy'], then: ['clap', 'delighted'], gives: 'followers' },
  ] },
  { id: 'stage', at: 'cafe-terrace', who: 'sam', when: ['Morning', 'Evening'], see: tx('Practicing jokes alone', 'Latihan melawak sendirian'), them: ['point', 'smile'], say: tx('I\'m practicing my jokes for a show. Can I tell you one?', 'Aku lagi latihan melawak buat tampil. Boleh aku coba satu ke kamu?'), choices: [
    { label: tx('Buy coffee and laugh', 'Beli kopi dan tertawa'), reply: tx('You laughed! Thank you, I was so nervous.', 'Kamu ketawa! Makasih, tadi aku gugup banget.'), me: ['clap', 'delighted'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'laugh', pays: 4 },
    { label: tx('Film the bad jokes', 'Rekam lelucon garingnya'), reply: tx('You posted that? I wasn\'t ready yet. I wish you\'d asked me.', 'Kamu posting itu? Aku kan belum siap. Harusnya kamu tanya dulu.'), me: ['arms_crossed', 'smug'], then: ['shrug', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'map', at: 'garden', who: 'wren', when: DAY, see: tx('Lost in a small garden', 'Tersesat di taman kecil'), them: ['read', 'shocked'], say: tx('I can\'t find the way out. Do you know where it is?', 'Aku nggak nemu jalan keluarnya. Kamu tahu di mana?'), choices: [
    { label: tx('Look for it together', 'Cari bersama'), reply: tx('We\'re still lost, but this is a nice walk. Thanks!', 'Belum ketemu juga, tapi enak ya jalan-jalan begini. Makasih!'), me: ['shrug', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Charge for directions', 'Tunjukkan jalan, minta bayaran'), reply: tx('Okay, here you go. Thanks for showing me the way.', 'Oke, ini uangnya. Makasih udah nunjukin jalan.'), me: ['point', 'smug'], then: ['hand_on_neck', 'smile'], gives: 'cash' },
  ] },
  { id: 'sprint', at: 'public-park', who: 'tori', when: NOT_NIGHT, see: tx('Racing a dog', 'Balapan dengan anjing'), them: ['runA', 'delighted'], say: tx('This dog is so fast! Want to race him with me?', 'Anjing ini cepat banget! Mau ikut balapan sama dia?'), choices: [
    { label: tx('Run with Tori', 'Lari bersama Tori'), reply: tx('We lost, but that was so much fun!', 'Kita kalah, tapi seru banget!'), me: ['runA', 'delighted'], then: ['arms_up', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Bet on the dog', 'Bertaruh untuk anjingnya'), reply: tx('You bet on the dog and won? You should\'ve cheered for me!', 'Kamu taruhan buat anjingnya dan menang? Harusnya dukung aku, dong!'), me: ['fist_pump', 'smug'], then: ['hips', 'pout'], gives: 'cash' },
  ] },
  { id: 'afk', at: 'city-park', who: 'ash', when: ['Evening', 'Night'], see: tx('Streaming to twelve viewers', 'Live dengan dua belas penonton'), them: ['phone', 'upset'], say: tx('I only have twelve viewers tonight. It\'s a little sad, honestly.', 'Malam ini penontonku cuma dua belas. Agak sedih, sih.'), choices: [
    { label: tx('Leave a nice comment', 'Tulis komentar yang baik'), reply: tx('Thank you! Now everyone in the chat is talking!', 'Makasih! Sekarang chat-nya jadi ramai!'), me: ['phone', 'happy'], then: ['arms_up', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Rest under the tree', 'Istirahat di bawah pohon'), reply: tx('You look relaxed. Maybe I should take a break too.', 'Kamu kelihatan santai. Kayaknya aku juga perlu istirahat.'), me: ['stretch', 'calm'], then: ['think', 'smile'], gives: 'calm' },
  ] },
  { id: 'pearls', at: 'rooftop', who: 'imani', when: LATE, see: tx('Dressed for a gala', 'Memakai gaun gala'), them: ['model_stand', 'calm'], say: tx('I\'m going to a gala later. How do I look?', 'Nanti aku mau ke pesta gala. Penampilanku gimana?'), choices: [
    { label: tx('Compliment the dress', 'Puji gaunnya'), reply: tx('Thank you! I wasn\'t sure about this dress.', 'Makasih! Tadinya aku ragu sama gaun ini.'), me: ['point', 'smug'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Post a photo', 'Posting fotonya'), reply: tx('You posted it without asking? I don\'t like that photo.', 'Kamu posting tanpa tanya dulu? Aku nggak suka foto itu.'), me: ['phone', 'delighted'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'gadget', at: 'office', who: 'sol', when: ['Afternoon', 'Evening', 'Night'], see: tx('Alone in a meeting room', 'Sendirian di ruang rapat'), them: ['point', 'happy'], say: tx('I have so much work today. Want to keep me company?', 'Hari ini kerjaan gue banyak banget. Mau nemenin gue nggak?'), choices: [
    { label: tx('Sit with Sol', 'Temani Sol'), reply: tx('Thanks for staying. It\'s easier to work with a friend here.', 'Makasih udah nemenin. Kerja jadi lebih enak kalau ada teman.'), me: ['salute', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Charge for your time', 'Minta bayaran'), reply: tx('You want money for this? Okay, you did help me.', 'Lo minta dibayar? Oke deh, lo emang udah bantu gue.'), me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'rage', at: 'mystery-van', who: 'rage-streamer', when: ['Evening', 'Night'], see: tx('Angry at a mystery box', 'Marah pada kotak misteri'), them: ['point', 'angry'], say: tx('I bought eleven boxes and got the same spoon every time!', 'Gue beli sebelas kotak, dan isinya sendok yang sama terus!'), choices: [
    { label: tx('Say they\'re nice spoons', 'Bilang sendoknya bagus'), reply: tx('Yeah, they are kinda nice. Okay, I feel better now.', 'Iya sih, lumayan bagus. Oke, sekarang gue udah tenang.'), me: ['clap', 'happy'], then: ['think', 'calm'], bond: 'up', react: 'cheer' },
    { label: tx('Post Zed shouting', 'Posting Zed berteriak'), reply: tx('You posted me shouting? Delete it, please!', 'Lo posting gue lagi teriak-teriak? Hapus, dong!'), me: ['phone', 'smug'], then: ['jump', 'angry'], bond: 'down', gives: 'followers' },
  ] },
];
