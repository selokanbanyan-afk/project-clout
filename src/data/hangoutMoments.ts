// ─────────────────────────────────────────────────────────────
// HANGOUT MOMENTS (v0.9, ADR-080): halfway through a hangout the other
// person does something, and the player picks one of three reactions.
//
// What each kind of person loves and can't stand is their personality
// (data/personalities.ts), so people can be learned: the Hangouts tab
// remembers what the player has found out.
//
// MOMENTS: a few for each of the six leads (`who`), and a pool for
// everyone else by personality (`kind`, ADR-090). `say` is their line; `them` how they
// look saying it. Every choice names its reaction (`react`); whether it
// lands follows from the personality, never from the choice itself.
//   low: true   they are having a bad day (look at the face). Then
//               listening is what helps, and laughing or teasing hurts,
//               whoever they are. Only a Friend or closer sees these.
//   spots       only at these places (data/hangouts.ts); missing = any.
//
// PLACEHOLDER text; the team rewrites it when ready. SAFE TO EDIT: the
// words, poses and faces. Keep three choices, each a different
// reaction, one of them loved and one hated (a test checks this).
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { StagePose } from './hangoutStaging';

import { PERSONALITIES, PERSONALITY_OF, type PersonalityId, type Reaction } from './personalities';

export type { Reaction } from './personalities';

/** The six reactions: a name, its picture, and what the player's own character does. */
export const REACTIONS: Record<Reaction, { name: string; icon: 'laugh' | 'comment' | 'star' | 'sound' | 'spicy' | 'duo'; me: StagePose; memory: string }> = {
  laugh: { name: tx('Laugh', 'Ketawa'), icon: 'laugh', me: ['clap', 'delighted'], memory: tx('You laughed about it', 'Kalian ketawa bareng') },
  argue: { name: tx('Argue', 'Debat'), icon: 'comment', me: ['point', 'smug'], memory: tx('You argued about it', 'Kalian debat soal itu') },
  cheer: { name: tx('Cheer', 'Semangati'), icon: 'star', me: ['arms_up', 'delighted'], memory: tx('You cheered them on', 'Kamu nyemangatin dia') },
  listen: { name: tx('Listen', 'Dengarkan'), icon: 'sound', me: ['think', 'calm'], memory: tx('You listened', 'Kamu dengerin') },
  tease: { name: tx('Tease', 'Godain'), icon: 'spicy', me: ['finger_guns', 'wink'], memory: tx('You teased them', 'Kamu godain dia') },
  join: { name: tx('Join in', 'Ikutan'), icon: 'duo', me: ['fist_pump', 'happy'], memory: tx('You joined in', 'Kamu ikutan') },
};

/** On a bad day the rules are the same for everyone. */
export const LOW_MOOD = { loves: 'listen' as Reaction, hates: ['laugh', 'tease'] as Reaction[] };

export type MomentChoice = { react: Reaction; label: string; reply: string };
export type HangoutMomentDef = { id: string; who?: string; kind?: PersonalityId; low?: boolean; spots?: string[]; them: StagePose; say: string; choices: [MomentChoice, MomentChoice, MomentChoice] };

const c = (react: Reaction, label: string, reply: string): MomentChoice => ({ react, label, reply });

