// ─────────────────────────────────────────────────────────────
// EVENT LIBRARY (Milestone 4, approved Dec 14: 72+ new cards,
// "funny, not cruel" with a little more bite, and two 3-beat
// event stories). Every text is tx('English', 'Indonesian'): change
// both (docs/WRITING_GUIDE.md).
//
//   Chance     49 cards: 25 opportunity / comedy, 24 trouble
//              (Outrage 7, Legal 6, Obsession 5, Burnout 6)
//   Stat       9 cards (SD 9.7, plus "Getting noticed" at Heat 25)
//   Meltdown   7 cards (SD 3.9; Ratio'd to the Moon is the 8th)
//   Scheduled  6 cards (SD 9.6, year 1 for everyone and Fashion)
//   Stories    2 × 3 beats: The Cursed Thrift Jacket, Grandma Joins Flaunt
//
// Sizes: fans / haters 1–3 (▲ to ▲▲▲), negative for ▼ (see events.ts).
// SAFE TO EXPERIMENT with any text, size or weight.
// ─────────────────────────────────────────────────────────────

import type { TroubleType } from '../config/gameConfig';
import { tx } from '../text/language';
import type { EventChoice, GameEvent } from './events';

const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });

// ── Chance: opportunity and comedy (25) ──────────────────────

