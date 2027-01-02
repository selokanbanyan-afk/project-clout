// ─────────────────────────────────────────────────────────────
// PET CARDS (ADR-122). {pet} is the pet's name. The pet can be any of
// 25, from a hamster to a robot dog: write nothing only a cat could do.
//   PET_STORY   once each: the first night, then one per friendship level
//   the rest    now and then, after time together or a post from home
//               (`pet.when`; `tempers`: only pets with that personality)
// The rules for cards are in data/cardCheck.ts. SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import { tx } from '../text/language';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
const PET = tx('{pet}, your pet', '{pet}, peliharaanmu');
type Draft = Omit<GameEvent, 'category' | 'cast' | 'with' | 'expression'> & { expression?: string };
const card = (e: Draft): GameEvent => ({ category: 'chance', cast: PET, with: 'pet', expression: 'Happy', ...e });
const once = (e: Omit<Draft, 'pet' | 'repeat'>): GameEvent => card({ ...e, repeat: 'once', pet: { when: [] } });

/** These two come again for every new pet; the other two once in a game. */
export const PET_EVERY = ['pet-first', 'pet-trick'];

/** In order: the first night, then friendship levels 1, 2 and 3. */
export const PET_STORY: GameEvent[] = [
  once({
    id: 'pet-first', title: tx('{pet} Comes Home', '{pet} Tiba di Rumah'),
    story: tx('{pet} slept at your home for the first time. Now your pillow is gone, and {pet} is asleep on it.', '{pet} baru pertama kali tidur di rumahmu. Sekarang bantalmu hilang, dan {pet} tidur di atasnya.'),
    choices: [
      ch(tx('Don\'t wake {pet}', 'Jangan bangunkan {pet}'), tx('You sit next to {pet} and wait. It\'s your calmest morning in weeks.', 'Kamu duduk di sebelah {pet} dan menunggu. Sudah lama pagimu tidak setenang ini.'), { change: { heat: -6 } }),
      ch(tx('Take a photo', 'Ambil foto'), tx('You post {pet} on your pillow. People write, "Who is that? I love them already."', 'Kamu memposting foto {pet} di bantalmu. Orang-orang menulis, "Siapa itu? Aku langsung suka."'), { size: { fans: 1 } }),
    ],
  }),
  once({
    id: 'pet-trick', expression: 'Delighted', title: tx('{pet} Learned a Trick', '{pet} Bisa Trik Baru'),
    story: tx('You say "ta-da" in a video, and {pet} turns in a full circle next to you. Now {pet} does it every time.', 'Kamu bilang "ta-da" di video, lalu {pet} berputar satu lingkaran di sebelahmu. Sekarang {pet} selalu melakukannya.'),
    choices: [
      ch(tx('Show everyone', 'Tunjukkan ke semua'), tx('You post the trick, and people try it with their own pets.', 'Kamu memposting triknya, dan orang-orang mencobanya dengan peliharaan mereka.'), { size: { fans: 2 } }),
      ch(tx('Keep it between you', 'Jadi rahasia berdua'), tx('You do it every morning now. It makes the day start well.', 'Sekarang kalian melakukannya setiap pagi. Harimu jadi dimulai dengan baik.'), { change: { heat: -8 } }),
    ],
  }),
  once({
    id: 'pet-phone', title: tx('{pet} Sits on Your Phone', '{pet} Duduk di HP-mu'),
    story: tx('It was a bad day, and you keep reading mean comments. {pet} sits down on your phone and doesn\'t move.', 'Harimu berat, dan kamu terus membaca komentar jahat. {pet} duduk di atas HP-mu dan tidak mau pindah.'),
    choices: [
      ch(tx('Put your phone away', 'Simpan HP-mu'), tx('You sit on the floor together for an hour. Nothing online feels important.', 'Kalian duduk di lantai selama sejam. Urusan di internet jadi terasa tidak penting.'), { change: { heat: -10 } }),
      ch(tx('Write about it', 'Tulis tentang ini'), tx('You write a few honest lines about the day. Many people say they needed to read it.', 'Kamu menulis jujur tentang harimu. Banyak orang bilang mereka butuh membaca itu.'), { size: { fans: 2 } }),
    ],
  }),
  once({
    id: 'pet-account', expression: 'Delighted', title: tx('{pet} Needs an Account', '{pet} Butuh Akun Sendiri'),
    story: tx('Your fans ask about {pet} more than about you. They want {pet} to have an account on Flaunt.', 'Fans-mu lebih sering bertanya soal {pet} daripada soal kamu. Mereka mau {pet} punya akun di Flaunt.'),
    choices: [
      ch(tx('Make the account', 'Buat akunnya'), tx('{pet} gets a profile. From now on, photos of {pet} reach a few more people.', '{pet} punya profil sendiri. Mulai sekarang, foto {pet} menjangkau lebih banyak orang.'), { size: { fans: 2 }, flag: 'pet:account' }),
      ch(tx('Keep {pet} private', 'Jaga privasi {pet}'), tx('You explain that {pet} is family, not content. People respect you for it.', 'Kamu menjelaskan bahwa {pet} itu keluarga, bukan konten. Orang-orang menghargainya.'), { change: { heat: -8 }, size: { fans: 1 } }),
    ],
  }),
];

