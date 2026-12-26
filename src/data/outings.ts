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
  { id: 'jacket', at: 'thrift', who: 'felix', when: DAY, see: tx('Holding a jacket you want', 'Pegang jaket yang kamu mau'), them: ['show_product', 'smug'], say: tx('Found it. Last one. It even has someone else\'s bus ticket in it.', 'Ketemu. Tinggal satu. Ada tiket bus orang lain di kantongnya pula.'), choices: [
    { label: tx('Let Felix have it', 'Biarin buat Felix'), reply: tx('You\'re the first person in here who didn\'t fight me. Respect.', 'Lo orang pertama yang nggak rebutan sama gue di sini. Respek.'), me: ['clap', 'happy'], then: ['jacket_flip', 'delighted'], bond: 'up' },
    { label: tx('Race to the register', 'Lari ke kasir'), reply: tx('You ELBOWED a mannequin. Fine. Keep it. Keep the bus ticket too.', 'Lo NYIKUT manekin. Ya udah. Ambil. Tiket busnya sekalian.'), me: ['fist_pump', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'plaid-flannel', pays: 20 },
  ] },
  { id: 'bench', at: 'park', who: 'june', when: NOT_NIGHT, see: tx('A very large picnic', 'Piknik yang kebesaran'), them: ['hold', 'happy'], say: tx('I packed for eight. Nobody came. Do you like egg sandwiches? Please say yes.', 'Aku bawa buat delapan orang. Nggak ada yang datang. Kamu suka roti isi telur? Bilang iya, ya.'), choices: [
    { label: tx('Eat all eight', 'Habisin semuanya'), reply: tx('You finished them. I might cry. Good crying.', 'Kamu habisin. Aku mau nangis. Nangis senang.'), me: ['fist_pump', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Nap on the blanket', 'Tidur di tikarnya'), reply: tx('You snored at a duck. I left you the crusts.', 'Kamu ngorok ke bebek. Pinggiran rotinya aku sisain.'), me: ['stretch', 'calm'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'crane', at: 'shopping-mall', who: 'dae', when: ['Afternoon', 'Evening'], see: tx('Losing to a claw machine', 'Kalah lawan mesin capit'), them: ['think', 'angry'], say: tx('Forty dollars in. The bear is mine. It just doesn\'t know it yet.', 'Udah habis empat puluh dolar. Beruangnya punya gue. Dia aja yang belum tahu.'), choices: [
    { label: tx('Pay for one more go', 'Bayarin sekali lagi'), reply: tx('GOT IT. We share custody. You get weekends.', 'DAPET. Hak asuh bersama. Lo dapat akhir pekan.'), me: ['arms_up', 'delighted'], then: ['jump', 'delighted'], bond: 'up', pays: 5 },
    { label: tx('Film the downfall', 'Rekam kekalahannya'), reply: tx('You posted that? "Man versus bear." Wow. Okay.', 'Lo post? "Manusia lawan beruang." Wow. Oke.'), me: ['phone', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'spotter', at: 'gym', who: 'marcus', when: DAY, see: tx('Looking for a spotter', 'Cari teman angkat beban'), them: ['curlA', 'happy'], say: tx('You. Yes. Stand here and shout nice things at me.', 'Lo. Iya, lo. Berdiri di sini, teriakin gue yang bagus-bagus.'), choices: [
    { label: tx('Shout nice things', 'Teriakin yang bagus'), reply: tx('You said my elbows were heroic. I\'m writing that down.', 'Lo bilang sikut gue heroik. Gue catet.'), me: ['clap', 'delighted'], then: ['flex', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Steal a treadmill', 'Pakai treadmill sendiri'), reply: tx('You walked two miles and answered no messages. Healthy. Rude, but healthy.', 'Lo jalan empat kilo dan nggak balas chat. Sehat. Nggak sopan, tapi sehat.'), me: ['runA', 'calm'], then: ['shrug', 'calm'], gives: 'calm' },
  ] },
  { id: 'critic', at: 'restaurant', who: 'harsh-critic', when: LATE, see: tx('Glaring at a soup', 'Melototin semangkuk sup'), them: ['arms_crossed', 'bored'], say: tx('This soup has no opinion. I cannot review a soup with no opinion.', 'Sup ini nggak punya pendapat. Gue nggak bisa review sup yang nggak punya pendapat.'), choices: [
    { label: tx('Defend the soup', 'Bela supnya'), reply: tx('You argued for nine minutes. About soup. Sit down. Stay.', 'Lo debat sembilan menit. Soal sup. Duduk. Jangan pergi.'), me: ['point', 'smug'], then: ['point', 'smug'], bond: 'up', react: 'argue' },
    { label: tx('Quote it online', 'Kutip di internet'), reply: tx('You put "a soup with no opinion" on a post. That was MY sentence.', 'Lo post "sup yang nggak punya pendapat". Itu kalimat GUE.'), me: ['phone', 'smug'], then: ['arms_crossed', 'angry'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'mural', at: 'street', who: 'rio', when: ANY, see: tx('Painting a wall. Legally?', 'Lagi ngecat tembok. Legal?'), them: ['show_product', 'delighted'], say: tx('Quick, does this look like the mayor or a potato? It matters. Legally.', 'Cepet, ini mirip wali kota apa kentang? Ini penting. Secara hukum.'), choices: [
    { label: tx('Potato. Definitely', 'Kentang. Jelas'), reply: tx('HA. Correct. It was always a potato, officer.', 'HA. Bener. Dari dulu emang kentang, Pak Polisi.'), me: ['clap', 'delighted'], then: ['jump', 'delighted'], bond: 'up', react: 'laugh' },
    { label: tx('Pose in front of it', 'Pose di depannya'), reply: tx('You\'re part of it now. There\'s paint on your elbow. That\'s art.', 'Sekarang lo bagian dari muralnya. Sikut lo kena cat. Itu seni.'), me: ['model_stand', 'smug'], then: ['point', 'happy'], gives: 'followers' },
  ] },
  { id: 'queue', at: 'bakery', who: 'arjun', when: ['Morning'], see: tx('The last croissant', 'Croissant terakhir'), them: ['think', 'shocked'], say: tx('One croissant. Two of us. I flew here for this. I live next door, but emotionally I flew.', 'Satu croissant. Kita berdua. Gue terbang jauh demi ini. Rumah gue sebelah, tapi secara emosional gue terbang.'), choices: [
    { label: tx('Halves', 'Bagi dua'), reply: tx('You gave me the bigger half. I\'ll remember that at my wedding.', 'Lo kasih gue bagian yang gede. Bakal gue sebut di pidato nikahan gue.'), me: ['peace', 'happy'], then: ['heart_hands', 'delighted'], bond: 'up', pays: 4 },
    { label: tx('Eat it slowly', 'Makan pelan-pelan'), reply: tx('You made eye contact the whole time. I felt that in my passport.', 'Lo natap gue terus. Kerasa sampai ke paspor.'), me: ['hold', 'smug'], then: ['arms_crossed', 'upset'], bond: 'down', gives: 'calm' },
  ] },
  { id: 'sketch', at: 'cafe', who: 'noor', when: NOT_NIGHT, see: tx('Drawing the whole room', 'Menggambar seisi ruangan'), them: ['read', 'calm'], say: tx('Hold still. No, more still. You\'ve moved your entire face.', 'Jangan gerak. Bukan, lebih diam lagi. Muka kamu geser semua.'), choices: [
    { label: tx('Hold still', 'Diam di tempat'), reply: tx('Done. You look like someone who waters plants. Take it as a compliment.', 'Jadi. Kamu kelihatan kayak orang yang rajin nyiram tanaman. Anggap aja pujian.'), me: ['stand', 'calm'], then: ['show_product', 'delighted'], bond: 'up' },
    { label: tx('Ask to post it', 'Minta izin posting'), reply: tx('Tag me. And crop out the man with the muffin. He asked.', 'Tag aku ya. Bapak yang bawa muffin di-crop. Dia yang minta.'), me: ['phone', 'happy'], then: ['shrug', 'smile'], gives: 'followers' },
  ] },
  { id: 'book', at: 'library', who: 'raven', when: ['Afternoon', 'Evening'], see: tx('Whispering at a shelf', 'Bisik-bisik ke rak buku'), them: ['read', 'smile'], say: tx('Shh. This book was last checked out in 1987. By ME. I wasn\'t born.', 'Sst. Buku ini terakhir dipinjam tahun 1987. Sama AKU. Padahal aku belum lahir.'), choices: [
    { label: tx('Believe it', 'Percaya aja'), reply: tx('Finally. Someone normal.', 'Akhirnya. Ada orang normal.'), me: ['think', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'listen' },
    { label: tx('Sleep on the desk', 'Tidur di meja'), reply: tx('You drooled on a map of Belgium. The ghost says hi.', 'Kamu ngiler di peta Belgia. Hantunya titip salam.'), me: ['stretch', 'asleep'], then: ['wave', 'smile'], gives: 'calm' },
  ] },
  { id: 'gallery', at: 'museum', who: 'hana', when: ['Morning', 'Afternoon', 'Evening'], see: tx('Staring at a white square', 'Menatap kotak putih'), them: ['think', 'calm'], say: tx('Everyone says it\'s just a white square. It\'s two white squares. I\'m furious.', 'Semua orang bilang itu cuma kotak putih. Itu dua kotak putih. Gue murka.'), choices: [
    { label: tx('Find the third square', 'Cari kotak ketiga'), reply: tx('There IS a third. Nobody will believe us. Good.', 'EMANG ada yang ketiga. Nggak bakal ada yang percaya. Bagus.'), me: ['point', 'shocked'], then: ['clap', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Pose as a statue', 'Pose jadi patung'), reply: tx('A tour group took notes about you. You\'re in the brochure now.', 'Rombongan tur sampai nyatet soal lo. Sekarang lo ada di brosur.'), me: ['model_stand', 'calm'], then: ['shrug', 'happy'], gives: 'followers' },
  ] },
  { id: 'suit', at: 'hotel-lobby', who: 'kofi', when: LATE, see: tx('One button short', 'Kancingnya kurang satu'), them: ['collar', 'upset'], say: tx('My button has left me. Forty minutes before a gala. Do you have a button. Any button.', 'Kancing gue pergi. Empat puluh menit sebelum gala. Lo punya kancing? Kancing apa aja.'), choices: [
    { label: tx('Give one of yours', 'Kasih kancingmu'), reply: tx('It doesn\'t match. It\'s perfect. I owe you a lapel.', 'Nggak nyambung. Sempurna. Gue utang kerah jas sama lo.'), me: ['show_product', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: tx('Sell one of yours', 'Jual kancingmu'), reply: tx('Twenty-five dollars. For a button. I respect it and I hate it.', 'Dua puluh lima dolar. Buat kancing. Gue respek, dan gue benci.'), me: ['finger_guns', 'smug'], then: ['shrug', 'bored'], bond: 'down', gives: 'cash' },
  ] },
  { id: 'film', at: 'cinema', who: 'ivy', when: LATE, see: tx('Alone in row F', 'Sendirian di baris F'), them: ['wave', 'smug'], say: tx('It\'s a horror movie about a bread box. I\'ve seen it six times. The box did nothing wrong.', 'Film horor tentang kotak roti. Gue udah nonton enam kali. Kotaknya nggak salah apa-apa.'), choices: [
    { label: tx('Side with the box', 'Bela kotaknya'), reply: tx('You gasped at the lid scene. We are the same person.', 'Lo kaget pas adegan tutupnya. Kita orang yang sama.'), me: ['clap', 'shocked'], then: ['fist_pump', 'delighted'], bond: 'up', pays: 9 },
    { label: tx('Review it out loud', 'Review keras-keras'), reply: tx('Row C applauded. Row F didn\'t. I\'m row F.', 'Baris C tepuk tangan. Baris F nggak. Gue baris F.'), me: ['point', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'slice', at: 'pizza-place', who: 'joke-thief', when: ['Afternoon', 'Evening', 'Night'], see: tx('Laughing at nothing', 'Ketawa sendiri'), them: ['clap', 'delighted'], say: tx('Oh good, you. Say something funny. No reason. I\'m not writing anything down.', 'Eh pas banget, lo. Ngelawak dong. Nggak kenapa-kenapa. Gue nggak nyatet kok.'), choices: [
    { label: tx('Tell a terrible joke', 'Kasih lawakan garing'), reply: tx('That was awful. Can I have it? I\'m going to have it.', 'Garing banget. Boleh buat gue? Gue ambil ya.'), me: ['shrug', 'happy'], then: ['jump', 'delighted'], bond: 'up' },
    { label: tx('Charge for it', 'Minta bayaran'), reply: tx('You invoiced me. For a pun. That\'s never happened to me before.', 'Lo nagih gue. Buat plesetan. Baru kali ini gue bayar lawakan.'), me: ['finger_guns', 'smug'], then: ['hand_on_neck', 'upset'], gives: 'cash' },
  ] },
  { id: 'keyboard', at: 'electronics-store', who: 'nova', when: DAY, see: tx('Testing every keyboard', 'Nyobain semua keyboard'), them: ['chin_up', 'smug'], say: tx('This one sounds like rain. This one sounds like money. Guess which I\'m buying.', 'Yang ini bunyinya kayak hujan. Yang ini kayak duit. Tebak gue beli yang mana.'), choices: [
    { label: tx('Neither. You can\'t type', 'Percuma, lo typo mulu'), reply: tx('Ha! Say that again on my stream. No, really. Say it.', 'Ha! Ulangi pas gue live. Nggak, serius. Ulangi.'), me: ['finger_guns', 'wink'], then: ['finger_guns', 'delighted'], bond: 'up', react: 'tease' },
    { label: tx('Wave at the camera', 'Dadah ke kamera'), reply: tx('Chat asked who the extra was. Some of them followed the extra.', 'Chat nanya figurannya siapa. Sebagian malah follow figurannya.'), me: ['wave', 'delighted'], then: ['shrug', 'bored'], gives: 'followers' },
  ] },
  { id: 'surf', at: 'beach', who: 'lena', when: NOT_NIGHT, see: tx('Doing lunges at the sea', 'Lunges menghadap laut'), them: ['runA', 'delighted'], say: tx('The sea doesn\'t skip leg day! Come on! It\'s been going for BILLIONS of years!', 'Laut nggak pernah bolos leg day! Ayo! Udah MILIARAN tahun, lho!'), choices: [
    { label: tx('Lunge with Lena', 'Ikut lunges'), reply: tx('You fell over twice and got up three times. Don\'t ask how. Proud of you.', 'Lo jatuh dua kali, bangun tiga kali. Jangan tanya kok bisa. Bangga gue.'), me: ['runA', 'happy'], then: ['fist_pump', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Lie down', 'Rebahan'), reply: tx('You\'re a towel now. A calm, happy towel. I\'ll allow it.', 'Lo handuk sekarang. Handuk yang tenang dan bahagia. Gue izinin.'), me: ['stretch', 'calm'], then: ['shrug', 'happy'], gives: 'calm' },
  ] },
  { id: 'postcard', at: 'waterfront', who: 'otto', when: ANY, see: tx('Writing one postcard', 'Menulis satu kartu pos'), them: ['read', 'calm'], say: tx('I write one from every town. This one is to a pigeon I met in Bruges. How do you spell "missed"?', 'Aku nulis satu dari tiap kota. Ini buat merpati yang aku temui di Bruges. "Kangen" itu G-nya satu, kan?'), choices: [
    { label: tx('Help with the ending', 'Bantu bikin penutup'), reply: tx('"Yours, in crumbs." That\'s beautiful. The pigeon will know.', '"Salam remah roti." Indah banget. Merpatinya pasti ngerti.'), me: ['think', 'smile'], then: ['heart_hands', 'smile'], bond: 'up', react: 'listen' },
    { label: tx('Just look at the water', 'Lihat air aja'), reply: tx('We said nothing for an hour. Best conversation this week.', 'Sejam kita nggak ngomong. Obrolan terbaik minggu ini.'), me: ['hands_in_pockets', 'calm'], then: ['hands_in_pockets', 'smile'], gives: 'calm' },
  ] },
  { id: 'dumplings', at: 'night-market', who: 'cruz', when: LATE, see: tx('Too many dumplings', 'Pangsitnya kebanyakan'), them: ['tray', 'delighted'], say: tx('My abuela ordered for me by phone. There are sixty. She\'s still on the line. Say hello.', 'Abuela gue pesenin lewat telepon. Ada enam puluh. Dia masih nyambung. Sapa dong.'), choices: [
    { label: tx('Say hello', 'Sapa neneknya'), reply: tx('She likes you. She said you sound thin. Eat.', 'Dia suka sama lo. Katanya lo kedengeran kurus. Makan.'), me: ['wave', 'delighted'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Sell twenty of them', 'Jual dua puluh'), reply: tx('Abuela heard everything. She wants a cut. She gets a cut.', 'Abuela dengar semuanya. Dia minta bagian. Ya dikasih.'), me: ['show_product', 'smug'], then: ['shrug', 'shocked'], gives: 'cash' },
  ] },
  { id: 'glitter', at: 'boutique', who: 'kiki', when: ['Afternoon', 'Evening'], see: tx('Something has exploded', 'Ada yang meledak'), them: ['arms_up', 'delighted'], say: tx('It\'s only glitter! Mostly. Don\'t breathe in for a minute. How do I look?', 'Cuma glitter! Kebanyakan. Jangan napas dulu semenit. Gue gimana?'), choices: [
    { label: tx('Like a disco ball', 'Kayak bola disko'), reply: tx('That is the nicest thing anyone has ever said to my face.', 'Itu hal terbaik yang pernah orang bilang ke muka gue.'), me: ['clap', 'delighted'], then: ['blow_kiss', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Borrow the shades', 'Pinjam kacamatanya'), reply: tx('Borrow. You said borrow. I saw you put them in your bag. Iconic behavior.', 'Pinjam. Lo bilang pinjam. Gue lihat lo masukin tas. Kelakuan ikon.'), me: ['shades_down', 'smug'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'item', item: 'tinted-shades' },
  ] },
  { id: 'sneakers', at: 'stores', who: 'theo', when: DAY, see: tx('In line since 4 a.m.', 'Antre dari jam 4 pagi'), them: ['hands_in_pockets', 'asleep'], say: tx('Don\'t ask what\'s at the front. Nobody knows. That\'s how you know it\'s good.', 'Jangan tanya di depan ada apa. Nggak ada yang tahu. Makanya pasti bagus.'), choices: [
    { label: tx('Hold the place', 'Jagain tempatnya'), reply: tx('You guarded my spot with your body. The store sold sponges. I bought six.', 'Lo jagain tempat gue pakai badan. Tokonya ternyata jual spons. Gue beli enam.'), me: ['power_stance', 'happy'], then: ['salute', 'delighted'], bond: 'up' },
    { label: tx('Sell your own place', 'Jual tempatmu'), reply: tx('You were in line for two minutes and MADE money. Teach me.', 'Lo antre dua menit dan malah DAPET duit. Ajarin gue.'), me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'flowers', at: 'florist', who: 'priya', when: ['Morning', 'Afternoon'], see: tx('Arguing with a fern', 'Berantem sama pakis'), them: ['point', 'pout'], say: tx('It wilts when I leave and perks up when I come back. It\'s manipulating me. Is it?', 'Dia layu kalau aku pergi, segar lagi kalau aku balik. Aku dimanipulasi. Iya nggak sih?'), choices: [
    { label: tx('Be stern with the fern', 'Tegasin pakisnya'), reply: tx('It stood up straight for you. You scare plants. Useful friend.', 'Dia langsung tegak pas sama kamu. Tanaman takut sama kamu. Teman yang berguna.'), me: ['point', 'angry'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Smell everything', 'Ciumin semuanya'), reply: tx('You sneezed on a wedding. Worth it, I think. You look lighter.', 'Kamu bersin ke bunga nikahan orang. Sepadan kok. Kamu kelihatan lebih enteng.'), me: ['stretch', 'happy'], then: ['shrug', 'smile'], gives: 'calm' },
  ] },
  { id: 'snack', at: 'convenience-store', who: 'brian', when: ANY, see: tx('Comparing two chips', 'Bandingin dua keripik'), them: ['show_product', 'delighted'], say: tx('This one tastes like shrimp. This one tastes like Tuesday. I need a second mouth.', 'Yang ini rasa udang. Yang ini rasa hari Selasa. Aku butuh mulut kedua.'), choices: [
    { label: tx('Be the second mouth', 'Jadi mulut kedua'), reply: tx('TUESDAY! You said it too! I knew it wasn\'t just me!', 'SELASA! Kamu juga bilang! Berarti bukan aku doang!'), me: ['fist_pump', 'happy'], then: ['jump', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Post the ranking', 'Post peringkatnya'), reply: tx('Four hundred people are fighting about shrimp. You did that. We did that.', 'Empat ratus orang berantem soal udang. Itu gara-gara kamu. Gara-gara kita.'), me: ['phone', 'happy'], then: ['clap', 'delighted'], gives: 'followers' },
  ] },
  { id: 'stage', at: 'cafe-terrace', who: 'sam', when: ['Morning', 'Evening'], see: tx('Rehearsing to a chair', 'Latihan di depan kursi'), them: ['point', 'smile'], say: tx('The chair has heard the whole set. It hasn\'t laughed. It\'s a tough chair.', 'Kursi ini udah dengar semua materinya. Belum ketawa. Kursinya susah.'), choices: [
    { label: tx('Laugh before the joke', 'Ketawa duluan'), reply: tx('You laughed at the pause. That WAS the joke. You get me.', 'Kamu ketawa pas jeda. Jeda itu lawakannya. Kamu ngerti aku.'), me: ['clap', 'delighted'], then: ['heart_hands', 'delighted'], bond: 'up', react: 'laugh', pays: 4 },
    { label: tx('Take the chair\'s side', 'Bela kursinya'), reply: tx('The chair got three claps. I got one. I will remember this chair.', 'Kursinya dapat tiga tepuk tangan. Aku satu. Bakal aku ingat kursi ini.'), me: ['arms_crossed', 'smug'], then: ['shrug', 'upset'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'map', at: 'garden', who: 'wren', when: DAY, see: tx('Lost, in a small garden', 'Tersesat di taman kecil'), them: ['read', 'shocked'], say: tx('I\'ve crossed two mountain ranges. I can\'t find the gate. It\'s a very small garden.', 'Aku udah nyebrang dua pegunungan. Pintunya nggak ketemu. Padahal tamannya kecil banget.'), choices: [
    { label: tx('Get lost too', 'Ikut tersesat'), reply: tx('We found a third bench. I named it after you.', 'Kita nemu bangku ketiga. Aku kasih nama kamu.'), me: ['shrug', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Charge a guide fee', 'Minta tarif pemandu'), reply: tx('The gate was behind me. You still charged. Fair.', 'Pintunya di belakangku. Kamu tetap nagih. Adil sih.'), me: ['point', 'smug'], then: ['hand_on_neck', 'smile'], gives: 'cash' },
  ] },
  { id: 'sprint', at: 'public-park', who: 'tori', when: NOT_NIGHT, see: tx('Racing a dog. Losing', 'Balapan sama anjing. Kalah'), them: ['runA', 'delighted'], say: tx('He cheats! He has FOUR of them! Legs! Be on my team!', 'Dia curang! Kakinya EMPAT! Masuk tim gue!'), choices: [
    { label: tx('Join the relay', 'Ikut estafet'), reply: tx('You passed me a stick. The dog took the stick. We all won.', 'Lo oper tongkat. Tongkatnya diambil anjingnya. Kita semua menang.'), me: ['runA', 'delighted'], then: ['arms_up', 'delighted'], bond: 'up', react: 'join' },
    { label: tx('Bet on the dog', 'Taruhan buat anjingnya'), reply: tx('You WON money? On the DOG? He does look pleased.', 'Lo MENANG taruhan? Pegang ANJINGNYA? Dia emang kelihatan puas sih.'), me: ['fist_pump', 'smug'], then: ['hips', 'pout'], gives: 'cash' },
  ] },
  { id: 'afk', at: 'city-park', who: 'ash', when: ['Evening', 'Night'], see: tx('Streaming to a tree', 'Live di depan pohon'), them: ['phone', 'upset'], say: tx('Twelve viewers. One is the tree. I made it an account. It never types.', 'Dua belas penonton. Satunya pohon itu. Aku bikinin akun. Dia nggak pernah ngetik.'), choices: [
    { label: tx('Be number thirteen', 'Jadi yang ketiga belas'), reply: tx('You typed "hello tree". Chat went wild. All twelve of it.', 'Kamu ngetik "halo pohon". Chat langsung rame. Dua belas-dua belasnya.'), me: ['phone', 'happy'], then: ['arms_up', 'delighted'], bond: 'up', react: 'cheer' },
    { label: tx('Sit under the tree', 'Duduk di bawah pohon'), reply: tx('You logged off for real. I didn\'t know you could just do that.', 'Kamu beneran offline. Aku baru tahu itu boleh.'), me: ['stretch', 'calm'], then: ['think', 'smile'], gives: 'calm' },
  ] },
  { id: 'pearls', at: 'rooftop', who: 'imani', when: LATE, see: tx('Dressed for something else', 'Salah kostum'), them: ['model_stand', 'calm'], say: tx('The gala was yesterday. I refuse to waste the dress. Tell me the skyline looks underdressed.', 'Galanya kemarin. Sayang gaunnya kalau nggak dipakai. Bilang dong gedung-gedung itu kurang rapi.'), choices: [
    { label: tx('The skyline is in shorts', 'Mereka pakai celana pendek'), reply: tx('Ha. Correct. You may stand next to me.', 'Ha. Betul. Lo boleh berdiri di sebelah gue.'), me: ['point', 'smug'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Take the photo of the year', 'Ambil foto terbaik tahun ini'), reply: tx('You cut off my shoes. SIX inches of shoe. It did well, though.', 'Sepatu gue kepotong. Hak LIMA BELAS senti. Rame sih post-nya.'), me: ['phone', 'delighted'], then: ['arms_crossed', 'pout'], bond: 'down', gives: 'followers' },
  ] },
  { id: 'gadget', at: 'office', who: 'sol', when: ['Afternoon', 'Evening', 'Night'], see: tx('A meeting with nobody', 'Rapat tanpa siapa-siapa'), them: ['point', 'happy'], say: tx('I booked a meeting room to feel productive. There is a whiteboard. Would you like to be an agenda?', 'Gue booking ruang rapat biar ngerasa produktif. Ada papan tulisnya. Mau jadi agenda?'), choices: [
    { label: tx('Be item one', 'Jadi poin satu'), reply: tx('Item one: you. Item two: snacks. Best meeting of my career.', 'Poin satu: lo. Poin dua: camilan. Rapat terbaik sepanjang karier gue.'), me: ['salute', 'happy'], then: ['clap', 'delighted'], bond: 'up' },
    { label: tx('Invoice for attending', 'Tagih uang rapat'), reply: tx('You sent it before the meeting ended. That\'s a CEO move.', 'Tagihannya lo kirim sebelum rapat kelar. Mental CEO.'), me: ['finger_guns', 'smug'], then: ['think', 'shocked'], gives: 'cash' },
  ] },
  { id: 'rage', at: 'mystery-van', who: 'rage-streamer', when: ['Evening', 'Night'], see: tx('Shouting at a box', 'Neriakin kotak'), them: ['point', 'angry'], say: tx('A COMMON SPOON. Eleven boxes! ELEVEN SPOONS! What does it WANT from me?', 'SENDOK BIASA. Sebelas kotak! SEBELAS SENDOK! MAUNYA APA SIH?'), choices: [
    { label: tx('Compliment the spoons', 'Puji sendoknya'), reply: tx('They... are kind of nice. As a set. Okay. I\'m calm. Tell nobody.', 'Emang... lumayan bagus. Kalau satu set. Oke. Gue tenang. Jangan bilang siapa-siapa.'), me: ['clap', 'happy'], then: ['think', 'calm'], bond: 'up', react: 'cheer' },
    { label: tx('Clip the meltdown', 'Bikin klip ngamuknya'), reply: tx('It has a REMIX already?! ...Is it good? Send it.', 'Udah ada REMIX-nya?! ...Bagus nggak? Kirim.'), me: ['phone', 'smug'], then: ['jump', 'angry'], bond: 'down', gives: 'followers' },
  ] },
];
