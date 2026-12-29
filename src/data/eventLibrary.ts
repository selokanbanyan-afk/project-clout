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
    story: tx("A thrift store is selling a designer jacket for $4. It's worth twenty times that, and the cashier has no idea.", "Kamu menemukan jaket desainer berlabel $4 di toko barang bekas. Harga aslinya dua puluh kali lipat, dan kasirnya tidak tahu."), reactsTo: ["risk:location", "trend:"],
    choices: [
      ch(tx("Post the find", "Posting temuanmu"), tx("Your comments turn into a line of people asking for the store's address. \"FOUR DOLLARS?? i paid $4 for a coffee this morning 😭\"", "Kolom komentarmu penuh orang yang meminta alamat tokonya. \"EMPAT DOLAR?? tadi pagi gue beli kopi segitu 😭\""), { size: { fans: 2 } }),
      ch(tx("Resell it quietly", "Jual lagi diam-diam"), tx("You make $60. Then a thrift account finds your listing: \"so people like you are why there's nothing left\".", "Kamu untung $60 dari jaket itu. Lalu sebuah akun thrift menemukan iklanmu: \"oh ini toh orangnya yang bikin barang bagus selalu habis\"."), { change: { money: 60 }, size: { haters: 1 } }),
    ],
  },
  {
    id: "pigeon-supermodel", category: "chance", mood: "comedy", title: tx("A Pigeon in Your Photo", "Ada Merpati di Fotomu"), cast: tx("One extremely confident pigeon", "Seekor merpati yang sangat percaya diri"), expression: "Shocked",
    story: tx("A pigeon walks through your shoot like a runway model. In the photo, it looks better than you.", "Seekor merpati lewat di tengah sesi fotomu dengan gaya model runway. Di hasil fotonya, dia lebih fotogenik darimu."), reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch(tx("Post the pigeon photo", "Posting foto merpatinya"), tx("The photo takes off, and nobody mentions you. The top comment is \"pigeon ate and left no crumbs\".", "Fotonya ramai, tapi tidak ada yang membahasmu. Komentar teratas: \"merpatinya slay banget pls\"."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The pigeon gets its own fan account, and some of your fans move there. \"sorry i'm only here for the bird\".", "Merpati itu punya akun fans sendiri, dan sebagian fans-mu pindah ke sana. \"maaf ya aku ke sini cuma demi burungnya\"."), size: { fans: -1 } }, unique: { outcome: tx("The pigeon is your mascot now. Every post gets the same question: \"is bird coming back??\"", "Merpati itu sekarang jadi maskotmu. Di setiap post, pertanyaannya sama: \"burungnya kapan muncul lagi??\""), size: { fans: 3 }, flag: "mascot:pigeon" } } }),
      ch(tx("Crop the pigeon out", "Potong merpatinya dari foto"), tx("You post the photo with just you in it. Someone still asks about the feather on your shoulder.", "Kamu memposting foto tanpa merpatinya. Tetap saja ada yang bertanya itu bulu apa di bahumu."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "accidental-flashmob", category: "chance", mood: "comedy", title: tx("Accidental Flash Mob", "Flash Mob Tidak Sengaja"), cast: tx("Forty strangers with a speaker", "Empat puluh orang asing dan satu speaker"), expression: "Shocked",
    story: tx("You're dancing for a video when someone turns on a speaker. Now forty strangers are dancing with you, and a bus can't get through.", "Kamu sedang menari untuk video ketika seseorang menyalakan speaker. Sekarang empat puluh orang ikut menari, dan sebuah bus tidak bisa lewat."), reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch(tx("Lead the dance", "Pimpin tariannya"), tx("The video takes off: \"not the bus just STOPPING 💀\". The driver is filming too, for a complaint.", "Videonya ramai: \"busnya sampe BERHENTI dong 💀\". Sopir busnya juga merekam, untuk bukti laporan."), { change: heat(4, "Legal"), size: { fans: 2 }, rolled: { bad: { outcome: tx("Someone in your crowd dances into a fruit stall, and you get blamed. The top comment is \"justice for the mangoes\".", "Seseorang yang ikut menari menabrak lapak buah, dan kamu yang disalahkan. Komentar teratas: \"keadilan untuk mangga-mangga itu\"."), change: heat(8, "Legal"), size: { fans: -1, haters: 1 } } } }),
      ch(tx("Slip away", "Pergi diam-diam"), tx("You slip out through the back row. The crowd keeps dancing without you.", "Kamu menyelinap pergi lewat barisan belakang. Mereka tetap menari tanpamu."), {}),
    ],
  },
  {
    id: "tiny-duet", category: "chance", mood: "opportunity", title: tx("A 12-Follower Account Duets You", "Diajak Duet Akun 12 Followers"), cast: tx("A very small, very earnest creator", "Kreator kecil yang sangat tulus"), expression: "Happy",
    story: tx("An account with 12 followers makes a duet of your post, and they clearly practiced. People are waiting to see what you do.", "Akun dengan 12 followers membuat duet dengan post-mu, dan kelihatan sekali dia sudah lama berlatih. Orang-orang menunggu reaksimu."), reactsTo: ["content:short-video", "content:photo"],
    choices: [
      ch(tx("Duet them back", "Balas dengan duet"), tx("Your duet takes them from 12 followers to 3,000. Some of them follow you too. \"protect this kid at all costs\"", "Duetmu menaikkan followers-nya dari 12 menjadi 3.000, dan sebagian ikut mengikutimu. \"tolong jaga anak ini baik-baik 😭\""), { size: { fans: 2 } }),
      ch(tx("Ignore the duet", "Abaikan duetnya"), tx("Someone posts \"they saw it and ignored it 💀\". It gets more likes than your last three posts.", "Seseorang memposting \"dilihat doang, nggak dibales 💀\". Likes-nya lebih banyak dari tiga post terakhirmu."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "wrong-package", category: "chance", mood: "comedy", title: tx("The Wrong Package", "Paket Salah Alamat"), cast: tx("A courier on stop 94 of 120", "Kurir di alamat ke-94 dari 120"), expression: "Smug",
    story: tx("A courier leaves you a box with an outfit from a brand, but the label says {rival.handle}. The size is yours.", "Kurir mengantar paket baju dari sebuah brand ke rumahmu, padahal di labelnya tertulis {rival.handle}. Ukurannya pas untukmu."), niche: "Fashion",
    choices: [
      ch(tx("Wear and post it", "Pakai dan posting"), tx("You post the outfit before {rival.she} knows it's missing. Half the comments say \"iconic\", the other half say \"theft\".", "Kamu memposting baju itu sebelum {rival} sadar paketnya hilang. Separuh komentar bilang \"ikonik\", separuhnya lagi \"itu nyolong namanya\"."), { change: heat(6, "Outrage"), size: { fans: 2, haters: 1 } }),
      ch(tx("Send it to {rival}", "Kirim ke {rival}"), tx("{rival.She} thanks the courier in a post and doesn't mention you. Your fans notice, and they take your side.", "{rival} berterima kasih kepada kurirnya di sebuah post, tapi tidak menyebutmu. Fans-mu menyadarinya dan membelamu."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "called-it", category: "chance", mood: "opportunity", title: tx("You Called It", "Tebakanmu Benar"), cast: tx("Your old post, looking wise", "Post lamamu, mendadak terlihat bijak"), expression: "Smug",
    story: tx("A trend you joined last week is suddenly huge. Someone finds your old post and tells everyone you got there first.", "Tren yang kamu ikuti minggu lalu mendadak meledak. Seseorang menemukan post lamamu dan memberi tahu semua orang bahwa kamu lebih dulu."), reactsTo: ["trend:"],
    choices: [
      ch(tx("Told you so", "Aku bilang juga apa"), tx("You share your old post again, and most people are impressed. The rest say \"it was one post\".", "Kamu membagikan lagi post lamamu, dan kebanyakan orang kagum. Sisanya bilang \"baru juga satu post\"."), { size: { fans: 2, haters: 1 } }),
      ch(tx("I just got lucky", "Aku cuma beruntung, kok"), tx("You say you got lucky. People like that more than the trend, and a few of them follow you for it.", "Kamu bilang kamu cuma beruntung. Orang-orang lebih suka jawaban itu daripada trennya, dan beberapa mulai mengikutimu."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "ironic-ugly", category: "chance", mood: "comedy", title: tx("They Think Your Outfit Is a Joke", "Outfit-mu Dikira Bercanda"), cast: tx("The comment section, applauding", "Kolom komentar yang bertepuk tangan"), expression: "Shocked",
    story: tx("Your new outfit goes viral, and everyone thinks it's a joke: \"the commitment to the bit 😭\". You were serious.", "Outfit barumu viral karena semua orang mengira kamu bercanda: \"totalitas banget ngelawaknya 😭\". Padahal kamu serius."), niche: "Fashion", reactsTo: ["content:photo"],
    choices: [
      ch(tx("Pretend you were joking", "Pura-pura memang bercanda"), tx("You start a series called Ugly Outfits, and people love it. Episode two is your favorite sweater.", "Kamu memulai seri \"Outfit Jelek\", dan orang-orang menyukainya. Episode kedua menampilkan sweter kesayanganmu."), { size: { fans: 2, haters: 1 } }),
      ch(tx("I was serious!", "Aku serius!"), tx("You post a video explaining the outfit. It gets more views than the outfit did: \"oh no. oh babe. no.\"", "Kamu memposting video penjelasan soal outfit itu. Penontonnya malah lebih banyak: \"ya ampun. kak. jangan.\""), { size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "mirror-crack", category: "chance", mood: "comedy", title: tx("The Mirror Cracked", "Cerminnya Retak"), cast: tx("A mirror, in eleven pieces", "Sebuah cermin yang jadi sebelas keping"), expression: "Shocked",
    story: tx("Your mirror cracks during a selfie, right across your face. That's bad luck, but it's also your best photo ever.", "Cerminmu retak saat kamu selfie, tepat di bagian wajah. Katanya itu pertanda sial, padahal itu foto terbaikmu selama ini."), reactsTo: ["content:photo"],
    choices: [
      ch(tx("Post the cracked selfie", "Posting selfie retaknya"), tx("Everyone loves the crack: \"bad luck never looked this good\". A few people tell you to throw salt over your shoulder.", "Semua orang suka retakannya: \"sialnya cakep banget sih\". Beberapa menyuruhmu menabur garam untuk menolak sial."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("Your next three posts flop, and some fans leave. The comments blame the mirror: \"told u. seven years.\"", "Tiga post-mu berikutnya sepi, dan sebagian fans pergi. Kata komentar, ini gara-gara cerminnya: \"kan udah dibilang. sial tujuh tahun.\""), size: { fans: -1 } } } }),
      ch(tx("Buy a new mirror", "Beli cermin baru"), tx("You throw out the cracked mirror and spend $30 on a new one. No bad luck follows.", "Kamu membuang cermin yang retak dan membeli yang baru seharga $30. Ternyata tidak ada sial yang datang."), { change: { money: -30 } }),
    ],
  },
  {
    id: "fashion-student", category: "chance", mood: "opportunity", title: tx("A Fashion Student Needs a Model", "Mahasiswa Mode Butuh Model"), cast: tx("A design student, awake since Tuesday", "Mahasiswa desain yang belum tidur sejak Selasa"), expression: "Happy",
    story: tx("A fashion student's final show is tomorrow, and their model just quit. They want you to wear the outfit. It's mostly zip ties.", "Peragaan tugas akhir seorang mahasiswa mode digelar besok, tapi modelnya baru saja mundur. Dia ingin kamu memakai bajunya, yang hampir semuanya terbuat dari kabel ties."), niche: "Fashion",
    choices: [
      ch(tx("Model for them", "Jadi modelnya"), tx("You pay $20 for the taxi and rustle with every step. You look incredible, and by evening the photos are everywhere.", "Kamu membayar taksi $20, dan bajunya berbunyi di setiap langkah. Kamu tampil memukau, dan malamnya fotomu sudah ada di mana-mana."), { hiddenCost: true, change: { money: -20 }, size: { fans: 2 }, rolled: { bad: { outcome: tx("A zip tie snaps on the runway, and part of the outfit falls off: \"the outfit clocked out early 💀\".", "Satu kabel ties putus di runway, dan sebagian bajumu lepas: \"bajunya pulang duluan 💀\"."), size: { haters: 2 } }, unique: { outcome: tx("The student wins a national prize and names you in every interview.", "Mahasiswa itu memenangkan penghargaan nasional. Di setiap wawancara, dia menyebut namamu."), size: { fans: 3 }, flag: "friend:designer" } } }),
      ch(tx("Sorry, I can't", "Maaf, aku tidak bisa"), tx("The student finds another model that evening. That model ends up in a magazine.", "Malam itu juga mahasiswa itu menemukan model lain. Model itu akhirnya masuk majalah."), {}),
    ],
  },
  {
    id: "laundromat-runway", category: "chance", mood: "comedy", title: tx("Runway at the Laundromat", "Catwalk di Tempat Laundry"), cast: tx("Three aunties with opinions", "Tiga ibu-ibu yang banyak pendapat"), expression: "Smug",
    story: tx("You're filming a runway walk at the laundromat. Three aunties waiting for their dryers start scoring you out loud.", "Kamu sedang merekam gaya catwalk di tempat laundry. Tiga ibu-ibu yang menunggu cucian mulai memberimu nilai, dan suara mereka keras."), reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch(tx("Let them judge", "Biarkan mereka menilaimu"), tx("You get a 4, a 6 and \"put a jacket on\". The third auntie is now the star of your comments.", "Kamu mendapat nilai 4, 6, dan \"pakai jaket, Nak, nanti masuk angin\". Sekarang ibu ketiga jadi bintang di kolom komentarmu."), { size: { fans: 2 } }),
      ch(tx("No scores, please", "Tolong jangan dinilai, Bu"), tx("They film you saying it. Their video does better than yours: \"who says no to three aunties\".", "Ucapanmu mereka rekam. Video mereka lebih ramai dari videomu: \"kok tega sih sama ibu-ibu\"."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "rain-shoot", category: "chance", mood: "opportunity", title: tx("Rain on the Shoot", "Kehujanan Saat Pemotretan"), cast: tx("One cloud, directly above you", "Satu awan, tepat di atasmu"), expression: "Upset",
    story: tx("It starts pouring just as you're ready to shoot, and everyone runs inside. The street is empty, the light is perfect, and you have no umbrella.", "Hujan deras turun tepat saat kamu siap difoto, dan semua orang berteduh. Jalanannya kosong, cahayanya sempurna, dan kamu tidak punya payung."), reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch(tx("Shoot in the rain", "Tetap foto sambil hujan-hujanan"), tx("You get soaked, and the photos are stunning: \"this looks like the last scene of a movie\".", "Kamu basah kuyup, dan fotonya memukau: \"ini kayak adegan terakhir film\"."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The rain costs you an outfit and a $40 phone repair. Every photo looks like the inside of a washing machine.", "Bajumu rusak kena hujan, dan servis HP-mu $40. Semua fotonya seperti diambil dari dalam mesin cuci."), change: { money: -40 }, size: { fans: -1 } } } }),
      ch(tx("Cancel the shoot", "Batalkan pemotretannya"), tx("You wait out the rain at a bus stop. You have no photos and a very dry outfit.", "Kamu berteduh di halte sampai hujan reda. Fotonya tidak ada, tapi bajumu kering sekali."), {}),
    ],
  },
  {
    id: "creator-dinner", category: "chance", mood: "opportunity", title: tx("Invited to a Creator Dinner", "Diundang Makan Malam Kreator"), cast: tx("Twelve creators and one ring light", "Dua belas kreator dan satu ring light"), expression: "Delighted", minTier: "Micro",
    story: tx("You're invited to dinner with twelve big creators. Everyone is filming everyone, and the food is foam.", "Kamu diundang makan malam bersama dua belas kreator besar. Semuanya sibuk saling merekam, dan makanannya cuma busa."),
    choices: [
      ch(tx("Go and network", "Datang dan berkenalan"), tx("You spend $40 on foam and leave with new fans. You buy a burger on the way home.", "Kamu membayar $40 untuk makan busa dan pulang membawa fans baru. Di jalan pulang, kamu membeli burger."), { hiddenCost: true, change: { money: -40 }, size: { fans: 2 }, rolled: { bad: { outcome: tx("You pay $40 for dinner and spill it on a big creator. The clip is called \"who invited them 💀\".", "Kamu membayar $40 untuk makan malam, lalu menumpahkannya ke seorang kreator besar. Judul klipnya \"siapa yang ngundang dia 💀\"."), change: { money: -40 }, size: { fans: -1, haters: 2 } } } }),
      ch(tx("I'd rather stay home", "Aku di rumah saja"), tx("You eat noodles in bed and watch everyone's stories from the dinner.", "Kamu makan mi di kasur sambil menonton story mereka dari makan malam itu."), {}),
    ],
  },
  {
    id: "laugh-sound", category: "chance", mood: "comedy", title: tx("Your Laugh Became a Sound", "Tawamu Jadi Sound"), cast: tx("Fourteen thousand strangers", "Empat belas ribu orang asing"), expression: "Shocked",
    story: tx("Someone pulls your ugliest laugh from an old video, and now it's a trending sound. Fourteen thousand strangers are using it.", "Seseorang mengambil tawa terjelekmu dari video lama, dan sekarang tawa itu jadi sound yang sedang tren. Sudah empat belas ribu orang memakainya."), reactsTo: ["content:short-video"],
    choices: [
      ch(tx("That's my laugh!", "Itu tawaku!"), tx("People come to check if you're real, and a lot of them stay. \"WAIT that's a real person??\"", "Orang-orang datang untuk memastikan kamu nyata, dan banyak yang akhirnya jadi fans-mu. \"LHO itu suara orang beneran??\""), { size: { fans: 3, haters: 1 } }),
      ch(tx("Ask to be paid", "Minta bayaran"), tx("Flaunt pays you $40 for the sound. The comments turn on you: \"now charging rent on a laugh\".", "Flaunt membayarmu $40 untuk sound itu. Kolom komentar malah menyerangmu: \"ketawa aja ditagih\"."), { change: { money: 40 }, size: { haters: 2 } }),
    ],
  },
  {
    id: "neighbour-cat", category: "chance", mood: "comedy", title: tx("The Neighbor's Cat Steals the Shoot", "Kucing Tetangga Mencuri Perhatian"), cast: tx("Biscuit, a cat with presence", "Biskuit, kucing yang berwibawa"), expression: "Delighted",
    story: tx("You lay out an outfit to photograph, and Biscuit, the neighbor's cat, lies down on it. He looks comfortable.", "Kamu menata baju untuk difoto, lalu Biskuit, kucing tetangga, tiduran di atasnya. Dia kelihatan nyaman sekali."),
    choices: [
      ch(tx("Photograph Biscuit too", "Foto Biskuit sekalian"), tx("Biscuit steals the post. A third of your comments now just say \"more biscuit\".", "Biskuit mencuri perhatian semua orang. Sekarang sepertiga komentarmu isinya cuma \"mana biskuit\"."), { size: { fans: 2 } }),
      ch(tx("Move Biscuit away", "Pindahkan Biskuit"), tx("Biscuit scratches you, and the shoot is over. A few fans get tired of waiting for the post you promised.", "Biskuit mencakarmu, dan pemotretannya bubar. Beberapa fans bosan menunggu post yang sudah kamu janjikan."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "meme-template", category: "chance", mood: "comedy", title: tx("You Became a Meme Template", "Wajahmu Jadi Meme"), cast: tx("The entire internet, photoshopping", "Seluruh internet yang sibuk mengedit"), expression: "Shocked",
    story: tx("A screenshot of your shocked face is now a meme. People use it for tax season, breakups and one dentist's ad.", "Screenshot wajah kagetmu jadi meme. Orang memakainya untuk tanggal tua, putus cinta, dan satu iklan dokter gigi."),
    choices: [
      ch(tx("Share the memes", "Bagikan meme-nya"), tx("You repost the best ones and gain a pile of new fans. Strangers in shops ask you to do the face.", "Kamu membagikan meme yang terbaik dan mendapat banyak fans baru. Di toko, orang asing memintamu memasang wajah kaget itu."), { size: { fans: 3, haters: 2 } }),
      ch(tx('Please stop using me', "Tolong jangan pakai wajahku"), tx("You ask people to stop using your face. They screenshot that post and make a second meme.", "Kamu meminta orang-orang berhenti memakai wajahmu. Post itu mereka screenshot, lalu jadi meme kedua."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "day-one-post", category: "chance", mood: "comedy", title: tx("Your First Post Resurfaces", "Post Pertamamu Muncul Lagi"), cast: tx("Past you, in a fedora", "Kamu yang dulu, memakai fedora"), expression: "Upset",
    story: tx("Someone finds your very first post and shares it everywhere. You're posing in a fedora, and the caption is \"just vibing\".", "Seseorang menemukan post pertamamu dan menyebarkannya ke mana-mana. Kamu berpose memakai fedora, dan caption-nya \"santuy dulu gaes\"."),
    choices: [
      ch(tx("Recreate the photo", "Buat ulang fotonya"), tx("You use the same pose and the same fedora. This time it's a hit: \"the fact that they KEPT the hat\".", "Kamu memakai pose dan fedora yang sama. Kali ini fotonya ramai: \"topinya masih DISIMPEN dong\"."), { size: { fans: 2 } }),
      ch(tx("Delete the post", "Hapus post-nya"), tx("You delete it, and now everyone wants to know what you're hiding. It was a hat.", "Kamu menghapusnya, dan sekarang semua orang penasaran apa yang kamu sembunyikan. Padahal cuma topi."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "tailor-offer", category: "chance", mood: "opportunity", title: tx("A Tailor Wants a Shout-Out", "Penjahit Minta Dipromosikan"), cast: tx("A tailor with pins in their mouth", "Penjahit yang menggigit jarum pentul"), expression: "Happy", niche: "Fashion",
    story: tx("A local tailor looks at your pants and winces. They offer free alterations for a month, plus $30, if you promote their shop.", "Seorang penjahit di dekat rumahmu melihat celanamu dan meringis. Dia menawarkan permak gratis sebulan plus $30 kalau kamu mempromosikan tokonya."),
    choices: [
      ch(tx("Shout them out", "Promosikan tokonya"), tx("You earn $30, and your post brings the shop a line of customers. Your pants finally fit.", "Kamu mendapat $30, dan tokonya jadi antre panjang berkat post-mu. Celanamu akhirnya pas."), { change: { money: 30 }, size: { fans: 1 } }),
      ch(tx("My clothes fit fine", "Bajuku sudah pas, kok"), tx("The tailor looks at your pants for a long time. \"Okay.\"", "Penjahit itu menatap celanamu lama sekali. \"Oke.\""), {}),
    ],
  },
  {
    id: "street-interview", category: "chance", mood: "opportunity", title: tx("How Much Is Your Outfit?", "Berapa Harga Outfit-mu?"), cast: tx("A street interviewer with a tiny microphone", "Pewawancara jalanan dengan mikrofon mungil"), expression: "Smug", reactsTo: ["risk:location"],
    story: tx("A street-style account with 400,000 followers stops you on the sidewalk with a tiny microphone. \"How much is your outfit?\"", "Akun street style dengan 400.000 followers mencegatmu di trotoar sambil menyodorkan mikrofon mungil. \"Berapa harga outfit-mu?\""),
    choices: [
      ch(tx("Answer with confidence", "Jawab dengan percaya diri"), tx("You name the price without blinking, and the video blows up. The comments are mostly a fight about your shoes.", "Kamu menyebut harganya tanpa berkedip, dan videonya meledak. Kolom komentarnya sibuk berdebat soal sepatumu."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("You say two thousand dollars. Someone finds your old thrift store post, with the receipt in it.", "\"Dua ribu dolar,\" jawabmu. Lalu seseorang menemukan post lamamu dari toko barang bekas, lengkap dengan struknya."), size: { fans: -1, haters: 2 } }, unique: { outcome: tx("They like you so much that they make you a weekly guest on the account.", "Mereka suka sekali denganmu, sampai kamu diajak jadi tamu mingguan di akun itu."), size: { fans: 3 }, flag: "regular:street-interview" } } }),
      ch(tx("Run away", "Kabur saja"), tx("You run, and they post it in slow motion with sad piano: \"why did they RUN 😭\"", "Kamu kabur, dan mereka mempostingnya dalam slow motion dengan musik piano sedih: \"kok KABUR 😭\""), { size: { haters: 1 } }),
    ],
  },
  {
    id: "mistaken-celebrity", category: "chance", mood: "comedy", title: tx("Mistaken for Someone Famous", "Dikira Orang Terkenal"), cast: tx("A tourist with a selfie stick", "Turis dengan tongsis"), expression: "Smug",
    story: tx("A tourist is sure you're a famous actor and wants a selfie. They're calling their whole family over.", "Seorang turis yakin kamu aktor terkenal dan minta selfie. Dia bahkan sedang memanggil seluruh keluarganya."),
    choices: [
      ch(tx("Pretend to be them", "Pura-pura jadi aktornya"), tx("You pose with the whole family and sign a napkin as the actor. They post it, and your fans recognize you.", "Kamu berfoto dengan sekeluarga itu dan menandatangani tisu dengan nama si aktor. Fotonya mereka posting, dan fans-mu langsung mengenalimu."), { size: { fans: 1 }, rolled: { bad: { outcome: tx("You sign a napkin as the actor. The actor sees it, and so do their fans: \"the delusion is crazy\".", "Kamu menandatangani tisu dengan nama si aktor. Aktor aslinya melihat itu, begitu juga fans-nya: \"halunya kebangetan\"."), size: { haters: 2 } } } }),
      ch(tx("I'm not them", "Aku bukan dia, kok"), tx("They take the photo anyway and follow you. \"Just in case you get famous later.\"", "Mereka tetap minta foto, lalu mengikutimu. \"Siapa tahu nanti kamu terkenal.\""), { size: { fans: 1 } }),
    ],
  },
  {
    id: "compliment-chain", category: "chance", mood: "opportunity", title: tx("The Compliment Chain", "Rantai Pujian"), cast: tx("A comment section, unusually nice", "Kolom komentar yang tumben ramah"), expression: "Delighted",
    story: tx("Strangers under your post start complimenting each other. There are already 600 nice replies.", "Di bawah post-mu, orang-orang yang tidak saling kenal mulai saling memuji. Balasan ramahnya sudah 600."),
    choices: [
      ch(tx("Heart every comment", "Sukai semua komentar"), tx("It takes you an hour, and now some of the compliments are for you. One is from a hater.", "Kamu butuh satu jam untuk menyukai semuanya, dan sekarang kamu ikut dipuji. Salah satunya dari hater."), { size: { fans: 2, haters: -1 } }),
      ch(tx("Post a screenshot", "Posting screenshot-nya"), tx("The screenshot brings you a few new fans. The compliments stop once people know they're being watched.", "Screenshot itu membawa beberapa fans baru. Begitu sadar ditonton, orang-orang berhenti saling memuji."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "mannequin-moved", category: "chance", mood: "comedy", title: tx("The Mannequin Moved", "Manekinnya Bergerak"), cast: tx("A mannequin, second from the left", "Manekin, nomor dua dari kiri"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("You film yourself posing by a shop window. When you watch it back at home, one of the mannequins turns its head.", "Kamu merekam dirimu berpose di depan etalase toko. Saat videonya kamu tonton di rumah, salah satu manekinnya menoleh."),
    choices: [
      ch(tx("Post as horror video", "Posting jadi video horor"), tx("Everyone comments the exact second: \"0:14. ZERO FOURTEEN.\" The shop is packed every weekend now.", "Semua orang menulis detik yang sama: \"0:14. NOL EMPAT BELAS WOI.\" Sekarang tokonya penuh setiap akhir pekan."), { size: { fans: 2 } }),
      ch(tx("Ask the store", "Tanyakan ke tokonya"), tx("The store says that window has two mannequins. Your video has three. You delete the video.", "Kata pihak toko, manekin di etalase itu cuma dua. Di videomu ada tiga. Kamu langsung menghapus videonya."), {}),
    ],
  },
  {
    id: "karaoke-leak", category: "chance", mood: "comedy", title: tx("Karaoke Night Leak", "Video Karaokemu Bocor"), cast: tx("Your so-called best friend", "Orang yang mengaku sahabatmu"), expression: "Upset",
    story: tx("Your friend posts a video of you at karaoke without asking. You're nowhere near the tune, and you're down on one knee.", "Temanmu memposting video karaokemu tanpa izin. Suaramu fals sekali, dan kamu bernyanyi sambil berlutut."),
    choices: [
      ch(tx("Share it yourself", "Posting sendiri sekalian"), tx("Everyone loves that you posted it: \"the KNEE 😭😭\". A vocal coach offers you free lessons.", "Semua orang suka karena kamu berani mempostingnya: \"sampe BERLUTUT 😭😭\". Seorang guru vokal menawarimu les gratis."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Delete it right now!", "Hapus sekarang juga!"), tx("Your friend deletes it. Someone else uploads it again two minutes later.", "Temanmu menghapus videonya. Dua menit kemudian, orang lain mengunggahnya lagi."), { size: { haters: 2 } }),
    ],
  },
  {
    id: "sample-sale", category: "chance", mood: "opportunity", title: tx("Sample Sale Stampede", "Berebut di Sample Sale"), cast: tx("Two hundred people and one rack", "Dua ratus orang dan satu rak"), expression: "Shocked", niche: "Fashion", reactsTo: ["trend:"],
    story: tx("The sample sale opens, and two hundred people run for the same rack. You want the last piece, and so does a woman in a big hat.", "Sample sale dibuka, dan dua ratus orang menyerbu rak yang sama. Kamu mengincar baju terakhir. Seorang ibu bertopi lebar juga."),
    choices: [
      ch(tx("Grab it before her", "Rebut sebelum ibu itu"), tx("You get the piece for $50 and post it. The woman in the hat shows up in the comments, still angry.", "Kamu mendapatkan bajunya seharga $50 dan mempostingnya. Ibu bertopi itu muncul di kolom komentar. Beliau masih marah."), { change: { money: -50 }, size: { fans: 2, haters: 1 } }),
      ch(tx("Film the crowd instead", "Rekam rebutannya saja"), tx("You narrate the fight like a nature documentary. People quote it for days.", "Kamu mengomentari rebutan itu dengan gaya dokumenter satwa. Orang-orang mengutipnya sampai berhari-hari."), { size: { fans: 2 } }),
    ],
  },
  {
    id: "tiny-podcast", category: "chance", mood: "opportunity", title: tx("A Podcast with Three Listeners", "Podcast dengan Tiga Pendengar"), cast: tx("A podcaster with a very nice microphone", "Podcaster dengan mikrofon yang sangat bagus"), expression: "Happy",
    story: tx("A podcast wants you as a guest. The host has very expensive equipment and three listeners.", "Sebuah podcast mengundangmu jadi tamu. Peralatannya mahal sekali. Pendengarnya tiga orang."),
    choices: [
      ch(tx("Do the episode", "Terima undangannya"), tx("You tell your best stories. The podcast goes from three listeners to thirty, and a few follow you.", "Kamu membagikan cerita-cerita terbaikmu. Pendengarnya naik dari tiga menjadi tiga puluh, dan beberapa mengikutimu."), { size: { fans: 1 }, rolled: { bad: { outcome: tx("You spend the whole episode on your ex. One of the three listeners is your ex.", "Sepanjang episode kamu membahas mantanmu. Ternyata salah satu dari tiga pendengarnya adalah mantanmu."), size: { haters: 1 } }, unique: { outcome: tx("One of the three listeners edits a magazine. She wants to write a feature about you.", "Ternyata salah satu dari tiga pendengarnya editor majalah. Dia ingin menulis artikel tentangmu."), size: { fans: 3 }, flag: "contact:editor" } } }),
      ch(tx("Three listeners? No thanks", "Cuma tiga? Tidak, deh"), tx("They book someone else. It's a great episode.", "Mereka mengundang orang lain. Ternyata episodenya bagus sekali."), {}),
    ],
  },
  {
    id: "brand-dm-typo", category: "chance", mood: "comedy", title: tx("A Brand DM With a Typo", "DM Brand yang Salah Ketik"), cast: tx("A brand intern, panicking", "Anak magang brand yang panik"), expression: "Smug",
    story: tx("A brand DMs you an offer of $5000, then corrects it to $50 ten seconds later. \"Please don't screenshot this. I'm the intern.\"", "Sebuah brand menawarimu $5000 lewat DM, lalu sepuluh detik kemudian meralatnya jadi $50. \"Tolong jangan di-screenshot. Aku cuma anak magang.\""),
    choices: [
      ch(tx("Post a screenshot", "Posting screenshot-nya"), tx("The brand has to apologize in public. People laugh at first, then they start asking if the intern is okay.", "Brand itu terpaksa minta maaf di depan umum. Awalnya orang-orang tertawa, lalu mereka mulai mengkhawatirkan si anak magang."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Take the $50 job", "Terima yang $50"), tx("You do the job and get your $50. The intern thanks you for not getting them fired.", "Pekerjaannya kamu selesaikan, dan $50-nya kamu terima. Si anak magang berterima kasih karena tidak jadi dipecat."), { change: { money: 50 } }),
    ],
  },
  {
    id: "algorithm-blessing", category: "chance", mood: "opportunity", title: tx("A Lucky Day on Flaunt", "Hari Mujur di Flaunt"), cast: tx("The algorithm (shown as a cloud)", "Algoritma (digambar sebagai awan)"), expression: "Delighted",
    story: tx("The algorithm is pushing all your posts today, and nobody knows why. Anything you post now gets seen by more people.", "Hari ini algoritma mendorong semua post-mu, dan tidak ada yang tahu kenapa. Apa pun yang kamu posting sekarang dilihat lebih banyak orang."),
    choices: [
      ch(tx("Post two normal posts", "Posting dua konten biasa"), tx("Both take off before the boost ends. One of them is your lunch.", "Dua-duanya ramai sebelum dorongannya habis. Yang satu cuma foto makan siangmu."), { size: { fans: 2 } }),
      ch(tx("Try your weird idea", "Coba ide anehmu"), tx("You finally post the idea you've been saving. It beats all your normal posts: \"ok i was NOT ready\".", "Kamu akhirnya memposting ide aneh yang selama ini kamu simpan. Hasilnya mengalahkan semua post biasamu: \"sumpah gue nggak siap\"."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("Hundreds of people leave the same comment: \"what am i watching\". A few fans don't wait for an answer.", "Ratusan orang menulis komentar yang sama: \"ini aku lagi nonton apa sih\". Beberapa fans pergi sebelum kamu sempat menjawab."), size: { fans: -1, haters: 1 } }, unique: { outcome: tx("Your weird idea becomes a trend. Everyone who copies it tags you.", "Ide anehmu jadi tren. Semua orang yang menirunya menandaimu."), size: { fans: 3 } } } }),
    ],
  },
];

// ── Chance: trouble (24) ─────────────────────────────────────

const TROUBLE: GameEvent[] = [
  // Outrage (7)
  {
    id: "stitched-out-of-context", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Quoted Out of Context", "Ucapanmu Dipotong"), cast: tx("An account that lives to be mad", "Akun yang hobinya marah-marah"), expression: "Shocked",
    story: tx("Someone shares half of your caption: \"I don't care about the rain\". Now people think you hate farmers.", "Seseorang membagikan potongan caption-mu: \"aku nggak peduli sama hujan\". Sekarang orang-orang mengira kamu benci petani."), reactsTo: ["tone:spicy"],
    choices: [
      ch(tx("Explain it calmly", "Jelaskan baik-baik"), tx("You post the full caption, and most people calm down. A few unfollow you anyway.", "Kamu memposting caption lengkapnya, dan kebanyakan orang mulai tenang. Beberapa tetap berhenti mengikutimu."), { change: { heat: -4 }, size: { fans: -1 } }),
      ch(tx("I hate clouds too", "Aku juga benci awan"), tx("You post that you hate clouds too, and the replies get worse: \"my dad is a farmer and he says log off\".", "Kamu memposting bahwa kamu juga benci awan. Balasannya makin parah: \"bapak gue petani, katanya mending lo log out\"."), { change: heat(8, "Outrage"), size: { fans: 1, haters: 2 } }),
    ],
  },
  {
    id: "fake-fur", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Is That Real Fur?", "Itu Bulu Asli?"), cast: tx("Eight hundred concerned commenters", "Delapan ratus komentator yang khawatir"), expression: "Upset", niche: "Fashion",
    story: tx("Your fake-fur coat looks very real in the photo. Hundreds of people are mourning a fox named Rusty.", "Di foto, mantel bulu palsumu terlihat asli sekali. Ratusan orang berduka untuk seekor rubah bernama Oyen."), reactsTo: ["content:photo"],
    choices: [
      ch(tx("It's fake! Look!", "Ini palsu! Lihat!"), tx("The label says \"100% polyester\", and many of them apologize. The rest are now upset about the plastic.", "Di labelnya tertulis \"100% poliester\", dan banyak yang meminta maaf. Sisanya sekarang marah soal plastiknya."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Ignore it", "Abaikan saja"), tx("They take your silence as a yes. You can now buy a \"justice for Rusty\" T-shirt.", "Diammu dianggap mengaku. Sekarang sudah ada yang menjual kaus \"keadilan untuk Oyen\"."), { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "socks-sandals", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("An Old Post Gets You in Trouble", "Post Lama Jadi Masalah"), cast: tx("Your five-year-old joke", "Leluconmu lima tahun lalu"), expression: "Upset",
    story: tx("Five years ago, you joked that people who wear socks with sandals shouldn't be allowed to vote. They just found it.", "Lima tahun lalu, kamu bercanda bahwa orang yang memakai kaus kaki dengan sandal tidak boleh ikut pemilu. Orang-orang itu baru saja menemukannya."),
    choices: [
      ch(tx("Apologize to them", "Minta maaf kepada mereka"), tx("The sock people forgive you. Some of your old fans don't: \"you used to have principles\".", "Kaum kaus kaki memaafkanmu. Sebagian fans lamamu tidak: \"dulu kamu punya prinsip\"."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("I meant every word", "Aku serius, kok"), tx("You repost the joke. Thousands of people reply with photos of their feet in socks and sandals.", "Kamu memposting ulang lelucon itu. Ribuan orang membalas dengan foto kaki mereka, lengkap dengan kaus kaki dan sandal."), { change: heat(8, "Outrage"), size: { haters: 2 }, rolled: { bad: { outcome: tx("You repost the joke, and fans start leaving. A celebrity in socks and sandals replies and gets ten times your likes.", "Kamu memposting ulang lelucon itu, dan fans mulai pergi. Seorang artis berkaus kaki dan sandal membalas, dan likes-nya sepuluh kali lipat punyamu."), change: heat(12, "Outrage"), size: { fans: -2, haters: 2 } }, unique: { outcome: tx("You repost the joke, and people start going barefoot. The news credits you.", "Kamu memposting ulang lelucon itu, dan orang-orang malah mulai nyeker. Berita menyebutmu sebagai pelopornya."), size: { fans: 3, haters: 2 } } } }),
    ],
  },
  {
    id: "barista-clip", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Accused of Being Rude to a Barista", "Dituduh Kasar ke Barista"), cast: tx("A clip, very cleverly edited", "Klip yang diedit dengan sangat licik"), expression: "Shocked",
    story: tx("A clip shows you sighing at a barista, and people are furious. In the full video, you're sighing at your bank app.", "Di sebuah klip, kamu terlihat mendengus kepada barista, dan orang-orang marah besar. Di video lengkapnya, kamu mendengus melihat aplikasi bankmu."),
    choices: [
      ch(tx("Post the full clip", "Posting video lengkapnya"), tx("The full video clears your name, but it takes a day. Some fans left in the first hour.", "Video lengkapnya membersihkan namamu, tapi butuh sehari. Sebagian fans sudah telanjur pergi di jam pertama."), { change: { heat: -6 }, size: { fans: -1 } }),
      ch(tx("No comment", "Aku tidak mau berkomentar"), tx("The barista posts that you were nice, and nine people like it. Everyone else believes the clip, and fans keep leaving.", "Barista itu memposting bahwa kamu ramah, dan yang menyukainya sembilan orang. Sisanya percaya klip itu, dan fans-mu terus berkurang."), { change: heat(8, "Outrage"), size: { fans: -2 } }),
    ],
  },
  {
    id: "giveaway-bot", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("The Giveaway Winner Is a Bot", "Pemenang Giveaway-nya Bot"), cast: tx("@winner_8842193 (a bot)", "@winner_8842193 (sebuah bot)"), expression: "Upset",
    story: tx("You congratulate your giveaway winner in front of everyone, and it turns out to be a bot. The real people who entered are annoyed.", "Kamu memberi selamat kepada pemenang giveaway-mu di depan semua orang. Ternyata dia bot. Peserta yang asli kesal."),
    choices: [
      ch(tx("Pick a new winner", "Pilih pemenang baru"), tx("You pay $40 for a second prize. This time a real person wins and cries on video.", "Kamu membayar $40 untuk hadiah kedua. Kali ini pemenangnya orang sungguhan, dan dia menangis di videonya."), { hiddenCost: true, change: { money: -40 }, size: { fans: 1 } }),
      ch(tx("Congrats to the bot!", "Beri selamat ke bot-nya"), tx("You congratulate the bot with a robot emoji. Nobody who worked to enter the giveaway is laughing.", "Kamu memberi selamat kepada bot itu dengan emoji robot. Peserta yang sudah susah payah ikut tidak ada yang tertawa."), { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "big-account-shade", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("A Big Account Insults You", "Dihina Akun Besar"), cast: tx("@nova.void (big name)", "@nova.void (kreator besar)"), expression: "Upset",
    story: tx("@nova.void, a much bigger creator, reposts your outfit with one word: \"mid\". Everyone is waiting for your reply.", "@nova.void, kreator yang jauh lebih besar, me-repost outfit-mu dengan dua kata: \"b aja\". Semua orang menunggu balasanmu."),
    choices: [
      ch(tx("Reply with a joke", "Balas dengan bercanda"), tx("You reply \"mid is my favorite size\". People love it. One of the likes is Nova's.", "Kamu membalas \"b aja itu ukuran favorit aku\". Banyak yang menyukainya, dan salah satunya Nova."), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx("Insult Nova back", "Hina balik Nova"), tx("You dig up Nova's most embarrassing old posts. The fight gets ugly, and it gets a lot of views.", "Kamu membongkar post lama Nova yang paling memalukan. Pertengkarannya makin panas, dan penontonnya makin banyak."), { change: heat(10, "Outrage"), size: { fans: 2, haters: 2 }, rolled: { bad: { outcome: tx("You dig up Nova's old posts. Nova's fans dig up yours and rank them, and some of your fans leave.", "Kamu membongkar post lama Nova. Fans Nova membongkar punyamu, lengkap dengan peringkatnya, dan sebagian fans-mu pergi."), change: heat(12, "Outrage"), size: { fans: -2, haters: 3 } } } }),
      ch(tx("Stay silent", "Diam saja"), tx("You don't reply. A few fans are embarrassed for you: \"not even a reply?? they KNOW 💀\"", "Kamu tidak membalas Nova. Beberapa fans ikut malu: \"nggak dibales?? berarti ngaku dong 💀\""), { size: { fans: -1 } }),
    ],
  },
  {
    id: "holiday-mixup", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("You Got the Holiday Wrong", "Salah Tanggal Hari Raya"), cast: tx("A calendar app you no longer trust", "Aplikasi kalender yang tidak lagi kamu percaya"), expression: "Shocked",
    story: tx("You post a heartfelt holiday greeting. The holiday is next month, and people are telling you.", "Kamu memposting ucapan hari raya yang menyentuh. Hari rayanya masih bulan depan, dan orang-orang ramai mengingatkanmu."),
    choices: [
      ch(tx("Apologize with a joke", "Minta maaf sambil bercanda"), tx("You blame your calendar app, and most people laugh. A few who celebrate the holiday unfollow you.", "Kamu menyalahkan aplikasi kalendermu, dan kebanyakan orang tertawa. Beberapa orang yang merayakannya berhenti mengikutimu."), { size: { fans: -1 } }),
      ch(tx("It was a joke!", "Itu cuma bercanda, kok!"), tx("People ask what the joke was. They ask again under your next four posts.", "Orang-orang bertanya lucunya di mana. Di empat post berikutnya, mereka bertanya lagi."), { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },

  // Legal (6)
  {
    id: "music-claim", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Copyright Claim", "Klaim Hak Cipta"), cast: tx("A record label's robot", "Robot sebuah label musik"), expression: "Upset", reactsTo: ["risk:copyrightMusic"],
    story: tx("You used a song you don't own in your video, and a record label's robot heard it. Now you have a copyright claim.", "Kamu memakai lagu milik orang lain di videomu, dan sistem label musiknya langsung mendeteksinya. Sekarang kamu kena klaim hak cipta."),
    choices: [
      ch(tx("Mute the video", "Hilangkan suara videonya"), tx("The video stays up with no sound. People ask if their phones are broken, and a few unfollow you.", "Videonya tetap ada, tapi tanpa suara. Orang-orang mengira HP mereka rusak, dan beberapa berhenti mengikutimu."), { size: { fans: -1 } }),
      ch(tx("Dispute the claim", "Ajukan banding"), tx("You send in the dispute form. Now you wait for the robot to answer.", "Kamu mengirim formulir banding. Sekarang tinggal menunggu jawaban robotnya."), { change: heat(6, "Legal"), rolled: { bad: { outcome: tx("You lose the dispute. The video comes down, your account gets a strike, and you pay $50.", "Bandingmu ditolak. Videonya dihapus, akunmu kena strike, dan kamu harus membayar $50."), change: { heat: 12, trouble: "Legal", money: -50 }, size: { fans: -2 } }, unique: { outcome: tx("The label likes your video and wants it in their campaign. You can now do the appeal in Special.", "Label itu malah suka videomu dan ingin memakainya untuk kampanye. Sekarang kamu bisa mengikuti sidang bandingnya di Spesial."), opensSpecial: "copyright-appeal", size: { fans: 2 } } } }),
    ],
  },
  {
    id: "landmark-fine", category: "chance", mood: "trouble", trouble: "Legal", title: tx("A Very Polite Fine", "Denda yang Sangat Sopan"), cast: tx("A security guard named Gerald", "Satpam bernama Pak Gerald"), expression: "Upset", reactsTo: ["risk:landmark"],
    story: tx("Gerald, a very polite security guard, says you need a permit to film here. He apologizes while he prints your fine.", "Pak Gerald, satpam yang sangat sopan, bilang syuting di sini harus ada izinnya. Beliau meminta maaf sambil mencetak surat dendamu."),
    choices: [
      ch(tx("Pay the fine", "Bayar dendanya"), tx("You pay $60. Gerald thanks you and wishes you a lovely afternoon.", "Kamu membayar $60. Pak Gerald berterima kasih dan mendoakan semoga harimu menyenangkan."), { change: { money: -60 } }),
      ch(tx("Argue with Gerald", "Debat dengan Pak Gerald"), tx("Gerald listens politely to everything you say. Then he prints a second, bigger fine.", "Pak Gerald mendengarkan semua alasanmu dengan sopan. Setelah itu, beliau mencetak denda kedua yang lebih besar."), { change: heat(10, "Legal"), size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("Video of the argument gets out. Gerald stays calm the whole time, and everyone picks Gerald.", "Video perdebatan kalian tersebar. Pak Gerald tenang dari awal sampai akhir, dan semua orang memihak beliau."), change: heat(14, "Legal"), size: { fans: -2, haters: 2 } } } }),
      ch(tx("Come back at night", "Kembali nanti malam"), tx("You leave and find out when Gerald takes his break. You can now sneak in from Action → Special.", "Kamu pergi dulu dan mencari tahu kapan Pak Gerald istirahat. Sekarang kamu bisa menyelinap masuk lewat Action → Spesial."), { opensSpecial: "sneak-landmark" }),
    ],
  },
  {
    id: "knockoff-dm", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Is That a Knockoff?", "Itu Tas Palsu?"), cast: tx("A luxury brand's legal team", "Tim hukum brand mewah"), expression: "Shocked", niche: "Fashion",
    story: tx("A luxury brand's lawyers message you about the bag in your post. The logo is missing a letter, and they noticed.", "Pengacara sebuah brand mewah menghubungimu soal tas di post-mu. Logonya kurang satu huruf, dan mereka sadar."),
    choices: [
      ch(tx("Take the post down", "Hapus post-nya"), tx("You take it down, and the lawyers leave you alone. A few fans ask where it went, then leave too.", "Kamu menghapus post-nya, dan para pengacara tidak mengganggumu lagi. Beberapa fans mencari post itu, lalu ikut menghilang."), { size: { fans: -1 } }),
      ch(tx("It's a parody", "Itu cuma parodi, kok"), tx("Nobody believes you: \"so the bag is a joke but you paid for it\". The lawyers want it in writing.", "Tidak ada yang percaya: \"jadi tasnya bercanda tapi belinya serius\". Para pengacara minta penjelasan tertulis."), { change: heat(10, "Legal"), size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "forgot-ad", category: "chance", mood: "trouble", trouble: "Legal", title: tx("You Forgot the #ad", "Lupa Menulis #ad"), cast: tx("A very online consumer watchdog", "Akun pengawas iklan yang selalu online"), expression: "Upset", reactsTo: ["content:gifted", "content:brand-deal"],
    story: tx("You forgot to put #ad on a sponsored post. An account that hunts hidden ads is now in your comments, asking about it.", "Kamu lupa menulis #ad di post bersponsor. Sekarang akun pemburu iklan terselubung muncul di kolom komentarmu dan menanyakannya."),
    choices: [
      ch(tx("Add it and apologize", "Tambahkan dan minta maaf"), tx("You add #ad and apologize. A few fans are hurt that you were paid to like it: \"so you DON'T love it\".", "Kamu menambahkan #ad dan meminta maaf. Beberapa fans kecewa karena pujianmu ternyata dibayar: \"jadi kamu NGGAK beneran suka\"."), { size: { fans: -1 } }),
      ch(tx("What ad?", "Iklan? Iklan apa, ya?"), tx("You leave the post as it is. The account files an official report against you.", "Kamu pura-pura tidak tahu dan membiarkan post itu. Akun itu melaporkanmu secara resmi."), { change: heat(8, "Legal"), size: { haters: 1 } }),
    ],
  },
  {
    id: "street-permit", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Do You Have a Permit?", "Ada Izinnya?"), cast: tx("A city officer with a clipboard", "Petugas kota dengan papan jalan"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("A city officer asks for your filming permit. You don't have one, so you show them your follower count. They're not impressed.", "Petugas kota menanyakan izin syutingmu. Kamu tidak punya, jadi kamu menunjukkan jumlah followers-mu. Beliau tidak terkesan."),
    choices: [
      ch(tx("Buy a permit", "Beli izin syuting"), tx("You pay $30 and film all day without trouble.", "Kamu membayar $30 dan syuting seharian tanpa masalah."), { change: { money: -30 } }),
      ch(tx("Film anyway", "Tetap syuting saja"), tx("The officer is in the background of every shot and now has a fan club. You also have a letter coming.", "Petugas itu ikut terekam di setiap adegan dan sekarang punya klub fans. Sebentar lagi kamu juga menerima surat resmi."), { followUp: "permit-letter", followUpDays: 7, change: heat(8, "Legal"), size: { fans: 2 } }),
    ],
  },
  {
    id: "fine-print", category: "chance", mood: "trouble", trouble: "Legal", title: tx("The Fine Print", "Tulisan Kecil di Kontrak"), cast: tx("A brand you've never heard of", "Brand yang belum pernah kamu dengar"), expression: "Smug",
    story: tx("A brand you can't find online offers you $120. Page 14 of the contract says they own your face forever.", "Sebuah brand yang tidak ada jejaknya di internet menawarimu $120. Menurut halaman 14 kontraknya, wajahmu jadi milik mereka selamanya."),
    choices: [
      ch(tx('It\'s not for sale', "Wajahku tidak dijual"), tx("You turn the deal down. You still own your face.", "Kamu menolak tawarannya. Wajahmu masih milikmu sendiri."), {}),
      ch(tx("Sign it", "Tanda tangani kontraknya"), tx("You get $120. Your face is now on toothpaste in a country you've never visited.", "Kamu mendapat $120. Sekarang wajahmu ada di kemasan pasta gigi, di negara yang belum pernah kamu kunjungi."), { change: { money: 120, heat: 12, trouble: "Legal" }, flag: "contract:face", rolled: { bad: { outcome: tx("You get $120, and your face goes on a toothpaste. It gets recalled, and your face is on that notice too.", "Kamu mendapat $120, dan wajahmu dipasang di kemasan pasta gigi. Lalu produknya ditarik dari pasaran. Di pengumumannya ada wajahmu juga."), change: { money: 120, heat: 16, trouble: "Legal" }, size: { fans: -2, haters: 2 } } } }),
    ],
  },

  // Obsession (5, plus "A fan keeps showing up")
  {
    id: "knows-shoe-size", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("A Superfan Knows Your Shoe Size", "Superfan Tahu Ukuran Sepatumu"), cast: tx("@number1fan_forever", "@number1fan_forever"), expression: "Shocked",
    story: tx("A superfan comments that your shoes are half a size too small. They're right, but you've never told anyone your shoe size.", "Seorang superfan berkomentar bahwa sepatumu kekecilan setengah nomor. Dia benar. Padahal kamu tidak pernah menyebut ukuran sepatumu."),
    choices: [
      ch(tx("Ask fans for privacy", "Minta fans menjaga privasi"), tx("You post a kind but firm message about privacy. A few superfans take it personally and leave.", "Kamu memposting pesan yang ramah tapi tegas soal privasi. Beberapa superfan tersinggung, lalu pergi."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Thanks, they do hurt", "Iya nih, memang sempit"), tx("New shoes arrive at your door the next day, and they fit. You never gave anyone your address.", "Besoknya, sepatu baru tiba di depan pintumu, dan ukurannya pas. Padahal kamu tidak pernah menyebut alamatmu."), { change: heat(8, "Obsession"), size: { fans: 1 } }),
    ],
  },
  {
    id: "doppelganger", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Your Doppelgänger", "Kembaranmu"), cast: tx("A fan who dresses exactly like you", "Fans yang bajunya selalu persis bajumu"), expression: "Shocked", niche: "Fashion",
    story: tx("A fan copies your outfit every day and posts it an hour before you do. People are asking which one of you is the copycat.", "Seorang fans meniru outfit-mu setiap hari, tapi mempostingnya sejam lebih awal. Orang-orang mulai bertanya siapa sebenarnya yang meniru."),
    choices: [
      ch(tx("Post a photo together", "Posting foto berdua"), tx("You post the photo and ask people to guess who's the original. Half of them get it wrong, including your mom.", "Kamu memposting foto kalian dan meminta orang-orang menebak siapa yang asli. Separuhnya salah tebak, termasuk ibumu."), { change: heat(6, "Obsession"), size: { fans: 2 } }),
      ch(tx("Please stop copying me", "Tolong berhenti meniruku"), tx("They post a video crying about it, wearing your outfit. Some of your fans take their side.", "Fans itu memposting video sambil menangis, masih memakai outfit-mu. Sebagian fans-mu malah membelanya."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "concerning-fan-art", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Concerning Fan Art", "Fan Art yang Terlalu Detail"), cast: tx("A talented, intense artist", "Seniman berbakat yang agak intens"), expression: "Upset",
    story: tx("A fan paints you as royalty, and it's beautiful. The street in the background is the one you live on.", "Seorang fans melukismu sebagai bangsawan, dan hasilnya indah sekali. Tapi jalan di latarnya ternyata jalan depan rumahmu."),
    choices: [
      ch(tx("Blur my street, please", "Tolong buramkan jalanku"), tx("They blur it within an hour and apologize. You keep your curtains closed now.", "Belum sejam, jalannya sudah diburamkan dan pelukisnya minta maaf. Sejak itu gordenmu selalu tertutup."), { change: { heat: -4 } }),
      ch(tx("Repost the painting", "Repost lukisannya"), tx("The painting is a hit. By evening, someone in the comments has your house number.", "Lukisannya disukai banyak orang. Sorenya, nomor rumahmu sudah muncul di kolom komentar."), { change: heat(10, "Obsession"), size: { fans: 2 } }),
    ],
  },
  {
    id: "cafe-sleuths", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Fans Found Your Café", "Fans Menemukan Kafemu"), cast: tx("A group chat with a map", "Grup chat yang punya peta"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("Fans found your favorite café from a reflection in your photo. The line to see you is already out the door.", "Fans menemukan kafe langgananmu dari pantulan di fotomu. Antrean orang yang ingin bertemu denganmu sudah sampai ke luar pintu."),
    choices: [
      ch(tx("Switch to another café", "Pindah ke kafe lain"), tx("The new café has worse coffee and nobody who knows you. A few fans feel ditched and unfollow.", "Kopi di kafe baru kurang enak, tapi di sana tidak ada yang mengenalmu. Beberapa fans merasa ditinggalkan dan berhenti mengikutimu."), { size: { fans: -1 } }),
      ch(tx("Keep going there", "Tetap ke kafe itu"), tx("You sign cups and pose for photos with fans. The café names a drink after you.", "Kamu menandatangani gelas dan berfoto dengan fans. Kafenya sampai membuat minuman yang diberi namamu."), { change: heat(8, "Obsession"), size: { fans: 1 }, rolled: { bad: { outcome: tx("A fan follows you home from the café. Now you take a different route and have a new lock.", "Seorang fans membuntutimu pulang dari kafe. Sekarang kamu lewat jalan lain dan kunci pintumu sudah diganti."), change: heat(14, "Obsession"), size: { fans: -1 } } } }),
    ],
  },
  {
    id: "forty-two-parcels", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Forty-Two Parcels", "Empat Puluh Dua Paket"), cast: tx("Your mail carrier, sweating", "Tukang posmu, bercucuran keringat"), expression: "Shocked",
    story: tx("Fans send you 42 parcels. Thirty go to your PO box, but twelve come to your home. You've never shared that address.", "Fans mengirimimu 42 paket. Tiga puluh masuk ke PO box-mu, tapi dua belas sampai di rumahmu. Padahal kamu tidak pernah menyebutkan alamatmu."),
    choices: [
      ch(tx("Donate the gifts", "Sumbangkan hadiahnya"), tx("You give everything to a shelter and post their thank-you card. Now your fans want to send gifts there too.", "Kamu menyumbangkan semuanya ke panti dan memposting kartu ucapan terima kasih mereka. Sekarang fans-mu juga ingin mengirim hadiah ke sana."), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx("Open them on camera", "Unboxing di depan kamera"), tx("The video gets huge views. The next week, you get twice as many parcels, and they all come to your home.", "Videonya ditonton banyak sekali orang. Minggu depannya, paketmu dua kali lebih banyak, dan semuanya dikirim ke rumah."), { change: heat(8, "Obsession"), size: { fans: 2 } }),
    ],
  },

  // Burnout (6)
  {
    id: "posting-streak", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("The 30-Day Streak", "Streak 30 Hari"), cast: tx("Your streak counter, glowing", "Penghitung streak-mu, menyala terang"), expression: "Upset",
    story: tx("You've posted every day for 30 days. It's 2 a.m., today's post isn't done, and you have no ideas left.", "Kamu sudah posting 30 hari berturut-turut. Sekarang jam 2 pagi, post hari ini belum jadi, dan kamu sudah kehabisan ide."),
    choices: [
      ch(tx("Skip it, I'm sleeping", "Libur, aku mau tidur"), tx("The streak is gone, but you sleep for nine hours. Some fans ask if you're okay, and a few unfollow.", "Streak-mu putus, tapi kamu tidur sembilan jam. Sebagian fans menanyakan kabarmu, dan beberapa berhenti mengikutimu."), { change: { heat: -6 }, size: { fans: -1 } }),
      ch(tx("Post something anyway", "Posting seadanya"), tx("You post a blurry 2 a.m. selfie, and the comments all say \"same\". The streak survives. You barely do.", "Kamu memposting selfie buram jam 2 pagi, dan komentarnya kompak: \"sama\". Streak-mu selamat. Kamunya nyaris tidak."), { change: heat(8, "Burnout"), size: { fans: 1 } }),
    ],
  },
  {
    id: "caption-fog", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Too Tired to Write", "Terlalu Lelah untuk Mengetik"), cast: tx("Your keyboard", "Keyboard-mu"), expression: "Shocked",
    story: tx("You wake up to a post you don't remember making. The caption is \"asdfgh\", and it already has 900 likes.", "Kamu bangun dan menemukan post yang tidak kamu ingat pernah kamu buat. Caption-nya \"asdfgh\", dan like-nya sudah 900."),
    choices: [
      ch(tx("Delete it", "Hapus post-nya"), tx("You delete it before it spreads any further. A few people ask what happened to it.", "Kamu menghapusnya sebelum makin menyebar. Hanya beberapa orang yang bertanya post-nya ke mana."), {}),
      ch(tx("It's art", "Bilang itu seni"), tx("People decide \"asdfgh\" is deep, and one of them gets it as a tattoo. You really need some sleep.", "Orang-orang menganggap \"asdfgh\" punya makna mendalam. Ada yang sampai menjadikannya tato. Kamu benar-benar butuh tidur."), { change: heat(4, "Burnout"), rolled: { bad: { outcome: tx("People think it's a cry for help and ask if you're safe. A few find it too sad and unfollow.", "Orang-orang mengira itu kode minta tolong dan bertanya apakah kamu baik-baik saja. Beberapa tidak tega melihatnya, lalu berhenti mengikutimu."), change: heat(6, "Burnout"), size: { fans: -1, haters: 1 } } }, size: { fans: 2 } }),
    ],
  },
  {
    id: "asleep-on-camera", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Asleep on Camera", "Ketiduran di Depan Kamera"), cast: tx("A ring light, still on", "Ring light yang masih menyala"), expression: "Upset", reactsTo: ["content:livestream", "content:short-video"],
    story: tx("You fell asleep while filming, and the video got posted anyway. It's forty minutes of you snoring, with captions.", "Kamu ketiduran saat merekam, dan videonya malah terunggah. Isinya empat puluh menit suara dengkuranmu, lengkap dengan subtitle."),
    choices: [
      ch(tx("Laugh about it", "Tertawakan saja"), tx("You laugh along and pin the funniest comment. Some people now play your snoring to fall asleep.", "Kamu ikut tertawa dan menyematkan komentar paling lucu. Sekarang ada yang memutar dengkuranmu sebagai pengantar tidur."), { size: { fans: 1 } }),
      ch(tx("I planned that", "Itu memang disengaja, kok"), tx("You call it an ASMR experiment. Then people reach the part where you mumble, \"Mom, five more minutes.\"", "Kamu menyebutnya eksperimen ASMR. Sampai akhirnya terdengar kamu mengigau, \"Lima menit lagi, Bu.\""), { change: heat(4, "Burnout"), size: { haters: 1 } }),
    ],
  },
  {
    id: "overbooked", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Three Shoots, One Afternoon", "Tiga Syuting dalam Satu Siang"), cast: tx("Your calendar, red", "Kalendermu, merah semua"), expression: "Upset",
    story: tx("You promised three brands the same two o'clock shoot. It's two o'clock now, and all three are set up.", "Kamu terlanjur menjanjikan syuting jam dua kepada tiga brand. Sekarang sudah jam dua, dan ketiganya sudah siap."),
    choices: [
      ch(tx("Do all three", "Datangi ketiganya"), tx("You finish all three and can barely stand. In the last photos, you're holding the first brand's drink.", "Ketiganya selesai, dan kamu hampir tidak sanggup berdiri. Di foto brand terakhir, yang kamu pegang malah minuman brand pertama."), { change: { money: 60, heat: 10, trouble: "Burnout" } }),
      ch(tx("Cancel two", "Batalkan dua syuting"), tx("One brand understands. The other posts an empty chair with your name on it. Some fans side with the chair.", "Satu brand memaklumi. Yang satu lagi memposting foto kursi kosong bertuliskan namamu. Sebagian fans malah memihak kursinya."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "3am-comments", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Reading Every Comment at 3 a.m.", "Membaca Semua Komentar Jam 3 Pagi"), cast: tx("Your own face, lit by your phone", "Wajahmu sendiri, diterangi layar HP"), expression: "Upset",
    story: tx("It's 3 a.m. and you've read every mean comment about you. One says your laugh sounds like a door, and now you can't stop hearing it.", "Sekarang jam 3 pagi dan kamu sudah membaca semua komentar jahat tentangmu. Ada yang bilang tawamu mirip suara pintu, dan sekarang itu terus terngiang."),
    choices: [
      ch(tx("Put your phone away", "Letakkan HP-mu"), tx("It takes a few tries, but you fall asleep. In the morning, your laugh sounds like a laugh again.", "Setelah beberapa kali mencoba, akhirnya kamu tertidur. Paginya, tawamu sudah terdengar seperti tawa lagi."), { change: { heat: -4 } }),
      ch(tx("Reply to every hater", "Balas semua haters-mu"), tx("You argue until 5 a.m. and win a few. You're exhausted, and you have more haters than when you started.", "Kamu berdebat sampai jam 5 pagi dan sempat menang beberapa kali. Kamu kelelahan, dan haters-mu malah bertambah."), { change: heat(8, "Burnout"), size: { haters: 2 } }),
    ],
  },
  {
    id: "friend-intervention", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Your Friends Are Worried", "Teman-temanmu Khawatir"), cast: tx("Three friends and a slideshow", "Tiga teman dan satu presentasi"), expression: "Upset",
    story: tx("Your friends sit you down for a slideshow about how much you're on your phone. You check your phone twice during it.", "Teman-temanmu membuat presentasi khusus tentang kamu yang main HP terus. Di tengah presentasi, kamu mengecek HP dua kali."),
    choices: [
      ch(tx("Take a day off", "Libur dulu sehari"), tx("You play cards with them all evening and feel better. A few fans think you've quit and unfollow.", "Kamu bermain kartu dengan mereka sampai malam dan merasa jauh lebih baik. Beberapa fans mengira kamu pensiun, lalu berhenti mengikutimu."), { change: { heat: -10 }, size: { fans: -1 } }),
      ch(tx("I'll rest later", "Nanti aku istirahat, kok"), tx("Their next slide lists every time you've said that before. You post the slide, and your fans feel seen.", "Slide berikutnya ternyata daftar semua janjimu yang bunyinya sama persis. Kamu memposting slide itu, dan fans-mu ikut tersindir."), { change: heat(6, "Burnout"), size: { fans: 1 } }),
    ],
  },
];

// ── Event stories: 3 beats each, one after another (approved Dec 14) ──

const STORIES: GameEvent[] = [
  // The Cursed Thrift Jacket
  {
    id: "jacket-1", category: "chance", mood: "opportunity", title: tx("A Jacket With a Warning", "Jaket dengan Peringatan"), cast: tx("A vintage jacket (story 1 of 3)", "Jaket vintage (cerita 1 dari 3)"), expression: "Delighted", niche: "Fashion", repeat: "once", reactsTo: ["risk:location", "trend:"],
    story: tx("You find a perfect vintage jacket at a thrift shop. There's a very old handwritten note in the pocket: \"do not photograph this jacket\".", "Kamu menemukan jaket vintage yang sempurna di toko barang bekas. Di sakunya ada catatan tua bertulisan tangan: \"jangan foto jaket ini\"."),
    choices: [
      ch(tx("Buy it, post it", "Beli, lalu posting"), tx("The photos look incredible, but your phone keeps changing the word \"jacket\" to \"return it\".", "Fotonya luar biasa. Anehnya, setiap kamu mengetik \"jaket\", HP-mu mengubahnya menjadi \"kembalikan\"."), { change: { money: -20 }, size: { fans: 2 }, followUp: "jacket-2", followUpDays: 2, flag: "story:jacket" }),
      ch(tx("Leave it there", "Tinggalkan di toko"), tx("You hang it back up. At the door, you turn around for one last look. The jacket has turned around too.", "Kamu menggantungnya lagi. Di pintu, kamu menoleh untuk terakhir kali. Ternyata jaketnya juga menoleh."), {}),
    ],
  },
  {
    id: "jacket-2", category: "stat", title: tx("The Jacket Is Trending", "Jaketnya Trending"), cast: tx("The jacket, again (story 2 of 3)", "Jaket itu lagi (cerita 2 dari 3)"), expression: "Shocked",
    story: tx("Every photo in the jacket does well. Your ring light goes out whenever you take it off. The note you threw away is back in the pocket.", "Semua fotomu dengan jaket itu ramai. Tapi setiap kali kamu melepasnya, ring light-mu mati. Catatan yang sudah kamu buang pun kembali ke sakunya."),
    choices: [
      ch(tx("Keep wearing it", "Tetap pakai jaketnya"), tx("Your posts keep doing well, and haters ask if you own anything else. You've started sleeping in it.", "Post-mu tetap ramai, dan haters bertanya apa kamu tidak punya baju lain. Sekarang tidur pun kamu memakainya."), { size: { fans: 2, haters: 1 }, followUp: "jacket-3", followUpDays: 2 }),
      ch(tx("Return the jacket", "Kembalikan jaketnya"), tx("The shop says they never sold it, but they take it back with tongs. A few fans miss it and unfollow.", "Tokonya merasa tidak pernah menjual jaket itu, tapi tetap mengambilnya, pakai penjepit. Beberapa fans lebih suka jaketnya, lalu berhenti mengikutimu."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "jacket-3", category: "stat", trouble: "Obsession", title: tx("The Jacket's Original Owner", "Pemilik Asli Jaketnya"), cast: tx("A 90-year-old former model (story 3 of 3)", "Mantan model berumur 90 tahun (cerita 3 dari 3)"), expression: "Delighted",
    story: tx("A 90-year-old former runway model messages you. \"That's my jacket. I'm not angry. I'd like one more photo shoot in it.\"", "Seorang mantan model runway berumur 90 tahun mengirimimu pesan. \"Itu jaket saya. Saya tidak marah, kok. Saya cuma ingin difoto memakainya sekali lagi.\""),
    choices: [
      ch(tx("Do the shoot together", "Foto bersama beliau"), tx("She teaches you how to pose, and they're the best photos you've ever posted. Your ring light hasn't gone out since.", "Beliau mengajarimu berpose, dan hasilnya foto terbaik yang pernah kamu posting. Sejak itu ring light-mu tidak pernah mati lagi."), { size: { fans: 3 }, flag: "story:jacket-done", feedPost: tx("Shot with the jacket's first owner. She taught me everything in 40 minutes 🖤", "Foto bareng pemilik pertama jaket ini. Cuma 40 menit, dan beliau ngajarin aku semuanya 🖤") }),
      ch(tx("It's my jacket now", "Jaket ini sudah jadi milikku"), tx("You keep it. Her grandchildren find your account, and they're angry. That afternoon, your ring light dies for good.", "Kamu tidak mau mengembalikannya. Cucu-cucu beliau menemukan akunmu dan marah besar. Sorenya, ring light-mu mati untuk selamanya."), { change: heat(8, "Outrage"), size: { fans: 1, haters: 3 } }),
    ],
  },
  // Grandma Joins Flaunt
  {
    id: "grandma-1", category: "chance", mood: "comedy", title: tx("Grandma Made an Account", "Nenek Punya Akun"), cast: tx("Your grandma (story 1 of 3)", "Nenekmu (cerita 1 dari 3)"), expression: "Shocked", repeat: "once", minTier: "Micro",
    story: tx("Your grandma joined Flaunt. She commented \"WHO IS THIS. CALL YOUR GRANDMOTHER\" on your best post. The comment has 3,000 likes.", "Nenekmu baru bergabung di Flaunt. Di post terbaikmu, Nenek berkomentar, \"INI SIAPA. TELEPON NENEKMU\". Komentar itu mendapat 3.000 like."),
    choices: [
      ch(tx("Introduce her to fans", "Kenalkan ke fans-mu"), tx("Your fans love her right away. The top comment says \"she's the main character now sorry\".", "Fans-mu langsung jatuh hati pada Nenek. Komentar teratasnya: \"maaf ya sekarang tokoh utamanya nenek\"."), { size: { fans: 1 }, followUp: "grandma-2", followUpDays: 2, flag: "story:grandma" }),
      ch(tx("I don't know her", "Aku tidak kenal nenek ini"), tx("She posts your baby photos as proof, starting with the ones in the bath.", "Nenek memposting foto-foto bayimu sebagai bukti, dimulai dari yang sedang mandi."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "grandma-2", category: "stat", title: tx("Grandma Is Going Viral", "Nenek Viral"), cast: tx("Grandma, knitting (story 2 of 3)", "Nenek, sedang merajut (cerita 2 dari 3)"), expression: "Shocked",
    story: tx("A video of your grandma knitting gets more likes in an hour than you got all month. She calls to ask who all these people are.", "Dalam sejam, video Nenek merajut mendapat lebih banyak like daripada kamu sebulan penuh. Nenek menelepon dan bertanya, \"Ini orang-orang siapa, sih?\""),
    choices: [
      ch(tx("Collab with Grandma", "Collab dengan Nenek"), tx("You hold the yarn. She knits, then stops to fix your collar. The comments all say \"protect her\".", "Kamu memegang benangnya. Nenek merajut, lalu berhenti sebentar untuk merapikan kerahmu. Komentarnya kompak: \"jaga nenek ini\"."), { size: { fans: 2 }, followUp: "grandma-3", followUpDays: 2 }),
      ch(tx("Compete with Grandma", "Saingi Nenek"), tx("You post your own knitting video, and your sweater comes out with three sleeves. Someone asks if you take orders.", "Kamu memposting video merajutmu sendiri, dan sweater buatanmu ternyata berlengan tiga. Ada yang bertanya apakah bisa pesan."), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("People compare your knitting video with hers, and it isn't close. Even Grandma comments \"good try, sweetheart\".", "Orang-orang membandingkan video merajutmu dengan video Nenek, dan kamu kalah jauh. Nenek pun ikut berkomentar, \"sudah bagus kok, Cu\"."), size: { fans: -2, haters: 1 } } } }),
    ],
  },
  {
    id: "grandma-3", category: "stat", title: tx("Grandma Gets a Brand Deal", "Nenek Dapat Brand Deal"), cast: tx("Grandma and a yarn company (story 3 of 3)", "Nenek dan perusahaan benang (cerita 3 dari 3)"), expression: "Delighted",
    story: tx("A yarn brand offers Grandma more money than you've ever made. In the middle of a livestream, she asks you to be her manager.", "Sebuah brand benang menawari Nenek bayaran yang lebih besar dari semua bayaranmu selama ini. Di tengah livestream, Nenek memintamu menjadi manajernya."),
    choices: [
      ch(tx("Be her manager", "Jadi manajer Nenek"), tx("You get the brand to pay her double. She gives you ten percent and a sweater, then buys herself a jet ski.", "Berkat kamu, brand itu membayar dua kali lipat. Nenek memberimu sepuluh persen dan sebuah sweater, lalu membeli jet ski untuk dirinya sendiri."), { change: { money: 80 }, size: { fans: 2 }, flag: "story:grandma-done", feedPost: tx("My grandma got a brand deal before me and honestly? deserved 🧶", "nenekku dapet brand deal duluan dan jujur? emang pantes 🧶") }),
      ch(tx("Complain in a post", "Mengeluh di Flaunt"), tx("You post \"some people just have connections\". Everyone knows you mean your own grandmother, and they pick her side.", "Kamu memposting \"enak ya kalau punya orang dalam\". Semua orang tahu yang kamu sindir nenekmu sendiri, dan mereka memihak Nenek."), { change: heat(8, "Outrage"), size: { fans: -2, haters: 3 } }),
    ],
  },
];

// ── Stat-triggered (SD 9.7) ──────────────────────────────────

const STAT: GameEvent[] = [
  {
    id: "first-hater-wave", category: "stat", title: tx("Your First Hater Wave", "Gelombang Haters Pertama"), cast: tx("One hundred angry strangers", "Seratus orang asing yang marah"), expression: "Shocked",
    story: tx("You now have 100 haters. They argue under every post you make, and all of it counts as engagement.", "Haters-mu sekarang 100. Mereka ribut di setiap post-mu, dan semua keributan itu dihitung sebagai engagement."),
    choices: [
      ch(tx("Thanks for watching!", "Terima kasih sudah menonton!"), tx("You point out that they've watched all 40 of your videos. The post does well, and they hate that.", "Kamu berterima kasih karena mereka sudah menonton semua 40 videomu. Post itu ramai, dan mereka makin kesal."), { size: { fans: 1, haters: 1 } }),
      ch(tx("Block them all", "Blokir semua"), tx("Blocking them all takes a while. Your comments are quieter now, and someone just said \"please\".", "Memblokir mereka semua butuh waktu lama. Kolom komentarmu kini lebih tenang, dan barusan ada yang bilang \"tolong\"."), { change: { heat: -3 }, size: { haters: -2 } }),
    ],
  },
  {
    id: "outnumbered", category: "stat", title: tx("More Haters Than Fans", "Haters Lebih Banyak dari Fans"), cast: tx("Your follower count, split", "Jumlah followers-mu, terbelah"), expression: "Upset",
    story: tx("You now have more haters than fans, and the gap is still growing. What will you do?", "Haters-mu sekarang lebih banyak daripada fans, dan selisihnya terus bertambah. Apa yang akan kamu lakukan?"),
    choices: [
      ch(tx("Play the villain", "Jadi villain"), tx("They call you the villain, and you stop correcting them. More people show up just to hate you.", "Mereka menyebutmu villain, dan kamu tidak membantahnya lagi. Makin banyak yang datang hanya untuk membencimu."), { change: heat(6, "Outrage"), size: { haters: 2 }, flag: "arc:villain" }),
      ch(tx("Try winning people back", "Perbaiki nama baikmu"), tx("You post a short, honest promise to do better. Some people believe you, and some follow you just to check.", "Kamu memposting janji singkat dan jujur untuk berubah. Sebagian orang percaya. Sebagian lagi mengikutimu untuk membuktikannya sendiri."), { change: { heat: -5 }, size: { fans: 1 }, flag: "arc:redemption", rolled: { bad: { outcome: tx("Your apology starts trending because people are laughing at it. Your own fans ask you to take it down.", "Permintaan maafmu trending karena jadi bahan tertawaan. Fans-mu sendiri memintamu menghapusnya."), size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "getting-noticed", category: "stat", title: tx("People Are Noticing You", "Mulai Dilirik"), cast: tx("Strangers, whispering", "Orang asing, berbisik-bisik"), expression: "Smug",
    story: tx("Your Heat just passed 25. People who don't follow you are talking about you now. It feels great, but more Heat brings trouble.", "Heat-mu baru saja melewati 25. Orang yang tidak mengikutimu pun mulai membicarakanmu. Rasanya menyenangkan, tapi makin tinggi Heat, makin banyak masalah yang datang."),
    choices: [
      ch(tx("Keep a low profile", "Jangan mencolok dulu"), tx("You post a photo of a sandwich. Nobody can find anything wrong with it.", "Kamu memposting foto roti lapis. Tidak ada yang bisa menemukan salahnya roti lapis itu."), { change: { heat: -4 } }),
      ch(tx("Enjoy the attention", "Nikmati perhatiannya"), tx("You post more of the same. By evening, they're discussing you in group chats you've never heard of.", "Kamu memposting hal serupa lagi. Malamnya, kamu sudah jadi bahan obrolan di grup-grup chat yang belum pernah kamu dengar."), { change: heat(3, "Outrage"), size: { fans: 1 } }),
    ],
  },
  {
    id: "internet-circling", category: "stat", title: tx("Everyone Is Talking About You", "Semua Orang Membicarakanmu"), cast: tx("A swarm of quote-posts", "Serbuan quote post"), expression: "Shocked",
    story: tx("Your Heat just passed 75. Strangers are making videos about you, and they're digging for more.", "Heat-mu baru saja melewati 75. Orang-orang asing membuat video tentangmu, dan mereka masih menggali aibmu yang lain."),
    choices: [
      ch(tx("Stop posting briefly", "Berhenti posting dulu"), tx("You put your phone in a drawer and things calm down. A few fans leave for someone else's drama.", "Kamu menyimpan HP di laci, dan suasana pun mereda. Beberapa fans pindah menonton drama orang lain."), { change: { heat: -10 }, size: { fans: -1 } }),
      ch(tx("Add to the drama", "Perkeruh suasana"), tx("You post one word: \"wow\". By dinner, there are four new videos about it.", "Kamu memposting satu kata: \"wow\". Belum makan malam, sudah ada empat video baru yang membahasnya."), { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 } }),
    ],
  },
  {
    id: "fall-from-grace", category: "stat", title: tx("Your Reputation Dropped", "Reputasimu Turun"), cast: tx("The internet's verdict", "Vonis dari internet"), expression: "Upset",
    story: tx("People think worse of you than before. Some offers will disappear, and shadier ones will find you.", "Sekarang orang-orang memandangmu lebih buruk dari sebelumnya. Beberapa tawaran akan hilang, dan gantinya tawaran yang lebih mencurigakan."),
    choices: [
      ch(tx("Fine, I'm the villain", "Baiklah, aku penjahatnya"), tx("You change your bio to \"yes, i'm the bad guy\", and more people take your word for it.", "Kamu mengganti bio menjadi \"iya, aku tokoh jahatnya\". Makin banyak orang yang percaya."), { size: { haters: 1 } }),
      ch(tx("Post a heartfelt video", "Posting video tulus"), tx("You talk for four minutes and don't blame anyone. Slowly, the comments get kinder.", "Kamu bicara empat menit tanpa menyalahkan siapa pun. Pelan-pelan, komentarnya jadi lebih ramah."), { change: { heat: -5 }, size: { fans: 1 }, rolled: { bad: { outcome: tx("You fix your hair once during the video. The comments decide the whole thing is an act.", "Kamu merapikan rambut sekali di tengah video. Kolom komentar langsung yakin semuanya cuma akting."), size: { haters: 2 } } } }),
    ],
  },
  {
    id: "redemption", category: "stat", title: tx("People Like You Again", "Orang-orang Menyukaimu Lagi"), cast: tx("A softer comment section", "Kolom komentar yang mulai ramah"), expression: "Delighted",
    story: tx("Your reputation has recovered. People are being nice about you again: \"ok they've been good lately\".", "Reputasimu sudah pulih. Komentar tentangmu mulai ramah lagi: \"belakangan ini dia baik sih\"."),
    choices: [
      ch(tx("Celebrate quietly", "Rayakan diam-diam"), tx("You don't say a word about it. Other people start saying it for you.", "Kamu tidak menyinggungnya sama sekali. Malah orang lain yang memujimu duluan."), { size: { fans: 1 } }),
      ch(tx("Post about your progress", "Posting tentang perubahanmu"), tx("You post yourself a year ago next to yourself now. People send it to friends who are trying to change too.", "Kamu memposting fotomu setahun lalu di samping fotomu sekarang. Orang-orang mengirimnya ke teman yang juga sedang berusaha berubah."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The top comment is a list of what you did two weeks ago. Nobody believes you've changed.", "Komentar teratasnya daftar kelakuanmu dua minggu lalu. Tidak ada yang percaya kamu sudah berubah."), size: { haters: 1 } } } }),
    ],
  },
  {
    id: "rich-and-tempted", category: "stat", trouble: "Legal", title: tx("A Shady Investment", "Investasi Mencurigakan"), cast: tx("Yin, with a slideshow", "Yin, membawa presentasi"), expression: "Smug",
    story: tx("Yin wants you to invest in a digital sock. It's a limited edition of 40,000, and his last slide says TRUST ME.", "Yin mengajakmu berinvestasi di kaus kaki digital. Katanya edisi terbatas, cuma 40.000 buah. Slide terakhirnya bertuliskan \"PERCAYA DEH\"."),
    choices: [
      ch(tx("Invest in the sock", "Investasi di kaus kakinya"), tx("The sock's price goes up 300%. You sell in time and keep the profit.", "Harga kaus kakinya naik 300%. Kamu menjualnya di saat yang tepat dan untung."), { change: { money: 300 }, rolled: { bad: { outcome: tx("By morning, the sock is worthless and the man who made it is gone. The authorities want to talk to you.", "Paginya, kaus kaki itu tidak ada harganya lagi dan pembuatnya menghilang. Pihak berwenang ingin bicara denganmu."), change: { money: -100, heat: 12, trouble: "Legal" } }, unique: { outcome: tx("You lose the money, but the sock becomes a meme. Strangers yell at you on the street: \"it's the sock person!\"", "Uangmu hilang, tapi kaus kakinya jadi meme. Di jalan, orang asing meneriakimu, \"Eh, si kaus kaki!\""), change: { money: -100 }, size: { fans: 3 } } } }),
      ch(tx("I'll pass, Yin", "Aku tidak ikut, Yin"), tx("Yin says it's your loss. Yang looks at you and nods once.", "\"Kamu yang rugi, loh,\" kata Yin. Di sebelahnya, Yang menatapmu dan mengangguk sekali."), {}),
    ],
  },
  {
    id: "wholesome-call", category: "stat", title: tx("A Shelter Needs a Host", "Penampungan Hewan Butuh Host"), cast: tx("A local animal shelter", "Tempat penampungan hewan"), expression: "Happy",
    story: tx("An animal shelter asks you to host a charity livestream. Its puppies need homes.", "Sebuah penampungan hewan memintamu memandu livestream amal. Anak-anak anjing di sana butuh rumah."),
    choices: [
      ch(tx("Host the stream", "Pandu livestream-nya"), tx("Nine puppies get adopted on stream. One in a bow tie sleeps on your shoe for two hours: \"THE BOW TIE 😭🙏\"", "Sembilan anak anjing diadopsi selama livestream. Yang berdasi kupu-kupu tidur di sepatumu selama dua jam: \"DASINYA 😭🙏\""), { hiddenCost: true, change: { money: -30, heat: -5 }, size: { fans: 3 } }),
      ch(tx("I'm too busy", "Aku sedang sibuk"), tx("Someone else hosts it. You watch the whole thing from your couch.", "Akhirnya orang lain yang memandunya. Kamu menontonnya dari sofa sampai habis."), {}),
    ],
  },
  {
    id: "hide-haters", category: "stat", title: tx("Hide From the Haters", "Sembunyi dari Haters"), cast: tx("A crowd outside, and a drone", "Kerumunan di luar dan satu drone"), expression: "Shocked",
    story: tx("Your reputation is Infamous and your Heat is past 75. People are outside filming your window. One of them brought a drone.", "Reputasimu Tercela dan Heat-mu melewati 75. Di luar, orang-orang merekam jendelamu. Ada yang sampai membawa drone."),
    choices: [
      ch(tx("Hide from them", "Sembunyi dari mereka"), tx("You can now slip away from the crowd in Action → Special.", "Sekarang kamu bisa kabur dari kerumunan lewat Action → Spesial."), { opensSpecial: "hide-from-haters" }),
      ch(tx("Go to the window", "Muncul di jendela"), tx("You wave at them. The drone gets it on video, and you look like you're enjoying this.", "Kamu melambai kepada mereka. Drone itu merekamnya, dan kamu terlihat menikmati semua ini."), { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },
];

// ── Meltdowns (SD 3.9): forced, one choice, the variant's loss ──

const meltdown = (id: string, trouble: TroubleType, title: string, story: string, share: { followers?: number; haters?: number; money?: number }, loss: string): GameEvent => ({
  id, category: "stat", trouble, title, cast: tx("The whole internet", "Seisi internet"), expression: "Shocked", sticky: true, story,
  choices: [ch(tx("Wait it out", "Tunggu sampai reda"), `${tx("The drama passes. Your Heat drops by 40.", "Dramanya berlalu. Heat-mu turun 40.")} ${loss}`, { change: { heat: -40 }, share })],
});

const MELTDOWNS: GameEvent[] = [
  meltdown("meltdown-ratio", "Outrage", tx("Launched Into Space", "Terlempar ke Luar Angkasa"), tx("Your Heat hit 100. The drama trends so hard that it launches you into space. You stream from there to three viewers.", "Heat-mu mencapai 100. Saking trending-nya, drama ini melemparmu sampai ke luar angkasa. Kamu livestream dari sana, dan penontonnya tiga orang."), { haters: 0.2 }, tx("You get about 20% more haters.", "Haters-mu bertambah sekitar 20%.")),
  meltdown("meltdown-cancelled", "Outrage", tx("Canceled Week", "Seminggu Di-cancel"), tx("Your Heat hit 100. For a week, every post gets the same reply: \"who asked\". Your mom sends it too. She thinks it's a greeting.", "Heat-mu mencapai 100. Selama seminggu, semua post-mu mendapat balasan yang sama: \"siapa yang nanya\". Ibumu ikut mengirimnya. Beliau mengira itu sapaan."), { followers: -0.12 }, tx("You lose about 12% of your followers.", "Kamu kehilangan sekitar 12% Followers.")),
  meltdown("meltdown-pixel-jail", "Legal", tx("Pixel Jail", "Penjara Piksel"), tx("Your Heat hit 100. You spend the night in a tiny pixel jail cell. Your only viewer is a pigeon at the window.", "Heat-mu mencapai 100. Kamu bermalam di sel penjara piksel yang sempit. Penontonmu cuma seekor merpati di jendela."), { money: -0.25 }, tx("You lose about 25% of your money.", "Kamu kehilangan sekitar 25% uangmu.")),
  meltdown("meltdown-frozen", "Legal", tx("Account Frozen", "Akun Dibekukan"), tx("Your Heat hit 100. Flaunt locks your account until it's reviewed. The only reviewer is Dave, and Dave is on vacation.", "Heat-mu mencapai 100. Flaunt mengunci akunmu sampai selesai ditinjau. Petugas peninjaunya cuma Pak Dedi, dan Pak Dedi sedang cuti."), { followers: -0.1 }, tx("You lose about 10% of your followers.", "Kamu kehilangan sekitar 10% Followers.")),
  meltdown("meltdown-superfans", "Obsession", tx("The Superfan Squad", "Pasukan Superfan"), tx("Your Heat hit 100. Your superfans can copy you perfectly now. One of them runs your channel for a whole weekend.", "Heat-mu mencapai 100. Para superfan-mu kini bisa menirumu dengan sempurna. Salah satunya menjalankan akunmu sepanjang akhir pekan, tanpa kamu."), { followers: -0.15 }, tx("You lose about 15% of your followers.", "Kamu kehilangan sekitar 15% Followers.")),
  meltdown("meltdown-clone", "Obsession", tx("The Clone Account", "Akun Tiruan"), tx("Your Heat hit 100. A fan account copies you, but it posts more and dresses better. Some of your fans switch.", "Heat-mu mencapai 100. Sebuah akun fans menirumu, tapi lebih rajin posting dan bajunya lebih bagus. Sebagian fans-mu pindah ke sana."), { followers: -0.1 }, tx("You lose about 10% of your followers.", "Kamu kehilangan sekitar 10% Followers.")),
  meltdown("meltdown-nap", "Burnout", tx("The Nap of the Century", "Tidur Siang Abad Ini"), tx("Your Heat hit 100. You sleep on stream for eleven hours with a cat on you. The cat is famous now.", "Heat-mu mencapai 100. Saking lelahnya, kamu tertidur sebelas jam di tengah livestream dengan seekor kucing di atasmu. Sekarang kucingnya terkenal."), { followers: -0.12 }, tx("You lose about 12% of your followers.", "Kamu kehilangan sekitar 12% Followers.")),
  meltdown("meltdown-breakdown", "Burnout", tx("The Breakdown Stream", "Livestream Curhat Enam Jam"), tx("Your Heat hit 100. You haven't slept, and you stream about one sandwich for six hours. People quote you for weeks.", "Heat-mu mencapai 100. Karena kurang tidur, kamu membahas satu roti lapis selama enam jam di livestream. Kata-katamu dikutip orang sampai berminggu-minggu."), { haters: 0.15 }, tx("You get about 15% more haters.", "Haters-mu bertambah sekitar 15%.")),
];

// ── Scheduled (SD 9.6, year 1) ───────────────────────────────

const SCHEDULED_EVENTS: GameEvent[] = [
  {
    id: "new-year", category: "scheduled", title: tx("New Year on Flaunt", "Tahun Baru di Flaunt"), cast: tx("Everyone's resolutions", "Resolusi semua orang"), expression: "Happy",
    story: tx("It's a new year, and everyone on Flaunt has posted a resolution. Everyone except you.", "Tahun baru tiba, dan semua orang di Flaunt sudah memposting resolusi. Tinggal kamu yang belum."),
    choices: [
      ch(tx("Post your resolution", "Posting resolusimu"), tx("You promise to stop arguing in the comments. Someone says you can't do it, and you almost reply.", "Kamu berjanji tidak akan berdebat di komentar lagi. Ada yang bilang kamu tidak akan sanggup, dan kamu hampir saja membalasnya."), { size: { fans: 1 } }),
      ch(tx("Post a look back", "Posting kilas balik setahun"), tx("Your fans love the memories. Your haters love having a whole year of things to make fun of.", "Fans-mu senang bernostalgia. Haters-mu juga senang, karena dapat bahan ejekan setahun penuh."), { size: { fans: 2, haters: 1 } }),
    ],
  },
  {
    id: "spring-fashion-week", category: "scheduled", title: tx("Spring Fashion Week", "Pekan Mode Musim Semi"), cast: tx("Fashion people, sunglasses indoors", "Orang fashion, berkacamata hitam di dalam ruangan"), expression: "Delighted", niche: "Fashion",
    story: tx("It's fashion week. Every fashion creator in town is outside the shows, pretending not to wait for a photo.", "Pekan mode tiba. Semua kreator fashion di kota berdiri di luar gedung acara, pura-pura tidak sedang menunggu difoto."),
    choices: [
      ch(tx("Pose outside the shows", "Bergaya di luar gedung"), tx("You cross the same street nine times. Six accounts photograph you.", "Kamu menyeberangi jalan yang sama sampai sembilan kali. Enam akun memotretmu."), { size: { fans: 2 } }),
      ch(tx("Walk a show", "Jalan di runway"), tx("A producer needs a replacement model by four o'clock. You can now walk the runway in Action → Special.", "Seorang produser butuh model pengganti sebelum jam empat. Sekarang kamu bisa berjalan di runway lewat Action → Spesial."), { opensSpecial: "runway-walk" }),
      ch(tx("Sneak into a show", "Menyusup ke dalam gedung"), tx("You slip in behind a flower delivery and sit in the front row. Eleven minutes later, security walks you out on camera.", "Kamu menyelinap di belakang pengantar bunga dan duduk di barisan depan. Sebelas menit kemudian, satpam menggiringmu keluar di depan kamera."), { change: heat(10, "Legal"), size: { fans: 3, haters: 1 }, rolled: { bad: { outcome: tx("Security catches you and uses the footage in a training video. You're the example of who to stop.", "Satpam menangkapmu, lalu rekamannya dijadikan video pelatihan. Kamu contoh orang yang tidak boleh masuk."), change: heat(14, "Legal"), size: { fans: -1, haters: 2 } } } }),
      ch(tx("Roast every outfit", "Ejek semua outfit"), tx("Your roast is the most-watched video of the week. Everyone in it watched it too, and none of them are laughing.", "Video ejekanmu paling banyak ditonton minggu ini. Orang-orang yang kamu ejek juga menontonnya, dan tidak ada yang tertawa."), { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "halloween", category: "scheduled", title: tx("Halloween", "Halloween"), cast: tx("The whole feed, in costume", "Seisi Feed, memakai kostum"), expression: "Smug",
    story: tx("It's Halloween, and your whole feed is in costume. Everyone wants to know what you're doing.", "Halloween tiba, dan seisi Feed-mu memakai kostum. Semua orang penasaran apa rencanamu."),
    choices: [
      ch(tx("Visit a children's hospital", "Kunjungi rumah sakit anak"), tx("You join the costume parade. A kid dressed as a doctor says you need more candy, and the comments are all crying.", "Kamu ikut parade kostum di sana. Seorang anak berkostum dokter bilang kamu kekurangan permen. Kolom komentar banjir air mata."), { change: { heat: -3 }, size: { fans: 2 }, requires: ["Beloved", "Relatable"] }),
      ch(tx("Wear a clever costume", "Pakai kostum yang cerdas"), tx("You dress as the algorithm. You ignore everyone all night, then hug one person at random.", "Kamu berkostum sebagai algoritma. Semalaman kamu mengabaikan semua orang, lalu tiba-tiba memeluk satu orang secara acak."), { size: { fans: 1 } }),
      ch(tx("Wear an offensive costume", "Pakai kostum yang menyinggung"), tx("Your costume offends people and makes the news. Three of your friends tell the reporter they warned you.", "Kostummu menyinggung banyak orang sampai masuk berita. Kepada wartawan, tiga temanmu bilang mereka sudah memperingatkanmu."), { change: heat(10, "Outrage"), size: { fans: 2, haters: 3 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "mega-sale", category: "scheduled", title: tx("Mega Sale Day", "Hari Diskon Besar"), cast: tx("Every shop, screaming", "Semua toko, berteriak-teriak"), expression: "Shocked",
    story: tx("Every brand is having a big sale today. You have 64 discount codes, and you don't need anything.", "Hari ini semua brand mengadakan diskon besar. Kamu punya 64 kode diskon, padahal tidak butuh apa-apa."),
    choices: [
      ch(tx("Shop and post it", "Belanja, lalu posting"), tx("Your shopping video does great. You didn't need any of it, and you now own three lamps.", "Video belanjamu ramai. Tidak satu pun barangnya kamu butuhkan, dan sekarang kamu punya tiga lampu."), { change: { money: -40 }, size: { fans: 2 } }),
      ch(tx("Post what you're skipping", "Posting yang tidak kubeli"), tx("You list everything you're not buying today. Lots of people save it, but the ones who own those things take it personally.", "Kamu memposting daftar barang yang tidak kamu beli hari ini. Banyak yang menyimpannya, tapi yang telanjur punya barangnya tersinggung."), { size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "gift-season", category: "scheduled", title: tx("Gift Season", "Musim Kado"), cast: tx("Sponsors with ribbons", "Sponsor berpita"), expression: "Delighted",
    story: tx("Brands and fans are sending you gifts. One of them is a portrait of you made out of rice.", "Brand dan fans mengirimimu kado. Salah satunya potretmu yang dibuat dari beras."),
    choices: [
      ch(tx("Thank everyone on camera", "Berterima kasih di kamera"), tx("You read nine cards out loud, but you can't get through the tenth. Your fans are crying too.", "Kamu membacakan sembilan kartu ucapan, tapi tidak sanggup menyelesaikan yang kesepuluh. Fans-mu ikut menangis."), { size: { fans: 2 } }),
      ch(tx("Give the gifts away", "Bagi-bagikan kadonya"), tx("You hand the brands' gifts to strangers on the street. The strangers are thrilled. The brands are not.", "Kamu membagikan kado dari para brand kepada orang-orang di jalan. Yang menerima senang sekali. Brand-nya tidak."), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("You give away the rice portrait by mistake. The fan who spent 60 hours making it sees the video.", "Potret beras itu tidak sengaja ikut kamu bagikan. Fans yang membuatnya selama 60 jam melihat videomu."), size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "new-years-eve", category: "scheduled", title: tx("New Year's Eve", "Malam Tahun Baru"), cast: tx("A countdown and too much glitter", "Hitung mundur dan terlalu banyak glitter"), expression: "Happy",
    story: tx("It's the last night of the year, and your fans want to count down with you. Your bed looks really good.", "Ini malam terakhir tahun ini, dan fans-mu ingin menghitung mundur bersamamu. Tapi kasurmu terlihat sangat menggoda."),
    choices: [
      ch(tx("Countdown stream", "Livestream hitung mundur"), tx("Thousands of people type \"happy new year\" at the same time. The chat spends the first minute of the year frozen.", "Ribuan orang mengetik \"happy new year\" bersamaan. Akibatnya, chat-mu macet sepanjang menit pertama tahun baru."), { change: heat(3, "Burnout"), size: { fans: 2 } }),
      ch(tx("Log off early", "Log out dan tidur"), tx("The fireworks wake you for a minute. You go back to sleep and start the year fully rested.", "Kembang api sempat membangunkanmu. Kamu tidur lagi dan mengawali tahun dengan badan segar."), { change: { heat: -6 } }),
    ],
  },
];


// ── Big money, big risk (Milestone 5, decided Dec 14: event money depends on the event) ──
const BIG_MONEY: GameEvent[] = [
  {
    id: "the-family-offer", category: "chance", mood: "trouble", trouble: "Legal", title: tx("An Offer From the Family", "Tawaran dari Keluarga"), cast: tx("Two men in very nice suits", "Dua pria berjas rapi"), expression: "Shocked", minTier: "Rising", repeat: "once",
    story: tx("Two men in expensive suits sit down at your table. \"Our family admires your work. Here is $10,000. Someday, we may ask a small favor.\"", "Dua pria berjas mahal duduk di mejamu. \"Keluarga kami mengagumi karyamu. Ini $10.000. Suatu hari nanti, mungkin kami akan minta tolong sedikit.\""),
    choices: [
      ch(tx("Take the money", "Terima uangnya"), tx("You take the $10,000. They write your name in a little book. You owe them a favor now.", "Kamu menerima $10.000 itu. Mereka mencatat namamu di sebuah buku kecil. Sekarang kamu berutang budi kepada mereka."), { change: { money: 10_000, heat: 12, trouble: "Legal" }, flag: "owes:family", followUp: "family-favour", followUpDays: 14 }),
      ch(tx("I'll pass, gentlemen", "Terima kasih, tapi tidak"), tx("They smile, pay for your coffee and leave you a card. There's only a phone number on it.", "Mereka tersenyum, membayar kopimu, dan meninggalkan sebuah kartu. Isinya cuma nomor telepon."), {}),
    ],
  },
  {
    id: "family-favour", category: "stat", trouble: "Legal", title: tx("The Family Calls In the Favor", "Keluarga Menagih Janji"), cast: tx("The same two suits, less friendly", "Dua pria yang sama, kini kurang ramah"), expression: "Upset",
    story: tx("The two men are back. \"Promote our cousin's restaurant. Every day. Or return the gift, with interest.\"", "Kedua pria itu kembali. \"Promosikan restoran sepupu kami. Setiap hari. Atau kembalikan uang kami, dengan bunga.\""),
    choices: [
      ch(tx("Promote the restaurant", "Promosikan restorannya"), tx("You post about their restaurant every day. It's always empty and somehow very rich. Your followers have questions.", "Kamu memposting restoran itu setiap hari. Tempatnya selalu kosong, tapi entah kenapa uangnya banyak sekali. Followers-mu mulai curiga."), { change: { heat: 20, trouble: "Legal" }, size: { haters: 2 } }),
      ch(tx("Repay with interest", "Kembalikan plus bunga"), tx("You pay back $15,000. They count it twice and shake your hand. You don't owe them anything anymore.", "Kamu membayar $15.000. Mereka menghitungnya dua kali, lalu menjabat tanganmu. Utangmu lunas."), { change: { money: -15_000 } }),
    ],
  },
  {
    id: "mystery-brand", category: "chance", mood: "opportunity", title: tx("A Brand With No Website", "Brand Tanpa Website"), cast: tx("A rep who won't say the brand's name", "Perwakilan yang tidak mau menyebut nama brand-nya"), expression: "Smug", minTier: "Rising", repeat: "season",
    story: tx("A brand with no website and no products offers you a lot of money for a \"long-term partnership\". The contract is one line long.", "Sebuah brand tanpa website dan tanpa produk menawarimu banyak uang untuk \"kerja sama jangka panjang\". Kontraknya cuma satu kalimat."),
    choices: [
      ch(tx("Sign the contract", "Tanda tangani kontraknya"), tx("You sign, and the money lands within the hour. You still don't know what the brand sells.", "Kamu tanda tangan, dan belum sejam uangnya sudah masuk. Kamu masih tidak tahu brand itu menjual apa."), { moneyRange: [100, 50_000], change: { heat: 8, trouble: "Legal" } }),
      ch(tx("What do you sell?", "Kalian menjual apa?"), tx("The caller goes quiet. \"Who told you we sell things?\" They hang up, and the deal is off.", "Orang di telepon terdiam. \"Siapa yang bilang kami jualan?\" Teleponnya langsung ditutup, dan tawarannya batal."), {}),
    ],
  },
  {
    id: "double-or-nothing", category: "chance", mood: "trouble", trouble: "Legal", title: tx("The Double-or-Nothing Sponsor", "Sponsor Untung-Buntung"), cast: tx("A sponsor with a very shiny coin", "Sponsor dengan koin yang sangat mengilap"), expression: "Shocked", minTier: "Influencer", repeat: "season",
    story: tx("A sponsor wants to flip a coin live on your stream. If you win, they pay you. If you lose, you pay them.", "Sebuah sponsor ingin melempar koin di livestream-mu. Kalau menang, kamu dibayar. Kalau kalah, kamu yang membayar mereka."),
    choices: [
      ch(tx("Flip the coin", "Lempar koinnya"), tx("The coin goes up. Your whole chat stops typing.", "Koinnya melayang ke udara. Seisi chat berhenti mengetik."), { moneyRange: [-10_000, 10_000], change: { heat: 6, trouble: "Legal" }, size: { fans: 1 } }),
      ch(tx("I don't gamble", "Aku tidak berjudi"), tx("Your chat boos you. Your money stays exactly where it is.", "Seisi chat menyorakimu. Uangmu tetap aman di tempatnya."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "coin-launch", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Launch Your Own Coin", "Luncurkan Koinmu Sendiri"), cast: tx("Yin, with a laptop covered in stickers", "Yin, dengan laptop penuh stiker"), expression: "Smug", minTier: "Rising", bands: ["Controversial", "Infamous"], repeat: "season",
    story: tx("Yin wants to launch a digital coin with your face on it. He says it can't lose. Behind him, Yang shakes his head.", "Yin ingin meluncurkan koin digital bergambar wajahmu. Katanya tidak mungkin rugi. Di belakangnya, Yang menggeleng."),
    choices: [
      ch(tx("Launch the coin", "Luncurkan koinnya"), tx("Your face is now for sale. Strangers are arguing about how much it's worth.", "Wajahmu sekarang diperjualbelikan. Orang-orang asing berdebat soal harganya."), { moneyRange: [-5_000, 20_000], change: { heat: 12, trouble: "Legal" }, size: { haters: 2 } }),
      ch(tx("Yang's right, I'll pass", "Aku setuju dengan Yang"), tx("You turn it down, and Yang nods. Yin starts planning a coin with his own face on it.", "Kamu menolak, dan Yang mengangguk. Yin langsung merancang koin bergambar wajahnya sendiri."), {}),
    ],
  },
];

export const EVENT_LIBRARY: GameEvent[] = [...BIG_MONEY, ...OPPORTUNITY, ...TROUBLE, ...STORIES, ...STAT, ...MELTDOWNS, ...SCHEDULED_EVENTS];
