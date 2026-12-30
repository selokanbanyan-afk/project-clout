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
    story: tx("You find a designer jacket for $4 at a thrift store. It's worth twenty times that.", "Kamu menemukan jaket desainer seharga $4 di toko barang bekas. Harga aslinya dua puluh kali lipat."), reactsTo: ["risk:location", "trend:"],
    choices: [
      ch(tx("Post the find", "Posting temuanmu"), tx("Your comments fill up with people asking for the store's address.", "Kolom komentarmu penuh orang yang minta alamat tokonya."), { size: { fans: 2 } }),
      ch(tx("Resell it quietly", "Jual lagi diam-diam"), tx("You make $60, but a thrift account finds your listing and calls you greedy.", "Kamu untung $60, tapi sebuah akun thrift menemukan iklanmu dan menyebutmu serakah."), { change: { money: 60 }, size: { haters: 1 } }),
    ],
  },
  {
    id: "pigeon-supermodel", category: "chance", mood: "comedy", title: tx("A Pigeon in Your Photo", "Ada Merpati di Fotomu"), cast: tx("One extremely confident pigeon", "Seekor merpati yang percaya diri"), expression: "Shocked",
    story: tx("A pigeon walks into your photo and looks better than you.", "Seekor merpati masuk ke fotomu dan kelihatan lebih bagus dari kamu."), reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch(tx("Post the pigeon photo", "Posting foto merpatinya"), tx("The photo gets popular, but everyone only talks about the pigeon.", "Fotonya ramai, tapi semua orang cuma membahas merpatinya."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The pigeon gets its own fan account, and some of your fans leave to follow it.", "Merpati itu punya akun fans sendiri, dan sebagian fans-mu pindah ke sana."), size: { fans: -1 } }, unique: { outcome: tx("The pigeon becomes your mascot, and people ask about it under every post.", "Merpati itu jadi maskotmu, dan orang-orang menanyakannya di setiap post."), size: { fans: 3 }, flag: "mascot:pigeon" } } }),
      ch(tx("Crop the pigeon out", "Potong merpatinya"), tx("You post the photo without the pigeon, and a few people like it.", "Kamu memposting fotonya tanpa merpati, dan beberapa orang suka."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "accidental-flashmob", category: "chance", mood: "comedy", title: tx("Accidental Flash Mob", "Flash Mob Tidak Sengaja"), cast: tx("Forty strangers with a speaker", "Empat puluh orang asing dan satu speaker"), expression: "Shocked",
    story: tx("You're dancing for a video when forty strangers join in. Now you're all blocking a bus.", "Kamu sedang joget untuk video saat empat puluh orang asing ikut joget. Sekarang kalian menghalangi sebuah bus."), reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch(tx("Lead the dance", "Pimpin jogetnya"), tx("The video gets popular, but the bus driver files a complaint.", "Videonya ramai, tapi sopir busnya membuat laporan."), { change: heat(4, "Legal"), size: { fans: 2 }, rolled: { bad: { outcome: tx("Someone in the crowd knocks over a fruit stall, and people blame you.", "Seseorang yang ikut joget menabrak lapak buah, dan kamu yang disalahkan."), change: heat(8, "Legal"), size: { fans: -1, haters: 1 } } } }),
      ch(tx("Slip away", "Pergi diam-diam"), tx("You leave quietly, and the crowd keeps dancing without you.", "Kamu pergi diam-diam, dan mereka lanjut joget tanpamu."), {}),
    ],
  },
  {
    id: "tiny-duet", category: "chance", mood: "opportunity", title: tx("A 12-Follower Account Duets You", "Diajak Duet Akun 12 Followers"), cast: tx("A very small, very earnest creator", "Kreator kecil yang tulus"), expression: "Happy",
    story: tx("An account with 12 followers makes a duet of your post. People are waiting to see if you respond.", "Akun dengan 12 followers membuat duet dari post-mu. Orang-orang menunggu kamu membalas atau tidak."), reactsTo: ["content:short-video", "content:photo"],
    choices: [
      ch(tx("Duet them back", "Balas dengan duet"), tx("Your duet takes them from 12 followers to 3,000, and some of those people follow you too.", "Berkat duetmu, followers-nya naik dari 12 jadi 3.000, dan sebagian ikut mengikutimu."), { size: { fans: 2 } }),
      ch(tx("Ignore the duet", "Abaikan duetnya"), tx("People notice that you ignored it, and they think you're mean.", "Orang-orang sadar kamu mengabaikannya, dan mereka menganggapmu jahat."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "wrong-package", category: "chance", mood: "comedy", title: tx("The Wrong Package", "Paket Salah Alamat"), cast: tx("A courier on stop 94 of 120", "Kurir di alamat ke-94 dari 120"), expression: "Smug",
    story: tx("A courier leaves you a box of brand clothes, but it's addressed to {rival.handle}. It's your size.", "Kurir mengantar paket baju dari sebuah brand, tapi alamatnya untuk {rival.handle}. Ukurannya pas untukmu."), niche: "Fashion",
    choices: [
      ch(tx("Wear and post it", "Pakai dan posting"), tx("Some people love that you dared to do it, but others call it stealing.", "Ada yang suka keberanianmu, tapi ada juga yang bilang itu mencuri."), { change: heat(6, "Outrage"), size: { fans: 2, haters: 1 } }),
      ch(tx("Send it to {rival}", "Kirim ke {rival}"), tx("{rival.She} thanks the courier but doesn't mention you. Your fans notice and take your side.", "{rival} berterima kasih kepada kurirnya tanpa menyebutmu. Fans-mu sadar dan membelamu."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "called-it", category: "chance", mood: "opportunity", title: tx("You Called It", "Tebakanmu Benar"), cast: tx("Your old post, looking wise", "Post lamamu"), expression: "Smug",
    story: tx("A trend you joined last week is now huge. Someone finds your old post and says you were first.", "Tren yang kamu ikuti minggu lalu sekarang ramai sekali. Seseorang menemukan post lamamu dan bilang kamu yang duluan."), reactsTo: ["trend:"],
    choices: [
      ch(tx("Brag about it", "Pamer"), tx("You share your old post again. Many people are impressed, but some find it annoying.", "Kamu membagikan lagi post lamamu. Banyak yang kagum, tapi ada juga yang sebal."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Stay humble", "Tetap rendah hati"), tx("You say you were just lucky, and people like you more for it.", "Kamu bilang cuma beruntung, dan orang-orang jadi makin suka denganmu."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "ironic-ugly", category: "chance", mood: "comedy", title: tx("They Think Your Outfit Is a Joke", "Outfit-mu Dikira Bercanda"), cast: tx("The comment section, applauding", "Kolom komentar yang tertawa"), expression: "Shocked",
    story: tx("Your new outfit goes viral because people think it's a joke. You were serious.", "Outfit barumu viral karena orang-orang mengira kamu bercanda. Padahal kamu serius."), niche: "Fashion", reactsTo: ["content:photo"],
    choices: [
      ch(tx("Pretend you were joking", "Pura-pura memang bercanda"), tx("You start a series of ugly outfits, and viewers ask for more.", "Kamu membuat seri outfit jelek, dan penonton minta lagi."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Explain it was serious", "Bilang itu serius"), tx("Your explanation gets more views than the outfit, and people feel embarrassed for you.", "Video penjelasanmu lebih ramai dari outfit-nya, dan orang-orang ikut malu melihatnya."), { size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "mirror-crack", category: "chance", mood: "comedy", title: tx("The Mirror Cracked", "Cerminnya Retak"), cast: tx("A mirror, in eleven pieces", "Sebuah cermin yang jadi sebelas keping"), expression: "Shocked",
    story: tx("Your mirror cracks during a selfie. The photo is your best ever, but a broken mirror means bad luck.", "Cerminmu retak saat kamu selfie. Fotonya yang terbaik selama ini, tapi katanya cermin retak membawa sial."), reactsTo: ["content:photo"],
    choices: [
      ch(tx("Post the cracked selfie", "Posting selfie retaknya"), tx("The crack makes the photo look even cooler, and it gets popular.", "Retakannya membuat fotomu makin keren, dan fotonya jadi ramai."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("Your next three posts do badly, and people blame the mirror.", "Tiga post-mu berikutnya sepi, dan orang-orang menyalahkan cerminnya."), size: { fans: -1 } } } }),
      ch(tx("Buy a new mirror", "Beli cermin baru"), tx("You buy a new mirror for $30, and nothing bad happens.", "Kamu membeli cermin baru seharga $30, dan tidak ada sial yang datang."), { change: { money: -30 } }),
    ],
  },
  {
    id: "fashion-student", category: "chance", mood: "opportunity", title: tx("A Fashion Student Needs a Model", "Mahasiswa Mode Butuh Model"), cast: tx("A design student, awake since Tuesday", "Mahasiswa desain yang belum tidur sejak Selasa"), expression: "Happy",
    story: tx("A fashion student's model quit the day before the show. They ask you to wear their outfit made of zip ties.", "Model seorang mahasiswa mode mundur sehari sebelum acara. Dia memintamu memakai bajunya yang terbuat dari kabel ties."), niche: "Fashion",
    choices: [
      ch(tx("Model for them", "Jadi modelnya"), tx("You pay $20 for the taxi, and your photos from the show are everywhere.", "Kamu membayar taksi $20, dan fotomu di acara itu muncul di mana-mana."), { hiddenCost: true, change: { money: -20 }, size: { fans: 2 }, rolled: { bad: { outcome: tx("A zip tie snaps on the runway, and part of the outfit falls off.", "Satu kabel ties putus di tengah runway, dan sebagian bajunya lepas."), size: { haters: 2 } }, unique: { outcome: tx("The student wins a national prize and names you in every interview.", "Mahasiswa itu menang lomba nasional dan menyebut namamu di setiap wawancara."), size: { fans: 3 }, flag: "friend:designer" } } }),
      ch(tx("Say no politely", "Tolak baik-baik"), tx("The student finds another model that evening, and that person ends up in a magazine.", "Malam itu juga dia menemukan model lain, dan orang itu akhirnya masuk majalah."), {}),
    ],
  },
  {
    id: "laundromat-runway", category: "chance", mood: "comedy", title: tx("Runway at the Laundromat", "Catwalk di Tempat Laundry"), cast: tx("Three aunties with opinions", "Tiga ibu-ibu yang suka berkomentar"), expression: "Smug",
    story: tx("You're filming a runway walk at the laundromat. Three aunties start giving you scores out loud.", "Kamu sedang merekam video catwalk di tempat laundry. Tiga ibu-ibu mulai memberimu nilai keras-keras."), reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch(tx("Let them judge", "Biarkan mereka menilai"), tx("They give you a 4, a 6 and \"put a jacket on\", and your viewers laugh.", "Mereka memberimu nilai 4, 6, dan \"pakai jaket, nanti masuk angin\", dan penontonmu tertawa."), { size: { fans: 2 } }),
      ch(tx("Ask them to stop", "Minta mereka berhenti"), tx("They film you asking, and their video does better than yours.", "Mereka merekammu, dan video mereka lebih ramai dari videomu."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "rain-shoot", category: "chance", mood: "opportunity", title: tx("Rain on the Shoot", "Kehujanan Saat Pemotretan"), cast: tx("One cloud, directly above you", "Awan hujan tepat di atasmu"), expression: "Upset",
    story: tx("It starts pouring just before your photo shoot. The light is beautiful, but you'll get soaked.", "Hujan deras turun tepat sebelum kamu difoto. Cahayanya bagus, tapi kamu akan basah kuyup."), reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch(tx("Shoot in the rain", "Foto sambil hujan-hujanan"), tx("You get soaked, but the photos are stunning.", "Kamu basah kuyup, tapi fotonya bagus sekali."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The rain ruins your photos, your outfit and your phone. You pay $40 for the repair.", "Hujan merusak foto, baju, dan HP-mu. Kamu membayar servisnya $40."), change: { money: -40 }, size: { fans: -1 } } } }),
      ch(tx("Cancel the shoot", "Batalkan fotonya"), tx("Your outfit stays dry, but you have no photos.", "Bajumu tetap kering, tapi kamu tidak dapat foto."), {}),
    ],
  },
  {
    id: "creator-dinner", category: "chance", mood: "opportunity", title: tx("Invited to a Creator Dinner", "Diundang Makan Malam Kreator"), cast: tx("Twelve creators and one ring light", "Dua belas kreator dan satu ring light"), expression: "Delighted", minTier: "Micro",
    story: tx("You're invited to dinner with twelve big creators. It's a good chance to be seen.", "Kamu diundang makan malam bersama dua belas kreator besar. Ini kesempatan bagus untuk dikenal."),
    choices: [
      ch(tx("Go and network", "Datang dan berkenalan"), tx("You pay $40 for dinner, meet the other creators and gain new fans.", "Kamu membayar $40, berkenalan dengan kreator lain, dan dapat fans baru."), { hiddenCost: true, change: { money: -40 }, size: { fans: 2 }, rolled: { bad: { outcome: tx("You pay $40 for dinner and spill food on a big creator. Everyone sees the clip.", "Kamu membayar $40 untuk makan malam, lalu menumpahkan makanan ke seorang kreator besar. Semua orang melihat klipnya."), change: { money: -40 }, size: { fans: -1, haters: 2 } } } }),
      ch(tx("Stay home", "Di rumah saja"), tx("You eat noodles in bed and watch everyone's stories from the dinner.", "Kamu makan mi di kasur sambil menonton story mereka dari acara itu."), {}),
    ],
  },
  {
    id: "laugh-sound", category: "chance", mood: "comedy", title: tx("Your Laugh Became a Sound", "Tawamu Jadi Sound"), cast: tx("Fourteen thousand strangers", "Empat belas ribu orang asing"), expression: "Shocked",
    story: tx("Your ugliest laugh from an old video is now a trending sound. Strangers use it in their own videos.", "Tawa terjelekmu dari video lama sekarang jadi sound viral. Orang asing memakainya di video mereka."), reactsTo: ["content:short-video"],
    choices: [
      ch(tx("Say it's your laugh", "Bilang itu tawamu"), tx("People come to check that you're real, and a lot of them follow you.", "Orang-orang datang untuk memastikan itu kamu, dan banyak yang mengikutimu."), { size: { fans: 3, haters: 1 } }),
      ch(tx("Ask to be paid", "Minta bayaran"), tx("Flaunt pays you $40 for the sound, but people think you're greedy.", "Flaunt membayarmu $40 untuk sound itu, tapi orang-orang menganggapmu mata duitan."), { change: { money: 40 }, size: { haters: 2 } }),
    ],
  },
  {
    id: "neighbour-cat", category: "chance", mood: "comedy", title: tx("The Neighbor's Cat Steals the Shoot", "Kucing Tetangga Mencuri Perhatian"), cast: tx("Biscuit, a cat with presence", "Biskuit, kucing tetangga"), expression: "Delighted",
    story: tx("You lay out an outfit to photograph, and Biscuit, the neighbor's cat, lies down on it.", "Kamu menata baju untuk difoto, lalu Biskuit, kucing tetangga, tiduran di atasnya."),
    choices: [
      ch(tx("Photograph Biscuit too", "Foto Biskuit sekalian"), tx("The photo gets popular, and people ask for more of Biscuit.", "Fotonya ramai, dan orang-orang minta foto Biskuit lagi."), { size: { fans: 2 } }),
      ch(tx("Move Biscuit away", "Pindahkan Biskuit"), tx("Biscuit scratches you, so you don't post anything, and a few fans leave.", "Biskuit mencakarmu, jadi kamu batal posting, dan beberapa fans pergi."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "meme-template", category: "chance", mood: "comedy", title: tx("You Became a Meme Template", "Wajahmu Jadi Meme"), cast: tx("The entire internet, photoshopping", "Orang-orang yang suka mengedit foto"), expression: "Shocked",
    story: tx("A screenshot of your shocked face is now a meme, and people are using it everywhere.", "Screenshot wajah kagetmu jadi meme, dan orang-orang memakainya di mana-mana."),
    choices: [
      ch(tx("Share the memes", "Bagikan meme-nya"), tx("You repost the best ones, and strangers now recognize you in shops.", "Kamu membagikan yang paling lucu, dan sekarang orang asing mengenalimu di toko."), { size: { fans: 3, haters: 2 } }),
      ch(tx('Ask people to stop', "Minta mereka berhenti"), tx("People screenshot your request and turn that into a second meme.", "Orang-orang men-screenshot permintaanmu dan menjadikannya meme kedua."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "day-one-post", category: "chance", mood: "comedy", title: tx("Your First Post Resurfaces", "Post Pertamamu Muncul Lagi"), cast: tx("Past you, in a fedora", "Kamu yang dulu, pakai topi fedora"), expression: "Upset",
    story: tx("Someone finds your very first post and shares it. You're posing in a silly hat.", "Seseorang menemukan post pertamamu dan membagikannya. Di fotonya, kamu bergaya memakai topi yang konyol."),
    choices: [
      ch(tx("Recreate the photo", "Buat ulang fotonya"), tx("You use the same pose and the same hat, and people share both photos.", "Kamu memakai pose dan topi yang sama, dan orang-orang membagikan kedua fotonya."), { size: { fans: 2 } }),
      ch(tx("Delete the post", "Hapus post-nya"), tx("You delete it, and people start asking what you're trying to hide.", "Kamu menghapusnya, dan orang-orang mulai bertanya apa yang kamu sembunyikan."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "tailor-offer", category: "chance", mood: "opportunity", title: tx("A Tailor Wants a Shout-Out", "Penjahit Minta Dipromosikan"), cast: tx("A tailor with pins in their mouth", "Penjahit dengan jarum di mulutnya"), expression: "Happy", niche: "Fashion",
    story: tx("A local tailor offers to fix your clothes for free and pay you $30 if you promote their shop.", "Penjahit di dekat rumahmu menawarkan permak gratis dan $30 kalau kamu mempromosikan tokonya."),
    choices: [
      ch(tx("Shout them out", "Promosikan tokonya"), tx("You earn $30, and your post brings the shop a long line of customers.", "Kamu dapat $30, dan post-mu membuat tokonya ramai pelanggan."), { change: { money: 30 }, size: { fans: 1 } }),
      ch(tx("Turn it down", "Tolak tawarannya"), tx("The tailor says okay and doesn't ask again.", "Penjahit itu bilang oke dan tidak menawarkan lagi."), {}),
    ],
  },
  {
    id: "street-interview", category: "chance", mood: "opportunity", title: tx("How Much Is Your Outfit?", "Berapa Harga Outfit-mu?"), cast: tx("A street interviewer with a tiny microphone", "Pewawancara dengan mikrofon mungil"), expression: "Smug", reactsTo: ["risk:location"],
    story: tx("A street-style account with 400,000 followers stops you with a microphone and asks how much your outfit cost.", "Akun street style dengan 400.000 followers mencegatmu dan bertanya berapa harga outfit-mu."),
    choices: [
      ch(tx("Answer confidently", "Jawab dengan percaya diri"), tx("You say the price, and the video gets a lot of views.", "Kamu menyebut harganya, dan videonya ditonton banyak orang."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("You say it cost two thousand dollars. Someone finds the thrift store receipt in your old post.", "Kamu bilang harganya dua ribu dolar. Seseorang menemukan struk toko barang bekas di post lamamu."), size: { fans: -1, haters: 2 } }, unique: { outcome: tx("They like you so much that they make you a weekly guest on the account.", "Mereka suka sekali denganmu dan mengajakmu jadi tamu mingguan di akun itu."), size: { fans: 3 }, flag: "regular:street-interview" } } }),
      ch(tx("Run away", "Kabur"), tx("You run away, and they post it in slow motion with sad music.", "Kamu kabur, dan mereka mempostingnya dalam slow motion dengan musik sedih."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "mistaken-celebrity", category: "chance", mood: "comedy", title: tx("Mistaken for Someone Famous", "Dikira Orang Terkenal"), cast: tx("A tourist with a selfie stick", "Turis dengan tongsis"), expression: "Smug",
    story: tx("A tourist thinks you're a famous actor and wants a selfie with you.", "Seorang turis mengira kamu aktor terkenal dan mau selfie denganmu."),
    choices: [
      ch(tx("Pretend to be them", "Pura-pura jadi aktornya"), tx("You pose with the tourist's family. They post the photo, and your fans recognize you.", "Kamu berfoto dengan keluarga turis itu. Mereka memposting fotonya, dan fans-mu mengenalimu."), { size: { fans: 1 }, rolled: { bad: { outcome: tx("The real actor sees the post, and their fans make fun of you.", "Aktor aslinya melihat post itu, dan fans-nya mengejekmu."), size: { haters: 2 } } } }),
      ch(tx("Tell the truth", "Bilang yang sebenarnya"), tx("They take a photo with you anyway and follow you, in case you get famous later.", "Mereka tetap minta foto dan mengikutimu, siapa tahu nanti kamu terkenal."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "compliment-chain", category: "chance", mood: "opportunity", title: tx("The Compliment Chain", "Rantai Pujian"), cast: tx("A comment section, unusually nice", "Kolom komentar yang tumben ramah"), expression: "Delighted",
    story: tx("Strangers under your post start complimenting each other. There are already 600 nice replies.", "Orang-orang asing di bawah post-mu mulai saling memuji. Sudah ada 600 balasan yang ramah."),
    choices: [
      ch(tx("Like every comment", "Like semua komentar"), tx("It takes you an hour, and now people are complimenting you too.", "Butuh satu jam, dan sekarang orang-orang ikut memujimu."), { size: { fans: 2, haters: -1 } }),
      ch(tx("Post a screenshot", "Posting screenshot-nya"), tx("The screenshot brings you a few fans, but people stop giving compliments.", "Screenshot-nya membawa beberapa fans, tapi orang-orang berhenti saling memuji."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "mannequin-moved", category: "chance", mood: "comedy", title: tx("The Mannequin Moved", "Manekinnya Bergerak"), cast: tx("A mannequin, second from the left", "Manekin, nomor dua dari kiri"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("You film yourself by a shop window. In the video, one of the mannequins turns to look at you.", "Kamu merekam dirimu di depan etalase toko. Di videonya, satu manekin menoleh ke arahmu."),
    choices: [
      ch(tx("Post as horror video", "Posting jadi video horor"), tx("The video spreads, and the shop is now packed every weekend.", "Videonya menyebar, dan sekarang tokonya penuh setiap akhir pekan."), { size: { fans: 2 } }),
      ch(tx("Ask the store", "Tanya ke tokonya"), tx("The store says that window only has two mannequins, but your video shows three.", "Kata tokonya, etalase itu cuma punya dua manekin, tapi di videomu ada tiga."), {}),
    ],
  },
  {
    id: "karaoke-leak", category: "chance", mood: "comedy", title: tx("Karaoke Night Leak", "Video Karaokemu Bocor"), cast: tx("Your so-called best friend", "Temanmu sendiri"), expression: "Upset",
    story: tx("Your friend posts a video of you at karaoke without asking, and you're singing badly.", "Temanmu memposting video karaokemu tanpa izin, dan nyanyianmu fals sekali."),
    choices: [
      ch(tx("Share it yourself", "Posting sendiri"), tx("People like that you can laugh at yourself.", "Orang-orang suka karena kamu bisa menertawakan diri sendiri."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Make them delete it", "Suruh dia hapus"), tx("Your friend deletes it, but someone else uploads it again two minutes later.", "Temanmu menghapusnya, tapi dua menit kemudian orang lain memposting lagi videonya."), { size: { haters: 2 } }),
    ],
  },
  {
    id: "sample-sale", category: "chance", mood: "opportunity", title: tx("Sample Sale Stampede", "Berebut di Sample Sale"), cast: tx("Two hundred people and one rack", "Dua ratus orang dan satu rak"), expression: "Shocked", niche: "Fashion", reactsTo: ["trend:"],
    story: tx("A sample sale opens, and you and a woman in a big hat both want the last piece.", "Sample sale dibuka, dan kamu dan seorang ibu bertopi lebar mengincar baju terakhir yang sama."),
    choices: [
      ch(tx("Grab it before her", "Rebut duluan"), tx("You buy it for $50. The woman in the hat leaves an angry comment on your post.", "Kamu membelinya seharga $50. Ibu bertopi itu menulis komentar marah di post-mu."), { change: { money: -50 }, size: { fans: 2, haters: 1 } }),
      ch(tx("Film the crowd", "Rekam saja rebutannya"), tx("You narrate the fight like a nature documentary, and people quote it for days.", "Kamu mengisi suara rebutan itu seperti dokumenter satwa, dan orang-orang menirukannya berhari-hari."), { size: { fans: 2 } }),
    ],
  },
  {
    id: "tiny-podcast", category: "chance", mood: "opportunity", title: tx("A Podcast with Three Listeners", "Podcast dengan Tiga Pendengar"), cast: tx("A podcaster with a very nice microphone", "Podcaster dengan mikrofon yang sangat bagus"), expression: "Happy",
    story: tx("A podcast invites you as a guest. It only has three listeners.", "Sebuah podcast mengundangmu jadi tamu. Pendengarnya baru tiga orang."),
    choices: [
      ch(tx("Do the episode", "Ikut rekaman"), tx("The podcast goes from three listeners to thirty, and a few of them follow you.", "Pendengarnya naik dari tiga jadi tiga puluh, dan beberapa mengikutimu."), { size: { fans: 1 }, rolled: { bad: { outcome: tx("You talk too much about your ex, and one of the three listeners is your ex.", "Kamu terlalu banyak cerita soal mantanmu, dan ternyata satu dari tiga pendengarnya mantanmu."), size: { haters: 1 } }, unique: { outcome: tx("One of the three listeners is a magazine editor, and she wants to write about you.", "Satu dari tiga pendengarnya editor majalah, dan dia mau menulis tentangmu."), size: { fans: 3 }, flag: "contact:editor" } } }),
      ch(tx("Say no", "Tolak"), tx("They invite someone else, and the episode turns out well.", "Mereka mengundang orang lain, dan episodenya bagus."), {}),
    ],
  },
  {
    id: "brand-dm-typo", category: "chance", mood: "comedy", title: tx("A Brand DM With a Typo", "DM Brand yang Salah Ketik"), cast: tx("A brand intern, panicking", "Anak magang brand yang panik"), expression: "Smug",
    story: tx("A brand offers you $5000 by DM, then corrects it to $50. The intern asks you not to screenshot it.", "Sebuah brand menawarimu $5000 lewat DM, lalu mengoreksinya jadi $50. Anak magangnya memohon jangan di-screenshot."),
    choices: [
      ch(tx("Post a screenshot", "Posting screenshot-nya"), tx("The screenshot spreads, and the brand has to apologize. Some people feel sorry for the intern.", "Screenshot-nya menyebar, dan brand itu terpaksa minta maaf. Ada yang kasihan kepada anak magangnya."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Take the $50 job", "Ambil kerjaan $50-nya"), tx("You do the job and get $50. The intern thanks you.", "Kamu mengerjakannya dan dapat $50. Si anak magang berterima kasih."), { change: { money: 50 } }),
    ],
  },
  {
    id: "algorithm-blessing", category: "chance", mood: "opportunity", title: tx("A Lucky Day on Flaunt", "Hari Mujur di Flaunt"), cast: tx("The algorithm (shown as a cloud)", "Algoritma (gambarnya awan)"), expression: "Delighted",
    story: tx("Today, the algorithm shows everything you post to more people.", "Hari ini algoritma menunjukkan semua post-mu ke lebih banyak orang."),
    choices: [
      ch(tx("Post two normal posts", "Posting dua kali"), tx("Both posts do well, even the one of your lunch.", "Dua-duanya ramai, bahkan yang isinya cuma makan siang."), { size: { fans: 2 } }),
      ch(tx("Try your weird idea", "Coba ide anehmu"), tx("You post your weird idea, and it beats all your normal posts.", "Kamu memposting ide anehmu, dan hasilnya lebih ramai dari semua post biasamu."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The idea is too weird, and a few fans leave.", "Idenya terlalu aneh, dan beberapa fans pergi."), size: { fans: -1, haters: 1 } }, unique: { outcome: tx("Your weird idea becomes a trend, and everyone who copies it tags you.", "Ide anehmu jadi tren, dan semua yang meniru menandaimu."), size: { fans: 3 } } } }),
    ],
  },
];

// ── Chance: trouble (24) ─────────────────────────────────────

const TROUBLE: GameEvent[] = [
  // Outrage (7)
  {
    id: "stitched-out-of-context", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Quoted Out of Context", "Ucapanmu Dipotong"), cast: tx("An account that lives to be mad", "Akun yang hobinya marah-marah"), expression: "Shocked",
    story: tx("Someone shares only half of your caption. Now people think you hate farmers, and they're angry.", "Seseorang membagikan setengah caption-mu saja. Sekarang orang-orang mengira kamu benci petani, dan mereka marah."), reactsTo: ["tone:spicy"],
    choices: [
      ch(tx("Explain it calmly", "Jelaskan dengan tenang"), tx("Most people understand once they see the full caption, but a few still unfollow you.", "Kebanyakan orang paham setelah melihat caption lengkapnya, tapi beberapa tetap berhenti mengikutimu."), { change: { heat: -4 }, size: { fans: -1 } }),
      ch(tx("Provoke them more", "Pancing mereka lagi"), tx("You post that you hate farms too, and people get even angrier.", "Kamu memposting bahwa kamu juga benci sawah, dan orang-orang makin marah."), { change: heat(8, "Outrage"), size: { fans: 1, haters: 2 } }),
    ],
  },
  {
    id: "fake-fur", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Is That Real Fur?", "Itu Bulu Asli?"), cast: tx("Eight hundred concerned commenters", "Delapan ratus orang yang khawatir"), expression: "Upset", niche: "Fashion",
    story: tx("Your fake-fur coat looks real in the photo, and hundreds of people think you're wearing a dead fox.", "Mantel bulu palsumu kelihatan asli di foto, dan ratusan orang mengira itu bulu rubah sungguhan."), reactsTo: ["content:photo"],
    choices: [
      ch(tx("Show the label", "Tunjukkan labelnya"), tx("The label shows it's fake, and many people apologize. Some are now upset that it's plastic.", "Labelnya membuktikan itu palsu, dan banyak yang minta maaf. Sebagian sekarang marah karena bahannya plastik."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Ignore it", "Abaikan"), tx("You say nothing, so people think the fur is real.", "Kamu diam saja, jadi orang-orang mengira bulunya asli."), { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "socks-sandals", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("An Old Post Gets You in Trouble", "Post Lama Jadi Masalah"), cast: tx("Your five-year-old joke", "Leluconmu lima tahun lalu"), expression: "Upset",
    story: tx("Someone finds your old joke about people who wear socks with sandals. Those people are now furious.", "Seseorang menemukan lelucon lamamu soal orang yang memakai kaus kaki dengan sandal. Sekarang orang-orang itu marah besar."),
    choices: [
      ch(tx("Apologize to them", "Minta maaf ke mereka"), tx("They accept your apology, but some of your old fans think you gave in too easily.", "Mereka menerima maafmu, tapi beberapa fans lamamu merasa kamu terlalu mudah mengalah."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Stand by the joke", "Bela leluconmu"), tx("Thousands of people reply with photos of their feet in socks and sandals.", "Ribuan orang membalas dengan foto kaki mereka berkaus kaki dan sandal."), { change: heat(8, "Outrage"), size: { haters: 2 }, rolled: { bad: { outcome: tx("A celebrity who wears socks with sandals answers you, and fans take their side.", "Seorang artis yang suka memakai kaus kaki dan sandal membalasmu, dan fans memihak dia."), change: heat(12, "Outrage"), size: { fans: -2, haters: 2 } }, unique: { outcome: tx("You accidentally start a trend of going barefoot, and the news talks about you.", "Kamu tidak sengaja memulai tren nyeker, dan namamu disebut di berita."), size: { fans: 3, haters: 2 } } } }),
    ],
  },
  {
    id: "barista-clip", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Accused of Being Rude to a Barista", "Dituduh Kasar ke Barista"), cast: tx("A clip, very cleverly edited", "Klip yang diedit"), expression: "Shocked",
    story: tx("Someone edits a clip so it looks like you were rude to a barista. People are furious.", "Seseorang mengedit klip supaya kamu kelihatan kasar ke barista. Orang-orang marah besar."),
    choices: [
      ch(tx("Post the full clip", "Posting video lengkapnya"), tx("The full video proves you weren't rude, but some people have already unfollowed you.", "Video lengkapnya membuktikan kamu tidak kasar, tapi sebagian orang sudah telanjur berhenti mengikutimu."), { change: { heat: -6 }, size: { fans: -1 } }),
      ch(tx("Say nothing", "Diam saja"), tx("The barista says you were nice, but most people still believe the clip.", "Baristanya bilang kamu baik, tapi kebanyakan orang tetap percaya klip itu."), { change: heat(8, "Outrage"), size: { fans: -2 } }),
    ],
  },
  {
    id: "giveaway-bot", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("The Giveaway Winner Is a Bot", "Pemenang Giveaway-nya Bot"), cast: tx("@winner_8842193 (a bot)", "@winner_8842193 (sebuah bot)"), expression: "Upset",
    story: tx("You congratulate your giveaway winner, but it's a bot. The real people who entered are annoyed.", "Kamu memberi selamat ke pemenang giveaway-mu, tapi ternyata itu bot. Peserta yang asli jadi kesal."),
    choices: [
      ch(tx("Pick a new winner", "Pilih pemenang baru"), tx("You pay $40 for a second prize. This time a real person wins it.", "Kamu membayar $40 untuk hadiah kedua. Kali ini pemenangnya orang sungguhan."), { hiddenCost: true, change: { money: -40 }, size: { fans: 1 } }),
      ch(tx("Joke about it", "Jadikan bercandaan"), tx("You congratulate the bot as a joke, but the people who entered don't laugh.", "Kamu memberi selamat ke bot-nya untuk bercanda, tapi para peserta tidak tertawa."), { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "big-account-shade", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("A Big Account Insults You", "Dihina Akun Besar"), cast: tx("@nova.void (big name)", "@nova.void (kreator besar)"), expression: "Upset",
    story: tx("@nova.void, a much bigger creator, reposts your outfit and calls it boring. Everyone is waiting for your reply.", "@nova.void, kreator yang jauh lebih besar, me-repost outfit-mu dan bilang itu biasa saja. Semua orang menunggu balasanmu."),
    choices: [
      ch(tx("Reply with a joke", "Balas dengan bercanda"), tx("You joke about it, and people think you handled it well. Even Nova likes your reply.", "Kamu membalas dengan bercanda, dan orang-orang salut. Nova bahkan memberi like."), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx("Insult Nova back", "Hina balik"), tx("You share Nova's embarrassing old posts. The fight gets ugly, but it gets many views.", "Kamu membagikan post lama Nova yang memalukan. Pertengkarannya makin panas, tapi penontonnya banyak."), { change: heat(10, "Outrage"), size: { fans: 2, haters: 2 }, rolled: { bad: { outcome: tx("Nova's fans find your worst old posts and share them with everyone.", "Fans Nova menemukan post lamamu yang terburuk dan menyebarkannya ke semua orang."), change: heat(12, "Outrage"), size: { fans: -2, haters: 3 } } } }),
      ch(tx("Stay silent", "Diam saja"), tx("You don't reply, and people think you lost.", "Kamu tidak membalas, dan orang-orang menganggapmu kalah."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "holiday-mixup", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("You Got the Holiday Wrong", "Salah Tanggal Hari Raya"), cast: tx("A calendar app you no longer trust", "Aplikasi kalender yang salah"), expression: "Shocked",
    story: tx("You post a holiday greeting, but the holiday is still a month away.", "Kamu memposting ucapan hari raya, padahal hari rayanya masih sebulan lagi."),
    choices: [
      ch(tx("Apologize with a joke", "Minta maaf sambil bercanda"), tx("Most people laugh, but some who celebrate that holiday are hurt.", "Kebanyakan orang tertawa, tapi sebagian yang merayakannya tersinggung."), { size: { fans: -1 } }),
      ch(tx("Say you were joking", "Bilang itu bercanda"), tx("People ask what the joke was, and you can't explain it.", "Orang-orang bertanya lucunya di mana, dan kamu tidak bisa menjawab."), { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },

  // Legal (6)
  {
    id: "music-claim", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Copyright Claim", "Klaim Hak Cipta"), cast: tx("A record label's robot", "Robot sebuah label musik"), expression: "Upset", reactsTo: ["risk:copyrightMusic"],
    story: tx("You used a song you don't own in your video, and the record label sends you a copyright claim.", "Kamu memakai lagu milik orang lain di videomu, dan label musiknya mengirim klaim hak cipta."),
    choices: [
      ch(tx("Mute the video", "Matikan suara videonya"), tx("The video stays up without sound, and a few fans leave.", "Videonya tetap ada tanpa suara, dan beberapa fans pergi."), { size: { fans: -1 } }),
      ch(tx("Dispute the claim", "Ajukan banding"), tx("You send in the form, and now you have to wait for the label's answer.", "Kamu mengirim formulirnya, dan sekarang tinggal menunggu jawaban labelnya."), { change: heat(6, "Legal"), rolled: { bad: { outcome: tx("You lose. The video is taken down, your account gets a strike, and you pay $50.", "Kamu kalah. Videonya dihapus, akunmu kena strike, dan kamu harus membayar $50."), change: { heat: 12, trouble: "Legal", money: -50 }, size: { fans: -2 } }, unique: { outcome: tx("The label likes your video and wants to use it. You can now do the appeal in Special.", "Label itu suka videomu dan mau memakainya. Sekarang kamu bisa ikut sidang bandingnya di Spesial."), opensSpecial: "copyright-appeal", size: { fans: 2 } } } }),
    ],
  },
  {
    id: "landmark-fine", category: "chance", mood: "trouble", trouble: "Legal", title: tx("A Very Polite Fine", "Denda yang Sangat Sopan"), cast: tx("A security guard named Gerald", "Satpam bernama Pak Gerald"), expression: "Upset", reactsTo: ["risk:landmark"],
    story: tx("Gerald, a very polite security guard, says you need a permit to film here. He's giving you a fine.", "Pak Gerald, satpam yang sangat sopan, bilang syuting di sini harus ada izin. Kamu akan didenda."),
    choices: [
      ch(tx("Pay the fine", "Bayar dendanya"), tx("You pay $60, and Gerald wishes you a lovely afternoon.", "Kamu membayar $60, dan Pak Gerald mendoakan harimu menyenangkan."), { change: { money: -60 } }),
      ch(tx("Argue with Gerald", "Debat dengan Pak Gerald"), tx("Gerald listens politely, then gives you a second, bigger fine.", "Pak Gerald mendengarkan dengan sopan, lalu memberimu denda kedua yang lebih besar."), { change: heat(10, "Legal"), size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("A video of the argument spreads, and everyone takes Gerald's side.", "Video debat kalian menyebar, dan semua orang memihak Pak Gerald."), change: heat(14, "Legal"), size: { fans: -2, haters: 2 } } } }),
      ch(tx("Come back at night", "Balik lagi nanti malam"), tx("You find out when Gerald takes his break. You can now sneak in from Action → Special.", "Kamu mencari tahu kapan Pak Gerald istirahat. Sekarang kamu bisa menyelinap masuk lewat Action → Spesial."), { opensSpecial: "sneak-landmark" }),
    ],
  },
  {
    id: "knockoff-dm", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Is That a Knockoff?", "Itu Tas Palsu?"), cast: tx("A luxury brand's legal team", "Tim hukum brand mewah"), expression: "Shocked", niche: "Fashion",
    story: tx("A luxury brand's lawyers message you about the bag in your post. They know it's fake.", "Pengacara sebuah brand mewah menghubungimu soal tas di post-mu. Mereka tahu itu palsu."),
    choices: [
      ch(tx("Take the post down", "Hapus post-nya"), tx("You take it down, and the lawyers leave you alone. A few fans leave too.", "Kamu menghapus post-nya, dan para pengacara tidak mengganggumu lagi. Beberapa fans ikut pergi."), { size: { fans: -1 } }),
      ch(tx("Say it's a parody", "Bilang itu parodi"), tx("Nobody believes you, and the lawyers want your explanation in writing.", "Tidak ada yang percaya, dan para pengacara minta penjelasan tertulis."), { change: heat(10, "Legal"), size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "forgot-ad", category: "chance", mood: "trouble", trouble: "Legal", title: tx("You Forgot the #ad", "Lupa Menulis #ad"), cast: tx("A very online consumer watchdog", "Akun pengawas iklan"), expression: "Upset", reactsTo: ["content:gifted", "content:brand-deal"],
    story: tx("You forgot to put #ad on a sponsored post. An account that looks for hidden ads has noticed.", "Kamu lupa menulis #ad di post sponsormu, dan akun pengawas iklan menyadarinya."),
    choices: [
      ch(tx("Add it and apologize", "Tambahkan dan minta maaf"), tx("You add #ad and apologize. Some fans are hurt that you were paid to like it.", "Kamu menambahkan #ad dan minta maaf. Sebagian fans kecewa karena ternyata pujianmu dibayar."), { size: { fans: -1 } }),
      ch(tx("Leave it unchanged", "Biarkan saja"), tx("The account files an official report against you.", "Akun itu melaporkanmu secara resmi."), { change: heat(8, "Legal"), size: { haters: 1 } }),
    ],
  },
  {
    id: "street-permit", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Do You Have a Permit?", "Ada Izinnya?"), cast: tx("A city officer with a clipboard", "Petugas kota dengan papan jalan"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("A city officer asks for your filming permit, but you don't have one.", "Petugas kota menanyakan izin syutingmu, tapi kamu tidak punya."),
    choices: [
      ch(tx("Buy a permit", "Beli izinnya"), tx("You pay $30 and film all day without trouble.", "Kamu membayar $30 dan syuting seharian tanpa masalah."), { change: { money: -30 } }),
      ch(tx("Film anyway", "Tetap syuting"), tx("People like the video, but the officer says you'll get an official letter.", "Orang-orang suka videonya, tapi petugas itu bilang kamu akan dapat surat resmi."), { followUp: "permit-letter", followUpDays: 7, change: heat(8, "Legal"), size: { fans: 2 } }),
    ],
  },
  {
    id: "fine-print", category: "chance", mood: "trouble", trouble: "Legal", title: tx("The Fine Print", "Tulisan Kecil di Kontrak"), cast: tx("A brand you've never heard of", "Brand yang belum pernah kamu dengar"), expression: "Smug",
    story: tx("A brand you can't find online offers you $120. The contract says they own your face forever.", "Brand yang tidak ada di internet menawarimu $120. Di kontraknya tertulis wajahmu jadi milik mereka selamanya."),
    choices: [
      ch(tx('Say no', "Tolak"), tx("You say no and keep the rights to your own face.", "Kamu menolak, jadi hak atas wajahmu tetap milikmu."), {}),
      ch(tx("Sign it", "Tanda tangan"), tx("You get $120. Your face is now on toothpaste in a country you've never visited.", "Kamu dapat $120. Sekarang wajahmu ada di kemasan pasta gigi di negara yang belum pernah kamu datangi."), { change: { money: 120, heat: 12, trouble: "Legal" }, flag: "contract:face", rolled: { bad: { outcome: tx("You get $120. Your face goes on a bad toothpaste, and people blame you.", "Kamu dapat $120. Wajahmu dipasang di pasta gigi yang jelek, dan orang-orang menyalahkanmu."), change: { money: 120, heat: 16, trouble: "Legal" }, size: { fans: -2, haters: 2 } } } }),
    ],
  },

  // Obsession (5, plus "A fan keeps showing up")
  {
    id: "knows-shoe-size", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("A Superfan Knows Your Shoe Size", "Superfan Tahu Ukuran Sepatumu"), cast: tx("@number1fan_forever", "@number1fan_forever"), expression: "Shocked",
    story: tx("A superfan comments that your shoes are too small. They're right, but you never told anyone your shoe size.", "Seorang superfan berkomentar sepatumu kekecilan. Dia benar, padahal kamu tidak pernah memberi tahu ukuran sepatumu."),
    choices: [
      ch(tx("Ask fans for privacy", "Minta privasi"), tx("You ask fans to respect your privacy, and a few superfans feel hurt and leave.", "Kamu meminta fans menghargai privasimu, dan beberapa superfan tersinggung lalu pergi."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Thank them", "Ucapkan terima kasih"), tx("The next day, new shoes arrive at your home, but you never gave them your address.", "Besoknya, sepatu baru sampai di rumahmu, padahal kamu tidak pernah memberi tahu alamatmu."), { change: heat(8, "Obsession"), size: { fans: 1 } }),
    ],
  },
  {
    id: "doppelganger", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Your Doppelgänger", "Kembaranmu"), cast: tx("A fan who dresses exactly like you", "Fans yang bajunya selalu sama denganmu"), expression: "Shocked", niche: "Fashion",
    story: tx("A fan copies your outfit every day and posts it an hour before you do. Now people ask who is copying who.", "Seorang fans meniru outfit-mu setiap hari dan mempostingnya sejam sebelum kamu. Sekarang orang bertanya siapa yang meniru siapa."),
    choices: [
      ch(tx("Post a photo together", "Posting foto berdua"), tx("You ask people to guess who's the original, and half of them get it wrong, including your mom.", "Kalian meminta orang menebak siapa yang asli. Separuhnya salah, termasuk ibumu."), { change: heat(6, "Obsession"), size: { fans: 2 } }),
      ch(tx("Ask them to stop", "Minta dia berhenti"), tx("They post a crying video in your outfit, and some fans take their side.", "Dia memposting video menangis sambil memakai outfit-mu, dan sebagian fans membelanya."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "concerning-fan-art", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Concerning Fan Art", "Fan Art yang Terlalu Detail"), cast: tx("A talented, intense artist", "Seniman berbakat yang agak intens"), expression: "Upset",
    story: tx("A fan paints you as royalty, but the background shows the street you live on.", "Seorang fans melukismu seperti bangsawan, tapi latarnya jalan tempat kamu tinggal."),
    choices: [
      ch(tx("Ask to blur it", "Minta diburamkan"), tx("They blur the street within an hour and apologize.", "Dalam sejam jalannya sudah diburamkan, dan dia minta maaf."), { change: { heat: -4 } }),
      ch(tx("Repost the painting", "Repost lukisannya"), tx("The painting is a hit, but someone in the comments finds out your house number.", "Lukisannya ramai, tapi seseorang di komentar jadi tahu nomor rumahmu."), { change: heat(10, "Obsession"), size: { fans: 2 } }),
    ],
  },
  {
    id: "cafe-sleuths", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Fans Found Your Café", "Fans Menemukan Kafemu"), cast: tx("A group chat with a map", "Grup chat yang punya peta"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("Fans found your favorite café from a reflection in your photo. Now a long line of them is waiting to see you.", "Fans menemukan kafe favoritmu dari pantulan di fotomu. Sekarang mereka antre panjang untuk bertemu denganmu."),
    choices: [
      ch(tx("Switch to another café", "Pindah ke kafe lain"), tx("Nobody bothers you at the new café, but a few fans are sad you left and unfollow.", "Tidak ada yang mengganggumu di kafe baru, tapi beberapa fans sedih kamu pergi dan berhenti mengikutimu."), { size: { fans: -1 } }),
      ch(tx("Keep going there", "Tetap ke kafe itu"), tx("You sign cups and take photos with fans, and the café names a drink after you.", "Kamu menandatangani gelas dan berfoto dengan fans, dan kafenya membuat minuman dengan namamu."), { change: heat(8, "Obsession"), size: { fans: 1 }, rolled: { bad: { outcome: tx("A fan follows you home from the café, so you have to change your route and your door lock.", "Seorang fans mengikutimu pulang dari kafe, jadi kamu harus ganti rute dan kunci pintu."), change: heat(14, "Obsession"), size: { fans: -1 } } } }),
    ],
  },
  {
    id: "forty-two-parcels", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Forty-Two Parcels", "Empat Puluh Dua Paket"), cast: tx("Your mail carrier, sweating", "Tukang posmu, bercucuran keringat"), expression: "Shocked",
    story: tx("Fans sent you 42 parcels, and twelve came to your home. You never shared that address.", "Fans mengirimimu 42 paket. Dua belas sampai di rumahmu, padahal kamu tidak pernah memberi tahu alamatnya."),
    choices: [
      ch(tx("Donate the gifts", "Sumbangkan hadiahnya"), tx("You give everything to a shelter, and now your fans want to send gifts there too.", "Kamu memberikan semuanya ke panti, dan sekarang fans-mu juga mau mengirim hadiah ke sana."), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx("Open them on camera", "Unboxing di depan kamera"), tx("The video gets huge views. The next week, twice as many parcels arrive at your home.", "Videonya ditonton banyak orang. Minggu depannya, paket yang datang ke rumahmu dua kali lebih banyak."), { change: heat(8, "Obsession"), size: { fans: 2 } }),
    ],
  },

  // Burnout (6)
  {
    id: "posting-streak", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("The 30-Day Streak", "Streak 30 Hari"), cast: tx("Your streak counter, glowing", "Penghitung streak-mu, menyala terang"), expression: "Upset",
    story: tx("You've posted every day for 30 days. It's 2 a.m., and you have no ideas left for today's post.", "Kamu sudah posting 30 hari berturut-turut. Sekarang jam 2 pagi, dan kamu kehabisan ide untuk post hari ini."),
    choices: [
      ch(tx("Skip it and sleep", "Lewatkan, lalu tidur"), tx("You lose the streak, but you sleep for nine hours. A few fans leave.", "Streak-mu putus, tapi kamu tidur sembilan jam. Beberapa fans pergi."), { change: { heat: -6 }, size: { fans: -1 } }),
      ch(tx("Post something anyway", "Tetap posting"), tx("You post a blurry 2 a.m. selfie. The streak goes on, but you're even more tired.", "Kamu memposting selfie buram jam 2 pagi. Streak-mu lanjut, tapi kamu makin capek."), { change: heat(8, "Burnout"), size: { fans: 1 } }),
    ],
  },
  {
    id: "caption-fog", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Too Tired to Write", "Terlalu Lelah untuk Mengetik"), cast: tx("Your keyboard", "Keyboard-mu"), expression: "Shocked",
    story: tx("You were so tired that you posted \"asdfgh\" and don't remember it. It already has 900 likes.", "Saking capeknya, kamu memposting \"asdfgh\" dan tidak ingat. Like-nya sudah 900."),
    choices: [
      ch(tx("Delete it", "Hapus post-nya"), tx("You delete it, and only a few people ask where it went.", "Kamu menghapusnya, dan cuma sedikit yang bertanya."), {}),
      ch(tx("Say it's art", "Bilang itu seni"), tx("People decide \"asdfgh\" is deep, and someone gets it as a tattoo.", "Orang-orang menganggap \"asdfgh\" punya makna dalam, dan ada yang menjadikannya tato."), { change: heat(4, "Burnout"), rolled: { bad: { outcome: tx("People think you're asking for help, and some fans leave because it worries them.", "Orang-orang mengira kamu minta tolong, dan sebagian fans pergi karena khawatir."), change: heat(6, "Burnout"), size: { fans: -1, haters: 1 } } }, size: { fans: 2 } }),
    ],
  },
  {
    id: "asleep-on-camera", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Asleep on Camera", "Ketiduran di Depan Kamera"), cast: tx("A ring light, still on", "Ring light yang masih menyala"), expression: "Upset", reactsTo: ["content:livestream", "content:short-video"],
    story: tx("You fell asleep while filming, and the video was posted anyway. It's forty minutes of you snoring.", "Kamu ketiduran saat merekam, dan videonya tetap terposting. Isinya empat puluh menit kamu mendengkur."),
    choices: [
      ch(tx("Laugh about it", "Tertawakan saja"), tx("You laugh along, and some people now play your snoring to fall asleep.", "Kamu ikut tertawa, dan sekarang ada yang memutar suara dengkuranmu supaya bisa tidur."), { size: { fans: 1 } }),
      ch(tx("Say it was planned", "Bilang itu disengaja"), tx("You call it an ASMR experiment, but nobody believes you, and people make fun of you.", "Kamu bilang itu eksperimen ASMR, tapi tidak ada yang percaya, dan kamu ditertawakan."), { change: heat(4, "Burnout"), size: { haters: 1 } }),
    ],
  },
  {
    id: "overbooked", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Three Shoots, One Afternoon", "Tiga Syuting dalam Satu Siang"), cast: tx("Your calendar, red", "Kalendermu, merah semua"), expression: "Upset",
    story: tx("You accidentally promised three brands the same two o'clock shoot, and all three have already set up.", "Kamu tidak sengaja menjanjikan syuting jam dua ke tiga brand, dan ketiganya sudah siap."),
    choices: [
      ch(tx("Do all three", "Kerjakan semuanya"), tx("You finish all three shoots and earn $60, but you're exhausted.", "Ketiganya selesai dan kamu mendapat $60, tapi kamu capek sekali."), { change: { money: 60, heat: 10, trouble: "Burnout" } }),
      ch(tx("Cancel two", "Batalkan dua syuting"), tx("One brand understands, but the other complains about you online.", "Satu brand mengerti, tapi yang satu lagi mengeluh tentangmu di internet."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "3am-comments", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Reading Every Comment at 3 a.m.", "Membaca Semua Komentar Jam 3 Pagi"), cast: tx("Your own face, lit by your phone", "Wajahmu sendiri, diterangi layar HP"), expression: "Upset",
    story: tx("It's 3 a.m. and you've just read every mean comment about you.", "Sekarang jam 3 pagi, dan kamu baru selesai membaca semua komentar jahat tentangmu."),
    choices: [
      ch(tx("Put your phone away", "Taruh HP-nya"), tx("You finally fall asleep, and in the morning the comments bother you less.", "Akhirnya kamu tertidur, dan paginya komentar itu tidak terlalu mengganggu lagi."), { change: { heat: -4 } }),
      ch(tx("Reply to every hater", "Balas semua haters-mu"), tx("You argue with haters until 5 a.m. Now you're worn out, and even more people are angry.", "Kamu berdebat dengan haters sampai jam 5 pagi. Sekarang kamu capek, dan makin banyak yang marah."), { change: heat(8, "Burnout"), size: { haters: 2 } }),
    ],
  },
  {
    id: "friend-intervention", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Your Friends Are Worried", "Teman-temanmu Khawatir"), cast: tx("Three friends and a slideshow", "Tiga teman dan satu presentasi"), expression: "Upset",
    story: tx("Your friends think you're always on your phone, so they made a slideshow to convince you to rest.", "Teman-temanmu merasa kamu main HP terus, jadi mereka membuat presentasi supaya kamu mau istirahat."),
    choices: [
      ch(tx("Take a day off", "Libur dulu sehari"), tx("You play cards with them all evening and feel better. A few fans think you've quit.", "Kamu main kartu dengan mereka sampai malam dan merasa lebih baik. Beberapa fans mengira kamu berhenti."), { change: { heat: -10 }, size: { fans: -1 } }),
      ch(tx("Promise to rest later", "Janji istirahat nanti"), tx("They show you a list of all the times you've promised that before. Your fans laugh when you post it.", "Mereka menunjukkan daftar semua janjimu yang dulu. Fans-mu tertawa saat kamu mempostingnya."), { change: heat(6, "Burnout"), size: { fans: 1 } }),
    ],
  },
];

// ── Event stories: 3 beats each, one after another (approved Dec 14) ──

const STORIES: GameEvent[] = [
  // The Cursed Thrift Jacket
  {
    id: "jacket-1", category: "chance", mood: "opportunity", title: tx("A Jacket With a Warning", "Jaket dengan Peringatan"), cast: tx("A vintage jacket (story 1 of 3)", "Jaket vintage (cerita 1 dari 3)"), expression: "Delighted", niche: "Fashion", repeat: "once", reactsTo: ["risk:location", "trend:"],
    story: tx("You find a perfect vintage jacket. A note in the pocket says \"do not photograph this jacket\".", "Kamu menemukan jaket vintage yang bagus. Di sakunya ada catatan: \"jangan foto jaket ini\"."),
    choices: [
      ch(tx("Buy it, post it", "Beli, lalu posting"), tx("The photos look incredible, but your phone keeps changing the word \"jacket\" to \"return it\".", "Fotonya bagus sekali, tapi HP-mu terus mengubah kata \"jaket\" menjadi \"kembalikan\"."), { change: { money: -20 }, size: { fans: 2 }, followUp: "jacket-2", followUpDays: 2, flag: "story:jacket" }),
      ch(tx("Leave it there", "Tinggalkan di toko"), tx("You hang it back up. When you look again from the door, the jacket has turned to face you.", "Kamu menggantungnya lagi. Saat kamu menengok dari pintu, jaketnya sudah menghadap ke arahmu."), {}),
    ],
  },
  {
    id: "jacket-2", category: "stat", title: tx("The Jacket Is Trending", "Jaketnya Trending"), cast: tx("The jacket, again (story 2 of 3)", "Jaket itu lagi (cerita 2 dari 3)"), expression: "Shocked",
    story: tx("Every photo in the jacket does well, but your ring light goes out whenever you take it off.", "Semua fotomu dengan jaket itu ramai, tapi ring light-mu mati setiap kali kamu melepasnya."),
    choices: [
      ch(tx("Keep wearing it", "Tetap pakai jaketnya"), tx("Your posts keep doing well, so you wear the jacket all the time, even to sleep.", "Post-mu tetap ramai, jadi jaketnya kamu pakai terus, bahkan saat tidur."), { size: { fans: 2, haters: 1 }, followUp: "jacket-3", followUpDays: 2 }),
      ch(tx("Return the jacket", "Kembalikan jaketnya"), tx("The shop says they never sold you that jacket, but they take it back anyway.", "Kata tokonya mereka tidak pernah menjual jaket itu, tapi mereka tetap menerimanya."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "jacket-3", category: "stat", trouble: "Obsession", title: tx("The Jacket's Original Owner", "Pemilik Asli Jaketnya"), cast: tx("A 90-year-old former model (story 3 of 3)", "Mantan model berumur 90 tahun (cerita 3 dari 3)"), expression: "Delighted",
    story: tx("A 90-year-old former model messages you: \"That's my jacket. I'd like one more photo shoot in it.\"", "Seorang mantan model berumur 90 tahun mengirimimu pesan: \"Itu jaket saya. Saya ingin difoto sekali lagi memakainya.\""),
    choices: [
      ch(tx("Do the shoot together", "Foto bersama"), tx("She teaches you how to pose, and the photos are your best ever. Your ring light works again.", "Beliau mengajarimu berpose, dan itu foto terbaikmu selama ini. Ring light-mu juga normal lagi."), { size: { fans: 3 }, flag: "story:jacket-done", feedPost: tx("Shot with the jacket's first owner. She taught me everything in 40 minutes 🖤", "Foto bareng pemilik pertama jaket ini. Cuma 40 menit, dan beliau ngajarin aku semuanya 🖤") }),
      ch(tx("Keep the jacket", "Simpan jaketnya"), tx("Her grandchildren find your account and are angry that you refused. That afternoon, your ring light breaks.", "Cucu-cucunya menemukan akunmu dan marah karena kamu menolak. Sore itu, ring light-mu rusak."), { change: heat(8, "Outrage"), size: { fans: 1, haters: 3 } }),
    ],
  },
  // Grandma Joins Flaunt
  {
    id: "grandma-1", category: "chance", mood: "comedy", title: tx("Grandma Made an Account", "Nenek Punya Akun"), cast: tx("Your grandma (story 1 of 3)", "Nenekmu (cerita 1 dari 3)"), expression: "Shocked", repeat: "once", minTier: "Micro",
    story: tx("Your grandma joined Flaunt and commented \"WHO IS THIS. CALL YOUR GRANDMOTHER\" on your best post.", "Nenekmu bergabung di Flaunt dan berkomentar \"INI SIAPA. TELEPON NENEKMU\" di post terbaikmu."),
    choices: [
      ch(tx("Introduce her to fans", "Kenalkan ke fans-mu"), tx("Your fans love her right away: \"she's the main character now sorry\".", "Fans-mu langsung suka: \"maaf ya sekarang tokoh utamanya nenek\"."), { size: { fans: 1 }, followUp: "grandma-2", followUpDays: 2, flag: "story:grandma" }),
      ch(tx("Pretend she's a stranger", "Pura-pura tidak kenal"), tx("She posts your baby photos to prove she's your grandma.", "Nenek memposting foto bayimu untuk membuktikan dia nenekmu."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "grandma-2", category: "stat", title: tx("Grandma Is Going Viral", "Nenek Viral"), cast: tx("Grandma, knitting (story 2 of 3)", "Nenek, sedang merajut (cerita 2 dari 3)"), expression: "Shocked",
    story: tx("A video of your grandma knitting got more likes in an hour than you got all month.", "Video Nenek merajut dapat lebih banyak like dalam sejam daripada kamu dalam sebulan."),
    choices: [
      ch(tx("Collab with Grandma", "Collab dengan Nenek"), tx("You hold the yarn while she knits, and people find it adorable: \"protect her\".", "Kamu memegang benang sementara Nenek merajut, dan orang-orang gemas: \"jaga nenek ini\"."), { size: { fans: 2 }, followUp: "grandma-3", followUpDays: 2 }),
      ch(tx("Compete with Grandma", "Saingi Nenek"), tx("You post your own knitting video. Your sweater has three sleeves, but someone still wants to buy one.", "Kamu memposting video merajutmu sendiri. Sweater-mu berlengan tiga, tapi tetap ada yang mau beli."), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("People compare the two videos and say Grandma's is much better.", "Orang-orang membandingkan kedua video, dan kata mereka punya Nenek jauh lebih bagus."), size: { fans: -2, haters: 1 } } } }),
    ],
  },
  {
    id: "grandma-3", category: "stat", title: tx("Grandma Gets a Brand Deal", "Nenek Dapat Brand Deal"), cast: tx("Grandma and a yarn company (story 3 of 3)", "Nenek dan perusahaan benang (cerita 3 dari 3)"), expression: "Delighted",
    story: tx("A yarn brand offers Grandma more money than you've ever made, and she asks you to be her manager.", "Sebuah brand benang menawari Nenek bayaran yang lebih besar dari semua penghasilanmu, dan Nenek memintamu jadi manajernya."),
    choices: [
      ch(tx("Be her manager", "Jadi manajer Nenek"), tx("You get the brand to pay her double, and she gives you ten percent.", "Kamu berhasil membuat bayarannya jadi dua kali lipat, dan Nenek memberimu sepuluh persen."), { change: { money: 80 }, size: { fans: 2 }, flag: "story:grandma-done", feedPost: tx("My grandma got a brand deal before me and honestly? deserved 🧶", "nenekku dapet brand deal duluan dan jujur? emang pantes 🧶") }),
      ch(tx("Complain in a post", "Mengeluh di Flaunt"), tx("You post \"some people just have connections\", and people are angry that you're jealous of your own grandma.", "Kamu memposting \"enak ya kalau punya orang dalam\", dan orang-orang marah karena kamu iri pada nenekmu sendiri."), { change: heat(8, "Outrage"), size: { fans: -2, haters: 3 } }),
    ],
  },
];

// ── Stat-triggered (SD 9.7) ──────────────────────────────────

const STAT: GameEvent[] = [
  {
    id: "first-hater-wave", category: "stat", title: tx("Your First Hater Wave", "Gelombang Haters Pertama"), cast: tx("One hundred angry strangers", "Seratus orang asing yang marah"), expression: "Shocked",
    story: tx("You now have 100 haters. They argue under your posts, but their comments still count as engagement.", "Haters-mu sekarang 100. Mereka ribut di post-mu, tapi komentar mereka tetap dihitung engagement."),
    choices: [
      ch(tx("Thank them for watching", "Ucapkan terima kasih"), tx("You thank them for watching all 40 of your videos. The post does well, which annoys them even more.", "Kamu berterima kasih karena mereka sudah menonton 40 videomu. Post-nya ramai, dan mereka makin kesal."), { size: { fans: 1, haters: 1 } }),
      ch(tx("Block them all", "Blokir semua"), tx("It takes a while, but your comments are quieter now.", "Butuh waktu, tapi kolom komentarmu sekarang lebih tenang."), { change: { heat: -3 }, size: { haters: -2 } }),
    ],
  },
  {
    id: "outnumbered", category: "stat", title: tx("More Haters Than Fans", "Haters Lebih Banyak dari Fans"), cast: tx("Your follower count, split", "Jumlah followers-mu, terbelah"), expression: "Upset",
    story: tx("You now have more haters than fans, and the gap is still growing.", "Haters-mu sekarang lebih banyak dari fans, dan selisihnya terus bertambah."),
    choices: [
      ch(tx("Play the villain", "Jadi villain"), tx("You start acting like the villain they think you are, and more people hate you.", "Kamu mulai bersikap seperti villain yang mereka bayangkan, dan haters-mu bertambah."), { change: heat(6, "Outrage"), size: { haters: 2 }, flag: "arc:villain" }),
      ch(tx("Try winning people back", "Perbaiki nama baikmu"), tx("You post a simple, honest promise to do better, and some people believe you.", "Kamu memposting janji jujur untuk jadi lebih baik, dan sebagian orang percaya."), { change: { heat: -5 }, size: { fans: 1 }, flag: "arc:redemption", rolled: { bad: { outcome: tx("People make fun of your apology, and even your fans ask you to take it down.", "Permintaan maafmu diejek, dan fans-mu sendiri memintamu menghapusnya."), size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "getting-noticed", category: "stat", title: tx("People Are Noticing You", "Mulai Dilirik"), cast: tx("Strangers, whispering", "Orang asing, berbisik-bisik"), expression: "Smug",
    story: tx("Your Heat just passed 25. More people are talking about you, but more Heat also brings trouble.", "Heat-mu baru melewati 25. Makin banyak orang membicarakanmu, tapi Heat yang naik juga membawa masalah."),
    choices: [
      ch(tx("Keep a low profile", "Jangan mencolok dulu"), tx("You post a photo of a sandwich, and nobody finds anything to complain about.", "Kamu memposting foto roti lapis, dan tidak ada yang protes."), { change: { heat: -4 } }),
      ch(tx("Enjoy the attention", "Nikmati perhatiannya"), tx("You keep posting, and by evening even more people are talking about you.", "Kamu terus posting, dan malamnya makin banyak orang membicarakanmu."), { change: heat(3, "Outrage"), size: { fans: 1 } }),
    ],
  },
  {
    id: "internet-circling", category: "stat", title: tx("Everyone Is Talking About You", "Semua Orang Membicarakanmu"), cast: tx("A swarm of quote-posts", "Serbuan quote post"), expression: "Shocked",
    story: tx("Your Heat just passed 75. Strangers are making videos about you and looking for your mistakes.", "Heat-mu baru melewati 75. Orang asing membuat video tentangmu dan mencari-cari kesalahanmu."),
    choices: [
      ch(tx("Stop posting briefly", "Berhenti posting dulu"), tx("You put your phone away and things calm down, but a few fans leave.", "Kamu menyimpan HP-mu dan suasana mereda, tapi beberapa fans pergi."), { change: { heat: -10 }, size: { fans: -1 } }),
      ch(tx("Add to the drama", "Perkeruh suasana"), tx("You post just the word \"wow\", and by dinner there are four new videos about it.", "Kamu memposting satu kata, \"wow\", dan sebelum makan malam sudah ada empat video baru yang membahasnya."), { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 } }),
    ],
  },
  {
    id: "fall-from-grace", category: "stat", title: tx("Your Reputation Dropped", "Reputasimu Turun"), cast: tx("The internet's verdict", "Vonis dari internet"), expression: "Upset",
    story: tx("People think worse of you than before. You'll lose some offers and get shadier ones.", "Orang memandangmu lebih buruk dari sebelumnya. Beberapa tawaran akan hilang, dan yang datang lebih mencurigakan."),
    choices: [
      ch(tx("Be the bad guy", "Jadi tokoh jahat"), tx("You change your bio to \"yes, i'm the bad guy\", and more people believe it.", "Kamu mengganti bio jadi \"iya, aku tokoh jahatnya\", dan makin banyak orang yang percaya."), { size: { haters: 1 } }),
      ch(tx("Post an honest video", "Posting video jujur"), tx("You talk for four minutes without blaming anyone, and the comments slowly turn kinder.", "Kamu bicara empat menit tanpa menyalahkan siapa pun, dan pelan-pelan komentarnya jadi lebih ramah."), { change: { heat: -5 }, size: { fans: 1 }, rolled: { bad: { outcome: tx("People see you fix your hair during the video and decide you're faking it.", "Orang-orang melihatmu merapikan rambut di video dan mengira kamu cuma akting."), size: { haters: 2 } } } }),
    ],
  },
  {
    id: "redemption", category: "stat", title: tx("People Like You Again", "Orang-orang Menyukaimu Lagi"), cast: tx("A softer comment section", "Kolom komentar yang mulai ramah"), expression: "Delighted",
    story: tx("Your reputation has recovered, and people are being nice about you again.", "Reputasimu sudah pulih, dan orang-orang mulai ramah lagi."),
    choices: [
      ch(tx("Celebrate quietly", "Rayakan diam-diam"), tx("You don't say anything about it, so other people praise you instead.", "Kamu tidak bilang apa-apa, jadi malah orang lain yang memujimu."), { size: { fans: 1 } }),
      ch(tx("Post about your progress", "Posting tentang perubahanmu"), tx("You post a photo from a year ago next to one from now, and people find it inspiring.", "Kamu memposting fotomu setahun lalu di samping fotomu sekarang, dan orang-orang terinspirasi."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("People remember how you behaved two weeks ago, so they don't believe you.", "Orang masih ingat kelakuanmu dua minggu lalu, jadi mereka tidak percaya."), size: { haters: 1 } } } }),
    ],
  },
  {
    id: "rich-and-tempted", category: "stat", trouble: "Legal", title: tx("A Shady Investment", "Investasi Mencurigakan"), cast: tx("Yin, with a slideshow", "Yin, membawa presentasi"), expression: "Smug",
    story: tx("Yin wants you to invest in a digital sock. He calls it a limited edition, but 40,000 were made.", "Yin mengajakmu investasi di kaus kaki digital. Katanya edisi terbatas, tapi jumlahnya 40.000."),
    choices: [
      ch(tx("Invest in the sock", "Investasi di kaus kakinya"), tx("The sock's price goes up 300%, and you sell in time to make a profit.", "Harga kaus kakinya naik 300%, dan kamu sempat menjualnya dengan untung."), { change: { money: 300 }, rolled: { bad: { outcome: tx("By morning, the sock is worth nothing and its maker has run off. The authorities want to talk to you.", "Paginya, kaus kaki itu tidak ada harganya dan pembuatnya kabur. Pihak berwenang mau bicara denganmu."), change: { money: -100, heat: 12, trouble: "Legal" } }, unique: { outcome: tx("You lose the money, but the sock becomes a meme and strangers recognize you.", "Uangmu hilang, tapi kaus kakinya jadi meme dan orang asing mengenalimu."), change: { money: -100 }, size: { fans: 3 } } } }),
      ch(tx("Decline politely", "Tolak baik-baik"), tx("Yin says you'll regret it, but Yang nods because you chose well.", "Kata Yin kamu akan menyesal, tapi Yang mengangguk karena pilihanmu benar."), {}),
    ],
  },
  {
    id: "wholesome-call", category: "stat", title: tx("A Shelter Needs a Host", "Penampungan Hewan Butuh Host"), cast: tx("A local animal shelter", "Tempat penampungan hewan"), expression: "Happy",
    story: tx("An animal shelter asks you to host a charity livestream to help its puppies get adopted.", "Tempat penampungan hewan memintamu memandu livestream amal supaya anak-anak anjingnya diadopsi."),
    choices: [
      ch(tx("Host the stream", "Pandu livestream-nya"), tx("Nine puppies get adopted during the stream, and you donate $30 too.", "Sembilan anak anjing diadopsi selama livestream, dan kamu juga menyumbang $30."), { hiddenCost: true, change: { money: -30, heat: -5 }, size: { fans: 3 } }),
      ch(tx("Say you're too busy", "Bilang sedang sibuk"), tx("Someone else hosts the stream instead, and you watch it from home.", "Orang lain yang memandu, dan kamu menontonnya dari rumah."), {}),
    ],
  },
  {
    id: "hide-haters", category: "stat", title: tx("Hide From the Haters", "Sembunyi dari Haters"), cast: tx("A crowd outside, and a drone", "Kerumunan di luar dan satu drone"), expression: "Shocked",
    story: tx("Your reputation is Infamous and your Heat is past 75. People are outside filming your window, and one has a drone.", "Reputasimu Tercela dan Heat-mu melewati 75. Orang-orang di luar merekam jendelamu, dan satu membawa drone."),
    choices: [
      ch(tx("Hide from them", "Sembunyi dari mereka"), tx("You can now slip away from the crowd in Action → Special.", "Sekarang kamu bisa kabur dari kerumunan lewat Action → Spesial."), { opensSpecial: "hide-from-haters" }),
      ch(tx("Go to the window", "Muncul di jendela"), tx("You wave from the window. The drone films it, and people think you're enjoying this.", "Kamu melambai dari jendela. Drone merekamnya, dan orang mengira kamu menikmatinya."), { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },
];

// ── Meltdowns (SD 3.9): forced, one choice, the variant's loss ──

const meltdown = (id: string, trouble: TroubleType, title: string, story: string, share: { followers?: number; haters?: number; money?: number }, loss: string): GameEvent => ({
  id, category: "stat", trouble, title, cast: tx("The whole internet", "Seisi internet"), expression: "Shocked", sticky: true, story,
  choices: [ch(tx("Wait it out", "Tunggu sampai reda"), `${tx("The drama passes, and your Heat drops by 40.", "Dramanya reda, dan Heat-mu turun 40.")} ${loss}`, { change: { heat: -40 }, share })],
});

const MELTDOWNS: GameEvent[] = [
  meltdown("meltdown-ratio", "Outrage", tx("Launched Into Space", "Terlempar ke Luar Angkasa"), tx("Your Heat hit 100. The drama gets so big that it launches you into space.", "Heat-mu mencapai 100. Dramanya begitu besar sampai kamu terlempar ke luar angkasa."), { haters: 0.2 }, tx("You get about 20% more haters.", "Haters-mu bertambah sekitar 20%.")),
  meltdown("meltdown-cancelled", "Outrage", tx("Canceled Week", "Seminggu Di-cancel"), tx("Your Heat hit 100. For a week, everyone replies \"who asked\" to your posts, even your mom.", "Heat-mu mencapai 100. Selama seminggu semua orang membalas post-mu dengan \"siapa yang nanya\", bahkan ibumu."), { followers: -0.12 }, tx("You lose about 12% of your followers.", "Kamu kehilangan sekitar 12% Followers.")),
  meltdown("meltdown-pixel-jail", "Legal", tx("Pixel Jail", "Penjara Piksel"), tx("Your Heat hit 100. You spend the night in a tiny pixel jail cell.", "Heat-mu mencapai 100. Kamu bermalam di sel penjara piksel yang sempit."), { money: -0.25 }, tx("You lose about 25% of your money.", "Kamu kehilangan sekitar 25% uangmu.")),
  meltdown("meltdown-frozen", "Legal", tx("Account Frozen", "Akun Dibekukan"), tx("Your Heat hit 100. Flaunt locked your account until it's reviewed, and Dave, the only reviewer, is on vacation.", "Heat-mu mencapai 100. Flaunt mengunci akunmu sampai ditinjau, dan Pak Dedi, satu-satunya peninjau, sedang cuti."), { followers: -0.1 }, tx("You lose about 10% of your followers.", "Kamu kehilangan sekitar 10% Followers.")),
  meltdown("meltdown-superfans", "Obsession", tx("The Superfan Squad", "Pasukan Superfan"), tx("Your Heat hit 100. A superfan copies you so well that they run your channel for a whole weekend.", "Heat-mu mencapai 100. Seorang superfan menirumu begitu mirip sampai dia mengelola akunmu selama akhir pekan."), { followers: -0.15 }, tx("You lose about 15% of your followers.", "Kamu kehilangan sekitar 15% Followers.")),
  meltdown("meltdown-clone", "Obsession", tx("The Clone Account", "Akun Tiruan"), tx("Your Heat hit 100. A fan account copies you and takes some of your fans.", "Heat-mu mencapai 100. Sebuah akun fans menirumu dan mengambil sebagian fans-mu."), { followers: -0.1 }, tx("You lose about 10% of your followers.", "Kamu kehilangan sekitar 10% Followers.")),
  meltdown("meltdown-nap", "Burnout", tx("The Nap of the Century", "Tidur Siang Abad Ini"), tx("Your Heat hit 100. You're so tired that you fall asleep on stream for eleven hours.", "Heat-mu mencapai 100. Saking capeknya, kamu ketiduran sebelas jam di tengah livestream."), { followers: -0.12 }, tx("You lose about 12% of your followers.", "Kamu kehilangan sekitar 12% Followers.")),
  meltdown("meltdown-breakdown", "Burnout", tx("The Breakdown Stream", "Livestream Curhat Enam Jam"), tx("Your Heat hit 100. You're so tired that you talk about one sandwich for six hours on stream.", "Heat-mu mencapai 100. Saking capeknya, kamu membahas satu roti lapis selama enam jam di livestream."), { haters: 0.15 }, tx("You get about 15% more haters.", "Haters-mu bertambah sekitar 15%.")),
];

// ── Scheduled (SD 9.6, year 1) ───────────────────────────────

const SCHEDULED_EVENTS: GameEvent[] = [
  {
    id: "new-year", category: "scheduled", title: tx("New Year on Flaunt", "Tahun Baru di Flaunt"), cast: tx("Everyone's resolutions", "Resolusi semua orang"), expression: "Happy",
    story: tx("It's a new year, and everyone on Flaunt is posting resolutions.", "Tahun baru tiba, dan semua orang di Flaunt memposting resolusi."),
    choices: [
      ch(tx("Post your resolution", "Posting resolusimu"), tx("You promise to stop arguing in the comments. Someone says you can't do it, and you manage not to reply.", "Kamu berjanji tidak akan berdebat di komentar lagi. Ada yang bilang kamu tidak akan bisa, tapi kamu berhasil tidak membalas."), { size: { fans: 1 } }),
      ch(tx("Post a look back", "Posting kilas balik setahun"), tx("Your fans enjoy the memories, but your haters make fun of them.", "Fans-mu suka kenangannya, tapi haters-mu mengejeknya."), { size: { fans: 2, haters: 1 } }),
    ],
  },
  {
    id: "spring-fashion-week", category: "scheduled", title: tx("Spring Fashion Week", "Pekan Mode Musim Semi"), cast: tx("Fashion people, sunglasses indoors", "Orang fashion, berkacamata hitam di dalam ruangan"), expression: "Delighted", niche: "Fashion",
    story: tx("It's fashion week, and every fashion creator in town is outside the shows hoping to be photographed.", "Pekan mode tiba, dan semua kreator fashion berkumpul di luar gedung acara, berharap difoto."),
    choices: [
      ch(tx("Pose outside the shows", "Bergaya di luar gedung"), tx("You cross the same street nine times to be noticed, and six accounts photograph you.", "Kamu menyeberangi jalan yang sama sembilan kali supaya dilihat, dan enam akun memotretmu."), { size: { fans: 2 } }),
      ch(tx("Walk the runway", "Jalan di runway"), tx("A producer needs a replacement model by four o'clock. You can now walk the runway in Action → Special.", "Seorang produser butuh model pengganti sebelum jam empat. Sekarang kamu bisa berjalan di runway lewat Action → Spesial."), { opensSpecial: "runway-walk" }),
      ch(tx("Sneak into a show", "Menyusup ke dalam gedung"), tx("You sit in the front row for eleven minutes, then security throws you out on camera.", "Kamu duduk di barisan depan selama sebelas menit, lalu satpam membawamu keluar di depan kamera."), { change: heat(10, "Legal"), size: { fans: 3, haters: 1 }, rolled: { bad: { outcome: tx("Security catches you at the door, and people online make fun of you.", "Satpam menangkapmu di pintu, dan kamu ditertawakan di internet."), change: heat(14, "Legal"), size: { fans: -1, haters: 2 } } } }),
      ch(tx("Make fun of outfits", "Ejek semua outfit"), tx("Your roast is the most-watched video of the week, but everyone in it is now angry with you.", "Video ejekanmu paling banyak ditonton minggu ini, tapi semua orang yang kamu ejek marah."), { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "halloween", category: "scheduled", title: tx("Halloween", "Halloween"), cast: tx("The whole feed, in costume", "Seisi Feed, memakai kostum"), expression: "Smug",
    story: tx("It's Halloween, and everyone in your feed is in costume.", "Halloween tiba, dan semua orang di Feed-mu memakai kostum."),
    choices: [
      ch(tx("Visit a children's hospital", "Kunjungi rumah sakit anak"), tx("You join a costume parade at the children's hospital, and people find it touching.", "Kamu ikut parade kostum di rumah sakit anak, dan orang-orang terharu."), { change: { heat: -3 }, size: { fans: 2 }, requires: ["Beloved", "Relatable"] }),
      ch(tx("Wear a clever costume", "Pakai kostum yang unik"), tx("You dress as the algorithm, and people find it funny.", "Kamu berkostum sebagai algoritma, dan orang-orang menganggapnya lucu."), { size: { fans: 1 } }),
      ch(tx("Wear an offensive costume", "Pakai kostum yang menyinggung"), tx("The costume offends people and makes the news.", "Kostummu menyinggung banyak orang dan masuk berita."), { change: heat(10, "Outrage"), size: { fans: 2, haters: 3 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "mega-sale", category: "scheduled", title: tx("Mega Sale Day", "Hari Diskon Besar"), cast: tx("Every shop, screaming", "Semua toko, berteriak-teriak"), expression: "Shocked",
    story: tx("Every brand is having a big sale today, and you have 64 discount codes.", "Hari ini semua brand mengadakan diskon besar, dan kamu punya 64 kode diskon."),
    choices: [
      ch(tx("Shop and post it", "Belanja, lalu posting"), tx("Your shopping video does great, but you spent money on things you didn't need.", "Video belanjamu ramai, tapi uangmu habis untuk barang yang tidak kamu butuhkan."), { change: { money: -40 }, size: { fans: 2 } }),
      ch(tx("Post what you're skipping", "Posting yang tidak kubeli"), tx("You list things you're not buying today. Many people save it, but some who own those things are annoyed.", "Kamu memposting daftar barang yang tidak kamu beli. Banyak yang menyimpannya, tapi yang punya barangnya kesal."), { size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "gift-season", category: "scheduled", title: tx("Gift Season", "Musim Kado"), cast: tx("Sponsors with ribbons", "Sponsor berpita"), expression: "Delighted",
    story: tx("Brands and fans are sending you gifts, including a portrait of you made out of rice.", "Brand dan fans mengirimimu kado, termasuk potretmu dari beras."),
    choices: [
      ch(tx("Thank everyone on camera", "Berterima kasih di kamera"), tx("You read nine cards out loud, then start crying. Your fans are touched.", "Kamu membacakan sembilan kartu, lalu menangis. Fans-mu terharu."), { size: { fans: 2 } }),
      ch(tx("Give the gifts away", "Bagi-bagikan kadonya"), tx("You give the brands' gifts to strangers on the street. The strangers are happy, but the brands are not.", "Kamu membagikan kado dari brand ke orang di jalan. Mereka senang sekali, tapi brand-nya tidak."), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("You give the rice portrait away by mistake, and the fan who made it sees the video.", "Potret berasnya ikut kamu bagikan tanpa sengaja, dan fans yang membuatnya melihat videonya."), size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "new-years-eve", category: "scheduled", title: tx("New Year's Eve", "Malam Tahun Baru"), cast: tx("A countdown and too much glitter", "Hitung mundur dan terlalu banyak glitter"), expression: "Happy",
    story: tx("It's the last night of the year, and your fans want to count down with you.", "Ini malam terakhir tahun ini, dan fans-mu ingin menghitung mundur bersamamu."),
    choices: [
      ch(tx("Countdown stream", "Livestream hitung mundur"), tx("Thousands of people type \"happy new year\" at the same time, and the chat freezes for a minute.", "Ribuan orang mengetik \"happy new year\" bersamaan, dan chat-nya macet sebentar."), { change: heat(3, "Burnout"), size: { fans: 2 } }),
      ch(tx("Log off early", "Log out lebih awal"), tx("The fireworks wake you for a minute, but you go back to sleep and feel rested.", "Kembang api membangunkanmu sebentar, tapi kamu tidur lagi dan bangun dengan segar."), { change: { heat: -6 } }),
    ],
  },
];


// ── Big money, big risk (Milestone 5, decided Dec 14: event money depends on the event) ──
const BIG_MONEY: GameEvent[] = [
  {
    id: "the-family-offer", category: "chance", mood: "trouble", trouble: "Legal", title: tx("An Offer From the Family", "Tawaran dari Keluarga"), cast: tx("Two men in very nice suits", "Dua pria berjas rapi"), expression: "Shocked", minTier: "Rising", repeat: "once",
    story: tx("Two men in expensive suits offer you $10,000 because their family likes your work. Someday, they may ask for a favor.", "Dua pria berjas mahal menawarimu $10.000 karena keluarga mereka suka karyamu. Suatu hari, mungkin mereka akan minta tolong."),
    choices: [
      ch(tx("Take the money", "Terima uangnya"), tx("They give you $10,000, and now you owe them a favor.", "Mereka memberimu $10.000, dan sekarang kamu berutang budi pada mereka."), { change: { money: 10_000, heat: 12, trouble: "Legal" }, flag: "owes:family", followUp: "family-favour", followUpDays: 14 }),
      ch(tx("Decline politely", "Tolak baik-baik"), tx("They smile, pay for your coffee and leave you a card with a phone number.", "Mereka tersenyum, membayar kopimu, dan meninggalkan kartu berisi nomor telepon."), {}),
    ],
  },
  {
    id: "family-favour", category: "stat", trouble: "Legal", title: tx("The Family Calls In the Favor", "Keluarga Menagih Janji"), cast: tx("The same two suits, less friendly", "Dua pria yang sama, kini kurang ramah"), expression: "Upset",
    story: tx("The two men are back. They want you to promote their cousin's restaurant, or give the money back with interest.", "Kedua pria itu kembali. Mereka mau kamu mempromosikan restoran sepupu mereka, atau mengembalikan uangnya dengan bunga."),
    choices: [
      ch(tx("Promote the restaurant", "Promosikan restorannya"), tx("You post about their restaurant every day, and your followers get suspicious.", "Kamu memposting restoran itu setiap hari, dan followers-mu mulai curiga."), { change: { heat: 20, trouble: "Legal" }, size: { haters: 2 } }),
      ch(tx("Repay with interest", "Kembalikan plus bunga"), tx("You pay back $15,000, and you don't owe them anything anymore.", "Kamu membayar $15.000, dan utangmu lunas."), { change: { money: -15_000 } }),
    ],
  },
  {
    id: "mystery-brand", category: "chance", mood: "opportunity", title: tx("A Brand With No Website", "Brand Tanpa Website"), cast: tx("A rep who won't say the brand's name", "Perwakilan yang tidak mau menyebut nama brand-nya"), expression: "Smug", minTier: "Rising", repeat: "season",
    story: tx("A brand with no website and no products offers you a lot of money. The contract is one line long.", "Sebuah brand tanpa website dan tanpa produk menawarimu banyak uang. Kontraknya cuma satu kalimat."),
    choices: [
      ch(tx("Sign the contract", "Tanda tangani kontraknya"), tx("You sign, and the money arrives within an hour. You still don't know what the brand sells.", "Kamu tanda tangan, dan belum sejam uangnya sudah masuk. Kamu masih tidak tahu brand itu menjual apa."), { moneyRange: [100, 50_000], change: { heat: 8, trouble: "Legal" } }),
      ch(tx("Ask what they sell", "Tanya mereka jual apa"), tx("The caller asks \"Who told you we sell things?\" and hangs up. The deal is off.", "Orang di telepon bertanya \"Siapa yang bilang kami jualan?\", lalu menutup telepon. Tawarannya batal."), {}),
    ],
  },
  {
    id: "double-or-nothing", category: "chance", mood: "trouble", trouble: "Legal", title: tx("The Double-or-Nothing Sponsor", "Sponsor Untung-Buntung"), cast: tx("A sponsor with a very shiny coin", "Sponsor dengan koin yang sangat mengilap"), expression: "Shocked", minTier: "Influencer", repeat: "season",
    story: tx("A sponsor wants to flip a coin on your stream. If you win, they pay you, but if you lose, you pay them.", "Sebuah sponsor ingin melempar koin di livestream-mu. Kalau menang, kamu dibayar, tapi kalau kalah, kamu yang membayar."),
    choices: [
      ch(tx("Flip the coin", "Lempar koinnya"), tx("The coin goes up, and your whole chat waits to see how it lands.", "Koinnya dilempar, dan seluruh chat menunggu hasilnya."), { moneyRange: [-10_000, 10_000], change: { heat: 6, trouble: "Legal" }, size: { fans: 1 } }),
      ch(tx("Turn it down", "Tolak"), tx("Your chat boos you for not playing, but your money is safe.", "Seisi chat kecewa karena kamu tidak ikut, tapi uangmu aman."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "coin-launch", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Launch Your Own Coin", "Luncurkan Koinmu Sendiri"), cast: tx("Yin, with a laptop covered in stickers", "Yin, dengan laptop penuh stiker"), expression: "Smug", minTier: "Rising", bands: ["Controversial", "Infamous"], repeat: "season",
    story: tx("Yin wants to launch a digital coin with your face on it. Behind him, Yang shakes his head to warn you.", "Yin mau meluncurkan koin digital bergambar wajahmu. Di belakangnya, Yang menggeleng untuk memperingatkanmu."),
    choices: [
      ch(tx("Launch the coin", "Luncurkan koinnya"), tx("The coin is on sale, and strangers are arguing about how much it's worth.", "Koinnya sudah dijual, dan orang asing ribut soal harganya."), { moneyRange: [-5_000, 20_000], change: { heat: 12, trouble: "Legal" }, size: { haters: 2 } }),
      ch(tx("Listen to Yang", "Ikuti saran Yang"), tx("You turn it down, and Yang nods. Yin decides to use his own face instead.", "Kamu menolak, dan Yang mengangguk. Yin memutuskan memakai wajahnya sendiri."), {}),
    ],
  },
];

export const EVENT_LIBRARY: GameEvent[] = [...BIG_MONEY, ...OPPORTUNITY, ...TROUBLE, ...STORIES, ...STAT, ...MELTDOWNS, ...SCHEDULED_EVENTS];