const OPPORTUNITY: GameEvent[] = [
  {
    id: "thrift-goldmine", category: "chance", mood: "opportunity", title: tx("A Designer Jacket for $4", "Jaket Desainer Cuma $4"), cast: tx("A very confused cashier", "Kasir yang kebingungan"), expression: "Delighted",
    story: tx("You find a designer jacket at a thrift store, mislabeled at $4. It's really worth twenty times that, and the cashier has no idea.", "Kamu menemukan jaket desainer di toko thrift, salah label jadi cuma $4. Harga aslinya dua puluh kali lipat, dan kasirnya nggak tahu."), reactsTo: ["risk:location", "trend:"],
    choices: [
      ch(tx("Post the find", "Posting temuannya"), tx("Your comments turn into a line of people asking for the store's address. \"FOUR DOLLARS?? i paid $4 for a coffee this morning 😭\"", "Kolom komentarmu penuh orang yang minta alamat tokonya. \"EMPAT DOLAR?? tadi pagi gue beli kopi segitu 😭\""), { size: { fans: 2 } }),
      ch(tx("Resell it quietly", "Jual lagi diam-diam"), tx("You resell it for a tidy profit, but a thrift account spots your listing: \"so people like you are why there's nothing left\".", "Kamu menjualnya lagi dan untung lumayan, tapi akun thrift nemu iklanmu: \"oh ini toh orangnya yang bikin barang bagus selalu habis\"."), { change: { money: 60 }, size: { haters: 1 } }),
    ],
  },
  {
    id: "pigeon-supermodel", category: "chance", mood: "comedy", title: tx("A Pigeon in Your Photo", "Merpati Masuk Fotomu"), cast: tx("One extremely confident pigeon", "Seekor merpati, pede luar biasa"), expression: "Shocked",
    story: tx("During your shoot, a pigeon walks through the frame like a runway model. In the photo it looks better than you do.", "Lagi foto-foto, seekor merpati lewat di depan kamera seperti model runway. Di fotonya, dia kelihatan lebih bagus dari kamu."), reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch(tx("Post the pigeon photo", "Posting foto merpatinya"), tx("The photo takes off, and nobody mentions you. The top comment is \"pigeon ate and left no crumbs\".", "Fotonya ramai, tapi nggak ada yang membahas kamu. Komentar teratas: \"merpatinya slay banget pls\"."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The pigeon gets its own fan account, and some of your fans leave to follow it. \"sorry i'm only here for the bird\".", "Merpatinya punya akun fans sendiri, dan sebagian fans-mu pindah ke sana. \"maaf ya gue ke sini cuma demi burungnya\"."), size: { fans: -1 } }, unique: { outcome: tx("The pigeon becomes your mascot, and people ask about it under every post: \"is bird coming back??\"", "Merpatinya jadi maskotmu, dan di tiap post ada yang tanya \"burungnya kapan muncul lagi??\""), size: { fans: 3 }, flag: "mascot:pigeon" } } }),
      ch(tx("Crop the pigeon out", "Crop merpatinya"), tx("You post the photo with just you in it. Someone still asks about the feather on your shoulder.", "Kamu posting foto yang isinya cuma kamu. Tetap ada yang tanya soal bulu merpati di bahumu."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "accidental-flashmob", category: "chance", mood: "comedy", title: tx("Accidental Flash Mob", "Flash Mob Nggak Sengaja"), cast: tx("Forty strangers with a speaker", "Empat puluh orang asing dan satu speaker"), expression: "Shocked",
    story: tx("You were dancing for a video when someone turned on a speaker. Now forty strangers are dancing with you and blocking a bus.", "Kamu lagi joget buat video waktu ada yang menyalakan speaker. Sekarang empat puluh orang ikut joget dan menghalangi satu bus."), reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch(tx("Lead the dance", "Pimpin jogetnya"), tx("The video takes off, stuck bus and all: \"not the bus just STOPPING 💀\". The driver is filming too, for a complaint.", "Videonya ramai, lengkap dengan bus yang tertahan: \"busnya sampe BERHENTI dong 💀\". Sopirnya ikut merekam, buat laporan."), { change: heat(4, "Legal"), size: { fans: 2 }, rolled: { bad: { outcome: tx("Someone in the crowd dances into a fruit stall and people blame you. The top comment is \"justice for the mangoes\".", "Ada yang joget sampai menabrak lapak buah dan kamu yang disalahkan. Komentar teratas: \"keadilan untuk mangga-mangga itu\"."), change: heat(8, "Legal"), size: { fans: -1, haters: 1 } } } }),
      ch(tx("Slip away", "Menyelinap pergi"), tx("You leave quietly, and the crowd keeps dancing without you.", "Kamu pergi diam-diam, dan mereka lanjut joget tanpamu."), {}),
    ],
  },
  {
    id: "tiny-duet", category: "chance", mood: "opportunity", title: tx("A 12-Follower Account Duets You", "Akun 12 Followers Bikin Duet"), cast: tx("A very small, very earnest creator", "Kreator kecil yang tulus banget"), expression: "Happy",
    story: tx("An account with 12 followers made a sincere duet of your post, and you can tell they practiced. People are waiting to see if you respond.", "Akun dengan 12 followers bikin duet tulus dari post-mu, dan kelihatan dia sudah latihan. Orang-orang menunggu kamu membalas atau nggak."), reactsTo: ["content:short-video", "content:photo"],
    choices: [
      ch(tx("Duet them back", "Duet balik"), tx("Your duet takes them from 12 followers to 3,000, and some of those people follow you too. \"protect this kid at all costs\".", "Berkat duetmu, followers-nya naik dari 12 jadi 3.000, dan sebagian ikut follow kamu. \"tolong jaga anak ini baik-baik 😭\"."), { size: { fans: 2 } }),
      ch(tx("Ignore the duet", "Abaikan duetnya"), tx("People notice you ignored it. A post saying \"they saw it and ignored it 💀\" gets more likes than your last three posts.", "Orang sadar kamu mengabaikannya. Post \"dilihat doang, nggak dibales 💀\" dapat like lebih banyak dari tiga post terakhirmu."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "wrong-package", category: "chance", mood: "comedy", title: tx("The Wrong Package", "Paket Salah Alamat"), cast: tx("A courier on stop 94 of 120", "Kurir di alamat ke-94 dari 120"), expression: "Smug",
    story: tx("A courier leaves you a box with an outfit from a brand, but it's addressed to {rival.handle}. It happens to be your size.", "Kurir meninggalkan paket baju dari brand, tapi alamatnya untuk {rival.handle}. Kebetulan ukurannya pas di kamu."), niche: "Fashion",
    choices: [
      ch(tx("Wear and post it", "Pakai, lalu posting"), tx("You post the outfit before {rival.she} even knows it's missing. Some people love the nerve, others call it stealing.", "Kamu posting bajunya sebelum dia sadar paketnya hilang. Ada yang suka nekatnya, ada yang bilang itu mencuri."), { change: heat(6, "Outrage"), size: { fans: 2, haters: 1 } }),
      ch(tx("Send it to {rival}", "Kirim ke {rival}"), tx("{rival.She} thanks the courier in a post and doesn't mention you. Your fans notice and take your side.", "Dia berterima kasih ke kurirnya di post tanpa menyebut kamu. Fans-mu sadar dan membelamu."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "called-it", category: "chance", mood: "opportunity", title: tx("You Called It", "Sudah Kamu Tebak"), cast: tx("Your old post, looking wise", "Post lamamu, mendadak visioner"), expression: "Smug",
    story: tx("A trend you joined last week is now huge. Someone found your old post and is telling everyone you got there first.", "Tren yang kamu ikuti minggu lalu sekarang meledak. Ada yang menemukan post lamamu dan bilang ke semua orang kalau kamu duluan."), reactsTo: ["trend:"],
    choices: [
      ch(tx("Brag about it", "Pamer"), tx("You share your old post with \"told you\". Half the replies are impressed, and the other half say \"it was one post\".", "Kamu bagikan lagi post lamamu dengan tulisan \"kan udah gue bilang\". Separuh balasan kagum, separuhnya bilang \"baru juga satu post\"."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Stay humble", "Merendah"), tx("You say it was just lucky timing, and people like that answer more than the trend.", "Kamu bilang itu cuma kebetulan, dan orang-orang malah lebih suka jawabanmu daripada trennya."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "ironic-ugly", category: "chance", mood: "comedy", title: tx("They Think Your Outfit Is a Joke", "Outfit-mu Dikira Bercanda"), cast: tx("The comment section, applauding", "Kolom komentar, tepuk tangan"), expression: "Shocked",
    story: tx("You posted an outfit you were serious about, and it went viral because people think it's a joke. \"the commitment to the bit 😭\"", "Kamu posting outfit yang serius, dan jadi viral karena orang mengira itu bercanda. \"totalitas banget ngelawaknya 😭\""), niche: "Fashion", reactsTo: ["content:photo"],
    choices: [
      ch(tx("Pretend you were joking", "Pura-pura memang bercanda"), tx("You start a series of ugly outfits and people enjoy it, even though one of them is your favorite sweater.", "Kamu bikin seri outfit jelek dan orang-orang suka, padahal salah satunya sweater kesayanganmu."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Explain it was serious", "Jelaskan kalau itu serius"), tx("People feel embarrassed for you, and your explanation gets more views than the outfit: \"oh no. oh babe. no.\"", "Orang-orang jadi malu sendiri, dan video penjelasanmu lebih ramai dari outfit-nya: \"ya ampun. kak. jangan.\""), { size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "mirror-crack", category: "chance", mood: "comedy", title: tx("The Mirror Cracked", "Cerminnya Retak"), cast: tx("A mirror, in eleven pieces", "Cermin, sebelas keping"), expression: "Shocked",
    story: tx("Your mirror cracked during a selfie, right across your face. The photo is your best ever, but a broken mirror means bad luck.", "Cerminmu retak pas kamu selfie, tepat di bagian muka. Fotonya yang terbaik sejauh ini, tapi katanya cermin retak bawa sial."), reactsTo: ["content:photo"],
    choices: [
      ch(tx("Post the cracked selfie", "Posting selfie retaknya"), tx("The crack is what makes the photo: \"bad luck never looked this good\". A few people tell you to throw salt over your shoulder.", "Justru retaknya yang bikin fotonya ramai: \"sialnya cakep banget sih\". Beberapa orang menyuruhmu tabur garam."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("Your next three posts flop, and commenters blame the mirror: \"told u. seven years.\"", "Tiga post berikutnya sepi, dan orang menyalahkan cerminnya: \"kan udah dibilang. sial tujuh tahun.\""), size: { fans: -1 } } } }),
      ch(tx("Buy a new mirror", "Beli cermin baru"), tx("You throw out the cracked mirror and buy a new one. No bad luck follows.", "Kamu buang cermin yang retak dan beli yang baru. Sialnya nggak jadi datang."), { change: { money: -30 } }),
    ],
  },
  {
    id: "fashion-student", category: "chance", mood: "opportunity", title: tx("A Fashion Student Needs a Model", "Mahasiswa Fashion Butuh Model"), cast: tx("A design student, awake since Tuesday", "Mahasiswa desain, belum tidur sejak Selasa"), expression: "Happy",
    story: tx("A fashion student's final show is tomorrow and their model just quit. They ask you to wear their outfit, which is mostly made of zip ties.", "Mahasiswa fashion harus menampilkan tugas akhirnya besok, tapi modelnya kabur. Dia memintamu memakai bajunya, yang hampir semua dari kabel ties."), niche: "Fashion",
    choices: [
      ch(tx("Model for them", "Jadi modelnya"), tx("You rustle with every step, but you look incredible, and by evening the photos are everywhere.", "Tiap langkah bunyi kresek-kresek, tapi kamu keren banget, dan malamnya fotomu sudah ada di mana-mana."), { hiddenCost: true, change: { money: -20 }, size: { fans: 2 }, rolled: { bad: { outcome: tx("A zip tie snaps while you're on the runway and part of the outfit falls off. The clip spreads: \"the outfit clocked out early 💀\".", "Satu kabel ties putus di tengah runway dan sebagian bajunya lepas. Klipnya menyebar: \"bajunya pulang duluan 💀\"."), size: { haters: 2 } }, unique: { outcome: tx("The student wins a national prize and names you in every interview.", "Mahasiswa itu menang lomba nasional dan menyebut namamu di setiap wawancara."), size: { fans: 3 }, flag: "friend:designer" } } }),
      ch(tx("Politely decline", "Tolak baik-baik"), tx("The student finds another model that evening, and that person ends up in a magazine.", "Malam itu dia menemukan model lain, dan orang itu akhirnya masuk majalah."), {}),
    ],
  },
  {
    id: "laundromat-runway", category: "chance", mood: "comedy", title: tx("Runway at the Laundromat", "Runway di Laundry"), cast: tx("Three aunties with opinions", "Tiga ibu-ibu, banyak pendapat"), expression: "Smug",
    story: tx("You're filming a runway walk at the laundromat when three aunties waiting for their dryers start scoring you out loud.", "Kamu lagi bikin video catwalk di tempat laundry, lalu tiga ibu-ibu yang menunggu cucian mulai memberi nilai keras-keras."), reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch(tx("Let them judge", "Biarkan mereka menilai"), tx("They give you a 4, a 6 and \"put a jacket on\". The third auntie becomes the star of your comments.", "Mereka memberi nilai 4, 6, dan \"pakai jaket, nanti masuk angin\". Ibu yang ketiga jadi bintang di kolom komentarmu."), { size: { fans: 2 } }),
      ch(tx("Ask them to stop", "Minta mereka berhenti"), tx("They film you asking, and their video does better than yours: \"who says no to three aunties\".", "Mereka merekam kamu, dan video mereka lebih ramai dari videomu: \"kok tega sih sama ibu-ibu\"."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "rain-shoot", category: "chance", mood: "opportunity", title: tx("Rain on the Shoot", "Kehujanan Pas Foto"), cast: tx("One cloud, directly above you", "Satu awan, tepat di atasmu"), expression: "Upset",
    story: tx("It starts pouring just as you're ready to shoot, and everyone runs inside. The light is beautiful and the street is empty, but you'll get soaked.", "Hujan deras turun tepat saat kamu siap foto, dan semua orang berteduh. Cahayanya bagus dan jalanannya kosong, tapi kamu bakal basah kuyup."), reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch(tx("Shoot in the rain", "Lanjut foto"), tx("You get soaked, but the photos are stunning: \"this looks like the last scene of a movie\".", "Kamu basah kuyup, tapi fotonya keren banget: \"ini kayak adegan terakhir film\"."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The rain ruins your outfit and gets into your phone. Every photo looks like it was taken inside a washing machine.", "Hujan merusak bajumu dan masuk ke HP-mu. Semua fotonya kayak diambil dari dalam mesin cuci."), change: { money: -40 }, size: { fans: -1 } } } }),
      ch(tx("Cancel the shoot", "Batalkan fotonya"), tx("You wait out the rain at a bus stop. You have no photos, but your outfit is dry.", "Kamu berteduh di halte sampai hujan reda. Fotonya nggak jadi, tapi bajumu tetap kering."), {}),
    ],
  },
  {
    id: "creator-dinner", category: "chance", mood: "opportunity", title: tx("Invited to a Creator Dinner", "Diundang Makan Malam Kreator"), cast: tx("Twelve creators and one ring light", "Dua belas kreator, satu ring light"), expression: "Delighted", minTier: "Micro",
    story: tx("You're invited to a dinner where twelve creators with big audiences film each other. The food is just foam, but it's a good chance to be seen.", "Kamu diundang makan malam bareng dua belas kreator besar yang sibuk saling merekam. Makanannya cuma busa, tapi ini kesempatan bagus buat dikenal."),
    choices: [
      ch(tx("Go and network", "Datang, cari kenalan"), tx("You meet the other creators and gain new followers. You're still hungry, so you buy a burger on the way home.", "Kamu kenalan dengan kreator lain dan dapat followers baru. Karena masih lapar, kamu beli burger di jalan pulang."), { hiddenCost: true, change: { money: -40 }, size: { fans: 2 }, rolled: { bad: { outcome: tx("You spill food on a big creator, and the clip goes around with the caption \"who invited them 💀\".", "Kamu menumpahkan makanan ke kreator besar, dan klipnya menyebar dengan caption \"siapa yang ngundang dia 💀\"."), change: { money: -40 }, size: { fans: -1, haters: 2 } } } }),
      ch(tx("Stay home", "Di rumah saja"), tx("You stay in bed, eat noodles and watch everyone's stories from the dinner.", "Kamu di kasur saja, makan mi sambil nonton story mereka dari acara itu."), {}),
    ],
  },
  {
    id: "laugh-sound", category: "chance", mood: "comedy", title: tx("Your Laugh Became a Sound", "Ketawamu Jadi Sound"), cast: tx("Fourteen thousand strangers", "Empat belas ribu orang asing"), expression: "Shocked",
    story: tx("Your ugliest laugh, taken from an old video, is now a trending sound that strangers use in their own videos.", "Ketawamu yang paling jelek, dari video lama, sekarang jadi sound viral yang dipakai orang asing di video mereka."), reactsTo: ["content:short-video"],
    choices: [
      ch(tx("Say it's your laugh", "Akui itu ketawamu"), tx("People come to check that you're real, and a lot of them follow you. \"WAIT that's a real person??\"", "Orang-orang datang buat ngecek, dan banyak yang follow kamu. \"LHO itu suara orang beneran??\""), { size: { fans: 3, haters: 1 } }),
      ch(tx("Ask to be paid", "Minta bayaran"), tx("Flaunt pays you $40 for the sound, but people think it's greedy: \"now charging rent on a laugh\".", "Flaunt membayarmu $40 untuk sound itu, tapi orang menganggapmu mata duitan: \"ketawa aja ditagih\"."), { change: { money: 40 }, size: { haters: 2 } }),
    ],
  },
  {
    id: "neighbour-cat", category: "chance", mood: "comedy", title: tx("The Neighbor's Cat Steals the Shoot", "Kucing Tetangga Ambil Alih"), cast: tx("Biscuit, a cat with presence", "Biskuit, kucing penuh wibawa"), expression: "Delighted",
    story: tx("You've laid out an outfit to photograph, and Biscuit, the neighbor's cat, walks in and lies down on it.", "Kamu sudah menata baju buat difoto, lalu Biskuit, kucing tetangga, masuk dan rebahan di atasnya."),
    choices: [
      ch(tx("Photograph Biscuit too", "Foto bareng Biskuit"), tx("Biscuit steals the post, and a third of your comments now just say \"more biscuit\".", "Biskuit mencuri perhatian, dan sepertiga komentarmu sekarang isinya cuma \"mana biskuit\"."), { size: { fans: 2 } }),
      ch(tx("Move Biscuit away", "Pindahkan Biskuit pelan-pelan"), tx("Biscuit scratches you and you give up on the shoot. Fans who were promised a post ask where it is.", "Biskuit mencakarmu dan kamu batal foto. Fans yang sudah dijanjikan post baru bertanya mana post-nya."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "meme-template", category: "chance", mood: "comedy", title: tx("You Became a Meme Template", "Kamu Jadi Template Meme"), cast: tx("The entire internet, photoshopping", "Seluruh internet, sibuk ngedit"), expression: "Shocked",
    story: tx("A screenshot of your shocked face is now a meme. People are using it for tax season, breakups and even dentist ads.", "Screenshot muka kagetmu jadi meme. Orang memakainya buat tanggal tua, putus cinta, sampai iklan dokter gigi."),
    choices: [
      ch(tx("Share the memes", "Bagikan meme-nya"), tx("You repost the best ones and get a lot more attention. Strangers now recognize you in shops.", "Kamu repost yang paling lucu dan makin banyak yang memperhatikanmu. Orang asing mulai mengenalimu di toko."), { size: { fans: 3, haters: 2 } }),
      ch(tx("Ask people to stop", "Minta mereka berhenti"), tx("People screenshot your request and turn that into a second meme.", "Orang screenshot permintaanmu dan menjadikannya meme kedua."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "day-one-post", category: "chance", mood: "comedy", title: tx("Your First Post Resurfaces", "Post Pertamamu Muncul Lagi"), cast: tx("Past you, in a fedora", "Kamu yang dulu, pakai topi fedora"), expression: "Upset",
    story: tx("Someone found your very first post and is sharing it. You're posing in a fedora, and the caption is \"just vibing\".", "Ada yang menemukan post pertamamu dan membagikannya. Kamu bergaya pakai fedora, dan caption-nya \"santuy dulu gaes\"."),
    choices: [
      ch(tx("Recreate the photo", "Bikin ulang fotonya"), tx("You take the photo again, same pose, same fedora, and this time it's a hit: \"the fact that they KEPT the hat\".", "Kamu bikin ulang fotonya, pose sama, fedora sama, dan kali ini ramai: \"topinya masih DISIMPEN dong\"."), { size: { fans: 2 } }),
      ch(tx("Delete the post", "Hapus post-nya"), tx("Deleting it makes people curious, and they start asking what you're trying to hide.", "Karena dihapus, orang malah penasaran dan bertanya apa yang kamu sembunyikan."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "tailor-offer", category: "chance", mood: "opportunity", title: tx("A Tailor Wants a Shout-Out", "Penjahit Minta Dipromosikan"), cast: tx("A tailor with pins in their mouth", "Penjahit dengan jarum di bibir"), expression: "Happy", niche: "Fashion",
    story: tx("A local tailor has noticed your clothes don't fit well. They offer a month of free alterations and a small fee if you promote their shop.", "Penjahit dekat rumah melihat bajumu kurang pas. Dia menawarkan permak gratis sebulan plus sedikit bayaran kalau kamu promosikan tokonya."),
    choices: [
      ch(tx("Shout them out", "Promosikan"), tx("Your clothes finally fit, and your post brings the shop a long line of customers.", "Bajumu akhirnya pas, dan berkat post-mu tokonya antre panjang."), { change: { money: 30 }, size: { fans: 1 } }),
      ch(tx("Turn it down", "Tolak tawarannya"), tx("The tailor looks at your pants for a while, says \"okay\", and leaves it at that.", "Penjahitnya menatap celanamu agak lama, bilang \"oke\", lalu nggak menawarkan lagi."), {}),
    ],
  },
  {
    id: "street-interview", category: "chance", mood: "opportunity", title: tx("How Much Is Your Outfit?", "Berapa Harga Outfit Lo?"), cast: tx("A street interviewer with a tiny microphone", "Pewawancara jalanan, mikrofonnya mini"), expression: "Smug", reactsTo: ["risk:location"],
    story: tx("A street-style account with 400,000 followers stops you with a microphone and asks how much your outfit cost.", "Akun street style dengan 400.000 followers mencegatmu dan bertanya berapa total harga outfit-mu."),
    choices: [
      ch(tx("Answer with confidence", "Jawab dengan pede"), tx("You name the price without blinking. The video blows up, mostly because nobody can agree about your shoes.", "Kamu menyebut harganya tanpa ragu. Videonya ramai, terutama karena orang berdebat soal sepatumu."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("You claim it cost about two thousand dollars, but it was thrifted. Someone finds your old post with the receipt in it.", "Kamu bilang sekitar dua ribu dolar, padahal thrift. Ada yang menemukan post lamamu yang kelihatan struknya."), size: { fans: -1, haters: 2 } }, unique: { outcome: tx("They like you so much that they make you a weekly guest on the account.", "Mereka suka banget sama kamu dan mengajakmu jadi tamu mingguan di akun itu."), size: { fans: 3 }, flag: "regular:street-interview" } } }),
      ch(tx("Run away", "Kabur"), tx("You run off, and they post it in slow motion with music. People comment \"why did they RUN 😭\".", "Kamu lari, dan mereka mempostingnya slow motion pakai musik. Komentarnya \"kok KABUR 😭\"."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "mistaken-celebrity", category: "chance", mood: "comedy", title: tx("Mistaken for Someone Famous", "Dikira Artis"), cast: tx("A tourist with a selfie stick", "Turis dengan tongsis"), expression: "Smug",
    story: tx("A tourist is sure you're a famous actor. They want a selfie, and they're calling their whole family over.", "Seorang turis yakin kamu aktor terkenal. Dia minta selfie dan memanggil seluruh keluarganya."),
    choices: [
      ch(tx("Pretend to be them", "Pura-pura jadi aktornya"), tx("You pose with the whole family and sign a napkin with the actor's name. They post the photos, and your fans recognize you right away.", "Kamu foto bareng satu keluarga itu dan tanda tangan di tisu pakai nama si aktor. Fotonya mereka posting, dan fans-mu langsung mengenali kamu."), { size: { fans: 1 }, rolled: { bad: { outcome: tx("The real actor sees the post, and their fans come to make fun of you: \"the delusion is crazy\".", "Aktor aslinya melihat post itu, dan fans-nya datang mengejekmu: \"halunya kebangetan\"."), size: { haters: 2 } } } }),
      ch(tx("Correct them", "Jelaskan yang sebenarnya"), tx("They take a photo with you anyway and follow you, in case you get famous later.", "Mereka tetap minta foto dan follow kamu, siapa tahu nanti kamu terkenal."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "compliment-chain", category: "chance", mood: "opportunity", title: tx("The Compliment Chain", "Rantai Pujian"), cast: tx("A comment section, unusually nice", "Kolom komentar yang tumben ramah"), expression: "Delighted",
    story: tx("Strangers under your post have started complimenting each other, and there are already 600 nice replies.", "Orang-orang asing di bawah post-mu mulai saling memuji, dan sudah ada 600 balasan yang ramah."),
    choices: [
      ch(tx("Heart every comment", "Like semua komentar"), tx("It takes you an hour, but the compliments keep coming, and now some of them are for you.", "Butuh satu jam, tapi pujiannya terus berlanjut, dan sekarang sebagian buat kamu."), { size: { fans: 2, haters: -1 } }),
      ch(tx("Post a screenshot", "Posting screenshot-nya"), tx("The screenshot does well, but the compliments stop once people know they're being watched.", "Screenshot-nya lumayan ramai, tapi pujiannya berhenti begitu orang sadar mereka ditonton."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "mannequin-moved", category: "chance", mood: "comedy", title: tx("The Mannequin Moved", "Manekinnya Bergerak"), cast: tx("A mannequin, second from the left", "Manekin, kedua dari kiri"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("You filmed yourself posing by a shop window. In the video, one of the mannequins turns its head to look at you.", "Kamu merekam diri berpose di depan etalase toko. Di videonya, satu manekin menoleh ke arahmu."),
    choices: [
      ch(tx("Post as horror video", "Posting sebagai video horor"), tx("The video spreads as people point out the moment the head turns: \"0:14. ZERO FOURTEEN.\" The shop is now packed every weekend.", "Videonya menyebar karena orang menunjuk detik kepalanya menoleh: \"0:14. NOL EMPAT BELAS WOI.\" Tokonya sekarang penuh tiap akhir pekan."), { size: { fans: 2 } }),
      ch(tx("Ask the store", "Tanya ke tokonya"), tx("The store says that window only has two mannequins, but your video shows three. You're scared enough to delete it.", "Kata tokonya, etalase itu cuma punya dua manekin, padahal di videomu ada tiga. Kamu takut, jadi videonya kamu hapus."), {}),
    ],
  },
  {
    id: "karaoke-leak", category: "chance", mood: "comedy", title: tx("Karaoke Night Leak", "Video Karaoke Bocor"), cast: tx("Your so-called best friend", "Yang ngakunya sahabat"), expression: "Upset",
    story: tx("Your friend posted a video of you at karaoke without asking. You're singing badly out of tune, down on one knee.", "Temanmu memposting videomu karaoke tanpa izin. Nyanyimu fals banget, sambil berlutut pula."),
    choices: [
      ch(tx("Share it yourself", "Bagikan sendiri"), tx("People enjoy that you can laugh at yourself: \"the KNEE 😭😭\". A vocal coach even offers you free lessons.", "Orang suka karena kamu bisa menertawakan diri sendiri: \"sampe BERLUTUT 😭😭\". Guru vokal bahkan menawarkan les gratis."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Make them delete it", "Suruh dia hapus"), tx("Your friend deletes it, but someone had saved it and uploads it again two minutes later.", "Temanmu menghapusnya, tapi ada yang sudah menyimpan dan mengunggahnya lagi dua menit kemudian."), { size: { haters: 2 } }),
    ],
  },
  {
    id: "sample-sale", category: "chance", mood: "opportunity", title: tx("Sample Sale Stampede", "Rebutan di Sample Sale"), cast: tx("Two hundred people and one rack", "Dua ratus orang, satu rak"), expression: "Shocked", niche: "Fashion", reactsTo: ["trend:"],
    story: tx("A sample sale opens and everyone wants the same piece, including you. A woman in a big hat is running for it too.", "Sample sale dibuka dan semua orang mengincar satu baju yang sama, termasuk kamu. Seorang ibu bertopi lebar juga berlari ke sana."),
    choices: [
      ch(tx("Grab it before her", "Rebut duluan"), tx("You get the piece and post about it. The woman in the hat shows up in the comments, still angry.", "Kamu dapat bajunya dan memposting ceritanya. Ibu bertopi itu muncul di komentar, masih kesal."), { change: { money: -50 }, size: { fans: 2, haters: 1 } }),
      ch(tx("Film the crowd instead", "Rekam keributannya saja"), tx("You narrate the fight like a nature documentary, and people quote it for days.", "Kamu mengisi suara rebutan itu ala dokumenter satwa, dan orang mengutipnya berhari-hari."), { size: { fans: 2 } }),
    ],
  },
  {
    id: "tiny-podcast", category: "chance", mood: "opportunity", title: tx("A Podcast with Three Listeners", "Podcast dengan Tiga Pendengar"), cast: tx("A podcaster with a very nice microphone", "Podcaster dengan mikrofon mahal"), expression: "Happy",
    story: tx("A podcast invites you as a guest. The host has expensive equipment, but only three listeners.", "Sebuah podcast mengundangmu jadi tamu. Alatnya mahal, tapi pendengarnya baru tiga orang."),
    choices: [
      ch(tx("Do the episode", "Ikut rekaman"), tx("You're a good guest, and the episode brings the podcast from three listeners to thirty. A few follow you.", "Kamu jadi tamu yang asyik, dan pendengarnya naik dari tiga jadi tiga puluh. Beberapa follow kamu."), { size: { fans: 1 }, rolled: { bad: { outcome: tx("You talk too much about your ex, and one of the three listeners turns out to be your ex.", "Kamu kebanyakan curhat soal mantan, dan ternyata satu dari tiga pendengarnya mantanmu."), size: { haters: 1 } }, unique: { outcome: tx("One of the three listeners is a magazine editor, and she wants to write a feature about you.", "Satu dari tiga pendengarnya editor majalah, dan dia mau menulis artikel tentang kamu."), size: { fans: 3 }, flag: "contact:editor" } } }),
      ch(tx("Decline", "Tolak"), tx("They book someone else, and the episode turns out well without you.", "Mereka mengundang orang lain, dan episodenya tetap bagus tanpamu."), {}),
    ],
  },
  {
    id: "brand-dm-typo", category: "chance", mood: "comedy", title: tx("A Brand DM With a Typo", "DM Brand yang Salah Ketik"), cast: tx("A brand intern, panicking", "Anak magang brand, panik"), expression: "Smug",
    story: tx("A brand offers you $5000 by DM, then corrects it to $50 ten seconds later. The intern who wrote it begs you not to screenshot it.", "Sebuah brand menawarimu $5000 lewat DM, lalu sepuluh detik kemudian mengoreksinya jadi $50. Anak magang yang menulisnya memohon jangan di-screenshot."),
    choices: [
      ch(tx("Post a screenshot", "Posting screenshot-nya"), tx("The screenshot spreads and the brand has to apologize. Half the replies are laughing, and the other half are asking if the intern is okay.", "Screenshot-nya menyebar dan brand-nya terpaksa minta maaf. Separuh balasannya ketawa, separuhnya lagi tanya si anak magang baik-baik saja atau nggak."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Take the $50 job", "Ambil kerjaan $50-nya"), tx("You do the small job and get paid. The intern thanks you for not getting them fired.", "Kamu kerjakan dan dibayar. Si anak magang berterima kasih karena nggak jadi dipecat."), { change: { money: 50 } }),
    ],
  },
  {
    id: "algorithm-blessing", category: "chance", mood: "opportunity", title: tx("A Lucky Day on Flaunt", "Hari Mujur di Flaunt"), cast: tx("The algorithm (shown as a cloud)", "Algoritma (digambar sebagai awan)"), expression: "Delighted",
    story: tx("For no clear reason, the algorithm is pushing all your posts today. Anything you post now will be seen by more people.", "Entah kenapa, hari ini algoritma mendorong semua post-mu. Apa pun yang kamu posting sekarang bakal dilihat lebih banyak orang."),
    choices: [
      ch(tx("Post two normal posts", "Posting dua kali"), tx("Both do well before the boost ends, even the one of your lunch.", "Dua-duanya ramai sebelum dorongannya habis, bahkan yang isinya cuma makan siang."), { size: { fans: 2 } }),
      ch(tx("Try your weird idea", "Coba ide anehmu"), tx("You finally post the weird idea you'd been saving, and it beats all your normal posts: \"ok i was NOT ready\".", "Akhirnya kamu posting ide aneh yang sudah lama disimpan, dan malah lebih ramai dari post-mu yang normal: \"sumpah gue nggak siap\"."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The idea is too weird for people, and hundreds of them comment \"what am i watching\".", "Idenya terlalu aneh, dan ratusan orang komentar \"gue lagi nonton apaan sih\"."), size: { fans: -1, haters: 1 } }, unique: { outcome: tx("Your weird idea becomes a trend, and everyone who copies it tags you.", "Ide anehmu jadi tren, dan semua yang meniru nge-tag kamu."), size: { fans: 3 } } } }),
    ],
  },
];

// ── Chance: trouble (24) ─────────────────────────────────────

const TROUBLE: GameEvent[] = [
  // Outrage (7)
  {
    id: "stitched-out-of-context", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Quoted Out of Context", "Dipotong dari Konteks"), cast: tx("An account that lives to be mad", "Akun yang hobinya marah"), expression: "Shocked",
    story: tx("Someone shared only half of your caption. \"I don't care about the rain\" now sounds like you hate farmers, and people are angry.", "Ada yang membagikan setengah caption-mu saja. \"gue nggak peduli hujan\" sekarang terdengar seperti kamu benci petani, dan orang-orang marah."), reactsTo: ["tone:spicy"],
    choices: [
      ch(tx("Explain it calmly", "Jelaskan dengan tenang"), tx("Most people understand once they see the full caption, but a few still unfollow you.", "Kebanyakan orang paham setelah melihat caption lengkapnya, tapi beberapa tetap unfollow."), { change: { heat: -4 }, size: { fans: -1 } }),
      ch(tx("Provoke them more", "Panas-panasin lagi"), tx("You post that you don't care about clouds either, which makes people angrier. \"my dad is a farmer and he says log off\".", "Kamu posting kalau awan juga kamu nggak peduli, dan orang makin marah. \"bapak gue petani, katanya mending lo log out\"."), { change: heat(8, "Outrage"), size: { fans: 1, haters: 2 } }),
    ],
  },
  {
    id: "fake-fur", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Is That Real Fur?", "Itu Bulu Asli?"), cast: tx("Eight hundred concerned commenters", "Delapan ratus komentator yang prihatin"), expression: "Upset", niche: "Fashion",
    story: tx("Your fake-fur coat looks real in the photo, and hundreds of commenters are accusing you of wearing a dead fox.", "Mantel bulu palsumu kelihatan asli di foto, dan ratusan komentar menuduhmu memakai bulu rubah sungguhan."), reactsTo: ["content:photo"],
    choices: [
      ch(tx("Show the label", "Tunjukkan labelnya"), tx("The label says \"100% polyester\". Many people apologize, but some are now upset about the plastic.", "Labelnya tertulis \"100% poliester\". Banyak yang minta maaf, tapi ada yang sekarang marah soal plastiknya."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Ignore it", "Abaikan"), tx("People take your silence as proof that the fur is real, and they start selling \"justice for Rusty\" T-shirts.", "Diammu dianggap bukti bulunya asli, dan mereka mulai menjual kaus \"keadilan untuk Oyen\"."), { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "socks-sandals", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("An Old Post Gets You in Trouble", "Post Lama Bikin Masalah"), cast: tx("Your five-year-old joke", "Candaanmu lima tahun lalu"), expression: "Upset",
    story: tx("Someone dug up your five-year-old joke that people who wear socks with sandals shouldn't be allowed to vote. Those people are now furious.", "Ada yang menggali candaanmu lima tahun lalu: orang yang pakai kaus kaki dengan sandal jangan dikasih hak pilih. Sekarang mereka marah besar."),
    choices: [
      ch(tx("Apologize to them", "Minta maaf ke mereka"), tx("They accept your apology, but some of your old fans think you gave in too easily.", "Mereka menerima maafmu, tapi beberapa fans lamamu merasa kamu terlalu gampang mengalah."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Stand by the joke", "Bela candaannya"), tx("You repost the joke, and thousands of people reply with photos of their feet in socks and sandals.", "Kamu posting ulang candaannya, dan ribuan orang membalas dengan foto kaki mereka berkaus kaki dan sandal."), { change: heat(8, "Outrage"), size: { haters: 2 }, rolled: { bad: { outcome: tx("A celebrity who wears socks with sandals calls you out, and their reply gets far more likes than your post.", "Seorang artis yang suka pakai kaus kaki dan sandal menyindirmu, dan balasannya dapat like jauh lebih banyak dari post-mu."), change: heat(12, "Outrage"), size: { fans: -2, haters: 2 } }, unique: { outcome: tx("You accidentally start a trend of going barefoot, and the news credits you for it.", "Kamu nggak sengaja memulai tren nyeker, dan namamu disebut di berita."), size: { fans: 3, haters: 2 } } } }),
    ],
  },
  {
    id: "barista-clip", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Accused of Being Rude to a Barista", "Dituduh Kasar ke Barista"), cast: tx("A clip, very cleverly edited", "Klip dengan editan licik"), expression: "Shocked",
    story: tx("A clip was edited to look like you sighed at a barista. In the full video, you're sighing at your bank app.", "Ada klip yang diedit seolah kamu mendengus ke barista. Di video lengkapnya, kamu mendengus karena lihat m-banking."),
    choices: [
      ch(tx("Post the full clip", "Posting video lengkapnya"), tx("The full video clears your name, but it takes a day, and some angry people have already unfollowed.", "Video lengkapnya membersihkan namamu, tapi butuh sehari, dan sebagian orang sudah telanjur unfollow."), { change: { heat: -6 }, size: { fans: -1 } }),
      ch(tx("Say nothing", "Diam saja"), tx("The barista posts that you were nice, but only nine people like it and everyone else still believes the clip.", "Baristanya bilang kamu baik, tapi like-nya cuma sembilan dan yang lain tetap percaya klipnya."), { change: heat(8, "Outrage"), size: { fans: -2 } }),
    ],
  },
  {
    id: "giveaway-bot", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("The Giveaway Winner Is a Bot", "Pemenang Giveaway-nya Bot"), cast: tx("@winner_8842193 (a bot)", "@winner_8842193 (bot)"), expression: "Upset",
    story: tx("You publicly congratulated your giveaway winner, and then people noticed it's a bot. The real entrants are annoyed.", "Kamu sudah memberi selamat ke pemenang giveaway-mu, lalu orang sadar itu bot. Peserta asli jadi kesal."),
    choices: [
      ch(tx("Pick a new winner", "Pilih pemenang baru"), tx("You pay for a second prize. This time a real person wins it and cries on video, and your comments cry along.", "Kamu beli hadiah kedua. Kali ini pemenangnya orang beneran, dia menangis di video, dan kolom komentarmu ikut menangis."), { hiddenCost: true, change: { money: -40 }, size: { fans: 1 } }),
      ch(tx("Joke about it", "Jadikan bercandaan"), tx("You write \"congrats to the bot i guess 🤖\". People who worked to enter the giveaway don't find it funny.", "Kamu tulis \"selamat ya buat bot-nya 🤖\". Yang sudah susah-susah ikut giveaway nggak ketawa."), { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "big-account-shade", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("A Big Account Insults You", "Dihina Akun Besar"), cast: tx("@nova.void (big name)", "@nova.void (nama besar)"), expression: "Upset",
    story: tx("@nova.void, a much bigger creator, reposted your outfit and called it \"mid\". Everyone is waiting for your reply.", "@nova.void, kreator yang jauh lebih besar, repost outfit-mu dan bilang \"b aja\". Semua orang menunggu balasanmu."),
    choices: [
      ch(tx("Reply with a joke", "Balas sambil bercanda"), tx("You reply \"mid is my favorite size\". Even Nova likes it, and people think you handled it well.", "Kamu balas \"b aja itu ukuran favorit gue\". Nova sampai kasih like, dan orang-orang salut kamu bisa sesantai itu."), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx("Insult Nova back", "Hina balik"), tx("You dig up Nova's embarrassing old posts. The fight gets ugly, but it gets you a lot of views.", "Kamu bongkar post lama Nova yang memalukan. Ributnya jadi panas, tapi views-mu naik banyak."), { change: heat(10, "Outrage"), size: { fans: 2, haters: 2 }, rolled: { bad: { outcome: tx("Nova's fans find your worst old posts and rank them for everyone to see.", "Fans Nova mencari post lamamu yang terburuk dan membuat peringkatnya untuk semua orang."), change: heat(12, "Outrage"), size: { fans: -2, haters: 3 } } } }),
      ch(tx("Stay silent", "Diam saja"), tx("People take your silence as weakness: \"not even a reply?? they KNOW 💀\"", "Diammu dianggap tanda kalah: \"nggak dibales?? berarti ngaku dong 💀\""), { size: { fans: -1 } }),
    ],
  },
  {
    id: "holiday-mixup", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("You Got the Holiday Wrong", "Salah Hari Raya"), cast: tx("A calendar app you no longer trust", "Aplikasi kalender yang nggak lagi kamu percaya"), expression: "Shocked",
    story: tx("You posted a heartfelt holiday greeting, but the holiday is still a month away. People are pointing it out.", "Kamu posting ucapan hari raya yang menyentuh, padahal hari rayanya masih sebulan lagi. Orang-orang mulai menegurmu."),
    choices: [
      ch(tx("Apologize with a joke", "Minta maaf sambil bercanda"), tx("Most people laugh, but some who celebrate that holiday are still hurt.", "Kebanyakan orang ketawa, tapi sebagian yang merayakannya tetap tersinggung."), { size: { fans: -1 } }),
      ch(tx("Say you were joking", "Bilang itu bercanda"), tx("People ask what the joke was and you can't explain it, so they keep asking under your next posts.", "Orang tanya di mana lucunya dan kamu nggak bisa jawab, jadi mereka terus bertanya di post-post berikutnya."), { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },

  // Legal (6)
  {
    id: "music-claim", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Copyright Claim", "Klaim Hak Cipta"), cast: tx("A record label's robot", "Robot milik label musik"), expression: "Upset", reactsTo: ["risk:copyrightMusic"],
    story: tx("You used a song you don't own in your video. The record label's system found it and sent you a copyright claim.", "Kamu memakai lagu milik orang lain di videomu. Sistem label musik menemukannya dan mengirim klaim hak cipta."),
    choices: [
      ch(tx("Mute the video", "Bisukan videonya"), tx("The video stays up without sound, and viewers ask if their phones are broken.", "Videonya tetap ada tanpa suara, dan penonton bertanya apa HP mereka yang rusak."), { size: { fans: -1 } }),
      ch(tx("Dispute the claim", "Ajukan banding"), tx("You send in the dispute form, and now you have to wait for the label's answer.", "Kamu kirim formulir bandingnya, dan sekarang tinggal menunggu jawaban labelnya."), { change: heat(6, "Legal"), rolled: { bad: { outcome: tx("You lose the dispute. The video is taken down, your account gets a strike, and you have to pay a fee.", "Bandingmu kalah. Videonya dihapus, akunmu kena strike, dan kamu harus bayar denda."), change: { heat: 12, trouble: "Legal", money: -50 }, size: { fans: -2 } }, unique: { outcome: tx("The label likes your video and wants to use it in their campaign. You can now do the appeal in Special.", "Labelnya suka videomu dan mau memakainya di kampanye mereka. Bandingnya sekarang bisa kamu ikuti di Spesial."), opensSpecial: "copyright-appeal", size: { fans: 2 } } } }),
    ],
  },
  {
    id: "landmark-fine", category: "chance", mood: "trouble", trouble: "Legal", title: tx("A Very Polite Fine", "Denda yang Sangat Sopan"), cast: tx("A security guard named Gerald", "Satpam bernama Pak Gerald"), expression: "Upset", reactsTo: ["risk:landmark"],
    story: tx("Gerald, a very polite security guard, says you need a permit to film here. He apologizes and starts printing you a fine.", "Pak Gerald, satpam yang sangat sopan, bilang syuting di sini harus ada izin. Dia minta maaf sambil mencetak denda buat kamu."),
    choices: [
      ch(tx("Pay the fine", "Bayar dendanya"), tx("You pay, and Gerald thanks you and wishes you a lovely afternoon.", "Kamu bayar, lalu Pak Gerald berterima kasih dan mendoakan harimu menyenangkan."), { change: { money: -60 } }),
      ch(tx("Argue with Gerald", "Debat dengan Pak Gerald"), tx("Gerald listens politely to everything you say, then gives you a second, bigger fine.", "Pak Gerald mendengarkan dengan sopan sampai habis, lalu memberimu denda kedua yang lebih besar."), { change: heat(10, "Legal"), size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("Video of the argument gets out. Gerald stays calm the whole time, so everyone takes his side.", "Video debatnya tersebar. Pak Gerald tetap tenang dari awal sampai akhir, jadi semua orang memihak dia."), change: heat(14, "Legal"), size: { fans: -2, haters: 2 } } } }),
      ch(tx("Come back at night", "Balik lagi nanti malam"), tx("You leave and find out when Gerald takes his break. You can now sneak in from Action → Special.", "Kamu pergi dan mencari tahu kapan Pak Gerald istirahat. Sekarang kamu bisa menyelinap masuk lewat Action → Spesial."), { opensSpecial: "sneak-landmark" }),
    ],
  },
  {
    id: "knockoff-dm", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Is That a Knockoff?", "Itu KW, Ya?"), cast: tx("A luxury brand's legal team", "Tim hukum brand mewah"), expression: "Shocked", niche: "Fashion",
    story: tx("A luxury brand's lawyers message you about the bag in your post. They noticed a letter missing from the logo, so they know it's fake.", "Pengacara brand mewah mengirim DM soal tas di post-mu. Mereka melihat ada huruf yang hilang di logonya, jadi mereka tahu itu KW."),
    choices: [
      ch(tx("Take the post down", "Hapus post-nya"), tx("You take it down and the lawyers leave you alone. A few followers ask where the post went.", "Post-nya kamu hapus dan pengacaranya nggak mengganggu lagi. Beberapa followers bertanya post-nya ke mana."), { size: { fans: -1 } }),
      ch(tx("Say it's a parody", "Bilang itu parodi"), tx("Nobody believes you: \"so the bag is a joke but you paid for it\". The lawyers want your explanation in writing.", "Nggak ada yang percaya: \"jadi tasnya bercanda tapi belinya serius\". Pengacaranya minta penjelasan tertulis."), { change: heat(10, "Legal"), size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "forgot-ad", category: "chance", mood: "trouble", trouble: "Legal", title: tx("You Forgot the #ad", "Lupa Pasang #ad"), cast: tx("A very online consumer watchdog", "Akun pengawas konsumen yang selalu online"), expression: "Upset", reactsTo: ["content:gifted", "content:brand-deal"],
    story: tx("You forgot to put #ad on your sponsored post. An account that watches for hidden ads has noticed and is asking about it in your comments.", "Kamu lupa menulis #ad di post sponsormu. Akun pengawas iklan terselubung sudah tahu, dan sekarang bertanya di kolom komentarmu."),
    choices: [
      ch(tx("Add it and apologize", "Tambahkan, minta maaf"), tx("You add #ad and apologize. Some fans are hurt that you were paid to like it.", "Kamu tambahkan #ad dan minta maaf. Sebagian fans kecewa karena ternyata kamu dibayar buat suka."), { size: { fans: -1 } }),
      ch(tx("Leave it unchanged", "Biarkan saja"), tx("The account files an official report against you.", "Akun itu mengirim laporan resmi tentang kamu."), { change: heat(8, "Legal"), size: { haters: 1 } }),
    ],
  },
  {
    id: "street-permit", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Do You Have a Permit?", "Ada Izinnya?"), cast: tx("A city officer with a clipboard", "Petugas kota dengan papan jalan"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("A city officer asks to see your filming permit. You don't have one, and your follower count doesn't impress them.", "Petugas kota menanyakan izin syutingmu. Kamu nggak punya, dan jumlah followers-mu nggak membuatnya terkesan."),
    choices: [
      ch(tx("Buy a permit", "Beli izinnya"), tx("The permit costs $30, and you can film all day without trouble.", "Izinnya $30, dan kamu bisa syuting seharian tanpa masalah."), { change: { money: -30 } }),
      ch(tx("Film anyway", "Tetap syuting"), tx("The officer ends up in the background of every shot and now has a small fan club. Later you get an official letter about it.", "Petugasnya ikut kelihatan di setiap adegan dan sekarang punya fans sendiri. Belakangan kamu dapat surat panggilan resmi."), { followUp: "permit-letter", followUpDays: 7, change: heat(8, "Legal"), size: { fans: 2 } }),
    ],
  },
  {
    id: "fine-print", category: "chance", mood: "trouble", trouble: "Legal", title: tx("The Fine Print", "Tulisan Kecil di Kontrak"), cast: tx("A brand you've never heard of", "Brand yang belum pernah kamu dengar"), expression: "Smug",
    story: tx("A brand you can't find online offers good money. On page 14, the contract says they own your face forever.", "Brand yang nggak ada di internet menawarkan bayaran bagus. Di halaman 14 kontraknya tertulis mereka memiliki wajahmu selamanya."),
    choices: [
      ch(tx("Decline", "Tolak"), tx("You turn the deal down and keep the rights to your own face.", "Kamu menolak, jadi hak atas wajahmu tetap milikmu."), {}),
      ch(tx("Sign it", "Tanda tangan"), tx("You get the money. Your face is now on toothpaste sold in a country you've never visited.", "Uangnya masuk. Sekarang wajahmu ada di kemasan odol yang dijual di negara yang belum pernah kamu datangi."), { change: { money: 120, heat: 12, trouble: "Legal" }, flag: "contract:face", rolled: { bad: { outcome: tx("The toothpaste is recalled, and your face is on the recall notice.", "Odolnya ditarik dari pasaran, dan wajahmu ada di pengumumannya."), change: { money: 120, heat: 16, trouble: "Legal" }, size: { fans: -2, haters: 2 } } } }),
    ],
  },

  // Obsession (5, plus "A fan keeps showing up")
  {
    id: "knows-shoe-size", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("A Superfan Knows Your Shoe Size", "Superfan Tahu Ukuran Sepatumu"), cast: tx("@number1fan_forever", "@number1fan_forever"), expression: "Shocked",
    story: tx("A superfan comments that your shoes are half a size too small. They're right, but you've never told anyone your shoe size.", "Seorang superfan komentar sepatumu kekecilan setengah nomor. Dia benar, padahal kamu nggak pernah memberi tahu ukuran sepatumu."),
    choices: [
      ch(tx("Ask fans for privacy", "Minta privasi"), tx("You post a kind but firm message about privacy. A few superfans feel hurt and leave.", "Kamu menulis pesan soal privasi, sopan tapi tegas. Beberapa superfan tersinggung dan pergi."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Thank them", "Ucapkan terima kasih"), tx("The next day, new shoes in the right size arrive at your home, even though you never gave them your address.", "Besoknya sepatu baru yang ukurannya pas sampai di rumahmu, padahal kamu nggak pernah memberi alamat."), { change: heat(8, "Obsession"), size: { fans: 1 } }),
    ],
  },
  {
    id: "doppelganger", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Your Doppelgänger", "Kembaranmu"), cast: tx("A fan who dresses exactly like you", "Fans yang bajunya persis kamu"), expression: "Shocked", niche: "Fashion",
    story: tx("A fan copies your outfit every day and posts it an hour before you do. People are starting to ask who is copying whom.", "Seorang fans meniru outfit-mu tiap hari dan mempostingnya sejam sebelum kamu. Orang mulai bertanya siapa yang meniru siapa."),
    choices: [
      ch(tx("Post a photo together", "Posting foto berdua"), tx("You two make people guess who is the original. Half of them get it wrong, including your mom.", "Kalian menyuruh orang menebak siapa yang asli. Separuhnya salah, termasuk ibumu."), { change: heat(6, "Obsession"), size: { fans: 2 } }),
      ch(tx("Ask them to stop", "Minta dia berhenti"), tx("They post a video crying about it, wearing your outfit, and some fans take their side.", "Dia posting video menangis sambil memakai outfit-mu, dan sebagian fans membelanya."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "concerning-fan-art", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Concerning Fan Art", "Fan Art yang Bikin Merinding"), cast: tx("A talented, intense artist", "Seniman berbakat, agak intens"), expression: "Upset",
    story: tx("A fan painted a beautiful portrait of you as royalty, but the background shows the street you actually live on.", "Seorang fans melukismu ala bangsawan dan hasilnya indah, tapi latarnya jalan tempat kamu benar-benar tinggal."),
    choices: [
      ch(tx("Ask for a blur", "Minta diburamkan"), tx("They blur it within an hour and apologize. You keep your curtains closed from now on.", "Sejam kemudian sudah diburamkan dan dia minta maaf. Mulai sekarang gordenmu selalu kamu tutup."), { change: { heat: -4 } }),
      ch(tx("Repost the painting", "Repost lukisannya"), tx("The painting is a hit, but by evening someone in the comments has figured out your house number.", "Lukisannya viral, tapi sorenya ada yang di komentar sudah tahu nomor rumahmu."), { change: heat(10, "Obsession"), size: { fans: 2 } }),
    ],
  },
  {
    id: "cafe-sleuths", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Fans Found Your Café", "Fans Menemukan Kafemu"), cast: tx("A group chat with a map", "Grup chat yang punya peta"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("Fans worked out where your favorite café is from a reflection in your photo. Now there's a long line of them waiting to see you.", "Fans tahu kafe favoritmu dari pantulan di fotomu. Sekarang mereka antre panjang di sana buat ketemu kamu."),
    choices: [
      ch(tx("Switch to another café", "Pindah kafe"), tx("The new café's coffee is worse, but nobody bothers you. The fans at the old one are sad you left.", "Kopi di kafe baru kurang enak, tapi nggak ada yang mengganggumu. Fans di kafe lama sedih kamu pergi."), { size: { fans: -1 } }),
      ch(tx("Keep going there", "Tetap ke sana"), tx("You sign cups and take photos with fans, and the café names a drink after you.", "Kamu tanda tangan gelas dan foto bareng fans, dan kafenya bikin minuman pakai namamu."), { change: heat(8, "Obsession"), size: { fans: 1 }, rolled: { bad: { outcome: tx("A fan follows you home from the café, so you have to change your route and your door lock.", "Seorang fans mengikutimu pulang dari kafe, jadi kamu harus ganti rute dan kunci pintu."), change: heat(14, "Obsession"), size: { fans: -1 } } } }),
    ],
  },
  {
    id: "forty-two-parcels", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Forty-Two Parcels", "Empat Puluh Dua Paket"), cast: tx("Your mail carrier, sweating", "Tukang posmu, keringatan"), expression: "Shocked",
    story: tx("Fans sent you 42 parcels. Thirty went to your PO box, but twelve came to your home, and you've never shared that address.", "Fans mengirimimu 42 paket. Tiga puluh ke PO box, tapi dua belas ke rumahmu, padahal alamatnya nggak pernah kamu sebar."),
    choices: [
      ch(tx("Donate the gifts", "Sumbangkan hadiahnya"), tx("You give everything to a shelter and post their thank-you card. Fans want to send gifts to the shelter too.", "Semuanya kamu berikan ke panti dan kartu ucapannya kamu posting. Fans jadi ingin mengirim ke panti itu juga."), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx("Open them on camera", "Unboxing di kamera"), tx("The video gets huge views. The next week, twice as many parcels arrive at your home.", "Views videonya meledak. Minggu depannya, paket yang datang ke rumahmu dua kali lebih banyak."), { change: heat(8, "Obsession"), size: { fans: 2 } }),
    ],
  },

  // Burnout (6)
  {
    id: "posting-streak", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("The 30-Day Streak", "Streak 30 Hari"), cast: tx("Your streak counter, glowing", "Penghitung streak-mu, menyala"), expression: "Upset",
    story: tx("You've posted every day for 30 days. It's 2 a.m., you have no ideas left, and today's post still isn't done.", "Kamu sudah posting 30 hari berturut-turut. Sekarang jam 2 pagi, idemu habis, dan post hari ini belum ada."),
    choices: [
      ch(tx("Skip it and sleep", "Lewatkan, lalu tidur"), tx("You lose the streak but get nine hours of sleep. Some fans worry about you and a few leave.", "Streak-mu putus, tapi kamu tidur sembilan jam. Sebagian fans khawatir dan beberapa pergi."), { change: { heat: -6 }, size: { fans: -1 } }),
      ch(tx("Post something anyway", "Tetap posting"), tx("You post a blurry 2 a.m. selfie and people relate to it. The streak goes on, but you're even more tired.", "Kamu posting selfie buram jam 2 pagi dan banyak yang relate. Streak-nya lanjut, tapi kamu makin capek."), { change: heat(8, "Burnout"), size: { fans: 1 } }),
    ],
  },
  {
    id: "caption-fog", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Too Tired to Write", "Terlalu Capek Buat Nulis"), cast: tx("Your keyboard", "Keyboard-mu"), expression: "Shocked",
    story: tx("You were so tired that you posted with the caption \"asdfgh\" and don't remember it. It already has 900 likes.", "Saking capeknya, kamu posting dengan caption \"asdfgh\" dan nggak ingat. Like-nya sudah 900."),
    choices: [
      ch(tx("Delete it", "Hapus"), tx("You delete it before it spreads further, and only a few people ask where it went.", "Kamu hapus sebelum makin menyebar, dan cuma sedikit yang bertanya."), {}),
      ch(tx("Say it's art", "Bilang itu seni"), tx("People decide \"asdfgh\" is deep, and one of them gets it as a tattoo. You really need some sleep.", "Orang menganggap \"asdfgh\" itu dalam banget, dan ada yang menjadikannya tato. Kamu benar-benar butuh tidur."), { change: heat(4, "Burnout"), rolled: { bad: { outcome: tx("People think it's a cry for help and ask if you're safe. Some leave because it worries them too much.", "Orang mengira kamu minta tolong dan bertanya apa kamu aman. Sebagian pergi karena nggak tega."), change: heat(6, "Burnout"), size: { fans: -1, haters: 1 } } }, size: { fans: 2 } }),
    ],
  },
  {
    id: "asleep-on-camera", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Asleep on Camera", "Ketiduran di Kamera"), cast: tx("A ring light, still on", "Ring light yang masih menyala"), expression: "Upset", reactsTo: ["content:livestream", "content:short-video"],
    story: tx("You fell asleep while filming and the video was posted anyway: forty minutes of you snoring, with automatic captions.", "Kamu ketiduran saat rekaman dan videonya tetap terunggah: empat puluh menit kamu ngorok, lengkap dengan subtitle otomatis."),
    choices: [
      ch(tx("Laugh about it", "Tertawakan saja"), tx("You laugh along and pin the funniest comment. Some people now play your snoring to fall asleep.", "Kamu ikut ketawa dan menyematkan komentar yang paling lucu. Sekarang ada yang memutar suara ngorokmu buat pengantar tidur."), { size: { fans: 1 } }),
      ch(tx("Say it was planned", "Bilang itu direncanakan"), tx("You call it an ASMR experiment, but nobody believes you because you mumble \"mom, five more minutes\".", "Kamu bilang itu eksperimen ASMR, tapi nggak ada yang percaya karena kamu mengigau \"lima menit lagi, Bu\"."), { change: heat(4, "Burnout"), size: { haters: 1 } }),
    ],
  },
  {
    id: "overbooked", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Three Shoots, One Afternoon", "Tiga Syuting, Satu Siang"), cast: tx("Your calendar, red", "Kalendermu, merah semua"), expression: "Upset",
    story: tx("You accidentally promised three brands the same two o'clock shoot, and all three have already set up.", "Kamu nggak sengaja menjanjikan jam dua ke tiga brand, dan ketiganya sudah siap syuting."),
    choices: [
      ch(tx("Do all three", "Kerjakan semuanya"), tx("You finish all three, exhausted. In the last photos you're accidentally holding the first brand's drink.", "Ketiganya selesai, tapi kamu capek banget. Di foto terakhir kamu nggak sengaja memegang minuman brand pertama."), { change: { money: 60, heat: 10, trouble: "Burnout" } }),
      ch(tx("Cancel two", "Batalkan dua"), tx("One brand understands. The other posts a photo of an empty chair with your name on it to complain.", "Satu brand maklum. Yang satu lagi posting foto kursi kosong dengan namamu buat protes."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "3am-comments", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Reading Every Comment at 3 a.m.", "Baca Semua Komentar Jam 3 Pagi"), cast: tx("Your own face, lit by your phone", "Mukamu sendiri, disinari layar HP"), expression: "Upset",
    story: tx("It's 3 a.m. and you've read every mean comment about you. One says your laugh sounds like a door, and it's stuck in your head.", "Jam 3 pagi dan kamu sudah membaca semua komentar jahat. Ada yang bilang ketawamu kayak pintu, dan itu terus kepikiran."),
    choices: [
      ch(tx("Put your phone away", "Taruh HP-nya"), tx("It takes a few tries, but you fall asleep. In the morning the comments bother you less.", "Butuh beberapa kali coba, tapi akhirnya kamu tidur. Paginya komentar itu nggak terlalu mengganggu lagi."), { change: { heat: -4 } }),
      ch(tx("Reply to every hater", "Balas semua haters"), tx("You argue with haters until 5 a.m. and win some, but it wears you out and makes more people angry.", "Kamu debat dengan haters sampai jam 5 pagi dan menang beberapa, tapi kamu capek dan makin banyak yang marah."), { change: heat(8, "Burnout"), size: { haters: 2 } }),
    ],
  },
  {
    id: "friend-intervention", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Your Friends Are Worried", "Teman-temanmu Khawatir"), cast: tx("Three friends and a slideshow", "Tiga teman dan satu presentasi"), expression: "Upset",
    story: tx("Your friends think you're always on your phone. They made a slideshow about it to convince you to rest.", "Teman-temanmu merasa kamu main HP terus. Mereka sampai bikin presentasi supaya kamu mau istirahat."),
    choices: [
      ch(tx("Take a day off", "Libur sehari"), tx("You spend the evening playing cards with them and feel better. A few fans think you've quit.", "Kamu main kartu bareng mereka sampai malam dan merasa lebih baik. Beberapa fans mengira kamu berhenti."), { change: { heat: -10 }, size: { fans: -1 } }),
      ch(tx("Promise to rest later", "Janji istirahat nanti"), tx("They show you a slide of every time you've promised that before. You post it, and people relate.", "Mereka menunjukkan slide berisi semua janjimu yang dulu-dulu. Kamu posting, dan banyak yang relate."), { change: heat(6, "Burnout"), size: { fans: 1 } }),
    ],
  },
];

// ── Event stories: 3 beats each, one after another (approved Dec 14) ──

const STORIES: GameEvent[] = [
  // The Cursed Thrift Jacket
  {
    id: "jacket-1", category: "chance", mood: "opportunity", title: tx("A Jacket With a Warning", "Jaket dengan Peringatan"), cast: tx("A vintage jacket (story 1 of 3)", "Jaket vintage (cerita 1 dari 3)"), expression: "Delighted", niche: "Fashion", repeat: "once", reactsTo: ["risk:location", "trend:"],
    story: tx("You find a perfect vintage jacket at a thrift shop. A very old handwritten note in the pocket says \"do not photograph this jacket\".", "Kamu menemukan jaket vintage sempurna di toko thrift. Di sakunya ada catatan tua bertulisan tangan: \"jangan foto jaket ini\"."),
    choices: [
      ch(tx("Buy it, post it", "Beli, lalu posting"), tx("The photos look incredible, but your phone keeps changing the word \"jacket\" to \"return it\".", "Fotonya keren banget, tapi HP-mu terus mengubah kata \"jaket\" jadi \"kembalikan\"."), { change: { money: -20 }, size: { fans: 2 }, followUp: "jacket-2", followUpDays: 2, flag: "story:jacket" }),
      ch(tx("Leave it there", "Tinggalkan di toko"), tx("You hang it back up. When you look again from the door, the jacket has turned to face you.", "Kamu gantung lagi. Waktu kamu menengok dari pintu, jaketnya sudah berbalik menghadapmu."), {}),
    ],
  },
  {
    id: "jacket-2", category: "stat", title: tx("The Jacket Is Trending", "Jaketnya Trending"), cast: tx("The jacket, again (story 2 of 3)", "Jaket itu lagi (cerita 2 dari 3)"), expression: "Shocked",
    story: tx("Every photo you take in the jacket does well, but your ring light goes out whenever you take it off. The note you threw away is back in the pocket.", "Semua fotomu dengan jaket itu ramai, tapi ring light mati tiap kali kamu melepasnya. Catatan yang sudah kamu buang ada lagi di saku."),
    choices: [
      ch(tx("Keep wearing it", "Tetap pakai"), tx("Your posts keep doing well, so you wear the jacket all the time, even to sleep.", "Post-mu tetap ramai, jadi jaketnya kamu pakai terus, bahkan saat tidur."), { size: { fans: 2, haters: 1 }, followUp: "jacket-3", followUpDays: 2 }),
      ch(tx("Return the jacket", "Kembalikan jaketnya"), tx("The shop says they never sold you that jacket. They take it back anyway, holding it with tongs.", "Kata tokonya mereka nggak pernah menjual jaket itu. Tetap mereka terima, tapi dipegang pakai penjepit."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "jacket-3", category: "stat", trouble: "Obsession", title: tx("The Jacket's Original Owner", "Pemilik Asli Jaketnya"), cast: tx("A 90-year-old former model (story 3 of 3)", "Mantan model umur 90 tahun (cerita 3 dari 3)"), expression: "Delighted",
    story: tx("A 90-year-old former runway model messages you: \"That's my jacket. I'm not angry. I'd like one more photo shoot in it.\"", "Seorang mantan model runway berumur 90 tahun mengirim DM: \"Itu jaket saya. Saya nggak marah. Saya cuma ingin difoto sekali lagi memakainya.\""),
    choices: [
      ch(tx("Do the shoot together", "Foto bersama"), tx("She teaches you how to pose, and they're the best photos you've ever posted. Your ring light stops going out.", "Beliau mengajarimu berpose, dan itu foto terbaik yang pernah kamu posting. Ring light-mu nggak mati lagi."), { size: { fans: 3 }, flag: "story:jacket-done", feedPost: tx("Shot with the jacket's first owner. She taught me everything in 40 minutes 🖤", "Foto bareng pemilik pertama jaket ini. 40 menit sama beliau, gue belajar semuanya 🖤") }),
      ch(tx("Keep the jacket", "Simpan jaketnya"), tx("Her grandchildren find your account and are angry you refused. That afternoon your ring light dies for good.", "Cucu-cucunya menemukan akunmu dan marah karena kamu menolak. Sore itu ring light-mu mati total."), { change: heat(8, "Outrage"), size: { fans: 1, haters: 3 } }),
    ],
  },
  // Grandma Joins Flaunt
  {
    id: "grandma-1", category: "chance", mood: "comedy", title: tx("Grandma Made an Account", "Nenek Bikin Akun"), cast: tx("Your grandma (story 1 of 3)", "Nenekmu (cerita 1 dari 3)"), expression: "Shocked", repeat: "once", minTier: "Micro",
    story: tx("Your grandma joined Flaunt. She commented \"WHO IS THIS. CALL YOUR GRANDMOTHER\" on your best post, and it has 3,000 likes.", "Nenekmu gabung Flaunt. Dia komentar \"INI SIAPA. TELEPON NENEKMU\" di post terbaikmu, dan like-nya 3.000."),
    choices: [
      ch(tx("Introduce her to fans", "Kenalkan ke fans-mu"), tx("Your fans love her right away: \"she's the main character now sorry\".", "Fans-mu langsung suka: \"maaf ya sekarang tokoh utamanya nenek\"."), { size: { fans: 1 }, followUp: "grandma-2", followUpDays: 2, flag: "story:grandma" }),
      ch(tx("Pretend she's a stranger", "Pura-pura nggak kenal"), tx("She posts your baby photos to prove she's your grandma, including the ones in the bath.", "Nenek posting foto bayimu buat membuktikan dia nenekmu, termasuk yang lagi mandi."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "grandma-2", category: "stat", title: tx("Grandma Is Going Viral", "Nenek Viral"), cast: tx("Grandma, knitting (story 2 of 3)", "Nenek, lagi merajut (cerita 2 dari 3)"), expression: "Shocked",
    story: tx("A video of your grandma knitting got more likes in an hour than you got all month. She calls to ask who all these people are.", "Video Nenek merajut dapat lebih banyak like dalam sejam daripada kamu sebulan. Dia menelepon dan bertanya orang-orang ini siapa."),
    choices: [
      ch(tx("Collab with Grandma", "Collab dengan Nenek"), tx("You hold the yarn while she knits and fixes your collar. People find it adorable: \"protect her\".", "Kamu memegang benang sementara Nenek merajut dan membetulkan kerahmu. Orang-orang gemas: \"jaga nenek ini\"."), { size: { fans: 2 }, followUp: "grandma-3", followUpDays: 2 }),
      ch(tx("Compete with Grandma", "Saingi Nenek"), tx("You post your own knitting video. Your sweater comes out with three sleeves, and someone asks if you take orders.", "Kamu bikin video merajut sendiri. Sweater-mu jadinya berlengan tiga, dan ada yang tanya bisa pesan atau nggak."), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("People compare the two videos and yours looks bad. Even Grandma comments \"good try, sweetheart\".", "Orang membandingkan kedua video dan punyamu kalah jauh. Nenek sampai komentar \"sudah bagus kok, Cu\"."), size: { fans: -2, haters: 1 } } } }),
    ],
  },
  {
    id: "grandma-3", category: "stat", title: tx("Grandma Gets a Brand Deal", "Nenek Dapat Brand Deal"), cast: tx("Grandma and a yarn company (story 3 of 3)", "Nenek dan perusahaan benang (cerita 3 dari 3)"), expression: "Delighted",
    story: tx("A yarn brand offers Grandma more money than you've ever made. While live, she asks you to be her manager.", "Brand benang menawari Nenek bayaran yang belum pernah kamu dapat. Saat live, dia memintamu jadi manajernya."),
    choices: [
      ch(tx("Be her manager", "Jadi manajernya"), tx("You get the brand to pay her double. She gives you ten percent and a sweater, then buys herself a jet ski.", "Kamu berhasil membuat bayarannya jadi dua kali lipat. Nenek memberimu sepuluh persen dan sweater, lalu beli jet ski."), { change: { money: 80 }, size: { fans: 2 }, flag: "story:grandma-done", feedPost: tx("My grandma got a brand deal before me and honestly? deserved 🧶", "nenek gue dapet brand deal duluan dan jujur? emang pantes 🧶") }),
      ch(tx("Complain in a post", "Mengeluh di post"), tx("You post \"some people just have connections\". Everyone knows you mean your own grandmother, and they don't like it.", "Kamu posting \"enak ya kalau punya orang dalam\". Semua orang tahu maksudmu nenekmu sendiri, dan mereka nggak suka."), { change: heat(8, "Outrage"), size: { fans: -2, haters: 3 } }),
    ],
  },
];

// ── Stat-triggered (SD 9.7) ──────────────────────────────────

const STAT: GameEvent[] = [
  {
    id: "first-hater-wave", category: "stat", title: tx("Your First Hater Wave", "Gelombang Haters Pertama"), cast: tx("One hundred angry strangers", "Seratus orang asing yang marah"), expression: "Shocked",
    story: tx("You now have 100 haters. They argue and complain under your posts, but their comments still count as engagement.", "Haters-mu sekarang 100. Mereka ribut dan protes di post-mu, tapi komentar mereka tetap dihitung engagement."),
    choices: [
      ch(tx("Thank them for watching", "Ucapkan terima kasih"), tx("You thank them for watching all 40 of your videos. The post does well, which annoys them even more.", "Kamu berterima kasih karena mereka sudah nonton 40 videomu. Post-nya ramai, dan mereka makin kesal."), { size: { fans: 1, haters: 1 } }),
      ch(tx("Block them all", "Blokir semua"), tx("It takes a while, but your comments are quieter and a little more polite now.", "Butuh waktu, tapi kolom komentarmu sekarang lebih sepi dan sedikit lebih sopan."), { change: { heat: -3 }, size: { haters: -2 } }),
    ],
  },
  {
    id: "outnumbered", category: "stat", title: tx("More Haters Than Fans", "Haters Lebih Banyak dari Fans"), cast: tx("Your follower count, split", "Jumlah followers-mu, terbelah"), expression: "Upset",
    story: tx("You now have more haters than fans, and the gap is still growing. How do you want to handle it?", "Haters-mu sekarang lebih banyak dari fans, dan selisihnya masih melebar. Kamu mau bagaimana?"),
    choices: [
      ch(tx("Play the villain", "Jadi villain"), tx("Since they're all watching anyway, you start acting like the villain they think you are.", "Toh mereka nonton juga, jadi kamu mulai bersikap seperti villain yang mereka bayangkan."), { change: heat(6, "Outrage"), size: { haters: 2 }, flag: "arc:villain" }),
      ch(tx("Try winning people back", "Perbaiki nama baikmu"), tx("You post a simple, honest promise to do better, and some people believe you.", "Kamu posting janji sederhana untuk jadi lebih baik, dan sebagian orang percaya."), { change: { heat: -5 }, size: { fans: 1 }, flag: "arc:redemption", rolled: { bad: { outcome: tx("People make fun of your apology and it starts trending. Even your fans ask you to take it down.", "Permintaan maafmu diejek sampai trending. Fans-mu sendiri memintamu menghapusnya."), size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "getting-noticed", category: "stat", title: tx("People Are Noticing You", "Mulai Dilirik"), cast: tx("Strangers, whispering", "Orang asing, bisik-bisik"), expression: "Smug",
    story: tx("Your Heat just passed 25, so people who don't follow you are talking about you. It feels great, but more Heat brings trouble.", "Heat-mu baru lewat 25, jadi orang yang nggak follow kamu mulai membicarakanmu. Rasanya enak, tapi Heat yang naik terus bawa masalah."),
    choices: [
      ch(tx("Keep a low profile", "Kalem dulu"), tx("You post something harmless, a sandwich, and nobody finds anything to complain about.", "Kamu posting hal yang paling aman: roti lapis. Nggak ada yang protes."), { change: { heat: -4 } }),
      ch(tx("Enjoy the attention", "Nikmati perhatiannya"), tx("You post more of the same, and by evening they're discussing you in group chats you've never heard of.", "Kamu posting lagi hal yang sama, dan malamnya kamu sudah dibahas di grup chat yang nggak kamu kenal."), { change: heat(3, "Outrage"), size: { fans: 1 } }),
    ],
  },
  {
    id: "internet-circling", category: "stat", title: tx("Everyone Is Talking About You", "Semua Orang Membicarakanmu"), cast: tx("A swarm of quote-posts", "Serbuan quote post"), expression: "Shocked",
    story: tx("Your Heat just passed 75. Strangers are making videos about you and digging for more to use against you.", "Heat-mu baru lewat 75. Orang asing bikin video tentangmu dan mencari-cari kesalahanmu."),
    choices: [
      ch(tx("Stop posting briefly", "Berhenti posting dulu"), tx("You put your phone away and things calm down. A few fans move on to someone else's drama.", "Kamu simpan HP-mu dan suasana mereda. Beberapa fans pindah ke drama orang lain."), { change: { heat: -10 }, size: { fans: -1 } }),
      ch(tx("Add to the drama", "Panasin sekalian"), tx("You post just the word \"wow\", and by dinner there are four new videos about it.", "Kamu posting satu kata, \"wow\", dan sebelum makan malam sudah ada empat video baru yang membahasnya."), { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 } }),
    ],
  },
  {
    id: "fall-from-grace", category: "stat", title: tx("Your Reputation Dropped", "Reputasimu Turun"), cast: tx("The internet's verdict", "Vonis internet"), expression: "Upset",
    story: tx("People think worse of you than before. Some offers will disappear, and shadier ones will start showing up.", "Orang memandangmu lebih buruk dari sebelumnya. Beberapa tawaran akan hilang, dan yang mencurigakan mulai berdatangan."),
    choices: [
      ch(tx("Embrace the bad image", "Terima citra burukmu"), tx("You change your bio to \"yes, i'm the bad guy\", and more people take your word for it.", "Kamu ganti bio jadi \"iya, gue tokoh jahatnya\", dan makin banyak orang yang percaya."), { size: { haters: 1 } }),
      ch(tx("Post a heartfelt video", "Posting video dari hati"), tx("You talk for four minutes without blaming anyone, and the comments slowly turn kinder.", "Kamu bicara empat menit tanpa menyalahkan siapa pun, dan pelan-pelan komentarnya jadi lebih ramah."), { change: { heat: -5 }, size: { fans: 1 }, rolled: { bad: { outcome: tx("People see you fix your hair during the video and decide you're faking it.", "Orang melihatmu membetulkan rambut di video dan menganggapmu akting."), size: { haters: 2 } } } }),
    ],
  },
  {
    id: "redemption", category: "stat", title: tx("People Like You Again", "Orang Suka Lagi Sama Kamu"), cast: tx("A softer comment section", "Kolom komentar yang lebih lembut"), expression: "Delighted",
    story: tx("Your reputation has recovered, and people are being nice about you again: \"ok they've been good lately\".", "Reputasimu sudah pulih, dan orang mulai baik lagi: \"belakangan ini dia baik sih\"."),
    choices: [
      ch(tx("Celebrate quietly", "Rayakan diam-diam"), tx("You carry on as usual and don't bring it up, so other people do it for you.", "Kamu lanjut seperti biasa tanpa pamer, jadi malah orang lain yang memujimu."), { size: { fans: 1 } }),
      ch(tx("Post about your progress", "Posting soal perjalananmu"), tx("You put yourself a year ago next to yourself now, and people send it to friends who are trying to change too.", "Kamu menyandingkan dirimu setahun lalu dan sekarang, dan orang mengirimnya ke teman yang juga lagi berusaha berubah."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("People point out that you misbehaved only two weeks ago, so they don't believe you.", "Orang ingat kelakuan burukmu baru dua minggu lalu, jadi mereka nggak percaya."), size: { haters: 1 } } } }),
    ],
  },
  {
    id: "rich-and-tempted", category: "stat", trouble: "Legal", title: tx("A Shady Investment", "Investasi Mencurigakan"), cast: tx("Yin, with a slideshow", "Yin, dengan presentasi"), expression: "Smug",
    story: tx("Yin wants you to invest in a digital sock. He calls it a limited edition, but 40,000 were made, and his last slide just says TRUST ME.", "Yin mengajakmu investasi di kaus kaki digital. Katanya edisi terbatas, tapi jumlahnya 40.000, dan slide terakhirnya cuma PERCAYA DEH."),
    choices: [
      ch(tx("Invest in the sock", "Investasi di kaus kaki"), tx("The sock's price goes up 300%, and you sell in time to make a profit.", "Harga kaus kakinya naik 300%, dan kamu sempat menjualnya dengan untung."), { change: { money: 300 }, rolled: { bad: { outcome: tx("The sock is worth nothing by morning. The man who made it has run off, and the authorities want to talk to you.", "Besok paginya kaus kakinya nggak ada harganya. Pembuatnya kabur, dan pihak berwenang mau bicara denganmu."), change: { money: -100, heat: 12, trouble: "Legal" } }, unique: { outcome: tx("You lose the money, but the sock becomes a meme, and strangers on the street call out: \"it's the sock person!\"", "Uangmu hilang, tapi kaus kakinya jadi meme, dan orang di jalan suka teriak: \"eh, si kaus kaki!\""), change: { money: -100 }, size: { fans: 3 } } } }),
      ch(tx("Decline politely", "Tolak baik-baik"), tx("Yin says it's your loss, but Yang nods at you as if you chose well.", "Kata Yin kamu yang rugi, tapi Yang mengangguk seolah pilihanmu benar."), {}),
    ],
  },
  {
    id: "wholesome-call", category: "stat", title: tx("A Shelter Needs a Host", "Penampungan Hewan Butuh Host"), cast: tx("A local animal shelter", "Tempat penampungan hewan"), expression: "Happy",
    story: tx("An animal shelter asks you to host a charity livestream to help its puppies get adopted.", "Tempat penampungan hewan memintamu memandu livestream amal supaya anak-anak anjingnya diadopsi."),
    choices: [
      ch(tx("Host the stream", "Pandu livestream-nya"), tx("Nine puppies get adopted during the stream. One in a bow tie sleeps on your shoe for two hours: \"THE BOW TIE 😭🙏\"", "Sembilan anak anjing diadopsi selama livestream. Satu yang pakai dasi kupu-kupu tidur di sepatumu dua jam: \"DASINYA 😭🙏\""), { hiddenCost: true, change: { money: -30, heat: -5 }, size: { fans: 3 } }),
      ch(tx("Say you're too busy", "Bilang lagi sibuk"), tx("Someone else hosts the stream instead, and you watch it from home.", "Orang lain yang memandu, dan kamu menontonnya dari rumah."), {}),
    ],
  },
  {
    id: "hide-haters", category: "stat", title: tx("Hide From the Haters", "Sembunyi dari Haters"), cast: tx("A crowd outside, and a drone", "Kerumunan di luar, plus satu drone"), expression: "Shocked",
    story: tx("Your reputation is Infamous and your Heat is past 75. People are standing outside filming your window, and one has a drone.", "Reputasimu Tercela dan Heat-mu lewat 75. Orang-orang berdiri di luar merekam jendelamu, dan satu bawa drone."),
    choices: [
      ch(tx("Hide from them", "Sembunyi dari mereka"), tx("You can now slip away from the crowd in Action → Special.", "Sekarang kamu bisa kabur dari kerumunan lewat Action → Spesial."), { opensSpecial: "hide-from-haters" }),
      ch(tx("Go to the window", "Muncul di jendela"), tx("You wave at them from the window. The drone films it, and people think you're enjoying this.", "Kamu melambai dari jendela. Drone-nya merekam, dan orang mengira kamu menikmatinya."), { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },
];

// ── Meltdowns (SD 3.9): forced, one choice, the variant's loss ──

const meltdown = (id: string, trouble: TroubleType, title: string, story: string, share: { followers?: number; haters?: number; money?: number }, loss: string): GameEvent => ({
  id, category: "stat", trouble, title, cast: tx("The whole internet", "Seisi internet"), expression: "Shocked", sticky: true, story,
  choices: [ch(tx("Wait it out", "Tunggu sampai reda"), `${tx("The drama passes, and your Heat drops by 40.", "Dramanya reda, dan Heat-mu turun 40.")} ${loss}`, { change: { heat: -40 }, share })],
});

const MELTDOWNS: GameEvent[] = [
  meltdown("meltdown-ratio", "Outrage", tx("Launched Into Space", "Terlempar ke Luar Angkasa"), tx("Your Heat hit 100. The drama trends so hard that it launches you into space, where you stream to three viewers.", "Heat-mu mencapai 100. Dramanya trending sampai kamu terlempar ke luar angkasa, dan kamu live dari sana dengan tiga penonton."), { haters: 0.2 }, tx("Haters rise about 20%.", "Haters naik sekitar 20%.")),
  meltdown("meltdown-cancelled", "Outrage", tx("Canceled Week", "Seminggu Di-cancel"), tx("Your Heat hit 100. For a week, everything you post gets replies of \"who asked\", even from your mom, who thinks it's a greeting.", "Heat-mu mencapai 100. Selama seminggu semua post-mu dibalas \"siapa yang nanya\", bahkan oleh ibumu, yang mengira itu sapaan."), { followers: -0.12 }, tx("Followers fall about 12%.", "Followers turun sekitar 12%.")),
  meltdown("meltdown-pixel-jail", "Legal", tx("Pixel Jail", "Penjara Piksel"), tx("Your Heat hit 100. You spend the night in a tiny pixel jail cell, and your only viewer is a pigeon at the window.", "Heat-mu mencapai 100. Kamu semalaman di sel penjara piksel, dan penontonmu cuma seekor merpati di jendela."), { money: -0.25 }, tx("Money falls about 25%.", "Uang berkurang sekitar 25%.")),
  meltdown("meltdown-frozen", "Legal", tx("Account Frozen", "Akun Dibekukan"), tx("Your Heat hit 100. Flaunt locked your account until it's reviewed, and Dave, the only reviewer, is on vacation.", "Heat-mu mencapai 100. Akunmu dikunci sampai ditinjau, dan Pak Dedi, satu-satunya peninjau, lagi cuti."), { followers: -0.1 }, tx("Followers fall about 10%.", "Followers turun sekitar 10%.")),
  meltdown("meltdown-superfans", "Obsession", tx("The Superfan Squad", "Pasukan Superfan"), tx("Your Heat hit 100. Your superfans copy you so well that one of them runs your channel for a whole weekend.", "Heat-mu mencapai 100. Superfan-mu menirumu begitu mirip sampai satu orang mengelola akunmu selama akhir pekan."), { followers: -0.15 }, tx("Followers fall about 15%.", "Followers turun sekitar 15%.")),
  meltdown("meltdown-clone", "Obsession", tx("The Clone Account", "Akun Kloningan"), tx("Your Heat hit 100. A fan account copying you posts more and dresses better, and it takes some of your fans.", "Heat-mu mencapai 100. Akun fans yang menirumu lebih rajin posting dan lebih keren, jadi sebagian fans-mu pindah ke sana."), { followers: -0.1 }, tx("Followers fall about 10%.", "Followers turun sekitar 10%.")),
  meltdown("meltdown-nap", "Burnout", tx("The Nap of the Century", "Tidur Siang Abad Ini"), tx("Your Heat hit 100. You're so worn out that you fall asleep on stream for eleven hours, and the cat that sits on you becomes famous.", "Heat-mu mencapai 100. Saking capeknya kamu ketiduran saat live sebelas jam, dan kucing yang duduk di dadamu jadi terkenal."), { followers: -0.12 }, tx("Followers fall about 12%.", "Followers turun sekitar 12%.")),
  meltdown("meltdown-breakdown", "Burnout", tx("The Breakdown Stream", "Livestream Curhat Enam Jam"), tx("Your Heat hit 100. You're so worn out that you spend six hours on stream talking about one sandwich, and people quote it for weeks.", "Heat-mu mencapai 100. Saking capeknya kamu live enam jam membahas satu roti lapis, dan orang mengutipnya berminggu-minggu."), { haters: 0.15 }, tx("Haters rise about 15%.", "Haters naik sekitar 15%.")),
];

// ── Scheduled (SD 9.6, year 1) ───────────────────────────────

const SCHEDULED_EVENTS: GameEvent[] = [
  {
    id: "new-year", category: "scheduled", title: tx("New Year on Flaunt", "Tahun Baru di Flaunt"), cast: tx("Everyone's resolutions", "Resolusi semua orang"), expression: "Happy",
    story: tx("It's a new year, and everyone on Flaunt is posting resolutions. You could join in.", "Tahun baru, dan semua orang di Flaunt sibuk posting resolusi. Kamu juga bisa ikut."),
    choices: [
      ch(tx("Post your resolution", "Posting resolusimu"), tx("You promise to stop arguing in the comments. Someone says you can't do it, and you manage not to reply.", "Kamu janji nggak akan debat di komentar lagi. Ada yang bilang kamu nggak bakal bisa, dan kamu berhasil nggak membalas."), { size: { fans: 1 } }),
      ch(tx("Post a look back", "Posting kilas balik"), tx("Your fans enjoy the memories, and your haters find a year of things to make fun of.", "Fans-mu suka kenangannya, dan haters-mu dapat bahan ejekan setahun penuh."), { size: { fans: 2, haters: 1 } }),
    ],
  },
  {
    id: "spring-fashion-week", category: "scheduled", title: tx("Spring Fashion Week", "Pekan Mode Musim Semi"), cast: tx("Fashion people, sunglasses indoors", "Orang fashion, kacamata hitam di dalam ruangan"), expression: "Delighted", niche: "Fashion",
    story: tx("It's fashion week, and every fashion creator in town is outside the shows hoping to be photographed.", "Lagi pekan mode, dan semua kreator fashion berkumpul di luar gedung acara, berharap difoto."),
    choices: [
      ch(tx("Pose outside the shows", "Bergaya di luar gedung"), tx("You cross the same street nine times to be noticed, and six accounts photograph you.", "Kamu menyeberang jalan yang sama sembilan kali biar dilihat, dan enam akun memotretmu."), { size: { fans: 2 } }),
      ch(tx("Walk a show", "Jalan di runway"), tx("A producer needs a replacement model by four o'clock. You can now walk the runway in Action → Special.", "Seorang produser butuh model pengganti sebelum jam empat. Sekarang kamu bisa jalan di runway lewat Action → Spesial."), { opensSpecial: "runway-walk" }),
      ch(tx("Sneak into a show", "Menyusup ke dalam"), tx("You slip in behind a flower delivery and sit in the front row for eleven minutes before security walks you out on camera.", "Kamu masuk di belakang pengantar bunga dan duduk di barisan depan sebelas menit, lalu satpam menggiringmu keluar sambil direkam."), { change: heat(10, "Legal"), size: { fans: 3, haters: 1 }, rolled: { bad: { outcome: tx("Security catches you and uses the footage as a public training video.", "Satpam menangkapmu dan memposting rekamannya sebagai video pelatihan."), change: heat(14, "Legal"), size: { fans: -1, haters: 2 } } } }),
      ch(tx("Make fun of outfits", "Ejek semua outfit"), tx("Your roast is the most-watched video of the week, but everyone in it is now angry with you.", "Video ejekanmu paling banyak ditonton minggu ini, tapi semua yang outfit-nya kamu ejek sekarang marah."), { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "halloween", category: "scheduled", title: tx("Halloween", "Halloween"), cast: tx("The whole feed, in costume", "Seisi feed, pakai kostum"), expression: "Smug",
    story: tx("It's Halloween, and your whole feed is in costume. Everyone wants to know what you're doing.", "Halloween tiba, dan seisi feed-mu pakai kostum. Semua orang ingin tahu rencanamu."),
    choices: [
      ch(tx("Visit a children's hospital", "Kunjungi rumah sakit anak"), tx("You join a costume parade at the children's hospital, and a kid dressed as a doctor examines you. People find it touching.", "Kamu ikut parade kostum di rumah sakit anak, dan seorang anak berkostum dokter memeriksamu. Orang-orang terharu."), { change: { heat: -3 }, size: { fans: 2 }, requires: ["Beloved", "Relatable"] }),
      ch(tx("Wear a clever costume", "Kostum yang cerdas"), tx("You dress as the algorithm: you ignore people all night, then hug one at random. People get the joke.", "Kamu jadi algoritma: semalaman mengabaikan orang, lalu memeluk satu orang secara acak. Orang-orang paham lucunya."), { size: { fans: 1 } }),
      ch(tx("Wear an offensive costume", "Pakai kostum yang menyinggung"), tx("The costume offends people and makes the news. Three of your friends tell the reporter they warned you.", "Kostummu menyinggung orang dan masuk berita. Tiga temanmu bilang ke wartawan kalau mereka sudah melarang."), { change: heat(10, "Outrage"), size: { fans: 2, haters: 3 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "mega-sale", category: "scheduled", title: tx("Mega Sale Day", "Hari Diskon Besar"), cast: tx("Every shop, screaming", "Semua toko, teriak-teriak"), expression: "Shocked",
    story: tx("Every brand is having a big sale today, and you have 64 discount codes. You can post what you buy, or what people shouldn't buy.", "Semua brand lagi diskon besar hari ini, dan kamu punya 64 kode diskon. Kamu bisa posting belanjaanmu, atau barang yang nggak perlu dibeli."),
    choices: [
      ch(tx("Shop and post it", "Belanja, lalu posting"), tx("Your shopping video does great, but you spent real money on things you didn't need. You now own three lamps.", "Video belanjamu ramai, tapi uangmu habis buat barang yang nggak kamu butuhkan. Sekarang lampumu ada tiga."), { change: { money: -40 }, size: { fans: 2 } }),
      ch(tx("Post what you're skipping", "Posting yang nggak dibeli"), tx("You list things you're not buying today. Many people save it, but some own those things and are annoyed.", "Kamu menulis daftar barang yang nggak kamu beli. Banyak yang menyimpannya, tapi yang punya barangnya kesal."), { size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "gift-season", category: "scheduled", title: tx("Gift Season", "Musim Kado"), cast: tx("Sponsors with ribbons", "Sponsor berpita"), expression: "Delighted",
    story: tx("Brands and fans are sending you gifts, including a portrait of you made out of rice. You can thank people or give the gifts away.", "Brand dan fans mengirimimu kado, termasuk potretmu dari beras. Kamu bisa berterima kasih atau membagikannya ke orang lain."),
    choices: [
      ch(tx("Thank everyone on camera", "Berterima kasih di kamera"), tx("You read nine cards out loud before you get too emotional to go on. Your fans are touched.", "Kamu membacakan sembilan kartu sebelum terlalu terharu buat lanjut. Fans-mu tersentuh."), { size: { fans: 2 } }),
      ch(tx("Give the gifts away", "Bagikan kadonya"), tx("You give the brands' gifts to strangers on the street. The strangers are thrilled, but the brands are not.", "Kado dari brand kamu bagikan ke orang di jalan. Yang dapat senang banget, tapi pihak brand nggak."), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("You give the rice portrait away by mistake, and the fan who spent 60 hours making it sees the video.", "Potret berasnya ikut kamu bagikan tanpa sengaja, dan fans yang membuatnya selama 60 jam melihat videonya."), size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "new-years-eve", category: "scheduled", title: tx("New Year's Eve", "Malam Tahun Baru"), cast: tx("A countdown and too much glitter", "Hitung mundur dan terlalu banyak glitter"), expression: "Happy",
    story: tx("It's the last night of the year. You can count down with your fans on a stream or go to bed early.", "Malam terakhir tahun ini. Kamu bisa hitung mundur bareng fans di livestream atau tidur lebih awal."),
    choices: [
      ch(tx("Countdown stream", "Livestream hitung mundur"), tx("Thousands of people type \"happy new year\" at the same time, and the chat freezes for a minute.", "Ribuan orang mengetik \"happy new year\" bersamaan, dan chat-nya macet sebentar."), { change: heat(3, "Burnout"), size: { fans: 2 } }),
      ch(tx("Log off early", "Log out lebih awal"), tx("The fireworks wake you for a minute, then you sleep through the night and feel rested.", "Kembang api membangunkanmu sebentar, lalu kamu tidur nyenyak sampai pagi."), { change: { heat: -6 } }),
    ],
  },
];


// ── Big money, big risk (Milestone 5, decided Dec 14: event money depends on the event) ──
const BIG_MONEY: GameEvent[] = [
  {
    id: "the-family-offer", category: "chance", mood: "trouble", trouble: "Legal", title: tx("An Offer From the Family", "Tawaran dari Keluarga"), cast: tx("Two men in very nice suits", "Dua pria berjas rapi"), expression: "Shocked", minTier: "Rising", repeat: "once",
    story: tx("Two men in expensive suits sit down at your table. \"Our family admires your work. Here is $10,000. Someday, we may ask a small favor.\"", "Dua pria berjas mahal duduk di mejamu. \"Keluarga kami mengagumi karya Anda. Ini $10.000. Suatu hari nanti, mungkin kami minta tolong sedikit.\""),
    choices: [
      ch(tx("Take the money", "Terima uangnya"), tx("They hand you $10,000 in cash and write your name in a little book, so you owe them a favor now.", "Mereka memberimu $10.000 tunai dan menulis namamu di buku kecil, jadi sekarang kamu berutang budi."), { change: { money: 10_000, heat: 12, trouble: "Legal" }, flag: "owes:family", followUp: "family-favour", followUpDays: 14 }),
      ch(tx("Decline politely", "Tolak baik-baik"), tx("They smile, pay for your coffee and leave you a card with a phone number.", "Mereka tersenyum, membayar kopimu, dan meninggalkan kartu berisi nomor telepon."), {}),
    ],
  },
  {
    id: "family-favour", category: "stat", trouble: "Legal", title: tx("The Family Calls In the Favor", "Keluarga Menagih Janji"), cast: tx("The same two suits, less friendly", "Dua jas yang sama, kurang ramah"), expression: "Upset",
    story: tx("The two men are back for their favor: \"Promote our cousin's restaurant. Every day. Or return the gift, with interest.\"", "Dua pria itu kembali menagih janji: \"Promosikan restoran sepupu kami. Setiap hari. Atau kembalikan hadiahnya, dengan bunga.\""),
    choices: [
      ch(tx("Promote the restaurant", "Promosikan restorannya"), tx("You keep posting about their restaurant, which is always empty but somehow rich. Your followers are getting suspicious.", "Kamu terus memposting restorannya, yang selalu kosong tapi entah kenapa banyak uang. Followers-mu mulai curiga."), { change: { heat: 20, trouble: "Legal" }, size: { haters: 2 } }),
      ch(tx("Repay with interest", "Kembalikan dengan bunga"), tx("You pay back $15,000. They count it twice, shake your hand, and you don't owe them anything anymore.", "Kamu membayar $15.000. Mereka menghitungnya dua kali, menjabat tanganmu, dan utangmu selesai."), { change: { money: -15_000 } }),
    ],
  },
  {
    id: "mystery-brand", category: "chance", mood: "opportunity", title: tx("A Brand With No Website", "Brand Tanpa Website"), cast: tx("A rep who won't say the brand's name", "Perwakilan yang nggak mau menyebut nama brand"), expression: "Smug", minTier: "Rising", repeat: "season",
    story: tx("A brand with no website and no products offers you a lot of money for a \"long-term partnership\". The contract is one line long.", "Brand tanpa website dan tanpa produk menawarimu banyak uang untuk \"kerja sama jangka panjang\". Kontraknya cuma satu baris."),
    choices: [
      ch(tx("Sign the contract", "Tanda tangani kontraknya"), tx("You sign, and money lands in your account within the hour. You still don't know what the brand sells.", "Kamu tanda tangan, dan belum sejam uangnya sudah masuk. Kamu masih nggak tahu brand itu jual apa."), { moneyRange: [100, 50_000], change: { heat: 8, trouble: "Legal" } }),
      ch(tx("Ask what they sell", "Tanya mereka jual apa"), tx("The caller goes quiet, asks \"Who told you we sell things?\" and hangs up. The deal is off.", "Orangnya diam, bertanya \"Siapa yang bilang kami jualan?\", lalu menutup telepon. Tawarannya batal."), {}),
    ],
  },
  {
    id: "double-or-nothing", category: "chance", mood: "trouble", trouble: "Legal", title: tx("The Double-or-Nothing Sponsor", "Sponsor Untung-Buntung"), cast: tx("A sponsor with a very shiny coin", "Sponsor dengan koin mengilap"), expression: "Shocked", minTier: "Influencer", repeat: "season",
    story: tx("A sponsor wants to flip a coin live on your stream. If you win, they pay you. If you lose, you pay them.", "Sebuah sponsor mau lempar koin saat kamu live. Kalau kamu menang, mereka bayar kamu. Kalau kalah, kamu yang bayar."),
    choices: [
      ch(tx("Flip the coin", "Lempar koinnya"), tx("The coin goes up while your whole chat waits to see how it lands.", "Koinnya dilempar, dan seluruh chat menunggu hasilnya."), { moneyRange: [-10_000, 10_000], change: { heat: 6, trouble: "Legal" }, size: { fans: 1 } }),
      ch(tx("Turn it down", "Tolak"), tx("Your chat boos you for not playing, but your money is safe.", "Chat menyorakimu karena nggak ikut, tapi uangmu aman."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "coin-launch", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Launch Your Own Coin", "Luncurkan Koinmu Sendiri"), cast: tx("Yin, with a laptop covered in stickers", "Yin, laptopnya penuh stiker"), expression: "Smug", minTier: "Rising", bands: ["Controversial", "Infamous"], repeat: "season",
    story: tx("Yin wants to launch a digital coin with your face on it and says it can't lose. Behind him, Yang shakes his head to warn you.", "Yin mau meluncurkan koin digital bergambar wajahmu dan bilang nggak mungkin rugi. Di belakangnya, Yang menggeleng memperingatkanmu."),
    choices: [
      ch(tx("Launch the coin", "Luncurkan koinnya"), tx("The coin is on sale, and strangers are arguing about how much it's worth.", "Koinnya sudah dijual, dan orang asing ribut soal harganya."), { moneyRange: [-5_000, 20_000], change: { heat: 12, trouble: "Legal" }, size: { haters: 2 } }),
      ch(tx("Listen to Yang", "Ikuti Yang, tolak"), tx("You turn it down and Yang nods. Yin starts planning a coin with his own face instead.", "Kamu menolak dan Yang mengangguk. Yin mulai merancang koin dengan wajahnya sendiri."), {}),
    ],
  },
];

export const EVENT_LIBRARY: GameEvent[] = [...BIG_MONEY, ...OPPORTUNITY, ...TROUBLE, ...STORIES, ...STAT, ...MELTDOWNS, ...SCHEDULED_EVENTS];
