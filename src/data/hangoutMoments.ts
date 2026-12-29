// ─────────────────────────────────────────────────────────────
// HANGOUT MOMENTS (v0.9, ADR-080): halfway through a hangout the other
// person does something, and the player picks one of three reactions.
//
// What each kind of person loves and can't stand is their personality
// (data/personalities.ts). The Hangouts tab always shows it, so the
// player can choose the reaction that fits (ADR-104).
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

import { HANGOUT_TALKS } from './hangoutTalks';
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
  { id: 'brian-pastry', who: 'brian', spots: ['park'], them: ['arms_up', 'delighted'], say: tx('I brought six pastries, three for each of us. Want to race to finish them?', 'Aku bawa enam roti, masing-masing tiga. Mau balapan ngabisinnya nggak?'), choices: [
    c('argue', tx('Say racing is unsafe', 'Bilang balapan bahaya'), tx('Oh. I even made a scoreboard for it, but I guess we won\'t race.', 'Oh. Padahal aku udah bikin papan skornya, tapi ya udah, nggak jadi balapan.')),
    c('join', tx('Race him', 'Ikut balapan'), tx('You put two in your mouth at once! I\'m so proud of you.', 'Kamu masukin dua sekaligus! Aku bangga banget sama kamu.')),
    c('laugh', tx('Laugh at the crumbs', 'Ketawain remahnya'), tx('I have crumbs in my eyebrows, don\'t I? That\'s okay, it was worth it.', 'Ada remah di alisku, ya? Nggak apa-apa, sepadan kok.')),
  ] },
  { id: 'brian-dog', who: 'brian', them: ['phone', 'delighted'], say: tx('My dog is scared of a trash can near here. Want to help me bark at it for him?', 'Anjingku takut sama tong sampah dekat sini. Mau bantu aku gonggongin tongnya?'), choices: [
    c('join', tx('Bark at it', 'Gonggongin'), tx('It didn\'t bark back, so we won! I\'m telling him when I get home.', 'Tongnya nggak ngelawan, jadi kita menang! Nanti di rumah aku ceritain ke dia.')),
    c('listen', tx('Ask about it', 'Tanya soal tongnya'), tx('It\'s a green can that stands on our corner, and he won\'t walk past it.', 'Tongnya hijau, ada di pojok jalan, dan dia nggak mau lewat situ.')),
    c('argue', tx('Say it\'s just trash', 'Bilang itu cuma tong'), tx('I know it\'s just a can. I wanted to do something nice for him.', 'Aku tahu itu cuma tong. Aku kan pengen nyenengin dia.')),
  ] },
  { id: 'brian-dance', who: 'brian', them: ['bopA', 'delighted'], say: tx('I love this song! I only know one dance for it, and it\'s mostly elbows.', 'Aku suka lagu ini! Aku cuma tahu satu tariannya, dan isinya kebanyakan sikut.'), choices: [
    c('tease', tx('Tease his dancing', 'Godain tariannya'), tx('Only four out of ten? People liked this dance at weddings!', 'Cuma empat dari sepuluh? Di kondangan orang-orang suka tarian ini!')),
    c('argue', tx('Say people are looking', 'Bilang orang pada lihat'), tx('Oh, you\'re embarrassed. I\'ll dance smaller, then.', 'Oh, kamu malu ya. Aku kecilin deh jogetnya.')),
    c('join', tx('Dance with him', 'Ikut joget'), tx('We did it at the same time! I think somebody even clapped for us.', 'Kita kompak banget! Kayaknya ada yang tepuk tangan buat kita.')),
  ] },
  { id: 'brian-menu', who: 'brian', spots: ['coffee', 'dinner', 'arcade'], them: ['point', 'happy'], say: tx('Let\'s order the dish that neither of us can pronounce.', 'Yuk pesan makanan yang namanya sama-sama nggak bisa kita baca.'), choices: [
    c('cheer', tx('Call him brave', 'Bilang dia berani'), tx('Thank you! I was scared of soup until I was nine, so this is big for me.', 'Makasih! Aku takut sup sampai umur sembilan, jadi ini kemajuan besar.')),
    c('join', tx('Order two', 'Pesan dua'), tx('It turned out to be a sandwich, and I love it. Ten out of ten.', 'Ternyata roti isi, dan aku suka banget. Sepuluh dari sepuluh.')),
    c('argue', tx('Ask for toast', 'Minta roti bakar'), tx('Okay, toast it is. I was hoping we\'d try something new, though.', 'Oke, roti bakar aja. Padahal aku berharap kita coba yang baru.')),
  ] },
  { id: 'brian-low', who: 'brian', low: true, them: ['hands_in_pockets', 'upset'], say: tx('The bakery cut my hours. You\'re the first person I\'ve told.', 'Jam kerjaku di toko roti dikurangin. Kamu orang pertama yang aku kasih tahu.'), choices: [
    c('laugh', tx('Joke about free bread', 'Bercanda soal roti gratis'), tx('I was trying to tell you something serious. Never mind, forget I said it.', 'Aku lagi cerita serius. Nggak apa-apa, lupain aja.')),
    c('listen', tx('Ask him to explain', 'Minta dia cerita'), tx('Thanks for listening. I practiced telling you for two days.', 'Makasih udah dengerin. Aku latihan cerita ke kamu dua hari.')),
    c('cheer', tx('Say he\'ll bounce back', 'Bilang dia bakal bangkit'), tx('Yeah, probably. I usually get back up in the end.', 'Iya, mungkin. Biasanya aku bangkit lagi kok.')),
  ] },

  // ── Sasha: Proud. Wants applause, never laughter. ──
  { id: 'sasha-lap', who: 'sasha', them: ['runway', 'smug'], say: tx('Look at how I walk. Three people have already copied it today.', 'Lihat cara gue jalan. Hari ini udah tiga orang yang niru.'), choices: [
    c('laugh', tx('Laugh at her stumble', 'Ketawain dia kesandung'), tx('I didn\'t trip. The floor is uneven here, and it\'s not funny.', 'Gue nggak kesandung. Lantainya nggak rata, dan itu nggak lucu.')),
    c('tease', tx('Say you counted two', 'Bilang cuma dua orang'), tx('The third one was hard to see. You just didn\'t notice.', 'Yang ketiga susah kelihatan. Lo aja yang nggak ngeh.')),
    c('cheer', tx('Applaud', 'Tepuk tangan'), tx('Thank you, I needed that. You can clap for me again tomorrow.', 'Makasih, gue butuh itu. Besok boleh tepuk tangan lagi.')),
  ] },
  { id: 'sasha-coat', who: 'sasha', them: ['collar', 'smug'], say: tx('Someone asked where I got this coat. I bought it in 2019, so they can\'t get one.', 'Ada yang nanya mantel ini beli di mana. Gue beli 2019, jadi dia nggak bisa dapat.'), choices: [
    c('cheer', tx('Praise her answer', 'Puji jawabannya'), tx('I know, it was a great answer. You can quote me on it.', 'Emang, jawabannya keren. Boleh lo kutip.')),
    c('laugh', tx('Laugh about it', 'Ketawain'), tx('They admired my coat. I don\'t see what\'s funny about that.', 'Dia kagum sama mantel gue. Gue nggak ngerti lucunya di mana.')),
    c('argue', tx('Say yours was first', 'Bilang kamu duluan punya'), tx('We agreed to stop arguing about who had things first.', 'Kita kan udah sepakat nggak debat lagi siapa yang duluan.')),
  ] },
  { id: 'sasha-low', who: 'sasha', low: true, them: ['arms_crossed', 'upset'], say: tx('I posted this morning and nobody said anything, not even a mean comment.', 'Tadi pagi gue posting dan nggak ada yang komentar, yang jahat juga nggak ada.'), choices: [
    c('listen', tx('Say that sounds lonely', 'Bilang pasti rasanya sepi'), tx('It was. Please don\'t tell anyone I said that.', 'Emang. Tolong jangan cerita ke siapa-siapa ya.')),
    c('tease', tx('Say she misses you', 'Bilang dia kangen kamu'), tx('I miss the comments, not you. Forget I said anything.', 'Gue kangen komentarnya, bukan lo. Udah, lupain aja.')),
    c('cheer', tx('Say you liked it', 'Bilang post-nya bagus'), tx('You saw it? Good. At least somebody did.', 'Lo lihat? Bagus deh. Paling nggak ada yang lihat.')),
  ] },

  // ── Rio: Chaotic. Everything is a bit. ──
  { id: 'rio-pigeon', who: 'rio', spots: ['park'], them: ['point', 'smug'], say: tx('That pigeon looks lazy, but his friend looks like a manager. Look at him!', 'Merpati itu kelihatan malas, tapi temennya kayak manajer. Lihat deh!'), choices: [
    c('listen', tx('Ask if he\'s okay', 'Tanya dia nggak apa-apa'), tx('I\'m fine. I was joking about the pigeon, you don\'t have to worry.', 'Gue baik. Tadi gue bercanda soal merpatinya, nggak usah khawatir.')),
    c('laugh', tx('Laugh at the manager', 'Ketawain manajernya'), tx('Yes! You can see it too, he walks like he\'s late for a meeting.', 'Nah! Lo juga lihat, jalannya kayak telat rapat.')),
    c('argue', tx('Rate his friend lower', 'Nilai temennya lebih rendah'), tx('Only a three? He\'s the best-dressed pigeon in the whole park.', 'Cuma tiga? Dia merpati paling rapi di taman ini.')),
  ] },
  { id: 'rio-mural', who: 'rio', them: ['jump', 'delighted'], say: tx('I painted my landlord on a wall. He saw it and asked for bigger muscles.', 'Gue ngelukis pemilik kos di tembok. Dia lihat dan minta ototnya digedein.'), choices: [
    c('laugh', tx('Laugh about the muscles', 'Ketawain ototnya'), tx('He even sent a drawing. The arms are wider than the building!', 'Dia sampai kirim gambar. Lengannya lebih lebar dari gedungnya!')),
    c('cheer', tx('Celebrate his first client', 'Rayain klien pertamanya'), tx('That makes me a professional! He pays me by letting me stay.', 'Berarti gue profesional! Bayarannya, gue boleh tetap tinggal di kos.')),
    c('listen', tx('Ask how he feels', 'Tanya perasaannya'), tx('I wanted to joke about it, not talk about my feelings.', 'Gue maunya bercanda soal ini, bukan ngomongin perasaan.')),
  ] },
  { id: 'rio-low', who: 'rio', low: true, them: ['hand_on_neck', 'upset'], say: tx('They painted over my big wall. It\'s gray now, and I walked past it twice.', 'Tembok besar gue dicat ulang. Sekarang abu-abu, dan gue sampai lewat dua kali.'), choices: [
    c('laugh', tx('Joke about the gray', 'Bercanda soal abu-abu'), tx('I usually make jokes like that, but I don\'t feel like it today.', 'Biasanya gue yang bercanda gitu, tapi hari ini lagi nggak pengen.')),
    c('join', tx('Offer to repaint it', 'Ajak lukis lagi'), tx('Maybe we can, but not today.', 'Mungkin bisa, tapi nggak hari ini.')),
    c('listen', tx('Ask what was painted', 'Tanya tadinya gambar apa'), tx('It was my grandma in sunglasses. Thanks for asking.', 'Nenek gue, pakai kacamata hitam. Makasih udah nanya.')),
  ] },

  // ── June: Gentle. Slow down and hear her out. ──
  { id: 'june-flower', who: 'june', spots: ['park', 'picnic'], them: ['hold', 'smile'], say: tx('This flower is called a weed, but I think it\'s pretty. I picked one for you.', 'Bunga ini disebut gulma, tapi menurutku cantik. Aku petik satu buat kamu.'), choices: [
    c('tease', tx('Tease her about it', 'Godain bunganya'), tx('Oh, you don\'t like it. I\'ll put it back, then.', 'Oh, kamu nggak suka ya. Aku taruh lagi aja.')),
    c('listen', tx('Ask its name', 'Tanya namanya'), tx('It\'s called self-heal, and it grows best where people walk.', 'Namanya self-heal, dan paling subur di tempat orang lewat.')),
    c('laugh', tx('Laugh about it', 'Ketawain'), tx('You\'re laughing, but the bees take this flower very seriously.', 'Kamu ketawa, tapi buat para lebah, bunga ini urusan serius.')),
  ] },
  { id: 'june-linen', who: 'june', them: ['weight_shift', 'smile'], say: tx('I ironed this for an hour, then sat down and it wrinkled again.', 'Aku setrika ini sejam, terus aku duduk dan kusut lagi.'), choices: [
    c('listen', tx('Ask about it', 'Tanya soal bajunya'), tx('It was my mom\'s tablecloth. You\'re the first person I\'ve told.', 'Ini dulunya taplak meja ibuku. Kamu orang pertama yang aku kasih tahu.')),
    c('join', tx('Sit down with her', 'Ikut duduk'), tx('Now we\'re both wrinkled, and I feel much better.', 'Sekarang kita sama-sama kusut, jadi aku lebih tenang.')),
    c('tease', tx('Tease the wrinkles', 'Godain kusutnya'), tx('Does it look that bad? I shouldn\'t have asked.', 'Emang jelek banget ya? Harusnya aku nggak nanya.')),
  ] },
  { id: 'june-quiet', who: 'june', them: ['think', 'calm'], say: tx('I filmed a meadow for six minutes, and my phone asked if I was still there.', 'Aku rekam padang rumput enam menit, dan HP-ku nanya aku masih di situ nggak.'), choices: [
    c('cheer', tx('Tell her to post', 'Suruh dia posting'), tx('All six minutes? There is a nice bee at minute four.', 'Enam-enamnya? Di menit keempat ada lebah yang bagus.')),
    c('tease', tx('Tease her about it', 'Godain dia'), tx('I thought it was a nice video, but now I\'m not sure.', 'Tadinya menurutku videonya bagus, sekarang aku jadi nggak yakin.')),
    c('listen', tx('Ask what she heard', 'Tanya dia dengar apa'), tx('Nobody ever asks that. I heard the wind, and a cow far away.', 'Nggak pernah ada yang nanya itu. Aku dengar angin, sama sapi di kejauhan.')),
  ] },

  // ── Hugo: Blunt. Respects a fight, distrusts praise. ──
  { id: 'hugo-park', who: 'harsh-critic', spots: ['park'], them: ['arms_crossed', 'bored'], say: tx('I give this park one star. There\'s too much sky, and the duck keeps yelling.', 'Gue kasih taman ini satu bintang. Langitnya kebanyakan, bebeknya berisik.'), choices: [
    c('cheer', tx('Praise his review', 'Puji review-nya'), tx('Don\'t flatter me. I\'m taking away another star for that.', 'Jangan menjilat. Gue kurangin satu bintang lagi gara-gara itu.')),
    c('argue', tx('Defend the duck', 'Bela bebeknya'), tx('A five? Give me one reason. Okay, his left side is a four.', 'Lima? Kasih gue satu alasan. Oke, sisi kirinya empat.')),
    c('laugh', tx('Laugh at the duck', 'Ketawain bebeknya'), tx('Don\'t encourage him, now he\'s walking over here.', 'Jangan dikasih hati, sekarang dia jalan ke sini.')),
  ] },
  { id: 'hugo-cup', who: 'harsh-critic', them: ['think', 'bored'], say: tx('I\'ve been reviewing your outfit in my head for the last eleven minutes.', 'Gue udah sebelas menit nge-review outfit lo dalam hati.'), choices: [
    c('argue', tx('Criticize his coat', 'Kritik mantelnya'), tx('Finally, an honest person! It is terrible. It was a gift.', 'Akhirnya, orang jujur! Emang jelek. Ini hadiah.')),
    c('listen', tx('Ask for the verdict', 'Tanya hasilnya'), tx('I give it two stars, and from me that\'s a compliment.', 'Gue kasih dua bintang, dan dari gue itu pujian.')),
    c('cheer', tx('Praise his honesty', 'Puji kejujurannya'), tx('People who say they love honesty never do. I don\'t trust that.', 'Orang yang bilang suka kejujuran biasanya bohong. Gue nggak percaya.')),
  ] },
  { id: 'hugo-low', who: 'harsh-critic', low: true, them: ['hands_in_pockets', 'upset'], say: tx('The café on my street closed. I gave it two stars, but it deserved five.', 'Kafe di jalan gue tutup. Gue kasih dua bintang, padahal pantasnya lima.'), choices: [
    c('argue', tx('Say it\'s fixable', 'Bilang masih bisa diperbaiki'), tx('I can\'t, because it\'s already closed. A better review won\'t help now.', 'Nggak bisa, kafenya udah tutup. Review bagus nggak ada gunanya sekarang.')),
    c('tease', tx('Tease him about it', 'Godain dia'), tx('I\'m sad about this, and you made it a joke.', 'Gue lagi sedih, malah lo jadiin bercandaan.')),
    c('listen', tx('Ask what he ordered', 'Tanya dia pesan apa'), tx('I had toast every day, and they cut it into triangles for me.', 'Tiap hari gue pesan roti bakar, dan mereka potongin segitiga buat gue.')),
  ] },

  // ── Nova: Cocky. Spar, but don't tag along. ──
  { id: 'nova-loss', who: 'nova', them: ['chin_up', 'smug'], say: tx('I streamed for nine hours and lost every game. At least it was fun to watch.', 'Gue live sembilan jam dan kalah terus. Paling nggak, seru ditonton.'), choices: [
    c('join', tx('Offer to team up', 'Ajak main bareng'), tx('I play alone. A lot of people ask, so you\'ll have to wait.', 'Gue main sendiri. Banyak yang ngajak, jadi lo antre dulu.')),
    c('listen', tx('Say that sounds hard', 'Bilang pasti berat'), tx('It was just a stream, so you don\'t have to feel sorry for me.', 'Itu cuma live kok, nggak usah kasihan sama gue.')),
    c('tease', tx('Say your grandma won', 'Bilang nenekmu pernah menang'), tx('Your grandma won more than I did? Bring her on my next stream!', 'Nenek lo lebih sering menang dari gue? Ajak dia ke live gue berikutnya!')),
  ] },
  { id: 'nova-fan', who: 'nova', them: ['shades_down', 'smug'], say: tx('Someone just took a photo of me. Pretend you\'re my assistant.', 'Barusan ada yang foto gue. Pura-pura jadi asisten gue.'), choices: [
    c('tease', tx('Say it\'s the lamp', 'Bilang dia foto lampu'), tx('They wanted the lamp? It is a nice lamp. Okay, that was funny.', 'Dia foto lampunya? Emang bagus sih lampunya. Oke, itu lucu.')),
    c('cheer', tx('Call her famous', 'Bilang dia terkenal'), tx('I know I am. You don\'t have to stare at me while you say it.', 'Gue tahu. Nggak usah natap gue pas ngomongnya.')),
    c('join', tx('Get in the photo', 'Ikut masuk foto'), tx('Please step out. A photo of me should only have me in it.', 'Minggir dong. Foto gue isinya cuma gue.')),
  ] },
  { id: 'nova-low', who: 'nova', low: true, them: ['hand_on_neck', 'upset'], say: tx('I turned the camera off last night and just sat there. It was very quiet.', 'Semalem gue matiin kamera terus duduk aja. Sepi banget.'), choices: [
    c('tease', tx('Tease her about viewers', 'Godain soal penontonnya'), tx('I turned it off because I wanted zero viewers. That wasn\'t funny.', 'Gue matiin karena emang pengen nol penonton. Itu nggak lucu.')),
    c('listen', tx('Ask if she needed quiet', 'Tanya apa dia lagi butuh tenang'), tx('Sometimes I do. Thanks for not sharing that with anyone.', 'Kadang iya. Makasih udah nggak cerita ke siapa-siapa.')),
    c('argue', tx('Tell her to rest', 'Suruh dia libur'), tx('My mom says the same thing, and she\'s usually right.', 'Nyokap gue bilang hal yang sama, dan dia biasanya bener.')),
  ] },

  // ── Everyone else, by personality (ADR-090): two or three each. ──
  { id: 'hype-stairs', kind: 'Hype', them: ['arms_up', 'delighted'], say: tx('Let\'s run up those stairs and find out what\'s at the top!', 'Ayo lari naik tangga itu dan cari tahu ada apa di atas!'), choices: [
    c('join', tx('Race up the stairs', 'Balapan naik tangga'), tx('It\'s a tie! There\'s nothing up here, but that was so much fun!', 'Seri! Di atas nggak ada apa-apa, tapi seru banget!')),
    c('argue', tx('Point out the elevator', 'Tunjuk liftnya'), tx('I know there\'s an elevator. I wanted us to run together.', 'Tahu kok ada lift. Maunya kan kita lari bareng.')),
    c('tease', tx('Tease them for panting', 'Godain napasnya'), tx('I\'m not out of breath, I just need to stop for a minute!', 'Bukan ngos-ngosan, cuma perlu berhenti sebentar!')),
  ] },
  { id: 'hype-plan', kind: 'Hype', them: ['show_product', 'happy'], say: tx('I made us matching badges that say "TEAM". Do you want one?', 'Ini ada pin kembaran buat kita, tulisannya "TIM". Mau satu?'), choices: [
    c('argue', tx('Ask what it\'s for', 'Tanya tim buat apa'), tx('I thought you\'d like it. I\'ll take them back, then.', 'Gue kira lo bakal suka. Gue ambil lagi deh.')),
    c('cheer', tx('Say you love badges', 'Bilang suka pin'), tx('I\'m glad, because I have forty more at home!', 'Untung deh, soalnya gue masih punya empat puluh lagi di rumah!')),
    c('join', tx('Put one on', 'Pakai satu'), tx('Now we\'re a real team! All we need is a secret handshake!', 'Sekarang kita tim beneran! Tinggal bikin salam rahasia!')),
  ] },
  { id: 'proud-door', kind: 'Proud', spots: ['coffee', 'dinner', 'arcade'], them: ['chin_up', 'smug'], say: tx('The doorman stood up when I walked in. He was going home, but it felt nice.', 'Satpamnya berdiri pas gue masuk. Dia emang mau pulang, tapi gue seneng.'), choices: [
    c('laugh', tx('Laugh about it', 'Ketawain'), tx('I told you that because I was being honest. Now I wish I hadn\'t.', 'Gue cerita itu karena jujur. Sekarang gue nyesel.')),
    c('cheer', tx('Say he was impressed', 'Bilang satpamnya kagum'), tx('You think so too? I thought I saw him smile at me.', 'Menurut lo juga gitu? Kayaknya dia senyum ke gue.')),
    c('listen', tx('Ask if it\'s normal', 'Tanya emang sering gitu'), tx('It only happened once, today. I hope it happens again.', 'Baru sekali, hari ini. Semoga kejadian lagi.')),
  ] },
  { id: 'proud-shoe', kind: 'Proud', them: ['model_stand', 'calm'], say: tx('I\'ve been standing here for six minutes so you\'d notice my new shoes.', 'Gue berdiri di sini enam menit biar lo ngeh sama sepatu baru gue.'), choices: [
    c('cheer', tx('Praise the shoes', 'Puji sepatunya'), tx('Thank you! Now I can sit down, because my foot is asleep.', 'Makasih! Sekarang gue bisa duduk, soalnya kaki gue kesemutan.')),
    c('argue', tx('Say they\'re too big', 'Bilang sepatunya kegedean'), tx('They\'re Italian, and they\'re supposed to fit like this.', 'Ini sepatu Italia, dan emang ukurannya begini.')),
    c('laugh', tx('Laugh at the wait', 'Ketawain nunggunya'), tx('I\'m not telling you about my shoes ever again.', 'Gue nggak bakal cerita soal sepatu lagi ke lo.')),
  ] },
  { id: 'chaos-hat', kind: 'Chaotic', them: ['hat_tip', 'delighted'], say: tx('I traded hats with a man at the bus stop, and he looked relieved. Is that bad?', 'Tadi tukeran topi sama orang di halte, dan dia kelihatan lega. Bahaya nggak?'), choices: [
    c('laugh', tx('Laugh at the hat', 'Ketawain topinya'), tx('You\'re right, something is moving in it! Let\'s give it a name!', 'Bener, ada yang gerak di dalamnya! Ayo kita kasih nama!')),
    c('listen', tx('Ask why he traded', 'Tanya kenapa dia tukeran'), tx('I didn\'t ask him. You sound like the police right now.', 'Gue nggak nanya. Lo kayak polisi lagi interogasi deh.')),
    c('join', tx('Say you want one', 'Bilang kamu juga mau'), tx('Then let\'s go back to the bus stop! He looked ready to trade his shoes too.', 'Ayo balik ke halte! Kayaknya orang itu rela tukeran sepatu juga.')),
  ] },
  { id: 'chaos-spoon', kind: 'Chaotic', spots: ['coffee', 'dinner'], them: ['point', 'smug'], say: tx('I bet I can balance this spoon on anyone here. Pick someone, but not him. He bites.', 'Taruhan, sendok ini bisa seimbang di kepala siapa aja. Pilih satu, asal bukan dia. Dia gigit.'), choices: [
    c('listen', tx('Ask how they know', 'Tanya tahu dari mana'), tx('He bit me once. I don\'t want to talk about it, and now I feel sad.', 'Dia pernah gigit gue. Gue nggak mau bahas, dan sekarang jadi sedih.')),
    c('tease', tx('Offer yourself instead', 'Tawarin dirimu'), tx('You can, but I already have one on my own head!', 'Boleh, tapi di kepala gue juga udah ada satu!')),
    c('laugh', tx('Laugh about the bite', 'Ketawain gigitannya'), tx('It was my fault, because I was dressed as a sandwich that day!', 'Salah gue sih, waktu itu gue pakai kostum roti isi!')),
  ] },
  { id: 'gentle-snail', kind: 'Gentle', spots: ['park', 'picnic'], them: ['think', 'smile'], say: tx('There\'s a snail on the path. Can we walk at his speed for a while?', 'Ada siput di jalan. Kita jalan sepelan dia dulu, boleh?'), choices: [
    c('listen', tx('Ask where he\'s going', 'Tanya siputnya mau ke mana'), tx('I think he\'s going to that wall. I like that you asked.', 'Kayaknya dia mau ke tembok itu. Aku senang kamu nanya.')),
    c('tease', tx('Tease the slow pace', 'Godain pelannya'), tx('Oh, you want to walk faster. We can go. He\'ll be okay.', 'Oh, kamu mau jalan lebih cepat. Kita jalan aja, dia nggak apa-apa kok.')),
    c('join', tx('Walk like a snail', 'Jalan sepelan siput'), tx('You\'re good at this. It\'s nice to slow down with you.', 'Kamu jago juga. Enak ya jalan pelan sama kamu.')),
  ] },
  { id: 'gentle-letter', kind: 'Gentle', them: ['read', 'calm'], say: tx('I still write letters to my old teacher, but I never know how to end them.', 'Aku masih nulis surat ke guruku dulu, tapi nggak pernah tahu cara nutupnya.'), choices: [
    c('listen', tx('Ask what\'s in them', 'Tanya isi suratnya'), tx('I write about small things, because she likes those. I\'ll tell her you asked.', 'Aku nulis hal-hal kecil, beliau suka itu. Nanti aku bilang kamu nanya.')),
    c('cheer', tx('Say she\'ll love them', 'Bilang beliau pasti suka'), tx('I hope so. She corrects my spelling and sends them back.', 'Semoga. Beliau koreksi ejaanku terus suratnya dikirim balik.')),
    c('tease', tx('Tease them for writing', 'Godain nulis surat'), tx('I know calling is faster, but I like writing to her.', 'Aku tahu telepon lebih cepat, tapi aku suka nulis ke beliau.')),
  ] },
  { id: 'blunt-sign', kind: 'Blunt', them: ['arms_crossed', 'bored'], say: tx('That sign says "best in town", but it\'s the only one in town.', 'Papan itu bilang "terbaik di kota", padahal di kota cuma ada satu.'), choices: [
    c('argue', tx('Argue that it\'s true', 'Debat kalau itu benar'), tx('Okay, if it\'s the only one, it is the best. That\'s a fair point.', 'Oke, kalau cuma satu, ya emang terbaik. Bener juga.')),
    c('cheer', tx('Agree with them', 'Setuju sama dia'), tx('I know I\'m right. I wanted you to disagree so we could talk about it.', 'Gue tahu gue bener. Gue maunya lo nggak setuju biar bisa ngobrol.')),
    c('laugh', tx('Laugh about the sign', 'Ketawain papannya'), tx('I told the owner that, and now I\'m not allowed back in there.', 'Gue bilang gitu ke yang punya, dan sekarang gue nggak boleh masuk lagi.')),
  ] },
  { id: 'blunt-haircut', kind: 'Blunt', them: ['hand_on_neck', 'calm'], say: tx('My cousin asked about her haircut, so I said it looked bad. She got upset.', 'Sepupu nanya soal potongan rambutnya, gue bilang jelek. Dia marah.'), choices: [
    c('cheer', tx('Praise their honesty', 'Puji kejujurannya'), tx('Don\'t praise me for that. I made her cry at a wedding.', 'Jangan dipuji. Dia sampai nangis di kondangan.')),
    c('argue', tx('Say they should\'ve waited', 'Bilang harusnya nunggu'), tx('Until her hair grows back? Okay, that would have been kinder.', 'Nunggu rambutnya panjang? Oke, itu lebih baik sih.')),
    c('listen', tx('Ask whose wedding', 'Tanya itu nikahan siapa'), tx('It was her wedding. I understand now why she was so upset.', 'Itu nikahan dia. Sekarang gue ngerti kenapa dia marah.')),
  ] },
  { id: 'cocky-window', kind: 'Cocky', them: ['collar', 'smug'], say: tx('Someone just took a photo of me. Act natural, and stand like I do.', 'Barusan ada yang foto gue. Bersikap biasa aja, berdirinya kayak gue.'), choices: [
    c('tease', tx('Say it\'s a pigeon', 'Bilang itu cuma merpati'), tx('Then that pigeon has good taste. That\'s funny, you almost got me.', 'Berarti merpatinya punya selera. Lucu, gue hampir ketipu.')),
    c('join', tx('Pose together', 'Pose bareng'), tx('This photo was supposed to be only me, and you\'re blocking my light.', 'Foto ini harusnya cuma gue, dan lo nutupin cahayanya.')),
    c('listen', tx('Ask if it bothers them', 'Tanya keganggu nggak'), tx('No, it doesn\'t. I even turned my head so they\'d get my good side.', 'Nggak kok. Gue malah nengok biar sisi bagus gue kelihatan.')),
  ] },
  { id: 'cocky-arm', kind: 'Cocky', them: ['flex', 'smug'], say: tx('Let\'s arm wrestle, and the loser pays. I\'ve never lost, because I\'ve never done it.', 'Ayo panco, yang kalah traktir. Sampai sekarang belum pernah kalah, soalnya belum pernah coba.'), choices: [
    c('join', tx('Arm wrestle them', 'Terima tantangannya'), tx('That didn\'t count. I was winning right up until we started.', 'Yang tadi nggak dihitung. Sebelum mulai kan gue udah menang.')),
    c('tease', tx('Tease their arm', 'Godain lengannya'), tx('Ha, this arm is only for showing off! You\'re fun, I like that.', 'Ha, lengan ini emang cuma buat pamer! Seru juga bercandanya.')),
    c('argue', tx('Say that\'s no record', 'Bilang itu bukan rekor'), tx('I have zero losses, so it is a record. You can check.', 'Kekalahan gue nol, jadi itu rekor. Cek aja.')),
  ] },
  { id: 'shy-order', kind: 'Shy', spots: ['coffee', 'dinner'], them: ['hand_on_neck', 'upset'], say: tx('They got my order wrong, and I\'m a bit allergic to this. I\'m too shy to tell them.', 'Pesananku salah, dan aku agak alergi sama ini. Aku nggak berani bilang.'), choices: [
    c('join', tx('Go with them', 'Temani bilang ke pelayan'), tx('You did the talking while I stood next to you. Thank you for coming with me.', 'Kamu yang ngomong, aku berdiri di sebelahmu. Makasih udah nemenin.')),
    c('tease', tx('Tease them for hesitating', 'Godain ragunya'), tx('I know I should just ask. I\'ll leave it on my plate instead.', 'Aku tahu tinggal bilang aja. Ya udah, aku biarin di piring.')),
    c('laugh', tx('Laugh about the allergy', 'Ketawain alerginya'), tx('It\'s only a small sandwich, so I think I\'ll be okay.', 'Roti isinya kecil kok, jadi kayaknya aku nggak apa-apa.')),
  ] },
  { id: 'shy-hum', kind: 'Shy', them: ['weight_shift', 'smile'], say: tx('You were humming, and I almost hummed along. I never do that with people around.', 'Tadi kamu bersenandung, dan aku hampir ikut. Aku nggak pernah gitu di depan orang.'), choices: [
    c('tease', tx('Tease them to sing', 'Godain biar nyanyi'), tx('No, please don\'t make me. Now I don\'t want to anymore.', 'Nggak, tolong jangan paksa. Sekarang aku jadi nggak mau.')),
    c('join', tx('Hum together', 'Bersenandung bareng'), tx('We did it, even with other people here! I\'m a little nervous, but happy.', 'Kita berhasil, padahal ada orang lain! Aku agak deg-degan, tapi senang.')),
    c('cheer', tx('Encourage them to hum', 'Semangati biar ikut'), tx('Maybe one day. I\'ll practice when I\'m alone in the car first.', 'Mungkin kapan-kapan. Aku latihan sendiri di mobil dulu.')),
  ] },
  { id: 'steady-watch', kind: 'Steady', them: ['think', 'calm'], say: tx('This was my grandpa\'s watch. It\'s four minutes slow, and I never fixed it.', 'Ini jam tangan kakek gue. Telat empat menit, dan nggak pernah gue benerin.'), choices: [
    c('listen', tx('Ask why not', 'Tanya kenapa nggak'), tx('He was always four minutes late, so it reminds me of him.', 'Kakek selalu telat empat menit, jadi jam ini ngingetin gue sama dia.')),
    c('laugh', tx('Laugh about being late', 'Ketawain soal telat'), tx('I\'m never late, because I add the four minutes. Never mind.', 'Gue nggak pernah telat, karena gue tambahin empat menitnya. Udahlah.')),
    c('argue', tx('Suggest fixing it', 'Saranin benerin'), tx('I know how to fix it. I just like it this way.', 'Bisa sih dibenerin. Cuma lebih suka begini.')),
  ] },
  { id: 'steady-bench', kind: 'Steady', spots: ['park', 'picnic'], them: ['hands_in_pockets', 'smile'], say: tx('I fixed this bench last spring because it wobbled. I\'ve never told anyone.', 'Bangku ini gue benerin musim semi lalu karena goyang. Gue belum pernah cerita.'), choices: [
    c('laugh', tx('Laugh about the bench', 'Ketawain bangkunya'), tx('It\'s only a bench. I\'m sorry I brought it up.', 'Cuma bangku kok. Harusnya gue nggak cerita.')),
    c('cheer', tx('Call them a hero', 'Bilang dia pahlawan'), tx('It was only four screws, but thank you.', 'Cuma empat sekrup kok, tapi makasih.')),
    c('listen', tx('Ask for the reason', 'Tanya kenapa dibenerin'), tx('An old couple sits here every Sunday, and I didn\'t want them to fall.', 'Tiap Minggu ada kakek-nenek duduk di sini, dan gue nggak mau mereka jatuh.')),
  ] },
];

export function findMoment(id: string | undefined): HangoutMomentDef | undefined {
  return HANGOUT_MOMENTS.find((m) => m.id === id) ?? TALK_MOMENTS.find((m) => m.id === id);
}

/** v0.9 (ADR-104): the talks anyone can have, in a moment's shape. */
export const TALK_MOMENTS: HangoutMomentDef[] = HANGOUT_TALKS.map((t) => ({ id: t.id, them: t.them, say: t.say, choices: t.choices.map(([react, label]) => c(react, label, '')) as HangoutMomentDef['choices'] }));

/** What they answer: a talk's answer depends on how the reaction landed. */
export function replyTo(moment: HangoutMomentDef, choice: MomentChoice, who: string): string {
  return choice.reply || HANGOUT_TALKS.find((t) => t.id === moment.id)?.replies[landing(moment, choice.react, who)] || '';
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
