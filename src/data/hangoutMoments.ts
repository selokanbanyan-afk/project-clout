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
  laugh: { name: tx('Laugh', 'Tertawa'), icon: 'laugh', me: ['clap', 'delighted'], memory: tx('You laughed about it', 'Kalian tertawa bersama') },
  argue: { name: tx('Argue', 'Debat'), icon: 'comment', me: ['point', 'smug'], memory: tx('You argued about it', 'Kalian berdebat soal itu') },
  cheer: { name: tx('Cheer', 'Semangati'), icon: 'star', me: ['arms_up', 'delighted'], memory: tx('You cheered them on', 'Kamu menyemangatinya') },
  listen: { name: tx('Listen', 'Dengarkan'), icon: 'sound', me: ['think', 'calm'], memory: tx('You listened', 'Kamu mendengarkan') },
  tease: { name: tx('Tease', 'Goda'), icon: 'spicy', me: ['finger_guns', 'wink'], memory: tx('You teased them', 'Kamu menggodanya') },
  join: { name: tx('Join in', 'Ikut serta'), icon: 'duo', me: ['fist_pump', 'happy'], memory: tx('You joined in', 'Kamu ikut serta') },
};

/** On a bad day the rules are the same for everyone. */
export const LOW_MOOD = { loves: 'listen' as Reaction, hates: ['laugh', 'tease'] as Reaction[] };

export type MomentChoice = { react: Reaction; label: string; reply: string };
export type HangoutMomentDef = { id: string; who?: string; kind?: PersonalityId; low?: boolean; spots?: string[]; them: StagePose; say: string; choices: [MomentChoice, MomentChoice, MomentChoice] };

const c = (react: Reaction, label: string, reply: string): MomentChoice => ({ react, label, reply });

