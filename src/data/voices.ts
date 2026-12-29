// ─────────────────────────────────────────────────────────────
// VOICES (v0.9, ADR-090): how each personality writes in the Inbox and
// on "Right now". SIGNATURE adds lines only one person would send; they
// join the personality's lines (their share grows with how many there are).
//
//   collabYes, booked, unsure   a collab: yes; no time; doesn't know you yet
//   noisy       your Heat or your comments put them off (collabs and hangouts)
//   hangoutNo, invite, missed   hangouts ({spot} is the place)
//   spark, officialYes, officialNo   romance
//   unfollow    your reputation fell and they go
//   glad, hurt  their answer to a kind or an unkind reply
//   met, friend, close   "Right now", by how well you know each other
//
// A key left out falls back to the shared lines (data/inboxLines.ts,
// data/socialLines.ts). PLACEHOLDER text; the team rewrites it. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { PersonalityId } from './personalities';

export type VoiceKey = 'collabYes' | 'booked' | 'unsure' | 'noisy' | 'hangoutNo' | 'invite' | 'missed' | 'spark' | 'officialYes' | 'officialNo' | 'unfollow' | 'glad' | 'hurt' | 'met' | 'friend' | 'close';
export type Voice = Partial<Record<VoiceKey, string[]>>;

/**
 * People who never borrow their personality's lines. Brian is in the Hype group for
 * how he reacts, but he always sounds like himself: kind, practical, aku / kamu.
 */
const BRIAN: Required<Voice> = {
  collabYes: [tx('yes! i ironed a shirt just in case you\'d ask', 'mau! aku sudah nyetrika kemeja loh, siapa tahu kamu ngajak')],
  booked: [tx('i can\'t this week, the bakery needs me. next week i\'m all yours', 'minggu ini aku enggak bisa, toko roti lagi butuh aku. minggu depan aku kosong kok')],
  unsure: [tx('me? on camera? let\'s hang out a bit more first, i get nervous', 'aku? di depan kamera? kita main dulu ya, aku suka gugup')],
  noisy: [tx('your comments are really heated right now. sort those out first, i\'ll wait', 'komentar di post-mu lagi panas banget. beresin dulu ya, aku tunggu kok')],
  hangoutNo: [tx('not today, sorry! i have to walk the dog, and he walks slowly', 'hari ini enggak bisa, maaf ya! aku harus ajak anjingku jalan-jalan, dan jalannya pelan')],
  invite: [tx('do you want to go to {spot} tomorrow? i\'ll bring pastries', 'besok mau ke {spot} enggak? aku bawa roti!'), tx('i\'m free tomorrow! {spot}? you should get out of your room a bit', 'besok aku libur! ke {spot} yuk? kamu perlu keluar kamar sebentar, kan')],
  missed: [tx('i waited for you at {spot}. it\'s okay, i ate your pastry too', 'tadi aku tunggu kamu di {spot}. enggak apa-apa kok, rotimu aku makan juga')],
  spark: [tx('today was really nice. i kept smiling on the way home', 'hari ini senang banget. sepanjang jalan pulang aku senyum terus')],
  officialYes: [tx('yes! i already told my dog, he\'s happy for us', 'mau! aku sudah bilang ke anjingku, dia ikut senang')],
  officialNo: [tx('i like us the way we are right now. can we keep it like this?', 'aku suka kita yang sekarang. begini dulu saja boleh, ya?')],
  unfollow: [tx('i\'m taking a short break from your posts. come by the bakery and talk to me, okay?', 'aku istirahat dulu dari post-mu ya. mampir ke toko roti, kita ngobrol, oke?')],
  glad: [tx('aw, thank you. now go eat something', 'aduh, makasih ya. sekarang makan dulu sana'), tx('that made my whole shift better', 'baca ini, shift-ku jadi enak banget')],
  hurt: [tx('oh. okay. i\'ll be at the bakery if you need me', 'oh. ya sudah. aku di toko roti ya kalau kamu butuh')],
  met: [tx('i liked your last post twice, but that just takes the like away', 'post terakhirmu aku like dua kali, eh like-nya malah hilang')],
  friend: [tx('i saved you the last pastry. come get it before the dog does', 'roti terakhir aku simpan buat kamu loh. ambil sebelum keduluan anjingku ya')],
  close: [tx('i tell every customer about you. some of them just want bread', 'semua pelanggan aku ceritain soal kamu. ada yang cuma mau beli roti')],
};
export const OWN_VOICE: Partial<Record<string, Voice>> = { brian: BRIAN, beth: BRIAN };