export const HANGOUT_MOMENTS: HangoutMomentDef[] = [
  // ── Brian: Hype. Loves it when you join in. ──
  { id: 'brian-pastry', who: 'brian', spots: ['park'], them: ['arms_up', 'delighted'], say: tx('I brought six pastries. We each get three. Race you.', 'Aku bawa enam roti. Masing-masing tiga. Balapan, yuk.'), choices: [
    c('argue', tx('Racing is unsafe', 'Balapan bahaya'), tx('I made a scoreboard. Now it says "fun: canceled".', 'Padahal aku udah bikin papan skor. Sekarang tulisannya "seru: batal".')),
    c('join', tx('Eat like champions', 'Makan ala juara'), tx('You had two in your mouth at once. I\'ve never been prouder.', 'Kamu masukin dua sekaligus. Aku belum pernah sebangga ini.')),
    c('laugh', tx('Laugh at the crumbs', 'Ketawain remahnya'), tx('They\'re in my eyebrows, aren\'t they. Fine. Worth it.', 'Ada di alisku, ya. Nggak apa-apa. Sepadan.')),
  ] },
  { id: 'brian-dog', who: 'brian', them: ['phone', 'delighted'], say: tx('My dog has a new enemy. A trash can. Want to go bark at it for him?', 'Anjingku punya musuh baru. Tong sampah. Mau ikut gonggongin buat dia?'), choices: [
    c('join', tx('Bark at it', 'Gonggongin'), tx('It didn\'t move. We won. I\'m telling him tonight.', 'Dia nggak gerak. Kita menang. Nanti malam aku ceritain ke dia.')),
    c('listen', tx('Ask about it', 'Tanya soal tongnya'), tx('It\'s green. It just stands there. He finds that rude.', 'Warnanya hijau. Cuma berdiri di situ. Menurut dia itu nggak sopan.')),
    c('argue', tx('It\'s just a can', 'Itu cuma tong'), tx('That\'s exactly what it wants you to think.', 'Nah, itu yang dia mau kamu pikirin.')),
  ] },
  { id: 'brian-dance', who: 'brian', them: ['bopA', 'delighted'], say: tx('This song! I know one dance. It\'s mostly elbows.', 'Lagu ini! Aku bisa satu tarian. Isinya sikut semua.'), choices: [
    c('tease', tx('Rate the elbows', 'Nilai sikutnya'), tx('A four?! These elbows have been to weddings.', 'Empat?! Sikut ini udah pernah ke kondangan, lho.')),
    c('argue', tx('People are looking', 'Orang pada lihat'), tx('Oh. Right. I\'ll do it smaller. Sadder.', 'Oh. Iya. Aku kecilin deh. Sedihin dikit.')),
    c('join', tx('Elbows out', 'Sikut keluar'), tx('Synchronized! Somebody clapped. It might have been a door.', 'Kompak! Ada yang tepuk tangan. Atau itu suara pintu.')),
  ] },
  { id: 'brian-menu', who: 'brian', spots: ['coffee', 'dinner', 'arcade'], them: ['point', 'happy'], say: tx('New rule. We order the thing neither of us can pronounce.', 'Aturan baru. Kita pesan yang nggak bisa kita baca namanya.'), choices: [
    c('cheer', tx('Brave man', 'Berani juga kamu'), tx('I am. I was scared of soup until I was nine.', 'Emang. Aku takut sup sampai umur sembilan.')),
    c('join', tx('Order two', 'Pesan dua'), tx('It\'s a sandwich. A very confusing sandwich. Ten out of ten.', 'Ternyata roti isi. Roti isi yang membingungkan. Sepuluh dari sepuluh.')),
    c('argue', tx('I want toast', 'Aku mau roti bakar'), tx('Toast. Okay. Toast is also a food, I guess.', 'Roti bakar. Oke. Roti bakar juga makanan sih.')),
  ] },
  { id: 'brian-low', who: 'brian', low: true, them: ['hands_in_pockets', 'upset'], say: tx('The bakery cut my hours. I haven\'t told anyone. I told the dog.', 'Jam kerjaku di toko roti dikurangin. Aku belum cerita ke siapa-siapa. Ke anjingku udah.'), choices: [
    c('laugh', tx('What did he say?', 'Dia bilang apa?'), tx('He licked my knee. Never mind. Forget I said it.', 'Dia jilat lututku. Nggak usah dipikirin. Lupain aja.')),
    c('listen', tx('Tell me everything', 'Cerita aja semuanya'), tx('Thanks. I practiced that sentence for two days, you know.', 'Makasih. Kalimat tadi aku latih dua hari, lho.')),
    c('cheer', tx('You\'ll bounce back', 'Pasti bangkit lagi'), tx('Yeah. Probably. I bounce. I\'m a very bouncy guy.', 'Iya. Mungkin. Aku kan gampang mantul.')),
  ] },

  // ── Sasha: Proud. Wants applause, never laughter. ──
  { id: 'sasha-lap', who: 'sasha', them: ['runway', 'smug'], say: tx('Watch this walk. Three people have already copied it today.', 'Lihat cara gue jalan. Hari ini udah tiga orang yang niru.'), choices: [
    c('laugh', tx('You nearly tripped', 'Tadi hampir kesandung'), tx('I didn\'t trip. The ground was early.', 'Gue nggak kesandung. Lantainya aja kecepetan.')),
    c('tease', tx('I counted two', 'Gue ngitungnya dua'), tx('The third was subtle. You wouldn\'t have noticed.', 'Yang ketiga halus. Lo nggak bakal ngeh.')),
    c('cheer', tx('Applaud', 'Tepuk tangan'), tx('Louder. No, that was good. Again tomorrow?', 'Lebih kenceng. Eh, udah bagus. Besok lagi?')),
  ] },
  { id: 'sasha-coat', who: 'sasha', them: ['collar', 'smug'], say: tx('Someone asked where I got this coat. I said "2019". They cried.', 'Ada yang nanya mantel ini beli di mana. Gue jawab "2019". Dia nangis.'), choices: [
    c('cheer', tx('Iconic answer', 'Jawaban ikonik'), tx('I know. I wrote it down. You may quote me.', 'Emang. Udah gue catet. Boleh lo kutip.')),
    c('laugh', tx('You made them cry?', 'Lo bikin nangis?'), tx('It was admiration. Obviously. Why is that funny?', 'Itu nangis kagum. Jelas. Lucunya di mana?')),
    c('argue', tx('I had one first', 'Gue duluan punya'), tx('We agreed never to discuss dates. We signed a napkin.', 'Kita kan sepakat nggak bahas tanggal. Udah tanda tangan di tisu.')),
  ] },
  { id: 'sasha-low', who: 'sasha', low: true, them: ['arms_crossed', 'upset'], say: tx('I posted this morning. Nobody accused me of copying. Nobody said anything.', 'Tadi pagi gue posting. Nggak ada yang nuduh gue nyontek. Nggak ada yang ngomong apa-apa.'), choices: [
    c('listen', tx('That sounds lonely', 'Kedengeran sepi'), tx('It was. Tell anyone and I\'ll say you made it up.', 'Emang. Kalau lo cerita ke orang, gue bilang lo ngarang.')),
    c('tease', tx('So you miss me', 'Jadi kangen gue nih'), tx('I regret this entire conversation.', 'Gue nyesel mulai obrolan ini.')),
    c('cheer', tx('The post was good', 'Post-nya bagus kok'), tx('You saw it? Fine. Good. Someone did.', 'Lo lihat? Ya udah. Bagus. Ada yang lihat.')),
  ] },

  // ── Rio: Chaotic. Everything is a bit. ──
  { id: 'rio-pigeon', who: 'rio', spots: ['park'], them: ['point', 'smug'], say: tx('That pigeon is a two. But look at his friend. His friend is management.', 'Merpati itu nilainya dua. Tapi lihat temennya. Temennya level manajer.'), choices: [
    c('listen', tx('Are you okay?', 'Lo nggak apa-apa?'), tx('I\'m fine. Why does everyone ask that near pigeons?', 'Gue baik. Kenapa sih tiap deket merpati ditanya gitu?')),
    c('laugh', tx('Management!', 'Level manajer!'), tx('He has briefcase energy. YES. You see it too.', 'Auranya bawa koper kantor. NAH. Lo juga lihat.')),
    c('argue', tx('That\'s a clear three', 'Itu jelas tiga'), tx('A THREE? With those shoes?', 'TIGA? Dengan sepatu begitu?')),
  ] },
  { id: 'rio-mural', who: 'rio', them: ['jump', 'delighted'], say: tx('My landlord saw the mural of my landlord. He wants bigger muscles.', 'Pemilik kos gue lihat mural muka dia. Dia minta ototnya digedein.'), choices: [
    c('laugh', tx('How big?', 'Segede apa?'), tx('He sent a drawing. The arms are wider than the building.', 'Dia kirim gambar. Lengannya lebih lebar dari gedungnya.')),
    c('cheer', tx('Your first client', 'Klien pertama lo'), tx('I\'m a professional! He\'s paying me in not evicting me.', 'Gue profesional! Bayarannya: gue nggak diusir.')),
    c('listen', tx('How do you feel?', 'Perasaan lo gimana?'), tx('Like you\'ve turned my best bit into homework.', 'Kayak lawakan terbaik gue lo jadiin PR.')),
  ] },
  { id: 'rio-low', who: 'rio', low: true, them: ['hand_on_neck', 'upset'], say: tx('They painted over the big wall. Gray. I walked past it twice looking for it.', 'Tembok gede itu dicat ulang. Abu-abu. Gue lewat dua kali masih nyariin.'), choices: [
    c('laugh', tx('Gray is a choice', 'Abu-abu, berani'), tx('Ha. Yeah. Normally I\'d have said that.', 'Ha. Iya. Biasanya gue yang ngomong gitu.')),
    c('join', tx('We\'ll paint it again', 'Kita lukis lagi'), tx('Maybe. Not today. But maybe.', 'Mungkin. Nggak hari ini. Tapi mungkin.')),
    c('listen', tx('What was on it?', 'Tadinya gambar apa?'), tx('My grandma. In sunglasses. ...Thanks for asking.', 'Nenek gue. Pakai kacamata hitam. ...Makasih udah nanya.')),
  ] },

  // ── June: Gentle. Slow down and hear her out. ──
  { id: 'june-flower', who: 'june', spots: ['park', 'picnic'], them: ['hold', 'smile'], say: tx('This one is a weed, technically. I don\'t think anybody told it.', 'Ini sebenarnya gulma. Kayaknya belum ada yang bilang ke dia.'), choices: [
    c('tease', tx('It looks like one', 'Emang kelihatan'), tx('Oh. I\'ll put it back. Sorry, little one.', 'Oh. Aku balikin ya. Maaf, kecil.')),
    c('listen', tx('What\'s it called?', 'Namanya apa?'), tx('Self-heal. It grows best where people walk. Isn\'t that nice?', 'Self-heal. Tumbuhnya paling subur di tempat orang lewat. Manis, kan?')),
    c('laugh', tx('Don\'t tell it now', 'Jangan bilang ke dia'), tx('Shh! It can hear you. It\'s having a good day.', 'Sst! Nanti dia dengar. Harinya lagi bagus.')),
  ] },
  { id: 'june-linen', who: 'june', them: ['weight_shift', 'smile'], say: tx('I ironed this for an hour. Then I sat down. That was the whole outfit.', 'Aku setrika ini sejam. Terus aku duduk. Udah, tamat outfit-nya.'), choices: [
    c('listen', tx('Tell me about it', 'Ceritain dong'), tx('It was my mom\'s tablecloth. You\'re the first person I\'ve told.', 'Ini dulunya taplak meja ibuku. Kamu orang pertama yang aku kasih tahu.')),
    c('join', tx('I\'ll sit down too', 'Aku ikut duduk'), tx('Now we\'re both wrinkled. That\'s much better.', 'Sekarang kita sama-sama kusut. Lebih enak begini.')),
    c('tease', tx('Very crumpled chic', 'Kusut estetik'), tx('Is it bad? You can say. No, don\'t say.', 'Jelek, ya? Bilang aja. Eh, jangan deh.')),
  ] },
  { id: 'june-quiet', who: 'june', them: ['think', 'calm'], say: tx('I filmed a meadow for six minutes. My phone asked if I was still there.', 'Aku rekam padang rumput enam menit. HP-ku sampai nanya aku masih di situ nggak.'), choices: [
    c('cheer', tx('Post all of it', 'Post semuanya'), tx('All six? There\'s a very good bee at minute four.', 'Enam-enamnya? Di menit keempat ada lebah bagus banget.')),
    c('tease', tx('Were you?', 'Emang masih?'), tx('I thought so. Now I\'m not sure.', 'Kayaknya iya. Sekarang aku jadi nggak yakin.')),
    c('listen', tx('What did you hear?', 'Kamu dengar apa?'), tx('Nobody asks that. Wind, mostly. One cow with opinions.', 'Nggak pernah ada yang nanya itu. Angin. Sama satu sapi yang banyak pendapat.')),
  ] },

  // ── Hugo: Blunt. Respects a fight, distrusts praise. ──
  { id: 'hugo-park', who: 'harsh-critic', spots: ['park'], them: ['arms_crossed', 'bored'], say: tx('One star. Too much sky. The duck was unprofessional.', 'Satu bintang. Kebanyakan langit. Bebeknya nggak profesional.'), choices: [
    c('cheer', tx('So well put', 'Tepat banget'), tx('Flattery. Minus one star. You now owe the park.', 'Menjilat. Minus satu bintang. Sekarang lo utang sama taman ini.')),
    c('argue', tx('He\'s a five', 'Dia bintang lima'), tx('A five! On what grounds? ...Fine. His left side is a four.', 'Lima! Dasarnya apa? ...Oke. Sisi kirinya empat.')),
    c('laugh', tx('Laugh at the duck', 'Ketawain bebeknya'), tx('Don\'t encourage him. He\'s looking over here now.', 'Jangan dikasih hati. Tuh, dia nengok ke sini.')),
  ] },
  { id: 'hugo-cup', who: 'harsh-critic', them: ['think', 'bored'], say: tx('I have reviewed your outfit. Silently. For eleven minutes.', 'Gue udah review outfit lo. Dalam hati. Sebelas menit.'), choices: [
    c('argue', tx('Your coat is worse', 'Mantel lo lebih parah'), tx('Finally. An honest person. It\'s terrible. It was a gift.', 'Akhirnya. Orang jujur. Emang jelek. Ini hadiah.')),
    c('listen', tx('And the verdict?', 'Terus hasilnya?'), tx('Two stars. That\'s a compliment. Read my bio.', 'Dua bintang. Itu pujian. Baca bio gue.')),
    c('cheer', tx('I love your honesty', 'Gue suka jujurnya lo'), tx('Nobody loves it. That\'s how I know it works.', 'Nggak ada yang suka. Makanya gue tahu itu berhasil.')),
  ] },
  { id: 'hugo-low', who: 'harsh-critic', low: true, them: ['hands_in_pockets', 'upset'], say: tx('The café on my street closed. I gave it two stars once. It was a five.', 'Kafe di jalan gue tutup. Dulu gue kasih dua bintang. Padahal lima.'), choices: [
    c('argue', tx('You can fix that', 'Masih bisa diperbaiki'), tx('It\'s closed. You can\'t argue with a shutter. I tried.', 'Udah tutup. Rolling door nggak bisa diajak debat. Udah gue coba.')),
    c('tease', tx('You went soft', 'Lo jadi lembek'), tx('And you went quiet a second too late.', 'Dan lo telat sedetik buat diem.')),
    c('listen', tx('What did you order?', 'Biasanya pesan apa?'), tx('Toast. Every day. They cut it into triangles for me.', 'Roti bakar. Tiap hari. Buat gue, dipotong segitiga.')),
  ] },

  // ── Nova: Cocky. Spar, but don't tag along. ──
  { id: 'nova-loss', who: 'nova', them: ['chin_up', 'smug'], say: tx('Nine hours. Zero wins. Technically nobody has ever lost better.', 'Sembilan jam. Nol menang. Secara teknis, belum ada yang kalah sebagus ini.'), choices: [
    c('join', tx('Let\'s team up', 'Main bareng yuk'), tx('My chair has a waiting list. You\'re on it. Near the end.', 'Kursi gue ada daftar tunggunya. Lo ada di situ. Agak bawah.')),
    c('listen', tx('That sounds hard', 'Kedengeran berat'), tx('It was content. Please don\'t make it a feeling.', 'Itu konten. Tolong jangan dijadiin perasaan.')),
    c('tease', tx('My grandma won once', 'Nenek gue pernah menang'), tx('Bring her. I\'m serious. I want to lose to her live.', 'Bawa ke sini. Serius. Gue mau kalah dari dia pas live.')),
  ] },
  { id: 'nova-fan', who: 'nova', them: ['shades_down', 'smug'], say: tx('Someone just took a photo of me. Act normal. Act like you\'re my assistant.', 'Barusan ada yang foto gue. Biasa aja. Pura-pura jadi asisten gue.'), choices: [
    c('tease', tx('They want the lamp', 'Dia foto lampunya'), tx('The LAMP? ...It is a nice lamp. I hate that. Good one.', 'LAMPUNYA? ...Emang bagus sih lampunya. Sebel. Bagus juga lo.')),
    c('cheer', tx('You\'re so famous', 'Lo terkenal banget'), tx('I know. Say it with less eye contact.', 'Tahu. Ngomongnya jangan sambil natap.')),
    c('join', tx('Get in the photo', 'Ikut masuk foto'), tx('Rule one of my photos: it is a photo of me.', 'Aturan nomor satu foto gue: itu foto gue.')),
  ] },
  { id: 'nova-low', who: 'nova', low: true, them: ['hand_on_neck', 'upset'], say: tx('I turned the camera off last night and just sat there. It was so quiet.', 'Semalem kamera gue matiin terus gue duduk aja. Sepi banget.'), choices: [
    c('tease', tx('Zero viewers?', 'Nol penonton?'), tx('Wow. Yeah. Zero. That was the point.', 'Wow. Iya. Nol. Emang itu intinya.')),
    c('listen', tx('Do you want quiet?', 'Lagi pengen tenang?'), tx('Sometimes. Don\'t clip that. ...Thanks for not clipping that.', 'Kadang. Jangan dijadiin klip. ...Makasih udah nggak ngeklip.')),
    c('argue', tx('Take a day off', 'Libur sehari aja'), tx('You sound like my mom. She\'s usually right. Annoying.', 'Lo kayak nyokap gue. Dia biasanya bener. Nyebelin.')),
  ] },

  // ── Everyone else, by personality (ADR-090): two or three each. ──
  { id: 'hype-stairs', kind: 'Hype', them: ['arms_up', 'delighted'], say: tx('Those stairs! We\'re running up them! Then we find out what\'s up there!', 'Tangga itu! Kita lari naik! Baru kita cari tahu ada apa di atas!'), choices: [
    c('join', tx('Race you', 'Balapan'), tx('A tie! There was nothing up here! It was BRILLIANT!', 'Seri! Di atas nggak ada apa-apa! SERU BANGET!')),
    c('argue', tx('There\'s an elevator', 'Ada lift, lho'), tx('An elevator. Sure. Elevators are fine. For some people.', 'Lift. Oke. Lift juga boleh. Buat sebagian orang.')),
    c('tease', tx('You\'re out of breath', 'Lo ngos-ngosan'), tx('I\'m not. This is. How I. Talk.', 'Nggak. Emang. Gini. Cara gue. Ngomong.')),
  ] },
  { id: 'hype-plan', kind: 'Hype', them: ['show_product', 'happy'], say: tx('I made us matching badges. They say "TEAM". That\'s as far as I got.', 'Gue bikin pin kembaran. Tulisannya "TIM". Baru sampai situ.'), choices: [
    c('argue', tx('Team what?', 'Tim apa?'), tx('I didn\'t think you\'d ask. I\'ll take them back.', 'Nggak nyangka lo bakal nanya. Gue ambil lagi deh.')),
    c('cheer', tx('I love badges', 'Gue suka pin'), tx('I have forty more! I may have a problem!', 'Gue punya empat puluh lagi! Kayaknya gue ada masalah!')),
    c('join', tx('Pin mine on', 'Pasangin punya gue'), tx('TEAM! We are a TEAM! What do teams DO?', 'TIM! Kita TIM! Tim tuh NGAPAIN?')),
  ] },
  { id: 'proud-door', kind: 'Proud', spots: ['coffee', 'dinner', 'arcade'], them: ['chin_up', 'smug'], say: tx('The doorman stood up when I walked in. He was going home, but still.', 'Satpamnya berdiri pas gue masuk. Dia emang mau pulang sih, tapi tetap aja.'), choices: [
    c('laugh', tx('He was going home!', 'Dia mau pulang!'), tx('I included that for honesty. I regret it.', 'Gue cerita itu biar jujur. Nyesel.')),
    c('cheer', tx('He felt it', 'Dia ngerasain'), tx('He did. You could see it in his coat.', 'Iya. Kelihatan dari jaketnya.')),
    c('listen', tx('Does he always?', 'Emang selalu gitu?'), tx('Often enough. Once. Today.', 'Lumayan sering. Sekali. Hari ini.')),
  ] },
  { id: 'proud-shoe', kind: 'Proud', them: ['model_stand', 'calm'], say: tx('I\'ve been standing like this for six minutes. Say something about the shoes.', 'Gue udah berdiri begini enam menit. Komentarin sepatunya dong.'), choices: [
    c('cheer', tx('Perfect shoes', 'Sepatunya sempurna'), tx('Thank you. I can sit down now. My foot is asleep.', 'Makasih. Sekarang gue boleh duduk. Kaki gue kesemutan.')),
    c('argue', tx('They\'re a bit big', 'Agak kegedean'), tx('They\'re Italian. They have room for ambition.', 'Ini Italia. Ada ruang buat ambisi.')),
    c('laugh', tx('Six minutes?!', 'Enam menit?!'), tx('Seven, now. I\'m never telling you things again.', 'Sekarang tujuh. Gue nggak bakal cerita apa-apa lagi ke lo.')),
  ] },
  { id: 'chaos-hat', kind: 'Chaotic', them: ['hat_tip', 'delighted'], say: tx('I swapped hats with a man at the bus stop. He seemed relieved. Should I be worried?', 'Gue tukeran topi sama orang di halte. Dia kelihatan lega. Gue harus khawatir nggak?'), choices: [
    c('laugh', tx('It\'s moving', 'Topinya gerak'), tx('It IS moving. We\'re naming it. We\'re naming it NOW.', 'EMANG gerak. Kita kasih nama. SEKARANG.')),
    c('listen', tx('Did he say why?', 'Dia bilang kenapa?'), tx('You sound like the police. In a nice way. In a bad way.', 'Lo kayak polisi. Dalam arti baik. Dalam arti buruk.')),
    c('join', tx('I want one', 'Gue juga mau'), tx('Next bus is in nine minutes. Bring something to trade.', 'Bus berikutnya sembilan menit lagi. Bawa barang buat ditukar.')),
  ] },
  { id: 'chaos-spoon', kind: 'Chaotic', spots: ['coffee', 'dinner'], them: ['point', 'smug'], say: tx('Bet you I can balance this spoon on anyone in here. Pick someone. Not him. He bites.', 'Taruhan, gue bisa naruh sendok ini di siapa aja di sini. Pilih. Jangan dia. Dia gigit.'), choices: [
    c('listen', tx('How do you know?', 'Tahu dari mana?'), tx('We have history. Now it\'s sad. You made the spoon sad.', 'Ada sejarahnya. Tuh, jadi sedih. Sendoknya jadi sedih gara-gara lo.')),
    c('tease', tx('Balance it on you', 'Taruh di lo aja'), tx('I\'ve had one there since Tuesday. Nobody said.', 'Udah ada satu dari Selasa. Nggak ada yang bilang.')),
    c('laugh', tx('He bites?!', 'Dia gigit?!'), tx('Once! It was my fault! I was dressed as a sandwich!', 'Sekali! Salah gue! Waktu itu gue pakai kostum roti isi!')),
  ] },
  { id: 'gentle-snail', kind: 'Gentle', spots: ['park', 'picnic'], them: ['think', 'smile'], say: tx('Wait. There\'s a snail on the path. Can we go at his speed, just for a bit?', 'Tunggu. Ada siput di jalan. Kita ikut kecepatan dia dulu, sebentar aja, boleh?'), choices: [
    c('listen', tx('Where\'s he going?', 'Dia mau ke mana?'), tx('The wall, I think. He told me with his whole body.', 'Ke tembok, kayaknya. Dia bilang pakai seluruh badannya.')),
    c('tease', tx('That\'ll take hours', 'Bisa seharian nih'), tx('Oh. We can go. He\'ll be alright. Probably.', 'Oh. Kita jalan aja. Dia nggak apa-apa kok. Mungkin.')),
    c('join', tx('Walk like a snail', 'Jalan ala siput'), tx('You\'re very good at this. Slower. There.', 'Kamu jago juga. Pelanin lagi. Nah.')),
  ] },
  { id: 'gentle-letter', kind: 'Gentle', them: ['read', 'calm'], say: tx('I still write letters to my old teacher. I never know how to end them.', 'Aku masih nulis surat ke guruku dulu. Aku nggak pernah tahu cara nutupnya.'), choices: [
    c('listen', tx('What\'s in them?', 'Isinya apa?'), tx('Small things. She liked those. I\'ll tell her you asked.', 'Hal-hal kecil. Beliau suka itu. Nanti aku bilang kamu nanya.')),
    c('cheer', tx('She must love them', 'Beliau pasti suka'), tx('I hope so. She corrects them and sends them back.', 'Semoga. Suratnya dikoreksi, terus dikirim balik.')),
    c('tease', tx('Try calling', 'Telepon aja'), tx('Yes. I guess that is faster.', 'Iya. Emang lebih cepat sih.')),
  ] },
  { id: 'blunt-sign', kind: 'Blunt', them: ['arms_crossed', 'bored'], say: tx('That sign says "best in town". It\'s the only one in town. That\'s not a win.', 'Papan itu bilang "terbaik di kota". Cuma ada satu di kota. Itu bukan menang.'), choices: [
    c('argue', tx('Technically it is', 'Secara teknis menang'), tx('Technically. Hm. I hate that. Good. Carry on.', 'Secara teknis. Hm. Sebel gue. Bagus. Lanjut.')),
    c('cheer', tx('You\'re so right', 'Bener banget'), tx('I know I am. I wanted a conversation, not a nod.', 'Gue tahu gue bener. Gue maunya ngobrol, bukan diangguk-angguk.')),
    c('laugh', tx('Tell them that', 'Bilang ke mereka'), tx('I did. I\'m not allowed back in there.', 'Udah. Gue nggak boleh masuk lagi ke sana.')),
  ] },
  { id: 'blunt-haircut', kind: 'Blunt', them: ['hand_on_neck', 'calm'], say: tx('I told my cousin the haircut was a mistake. She asked. Apparently you\'re supposed to lie.', 'Gue bilang ke sepupu, potongan rambutnya salah. Dia yang nanya. Ternyata harusnya bohong.'), choices: [
    c('cheer', tx('You did great', 'Udah bener kok'), tx('I made her cry at a wedding. Think before you clap.', 'Dia nangis di kondangan. Mikir dulu sebelum tepuk tangan.')),
    c('argue', tx('You could have waited', 'Kan bisa nunggu'), tx('Until when? It grows? ...Until it grows. Fine. Point to you.', 'Nunggu apa? Panjang? ...Nunggu panjang. Oke. Poin buat lo.')),
    c('listen', tx('Was it her wedding?', 'Itu nikahan dia?'), tx('It was. I see now why that matters.', 'Iya. Sekarang gue ngerti kenapa itu penting.')),
  ] },
  { id: 'cocky-window', kind: 'Cocky', them: ['collar', 'smug'], say: tx('See that? Someone just took a photo of me. Act natural. More natural. Like me.', 'Lihat nggak? Barusan ada yang foto gue. Natural aja. Lebih natural. Kayak gue.'), choices: [
    c('tease', tx('That was a pigeon', 'Itu tadi merpati'), tx('A pigeon with TASTE. Careful. I nearly laughed.', 'Merpati yang SELERANYA bagus. Awas. Hampir ketawa gue.')),
    c('join', tx('Pose together', 'Pose bareng'), tx('It was a solo shot. You\'re in my light.', 'Itu foto solo. Lo nutupin cahaya gue.')),
    c('listen', tx('Does it bother you?', 'Lo keganggu nggak?'), tx('Bother me? I moved so they could get my jaw.', 'Keganggu? Gue sampai geser biar rahang gue dapat.')),
  ] },
  { id: 'cocky-arm', kind: 'Cocky', them: ['flex', 'smug'], say: tx('Arm wrestle. Loser buys. I should tell you I\'ve never lost. I\'ve also never done it.', 'Panco. Yang kalah traktir. Gue kasih tahu ya, gue belum pernah kalah. Belum pernah main juga.'), choices: [
    c('join', tx('You\'re on', 'Siapa takut'), tx('That was a warm-up. Doesn\'t count. My elbow slipped.', 'Itu pemanasan. Nggak dihitung. Sikut gue kepeleset.')),
    c('tease', tx('With that arm?', 'Pakai lengan itu?'), tx('Ha! This is the DISPLAY arm. Okay. You\'re fun.', 'Ha! Ini lengan PAJANGAN. Oke. Lo asyik juga.')),
    c('argue', tx('That\'s not a record', 'Itu bukan rekor'), tx('Zero losses. Look it up. It\'s math.', 'Nol kekalahan. Cek aja. Matematika.')),
  ] },
  { id: 'shy-order', kind: 'Shy', spots: ['coffee', 'dinner'], them: ['hand_on_neck', 'upset'], say: tx('They got my order wrong. It\'s fine. I didn\'t want to say. I\'m allergic to it, a bit.', 'Pesananku salah. Nggak apa-apa. Aku nggak enak bilangnya. Aku alergi, dikit.'), choices: [
    c('join', tx('We\'ll go together', 'Kita bilang bareng'), tx('You did the talking and I did the standing. We\'re a good team.', 'Kamu yang ngomong, aku yang berdiri. Tim yang bagus.')),
    c('tease', tx('Just ask them!', 'Ya tinggal bilang!'), tx('I know. I know. I\'ll just look at it, then.', 'Iya. Iya. Aku lihatin aja deh.')),
    c('laugh', tx('A bit?!', 'Dikit?!'), tx('Only the outside. And the inside. It\'s a small sandwich.', 'Cuma luarnya. Sama dalamnya. Roti isinya kecil kok.')),
  ] },
  { id: 'shy-hum', kind: 'Shy', them: ['weight_shift', 'smile'], say: tx('You were humming and I nearly joined in. That\'s... a big day for me.', 'Tadi kamu bersenandung dan aku hampir ikut. Itu... udah besar banget buat aku.'), choices: [
    c('tease', tx('Sing it, then', 'Nyanyi dong'), tx('No. No no. I\'ve never made a sound in my life.', 'Nggak. Nggak nggak. Aku belum pernah bersuara seumur hidup.')),
    c('join', tx('Hum a bit louder', 'Kerasin dikit'), tx('We hummed! With other people HERE! I need to sit down.', 'Kita bersenandung! Padahal ada ORANG! Aku harus duduk.')),
    c('cheer', tx('You should!', 'Harusnya ikut!'), tx('Maybe next year. I\'ll practice in the car.', 'Tahun depan mungkin. Aku latihan di mobil dulu.')),
  ] },
  { id: 'steady-watch', kind: 'Steady', them: ['think', 'calm'], say: tx('This was my grandpa\'s watch. It\'s four minutes slow. I\'ve never fixed it.', 'Ini jam tangan kakek gue. Telat empat menit. Nggak pernah gue benerin.'), choices: [
    c('listen', tx('Why not?', 'Kenapa nggak?'), tx('He was always four minutes late. I like that he still is.', 'Kakek emang selalu telat empat menit. Gue seneng dia masih gitu.')),
    c('laugh', tx('So you\'re late too', 'Jadi lo telat juga?'), tx('I\'m never late. I do the math. Never mind.', 'Gue nggak pernah telat. Gue hitung. Udahlah.')),
    c('argue', tx('You should fix it', 'Benerin dong'), tx('I could. I know how. That isn\'t really the point.', 'Bisa. Gue tahu caranya. Tapi bukan itu intinya.')),
  ] },
  { id: 'steady-bench', kind: 'Steady', spots: ['park', 'picnic'], them: ['hands_in_pockets', 'smile'], say: tx('I fixed this bench last spring. Nobody asked. Nobody knows. It used to wobble.', 'Bangku ini gue benerin musim semi lalu. Nggak ada yang nyuruh. Nggak ada yang tahu. Dulu goyang.'), choices: [
    c('laugh', tx('You FIXED a bench?', 'Lo BENERIN bangku?'), tx('Someone had to. It\'s only a bench. Forget it.', 'Harus ada yang ngerjain. Cuma bangku. Lupain aja.')),
    c('cheer', tx('A hero', 'Pahlawan'), tx('Easy. It was four screws.', 'Santai. Cuma empat sekrup.')),
    c('listen', tx('What made you?', 'Kenapa dibenerin?'), tx('An old couple uses it on Sundays. I saw them wobble.', 'Tiap Minggu ada kakek-nenek duduk di sini. Gue lihat mereka goyang.')),
  ] },
];

export function findMoment(id: string | undefined): HangoutMomentDef | undefined {
  return HANGOUT_MOMENTS.find((m) => m.id === id);
}

export type Landing = 'love' | 'ok' | 'hate';

/** How a reaction goes down with this person in this moment. */
export function landing(moment: HangoutMomentDef, react: Reaction, who = moment.who ?? ''): Landing {
  if (moment.low) return react === LOW_MOOD.loves ? 'love' : LOW_MOOD.hates.includes(react) ? 'hate' : 'ok';
  const t = PERSONALITIES[moment.kind ?? PERSONALITY_OF[who]];
  return react === t.loves ? 'love' : react === t.hates ? 'hate' : 'ok';
}

/** How they look afterwards. */
export const LANDING_STAGE: Record<Landing, StagePose> = { love: ['clap', 'delighted'], ok: ['shrug', 'happy'], hate: ['arms_crossed', 'pout'] };
/** After a bad day's talk, a smaller smile. */
export const LOW_LOVE_STAGE: StagePose = ['weight_shift', 'smile'];
