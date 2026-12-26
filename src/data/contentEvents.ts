// ─────────────────────────────────────────────────────────────
// CONTENT EVENTS (Milestone 4 addition, Dec 14: "if you upload a
// video the event that plays is related to the fact that it is a
// video"). Each card belongs to one content type (`content`) and can
// only play after posting that type, through the content check in
// game/events.ts (contentCheck). General chance cards (the rival,
// Yin and Yang, trouble) stay untied for variety. Text: English, then Indonesian (docs/WRITING_GUIDE.md).
// SAFE TO EXPERIMENT with any text, size, amount or weight.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import { tx } from '../text/language';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });
const post = (c: string, e: Omit<GameEvent, 'category' | 'content'>): GameEvent => ({ ...e, category: 'chance', content: c });

// ── Photo ────────────────────────────────────────────────────
const PHOTO: GameEvent[] = [
  post('photo', {
    id: 'photo-aesthetic-repost', mood: 'trouble', trouble: 'Outrage', title: tx('Your Photo, Their Account', 'Fotomu, Akun Mereka'), cast: tx('@moodboard.daily (2M, no credits)', '@moodboard.daily (2 juta, tanpa kredit)'), expression: 'Upset',
    story: tx('A huge aesthetic account reposted your photo without a credit. The caption is "vibes". It already has more likes than your whole page.', 'Akun estetik besar me-repost fotomu tanpa kredit. Caption-nya "vibes". Like-nya sudah lebih banyak dari seluruh akunmu.'),
    choices: [
      ch(tx('Ask for credit', 'Minta kredit'), tx('They edit the caption. It now says "vibes. cr: unknown".', 'Caption-nya diedit. Sekarang jadi "vibes. cr: pinterest".'), {}),
      ch(tx('Call them out', 'Tegur di publik'), tx('Their followers come to look. Some stay. "wait your page is so pretty" "it\'s just a photo relax"', 'Followers mereka datang ngintip. Sebagian menetap. "eh akun lo cakep banget" "yaelah foto doang"'), { change: heat(6, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  post('photo', {
    id: 'photo-background-stranger', mood: 'comedy', title: tx('The Man in the Background', 'Bapak di Latar Belakang'), cast: tx('A man eating noodles, perfectly framed', 'Bapak-bapak makan mi, komposisinya sempurna'), expression: 'Shocked',
    story: tx('Nobody is talking about you. Behind you in the photo, a man is eating noodles with his eyes closed. "NOODLE MAN KNOWS PEACE"', 'Nggak ada yang bahas kamu. Di belakangmu, ada bapak-bapak makan mi sambil merem. "BAPAK MI UDAH MENEMUKAN KEDAMAIAN"'),
    choices: [
      ch(tx('Find the noodle man', 'Cari bapak mi'), tx('He\'s there every day at noon. You take one together. "the crossover we needed"', 'Ternyata tiap siang dia di sana. Kalian foto bareng. "kolab yang ditunggu-tunggu"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('He\'d like a fee. He has an agent now. The agent is his nephew, and he\'s good.', 'Dia minta bayaran. Sekarang dia punya manajer. Manajernya keponakannya sendiri, dan jago nego.'), change: { money: -40 }, size: { fans: 1 } }, unique: { outcome: tx('He owns the noodle shop. You\'re on the menu now, number 14, and you eat for free.', 'Ternyata dia yang punya warung minya. Sekarang kamu ada di menu, nomor 14, dan makanmu gratis.'), size: { fans: 3 }, flag: 'friend:noodle-man' } } }),
      ch(tx('Crop him out', 'Crop dia'), tx('"where is noodle man" "put him BACK" He was the reason people came.', '"bapak mi mana" "BALIKIN" Ternyata orang datang karena dia.'), { size: { haters: 1 } }),
    ],
  }),
  post('photo', {
    id: 'photo-edited-accusation', mood: 'trouble', trouble: 'Outrage', title: tx('"That\'s Photoshopped"', '"Itu Editan"'), cast: tx('An account that zooms in and draws arrows', 'Akun yang suka zoom dan kasih panah'), expression: 'Upset',
    story: tx('Someone has circled the crooked door frame behind you as proof of editing. Your door frame is just like that. The building is very old.', 'Ada yang melingkari kusen miring di belakangmu sebagai bukti editan. Kusennya memang begitu. Bangunannya sudah tua banget.'),
    choices: [
      ch(tx('Film the door frame', 'Rekam kusennya'), tx('You put a marble on the floor. It rolls to the door. "ok i\'m sorry about your house"', 'Kamu taruh kelereng di lantai. Menggelinding sendiri ke pintu. "oke maaf ya soal rumah lo"'), { size: { fans: 1 } }),
      ch(tx('Ignore it', 'Abaikan'), tx('More arrows. One points at your ear. "chat is this real"', 'Panahnya bertambah. Satu menunjuk telingamu. "ini beneran apa AI guys"'), { size: { haters: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-golden-hour', mood: 'opportunity', title: tx('Accidental Masterpiece', 'Mahakarya Nggak Sengaja'), cast: tx('The sun, for about four seconds', 'Matahari, sekitar empat detik'), expression: 'Delighted',
    story: tx('One photo from today came out unreal. A photographer asks what camera you used. You used your cracked phone.', 'Satu foto hari ini hasilnya gila. Seorang fotografer nanya kamu pakai kamera apa. Kamu pakai HP yang layarnya retak.'),
    choices: [
      ch(tx('Print and sell it', 'Cetak dan jual'), tx('Fans order prints. Your mom orders three and asks if there\'s a family rate.', 'Fans-mu pesan cetakannya. Mamamu pesan tiga, lalu nanya ada harga keluarga nggak.'), { change: { money: 40 }, size: { fans: 1 } }),
      ch(tx('Make it your profile', 'Jadikan foto profil'), tx('Profile visits jump. "ok who is your photographer and are they single"', 'Kunjungan profilmu melonjak. "fotografernya siapa dan dia jomblo nggak"'), { size: { fans: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-used-in-ad', mood: 'trouble', trouble: 'Legal', title: tx('Your Photo Is in an Ad', 'Fotomu Jadi Iklan'), cast: tx('A dentist\'s billboard', 'Baliho klinik gigi'), expression: 'Shocked',
    story: tx('Your smile is on a billboard, four meters wide, above a dentist\'s office. Nobody asked you.', 'Senyummu ada di baliho selebar empat meter, di atas klinik gigi. Nggak ada yang izin.'),
    choices: [
      ch(tx('Send an invoice', 'Kirim invoice'), tx('The dentist apologizes, pays, and cleans your teeth.', 'Dokter giginya minta maaf, bayar, dan sekalian membersihkan gigimu.'), { change: { money: 60 } }),
      ch(tx('Post the billboard', 'Posting balihonya'), tx('"your teeth are FAMOUS" You send people to look. The dentist sends a lawyer.', '"gigi lo TERKENAL" Orang-orang berdatangan buat lihat. Dokternya mengirim pengacara.'), { change: heat(8, 'Legal'), size: { fans: 2 } }),
    ],
  }),
  post('photo', {
    id: 'photo-carousel-swipe', mood: 'comedy', title: tx('Slide Seven', 'Slide Tujuh'), cast: tx('Slide seven, which is your thumb', 'Slide tujuh, isinya jempolmu'), expression: 'Upset',
    story: tx('You posted ten careful photos. Slide seven is a blurry picture of your thumb. All the comments are about slide seven.', 'Kamu posting sepuluh foto yang sudah dikurasi. Slide tujuh isinya jempolmu, blur. Semua komentar bahas slide tujuh.'),
    choices: [
      ch(tx('Own slide seven', 'Banggakan slide tujuh'), tx('You pin it. "slide 7 is the only honest photo on this app"', 'Kamu pin. "slide 7 satu-satunya foto jujur di app ini"'), { size: { fans: 1 } }),
      ch(tx('Delete and repost', 'Hapus, posting ulang'), tx('Nine perfect photos. "where did the thumb go" "it was better with the thumb"', 'Sembilan foto sempurna. "jempolnya mana" "mending ada jempolnya"'), { size: { fans: -1 } }),
    ],
  }),
];

// ── Short video ──────────────────────────────────────────────
const VIDEO: GameEvent[] = [
  post('short-video', {
    id: 'video-sound-removed', mood: 'trouble', trouble: 'Legal', title: tx('Your Sound Was Removed', 'Suaranya Dihapus'), cast: tx('A silent video of you dancing', 'Video kamu joget tanpa suara'), expression: 'Upset',
    story: tx('Copyright took the sound off your video. Now it\'s just you, dancing in silence, looking straight at people.', 'Suara videomu kena hak cipta. Sekarang isinya cuma kamu, joget dalam hening, menatap lurus ke penonton.'),
    choices: [
      ch(tx('Add a new sound', 'Pasang lagu lain'), tx('It\'s a little off the beat. "the og was better"', 'Agak nggak pas sama ketukannya. "mending yang lama"'), { size: { fans: -1 } }),
      ch(tx('Leave it silent', 'Biarkan hening'), tx('People start adding their own sounds: rain, a dial tone, a priest. "why does this feel like a threat"', 'Orang-orang mulai nambahin suara sendiri: hujan, nada sibuk, khotbah. "kok berasa diancam ya"'), { size: { fans: 2, haters: 1 }, rolled: { bad: { outcome: tx('"why are they staring at me like that 😭" Then a second copyright strike, for the silence.', '"kok ngelihatin gue gitu sih 😭" Lalu datang teguran hak cipta kedua, untuk keheningannya.'), change: heat(8, 'Legal'), size: { haters: 2 } } } }),
    ],
  }),
  post('short-video', {
    id: 'video-stitch-chain', mood: 'opportunity', title: tx('The Stitch Chain', 'Stitch Berantai'), cast: tx('Forty strangers, one after another', 'Empat puluh orang asing, sambung-menyambung'), expression: 'Delighted',
    story: tx('Someone stitched your video. Someone stitched that. Forty stitches later they\'re arguing about soup, and you started it.', 'Ada yang nge-stitch videomu. Lalu itu di-stitch lagi. Empat puluh stitch kemudian mereka debat soal soto, dan semuanya berawal dari kamu.'),
    choices: [
      ch(tx('Join the chain', 'Ikut nimbrung'), tx('You\'re number 41. "THE ORIGINAL HAS ENTERED THE CHAT"', 'Kamu nomor 41. "YANG PUNYA VIDEO DATENG GUYS"'), { size: { fans: 2 } }),
      ch(tx('Stay out of it', 'Diam saja'), tx('Now and then someone scrolls all the way back and finds you there.', 'Sesekali ada yang scroll sampai ujung, dan nemu kamu di sana.'), { size: { fans: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-filter-glitch', mood: 'comedy', title: tx('The Filter Glitched', 'Filternya Error'), cast: tx('A beauty filter with a mustache in it', 'Filter kecantikan yang ada kumisnya'), expression: 'Shocked',
    story: tx('For two seconds your beauty filter gave you a mustache. The comments are just "0:04", four hundred times.', 'Selama dua detik filter kecantikannya ngasih kamu kumis. Isi komentarnya cuma "0:04", empat ratus kali.'),
    choices: [
      ch(tx('Bring the mustache back', 'Balikin kumisnya'), tx('You do a whole video in it, very seriously. "the mustache has better skin than me"', 'Kamu bikin satu video full pakai kumis, serius banget. "kumisnya lebih glowing dari gue"'), { size: { fans: 2 } }),
      ch(tx('Explain the filter', 'Jelaskan soal filter'), tx('"so you DO use filters 🤨" It takes about a minute.', '"oh jadi selama ini PAKE filter 🤨" Nggak sampai semenit.'), { size: { haters: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-dance-injury', mood: 'trouble', trouble: 'Burnout', title: tx('Something Went Pop', 'Ada yang Bunyi'), cast: tx('Your left hamstring', 'Paha belakang kirimu'), expression: 'Upset',
    story: tx('The dance has a move called "the snap". You did the move. Your leg did the sound.', 'Di joget itu ada gerakan "patah". Kamu yang gerak. Kakimu yang bunyi.'),
    choices: [
      ch(tx('Rest it', 'Istirahat'), tx('Two quiet days with a bag of frozen peas. Your numbers dip. Your leg forgives you.', 'Dua hari tenang ditemani es batu. Angkamu turun sedikit. Kakimu memaafkan.'), { change: { heat: -4 }, size: { fans: -1 } }),
      ch(tx('Film the recovery', 'Rekam pemulihannya'), tx('"day 1 of stairs". People are sweet about it. Some are typing "just LIE DOWN".', '"hari ke-1 belajar naik tangga". Banyak yang perhatian. Sebagian ngetik "REBAHAN AJA NAPA".'), { change: heat(6, 'Burnout'), size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-loop', mood: 'opportunity', title: tx('The Perfect Loop', 'Loop Sempurna'), cast: tx('A video with no ending', 'Video yang nggak ada ujungnya'), expression: 'Smug',
    story: tx('By pure luck, the end of your video matches the start. People are watching it twelve times before they notice.', 'Kebetulan banget, akhir videomu nyambung ke awalnya. Orang-orang nonton dua belas kali baru sadar.'),
    choices: [
      ch(tx('Make more loops', 'Bikin loop lagi'), tx('You get good at it. "i\'ve been here since tuesday"', 'Makin lama makin jago. "gue di sini dari hari selasa"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The next one jumps at the end. "i felt that in my teeth" "i trusted you"', 'Yang berikutnya patah di ujung. "ngilu" "gue udah percaya sama lo padahal"'), size: { fans: -1 } } } }),
      ch(tx('Leave it at one', 'Cukup satu'), tx('You don\'t touch it. It keeps going around.', 'Kamu biarkan. Videonya terus berputar.'), { size: { fans: 1 } }),
    ],
  }),
  post('short-video', {
    id: 'video-wrong-audio', mood: 'comedy', title: tx('Wrong Audio', 'Salah Audio'), cast: tx('A goat, screaming', 'Kambing teriak'), expression: 'Shocked',
    story: tx('You posted your big reveal with the wrong audio. It\'s a goat screaming. It\'s your best video so far.', 'Kamu posting video reveal-mu dengan audio yang salah. Isinya kambing teriak. Itu videomu yang paling rame.'),
    choices: [
      ch(tx('Keep the goat', 'Pertahankan kambingnya'), tx('You use it again. People start greeting you with it in the street.', 'Kamu pakai lagi. Orang-orang mulai menyapamu pakai suara itu di jalan.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Fix it', 'Perbaiki'), tx('Now it has the right song and no views. "bring back the goat"', 'Sekarang lagunya benar, dan nggak ada yang nonton. "balikin kambingnya"'), {}),
    ],
  }),
];

// ── Livestream ───────────────────────────────────────────────
const LIVE: GameEvent[] = [
  post('livestream', {
    id: 'live-troll-raid', mood: 'trouble', trouble: 'Outrage', title: tx('Troll Raid', 'Diserbu Troll'), cast: tx('Three hundred accounts called "user" and a number', 'Tiga ratus akun bernama "user" dan angka'), expression: 'Shocked',
    story: tx('Three hundred accounts paste the same insult into your chat. It has a typo. All three hundred kept the typo.', 'Tiga ratus akun nge-paste hinaan yang sama di chat-mu. Ada typo-nya. Tiga ratus-tiganya typo semua.'),
    choices: [
      ch(tx('Slow mode, keep going', 'Slow mode, lanjut'), tx('You read the typo out loud and correct it. Your fans laugh. Most of the trolls leave.', 'Kamu bacakan typo-nya, lalu kamu koreksi. Fans-mu ketawa. Kebanyakan troll-nya pergi.'), { change: { heat: -3 }, size: { haters: 1 } }),
      ch(tx('Roast them live', 'Roasting langsung'), tx('Your best stream in weeks. They come back an hour later with more accounts and spellcheck.', 'Live terbaikmu dalam beberapa minggu. Sejam kemudian mereka balik, akunnya lebih banyak dan ejaannya sudah benar.'), { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 } }),
      ch(tx('End the stream', 'Akhiri live'), tx('Quiet, and safe. A few regulars type "L" on the way out.', 'Tenang dan aman. Beberapa penonton tetap ngetik "yah cemen" sebelum keluar.'), { size: { fans: -1 } }),
    ],
  }),
  post('livestream', {
    id: 'live-donation-goal', mood: 'opportunity', title: tx('The Donation Goal', 'Target Donasi'), cast: tx('A progress bar at 94%', 'Bar yang mentok di 94%'), expression: 'Delighted',
    story: tx('Your donation goal is stuck at 94%. Chat has an offer: "one spoon of hot sauce and we finish it 😈"', 'Target donasimu mentok di 94%. Chat punya tawaran: "satu sendok sambal, kita lunasin 😈"'),
    choices: [
      ch(tx('Eat the hot sauce', 'Makan sambalnya'), tx('Goal reached. You can\'t speak for six minutes, and those are the best six minutes of the stream.', 'Target tercapai. Enam menit kamu nggak bisa ngomong, dan itu enam menit terbaik di live ini.'), { change: { money: 60 }, size: { fans: 1 } }),
      ch(tx('Just say thank you', 'Bilang makasih saja'), tx('You read out every name. It reaches 98%. Somebody is enjoying this.', 'Kamu bacakan semua nama. Naik sampai 98%. Ada yang sengaja, nih.'), { change: { money: 30 } }),
    ],
  }),
  post('livestream', {
    id: 'live-mum-in-chat', mood: 'comedy', title: tx('Your Mom Is in Chat', 'Mama Ada di Chat'), cast: tx('@proud.mom.of.one, 1 follower', '@mama.bangga, 1 follower'), expression: 'Shocked',
    story: tx('Your mom has joined the chat. "IS THIS ON." "HELLO." "have you eaten"', 'Mamamu masuk chat. "INI SUDAH NYALA?" "HALO." "sudah makan belum"'),
    choices: [
      ch(tx('Call her in', 'Ajak naik live'), tx('She tells the story about the swimming pool. Chat is just "MOM MOM MOM".', 'Mama cerita soal kejadian di kolam renang. Isi chat cuma "MAMA MAMA MAMA".'), { size: { fans: 2 } }),
      ch(tx('Pretend not to see', 'Pura-pura nggak lihat'), tx('She calls your phone, live. The ringtone is her, singing. "ANSWER YOUR MOTHER"', 'Mama nelepon, pas lagi live. Nada deringnya suara Mama nyanyi. "ANGKAT WOI ITU IBU LO"'), { size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('livestream', {
    id: 'live-stream-sniper', mood: 'trouble', trouble: 'Obsession', title: tx('Someone Knows Your Street', 'Ada yang Tahu Jalanmu'), cast: tx('A viewer who recognized the view', 'Penonton yang kenal pemandangan di jendelamu'), expression: 'Upset',
    story: tx('A viewer types the name of your street. Then the color of your door. Then "brb".', 'Seorang penonton ngetik nama jalanmu. Lalu warna pintumu. Lalu "otw".'),
    choices: [
      ch(tx('End the stream now', 'Akhiri live sekarang'), tx('You turn off the lights and wait. Nobody comes. You move the camera away from the window for good.', 'Kamu matikan lampu dan menunggu. Nggak ada yang datang. Mulai sekarang kamera nggak menghadap jendela lagi.'), { change: { heat: -2 }, size: { fans: -1 } }),
      ch(tx('Keep streaming', 'Lanjut live'), tx('The doorbell rings. It\'s a pizza, already paid for. The note says "nice door".', 'Bel berbunyi. Ternyata pizza, sudah dibayar. Ada catatannya: "pintunya bagus".'), { change: heat(10, 'Obsession'), size: { fans: 1 }, rolled: { bad: { outcome: tx('The doorbell rings. Three people, all filming. Nobody has a pizza.', 'Bel berbunyi. Tiga orang, semuanya merekam. Nggak ada yang bawa pizza.'), change: heat(14, 'Obsession'), size: { fans: -1 } } } }),
    ],
  }),
  post('livestream', {
    id: 'live-four-hours', mood: 'trouble', trouble: 'Burnout', title: tx('Hour Four', 'Jam Keempat'), cast: tx('A chat with more energy than you', 'Chat yang tenaganya lebih banyak darimu'), expression: 'Upset',
    story: tx('It\'s hour four. Your voice is gone and you\'ve just introduced yourself again. Chat: "ONE MORE HOUR"', 'Sudah jam keempat. Suaramu habis, dan barusan kamu memperkenalkan diri lagi. Chat: "SEJAM LAGI"'),
    choices: [
      ch(tx('One more hour', 'Sejam lagi'), tx('You whisper the whole thing. "accidental asmr, 10/10"', 'Sejam penuh kamu bisik-bisik. "asmr nggak sengaja, 10/10"'), { change: heat(8, 'Burnout'), size: { fans: 2 } }),
      ch(tx('Say goodnight', 'Pamit tidur'), tx('"already??" says chat, four hours later.', '"kok udahan sih??" kata chat, empat jam kemudian.'), {}),
    ],
  }),
  post('livestream', {
    id: 'live-raid-from-big', mood: 'opportunity', title: tx('You Got Raided (Nicely)', 'Diserbu (yang Baik)'), cast: tx('Another streamer\'s whole audience', 'Seluruh penonton streamer lain'), expression: 'Delighted',
    story: tx('A huge streamer ended their show and sent all 20,000 viewers to you. You have just bitten into a sandwich.', 'Seorang streamer besar mengakhiri live-nya dan mengirim 20.000 penontonnya ke kamu. Kamu baru saja menggigit roti.'),
    choices: [
      ch(tx('Put the sandwich down', 'Taruh rotinya'), tx('"Hi. Sorry. Welcome. That\'s my lunch." They love you. A lot of them stay.', '"Halo. Maaf. Selamat datang. Itu makan siangku." Mereka suka. Banyak yang menetap.'), { size: { fans: 3 } }),
      ch(tx('Finish the sandwich', 'Habiskan rotinya'), tx('Twenty thousand people watch you chew. Some leave. "no wait let them cook"', 'Dua puluh ribu orang nonton kamu ngunyah. Sebagian pergi. "sabar, biarin dia makan dulu"'), { size: { fans: 1, haters: 1 } }),
    ],
  }),
];

// ── Collab ───────────────────────────────────────────────────
const COLLAB: GameEvent[] = [
  post('collab', {
    id: 'collab-late-partner', mood: 'comedy', title: tx('Your Partner Is Late', 'Partner-mu Telat'), cast: tx('Your collab partner, "five minutes away"', 'Partner kolabmu, "lima menit lagi"'), expression: 'Upset',
    story: tx('Your collab partner has been "five minutes away" for an hour. The light is going. You can hear their shower in the voice note.', 'Sudah sejam partner kolabmu "lima menit lagi". Cahayanya mulai hilang. Di voice note-nya kedengaran suara shower.'),
    choices: [
      ch(tx('Film the waiting', 'Rekam penantiannya'), tx('"waiting for my collab partner, hour one". It does better than the collab.', '"nungguin partner kolab, jam ke-1". Lebih rame dari kolabnya.'), { size: { fans: 1 } }),
      ch(tx('Hint, no names', 'Sindir tanpa nama'), tx('"some people don\'t respect time 🙂" They know it\'s them. So do their fans.', '"ada ya orang yang nggak ngehargain waktu 🙂" Dia tahu itu buat dia. Fans-nya juga.'), { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('collab', {
    id: 'collab-stole-credit', mood: 'trouble', trouble: 'Outrage', title: tx('They Took the Credit', 'Idemu Diaku-aku'), cast: tx('Your partner\'s caption: "my idea"', 'Caption partner-mu: "ide gue"'), expression: 'Upset',
    story: tx('The collab was your idea. Their caption says "this came to me at 3 a.m." It came to them at 3 p.m., in a text from you.', 'Kolab ini idemu. Caption dia: "ide ini muncul jam 3 pagi". Munculnya jam 3 sore, lewat chat darimu.'),
    choices: [
      ch(tx('Let it go', 'Relakan'), tx('You stay friends. A few fans leave a 👀 and nothing else.', 'Kalian tetap berteman. Beberapa fans cuma ninggalin 👀.'), {}),
      ch(tx('Post the chat', 'Posting chat-nya'), tx('"the TIMESTAMPS" People side with you. Your partner stops answering.', '"ADA JAMNYA WOI" Orang-orang membelamu. Partner-mu berhenti membalas.'), { change: heat(8, 'Outrage'), size: { fans: 2, haters: 1 } }),
    ],
  }),
  post('collab', {
    id: 'collab-chemistry', mood: 'opportunity', title: tx('Chemistry', 'Chemistry'), cast: tx('A comment section planning your wedding', 'Kolom komentar yang sudah merencanakan pernikahanmu'), expression: 'Happy',
    story: tx('"the TENSION" "just kiss already" "i\'m bringing potato salad to the wedding" You two met an hour ago.', '"TATAPANNYA WOI" "jadian aja udah" "gue bagian bawa rendang pas nikahan" Kalian baru kenal sejam yang lalu.'),
    choices: [
      ch(tx('Play along', 'Ikuti saja'), tx('You reply with a ring emoji. The comments lose it. A few feel lied to already.', 'Kamu balas pakai emoji cincin. Komentarnya histeris. Beberapa sudah merasa dibohongi.'), { size: { fans: 2, haters: 1 } }),
      ch(tx('Clear it up kindly', 'Luruskan baik-baik'), tx('"we\'re friends!" "that\'s what my parents said"', '"kita temenan kok!" "bonyok gue dulu juga bilang gitu"'), { size: { fans: 1 } }),
    ],
  }),
  post('collab', {
    id: 'collab-audience-clash', mood: 'trouble', trouble: 'Outrage', title: tx('The Audiences Don\'t Mix', 'Fans Kalian Nggak Akur'), cast: tx('Two fanbases in one comment section', 'Dua fandom di satu kolom komentar'), expression: 'Shocked',
    story: tx('Your fans and your partner\'s fans have met. They\'re fighting over who carried the video. There\'s a spreadsheet.', 'Fans-mu dan fans partner-mu bertemu. Mereka ribut soal siapa yang bikin videonya bagus. Ada yang bikin spreadsheet.'),
    choices: [
      ch(tx('Calm both sides', 'Tenangkan keduanya'), tx('You post a joint "please drink water". It cools down. The spreadsheet person leaves.', 'Kalian posting bareng: "minum air dulu ya semua". Suasananya adem. Yang bikin spreadsheet cabut.'), { change: { heat: -2 }, size: { fans: -1 } }),
      ch(tx('Let them fight', 'Biarkan ribut'), tx('Nine thousand comments, and very few are about the video.', 'Sembilan ribu komentar, dan sedikit sekali yang bahas videonya.'), { change: heat(8, 'Outrage'), size: { fans: 1, haters: 2 } }),
    ],
  }),
  post('collab', {
    id: 'collab-sequel', mood: 'opportunity', title: tx('They Want a Part Two', 'Dia Mau Part Dua'), cast: tx('Your collab partner, typing in capitals', 'Partner kolabmu, ngetik huruf besar semua'), expression: 'Delighted',
    story: tx('The collab did well. Your partner has already planned part two. "HOW DO YOU FEEL ABOUT BOATS"', 'Kolabnya rame. Partner-mu sudah merencanakan part dua. "LO OKE NGGAK SAMA KAPAL"'),
    choices: [
      ch(tx('Agree to the boat', 'Setuju soal kapal'), tx('You\'re not great with boats. It\'s a lovely day, though, and nobody goes over the rail.', 'Kamu punya masa lalu dengan kapal. Tapi harinya cerah, dan nggak ada yang jatuh.'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The boat sinks, slowly, in a meter of water. "not AGAIN"', 'Kapalnya tenggelam, pelan-pelan, di air setinggi pinggang. "kok LAGI sih"'), size: { fans: 1, haters: 2 } }, unique: { outcome: tx('The boat belongs to somebody famous. They comment: "who are these two and why are they so good"', 'Kapalnya ternyata punya orang terkenal. Dia komentar: "ini siapa sih berdua, kok lucu"'), size: { fans: 3 } } } }),
      ch(tx('Keep it a one-off', 'Cukup sekali'), tx('They\'re sad for a minute. Then they ask their brother.', 'Dia sedih sebentar. Lalu ngajak kakaknya.'), {}),
    ],
  }),
];

// ── Brand deal ───────────────────────────────────────────────
const BRAND: GameEvent[] = [
  post('brand-deal', {
    id: 'brand-product-breaks', mood: 'comedy', title: tx('It Broke on Camera', 'Rusak di Depan Kamera'), cast: tx('An "indestructible" water bottle, in pieces', 'Botol minum "antihancur", berkeping-keping'), expression: 'Shocked',
    story: tx('You said "you can\'t break this thing", and dropped it to prove it. You can.', 'Kamu bilang "ini nggak bisa pecah", lalu menjatuhkannya buat bukti. Ternyata bisa.'),
    choices: [
      ch(tx('Post it anyway', 'Tetap posting'), tx('"best ad i\'ve ever seen" "bought one just to break it"', '"iklan terbaik yang pernah gue lihat" "gue beli cuma buat dibanting"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('The brand takes back its fee and blames "creator misuse".', 'Brand-nya menarik bayaranmu dan menyalahkan "kesalahan pemakaian oleh kreator".'), change: { money: -150 }, size: { haters: 1 } } } }),
      ch(tx('Reshoot quietly', 'Rekam ulang diam-diam'), tx('You buy a second bottle with your own money. This time you just drink from it.', 'Kamu beli botol kedua pakai uang sendiri. Kali ini cuma kamu pakai minum.'), { change: { money: -30 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-scandal', mood: 'trouble', trouble: 'Outrage', title: tx('Your Sponsor Is Canceled', 'Sponsormu Di-cancel'), cast: tx('A brand trending for the wrong reasons', 'Brand yang trending karena hal buruk'), expression: 'Upset',
    story: tx('An hour after your sponsored post, the brand is trending, and not because of you. Your ad is still pinned. You look so happy in it.', 'Sejam setelah post sponsormu naik, brand-nya trending, dan bukan karena kamu. Iklannya masih kamu pin. Mukamu di situ bahagia banget.'),
    choices: [
      ch(tx('Drop the brand publicly', 'Putus kerja sama'), tx('You post two sentences and mean them. The rest of the fee is gone.', 'Kamu posting dua kalimat, dan kamu serius. Sisa bayarannya hangus.'), { change: { money: -100 }, size: { fans: 1 } }),
      ch(tx('Say nothing', 'Diam saja'), tx('"it\'s STILL pinned" People check every hour. It\'s still pinned.', '"masih DI-PIN lho" Tiap jam ada yang ngecek. Masih di-pin.'), { change: heat(10, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-cringe-script', mood: 'comedy', title: tx('The Script', 'Naskahnya'), cast: tx('A marketing team that says "fam"', 'Tim marketing yang masih bilang "guys, gokil abis"'), expression: 'Upset',
    story: tx('The script says: "This product is LIT, fam. No cap." It\'s underlined. They\'d like it in one take.', 'Naskahnya: "Produk ini GOKIL ABIS, sob. Nggak pake bohong." Digarisbawahi. Mereka mau sekali take.'),
    choices: [
      ch(tx('Say it, winking', 'Ucapkan sambil bercanda'), tx('Everybody gets the joke. The brand loves it, which makes it funnier.', 'Semua orang paham bercandanya. Brand-nya malah suka, jadi makin lucu.'), { size: { fans: 2 } }),
      ch(tx('Say it straight', 'Ucapkan dengan serius'), tx('"blink twice if they have you" The client sends a bonus and a fire emoji.', '"kalau disekap kedip dua kali kak" Kliennya kirim bonus dan emoji api.'), { change: { money: 50 }, size: { haters: 1 } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-competitor', mood: 'opportunity', title: tx('The Competitor Slides In', 'Kompetitor Masuk DM'), cast: tx('A rival brand with a bigger budget', 'Brand saingan dengan budget lebih besar'), expression: 'Smug',
    story: tx('Your sponsor\'s competitor: "hey bestie!! 💅 we pay double. exclusive 😉" Your current contract has a clause you haven\'t read.', 'Kompetitor sponsormu: "haii bestie!! 💅 kita bayar dobel. eksklusif 😉" Kontrakmu yang sekarang ada pasal yang belum kamu baca.'),
    choices: [
      ch(tx('Read the clause first', 'Baca pasalnya dulu'), tx('You can\'t switch until next season. You tell them so, and they write down your name.', 'Kamu baru bisa pindah musim depan. Kamu bilang begitu, dan mereka mencatat namamu.'), { flag: 'contact:competitor' }),
      ch(tx('Take the money', 'Ambil uangnya'), tx('Double the pay. Your first sponsor has read the clause.', 'Bayarannya dobel. Sponsor pertamamu sudah baca pasalnya.'), { change: { money: 200, ...heat(10, 'Legal') }, rolled: { bad: { outcome: tx('Both brands drop you in the same morning. One of them sues.', 'Pagi yang sama, dua-duanya memutus kontrak. Salah satunya menuntut.'), change: { money: -100, ...heat(14, 'Legal') }, size: { haters: 1 } } } }),
    ],
  }),
  post('brand-deal', {
    id: 'brand-sellout', mood: 'trouble', trouble: 'Outrage', title: tx('"Sellout"', '"Udah Komersil"'), cast: tx('One of your first followers', 'Salah satu followers pertamamu'), expression: 'Upset',
    story: tx('One of your first followers comments: "remember when you posted for fun". It has 4,000 likes.', 'Salah satu followers pertamamu komentar: "kangen pas lo masih posting buat seru-seruan". Yang like 4.000 orang.'),
    choices: [
      ch(tx('Post for fun', 'Posting buat seru-seruan'), tx('No tag, no code, badly lit. The same person comments "there you are".', 'Tanpa tag, tanpa kode, pencahayaan seadanya. Orang yang sama komentar "nah ini dia".'), { size: { fans: 1 } }),
      ch(tx('Defend getting paid', 'Bela diri soal bayaran'), tx('"i also remember eating instant noodles for fun." You have a point. 4,000 people don\'t care.', '"gue juga inget pas makan mi instan tiap hari." Kamu ada benarnya. 4.000 orang nggak peduli.'), { size: { fans: -1, haters: 1 } }),
    ],
  }),
];

// ── Gifted post ──────────────────────────────────────────────
const GIFTED: GameEvent[] = [
  post('gifted', {
    id: 'gifted-ugly', mood: 'comedy', title: tx('The Gift Is Ugly', 'Hadiahnya Jelek'), cast: tx('A sweater with a screaming horse on it', 'Sweter bergambar kuda teriak'), expression: 'Upset',
    story: tx('The brand sent a sweater. There\'s a horse on it. The horse is screaming. You already agreed to post it.', 'Brand-nya kirim sweter. Ada gambar kudanya. Kudanya teriak. Kamu sudah telanjur setuju mau posting.'),
    choices: [
      ch(tx('Style it seriously', 'Pakai dengan serius'), tx('Long coat, clean shoes, screaming horse. It works. "why do i need this"', 'Mantel panjang, sepatu bersih, kuda teriak. Kok bagus. "kenapa gue jadi pengin"'), { size: { fans: 2 }, rolled: { bad: { outcome: tx('Long coat, clean shoes, screaming horse. "did you get hacked"', 'Mantel panjang, sepatu bersih, kuda teriak. "akunnya kena hack ya"'), size: { haters: 2 } } } }),
      ch(tx('Be honest about it', 'Jujur saja'), tx('"they sent me this. his name is Kevin." The brand asks you to stop calling him Kevin.', '"aku dikirimin ini. namanya Joko." Brand-nya minta kamu berhenti memanggilnya Joko.'), { size: { fans: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-broken', mood: 'trouble', trouble: 'Legal', title: tx('It Arrived Broken', 'Sampai Sudah Rusak'), cast: tx('A package that had a long trip', 'Paket yang perjalanannya berat'), expression: 'Shocked',
    story: tx('The gift arrived in four pieces. The brand wants the post up today. The box says FRAGILE, on the side that\'s crushed.', 'Hadiahnya sampai jadi empat bagian. Brand-nya mau post-nya naik hari ini. Di kardusnya ada tulisan JANGAN DIBANTING, tepat di sisi yang penyok.'),
    choices: [
      ch(tx('Tell the brand', 'Kabari brand-nya'), tx('They send another. It takes a week, and the post goes up after everybody else\'s.', 'Mereka kirim lagi. Seminggu baru sampai, dan post-mu naik paling belakangan.'), { size: { fans: -1 } }),
      ch(tx('Glue it and post', 'Lem, lalu posting'), tx('It looks fine unless you zoom in. "zoom in" says the second comment.', 'Kelihatannya aman, asal nggak di-zoom. "coba di-zoom", kata komentar kedua.'), { change: heat(6, 'Legal'), size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-discount-code', mood: 'opportunity', title: tx('Your Code Took Off', 'Kode Diskonmu Laris'), cast: tx('A discount code with your name on it', 'Kode diskon dengan namamu'), expression: 'Delighted',
    story: tx('People are really using your discount code. The brand asks if you\'d like a share of the sales instead of a flat fee.', 'Kode diskonmu beneran dipakai orang. Brand-nya nawarin: mau bagi hasil penjualan, atau tetap bayaran tetap?'),
    choices: [
      ch(tx('Take a share', 'Pilih bagi hasil'), tx('The first payout is better than you expected. You check it three times.', 'Pencairan pertamanya di atas dugaanmu. Kamu cek tiga kali.'), { change: { money: 60 } }),
      ch(tx('Keep the flat fee', 'Tetap bayaran tetap'), tx('Same amount, same day, every time. They like that you\'re simple.', 'Jumlahnya sama, tanggalnya sama. Mereka senang kamu nggak ribet.'), { change: { money: 20 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-for-sasha', mood: 'comedy', title: tx('{rival} Got the Same Gift', '{rival} Dapat Hadiah yang Sama'), cast: tx('{rival.handle} (rival), same box', '{rival.handle} (rival), kotaknya sama'), expression: 'Smug',
    story: tx('{rival} posted the same gift an hour before you. Same box, same angle, same joke about the ribbon.', '{rival} posting hadiah yang sama sejam sebelum kamu. Kotaknya sama, angle-nya sama, bercandaan soal pitanya juga sama.'),
    choices: [
      ch(tx('Do it better', 'Bikin yang lebih bagus'), tx('Side-by-sides go around and you win most of them. {rival} likes one by accident.', 'Banyak yang bikin perbandingan, dan kamu lebih sering menang. {rival} nggak sengaja nge-like satu.'), { change: heat(4, 'Outrage'), size: { fans: 2 } }),
      ch(tx('Joke about it', 'Bercandain'), tx('"great minds, same mailing list 😭" Even {rival.his} fans laugh.', '"otak sama, kurir sama 😭" Fans-nya {rival} aja ikut ketawa.'), { size: { fans: 1 } }),
    ],
  }),
  post('gifted', {
    id: 'gifted-more-demands', mood: 'trouble', trouble: 'Burnout', title: tx('The Brand Wants More', 'Brand-nya Minta Tambah'), cast: tx('A brand rep with "a few small asks"', 'Admin brand dengan "beberapa request kecil"'), expression: 'Upset',
    story: tx('"hiii just a few small asks!! 💕" Three stories, a video, a carousel and a mention on your podcast. You don\'t have a podcast.', '"haii kak, ada request kecil nih!! 💕" Tiga story, satu video, satu carousel, dan disebut di podcast-mu. Kamu nggak punya podcast.'),
    choices: [
      ch(tx('Do it all', 'Kerjakan semua'), tx('You do all of it for one free gift. They ask when the podcast is out.', 'Semuanya kamu kerjakan demi satu hadiah gratis. Mereka nanya podcast-nya kapan naik.'), { change: heat(8, 'Burnout'), size: { fans: 1 } }),
      ch(tx('Politely refuse', 'Tolak baik-baik'), tx('"totally get it!! 💕" You never hear from that person again.', '"oke kak santai aja!! 💕" Sejak itu nggak pernah ada kabar lagi.'), {}),
    ],
  }),
];

// ── Unboxing (filmed) ────────────────────────────────────────
const UNBOX: GameEvent[] = [
  post('unboxing', {
    id: 'unbox-rigged', mood: 'trouble', trouble: 'Outrage', title: tx('"The Box Was Rigged"', '"Kotaknya Settingan"'), cast: tx('An account that watches you in slow motion', 'Akun yang nonton kamu dalam slow motion'), expression: 'Upset',
    story: tx('Someone slowed your unboxing down to say you swapped the item. The evidence is your sleeve moving.', 'Ada yang memperlambat video unboxing-mu, lalu bilang barangnya kamu tukar. Buktinya: lengan bajumu bergerak.'),
    choices: [
      ch(tx('Film one uncut', 'Rekam tanpa potongan'), tx('Short sleeves, one take, both hands in frame. "ok i believe the arms"', 'Kaus lengan pendek, sekali take, dua tangan kelihatan. "oke gue percaya sama lengannya"'), { size: { fans: 1 } }),
      ch(tx('Ignore them', 'Abaikan'), tx('It gets a name: Sleevegate. It gets a part two.', 'Kasusnya sampai punya nama: Skandal Lengan. Ada part duanya.'), { change: heat(6, 'Outrage'), size: { haters: 2 } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-yin-cut', mood: 'trouble', trouble: 'Legal', title: tx('Yin Wants a Cut', 'Yin Minta Bagian'), cast: tx('Yin, holding a napkin with writing on it', 'Yin, memegang tisu yang ada tulisannya'), expression: 'Smug',
    story: tx('Yin saw your numbers. He says the box came with terms. The terms are on a napkin. The ink is still wet.', 'Yin sudah lihat angkamu. Katanya kotak itu ada syaratnya. Syaratnya ditulis di tisu. Tintanya masih basah.'),
    choices: [
      ch(tx('Pay Yin', 'Bayar Yin'), tx('Yin smiles and gives you the napkin. Yang looks out of the window.', 'Yin tersenyum dan memberimu tisunya. Yang melihat ke luar jendela.'), { change: { money: -40 } }),
      ch(tx('Refuse', 'Tolak'), tx('Yin folds the napkin very small. "Your next box might be unlucky," he says. "Boxes are like that."', 'Yin melipat tisunya kecil-kecil. "Kotakmu berikutnya mungkin kurang hoki," katanya. "Namanya juga kotak."'), { flag: 'yin:annoyed', rolled: { bad: { outcome: tx('Yin posts the napkin: "never paid". His customers are loyal, and awake all night.', 'Yin posting tisunya: "belum bayar". Pelanggannya setia, dan melek semalaman.'), change: heat(6, 'Legal'), size: { haters: 1 } } } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-kid-fans', mood: 'comedy', title: tx('The Kids Are Watching', 'Ditonton Anak-anak'), cast: tx('A comment section full of eleven-year-olds', 'Kolom komentar penuh anak sebelas tahun'), expression: 'Shocked',
    story: tx('Kids have found your unboxings. The comments are "OPEN MORE" in capitals. A parent emails to ask how many there are.', 'Video unboxing-mu ditemukan anak-anak. Isi komentarnya "BUKA LAGI" huruf besar semua. Seorang ibu kirim email, nanya videonya ada berapa.'),
    choices: [
      ch(tx('Make it kid-friendly', 'Bikin ramah anak'), tx('You add a "go outside now" at the end. Parents thank you. The kids don\'t go outside.', 'Kamu tambahkan "sekarang main di luar, ya" di akhir. Orang tuanya berterima kasih. Anaknya nggak keluar-keluar.'), { size: { fans: 2 } }),
      ch(tx('Change nothing', 'Biarkan saja'), tx('More kids arrive. So does a parenting blog, with your name in the headline.', 'Anak-anaknya makin banyak. Lalu muncul blog parenting, dengan namamu di judulnya.'), { size: { fans: 1, haters: 1 } }),
    ],
  }),
  post('unboxing', {
    id: 'unbox-smell', mood: 'comedy', title: tx('The Box Smells', 'Kotaknya Bau'), cast: tx('A box that smells like a pond', 'Kotak yang baunya kayak kolam lele'), expression: 'Upset',
    story: tx('You opened it on camera. It smells like a pond. Your face did something, and it won\'t stop doing it.', 'Kamu buka di depan kamera. Baunya kayak kolam lele. Mukamu refleks begitu, dan nggak balik-balik.'),
    choices: [
      ch(tx('Post the face', 'Posting mukanya'), tx('People use it to reply to bad news. "this is my face on mondays"', 'Dipakai orang buat membalas kabar buruk. "muka gue tiap senin"'), { size: { fans: 2 } }),
      ch(tx('Cut the face', 'Potong mukanya'), tx('A clean, normal unboxing. "nice" says one person.', 'Unboxing yang rapi dan normal. "bagus", kata satu orang.'), {}),
    ],
  }),
  post('unboxing', {
    id: 'unbox-collector', mood: 'opportunity', title: tx('A Collector Wants It', 'Diincar Kolektor'), cast: tx('A collector who is typing very fast', 'Kolektor yang ngetiknya cepat banget'), expression: 'Delighted',
    story: tx('You\'re still holding the thing you pulled when a collector offers to buy it. The number is silly.', 'Barang yang kamu dapat masih di tangan, sudah ada kolektor yang mau beli. Angkanya nggak masuk akal.'),
    choices: [
      ch(tx('Sell a duplicate', 'Jual kembarannya'), tx('There was a second one in the box, under the paper. They\'re thrilled.', 'Ternyata ada satu lagi di kotak, ketutup kertas. Kolektornya girang banget.'), { change: { money: 80 } }),
      ch(tx('Keep it', 'Simpan'), tx('"respect" say the comments, and mean it. The collector sends a sad face.', '"salut" kata komentarnya, dan tulus. Kolektornya kirim emoji sedih.'), { size: { fans: 1 } }),
    ],
  }),
];

// ── v0.5 (Dec 15): the niches' own content actions, five cards each. PLACEHOLDER writing. ──
const TRANSITION: GameEvent[] = [
  post('outfit-transition', { id: 'transition-glitch', mood: 'comedy', title: tx('The Transition Glitched', 'Transisinya Error'), cast: tx('You, in two outfits at once', 'Kamu, dengan dua outfit sekaligus'), expression: 'Shocked', story: tx('The cut landed one frame late. For a split second you\'re wearing both outfits and a sock on your ear.', 'Potongannya telat satu frame. Sekejap kamu kelihatan pakai dua outfit sekaligus, plus kaus kaki di telinga.'), choices: [ch(tx('Post the blooper', 'Posting versi gagalnya'), tx('"i paused it. there IS a sock" "drop the ear sock link"', '"gue pause. BENERAN ada kaus kakinya" "spill kaus kaki telinganya kak"'), { size: { fans: 2 } }), ch(tx('Shoot it again', 'Rekam ulang'), tx('Clean cut. No sock. Good work, and nobody will ever ask about it.', 'Potongannya bersih. Nggak ada kaus kaki. Bagus, dan nggak ada yang nanya.'), {})] }),
  post('outfit-transition', { id: 'transition-copy', mood: 'trouble', trouble: 'Outrage', title: tx('Your Clap Got Copied', 'Tepukanmu Ditiru'), cast: tx('Forty accounts doing your exact clap', 'Empat puluh akun dengan tepukan yang sama persis'), expression: 'Smug', story: tx('Your clap-to-change move is everywhere. A few people credit you. A dog has done it better.', 'Gerakan tepuk-ganti-baju bikinanmu ada di mana-mana. Beberapa orang kasih kredit. Ada anjing yang malah lebih jago.'), choices: [ch(tx('Start a challenge', 'Bikin challenge'), tx('You put your name on it and duet the dog.', 'Kamu kasih namamu, lalu duet sama anjingnya.'), { size: { fans: 2 } }), ch(tx('Call out the copycats', 'Tegur yang niru'), tx('"you invented CLAPPING?" The copycats have fans, it turns out.', '"lo yang nemuin TEPUK TANGAN?" Ternyata yang niru juga punya fans.'), { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('outfit-transition', { id: 'transition-brand', mood: 'opportunity', title: tx('A Brand Wants a Transition', 'Ada Brand Minta Transisi'), cast: tx('A very excited sock company', 'Perusahaan kaus kaki yang antusias banget'), expression: 'Delighted', story: tx('A sock company would like you to end a transition on their socks. Just the socks. Very close up.', 'Perusahaan kaus kaki mau transisimu berakhir di kaus kaki mereka. Kaus kakinya doang. Close-up banget.'), choices: [ch(tx('Do the sock reveal', 'Kerjakan reveal kaus kaki'), tx('Paid in money and forty pairs of socks. You\'re set until spring.', 'Dibayar uang dan empat puluh pasang kaus kaki. Stok aman sampai tahun depan.'), { change: { money: 60 }, size: { fans: 1 } }), ch(tx('Politely pass', 'Tolak halus'), tx('"no worries!! 🧦" Socks arrive anyway.', '"santai kak!! 🧦" Kaus kakinya tetap dikirim.'), {})] }),
  post('outfit-transition', { id: 'transition-mirror', mood: 'comedy', title: tx('The Mirror Cracked', 'Cerminnya Retak'), cast: tx('A mirror with a new crack in it', 'Cermin dengan retakan baru'), expression: 'Upset', story: tx('You spun, your elbow didn\'t stop, and now there are two of you in the mirror. The clip is great.', 'Kamu muter, sikumu kebablasan, dan sekarang ada dua kamu di cermin. Videonya sih bagus.'), choices: [ch(tx('Keep the crack in', 'Pertahankan retakannya'), tx('"the crack is a nice touch" Sure. It was planned.', '"retakannya nambah artsy" Iya dong. Sengaja.'), { size: { fans: 1 } }), ch(tx('Buy a new mirror', 'Beli cermin baru'), tx('You carry it home on the bus. Everybody on the bus fixes their hair.', 'Kamu bawa pulang naik bus. Sepanjang jalan penumpangnya pada benerin rambut.'), { change: { money: -40 } })] }),
  post('outfit-transition', { id: 'transition-sasha', mood: 'trouble', trouble: 'Obsession', title: tx('Someone Duets Everything', 'Semua Videomu Di-duet'), cast: tx('A stranger who is always first', 'Orang asing yang selalu paling cepat'), expression: 'Shocked', story: tx('One account duets every transition you post. Always within a minute. Tonight\'s was up in nine seconds.', 'Ada akun yang nge-duet semua transisimu. Selalu di bawah semenit. Yang malam ini cuma sembilan detik.'), choices: [ch(tx('Block them', 'Blokir'), tx('A new account appears with the same name and a 2 at the end.', 'Muncul akun baru dengan nama yang sama, ditambah angka 2.'), { change: heat(4, 'Obsession') }), ch(tx('Duet them back', 'Duet balik'), tx('"WAIT you SAW me" People get invested. Some find it odd, and say so.', '"HAH lo LIHAT gue" Orang-orang jadi ngikutin. Ada juga yang bilang ini aneh.'), { size: { fans: 2, haters: 1 } })] }),
];

const GAME_CLIP: GameEvent[] = [
  post('game-clip', { id: 'clip-dev-reply', mood: 'opportunity', title: tx('The Developer Replied', 'Developer-nya Bales'), cast: tx('The game\'s official account', 'Akun resmi game-nya'), expression: 'Delighted', story: tx('The game\'s developer shared your clip: "we did NOT test for this". Their players are coming to look.', 'Developer game-nya nge-share klipmu: "ini NGGAK pernah kami tes". Pemainnya berdatangan.'), choices: [ch(tx('Ask for a feature', 'Minta fitur'), tx('They name the bug after you and promise never to fix it.', 'Bug-nya dinamai pakai namamu, dan mereka janji nggak akan memperbaikinya.'), { size: { fans: 2 } }), ch(tx('Say thanks', 'Bilang makasih'), tx('"love this game" "we love you too, please stop doing that"', '"suka banget sama game ini" "kami juga suka kamu, tolong jangan diulangi"'), { size: { fans: 1 } })] }),
  post('game-clip', { id: 'clip-copyright', mood: 'trouble', trouble: 'Legal', title: tx('Music Claim on the Clip', 'Klipmu Kena Klaim Musik'), cast: tx('An automated claim', 'Klaim otomatis'), expression: 'Upset', story: tx('The game\'s own soundtrack got your clip claimed. It\'s muted in three countries, one of which is yours.', 'Klipmu kena klaim gara-gara soundtrack game-nya sendiri. Di-mute di tiga negara, salah satunya negaramu.'), choices: [ch(tx('Dispute it', 'Ajukan banding'), tx('Form 2 asks for the number of form 1. Form 1 doesn\'t have a number.', 'Formulir 2 minta nomor formulir 1. Formulir 1 nggak ada nomornya.'), { change: heat(4, 'Legal') }), ch(tx('Upload it without music', 'Upload tanpa musik'), tx('It\'s just clicking now. Some people prefer the clicking.', 'Sekarang isinya cuma suara klik. Ada yang malah suka.'), {})] }),
  post('game-clip', { id: 'clip-rage', mood: 'trouble', trouble: 'Outrage', title: tx('The Rage Was Too Real', 'Ngamuknya Kebablasan'), cast: tx('Your own voice, very loud', 'Suaramu sendiri, kencang banget'), expression: 'Shocked', story: tx('Your clip has you screaming at someone in voice chat. In the replies, someone says it was their brother. He\'s twelve.', 'Di klipmu, kamu teriak-teriak ke orang di voice chat. Di balasan, ada yang bilang itu adiknya. Umurnya dua belas.'), choices: [ch(tx('Apologize', 'Minta maaf'), tx('You apologize to him by name. "its ok," he types. "u were bad tho"', 'Kamu minta maaf langsung ke dia. "gpp kak," ketiknya. "tapi kakak emang noob"'), { change: { heat: -3 } }), ch(tx('Lean into it', 'Sekalian saja'), tx('You sell the scream as a sound. It gets views, and it gets a lot of parents.', 'Teriakanmu kamu jadikan audio. Yang nonton banyak, yang protes juga banyak.'), { change: heat(8, 'Outrage'), size: { fans: 2, haters: 2 } })] }),
  post('game-clip', { id: 'clip-meme', mood: 'comedy', title: tx('Your Fall Became a Meme', 'Jatuhmu Jadi Meme'), cast: tx('Your character, falling off a cliff', 'Karaktermu, jatuh dari tebing'), expression: 'Delighted', story: tx('Your character\'s slow fall off a cliff is now what people send when they check their bank balance.', 'Adegan karaktermu jatuh pelan dari tebing sekarang dikirim orang tiap habis ngecek saldo.'), choices: [ch(tx('Sell stickers', 'Jual stiker'), tx('Somebody puts one on their diploma. You make a bit of money.', 'Ada yang nempelin di ijazahnya. Kamu dapat sedikit uang.'), { change: { money: 50 }, size: { fans: 1 } }), ch(tx('Let it be free', 'Biarkan gratis'), tx('It turns up in a wedding video. You weren\'t told and you\'re honored.', 'Nongol di video nikahan orang. Kamu nggak dikabari, tapi kamu tersanjung.'), { size: { fans: 2 } })] }),
  post('game-clip', { id: 'clip-fake', mood: 'trouble', trouble: 'Obsession', title: tx('"This Clip Is Fake"', '"Klip Ini Settingan"'), cast: tx('A frame-by-frame analyst', 'Analis frame demi frame'), expression: 'Smug', story: tx('Someone made a twenty-minute video proving your lucky shot was edited. It wasn\'t. You were eating with the other hand.', 'Ada yang bikin video dua puluh menit buat membuktikan tembakan hokimu itu editan. Padahal asli. Tanganmu yang satu lagi pegang makanan.'), choices: [ch(tx('Post the raw footage', 'Posting rekaman mentahnya'), tx('You upload all of it, chips included. "ok but now i respect it LESS"', 'Kamu upload semuanya, termasuk keripiknya. "oke tapi respek gue malah BERKURANG"'), { size: { fans: 1 } }), ch(tx('Ignore it', 'Abaikan'), tx('"no reply = guilty" They start going through your old clips.', '"diem berarti bener" Mereka mulai membongkar klip-klip lamamu.'), { change: heat(4, 'Obsession'), size: { haters: 1 } })] }),
];

const PRANK: GameEvent[] = [
  post('prank-video', { id: 'prank-police', mood: 'trouble', trouble: 'Legal', title: tx('Someone Called the Police', 'Ada yang Panggil Polisi'), cast: tx('Two officers, not laughing', 'Dua polisi yang nggak ketawa'), expression: 'Shocked', story: tx('A passer-by thought your prank was real. Two officers would like to see the footage. One of them is still watching it.', 'Ada yang lewat dan mengira prank-mu beneran. Dua polisi mau lihat rekamannya. Yang satu masih nonton.'), choices: [ch(tx('Show them everything', 'Tunjukkan semuanya'), tx('A warning, a long talk, and a request to blur his hat.', 'Peringatan, ceramah panjang, dan permintaan supaya topinya di-blur.'), { change: heat(6, 'Legal') }), ch(tx('Run', 'Kabur'), tx('You make it to the corner. That clip does better than the prank, and it has your face in it.', 'Kamu cuma sampai tikungan. Video itu lebih rame dari prank-nya, dan mukamu kelihatan jelas.'), { change: heat(14, 'Legal'), size: { fans: 2, haters: 2 } })] }),
  post('prank-video', { id: 'prank-victim', mood: 'trouble', trouble: 'Outrage', title: tx('They\'re Not Laughing', 'Dia Nggak Ketawa'), cast: tx('The person you pranked', 'Orang yang kamu prank'), expression: 'Upset', story: tx('The person you pranked is really upset. Their friend has posted about it, with the part you cut out.', 'Orang yang kamu prank beneran sedih. Temannya posting soal itu, lengkap dengan bagian yang kamu potong.'), choices: [ch(tx('Apologize properly', 'Minta maaf sungguhan'), tx('No music, no edit. They accept it. Not everyone watching does.', 'Tanpa musik, tanpa editan. Dia memaafkan. Penontonnya nggak semua.'), { change: { heat: -2 }, size: { haters: 1 } }), ch(tx('"It\'s just a prank"', '"Cuma prank"'), tx('It\'s screenshotted before you\'ve put the phone down.', 'Belum sempat kamu taruh HP-nya, sudah di-screenshot.'), { change: heat(12, 'Outrage'), size: { haters: 3 } })] }),
  post('prank-video', { id: 'prank-backfire', mood: 'comedy', title: tx('The Prank Backfired', 'Prank-nya Senjata Makan Tuan'), cast: tx('Your mom, who saw it coming', 'Mamamu, yang sudah curiga dari awal'), expression: 'Smug', story: tx('You tried to prank your mom. She\'d known since breakfast. She\'d already hidden her own camera.', 'Kamu mau nge-prank Mama. Beliau sudah tahu dari sarapan. Kameranya sendiri sudah dia sembunyikan duluan.'), choices: [ch(tx('Post her version', 'Posting versi Mama'), tx('"she\'s so much better at this than you" She\'s reading the comments to your aunt.', '"ibunya jauh lebih jago" Mama membacakan komentarnya ke tantemu.'), { size: { fans: 2 } }), ch(tx('Ask for a rematch', 'Minta tanding ulang'), tx('"Of course, sweetheart," she says. You start checking your shoes.', '"Boleh, Sayang," katanya. Kamu mulai ngecek isi sepatumu.'), { size: { fans: 1 } })] }),
  post('prank-video', { id: 'prank-collab', mood: 'opportunity', title: tx('A Prank Channel Wants You', 'Diajak Channel Prank'), cast: tx('A very big prank channel', 'Channel prank yang besar banget'), expression: 'Delighted', story: tx('A huge prank channel wants you in the next one. Everyone knows their videos. Not everyone is glad they do.', 'Channel prank besar ngajak kamu di video berikutnya. Semua orang tahu video mereka. Nggak semua orang suka.'), choices: [ch(tx('Join them', 'Ikut'), tx('Enormous views. Half the replies are laughing and half are asking how you sleep.', 'Yang nonton gila-gilaan. Setengah balasannya ketawa, setengahnya nanya kamu bisa tidur nggak.'), { change: heat(8, 'Outrage'), size: { fans: 3, haters: 2 } }), ch(tx('Pitch a kind one', 'Usulkan prank baik'), tx('You fill a stranger\'s parking meter and hide. They laugh at the idea, then make it.', 'Kamu bayarin parkir orang asing, lalu sembunyi. Mereka ngetawain idenya, lalu bikin juga.'), { size: { fans: 1 } })] }),
  post('prank-video', { id: 'prank-stitch', mood: 'trouble', trouble: 'Outrage', title: tx('Stitched by a Psychologist', 'Di-stitch Psikolog'), cast: tx('A psychologist with a whiteboard', 'Psikolog dengan papan tulis'), expression: 'Shocked', story: tx('A psychologist stitched your prank to explain why it isn\'t funny. She\'s calm. She has a whiteboard. You\'re the stick figure.', 'Seorang psikolog nge-stitch prank-mu buat menjelaskan kenapa itu nggak lucu. Dia tenang. Dia punya papan tulis. Kamu jadi orang-orangannya.'), choices: [ch(tx('Reply properly', 'Balas dengan serius'), tx('You ask her a real question and she answers it. People stay to read.', 'Kamu tanya sungguhan, dan dia jawab. Orang-orang ikut baca sampai habis.'), { change: { heat: -3 }, size: { fans: 1 } }), ch(tx('Mock the whiteboard', 'Ledek papan tulisnya'), tx('She comes back with a second whiteboard. You have a bigger part in it.', 'Dia balik dengan papan tulis kedua. Peranmu di situ lebih besar.'), { change: heat(8, 'Outrage'), size: { haters: 2 } })] }),
];

const TASTE: GameEvent[] = [
  post('taste-test', { id: 'taste-owner', mood: 'trouble', trouble: 'Outrage', title: tx('The Owner Saw It', 'Pemiliknya Nonton'), cast: tx('A restaurant owner and his grandmother', 'Pemilik warung dan neneknya'), expression: 'Upset', story: tx('You gave the dumplings a 4 out of 10. The owner has posted his grandmother reading your review, slowly, with her glasses on.', 'Kamu kasih pangsitnya nilai 4 dari 10. Pemiliknya posting video neneknya membaca ulasanmu, pelan-pelan, pakai kacamata.'), choices: [ch(tx('Try it again', 'Balik dan coba lagi'), tx('She makes you a fresh plate and watches you eat it. It\'s a 9. You film that too.', 'Neneknya bikin sepiring baru dan mengawasi kamu makan. Nilainya 9. Yang ini juga kamu rekam.'), { size: { fans: 2 } }), ch(tx('Stand by it', 'Tetap pada nilai'), tx('"honest reviews matter" "you made GRANDMA read that"', '"ulasan jujur itu penting" "lo bikin NENEKNYA baca begituan"'), { change: heat(6, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
  post('taste-test', { id: 'taste-spicy', mood: 'comedy', title: tx('Too Spicy', 'Kepedasan'), cast: tx('One small pepper', 'Satu cabai kecil'), expression: 'Shocked', story: tx('The menu said "mild". You cried on camera for four minutes. The waiter brought milk without being asked.', 'Di menu tertulis "nggak pedas". Kamu nangis di depan kamera empat menit. Pelayannya bawain susu tanpa diminta.'), choices: [ch(tx('Post all four minutes', 'Posting empat menitnya'), tx('"the milk guy is a hero" "i watched the whole thing, twice, i\'m a bad person"', '"mas-mas susunya pahlawan" "gue nonton full, dua kali, gue orang jahat"'), { size: { fans: 2 } }), ch(tx('Cut it short', 'Potong pendek'), tx('Fifteen seconds: the bite, the pause, the regret.', 'Lima belas detik: gigitan, jeda, penyesalan.'), { size: { fans: 1 } })] }),
  post('taste-test', { id: 'taste-queue', mood: 'opportunity', title: tx('You Made a Line', 'Kamu Bikin Antrean'), cast: tx('Sixty people outside a tiny stall', 'Enam puluh orang di depan lapak kecil'), expression: 'Delighted', story: tx('The stall you reviewed has a line around the block. The owner runs out to hug you, still holding the tongs.', 'Lapak yang kamu ulas antreannya sampai muter blok. Pemiliknya lari keluar memelukmu, masih pegang capitan.'), choices: [ch(tx('Accept the free food', 'Terima makanan gratis'), tx('You won\'t pay for lunch there again. She won\'t let you.', 'Mulai sekarang kamu nggak bakal bayar makan di sana. Nggak dibolehin.'), { change: { money: 40 } }), ch(tx('Film the line', 'Rekam antreannya'), tx('You interview the line. A man near the back has no idea what it\'s for.', 'Kamu wawancarai yang antre. Bapak di belakang ternyata nggak tahu ini antre apa.'), { size: { fans: 2 } })] }),
  post('taste-test', { id: 'taste-sick', mood: 'trouble', trouble: 'Burnout', title: tx('It Did Not Agree With You', 'Perutmu Protes'), cast: tx('Your stomach, with some feedback', 'Perutmu, punya masukan'), expression: 'Upset', story: tx('The seafood was not fresh. You\'re spending the evening within two meters of the bathroom.', 'Seafood-nya nggak segar. Malam ini kamu nggak bisa jauh-jauh dari kamar mandi.'), choices: [ch(tx('Rest', 'Istirahat'), tx('Toast, tea, and a floor that\'s nice and cool.', 'Roti tawar, teh hangat, dan lantai yang adem.'), { change: { heat: -2 } }), ch(tx('Vlog it', 'Bikin vlog'), tx('"why are you filming this" "drink WATER" They do care about you, in their way.', '"ngapain direkam sih" "minum AIR" Mereka peduli, dengan caranya sendiri.'), { change: heat(5, 'Burnout'), size: { fans: 1 } })] }),
  post('taste-test', { id: 'taste-tourism', mood: 'opportunity', title: tx('The Tourism Board Called', 'Dinas Pariwisata Menelepon'), cast: tx('A very cheerful city official', 'Pegawai pemkot yang ceria banget'), expression: 'Delighted', story: tx('The city\'s tourism office loved your food videos. They\'d like three more, paid. They\'d like you to mention the fountain.', 'Dinas pariwisata suka video kulinermu. Mereka mau tiga lagi, dibayar. Tolong air mancurnya disebut.'), choices: [ch(tx('Take the deal', 'Ambil tawarannya'), tx('You mention the fountain. It\'s a nice fountain.', 'Air mancurnya kamu sebut. Memang bagus sih air mancurnya.'), { change: { money: 120 }, size: { fans: 1 } }), ch(tx('Stay independent', 'Tetap independen'), tx('You go anyway, on your own money, and don\'t mention the fountain.', 'Kamu tetap jalan, pakai uang sendiri, dan nggak menyebut air mancurnya.'), { size: { fans: 1 } })] }),
];

const WORKOUT: GameEvent[] = [
  post('workout-challenge', { id: 'workout-form', mood: 'trouble', trouble: 'Outrage', title: tx('Your Form Is Being Roasted', 'Teknikmu Di-roasting'), cast: tx('Every personal trainer online', 'Semua personal trainer di internet'), expression: 'Upset', story: tx('Two hundred people have stitched your squat. One of them drew arrows on your knees. One just sighed.', 'Dua ratus orang nge-stitch squat-mu. Satu orang kasih panah di lututmu. Satu lagi cuma menghela napas.'), choices: [ch(tx('Ask for tips', 'Minta saran'), tx('You try it their way, on camera, and it\'s better. They\'re so proud of you.', 'Kamu coba cara mereka, di depan kamera, dan memang lebih bener. Mereka bangga banget.'), { size: { fans: 2 } }), ch(tx('Defend your squat', 'Bela squat-mu'), tx('More arrows. Different colors now.', 'Panahnya nambah. Sekarang warna-warni.'), { change: heat(6, 'Outrage'), size: { haters: 2 } })] }),
  post('workout-challenge', { id: 'workout-injury', mood: 'trouble', trouble: 'Burnout', title: tx('One Rep Too Many', 'Kebablasan Satu Rep'), cast: tx('Your leg, making a noise', 'Kakimu, mengeluarkan bunyi'), expression: 'Upset', story: tx('Eleven reps were fine. On twelve, your leg made a noise that the microphone picked up.', 'Sebelas rep aman. Di rep kedua belas, kakimu bunyi, dan mic-nya nangkap.'), choices: [ch(tx('Take rest days', 'Libur dulu'), tx('You lie on the couch and watch other people exercise. It\'s lovely.', 'Kamu rebahan di sofa sambil nonton orang lain olahraga. Enak ternyata.'), { change: { heat: -3 } }), ch(tx('Push through', 'Paksa terus'), tx('You finish the set. The clip is impressive. You go down the stairs sitting.', 'Kamu selesaikan set-nya. Videonya keren. Turun tangganya sambil duduk.'), { change: heat(8, 'Burnout'), size: { fans: 1 } })] }),
  post('workout-challenge', { id: 'workout-join', mood: 'opportunity', title: tx('Thousands Joined In', 'Ribuan Orang Ikutan'), cast: tx('A wall of sweaty strangers', 'Sederet orang asing yang keringatan'), expression: 'Delighted', story: tx('Your challenge caught on. People are doing it in offices, in kitchens, and in one airport.', 'Challenge-mu nyebar. Orang-orang ngelakuinnya di kantor, di dapur, bahkan di bandara.'), choices: [ch(tx('Feature the best ones', 'Tampilkan yang terbaik'), tx('You pick the ones who nearly quit and didn\'t. They\'ll be back tomorrow.', 'Kamu pilih yang hampir nyerah tapi nggak jadi. Besok mereka pasti ikut lagi.'), { size: { fans: 2 } }), ch(tx('Make it harder', 'Bikin lebih susah'), tx('Round two. You have to do it first, which you hadn\'t thought about.', 'Ronde dua. Kamu harus nyoba duluan, dan itu baru kepikiran sekarang.'), { change: heat(4, 'Burnout'), size: { fans: 2 } })] }),
  post('workout-challenge', { id: 'workout-shake', mood: 'trouble', trouble: 'Legal', title: tx('A Shake Sponsor Appears', 'Sponsor Shake Datang'), cast: tx('A brand with an unlabeled tub', 'Brand dengan bungkus tanpa label'), expression: 'Smug', story: tx('A powder brand offers good money for one line: "It does the workout for you." It doesn\'t.', 'Brand bubuk minuman nawarin bayaran gede buat satu kalimat: "Olahraganya diwakilin." Nggak mungkin.'), choices: [ch(tx('Say no', 'Tolak'), tx('You post the offer with their name covered. "thank you for not selling us chalk"', 'Kamu posting tawarannya, namanya ditutup. "makasih udah nggak jualin kita kapur"'), { size: { fans: 1 } }), ch(tx('Take the money', 'Ambil uangnya'), tx('You say the line. The money\'s quick. So is the person asking for the ingredients.', 'Kamu ucapkan kalimatnya. Uangnya cepat masuk. Yang nanya komposisinya juga cepat.'), { change: { money: 100, ...heat(10, 'Legal') } })] }),
  post('workout-challenge', { id: 'workout-gran', mood: 'comedy', title: tx('A Grandmother Beat Your Time', 'Dikalahkan Nenek-nenek'), cast: tx('A 78-year-old in a tracksuit', 'Nenek 78 tahun berbaju training'), expression: 'Shocked', story: tx('A 78-year-old duetted your challenge and beat you by eleven seconds. She waved at the end. She had time to wave.', 'Nenek 78 tahun nge-duet challenge-mu dan menang sebelas detik. Di akhir beliau dadah-dadah. Masih sempat dadah-dadah.'), choices: [ch(tx('Challenge her back', 'Tantang balik'), tx('You lose again, by nine. "GRANDMA IS NOT EVEN SWEATING"', 'Kamu kalah lagi, selisih sembilan. "NENEKNYA NGGAK KERINGETAN WOI"'), { size: { fans: 2 } }), ch(tx('Send her a medal', 'Kirim medali'), tx('She posts it on the fridge, next to four others.', 'Medalinya dipajang di kulkas, di sebelah empat medali lain.'), { size: { fans: 1 } })] }),
];

/** Gaming's weakness (decided Dec 15): collabs can turn sour. Played by contentCheck after a Gaming collab. */
export const COLLAB_SOUR: GameEvent[] = [
  post('collab', { id: 'collab-sour-cancelled', mood: 'trouble', trouble: 'Outrage', niche: 'Gaming', title: tx('Your Collab Partner Got Canceled', 'Partner Kolabmu Di-cancel'), cast: tx('Your partner, trending for old clips', 'Partner-mu, trending gara-gara video lama'), expression: 'Shocked', story: tx('Old clips of your collab partner have resurfaced, and they\'re bad. Every thread about it uses the picture of you two laughing.', 'Video lama partner kolabmu muncul lagi, dan isinya parah. Semua thread-nya pakai foto kalian berdua lagi ketawa.'), choices: [ch(tx('Distance yourself', 'Jaga jarak'), tx('A short statement. Some people think it\'s too short.', 'Pernyataan singkat. Ada yang bilang kesingkatan.'), { change: heat(4, 'Outrage'), size: { haters: 1 } }), ch(tx('Defend them', 'Bela dia'), tx('"you don\'t know them like i do." Now the threads are about you as well.', '"kalian nggak kenal dia kayak gue." Sekarang thread-nya juga soal kamu.'), { change: heat(14, 'Outrage'), size: { fans: 1, haters: 3 } })] }),
  post('collab', { id: 'collab-sour-scam', mood: 'trouble', trouble: 'Legal', niche: 'Gaming', title: tx('They Were Running a Scam', 'Ternyata Dia Nipu'), cast: tx('A giveaway that never paid out', 'Giveaway yang nggak pernah cair'), expression: 'Upset', story: tx('Your partner\'s giveaway never had a prize. Your face is on the thumbnail, pointing at it.', 'Giveaway partner-mu ternyata nggak ada hadiahnya. Di thumbnail-nya ada mukamu, lagi nunjuk hadiahnya.'), choices: [ch(tx('Pay your fans back', 'Ganti uang fans-mu'), tx('It costs you, and it ends it. People remember who paid.', 'Keluar uang, tapi masalahnya selesai. Orang ingat siapa yang ganti rugi.'), { change: { money: -120, heat: -4 } }), ch(tx('Say you didn\'t know', 'Bilang nggak tahu'), tx('You didn\'t. "so you just point at things?"', 'Memang nggak tahu. "jadi lo asal nunjuk aja gitu?"'), { change: heat(10, 'Legal'), size: { haters: 2 } })] }),
  post('collab', { id: 'collab-sour-meltdown', mood: 'trouble', trouble: 'Burnout', niche: 'Gaming', title: tx('Your Partner Lost It Live', 'Partner-mu Ngamuk Pas Live'), cast: tx('Your partner and a chair, separately', 'Partner-mu dan kursinya, terpisah'), expression: 'Shocked', story: tx('In the middle of the collab your partner lost a round, threw a chair, and said it was your fault. The stream is still on.', 'Di tengah kolab, partner-mu kalah satu ronde, melempar kursi, lalu menyalahkanmu. Live-nya masih jalan.'), choices: [ch(tx('Stay calm', 'Tetap tenang'), tx('You say "I\'ll get the chair." It becomes a very popular clip.', 'Kamu bilang "aku ambilin kursinya ya." Potongan itu jadi rame banget.'), { size: { fans: 2 } }), ch(tx('Yell back', 'Balas teriak'), tx('Now there\'s a clip of two people yelling at a chair.', 'Sekarang ada video dua orang teriak-teriak di depan kursi.'), { change: heat(10, 'Outrage'), size: { fans: 1, haters: 2 } })] }),
];

/**
 * Bandwagoning (Dec 15, TB-02): from Influencer, a post that rides a trend
 * hard may bring one of these (config/contentConfig.ts BANDWAGON). Played
 * by contentCheck ahead of the usual content roll, after any post type.
 * PLACEHOLDER cards.
 */
export const BANDWAGON_EVENTS: GameEvent[] = [
  post('bandwagon', { id: 'bandwagon-copycat', mood: 'trouble', trouble: 'Outrage', title: tx('"You Just Copy Whatever\'s Trending"', '"Lo Cuma Ikut-ikutan Tren"'), cast: tx('A thread with your last ten posts in it', 'Thread berisi sepuluh post terakhirmu'), expression: 'Upset', story: tx('Somebody lined up your last ten posts next to the ones they came from. It\'s a very tidy thread.', 'Ada yang menjejerkan sepuluh post terakhirmu dengan post aslinya. Rapi banget thread-nya.'), choices: [ch(tx('Joke about it', 'Bercandain'), tx('"you missed one, it\'s in my drafts." Most people laugh.', '"kurang satu, masih di draft gue." Kebanyakan orang ketawa.'), { change: heat(2, 'Outrage'), size: { fans: 1 } }), ch(tx('Claim it was yours', 'Bilang itu idemu semua'), tx('They reply with an eleventh.', 'Mereka membalas dengan bukti kesebelas.'), { change: heat(10, 'Outrage'), size: { haters: 2 } })] }),
  post('bandwagon', { id: 'bandwagon-oldfans', mood: 'trouble', trouble: 'Outrage', title: tx('Your First Fans Are Annoyed', 'Fans Lamamu Kesal'), cast: tx('People who were here before the numbers', 'Mereka yang ada sebelum kamu ramai'), expression: 'Upset', story: tx('"you used to make your own stuff." Your oldest followers are reposting your early work, one a day, in protest.', '"dulu lo bikin konten sendiri." Fans lamamu me-repost karya awalmu, satu per hari, sebagai protes.'), choices: [ch(tx('Post something original', 'Posting karya orisinal'), tx('It\'s slower and stranger and yours. "ok we can stop the protest"', 'Lebih pelan, lebih aneh, dan punyamu sendiri. "oke protesnya bubar"'), { change: { heat: -3 }, size: { fans: 1 } }), ch(tx('Ignore them', 'Abaikan'), tx('They leave, and they each write a goodbye post.', 'Mereka pergi, dan masing-masing bikin post perpisahan.'), { change: heat(6, 'Outrage'), size: { fans: -1, haters: 1 } })] }),
  post('bandwagon', { id: 'bandwagon-creator', mood: 'trouble', trouble: 'Outrage', title: tx('The Trend Had an Owner', 'Tren Itu Ada yang Bikin'), cast: tx('The small creator who started it', 'Kreator kecil yang memulainya'), expression: 'Shocked', story: tx('The person who started the trend has 900 followers. "big accounts never credit us," they wrote, under a screenshot of your post.', 'Yang memulai tren ini followers-nya 900. "akun gede nggak pernah kasih kredit," tulisnya, di bawah screenshot post-mu.'), choices: [ch(tx('Credit them', 'Kasih kredit'), tx('You tag them at the top. They gain 10,000 overnight and cry on video.', 'Kamu tag dia di paling atas. Semalam dia naik 10.000 followers dan nangis di video.'), { size: { fans: 2 } }), ch(tx('"Trends belong to everyone"', '"Tren itu punya bersama"'), tx('Maybe so. It\'s a bad sentence to send to someone with 900 followers.', 'Mungkin benar. Tapi jangan bilang itu ke orang yang followers-nya 900.'), { change: heat(12, 'Outrage'), size: { haters: 3 } })] }),
  post('bandwagon', { id: 'bandwagon-meme', mood: 'comedy', trouble: 'Outrage', title: tx('You\'re the Wagon Now', 'Sekarang Kamu Gerobaknya'), cast: tx('A cartoon wagon with your face', 'Kartun gerobak dengan wajahmu'), expression: 'Shocked', story: tx('There\'s a cartoon of a wagon with your face on it, rolling from trend to trend. It\'s quite well drawn.', 'Ada kartun gerobak dengan wajahmu, menggelinding dari satu tren ke tren lain. Gambarnya lumayan bagus.'), choices: [ch(tx('Post it yourself', 'Posting sendiri'), tx('You make it your profile picture for a day. It\'s hard to laugh at someone who got there first.', 'Kamu jadikan foto profil sehari. Susah ngetawain orang yang sudah ngetawain dirinya duluan.'), { size: { fans: 2 } }), ch(tx('Ask people to stop', 'Minta berhenti'), tx('By evening the wagon is in 3D.', 'Sorenya gerobaknya sudah versi 3D.'), { change: heat(8, 'Outrage'), size: { haters: 2 } })] }),
];

export const CONTENT_EVENTS: GameEvent[] = [...PHOTO, ...VIDEO, ...LIVE, ...COLLAB, ...BRAND, ...GIFTED, ...UNBOX, ...TRANSITION, ...GAME_CLIP, ...PRANK, ...TASTE, ...WORKOUT, ...COLLAB_SOUR, ...BANDWAGON_EVENTS];