export const VOICES: Record<PersonalityId, Required<Voice>> = {
  Hype: {
    collabYes: [tx('YES. yes. i was already dressed. when??', 'MAU. mau. aku udah siap dari tadi. kapan??'), tx('I AM IN. i told my mom. she\'s also in', 'IKUT. aku udah bilang mamaku. mama juga ikut')],
    booked: [tx('NOOO i\'m full this week!! ask me next week. ask me TWICE', 'YAHHH minggu ini jadwalku penuh!! ajak lagi minggu depan. ajak DUA KALI')],
    unsure: [tx('i love this energy but who are you!! let\'s find out!!', 'aku suka energinya tapi kamu siapa ya!! ayo kenalan!!')],
    noisy: [tx('bestie your comments are a FIRE and i\'m made of hairspray. later??', 'bestie komentarmu KEBAKARAN dan rambutku isinya hairspray. nanti ya??'), tx('i want to SO bad but the internet is yelling at you. shh. soon', 'aku pengen BANGET tapi netizen lagi neriakin kamu. sst. nanti ya')],
    hangoutNo: [tx('AAA i can\'t today!! i\'m furious about it!!', 'AAA hari ini nggak bisa!! aku kesel banget!!'), tx('no!! i mean yes!! i mean not today!! sorry!!', 'nggak!! maksudnya mau!! maksudnya bukan hari ini!! maaf!!')],
    invite: [tx('{spot}. tomorrow. you. me. i\'ve been awake since 4', '{spot}. besok. kamu. aku. dari jam 4 aku udah melek'), tx('EMERGENCY: i want to go to {spot} tomorrow and you\'re coming', 'DARURAT: besok aku mau ke {spot} dan kamu ikut')],
    missed: [tx('i waited at {spot}!! i made friends with a chair!! where were you!!', 'aku nungguin di {spot}!! sampe temenan sama kursi!! kamu di mana!!')],
    spark: [tx('ok so today was the best day?? of the YEAR?? is it just me??', 'oke jadi hari ini hari terbaik?? SETAHUN ini?? aku doang nih yang ngerasa??')],
    officialYes: [tx('YES YES YES. i screamed. a neighbor knocked. i told them too', 'MAU MAU MAU. aku teriak. tetangga ngetok. aku kasih tau juga')],
    officialNo: [tx('oh!! oh. can we stay in the fun bit a while longer? i really like the fun bit', 'oh!! oh. boleh nggak kita di bagian serunya dulu agak lama? aku suka banget bagian serunya')],
    unfollow: [tx('i have to unfollow for a bit!! i\'m rooting for you!! from over there!!', 'aku harus unfollow dulu!! tetep dukung kamu kok!! dari sebelah sana!!')],
    glad: [tx('YOU ARE THE BEST. goodnight. it\'s noon', 'KAMU TERBAIK. selamat malem. ini siang bolong'), tx('aaa ok!!! ok!!', 'aaa oke!!! oke!!')],
    hurt: [tx('oh. ok. that took some of my exclamation marks', 'oh. oke. tanda seruku berkurang nih'), tx('ouch!! ouch.', 'aduh!! aduh.')],
    met: [tx('YOU. i know you! hi!!', 'KAMU. aku kenal kamu! hai!!'), tx('your last post?? i stood UP', 'post-mu yang terakhir?? aku sampe BERDIRI')],
    friend: [tx('thought of something fun. forgot it. let\'s do it anyway', 'tadi kepikiran sesuatu yang seru. lupa. jadiin aja yuk'), tx('i told a stranger about you today. they get it', 'hari ini aku cerita soal kamu ke orang asing. dia paham')],
    close: [tx('i\'d fight a goose for you. you know that', 'demi kamu aku rela berantem sama angsa. kamu tau itu'), tx('you\'re my favorite person and i\'ve met SO MANY', 'kamu orang favoritku dan aku kenal BANYAK orang')],
  },
  Proud: {
    collabYes: [tx('Fine. One shoot. My good side is both.', 'Baiklah. Satu sesi foto. Sisi terbaikku dua-duanya.'), tx('I accept. You may tell people.', 'Kuterima. Kamu boleh cerita ke orang-orang.')],
    booked: [tx('My week is spoken for. Next week is being considered.', 'Minggu ini jadwalku penuh. Minggu depan masih kupertimbangkan.')],
    unsure: [tx('I don\'t believe we\'ve been introduced. Properly.', 'Rasanya kita belum pernah dikenalkan. Secara pantas.')],
    noisy: [tx('I can\'t be seen near that comment section. I have a coat to think of.', 'Aku nggak bisa kelihatan di dekat kolom komentar itu. Aku harus memikirkan mantelku.'), tx('Your name is a little loud at the moment. Call me when it\'s quiet.', 'Namamu lagi agak berisik. Hubungi aku kalau sudah tenang.')],
    hangoutNo: [tx('Not today. I\'m being fitted. For something. Don\'t ask.', 'Nggak hari ini. Aku lagi fitting. Untuk sesuatu. Jangan tanya.'), tx('Today is not one of your days.', 'Hari ini bukan jatahmu.')],
    invite: [tx('I\'ll be at {spot} tomorrow. You may be there too.', 'Besok aku di {spot}. Kamu boleh ada di sana juga.'), tx('{spot}, tomorrow. Dress as if I\'d notice.', '{spot}, besok. Berdandanlah seolah aku bakal memperhatikan.')],
    missed: [tx('I waited at {spot}. Me. I waited.', 'Aku menunggu di {spot}. Aku. Menunggu.')],
    spark: [tx('I had a pleasant time. I\'ve told no one. Don\'t make me say it twice.', 'Tadi menyenangkan. Aku belum bilang siapa-siapa. Jangan suruh aku mengulang.')],
    officialYes: [tx('Yes. Obviously. I\'d already picked the photo.', 'Iya. Jelas. Fotonya sudah kupilih dari kemarin.')],
    officialNo: [tx('I don\'t rush. Ask again when it\'s a better story.', 'Aku nggak buru-buru. Tanya lagi kalau ceritanya sudah lebih bagus.')],
    unfollow: [tx('I\'m unfollowing. It\'s about standards. Mine.', 'Aku unfollow. Ini soal standar. Standarku.')],
    glad: [tx('Good. I expected nothing less.', 'Bagus. Memang sudah seharusnya.'), tx('You may keep my number.', 'Nomorku boleh kamu simpan.')],
    hurt: [tx('I\'ll remember that. In detail.', 'Bakal kuingat. Sampai detailnya.'), tx('How brave of you.', 'Berani juga kamu.')],
    met: [tx('I\'ve seen your work. Some of it.', 'Aku pernah lihat karyamu. Sebagian.'), tx('You\'re improving. Don\'t get used to hearing it.', 'Kamu makin bagus. Jangan terbiasa mendengarnya dariku.')],
    friend: [tx('I mentioned you at dinner. Favorably.', 'Semalam namamu kusebut waktu makan malam. Yang baik-baik.'), tx('You looked good this week. There. I said it.', 'Minggu ini kamu kelihatan bagus. Tuh. Sudah kubilang.')],
    close: [tx('I trust four people. Two of them are you.', 'Aku percaya empat orang. Dua di antaranya kamu.'), tx('Anyone who bothers you can come and find me.', 'Siapa pun yang mengganggumu, suruh menghadap aku.')],
  },
  Chaotic: {
    collabYes: [tx('yes. i\'m bringing a ladder. don\'t ask. bring a second ladder', 'gas. gue bawa tangga. jangan tanya. bawa tangga juga'), tx('IN. i have an idea. it\'s legal in most places', 'IKUT. gue ada ide. legal kok di kebanyakan tempat')],
    booked: [tx('can\'t, i\'m stuck in a costume this week. the zipper has opinions', 'nggak bisa, minggu ini gue kejebak di kostum. ritsletingnya punya pendirian')],
    unsure: [tx('who is this. actually don\'t tell me. it\'s funnier. ask again later', 'ini siapa. eh jangan kasih tau. lebih lucu gini. tanya lagi nanti')],
    noisy: [tx('your comments scared ME and i once ate a candle', 'komentar lo bikin GUE takut padahal gue pernah makan lilin'), tx('you\'re on fire rn. compliment. also a real problem', 'lo lagi panas nih. itu pujian. itu juga masalah beneran')],
    hangoutNo: [tx('no can do, i\'m in a canoe', 'nggak bisa, gue lagi di kano'), tx('today is canceled. by me. for everyone. sorry', 'hari ini dibatalkan. sama gue. buat semua orang. maaf')],
    invite: [tx('{spot} tomorrow. wear something you can run in', '{spot} besok. pake baju yang enak buat lari'), tx('found a coupon for {spot}. it expired in 2016. tomorrow?', 'nemu kupon {spot}. kedaluwarsanya 2016. besok?')],
    missed: [tx('i was at {spot}. you weren\'t. i ordered for you and then BECAME you', 'gue di {spot}. lo nggak ada. gue pesenin buat lo terus gue JADI lo')],
    spark: [tx('today was so normal and nice i got suspicious. again??', 'hari ini normal dan enak banget gue sampe curiga. lagi??')],
    officialYes: [tx('YES. i\'m changing my name to yours. first AND last. no?', 'MAU. nama gue mau gue ganti jadi nama lo. depan DAN belakang. nggak?')],
    officialNo: [tx('i can\'t be official, i\'m barely unofficial. soon tho?', 'gue nggak bisa resmi, nggak resmi aja belum becus. tapi nanti ya?')],
    unfollow: [tx('unfollowed you. it wasn\'t personal, it was a dare. ok it was a bit personal', 'lo gue unfollow. bukan soal pribadi, gue ditantangin. oke, dikit soal pribadi')],
    glad: [tx('screenshotted. framed. hung up. crooked', 'udah di-screenshot. dibingkai. digantung. miring'), tx('ha. HA. ok. bye. hi. bye', 'ha. HA. oke. dah. hai. dah')],
    hurt: [tx('wow i\'m writing a song about that. it\'s mostly drums', 'wow gue lagi bikin lagu soal itu. isinya drum semua'), tx('rude. noted. in crayon', 'jahat. dicatat. pake krayon')],
    met: [tx('you! the one with the face!', 'lo! yang ada mukanya itu!'), tx('i\'ve decided you\'re a character in my show', 'gue udah mutusin lo jadi karakter di serial gue')],
    friend: [tx('are you busy or can i show you a worrying shed', 'lo sibuk nggak, mau gue tunjukin gudang yang mencurigakan'), tx('you laughed at my worst joke. i\'d take a pie for you', 'lo ketawa sama lawakan gue yang paling garing. demi lo gue rela ditimpuk kue')],
    close: [tx('if i ever get arrested you\'re my one call. it\'ll be a good call', 'kalau gue ketangkep polisi, satu telepon gue buat lo. teleponnya bakal seru'), tx('you\'re the only one who knows about the shed', 'cuma lo yang tau soal gudang itu')],
  },
  Gentle: {
    collabYes: [tx('i\'d really love that. should i bring tea?', 'aku mau banget. aku bawain teh, ya?'), tx('yes, please. slowly, and somewhere with good light?', 'mau. pelan-pelan, di tempat yang cahayanya bagus?')],
    booked: [tx('i\'ve promised this week away, i\'m sorry. i\'ll keep next week soft for you', 'minggu ini aku udah janji sama orang lain, maaf ya. minggu depan aku kosongin buat kamu')],
    unsure: [tx('i\'d like to know you a little first, if that\'s alright?', 'aku pengen kenal kamu dulu sedikit, boleh?')],
    noisy: [tx('it\'s very loud around you just now. are you alright? later, maybe', 'di sekitarmu lagi ramai banget. kamu nggak apa-apa? nanti aja ya'), tx('i got a bit overwhelmed by your comments. it isn\'t you', 'aku agak kewalahan baca komentarmu. bukan karena kamu kok')],
    hangoutNo: [tx('i\'m having a quiet day. thank you for asking me, though', 'hari ini aku lagi pengen tenang. makasih ya udah ngajak'), tx('not today, but you made me smile', 'nggak hari ini, tapi kamu bikin aku senyum')],
    invite: [tx('would you like to go to {spot} tomorrow? no pressure at all', 'besok mau ke {spot} nggak? santai aja, nggak maksa'), tx('i keep thinking you\'d like {spot}. tomorrow?', 'aku kepikiran terus, kamu pasti suka {spot}. besok?')],
    missed: [tx('i stayed at {spot} a while, in case. i hope you\'re okay', 'aku nunggu agak lama di {spot}, siapa tau. semoga kamu baik-baik aja')],
    spark: [tx('i didn\'t want today to end. is that silly?', 'aku nggak mau hari ini selesai. konyol nggak sih?')],
    officialYes: [tx('yes. i\'ve been trying to figure out how to ask you', 'iya. dari kemarin aku mikirin gimana cara nanya ke kamu')],
    officialNo: [tx('i care about you a lot. could we go a little slower?', 'aku sayang banget sama kamu. boleh nggak kita pelan-pelan dulu?')],
    unfollow: [tx('i need to step back from your page for a while. please look after yourself', 'aku perlu rehat dulu dari akunmu. jaga diri ya')],
    glad: [tx('that\'s kind. thank you', 'kamu baik. makasih'), tx('you always know what to say', 'kamu selalu tau harus bilang apa')],
    hurt: [tx('oh. alright', 'oh. ya udah'), tx('i\'ll leave you be, then', 'kalau gitu aku nggak ganggu dulu')],
    met: [tx('i saw your post this morning. it was lovely', 'tadi pagi aku lihat post-mu. bagus banget'), tx('you seem kind. i noticed', 'kamu kelihatannya baik. aku merhatiin')],
    friend: [tx('i saved you a flower. it\'s a bit flat now', 'aku simpenin bunga buat kamu. sekarang agak gepeng'), tx('how are you, really?', 'kamu apa kabar, yang sebenernya?')],
    close: [tx('you make things feel lighter. i hope you know', 'kamu bikin semuanya lebih ringan. semoga kamu tau'), tx('my door\'s open. it sticks, but it\'s open', 'pintuku selalu kebuka. agak seret, tapi kebuka')],
  },
  Blunt: {
    collabYes: [tx('Yes. I\'ll be honest in the edit. You\'ve been warned.', 'Oke. Pas ngedit gue bakal jujur. Udah gue peringatin.'), tx('Alright. If it\'s bad I\'m saying so on camera.', 'Boleh. Kalau jelek, gue bilang di depan kamera.')],
    booked: [tx('No time this week. That\'s the whole reason.', 'Minggu ini nggak ada waktu. Udah, itu alasannya.')],
    unsure: [tx('I don\'t know you. That\'s not an insult. It\'s a fact.', 'Gue nggak kenal lo. Bukan hinaan. Fakta.')],
    noisy: [tx('Your comments are a landfill. Clean it up, then ask.', 'Komentar lo tempat sampah. Beresin dulu, baru ngajak.'), tx('No. You\'re too hot right now. Ask me when you\'re boring again.', 'Nggak. Lo lagi terlalu panas. Ajak gue lagi kalau lo udah ngebosenin.')],
    hangoutNo: [tx('No. I don\'t feel like it. Tomorrow I might.', 'Nggak. Lagi males. Besok mungkin mau.'), tx('Not today. I could invent a reason if you like.', 'Nggak hari ini. Kalau mau, gue bisa ngarang alasan.')],
    invite: [tx('{spot}. Tomorrow. It\'s mediocre. You\'ll make it better.', '{spot}. Besok. Tempatnya biasa aja. Jadi mendingan kalau ada lo.'), tx('I\'m going to {spot} tomorrow. Come, or don\'t. Come.', 'Besok gue ke {spot}. Ikut, atau nggak. Ikut.')],
    missed: [tx('You didn\'t come to {spot}. Not cool. Next time say so.', 'Lo nggak dateng ke {spot}. Nggak asik. Lain kali bilang.')],
    spark: [tx('I enjoyed that. I don\'t enjoy things. Explain yourself.', 'Gue seneng tadi. Gue nggak biasa seneng. Jelasin.')],
    officialYes: [tx('Yes. Took you long enough.', 'Iya. Lama banget sih lo.')],
    officialNo: [tx('No. Not "never". Just no, today.', 'Nggak. Tapi bukan selamanya. Hari ini doang.')],
    unfollow: [tx('I\'m unfollowing. Your page got worse. You can fix that.', 'Gue unfollow. Akun lo makin jelek. Masih bisa lo benerin.')],
    glad: [tx('Good answer.', 'Jawaban bagus.'), tx('Huh. Decent.', 'Hm. Lumayan.')],
    hurt: [tx('At least that was honest.', 'Seenggaknya jujur.'), tx('Rude. I respect it. I don\'t like it.', 'Kasar. Gue hargai. Gue nggak suka.')],
    met: [tx('Your last post was fine. From me, that\'s high.', 'Post terakhir lo lumayan. Dari gue, itu tinggi.'), tx('You talk less nonsense than most.', 'Omongan lo lebih masuk akal dari kebanyakan orang.')],
    friend: [tx('I don\'t have many friends. You\'re one. Moving on.', 'Temen gue nggak banyak. Lo salah satunya. Lanjut.'), tx('Your second-to-last post was weak. The rest hold up.', 'Post lo yang kedua dari terakhir lemah. Sisanya oke.')],
    close: [tx('If you ever get boring I\'ll tell you. You haven\'t.', 'Kalau lo mulai ngebosenin, gue bilang. Belum.'), tx('I\'d help you move. Twice.', 'Gue mau bantu lo pindahan. Dua kali.')],
  },
  Cocky: {
    collabYes: [tx('took you long enough. bring sunglasses, i\'m bright', 'lama banget ngajaknya. bawa kacamata hitam, gue silau'), tx('yeah alright. try to keep up', 'boleh lah. coba aja ngimbangin gue')],
    booked: [tx('booked. solid. everyone wants a piece this week. the line starts back there', 'penuh. semua orang mau bagian minggu ini. antreannya di belakang sana')],
    unsure: [tx('do i know you? should i? impress me first', 'gue kenal lo nggak? harusnya kenal? bikin gue terkesan dulu')],
    noisy: [tx('you\'re getting more attention than me and i hate how. later', 'lo lebih diperhatiin dari gue dan gue nggak suka caranya. nanti'), tx('love the drama. from here. behind glass', 'suka dramanya. dari sini. dari balik kaca')],
    hangoutNo: [tx('can\'t. too much me to go around today', 'nggak bisa. gue-nya kebanyakan, harinya kurang'), tx('nah. but keep asking, i like it', 'nggak. tapi ajak terus, gue suka')],
    invite: [tx('{spot} tomorrow. i\'ll be the one everyone\'s looking at', '{spot} besok. gue yang dilihatin semua orang'), tx('you\'re taking me to {spot} tomorrow. you\'re welcome', 'besok lo ngajak gue ke {spot}. sama-sama')],
    missed: [tx('stood up. at {spot}. ME. i had to pretend i was filming', 'ditinggal. di {spot}. GUE. sampe pura-pura lagi syuting')],
    spark: [tx('so. you like me. i\'ve decided it\'s mutual', 'jadi. lo suka gue. udah gue putusin itu mutual')],
    officialYes: [tx('obviously yes. have you SEEN us', 'ya jelas mau. lo udah LIAT kita belum')],
    officialNo: [tx('i\'m a limited edition. ask me when i\'m back in stock', 'gue edisi terbatas. tanya lagi kalau udah restock')],
    unfollow: [tx('unfollowed. you were bringing down my average', 'unfollow. rata-rata gue turun gara-gara lo')],
    glad: [tx('i know. i\'m great. you\'re alright too', 'tau kok. gue emang keren. lo juga lumayan'), tx('smooth. i taught you that', 'mulus. gue yang ngajarin tuh')],
    hurt: [tx('cute. try again with feeling', 'lucu. coba lagi yang ada perasaannya'), tx('someone\'s jealous. it\'s you', 'ada yang iri nih. lo orangnya')],
    met: [tx('oh it\'s you. my newest fan', 'oh lo. fans terbaru gue'), tx('saw your numbers. adorable', 'liat angka lo. gemes')],
    friend: [tx('you\'re top five. don\'t ask what number', 'lo masuk lima besar. jangan tanya nomor berapa'), tx('if you ever beat me i\'ll say i let you', 'kalau lo ngalahin gue, gue bilang itu gue kasih')],
    close: [tx('fine. top one. tell nobody', 'oke deh. nomor satu. jangan bilang siapa-siapa'), tx('i\'d share my spotlight with you. a corner of it', 'sorotan lampu gue boleh lo pake. pojoknya')],
  },
  Shy: {
    collabYes: [tx('oh! me? are you sure? ok. yes. ok', 'oh! aku? yakin? oke. iya. oke'), tx('yes please. can i hold the camera though', 'mau. tapi aku yang pegang kameranya boleh nggak')],
    booked: [tx('i said yes to something else and now i\'m scared to cancel. sorry', 'aku udah iyain yang lain terus sekarang takut batalin. maaf')],
    unsure: [tx('sorry i don\'t really know you yet... i do like your posts though. all of them', 'maaf aku belum terlalu kenal kamu... tapi aku suka post-mu. semuanya')],
    noisy: [tx('it\'s a bit scary over there right now. sorry. i\'m hiding', 'di sana lagi agak serem. maaf. aku ngumpet dulu'), tx('i read four of your comments and had to lie down', 'aku baca empat komentarmu terus harus rebahan')],
    hangoutNo: [tx('i used up all my people today. sorry...', 'jatah ketemu orang hari ini udah abis. maaf...'), tx('i got as far as the door. sorry', 'aku udah sampe pintu. maaf')],
    invite: [tx('um. {spot}? tomorrow? it\'s ok if not. it\'s fine. forget it. unless?', 'um. {spot}? besok? nggak juga nggak apa-apa. beneran. lupain aja. kecuali?'), tx('i practiced this. do you want to go to {spot} tomorrow', 'aku udah latihan ngomong ini. besok mau ke {spot} nggak')],
    missed: [tx('i went to {spot}. it\'s ok. i brought a book. in case', 'aku ke {spot}. nggak apa-apa kok. aku bawa buku. jaga-jaga')],
    spark: [tx('i typed this nine times. i liked today. that\'s the message', 'ini aku ketik sembilan kali. aku suka hari ini. udah, itu pesannya')],
    officialYes: [tx('yes. sorry, i had to sit on the floor for a second. yes', 'iya. maaf, tadi harus duduk di lantai dulu sebentar. iya')],
    officialNo: [tx('i want to but my hands are shaking. can we wait a bit?', 'aku mau tapi tanganku gemeteran. tunggu dulu boleh?')],
    unfollow: [tx('i had to unfollow for a while. please don\'t be mad', 'aku unfollow dulu sebentar. jangan marah ya')],
    glad: [tx('oh. thank you. i\'ll think about that all week', 'oh. makasih. bakal aku pikirin seminggu'), tx('(i\'m smiling. you can\'t see it but i am)', '(aku lagi senyum. nggak keliatan sih tapi iya)')],
    hurt: [tx('oh. ok. sorry', 'oh. oke. maaf'), tx('i\'ll go back to lurking', 'aku balik nyimak aja')],
    met: [tx('...hi', '...hai'), tx('i liked your post from may. by accident. it was a good post', 'nggak sengaja nge-like post-mu yang bulan mei. bagus kok post-nya')],
    friend: [tx('i talk about you to my plant', 'aku suka cerita soal kamu ke tanamanku'), tx('i nearly called you. a real phone call. imagine', 'aku hampir nelepon kamu. telepon beneran. bayangin')],
    close: [tx('you\'re the only person i answer on the first ring', 'cuma telepon kamu yang aku angkat di dering pertama'), tx('i\'m braver when you\'re there', 'aku lebih berani kalau ada kamu')],
  },
  Steady: {
    collabYes: [tx('Sure. Tell me when and I\'ll be ten minutes early.', 'Boleh. Bilang aja kapan, aku datang sepuluh menit lebih awal.'), tx('Count me in. I\'ll bring a spare battery.', 'Aku ikut. Nanti kubawain baterai cadangan.')],
    booked: [tx('I\'ve given my word elsewhere this week. Next one\'s yours.', 'Minggu ini aku udah janji sama orang lain. Minggu depan buat kamu.')],
    unsure: [tx('Let\'s get to know each other first. No hurry, I\'m not going anywhere.', 'Kenalan dulu aja. Santai, aku nggak ke mana-mana.')],
    noisy: [tx('Let this blow over first. It will. Then we\'ll do it properly.', 'Biarin reda dulu. Pasti reda. Habis itu kita kerjain yang bener.'), tx('Bit stormy over there. I\'ll wait it out.', 'Di sana lagi badai. Kutunggu sampai reda.')],
    hangoutNo: [tx('Can\'t today, I promised my grandma. Another day, I mean it.', 'Hari ini nggak bisa, aku udah janji sama nenek. Lain hari ya, serius.'), tx('Not today. But ask me again, please.', 'Nggak hari ini. Tapi ajak aku lagi, ya.')],
    invite: [tx('{spot} tomorrow? I know the man who does the parking.', '{spot} besok? Aku kenal tukang parkirnya.'), tx('Thinking of {spot} tomorrow. I\'ll save you a seat either way.', 'Besok aku kepikiran ke {spot}. Kursimu kusimpan, kamu datang atau nggak.')],
    missed: [tx('Waited at {spot} until they put the chairs up. All good. Next time, just call.', 'Aku nunggu di {spot} sampai kursinya dinaikin. Aman. Lain kali telepon aja.')],
    spark: [tx('I don\'t say things quickly. But today was good. You were good.', 'Aku nggak gampang ngomong begini. Tapi hari ini enak. Kamunya juga.')],
    officialYes: [tx('Yes. I\'d have waited, you know. But yes.', 'Iya. Disuruh nunggu pun aku mau. Tapi iya.')],
    officialNo: [tx('Let me be sure first. I only do this once.', 'Aku mau yakin dulu. Yang begini cuma kulakuin sekali.')],
    unfollow: [tx('I\'ve unfollowed for now. I\'ll be back. I always come back.', 'Aku unfollow dulu. Nanti balik. Aku selalu balik.')],
    glad: [tx('Good. I\'ll sleep well tonight.', 'Bagus deh. Malam ini tidurku nyenyak.'), tx('You\'re solid. I like that.', 'Kamu bisa diandalkan. Aku suka.')],
    hurt: [tx('Alright. I\'ll give you a day.', 'Oke. Kukasih kamu waktu sehari.'), tx('I\'ve had worse. From better.', 'Aku pernah dapat yang lebih parah. Dari yang lebih jago.')],
    met: [tx('You show up. I like people who show up.', 'Kamu selalu datang. Aku suka orang yang datang.'), tx('Good post today. I read it twice.', 'Post-mu hari ini bagus. Kubaca dua kali.')],
    friend: [tx('Need a hand with anything? I\'ve got a van.', 'Butuh bantuan apa? Aku punya mobil bak.'), tx('Fixed that thing you mentioned. The other thing too.', 'Yang kamu sebut kemarin udah kubenerin. Yang satunya juga.')],
    close: [tx('Whatever it is, I\'m on my way.', 'Apa pun itu, aku otw.'), tx('We\'ll still be doing this when we\'re eighty.', 'Nanti umur delapan puluh kita masih begini.')],
  },
};