const NOW_AND_THEN: GameEvent[] = [
  card({
    id: 'pet-walks-in', pet: { when: ['live'] }, mood: 'comedy', expression: 'Shocked', title: tx('{pet} Joins the Stream', '{pet} Masuk ke Live'),
    story: tx('You\'re live when {pet} sits down in front of the camera and stays there. Nobody in the chat is listening to you now.', 'Kamu sedang live saat {pet} duduk di depan kamera dan tidak mau pindah. Semua orang di chat berhenti menyimakmu.'),
    choices: [
      ch(tx('Let {pet} host', 'Biarkan {pet} jadi host'), tx('You leave the room. {pet} does nothing for ten minutes, and people love it.', 'Kamu keluar dari kamar. {pet} diam saja selama sepuluh menit, dan orang-orang suka.'), { size: { fans: 2 } }),
      ch(tx('Move the camera', 'Pindahkan kameranya'), tx('{pet} follows the camera. You give up and laugh.', '{pet} mengikuti kameranya. Kamu menyerah dan tertawa.'), { change: { heat: -6 } }),
    ],
  }),
  card({
    id: 'pet-cable', pet: { when: ['home', 'play'], tempers: ['Playful', 'Loud', 'Sneaky'] }, mood: 'trouble', trouble: 'Burnout', expression: 'Upset', title: tx('{pet} Broke Your Charger', '{pet} Merusak Charger-mu'),
    story: tx('Your phone is at two percent, and your charger is in three pieces. {pet} is sitting next to it.', 'Baterai HP-mu tinggal dua persen, dan charger-mu sudah jadi tiga bagian. {pet} duduk di sebelahnya.'),
    choices: [
      ch(tx('Buy a new one', 'Beli yang baru'), tx('You buy a strong one and a toy for {pet}. {pet} only likes the box.', 'Kamu membeli yang kuat dan mainan untuk {pet}. {pet} cuma suka kotaknya.'), { change: { money: -15 } }),
      ch(tx('Fix it with tape', 'Tempel pakai selotip'), tx('It charges one percent an hour. You sit and watch it all evening.', 'Baterainya naik satu persen per jam. Kamu memandanginya sepanjang malam.'), { change: heat(5, 'Burnout') }),
    ],
  }),
  card({
    id: 'pet-meme', pet: { when: ['photo'] }, mood: 'opportunity', expression: 'Shocked', title: tx('{pet} Is a Meme', '{pet} Jadi Meme'),
    story: tx('Somebody cut {pet} out of your photo. Now {pet}\'s face is in every group chat, next to the words "me on Monday".', 'Seseorang mengambil gambar {pet} dari fotomu. Sekarang wajah {pet} ada di semua grup chat dengan tulisan "aku tiap hari Senin".'),
    choices: [
      ch(tx('Share the best ones', 'Bagikan yang terbaik'), tx('You share ten of them. People come to see the real {pet}.', 'Kamu membagikan sepuluh. Orang-orang datang untuk melihat {pet} yang asli.'), { size: { fans: 2 } }),
      ch(tx('Sell stickers', 'Jual stiker'), tx('The stickers sell well, but some people say you only want money.', 'Stikernya laku, tapi ada yang bilang kamu cuma mau uang.'), { pay: 1, size: { haters: 1 } }),
    ],
  }),
  card({
    id: 'pet-brand', pet: { when: ['photo'] }, mood: 'opportunity', title: tx('A Job for {pet}', 'Pekerjaan untuk {pet}'),
    story: tx('A pet toy company wants {pet} in an ad. They don\'t need you. They say it twice.', 'Perusahaan mainan hewan mau {pet} jadi bintang iklan. Mereka tidak butuh kamu. Mereka mengatakannya dua kali.'),
    choices: [
      ch(tx('Take the job', 'Terima'), tx('{pet} looks at the camera once, and everyone claps. You carry the bags.', '{pet} melihat ke kamera sekali, dan semua orang bertepuk tangan. Kamu yang membawa tas.'), { pay: 1.2, costSlots: 1 }),
      ch(tx('Ask them to donate', 'Minta mereka berdonasi'), tx('They give toys to an animal shelter instead, and thank {pet} in a post.', 'Mereka menyumbang mainan ke penampungan hewan dan berterima kasih ke {pet} lewat post.'), { size: { fans: 2 } }),
    ],
  }),
  card({
    id: 'pet-sock', pet: { when: ['play', 'home'] }, mood: 'comedy', title: tx('The Missing Socks', 'Kaus Kaki yang Hilang'),
    story: tx('You find eleven of your socks behind the door, in a neat pile. {pet} has been saving them.', 'Kamu menemukan sebelas kaus kakimu di balik pintu, tersusun rapi. Ternyata {pet} mengumpulkannya.'),
    choices: [
      ch(tx('Let {pet} keep them', 'Biarkan {pet} menyimpannya'), tx('You wear two different socks all week. {pet} sleeps on the pile.', 'Seminggu ini kaus kakimu beda sebelah. {pet} tidur di atas tumpukannya.'), { change: { heat: -6 } }),
      ch(tx('Film the hiding place', 'Rekam tempatnya'), tx('You film it like a crime show. People ask for a second episode.', 'Kamu merekamnya seperti acara detektif. Orang-orang minta episode kedua.'), { size: { fans: 1 } }),
    ],
  }),
  card({
    id: 'pet-neighbor', pet: { when: ['home', 'play'], tempers: ['Loud', 'Playful'] }, mood: 'trouble', trouble: 'Outrage', expression: 'Upset', title: tx('The Neighbor Is Angry', 'Tetangga Marah'),
    story: tx('The neighbor says {pet} makes noise at six every morning, and wants to post about it in the building\'s group.', 'Kata tetangga, {pet} ribut setiap jam enam pagi. Dia mau menulis soal itu di grup penghuni.'),
    choices: [
      ch(tx('Bring them breakfast', 'Bawakan sarapan'), tx('You bring breakfast and say sorry. Now they say hello to {pet} first.', 'Kamu membawa sarapan dan minta maaf. Sekarang dia malah menyapa {pet} duluan.'), { change: { money: -20, heat: -4 } }),
      ch(tx('Say it isn\'t {pet}', 'Bilang bukan {pet}'), tx('{pet} makes a loud noise right behind you. The post goes up that night.', '{pet} langsung ribut di belakangmu. Malam itu post-nya muncul di grup.'), { change: heat(6, 'Outrage') }),
    ],
  }),
  card({
    id: 'pet-lookalike', pet: { when: ['photo', 'home'] }, mood: 'comedy', expression: 'Delighted', title: tx('You Look the Same', 'Kalian Mirip'),
    story: tx('A fan put your photo next to {pet}\'s photo. You have the same face. Nobody can stop seeing it.', 'Seorang fan menaruh fotomu di sebelah foto {pet}. Wajah kalian sama. Semua orang setuju.'),
    choices: [
      ch(tx('Dress the same too', 'Pakai baju kembar'), tx('You spend a little on matching outfits. It\'s your most saved post this month.', 'Kamu membeli baju kembar. Post itu paling banyak disimpan bulan ini.'), { change: { money: -25 }, size: { fans: 2 } }),
      ch(tx('Say it isn\'t true', 'Bilang tidak mirip'), tx('You tilt your head while saying it. So does {pet}.', 'Kamu mengatakannya sambil memiringkan kepala. {pet} juga.'), { size: { fans: 1 } }),
    ],
  }),
  card({
    id: 'pet-sick', pet: { when: ['play'] }, mood: 'trouble', trouble: 'Burnout', expression: 'Upset', title: tx('{pet} Is Very Quiet', '{pet} Diam Saja'),
    story: tx('After your time together, {pet} goes to a corner and stays there. It\'s probably nothing, but you can\'t think about anything else.', 'Setelah kalian bersama tadi, {pet} pergi ke pojok dan diam di sana. Mungkin tidak apa-apa, tapi kamu terus memikirkannya.'),
    choices: [
      ch(tx('Call an expert', 'Panggil ahlinya'), tx('The expert says {pet} is just tired. You\'re so happy that you hug the expert.', 'Kata ahlinya, {pet} cuma capek. Saking leganya, kamu memeluknya.'), { change: { money: -40, heat: -4 } }),
      ch(tx('Watch {pet} all night', 'Jaga {pet} semalaman'), tx('You don\'t sleep. In the morning {pet} is fine and follows you everywhere. You are not fine.', 'Kamu tidak tidur. Paginya {pet} baik-baik saja dan mengikutimu ke mana-mana. Kamu yang tidak baik-baik saja.'), { change: heat(5, 'Burnout') }),
    ],
  }),
  card({
    id: 'pet-video-call', pet: { when: ['home', 'play'], tempers: ['Friendly', 'Sweet'] }, mood: 'opportunity', title: tx('{pet} Made a Friend', '{pet} Dapat Teman'),
    story: tx('A lonely old man across the street waves at {pet} from his window every day. Today he holds up a sign: "What\'s your name?"', 'Seorang kakek di seberang jalan melambai ke {pet} dari jendela setiap hari. Hari ini dia mengangkat tulisan, "Namamu siapa?"'),
    choices: [
      ch(tx('Visit him together', 'Kunjungi bersama'), tx('He makes tea and tells {pet} about his life. You feel lighter on the way home.', 'Dia membuatkan teh dan bercerita soal hidupnya ke {pet}. Kamu pulang dengan perasaan ringan.'), { change: { heat: -8 } }),
      ch(tx('Answer with a sign', 'Angkat tulisan juga'), tx('You write "{pet}" in big letters. A person in the street films it, and it spreads.', 'Kamu menulis "{pet}" besar-besar. Seseorang di jalan merekamnya, dan videonya tersebar.'), { size: { fans: 2 } }),
    ],
  }),
  card({
    id: 'pet-post-itself', pet: { when: ['home', 'play'], tempers: ['Sneaky', 'Loud', 'Playful'] }, mood: 'comedy', expression: 'Shocked', title: tx('{pet} Posted Something', '{pet} Memposting Sesuatu'),
    story: tx('{pet} touched your phone and posted a dark, blurry photo. It has more comments than your last one.', '{pet} menyentuh HP-mu dan memposting foto gelap dan buram. Komentarnya lebih banyak daripada post terakhirmu.'),
    choices: [
      ch(tx('Leave it up', 'Biarkan'), tx('People say it\'s your best work. A few are not joking.', 'Orang-orang bilang itu karya terbaikmu. Beberapa dari mereka serius.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Delete it', 'Hapus'), tx('You delete it and feel better. {pet} looks at you for a long time.', 'Kamu menghapusnya dan merasa lega. {pet} menatapmu lama sekali.'), { change: { heat: -4 } }),
    ],
  }),
  card({
    id: 'pet-nap', pet: { when: ['home', 'play'], tempers: ['Calm', 'Sweet'] }, mood: 'comedy', title: tx('{pet} Is on Your Arm', '{pet} di Lenganmu'),
    story: tx('{pet} fell asleep on your arm. You have work to do, and you can only reach your phone.', '{pet} tertidur di lenganmu. Kamu punya banyak kerjaan, tapi cuma bisa meraih HP.'),
    choices: [
      ch(tx('Don\'t move', 'Jangan bergerak'), tx('You sleep too. It\'s the best rest you\'ve had in weeks.', 'Kamu ikut tidur. Ini istirahat terbaikmu dalam beberapa minggu.'), { costSlots: 1, change: { heat: -12 } }),
      ch(tx('Take a quiet photo', 'Foto pelan-pelan'), tx('You post it with no caption. It doesn\'t need one.', 'Kamu mempostingnya tanpa caption. Memang tidak perlu.'), { size: { fans: 1 } }),
    ],
  }),
  card({
    id: 'pet-critic', pet: { when: ['photo'] }, mood: 'trouble', trouble: 'Outrage', expression: 'Upset', title: tx('"Is {pet} Happy?"', '"{pet} Bahagia Nggak?"'),
    story: tx('One comment says {pet} looks sad in your photo. Hundreds of people agree, and they all have advice.', 'Satu komentar bilang {pet} kelihatan sedih di fotomu. Ratusan orang setuju, dan semuanya memberi saran.'),
    choices: [
      ch(tx('Show a normal day', 'Tunjukkan hari biasa'), tx('You film {pet} all day. It takes time, but most people say sorry.', 'Kamu merekam {pet} seharian. Memang lama, tapi kebanyakan orang minta maaf.'), { costSlots: 1, size: { fans: 2 } }),
      ch(tx('Answer angrily', 'Balas dengan marah'), tx('You write that it\'s just {pet}\'s face. Your fans laugh, but the others don\'t stop.', 'Kamu menulis bahwa muka {pet} memang begitu. Fans-mu tertawa, tapi yang lain tidak berhenti.'), { change: heat(7, 'Outrage'), size: { fans: 1 } }),
    ],
  }),
];

export const PET_CARDS: GameEvent[] = [...PET_STORY, ...NOW_AND_THEN];
