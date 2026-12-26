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
    id: "thrift-goldmine", category: "chance", mood: "opportunity", title: tx("Four-Dollar Designer", "Desainer Harga Gorengan"), cast: tx("A very confused cashier", "Kasir yang kebingungan"), expression: "Delighted",
    story: tx("A designer jacket, mislabeled, $4. The cashier shrugs: \"it was in the costume bin\". It's worth twenty times that.", "Jaket desainer, salah label, $4. Kasirnya angkat bahu: \"tadi di keranjang kostum, Kak\". Harga aslinya dua puluh kali lipat."), reactsTo: ["risk:location", "trend:"],
    choices: [
      ch(tx("Post the find", "Posting temuannya"), tx("\"FOUR DOLLARS?? i paid $4 for a coffee this morning 😭\" Everyone wants the address.", "\"EMPAT DOLAR?? tadi pagi gue beli kopi segitu 😭\" Semua orang minta alamat tokonya."), { size: { fans: 2 } }),
      ch(tx("Resell it quietly", "Jual lagi diam-diam"), tx("You make a tidy profit. A thrift account spots the listing: \"so people like you are why there's nothing left\".", "Untungnya lumayan. Akun thrift nemu iklanmu: \"oh ini toh orangnya yang bikin barang bagus selalu habis\"."), { change: { money: 60 }, size: { haters: 1 } }),
    ],
  },
  {
    id: "pigeon-supermodel", category: "chance", mood: "comedy", title: tx("The Pigeon Who Owned the Runway", "Merpati Penguasa Runway"), cast: tx("One extremely confident pigeon", "Seekor merpati, pede luar biasa"), expression: "Shocked",
    story: tx("Mid-shoot, a pigeon struts through your frame like it's closing a show in Milan. It turns at the end. It looks better than you.", "Lagi foto-foto, seekor merpati lewat di depan kamera seperti model penutup show di Milan. Sampai ujung, dia berputar. Hasilnya lebih bagus dari kamu."), reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch(tx("Make the pigeon famous", "Bikin merpatinya terkenal"), tx("Top comment: \"pigeon ate and left no crumbs\". Second: \"who's the human\".", "Komentar teratas: \"merpatinya slay banget pls\". Kedua: \"itu manusianya siapa ya\"."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The pigeon gets its own fan account. By Thursday it's bigger than yours. \"sorry i'm only here for the bird\".", "Merpatinya punya akun fans sendiri. Hari Kamis sudah lebih besar dari akunmu. \"maaf ya gue ke sini cuma demi burungnya\"."), size: { fans: -1 } }, unique: { outcome: tx("The pigeon becomes your mascot. \"is bird coming back??\" under every post.", "Merpatinya jadi maskotmu. Di tiap post ada yang tanya \"burungnya kapan muncul lagi??\""), size: { fans: 3 }, flag: "mascot:pigeon" } } }),
      ch(tx("Crop it out", "Crop merpatinya"), tx("A clean shot of you, alone. Solid numbers. One gray feather in the corner that nobody mentions.", "Foto bersih, cuma kamu. Angkanya lumayan. Ada satu bulu abu-abu di pojok, untungnya tak ada yang tanya."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "accidental-flashmob", category: "chance", mood: "comedy", title: tx("Accidental Flash Mob", "Flash Mob Tak Sengaja"), cast: tx("Forty strangers with a speaker", "Empat puluh orang asing dan satu speaker"), expression: "Shocked",
    story: tx("You started a little dance for a video. Someone hit play on a speaker. Now forty people are doing it and a bus has stopped.", "Kamu joget sedikit buat video. Ada yang menyalakan speaker. Sekarang empat puluh orang ikut joget dan satu bus berhenti."), reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch(tx("Lead the mob", "Pimpin jogetnya"), tx("\"not the bus just STOPPING 💀\" The passengers film it from the windows. The driver films your face, for the complaint.", "\"busnya sampe BERHENTI dong 💀\" Penumpangnya merekam dari jendela. Sopirnya merekam mukamu, buat laporan."), { change: heat(4, "Legal"), size: { fans: 2 }, rolled: { bad: { outcome: tx("Someone dances into a fruit stall. Top comment: \"justice for the mangoes\".", "Ada yang joget sampai menabrak lapak buah. Komentar teratas: \"keadilan untuk mangga-mangga itu\"."), change: heat(8, "Legal"), size: { fans: -1, haters: 1 } } } }),
      ch(tx("Slip away", "Menyelinap pergi"), tx("You leave quietly. From two streets away you can hear them start the second chorus without you.", "Kamu pergi diam-diam. Dari dua jalan jauhnya, terdengar mereka lanjut ke reff kedua tanpamu."), {}),
    ],
  },
  {
    id: "tiny-duet", category: "chance", mood: "opportunity", title: tx("A 12-Follower Account Duets You", "Akun 12 Followers Bikin Duet"), cast: tx("A very small, very earnest creator", "Kreator kecil yang tulus banget"), expression: "Happy",
    story: tx("A tiny account duets your post with a sincere tribute. It's badly lit and they rehearsed it. People are waiting to see what you do.", "Akun mungil bikin duet dari post-mu, tulus banget. Cahayanya gelap, tapi kelihatan dia latihan. Orang-orang menunggu reaksimu."), reactsTo: ["content:short-video", "content:photo"],
    choices: [
      ch(tx("Duet them back", "Duet balik"), tx("\"protect this kid at all costs\". Their 12 followers become 3,000. Some stay for you.", "\"tolong jaga anak ini baik-baik 😭\". 12 followers-nya jadi 3.000. Sebagian mampir ke kamu juga."), { size: { fans: 2 } }),
      ch(tx("Scroll past", "Lewati saja"), tx("Someone posts \"they saw it and ignored it 💀\". It gets more likes than your last three posts.", "Ada yang posting \"dilihat doang, nggak dibales 💀\". Like-nya lebih banyak dari tiga post terakhirmu."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "wrong-package", category: "chance", mood: "comedy", title: tx("The Wrong Package", "Paket Salah Alamat"), cast: tx("A courier on stop 94 of 120", "Kurir di alamat ke-94 dari 120"), expression: "Smug",
    story: tx("A box arrives with a gifted outfit inside. The label says {rival.handle}. The outfit is your size. The courier has already driven off.", "Ada paket berisi baju kiriman brand. Labelnya {rival.handle}. Ukurannya pas di kamu. Kurirnya sudah keburu pergi."), niche: "Fashion",
    choices: [
      ch(tx("Wear it first", "Pakai duluan"), tx("You post it before {rival.she} even knows it's missing. \"the AUDACITY. i'm obsessed\".", "Kamu posting sebelum dia sadar paketnya hilang. \"NEKAT banget. gue suka\"."), { change: heat(6, "Outrage"), size: { fans: 2, haters: 1 } }),
      ch(tx("Forward it to {rival}", "Kirim ke {rival}"), tx("{rival.She} posts a thank-you to the courier and leaves you out. Your fans notice: \"say thank you challenge\".", "Dia posting terima kasih ke kurirnya, kamu tidak disebut. Fans-mu sadar: \"susah ya bilang makasih\"."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "called-it", category: "chance", mood: "opportunity", title: tx("You Called It", "Sudah Kamu Tebak"), cast: tx("Your old post, looking wise", "Post lamamu, mendadak visioner"), expression: "Smug",
    story: tx("A trend you rode last week has exploded. Someone digs up your post: \"no bc they were EARLY\".", "Tren yang kamu ikuti minggu lalu meledak. Ada yang menggali post-mu: \"lah dia udah DULUAN dari kemarin\"."), reactsTo: ["trend:"],
    choices: [
      ch(tx("Take a victory lap", "Pamer sedikit"), tx("You quote your own post: \"told you\". Half the replies: \"ok prophet\". The other half: \"it was one post\".", "Kamu quote post sendiri: \"kan udah gue bilang\". Separuh balasan: \"ampun suhu\". Separuhnya lagi: \"baru juga satu post\"."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Stay humble", "Merendah"), tx("\"Lucky timing!\" you write, after four drafts. People find it charming.", "\"Kebetulan aja kok!\" tulismu, setelah empat kali revisi. Orang-orang menganggapnya manis."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "ironic-ugly", category: "chance", mood: "comedy", title: tx("Ironically Ugly", "Jelek yang Disengaja"), cast: tx("The comment section, applauding", "Kolom komentar, tepuk tangan"), expression: "Shocked",
    story: tx("Your most serious outfit is going viral because everyone thinks it's satire. One comment: \"the commitment to the bit 😭\".", "Outfit-mu yang paling serius viral karena dikira parodi. Satu komentar: \"totalitas banget ngelawaknya 😭\"."), niche: "Fashion", reactsTo: ["content:photo"],
    choices: [
      ch(tx("Lean into the bit", "Sekalian saja"), tx("You announce a \"cursed fits\" series. Episode two is already your favorite sweater.", "Kamu umumkan seri \"outfit terkutuk\". Bintang episode dua: sweater kesayanganmu."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Explain it was serious", "Jelaskan kalau itu serius"), tx("\"oh no. oh babe. no.\" The clip of you explaining does better than the outfit.", "\"ya ampun. kak. jangan.\" Video penjelasanmu malah lebih ramai dari outfit-nya."), { size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "mirror-crack", category: "chance", mood: "comedy", title: tx("The Mirror Cracked", "Cerminnya Retak"), cast: tx("A mirror, in eleven pieces", "Cermin, sebelas keping"), expression: "Shocked",
    story: tx("Your mirror cracks mid-selfie, right across your face. The photo is the best one you've ever taken.", "Cerminmu retak pas selfie, tepat di bagian muka. Fotonya malah yang terbaik yang pernah kamu ambil."), reactsTo: ["content:photo"],
    choices: [
      ch(tx("Post the cracked selfie", "Posting selfie retaknya"), tx("\"bad luck never looked this good\". Three people comment only to tell you to throw salt.", "\"sialnya cakep banget sih\". Tiga orang komentar cuma buat nyuruh kamu tabur garam."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("Your next three posts flop. \"told u. seven years.\"", "Tiga post berikutnya sepi. \"kan udah dibilang. sial tujuh tahun.\""), size: { fans: -1 } } } }),
      ch(tx("Buy a new mirror", "Beli cermin baru"), tx("The new one is smaller, and it cost more. Nothing bad happens, which you decide to call a success.", "Yang baru lebih kecil dan lebih mahal. Tidak ada hal buruk terjadi, jadi kamu anggap berhasil."), { change: { money: -30 } }),
    ],
  },
  {
    id: "fashion-student", category: "chance", mood: "opportunity", title: tx("A Fashion Student Needs a Model", "Mahasiswa Fashion Butuh Model"), cast: tx("A design student, awake since Tuesday", "Mahasiswa desain, belum tidur sejak Selasa"), expression: "Happy",
    story: tx("Their final collection shows tomorrow and the model quit. The outfit is mostly zip ties. They ask if you're allergic to glue.", "Koleksi tugas akhirnya tampil besok dan modelnya kabur. Bajunya hampir semua dari kabel ties. Dia tanya apa kamu alergi lem."), niche: "Fashion",
    choices: [
      ch(tx("Model for them", "Jadi modelnya"), tx("You look strange and important. \"i don't get it but i can't stop looking\".", "Kamu tampil aneh tapi berkelas. \"nggak ngerti tapi kok nggak bisa berhenti lihat\"."), { change: { money: -20 }, size: { fans: 2 }, rolled: { bad: { outcome: tx("A zip tie snaps mid-runway. The clip is everywhere: \"the outfit clocked out early 💀\".", "Satu kabel ties putus di tengah runway. Klipnya di mana-mana: \"bajunya pulang duluan 💀\"."), size: { haters: 2 } }, unique: { outcome: tx("The student wins a national prize and names you in every interview.", "Mahasiswa itu menang lomba nasional dan menyebut namamu di setiap wawancara."), size: { fans: 3 }, flag: "friend:designer" } } }),
      ch(tx("Politely decline", "Tolak baik-baik"), tx("They find someone else by dinner. That person gets a magazine feature. You read it twice.", "Sebelum makan malam dia sudah dapat orang lain. Orang itu masuk majalah. Kamu baca dua kali."), {}),
    ],
  },
  {
    id: "laundromat-runway", category: "chance", mood: "comedy", title: tx("Laundromat Runway", "Runway di Laundry"), cast: tx("Three aunties with opinions", "Tiga ibu-ibu, banyak pendapat"), expression: "Smug",
    story: tx("You film a runway walk between the washing machines. Three aunties waiting for their dryers start scoring you out of ten, out loud.", "Kamu bikin video catwalk di antara mesin cuci. Tiga ibu-ibu yang menunggu cucian mulai memberi nilai, keras-keras."), reactsTo: ["risk:location", "content:short-video"],
    choices: [
      ch(tx("Let them judge", "Biarkan mereka menilai"), tx("You get a 4, a 6 and \"put a jacket on\". People come back to rewatch the third auntie.", "Kamu dapat 4, 6, dan \"pakai jaket, nanti masuk angin\". Orang nonton ulang demi ibu yang ketiga."), { size: { fans: 2 } }),
      ch(tx("Ask them to stop", "Minta mereka berhenti"), tx("They film you asking. \"so rude to them omg\". Their video does better than yours.", "Mereka merekam kamu. \"kok gitu sih sama ibu-ibu\". Video mereka lebih ramai dari videomu."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "rain-shoot", category: "chance", mood: "opportunity", title: tx("Rain on the Shoot", "Kehujanan Pas Foto"), cast: tx("One cloud, directly above you", "Satu awan, tepat di atasmu"), expression: "Upset",
    story: tx("It starts pouring the second you set up. Everyone else ran inside. But the light just went silver, and the street is all yours.", "Hujan turun begitu kamu siap. Semua orang lari berteduh. Tapi cahayanya jadi keperakan, dan jalanannya kosong buat kamu."), reactsTo: ["risk:location", "content:photo"],
    choices: [
      ch(tx("Shoot in the rain", "Lanjut foto"), tx("\"this looks like the last scene of a movie\". You're wringing out your socks while you read it.", "\"ini kayak adegan terakhir film\". Kamu membacanya sambil memeras kaus kaki."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("The outfit is ruined, your phone is damp, and the photos look like security footage.", "Bajunya rusak, HP-mu lembap, dan fotonya mirip rekaman CCTV."), change: { money: -40 }, size: { fans: -1 } } } }),
      ch(tx("Call it off", "Batalkan"), tx("You watch it from the bus stop with six other people and one dry outfit.", "Kamu menonton hujan dari halte bersama enam orang lain. Bajumu tetap kering."), {}),
    ],
  },
  {
    id: "creator-dinner", category: "chance", mood: "opportunity", title: tx("Invited to a Creator Dinner", "Diundang Makan Malam Kreator"), cast: tx("Twelve creators and one ring light", "Dua belas kreator, satu ring light"), expression: "Delighted", minTier: "Micro",
    story: tx("Everyone is filming everyone. The menu is \"seasonal foam\". But the people at this table have real audiences.", "Semua orang saling merekam. Menunya \"busa musiman\". Tapi orang-orang di meja ini punya audiens beneran."),
    choices: [
      ch(tx("Go and network", "Datang, cari kenalan"), tx("You leave with new followers, two \"we should shoot!\"s, and a stop at the burger place.", "Kamu pulang bawa followers baru, dua \"kapan-kapan bikin konten yuk!\", lalu mampir beli burger."), { change: { money: -40 }, size: { fans: 2 }, rolled: { bad: { outcome: tx("You spill foam on a big creator. The clip is captioned \"who invited them 💀\".", "Busamu tumpah ke kreator besar. Klipnya dikasih caption \"siapa yang ngundang dia 💀\"."), change: { money: -40 }, size: { fans: -1, haters: 2 } } } }),
      ch(tx("Stay home", "Di rumah saja"), tx("You watch everyone's stories from bed, with noodles. You had the better dinner.", "Kamu nonton story mereka dari kasur, sambil makan mi. Menumu lebih enak."), {}),
    ],
  },
  {
    id: "laugh-sound", category: "chance", mood: "comedy", title: tx("Your Laugh Became a Sound", "Ketawamu Jadi Sound"), cast: tx("Fourteen thousand strangers", "Empat belas ribu orang asing"), expression: "Shocked",
    story: tx("Your ugliest laugh, from an old video, is now a trending sound. Someone used it for a wedding entrance.", "Ketawamu yang paling jelek, dari video lama, sekarang jadi sound viral. Ada yang pakai buat masuk pelaminan."), reactsTo: ["content:short-video"],
    choices: [
      ch(tx("Claim it proudly", "Akui dengan bangga"), tx("\"WAIT that's a real person??\" They all come to check, and a lot of them follow.", "\"LHO itu suara orang beneran??\" Mereka datang buat ngecek, dan banyak yang follow."), { size: { fans: 3, haters: 1 } }),
      ch(tx("Claim the royalties", "Tagih royaltinya"), tx("Flaunt pays you $40. Replies: \"bro is charging rent on a laugh\".", "Flaunt membayarmu $40. Balasannya: \"ketawa aja ditagih, pelit amat\"."), { change: { money: 40 }, size: { haters: 2 } }),
    ],
  },
  {
    id: "neighbour-cat", category: "chance", mood: "comedy", title: tx("The Neighbor's Cat Steals the Shoot", "Kucing Tetangga Ambil Alih"), cast: tx("Biscuit, a cat with presence", "Biskuit, kucing penuh wibawa"), expression: "Delighted",
    story: tx("Biscuit, the neighbor's cat, walks onto your set and lies down on the outfit. Biscuit has found the light before you did.", "Biskuit, kucing tetangga, masuk ke lokasi foto dan rebahan di atas bajumu. Dia lebih dulu menemukan cahaya yang bagus."),
    choices: [
      ch(tx("Shoot around Biscuit", "Foto bareng Biskuit"), tx("\"more biscuit\" is now a third of your comments.", "Sekarang sepertiga komentarmu isinya \"mana biskuit\"."), { size: { fans: 2 } }),
      ch(tx("Gently relocate Biscuit", "Pindahkan Biskuit pelan-pelan"), tx("You get one scratch and no photos. \"so where's the post\" ask the people you promised a post.", "Kamu dapat satu cakaran dan nol foto. \"mana post-nya\" tanya orang-orang yang sudah kamu janjikan."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "meme-template", category: "chance", mood: "comedy", title: tx("You Became a Meme Template", "Kamu Jadi Template Meme"), cast: tx("The entire internet, photoshopping", "Seluruh internet, sibuk ngedit"), expression: "Shocked",
    story: tx("A screenshot of your shocked face is now a meme template. So far: tax season, breakups, and a dentist's official account.", "Screenshot muka kagetmu jadi template meme. Sejauh ini dipakai buat: tanggal tua, putus cinta, dan akun resmi dokter gigi."),
    choices: [
      ch(tx("Embrace the meme", "Ikut ramaikan"), tx("You repost the best ones. \"the tax season one sent me 😭\". Strangers point at you in shops.", "Kamu repost yang paling lucu. \"yang tanggal tua gue banget 😭\". Orang asing menunjukmu di toko."), { size: { fans: 3, haters: 2 } }),
      ch(tx("Ask people to stop", "Minta mereka berhenti"), tx("The screenshot of you asking is the second template.", "Screenshot permintaanmu jadi template kedua."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "day-one-post", category: "chance", mood: "comedy", title: tx("Your First Post Resurfaces", "Post Pertamamu Muncul Lagi"), cast: tx("Past you, in a fedora", "Kamu yang dulu, pakai topi fedora"), expression: "Upset",
    story: tx("Someone found your very first post. There's a fedora. The caption is \"just vibing\". It has three likes, and one is your mom.", "Ada yang menemukan post pertamamu. Kamu pakai fedora. Caption-nya \"santuy dulu gaes\". Like-nya tiga, satu dari ibumu."),
    choices: [
      ch(tx("Own the cringe", "Akui saja"), tx("You recreate it, fedora and all. \"the fact that they KEPT the hat\".", "Kamu bikin ulang, lengkap dengan fedoranya. \"topinya masih DISIMPEN dong\"."), { size: { fans: 2 } }),
      ch(tx("Delete it", "Hapus"), tx("Now people want to know what you're hiding. It's a hat.", "Sekarang orang penasaran kamu menyembunyikan apa. Padahal cuma topi."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "tailor-offer", category: "chance", mood: "opportunity", title: tx("The Tailor Who Saw Everything", "Penjahit yang Melihat Semuanya"), cast: tx("A tailor with pins in their mouth", "Penjahit dengan jarum di bibir"), expression: "Happy", niche: "Fashion",
    story: tx("A local tailor offers a month of free alterations and a small fee for a shout-out. They've seen your hems. They've been worried for a while.", "Penjahit dekat rumah menawarkan permak gratis sebulan plus sedikit bayaran kalau kamu promosikan. Dia sudah lihat jahitan bajumu. Sudah lama dia khawatir."),
    choices: [
      ch(tx("Shout them out", "Promosikan"), tx("Your clothes finally fit. The shop has a line out the door by Saturday.", "Bajumu akhirnya pas. Hari Sabtu, antrean di tokonya sampai keluar pintu."), { change: { money: 30 }, size: { fans: 1 } }),
      ch(tx("Say you're fine", "Bilang tidak perlu"), tx("They look at your pants for a long time and say \"okay\".", "Dia menatap celanamu lama sekali, lalu bilang \"oke\"."), {}),
    ],
  },
  {
    id: "street-interview", category: "chance", mood: "opportunity", title: tx("Rate My Fit (Street Edition)", "Berapa Harga Outfit Lo?"), cast: tx("A street interviewer with a tiny microphone", "Pewawancara jalanan, mikrofonnya mini"), expression: "Smug", reactsTo: ["risk:location"],
    story: tx("A street-style account stops you: \"How much is your outfit?\" 400,000 people are about to hear the answer.", "Akun street style mencegatmu: \"Berapa total harga outfit lo?\" 400.000 orang bakal dengar jawabannya."),
    choices: [
      ch(tx("Answer with confidence", "Jawab dengan pede"), tx("You nail it. The comments are fighting about your shoes, and nobody is winning.", "Jawabanmu mantap. Kolom komentar ribut soal sepatumu, dan tidak ada yang mau kalah."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("You say \"about two grand\". It's thrifted. Someone finds your post with the receipt in it.", "Kamu bilang \"sekitar dua ribu dolar\". Padahal thrift. Ada yang menemukan post-mu yang kelihatan struknya."), size: { fans: -1, haters: 2 } }, unique: { outcome: tx("The account makes you a weekly guest. People start dressing up to walk past you.", "Akun itu mengajakmu jadi tamu mingguan. Orang mulai dandan cuma buat lewat di depanmu."), size: { fans: 3 }, flag: "regular:street-interview" } } }),
      ch(tx("Run away", "Kabur"), tx("You sprint. \"why did they RUN 😭\" They post it in slow motion, with music.", "Kamu lari. \"kok KABUR 😭\" Mereka mempostingnya slow motion, pakai musik."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "mistaken-celebrity", category: "chance", mood: "comedy", title: tx("Mistaken for Someone Famous", "Dikira Artis"), cast: tx("A tourist with a selfie stick", "Turis dengan tongsis"), expression: "Smug",
    story: tx("A tourist is sure you're a famous actor. They want a selfie. They're waving their whole family over.", "Seorang turis yakin kamu aktor terkenal. Dia minta selfie. Sekeluarga sudah dipanggil semua."),
    choices: [
      ch(tx("Play along", "Ikuti saja"), tx("You sign a napkin with a name that isn't yours. The grandfather says you were better in the first movie.", "Kamu tanda tangani tisu dengan nama orang. Kakeknya bilang aktingmu lebih bagus di film pertama."), { size: { fans: 1 }, rolled: { bad: { outcome: tx("The real actor sees the post. Their fans arrive: \"the delusion is crazy\".", "Aktor aslinya melihat post itu. Fans-nya datang: \"halunya kebangetan\"."), size: { haters: 2 } } } }),
      ch(tx("Correct them", "Jelaskan yang sebenarnya"), tx("They take the photo anyway, \"in case you're famous later\", and follow you to find out.", "Mereka tetap minta foto, \"siapa tahu nanti terkenal\", lalu follow kamu buat memastikan."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "compliment-chain", category: "chance", mood: "opportunity", title: tx("The Compliment Chain", "Rantai Pujian"), cast: tx("A comment section, unusually nice", "Kolom komentar yang tumben ramah"), expression: "Delighted",
    story: tx("Under your post, strangers have started complimenting each other. It's up to 600 replies. No one has ruined it yet.", "Di bawah post-mu, orang-orang asing mulai saling memuji. Sudah 600 balasan. Belum ada yang merusak suasana."),
    choices: [
      ch(tx("Heart every comment", "Like semua komentar"), tx("It takes an hour. Someone who came to argue ends up telling a stranger they have nice handwriting.", "Butuh satu jam. Orang yang tadinya mau ribut malah memuji tulisan tangan orang lain."), { size: { fans: 2, haters: -1 } }),
      ch(tx("Screenshot it for content", "Screenshot buat konten"), tx("\"look at my comments 🥹\" It does well. The chain stops the moment people know they're being watched.", "\"lihat deh komentar di post gue 🥹\" Lumayan ramai. Rantainya berhenti begitu orang sadar ditonton."), { size: { fans: 1 } }),
    ],
  },
  {
    id: "mannequin-moved", category: "chance", mood: "comedy", title: tx("The Mannequin Moved", "Manekinnya Bergerak"), cast: tx("A mannequin, second from the left", "Manekin, kedua dari kiri"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("You filmed yourself posing in a shop window. On playback, one mannequin turns its head to look at you.", "Kamu merekam diri berpose di etalase toko. Waktu diputar ulang, satu manekin menoleh ke arahmu."),
    choices: [
      ch(tx("Post it as horror", "Posting sebagai horor"), tx("\"0:14. ZERO FOURTEEN.\" The shop now sells out every weekend and nobody buys that dress.", "\"0:14. NOL EMPAT BELAS WOI.\" Tokonya sekarang penuh tiap akhir pekan, tapi baju itu tak ada yang beli."), { size: { fans: 2 } }),
      ch(tx("Ask the store", "Tanya tokonya"), tx("The store says there are only two mannequins in that window. You counted three. You delete the video.", "Kata tokonya, manekin di etalase itu cuma dua. Kamu menghitung tiga. Videonya kamu hapus."), {}),
    ],
  },
  {
    id: "karaoke-leak", category: "chance", mood: "comedy", title: tx("Karaoke Night Leak", "Video Karaoke Bocor"), cast: tx("Your so-called best friend", "Yang ngakunya sahabat"), expression: "Upset",
    story: tx("Your friend posted your karaoke performance. You're in a key that doesn't exist, and you're down on one knee.", "Temanmu memposting videomu karaoke. Nadanya entah di mana, dan kamu nyanyi sambil berlutut."),
    choices: [
      ch(tx("Reshare it", "Bagikan ulang"), tx("\"the KNEE 😭😭\" A vocal coach offers lessons, \"as charity\".", "\"sampe BERLUTUT 😭😭\" Seorang guru vokal menawarkan les, \"itung-itung sedekah\"."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Make them delete it", "Suruh dia hapus"), tx("Gone in a minute. The re-upload takes two: \"what they didn't want you to hear\".", "Semenit langsung dihapus. Dua menit kemudian diunggah ulang: \"yang tidak ingin kalian dengar\"."), { size: { haters: 2 } }),
    ],
  },
  {
    id: "sample-sale", category: "chance", mood: "opportunity", title: tx("Sample Sale Stampede", "Rebutan di Sample Sale"), cast: tx("Two hundred people and one rack", "Dua ratus orang, satu rak"), expression: "Shocked", niche: "Fashion", reactsTo: ["trend:"],
    story: tx("Doors open. You can see the one piece everybody wants. So can a woman in a very large hat.", "Pintu dibuka. Kamu melihat satu baju yang diincar semua orang. Begitu juga ibu bertopi lebar itu."),
    choices: [
      ch(tx("Fight for the piece", "Rebut bajunya"), tx("You win. You post it like a war story. The hat lady is in the comments with her version.", "Kamu menang. Kamu ceritakan seperti kisah perang. Ibu bertopi itu muncul di komentar dengan versinya sendiri."), { change: { money: -50 }, size: { fans: 2, haters: 1 } }),
      ch(tx("Film the chaos instead", "Rekam keributannya"), tx("You narrate it like a nature documentary. \"here we see the hat approach the rack\" gets quoted for days.", "Kamu mengisi suaranya ala dokumenter satwa. \"tampak si topi mendekati mangsanya\" dikutip berhari-hari."), { size: { fans: 2 } }),
    ],
  },
  {
    id: "tiny-podcast", category: "chance", mood: "opportunity", title: tx("A Podcast with Three Listeners", "Podcast dengan Tiga Pendengar"), cast: tx("A podcaster with a very nice microphone", "Podcaster dengan mikrofon mahal"), expression: "Happy",
    story: tx("A podcast wants you as a guest. It has three listeners and a microphone worth more than everything in your room.", "Sebuah podcast mengundangmu. Pendengarnya tiga orang, mikrofonnya lebih mahal dari seisi kamarmu."),
    choices: [
      ch(tx("Do the episode", "Ikut rekaman"), tx("You're charming for an hour. Three listeners become thirty.", "Kamu tampil asyik selama satu jam. Tiga pendengar jadi tiga puluh."), { size: { fans: 1 }, rolled: { bad: { outcome: tx("You overshare about your ex. One of the three listeners is your ex.", "Kamu curhat soal mantan. Satu dari tiga pendengar itu mantanmu."), size: { haters: 1 } }, unique: { outcome: tx("One of the three listeners is a magazine editor. She wants to do a feature.", "Satu dari tiga pendengar itu editor majalah. Dia mau menulis tentang kamu."), size: { fans: 3 }, flag: "contact:editor" } } }),
      ch(tx("Decline", "Tolak"), tx("They book someone else. The episode is good. You listen to it on the bus.", "Mereka mengundang orang lain. Episodenya bagus. Kamu mendengarkannya di bus."), {}),
    ],
  },
  {
    id: "brand-dm-typo", category: "chance", mood: "comedy", title: tx("The Brand DM With a Typo", "DM Brand yang Salah Ketik"), cast: tx("A brand intern, panicking", "Anak magang brand, panik"), expression: "Smug",
    story: tx("A brand DMs: \"hey bestie!! we'd LOVE to pay u $5000 ✨\". Ten seconds later: \"*$50\". Then: \"pls don't screenshot\".", "Sebuah brand kirim DM: \"hai kak!! kami mau bayar kakak $5000 ✨\". Sepuluh detik kemudian: \"*$50\". Lalu: \"jgn discreenshot ya kak plis\"."),
    choices: [
      ch(tx("Screenshot it", "Screenshot"), tx("\"give the intern the $5000\". The brand has to post an apology with the intern in it.", "\"kasih anak magangnya $5000\". Brand-nya terpaksa minta maaf, bareng si anak magang."), { size: { fans: 2, haters: 1 } }),
      ch(tx("Accept the $50", "Terima $50-nya"), tx("It's a small gig, done by lunch. The intern sends eleven hearts and \"you saved my job\".", "Kerjaan kecil, siang sudah beres. Si anak magang mengirim sebelas hati dan \"kakak penyelamat karierku\"."), { change: { money: 50 } }),
    ],
  },
  {
    id: "algorithm-blessing", category: "chance", mood: "opportunity", title: tx("The Algorithm Smiles", "Algoritma Lagi Baik"), cast: tx("The algorithm (shown as a cloud)", "Algoritma (digambar sebagai awan)"), expression: "Delighted",
    story: tx("For no reason anyone can explain, everything you've ever posted is getting likes today. Your mom calls to ask if you're famous.", "Entah kenapa, hari ini semua post lamamu dapat like. Ibumu menelepon, tanya apa kamu sudah terkenal."),
    choices: [
      ch(tx("Post twice today", "Posting dua kali"), tx("You ride it while it lasts. It lasts until about nine.", "Kamu manfaatkan selagi bisa. Bisanya sampai kira-kira jam sembilan malam."), { size: { fans: 2 } }),
      ch(tx("Post something risky", "Posting yang nekat"), tx("You've been saving a weird idea for a day like this. It works. \"ok i was NOT ready\".", "Ide anehmu memang disimpan buat hari begini. Berhasil. \"sumpah gue nggak siap\"."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("\"what am i watching\" x400. Too weird, even for today.", "\"gue lagi nonton apaan sih\" x400. Terlalu aneh, bahkan buat hari ini."), size: { fans: -1, haters: 1 } }, unique: { outcome: tx("The weird idea becomes a format. Everyone copies it, and they tag you.", "Ide anehmu jadi format. Semua orang meniru, dan mereka nge-tag kamu."), size: { fans: 3 } } } }),
    ],
  },
];

// ── Chance: trouble (24) ─────────────────────────────────────

const TROUBLE: GameEvent[] = [
  // Outrage (7)
  {
    id: "stitched-out-of-context", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Stitched Out of Context", "Dipotong dari Konteks"), cast: tx("An account that lives to be mad", "Akun yang hobinya marah"), expression: "Shocked",
    story: tx("Someone stitched half your caption. Without the other half, \"I don't care about the rain\" sounds like you hate farmers.", "Ada yang memotong setengah caption-mu. Tanpa setengahnya lagi, \"gue nggak peduli hujan\" terdengar seperti kamu benci petani."), reactsTo: ["tone:spicy"],
    choices: [
      ch(tx("Post a calm clarification", "Klarifikasi dengan tenang"), tx("Most people get it. A few unfollow anyway, because they'd already told their friends.", "Kebanyakan orang paham. Sebagian tetap unfollow, soalnya sudah telanjur cerita ke teman-temannya."), { change: { heat: -4 }, size: { fans: -1 } }),
      ch(tx("Double down", "Tambah panas-panasin"), tx("You say you don't care about clouds either. \"my dad is a farmer and he says log off\".", "Kamu bilang awan juga kamu nggak peduli. \"bapak gue petani, katanya mending lo log out\"."), { change: heat(8, "Outrage"), size: { fans: 1, haters: 2 } }),
    ],
  },
  {
    id: "fake-fur", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Is That Real Fur?", "Itu Bulu Asli?"), cast: tx("Eight hundred concerned commenters", "Delapan ratus komentator yang prihatin"), expression: "Upset", niche: "Fashion",
    story: tx("Your faux-fur coat looks very real in this light. The comments have already named the fox.", "Mantel bulu palsumu kelihatan asli banget di cahaya ini. Kolom komentar sudah memberi nama rubahnya."), reactsTo: ["content:photo"],
    choices: [
      ch(tx("Show the label", "Tunjukkan labelnya"), tx("\"100% polyester\". Some apologize. Some are now upset about polyester.", "\"100% poliester\". Sebagian minta maaf. Sebagian lagi sekarang marah soal poliester."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Ignore it", "Abaikan"), tx("They take the silence as a confession. \"justice for Rusty\" is on a T-shirt by morning.", "Diammu dianggap pengakuan. Besok paginya \"keadilan untuk Oyen\" sudah jadi kaus."), { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "socks-sandals", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("The Old Post Resurfaces (The Bad One)", "Post Lama Muncul Lagi (yang Parah)"), cast: tx("A five-year-old hot take", "Opini pedas umur lima tahun"), expression: "Upset",
    story: tx("From five years ago: \"people who wear socks with sandals should lose the right to vote\". Socks-and-sandals people are very organized.", "Dari lima tahun lalu: \"orang yang pakai kaus kaki sama sandal hak pilihnya dicabut aja\". Ternyata kaum kaus kaki sandal sangat kompak."),
    choices: [
      ch(tx("Apologize to sock-wearers", "Minta maaf ke mereka"), tx("They accept, in an official statement, with a logo. A few of your old fans call you weak.", "Mereka menerima lewat pernyataan resmi, lengkap dengan logo. Beberapa fans lamamu bilang kamu lembek."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Defend it", "Pertahankan"), tx("You repost it with a photo. Four thousand people reply with their feet.", "Kamu posting ulang plus foto. Empat ribu orang membalas dengan foto kaki mereka."), { change: heat(8, "Outrage"), size: { haters: 2 }, rolled: { bad: { outcome: tx("A celebrity in socks and sandals quote-posts you: \"ratio\". It is.", "Seorang artis berkaus kaki dan sandal nge-quote kamu: \"ratio\". Dan memang benar."), change: heat(12, "Outrage"), size: { fans: -2, haters: 2 } }, unique: { outcome: tx("You accidentally start a barefoot trend. You're credited in the news segment about it.", "Kamu tak sengaja memulai tren nyeker. Namamu disebut waktu masuk berita."), size: { fans: 3, haters: 2 } } } }),
    ],
  },
  {
    id: "barista-clip", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("You Were Rude to a Barista (You Weren't)", "Kamu Kasar ke Barista (Padahal Enggak)"), cast: tx("A clip, very cleverly edited", "Klip dengan editan licik"), expression: "Shocked",
    story: tx("A clip of you sighing at a barista is going around. In the full video, you're sighing at your bank app.", "Beredar klip kamu menghela napas di depan barista. Di video lengkapnya, kamu lagi buka m-banking."),
    choices: [
      ch(tx("Post the full clip", "Posting video lengkapnya"), tx("It takes a day to catch up with the edit. By then some people have moved on, angry.", "Butuh sehari buat mengejar versi editan. Saat itu sebagian orang sudah pergi, masih kesal."), { change: { heat: -6 }, size: { fans: -1 } }),
      ch(tx("Say nothing", "Diam saja"), tx("The barista posts \"they were lovely actually??\". It gets nine likes.", "Baristanya posting \"orangnya baik kok padahal??\". Like-nya sembilan."), { change: heat(8, "Outrage"), size: { fans: -2 } }),
    ],
  },
  {
    id: "giveaway-bot", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("The Giveaway Winner Is a Bot", "Pemenang Giveaway-nya Bot"), cast: tx("@winner_8842193 (a bot)", "@winner_8842193 (bot)"), expression: "Upset",
    story: tx("Your giveaway winner is a bot. Real entrants noticed right after you congratulated it, with confetti.", "Pemenang giveaway-mu ternyata bot. Peserta asli sadar tepat setelah kamu mengucapkan selamat, pakai confetti."),
    choices: [
      ch(tx("Redo the giveaway", "Ulang giveaway-nya"), tx("A second prize, a real person, a video of them crying. \"ok respect\".", "Hadiah kedua, orang beneran, video dia menangis. \"oke respect\"."), { change: { money: -40 }, size: { fans: 1 } }),
      ch(tx("Shrug it off", "Anggap angin lalu"), tx("You write \"congrats to the bot i guess 🤖\". The people who tagged five friends don't laugh.", "Kamu tulis \"selamat ya buat bot-nya 🤖\". Yang sudah nge-tag lima teman tidak ketawa."), { change: heat(6, "Outrage"), size: { fans: -1, haters: 2 } }),
    ],
  },
  {
    id: "big-account-shade", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Shade from a Big Account", "Disindir Akun Besar"), cast: tx("@nova.void (big name)", "@nova.void (nama besar)"), expression: "Upset",
    story: tx("@nova.void reposts your fit with one word: \"mid\". It already has more likes than your whole account.", "@nova.void repost outfit-mu dengan satu kata: \"b aja\". Like-nya sudah lebih banyak dari seluruh akunmu."),
    choices: [
      ch(tx("Reply with grace", "Balas dengan santai"), tx("\"mid is my favorite size\". Even Nova likes it. \"ok that was actually funny\".", "\"b aja itu ukuran favorit gue\". Nova sampai kasih like. \"oke itu lucu sih\"."), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx("Clap back", "Serang balik"), tx("You go through Nova's old posts and find material. It gets ugly, and it gets views.", "Kamu bongkar post lama Nova dan dapat bahan. Jadinya panas, dan views-nya naik."), { change: heat(10, "Outrage"), size: { fans: 2, haters: 2 }, rolled: { bad: { outcome: tx("Nova's fans find your worst posts and rank them. It's a well-made list.", "Fans Nova mencari post terburukmu dan membuat peringkatnya. Daftarnya rapi pula."), change: heat(12, "Outrage"), size: { fans: -2, haters: 3 } } } }),
      ch(tx("Stay silent", "Diam saja"), tx("\"not even a reply?? they KNOW 💀\"", "\"nggak dibales?? berarti ngaku dong 💀\""), { size: { fans: -1 } }),
    ],
  },
  {
    id: "holiday-mixup", category: "chance", mood: "trouble", trouble: "Outrage", title: tx("Wrong Holiday, Wrong Day", "Salah Hari Raya"), cast: tx("A calendar app you no longer trust", "Aplikasi kalender yang tak lagi kamu percaya"), expression: "Shocked",
    story: tx("You posted a heartfelt holiday greeting. It's not that holiday. It's not that month.", "Kamu posting ucapan hari raya yang menyentuh. Hari rayanya salah. Bulannya juga."),
    choices: [
      ch(tx("Apologize with a joke", "Minta maaf sambil bercanda"), tx("Most people laugh. The ones who actually celebrate it don't. Someone mails you a calendar.", "Kebanyakan orang ketawa. Yang benar-benar merayakan tidak. Ada yang mengirimimu kalender."), { size: { fans: -1 } }),
      ch(tx("Call it a bit", "Bilang itu sengaja"), tx("\"what's the joke then\". You can't say. They ask again under your next four posts.", "\"terus lucunya di mana\". Kamu tak bisa jawab. Mereka tanya lagi di empat post berikutnya."), { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },

  // Legal (6)
  {
    id: "music-claim", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Copyright Claim", "Klaim Hak Cipta"), cast: tx("A record label's robot", "Robot milik label musik"), expression: "Upset", reactsTo: ["risk:copyrightMusic"],
    story: tx("The sound in your video belongs to someone. A robot found it in four seconds and has written you a letter.", "Musik di videomu ada pemiliknya. Robot menemukannya dalam empat detik dan sudah menyuratimu."),
    choices: [
      ch(tx("Mute the video", "Bisukan videonya"), tx("It stays up, silent. \"is my phone broken\" becomes the top comment.", "Videonya tetap ada, tanpa suara. Komentar teratas: \"ini HP gue yang rusak apa gimana\"."), { size: { fans: -1 } }),
      ch(tx("Dispute the claim", "Ajukan banding"), tx("You fill in the form. It asks for your fax number. Now you wait.", "Kamu isi formulirnya. Ada kolom nomor faks. Sekarang tinggal menunggu."), { change: heat(6, "Legal"), rolled: { bad: { outcome: tx("You lose. The video comes down, your account gets a strike, and there's a fee.", "Kamu kalah. Videonya dihapus, akunmu kena strike, dan ada dendanya."), change: { heat: 12, trouble: "Legal", money: -50 }, size: { fans: -2 } }, unique: { outcome: tx("The label calls: they want YOUR video in their campaign. The appeal is open in Special.", "Labelnya menelepon: mereka mau pakai videoMU di kampanye mereka. Bandingnya terbuka di Spesial."), opensSpecial: "copyright-appeal", size: { fans: 2 } } } }),
    ],
  },
  {
    id: "landmark-fine", category: "chance", mood: "trouble", trouble: "Legal", title: tx("A Very Polite Fine", "Denda yang Sangat Sopan"), cast: tx("A security guard named Gerald", "Satpam bernama Pak Gerald"), expression: "Upset", reactsTo: ["risk:landmark"],
    story: tx("Gerald says filming here needs a permit. Gerald is sorry about it. Gerald has a small printer on his belt.", "Kata Pak Gerald, syuting di sini harus ada izin. Pak Gerald minta maaf. Di pinggangnya ada printer kecil."),
    choices: [
      ch(tx("Pay the fine", "Bayar dendanya"), tx("Gerald thanks you and wishes you a lovely afternoon. The receipt says so too.", "Pak Gerald berterima kasih dan mendoakan harimu menyenangkan. Di struknya juga tertulis begitu."), { change: { money: -60 } }),
      ch(tx("Argue with Gerald", "Debat dengan Pak Gerald"), tx("Gerald listens to all of it. Then he prints a second, longer one.", "Pak Gerald mendengarkan sampai habis. Lalu dia mencetak satu lagi, lebih panjang."), { change: heat(10, "Legal"), size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("Gerald's bodycam footage goes public. He says \"I understand, sir\" eleven times. The internet picks Gerald.", "Rekaman bodycam Pak Gerald tersebar. Dia bilang \"saya mengerti\" sebelas kali. Internet memihak Pak Gerald."), change: heat(14, "Legal"), size: { fans: -2, haters: 2 } } } }),
      ch(tx("Come back at night", "Balik lagi nanti malam"), tx("You nod, you leave, and you find out when Gerald takes his tea break. Sneaking in is open in Action → Special.", "Kamu mengangguk, pergi, lalu mencari tahu kapan Pak Gerald ngeteh. Menyelinap masuk terbuka di Action → Spesial."), { opensSpecial: "sneak-landmark" }),
    ],
  },
  {
    id: "knockoff-dm", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Is That a Knockoff?", "Itu KW, Ya?"), cast: tx("A luxury brand's legal team", "Tim hukum brand mewah"), expression: "Shocked", niche: "Fashion",
    story: tx("A luxury brand's lawyers DM you about the bag in your post. They've zoomed in on the logo. There's a letter missing.", "Pengacara brand mewah kirim DM soal tas di post-mu. Logonya mereka zoom. Ada satu huruf yang hilang."),
    choices: [
      ch(tx("Take the post down", "Hapus post-nya"), tx("It's gone in a minute. Someone asks where the bag post went, and you like the comment by accident.", "Semenit langsung hilang. Ada yang tanya post tasnya ke mana, dan komentarnya tak sengaja kamu like."), { size: { fans: -1 } }),
      ch(tx("Call it parody", "Bilang itu parodi"), tx("\"so the bag is a joke but you paid for it\". The lawyers ask for that in writing.", "\"jadi tasnya bercanda tapi belinya serius\". Pengacaranya minta pernyataan tertulis."), { change: heat(10, "Legal"), size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "forgot-ad", category: "chance", mood: "trouble", trouble: "Legal", title: tx("You Forgot the #ad", "Lupa Pasang #ad"), cast: tx("A very online consumer watchdog", "Akun pengawas konsumen yang selalu online"), expression: "Upset", reactsTo: ["content:gifted", "content:brand-deal"],
    story: tx("Your sponsored post has no #ad. An account with a magnifying glass for a face is \"just asking questions\".", "Post sponsormu tidak ada #ad-nya. Akun berfoto kaca pembesar \"cuma nanya aja kok\"."),
    choices: [
      ch(tx("Add it and apologize", "Tambahkan, minta maaf"), tx("Fixed in a minute. \"so you DON'T actually like it??\" Some people take it personally.", "Semenit beres. \"jadi aslinya lo NGGAK suka??\" Ada yang sampai sakit hati."), { size: { fans: -1 } }),
      ch(tx("Leave it", "Biarkan"), tx("They file a report. It has page numbers.", "Mereka mengirim laporan resmi. Ada nomor halamannya."), { change: heat(8, "Legal"), size: { haters: 1 } }),
    ],
  },
  {
    id: "street-permit", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Do You Have a Permit?", "Ada Izinnya?"), cast: tx("A council officer with a clipboard", "Petugas kota dengan papan jalan"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("A council officer asks for your filming permit. You show them your follower count. They write something down.", "Petugas kota menanyakan izin syuting. Kamu menunjukkan jumlah followers. Dia mencatat sesuatu."),
    choices: [
      ch(tx("Buy a permit", "Beli izinnya"), tx("It's thirty dollars and it's laminated. You film with it in your pocket all day.", "Tiga puluh dolar, dilaminating pula. Seharian kamu syuting dengan izin itu di saku."), { change: { money: -30 } }),
      ch(tx("Film anyway", "Tetap syuting"), tx("The officer is in the background of every shot. People love the officer. So does the letter you get.", "Petugasnya kelihatan di setiap adegan. Orang-orang suka. Lalu datang surat panggilan."), { followUp: "permit-letter", followUpDays: 7, change: heat(8, "Legal"), size: { fans: 2 } }),
    ],
  },
  {
    id: "fine-print", category: "chance", mood: "trouble", trouble: "Legal", title: tx("The Fine Print", "Tulisan Kecil di Kontrak"), cast: tx("A brand you've never heard of", "Brand yang belum pernah kamu dengar"), expression: "Smug",
    story: tx("Good money from a brand you can't find online. Page 14 says they own your face \"throughout the universe, in perpetuity\".", "Bayarannya bagus, tapi brand-nya tak ada di internet. Halaman 14: mereka memiliki wajahmu \"di seluruh semesta, selamanya\"."),
    choices: [
      ch(tx("Decline", "Tolak"), tx("You keep your face. They send a pen anyway.", "Wajahmu tetap milikmu. Mereka tetap mengirim pulpen."), {}),
      ch(tx("Sign it", "Tanda tangan"), tx("The money is real. So is the toothpaste, in a country you've never been to, with you on it.", "Uangnya beneran masuk. Odolnya juga beneran ada, di negara yang belum pernah kamu datangi, dengan wajahmu di kemasannya."), { change: { money: 120, heat: 12, trouble: "Legal" }, flag: "contract:face", rolled: { bad: { outcome: tx("The toothpaste is recalled. The recall notice uses your face too.", "Odolnya ditarik dari pasaran. Pengumumannya juga pakai wajahmu."), change: { money: 120, heat: 16, trouble: "Legal" }, size: { fans: -2, haters: 2 } } } }),
    ],
  },

  // Obsession (5, plus "A fan keeps showing up")
  {
    id: "knows-shoe-size", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("A Superfan Knows Your Shoe Size", "Superfan Tahu Ukuran Sepatumu"), cast: tx("@number1fan_forever", "@number1fan_forever"), expression: "Shocked",
    story: tx("A superfan says your shoes look half a size too small. They're right. You've never told anyone your size.", "Seorang superfan bilang sepatumu kekecilan setengah nomor. Memang benar. Padahal kamu tak pernah memberi tahu siapa-siapa."),
    choices: [
      ch(tx("Set a boundary", "Tetapkan batas"), tx("You post something kind and firm about privacy. A few superfans leave, hurt, with long goodbyes.", "Kamu menulis soal privasi, sopan tapi tegas. Beberapa superfan pergi dengan salam perpisahan panjang."), { change: { heat: -5 }, size: { fans: -1 } }),
      ch(tx("Thank them", "Ucapkan terima kasih"), tx("Shoes arrive the next day. They fit perfectly. There was no address on the thank-you.", "Besoknya sepatu datang. Pas sekali di kaki. Padahal kamu tak pernah memberi alamat."), { change: heat(8, "Obsession"), size: { fans: 1 } }),
    ],
  },
  {
    id: "doppelganger", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Your Doppelgänger", "Kembaranmu"), cast: tx("A fan who dresses exactly like you", "Fans yang bajunya persis kamu"), expression: "Shocked", niche: "Fashion",
    story: tx("A fan wears your exact outfit every day, and posts it an hour before you do. People are asking who copied who.", "Seorang fans memakai outfit yang sama persis tiap hari, dan mempostingnya sejam sebelum kamu. Orang mulai tanya siapa yang meniru siapa."),
    choices: [
      ch(tx("Do a twin post", "Bikin post kembar"), tx("\"which one is the original??\" Half the guesses are wrong, including your mom's.", "\"yang asli yang mana??\" Separuh tebakan salah, termasuk ibumu."), { change: heat(6, "Obsession"), size: { fans: 2 } }),
      ch(tx("Ask them to stop", "Minta dia berhenti"), tx("They post a crying video, in your outfit, with your lighting.", "Dia posting video menangis, pakai outfit-mu, pencahayaannya juga sama."), { size: { fans: -1, haters: 1 } }),
    ],
  },
  {
    id: "concerning-fan-art", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Concerning Fan Art", "Fan Art yang Bikin Merinding"), cast: tx("A talented, intense artist", "Seniman berbakat, agak intens"), expression: "Upset",
    story: tx("A fan painted you as a Victorian duchess. It's beautiful. The street behind you is the one you live on.", "Seorang fans melukismu ala bangsawan Victoria. Indah sekali. Jalan di belakangmu itu jalan depan rumahmu."),
    choices: [
      ch(tx("Ask for a blur", "Minta bagian itu diburamkan"), tx("They fix it in an hour and apologize. You start closing the curtains.", "Sejam kemudian sudah diperbaiki, plus minta maaf. Kamu mulai rajin menutup gorden."), { change: { heat: -4 } }),
      ch(tx("Repost it", "Repost"), tx("It blows up. By evening someone in the comments has worked out the house number.", "Post-nya meledak. Sorenya, ada yang di komentar sudah tahu nomor rumahnya."), { change: heat(10, "Obsession"), size: { fans: 2 } }),
    ],
  },
  {
    id: "cafe-sleuths", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Sleuths Found Your Café", "Detektif Menemukan Kafemu"), cast: tx("A group chat with a map", "Grup chat yang punya peta"), expression: "Shocked", reactsTo: ["risk:location"],
    story: tx("Fans worked out your favorite café from the reflection in a spoon. There's a line. They're all ordering what you order.", "Fans menemukan kafe favoritmu dari pantulan sendok. Antreannya panjang. Semuanya pesan yang biasa kamu pesan."),
    choices: [
      ch(tx("Change cafés", "Pindah kafe"), tx("The new place burns the milk. \"they don't come here anymore 💔\" gets posted from your old table.", "Kafe barunya susunya gosong. Dari meja lamamu ada yang posting \"dia udah nggak ke sini lagi 💔\"."), { size: { fans: -1 } }),
      ch(tx("Keep going", "Tetap ke sana"), tx("You sign two cups before you've had yours. They named a drink after you, and it's too sweet.", "Kamu tanda tangani dua gelas sebelum sempat minum. Ada minuman pakai namamu, rasanya kemanisan."), { change: heat(8, "Obsession"), size: { fans: 1 }, rolled: { bad: { outcome: tx("Someone follows you home \"just to say hi\". You change your route, your café and your lock.", "Ada yang mengikutimu pulang \"cuma mau nyapa\". Kamu ganti rute, ganti kafe, dan ganti kunci."), change: heat(14, "Obsession"), size: { fans: -1 } } } }),
    ],
  },
  {
    id: "forty-two-parcels", category: "chance", mood: "trouble", trouble: "Obsession", title: tx("Forty-Two Parcels", "Empat Puluh Dua Paket"), cast: tx("Your mail carrier, sweating", "Tukang posmu, keringatan"), expression: "Shocked",
    story: tx("Forty-two parcels. Thirty went to your PO box. Twelve came to your door, which you've never shared.", "Empat puluh dua paket. Tiga puluh ke PO box. Dua belas ke depan pintumu, yang alamatnya tak pernah kamu sebar."),
    choices: [
      ch(tx("Donate them", "Sumbangkan"), tx("You post the shelter's thank-you card. \"ok now i want to send stuff to THEM\".", "Kamu posting kartu ucapan dari pantinya. \"oke sekarang gue mau kirim ke MEREKA aja\"."), { change: { heat: -3 }, size: { fans: 1 } }),
      ch(tx("Unbox on camera", "Unboxing di kamera"), tx("Huge views. Next week there are eighty-four, and one of them is ticking. It's a clock.", "Views-nya meledak. Minggu depannya datang delapan puluh empat, satu di antaranya berdetak. Ternyata jam."), { change: heat(8, "Obsession"), size: { fans: 2 } }),
    ],
  },

  // Burnout (6)
  {
    id: "posting-streak", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("The 30-Day Streak", "Streak 30 Hari"), cast: tx("Your streak counter, glowing", "Penghitung streak-mu, menyala"), expression: "Upset",
    story: tx("Day 30 of posting every day. It's 2 a.m. and you have nothing. The streak counter has started pulsing.", "Hari ke-30 posting tanpa putus. Jam 2 pagi dan kamu tak punya ide. Angka streak-nya mulai berkedip."),
    choices: [
      ch(tx("Break the streak", "Putuskan streak-nya"), tx("You sleep nine hours. You wake up to \"are you okay??\" and a slightly smaller number.", "Kamu tidur sembilan jam. Bangun-bangun ada \"kak sehat kan??\" dan angka yang sedikit turun."), { change: { heat: -6 }, size: { fans: -1 } }),
      ch(tx("Post anyway", "Tetap posting"), tx("A blurry 2 a.m. selfie. \"mood\". The counter says 31. It wants 32.", "Selfie buram jam 2 pagi. \"mood banget\". Angkanya jadi 31. Besok minta 32."), { change: heat(8, "Burnout"), size: { fans: 1 } }),
    ],
  },
  {
    id: "caption-fog", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Caption Brain Fog", "Otak Nge-lag"), cast: tx("Your keyboard", "Keyboard-mu"), expression: "Shocked",
    story: tx("Your latest post is captioned \"asdfgh\". You don't remember writing it. It has 900 likes.", "Caption post terbarumu \"asdfgh\". Kamu tak ingat pernah menulisnya. Like-nya 900."),
    choices: [
      ch(tx("Delete it", "Hapus"), tx("Gone. One person messages to ask if they dreamed it.", "Hilang. Satu orang kirim pesan, tanya apa dia mimpi."), {}),
      ch(tx("Call it art", "Bilang itu seni"), tx("\"this healed something in me\". Someone gets it as a tattoo. You really need to sleep.", "\"ini ngena banget sih\". Ada yang bikin tatonya. Kamu benar-benar harus tidur."), { change: heat(4, "Burnout"), rolled: { bad: { outcome: tx("They think it's a cry for help. \"are you safe??\" Some leave because they \"can't watch this\".", "Orang mengira itu minta tolong. \"kak kamu aman??\" Sebagian pergi karena \"nggak tega lihatnya\"."), change: heat(6, "Burnout"), size: { fans: -1, haters: 1 } } }, size: { fans: 2 } }),
    ],
  },
  {
    id: "asleep-on-camera", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Asleep on Camera", "Ketiduran di Kamera"), cast: tx("A ring light, still on", "Ring light yang masih menyala"), expression: "Upset", reactsTo: ["content:livestream", "content:short-video"],
    story: tx("You fell asleep mid-video and it went up anyway. Forty minutes of snoring, with automatic captions.", "Kamu ketiduran saat rekaman dan videonya telanjur terunggah. Empat puluh menit ngorok, lengkap dengan subtitle otomatis."),
    choices: [
      ch(tx("Laugh it off", "Tertawakan saja"), tx("\"the snoring at 12:04 is so real\". People use it to fall asleep.", "\"ngoroknya di 12:04 relate banget\". Ada yang memutarnya buat pengantar tidur."), { size: { fans: 1 } }),
      ch(tx("Say it was planned", "Bilang itu direncanakan"), tx("You call it an ASMR experiment. \"you said 'mom five more minutes'\".", "Kamu bilang itu eksperimen ASMR. \"lo ngigau 'lima menit lagi bu'\"."), { change: heat(4, "Burnout"), size: { haters: 1 } }),
    ],
  },
  {
    id: "overbooked", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Three Shoots, One Afternoon", "Tiga Syuting, Satu Siang"), cast: tx("Your calendar, red", "Kalendermu, merah semua"), expression: "Upset",
    story: tx("Three brands think they have you at two o'clock. All three have already set up the lights.", "Tiga brand merasa sudah janjian jam dua. Ketiganya sudah pasang lampu."),
    choices: [
      ch(tx("Do all three", "Kerjakan semuanya"), tx("You make it. In the last set of photos you're holding the first brand's drink.", "Kekejar juga. Di foto terakhir kamu memegang minuman punya brand pertama."), { change: { money: 60, heat: 10, trouble: "Burnout" } }),
      ch(tx("Cancel two", "Batalkan dua"), tx("One is very nice about it. The other posts an empty chair with your name on it.", "Yang satu maklum. Yang satu lagi posting kursi kosong dengan namamu."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "3am-comments", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Reading Every Comment at 3 a.m.", "Baca Semua Komentar Jam 3 Pagi"), cast: tx("Your own face, lit by your phone", "Mukamu sendiri, disinari layar HP"), expression: "Upset",
    story: tx("It's 3 a.m. and you've read all the bad ones. One says your laugh sounds like a door. You test it.", "Jam 3 pagi, semua komentar jahat sudah kamu baca. Ada yang bilang ketawamu kayak pintu. Kamu coba tes."),
    choices: [
      ch(tx("Put the phone down", "Taruh HP-nya"), tx("It takes three tries. In the morning they're the same comments, and they look smaller.", "Baru berhasil setelah tiga kali coba. Paginya komentarnya masih sama, tapi terasa lebih kecil."), { change: { heat: -4 } }),
      ch(tx("Reply to every hater", "Balas semua haters"), tx("You win at least four arguments. At 5 a.m. one of them says \"bro go to bed\".", "Minimal empat debat kamu menangkan. Jam 5 pagi salah satunya bilang \"bro tidur sana\"."), { change: heat(8, "Burnout"), size: { haters: 2 } }),
    ],
  },
  {
    id: "friend-intervention", category: "chance", mood: "trouble", trouble: "Burnout", title: tx("Your Friends Stage an Intervention", "Teman-temanmu Turun Tangan"), cast: tx("Three friends and a slideshow", "Tiga teman dan satu presentasi"), expression: "Upset",
    story: tx("Your friends made a slideshow called \"you are a phone now\". Slide 6 is a graph of the times you've looked up.", "Teman-temanmu bikin presentasi berjudul \"kamu sekarang HP\". Halaman 6 isinya grafik berapa kali kamu menengadah."),
    choices: [
      ch(tx("Take a day off", "Libur sehari"), tx("You play cards until midnight. A few fans decide you've quit.", "Kalian main kartu sampai tengah malam. Beberapa fans mengira kamu pensiun."), { change: { heat: -10 }, size: { fans: -1 } }),
      ch(tx("Promise to rest later", "Janji istirahat nanti"), tx("Slide 7 is every other time you've said that. You post it, and people relate.", "Halaman 7 isinya semua janjimu yang sama. Kamu posting, dan banyak yang relate."), { change: heat(6, "Burnout"), size: { fans: 1 } }),
    ],
  },
];

// ── Event stories: 3 beats each, one after another (approved Dec 14) ──

const STORIES: GameEvent[] = [
  // The Cursed Thrift Jacket
  {
    id: "jacket-1", category: "chance", mood: "opportunity", title: tx("The Jacket That Chose You", "Jaket yang Memilihmu"), cast: tx("A vintage jacket (story 1 of 3)", "Jaket vintage (cerita 1 dari 3)"), expression: "Delighted", niche: "Fashion", repeat: "once", reactsTo: ["risk:location", "trend:"],
    story: tx("A perfect vintage jacket at the thrift shop. In the pocket is a note, in very old handwriting: \"do not photograph this jacket\".", "Jaket vintage sempurna di toko thrift. Di sakunya ada catatan bertulisan tangan kuno: \"jangan foto jaket ini\"."),
    choices: [
      ch(tx("Buy it, post it", "Beli, lalu posting"), tx("It looks incredible. Your phone keeps autocorrecting \"jacket\" to \"return it\".", "Keren banget dipakai. Tapi HP-mu terus mengubah kata \"jaket\" jadi \"kembalikan\"."), { change: { money: -20 }, size: { fans: 2 }, followUp: "jacket-2", followUpDays: 2, flag: "story:jacket" }),
      ch(tx("Leave it be", "Biarkan saja"), tx("You put it back. When you look again from the door, it's facing the other way.", "Kamu gantung lagi. Waktu menengok dari pintu, jaketnya sudah menghadap arah lain."), {}),
    ],
  },
  {
    id: "jacket-2", category: "stat", title: tx("The Jacket Is Trending (Weirdly)", "Jaketnya Trending (Anehnya)"), cast: tx("The jacket, again (story 2 of 3)", "Jaket itu lagi (cerita 2 dari 3)"), expression: "Shocked",
    story: tx("Every photo with the jacket goes popular. Every time you take it off, the ring light goes out. The note is back in the pocket. You threw it away.", "Semua foto dengan jaket itu ramai. Tiap kali dilepas, ring light mati. Catatannya ada lagi di saku. Padahal sudah kamu buang."),
    choices: [
      ch(tx("Keep wearing it", "Tetap pakai"), tx("The numbers are too good. You've started sleeping in it. It's very warm for its age.", "Angkanya terlalu bagus. Kamu mulai tidur sambil memakainya. Hangat juga untuk jaket setua itu."), { size: { fans: 2, haters: 1 }, followUp: "jacket-3", followUpDays: 2 }),
      ch(tx("Return the jacket", "Kembalikan jaketnya"), tx("The shop says they never sold you a jacket. They take it anyway, with tongs.", "Kata tokonya, mereka tak pernah menjual jaket itu. Tetap diterima, tapi pakai penjepit."), { size: { fans: -1 } }),
    ],
  },
  {
    id: "jacket-3", category: "stat", trouble: "Obsession", title: tx("The Jacket's Original Owner", "Pemilik Asli Jaketnya"), cast: tx("A 90-year-old former model (story 3 of 3)", "Mantan model umur 90 tahun (cerita 3 dari 3)"), expression: "Delighted",
    story: tx("A DM from a former runway model, 90 years old: \"That's my jacket. I'm not angry. I'd like one more photo shoot in it.\"", "DM dari mantan model runway, umurnya 90: \"Itu jaket saya. Saya tidak marah. Saya cuma ingin difoto sekali lagi memakainya.\""),
    choices: [
      ch(tx("Shoot together", "Foto bersama"), tx("She fixes your posture, your light and your chin. They're the best photos you've ever posted. The ring light stays on.", "Beliau membetulkan posturmu, cahayamu, dan dagumu. Itu foto terbaik yang pernah kamu posting. Ring light-nya tetap menyala."), { size: { fans: 3 }, flag: "story:jacket-done", feedPost: tx("Shot with the jacket's first owner. She taught me everything in 40 minutes 🖤", "Foto bareng pemilik pertama jaket ini. 40 menit sama beliau, gue belajar semuanya 🖤") }),
      ch(tx("Keep the jacket", "Simpan jaketnya"), tx("Her grandchildren find your account. That afternoon the ring light goes out, and it doesn't come back on.", "Cucu-cucunya menemukan akunmu. Sore itu ring light mati, dan tidak pernah menyala lagi."), { change: heat(8, "Outrage"), size: { fans: 1, haters: 3 } }),
    ],
  },
  // Grandma Joins Flaunt
  {
    id: "grandma-1", category: "chance", mood: "comedy", title: tx("Grandma Made an Account", "Nenek Bikin Akun"), cast: tx("Your grandma (story 1 of 3)", "Nenekmu (cerita 1 dari 3)"), expression: "Shocked", repeat: "once", minTier: "Micro",
    story: tx("Your grandma joined Flaunt. Her first comment is on your best post: \"WHO IS THIS. CALL YOUR GRANDMOTHER\". It has 3,000 likes.", "Nenekmu gabung Flaunt. Komentar pertamanya di post terbaikmu: \"INI SIAPA. TELEPON NENEKMU\". Like-nya 3.000."),
    choices: [
      ch(tx("Welcome her publicly", "Sambut di depan umum"), tx("\"everyone, meet grandma.\" \"she's the main character now sorry\".", "\"guys, kenalin nenek gue.\" \"maaf ya sekarang tokoh utamanya nenek\"."), { size: { fans: 1 }, followUp: "grandma-2", followUpDays: 2, flag: "story:grandma" }),
      ch(tx("Pretend she's a stranger", "Pura-pura tidak kenal"), tx("She posts your baby photos as proof. In the bath. In order of age.", "Nenek posting foto bayimu sebagai bukti. Lagi mandi. Urut berdasarkan umur."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "grandma-2", category: "stat", title: tx("Grandma Is Going Viral", "Nenek Viral"), cast: tx("Grandma, knitting (story 2 of 3)", "Nenek, lagi merajut (cerita 2 dari 3)"), expression: "Shocked",
    story: tx("Grandma's knitting video got more likes in an hour than you got this month. She calls to ask who all these people are and if they've eaten.", "Video Nenek merajut dapat like lebih banyak dalam sejam daripada kamu sebulan. Dia menelepon, tanya orang-orang ini siapa dan sudah makan belum."),
    choices: [
      ch(tx("Collab with Grandma", "Collab dengan Nenek"), tx("You hold the yarn. \"protect her\". \"the way she fixed your collar MID SENTENCE 😭\".", "Kamu yang pegang benang. \"jaga nenek ini\". \"kerah lo dibenerin sambil dia NGOMONG 😭\"."), { size: { fans: 2 }, followUp: "grandma-3", followUpDays: 2 }),
      ch(tx("Compete with Grandma", "Saingi Nenek"), tx("You post a knitting video too. You've made something. It has three sleeves.", "Kamu ikut bikin video merajut. Jadi sih. Lengannya tiga."), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("Someone puts the two videos side by side. Grandma comments \"good try, sweetheart\", and that's the worst part.", "Ada yang menyandingkan kedua video. Nenek komentar \"bagus kok, Nak\", dan itu yang paling sakit."), size: { fans: -2, haters: 1 } } } }),
    ],
  },
  {
    id: "grandma-3", category: "stat", title: tx("Grandma Gets a Brand Deal", "Nenek Dapat Brand Deal"), cast: tx("Grandma and a yarn company (story 3 of 3)", "Nenek dan perusahaan benang (cerita 3 dari 3)"), expression: "Delighted",
    story: tx("A yarn brand offers Grandma more than you've ever made. She asks you to be her manager, live, in front of everyone.", "Brand benang menawari Nenek bayaran yang belum pernah kamu dapat. Dia memintamu jadi manajernya, saat live, di depan semua orang."),
    choices: [
      ch(tx("Be her manager", "Jadi manajernya"), tx("You get her double. She pays you ten percent and a sweater. Then she buys a jet ski.", "Kamu berhasil menaikkannya dua kali lipat. Kamu dibayar sepuluh persen plus sweater. Lalu Nenek beli jet ski."), { change: { money: 80 }, size: { fans: 2 }, flag: "story:grandma-done", feedPost: tx("My grandma got a brand deal before me and honestly? deserved 🧶", "nenek gue dapet brand deal duluan dan jujur? emang pantes 🧶") }),
      ch(tx("Be jealous publicly", "Iri di depan umum"), tx("You post \"some people just have connections\". Everyone works out who you mean. She's your grandmother.", "Kamu posting \"enak ya kalau punya orang dalam\". Semua orang tahu maksudmu siapa. Itu nenekmu sendiri."), { change: heat(8, "Outrage"), size: { fans: -2, haters: 3 } }),
    ],
  },
];

// ── Stat-triggered (SD 9.7) ──────────────────────────────────

const STAT: GameEvent[] = [
  {
    id: "first-hater-wave", category: "stat", title: tx("Your First Hater Wave", "Gelombang Haters Pertama"), cast: tx("One hundred angry strangers", "Seratus orang asing yang marah"), expression: "Shocked",
    story: tx("You've got 100 haters. They comment, they argue, they share. Annoyingly, all of that counts as engagement.", "Haters-mu sudah 100. Mereka komentar, ribut, dan nge-share. Menyebalkannya, semua itu dihitung engagement."),
    choices: [
      ch(tx("Thank them for engaging", "Ucapkan terima kasih"), tx("\"thank you for watching all 40 of my videos\". They hate how well that goes.", "\"makasih ya udah nonton 40 video gue semuanya\". Mereka kesal karena itu malah ramai."), { size: { fans: 1, haters: 1 } }),
      ch(tx("Block them all", "Blokir semua"), tx("Your thumb hurts. It's quieter in here now, and people behave a little better.", "Jempolmu pegal. Sekarang lebih sepi, dan orang-orang sedikit lebih sopan."), { change: { heat: -3 }, size: { haters: -2 } }),
    ],
  },
  {
    id: "outnumbered", category: "stat", title: tx("Outnumbered", "Kalah Jumlah"), cast: tx("Your follower count, split", "Jumlah followers-mu, terbelah"), expression: "Upset",
    story: tx("You have more haters than fans now. You refresh. You refresh again. There's one more.", "Haters-mu sekarang lebih banyak dari fans. Kamu refresh. Refresh lagi. Nambah satu."),
    choices: [
      ch(tx("Lean into it", "Sekalian jadi villain"), tx("If they're all watching anyway, you'll give them a villain. You practice the smile.", "Kalau semua sudah telanjur nonton, kasih saja penjahatnya. Kamu latihan senyumnya dulu."), { change: heat(6, "Outrage"), size: { haters: 2 }, flag: "arc:villain" }),
      ch(tx("Start a redemption arc", "Mulai redemption arc"), tx("A plain post about doing better, no music. Some people believe you.", "Post sederhana soal berubah jadi lebih baik, tanpa musik. Sebagian orang percaya."), { change: { heat: -5 }, size: { fans: 1 }, flag: "arc:redemption", rolled: { bad: { outcome: tx("\"notes app apology speedrun\" trends. Your fans ask you to take it down, for your sake.", "\"speedrun permintaan maaf pakai notes\" jadi trending. Fans-mu minta itu dihapus, demi kebaikanmu."), size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "getting-noticed", category: "stat", title: tx("Getting Noticed", "Mulai Dilirik"), cast: tx("Strangers, whispering", "Orang asing, bisik-bisik"), expression: "Smug",
    story: tx("Heat just passed 25. People who don't follow you are talking about you. It feels great. It's also how the bad weeks start.", "Heat baru lewat 25. Orang yang tidak follow kamu mulai membicarakanmu. Rasanya enak. Minggu-minggu buruk juga mulainya begini."),
    choices: [
      ch(tx("Keep a low profile", "Kalem dulu"), tx("You post a sandwich. Nobody has a problem with the sandwich.", "Kamu posting roti lapis. Tidak ada yang mempermasalahkan roti lapis."), { change: { heat: -4 } }),
      ch(tx("Enjoy the attention", "Nikmati perhatiannya"), tx("You post more of what got them talking. They keep talking.", "Kamu posting lagi hal yang bikin mereka ngomong. Mereka lanjut ngomong."), { change: heat(3, "Outrage"), size: { fans: 1 } }),
    ],
  },
  {
    id: "internet-circling", category: "stat", title: tx("The Internet Is Circling", "Internet Mulai Mengepung"), cast: tx("A swarm of quote-posts", "Serbuan quote post"), expression: "Shocked",
    story: tx("Heat just passed 75. People you've never heard of are making videos about you. One has a corkboard and red string.", "Heat baru lewat 75. Orang yang tak pernah kamu dengar bikin video tentangmu. Satu pakai papan gabus dan benang merah."),
    choices: [
      ch(tx("Go quiet", "Menghilang dulu"), tx("You put the phone in a drawer. It cools off. A few fans drift to somebody else's drama.", "HP-mu masuk laci. Suasana mendingin. Beberapa fans pindah ke drama orang lain."), { change: { heat: -10 }, size: { fans: -1 } }),
      ch(tx("Feed the drama", "Panasin sekalian"), tx("You post \"wow\". That's all. There are four new videos about it by dinner.", "Kamu posting \"wow\". Itu saja. Sebelum makan malam sudah ada empat video baru membahasnya."), { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 } }),
    ],
  },
  {
    id: "fall-from-grace", category: "stat", title: tx("Fall From Grace", "Citramu Turun"), cast: tx("The internet's verdict", "Vonis internet"), expression: "Upset",
    story: tx("The way people talk about you has changed, and not for the better. Some doors close. A few worse ones open.", "Cara orang membicarakanmu berubah, dan bukan ke arah baik. Beberapa pintu tertutup. Beberapa pintu yang lebih suram terbuka."),
    choices: [
      ch(tx("Own the new you", "Terima versi barumu"), tx("You change your bio to match. \"finally honest\", someone writes, and doesn't mean it nicely.", "Kamu ganti bio biar cocok. \"akhirnya jujur juga\", tulis seseorang, dan itu bukan pujian."), { size: { haters: 1 } }),
      ch(tx("Post a heartfelt video", "Posting video dari hati"), tx("You talk for four minutes and don't blame anyone. Some people listen to all of it.", "Kamu bicara empat menit tanpa menyalahkan siapa pun. Sebagian orang mendengarkan sampai habis."), { change: { heat: -5 }, size: { fans: 1 }, rolled: { bad: { outcome: tx("\"you checked your hair at 1:12\". You did.", "\"di 1:12 lo sempet benerin rambut\". Memang iya."), size: { haters: 2 } } } }),
    ],
  },
  {
    id: "redemption", category: "stat", title: tx("Redemption", "Nama Baikmu Pulih"), cast: tx("A softer comment section", "Kolom komentar yang lebih lembut"), expression: "Delighted",
    story: tx("Nobody announced it, but people have started to like you again. Someone wrote \"ok they've been good lately\".", "Tak ada pengumuman, tapi orang mulai suka lagi sama kamu. Ada yang menulis \"belakangan ini dia baik sih\"."),
    choices: [
      ch(tx("Celebrate quietly", "Rayakan diam-diam"), tx("You say nothing and keep going. That turns out to be the part they like.", "Kamu diam dan lanjut saja. Ternyata justru itu yang mereka suka."), { size: { fans: 1 } }),
      ch(tx("Make a growth post", "Posting soal perjalananmu"), tx("\"where i was a year ago vs now\". Soft piano. A lot of people send it to a friend.", "\"gue setahun lalu vs sekarang\". Musik piano pelan. Banyak yang mengirimnya ke teman."), { size: { fans: 2 }, rolled: { bad: { outcome: tx("\"wasn't this like two weeks ago\". It was.", "\"bukannya itu baru dua minggu lalu ya\". Memang."), size: { haters: 1 } } } }),
    ],
  },
  {
    id: "rich-and-tempted", category: "stat", trouble: "Legal", title: tx("A Shady Investment", "Investasi Mencurigakan"), cast: tx("Yin, with a slideshow", "Yin, dengan presentasi"), expression: "Smug",
    story: tx("Yin has an investment for you: a digital sock. \"Limited edition. Only 40,000 made.\" The last slide just says TRUST ME.", "Yin punya investasi buat kamu: kaus kaki digital. \"Edisi terbatas. Cuma ada 40.000.\" Slide terakhir isinya cuma PERCAYA DEH."),
    choices: [
      ch(tx("Invest in the sock", "Investasi di kaus kaki"), tx("It goes up 300%. You sell before Yin finishes his victory lap.", "Naik 300%. Kamu jual sebelum Yin selesai merayakannya."), { change: { money: 300 }, rolled: { bad: { outcome: tx("The sock drops to zero overnight. The man who made it is in Bali. The regulators are in your DMs.", "Semalam harganya jadi nol. Pembuatnya sudah di Bali. Petugas pengawas ada di DM-mu."), change: { money: -100, heat: 12, trouble: "Legal" } }, unique: { outcome: tx("You lose the money, but the sock becomes a meme. You're \"the sock person\" now, and people love the sock person.", "Uangmu hilang, tapi kaus kakinya jadi meme. Kamu sekarang \"si kaus kaki\", dan semua orang suka si kaus kaki."), change: { money: -100 }, size: { fans: 3 } } } }),
      ch(tx("Decline politely", "Tolak baik-baik"), tx("\"Your loss,\" says Yin. Yang, passing behind him, gives you a very small nod.", "\"Rugi kamu,\" kata Yin. Yang lewat di belakangnya dan mengangguk kecil ke arahmu."), {}),
    ],
  },
  {
    id: "wholesome-call", category: "stat", title: tx("The Wholesome Call", "Telepon yang Menghangatkan"), cast: tx("A local animal shelter", "Tempat penampungan hewan"), expression: "Happy",
    story: tx("An animal shelter asks you to host a charity stream. They've already put bow ties on the puppies.", "Tempat penampungan hewan memintamu memandu livestream amal. Anak-anak anjingnya sudah telanjur dipakaikan dasi kupu-kupu."),
    choices: [
      ch(tx("Host the stream", "Pandu livestream-nya"), tx("One falls asleep on your shoe for two hours. Nine get adopted. \"THE BOW TIE 😭🙏\"", "Satu tertidur di sepatumu selama dua jam. Sembilan diadopsi. \"DASI KUPU-KUPUNYA 😭🙏\""), { change: { money: -30, heat: -5 }, size: { fans: 3 } }),
      ch(tx("Say you're too busy", "Bilang lagi sibuk"), tx("Someone else does it. You watch the whole thing.", "Orang lain yang melakukannya. Kamu menonton sampai habis."), {}),
    ],
  },
  {
    id: "hide-haters", category: "stat", title: tx("Hide From the Haters", "Sembunyi dari Haters"), cast: tx("A crowd outside, and a drone", "Kerumunan di luar, plus satu drone"), expression: "Shocked",
    story: tx("You're Infamous, and Heat is past 75. There are people outside filming your window. One of them brought a drone.", "Reputasimu Tercela dan Heat lewat 75. Di luar ada orang-orang merekam jendelamu. Satu bawa drone."),
    choices: [
      ch(tx("Duck and cover", "Tiarap"), tx("There's a way out: it's open now in Action → Special.", "Ada jalan keluar: sekarang terbuka di Action → Spesial."), { opensSpecial: "hide-from-haters" }),
      ch(tx("Face them", "Hadapi"), tx("You wave from the window. The drone gets it in 4K. \"they're ENJOYING this\".", "Kamu melambai dari jendela. Drone merekamnya dalam 4K. \"dia malah MENIKMATI\"."), { change: heat(6, "Outrage"), size: { haters: 2 } }),
    ],
  },
];

// ── Meltdowns (SD 3.9): forced, one choice, the variant's loss ──

const meltdown = (id: string, trouble: TroubleType, title: string, story: string, share: { followers?: number; haters?: number; money?: number }, loss: string): GameEvent => ({
  id, category: "stat", trouble, title, cast: tx("The whole internet", "Seisi internet"), expression: "Shocked", sticky: true, story,
  choices: [ch(tx("Ride it out", "Lewati saja"), `${tx("The storm passes, and Heat drops by 40.", "Badainya lewat, dan Heat turun 40.")} ${loss}`, { change: { heat: -40 }, share })],
});

const MELTDOWNS: GameEvent[] = [
  meltdown("meltdown-ratio", "Outrage", tx("Ratio'd to the Moon", "Kena Ratio Sampai ke Bulan"), tx("Heat hit 100. The drama trends so hard it launches you into space. You stream from up there, to three viewers.", "Heat mencapai 100. Dramanya trending sampai kamu terlempar ke luar angkasa. Kamu live dari sana, penontonnya tiga."), { haters: 0.2 }, tx("Haters rise about 20%.", "Haters naik sekitar 20%.")),
  meltdown("meltdown-cancelled", "Outrage", tx("Canceled Week", "Seminggu Di-cancel"), tx("Heat hit 100. Every post you make gets a wall of \"who asked\". Your mom joins in. She thought it was a greeting.", "Heat mencapai 100. Tiap post-mu dibalas \"siapa yang nanya\". Ibumu ikut-ikutan. Dia kira itu sapaan."), { followers: -0.12 }, tx("Followers fall about 12%.", "Followers turun sekitar 12%.")),
  meltdown("meltdown-pixel-jail", "Legal", tx("Pixel Jail", "Penjara Piksel"), tx("Heat hit 100. You spend the night in a tiny pixel cell with one viewer, a pigeon at the window. Around 3 a.m. it unfollows.", "Heat mencapai 100. Kamu semalaman di sel piksel mungil. Penontonmu satu, seekor merpati di jendela. Sekitar jam 3 pagi dia unfollow."), { money: -0.25 }, tx("Money falls about 25%.", "Uang berkurang sekitar 25%.")),
  meltdown("meltdown-frozen", "Legal", tx("Account Frozen", "Akun Dibekukan"), tx("Heat hit 100. Your account is locked \"pending review\". The review is a man named Dave. Dave is on vacation.", "Heat mencapai 100. Akunmu dikunci \"menunggu peninjauan\". Peninjaunya bernama Pak Dedi. Pak Dedi lagi cuti."), { followers: -0.1 }, tx("Followers fall about 10%.", "Followers turun sekitar 10%.")),
  meltdown("meltdown-superfans", "Obsession", tx("The Superfan Squad", "Pasukan Superfan"), tx("Heat hit 100. Your superfans copy you so well that one of them runs your channel for a whole weekend. Views are up.", "Heat mencapai 100. Superfan-mu menirumu begitu mirip, sampai satu orang mengelola akunmu selama akhir pekan. Views-nya naik."), { followers: -0.15 }, tx("Followers fall about 15%.", "Followers turun sekitar 15%.")),
  meltdown("meltdown-clone", "Obsession", tx("The Clone Account", "Akun Kloningan"), tx("Heat hit 100. A fan account out-posts you, out-dresses you and walks off with your fans. It got verified before you did.", "Heat mencapai 100. Akun fans posting lebih rajin, dandan lebih keren, dan membawa pergi fans-mu. Centang birunya juga lebih dulu dari kamu."), { followers: -0.1 }, tx("Followers fall about 10%.", "Followers turun sekitar 10%.")),
  meltdown("meltdown-nap", "Burnout", tx("The Nap of the Century", "Tidur Siang Abad Ini"), tx("Heat hit 100. You fall asleep mid-stream for eleven hours. A cat walks in, sits on your chest, and becomes famous.", "Heat mencapai 100. Kamu ketiduran saat live selama sebelas jam. Seekor kucing masuk, duduk di dadamu, dan jadi terkenal."), { followers: -0.12 }, tx("Followers fall about 12%.", "Followers turun sekitar 12%.")),
  meltdown("meltdown-breakdown", "Burnout", tx("The Breakdown Stream", "Livestream Curhat Enam Jam"), tx("Heat hit 100. You talk to chat for six hours about one sandwich. It gets quoted for weeks. You never got to eat it.", "Heat mencapai 100. Enam jam kamu curhat ke chat soal satu roti lapis. Dikutip berminggu-minggu. Rotinya tak sempat kamu makan."), { haters: 0.15 }, tx("Haters rise about 15%.", "Haters naik sekitar 15%.")),
];

// ── Scheduled (SD 9.6, year 1) ───────────────────────────────

const SCHEDULED_EVENTS: GameEvent[] = [
  {
    id: "new-year", category: "scheduled", title: tx("New Year on Flaunt", "Tahun Baru di Flaunt"), cast: tx("Everyone's resolutions", "Resolusi semua orang"), expression: "Happy",
    story: tx("A new year. The feed is all resolutions. Half say \"post more\". The other half say \"spend less time on here\".", "Tahun baru. Isi feed resolusi semua. Separuh bilang \"lebih rajin posting\". Separuhnya lagi \"kurangi main ginian\"."),
    choices: [
      ch(tx("Post your resolution", "Posting resolusimu"), tx("\"this year i'm not arguing in the comments\". Someone says you can't. You type for a while, then delete it.", "\"tahun ini gue nggak mau debat di komentar\". Ada yang bilang nggak bakal bisa. Kamu ngetik lama, lalu hapus."), { size: { fans: 1 } }),
      ch(tx("Post a year-in-review", "Posting kilas balik"), tx("Your fans get sentimental. Your haters get twelve months of material in one place.", "Fans-mu jadi terharu. Haters-mu dapat bahan setahun dalam satu post."), { size: { fans: 2, haters: 1 } }),
    ],
  },
  {
    id: "spring-fashion-week", category: "scheduled", title: tx("Spring Fashion Week", "Spring Fashion Week"), cast: tx("Fashion people, sunglasses indoors", "Orang fashion, kacamata hitam di dalam ruangan"), expression: "Delighted", niche: "Fashion",
    story: tx("Every fashion creator in town is outside a venue they weren't invited to, walking past it slowly.", "Semua kreator fashion berkumpul di depan gedung yang tidak mengundang mereka, lewat pelan-pelan."),
    choices: [
      ch(tx("Do street style outside", "Street style di luar"), tx("You cross the same street nine times. Six accounts photograph you.", "Kamu menyeberang jalan yang sama sembilan kali. Enam akun memotretmu."), { size: { fans: 2 } }),
      ch(tx("Walk a show", "Jalan di runway"), tx("A producer lost a model and needs one by four. Walk the runway is open in Action → Special.", "Seorang produser kehilangan model dan butuh pengganti jam empat. Jalan di runway terbuka di Action → Spesial."), { opensSpecial: "runway-walk" }),
      ch(tx("Sneak into a show", "Menyusup ke dalam"), tx("You get in behind a flower delivery. You get eleven minutes of front row before they walk you out, on camera.", "Kamu masuk di belakang pengantar bunga. Sebelas menit di barisan depan, lalu digiring keluar sambil direkam."), { change: heat(10, "Legal"), size: { fans: 3, haters: 1 }, rolled: { bad: { outcome: tx("Security posts the footage as a training video.", "Pihak keamanan memposting rekamannya sebagai video pelatihan."), change: heat(14, "Legal"), size: { fans: -1, haters: 2 } } } }),
      ch(tx("Roast every outfit", "Roasting semua outfit"), tx("Very funny. Also, everyone you roasted is following you now, to wait.", "Lucu banget. Sekarang semua yang kamu roasting follow kamu, menunggu giliran."), { change: heat(8, "Outrage"), size: { fans: 2, haters: 2 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "halloween", category: "scheduled", title: tx("Halloween", "Halloween"), cast: tx("The whole feed, in costume", "Seisi feed, pakai kostum"), expression: "Smug",
    story: tx("The feed is all costumes. Some took months. One is a sheet with holes, and it's doing better than the rest.", "Isi feed kostum semua. Ada yang bikinnya berbulan-bulan. Ada yang cuma seprai dilubangi, dan itu yang paling ramai."),
    choices: [
      ch(tx("Charity costume parade", "Parade kostum amal"), tx("You walk the children's hospital in costume. A kid dressed as a doctor examines you. \"crying at a halloween post??\"", "Kamu keliling rumah sakit anak pakai kostum. Anak berkostum dokter memeriksamu. \"kok gue nangis di post halloween??\""), { change: { heat: -3 }, size: { fans: 2 }, requires: ["Beloved", "Relatable"] }),
      ch(tx("A clever costume", "Kostum yang cerdas"), tx("You go as the algorithm. You ignore people all night, then hug one at random.", "Kamu jadi algoritma. Semalaman mengabaikan orang, lalu memeluk satu orang secara acak."), { size: { fans: 1 } }),
      ch(tx("Wear the offensive costume", "Pakai kostum yang menyinggung"), tx("Three friends told you not to. They're quoted in the article.", "Tiga temanmu sudah melarang. Mereka jadi narasumber di beritanya."), { change: heat(10, "Outrage"), size: { fans: 2, haters: 3 }, requires: ["Controversial", "Infamous"] }),
    ],
  },
  {
    id: "mega-sale", category: "scheduled", title: tx("Mega Sale Day", "Hari Diskon Besar"), cast: tx("Every shop, screaming", "Semua toko, teriak-teriak"), expression: "Shocked",
    story: tx("Every brand is shouting a percentage. You have 64 discount codes and one email from your bank with no subject.", "Semua brand meneriakkan persenan. Kamu punya 64 kode diskon dan satu email dari bank tanpa subjek."),
    choices: [
      ch(tx("Post a haul", "Posting haul"), tx("\"where's the lamp from\". The haul does great. You didn't need a lamp.", "\"lampunya beli di mana kak\". Haul-nya ramai. Padahal kamu tidak butuh lampu."), { change: { money: -40 }, size: { fans: 2 } }),
      ch(tx("Post an anti-haul", "Posting anti-haul"), tx("\"things i'm NOT buying today\". People save it. Some of them were wearing the things.", "\"barang yang NGGAK gue beli hari ini\". Banyak yang simpan. Ada juga yang lagi memakai barangnya."), { size: { fans: 1, haters: 1 } }),
    ],
  },
  {
    id: "gift-season", category: "scheduled", title: tx("Gift Season", "Musim Kado"), cast: tx("Sponsors with ribbons", "Sponsor berpita"), expression: "Delighted",
    story: tx("Brands are sending boxes with ribbons on. Fans are sending cards. One fan made a portrait of you out of rice.", "Brand mengirim kotak berpita. Fans mengirim kartu. Satu fans membuat potretmu dari beras."),
    choices: [
      ch(tx("Thank everyone on camera", "Berterima kasih di kamera"), tx("You read the cards out loud and get through nine before your voice goes.", "Kamu bacakan kartunya satu per satu. Baru sembilan, suaramu sudah bergetar."), { size: { fans: 2 } }),
      ch(tx("Regift on camera", "Kasih ulang di kamera"), tx("You give the brand gifts to strangers on the street. Most people love it. The brands have notes.", "Kado dari brand kamu bagikan ke orang di jalan. Kebanyakan suka. Pihak brand punya catatan."), { size: { fans: 1, haters: 1 }, rolled: { bad: { outcome: tx("You give away the rice portrait by mistake. The artist was watching. \"that took me 60 hours\".", "Potret berasnya ikut terbagi. Senimannya menonton. \"itu bikinnya 60 jam\"."), size: { fans: -1, haters: 2 } } } }),
    ],
  },
  {
    id: "new-years-eve", category: "scheduled", title: tx("New Year's Eve", "Malam Tahun Baru"), cast: tx("A countdown and too much glitter", "Hitung mundur dan terlalu banyak glitter"), expression: "Happy",
    story: tx("The last night of the year. You can count it down with your fans, or be asleep when it happens.", "Malam terakhir tahun ini. Kamu bisa hitung mundur bareng fans, atau sudah tidur saat jamnya tiba."),
    choices: [
      ch(tx("Countdown stream", "Livestream hitung mundur"), tx("Thousands of people type \"happy new year\" at once and the chat freezes. One guy still gets \"first\" in.", "Ribuan orang mengetik \"happy new year\" bersamaan dan chat-nya macet. Satu orang masih sempat ngetik \"pertamax\"."), { change: heat(3, "Burnout"), size: { fans: 2 } }),
      ch(tx("Log off early", "Log out lebih awal"), tx("The fireworks wake you for a minute. You go back to sleep. It's your best night all year.", "Kembang api membangunkanmu sebentar. Kamu tidur lagi. Itu malam terbaikmu tahun ini."), { change: { heat: -6 } }),
    ],
  },
];


// ── Big money, big risk (Milestone 5, decided Dec 14: event money depends on the event) ──
const BIG_MONEY: GameEvent[] = [
  {
    id: "the-family-offer", category: "chance", mood: "trouble", trouble: "Legal", title: tx("An Offer From the Family", "Tawaran dari Keluarga"), cast: tx("Two men in very nice suits", "Dua pria berjas rapi"), expression: "Shocked", minTier: "Rising", repeat: "once",
    story: tx("Two men in very nice suits sit down at your table. \"Our family admires your work. Here is $10,000. Someday, we may ask a small favor.\"", "Dua pria berjas rapi duduk di mejamu. \"Keluarga kami mengagumi karya Anda. Ini $10.000. Suatu hari nanti, mungkin kami minta tolong sedikit.\""),
    choices: [
      ch(tx("Take the money", "Terima uangnya"), tx("$10,000, in an envelope that smells of cigars. One of them writes your name in a little book.", "$10.000, dalam amplop berbau cerutu. Salah satunya menulis namamu di buku kecil."), { change: { money: 10_000, heat: 12, trouble: "Legal" }, flag: "owes:family", followUp: "family-favour", followUpDays: 14 }),
      ch(tx("Decline politely", "Tolak baik-baik"), tx("They smile and pay for your coffee. The card they leave has a phone number and a drawing of a fish.", "Mereka tersenyum dan membayar kopimu. Kartu nama yang ditinggalkan isinya nomor telepon dan gambar ikan."), {}),
    ],
  },
  {
    id: "family-favour", category: "stat", trouble: "Legal", title: tx("The Family Calls In the Favor", "Keluarga Menagih Janji"), cast: tx("The same two suits, less friendly", "Dua jas yang sama, kurang ramah"), expression: "Upset",
    story: tx("\"The favor,\" they say. \"Promote our cousin's restaurant. Every day. Or return the gift, with interest.\"", "\"Soal bantuan itu,\" kata mereka. \"Promosikan restoran sepupu kami. Setiap hari. Atau kembalikan hadiahnya, dengan bunga.\""),
    choices: [
      ch(tx("Promote the restaurant", "Promosikan restorannya"), tx("The pasta is fine. The place is always empty and always has cash. \"why do you keep posting this restaurant\".", "Pastanya lumayan. Tempatnya selalu kosong tapi uangnya selalu ada. \"kok lo posting restoran ini terus sih\"."), { change: { heat: 20, trouble: "Legal" }, size: { haters: 2 } }),
      ch(tx("Repay with interest", "Kembalikan dengan bunga"), tx("$15,000. They count it twice and shake your hand. The book gets closed.", "$15.000. Mereka hitung dua kali lalu menjabat tanganmu. Bukunya ditutup."), { change: { money: -15_000 } }),
    ],
  },
  {
    id: "mystery-brand", category: "chance", mood: "opportunity", title: tx("A Brand With No Website", "Brand Tanpa Website"), cast: tx("A rep who won't say the brand's name", "Perwakilan yang tak mau menyebut nama brand"), expression: "Smug", minTier: "Rising", repeat: "season",
    story: tx("No website, no products, a lot of money. They want a \"long-term partnership\". The contract is one line long.", "Tanpa website, tanpa produk, uangnya banyak. Mereka mau \"kerja sama jangka panjang\". Kontraknya cuma satu baris."),
    choices: [
      ch(tx("Sign the one line", "Tanda tangani"), tx("The money lands. How much depends on what the brand turns out to be.", "Uangnya masuk. Jumlahnya tergantung brand itu ternyata apa."), { moneyRange: [100, 50_000], change: { heat: 8, trouble: "Legal" } }),
      ch(tx("Ask what they sell", "Tanya mereka jual apa"), tx("There's a long pause. \"Who told you we sell things?\" They hang up.", "Hening lama. \"Siapa yang bilang kami jualan?\" Telepon ditutup."), {}),
    ],
  },
  {
    id: "double-or-nothing", category: "chance", mood: "trouble", trouble: "Legal", title: tx("The Double-or-Nothing Sponsor", "Sponsor Untung-Buntung"), cast: tx("A sponsor with a very shiny coin", "Sponsor dengan koin mengilap"), expression: "Shocked", minTier: "Influencer", repeat: "season",
    story: tx("A sponsor wants to settle your deal with a coin flip, live on your stream. Win, they pay you. Lose, you pay them.", "Sebuah sponsor mau menentukan kontrak lewat lempar koin, live di stream-mu. Menang, mereka bayar kamu. Kalah, kamu bayar mereka."),
    choices: [
      ch(tx("Flip the coin", "Lempar koinnya"), tx("It goes up. The chat stops moving for the first time ever.", "Koinnya melayang. Untuk pertama kalinya, chat berhenti bergerak."), { moneyRange: [-10_000, 10_000], change: { heat: 6, trouble: "Legal" }, size: { fans: 1 } }),
      ch(tx("Walk away", "Pergi"), tx("Chat says \"BOOO\". Your bank balance stays where it was.", "Kata chat \"HUUU\". Saldomu tetap di tempatnya."), { size: { haters: 1 } }),
    ],
  },
  {
    id: "coin-launch", category: "chance", mood: "trouble", trouble: "Legal", title: tx("Launch Your Own Coin", "Luncurkan Koinmu Sendiri"), cast: tx("Yin, with a laptop covered in stickers", "Yin, laptopnya penuh stiker"), expression: "Smug", minTier: "Rising", bands: ["Controversial", "Infamous"], repeat: "season",
    story: tx("Yin wants to launch a coin with your face on it. \"Can't lose,\" he says. Behind him, Yang is shaking his head very slowly.", "Yin mau meluncurkan koin bergambar wajahmu. \"Nggak mungkin rugi,\" katanya. Di belakangnya, Yang menggeleng pelan-pelan."),
    choices: [
      ch(tx("Launch the coin", "Luncurkan koinnya"), tx("It's live. Strangers are shouting about the price of your face.", "Sudah rilis. Orang asing teriak-teriak soal harga wajahmu."), { moneyRange: [-5_000, 20_000], change: { heat: 12, trouble: "Legal" }, size: { haters: 2 } }),
      ch(tx("Listen to Yang", "Dengarkan Yang"), tx("Yang nods. Yin is already sketching one with his own face.", "Yang mengangguk. Yin sudah menggambar koin dengan wajahnya sendiri."), {}),
    ],
  },
];

export const EVENT_LIBRARY: GameEvent[] = [...BIG_MONEY, ...OPPORTUNITY, ...TROUBLE, ...STORIES, ...STAT, ...MELTDOWNS, ...SCHEDULED_EVENTS];
