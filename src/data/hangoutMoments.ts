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
  tease: { name: tx('Tease', 'Ledek'), icon: 'spicy', me: ['finger_guns', 'wink'], memory: tx('You teased them', 'Kamu meledeknya') },
  join: { name: tx('Join in', 'Ikut serta'), icon: 'duo', me: ['fist_pump', 'happy'], memory: tx('You joined in', 'Kamu ikut serta') },
};

/** On a bad day the rules are the same for everyone. */
export const LOW_MOOD = { loves: 'listen' as Reaction, hates: ['laugh', 'tease'] as Reaction[] };

export type MomentChoice = { react: Reaction; label: string; reply: string };
export type HangoutMomentDef = { id: string; who?: string; kind?: PersonalityId; low?: boolean; spots?: string[]; them: StagePose; say: string; choices: [MomentChoice, MomentChoice, MomentChoice] };

const c = (react: Reaction, label: string, reply: string): MomentChoice => ({ react, label, reply });

export const HANGOUT_MOMENTS: HangoutMomentDef[] = [
  // ── Brian: Hype. Loves it when you join in. ──
  { id: 'brian-pastry', who: 'brian', spots: ['park'], them: ['arms_up', 'delighted'], say: tx('I bought us some pastries! I already ate one on the way. Want some?', 'Aku beli roti buat kita! Tadi di jalan aku udah makan satu. Mau?'), choices: [
    c('argue', tx('Say pastries are unhealthy', 'Bilang roti tidak sehat'), tx('Oh, okay. I just thought you\'d like them.', 'Oh, oke. Aku kira kamu bakal suka.')),
    c('join', tx('Eat one with him', 'Makan bersamanya'), tx('They\'re good, right? I\'ll bring some again next time.', 'Enak, kan? Nanti aku bawain lagi, ya.')),
    c('laugh', tx('Laugh at the crumbs', 'Tertawakan remahnya'), tx('Is there something on my face? Oh, crumbs. Thanks!', 'Ada sesuatu di mukaku, ya? Oh, remah roti. Makasih!')),
  ] },
  { id: 'brian-dog', who: 'brian', them: ['phone', 'delighted'], say: tx('Look at this photo of my dog! Want to walk him with me later?', 'Lihat nih, foto anjingku! Nanti mau ikut ajak dia jalan nggak?'), choices: [
    c('join', tx('Say you\'ll come', 'Bilang mau ikut'), tx('Really? He\'s going to love you! Let\'s go after this.', 'Beneran? Dia pasti suka sama kamu! Habis ini kita jalan, ya.')),
    c('listen', tx('Ask about the dog', 'Tanya soal anjingnya'), tx('He\'s three years old. He sleeps on my bed every night.', 'Umurnya tiga tahun. Tiap malam dia tidur di kasurku.')),
    c('argue', tx('Say walks are boring', 'Bilang jalan-jalan membosankan'), tx('Oh, okay. I\'ll just walk him by myself, then.', 'Oh, ya udah. Nanti aku jalan sendiri aja sama dia.')),
  ] },
  { id: 'brian-dance', who: 'brian', them: ['bopA', 'delighted'], say: tx('I love this song! I always dance to it at home. Dance with me?', 'Aku suka banget lagu ini! Di rumah aku selalu joget. Joget bareng, yuk?'), choices: [
    c('tease', tx('Tease his dancing', 'Ledek soal tariannya'), tx('Hey, I\'m trying my best! I know I\'m not very good at it.', 'Eh, aku udah berusaha, nih! Aku tahu aku nggak jago joget.')),
    c('argue', tx('Say people are looking', 'Bilang orang-orang melihat'), tx('Oh, sorry. I didn\'t mean to embarrass you.', 'Oh, maaf ya. Aku nggak bermaksud bikin kamu malu.')),
    c('join', tx('Dance with him', 'Ikut menari'), tx('That was fun! You\'re a good dancer, you know?', 'Seru banget! Kamu jago joget juga, ya?')),
  ] },
  { id: 'brian-menu', who: 'brian', spots: ['coffee', 'dinner', 'arcade'], them: ['point', 'happy'], say: tx('I\'ve never tried this one before. Should we order it?', 'Aku belum pernah coba yang ini. Kita pesan, yuk?'), choices: [
    c('cheer', tx('Praise his idea', 'Puji idenya'), tx('Right? I always order the same thing, so I want to try it.', 'Iya, kan? Aku selalu pesan yang itu-itu aja, jadi pengin coba.')),
    c('join', tx('Order two', 'Pesan dua'), tx('It\'s really good! I\'m glad we both got one.', 'Enak banget! Untung kita pesan dua.')),
    c('argue', tx('Say it looks bad', 'Bilang kelihatannya tidak enak'), tx('Oh. Okay, let\'s get something else, then.', 'Oh. Ya udah, kita pesan yang lain aja.')),
  ] },
  { id: 'brian-low', who: 'brian', low: true, them: ['hands_in_pockets', 'upset'], say: tx('The bakery cut my hours. You\'re the first person I\'ve told.', 'Jam kerjaku di toko roti dikurangin. Kamu orang pertama yang aku kasih tahu.'), choices: [
    c('laugh', tx('Joke about free bread', 'Bercanda soal roti gratis'), tx('I\'m serious. I\'m worried about paying rent. Never mind.', 'Aku serius. Aku khawatir nggak bisa bayar kos. Ya udah, lupain aja.')),
    c('listen', tx('Ask what happened', 'Tanya apa yang terjadi'), tx('They don\'t have enough customers. Thanks for asking, really.', 'Pelanggannya lagi sepi. Makasih ya udah nanya.')),
    c('cheer', tx('Say it\'ll be okay', 'Bilang semua akan baik-baik saja'), tx('Yeah, I hope so. I\'ll look for another job too.', 'Iya, semoga. Aku juga mau cari kerja lain.')),
  ] },

  // ── Sasha: Proud. Wants applause, never laughter. ──
  { id: 'sasha-lap', who: 'sasha', them: ['runway', 'smug'], say: tx('I practiced my runway walk all week. What do you think?', 'Seminggu ini aku latihan jalan ala model. Menurut kamu gimana?'), choices: [
    c('laugh', tx('Laugh at her walk', 'Tertawakan cara jalannya'), tx('Why are you laughing? I worked hard on it.', 'Kok kamu ketawa? Aku udah latihan keras, tahu.')),
    c('tease', tx('Say it\'s just okay', 'Bilang biasa saja'), tx('Just okay? Come on, it was better than that.', 'Biasa aja? Masa sih, tadi bagus kok.')),
    c('cheer', tx('Say it looks great', 'Bilang jalannya bagus'), tx('Thank you. I really needed to hear that.', 'Makasih. Aku emang lagi butuh dengar itu.')),
  ] },
  { id: 'sasha-coat', who: 'sasha', them: ['collar', 'smug'], say: tx('I just bought this coat. Do you like it?', 'Aku baru beli mantel ini. Bagus nggak?'), choices: [
    c('cheer', tx('Say it suits her', 'Bilang cocok untuknya'), tx('Thanks! I wasn\'t sure about it at first.', 'Makasih! Tadinya aku sempat ragu.')),
    c('laugh', tx('Laugh at the coat', 'Tertawakan mantelnya'), tx('What\'s so funny? I really like this coat.', 'Apanya yang lucu? Aku suka banget mantel ini.')),
    c('argue', tx('Say it\'s too expensive', 'Bilang harganya kemahalan'), tx('It was expensive, yeah. But I\'ll wear it for years.', 'Iya, emang mahal. Tapi bakal aku pakai bertahun-tahun.')),
  ] },
  { id: 'sasha-low', who: 'sasha', low: true, them: ['arms_crossed', 'upset'], say: tx('I posted this morning and nobody commented. I keep checking my phone.', 'Tadi pagi aku posting, tapi nggak ada yang komentar. Aku jadi ngecek HP terus.'), choices: [
    c('listen', tx('Ask how she feels', 'Tanya perasaannya'), tx('A little sad, honestly. I worked hard on that post.', 'Agak sedih, sih. Padahal aku udah capek-capek bikin post itu.')),
    c('tease', tx('Tease her about it', 'Ledek soal itu'), tx('Not now, okay? I\'m really not in the mood.', 'Jangan sekarang, ya. Aku lagi nggak mood.')),
    c('cheer', tx('Say you liked it', 'Bilang kamu suka post-nya'), tx('You did? Thanks. That helps a little.', 'Beneran? Makasih. Aku jadi agak lega.')),
  ] },

  // ── Rio: Chaotic. Everything is a bit. ──
  { id: 'rio-pigeon', who: 'rio', spots: ['park'], them: ['point', 'smug'], say: tx('That pigeon just stole a guy\'s fries! Did you see that?', 'Merpati itu barusan nyolong kentang goreng orang! Lo lihat nggak?'), choices: [
    c('listen', tx('Ask him to explain', 'Minta dia menjelaskan'), tx('Never mind. It\'s not funny if I have to explain it.', 'Nggak jadi, deh. Kalau dijelasin jadi nggak lucu.')),
    c('laugh', tx('Laugh with him', 'Tertawa bersamanya'), tx('The guy didn\'t even notice! That was so funny.', 'Orangnya sampai nggak sadar! Lucu banget.')),
    c('argue', tx('Say it was bread', 'Bilang itu roti'), tx('No way, those were fries! I saw it.', 'Nggak, itu kentang goreng! Gue lihat sendiri.')),
  ] },
  { id: 'rio-mural', who: 'rio', them: ['jump', 'delighted'], say: tx('I painted my landlord on a wall, and he actually likes it!', 'Gue ngelukis bapak kos gue di tembok, dan ternyata dia suka!'), choices: [
    c('laugh', tx('Laugh about it', 'Tertawa'), tx('I know, right? I thought he was going to kick me out!', 'Iya, kan? Gue kira bakal diusir!')),
    c('cheer', tx('Say congrats', 'Beri selamat'), tx('Thanks! Now he wants one in his living room too.', 'Makasih! Sekarang dia minta dilukis di ruang tamunya juga.')),
    c('listen', tx('Ask how he feels', 'Tanya perasaannya'), tx('I\'m happy! You don\'t have to be so serious about it.', 'Ya senang, lah! Nggak usah serius gitu, dong.')),
  ] },
  { id: 'rio-low', who: 'rio', low: true, them: ['hand_on_neck', 'upset'], say: tx('Someone painted over my mural. I worked on it for two weeks.', 'Mural gue ditimpa cat sama orang. Padahal gue ngerjainnya dua minggu.'), choices: [
    c('laugh', tx('Joke about the mural', 'Bercanda soal muralnya'), tx('Not today, please. I\'m actually sad about it.', 'Jangan hari ini, deh. Gue beneran sedih.')),
    c('join', tx('Offer to repaint it', 'Ajak melukisnya lagi'), tx('Maybe later. I don\'t feel like painting right now.', 'Mungkin nanti. Sekarang gue lagi nggak pengin ngelukis.')),
    c('listen', tx('Ask what it was', 'Tanya gambarnya apa'), tx('It was my grandma. I\'ll show you a photo of it.', 'Itu nenek gue. Nanti gue kasih lihat fotonya.')),
  ] },

  // ── June: Gentle. Slow down and hear her out. ──
  { id: 'june-flower', who: 'june', spots: ['park', 'picnic'], them: ['hold', 'smile'], say: tx('I found this flower on the way here. It\'s for you.', 'Aku nemu bunga ini di jalan tadi. Ini buat kamu.'), choices: [
    c('tease', tx('Tease her about it', 'Ledek soal bunganya'), tx('Oh. You don\'t have to keep it if you don\'t like it.', 'Oh. Kalau kamu nggak suka, nggak usah disimpan kok.')),
    c('listen', tx('Ask what it\'s called', 'Tanya nama bunganya'), tx('It\'s a daisy. I used to pick them with my mom.', 'Ini bunga daisy. Dulu aku sering metik ini sama ibuku.')),
    c('laugh', tx('Laugh about it', 'Tertawa'), tx('Is it weird? I just thought it was pretty.', 'Aneh, ya? Aku cuma ngerasa bunganya cantik.')),
  ] },
  { id: 'june-linen', who: 'june', them: ['weight_shift', 'smile'], say: tx('I sewed this myself. It took me three weeks.', 'Baju ini aku jahit sendiri. Butuh waktu tiga minggu.'), choices: [
    c('listen', tx('Ask how she learned', 'Tanya belajar dari mana'), tx('My mom taught me. We still sew together on Sundays.', 'Ibuku yang ngajarin. Sampai sekarang tiap Minggu kami jahit bareng.')),
    c('join', tx('Ask to sew together', 'Ajak menjahit bersama'), tx('Sure! Come over one day and I\'ll show you.', 'Boleh! Kapan-kapan main ke rumah, nanti aku ajarin.')),
    c('tease', tx('Tease her about it', 'Ledek soal bajunya'), tx('Does it look bad? Maybe I shouldn\'t have worn it.', 'Jelek, ya? Harusnya nggak aku pakai.')),
  ] },
  { id: 'june-quiet', who: 'june', them: ['think', 'calm'], say: tx('I filmed a field near my house yesterday. It was so quiet there.', 'Kemarin aku rekam padang rumput dekat rumah. Di sana tenang banget.'), choices: [
    c('cheer', tx('Tell her to post', 'Suruh dia posting'), tx('You think so? Okay, maybe I\'ll post it tonight.', 'Menurutmu gitu? Oke, mungkin nanti malam aku posting.')),
    c('tease', tx('Say that sounds boring', 'Bilang itu membosankan'), tx('Yeah, maybe. I won\'t post it, then.', 'Iya, mungkin. Ya udah, nggak jadi aku posting.')),
    c('listen', tx('Ask where it is', 'Tanya tempatnya di mana'), tx('It\'s behind my old school. We could go there together.', 'Di belakang sekolahku dulu. Kapan-kapan kita ke sana, yuk.')),
  ] },

  // ── Hugo: Blunt. Respects a fight, distrusts praise. ──
  { id: 'hugo-park', who: 'harsh-critic', spots: ['park'], them: ['arms_crossed', 'bored'], say: tx('I don\'t really like this park. It\'s too noisy.', 'Gue kurang suka taman ini. Terlalu berisik.'), choices: [
    c('cheer', tx('Say he\'s right', 'Bilang dia benar'), tx('Are you just saying that? Tell me what you really think.', 'Lo cuma ikut-ikutan, ya? Bilang aja pendapat lo yang sebenarnya.')),
    c('argue', tx('Say it\'s nice here', 'Bilang di sini enak'), tx('You think so? Okay, the trees are nice. You\'re right about that.', 'Masa sih? Oke, pohonnya emang bagus. Lo bener soal itu.')),
    c('laugh', tx('Laugh about it', 'Tertawa'), tx('I\'m serious! Okay, maybe I complain too much.', 'Gue serius! Oke, mungkin gue kebanyakan ngeluh.')),
  ] },
  { id: 'hugo-cup', who: 'harsh-critic', them: ['think', 'bored'], say: tx('I watched that new movie everyone likes. I thought it was bad.', 'Gue udah nonton film baru yang lagi rame itu. Menurut gue jelek.'), choices: [
    c('argue', tx('Say it was good', 'Bilang filmnya bagus'), tx('Really? Tell me why. Maybe I missed something.', 'Oh ya? Bagusnya di mana? Mungkin ada yang gue lewatin.')),
    c('listen', tx('Ask why', 'Tanya alasannya'), tx('The story was too slow. I almost fell asleep.', 'Ceritanya lambat banget. Gue hampir ketiduran.')),
    c('cheer', tx('Praise his honesty', 'Puji kejujurannya'), tx('It\'s just my opinion. You don\'t have to praise me for it.', 'Itu cuma pendapat gue. Nggak usah dipuji.')),
  ] },
  { id: 'hugo-low', who: 'harsh-critic', low: true, them: ['hands_in_pockets', 'upset'], say: tx('The café on my street closed. I went there every morning.', 'Kafe di dekat rumah gue tutup. Padahal gue ke sana tiap pagi.'), choices: [
    c('argue', tx('Say there are others', 'Bilang masih ada kafe lain'), tx('I know. But it\'s not the same.', 'Gue tahu. Tapi rasanya beda.')),
    c('tease', tx('Tease him about it', 'Ledek soal itu'), tx('Don\'t joke about it. I really liked that place.', 'Jangan dibercandain. Gue suka banget tempat itu.')),
    c('listen', tx('Ask what he ordered', 'Tanya dia biasa pesan apa'), tx('Just toast and coffee. The owner always remembered me.', 'Roti bakar sama kopi aja. Yang punya selalu ingat gue.')),
  ] },

  // ── Nova: Cocky. Spar, but don't tag along. ──
  { id: 'nova-loss', who: 'nova', them: ['chin_up', 'smug'], say: tx('I streamed for nine hours yesterday and lost every game.', 'Kemarin gue live sembilan jam dan kalah terus.'), choices: [
    c('join', tx('Offer to team up', 'Ajak main bersama'), tx('No, thanks. I like playing alone.', 'Nggak, makasih. Gue lebih suka main sendiri.')),
    c('listen', tx('Say that sounds hard', 'Bilang itu pasti berat'), tx('It\'s fine. I\'m just really tired today.', 'Nggak apa-apa, kok. Cuma hari ini capek banget.')),
    c('tease', tx('Say you\'d beat her', 'Bilang kamu bisa mengalahkannya'), tx('Oh yeah? Let\'s play tonight, then. I\'ll win!', 'Oh ya? Nanti malam main, yuk. Pasti gue yang menang!')),
  ] },
  { id: 'nova-fan', who: 'nova', them: ['shades_down', 'smug'], say: tx('A fan asked me for a photo on the way here.', 'Tadi di jalan ada fan yang minta foto sama gue.'), choices: [
    c('tease', tx('Joke that she\'s lying', 'Bercanda bilang dia bohong'), tx('Ha, very funny! They asked me for real, okay?', 'Ha, lucu banget lo! Dia beneran minta foto, tahu.')),
    c('cheer', tx('Call her famous', 'Bilang dia terkenal'), tx('I\'m getting there. Thanks, though.', 'Belum sampai situ, sih. Tapi makasih, ya.')),
    c('join', tx('Ask for one too', 'Minta foto juga'), tx('No more photos today, please. I\'m tired.', 'Udah dulu fotonya hari ini. Gue capek.')),
  ] },
  { id: 'nova-low', who: 'nova', low: true, them: ['hand_on_neck', 'upset'], say: tx('I didn\'t stream last night. I just sat in my room.', 'Semalam gue nggak live. Gue cuma duduk di kamar.'), choices: [
    c('tease', tx('Joke about her viewers', 'Bercanda soal penontonnya'), tx('Please don\'t joke about that. I had a bad day.', 'Jangan bercanda soal itu, deh. Kemarin hari gue berat banget.')),
    c('listen', tx('Ask what happened', 'Tanya ada apa'), tx('I was just tired of everything. Thanks for asking.', 'Gue lagi capek aja sama semuanya. Makasih udah nanya.')),
    c('argue', tx('Tell her to rest', 'Suruh dia istirahat'), tx('My mom said the same thing. You\'re both right, I guess.', 'Mama gue juga bilang gitu. Kayaknya kalian bener, sih.')),
  ] },

  // ── Everyone else, by personality (ADR-090): two or three each. ──
  { id: 'hype-stairs', kind: 'Hype', them: ['arms_up', 'delighted'], say: tx('Let\'s race to that corner! Come on, it\'ll be fun!', 'Balapan sampai pojok sana, yuk! Ayo, pasti seru!'), choices: [
    c('join', tx('Race them', 'Ikut balapan'), tx('That was so much fun! You\'re faster than I thought!', 'Seru banget! Ternyata lari lo cepat juga!')),
    c('argue', tx('Say it\'s childish', 'Bilang itu kekanak-kanakan'), tx('Oh. Okay, we can just walk, then.', 'Oh. Ya udah, kita jalan biasa aja.')),
    c('tease', tx('Tease them for panting', 'Ledek soal napasnya'), tx('Okay, I\'m a bit out of breath. Give me a minute!', 'Iya, gue agak ngos-ngosan. Tunggu sebentar, ya!')),
  ] },
  { id: 'hype-plan', kind: 'Hype', them: ['show_product', 'happy'], say: tx('I bought us matching keychains! Do you want one?', 'Gue beli gantungan kunci kembaran buat kita! Mau nggak?'), choices: [
    c('argue', tx('Say no thanks', 'Bilang tidak usah'), tx('Oh, okay. I just thought it\'d be cute.', 'Oh, oke. Gue kira bakal lucu kalau kembaran.')),
    c('cheer', tx('Say it\'s cute', 'Bilang itu lucu'), tx('Right? I saw it and thought of us!', 'Iya, kan? Pas lihat ini gue langsung ingat kita!')),
    c('join', tx('Put it on', 'Langsung pakai'), tx('Yay, now we match! I\'m so happy!', 'Asyik, sekarang kita kembaran! Gue senang banget!')),
  ] },
  { id: 'proud-door', kind: 'Proud', spots: ['coffee', 'dinner', 'arcade'], them: ['chin_up', 'smug'], say: tx('The staff here remembered my name today! That felt really nice.', 'Tadi karyawan di sini ingat nama gue! Rasanya senang banget.'), choices: [
    c('laugh', tx('Laugh about it', 'Tertawakan'), tx('Why is that funny? I was happy about it.', 'Kok malah ketawa? Gue beneran senang, tahu.')),
    c('cheer', tx('Say they\'re memorable', 'Bilang dia memang gampang diingat'), tx('You think so? Thanks, that\'s really nice of you.', 'Menurut lo gitu? Makasih, lo baik banget.')),
    c('listen', tx('Ask about this place', 'Tanya soal tempat ini'), tx('I come here every week. It\'s my favorite place.', 'Gue ke sini tiap minggu. Ini tempat favorit gue.')),
  ] },
  { id: 'proud-shoe', kind: 'Proud', them: ['model_stand', 'calm'], say: tx('I got new shoes. What do you think?', 'Gue punya sepatu baru. Menurut lo gimana?'), choices: [
    c('cheer', tx('Praise the shoes', 'Puji sepatunya'), tx('Thank you! I saved up for months to buy these.', 'Makasih! Gue nabung berbulan-bulan buat beli ini.')),
    c('argue', tx('Say they\'re too big', 'Bilang sepatunya kebesaran'), tx('They\'re supposed to fit like this. I like them.', 'Modelnya emang begini. Gue suka, kok.')),
    c('laugh', tx('Laugh at the shoes', 'Tertawakan sepatunya'), tx('Wow, okay. I won\'t ask you again.', 'Oh, gitu. Ya udah, lain kali gue nggak nanya lagi.')),
  ] },
  { id: 'chaos-hat', kind: 'Chaotic', them: ['hat_tip', 'delighted'], say: tx('I took my brother\'s hat this morning. He doesn\'t know yet.', 'Tadi pagi gue ambil topi kakak gue. Dia belum tahu.'), choices: [
    c('laugh', tx('Laugh about it', 'Tertawa'), tx('He\'s going to be so mad! It looks better on me, though.', 'Dia pasti marah banget! Tapi lebih cocok di gue, kan?')),
    c('listen', tx('Ask why', 'Tanya alasannya'), tx('I don\'t know, I just wanted to. It\'s not that serious.', 'Nggak tahu, lagi pengin aja. Nggak usah serius gitu, deh.')),
    c('join', tx('Ask to try it', 'Minta coba topinya'), tx('Here! Oh wow, it looks good on you.', 'Nih! Wah, cocok juga di lo.')),
  ] },
  { id: 'chaos-spoon', kind: 'Chaotic', spots: ['coffee', 'dinner'], them: ['point', 'smug'], say: tx('I put salt in my coffee instead of sugar, and I already drank half of it.', 'Gue salah masukin garam ke kopi, padahal udah gue minum setengah.'), choices: [
    c('listen', tx('Ask if they\'re okay', 'Tanya apa dia baik-baik saja'), tx('I\'m fine, relax. It\'s just salt.', 'Nggak apa-apa, santai aja. Cuma garam, kok.')),
    c('tease', tx('Dare them to finish', 'Tantang dia menghabiskannya'), tx('Okay, but you\'re buying me the next one!', 'Oke, tapi habis ini lo yang beliin gue minum!')),
    c('laugh', tx('Laugh about it', 'Tertawa'), tx('I know! I kept thinking it tasted weird!', 'Iya, kan! Dari tadi gue mikir kok rasanya aneh!')),
  ] },
  { id: 'gentle-snail', kind: 'Gentle', spots: ['park', 'picnic'], them: ['think', 'smile'], say: tx('It\'s nice here. Can we sit for a while?', 'Di sini enak, ya. Boleh kita duduk dulu sebentar?'), choices: [
    c('listen', tx('Ask about their day', 'Tanya harinya bagaimana'), tx('It was long, but it\'s better now. How was yours?', 'Lumayan capek, tapi sekarang udah enakan. Kalau lo gimana?')),
    c('tease', tx('Call them lazy', 'Bilang dia malas'), tx('Oh, sorry. We can keep walking if you want.', 'Oh, maaf ya. Kalau lo mau, kita jalan lagi aja.')),
    c('join', tx('Sit down together', 'Ikut duduk'), tx('This is nice. I haven\'t rested all week.', 'Enak, ya. Seminggu ini gue belum sempat istirahat.')),
  ] },
  { id: 'gentle-letter', kind: 'Gentle', them: ['read', 'calm'], say: tx('I\'m writing a letter to my old teacher. I miss her.', 'Gue lagi nulis surat buat guru gue dulu. Gue kangen sama beliau.'), choices: [
    c('listen', tx('Ask about the teacher', 'Tanya soal gurunya'), tx('She helped me a lot at school. She was always patient with me.', 'Dulu beliau banyak bantu gue di sekolah. Orangnya sabar banget.')),
    c('cheer', tx('Say she\'ll be happy', 'Bilang beliau pasti senang'), tx('I hope so. We haven\'t talked in a long time.', 'Semoga. Kami udah lama nggak ngobrol.')),
    c('tease', tx('Tease them for writing', 'Ledek soal menulis surat'), tx('I know I could just text her. I like writing, though.', 'Gue tahu bisa chat aja. Tapi gue suka nulis surat.')),
  ] },
  { id: 'blunt-sign', kind: 'Blunt', them: ['arms_crossed', 'bored'], say: tx('Everyone says this place is great. I think it\'s just okay.', 'Kata orang tempat ini bagus banget. Menurut gue biasa aja.'), choices: [
    c('argue', tx('Say it\'s great', 'Bilang tempatnya bagus'), tx('Yeah? What do you like about it? I want to know.', 'Oh ya? Apa yang lo suka? Gue pengin tahu.')),
    c('cheer', tx('Agree with them', 'Setuju dengannya'), tx('You don\'t have to agree just to be nice.', 'Nggak usah setuju cuma biar gue senang.')),
    c('laugh', tx('Laugh about it', 'Tertawa'), tx('What? I\'m just being honest.', 'Kenapa? Gue cuma jujur.')),
  ] },
  { id: 'blunt-haircut', kind: 'Blunt', them: ['hand_on_neck', 'calm'], say: tx('My cousin asked about her new haircut. I said I didn\'t like it.', 'Sepupu gue nanya soal potongan rambut barunya. Gue bilang gue nggak suka.'), choices: [
    c('cheer', tx('Praise their honesty', 'Puji kejujurannya'), tx('Don\'t. She cried, and I feel bad about it.', 'Jangan. Dia sampai nangis, dan gue jadi nggak enak.')),
    c('argue', tx('Say that was mean', 'Bilang itu jahat'), tx('Yeah, you\'re right. I should say sorry to her.', 'Iya, lo bener. Gue harus minta maaf ke dia.')),
    c('listen', tx('Ask what she said', 'Tanya dia bilang apa'), tx('Nothing. She hasn\'t texted me since then.', 'Nggak bilang apa-apa. Sejak itu dia belum chat gue lagi.')),
  ] },
  { id: 'cocky-window', kind: 'Cocky', them: ['collar', 'smug'], say: tx('I look good today, right?', 'Hari ini gue kelihatan keren, kan?'), choices: [
    c('tease', tx('Say they look okay', 'Bilang biasa saja'), tx('Just okay? Ha! At least you\'re honest with me.', 'Biasa aja? Ha! Seenggaknya lo jujur sama gue.')),
    c('join', tx('Say you both do', 'Bilang kalian berdua keren'), tx('I was asking about me, not about both of us.', 'Gue nanya soal gue, bukan soal kita berdua.')),
    c('listen', tx('Ask what\'s new', 'Tanya apa yang baru'), tx('I got a haircut yesterday. I\'m really happy with it.', 'Kemarin gue potong rambut. Gue puas banget sama hasilnya.')),
  ] },
  { id: 'cocky-arm', kind: 'Cocky', them: ['flex', 'smug'], say: tx('I\'ve been going to the gym for a month. Can you tell?', 'Gue udah sebulan nge-gym. Kelihatan nggak?'), choices: [
    c('join', tx('Offer to train together', 'Ajak latihan bersama'), tx('No, thanks. I like going by myself.', 'Nggak, makasih. Gue lebih suka latihan sendiri.')),
    c('tease', tx('Say you can\'t tell', 'Bilang tidak kelihatan'), tx('Ha! Okay, give me one more month.', 'Ha! Oke, kasih gue sebulan lagi.')),
    c('argue', tx('Say it\'s too early', 'Bilang masih terlalu cepat'), tx('Maybe, but I can already lift more than before.', 'Mungkin, tapi gue udah bisa angkat lebih berat dari dulu.')),
  ] },
  { id: 'shy-order', kind: 'Shy', spots: ['coffee', 'dinner'], them: ['hand_on_neck', 'upset'], say: tx('They got my order wrong, but I\'m too shy to say anything.', 'Pesanan gue salah, tapi gue malu mau bilang.'), choices: [
    c('join', tx('Tell the waiter together', 'Temani bilang ke pelayan'), tx('Thanks for coming with me. I couldn\'t do that alone.', 'Makasih udah nemenin. Kalau sendirian gue nggak berani.')),
    c('tease', tx('Tease them about it', 'Ledek soal malunya'), tx('I know, it\'s silly. Let\'s just forget it.', 'Iya, gue tahu ini konyol. Udah, lupain aja.')),
    c('laugh', tx('Laugh about it', 'Tertawa'), tx('Yeah, this happens to me a lot. It\'s okay, I\'ll eat this.', 'Iya, gue sering begini. Nggak apa-apa, gue makan yang ini aja.')),
  ] },
  { id: 'shy-hum', kind: 'Shy', them: ['weight_shift', 'smile'], say: tx('I like this song. I usually only sing when I\'m alone.', 'Gue suka lagu ini. Biasanya gue cuma nyanyi kalau sendirian.'), choices: [
    c('tease', tx('Tease them about it', 'Ledek soal itu'), tx('Please don\'t. Now I\'m embarrassed.', 'Jangan gitu, dong. Gue jadi malu.')),
    c('join', tx('Sing together', 'Bernyanyi bersama'), tx('That was fun! I was nervous, but I\'m glad we did it.', 'Seru, ya! Tadi gue gugup, tapi untung kita jadi nyanyi.')),
    c('cheer', tx('Encourage them to sing', 'Semangati dia untuk bernyanyi'), tx('Thanks. Maybe next time, I\'m still a bit shy.', 'Makasih. Mungkin lain kali, gue masih agak malu.')),
  ] },
  { id: 'steady-watch', kind: 'Steady', them: ['think', 'calm'], say: tx('This was my grandpa\'s watch. I wear it every day.', 'Ini jam tangan kakek gue dulu. Gue pakai tiap hari.'), choices: [
    c('listen', tx('Ask about him', 'Tanya soal kakeknya'), tx('He was really kind. He taught me how to cook.', 'Orangnya baik banget. Dia yang ngajarin gue masak.')),
    c('laugh', tx('Laugh at the watch', 'Tertawakan jamnya'), tx('I know it looks old, but it means a lot to me.', 'Gue tahu ini jam tua, tapi buat gue berarti banget.')),
    c('argue', tx('Suggest a new one', 'Sarankan beli yang baru'), tx('No, I\'m good. This one still works fine.', 'Nggak usah. Yang ini masih bagus, kok.')),
  ] },
  { id: 'steady-bench', kind: 'Steady', spots: ['park', 'picnic'], them: ['hands_in_pockets', 'smile'], say: tx('I used to come here with my dad every weekend.', 'Dulu gue ke sini sama ayah gue tiap akhir pekan.'), choices: [
    c('laugh', tx('Laugh about it', 'Tertawa'), tx('I\'m not joking. I really miss those days.', 'Gue nggak lagi bercanda. Gue kangen banget masa itu.')),
    c('cheer', tx('Say that\'s sweet', 'Bilang itu kenangan indah'), tx('Yeah, it was. He always bought me ice cream.', 'Iya. Dia selalu beliin gue es krim.')),
    c('listen', tx('Ask about their dad', 'Tanya soal ayahnya'), tx('He works far away now. I should call him tonight.', 'Sekarang dia kerja jauh. Nanti malam gue mau telepon dia.')),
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