export const HANGOUT_MOMENTS: HangoutMomentDef[] = [
  // ── Brian: Hype. Loves it when you join in. ──
  { id: 'brian-pastry', who: 'brian', spots: ['park'], them: ['arms_up', 'delighted'], say: tx('I brought six pastries, three for each of us. Want to race to finish them?', 'Aku bawa enam roti, tiga untukmu, tiga untukku. Mau lomba siapa yang habis duluan?'), choices: [
    c('argue', tx('Say racing is unsafe', 'Bilang lomba itu bahaya'), tx('Oh. I even made a scoreboard.', 'Oh. Padahal aku sudah bikin papan skornya, loh.')),
    c('join', tx('Race him', 'Terima tantangannya'), tx('You put two in your mouth at once! I\'m so proud of you.', 'Kamu makan dua sekaligus! Aku bangga sekali sama kamu!')),
    c('laugh', tx('Laugh at the crumbs', 'Tertawakan remahnya'), tx('I have crumbs in my eyebrows, don\'t I? It was worth it.', 'Ada remah di alisku, ya? Enggak apa-apa, sepadan kok.')),
  ] },
  { id: 'brian-dog', who: 'brian', them: ['phone', 'delighted'], say: tx('My dog is scared of a trash can near here. Want to help me bark at it for him?', 'Anjingku takut sama tong sampah di dekat sini. Bantu aku menggonggongi tong itu, yuk?'), choices: [
    c('join', tx('Bark at it', 'Gonggongi tongnya'), tx('It didn\'t bark back. We won! I\'m telling him when I get home.', 'Tongnya enggak balas menggonggong. Kita menang! Nanti kuceritakan ke anjingku.')),
    c('listen', tx('Ask about it', 'Tanya soal tongnya'), tx('It\'s the green one on our corner. He won\'t walk past it.', 'Yang hijau, di pojok jalan rumahku. Dia enggak pernah mau lewat situ.')),
    c('argue', tx('Say it\'s just trash', 'Bilang itu cuma tong'), tx('I know it\'s just a can. I wanted to do something nice for him.', 'Aku tahu kok itu cuma tong. Aku cuma mau bikin dia senang.')),
  ] },
  { id: 'brian-dance', who: 'brian', them: ['bopA', 'delighted'], say: tx('I love this song! I only know one dance for it, and it\'s mostly elbows.', 'Aku suka lagu ini! Tapi aku cuma tahu satu tariannya, dan isinya kebanyakan sikut.'), choices: [
    c('tease', tx('Tease his dancing', 'Goda soal tariannya'), tx('Only four out of ten? People liked this dance at weddings!', 'Cuma empat dari sepuluh? Di pesta pernikahan, orang-orang suka tarian ini, loh!')),
    c('argue', tx('Say people are looking', 'Bilang orang-orang melihat'), tx('Oh, you\'re embarrassed. I\'ll dance smaller, then.', 'Oh, kamu malu, ya. Kalau begitu, jogetnya kukecilkan, deh.')),
    c('join', tx('Dance with him', 'Ikut menari'), tx('We did it at the same time! I think somebody even clapped for us.', 'Gerakan kita barengan! Kayaknya tadi ada yang tepuk tangan untuk kita, deh!')),
  ] },
  { id: 'brian-menu', who: 'brian', spots: ['coffee', 'dinner', 'arcade'], them: ['point', 'happy'], say: tx('Let\'s order the dish that neither of us can pronounce.', 'Yuk, pesan makanan yang namanya sama-sama enggak bisa kita baca!'), choices: [
    c('cheer', tx('Call him brave', 'Bilang dia pemberani'), tx('Thank you! I was scared of soup until I was nine.', 'Makasih, ya! Aku takut sup sampai umur sembilan tahun, loh.')),
    c('join', tx('Order two', 'Pesan dua'), tx('It turned out to be a sandwich. I love it! Ten out of ten.', 'Ternyata cuma roti isi. Aku suka! Sepuluh dari sepuluh!')),
    c('argue', tx('Ask for toast', 'Minta roti bakar'), tx('Okay, toast it is. I was hoping we\'d try something new, though.', 'Oke, roti bakar, ya. Padahal aku berharap kita coba yang baru.')),
  ] },
  { id: 'brian-low', who: 'brian', low: true, them: ['hands_in_pockets', 'upset'], say: tx('The bakery cut my hours. You\'re the first person I\'ve told.', 'Jam kerjaku di toko roti dikurangi. Kamu orang pertama yang kuberi tahu.'), choices: [
    c('laugh', tx('Joke about free bread', 'Bercanda soal roti gratis'), tx('I was trying to tell you something serious. Never mind.', 'Aku sedang cerita serius, loh. Ya sudah, enggak usah dipikirkan.')),
    c('listen', tx('Ask him to explain', 'Minta dia bercerita'), tx('Thanks for listening. I practiced telling you for two days.', 'Makasih sudah mendengarkan, ya. Aku latihan dua hari untuk cerita ini.')),
    c('cheer', tx('Say he\'ll bounce back', 'Bilang dia pasti bangkit'), tx('Yeah, probably. I usually get back up.', 'Iya, mungkin. Biasanya aku bangun lagi, kok.')),
  ] },

  // ── Sasha: Proud. Wants applause, never laughter. ──
  { id: 'sasha-lap', who: 'sasha', them: ['runway', 'smug'], say: tx('Look at how I walk. Three people have already copied it today.', 'Lihat caraku berjalan. Hari ini sudah tiga orang yang menirunya.'), choices: [
    c('laugh', tx('Laugh at her stumble', 'Tertawa saat dia tersandung'), tx('I didn\'t trip. The floor is uneven. It\'s not funny.', 'Aku tidak tersandung. Lantainya yang tidak rata. Dan itu tidak lucu.')),
    c('tease', tx('Say you counted two', 'Bilang cuma dua orang'), tx('The third one was hard to see. You just didn\'t notice.', 'Yang ketiga memang sulit terlihat. Kamu saja yang tidak sadar.')),
    c('cheer', tx('Applaud', 'Tepuk tangan'), tx('Thank you, I needed that. You can clap for me again tomorrow.', 'Terima kasih, aku butuh itu. Besok kamu boleh tepuk tangan lagi.')),
  ] },
  { id: 'sasha-coat', who: 'sasha', them: ['collar', 'smug'], say: tx('Someone asked where I got this coat. I said "2019" and walked away.', 'Ada yang bertanya mantel ini beli di mana. Kujawab "2019", lalu aku pergi.'), choices: [
    c('cheer', tx('Praise her answer', 'Puji jawabannya'), tx('I know. You can quote me on it.', 'Memang. Kamu boleh mengutipnya.')),
    c('laugh', tx('Laugh about it', 'Tertawakan'), tx('They admired my coat. I don\'t see what\'s funny about that.', 'Dia mengagumi mantelku. Aku tidak melihat lucunya di mana.')),
    c('argue', tx('Say yours was first', 'Bilang kamu punya duluan'), tx('We agreed to stop arguing about who had things first.', 'Kita sudah sepakat, kan, tidak berdebat lagi soal siapa yang duluan.')),
  ] },
  { id: 'sasha-low', who: 'sasha', low: true, them: ['arms_crossed', 'upset'], say: tx('I posted this morning and nobody said anything. Not even something mean.', 'Tadi pagi aku posting dan tidak ada yang berkomentar. Yang jahat pun tidak ada.'), choices: [
    c('listen', tx('Say that sounds lonely', 'Bilang pasti terasa sepi'), tx('It was. Please don\'t tell anyone I said that.', 'Memang. Tolong jangan cerita ke siapa-siapa, ya.')),
    c('tease', tx('Say she misses you', 'Bilang dia kangen kamu'), tx('I miss the comments, not you. Forget I said anything.', 'Aku kangen komentarnya, bukan kamu. Sudah, lupakan saja.')),
    c('cheer', tx('Say you liked it', 'Bilang kamu suka post-nya'), tx('You saw it? Good. At least somebody did.', 'Kamu melihatnya? Baguslah. Setidaknya ada satu orang.')),
  ] },

  // ── Rio: Chaotic. Everything is a bit. ──
  { id: 'rio-pigeon', who: 'rio', spots: ['park'], them: ['point', 'smug'], say: tx('That pigeon looks lazy, but his friend looks like a manager. Look at him!', 'Merpati itu mukanya malas, tapi temannya kayak manajer. Lihat, deh!'), choices: [
    c('listen', tx('Ask if he\'s okay', 'Tanya apa dia baik-baik saja'), tx('I\'m fine. It was a joke about a pigeon.', 'Gue nggak apa-apa. Itu tadi cuma bercanda soal merpati.')),
    c('laugh', tx('Laugh at the manager', 'Tertawakan manajernya'), tx('Yes! You see it too! He walks like he\'s late for a meeting.', 'Nah! Lo juga lihat, kan? Jalannya kayak lagi telat rapat!')),
    c('argue', tx('Rate his friend lower', 'Beri temannya nilai rendah'), tx('Only a three? He\'s the best-dressed pigeon in the whole park.', 'Cuma tiga? Dia merpati paling rapi di taman ini!')),
  ] },
  { id: 'rio-mural', who: 'rio', them: ['jump', 'delighted'], say: tx('I painted my landlord on a wall. He saw it and asked for bigger muscles.', 'Gue ngelukis bapak kos gue di tembok. Dia lihat, terus minta ototnya digedein.'), choices: [
    c('laugh', tx('Laugh about the muscles', 'Tertawakan ototnya'), tx('He even sent a drawing. The arms are wider than the building!', 'Dia sampai ngirim gambar contoh. Lengannya lebih lebar dari gedungnya!')),
    c('cheer', tx('Celebrate his first client', 'Rayakan klien pertamanya'), tx('That makes me a professional! He pays me by letting me stay.', 'Berarti gue udah profesional! Bayarannya, gue nggak jadi diusir.')),
    c('listen', tx('Ask how he feels', 'Tanya perasaannya'), tx('I wanted to joke about it, not talk about my feelings.', 'Gue maunya bercanda soal ini, bukan curhat.')),
  ] },
  { id: 'rio-low', who: 'rio', low: true, them: ['hand_on_neck', 'upset'], say: tx('They painted over my big wall. It\'s gray now. I walked past it twice.', 'Tembok besar gue dicat ulang. Sekarang abu-abu. Tadi gue sampai kelewatan dua kali.'), choices: [
    c('laugh', tx('Joke about the gray', 'Bercanda soal abu-abu'), tx('I usually make jokes like that, but I don\'t feel like it today.', 'Biasanya gue yang bercanda kayak gitu. Hari ini lagi nggak pengin.')),
    c('join', tx('Offer to repaint it', 'Ajak melukisnya lagi'), tx('Maybe we can, but not today.', 'Mungkin bisa. Tapi jangan hari ini.')),
    c('listen', tx('Ask what was painted', 'Tanya dulu gambarnya apa'), tx('It was my grandma in sunglasses. Thanks for asking.', 'Nenek gue, pakai kacamata hitam. Makasih udah nanya.')),
  ] },

  // ── June: Gentle. Slow down and hear her out. ──
  { id: 'june-flower', who: 'june', spots: ['park', 'picnic'], them: ['hold', 'smile'], say: tx('This flower is called a weed, but I think it\'s pretty. I picked one for you.', 'Orang menyebut bunga ini gulma, tapi menurutku cantik. Aku petik satu untukmu.'), choices: [
    c('tease', tx('Tease her about it', 'Goda soal bunganya'), tx('Oh, you don\'t like it. I\'ll put it back, then.', 'Oh, kamu tidak suka, ya. Kalau begitu, kutaruh lagi saja.')),
    c('listen', tx('Ask its name', 'Tanya namanya'), tx('It\'s called self-heal. It grows best where people walk.', 'Namanya self-heal. Tumbuhnya paling subur di tempat orang lewat.')),
    c('laugh', tx('Laugh about it', 'Tertawakan'), tx('You\'re laughing, but the bees take it very seriously.', 'Kamu tertawa, tapi bagi para lebah, bunga ini urusan serius.')),
  ] },
  { id: 'june-linen', who: 'june', them: ['weight_shift', 'smile'], say: tx('I ironed this for an hour. Then I sat down.', 'Aku menyetrika baju ini satu jam. Lalu aku duduk.'), choices: [
    c('listen', tx('Ask about it', 'Tanya soal bajunya'), tx('It was my mom\'s tablecloth. You\'re the first person I\'ve told.', 'Dulu ini taplak meja ibuku. Kamu orang pertama yang kuberi tahu.')),
    c('join', tx('Sit down with her', 'Ikut duduk'), tx('Now we\'re both wrinkled. I feel much better.', 'Sekarang kita sama-sama kusut. Aku jadi jauh lebih tenang.')),
    c('tease', tx('Tease the wrinkles', 'Goda soal kusutnya'), tx('Does it look that bad? I shouldn\'t have asked.', 'Sejelek itu, ya? Seharusnya aku tidak bertanya.')),
  ] },
  { id: 'june-quiet', who: 'june', them: ['think', 'calm'], say: tx('I filmed a meadow for six minutes. My phone asked if I was still there.', 'Aku merekam padang rumput enam menit. HP-ku bertanya apa aku masih di sana.'), choices: [
    c('cheer', tx('Tell her to post', 'Suruh dia posting'), tx('All six minutes? There is a nice bee at minute four.', 'Enam menit semuanya? Di menit keempat ada lebah yang bagus.')),
    c('tease', tx('Tease her about it', 'Goda dia'), tx('I thought it was a nice video, but now I\'m not sure.', 'Tadinya kupikir videonya bagus. Sekarang aku jadi tidak yakin.')),
    c('listen', tx('Ask what she heard', 'Tanya apa yang terdengar'), tx('Nobody ever asks that. Wind, mostly. And a cow, far away.', 'Belum pernah ada yang bertanya itu. Suara angin. Dan sapi, jauh sekali.')),
  ] },

  // ── Hugo: Blunt. Respects a fight, distrusts praise. ──
  { id: 'hugo-park', who: 'harsh-critic', spots: ['park'], them: ['arms_crossed', 'bored'], say: tx('I give this park one star. There\'s too much sky, and the duck keeps yelling.', 'Taman ini gue kasih satu bintang. Langitnya kebanyakan, dan bebeknya teriak terus.'), choices: [
    c('cheer', tx('Praise his review', 'Puji ulasannya'), tx('Don\'t flatter me. That\'s another star gone.', 'Nggak usah muji. Bintangnya gue kurangin satu lagi.')),
    c('argue', tx('Defend the duck', 'Bela bebeknya'), tx('A five? Give me one reason. Okay, his left side is a four.', 'Lima? Kasih gue satu alasan. Oke, sisi kirinya empat.')),
    c('laugh', tx('Laugh at the duck', 'Tertawakan bebeknya'), tx('Don\'t encourage him. Now he\'s walking over here.', 'Jangan diladenin. Tuh, sekarang dia jalan ke sini.')),
  ] },
  { id: 'hugo-cup', who: 'harsh-critic', them: ['think', 'bored'], say: tx('I\'ve been reviewing your outfit in my head for the last eleven minutes.', 'Udah sebelas menit gue nge-review baju lo dalam hati.'), choices: [
    c('argue', tx('Criticize his coat', 'Kritik mantelnya'), tx('Finally, an honest person! It is terrible. It was a gift.', 'Akhirnya, ada orang jujur! Emang jelek. Ini hadiah.')),
    c('listen', tx('Ask for the verdict', 'Tanya hasilnya'), tx('Two stars. From me, that\'s a compliment.', 'Dua bintang. Dari gue, itu pujian.')),
    c('cheer', tx('Praise his honesty', 'Puji kejujurannya'), tx('People who say they love honesty never do.', 'Orang yang ngaku suka kejujuran biasanya nggak suka.')),
  ] },
  { id: 'hugo-low', who: 'harsh-critic', low: true, them: ['hands_in_pockets', 'upset'], say: tx('The café on my street closed. I gave it two stars. It deserved five.', 'Kafe di dekat rumah gue tutup. Dulu gue kasih dua bintang. Harusnya lima.'), choices: [
    c('argue', tx('Say it\'s fixable', 'Bilang masih bisa diperbaiki'), tx('It\'s closed. A better review won\'t help now.', 'Kafenya udah tutup. Ulasan bagus nggak ada gunanya sekarang.')),
    c('tease', tx('Tease him about it', 'Goda dia'), tx('I\'m sad about this, and you made it a joke.', 'Gue lagi sedih, malah lo jadiin bahan bercanda.')),
    c('listen', tx('Ask what he ordered', 'Tanya dia biasa pesan apa'), tx('Toast, every day. They cut it into triangles for me.', 'Roti bakar, tiap hari. Mereka selalu motongin segitiga buat gue.')),
  ] },

  // ── Nova: Cocky. Spar, but don't tag along. ──
  { id: 'nova-loss', who: 'nova', them: ['chin_up', 'smug'], say: tx('I streamed for nine hours and lost every game. At least it was fun to watch.', 'Gue live sembilan jam dan kalah terus. Seenggaknya seru ditonton.'), choices: [
    c('join', tx('Offer to team up', 'Ajak main bersama'), tx('I play alone. There\'s a waiting list.', 'Gue main sendiri. Kalau mau ikut, ada daftar tunggunya.')),
    c('listen', tx('Say that sounds hard', 'Bilang itu pasti berat'), tx('It was just a stream. Don\'t feel sorry for me.', 'Itu cuma live. Nggak usah kasihan sama gue.')),
    c('tease', tx('Say your grandma won', 'Bilang nenekmu pernah menang'), tx('Your grandma won more than I did? Bring her on my next stream!', 'Nenek lo lebih sering menang dari gue? Ajak dia ke live gue berikutnya!')),
  ] },
  { id: 'nova-fan', who: 'nova', them: ['shades_down', 'smug'], say: tx('Someone just took a photo of me. Pretend you\'re my assistant.', 'Barusan ada yang motret gue. Pura-pura jadi asisten gue.'), choices: [
    c('tease', tx('Say it\'s the lamp', 'Bilang yang difoto lampu'), tx('They wanted the lamp? It is a nice lamp. Okay, that was funny.', 'Yang difoto lampunya? Emang bagus sih lampunya. Oke, itu lucu.')),
    c('cheer', tx('Call her famous', 'Bilang dia terkenal'), tx('I know I am. You can stop staring.', 'Gue tahu. Udah, nggak usah dilihatin terus.')),
    c('join', tx('Get in the photo', 'Ikut masuk foto'), tx('Please step out. A photo of me should only have me in it.', 'Minggir dulu, dong. Foto gue isinya harus gue doang.')),
  ] },
  { id: 'nova-low', who: 'nova', low: true, them: ['hand_on_neck', 'upset'], say: tx('I turned the camera off last night and just sat there. It was very quiet.', 'Semalam gue matiin kamera, terus duduk aja. Sepi banget.'), choices: [
    c('tease', tx('Tease her about viewers', 'Goda soal penontonnya'), tx('I wanted zero viewers. That wasn\'t funny.', 'Gue emang maunya nol penonton. Itu nggak lucu.')),
    c('listen', tx('Ask about the quiet', 'Tanya soal sepinya'), tx('Sometimes I need it. Thanks for not sharing that with anyone.', 'Kadang gue butuh itu. Makasih udah nggak cerita ke siapa-siapa.')),
    c('argue', tx('Tell her to rest', 'Suruh dia istirahat'), tx('My mom says the same thing. She\'s usually right.', 'Mama gue juga bilang gitu. Biasanya dia benar.')),
  ] },

  // ── Everyone else, by personality (ADR-090): two or three each. ──
  { id: 'hype-stairs', kind: 'Hype', them: ['arms_up', 'delighted'], say: tx('Let\'s run up those stairs and find out what\'s at the top!', 'Ayo lari naik tangga itu! Kita cari tahu ada apa di atas!'), choices: [
    c('join', tx('Race up the stairs', 'Balapan naik tangga'), tx('It\'s a tie! There\'s nothing up here! That was so much fun!', 'Seri! Di atas sini tidak ada apa-apa! Seru sekali!')),
    c('argue', tx('Point out the elevator', 'Tunjuk liftnya'), tx('I know there\'s an elevator. I wanted us to run together.', 'Gue tahu kok ada lift. Gue maunya kita lari bersama.')),
    c('tease', tx('Tease them for panting', 'Goda soal napasnya'), tx('I\'m not out of breath, I just need to stop for a minute!', 'Gue bukan kehabisan napas, cuma perlu berhenti sebentar!')),
  ] },
  { id: 'hype-plan', kind: 'Hype', them: ['show_product', 'happy'], say: tx('I made us matching badges that say "TEAM". Do you want one?', 'Gue bikin pin kembar untuk kita, tulisannya "TIM". Mau satu?'), choices: [
    c('argue', tx('Ask what it\'s for', 'Tanya untuk apa'), tx('I thought you\'d like it. I\'ll take them back, then.', 'Gue kira lo bakal suka. Ya sudah, gue simpan lagi, deh.')),
    c('cheer', tx('Say you love badges', 'Bilang kamu suka pin'), tx('Good, because I have forty more at home!', 'Syukurlah, soalnya di rumah masih ada empat puluh lagi!')),
    c('join', tx('Put one on', 'Pakai satu'), tx('Now we\'re a real team! All we need is a secret handshake!', 'Sekarang kita tim sungguhan! Tinggal bikin salam rahasia!')),
  ] },
  { id: 'proud-door', kind: 'Proud', spots: ['coffee', 'dinner', 'arcade'], them: ['chin_up', 'smug'], say: tx('The doorman stood up when I walked in. He was going home. It still felt nice.', 'Penjaga pintunya berdiri waktu gue masuk. Ternyata dia memang mau pulang. Tapi gue tetap senang.'), choices: [
    c('laugh', tx('Laugh about it', 'Tertawakan'), tx('I was being honest with you. Now I wish I hadn\'t.', 'Gue cerita itu karena jujur. Sekarang gue menyesal.')),
    c('cheer', tx('Say he was impressed', 'Bilang penjaganya kagum'), tx('You think so too? I thought I saw him smile at me.', 'Menurut lo juga begitu? Rasanya dia tadi tersenyum ke gue.')),
    c('listen', tx('Ask if it\'s normal', 'Tanya apa itu biasa terjadi'), tx('Only once. Today. I hope it happens again.', 'Baru sekali. Hari ini. Semoga terjadi lagi.')),
  ] },
  { id: 'proud-shoe', kind: 'Proud', them: ['model_stand', 'calm'], say: tx('I\'ve been standing here for six minutes so you\'d notice my new shoes.', 'Sudah enam menit gue berdiri di sini supaya lo melihat sepatu baru gue.'), choices: [
    c('cheer', tx('Praise the shoes', 'Puji sepatunya'), tx('Thank you! Can I sit down now? My foot is asleep.', 'Terima kasih! Sekarang gue boleh duduk, kan? Kaki gue kesemutan.')),
    c('argue', tx('Say they\'re too big', 'Bilang sepatunya kebesaran'), tx('They\'re Italian. They\'re supposed to fit like this.', 'Ini sepatu Italia. Memang seharusnya begini.')),
    c('laugh', tx('Laugh at the wait', 'Tertawakan usahanya'), tx('I\'m not telling you about my shoes ever again.', 'Gue tidak akan pernah cerita soal sepatu lagi ke lo.')),
  ] },
  { id: 'chaos-hat', kind: 'Chaotic', them: ['hat_tip', 'delighted'], say: tx('I traded hats with a man at the bus stop. He looked relieved. Is that bad?', 'Tadi gue tukeran topi sama orang di halte. Dia kelihatan lega. Bahaya nggak, ya?'), choices: [
    c('laugh', tx('Laugh at the hat', 'Tertawakan topinya'), tx('You\'re right, something is moving in it! Let\'s give it a name!', 'Eh, bener, ada yang gerak di dalamnya! Ayo kita kasih nama!')),
    c('listen', tx('Ask why he traded', 'Tanya kenapa ditukar'), tx('I didn\'t ask him. Are you the police?', 'Gue nggak nanya. Lo polisi, ya?')),
    c('join', tx('Say you want one', 'Bilang kamu juga mau'), tx('Then let\'s go back to the bus stop! He looked ready to trade his shoes too.', 'Ayo balik ke halte! Kayaknya orang itu rela tukeran sepatu juga!')),
  ] },
  { id: 'chaos-spoon', kind: 'Chaotic', spots: ['coffee', 'dinner'], them: ['point', 'smug'], say: tx('I bet I can balance this spoon on anyone here. Pick someone, but not him. He bites.', 'Taruhan, sendok ini bisa gue taruh di kepala siapa aja. Asal jangan dia. Dia suka gigit.'), choices: [
    c('listen', tx('Ask how they know', 'Tanya dia tahu dari mana'), tx('He bit me once. I don\'t want to talk about it. Now I\'m sad.', 'Gue pernah digigit. Gue nggak mau bahas. Sekarang gue jadi sedih.')),
    c('tease', tx('Offer yourself instead', 'Tawarkan dirimu saja'), tx('You can, but there\'s already one on my own head!', 'Boleh, tapi di kepala gue sendiri udah ada satu!')),
    c('laugh', tx('Laugh about the bite', 'Tertawakan gigitannya'), tx('It was my fault. I was dressed as a sandwich that day!', 'Salah gue, sih. Hari itu gue pakai kostum roti isi!')),
  ] },
  { id: 'gentle-snail', kind: 'Gentle', spots: ['park', 'picnic'], them: ['think', 'smile'], say: tx('There\'s a snail on the path. Can we walk at his speed for a while?', 'Ada siput di jalan. Boleh kita jalan secepat dia dulu sebentar?'), choices: [
    c('listen', tx('Ask where he\'s going', 'Tanya siputnya mau ke mana'), tx('I think he\'s going to that wall. I like that you asked.', 'Kelihatannya dia mau ke tembok itu. Gue senang lo bertanya.')),
    c('tease', tx('Tease the slow pace', 'Goda soal jalan pelan'), tx('Oh, you want to walk faster. We can go. He\'ll be okay.', 'Oh, lo mau jalan lebih cepat. Ayo, tidak apa-apa. Dia pasti baik-baik saja.')),
    c('join', tx('Walk like a snail', 'Berjalan seperti siput'), tx('You\'re good at this. It\'s nice to slow down with you.', 'Lo jago juga. Enak, ya, jalan pelan-pelan bersama lo.')),
  ] },
  { id: 'gentle-letter', kind: 'Gentle', them: ['read', 'calm'], say: tx('I still write letters to my old teacher, but I never know how to end them.', 'Gue masih menulis surat untuk guru lama gue, tapi tidak pernah tahu cara menutupnya.'), choices: [
    c('listen', tx('Ask what\'s in them', 'Tanya isi suratnya'), tx('Small things. She likes those. I\'ll tell her you asked.', 'Hal-hal kecil. Beliau suka itu. Nanti gue ceritakan kalau lo bertanya.')),
    c('cheer', tx('Say she\'ll love them', 'Bilang beliau pasti suka'), tx('I hope so. She corrects my spelling and sends them back.', 'Semoga. Beliau mengoreksi ejaannya, lalu suratnya dikirim balik.')),
    c('tease', tx('Tease them for writing', 'Goda soal menulis surat'), tx('I know calling is faster, but I like writing to her.', 'Gue tahu menelepon lebih cepat, tapi gue suka menulis untuk beliau.')),
  ] },
  { id: 'blunt-sign', kind: 'Blunt', them: ['arms_crossed', 'bored'], say: tx('That sign says "best in town". It\'s the only one in town.', 'Papan itu bilang "terbaik di kota". Padahal di kota ini cuma ada satu.'), choices: [
    c('argue', tx('Argue that it\'s true', 'Bilang itu memang benar'), tx('Okay, if it\'s the only one, it is the best. That\'s fair.', 'Oke, kalau cuma ada satu, ya emang itu yang terbaik. Masuk akal.')),
    c('cheer', tx('Agree with them', 'Setuju dengannya'), tx('I know I\'m right. I wanted you to disagree.', 'Gue tahu gue benar. Gue maunya lo nggak setuju.')),
    c('laugh', tx('Laugh about the sign', 'Tertawakan papannya'), tx('I told the owner that. Now I\'m not allowed back in there.', 'Gue bilang gitu ke pemiliknya. Sekarang gue nggak boleh masuk lagi.')),
  ] },
  { id: 'blunt-haircut', kind: 'Blunt', them: ['hand_on_neck', 'calm'], say: tx('My cousin asked if I liked her new haircut. I said no. She got upset.', 'Sepupu gue nanya potongan rambut barunya bagus nggak. Gue bilang nggak. Dia marah.'), choices: [
    c('cheer', tx('Praise their honesty', 'Puji kejujurannya'), tx('Don\'t praise me for that. I made her cry at a wedding.', 'Jangan dipuji. Dia sampai nangis di acara nikahan.')),
    c('argue', tx('Say they should\'ve waited', 'Bilang harusnya tunggu dulu'), tx('Until her hair grows back? Okay, that would have been kinder.', 'Nunggu sampai rambutnya panjang lagi? Oke, itu emang lebih baik.')),
    c('listen', tx('Ask whose wedding', 'Tanya itu pernikahan siapa'), tx('Hers. I understand now why she was so upset.', 'Nikahan dia. Sekarang gue ngerti kenapa dia marah.')),
  ] },
  { id: 'cocky-window', kind: 'Cocky', them: ['collar', 'smug'], say: tx('Someone just took a photo of me. Act natural, and stand like I do.', 'Barusan ada yang motret gue. Biasa aja, dan berdirinya kayak gue.'), choices: [
    c('tease', tx('Say it\'s a pigeon', 'Bilang itu cuma merpati'), tx('Then that pigeon has good taste. Okay, you almost got me.', 'Berarti merpati itu seleranya bagus. Oke, gue hampir ketipu.')),
    c('join', tx('Pose together', 'Berpose bersama'), tx('This photo was supposed to be only me. You\'re blocking my light.', 'Foto ini harusnya cuma gue. Lo nutupin cahayanya.')),
    c('listen', tx('Ask if they mind', 'Tanya apa dia terganggu'), tx('No, not at all. I turned my head so they\'d get my good side.', 'Nggak, kok. Tadi gue malah nengok biar sisi bagus gue yang kena.')),
  ] },
  { id: 'cocky-arm', kind: 'Cocky', them: ['flex', 'smug'], say: tx('Let\'s arm wrestle, and the loser pays. I\'ve never lost. I\'ve never done it, either.', 'Ayo panco, yang kalah traktir. Gue belum pernah kalah. Belum pernah coba juga, sih.'), choices: [
    c('join', tx('Arm wrestle them', 'Terima tantangannya'), tx('That didn\'t count. I was winning right up until we started.', 'Yang tadi nggak dihitung. Sebelum mulai kan gue lagi menang.')),
    c('tease', tx('Tease their arm', 'Goda soal lengannya'), tx('Ha, this arm is only for showing off! You\'re fun, I like that.', 'Ha, lengan ini emang cuma buat pamer! Lo seru juga. Gue suka.')),
    c('argue', tx('Say that\'s no record', 'Bilang itu bukan rekor'), tx('I have zero losses. That\'s a record. You can check.', 'Kekalahan gue nol. Itu rekor. Cek aja.')),
  ] },
  { id: 'shy-order', kind: 'Shy', spots: ['coffee', 'dinner'], them: ['hand_on_neck', 'upset'], say: tx('They got my order wrong, and I\'m a bit allergic to this. I\'m too shy to tell them.', 'Pesanan gue salah, dan gue agak alergi dengan yang ini. Gue malu bilangnya.'), choices: [
    c('join', tx('Go with them', 'Temani bilang ke pelayan'), tx('You did the talking. I stood next to you. Thank you.', 'Lo yang bicara. Gue berdiri di sebelah lo. Terima kasih, ya.')),
    c('tease', tx('Tease them for hesitating', 'Goda soal malunya'), tx('I know I should just ask. I\'ll leave it on my plate.', 'Gue tahu tinggal bilang saja. Ya sudah, gue biarkan di piring.')),
    c('laugh', tx('Laugh about the allergy', 'Tertawakan alerginya'), tx('It\'s only a small sandwich. I think I\'ll be okay.', 'Roti isinya kecil, kok. Mungkin gue tidak apa-apa.')),
  ] },
  { id: 'shy-hum', kind: 'Shy', them: ['weight_shift', 'smile'], say: tx('You were humming, and I almost hummed along. I never do that with people around.', 'Tadi lo bersenandung, dan gue hampir ikut. Gue tidak pernah begitu di depan orang.'), choices: [
    c('tease', tx('Tease them to sing', 'Goda supaya dia bernyanyi'), tx('No, please don\'t make me. Now I don\'t want to anymore.', 'Jangan, tolong jangan paksa gue. Sekarang gue jadi tidak mau.')),
    c('join', tx('Hum together', 'Bersenandung bersama'), tx('We did it, with people here! I\'m a little nervous, but happy.', 'Kita berhasil, padahal ada orang lain! Gue agak gugup, tapi senang.')),
    c('cheer', tx('Encourage them to hum', 'Semangati supaya ikut'), tx('Maybe one day. I\'ll practice alone in the car first.', 'Mungkin suatu hari nanti. Gue latihan sendirian di mobil dulu.')),
  ] },
  { id: 'steady-watch', kind: 'Steady', them: ['think', 'calm'], say: tx('This was my grandpa\'s watch. It\'s four minutes slow. I never fixed it.', 'Ini jam tangan kakek gue. Telat empat menit. Tidak pernah gue perbaiki.'), choices: [
    c('listen', tx('Ask why not', 'Tanya kenapa tidak'), tx('He was always four minutes late.', 'Kakek memang selalu telat empat menit.')),
    c('laugh', tx('Laugh about being late', 'Tertawakan soal telatnya'), tx('I\'m never late. I add the four minutes. Never mind.', 'Gue tidak pernah telat. Empat menitnya selalu gue tambahkan. Sudahlah.')),
    c('argue', tx('Suggest fixing it', 'Sarankan diperbaiki'), tx('I know how to fix it. I just like it this way.', 'Gue tahu cara memperbaikinya. Gue cuma lebih suka begini.')),
  ] },
  { id: 'steady-bench', kind: 'Steady', spots: ['park', 'picnic'], them: ['hands_in_pockets', 'smile'], say: tx('I fixed this bench last spring because it wobbled. I\'ve never told anyone.', 'Bangku ini dulu goyang, jadi gue perbaiki musim semi lalu. Baru kali ini gue cerita.'), choices: [
    c('laugh', tx('Laugh about the bench', 'Tertawakan bangkunya'), tx('It\'s only a bench. I\'m sorry I brought it up.', 'Memang cuma bangku. Maaf, seharusnya gue tidak cerita.')),
    c('cheer', tx('Call them a hero', 'Bilang dia pahlawan'), tx('It was four screws. But thank you.', 'Cuma empat sekrup, kok. Tapi terima kasih, ya.')),
    c('listen', tx('Ask for the reason', 'Tanya alasannya'), tx('An old couple sits here every Sunday.', 'Tiap Minggu ada kakek dan nenek yang duduk di sini.')),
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