/** Lines only this person would send. */
export const SIGNATURE: Record<string, Voice> = {
  'harsh-critic': { hangoutNo: [tx('Your invitation: two stars. Clear font. Bad day.', 'Undangan lo: dua bintang. Font jelas. Harinya salah.')], invite: [tx('{spot} is a one-star place. Come be disappointed with me tomorrow.', '{spot} itu tempat bintang satu. Besok ikut kecewa bareng gue.')], unsure: [tx('I haven\'t reviewed you yet. Ask later.', 'Lo belum gue review. Tanya nanti.')], friend: [tx('I gave you four stars. In private. Tell no one.', 'Lo gue kasih empat bintang. Diam-diam. Jangan bilang siapa-siapa.')], missed: [tx('No-show at {spot}. Zero stars. The chair was fine.', 'Nggak dateng di {spot}. Nol bintang. Kursinya oke.')] },
  sasha: { collabYes: [tx('Fine. But I wore it first and the caption says so.', 'Ya sudah. Tapi aku yang pakai duluan, dan itu ditulis di caption.')], hangoutNo: [tx('I\'d love to but you\'d copy the day.', 'Mau sih, tapi nanti hariku kamu contek.')], met: [tx('Nice outfit. I remember it. From me.', 'Outfit-nya bagus. Aku ingat. Itu dariku.')] },
  rio: { invite: [tx('the pigeons at {spot} asked about you. tomorrow?', 'merpati di {spot} pada nanyain lo. besok?')], hangoutNo: [tx('can\'t, my landlord wants a second bicep on his mural', 'nggak bisa, bapak kos minta bisepnya di mural ditambah satu')], friend: [tx('put you in a mural. small. behind a dumpster. it\'s an honor', 'lo gue masukin mural. kecil. di belakang tempat sampah. itu kehormatan')] },
  june: { invite: [tx('the clover\'s out near {spot}. tomorrow, before it gets shy?', 'semanggi di deket {spot} lagi mekar. besok, sebelum dia malu?')], friend: [tx('i named a daisy after you. it leans a bit', 'aku namain satu bunga daisy pake namamu. agak miring sih')] },
  nova: { collabYes: [tx('ok. chat voted. it was close. chat is wrong a lot', 'oke. chat udah voting. tipis. chat sering salah')], hangoutNo: [tx('i\'m live for nine hours. so no. unless you\'re a boss fight', 'gue live sembilan jam. jadi nggak. kecuali lo boss fight')], friend: [tx('told chat you\'re decent. they\'re still arguing', 'gue bilang ke chat lo lumayan. sampe sekarang masih debat')] },
  lena: { hangoutNo: [tx('it\'s leg day!! it\'s been leg day since tuesday!!', 'hari ini leg day!! dari selasa leg day terus!!')], invite: [tx('{spot} tomorrow! we\'re JOGGING there!', '{spot} besok! kita ke sananya JOGGING!')], close: [tx('you\'re my favorite spotter. of my HEART', 'kamu spotter favoritku. buat HATIKU')] },
  raven: { hangoutNo: [tx('the candles say no. sorry. they said it nicely', 'lilinnya bilang jangan. maaf. bilangnya sopan kok')], invite: [tx('{spot} tomorrow... after dark? it\'s less bright. for us', '{spot} besok... habis gelap? nggak terlalu terang. enak buat kita')], friend: [tx('lit candle fifteen for you', 'lilin kelima belas aku nyalain buat kamu')] },
  'rage-streamer': { hangoutNo: [tx('NO. NOT AT YOU. AT THE GAME. BUT ALSO NO.', 'NGGAK. BUKAN KE LO. KE GAME-NYA. TAPI JUGA NGGAK.')], invite: [tx('{spot} TOMORROW. i\'m calm. i\'ve bought a calm shirt', '{spot} BESOK. gue tenang. gue udah beli baju tenang')], friend: [tx('you\'ve never made me break anything. RARE', 'lo belum pernah bikin gue mecahin barang. LANGKA')] },
  'joke-thief': { invite: [tx('someone should go to {spot} tomorrow. (my idea) (do not check)', 'harusnya ada yang ke {spot} besok. (ide gue) (jangan dicek)')], met: [tx('loved your joke. MY joke. loved my joke', 'suka lawakan lo. lawakan GUE. suka lawakan gue')] },
  otto: { missed: [tx('i wrote you a postcard from {spot}. it says "you\'re not here"', 'aku nulis kartu pos buat kamu dari {spot}. isinya "kamu nggak di sini"')], friend: [tx('postcard 213 is yours. it\'s of your own street', 'kartu pos ke-213 punyamu. gambarnya jalan rumahmu sendiri')] },
  felix: { invite: [tx('{spot} tomorrow. I\'ll wear the 1974 one.', '{spot} besok. Aku pakai yang tahun 1974.')], close: [tx('You\'re like a good coat. Better every year.', 'Kamu kayak mantel bagus. Makin tua makin oke.')] },
  ivy: { hangoutNo: [tx('The ghost has booked me. She\'s needy.', 'Gue udah di-booking hantunya. Dia manja.')], friend: [tx('The ghost likes you. She doesn\'t like anyone.', 'Hantunya suka sama lo. Padahal dia nggak suka siapa-siapa.')] },
};
